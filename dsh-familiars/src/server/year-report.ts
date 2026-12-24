/* dsh-familiars — 年度使用报告聚合（纯函数模块，node --test 直测）。
   输入是解压后的会话 jsonl 文本与事件对象；输出聚合对象与对外摘要。
   只读数据，不写盘、不发请求；磁盘缓存的序列化/复活也在这里，index.js 只负责落盘。 */

export const YEAR_REPORT_YEAR = 2026
/* 入口与路由的截止时刻：2027-01-01 00:00（本地时间）之后年报隐藏。 */
export const YEAR_REPORT_DEADLINE = new Date(YEAR_REPORT_YEAR + 1, 0, 1).getTime()

export type YearRange = [number, number]

export interface YearAgg {
  first: number
  sessions: Set<string>
  cwds: Set<string>
  turns: number
  chars: number
  userMsgs: number
  hours: number[]
  dow: number[]
  days: Map<string, number>
  tools: Map<string, number>
  models: Map<string, number>
  tin: number
  tout: number
  tcache: number
  completed: number
  ended: number
  latest: number
}

export interface SerializedYearAgg {
  first: number | null
  latest: number
  sessions: string[]
  cwds: string[]
  turns: number
  chars: number
  userMsgs: number
  hours: number[]
  dow: number[]
  days: Record<string, number>
  tools: Record<string, number>
  models: Record<string, number>
  tin: number
  tout: number
  tcache: number
  completed: number
  ended: number
}

/** 会话 JSONL 事件与磁盘缓存均来自外部 JSON，字段形状在运行时逐项校验。 */
type UnknownJson = any

export function yearRangeMs(year: number): YearRange {
  return [new Date(year, 0, 1).getTime(), new Date(year + 1, 0, 1).getTime()]
}

export function emptyAgg(): YearAgg {
  return {
    first: Infinity,          // 首个 session 的 createdAt
    sessions: new Set(),      // 会话 id
    cwds: new Set(),          // 工作区目录
    turns: 0,                 // 用户轮次（turn/start）
    chars: 0,                 // 用户输入字符（剔除定时注入）
    userMsgs: 0,              // 计入字数的用户消息条数
    hours: Array(24).fill(0), // assistant 消息按小时分布
    dow: Array(7).fill(0),    // assistant 消息按星期分布（0=周日）
    days: new Map(),          // dayKey -> 轮次
    tools: new Map(),         // 工具名 -> 次数
    models: new Map(),        // provider/model -> 次数
    tin: 0,                   // 输入 token（不含缓存读）
    tout: 0,                  // 输出 token
    tcache: 0,                // 缓存读 token
    completed: 0,             // 正常完成的轮次
    ended: 0,                 // 有 turn/end 的轮次
    latest: 0,                // 最后一条 assistant 消息时间
  }
}

const pad2 = (n: number): string => String(n).padStart(2, '0')
export function dayKeyOf(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

/* 定时任务注入的消息不算「你说的话」。 */
const AUTO_PREFIX = '[SCHEDULE REMINDER]'

export function absorbEvent(agg: YearAgg, j: UnknownJson, sid: string, range: YearRange): void {
  const t = typeof j.time === 'number' ? j.time : (typeof j.createdAt === 'number' ? j.createdAt : null)
  if (t === null || t < range[0] || t >= range[1]) return
  switch (j.type) {
    case 'session': {
      agg.sessions.add(typeof j.id === 'string' && j.id !== '' ? j.id : sid)
      if (typeof j.createdAt === 'number' && j.createdAt < agg.first) agg.first = j.createdAt
      if (typeof j.cwd === 'string' && j.cwd !== '') agg.cwds.add(j.cwd)
      return
    }
    case 'turn/start': {
      agg.turns += 1
      const key = dayKeyOf(t)
      agg.days.set(key, (agg.days.get(key) ?? 0) + 1)
      return
    }
    case 'user/message': {
      const content = Array.isArray(j.data?.content) ? j.data.content : []
      let n = 0
      let auto = false
      for (const c of content) {
        if (c?.type !== 'text' || typeof c.text !== 'string') continue
        if (c.text.startsWith(AUTO_PREFIX)) auto = true
        n += c.text.length
      }
      if (!auto && n > 0) {
        agg.chars += n
        agg.userMsgs += 1
      }
      return
    }
    case 'assistant/message': {
      const u = j.data?.usage
      if (u !== null && typeof u === 'object') {
        agg.tin += Number.isFinite(u.inputTokens) ? u.inputTokens : 0
        agg.tout += Number.isFinite(u.outputTokens) ? u.outputTokens : 0
        agg.tcache += Number.isFinite(u.cacheReadTokens) ? u.cacheReadTokens : 0
      }
      const d = new Date(t)
      agg.hours[d.getHours()] += 1
      agg.dow[d.getDay()] += 1
      if (t > agg.latest) agg.latest = t
      return
    }
    case 'tool/call': {
      const name = j.data?.name
      if (typeof name === 'string' && name !== '') agg.tools.set(name, (agg.tools.get(name) ?? 0) + 1)
      return
    }
    case 'request/context': {
      const model = j.data?.model
      if (typeof model === 'string' && model !== '') {
        const key = `${typeof j.data?.provider === 'string' ? j.data.provider : '?'}/${model}`
        agg.models.set(key, (agg.models.get(key) ?? 0) + 1)
      }
      return
    }
    case 'turn/end': {
      agg.ended += 1
      if (j.data?.reason?.kind === 'completed') agg.completed += 1
      return
    }
    default:
  }
}

export function parseSessionText(text: string, sid: string, agg: YearAgg, range: YearRange): YearAgg {
  for (const line of text.split('\n')) {
    if (line === '') continue
    let j: UnknownJson
    try { j = JSON.parse(line) } catch { continue }
    if (j === null || typeof j !== 'object') continue
    absorbEvent(agg, j, sid, range)
  }
  return agg
}

/* 把另一个聚合并入当前聚合（磁盘缓存复活后逐文件合并）。 */
export function mergeAggInto(dst: YearAgg, src: YearAgg): YearAgg {
  if (src.first < dst.first) dst.first = src.first
  if (src.latest > dst.latest) dst.latest = src.latest
  for (const s of src.sessions) dst.sessions.add(s)
  for (const c of src.cwds) dst.cwds.add(c)
  dst.turns += src.turns
  dst.chars += src.chars
  dst.userMsgs += src.userMsgs
  for (let i = 0; i < 24; i++) dst.hours[i] += src.hours[i]
  for (let i = 0; i < 7; i++) dst.dow[i] += src.dow[i]
  for (const [k, v] of src.days) dst.days.set(k, (dst.days.get(k) ?? 0) + v)
  for (const [k, v] of src.tools) dst.tools.set(k, (dst.tools.get(k) ?? 0) + v)
  for (const [k, v] of src.models) dst.models.set(k, (dst.models.get(k) ?? 0) + v)
  dst.tin += src.tin
  dst.tout += src.tout
  dst.tcache += src.tcache
  dst.completed += src.completed
  dst.ended += src.ended
  return dst
}

/* 磁盘缓存序列化：Set/Map 转可 JSON 的形态。 */
export function serializeAgg(agg: YearAgg): SerializedYearAgg {
  return {
    first: agg.first === Infinity ? null : agg.first,
    latest: agg.latest,
    sessions: [...agg.sessions],
    cwds: [...agg.cwds],
    turns: agg.turns,
    chars: agg.chars,
    userMsgs: agg.userMsgs,
    hours: agg.hours,
    dow: agg.dow,
    days: Object.fromEntries(agg.days),
    tools: Object.fromEntries(agg.tools),
    models: Object.fromEntries(agg.models),
    tin: agg.tin,
    tout: agg.tout,
    tcache: agg.tcache,
    completed: agg.completed,
    ended: agg.ended,
  }
}

export function reviveAgg(raw: UnknownJson): YearAgg {
  const agg = emptyAgg()
  if (raw === null || typeof raw !== 'object') return agg
  agg.first = Number.isFinite(raw.first) ? raw.first : Infinity
  agg.latest = Number.isFinite(raw.latest) ? raw.latest : 0
  if (Array.isArray(raw.sessions)) for (const s of raw.sessions) if (typeof s === 'string') agg.sessions.add(s)
  if (Array.isArray(raw.cwds)) for (const c of raw.cwds) if (typeof c === 'string') agg.cwds.add(c)
  const int = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0)
  agg.turns = int(raw.turns)
  agg.chars = int(raw.chars)
  agg.userMsgs = int(raw.userMsgs)
  if (Array.isArray(raw.hours)) for (let i = 0; i < 24; i++) agg.hours[i] = int(raw.hours[i])
  if (Array.isArray(raw.dow)) for (let i = 0; i < 7; i++) agg.dow[i] = int(raw.dow[i])
  const mapOf = (obj: UnknownJson): Map<string, number> => {
    const out = new Map<string, number>()
    if (obj !== null && typeof obj === 'object') {
      for (const [k, v] of Object.entries(obj)) {
        const n = int(v)
        if (n > 0) out.set(k, n)
      }
    }
    return out
  }
  agg.days = mapOf(raw.days)
  agg.tools = mapOf(raw.tools)
  agg.models = mapOf(raw.models)
  agg.tin = int(raw.tin)
  agg.tout = int(raw.tout)
  agg.tcache = int(raw.tcache)
  agg.completed = int(raw.completed)
  agg.ended = int(raw.ended)
  return agg
}

const topEntries = (map: Map<string, number>, limit: number): [string, number][] =>
  [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit)

const pct1 = (part: number, whole: number): number => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0)

/* 对客户端的最终摘要：所有展示数据从这里出，客户端不再碰原始日志。 */
export function summarize(agg: YearAgg) {
  const dayList = [...agg.days.keys()].sort()
  let streak = 0
  let best = 0
  let prev: number | null = null
  let bestFrom = ''
  let bestTo = ''
  let runFrom = ''
  for (const k of dayList) {
    const cur = new Date(`${k}T00:00:00`).getTime() / 864e5
    if (prev !== null && cur - prev === 1) {
      streak += 1
    } else {
      streak = 1
      runFrom = k
    }
    if (streak > best) {
      best = streak
      bestFrom = runFrom
      bestTo = k
    }
    prev = cur
  }
  let peakDay = ''
  let peakTurns = 0
  for (const [k, v] of agg.days) {
    if (v > peakTurns) {
      peakDay = k
      peakTurns = v
    }
  }
  const msgTotal = agg.hours.reduce((a, b) => a + b, 0)
  const lateNight = agg.hours.slice(0, 6).reduce((a, b) => a + b, 0)
  const now = Date.now()
  return {
    year: YEAR_REPORT_YEAR,
    generatedAt: new Date(now).toISOString(),
    deadline: YEAR_REPORT_DEADLINE,
    firstDate: agg.first === Infinity ? null : dayKeyOf(agg.first),
    daysSince: agg.first === Infinity ? 0 : Math.floor((now - agg.first) / 864e5),
    sessions: agg.sessions.size,
    cwds: agg.cwds.size,
    turns: agg.turns,
    chars: agg.chars,
    userMsgs: agg.userMsgs,
    activeDays: dayList.length,
    longestStreak: best,
    streakFrom: bestFrom || null,
    streakTo: bestTo || null,
    peakDay,
    peakTurns,
    hours: agg.hours,
    dow: agg.dow,
    days: Object.fromEntries([...agg.days.entries()].sort()),
    msgTotal,
    lateNight,
    lateRatio: pct1(lateNight, msgTotal),
    tools: topEntries(agg.tools, 10),
    toolTotal: [...agg.tools.values()].reduce((a, b) => a + b, 0),
    models: topEntries(agg.models, 8),
    tin: agg.tin,
    tout: agg.tout,
    tcache: agg.tcache,
    cacheHit: pct1(agg.tcache, agg.tin + agg.tcache),
    completed: agg.completed,
    ended: agg.ended,
    completionRate: pct1(agg.completed, agg.ended),
  }
}
