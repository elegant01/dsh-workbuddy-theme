// dsh-play-pets — 宿主端（node）。
//
// 浏览器侧效果全在 client.js（独立包，不依赖 dsh-workbuddy-theme）。
// 宿主端当前挂：用量聚合（概览卡数据源）+ 增强提示词（ctx.llm 副调用）。
// 宠物目录、活动框、桌宠窗等路由随拆分批次后续迁入。
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { zstdDecompressSync } from 'node:zlib'

export const name = 'dsh-play-pets'
export const inject = ['webServer']

const ENHANCE_BASE = '/dsh-play-pets/enhance'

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
  // 冷扫描在启动后自动预热：首次打开概览卡就是缓存好的结果，不用等几十秒。
  setTimeout(() => { void usageHeatmap(ctx).catch(() => {}) }, 3000)
  return () => {
    for (const dispose of disposers) {
      try { dispose?.() } catch { /* 已注销 */ }
    }
  }
}
