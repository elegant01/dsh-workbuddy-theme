// dsh-play-pets — 宿主端（node）。
//
// 浏览器侧效果全在 client.js（独立包，不依赖 dsh-workbuddy-theme）。
// 宿主端当前只挂用量聚合路由（概览卡数据源）；增强提示词（ctx.llm）、
// 宠物目录、活动框、桌宠窗等路由随拆分批次后续迁入。
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { zstdDecompressSync } from 'node:zlib'

export const name = 'dsh-play-pets'
export const inject = ['webServer']

function sendJson(res, status, value) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-cache' })
  res.end(JSON.stringify(value))
}

/* ---- 会话用量聚合：扫 ~/.dsh/sessions/*.jsonl.zstd，按本地日期汇总 token/会话数。
   只读数据，不持久化；按文件 mtime+size 缓存解析结果，重复请求只重扫改动过的文件。
   解析缓存文件沿用 theme 时代的 data/dsh-workbuddy-theme/usage-cache.json：
   历史数据零迁移，theme 侧同组路由已随拆分摘除，本文件是唯一读写方。 */
const USAGE_BASE = '/dsh-play-pets/usage'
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

export function apply(ctx) {
  let webServer
  try {
    webServer = ctx.get('webServer')
  } catch { /* 服务未就绪 */ }
  if (!webServer) return () => {}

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
  // 冷扫描在启动后自动预热：首次打开概览卡就是缓存好的结果，不用等几十秒。
  setTimeout(() => { void usageHeatmap(ctx).catch(() => {}) }, 3000)
  return () => {
    for (const dispose of disposers) {
      try { dispose?.() } catch { /* 已注销 */ }
    }
  }
}
