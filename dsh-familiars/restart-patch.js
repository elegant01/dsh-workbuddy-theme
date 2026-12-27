import { copyFile, open, readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
const q = String.fromCharCode(34);
const ENTRY_MARKER = "label: messages.restartApplication + " + q + " DeepSeek Harness" + q;
function locateAsar() {
  if (process.platform !== "win32") return null;
  try {
    const resourcesPath = process.resourcesPath;
    if (typeof resourcesPath === "string" && resourcesPath) {
      const candidate = join(resourcesPath, "app.asar");
      if (existsSync(candidate)) return candidate;
    }
  } catch {
  }
  const parent = spawnSync("powershell.exe", [
    "-NoProfile",
    "-NonInteractive",
    "-Command",
    `$p=Get-CimInstance Win32_Process -Filter 'ProcessId=${process.ppid}'; while($p){$p.ExecutablePath; $p=Get-CimInstance Win32_Process -Filter ('ProcessId='+$p.ParentProcessId)}`
  ], { encoding: "utf8", windowsHide: true, timeout: 5e3 });
  const executables = parent.status === 0 ? parent.stdout.split(/\r?\n/u).map((value) => value.trim()).filter(Boolean) : [];
  for (const executable of executables) {
    if (/\\(?:node|electron)\.exe$/iu.test(executable)) continue;
    const candidate = join(dirname(executable), "resources", "app.asar");
    if (existsSync(candidate)) return candidate;
  }
  const fallback = "E:\\DeepSeek Harness\\resources\\app.asar";
  return existsSync(fallback) ? fallback : null;
}
function locateMainNode(header) {
  let node = header;
  for (const part of ["files", "lib", "files", "main.js"]) {
    node = node?.[part];
    if (!node) throw new Error("asar-main-not-found");
  }
  return node;
}
async function readDesktopVersion(asarPath) {
  try {
    const runtime = JSON.parse(await readFile(join(dirname(asarPath), "runtime", "primary-runtime", "runtime.json"), "utf8"));
    if (typeof runtime.desktopVersion === "string" && /^[a-zA-Z0-9._+-]+$/u.test(runtime.desktopVersion)) return runtime.desktopVersion;
  } catch {
  }
  return "unknown";
}
const backupPathFor = (asarPath, version) => asarPath + "." + version + ".dsh-familiars.pristine";
function parseAsarMain(original) {
  const jsonLength = original.readUInt32LE(12);
  const paddedLength = original.readUInt32LE(8) - 4;
  const dataStart = 16 + paddedLength;
  if (dataStart > original.length || jsonLength <= 0 || jsonLength > paddedLength) throw new Error("invalid-asar-header");
  const header = JSON.parse(original.subarray(16, 16 + jsonLength).toString("utf8"));
  const node = locateMainNode(header);
  const data = original.subarray(dataStart);
  const offset = Number(node.offset);
  const main = data.subarray(offset, offset + Number(node.size));
  return { original, header, node, data, dataStart, main };
}
async function readAsarMain(asarPath) {
  return parseAsarMain(await readFile(asarPath));
}
function patchMain(source) {
  let text = source;
  const transformations = [
    (input) => {
      if (/(?<!\.)\.\.\.\(1, ?1, ?1, ?1, ?1\) \? \[/.test(input)) return input;
      const at = input.lastIndexOf("messages.restartAppHostMenu");
      if (at < 0) throw new Error("restart-menu-anchor-not-found");
      const start = Math.max(0, at - 6e3);
      const matches = [...input.slice(start, at).matchAll(/(?<!\.)\.\.\.([A-Za-z_$][\w$.]*(?:\(\))?) \? \[/g)];
      if (matches.length === 0) throw new Error("restart-menu-gate-not-found");
      const match = matches[matches.length - 1];
      const index = start + match.index;
      return input.slice(0, index) + "...(1,1,1,1,1) ? [" + input.slice(index + match[0].length);
    },
    (input) => {
      if (/label: messages\.restartApplication/.test(input)) return input;
      const quitItem = /(\n)(\t+)\{\n\t+label: messages\.quitApplication,\n/;
      const match = input.match(quitItem);
      if (!match || !input.slice(match.index, match.index + 300).includes("this.options.quit()")) {
        throw new Error("tray-quit-anchor-not-found");
      }
      const indent = match[2];
      const inner = indent + "	";
      const entry = [
        indent + "{",
        inner + "label: messages.restartApplication + " + q + " DeepSeek Harness" + q + ",",
        inner + "click: () => {",
        inner + "	this.options.restart();",
        inner + "}",
        indent + "},"
      ].join("\n");
      const at = match.index + match[1].length;
      return input.slice(0, at) + entry + "\n" + indent + input.slice(at + indent.length);
    },
    (input) => {
      for (const [from, to] of [
        ["Restart App and Host", "Restart DeepSeek Harness"],
        ["\u91CD\u542F\u5E94\u7528\u4E0E Host", "\u91CD\u542F DeepSeek Harness"]
      ]) input = input.split("restartAppHostMenu: " + q + from + q).join("restartAppHostMenu: " + q + to + q);
      return input;
    },
    (input) => {
      if (/if \(quitting\) return;\s*\n\s*restartApplication\(\);/.test(input)) return input;
      const relaunchCall = /app\.relaunch\((?:\{ args: relaunchArguments\(process\.argv\) \})?\)/;
      const menuCall = new RegExp("if \\(quitting\\) return;\\s*\\n(\\s*)" + relaunchCall.source + ";\\s*\\n\\s*quitWithoutConfirmation\\(\\);");
      if (!menuCall.test(input)) throw new Error("restart-menu-callsite-not-found");
      input = input.replace(menuCall, (whole) => whole.replace(new RegExp(relaunchCall.source + ";\\s*\\n\\s*quitWithoutConfirmation\\(\\);"), "restartApplication();"));
      const trayQuitOption = /(\n(\t+)quit: \(\) => \{\n\t+app\.quit\(\);\n\t+\})/;
      if (!/restart: \(\) => \{\n\s*restartApplication\(\);/.test(input)) {
        const match = input.match(trayQuitOption);
        if (!match) throw new Error("tray-quit-option-not-found");
        const indent = match[2];
        const added = "\n" + indent + "restart: () => {\n" + indent + "	restartApplication();\n" + indent + "},";
        input = input.replace(trayQuitOption, (whole) => added + whole);
      }
      if (!/const restartApplication = /.test(input)) {
        const declaration = "const quitConfirmation = new DesktopQuitConfirmation({";
        const declarationAt = input.indexOf(declaration);
        const after = input.slice(declarationAt);
        const anchor = /\n\tif \(process\.platform === "win32"(?: \|\| process\.platform === "linux")?\) (?:\{\n\t\t)?ipcMain\.handle\(DESKTOP_IPC\.windowsMenu/;
        const match = after.match(anchor);
        if (declarationAt < 0 || !match) throw new Error("quit-confirmation-anchor-not-found");
        const at = declarationAt + match.index;
        const relaunch = /relaunchArguments\(process\.argv[,\s)]/.test(input) ? "app.relaunch({ args: relaunchArguments(process.argv) });" : "app.relaunch();";
        const helper = "\n	const restartApplication = () => {\n		quitConfirmation.confirm().then((approved) => {\n			if (!approved) return;\n			" + relaunch + "\n			quitWithoutConfirmation();\n		});\n	};";
        input = input.slice(0, at) + helper + input.slice(at);
      }
      return input;
    }
  ];
  for (const transform of transformations) text = transform(text);
  if (!/label: messages\.restartApplication \+ " DeepSeek Harness"/.test(text) || !/const restartApplication = /.test(text) || !/quitConfirmation\.confirm\(\)\.then\(\(approved\)/.test(text)) {
    throw new Error("restart-patch-verification-failed");
  }
  return text;
}
function rebuildAsar(header, data, replacement, mainNode, paddedLength) {
  mainNode.size = replacement.length;
  mainNode.offset = String(data.length);
  const digest = createHash("sha256").update(replacement).digest("hex");
  const blockSize = 4 * 1024 * 1024;
  const blocks = [];
  for (let offset = 0; offset < replacement.length; offset += blockSize) {
    blocks.push(createHash("sha256").update(replacement.subarray(offset, offset + blockSize)).digest("hex"));
  }
  mainNode.integrity = { algorithm: "SHA256", hash: digest, blockSize, blocks };
  const json = Buffer.from(JSON.stringify(header), "utf8");
  if (paddedLength < json.length || paddedLength % 4 !== 0) throw new Error("asar-header-size-changed");
  const prefix = Buffer.alloc(16);
  prefix.writeUInt32LE(4, 0);
  prefix.writeUInt32LE(paddedLength + 8, 4);
  prefix.writeUInt32LE(paddedLength + 4, 8);
  prefix.writeUInt32LE(json.length, 12);
  return Buffer.concat([prefix, json, Buffer.alloc(paddedLength - json.length), data, replacement]);
}
async function writeAll(handle, data, position) {
  let written = 0;
  while (written < data.length) {
    const result = await handle.write(data, written, data.length - written, position + written);
    if (result.bytesWritten <= 0) throw new Error("asar-write-incomplete");
    written += result.bytesWritten;
  }
}
async function commitAsarHeader(asarPath, current, header, appended = Buffer.alloc(0)) {
  if (header.length !== current.dataStart) throw new Error("asar-header-size-changed");
  const handle = await open(asarPath, "r+");
  try {
    if (appended.length > 0) await writeAll(handle, appended, current.original.length);
    await writeAll(handle, header, 0);
    await handle.sync();
  } catch (error) {
    try {
      await writeAll(handle, current.original.subarray(0, current.dataStart), 0);
      await handle.sync();
    } catch {
    }
    throw error;
  } finally {
    await handle.close();
  }
}
function validMain(entry) {
  return entry.main.length === Number(entry.node.size) && createHash("sha256").update(entry.main).digest("hex") === entry.node.integrity?.hash;
}
async function installRestartMenuOnce(asarOverride) {
  const asarPath = asarOverride ?? locateAsar();
  if (!asarPath) return { ok: false, code: "unsupported-platform" };
  let entry;
  try {
    entry = await readAsarMain(asarPath);
  } catch (error) {
    const failure = error;
    return { ok: false, code: "asar-not-found", detail: `${asarPath}: ${String(failure?.code ?? error)}` };
  }
  const { header, node, data, dataStart, main } = entry;
  if (!validMain(entry)) return { ok: false, code: "main-integrity-mismatch" };
  const patched = Buffer.from(patchMain(main.toString("utf8")), "utf8");
  if (patched.equals(main)) return { ok: true, changed: false };
  const desktopVersion = await readDesktopVersion(asarPath);
  const backupPath = backupPathFor(asarPath, desktopVersion);
  try {
    await stat(backupPath);
  } catch {
    await copyFile(asarPath, backupPath, 0);
  }
  const rebuilt = rebuildAsar(header, data, patched, node, dataStart - 16);
  if (!rebuilt.subarray(dataStart, entry.original.length).equals(entry.original.subarray(dataStart))) {
    throw new Error("asar-data-changed");
  }
  await commitAsarHeader(asarPath, entry, rebuilt.subarray(0, dataStart), rebuilt.subarray(entry.original.length));
  const verified = await readAsarMain(asarPath);
  if (!validMain(verified) || !verified.main.equals(patched)) throw new Error("restart-patch-verification-failed");
  return { ok: true, changed: true, backup: backupPath };
}
async function uninstallRestartMenuOnce(asarOverride) {
  const asarPath = asarOverride ?? locateAsar();
  if (!asarPath) return { ok: false, code: "unsupported-platform" };
  let entry;
  try {
    entry = await readAsarMain(asarPath);
  } catch (error) {
    const failure = error;
    return { ok: false, code: "asar-not-found", detail: `${asarPath}: ${String(failure?.code ?? error)}` };
  }
  if (!entry.main.includes(ENTRY_MARKER)) return { ok: true, changed: false };
  const backupPath = backupPathFor(asarPath, await readDesktopVersion(asarPath));
  let backup;
  try {
    backup = await readFile(backupPath);
  } catch {
    return { ok: false, code: "backup-missing" };
  }
  let pristine;
  try {
    pristine = parseAsarMain(backup);
  } catch {
    return { ok: false, code: "backup-invalid" };
  }
  if (pristine.main.includes(ENTRY_MARKER) || !validMain(pristine) || pristine.dataStart !== entry.dataStart || !entry.original.subarray(entry.dataStart, entry.dataStart + pristine.data.length).equals(pristine.data)) {
    return { ok: false, code: "backup-invalid" };
  }
  await commitAsarHeader(asarPath, entry, backup.subarray(0, pristine.dataStart));
  const verified = await readAsarMain(asarPath);
  if (!validMain(verified) || !verified.main.equals(pristine.main)) throw new Error("restart-restore-verification-failed");
  try {
    const handle = await open(asarPath, "r+");
    try {
      await handle.truncate(backup.length);
      await handle.sync();
    } finally {
      await handle.close();
    }
  } catch {
  }
  return { ok: true, changed: true, restored: backupPath };
}
async function restartMenuStatus(asarOverride) {
  const asarPath = asarOverride ?? locateAsar();
  if (!asarPath) return { ok: false, code: "unsupported-platform" };
  let entry;
  try {
    entry = await readAsarMain(asarPath);
  } catch (error) {
    const failure = error;
    return { ok: false, code: "status-failed", detail: `${asarPath}: ${String(failure?.code ?? error)}` };
  }
  const version = await readDesktopVersion(asarPath);
  return {
    ok: true,
    asar: asarPath,
    patched: entry.main.includes(ENTRY_MARKER),
    backupAvailable: existsSync(backupPathFor(asarPath, version)),
    version
  };
}
let patchPromise = null;
function installRestartMenu(asarOverride) {
  if (patchPromise !== null) return patchPromise;
  patchPromise = installRestartMenuOnce(asarOverride).finally(() => {
    patchPromise = null;
  });
  return patchPromise;
}
let restorePromise = null;
function uninstallRestartMenu(asarOverride) {
  if (restorePromise !== null) return restorePromise;
  restorePromise = uninstallRestartMenuOnce(asarOverride).finally(() => {
    restorePromise = null;
  });
  return restorePromise;
}
export {
  installRestartMenu,
  restartMenuStatus,
  uninstallRestartMenu
};
