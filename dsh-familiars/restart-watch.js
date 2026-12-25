import { appendFile, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { installRestartMenu, restartMenuStatus, uninstallRestartMenu } from "./restart-patch.js";
const args = process.argv.slice(2);
const arg = (name) => {
  const index = args.indexOf("--" + name);
  return index >= 0 ? args[index + 1] : null;
};
const action = arg("action");
const generation = arg("generation");
const pids = (arg("pids") ?? "").split(",").map((value) => parseInt(value, 10)).filter((value) => Number.isFinite(value) && value > 0);
const pendingPath = arg("pending");
const resultPath = arg("result");
const logPath = arg("log");
const log = async (line) => {
  if (!logPath) return;
  try {
    await appendFile(logPath, (/* @__PURE__ */ new Date()).toISOString() + " " + line + "\n");
  } catch {
  }
};
const derivedAsar = (() => {
  try {
    const resources = resolve(dirname(process.execPath), "..", "..", "..", "..", "..");
    const candidate = join(resources, "app.asar");
    return existsSync(candidate) ? candidate : null;
  } catch {
    return null;
  }
})();
const asarPath = arg("asar") ?? derivedAsar;
const pidAlive = (pid) => {
  const probe = spawnSync("tasklist", ["/FI", `PID eq ${pid}`, "/FO", "CSV", "/NH"], { encoding: "utf8", windowsHide: true, timeout: 5e3 });
  if (probe.status !== 0) return true;
  return probe.stdout.includes(String(pid));
};
const superseded = async () => {
  try {
    const pending = JSON.parse(await readFile(pendingPath, "utf8"));
    return pending.generation !== generation;
  } catch {
    return true;
  }
};
const sleep = (ms) => new Promise((resolveFn) => {
  setTimeout(resolveFn, ms);
});
async function main() {
  if (args.includes("--probe")) {
    const status = await restartMenuStatus(asarPath ?? void 0);
    process.stdout.write(JSON.stringify(status));
    return;
  }
  if (action !== "install" && action !== "uninstall" || !generation || !pendingPath || !resultPath) {
    await log(`exit: bad args action=${action}`);
    return;
  }
  if (!asarPath) {
    await writeFile(resultPath, JSON.stringify({ ok: false, code: "asar-not-found", action, generation, at: (/* @__PURE__ */ new Date()).toISOString() }));
    await log("exit: asar path unresolved");
    return;
  }
  const waitDeadline = Date.now() + 30 * 60 * 1e3;
  while (Date.now() < waitDeadline) {
    if (await superseded()) {
      await log(`exit: superseded generation=${generation}`);
      return;
    }
    if (!pids.some(pidAlive)) break;
    await sleep(1500);
  }
  const applyDeadline = Date.now() + 120 * 1e3;
  let result = null;
  for (; ; ) {
    try {
      result = action === "uninstall" ? await uninstallRestartMenu(asarPath) : await installRestartMenu(asarPath);
    } catch (error) {
      const failure = error;
      result = { ok: false, code: "apply-failed", detail: String(failure?.code ?? failure?.message ?? error) };
    }
    if (result.ok) break;
    if (Date.now() > applyDeadline) break;
    try {
      const status = await restartMenuStatus(asarPath);
      if (status.ok && (action === "install" && status.patched || action === "uninstall" && !status.patched)) {
        result = { ok: true, changed: false, converged: true };
        break;
      }
    } catch {
    }
    await sleep(2e3);
  }
  result.action = action;
  result.generation = generation;
  result.at = (/* @__PURE__ */ new Date()).toISOString();
  try {
    await writeFile(resultPath, JSON.stringify(result));
  } catch {
  }
  await log(`done: ${JSON.stringify(result)}`);
  if (result.ok && !await superseded()) await rm(pendingPath, { force: true }).catch(() => {
  });
}
main().catch(async (error) => {
  const failure = error;
  await log(`fatal: ${String(failure?.stack ?? error)}`);
  try {
    await writeFile(resultPath, JSON.stringify({ ok: false, code: "watcher-failed", detail: String(failure?.message ?? error), action, generation, at: (/* @__PURE__ */ new Date()).toISOString() }));
  } catch {
  }
});
