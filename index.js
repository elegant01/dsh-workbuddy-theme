// dsh-workbuddy-theme — 宿主端（node）。
//
// 效果全在 client.js：主题通过宿主公开的 ctx.theme.overrideTokens()
// 叠加一层令牌覆盖（配色 + 字体），再注入一段只描述结构细节的 CSS。
// 宿主端做两件事：
//   1. 把 Codex 原生宠物目录（~/.codex/pets）暴露给客户端；
//   2. 增强提示词接口：借 ctx.llm 调一次辅助模型（同标题生成那条通道），
//      prompt 约束照 WorkBuddy 的增强功能等价重写（语言一致、只出增强文本）；
//   3. 可选字体：客户端开启时，把仓库/CDN 上的 HarmonyOS Sans SC 拉一次到 profile 私有目录。
import { mkdir, opendir, readdir, readFile, rename, stat, unlink, writeFile, open as fsOpen } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { zstdDecompressSync } from 'node:zlib'

export const name = 'dsh-workbuddy-theme'
export const inject = ['webServer']

/* ---- 按需字体：不随 npm 包分发，首次开启时由宿主端下载到 profile 私有目录 ---- */
const FONT_BASE = '/dsh-workbuddy-theme/font'
const FONT_FILE = 'harmonyos-sc-regular.woff2'
const FONT_MIN_BYTES = 64 * 1024
const FONT_MAX_BYTES = 24 * 1024 * 1024
const FONT_FETCH_TIMEOUT_MS = 20_000
/* 首选国内 AtomGit（GitCode 内核，raw 预览被禁用、走 API 直链），境外源依次兜底。 */
const FONT_SOURCES = [
  `https://api.gitcode.com/api/v5/repos/elegant001/dsh-workbuddy-theme-assets/raw/${FONT_FILE}?ref=main`,
  `https://cdn.jsdelivr.net/gh/elegant01/dsh-workbuddy-theme@main/assets/${FONT_FILE}`,
  `https://fastly.jsdelivr.net/gh/elegant01/dsh-workbuddy-theme@main/assets/${FONT_FILE}`,
  `https://raw.githubusercontent.com/elegant01/dsh-workbuddy-theme/main/assets/${FONT_FILE}`,
]

function fontDir(ctx) {
  let root
  try { root = ctx.get?.('profileContext')?.dir } catch { /* profileContext 未注入 */ }
  if (!root) root = join(homedir(), '.dsh', 'profiles', 'desktop')
  return join(root, 'data', 'dsh-workbuddy-theme', 'fonts')
}

async function fontState(ctx) {
  const path = join(fontDir(ctx), FONT_FILE)
  try {
    const info = await stat(path)
    return { present: info.isFile() && info.size >= FONT_MIN_BYTES, bytes: info.isFile() ? info.size : 0 }
  } catch {
    return { present: false, bytes: 0 }
  }
}

/** 从仓库/CDN 拉字体到 profile 私有目录。只在用户开启且本机未装时调用。 */
async function downloadFont(ctx) {
  let bytes = null
  let lastError = null
  for (const url of FONT_SOURCES) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(FONT_FETCH_TIMEOUT_MS) })
      if (!response.ok) {
        lastError = `HTTP ${response.status}`
        continue
      }
      const buf = Buffer.from(await response.arrayBuffer())
      if (buf.length < FONT_MIN_BYTES || buf.length > FONT_MAX_BYTES) {
        lastError = `unexpected size ${buf.length}`
        continue
      }
      if (buf.subarray(0, 4).toString('latin1') !== 'wOF2') {
        lastError = 'not a woff2 file'
        continue
      }
      bytes = buf
      break
    } catch (error) {
      lastError = String(error?.message ?? error)
    }
  }
  if (bytes === null) {
    throw Object.assign(new Error(`font download failed: ${lastError ?? 'no source'}`), { code: 'download_failed' })
  }
  const dir = fontDir(ctx)
  await mkdir(dir, { recursive: true })
  const target = join(dir, FONT_FILE)
  // 唯一临时名：两个窗口同时点「开」时不会互相覆盖。
  const tmp = `${target}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`
  try {
    await writeFile(tmp, bytes)
    await rename(tmp, target)
  } catch (error) {
    await unlink(tmp).catch(() => {})
    throw error
  }
  return { bytes: bytes.length }
}

const BASE = '/dsh-workbuddy-theme/pet'
const CLEAN_ID = /^[a-zA-Z0-9][a-zA-Z0-9 _-]{0,63}$/
const ENHANCE_BASE = '/dsh-workbuddy-theme/enhance'

/* ---- 设置页页脚：版本号/仓库地址直接读插件自己的 package.json，
   发布新版本后不用再手工同步任何常量。 ---- */
const META_BASE = '/dsh-workbuddy-theme/meta'
const PLUGIN_META_URL = new URL('./package.json', import.meta.url)
let pluginMetaCache = null
async function pluginMeta() {
  if (pluginMetaCache !== null) return pluginMetaCache
  try {
    const pkg = JSON.parse(await readFile(PLUGIN_META_URL, 'utf8'))
    pluginMetaCache = {
      name: String(pkg.name ?? 'dsh-workbuddy-theme'),
      version: String(pkg.version ?? ''),
      repo: String(pkg.repository?.url ?? '').replace(/^git\+/, '').replace(/\.git$/, ''),
      homepage: String(pkg.homepage ?? ''),
    }
  } catch {
    pluginMetaCache = { name: 'dsh-workbuddy-theme', version: '', repo: '', homepage: '' }
  }
  return pluginMetaCache
}

/* ---- 会话用量聚合：扫 ~/.dsh/sessions/*.jsonl.zstd，按本地日期汇总 token/会话数。
   只读数据，不持久化；按文件 mtime+size 缓存解析结果，重复请求只重扫改动过的文件。 */
const USAGE_BASE = '/dsh-workbuddy-theme/usage'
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

/* 冷扫描要几十秒：启动后预热一次。解析结果持久化到 profile 数据目录——
   历史文件永不变化，重启后只重扫 mtime/size 变动的文件（基本只有今天）；
   并发请求共享同一次扫描，不重复解压。 */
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

/* ---- 会话活动：宠物旁活动框的只读数据源。
   会话日志是逐帧追加的 zstd，和用量聚合共用同一批文件；这里只取最近
   24 个改动过的会话，解压后还原标题、状态、最后一条消息。 */
const ACTIVITY_BASE = '/dsh-workbuddy-theme/activity'
const ACTIVITY_LIMIT = 8
const ACTIVITY_SCAN_LIMIT = 24
const ACTIVITY_RUNNING_FRESH_MS = 30 * 60 * 1000
const ACTIVITY_CACHE_TTL_MS = 2_000
const activityFileCache = new Map()
let activityInflight = null
let activitySnapshotCache = null

/* ---- 桌面宠物窗：DSH 桌面主窗之外的一只独立透明置顶宠物。
   宿主进程本身是 Electron 的 Node 模式，拿不到 BrowserWindow，所以借本机
   现成的 Electron 运行时拉起 pet-window/ 这个小应用；页面与数据都走回环接口，
   点「打开会话」只把会话 id 排进队列，主窗里的主题客户端轮询后调 openSession。 */
const PET_WINDOW_BASE = '/dsh-workbuddy-theme/deskpet'
const PET_PAGE_DIR = join(dirname(fileURLToPath(import.meta.url)), 'pet-window')
let petWindowChild = null
let petWindowError = ''
let petWindowPetId = ''
let pendingOpenSessionId = null
let pendingOpenSessionAt = 0
let pendingOpenSessionWorkspace = ''
let petWindowExitHooked = false
let petWindowScale = null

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

function startPetWindow(ctx, petId) {
  killStalePetWindow()
  if (typeof petId === 'string' && petId !== '') petWindowPetId = petId
  if (petWindowOpen()) return { ok: true, open: true, petId: petWindowPetId }
  const electron = electronRuntimePath()
  if (!electron) {
    petWindowError = '缺少 Electron 运行时：可安装任意 Electron（如 npm i -g electron），或设置环境变量 DSH_WORKBUDDY_PET_ELECTRON 指向 electron.exe；装了 agent-acta 插件也会自动复用它的运行时。'
    return { ok: false, open: false, error: petWindowError }
  }
  let port = 0
  try { port = ctx.get('webServer')?.port ?? 0 } catch { /* 未就绪 */ }
  if (!port) {
    petWindowError = '宿主 webServer 还未就绪'
    return { ok: false, open: false, error: petWindowError }
  }
  const url = new URL(`http://127.0.0.1:${port}${PET_WINDOW_BASE}/page`)
  if (petWindowPetId) url.searchParams.set('pet', petWindowPetId)
  let launchUrl = url.href
  try {
    const connection = ctx.get('connection')
    if (connection !== undefined && connection !== null && typeof connection.authenticatedUrl === 'function') {
      launchUrl = connection.authenticatedUrl(url.href)
    }
  } catch { /* 老宿主没有 connection，裸回环也能取到页面 */ }
  const env = { ...process.env, DSH_WB_PET_URL: launchUrl, DSH_HOME: process.env.DSH_HOME ?? join(homedir(), '.dsh') }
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
  child.once('error', (error) => {
    petWindowError = '宠物窗进程出错：' + String(error?.message ?? error)
    if (petWindowChild === child) petWindowChild = null
  })
  child.once('exit', () => { if (petWindowChild === child) petWindowChild = null })
  return { ok: true, open: true, petId: petWindowPetId }
}

function stopPetWindow() {
  const child = petWindowChild
  petWindowChild = null
  if (!child) return
  try { child.kill() } catch { /* 已退出 */ }
}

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

/* ---- 启动加载页 ----
   宿主在客户端插件加载之前就渲染了 boot 屏（[data-dsh-boot]），主题的令牌/结构样式
   那时还挂不上，只能走宿主的 index-inject 注入表提前铺色。两层：
   1) 兜底：把 boot 卡片的令牌换成主题色（开关关掉「启动动画」时就是这一层）；
   2) 启动动画：整页 SVG（光场 + 星芒 + 涟漪 + 尘点）盖住宿主加载页，
      只在宿主转圈存在时显示；加载失败没有转圈，自动让位给宿主自己的报错界面。
   颜色与 client.js 的 SKIN_PRESETS / STATIC_TOKENS 一致：无皮肤用交互色档，
   选了皮肤用皮肤画布与主色（皮肤只做浅色）；深色整体回落宿主暗色 + 薄荷绿。 */
const BOOT_STYLE = `
html[data-dsh-wb-boot]{
  --wb-boot-canvas:#ffffff;
  --wb-boot-label:#1a1a1a;
  --wb-boot-label-weak:#5c5c5c;
  --wb-boot-ring:#e6e6e6;
  --wb-boot-accent:#00c29a;
  --wb-boot-accent-2:#5E67FA;
  --wb-boot-blob-a:.08;
  --wb-boot-blob-b:.06;
  --wb-boot-blob-c:.04;
}
html[data-dsh-wb-boot][data-dsh-wb-boot-accent="indigo"]{--wb-boot-accent:#4f6ef7}
html[data-dsh-wb-boot][data-dsh-wb-boot-accent="amber"]{--wb-boot-accent:#d97706;--wb-boot-accent-2:#d97706}
html[data-dsh-wb-boot][data-dsh-wb-boot-skin="purple"]{--wb-boot-canvas:#F7FAFF;--wb-boot-label:#05082ee6;--wb-boot-label-weak:#05082e80;--wb-boot-ring:#e0eafe;--wb-boot-accent:#5E67FA;--wb-boot-accent-2:#5E67FA}
html[data-dsh-wb-boot][data-dsh-wb-boot-skin="qqblue"]{--wb-boot-canvas:#f7fcff;--wb-boot-label:#06263ce6;--wb-boot-label-weak:#06263c80;--wb-boot-ring:#e0f2fe;--wb-boot-accent:#0099ff;--wb-boot-accent-2:#0099ff}
html[data-dsh-wb-boot][data-dsh-wb-boot-skin="blue-video-fallback"]{--wb-boot-canvas:#f5f9ff;--wb-boot-label:#001f4fe6;--wb-boot-label-weak:#001f4f80;--wb-boot-ring:#dce8ff;--wb-boot-accent:#3a66ac;--wb-boot-accent-2:#3a66ac}
html[data-dsh-wb-boot][data-dsh-wb-boot-skin="green"]{--wb-boot-canvas:#f6f8f5;--wb-boot-label:#12261ae6;--wb-boot-label-weak:#12261a80;--wb-boot-ring:#dce7dd;--wb-boot-accent:#3c8c4e}
html[data-dsh-wb-boot][data-dsh-wb-boot-skin="mint"]{--wb-boot-canvas:#F8FDFF;--wb-boot-label:#00232ce6;--wb-boot-label-weak:#00232c80;--wb-boot-ring:#d5eef4;--wb-boot-accent:#194253;--wb-boot-accent-2:#194253}
html[data-dsh-wb-boot]:has(body[data-ds-dark-theme]){
  --wb-boot-canvas:#141518;
  --wb-boot-label:#ffffffeb;
  --wb-boot-label-weak:#ffffff73;
  --wb-boot-ring:#2a2c31;
  --wb-boot-accent:#2dd4b0;
  --wb-boot-accent-2:#5E67FA;
  --wb-boot-blob-a:.08;
  --wb-boot-blob-b:.07;
  --wb-boot-blob-c:.06;
}
html[data-dsh-wb-boot]:has(body[data-ds-dark-theme])[data-dsh-wb-boot-accent="indigo"]{--wb-boot-accent:#8b9dfc}
html[data-dsh-wb-boot]:has(body[data-ds-dark-theme])[data-dsh-wb-boot-accent="amber"]{--wb-boot-accent:#f0a04b}
/* 兜底层：boot 卡片令牌跟主题走。令牌写在卡片上，卡片移除后不污染正常界面。 */
html[data-dsh-wb-boot] [data-dsh-boot]{
  --dsw-alias-bg-base:var(--wb-boot-canvas);
  --dsw-alias-label-primary:var(--wb-boot-label);
  --dsw-alias-label-tertiary:var(--wb-boot-label-weak);
  --dsw-alias-border-l2:var(--wb-boot-ring);
  --dsw-alias-brand-primary:var(--wb-boot-accent);
}
html[data-dsh-wb-boot] [data-dsh-boot] > div > div:first-child{
  font-size:13px;
  line-height:20px;
  letter-spacing:.16em;
}
html[data-dsh-wb-boot] [data-dsh-boot-spinner]{
  width:18px;
  height:18px;
  box-shadow:0 0 0 5px color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent);
}
/* 宿主这行提示写死英文、不跟中文界面；中文环境换成同义短句（失败态没有转圈，不受影响）。 */
html[data-dsh-wb-boot][data-dsh-wb-boot-lang="zh"] [data-dsh-boot]:has([data-dsh-boot-spinner]) > div > div:last-child{font-size:0}
html[data-dsh-wb-boot][data-dsh-wb-boot-lang="zh"] [data-dsh-boot]:has([data-dsh-boot-spinner]) > div > div:last-child::after{content:'正在加载…';font-size:11px;line-height:16px}
/* 启动动画（整页 SVG）：开关打开且宿主还在转圈时覆盖加载页；
   boot 屏移除后引导页（onboarding）拉设置的「正在加载设置…」也一并盖住，
   属性由 BOOT_SCRIPT 探测挂/撤。 */
.wb-boot-splash{display:none;position:fixed;inset:0;z-index:2147483000;pointer-events:none;background:var(--wb-boot-canvas)}
html[data-dsh-wb-boot][data-dsh-wb-boot-splash] body:has([data-dsh-boot-spinner]) .wb-boot-splash,
html[data-dsh-wb-boot][data-dsh-wb-boot-splash][data-dsh-wb-boot-onboarding] .wb-boot-splash{display:block}
.wb-boot-splash-art{width:100%;height:100%}
.wb-boot-splash-art > svg{display:block;width:100%;height:100%}
.wb-boot-splash .wb-boot-hint{display:none;position:absolute;left:0;right:0;top:57.6%;text-align:center;font-size:14px;line-height:20px;color:var(--wb-boot-label-weak);letter-spacing:.02em}
.wb-boot-splash.wb-boot-splash-custom .wb-boot-hint{display:block}
.wb-boot-splash .ws-hint{font-size:14px;fill:var(--wb-boot-label-weak);letter-spacing:.02em}
.wb-boot-splash .ws-mark-a{stop-color:color-mix(in srgb, var(--wb-boot-accent) 62%, #ffffff)}
.wb-boot-splash .ws-mark-b{stop-color:var(--wb-boot-accent)}
html[data-dsh-wb-boot-lang="zh"] .wb-boot-splash .ws-hint-en{display:none}
html:not([data-dsh-wb-boot-lang="zh"]) .wb-boot-splash .ws-hint-zh{display:none}
.wb-boot-splash .ws-blob{transform-box:fill-box;transform-origin:center;will-change:transform}
.wb-boot-splash .ws-b1{animation:wbSplashD1 24s ease-in-out infinite}
.wb-boot-splash .ws-b2{animation:wbSplashD2 28s ease-in-out infinite}
.wb-boot-splash .ws-b3{animation:wbSplashD3 20s ease-in-out infinite}
@keyframes wbSplashD1{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(64px,42px) scale(1.07)}}
@keyframes wbSplashD2{0%,100%{transform:translate(0,0) scale(1.03)}50%{transform:translate(-72px,-50px) scale(.97)}}
@keyframes wbSplashD3{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-40px,54px) scale(1.1)}}
.wb-boot-splash .ws-star{transform-box:fill-box;transform-origin:center;animation:wbSplashBreathe 1.9s ease-in-out infinite,wbSplashDrift 22s linear infinite;filter:drop-shadow(0 0 14px color-mix(in srgb, var(--wb-boot-accent) 38%, transparent))}
@keyframes wbSplashBreathe{0%,100%{transform:scale(.94)}50%{transform:scale(1.05)}}
@keyframes wbSplashDrift{to{transform:rotate(360deg)}}
.wb-boot-splash .ws-ripple{fill:none;stroke:color-mix(in srgb, var(--wb-boot-accent) 55%, transparent);stroke-width:1.2;transform-box:fill-box;transform-origin:center;opacity:0;animation:wbSplashRipple 3.4s ease-out infinite}
.wb-boot-splash .ws-r2{animation-delay:1.13s}
.wb-boot-splash .ws-r3{animation-delay:2.26s}
@keyframes wbSplashRipple{0%{transform:scale(.5);opacity:.32}65%{opacity:.05}100%{transform:scale(3.1);opacity:0}}
.wb-boot-splash .ws-dust circle{fill:var(--wb-boot-accent);opacity:.12;will-change:transform,opacity;animation:wbSplashFloat 18s ease-in-out infinite}
.wb-boot-splash .ws-dust circle:nth-child(2n){animation-duration:24s;animation-delay:-6s}
.wb-boot-splash .ws-dust circle:nth-child(3n){animation-duration:30s;animation-delay:-13s}
@keyframes wbSplashFloat{0%,100%{transform:translate(0,0);opacity:.08}50%{transform:translate(18px,-26px);opacity:.22}}
@media (prefers-reduced-motion: reduce){
  .wb-boot-splash *{animation:none !important}
}
`

/* 整页启动动画的 DOM：内联 SVG，配色全走上面的变量，深浅/皮肤自动跟随。 */
const BOOT_SPLASH_HTML = `<div class="wb-boot-splash" aria-hidden="true">
<div class="wb-boot-splash-art">
<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">
  <defs>
    <filter id="wbBootSoft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="70"/></filter>
    <filter id="wbBootSoft2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="55"/></filter>
    <linearGradient id="wbBootMark" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
      <stop class="ws-mark-a"/><stop offset="1" class="ws-mark-b"/>
    </linearGradient>
  </defs>
  <rect width="1440" height="900" fill="var(--wb-boot-canvas)"/>
  <g class="ws-blob ws-b1"><circle cx="250" cy="200" r="380" fill="var(--wb-boot-accent)" fill-opacity="var(--wb-boot-blob-a)" filter="url(#wbBootSoft)"/></g>
  <g class="ws-blob ws-b2"><circle cx="1240" cy="800" r="420" fill="var(--wb-boot-accent)" fill-opacity="var(--wb-boot-blob-b)" filter="url(#wbBootSoft)"/></g>
  <g class="ws-blob ws-b3"><circle cx="1090" cy="90" r="300" fill="var(--wb-boot-accent-2)" fill-opacity="var(--wb-boot-blob-c)" filter="url(#wbBootSoft2)"/></g>
  <g class="ws-dust">
    <circle cx="210" cy="640" r="2.4"/><circle cx="380" cy="180" r="1.8"/>
    <circle cx="560" cy="760" r="2"/><circle cx="860" cy="140" r="2.6"/>
    <circle cx="1040" cy="700" r="1.8"/><circle cx="1210" cy="330" r="2.2"/>
    <circle cx="1330" cy="620" r="1.6"/><circle cx="650" cy="300" r="1.5"/>
    <circle cx="300" cy="420" r="1.6"/><circle cx="1120" cy="520" r="2"/>
  </g>
  <g transform="translate(720 425)">
    <circle class="ws-ripple" r="52"/><circle class="ws-ripple ws-r2" r="52"/><circle class="ws-ripple ws-r3" r="52"/>
  </g>
  <g transform="translate(720 425)">
    <svg class="ws-star" x="-36" y="-36" width="72" height="72" viewBox="0 0 64 64">
      <path fill="url(#wbBootMark)" d="M32 4c1.9 14.3 11.7 24.1 26 26-14.3 1.9-24.1 11.7-26 26-1.9-14.3-11.7-24.1-26-26 14.3-1.9 24.1-11.7 26-26Z"/>
    </svg>
  </g>
  <text class="ws-hint ws-hint-zh" x="720" y="518" text-anchor="middle">正在加载…</text>
  <text class="ws-hint ws-hint-en" x="720" y="518" text-anchor="middle">Loading…</text>
</svg>
</div>
<div class="wb-boot-hint"></div>
</div>`

/* 只把用户的选择（开/关、启动动画、皮肤、交互色档、中文界面）写成 html 属性，配色全在 CSS 里；
   boot 屏出现时客户端插件还没机会跑，这里读 localStorage 是这一屏唯一的用户状态来源。 */
const BOOT_SCRIPT = `(function(){try{
var k='dsh-workbuddy-theme:';
if(localStorage.getItem(k+'enabled')==='0')return;
var r=document.documentElement;
r.setAttribute('data-dsh-wb-boot','');
if(localStorage.getItem(k+'boot-splash')!=='0')r.setAttribute('data-dsh-wb-boot-splash','');
var skin=localStorage.getItem(k+'skin');
if(skin==='purple'||skin==='qqblue'||skin==='blue-video-fallback'||skin==='green'||skin==='mint')r.setAttribute('data-dsh-wb-boot-skin',skin);
else{
var accent=localStorage.getItem(k+'accent');
if(accent==='indigo'||accent==='amber')r.setAttribute('data-dsh-wb-boot-accent',accent);
}
if(/^zh/i.test(navigator.language||''))r.setAttribute('data-dsh-wb-boot-lang','zh');
/* 引导页「正在加载设置…」出现期间延续启动动画（20 秒上限，防宿主卡死时遮罩永挂）。 */
var cap=Date.now()+20000,mo=null;
var probe=function(){
var els=document.querySelectorAll('[role=\\"status\\"]');
for(var i=0;i<els.length;i++){
var t=(els[i].textContent||'').replace(/^\\s+|\\s+$/g,'');
if(t==='正在加载设置…')return true;
}
return false;
};
var sync=function(){
if(Date.now()>cap){r.removeAttribute('data-dsh-wb-boot-onboarding');if(mo)mo.disconnect();return}
if(probe())r.setAttribute('data-dsh-wb-boot-onboarding','');
else r.removeAttribute('data-dsh-wb-boot-onboarding');
};
var startWatch=function(){
if(!window.MutationObserver)return;
if(!document.body){setTimeout(startWatch,100);return}
sync();
mo=new MutationObserver(sync);
mo.observe(document.body,{childList:true,subtree:true});
};
startWatch();
setTimeout(function(){r.removeAttribute('data-dsh-wb-boot-onboarding');if(mo)mo.disconnect()},20000);
}catch(e){}})()`

/* 自定义启动 SVG：设置页把用户贴的 SVG 存进 localStorage，这段脚本在启动动画容器之后
   执行（body 注入按表顺序），清洗后替换内置动画。只留图形与样式：去掉脚本类元素、
   on* 事件、外链 href/src 与 style 里的 @import/远程 url，避免把任意网页代码带进应用域。 */
const BOOT_CUSTOM_SCRIPT = `(function(){try{
/* 启动文案池：每次启动随机一条（client.js 的 BOOT_TEXT_POOL 有同一份副本，改要同步）。 */
var pool=['🚀 小火箭正在加燃料','📡 正在连接信号','🚇 正在穿过隧道','🧺 正在把好东西捞出来','⛽ 燃料加注中，马上出发','🛰️ 正在追踪卫星信号','🌊 正在打捞网上的好东西','✨ 星星都已就位'];
var text=pool[Math.floor(Math.random()*pool.length)];
var hint=document.querySelector('.wb-boot-splash .wb-boot-hint');
if(hint)hint.textContent=text;
var hints=document.querySelectorAll('.wb-boot-splash .ws-hint');
for(var i=0;i<hints.length;i++)hints[i].textContent=text;
var raw=localStorage.getItem('dsh-workbuddy-theme:boot-svg');
if(!raw||raw.length>307200)return;
var doc=new DOMParser().parseFromString(raw,'image/svg+xml');
if(doc.getElementsByTagName('parsererror').length)return;
var root=doc.documentElement;
if(!root||String(root.nodeName).toLowerCase()!=='svg')return;
var bad={script:1,foreignobject:1,iframe:1,object:1,embed:1,audio:1,video:1};
function scrub(el){
var tag=String(el.nodeName).toLowerCase();
if(bad[tag]){if(el.parentNode)el.parentNode.removeChild(el);return}
var attrs=el.attributes||[];
for(var i=attrs.length-1;i>=0;i--){
var name=String(attrs[i].name).toLowerCase();
var val=String(attrs[i].value||'');
if(name.slice(0,2)==='on'){el.removeAttribute(attrs[i].name);continue}
if(name==='href'||name==='xlink:href'||name==='src'){
var v=val.trim().toLowerCase();
if(v.charAt(0)!=='#'&&v.slice(0,5)!=='data:')el.removeAttribute(attrs[i].name);
continue;
}
if(name==='style'&&/@import|expression\\(|javascript:|url\\(\\s*['"]?(https?|javascript)/i.test(val))el.removeAttribute(attrs[i].name);
}
}
var all=root.getElementsByTagName('*');
var list=[];
for(var i=0;i<all.length;i++)list.push(all[i]);
scrub(root);
for(var i=0;i<list.length;i++)scrub(list[i]);
var styles=root.getElementsByTagName('style');
for(var i=styles.length-1;i>=0;i--){
var t=styles[i];
if(/@import|javascript:|url\\(\\s*['"]?https?:/i.test(t.textContent||'')){if(t.parentNode)t.parentNode.removeChild(t)}
}
var art=document.querySelector('.wb-boot-splash .wb-boot-splash-art');
if(!art)return;
var node=document.importNode(root,true);
var num=/^\\s*([0-9.]+)(px)?\\s*$/i;
var mw=num.exec(node.getAttribute('width')||'');
var mh=num.exec(node.getAttribute('height')||'');
node.setAttribute('width','100%');
node.setAttribute('height','100%');
art.textContent='';
art.appendChild(node);
var splash=art.parentNode;
if(splash&&splash.classList)splash.classList.add('wb-boot-splash-custom');
if(!node.getAttribute('viewBox')){
if(mw&&mh&&parseFloat(mw[1])>0&&parseFloat(mh[1])>0)node.setAttribute('viewBox','0 0 '+parseFloat(mw[1])+' '+parseFloat(mh[1]));
else{
var fit=function(tries){
if(node.getAttribute('viewBox'))return;
var box=null;
try{box=node.getBBox()}catch(e){}
if(box&&box.width>0&&box.height>0){node.setAttribute('viewBox',box.x+' '+box.y+' '+box.width+' '+box.height);return}
if(tries>0)setTimeout(function(){fit(tries-1)},150);
};
fit(20);
}
}
}catch(e){}})()`

function stripWrappingQuotes(text) {
  return text.trim().replace(/^["'“”‘’]|["'“”‘’]$/g, '')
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

function resolveDefaultRoute(ctx) {
  try {
    const selection = ctx.get('agentDefaultModel')?.currentSelection?.()
    if (selection && typeof selection.provider === 'string' && typeof selection.model === 'string') {
      return { provider: selection.provider, model: selection.model }
    }
  } catch { /* 服务缺失时返回空 */ }
  return null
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

function sendJson(res, status, value) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-cache' })
  res.end(JSON.stringify(value))
}

async function petDirs() {
  const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
  // 主题自己的宠物库（内置 Codex 宠物导入处）优先，Codex 用户 drop-in 目录其次。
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

/* ---- Codex 内置宠物导入：Codex 桌面版把内置宠物精灵表打包在 app.asar 里。
   定位 asar → 从 header 找 <id>-spritesheet-vN.<hash>.webp → 抽到主题数据目录
   workbuddy-theme/pets/<id>/（不写 ~/.codex/pets，不替用户改 Codex 的宠物库）。
   导出结果按「文件大小变化」增量更新，Codex 升级换新精灵表会自动重导。 ---- */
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

export function apply(ctx) {
  let webServer
  try {
    webServer = ctx.get('webServer')
  } catch {
    return
  }
  if (!webServer) return
  /* 路由注册必须跟插件生命周期回收：热重载会再次 apply，旧路由不注销就会
     「webserver: duplicate prefix route」。用 ctx.effect 托管，退化时手动返回注销函数。 */
  const registerRoutes = () => {
    const disposers = []
    const add = (route) => { disposers.push(webServer.register(route)) }
    /* 只服务 DSH 内部：renderer 的 fetch 统一带 x-dsh-workbuddy 头，宿主校验。
       浏览器跨站请求发不出自定义头（CORS 预检必失败），裸 curl / 链接预览抓取
       一律 403。二进制素材路径（font/file、pet/asset）走 @font-face / 背景图
       加载带不了自定义头，且无敏感数据，不设防。 */
    const guarded = (req, res) => {
      if (req.headers['x-dsh-workbuddy'] === 'dsh') return true
      sendJson(res, 403, { error: 'forbidden' })
      return false
    }
    add({
    kind: 'prefix',
    path: FONT_BASE,
    handler: (req, res) => {
      void (async () => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const path = url.pathname
        if (req.method === 'GET' && path === `${FONT_BASE}/state`) {
          if (!guarded(req, res)) return
          sendJson(res, 200, await fontState(ctx))
          return
        }
        if (req.method === 'GET' && path === `${FONT_BASE}/file`) {
          const pathname = join(fontDir(ctx), FONT_FILE)
          let info
          try {
            info = await stat(pathname)
            if (!info.isFile()) throw new Error('not a file')
          } catch {
            sendJson(res, 404, { error: 'font not downloaded' })
            return
          }
          // size+mtime 当 ETag：插件更新换字体后下一次加载就能拿到新文件，平时只回 304。
          const etag = `"${info.size.toString(16)}-${Math.trunc(info.mtimeMs).toString(16)}"`
          if (req.headers['if-none-match'] === etag) {
            res.writeHead(304, { etag, 'cache-control': 'no-cache' })
            res.end()
            return
          }
          let bytes
          try {
            bytes = await readFile(pathname)
          } catch {
            sendJson(res, 404, { error: 'font not downloaded' })
            return
          }
          res.writeHead(200, {
            'content-type': 'font/woff2',
            'cache-control': 'no-cache',
            'x-content-type-options': 'nosniff',
            etag,
          })
          res.end(bytes)
          return
        }
        if (req.method === 'POST' && path === `${FONT_BASE}/download`) {
          if (!guarded(req, res)) return
          try {
            const result = await downloadFont(ctx)
            sendJson(res, 200, { ok: true, ...result })
          } catch (error) {
            sendJson(res, 400, { ok: false, error: { code: error?.code ?? 'download_error', message: String(error?.message ?? error) } })
          }
          return
        }
        sendJson(res, 404, { error: 'not found' })
      })().catch(() => {
        if (!res.headersSent) sendJson(res, 500, { error: 'font route failed' })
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
          const dir = join(home, 'workbuddy-theme', 'pets')
          await mkdir(dir, { recursive: true })
          try {
            const child = spawn('explorer', [dir], { stdio: 'ignore', windowsHide: true })
            child.on('error', () => { /* explorer 打不开就忽略 */ })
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
  // 用量聚合独立前缀：同 pet/enhance 一样按注册路径整段匹配。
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
        sendJson(res, 404, { error: 'not found' })
      })().catch(() => {
        if (!res.headersSent) sendJson(res, 500, { error: 'usage route failed' })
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
          sendJson(res, 200, { open: petWindowOpen(), petId: petWindowPetId, error: petWindowError, scale: await loadPetWindowScale() })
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
  // 增强提示词走独立前缀：webServer 的 prefix 路由只认注册的那一段路径，
  // 挂在 /pet 前缀下的话 /enhance/* 会落到宿主兜底（POST 直接 405）。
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
    return () => {
      for (const dispose of disposers) {
        try { dispose?.() } catch { /* 已注销 */ }
      }
    }
  }
  /* boot 屏上色的注入行：桌面端在宿主 ready 时收集、浏览器端在每次 index 渲染时收集。 */
  const registerBootSkin = () => {
    if (typeof ctx.on !== 'function') return () => {}
    return ctx.on('webserver/index-inject', (table) => {
      if (!Array.isArray(table)) return
      table.push({ kind: 'style', text: BOOT_STYLE })
      table.push({ kind: 'html', placement: 'body', html: BOOT_SPLASH_HTML })
      table.push({ kind: 'script', placement: 'body', text: BOOT_CUSTOM_SCRIPT })
      table.push({ kind: 'script', placement: 'head', text: BOOT_SCRIPT })
    })
  }
  const install = () => {
    const disposers = [registerRoutes(), registerBootSkin()]
    // 冷扫描在启动后自动预热：首次打开概览卡就是缓存好的结果，不用等几十秒。
    setTimeout(() => { void usageHeatmap(ctx).catch(() => {}) }, 3000)
    return () => {
      stopPetWindow()
      for (const dispose of disposers) {
        try { dispose?.() } catch { /* 已注销 */ }
      }
    }
  }
  if (typeof ctx.effect === 'function') {
    try {
      ctx.effect(install, 'dsh-workbuddy-theme: http routes and boot skin')
      return
    } catch { /* 宿主版本不支持 effect，退回直接注册 */ }
  }
  return install()
}
