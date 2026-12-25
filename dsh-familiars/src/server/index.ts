// dsh-familiars — 宿主端（node）。
//
// 浏览器侧效果全在 client.js（独立包，不依赖 dsh-workbuddy-theme）。
// 宿主端当前挂：用量聚合（概览卡数据源）+ 增强提示词（ctx.llm 副调用）。
// 宠物目录、活动框、桌宠窗等路由随拆分批次后续迁入。
import { appendFile, mkdir, readdir, readFile, rename, rm, stat, unlink, writeFile, open as fsOpen } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { zstdDecompressSync, zstdDecompress as zstdDecompressCb } from 'node:zlib'
import { promisify } from 'node:util'
import type { ChildProcess } from 'node:child_process'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { installRestartMenu, restartMenuStatus, uninstallRestartMenu } from './restart-patch.js'
import { filterDsmlStream } from './dsml-guard.js'
import {
  YEAR_REPORT_DEADLINE,
  yearRangeMs,
  YEAR_REPORT_YEAR,
  emptyAgg,
  parseSessionText,
  mergeAggInto,
  serializeAgg,
  reviveAgg,
  summarize,
} from './year-report.js'
import type { SerializedYearAgg, YearAgg } from './year-report.js'
import {
  MODEL_DEFAULTS_BASE,
  installModelDefaults,
  modelDefaultsView,
  updateModelDefault,
} from './model-defaults.js'
import { createBalanceService } from './balance.js'

/** JSON 请求体、会话事件与磁盘缓存来自外部数据，字段在原有运行时分支中校验。 */
type UnknownJson = any
interface ElectronProcess extends NodeJS.Process { resourcesPath?: string }
interface BuiltinActionManifest { file?: unknown; frames?: unknown; loop?: unknown; bytes?: unknown }
interface SessionHistoryMessage { role: 'user' | 'assistant'; text: string }
interface ModelInfo { id: string; name: string }
interface ModelProviderInfo { id: string; name?: string; models: ModelInfo[] }
interface StreamHookOptions { [key: string]: unknown }
interface YearReportSummary extends ReturnType<typeof summarize> { files: number }
interface HttpRequestError extends Error { code?: string }
function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}
function errorCode(error: unknown): string | undefined {
  return error !== null && typeof error === 'object' && 'code' in error && typeof error.code === 'string' ? error.code : undefined
}
function errorName(error: unknown): string | undefined {
  return error instanceof Error ? error.name : undefined
}
/** 宿主上下文、服务、日志与流消息没有公开类型包。 */
type HostContext = any
type HostService = any
type HostLogger = any

interface RestartStatus {
  ok: boolean
  patched?: boolean
  backupAvailable?: boolean
  asar?: string | null
  detail?: unknown
  code?: unknown
  [key: string]: unknown
}

interface WatcherResult {
  ok: boolean
  code?: string
  detail?: string
}

type RestartAction = 'install' | 'uninstall'

interface PluginMeta {
  name: string
  version: string
  repo: string
  homepage: string
}

interface PetFace {
  cx: number
  eyeY: number
  w: number
  top?: number
  neck?: number
}

interface PetAction {
  file: string
  frames: number
  loop: boolean
}

interface PetMeta {
  id: string
  name: string
  version: number
  frame?: { w: number; h: number }
  cols?: number
  fps?: number
  actions?: Record<string, PetAction>
  face?: PetFace
  url?: string
  builtin?: boolean
}

interface AsarEntry {
  size: number
  offset: string | number
  files?: Record<string, AsarEntry>
}

interface BuiltinDownloadState {
  status: string
  done?: number
  total?: number
  error?: string
}

interface PendingPetAction {
  name: string
  at: number
}

interface PendingPetToast {
  text: string
  at: number
}

type ActivityStatus = 'running' | 'interrupted' | 'failed' | 'completed' | 'idle'

interface ActivityRecord {
  id: string
  title: string
  workspace: string
  status: ActivityStatus
  detail: string
  updatedAt: number
  turns: number
  totalTokens: number
  lastTurnTokens: number
}

interface FileStamp {
  mtimeMs: number
  size: number
}

interface ActivityFileCacheEntry extends FileStamp {
  record: ActivityRecord | null
}

interface ActivitySnapshot {
  sessions: ActivityRecord[]
  scannedAt: number
}

interface ModelRoute {
  provider: string
  model: string
}

interface UsageDayRecord {
  t: number
  f: number
  r: number
  sids: Set<string>
}

type PerDay = Map<string, UsageDayRecord>
type SerializedPerDay = Record<string, [number, number, number, string[]]>

interface UsageCacheEntry extends FileStamp {
  perDay: PerDay
}

interface StoredUsageFile {
  m: number
  s: number
  d: SerializedPerDay
}

interface UsageStore {
  version: 2
  files: Record<string, StoredUsageFile>
}

interface YearReportFileCache extends FileStamp {
  agg: YearAgg
}

interface StoredYearReportFile {
  mtimeMs: number
  size: number
  agg: SerializedYearAgg
}

interface YearReportStore {
  version: 1
  files: Record<string, StoredYearReportFile>
}

type YearReportResult = ReturnType<typeof summarize> & { files: number }

interface CareState {
  version: number
  favor: number
  fondles: number
  cheers: number
  lastFondleAt: number
  lastCheerAt: number
  feedBaseline: number | null
  feedSpent: number
  feedBonus: number
  fed: number
  lastFedAt: number
  lastTokenReminderDate: string
  signinDays: number
  signinStreak: number
  lastSigninDate: string
  gameWins: number
  lastGameFavorAt: number
  reactionBest: number
  dress: Record<string, string[]>
  settings: { enabled: boolean; chat: boolean; drink: boolean }
}

interface RouteResult {
  status: number
  body: unknown
}

interface HostMessage {
  role: string
  content: Array<{ type: string; text: string }>
  source?: { kind: string; provider: string; model: string }
}

interface MiniGameEgg {
  id: string
  name: string
  text: string
}

interface DressAnchor {
  x: number
  y: number
  w: number
}

interface DressItem extends DressAnchor {
  id: string
  name: string
  favor: number
  url: string
  pets?: Record<string, DressAnchor>
  anchor?: 'face' | 'head' | 'neck'
  dw?: number
  vcy?: number
  aspect?: number
  dx?: number
  dy?: number
}

interface UsageDay {
  d: string
  t: number
  f: number
  r: number
  s: number
}

interface UsageHeatmap {
  total: number
  fresh: number
  streak: number
  activeDays: number
  days: UsageDay[]
}

interface ModelProvider {
  id: string
  name: string
  models: Array<{ id: string; name: string }>
}

interface HostRoute {
  kind: 'prefix'
  path: string
  handler: (req: IncomingMessage, res: ServerResponse) => void
}

export const name = 'dsh-familiars'
export const inject = ['webServer']

const BASE = '/dsh-familiars/pet'
const CLEAN_ID = /^[a-zA-Z0-9][a-zA-Z0-9 _-]{0,63}$/
const ACTIVITY_BASE = '/dsh-familiars/activity'
const BALANCE_BASE = '/dsh-familiars/balance'
const PET_WINDOW_BASE = '/dsh-familiars/deskpet'

const ENHANCE_BASE = '/dsh-familiars/enhance'
const META_BASE = '/dsh-familiars/meta'
const EGGS_BASE = '/dsh-familiars/eggs'
const CARE_BASE = '/dsh-familiars/care'
const PETCHAT_BASE = '/dsh-familiars/petchat'
const DRESS_BASE = '/dsh-familiars/dress'
const RESTART_BASE = '/dsh-familiars/restart'
const DSML_BASE = '/dsh-familiars/dsml'
const YEAR_REPORT_BASE = '/dsh-familiars/year-report'

/* DSML 泄漏守卫（dsml-guard.js）：开关落盘到共享状态目录，host 侧每个请求都要读，
   不能用浏览器 localStorage。默认开：只在检出 DSML 标签时才改写行为，正常流无感。 */
const dsmlGuardStatePath = () => join(restartStateDir(), 'dsml-guard.json')
let dsmlGuardEnabled = true

async function loadDsmlGuardState(): Promise<void> {
  try {
    const raw = await readFile(dsmlGuardStatePath(), 'utf8')
    const state = JSON.parse(raw)
    if (typeof state?.enabled === 'boolean') dsmlGuardEnabled = state.enabled
  } catch { /* 文件缺失/损坏都按默认开 */ }
}

async function writeDsmlGuardState(enabled: boolean): Promise<void> {
  dsmlGuardEnabled = enabled
  await mkdir(restartStateDir(), { recursive: true })
  await writeFile(dsmlGuardStatePath(), JSON.stringify({ enabled, at: new Date().toISOString() }))
}

/* asar 支持原地追加主文件并更新定长头部，运行中即可写入，下次普通重启生效。
   仅在 Windows 临时拒绝写入时登记 pending，由独立守候进程兜底。 */
const restartStateDir = () => join(process.env.DSH_HOME ?? join(homedir(), '.dsh'), 'workbuddy-theme')
const restartPendingPath = () => join(restartStateDir(), 'restart-entry-pending.json')
const restartResultPath = () => join(restartStateDir(), 'restart-entry-result.json')
const restartLogPath = () => join(restartStateDir(), 'restart-entry.log')

function nodeRuntimePath(): string | null {
  const candidates: string[] = []
  try {
    const resourcesPath = (process as ElectronProcess).resourcesPath
    if (typeof resourcesPath === 'string' && resourcesPath) {
      candidates.push(join(resourcesPath, 'runtime', 'primary-runtime', 'dependencies', 'node', 'bin', 'node.exe'))
    }
  } catch { /* 非 Electron 环境 */ }
  candidates.push('E:\\DeepSeek Harness\\resources\\runtime\\primary-runtime\\dependencies\\node\\bin\\node.exe')
  for (const candidate of candidates) {
    try { if (existsSync(candidate)) return candidate } catch { /* 忽略 */ }
  }
  return null
}

function spawnRestartWatcher(action: RestartAction, generation: string, asarPath: string | null | undefined): Promise<WatcherResult> {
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
  return new Promise<WatcherResult>((resolve) => {
    child.once('error', (error) => resolve({ ok: false, code: 'spawn-failed', detail: errorMessage(error) }))
    child.once('spawn', () => {
      child.unref()
      resolve({ ok: true })
    })
  })
}

async function scheduleRestartEntry(action: RestartAction): Promise<WatcherResult | Record<string, unknown>> {
  if (process.platform !== 'win32') return { ok: false, code: 'unsupported-platform' }
  const status = await restartEntryStatusSafe()
  if (status.ok) {
    if (action === 'install' && status.patched) {
      await rm(restartPendingPath(), { force: true }).catch(() => {})
      return { ok: true, already: true, patched: true }
    }
    if (action === 'uninstall' && !status.patched) {
      await rm(restartPendingPath(), { force: true }).catch(() => {})
      return { ok: true, already: true, patched: false }
    }
    if (action === 'uninstall' && !status.backupAvailable) return { ok: false, code: 'backup-missing' }
  }

  let deferred: Record<string, unknown> = {}
  try {
    const immediate = action === 'uninstall'
      ? await uninstallRestartMenu(status.ok ? status.asar : null)
      : await installRestartMenu(status.ok ? status.asar : null)
    if (immediate.ok) {
      await mkdir(restartStateDir(), { recursive: true })
      await rm(restartPendingPath(), { force: true })
      const result = { ...immediate, applied: true, action, at: new Date().toISOString() }
      await writeFile(restartResultPath(), JSON.stringify(result))
      await appendFile(restartLogPath(), `${new Date().toISOString()} immediate: ${JSON.stringify(result)}\n`).catch(() => {})
      return result
    }
    // 宿主内读取失败时由外部 node 守候兜底；完整性、备份等硬错误立即透出。
    if (immediate.code !== 'asar-not-found') return immediate
    deferred = immediate
  } catch (error) {
    const code = errorCode(error)
    if (!['EPERM', 'EBUSY', 'EACCES', 'ENOENT'].includes(code ?? '')) {
      return { ok: false, code: 'apply-failed', detail: errorMessage(error) }
    }
    deferred = { code, detail: errorMessage(error) }
  }

  await mkdir(restartStateDir(), { recursive: true })
  const generation = Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  await writeFile(restartPendingPath(), JSON.stringify({ action, generation, at: new Date().toISOString() }))
  const watcher = await spawnRestartWatcher(action, generation, status.ok ? status.asar : null)
  if (!watcher.ok) return watcher
  await appendFile(restartLogPath(), `${new Date().toISOString()} deferred: ${JSON.stringify({ generation, immediate: deferred })}\n`).catch(() => {})
  return { ok: true, scheduled: true }
}

async function probeStatusExternal(): Promise<UnknownJson> {
  // 宿主进程内读 asar 可能被拦（设置页曾因此误报未找到）：改起外部 node 探测
  const runtime = nodeRuntimePath() ?? process.execPath
  const script = join(dirname(fileURLToPath(import.meta.url)), 'restart-watch.js')
  return new Promise<UnknownJson>((resolve) => {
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

async function restartEntryStatusSafe(): Promise<RestartStatus> {
  const direct = await restartMenuStatus() as RestartStatus
  if (direct.ok) return direct
  const probed = await probeStatusExternal()
  if (probed?.ok) return probed
  return { ...direct, detail: `${direct.detail ?? direct.code}；外部探测${probed ? `也失败：${probed.detail ?? probed.code}` : '无输出'}` }
}

async function restartEntryState() {
  const status = await restartEntryStatusSafe()
  const readJson = async (path: string): Promise<UnknownJson> => {
    try { return JSON.parse(await readFile(path, 'utf8')) } catch { return null }
  }
  const pending = await readJson(restartPendingPath())
  const result = await readJson(restartResultPath())
  const settled = pending && result?.generation === pending.generation && result?.ok === true
  if (settled) await rm(restartPendingPath(), { force: true }).catch(() => {})
  const state = {
    ok: true,
    patched: status.ok ? status.patched : null,
    backupAvailable: status.ok ? status.backupAvailable : null,
    statusError: status.ok ? null : (status.detail ?? status.code),
    pending: settled ? null : pending,
    result,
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
const ENHANCE_STYLES: Record<string, string> = {
  concise: 'STYLE — concise: prefer the shortest complete wording; short sentences instead of long enumerations.',
  spec: 'STYLE — rigorous spec: structure the enhanced prompt with explicit sections (goal / scope & constraints / expected output); every requirement must be unambiguous and verifiable.',
  brainstorm: 'STYLE — open exploration: phrase the enhanced prompt to invite the agent to propose multiple alternative approaches before converging; still return only the prompt text — do not answer it and do not list ideas yourself.',
}

function sendJson(res: ServerResponse, status: number, value: unknown): void {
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
function focusExplorerWindow(dir: string): void {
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
let pluginMetaCache: PluginMeta | null = null
async function pluginMeta(): Promise<PluginMeta> {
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

function readJsonBody(req: IncomingMessage, limit: number): Promise<UnknownJson> {
  return new Promise<UnknownJson>((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    req.on('data', (chunk: Buffer) => {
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

function stripWrappingQuotes(text: string): string {
  return text.trim().replace(/^["'“”‘’]|["'“”‘’]$/g, '')
}

/* ---- 宠物目录与 Codex 内置导入（自 theme index.js 迁入）----
   宠物库目录沿用 ~/.dsh/workbuddy-theme/pets（内置 Codex 宠物导入处），
   历史数据零迁移；Codex 桌面版内置精灵表从 app.asar 抽出，按文件大小增量更新。 */
async function petDirs(): Promise<Map<string, string>> {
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

async function readManifest(dir: string, id: string): Promise<PetMeta | null> {
  try {
    const raw = await readFile(join(dir, 'pet.json'), 'utf8')
    const json: UnknownJson = JSON.parse(raw)
    const meta: PetMeta = {
      id,
      name: typeof json.displayName === 'string' && json.displayName !== '' ? json.displayName : id,
      // Codex 契约清单写的是 spriteVersionNumber，自造清单可能写 version；两者都认。
      version: Number(json.version ?? json.spriteVersionNumber) || 1,
    }
    /* 格式 B（v3 动作包）：每个动作一张独立精灵表，清单带帧规格与动作表。
       动作表逐项校验过才放行，坏项丢弃而不是整只拒收。 */
    if (meta.version >= 3) {
      const frameW = Number(json.frame?.w)
      const frameH = Number(json.frame?.h)
      const cols = Number(json.cols)
      const fps = Number(json.fps)
      if (!Number.isFinite(frameW) || frameW <= 0 || !Number.isFinite(frameH) || frameH <= 0
        || !Number.isFinite(cols) || cols <= 0 || typeof json.actions !== 'object' || json.actions === null) {
        return null
      }
      meta.frame = { w: frameW, h: frameH }
      meta.cols = cols
      meta.fps = Number.isFinite(fps) && fps > 0 ? fps : 12
      meta.actions = {}
      for (const [name, action] of Object.entries(json.actions as Record<string, BuiltinActionManifest>)) {
        if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(name)) continue
        const file = typeof action?.file === 'string' ? action.file : ''
        const frames = Number(action?.frames)
        if (!/^[a-z0-9][a-z0-9-]{0,63}\.webp$/.test(file) || !Number.isFinite(frames) || frames <= 0) continue
        meta.actions[name] = { file, frames, loop: action?.loop !== false }
      }
      if (meta.actions.idle === undefined) return null
    }
    // 脸/头颈元数据（配饰落位用）：宠物清单可选声明 {cx, eyeY, w, top, neck}，占帧宽高的 %。
    if (json.face !== null && typeof json.face === 'object' && !Array.isArray(json.face)) {
      const cx = Number(json.face.cx)
      const eyeY = Number(json.face.eyeY)
      const fw = Number(json.face.w)
      if (Number.isFinite(cx) && cx >= 0 && cx <= 100 && Number.isFinite(eyeY) && eyeY >= 0 && eyeY <= 100
        && Number.isFinite(fw) && fw >= 5 && fw <= 80) {
        meta.face = { cx, eyeY, w: fw }
        const top = Number(json.face.top)
        const neck = Number(json.face.neck)
        if (Number.isFinite(top) && top >= 0 && top <= 100) meta.face.top = top
        if (Number.isFinite(neck) && neck >= 0 && neck <= 100) meta.face.neck = neck
      }
    }
    return meta
  } catch {
    return null
  }
}

const CODEX_SPRITE_ENTRY = /^([a-z0-9][a-z0-9-]*)-spritesheet-v\d+\.([0-9a-f]+)\.webp$/

function codexPetDisplayName(id: string): string {
  return id.replace(/(^|-)([a-z])/g, (m, head, ch) => head + ch.toUpperCase())
}

function appxInstallLocation(): Promise<string | null> {
  return new Promise<string | null>((resolve) => {
    const child = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', '(Get-AppxPackage OpenAI.Codex).InstallLocation'], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true })
    let out = ''
    child.stdout.on('data', (chunk) => { out += chunk })
    child.on('error', () => resolve(null))
    child.on('close', () => resolve(out.trim() || null))
  })
}

async function locateCodexAsar(): Promise<string | null> {
  const override = process.env.DSH_WORKBUDDY_CODEX_ASAR
  if (override && existsSync(override)) return override
  if (process.platform !== 'win32') return null
  const winApps = 'C:\\Program Files\\WindowsApps'
  let dirs: string[] = []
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

async function extractCodexBuiltinsFromAsar(asarPath: string): Promise<string[]> {
  const fh = await fsOpen(asarPath, 'r')
  try {
    const head = Buffer.alloc(16)
    await fh.read(head, 0, 16, 0)
    const headerSize = head.readUInt32LE(4)
    const jsonLen = head.readUInt32LE(12)
    const headerBuf = Buffer.alloc(jsonLen)
    await fh.read(headerBuf, 0, jsonLen, 16)
    const header: UnknownJson = JSON.parse(headerBuf.toString('utf8'))
    const base = 8 + headerSize
    const entries: Array<[string, AsarEntry]> = []
    const walk = (node: AsarEntry): void => {
      for (const [key, value] of Object.entries(node.files ?? {})) {
        if (value.files) walk(value)
        else entries.push([key, value])
      }
    }
    walk(header)
    const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
    const outRoot = join(home, 'workbuddy-theme', 'pets')
    const out: string[] = []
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

let codexPetExtract: Promise<string[]> | null = null
function extractCodexBuiltins(): Promise<string[]> {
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

async function listPets(): Promise<PetMeta[]> {
  try { await extractCodexBuiltins() } catch { /* 导入失败不阻塞列表 */ }
  const out: PetMeta[] = []
  for (const [id, dir] of await petDirs()) {
    const meta = await readManifest(dir, id)
    if (meta === null) continue
    // 清单没声明 face 的内置宠物用插件内置表兜底（下载的清单不含这个字段）。
    if (meta.face === undefined && BUILTIN_PET_FACE[meta.id] !== undefined) meta.face = BUILTIN_PET_FACE[meta.id]
    // 内置宠物的显示名以注册表为准：早期下载/远端清单里的旧名（如「蓝毛小女仆」）不沿用。
    const builtin = BUILTIN_PETS.find((p) => p.id === meta.id)
    if (builtin !== undefined) meta.name = builtin.name
    if (meta.version >= 3) {
      // 动作包没有整张图集：idle 文件在即认为可用，url 是动作文件的目录级前缀。
      try {
        await readFile(join(dir, meta.actions?.idle?.file ?? ''))
      } catch { continue }
      meta.url = `${BASE}/asset/${encodeURIComponent(id)}`
      out.push(meta)
      continue
    }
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
  // 内置动作包宠物：本机还没下载的也列出来（url 空 + builtin 标记），
  // 设置页据此显示「下载」而不是可选项；客户端 petById 对空 url 返回 null，不会被误选。
  for (const p of BUILTIN_PETS) {
    if (out.some((item) => item.id === p.id)) continue
    out.push({ id: p.id, name: p.name, version: 3, url: '', builtin: true })
  }
  // 内置动作包排最前（按注册表顺序），其余（Codex 导入/自制）按名字排。
  const builtinOrder = new Map(BUILTIN_PETS.map((p, i) => [p.id, i]))
  out.sort((a, b) => {
    const ai = builtinOrder.get(a.id) ?? BUILTIN_PETS.length
    const bi = builtinOrder.get(b.id) ?? BUILTIN_PETS.length
    if (ai !== bi) return ai - bi
    return a.name.localeCompare(b.name, 'zh')
  })
  return out
}

/* ---- 内置动作包宠物（v3）：不随 npm 包分发（5 只共 ~118MB），
   设置页点下载时从素材仓库按需拉取，落进宠物库目录即被 listPets 自动发现。
   源站与主题字体同仓（GitCode API 直链，国内可直连）；
   逐文件校验 WebP 头与清单字节数，任一失败删掉临时目录回滚，不留半成品。 ---- */
const BUILTIN_PETS: Array<{ id: string; name: string }> = [
  { id: 'dsh-maid', name: '鲸鱼娘' },
  { id: 'gpt-girl', name: 'GPT娘' },
  { id: 'claude-girl', name: 'Claude娘' },
  { id: 'gemini-girl', name: 'Gemini娘' },
  { id: 'qwen-girl', name: '通义千问娘' },
]
const BUILTIN_PET_SOURCES: Array<(file: string) => string> = [
  (file) => `https://api.gitcode.com/api/v5/repos/elegant001/dsh-workbuddy-theme-assets/raw/pets/${file}?ref=main`,
]
/* 内置宠物的脸元数据（cx/eyeY/w，占帧宽高的 %）：贴脸类配饰按它自动落位。
   数值按人工点档的墨镜对照图反推（渲染公式回代，结果与点档一致）；
   下载的 pet.json 里没有 face 时用这份兜底，社区宠物在自己的清单里声明。 */
const BUILTIN_PET_FACE: Record<string, PetFace> = {
  // top = 头顶（帧透明区下缘，实测）；neck = 颈线（按 eyeY + 8 估，围巾/徽章落位经回代校准）。
  'dsh-maid': { cx: 48, eyeY: 41, w: 20, top: 18, neck: 49 },
  'gpt-girl': { cx: 47, eyeY: 44, w: 24, top: 8, neck: 52 },
  'claude-girl': { cx: 54, eyeY: 45, w: 31, top: 12, neck: 53 },
  'gemini-girl': { cx: 50, eyeY: 41, w: 18, top: 6, neck: 49 },
  'qwen-girl': { cx: 49, eyeY: 42, w: 18, top: 10, neck: 50 },
}
const BUILTIN_FETCH_TIMEOUT_MS = 60_000
const builtinPetDownloads = new Map<string, BuiltinDownloadState>()

function petsRootDir(): string {
  const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
  return join(home, 'workbuddy-theme', 'pets')
}

async function builtinFetch(file: string, binary: boolean): Promise<string | Buffer> {
  let lastError = null
  for (const makeUrl of BUILTIN_PET_SOURCES) {
    try {
      const response = await fetch(makeUrl(file), { signal: AbortSignal.timeout(BUILTIN_FETCH_TIMEOUT_MS) })
      if (!response.ok) {
        lastError = `HTTP ${response.status}`
        continue
      }
      return binary ? Buffer.from(await response.arrayBuffer()) : await response.text()
    } catch (error) {
      lastError = errorMessage(error)
    }
  }
  throw new Error(lastError ?? 'no source')
}

async function downloadBuiltinPet(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!BUILTIN_PETS.some((p) => p.id === id)) return { ok: false, error: 'unknown builtin pet' }
  const current = builtinPetDownloads.get(id)
  if (current?.status === 'downloading') return { ok: true }
  const state = { status: 'downloading', done: 0, total: 0 }
  builtinPetDownloads.set(id, state)
  const root = petsRootDir()
  const finalDir = join(root, id)
  // 临时/备份目录带点前缀：CLEAN_ID 不认，下载途中不会被 listPets 扫出来。
  const tmpDir = join(root, `.${id}.dl-${process.pid}`)
  const backupDir = join(root, `.${id}.bak-${process.pid}`)
  try {
    const manifest: UnknownJson = JSON.parse(await builtinFetch(`${id}/pet.json`, false) as string)
    const actions = manifest?.actions
    if (Number(manifest?.spriteVersionNumber) < 3 || actions === null || typeof actions !== 'object') {
      throw new Error('manifest invalid')
    }
    const actionEntries = Object.values(actions) as BuiltinActionManifest[]
    const files = actionEntries.map((a) => a.file)
    state.total = files.length + 1
    await rm(tmpDir, { recursive: true, force: true }).catch(() => {})
    await mkdir(tmpDir, { recursive: true })
    for (const file of files) {
      if (typeof file !== 'string' || !/^[a-z0-9][a-z0-9-]{0,63}\.webp$/.test(file)) throw new Error('bad action file')
      const bytes = await builtinFetch(`${id}/${file}`, true) as Buffer
      if (bytes.length < 32
        || bytes.subarray(0, 4).toString('latin1') !== 'RIFF'
        || bytes.subarray(8, 12).toString('latin1') !== 'WEBP') {
        throw new Error(`${file} not a webp`)
      }
      const expect = Number(actionEntries.find((a) => a.file === file)?.bytes)
      if (Number.isFinite(expect) && expect > 0 && bytes.length !== expect) throw new Error(`${file} size mismatch`)
      await writeFile(join(tmpDir, file), bytes)
      state.done += 1
    }
    await writeFile(join(tmpDir, 'pet.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8')
    state.done += 1
    // 已有旧版先挪备份再换名，换名失败把备份挪回来：任何一步都不会两头落空。
    if (existsSync(finalDir)) await rename(finalDir, backupDir)
    try {
      await rename(tmpDir, finalDir)
    } catch (error) {
      if (existsSync(backupDir)) await rename(backupDir, finalDir).catch(() => {})
      throw error
    }
    if (existsSync(backupDir)) await rm(backupDir, { recursive: true, force: true }).catch(() => {})
    builtinPetDownloads.delete(id)
    return { ok: true }
  } catch (error) {
    await rm(tmpDir, { recursive: true, force: true }).catch(() => {})
    const message = errorMessage(error)
    builtinPetDownloads.set(id, { status: 'error', error: message })
    return { ok: false, error: message }
  }
}

async function builtinPetStates(): Promise<Array<{ id: string; name: string; downloaded: boolean; state: BuiltinDownloadState | null }>> {
  const dirs = await petDirs()
  return BUILTIN_PETS.map((p) => ({
    ...p,
    downloaded: dirs.has(p.id),
    state: builtinPetDownloads.get(p.id) ?? null,
  }))
}

/* ---- 桌面宠物窗：DSH 桌面主窗之外的一只独立透明置顶宠物（自 theme index.js 迁入）。
   宿主进程本身是 Electron 的 Node 模式，拿不到 BrowserWindow，所以借本机
   现成的 Electron 运行时拉起 pet-window/ 这个小应用；页面与数据都走回环接口，
   点「打开会话」只把会话 id 排进队列，主窗里的客户端轮询后调 openSession。 */
const PET_PAGE_DIR = join(dirname(fileURLToPath(import.meta.url)), 'pet-window')
let petWindowChild: ChildProcess | null = null
let petWindowError = ''
let petWindowPetId = ''
let petWindowStartedAt = 0
let petWindowReadyAt = 0
let petWindowReadyProblem = ''
let pendingOpenSessionId: string | null = null
let pendingOpenSessionAt = 0
let pendingOpenSessionWorkspace = ''
let petWindowExitHooked = false
let petWindowScale: number | null = null
/* 彩蛋给桌宠窗的一次性指令：宠物页 300ms 轮询 state 时取走，按 at 去重。
   action 播动作（wave/hop），toast 在气泡窗弹一条纯文本（4 秒自收）。 */
let petWindowPendingAction: PendingPetAction | null = null
let petWindowPendingToast: PendingPetToast | null = null
/* 对话区滚动蒙层联动：离开对话底部时把桌宠淡化，回到底部恢复。
   主题包 client 在 followingTail 变化时 POST /deskpet/shade，
   宠物页 300ms 轮询 state 取走这个值，给精灵加/去 .shade-dim。 */
let petWindowShadeDim = false
let petThinkingState: { sessionId: string; thinking: boolean; at: number } = { sessionId: '', thinking: false, at: 0 }

function currentPetThinkingState(): { sessionId: string; thinking: boolean } {
  if (Date.now() - petThinkingState.at > 10_000) return { sessionId: '', thinking: false }
  return { sessionId: petThinkingState.sessionId, thinking: petThinkingState.thinking }
}

function clampPetScale(value: unknown): number {
  const n = Number(value)
  if (!Number.isFinite(n)) return 1
  return Math.max(0.75, Math.min(1.5, Math.round(n * 100) / 100))
}

async function loadPetWindowScale(): Promise<number> {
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

function electronRuntimePath(): string | null {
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

function petWindowOpen(): boolean {
  return petWindowChild !== null && petWindowChild.exitCode === null && !petWindowChild.killed
}

/* 宿主被强杀/非正常退出时，杀宠物进程的 exit 钩子不会执行，旧宠物会滞留
   （心跳 45s 内新宿主起来甚至会一直赖着）。新宿主拉起宠物前按 PID 锁文件清掉旧的：
   tasklist 确认 pid 存在且确实是 electron.exe 再杀，防止 pid 被复用误伤别人。 */
function killStalePetWindow(): void {
  try {
    const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
    const pidFile = join(home, 'workbuddy-theme', 'pet-window.pid')
    readFile(pidFile, 'utf8').then((raw) => {
      const pid = parseInt(String(raw).trim(), 10)
      if (!Number.isFinite(pid) || pid <= 0) return
      const activeChild = petWindowChild
      if (activeChild !== null && petWindowOpen() && activeChild.pid === pid) return
      probeTasklist(pid).then((image) => {
        if (!/electron\.exe/i.test(image)) return
        const killer = spawn('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true })
        killer.on('error', () => { /* 没有 taskkill 就放弃 */ })
      }).catch(() => { /* 旧锁文件无效，忽略 */ })
    }).catch(() => { /* 没有锁文件=没有旧宠物 */ })
  } catch { /* 忽略 */ }
}

function probeTasklist(pid: number): Promise<string> {
  return new Promise<string>((resolve, reject) => {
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
function petAuthEntryUrl(ctx: HostContext, webServer: HostService, port: number): string {
  const baseUrl = `http://127.0.0.1:${port}/`
  try {
    const entries: Array<{ url?: string }> = []
    ctx.emit(webServer, 'webserver/entry-url', baseUrl, entries)
    const root = new URL(baseUrl)
    for (const entry of entries) {
      try {
        if (typeof entry?.url !== 'string') continue
        const url = new URL(entry.url)
        if (url.origin !== root.origin || url.pathname !== root.pathname) continue
        if (url.searchParams.getAll('token').length !== 1 || !url.searchParams.get('token')) continue
        return url.href
      } catch { /* 非 URL 条目跳过 */ }
    }
  } catch { /* 旧宿主没有这个事件 */ }
  return ''
}

function startPetWindow(ctx: HostContext, petId: unknown) {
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
  const env: NodeJS.ProcessEnv = { ...process.env, DSH_WB_PET_URL: launchUrl, DSH_WB_PET_BOOT_URL: bootUrl, DSH_HOME: process.env.DSH_HOME ?? join(homedir(), '.dsh') }
  delete env.ELECTRON_RUN_AS_NODE
  hookPetWindowExit()
  let child: ChildProcess
  try {
    child = spawn(electron, [PET_PAGE_DIR], { env, stdio: 'ignore', windowsHide: true })
  } catch (error) {
    petWindowError = '宠物窗启动失败：' + errorMessage(error)
    return { ok: false, open: false, error: petWindowError }
  }
  petWindowChild = child
  petWindowError = ''
  petWindowStartedAt = Date.now()
  petWindowReadyAt = 0
  petWindowReadyProblem = ''
  child.once('error', (error) => {
    petWindowError = '宠物窗进程出错：' + errorMessage(error)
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

function stopPetWindow(): void {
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
const activityFileCache = new Map<string, ActivityFileCacheEntry>()
let activityInflight: Promise<ActivitySnapshot> | null = null
let activitySnapshotCache: { at: number; value: ActivitySnapshot } | null = null

function decompressSessionLog(buf: Buffer): string {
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

function cleanSessionText(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*>#]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function sessionTextOf(content: unknown): string {
  if (!Array.isArray(content)) return ''
  const parts = []
  for (const block of content) {
    if (block && block.type === 'text' && typeof block.text === 'string' && block.text !== '') parts.push(block.text)
  }
  return parts.join(' ').trim()
}

function activityStatus(openTurn: boolean, lastReason: unknown, fresh: boolean): ActivityStatus {
  if (openTurn) return fresh ? 'running' : 'interrupted'
  if (lastReason === 'failed' || lastReason === 'error') return 'failed'
  if (lastReason === 'interrupted' || lastReason === 'canceled' || lastReason === 'cancelled') return 'interrupted'
  if (lastReason === 'completed') return 'completed'
  return 'idle'
}

async function parseActivityFile(path: string, info: FileStamp): Promise<ActivityRecord | null> {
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
  /* 用量：turns 按用户轮次计；totalTokens 逐步累加（与概览热力图同口径）；
     lastTurnTokens 取最后一轮最后一步的 totalTokens（与每轮用量标签同口径——
     逐步累加会把每步的全量上下文重复算进去，「本轮」就虚高了）。 */
  let turns = 0
  let totalTokens = 0
  let turnLastStepTokens = 0
  let lastTurnTokens = 0
  for (const line of text.split('\n')) {
    if (!line) continue
    let event: UnknownJson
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
      turns += 1
      turnLastStepTokens = 0
      continue
    }
    if (event.type === 'turn/end') {
      openTurn = false
      lastReason = event.data && event.data.reason && typeof event.data.reason.kind === 'string' ? event.data.reason.kind : 'completed'
      lastTurnTokens = turnLastStepTokens
      continue
    }
    if (event.type === 'user/message') {
      const value = sessionTextOf(event.data && event.data.content)
      if (value !== '') lastUserText = value
      continue
    }
    if (event.type === 'assistant/message') {
      const usage = event.data && event.data.usage
      if (usage !== null && typeof usage === 'object') {
        const stepTotal = Number.isFinite(usage.totalTokens)
          ? usage.totalTokens
          : (usage.inputTokens ?? 0) + (usage.outputTokens ?? 0) + (usage.cacheReadTokens ?? 0)
        if (Number.isFinite(stepTotal) && stepTotal > 0) {
          totalTokens += stepTotal
          turnLastStepTokens = stepTotal
        }
      }
      const value = sessionTextOf(event.data && event.data.message && event.data.message.content)
      if (value !== '') {
        lastAssistantText = value
        turnAssistantText = value
      }
    }
  }
  // 进行中的一轮：最后一步用量就是「本轮到目前为止」。
  if (openTurn) lastTurnTokens = turnLastStepTokens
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
    turns,
    totalTokens,
    lastTurnTokens,
  }
  activityFileCache.set(path, { mtimeMs: info.mtimeMs, size: info.size, record })
  return record
}

async function activitySnapshot(): Promise<ActivitySnapshot> {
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

function resolveDefaultRoute(ctx: HostContext): ModelRoute | null {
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
const usageCache = new Map<string, UsageCacheEntry>()

function dayKeyOf(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

async function sessionFiles(): Promise<string[]> {
  const out: string[] = []
  async function walk(dir: string): Promise<void> {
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

async function parseSessionFile(path: string, info: FileStamp): Promise<PerDay> {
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
  const perDay: PerDay = new Map()
  for (const line of text.split('\n')) {
    if (!line) continue
    let j: UnknownJson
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
const serializePerDay = (perDay: PerDay): Record<string, [number, number, number, string[]]> => Object.fromEntries(
  [...perDay].map(([k, v]) => [k, [v.t, v.f, v.r, [...v.sids]]]),
)
const revivePerDay = (d: Record<string, [number, number, number, string[]]>): PerDay => new Map(
  Object.entries(d).map(([k, [t, f, r, sids]]) => [k, { t, f, r, sids: new Set(sids) }]),
)

function usageStorePath(ctx: HostContext): string {
  let root
  try { root = ctx.get?.('profileContext')?.dir } catch { /* profileContext 未注入 */ }
  if (!root) root = join(homedir(), '.dsh', 'profiles', 'desktop')
  return join(root, 'data', 'dsh-workbuddy-theme', USAGE_STORE_FILE)
}

async function loadUsageStore(ctx: HostContext): Promise<UsageStore> {
  try {
    const j: UnknownJson = JSON.parse(await readFile(usageStorePath(ctx), 'utf8'))
    if (j && j.version === 2 && typeof j.files === 'object') return j as UsageStore
  } catch { /* 缺文件或坏文件都当空缓存 */ }
  return { version: 2, files: {} }
}

async function saveUsageStore(ctx: HostContext, store: UsageStore): Promise<void> {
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

/* ---- 年度使用报告：全量扫 ~/.dsh/sessions 的年度事件，聚合成摘要 JSON。
   与用量热力图同一套缓存策略（mtime+size 失效、tmp+rename 原子落盘），
   聚合维度更细（小时分布/工具/模型/字数），另存 year-report-cache.json；
   纯只读，缓存之外不写任何用户数据。活动期到 2027-01-01，过期路由直接 404。 ---- */
const YEAR_REPORT_STORE_FILE = 'year-report-cache.json'
const YEAR_REPORT_CONCURRENCY = 8
const yrCache = new Map<string, YearReportFileCache>()
// 扫描进度：客户端轮询 /progress 展示「x/y · %」；inflight 防止并发重复全扫。
const yrScan = { active: false, total: 0, done: 0 }
let yrInflight: Promise<YearReportResult> | null = null
const zstdDecompress = promisify(zstdDecompressCb)

/* 与 decompressSessionLog 同逻辑但走 libuv 线程池异步解压：
   全量扫描不卡宿主事件循环，多文件并行解压（2026-12-24 他嫌慢）。 */
async function decompressSessionLogAsync(buf: Buffer): Promise<string> {
  // zstd 帧头 0x28b52ffd：日志是逐帧追加的，按 magic 切帧逐段解压。
  const offs = []
  for (let i = 0; i < buf.length - 3; i++) {
    if (buf[i] === 0x28 && buf[i + 1] === 0xb5 && buf[i + 2] === 0x2f && buf[i + 3] === 0xfd) offs.push(i)
  }
  let text = ''
  for (let k = 0; k < offs.length; k++) {
    const end = k + 1 < offs.length ? offs[k + 1] : buf.length
    try { text += (await zstdDecompress(buf.subarray(offs[k], end))).toString('utf8') } catch { /* 跳过坏帧 */ }
  }
  return text
}

function yearReportStorePath(ctx: HostContext): string {
  let root
  try { root = ctx.get?.('profileContext')?.dir } catch { /* profileContext 未注入 */ }
  if (!root) root = join(homedir(), '.dsh', 'profiles', 'desktop')
  return join(root, 'data', 'dsh-workbuddy-theme', YEAR_REPORT_STORE_FILE)
}

async function loadYearReportStore(ctx: HostContext): Promise<YearReportStore> {
  try {
    const j: UnknownJson = JSON.parse(await readFile(yearReportStorePath(ctx), 'utf8'))
    if (j && j.version === 1 && typeof j.files === 'object' && j.files !== null) return j as YearReportStore
  } catch { /* 缺文件或坏文件都当空缓存 */ }
  return { version: 1, files: {} }
}

async function saveYearReportStore(ctx: HostContext, store: YearReportStore): Promise<void> {
  const path = yearReportStorePath(ctx)
  const tmp = `${path}.${process.pid}.tmp`
  try {
    await mkdir(dirname(path), { recursive: true })
    await writeFile(tmp, JSON.stringify(store))
    await rename(tmp, path)
  } catch {
    await unlink(tmp).catch(() => {})
  }
}

async function yearReportScan(ctx: HostContext): Promise<YearReportResult> {
  const range = yearRangeMs(YEAR_REPORT_YEAR)
  const files = await sessionFiles()
  const store = await loadYearReportStore(ctx)
  for (const [p, rec] of Object.entries(store.files)) {
    if (rec === null || typeof rec !== 'object') continue
    yrCache.set(p, { mtimeMs: rec.mtimeMs, size: rec.size, agg: reviveAgg(rec.agg) })
  }
  const perFile = new Map<string, YearReportFileCache>()
  let dirty = false
  let cursor = 0
  yrScan.active = true
  yrScan.total = files.length
  yrScan.done = 0
  const worker = async (): Promise<void> => {
    while (cursor < files.length) {
      const path = files[cursor]
      cursor += 1
      try {
        let info
        try { info = await stat(path) } catch { continue }
        const cached = yrCache.get(path)
        if (cached !== undefined && cached.mtimeMs === info.mtimeMs && cached.size === info.size) {
          perFile.set(path, cached)
          continue
        }
        let buf
        try { buf = await readFile(path) } catch { continue }
        const agg = emptyAgg()
        parseSessionText(await decompressSessionLogAsync(buf), basename(dirname(path)), agg, range)
        const rec = { mtimeMs: info.mtimeMs, size: info.size, agg }
        yrCache.set(path, rec)
        perFile.set(path, rec)
        dirty = true
      } finally {
        yrScan.done += 1
      }
    }
  }
  try {
    await Promise.all(Array.from({ length: YEAR_REPORT_CONCURRENCY }, worker))
  } finally {
    yrScan.active = false
  }
  if (dirty) {
    // 只持久化本次仍然存在的文件，已删除的会话连缓存一起清掉。
    const kept: Record<string, StoredYearReportFile> = {}
    for (const [p, rec] of perFile) kept[p] = { mtimeMs: rec.mtimeMs, size: rec.size, agg: serializeAgg(rec.agg) }
    await saveYearReportStore(ctx, { version: 1, files: kept })
  }
  const merged = emptyAgg()
  for (const rec of perFile.values()) mergeAggInto(merged, rec.agg)
  const out: YearReportSummary = { ...summarize(merged), files: files.length }
  return out
}

function yearReportSummary(ctx: HostContext): Promise<YearReportResult> {
  if (yrInflight !== null) return yrInflight
  yrInflight = yearReportScan(ctx)
  const clear = () => { yrInflight = null }
  yrInflight.then(clear, clear)
  return yrInflight
}

/* ---- 彩蛋进度持久化：与用量缓存同目录，客户端全权维护内容，
   宿主只做整份读/写（tmp + rename 原子替换），不解析规则。 ---- */
const EGGS_STORE_FILE = 'easterEggs.json'
const EGGS_STORE_MAX_BYTES = 64 * 1024

function eggsStorePath(ctx: HostContext): string {
  let root
  try { root = ctx.get?.('profileContext')?.dir } catch { /* profileContext 未注入 */ }
  if (!root) root = join(homedir(), '.dsh', 'profiles', 'desktop')
  return join(root, 'data', 'dsh-workbuddy-theme', EGGS_STORE_FILE)
}

async function loadEggsStore(ctx: HostContext): Promise<UnknownJson | null> {
  try {
    const raw = await readFile(eggsStorePath(ctx), 'utf8')
    if (raw.length > EGGS_STORE_MAX_BYTES) return null
    const json: UnknownJson = JSON.parse(raw)
    if (json !== null && typeof json === 'object' && !Array.isArray(json)) return json
  } catch { /* 缺文件或坏文件都当空 */ }
  return null
}

async function saveEggsStore(ctx: HostContext, value: UnknownJson): Promise<boolean> {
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

/* ---- 宠物养成（好感度）：与彩蛋存储同目录同策略（tmp + rename 原子替换）。
   计数只由 /care/fondle、/care/cheer 服务端累加（冷却在服务端，刷新页面刷不了好感）；
   PUT /state 只合并 settings，客户端摸不到计数，避免设置页同步把好感度覆盖掉。 ---- */
const CARE_STORE_FILE = 'pet-care.json'
const CARE_FONDLE_COOLDOWN_MS = 3_000
const CARE_CHEER_COOLDOWN_MS = 60_000
/* 「累」的口径：主窗当前会话最后一轮 ≥ 8 万 token（一轮标签同口径）。 */
const CARE_TIRED_TURN_TOKENS = 80_000

function careStorePath(ctx: HostContext): string {
  let root
  try { root = ctx.get?.('profileContext')?.dir } catch { /* profileContext 未注入 */ }
  if (!root) root = join(homedir(), '.dsh', 'profiles', 'desktop')
  return join(root, 'data', 'dsh-workbuddy-theme', CARE_STORE_FILE)
}

function careDefaultState(): CareState {
  return {
    version: 1,
    favor: 0,
    fondles: 0,
    cheers: 0,
    lastFondleAt: 0,
    lastCheerAt: 0,
    // 饲料：每完成一轮正常会话自动 +1（从用量热力图结算，不监听事件，重启/关窗都不漏）。
    // feedBaseline 首次运行时记下历史总轮数，饲料只算之后的增量；feedSpent 是喂掉的。
    feedBaseline: null,
    feedSpent: 0,
    // 签到等渠道额外奖励的饲料（与轮次结算的加在一起减喂掉的）。
    feedBonus: 0,
    fed: 0,
    lastFedAt: 0,
    lastTokenReminderDate: '',
    // 每日签到：一天一次，连续天数断签归零重算。
    signinDays: 0,
    signinStreak: 0,
    lastSigninDate: '',
    // 小游戏：赢家好感共用 5 分钟冷却（游戏不要钱，奖励必须防刷）；
    // 反应测试最好成绩（毫秒，越小越好，0=没玩过）。
    gameWins: 0,
    lastGameFavorAt: 0,
    reactionBest: 0,
    // 装扮：宠物 id -> 已穿戴配饰 id 列表（解锁裁决在 /care/dress，读取只透传）。
    dress: {},
    settings: { enabled: true, chat: false, drink: true },
  }
}

function careNormalize(raw: UnknownJson): CareState {
  const base = careDefaultState()
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return base
  const int = (value: unknown): number => (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0)
  base.favor = int(raw.favor)
  base.fondles = int(raw.fondles)
  base.cheers = int(raw.cheers)
  base.lastFondleAt = int(raw.lastFondleAt)
  base.lastCheerAt = int(raw.lastCheerAt)
  base.feedSpent = int(raw.feedSpent)
  base.feedBonus = int(raw.feedBonus)
  base.fed = int(raw.fed)
  base.lastFedAt = int(raw.lastFedAt)
  base.signinDays = int(raw.signinDays)
  base.signinStreak = int(raw.signinStreak)
  base.lastSigninDate = typeof raw.lastSigninDate === 'string' ? raw.lastSigninDate.slice(0, 10) : ''
  base.feedBaseline = Number.isSafeInteger(raw.feedBaseline) && raw.feedBaseline >= 0 ? raw.feedBaseline : null
  base.lastTokenReminderDate = typeof raw.lastTokenReminderDate === 'string' ? raw.lastTokenReminderDate.slice(0, 10) : ''
  base.gameWins = int(raw.gameWins)
  base.lastGameFavorAt = int(raw.lastGameFavorAt)
  base.reactionBest = int(raw.reactionBest)
  if (raw.dress !== null && typeof raw.dress === 'object' && !Array.isArray(raw.dress)) {
    for (const [pet, ids] of Object.entries(raw.dress)) {
      if (!CLEAN_ID.test(pet) || !Array.isArray(ids)) continue
      const clean = ids.filter((id) => typeof id === 'string' && id.length <= 96).slice(0, 16)
      if (clean.length > 0) base.dress[pet] = clean
    }
  }
  if (raw.settings !== null && typeof raw.settings === 'object') {
    if (raw.settings.enabled === false) base.settings.enabled = false
    if (raw.settings.chat === true) base.settings.chat = true
    if (raw.settings.drink === false) base.settings.drink = false
  }
  return base
}

async function loadCareStore(ctx: HostContext): Promise<CareState> {
  try {
    const raw = await readFile(careStorePath(ctx), 'utf8')
    if (raw.length > 64 * 1024) return careDefaultState()
    return careNormalize(JSON.parse(raw))
  } catch { /* 缺文件或坏文件都当空 */ }
  return careDefaultState()
}

async function saveCareStore(ctx: HostContext, state: CareState): Promise<boolean> {
  const path = careStorePath(ctx)
  const tmp = `${path}.${process.pid}.tmp`
  try {
    await mkdir(dirname(path), { recursive: true })
    await writeFile(tmp, JSON.stringify(state))
    await rename(tmp, path)
    return true
  } catch {
    await unlink(tmp).catch(() => {})
    return false
  }
}

/* 抚摸：3 秒服务端冷却，只有真正 +1 时才落盘；返回 tired 让宠物窗换疲惫表情。 */
async function careFondle(ctx: HostContext) {
  const state = await loadCareStore(ctx)
  const now = Date.now()
  const gained = now - state.lastFondleAt >= CARE_FONDLE_COOLDOWN_MS
  if (gained) {
    state.favor += 1
    state.fondles += 1
    state.lastFondleAt = now
    await saveCareStore(ctx, state)
  }
  let tired = false
  try {
    const snap = await activitySnapshot()
    const latest = snap.sessions.length > 0 ? snap.sessions[0] : null
    tired = latest !== null && Number.isFinite(latest.lastTurnTokens) && latest.lastTurnTokens >= CARE_TIRED_TURN_TOKENS
  } catch { /* 活动数据取不到就不提示累 */ }
  return { ok: true, favor: state.favor, gained, tired }
}

/* 任务完成欢呼加好感：宠物窗每次庆祝都会调，60 秒冷却防连刷。 */
async function careCheer(ctx: HostContext) {
  const state = await loadCareStore(ctx)
  const now = Date.now()
  const gained = now - state.lastCheerAt >= CARE_CHEER_COOLDOWN_MS
  if (gained) {
    state.favor += 1
    state.cheers += 1
    state.lastCheerAt = now
    await saveCareStore(ctx, state)
  }
  return { ok: true, favor: state.favor, gained }
}

/* 精力：喂一次回满 100，之后每小时 -5 直至 0；从没喂过按 50 起步（不惩罚新用户）。 */
function careEnergy(state: CareState, now: number): number {
  if (state.lastFedAt === 0) return 50
  return Math.max(0, 100 - Math.floor((now - state.lastFedAt) / 3_600_000) * 5)
}

/* 历史总轮数：用量热力图的 r 列求和（扫描结果按文件缓存，成本与概览卡同级）。 */
async function careTotalTurns(ctx: HostContext): Promise<number> {
  try {
    const scan = await usageHeatmap(ctx)
    let total = 0
    for (const day of scan.days) total += day.r
    return total
  } catch { /* 扫描失败按 0，饲料暂停结算而不是乱发 */ }
  return 0
}

/* GET /care/state 的完整投影：原始计数 + 结算出来的饲料余额与精力。
   首次运行把历史轮数记为基线，饲料只算增量——老用户不会一觉醒来几千饲料。 */
async function careWithComputed(ctx: HostContext): Promise<CareState & { feed: number; energy: number }> {
  const state = await loadCareStore(ctx)
  const totalTurns = await careTotalTurns(ctx)
  if (state.feedBaseline === null) {
    state.feedBaseline = totalTurns
    await saveCareStore(ctx, state)
  }
  const feed = Math.max(0, totalTurns - state.feedBaseline - state.feedSpent + state.feedBonus)
  return { ...state, feed, energy: careEnergy(state, Date.now()) }
}

/* 每日签到：一天一次，+2 好感 +3 饲料；连续 7 天额外 +5 饲料。
   奖励走 feedBonus 通道，与轮次结算合流，不碰基线/消耗口径。 */
const SIGNIN_FAVOR = 2
const SIGNIN_FEED = 3
const SIGNIN_STREAK_FEED = 5
async function careSignin(ctx: HostContext) {
  const state = await loadCareStore(ctx)
  const today = dayKeyOf(Date.now())
  if (state.lastSigninDate === today) {
    const computed = await careWithComputed(ctx)
    return { ok: true, already: true, favor: state.favor, feed: computed.feed, signinDays: state.signinDays, signinStreak: state.signinStreak }
  }
  const yesterday = dayKeyOf(Date.now() - 86_400_000)
  state.signinStreak = state.lastSigninDate === yesterday ? state.signinStreak + 1 : 1
  state.signinDays += 1
  state.lastSigninDate = today
  state.favor += SIGNIN_FAVOR
  state.feedBonus += SIGNIN_FEED
  let streakBonus = 0
  if (state.signinStreak > 0 && state.signinStreak % 7 === 0) {
    state.feedBonus += SIGNIN_STREAK_FEED
    streakBonus = SIGNIN_STREAK_FEED
  }
  await saveCareStore(ctx, state)
  const computed = await careWithComputed(ctx)
  return {
    ok: true, already: false, favor: state.favor, feed: computed.feed,
    signinDays: state.signinDays, signinStreak: state.signinStreak,
    gainedFavor: SIGNIN_FAVOR, gainedFeed: SIGNIN_FEED, streakBonus,
  }
}

/* 喂食：余额 ≥1 才喂得动，喂完精力回满；没饲料如实报，宠物窗给提示。 */
async function careFeed(ctx: HostContext) {
  const computed = await careWithComputed(ctx)
  if (computed.feed < 1) {
    return { ok: false, feed: 0, energy: computed.energy }
  }
  const state = await loadCareStore(ctx)
  state.feedSpent += 1
  state.fed += 1
  state.lastFedAt = Date.now()
  await saveCareStore(ctx, state)
  return { ok: true, feed: computed.feed - 1, energy: 100, fed: state.fed }
}

/* ---- 宠物迷你聊天（P1 唯一会烧 token 的功能）：默认关，care.settings.chat===true 才放行。
   走宿主 llm 服务与当前默认路由，与增强提示词同一条调用链；
   独立短上下文（最多 12 条、单条 500 字），不进用户的任何业务会话。 ---- */
const PETCHAT_MAX_HISTORY = 12
/* 模型回复里允许带一个动作标记 [[act:动作名]]，服务端剥离后单独下发，
   聊天窗据此让桌上的宠物当场做动作；白名单外的名字直接丢。 */
const PETCHAT_ACT_RE = /\[\[act:([a-z-]{1,24})\]\]/
const PETCHAT_ACT_NAMES = new Set([
  'greet', 'wave', 'hop', 'celebrate', 'egg-dance', 'mutter', 'sleep',
  'breathe-stretch', 'breathe-yawn', 'breathe-look', 'breathe-doze',
  'snack-chips', 'egg-bubbles', 'egg-tail', 'egg-whale', 'thinking',
])
const PETCHAT_MAX_MESSAGE = 500
const PETCHAT_MAX_TOKENS = 300
const PETCHAT_TIMEOUT_MS = 45_000

async function runPetChat(ctx: HostContext, payload: UnknownJson): Promise<RouteResult> {
  const care = await loadCareStore(ctx)
  if (care.settings.chat !== true) {
    return { status: 403, body: { error: { code: 'chat_disabled', message: '宠物迷你聊天未开启' } } }
  }
  const raw = Array.isArray(payload?.messages) ? payload.messages : []
  const history: SessionHistoryMessage[] = raw.slice(-PETCHAT_MAX_HISTORY)
    .map((m: UnknownJson): SessionHistoryMessage => ({
      role: m?.role === 'assistant' ? 'assistant' : 'user',
      text: String(m?.content ?? '').slice(0, PETCHAT_MAX_MESSAGE),
    }))
    .filter((m: SessionHistoryMessage) => m.text.trim() !== '')
  if (history.length === 0 || history[history.length - 1].role !== 'user') {
    return { status: 400, body: { error: { code: 'bad_messages', message: '消息列表为空' } } }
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
  const route = resolveDefaultRoute(ctx)
  if (route === null) {
    return { status: 409, body: { error: { code: 'no_model', message: '未找到可用模型路由' } } }
  }
  const petName = String(payload?.petName ?? '').trim().slice(0, 24) || '小家伙'
  const system = `你是住在用户电脑桌面上的电子宠物「${petName}」。用简短活泼的中文回复，像宠物一样说话：可爱、直白、偶尔撒娇，每次不超过 80 字。不要用 markdown、不要列清单、不要自称 AI 或语言模型。用户问复杂工作问题时，卖萌提醒它自己只是只宠物，让它去正式会话里问。用户让你表演动作、或回复特别适合配个动作时，在回复最后另起一行只写 [[act:动作名]]，动作名从这些里选：greet（打招呼）、hop（跳一下）、celebrate（庆祝）、egg-dance（跳舞）、mutter（嘟嘴）、sleep（睡觉）、breathe-stretch（伸懒腰）、breathe-yawn（打哈欠）、snack-chips（吃零食）、egg-bubbles（吐泡泡卖萌）、egg-tail（摇尾巴）、egg-whale（学鲸鱼）、thinking（思考）。只是闲聊就不要带，也不要向用户解释这个标记。`
  const signal = AbortSignal.timeout(PETCHAT_TIMEOUT_MS)
  try {
    const call = await llm.prepareCall({ provider: route.provider, model: route.model, maxTokens: PETCHAT_MAX_TOKENS }, signal)
    let output = ''
    let tokens = null
    for await (const chunk of call.stream({
      ...call.config,
      messages: history.map((m) => {
        const message: HostMessage = { role: m.role, content: [{ type: 'text', text: m.text }] }
        // 宿主 forAdapter 对 assistant 消息无条件读 source.replayState，缺 source 直接抛 TypeError。
        if (m.role === 'assistant') message.source = { kind: 'model', provider: route.provider, model: route.model }
        return message
      }),
      system,
      purpose: 'pet-chat',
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
        // 用量：宿主在 finish 帧带 usage 就透传，没有就 null（客户端不显示而不是编一个）。
        const usage = chunk.usage ?? chunk.reason?.usage
        if (usage !== null && typeof usage === 'object' && Number.isFinite(usage.totalTokens)) tokens = usage.totalTokens
      }
    }
    let action = null
    let reply = output.trim()
    const actMatch = reply.match(PETCHAT_ACT_RE)
    if (actMatch !== null) {
      if (PETCHAT_ACT_NAMES.has(actMatch[1])) action = actMatch[1]
      reply = reply.replace(PETCHAT_ACT_RE, '').trim()
    }
    if (reply === '') {
      // 整段只有一个动作标记：动作照做，回复垫一句口癖，不当失败处理。
      if (action === null) return { status: 502, body: { error: { code: 'llm_error', message: '回复为空' } } }
      reply = '嘿嘿'
    }
    return {
      status: 200,
      body: { reply, model: route.provider + '/' + route.model, tokens, ...(action !== null ? { action } : {}) },
    }
  } catch (error) {
    const code = errorName(error) === 'TimeoutError' || errorName(error) === 'AbortError' ? 'timeout' : 'llm_error'
    return { status: code === 'timeout' ? 504 : 502, body: { error: { code, message: errorMessage(error) } } }
  }
}

/* 小游戏彩蛋（E13–E15）：每种游戏首次达成条件时写入既有 eggs-state 格式，
   由 client 彩蛋收集册直接读取；重复胜利不重复触发。 */
const MINI_GAME_EGGS: Record<string, MiniGameEgg> = {
  guess: { id: 'E13', name: '数字捕手', text: '数字被你逮住啦！' },
  rps: { id: 'E14', name: '拳头最快', text: '拳头比我快！' },
  reaction: { id: 'E15', name: '反应之王', text: '手速刷新纪录！' },
}
async function recordMiniGameEgg(ctx: HostContext, game: string, qualifies: boolean): Promise<MiniGameEgg[] | null> {
  if (!qualifies) return null
  const def = MINI_GAME_EGGS[game]
  if (!def) return null
  const state: UnknownJson = await loadEggsStore(ctx) ?? { version: 1, eggs: {}, streak: { days: 0, lastOpenDate: '', maxSeenDate: '' }, triedPets: [], awards: {}, settings: { enabled: true, muteBubble: false } }
  if (state.eggs?.[def.id] !== undefined) return null
  const now = Date.now()
  if (!state.eggs || typeof state.eggs !== 'object' || Array.isArray(state.eggs)) state.eggs = {}
  state.eggs[def.id] = { firstAt: now, lastAt: now, count: 1, once: true }
  const emitted = [def]
  const allIds = ['E01', 'E02', 'E03', 'E04', 'E05', 'E06', 'E07', 'E08', 'E09', 'E10', 'E11', 'E13', 'E14', 'E15']
  if (state.awards?.E12 === undefined && allIds.every((id) => state.eggs[id] !== undefined)) {
    if (!state.awards || typeof state.awards !== 'object') state.awards = {}
    state.awards.E12 = { at: now }
    state.eggs.E12 = { firstAt: now, lastAt: now, count: 1, once: true }
    emitted.push({ id: 'E12', name: '全收集', text: '彩蛋全收集！你是最强的' })
  }
  const ok = await saveEggsStore(ctx, state)
  return ok ? emitted : []
}

/* 小游戏奖励：赢了/破纪录好感 +1，共用 5 分钟冷却（游戏本身不要钱，奖励必须防刷）。
   反应测试只在破自己纪录时给好感；最好成绩随状态持久化。 */
const CARE_GAME_FAVOR_COOLDOWN_MS = 5 * 60 * 1000
async function careGame(ctx: HostContext, payload: UnknownJson): Promise<RouteResult> {
  const game = typeof payload?.game === 'string' ? payload.game : ''
  if (game !== 'rps' && game !== 'guess' && game !== 'reaction') {
    return { status: 400, body: { error: 'unknown game' } }
  }
  const win = payload?.win === true
  const score = Number.isSafeInteger(payload?.score) && payload.score > 0 ? payload.score : 0
  const state = await loadCareStore(ctx)
  const now = Date.now()
  let newBest = false
  if (game === 'reaction' && score > 0 && (state.reactionBest === 0 || score < state.reactionBest)) {
    state.reactionBest = score
    newBest = true
  }
  // 猜拳/猜数字按赢记；反应测试只有破纪录才算「赢」。
  const rewarded = game === 'reaction' ? newBest : win
  let gained = false
  if (rewarded) {
    state.gameWins += 1
    if (now - state.lastGameFavorAt >= CARE_GAME_FAVOR_COOLDOWN_MS) {
      state.favor += 1
      state.lastGameFavorAt = now
      gained = true
    }
    await saveCareStore(ctx, state)
  } else if (newBest) {
    await saveCareStore(ctx, state)
  }
  const eggs = await recordMiniGameEgg(ctx, game, rewarded)
  return { status: 200, body: { ok: true, favor: state.favor, gained, best: state.reactionBest, newBest, eggs } }
}

/* ---- 装扮系统：配饰目录 = 包内内置（pet-window/dress/）+ 社区目录
   （~/.dsh/workbuddy-theme/dress/<包>/dress.json，格式见 docs/DRESS-PACK.md）。
   解锁门槛是好感点数；穿戴方案按宠物 id 记在养成状态里（care.dress）。 ---- */
const DRESS_DIR = join(dirname(fileURLToPath(import.meta.url)), 'pet-window', 'dress')
const DRESS_ITEM_ID = /^[a-z0-9][a-z0-9-]{0,31}$/
const DRESS_ITEM_FILE = /^[a-z0-9][a-z0-9-]{0,63}\.(svg|png|webp)$/
const DRESS_MAX_ITEMS = 16

function dressCommunityRoot(): string {
  const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
  return join(home, 'workbuddy-theme', 'dress')
}

/* 逐项校验：坏项丢弃而不是整包拒收。返回可直接给客户端的条目（含素材 URL）。 */
function dressNormalizeItems(rawItems: unknown, fileExists: (file: string) => boolean, makeUrl: (file: string) => string, idPrefix: string): DressItem[] {
  const out: DressItem[] = []
  if (!Array.isArray(rawItems)) return out
  for (const value of rawItems) {
    if (value === null || typeof value !== 'object') continue
    const raw = value as UnknownJson
    const id = typeof raw.id === 'string' ? raw.id : ''
    const file = typeof raw.file === 'string' ? raw.file : ''
    if (!DRESS_ITEM_ID.test(id) || !DRESS_ITEM_FILE.test(file)) continue
    const x = Number(raw.x)
    const y = Number(raw.y)
    const w = Number(raw.w)
    if (!Number.isFinite(x) || x < 0 || x > 100 || !Number.isFinite(y) || y < -20 || y > 100 || !Number.isFinite(w) || w < 5 || w > 150) continue
    if (!fileExists(file)) continue
    const item: DressItem = {
      id: idPrefix + id,
      name: typeof raw.name === 'string' && raw.name !== '' ? raw.name.slice(0, 16) : id,
      favor: Number.isSafeInteger(raw.favor) && raw.favor > 0 ? raw.favor : 0,
      x, y, w,
      url: makeUrl(file),
    }
    // 按宠物覆盖锚点：不同宠物头身比/脸型不同，单一锚点戴不正。
    if (raw.pets !== null && typeof raw.pets === 'object' && !Array.isArray(raw.pets)) {
      const pets: Record<string, DressAnchor> = {}
      for (const [petId, value] of Object.entries(raw.pets)) {
        const anchor = value as UnknownJson
        if (!CLEAN_ID.test(petId) || anchor === null || typeof anchor !== 'object') continue
        const px = Number(anchor.x)
        const py = Number(anchor.y)
        const pw = Number(anchor.w)
        if (!Number.isFinite(px) || px < 0 || px > 100 || !Number.isFinite(py) || py < -20 || py > 100 || !Number.isFinite(pw) || pw < 5 || pw > 150) continue
        pets[petId] = { x: px, y: py, w: pw }
      }
      if (Object.keys(pets).length > 0) item.pets = pets
    }
    /* 身体锚点：anchor = face（眼线）/ head（头顶）/ neck（颈线）时不按绝对坐标，
       渲染端用宠物 face 元数据落位。dw 宽倍率（对脸宽，缺省走绝对 w）、
       vcy 素材视觉中线（0–1，眼镜约 0.525）、aspect 宽高比、dx/dy 微调（占帧 %）。
       缺 face 的宠物退回绝对 x/y/w。 */
    if (raw.anchor === 'face' || raw.anchor === 'head' || raw.anchor === 'neck') {
      item.anchor = raw.anchor
      if (Number.isFinite(Number(raw.dw)) && Number(raw.dw) > 0.3 && Number(raw.dw) <= 4) item.dw = Number(raw.dw)
      if (Number.isFinite(Number(raw.vcy)) && Number(raw.vcy) >= 0 && Number(raw.vcy) <= 1) item.vcy = Number(raw.vcy)
      if (Number.isFinite(Number(raw.aspect)) && Number(raw.aspect) > 0.2 && Number(raw.aspect) <= 6) item.aspect = Number(raw.aspect)
      if (Number.isFinite(Number(raw.dx)) && Math.abs(Number(raw.dx)) <= 50) item.dx = Number(raw.dx)
      if (Number.isFinite(Number(raw.dy)) && Math.abs(Number(raw.dy)) <= 50) item.dy = Number(raw.dy)
    }
    out.push(item)
    if (out.length >= 64) break
  }
  return out
}

async function loadDressCatalog(): Promise<DressItem[]> {
  const items: DressItem[] = []
  try {
    const raw = JSON.parse(await readFile(join(DRESS_DIR, 'index.json'), 'utf8'))
    items.push(...dressNormalizeItems(
      raw?.items,
      () => true, // 内置素材随包分发，存在性由发版保证
      (file) => `${DRESS_BASE}/asset/${file}`,
      '',
    ))
  } catch { /* 内置清单缺失时只剩社区包 */ }
  let packs: string[] = []
  try {
    packs = (await readdir(dressCommunityRoot(), { withFileTypes: true }))
      .filter((entry) => entry.isDirectory() && CLEAN_ID.test(entry.name))
      .map((entry) => entry.name)
  } catch { /* 没有社区目录 */ }
  for (const pack of packs) {
    const dir = join(dressCommunityRoot(), pack)
    try {
      const raw = JSON.parse(await readFile(join(dir, 'dress.json'), 'utf8'))
      items.push(...dressNormalizeItems(
        raw?.items,
        (file) => existsSync(join(dir, file)),
        (file) => `${DRESS_BASE}/asset/ext/${encodeURIComponent(pack)}/${file}`,
        `${pack}/`,
      ))
    } catch { /* 坏包跳过 */ }
  }
  return items
}

/* 穿戴：客户端提交一串配饰 id，服务端按当前好感裁决——未解锁与未知 id 一律丢弃，
   返回实际保存的列表；方案按宠物 id 分档（多宠物档案各自绑定）。 */
async function careDressSave(ctx: HostContext, payload: UnknownJson): Promise<RouteResult> {
  const pet = typeof payload?.pet === 'string' ? payload.pet : ''
  if (!CLEAN_ID.test(pet)) {
    return { status: 400, body: { error: 'pet required' } }
  }
  const wanted = Array.isArray(payload?.items) ? payload.items.slice(0, DRESS_MAX_ITEMS) : []
  const catalog = await loadDressCatalog()
  const byId = new Map(catalog.map((item) => [item.id, item]))
  const state = await loadCareStore(ctx)
  const saved = []
  const skipped = []
  for (const raw of wanted) {
    if (typeof raw !== 'string') continue
    const item = byId.get(raw)
    if (item === undefined) {
      skipped.push({ id: raw, reason: 'unknown' })
      continue
    }
    if (item.favor > state.favor) {
      skipped.push({ id: raw, reason: 'locked', favor: item.favor })
      continue
    }
    saved.push(raw)
  }
  if (!state.dress || typeof state.dress !== 'object' || Array.isArray(state.dress)) state.dress = {}
  if (saved.length > 0) state.dress[pet] = saved
  else delete state.dress[pet]
  const ok = await saveCareStore(ctx, state)
  return { status: ok ? 200 : 500, body: { ok, items: saved, skipped } }
}

const DRESS_ASSET_TYPES: Record<string, string> = { svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp' }
async function dressAssetResponse(res: ServerResponse, dir: string, file: string): Promise<void> {
  if (!DRESS_ITEM_FILE.test(file)) {
    sendJson(res, 404, { error: 'asset not found' })
    return
  }
  let bytes = null
  try {
    bytes = await readFile(join(dir, file))
  } catch { /* 不存在走 404 */ }
  if (bytes === null) {
    sendJson(res, 404, { error: 'asset not found' })
    return
  }
  const ext = file.slice(file.lastIndexOf('.') + 1)
  res.writeHead(200, { 'content-type': DRESS_ASSET_TYPES[ext] ?? 'application/octet-stream', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' })
  res.end(bytes)
}

/* 会话检索（宠物指令「找 xxx」）：扫最近改动的会话日志，标题/正文摘要包含关键词即命中。
   解析走 activityFileCache，重复搜索只重扫变更文件；纯本地，不调模型。 */
async function searchSessions(query: string): Promise<Array<Pick<ActivityRecord, 'id' | 'title' | 'workspace' | 'status' | 'updatedAt'>>> {
  const q = query.toLowerCase()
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
  return records
    .filter((r) => r.title.toLowerCase().includes(q) || r.detail.toLowerCase().includes(q))
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 5)
    .map((r) => ({ id: r.id, title: r.title, workspace: r.workspace, status: r.status, updatedAt: r.updatedAt }))
}

/* 冷扫描要几十秒：启动后预热一次。并发请求共享同一次扫描，不重复解压。 */
let usageInflight: Promise<UsageHeatmap> | null = null
function usageHeatmap(ctx: HostContext): Promise<UsageHeatmap> {
  if (usageInflight === null) {
    usageInflight = usageHeatmapScan(ctx).finally(() => { usageInflight = null })
  }
  return usageInflight
}

async function usageHeatmapScan(ctx: HostContext | undefined): Promise<UsageHeatmap> {
  const files = await sessionFiles()
  const store: UsageStore = ctx === undefined ? { version: 2, files: {} } : await loadUsageStore(ctx)
  const merged = new Map<string, UsageDayRecord>()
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
async function usageWeekly(ctx: HostContext) {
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

async function listModelCatalog(llm: HostService, ctx: HostContext): Promise<{ providers: ModelProvider[]; default: ModelRoute | null }> {
  const providers: ModelProvider[] = []
  for (const provider of llm.listProviders()) {
    try {
      const models = await llm.listModels(provider.id)
      if (models.length === 0) continue
      providers.push({
        id: provider.id,
        name: typeof provider.name === 'string' && provider.name !== '' ? provider.name : provider.id,
        models: models.map((model: ModelInfo) => ({ id: model.id, name: model.name })),
      })
    } catch { /* 单个 provider 失败不影响其它组 */ }
  }
  return { providers, default: resolveDefaultRoute(ctx) }
}

async function runEnhance(ctx: HostContext, payload: UnknownJson): Promise<RouteResult> {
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
    const code = errorName(error) === 'TimeoutError' || errorName(error) === 'AbortError' ? 'timeout' : 'llm_error'
    return { status: code === 'timeout' ? 504 : 502, body: { error: { code, message: errorMessage(error) } } }
  }
}

export function apply(ctx: HostContext): (() => void) | undefined {
  // DSML 泄漏守卫：包在每条 LLM 请求流外面，与 webServer 无关，先挂上。
  void loadDsmlGuardState()
  let logger: HostLogger
  try {
    logger = ctx.logger ? ctx.logger('dsh-familiars') : undefined
  } catch {
    logger = undefined
  }
  const guardNote = (message: string): void => {
    try {
      logger?.warn?.(`[dsml-guard] ${message}`)
    } catch { /* 日志绝不影响请求 */ }
  }
  try {
    ctx.on('llm/stream', (options: StreamHookOptions, next: () => unknown) => {
      const stream = next()
      if (!dsmlGuardEnabled) return stream
      if (stream === null || typeof stream !== 'object') return stream
      const streamResult = stream as { [Symbol.asyncIterator]?: () => AsyncIterator<any> }
      if (typeof streamResult[Symbol.asyncIterator] !== 'function') return stream
      return filterDsmlStream(stream as AsyncIterable<any>, guardNote)
    })
  } catch (error) {
    guardNote(`llm/stream 守卫注册失败：${error instanceof Error ? error.message : String(error)}`)
  }
  // 模型默认值只依赖 Agent / Schedule 服务；没有 Web 路由时执行钩仍然要生效。
  const disposeModelDefaults = installModelDefaults(ctx, logger)
  const balance = createBalanceService(ctx, {
    route: () => resolveDefaultRoute(ctx),
    stateFile: join(process.env.DSH_HOME ?? join(homedir(), '.dsh'), 'workbuddy-theme', 'pet-window.json'),
    accountVersion: async () => (await pluginMeta()).version,
  })
  balance.start()

  let webServer: HostService | undefined
  try {
    webServer = ctx.get('webServer')
  } catch { /* 服务未就绪 */ }
  if (!webServer) return () => { balance.stop(); disposeModelDefaults() }

  const install = (): (() => void) => {
    const disposers: Array<(() => void) | undefined> = []
    const add = (route: HostRoute): void => { disposers.push(webServer.register(route) as (() => void) | undefined) }
    /* 只服务 DSH 内部：renderer 的 fetch 统一带 x-dsh-workbuddy 头，宿主校验。
       浏览器跨站请求发不出自定义头（CORS 预检必失败），裸 curl / 链接预览抓取
       一律 403。与 theme 插件同一头约定，前端无需区分宿主。 */
    const guarded = (req: IncomingMessage, res: ServerResponse): boolean => {
      if (req.headers['x-dsh-workbuddy'] === 'dsh') return true
      sendJson(res, 403, { error: 'forbidden' })
      return false
    }
    add({
      kind: 'prefix',
      path: MODEL_DEFAULTS_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          if (req.method === 'GET' && url.pathname === MODEL_DEFAULTS_BASE) {
            if (!guarded(req, res)) return
            sendJson(res, 200, await modelDefaultsView(ctx))
            return
          }
          if (req.method === 'PUT' && url.pathname === MODEL_DEFAULTS_BASE) {
            if (!guarded(req, res)) return
            let payload
            try {
              payload = await readJsonBody(req, 4096)
            } catch {
              sendJson(res, 400, { error: { code: 'bad_body', message: '请求体不是合法 JSON' } })
              return
            }
            const result = await updateModelDefault(ctx, payload)
            sendJson(res, result.status, result.body)
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch((error) => {
          if (!res.headersSent) sendJson(res, 500, { error: { code: 'model_defaults_failed', message: errorMessage(error) } })
          else res.end()
        })
      },
    })
    add({
      kind: 'prefix',
      path: BALANCE_BASE,
      handler: (req, res) => {
        void (async () => {
          if (!guarded(req, res)) return
          const path = new URL(req.url ?? '/', 'http://localhost').pathname
          if (req.method === 'GET' && path === BALANCE_BASE) {
            sendJson(res, 200, balance.snapshot())
            return
          }
          if (req.method === 'POST' && path === `${BALANCE_BASE}/refresh`) {
            try { sendJson(res, 200, await balance.query()) }
            catch (error) { sendJson(res, 502, { ...balance.snapshot(), error: errorMessage(error) }) }
            return
          }
          if (req.method === 'PUT' && path === `${BALANCE_BASE}/settings`) {
            let payload
            try { payload = await readJsonBody(req, 4096) } catch { payload = null }
            if (typeof payload?.enabled !== 'boolean') {
              sendJson(res, 400, { error: 'enabled required' })
              return
            }
            await balance.setEnabled(payload.enabled)
            sendJson(res, 200, balance.snapshot())
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => { if (!res.headersSent) sendJson(res, 500, { error: 'balance route failed' }); else res.end() })
      },
    })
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
      path: DSML_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          if (req.method === 'GET' && url.pathname === DSML_BASE) {
            if (!guarded(req, res)) return
            sendJson(res, 200, { enabled: dsmlGuardEnabled })
            return
          }
          if (req.method === 'POST' && url.pathname === DSML_BASE) {
            if (!guarded(req, res)) return
            let payload
            try {
              payload = await readJsonBody(req, 1024)
            } catch {
              sendJson(res, 400, { error: { code: 'bad_body', message: '请求体不是合法 JSON' } })
              return
            }
            if (typeof payload?.enabled !== 'boolean') {
              sendJson(res, 400, { error: { code: 'bad_enabled', message: 'enabled 必须是布尔值' } })
              return
            }
            await writeDsmlGuardState(payload.enabled)
            sendJson(res, 200, { enabled: dsmlGuardEnabled })
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'dsml guard state failed' })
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
      path: YEAR_REPORT_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          if (req.method === 'GET' && url.pathname === `${YEAR_REPORT_BASE}/summary`) {
            // 年报是限时活动：2027-01-01 起入口与接口一起消失。
            if (Date.now() >= YEAR_REPORT_DEADLINE) {
              sendJson(res, 404, { error: 'not found' })
              return
            }
            if (!guarded(req, res)) return
            sendJson(res, 200, await yearReportSummary(ctx))
            return
          }
          if (req.method === 'GET' && url.pathname === `${YEAR_REPORT_BASE}/progress`) {
            if (Date.now() >= YEAR_REPORT_DEADLINE) {
              sendJson(res, 404, { error: 'not found' })
              return
            }
            if (!guarded(req, res)) return
            sendJson(res, 200, { active: yrScan.active, total: yrScan.total, done: yrScan.done })
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'year report route failed' })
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
              sendJson(res, errorCode(error) === 'body_too_large' ? 413 : 400, {
                error: { code: errorCode(error) ?? 'bad_request', message: errorMessage(error) },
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
          // 内置动作包：状态表（含下载进度）+ 触发下载（异步，前端轮询状态表）。
          if (req.method === 'GET' && path === `${BASE}/builtin`) {
            if (!guarded(req, res)) return
            sendJson(res, 200, { pets: await builtinPetStates() })
            return
          }
          if (req.method === 'POST' && path === `${BASE}/builtin/download`) {
            if (!guarded(req, res)) return
            const body = await readJsonBody(req, 4096)
            const id = typeof body?.id === 'string' ? body.id : ''
            if (!BUILTIN_PETS.some((p) => p.id === id)) {
              sendJson(res, 404, { ok: false, error: 'unknown builtin pet' })
              return
            }
            void downloadBuiltinPet(id)
            sendJson(res, 200, { ok: true })
            return
          }
          if (req.method === 'GET' && path.startsWith(`${BASE}/asset/`)) {
            const rest = decodeURIComponent(path.slice(`${BASE}/asset/`.length))
            // v3 动作包按 <id>/<file> 取单张动作表；图集宠物仍只认 <id>。
            const slash = rest.indexOf('/')
            const id = slash === -1 ? rest : rest.slice(0, slash)
            const file = slash === -1 ? '' : rest.slice(slash + 1)
            const dirs = await petDirs()
            const dir = CLEAN_ID.test(id) ? dirs.get(id) : undefined
            if (dir === undefined) {
              sendJson(res, 404, { error: 'pet not found' })
              return
            }
            if (file !== '') {
              if (!/^[a-z0-9][a-z0-9-]{0,63}\.webp$/.test(file)) {
                sendJson(res, 404, { error: 'pet not found' })
                return
              }
              let actionBytes = null
              try {
                actionBytes = await readFile(join(dir, file))
              } catch { /* 文件不存在走 404 */ }
              if (actionBytes === null) {
                sendJson(res, 404, { error: 'pet not found' })
                return
              }
              res.writeHead(200, { 'content-type': 'image/webp', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' })
              res.end(actionBytes)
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
              sendJson(res, 500, { ok: false, error: errorMessage(error) })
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
          /* 双击弹卡的数据源：主窗当前选中的会话（客户端经 /deskpet/thinking 每秒上报），
             15 秒没上报就退化为最近有动静的会话；模型取宿主当前默认路由。 */
          if (req.method === 'GET' && url.pathname === `${ACTIVITY_BASE}/focus`) {
            if (!guarded(req, res)) return
            let session = null
            try {
              const snap = await activitySnapshot()
              const focusedId = Date.now() - petThinkingState.at < 15_000 ? petThinkingState.sessionId : ''
              session = (focusedId !== '' ? snap.sessions.find((s) => s.id === focusedId) : null)
                ?? snap.sessions[0]
                ?? null
              // 选中的会话不在最近 8 条里：按 id 找到日志文件直接解析（结果进同一份缓存）。
              if (session === null && focusedId !== '') {
                const files = await sessionFiles()
                const path = files.find((p) => p.includes(focusedId))
                if (path !== undefined) {
                  const info = await stat(path)
                  session = await parseActivityFile(path, info)
                }
              }
            } catch { /* 解析失败按无会话返回 */ }
            sendJson(res, 200, { session, model: resolveDefaultRoute(ctx), balance: balance.snapshot() })
            return
          }
          // 每日简报：今日 + 昨日消耗与连续活跃天数，一天弹一次（数据与概览卡同口径）。
          if (req.method === 'GET' && url.pathname === `${ACTIVITY_BASE}/brief`) {
            if (!guarded(req, res)) return
            const blank = (date: string) => ({ date, tokens: 0, turns: 0, sessions: 0 })
            let brief = { today: blank(dayKeyOf(Date.now())), yesterday: blank(dayKeyOf(Date.now() - 86_400_000)), streak: 0 }
            try {
              const scan = await usageHeatmap(ctx)
              const pick = (date: string) => {
                const rec = scan.days.find((d) => d.d === date)
                return rec === undefined ? blank(date) : { date, tokens: rec.t, turns: rec.r, sessions: rec.s }
              }
              brief = { today: pick(brief.today.date), yesterday: pick(brief.yesterday.date), streak: scan.streak }
            } catch { /* 扫描失败按 0 返回 */ }
            sendJson(res, 200, brief)
            return
          }
          // 今日消耗（每日提醒卡）：从用量热力图取当天一格，与概览卡同口径。
          if (req.method === 'GET' && url.pathname === `${ACTIVITY_BASE}/today`) {
            if (!guarded(req, res)) return
            let today = { date: dayKeyOf(Date.now()), tokens: 0, turns: 0, sessions: 0 }
            try {
              const scan = await usageHeatmap(ctx)
              const rec = scan.days.find((d) => d.d === today.date)
              if (rec !== undefined) today = { date: today.date, tokens: rec.t, turns: rec.r, sessions: rec.s }
            } catch { /* 扫描失败按 0 返回 */ }
            sendJson(res, 200, today)
            return
          }
          // 宠物指令「找 xxx」：标题/摘要包含关键词的最近会话，最多 5 条。
          if (req.method === 'GET' && url.pathname === `${ACTIVITY_BASE}/search`) {
            if (!guarded(req, res)) return
            const q = (url.searchParams.get('q') ?? '').trim().slice(0, 64)
            if (q === '') {
              sendJson(res, 400, { error: 'q required' })
              return
            }
            try {
              sendJson(res, 200, { results: await searchSessions(q) })
            } catch {
              sendJson(res, 200, { results: [] })
            }
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'activity route failed' })
          else res.end()
        })
      },
    })
    // 宠物养成：好感度计数服务端管（fondle/cheer 带冷却），客户端只能整读与改开关。
    add({
      kind: 'prefix',
      path: CARE_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          const path = url.pathname
          if (req.method === 'GET' && path === `${CARE_BASE}/state`) {
            if (!guarded(req, res)) return
            sendJson(res, 200, { state: await careWithComputed(ctx) })
            return
          }
          if (req.method === 'PUT' && path === `${CARE_BASE}/state`) {
            if (!guarded(req, res)) return
            let payload
            try {
              payload = await readJsonBody(req, 4096)
            } catch (error) {
              sendJson(res, errorCode(error) === 'body_too_large' ? 413 : 400, { error: 'bad request' })
              return
            }
            if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
              sendJson(res, 400, { error: 'state must be an object' })
              return
            }
            // 只合并 settings：计数是服务端真相，客户端整份 PUT 会把好感度打回旧值。
            const state = await loadCareStore(ctx)
            if (payload.settings !== null && typeof payload.settings === 'object') {
              if (typeof payload.settings.enabled === 'boolean') state.settings.enabled = payload.settings.enabled
              if (typeof payload.settings.chat === 'boolean') state.settings.chat = payload.settings.chat
              if (typeof payload.settings.drink === 'boolean') state.settings.drink = payload.settings.drink
            }
            const ok = await saveCareStore(ctx, state)
            sendJson(res, ok ? 200 : 500, { ok, state })
            return
          }
          if (req.method === 'POST' && path === `${CARE_BASE}/fondle`) {
            if (!guarded(req, res)) return
            sendJson(res, 200, await careFondle(ctx))
            return
          }
          if (req.method === 'POST' && path === `${CARE_BASE}/cheer`) {
            if (!guarded(req, res)) return
            sendJson(res, 200, await careCheer(ctx))
            return
          }
          if (req.method === 'POST' && path === `${CARE_BASE}/feed`) {
            if (!guarded(req, res)) return
            sendJson(res, 200, await careFeed(ctx))
            return
          }
          // 每日签到：一天一次，+2 好感 +3 饲料，连续 7 天额外 +5。
          if (req.method === 'POST' && path === `${CARE_BASE}/signin`) {
            if (!guarded(req, res)) return
            sendJson(res, 200, await careSignin(ctx))
            return
          }
          // 装扮穿戴：按当前好感裁决解锁，方案按宠物 id 分档保存。
          if (req.method === 'POST' && path === `${CARE_BASE}/dress`) {
            if (!guarded(req, res)) return
            let payload
            try { payload = await readJsonBody(req, 4096) } catch { payload = null }
            const result = await careDressSave(ctx, payload)
            sendJson(res, result.status, result.body)
            return
          }
          // 小游戏奖励：赢家好感（5 分钟冷却）+ 反应测试最好成绩。
          if (req.method === 'POST' && path === `${CARE_BASE}/game`) {
            if (!guarded(req, res)) return
            let payload
            try { payload = await readJsonBody(req, 4096) } catch { payload = null }
            const result = await careGame(ctx, payload)
            sendJson(res, result.status, result.body)
            return
          }
          // 每日 token 提醒已弹过：记日期，一天只弹一次。
          if (req.method === 'POST' && path === `${CARE_BASE}/reminded`) {
            if (!guarded(req, res)) return
            let payload
            try { payload = await readJsonBody(req, 1024) } catch { payload = null }
            const date = typeof payload?.date === 'string' ? payload.date.slice(0, 10) : ''
            if (date === '') {
              sendJson(res, 400, { error: 'date required' })
              return
            }
            const state = await loadCareStore(ctx)
            state.lastTokenReminderDate = date
            const ok = await saveCareStore(ctx, state)
            sendJson(res, ok ? 200 : 500, { ok })
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'care route failed' })
          else res.end()
        })
      },
    })
    // 宠物迷你聊天：P1 唯一调模型的入口，默认关（care.settings.chat），打开才放行。
    add({
      kind: 'prefix',
      path: PETCHAT_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          if (req.method === 'POST' && url.pathname === PETCHAT_BASE) {
            if (!guarded(req, res)) return
            let payload
            try {
              payload = await readJsonBody(req, 64 * 1024)
            } catch (error) {
              sendJson(res, errorCode(error) === 'body_too_large' ? 413 : 400, {
                error: { code: errorCode(error) ?? 'bad_request', message: errorMessage(error) },
              })
              return
            }
            const result = await runPetChat(ctx, payload)
            sendJson(res, result.status, result.body)
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'petchat failed' })
          else res.end()
        })
      },
    })
    // 装扮：配饰目录与素材文件。目录含解锁门槛（好感点数），穿戴裁决在 /care/dress。
    add({
      kind: 'prefix',
      path: DRESS_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          const path = url.pathname
          if (req.method === 'GET' && path === `${DRESS_BASE}/catalog`) {
            if (!guarded(req, res)) return
            sendJson(res, 200, { items: await loadDressCatalog() })
            return
          }
          // 素材与宠物精灵图同级：<img>/CSS 背景发不出自定义头，按公开素材放行。
          if (req.method === 'GET' && path.startsWith(`${DRESS_BASE}/asset/ext/`)) {
            const rest = path.slice(`${DRESS_BASE}/asset/ext/`.length)
            const slash = rest.indexOf('/')
            const pack = slash === -1 ? '' : decodeURIComponent(rest.slice(0, slash))
            const file = slash === -1 ? '' : rest.slice(slash + 1)
            if (!CLEAN_ID.test(pack) || file === '') {
              sendJson(res, 404, { error: 'asset not found' })
              return
            }
            await dressAssetResponse(res, join(dressCommunityRoot(), pack), file)
            return
          }
          if (req.method === 'GET' && path.startsWith(`${DRESS_BASE}/asset/`)) {
            await dressAssetResponse(res, DRESS_DIR, path.slice(`${DRESS_BASE}/asset/`.length))
            return
          }
          sendJson(res, 404, { error: 'not found' })
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'dress route failed' })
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
              sendJson(res, errorCode(error) === 'body_too_large' ? 413 : 400, { error: 'bad request' })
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
              balanceNotice: balance.snapshot().notice,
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
      balance.stop()
      disposeModelDefaults()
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

// 命名导出供离线冒烟测试/工具脚本用；cordis 只消费默认导出，多余导出无副作用。
export { downloadBuiltinPet, listPets }
