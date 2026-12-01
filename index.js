// dsh-workbuddy-theme — 宿主端（node）。
//
// 效果全在 client.js：主题通过宿主公开的 ctx.theme.overrideTokens()
// 叠加一层令牌覆盖（配色 + 字体），再注入一段只描述结构细节的 CSS。
// 宿主端做两件事：
//   1. 把 Codex 原生宠物目录（~/.codex/pets）暴露给客户端；
//   2. 增强提示词接口：借 ctx.llm 调一次辅助模型（同标题生成那条通道），
//      prompt 约束照 WorkBuddy 的增强功能等价重写（语言一致、只出增强文本）；
//   3. 可选字体：客户端开启时，把仓库/CDN 上的 HarmonyOS Sans SC 拉一次到 profile 私有目录。
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'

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
  const root = join(homedir(), '.codex', 'pets')
  const seen = new Map()
  let names
  try {
    names = await readdir(root, { withFileTypes: true })
  } catch {
    return seen
  }
  for (const entry of names) {
    if (!entry.isDirectory() || !CLEAN_ID.test(entry.name) || seen.has(entry.name)) continue
    seen.set(entry.name, join(root, entry.name))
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
      version: Number(json.version) || 1,
    }
  } catch {
    return null
  }
}

async function listPets() {
  const out = []
  for (const [id, dir] of await petDirs()) {
    const meta = await readManifest(dir, id)
    if (meta === null) continue
    try {
      await readFile(join(dir, 'spritesheet.webp'))
    } catch {
      continue
    }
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
    add({
    kind: 'prefix',
    path: FONT_BASE,
    handler: (req, res) => {
      void (async () => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const path = url.pathname
        if (req.method === 'GET' && path === `${FONT_BASE}/state`) {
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
          const bytes = await readFile(join(dir, 'spritesheet.webp'))
          res.writeHead(200, { 'content-type': 'image/webp', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' })
          res.end(bytes)
          return
        }
        sendJson(res, 404, { error: 'not found' })
      })().catch(() => {
        if (!res.headersSent) sendJson(res, 500, { error: 'pet read failed' })
        else res.end()
      })
    },
  })
  // 增强提示词走独立前缀：webServer 的 prefix 路由只认注册的那一段路径，
  // 挂在 /pet 前缀下的话 /enhance/* 会落到宿主兜底（POST 直接 405）。
  add({
    kind: 'prefix',
    path: ENHANCE_BASE,
    handler: (req, res) => {
      void (async () => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const path = url.pathname
        if (req.method === 'GET' && path === `${ENHANCE_BASE}/models`) {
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
  if (typeof ctx.effect === 'function') {
    try {
      ctx.effect(registerRoutes, 'dsh-workbuddy-theme: http routes')
      return
    } catch { /* 宿主版本不支持 effect，退回直接注册 */ }
  }
  return registerRoutes()
}
