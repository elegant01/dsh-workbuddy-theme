// dsh-familiars — 宿主端（node）。
//
// 浏览器侧效果全在 client.js（独立包，不依赖 dsh-workbuddy-theme）。
// 宿主端当前挂：用量聚合（概览卡数据源）+ 增强提示词（ctx.llm 副调用）。
// 宠物目录、活动框、桌宠窗等路由随拆分批次后续迁入。
import { appendFile, mkdir, readdir, readFile, rename, stat, unlink, writeFile, open as fsOpen } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { zstdDecompressSync } from 'node:zlib'
import { restartMenuStatus } from './restart-patch.js'

export const name = 'dsh-familiars'
export const inject = ['webServer']

const BASE = '/dsh-familiars/pet'
const CLEAN_ID = /^[a-zA-Z0-9][a-zA-Z0-9 _-]{0,63}$/
const ACTIVITY_BASE = '/dsh-familiars/activity'
const PET_WINDOW_BASE = '/dsh-familiars/deskpet'

const ENHANCE_BASE = '/dsh-familiars/enhance'
const META_BASE = '/dsh-familiars/meta'
const EGGS_BASE = '/dsh-familiars/eggs'
const RESTART_BASE = '/dsh-familiars/restart'

/* 运行中的 DSH 把 app.asar 锁死（rename EPERM，实测），开关只能登记意图：
   写 pending 文件 + 拉起独立守候进程，宿主退出后再换 asar，结果写 result 文件。 */
const restartStateDir = () => join(process.env.DSH_HOME ?? join(homedir(), '.dsh'), 'workbuddy-theme')
const restartPendingPath = () => join(restartStateDir(), 'restart-entry-pending.json')
const restartResultPath = () => join(restartStateDir(), 'restart-entry-result.json')
const restartLogPath = () => join(restartStateDir(), 'restart-entry.log')

function nodeRuntimePath() {
  const candidates = []
  try {
    if (typeof process.resourcesPath === 'string' && process.resourcesPath) {
      candidates.push(join(process.resourcesPath, 'runtime', 'primary-runtime', 'dependencies', 'node', 'bin', 'node.exe'))
    }
  } catch { /* 非 Electron 环境 */ }
  candidates.push('E:\\DeepSeek Harness\\resources\\runtime\\primary-runtime\\dependencies\\node\\bin\\node.exe')
  for (const candidate of candidates) {
    try { if (existsSync(candidate)) return candidate } catch { /* 忽略 */ }
  }
  return null
}

function spawnRestartWatcher(action, generation, asarPath) {
  const runtime = nodeRuntimePath()
  const script = join(dirname(fileURLToPath(import.meta.url)), 'restart-watch.js')
  const args = [
    script,
    '--action', action,
    '--generation', generation,
    '--pids', [process.pid, process.ppid].filter(Boolean).join(','),
    '--pending', restartPendingPath(),
    '--result', restartResultPath(),
    '--log', restartLogPath(),
  ]
  if (asarPath) args.push('--asar', asarPath)
  // 找不到独立 node 时用宿主自己（Electron 配 ELECTRON_RUN_AS_NODE 即纯 node）
  const command = runtime ?? process.execPath
  const child = spawn(command, args, {
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
  })
  return new Promise((resolve) => {
    child.once('error', (error) => resolve({ ok: false, code: 'spawn-failed', detail: String(error?.message ?? error) }))
    child.once('spawn', () => {
      child.unref()
      resolve({ ok: true })
    })
  })
}

async function scheduleRestartEntry(action) {
  if (process.platform !== 'win32') return { ok: false, code: 'unsupported-platform' }
  // 状态探测失败（宿主内读 asar 被拦）不阻断登记，守候进程在宿主外重试
  const status = await restartEntryStatusSafe()
  if (status.ok) {
    if (action === 'install' && status.patched) return { ok: true, already: true, patched: true }
    if (action === 'uninstall' && !status.patched) return { ok: true, already: true, patched: false }
    if (action === 'uninstall' && !status.backupAvailable) return { ok: false, code: 'backup-missing' }
  }
  await mkdir(restartStateDir(), { recursive: true })
  const generation = Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  await writeFile(restartPendingPath(), JSON.stringify({ action, generation, at: new Date().toISOString() }))
  const watcher = await spawnRestartWatcher(action, generation, status.ok ? status.asar : null)
  if (!watcher.ok) return watcher
  return { ok: true, scheduled: true }
}

async function probeStatusExternal() {
  // 宿主进程内读 asar 可能被拦（设置页曾因此误报未找到）：改起外部 node 探测
  const runtime = nodeRuntimePath() ?? process.execPath
  const script = join(dirname(fileURLToPath(import.meta.url)), 'restart-watch.js')
  return new Promise((resolve) => {
    const child = spawn(runtime, [script, '--probe'], {
      windowsHide: true,
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    })
    let out = ''
    const timer = setTimeout(() => { try { child.kill() } catch { /* 忽略 */ } }, 15_000)
    child.stdout.on('data', (chunk) => { out += chunk })
    child.on('error', () => { clearTimeout(timer); resolve(null) })
    child.on('close', () => {
      clearTimeout(timer)
      try { resolve(JSON.parse(out)) } catch { resolve(null) }
    })
  })
}

async function restartEntryStatusSafe() {
  const direct = await restartMenuStatus()
  if (direct.ok) return direct
  const probed = await probeStatusExternal()
  if (probed?.ok) return probed
  return { ...direct, detail: `${direct.detail ?? direct.code}；外部探测${probed ? `也失败：${probed.detail ?? probed.code}` : '无输出'}` }
}

async function restartEntryState() {
  const status = await restartEntryStatusSafe()
  const readJson = async (path) => {
    try { return JSON.parse(await readFile(path, 'utf8')) } catch { return null }
  }
  const state = {
    ok: true,
    patched: status.ok ? status.patched : null,
    backupAvailable: status.ok ? status.backupAvailable : null,
    statusError: status.ok ? null : (status.detail ?? status.code),
    pending: await readJson(restartPendingPath()),
    result: await readJson(restartResultPath()),
  }
  try {
    await mkdir(restartStateDir(), { recursive: true })
    await appendFile(restartLogPath(), `${new Date().toISOString()} status: ${JSON.stringify({ patched: state.patched, statusError: state.statusError })}\n`)
  } catch { /* 日志失败不影响返回 */ }
  return state
}

const ENHANCE_MAX_INPUT = 20_000
const ENHANCE_TIMEOUT_MS = 60_000
const ENHANCE_MAX_TOKENS = 2048

const ENHANCE_SYSTEM = `You are a prompt engineering assistant for a coding AI agent. Rewrite the user's prompt to be more effective while keeping its core purpose.

Principles:
- Identify the main objective, then remove ambiguity and missing context.
- Make instructions specific; state scope, constraints, and expected output.
- Structure the request; match tone and complexity to the use case.
- Do not answer the request, do not ask for how-tos or code snippets, do not suggest technologies the user did not mention.
- Focus on WHAT, not HOW.
- Keep the result concise, around 800 characters at most.
- Language matching is the highest priority: reply in exactly the language of the input (Chinese in, Chinese out; a mixed input keeps a natural mix).
- Output only the enhanced prompt text: no preface, no commentary, no markdown fences, no language labels.`

const ENHANCE_USER = `Improve the user prompt while preserving its intent and language.

USER INPUT:
{input}

Rules:
1. Write the enhanced prompt in the same language as the input; never add language labels or meta notes.
2. Preserve intent, topic, constraints, and target output type; do not answer the request.
3. Clarify task, scope, constraints, and expected output whenever the original is vague; if already clear, polish lightly.
4. Keep it complete and concise; never end mid-list, on a dangling conjunction, or a trailing colon.
5. Return only the enhanced prompt text.`

/** 风格档：只改「怎么写」，不改上面的铁律（不回答、语言一致、只输出提示词）。 */
const ENHANCE_STYLES = {
  concise: 'STYLE — concise: prefer the shortest complete wording; short sentences instead of long enumerations.',
  spec: 'STYLE — rigorous spec: structure the enhanced prompt with explicit sections (goal / scope & constraints / expected output); every requirement must be unambiguous and verifiable.',
  brainstorm: 'STYLE — open exploration: phrase the enhanced prompt to invite the agent to propose multiple alternative approaches before converging; still return only the prompt text — do not answer it and do not list ideas yourself.',
}

function sendJson(res, status, value) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-cache' })
  res.end(JSON.stringify(value))
}

/* explorer 由后台进程打开时新窗口会被压在其他窗口后面：开窗后枚举 Shell 窗口，
   按目标目录找到它，ShowWindow + 合成一次 Alt 解锁前台锁，再拉到最前。 */
const FOCUS_EXPLORER_PS = `
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class WbFocus {
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr h);
  [DllImport("user32.dll")] public static extern void keybd_event(byte vk, byte scan, uint flags, UIntPtr extra);
}
"@
Start-Sleep -Milliseconds 350
$dir = $env:DSH_WB_OPEN_DIR
$url = 'file:///' + $dir.Replace('\\','/')
$win = (New-Object -ComObject Shell.Application).Windows() | Where-Object { [Uri]::UnescapeDataString($_.LocationURL) -eq $url } | Select-Object -First 1
if ($win) {
  $h = [IntPtr]$win.HWND
  [WbFocus]::ShowWindow($h, 9) | Out-Null
  [WbFocus]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero)
  [WbFocus]::SetForegroundWindow($h) | Out-Null
  [WbFocus]::BringWindowToTop($h) | Out-Null
  [WbFocus]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
}
`
function focusExplorerWindow(dir) {
  try {
    const encoded = Buffer.from(FOCUS_EXPLORER_PS, 'utf16le').toString('base64')
    const child = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encoded], {
      stdio: 'ignore',
      windowsHide: true,
      env: { ...process.env, DSH_WB_OPEN_DIR: dir },
    })
    child.on('error', () => { /* 激活失败不影响打开目录 */ })
  } catch { /* 同上 */ }
}

/* ---- 设置页页脚：版本号/仓库地址直接读本包 package.json，发布新版本不用手改常量。 ---- */
const PLUGIN_META_URL = new URL('./package.json', import.meta.url)
let pluginMetaCache = null
async function pluginMeta() {
  if (pluginMetaCache !== null) return pluginMetaCache
  try {
    const pkg = JSON.parse(await readFile(PLUGIN_META_URL, 'utf8'))
    pluginMetaCache = {
      name: String(pkg.name ?? 'dsh-familiars'),
      version: String(pkg.version ?? ''),
      repo: String(pkg.repository?.url ?? '').replace(/^git\+/, '').replace(/\.git$/, ''),
      homepage: String(pkg.homepage ?? ''),
    }
  } catch {
    pluginMetaCache = { name: 'dsh-familiars', version: '', repo: '', homepage: '' }
  }
  return pluginMetaCache
}

function readJsonBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(Object.assign(new Error('body too large'), { code: 'body_too_large' }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(Object.assign(new Error('invalid json'), { code: 'invalid_json' }))
      }
    })
    req.on('error', reject)
  })
}

function stripWrappingQuotes(text) {
  return text.trim().replace(/^["'“”‘’]|["'“”‘’]$/g, '')
}

/* ---- 宠物目录与 Codex 内置导入（自 theme index.js 迁入）----
   宠物库目录沿用 ~/.dsh/workbuddy-theme/pets（内置 Codex 宠物导入处），
   历史数据零迁移；Codex 桌面版内置精灵表从 app.asar 抽出，按文件大小增量更新。 */
async function petDirs() {
  const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
  // 本插件的宠物库（内置 Codex 宠物导入处）优先，Codex 用户 drop-in 目录其次。
  const roots = [join(home, 'workbuddy-theme', 'pets'), join(homedir(), '.codex', 'pets')]
  const seen = new Map()
  for (const root of roots) {
    let names
    try {
      names = await readdir(root, { withFileTypes: true })
    } catch {
      continue
    }
    for (const entry of names) {
      if (!entry.isDirectory() || !CLEAN_ID.test(entry.name) || seen.has(entry.name)) continue
      seen.set(entry.name, join(root, entry.name))
    }
  }
  return seen
}

async function readManifest(dir, id) {
  try {
    const raw = await readFile(join(dir, 'pet.json'), 'utf8')
    const json = JSON.parse(raw)
    return {
      id,
      name: typeof json.displayName === 'string' && json.displayName !== '' ? json.displayName : id,
      // Codex 契约清单写的是 spriteVersionNumber，自造清单可能写 version；两者都认。
      version: Number(json.version ?? json.spriteVersionNumber) || 1,
    }
  } catch {
    return null
  }
}

const CODEX_SPRITE_ENTRY = /^([a-z0-9][a-z0-9-]*)-spritesheet-v\d+\.([0-9a-f]+)\.webp$/

function codexPetDisplayName(id) {
  return id.replace(/(^|-)([a-z])/g, (m, head, ch) => head + ch.toUpperCase())
}

function appxInstallLocation() {
  return new Promise((resolve) => {
    const child = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', '(Get-AppxPackage OpenAI.Codex).InstallLocation'], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true })
    let out = ''
    child.stdout.on('data', (chunk) => { out += chunk })
    child.on('error', () => resolve(null))
    child.on('close', () => resolve(out.trim() || null))
  })
}

async function locateCodexAsar() {
  const override = process.env.DSH_WORKBUDDY_CODEX_ASAR
  if (override && existsSync(override)) return override
  if (process.platform !== 'win32') return null
  const winApps = 'C:\\Program Files\\WindowsApps'
  let dirs = []
  try {
    dirs = (await readdir(winApps)).filter((n) => /^OpenAI\.Codex_/i.test(n))
  } catch { /* WindowsApps 通常禁止列目录，退回 Appx 接口 */ }
  if (dirs.length === 0) {
    const location = await appxInstallLocation()
    if (location) dirs = [basename(location)]
  }
  for (const name of dirs) {
    const asar = join(winApps, name, 'app', 'resources', 'app.asar')
    if (existsSync(asar)) return asar
  }
  return null
}

async function extractCodexBuiltinsFromAsar(asarPath) {
  const fh = await fsOpen(asarPath, 'r')
  try {
    const head = Buffer.alloc(16)
    await fh.read(head, 0, 16, 0)
    const headerSize = head.readUInt32LE(4)
    const jsonLen = head.readUInt32LE(12)
    const headerBuf = Buffer.alloc(jsonLen)
    await fh.read(headerBuf, 0, jsonLen, 16)
    const header = JSON.parse(headerBuf.toString('utf8'))
    const base = 8 + headerSize
    const entries = []
    const walk = (node) => {
      for (const [key, value] of Object.entries(node.files ?? {})) {
        if (value.files) walk(value)
        else entries.push([key, value])
      }
    }
    walk(header)
    const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
    const outRoot = join(home, 'workbuddy-theme', 'pets')
    const out = []
    for (const [name, entry] of entries) {
      const match = CODEX_SPRITE_ENTRY.exec(name)
      if (!match) continue
      const id = match[1]
      const dir = join(outRoot, id)
      const target = join(dir, 'spritesheet.webp')
      let stale = true
      try {
        stale = (await stat(target)).size !== entry.size
      } catch { /* 首次导入 */ }
      if (!stale) {
        out.push(id)
        continue
      }
      const slice = Buffer.alloc(entry.size)
      await fh.read(slice, 0, entry.size, base + Number(entry.offset))
      await mkdir(dir, { recursive: true })
      await writeFile(target, slice)
      await writeFile(join(dir, 'pet.json'), JSON.stringify({
        id,
        displayName: codexPetDisplayName(id),
        spriteVersionNumber: 2,
        spritesheetPath: 'spritesheet.webp',
      }, null, 2) + '\n', 'utf8')
      out.push(id)
    }
    return out
  } finally {
    await fh.close()
  }
}

let codexPetExtract = null
function extractCodexBuiltins() {
  if (codexPetExtract) return codexPetExtract
  codexPetExtract = (async () => {
    try {
      const asar = await locateCodexAsar()
      if (!asar) return []
      return await extractCodexBuiltinsFromAsar(asar)
    } catch { /* 没装 Codex / 版本不兼容：宠物列表照常，只是没有内置那只批 */
      return []
    }
  })()
  return codexPetExtract
}

async function listPets() {
  try { await extractCodexBuiltins() } catch { /* 导入失败不阻塞列表 */ }
  const out = []
  for (const [id, dir] of await petDirs()) {
    const meta = await readManifest(dir, id)
    if (meta === null) continue
    // 精灵表支持 webp 与 png（契约两者都允许；技能生成的通常是 png）。
    let sheet = null
    for (const name of ['spritesheet.webp', 'spritesheet.png']) {
      try {
        await readFile(join(dir, name))
        sheet = name
        break
      } catch { /* 试下一种 */ }
    }
    if (sheet === null) continue
    meta.url = `${BASE}/asset/${encodeURIComponent(id)}`
    out.push(meta)
  }
  out.sort((a, b) => a.name.localeCompare(b.name, 'zh'))
  return out
}

/* ---- 桌面宠物窗：DSH 桌面主窗之外的一只独立透明置顶宠物（自 theme index.js 迁入）。
   宿主进程本身是 Electron 的 Node 模式，拿不到 BrowserWindow，所以借本机
   现成的 Electron 运行时拉起 pet-window/ 这个小应用；页面与数据都走回环接口，
   点「打开会话」只把会话 id 排进队列，主窗里的客户端轮询后调 openSession。 */
const PET_PAGE_DIR = join(dirname(fileURLToPath(import.meta.url)), 'pet-window')
let petWindowChild = null
let petWindowError = ''
let petWindowPetId = ''
let petWindowStartedAt = 0
let petWindowReadyAt = 0
let petWindowReadyProblem = ''
let pendingOpenSessionId = null
let pendingOpenSessionAt = 0
let pendingOpenSessionWorkspace = ''
let petWindowExitHooked = false
let petWindowScale = null
/* 彩蛋给桌宠窗的一次性指令：宠物页 300ms 轮询 state 时取走，按 at 去重。
   action 播动作（wave/hop），toast 在气泡窗弹一条纯文本（4 秒自收）。 */
let petWindowPendingAction = null
let petWindowPendingToast = null
/* 对话区滚动蒙层联动：离开对话底部时把桌宠淡化，回到底部恢复。
   主题包 client 在 followingTail 变化时 POST /deskpet/shade，
   宠物页 300ms 轮询 state 取走这个值，给精灵加/去 .shade-dim。 */
let petWindowShadeDim = false
let petThinkingState = { sessionId: '', thinking: false, at: 0 }

function currentPetThinkingState() {
  if (Date.now() - petThinkingState.at > 10_000) return { sessionId: '', thinking: false }
  return { sessionId: petThinkingState.sessionId, thinking: petThinkingState.thinking }
}

function clampPetScale(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return 1
  return Math.max(0.75, Math.min(1.5, Math.round(n * 100) / 100))
}

async function loadPetWindowScale() {
  if (petWindowScale !== null) return petWindowScale
  try {
    const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
    const raw = await readFile(join(home, 'workbuddy-theme', 'pet-window.json'), 'utf8')
    petWindowScale = clampPetScale(JSON.parse(raw)?.scale)
  } catch { petWindowScale = 1 }
  return petWindowScale
}

function hookPetWindowExit() {
  if (petWindowExitHooked) return
  petWindowExitHooked = true
  process.once('exit', () => {
    try { petWindowChild?.kill() } catch { /* 已退出 */ }
  })
}

function electronRuntimePath() {
  const exe = process.platform === 'win32' ? 'electron.exe' : 'electron'
  const home = homedir()
  const candidates = [
    process.env.DSH_WORKBUDDY_PET_ELECTRON,
    join(home, '.dsh', 'workbuddy-theme', 'runtime', 'electron', exe),
    join(home, '.agent-acta', 'widget-runtime', 'node_modules', 'electron', 'dist', exe),
    process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'electron', 'dist', exe) : '',
    process.env.APPDATA ? join(process.env.APPDATA, 'npm', 'node_modules', 'electron', 'dist', exe) : '',
    join(home, 'node_modules', 'electron', 'dist', exe),
  ]
  for (const candidate of candidates) {
    if (!candidate) continue
    try { if (existsSync(candidate)) return candidate } catch { /* 忽略不可读路径 */ }
  }
  return null
}

function petWindowOpen() {
  return petWindowChild !== null && petWindowChild.exitCode === null && !petWindowChild.killed
}

/* 宿主被强杀/非正常退出时，杀宠物进程的 exit 钩子不会执行，旧宠物会滞留
   （心跳 45s 内新宿主起来甚至会一直赖着）。新宿主拉起宠物前按 PID 锁文件清掉旧的：
   tasklist 确认 pid 存在且确实是 electron.exe 再杀，防止 pid 被复用误伤别人。 */
function killStalePetWindow() {
  try {
    const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
    const pidFile = join(home, 'workbuddy-theme', 'pet-window.pid')
    readFile(pidFile, 'utf8').then((raw) => {
      const pid = parseInt(String(raw).trim(), 10)
      if (!Number.isFinite(pid) || pid <= 0) return
      if (petWindowOpen() && petWindowChild.pid === pid) return
      probeTasklist(pid).then((image) => {
        if (!/electron\.exe/i.test(image)) return
        const killer = spawn('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true })
        killer.on('error', () => { /* 没有 taskkill 就放弃 */ })
      }).catch(() => { /* 旧锁文件无效，忽略 */ })
    }).catch(() => { /* 没有锁文件=没有旧宠物 */ })
  } catch { /* 忽略 */ }
}

function probeTasklist(pid) {
  return new Promise((resolve, reject) => {
    const probe = spawn('tasklist', ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'], { windowsHide: true })
    let out = ''
    probe.stdout.on('data', (chunk) => { out += chunk })
    probe.on('error', reject)
    probe.on('close', () => resolve(out))
  })
}

/* 0.3.0 起宿主的 Connection 移除了 authenticatedUrl，启动令牌改由 Token 服务持有。
   宿主自己打印/打开 dsh web 链接时走 webserver/entry-url 事件收集入口地址；插件也
   发同一个事件就能同步拿到带 ?token= 的根地址。宠物窗先拿它换签名 Cookie，
   之后的页面与接口请求才过得了宿主的准入。 */
function petAuthEntryUrl(ctx, webServer, port) {
  const baseUrl = `http://127.0.0.1:${port}/`
  try {
    const entries = []
    ctx.emit(webServer, 'webserver/entry-url', baseUrl, entries)
    const root = new URL(baseUrl)
    for (const entry of entries) {
      try {
        const url = new URL(entry?.url)
        if (url.origin !== root.origin || url.pathname !== root.pathname) continue
        if (url.searchParams.getAll('token').length !== 1 || !url.searchParams.get('token')) continue
        return url.href
      } catch { /* 非 URL 条目跳过 */ }
    }
  } catch { /* 旧宿主没有这个事件 */ }
  return ''
}

function startPetWindow(ctx, petId) {
  killStalePetWindow()
  if (typeof petId === 'string' && petId !== '') petWindowPetId = petId
  if (petWindowOpen()) return { ok: true, open: true, petId: petWindowPetId }
  const electron = electronRuntimePath()
  if (!electron) {
    petWindowError = '缺少 Electron 运行时：可安装任意 Electron（如 npm i -g electron），或设置环境变量 DSH_WORKBUDDY_PET_ELECTRON 指向 electron.exe；装了 agent-acta 插件也会自动复用它的运行时。'
    return { ok: false, open: false, error: petWindowError }
  }
  let webServer = null
  let port = 0
  try {
    webServer = ctx.get('webServer') ?? null
    port = webServer?.port ?? 0
  } catch { /* 未就绪 */ }
  if (!port) {
    petWindowError = '宿主 webServer 还未就绪'
    return { ok: false, open: false, error: petWindowError }
  }
  const url = new URL(`http://127.0.0.1:${port}${PET_WINDOW_BASE}/page`)
  if (petWindowPetId) url.searchParams.set('pet', petWindowPetId)
  let launchUrl = url.href
  // 新宿主：根地址上的 token 只用于换 Cookie，页面本身不能带 token（非根路径会被拒）。
  const bootUrl = petAuthEntryUrl(ctx, webServer, port)
  if (!bootUrl) {
    try {
      const connection = ctx.get('connection')
      if (connection !== undefined && connection !== null && typeof connection.authenticatedUrl === 'function') {
        launchUrl = connection.authenticatedUrl(url.href)
      }
    } catch { /* 老宿主没有 connection，裸回环也能取到页面 */ }
  }
  const env = { ...process.env, DSH_WB_PET_URL: launchUrl, DSH_WB_PET_BOOT_URL: bootUrl, DSH_HOME: process.env.DSH_HOME ?? join(homedir(), '.dsh') }
  delete env.ELECTRON_RUN_AS_NODE
  hookPetWindowExit()
  let child
  try {
    child = spawn(electron, [PET_PAGE_DIR], { env, stdio: 'ignore', windowsHide: true })
  } catch (error) {
    petWindowError = '宠物窗启动失败：' + String(error?.message ?? error)
    return { ok: false, open: false, error: petWindowError }
  }
  petWindowChild = child
  petWindowError = ''
  petWindowStartedAt = Date.now()
  petWindowReadyAt = 0
  petWindowReadyProblem = ''
  child.once('error', (error) => {
    petWindowError = '宠物窗进程出错：' + String(error?.message ?? error)
    if (petWindowChild === child) petWindowChild = null
  })
  child.once('exit', () => {
    if (petWindowChild === child) {
      petWindowChild = null
      petWindowStartedAt = 0
      petWindowReadyAt = 0
      petWindowReadyProblem = ''
    }
  })
  return { ok: true, open: true, petId: petWindowPetId }
}

function stopPetWindow() {
  const child = petWindowChild
  petWindowChild = null
  petWindowStartedAt = 0
  petWindowReadyAt = 0
  petWindowReadyProblem = ''
  if (!child) return
  try { child.kill() } catch { /* 已退出 */ }
}

/* ---- 会话活动：宠物气泡的活动数据源（自 theme index.js 迁入）----
   会话日志是逐帧追加的 zstd；只取最近 24 个改动过的会话，
   解压后还原标题、状态、最后一条消息。 */
const ACTIVITY_LIMIT = 8
const ACTIVITY_SCAN_LIMIT = 24
const ACTIVITY_RUNNING_FRESH_MS = 30 * 60 * 1000
const ACTIVITY_CACHE_TTL_MS = 2_000
const activityFileCache = new Map()
let activityInflight = null
let activitySnapshotCache = null

function decompressSessionLog(buf) {
  // zstd 帧头 0x28b52ffd：日志是逐帧追加的，按 magic 切帧逐段解压。
  const offs = []
  for (let i = 0; i < buf.length - 3; i++) {
    if (buf[i] === 0x28 && buf[i + 1] === 0xb5 && buf[i + 2] === 0x2f && buf[i + 3] === 0xfd) offs.push(i)
  }
  let text = ''
  for (let k = 0; k < offs.length; k++) {
    const end = k + 1 < offs.length ? offs[k + 1] : buf.length
    try { text += zstdDecompressSync(buf.subarray(offs[k], end)).toString('utf8') } catch { /* 跳过坏帧 */ }
  }
  return text
}

function cleanSessionText(text) {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*>#]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function sessionTextOf(content) {
  if (!Array.isArray(content)) return ''
  const parts = []
  for (const block of content) {
    if (block && block.type === 'text' && typeof block.text === 'string' && block.text !== '') parts.push(block.text)
  }
  return parts.join(' ').trim()
}

function activityStatus(openTurn, lastReason, fresh) {
  if (openTurn) return fresh ? 'running' : 'interrupted'
  if (lastReason === 'failed' || lastReason === 'error') return 'failed'
  if (lastReason === 'interrupted' || lastReason === 'canceled' || lastReason === 'cancelled') return 'interrupted'
  if (lastReason === 'completed') return 'completed'
  return 'idle'
}

async function parseActivityFile(path, info) {
  const cached = activityFileCache.get(path)
  if (cached !== undefined && cached.mtimeMs === info.mtimeMs && cached.size === info.size) return cached.record
  let buf
  try { buf = await readFile(path) } catch { return null }
  const text = decompressSessionLog(buf)
  let meta = null
  let title = ''
  let openTurn = false
  let lastReason
  let lastTime = 0
  let lastUserText = ''
  let lastAssistantText = ''
  let turnAssistantText = ''
  for (const line of text.split('\n')) {
    if (!line) continue
    let event
    try { event = JSON.parse(line) } catch { continue }
    const time = Number(event.time)
    if (Number.isFinite(time) && time > lastTime) lastTime = time
    if (event.type === 'session') {
      meta = event
      if (Number.isFinite(Number(event.createdAt)) && lastTime === 0) lastTime = Number(event.createdAt)
      continue
    }
    if (event.type === 'session/title' && event.data && typeof event.data.title === 'string') {
      title = event.data.title.trim()
      continue
    }
    if (event.type === 'turn/start') {
      openTurn = true
      lastReason = undefined
      turnAssistantText = ''
      continue
    }
    if (event.type === 'turn/end') {
      openTurn = false
      lastReason = event.data && event.data.reason && typeof event.data.reason.kind === 'string' ? event.data.reason.kind : 'completed'
      continue
    }
    if (event.type === 'user/message') {
      const value = sessionTextOf(event.data && event.data.content)
      if (value !== '') lastUserText = value
      continue
    }
    if (event.type === 'assistant/message') {
      const value = sessionTextOf(event.data && event.data.message && event.data.message.content)
      if (value !== '') {
        lastAssistantText = value
        turnAssistantText = value
      }
    }
  }
  const id = meta && typeof meta.id === 'string' ? meta.id : basename(dirname(path))
  const cwd = meta && typeof meta.cwd === 'string' ? meta.cwd : ''
  if (meta !== null && Number(meta.delegationDepth) > 0) {
    activityFileCache.set(path, { mtimeMs: info.mtimeMs, size: info.size, record: null })
    return null
  }
  const firstUserLine = cleanSessionText(lastUserText.split('\n').map((line) => line.trim()).find(Boolean) ?? '')
  if (title === '') title = firstUserLine.length > 60 ? firstUserLine.slice(0, 60) : firstUserLine
  const detail = cleanSessionText((openTurn ? turnAssistantText : lastAssistantText) || lastUserText)
  if (title === '' && detail === '') {
    activityFileCache.set(path, { mtimeMs: info.mtimeMs, size: info.size, record: null })
    return null
  }
  const fresh = Date.now() - info.mtimeMs < ACTIVITY_RUNNING_FRESH_MS
  const record = {
    id,
    title: title === '' ? '未命名会话' : title,
    workspace: cwd === '' ? '' : basename(cwd),
    status: activityStatus(openTurn, lastReason, fresh),
    detail: detail.length > 180 ? detail.slice(0, 180) + '…' : detail,
    updatedAt: lastTime > 0 ? lastTime : Math.trunc(info.mtimeMs),
  }
  activityFileCache.set(path, { mtimeMs: info.mtimeMs, size: info.size, record })
  return record
}

async function activitySnapshot() {
  const now = Date.now()
  if (activitySnapshotCache !== null && now - activitySnapshotCache.at < ACTIVITY_CACHE_TTL_MS) {
    return activitySnapshotCache.value
  }
  if (activityInflight !== null) return activityInflight
  activityInflight = (async () => {
    const files = await sessionFiles()
    const stats = await Promise.all(files.map(async (path) => {
      try {
        const info = await stat(path)
        return { path, mtimeMs: info.mtimeMs, size: info.size }
      } catch { return null }
    }))
    const recent = stats
      .filter((item) => item !== null)
      .sort((a, b) => b.mtimeMs - a.mtimeMs)
      .slice(0, ACTIVITY_SCAN_LIMIT)
    const records = (await Promise.all(recent.map((item) => parseActivityFile(item.path, item)))).filter((item) => item !== null)
    records.sort((a, b) => b.updatedAt - a.updatedAt)
    const value = { sessions: records.slice(0, ACTIVITY_LIMIT), scannedAt: Date.now() }
    activitySnapshotCache = { at: Date.now(), value }
    return value
  })().finally(() => { activityInflight = null })
  return activityInflight
}

function resolveDefaultRoute(ctx) {
  try {
    const selection = ctx.get('agentDefaultModel')?.currentSelection?.()
    if (selection && typeof selection.provider === 'string' && typeof selection.model === 'string') {
      return { provider: selection.provider, model: selection.model }
    }
  } catch { /* 服务缺失时返回空 */ }
  return null
}

/* ---- 会话用量聚合：扫 ~/.dsh/sessions/*.jsonl.zstd，按本地日期汇总 token/会话数。
   只读数据，不持久化；按文件 mtime+size 缓存解析结果，重复请求只重扫改动过的文件。
   解析缓存文件沿用 theme 时代的 data/dsh-workbuddy-theme/usage-cache.json：
   历史数据零迁移，theme 侧同组路由已随拆分摘除，本文件是唯一读写方。 */
const USAGE_BASE = '/dsh-familiars/usage'
const USAGE_DAYS = 371
const USAGE_CONCURRENCY = 8
const usageCache = new Map()

function dayKeyOf(ms) {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

async function sessionFiles() {
  const out = []
  async function walk(dir) {
    let entries
    try { entries = await readdir(dir, { withFileTypes: true }) } catch { return }
    for (const e of entries) {
      const p = join(dir, e.name)
      if (e.isDirectory()) await walk(p)
      else if (e.name.endsWith('.jsonl.zstd')) out.push(p)
    }
  }
  await walk(join(homedir(), '.dsh', 'sessions'))
  return out
}

async function parseSessionFile(path, info) {
  const cached = usageCache.get(path)
  if (cached !== undefined && cached.mtimeMs === info.mtimeMs && cached.size === info.size) return cached.perDay
  let buf
  try { buf = await readFile(path) } catch { return new Map() }
  // zstd 帧头 0x28b52ffd：日志是逐帧追加的，按 magic 切帧逐段解压。
  const offs = []
  for (let i = 0; i < buf.length - 3; i++) {
    if (buf[i] === 0x28 && buf[i + 1] === 0xb5 && buf[i + 2] === 0x2f && buf[i + 3] === 0xfd) offs.push(i)
  }
  let text = ''
  for (let k = 0; k < offs.length; k++) {
    const end = k + 1 < offs.length ? offs[k + 1] : buf.length
    try { text += zstdDecompressSync(buf.subarray(offs[k], end)).toString('utf8') } catch { /* 跳过坏帧 */ }
  }
  const sid = basename(dirname(path))
  const perDay = new Map()
  for (const line of text.split('\n')) {
    if (!line) continue
    let j
    try { j = JSON.parse(line) } catch { continue }
    const key = dayKeyOf(j.time)
    if (j.type === 'turn/start') {
      // 「轮」按用户轮次（turn/start）计，不是 assistant 步骤数。
      const rec = perDay.get(key) ?? { t: 0, f: 0, r: 0, sids: new Set() }
      rec.r += 1
      rec.sids.add(sid)
      perDay.set(key, rec)
      continue
    }
    if (j.type !== 'assistant/message' || j.data == null || j.data.usage == null) continue
    const u = j.data.usage
    const total = Number.isFinite(u.totalTokens) ? u.totalTokens : (u.inputTokens ?? 0) + (u.outputTokens ?? 0) + (u.cacheReadTokens ?? 0)
    if (!Number.isFinite(total) || total <= 0) continue
    const rec = perDay.get(key) ?? { t: 0, f: 0, r: 0, sids: new Set() }
    rec.t += total
    rec.f += (u.inputTokens ?? 0) + (u.outputTokens ?? 0)
    rec.sids.add(sid)
    perDay.set(key, rec)
  }
  usageCache.set(path, { mtimeMs: info.mtimeMs, size: info.size, perDay })
  return perDay
}

/* ---- 解析结果持久化：历史会话文件永不变化，重启后从磁盘缓存直接取，
   只重扫 mtime/size 变动的文件（基本只有今天在追加的会话）。 ---- */
const USAGE_STORE_FILE = 'usage-cache.json'
const serializePerDay = (perDay) => Object.fromEntries(
  [...perDay].map(([k, v]) => [k, [v.t, v.f, v.r, [...v.sids]]]),
)
const revivePerDay = (d) => new Map(
  Object.entries(d).map(([k, [t, f, r, sids]]) => [k, { t, f, r, sids: new Set(sids) }]),
)

function usageStorePath(ctx) {
  let root
  try { root = ctx.get?.('profileContext')?.dir } catch { /* profileContext 未注入 */ }
  if (!root) root = join(homedir(), '.dsh', 'profiles', 'desktop')
  return join(root, 'data', 'dsh-workbuddy-theme', USAGE_STORE_FILE)
}

async function loadUsageStore(ctx) {
  try {
    const j = JSON.parse(await readFile(usageStorePath(ctx), 'utf8'))
    if (j && j.version === 2 && typeof j.files === 'object') return j
  } catch { /* 缺文件或坏文件都当空缓存 */ }
  return { version: 2, files: {} }
}

async function saveUsageStore(ctx, store) {
  const path = usageStorePath(ctx)
  const tmp = `${path}.${process.pid}.tmp`
  try {
    await mkdir(dirname(path), { recursive: true })
    await writeFile(tmp, JSON.stringify(store))
    await rename(tmp, path)
  } catch {
    await unlink(tmp).catch(() => {})
  }
}

/* ---- 彩蛋进度持久化：与用量缓存同目录，客户端全权维护内容，
   宿主只做整份读/写（tmp + rename 原子替换），不解析规则。 ---- */
const EGGS_STORE_FILE = 'easterEggs.json'
const EGGS_STORE_MAX_BYTES = 64 * 1024

function eggsStorePath(ctx) {
  let root
  try { root = ctx.get?.('profileContext')?.dir } catch { /* profileContext 未注入 */ }
  if (!root) root = join(homedir(), '.dsh', 'profiles', 'desktop')
  return join(root, 'data', 'dsh-workbuddy-theme', EGGS_STORE_FILE)
}

async function loadEggsStore(ctx) {
  try {
    const raw = await readFile(eggsStorePath(ctx), 'utf8')
    if (raw.length > EGGS_STORE_MAX_BYTES) return null
    const json = JSON.parse(raw)
    if (json !== null && typeof json === 'object' && !Array.isArray(json)) return json
  } catch { /* 缺文件或坏文件都当空 */ }
  return null
}

async function saveEggsStore(ctx, value) {
  const path = eggsStorePath(ctx)
  const tmp = `${path}.${process.pid}.tmp`
  try {
    await mkdir(dirname(path), { recursive: true })
    await writeFile(tmp, JSON.stringify(value))
    await rename(tmp, path)
    return true
  } catch {
    await unlink(tmp).catch(() => {})
    return false
  }
}

/* 冷扫描要几十秒：启动后预热一次。并发请求共享同一次扫描，不重复解压。 */
let usageInflight = null
function usageHeatmap(ctx) {
  if (usageInflight === null) {
    usageInflight = usageHeatmapScan(ctx).finally(() => { usageInflight = null })
  }
  return usageInflight
}

async function usageHeatmapScan(ctx) {
  const files = await sessionFiles()
  const store = ctx === undefined ? { version: 2, files: {} } : await loadUsageStore(ctx)
  const merged = new Map()
  let storeDirty = false
  for (let i = 0; i < files.length; i += USAGE_CONCURRENCY) {
    const results = await Promise.all(files.slice(i, i + USAGE_CONCURRENCY).map(async (path) => {
      const info = await stat(path)
      const hot = usageCache.get(path)
      let perDay
      if (hot !== undefined && hot.mtimeMs === info.mtimeMs && hot.size === info.size) {
        perDay = hot.perDay
      } else {
        const stored = store.files[path]
        if (stored !== undefined && stored.m === info.mtimeMs && stored.s === info.size) {
          perDay = revivePerDay(stored.d)
          usageCache.set(path, { mtimeMs: info.mtimeMs, size: info.size, perDay })
        } else {
          perDay = await parseSessionFile(path, info)
          store.files[path] = { m: info.mtimeMs, s: info.size, d: serializePerDay(perDay) }
          storeDirty = true
        }
      }
      return perDay
    }))
    for (const perDay of results) {
      for (const [key, rec] of perDay) {
        const acc = merged.get(key) ?? { t: 0, f: 0, r: 0, sids: new Set() }
        acc.t += rec.t
        acc.f += rec.f
        acc.r += rec.r
        for (const sid of rec.sids) acc.sids.add(sid)
        merged.set(key, acc)
      }
    }
  }
  if (storeDirty && ctx !== undefined) await saveUsageStore(ctx, store)
  const today = new Date()
  const days = []
  let total = 0
  let fresh = 0
  let activeDays = 0
  for (let i = USAGE_DAYS - 1; i >= 0; i--) {
    const key = dayKeyOf(new Date(today.getFullYear(), today.getMonth(), today.getDate() - i).getTime())
    const rec = merged.get(key)
    const t = rec?.t ?? 0
    const f = rec?.f ?? 0
    const r = rec?.r ?? 0
    days.push({ d: key, t, f, r, s: rec?.sids.size ?? 0 })
    total += t
    fresh += f
    if (r > 0) activeDays += 1
  }
  let streak = 0
  for (let i = days.length - 1; i >= 0; i--) { if (days[i].r > 0) streak += 1; else break }
  return { total, fresh, streak, activeDays, days }
}

/* ---- 自然周对比：本周一 00:00（本地）至今 vs 上周同一时段。
   复用热力图扫描结果（按文件缓存，重复请求只重扫改动文件）。
   上周同时段一条记录都没有时 hasData=false：客户端要明说「无记录」，
   不能把 0 包装成可对比的趋势。 ---- */
async function usageWeekly(ctx) {
  const scan = await usageHeatmapScan(ctx)
  const byKey = new Map(scan.days.map((d) => [d.d, d]))
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const dow = (today.getDay() + 6) % 7 // 周一=0 … 周日=6
  const daysElapsed = dow + 1
  const current = []
  const previous = []
  let curT = 0
  let curF = 0
  let curS = 0
  let curR = 0
  let prevT = 0
  let prevF = 0
  let prevS = 0
  let prevR = 0
  for (let i = 0; i < daysElapsed; i++) {
    const cd = new Date(today)
    cd.setDate(today.getDate() - dow + i)
    const pd = new Date(cd)
    pd.setDate(cd.getDate() - 7)
    const cr = byKey.get(dayKeyOf(cd.getTime()))
    const pr = byKey.get(dayKeyOf(pd.getTime()))
    current.push({ d: dayKeyOf(cd.getTime()), t: cr?.t ?? 0, f: cr?.f ?? 0, s: cr?.s ?? 0, r: cr?.r ?? 0 })
    previous.push({ d: dayKeyOf(pd.getTime()), t: pr?.t ?? 0, f: pr?.f ?? 0, s: pr?.s ?? 0, r: pr?.r ?? 0 })
    curT += cr?.t ?? 0
    curF += cr?.f ?? 0
    curS += cr?.s ?? 0
    curR += cr?.r ?? 0
    prevT += pr?.t ?? 0
    prevF += pr?.f ?? 0
    prevS += pr?.s ?? 0
    prevR += pr?.r ?? 0
  }
  return {
    weekStart: current.length > 0 ? current[0].d : null,
    daysElapsed,
    current: { t: curT, f: curF, s: curS, r: curR, days: current },
    previous: { t: prevT, f: prevF, s: prevS, r: prevR, days: previous },
  }
}

async function listModelCatalog(llm, ctx) {
  const providers = []
  for (const provider of llm.listProviders()) {
    try {
      const models = await llm.listModels(provider.id)
      if (models.length === 0) continue
      providers.push({
        id: provider.id,
        name: typeof provider.name === 'string' && provider.name !== '' ? provider.name : provider.id,
        models: models.map((model) => ({ id: model.id, name: model.name })),
      })
    } catch { /* 单个 provider 失败不影响其它组 */ }
  }
  return { providers, default: resolveDefaultRoute(ctx) }
}

async function runEnhance(ctx, payload) {
  const text = typeof payload?.text === 'string' ? payload.text : ''
  if (text.trim() === '') {
    return { status: 400, body: { error: { code: 'empty_input', message: '输入为空' } } }
  }
  if (text.length > ENHANCE_MAX_INPUT) {
    return { status: 413, body: { error: { code: 'input_too_large', message: '输入过长' } } }
  }
  let llm
  try {
    llm = ctx.get('llm')
  } catch {
    llm = undefined
  }
  if (!llm || typeof llm.prepareCall !== 'function') {
    return { status: 503, body: { error: { code: 'llm_unavailable', message: 'LLM 服务不可用' } } }
  }
  const fallback = resolveDefaultRoute(ctx)
  const provider = typeof payload?.provider === 'string' && payload.provider !== ''
    ? payload.provider
    : fallback?.provider
  const model = typeof payload?.model === 'string' && payload.model !== ''
    ? payload.model
    : fallback?.model
  if (!provider || !model) {
    return { status: 409, body: { error: { code: 'no_model', message: '未找到可用模型路由' } } }
  }
  const signal = AbortSignal.timeout(ENHANCE_TIMEOUT_MS)
  try {
    const call = await llm.prepareCall({ provider, model, maxTokens: ENHANCE_MAX_TOKENS }, signal)
    const style = typeof payload?.style === 'string' ? payload.style : ''
    const styleNote = Object.prototype.hasOwnProperty.call(ENHANCE_STYLES, style) ? ENHANCE_STYLES[style] : ''
    const userText = ENHANCE_USER.replace('{input}', text) + (styleNote === '' ? '' : '\n\n' + styleNote)
    const messages = [{ role: 'user', content: [{ type: 'text', text: userText }] }]
    let output = ''
    for await (const chunk of call.stream({
      ...call.config,
      messages,
      system: ENHANCE_SYSTEM,
      purpose: 'prompt-enhance',
      signal,
    })) {
      if (chunk.type === 'text-delta') output += chunk.text
      else if (chunk.type === 'finish') {
        const kind = chunk.reason?.kind
        if (kind === 'error' || kind === 'aborted') {
          const message = chunk.reason?.failure?.message ?? 'LLM completion failed'
          return {
            status: kind === 'aborted' ? 504 : 502,
            body: { error: { code: kind === 'aborted' ? 'timeout' : 'llm_error', message } },
          }
        }
      }
    }
    const cleaned = stripWrappingQuotes(output)
    if (cleaned === '') {
      return { status: 502, body: { error: { code: 'llm_error', message: '增强结果为空' } } }
    }
    return { status: 200, body: { text: cleaned, provider, model } }
  } catch (error) {
    const code = error?.name === 'TimeoutError' || error?.name === 'AbortError' ? 'timeout' : 'llm_error'
    return { status: code === 'timeout' ? 504 : 502, body: { error: { code, message: String(error?.message ?? error) } } }
  }
}

export function apply(ctx) {
  let webServer
  try {
    webServer = ctx.get('webServer')
  } catch { /* 服务未就绪 */ }
  if (!webServer) return () => {}

  const install = () => {
    const disposers = []
    const add = (route) => { disposers.push(webServer.register(route)) }
    /* 只服务 DSH 内部：renderer 的 fetch 统一带 x-dsh-workbuddy 头，宿主校验。
       浏览器跨站请求发不出自定义头（CORS 预检必失败），裸 curl / 链接预览抓取
       一律 403。与 theme 插件同一头约定，前端无需区分宿主。 */
    const guarded = (req, res) => {
      if (req.headers['x-dsh-workbuddy'] === 'dsh') return true
      sendJson(res, 403, { error: 'forbidden' })
      return false
    }
    add({
      kind: 'prefix',
      path: RESTART_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          if (req.method === 'GET' && url.pathname === RESTART_BASE) {
            if (!guarded(req, res)) return
            sendJson(res, 200, await restartEntryState())
            return
          }
          if (req.method === 'POST' && (url.pathname === `${RESTART_BASE}/install` || url.pathname === `${RESTART_BASE}/uninstall`)) {
            if (!guarded(req, res)) return
            const action = url.pathname.endsWith('/uninstall') ? 'uninstall' : 'install'
            const result = await scheduleRestartEntry(action)
            sendJson(res, result.ok ? 200 : 503, result)
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { ok: false, code: 'patch-failed' })
          else res.end()
        })
      },
    })
    add({
      kind: 'prefix',
      path: USAGE_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          if (req.method === 'GET' && url.pathname === `${USAGE_BASE}/heatmap`) {
            if (!guarded(req, res)) return
            sendJson(res, 200, await usageHeatmap(ctx))
            return
          }
          if (req.method === 'GET' && url.pathname === `${USAGE_BASE}/weekly`) {
            if (!guarded(req, res)) return
            sendJson(res, 200, await usageWeekly(ctx))
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'usage route failed' })
          else res.end()
        })
      },
    })
    add({
      kind: 'prefix',
      path: META_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          if (req.method === 'GET' && url.pathname === `${META_BASE}/state`) {
            if (!guarded(req, res)) return
            sendJson(res, 200, await pluginMeta())
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'meta read failed' })
          else res.end()
        })
      },
    })
    // 增强提示词走独立前缀：webServer 的 prefix 路由只认注册的那一段路径，
    // 挂在别的前缀下会落到宿主兜底（POST 直接 405）。
    add({
      kind: 'prefix',
      path: ENHANCE_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          const path = url.pathname
          if (req.method === 'GET' && path === `${ENHANCE_BASE}/models`) {
            if (!guarded(req, res)) return
            let llm
            try {
              llm = ctx.get('llm')
            } catch {
              llm = undefined
            }
            if (!llm || typeof llm.listProviders !== 'function') {
              sendJson(res, 503, { error: { code: 'llm_unavailable', message: 'LLM 服务不可用' } })
              return
            }
            sendJson(res, 200, await listModelCatalog(llm, ctx))
            return
          }
          if (req.method === 'POST' && path === `${ENHANCE_BASE}/run`) {
            if (!guarded(req, res)) return
            let payload
            try {
              payload = await readJsonBody(req, ENHANCE_MAX_INPUT * 4)
            } catch (error) {
              sendJson(res, error?.code === 'body_too_large' ? 413 : 400, {
                error: { code: error?.code ?? 'bad_request', message: String(error?.message ?? error) },
              })
              return
            }
            const result = await runEnhance(ctx, payload)
            sendJson(res, result.status, result.body)
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'enhance failed' })
          else res.end()
        })
      },
    })
    add({
      kind: 'prefix',
      path: BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          const path = url.pathname
          if (req.method === 'GET' && path === `${BASE}/state`) {
            if (!guarded(req, res)) return
            sendJson(res, 200, { pets: await listPets() })
            return
          }
          if (req.method === 'GET' && path.startsWith(`${BASE}/asset/`)) {
            const id = decodeURIComponent(path.slice(`${BASE}/asset/`.length))
            const dirs = await petDirs()
            const dir = CLEAN_ID.test(id) ? dirs.get(id) : undefined
            if (dir === undefined) {
              sendJson(res, 404, { error: 'pet not found' })
              return
            }
            let bytes = null
            let type = 'image/webp'
            for (const [name, type_] of [['spritesheet.webp', 'image/webp'], ['spritesheet.png', 'image/png']]) {
              try {
                bytes = await readFile(join(dir, name))
                type = type_
                break
              } catch { /* 试下一种 */ }
            }
            if (bytes === null) {
              sendJson(res, 404, { error: 'pet not found' })
              return
            }
            res.writeHead(200, { 'content-type': type, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' })
            res.end(bytes)
            return
          }
          // 打开宠物目录（自制宠物放这里）：只允许本机回环请求触发 explorer。
          if (req.method === 'POST' && path === `${BASE}/open-dir`) {
            const remote = req.socket.remoteAddress ?? ''
            if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remote)) {
              sendJson(res, 403, { ok: false, error: '只允许本机打开文件夹' })
              return
            }
            if (!guarded(req, res)) return
            const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
            const ownDir = join(home, 'workbuddy-theme', 'pets')
            /* 优先打开真的有宠物的目录：Codex 原生 pets 只读借用，非空时它才是
               用户心里的「宠物目录」；自有目录只有导入过宠物才非空。 */
            let dir = ownDir
            try {
              const codexDir = join(homedir(), '.codex', 'pets')
              const entries = await readdir(codexDir)
              if (entries.some((name) => !name.startsWith('.'))) dir = codexDir
            } catch { /* 没有 Codex 目录就开自有目录 */ }
            await mkdir(ownDir, { recursive: true })
            try {
              const child = spawn('explorer', [dir], { stdio: 'ignore', windowsHide: true })
              child.on('error', () => { /* explorer 打不开就忽略 */ })
              focusExplorerWindow(dir)
              sendJson(res, 200, { ok: true, dir })
            } catch (error) {
              sendJson(res, 500, { ok: false, error: String(error?.message ?? error) })
            }
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'pet read failed' })
          else res.end()
        })
      },
    })
    // 宠物活动框：最近会话的只读投影，异常一律降级为空列表（入口不报错）。
    add({
      kind: 'prefix',
      path: ACTIVITY_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          if (req.method === 'GET' && url.pathname === `${ACTIVITY_BASE}/state`) {
            if (!guarded(req, res)) return
            try {
              sendJson(res, 200, await activitySnapshot())
            } catch {
              sendJson(res, 200, { sessions: [], scannedAt: Date.now() })
            }
            return
          }
          if (req.method === 'POST' && url.pathname === `${ACTIVITY_BASE}/open-session`) {
            if (!guarded(req, res)) return
            let payload
            try {
              payload = await readJsonBody(req, 4096)
            } catch {
              sendJson(res, 400, { error: 'bad request' })
              return
            }
            if (typeof payload?.id !== 'string' || payload.id === '') {
              sendJson(res, 400, { error: 'session id required' })
              return
            }
            pendingOpenSessionId = payload.id
            pendingOpenSessionAt = Date.now()
            pendingOpenSessionWorkspace = typeof payload.workspace === 'string' ? payload.workspace : ''
            sendJson(res, 200, { ok: true })
            return
          }
          if (req.method === 'GET' && url.pathname === `${ACTIVITY_BASE}/pending`) {
            if (!guarded(req, res)) return
            // 隐藏页也会轮询。队列不设「先到先得」，而是在 10 秒内对所有声明可见的页面重复投递，
            // 客户端自己做去重；这样即使后台页先拿到，前台页也一定会在下一轮拿到。
            if (url.searchParams.get('visible') !== '1' || pendingOpenSessionId === null || Date.now() - pendingOpenSessionAt > 10_000) {
              pendingOpenSessionId = null
              pendingOpenSessionWorkspace = ''
              sendJson(res, 200, { id: null })
              return
            }
            sendJson(res, 200, { id: pendingOpenSessionId, workspace: pendingOpenSessionWorkspace })
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'activity route failed' })
          else res.end()
        })
      },
    })
    // 彩蛋进度：客户端整份读写，规则判定全在浏览器侧。
    add({
      kind: 'prefix',
      path: EGGS_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          const path = url.pathname
          if (req.method === 'GET' && path === `${EGGS_BASE}/state`) {
            if (!guarded(req, res)) return
            sendJson(res, 200, { state: await loadEggsStore(ctx) })
            return
          }
          if (req.method === 'PUT' && path === `${EGGS_BASE}/state`) {
            if (!guarded(req, res)) return
            let payload
            try {
              payload = await readJsonBody(req, EGGS_STORE_MAX_BYTES)
            } catch (error) {
              sendJson(res, error?.code === 'body_too_large' ? 413 : 400, { error: 'bad request' })
              return
            }
            if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
              sendJson(res, 400, { error: 'state must be an object' })
              return
            }
            const ok = await saveEggsStore(ctx, payload)
            sendJson(res, ok ? 200 : 500, { ok })
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'eggs route failed' })
          else res.end()
        })
      },
    })
    // 桌面宠物窗：页面本体 + 开关/状态。页面无敏感数据，浏览器直接取；状态接口只给应用内。
    add({
      kind: 'prefix',
      path: PET_WINDOW_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          const path = url.pathname
          if (req.method === 'GET' && path === `${PET_WINDOW_BASE}/page`) {
            let html
            try {
              html = await readFile(join(PET_PAGE_DIR, 'index.html'))
            } catch {
              sendJson(res, 500, { error: 'pet window page missing' })
              return
            }
            res.writeHead(200, {
              'content-type': 'text/html; charset=utf-8',
              'cache-control': 'no-store',
              'x-content-type-options': 'nosniff',
            })
            res.end(html)
            return
          }
          if (req.method === 'GET' && path === `${PET_WINDOW_BASE}/state`) {
            if (!guarded(req, res)) return
            sendJson(res, 200, {
              open: petWindowOpen(), petId: petWindowPetId, error: petWindowError, scale: await loadPetWindowScale(),
              startedAt: petWindowStartedAt,
              ready: petWindowOpen() && petWindowReadyAt >= petWindowStartedAt && petWindowReadyAt > 0,
              readyAt: petWindowReadyAt,
              problem: petWindowReadyProblem,
              action: petWindowPendingAction, toast: petWindowPendingToast,
              shadeDim: petWindowShadeDim,
              ...currentPetThinkingState(),
            })
            return
          }
          if (req.method === 'POST' && path === `${PET_WINDOW_BASE}/thinking`) {
            if (!guarded(req, res)) return
            let payload
            try { payload = await readJsonBody(req, 4096) } catch { payload = null }
            if (typeof payload?.sessionId !== 'string' || payload.sessionId.length > 256 || typeof payload?.thinking !== 'boolean') {
              sendJson(res, 400, { error: 'sessionId and thinking required' })
              return
            }
            petThinkingState = { sessionId: payload.sessionId, thinking: payload.thinking, at: Date.now() }
            sendJson(res, 200, { ok: true })
            return
          }
          /* 宠物页报到：页面（含精灵图）真的画出来了才回调这里。页面若被准入拦住，
             脚本根本不执行，客户端就能按「进程在、页面没出来」给出原因。 */
          if (req.method === 'POST' && path === `${PET_WINDOW_BASE}/ready`) {
            if (!guarded(req, res)) return
            let payload
            try { payload = await readJsonBody(req, 4096) } catch { payload = null }
            if (petWindowOpen()) {
              petWindowReadyAt = Date.now()
              petWindowReadyProblem = typeof payload?.problem === 'string' ? payload.problem.slice(0, 64) : ''
            }
            sendJson(res, 200, { ok: true })
            return
          }
          // 彩蛋动作点播：只允许白名单动作名；宠物页按 at 去重，重放不致命。
          if (req.method === 'POST' && path === `${PET_WINDOW_BASE}/action`) {
            if (!guarded(req, res)) return
            let payload
            try { payload = await readJsonBody(req, 4096) } catch { payload = null }
            const name = typeof payload?.action === 'string' ? payload.action : ''
            if (name !== 'wave' && name !== 'hop') {
              sendJson(res, 400, { error: 'action must be wave or hop' })
              return
            }
            petWindowPendingAction = { name, at: Date.now() }
            sendJson(res, 200, { ok: true, open: petWindowOpen() })
            return
          }
          /* 对话区滚动蒙层联动：主题包在离开/回到底部时上报，值是布尔不是一次性指令，
             宠物页轮询 state 读到就给精灵切 .shade-dim。窗没开时也记下，开窗后自然生效。 */
          if (req.method === 'POST' && path === `${PET_WINDOW_BASE}/shade`) {
            if (!guarded(req, res)) return
            let payload
            try { payload = await readJsonBody(req, 4096) } catch { payload = null }
            petWindowShadeDim = payload?.leaving === true
            sendJson(res, 200, { ok: true, shadeDim: petWindowShadeDim })
            return
          }
          // 彩蛋文字气泡：窗没开时直接报 open=false，客户端降级为应用内提示。
          if (req.method === 'POST' && path === `${PET_WINDOW_BASE}/toast`) {
            if (!guarded(req, res)) return
            let payload
            try { payload = await readJsonBody(req, 4096) } catch { payload = null }
            const text = typeof payload?.text === 'string' ? payload.text.trim().slice(0, 32) : ''
            if (text === '') {
              sendJson(res, 400, { error: 'text required' })
              return
            }
            const open = petWindowOpen()
            if (open) petWindowPendingToast = { text, at: Date.now() }
            sendJson(res, 200, { ok: true, open })
            return
          }
          if (req.method === 'POST' && path === `${PET_WINDOW_BASE}/scale`) {
            if (!guarded(req, res)) return
            let payload
            try { payload = await readJsonBody(req, 4096) } catch { payload = null }
            const n = Number(payload?.scale)
            if (!Number.isFinite(n)) {
              sendJson(res, 400, { error: 'scale required' })
              return
            }
            petWindowScale = clampPetScale(n)
            sendJson(res, 200, { ok: true, scale: petWindowScale })
            return
          }
          if (req.method === 'POST' && path === `${PET_WINDOW_BASE}/open`) {
            if (!guarded(req, res)) return
            let payload
            try { payload = await readJsonBody(req, 4096) } catch { payload = null }
            sendJson(res, 200, startPetWindow(ctx, payload?.pet))
            return
          }
          if (req.method === 'POST' && path === `${PET_WINDOW_BASE}/close`) {
            if (!guarded(req, res)) return
            stopPetWindow()
            sendJson(res, 200, { ok: true, open: false })
            return
          }
          if (req.method === 'POST' && path === `${PET_WINDOW_BASE}/pet`) {
            if (!guarded(req, res)) return
            let payload
            try { payload = await readJsonBody(req, 4096) } catch { payload = null }
            if (typeof payload?.pet === 'string' && payload.pet !== '') petWindowPetId = payload.pet
            sendJson(res, 200, { ok: true, petId: petWindowPetId })
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'pet window route failed' })
          else res.end()
        })
      },
    })
    // 冷扫描在启动后自动预热：首次打开概览卡就是缓存好的结果，不用等几十秒。
    setTimeout(() => { void usageHeatmap(ctx).catch(() => {}) }, 3000)
    return () => {
      stopPetWindow()
      for (const dispose of disposers) {
        try { dispose?.() } catch { /* 已注销 */ }
      }
    }
  }
  /* 路由注册跟生命周期回收：热重载会再次 apply，旧路由不注销就撞
     「webserver: duplicate prefix route」。用 ctx.effect 托管，退化时手动返回注销函数。 */
  if (typeof ctx.effect === 'function') {
    try {
      ctx.effect(install, 'dsh-familiars: http routes')
      return
    } catch { /* 宿主不支持 effect，退回直接注册 */ }
  }
  return install()
}
