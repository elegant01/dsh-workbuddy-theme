import { jsonOrNull } from './enhance.js'
import { notifyGate } from './overview.js'
import { petInfo, selectedPet } from './pet-core.js'
import { petWindowEnabled, petWindowOpenKnown, petWindowRequest } from './pet-window-glue.js'
import type { HostAny } from './host.js'

/** 彩蛋系统：15 条隐藏规则、收集册与气泡队列。
 *  判定全在浏览器侧；宿主只提供整份持久化（/dsh-familiars/eggs/state）
 *  与桌宠窗指令通道（deskpet/action、deskpet/toast）。
 *  编号 E01–E15 固定，保持稀有性；文案集中在 EGG_TEXT/EGG_FORTUNES 一处。 */
export const EGGS_API = '/dsh-familiars/eggs/state'
export const EGGS_CACHE_KEY = 'dsh-workbuddy-theme:eggs-state'

/* 彩蛋无开关（他定案：彩蛋不需要开关，固定常开）；pets 总开关撤部件时
   立牌/概览入口本来就不渲染，事件源消失自然不触发。 */
export function eggsEnabled(): boolean { return true }

/* 文案表：气泡单条 ≤24 字，立牌单行 ≤16 字。 */
export const EGG_TEXT = {
  E01: ['手痒了吧？歇一会儿', '连点五下，它都听见了', '再点要收按摩费了'],
  E03: '就差 10 分破整百，可惜',
  E04: '四行！漂亮的一次清屏',
  E05: '撞到自己了，转弯别急',
  E06: '新纪录！给你鼓掌',
  E07: '都这个点了，还不睡？',
  E08: '早啊，今日份元气到账',
  E10: '集齐全部宠物，集邮家！',
  E11: '它听见你叫它名字了',
  E12: '彩蛋全收集！你是最强的',
  E13: '数字被你逮住啦！',
  E14: '拳头比我快！',
  E15: '手速刷新纪录！',
}
export const EGG_FORTUNES = [
  '大吉：适合开工', '中吉：稳步推进', '小吉：小有收获', '吉：平常心就好',
  '末吉：慢一点更稳', '凶：别硬撑，先喝水', '大凶：今天宜摸鱼', '吉：灵感在路上',
  '小凶：记得保存草稿', '中吉：贵人是好工具', '大吉：适合发版', '平：适合整理桌面',
]
export interface EggDef {
  id: string
  name: string
  once: boolean
}
export const EGG_DEFS: EggDef[] = [
  { id: 'E01', name: '手痒', once: false },
  { id: 'E02', name: '今日运势', once: false },
  { id: 'E03', name: '就差一点', once: false },
  { id: 'E04', name: '四行！', once: false },
  { id: 'E05', name: '自己撞自己', once: false },
  { id: 'E06', name: '新纪录', once: true },
  { id: 'E07', name: '还不睡', once: false },
  { id: 'E08', name: '早起鸟', once: false },
  { id: 'E09', name: '连续打卡', once: true },
  { id: 'E10', name: '集邮家', once: false },
  { id: 'E11', name: '关键词', once: false },
  { id: 'E12', name: '全收集', once: true },
  { id: 'E13', name: '数字捕手', once: true },
  { id: 'E14', name: '拳头最快', once: true },
  { id: 'E15', name: '反应之王', once: true },
]
export const EGG_DEF_MAP = Object.fromEntries(EGG_DEFS.map((d) => [d.id, d]))
export const EGG_STREAK_TIERS = [3, 7, 30]

export interface EggRecord {
  firstAt?: number
  lastAt?: number
  count?: number
  once?: boolean
  tiers?: number[]
  scopes?: Record<string, number>
  lastFiredDate?: string
  [key: string]: HostAny // 宿主彩蛋存储允许携带未知 JSON 字段。
}

export interface EggState {
  version: number
  eggs: Record<string, EggRecord>
  streak: { days: number; lastOpenDate: string; maxSeenDate: string }
  triedPets: string[]
  awards: Record<string, { at: number }>
  settings: { enabled: boolean; muteBubble: boolean }
}

export function defaultEggState(): EggState {
  return {
    version: 1,
    eggs: {},
    streak: { days: 0, lastOpenDate: '', maxSeenDate: '' },
    triedPets: [],
    awards: {},
    settings: { enabled: true, muteBubble: false },
  }
}
let eggState = defaultEggState()
let eggStateLoaded = false
let eggSaveTimer: ReturnType<typeof setTimeout> | null = null

export function eggNormalizeState(raw: HostAny): EggState {
  const base = defaultEggState()
  if (raw === null || typeof raw !== 'object') return base
  if (raw.eggs !== null && typeof raw.eggs === 'object' && !Array.isArray(raw.eggs)) base.eggs = raw.eggs
  if (raw.streak !== null && typeof raw.streak === 'object') {
    base.streak.days = Number(raw.streak.days) || 0
    base.streak.lastOpenDate = typeof raw.streak.lastOpenDate === 'string' ? raw.streak.lastOpenDate : ''
    base.streak.maxSeenDate = typeof raw.streak.maxSeenDate === 'string' ? raw.streak.maxSeenDate : ''
  }
  if (Array.isArray(raw.triedPets)) base.triedPets = raw.triedPets.filter((id: HostAny) => typeof id === 'string')
  if (raw.awards !== null && typeof raw.awards === 'object' && !Array.isArray(raw.awards)) base.awards = raw.awards
  return base
}

/* 宿主接口优先；宿主未重启（接口 404）时退回 localStorage 镜像，
   功能不瘸，重启后镜像会盖回宿主。 */
export function eggLoad(): Promise<void> {
  if (eggStateLoaded) return Promise.resolve()
  return jsonOrNull(EGGS_API)
    .then((info) => {
      if (info !== null && typeof info === 'object' && 'state' in info) {
        eggState = eggNormalizeState(info.state)
      } else {
        let cached: HostAny = null // localStorage 中是不可信 JSON。
        try { cached = JSON.parse(localStorage.getItem(EGGS_CACHE_KEY) || 'null') } catch { cached = null }
        eggState = eggNormalizeState(cached)
      }
      eggStateLoaded = true
    })
    .catch(() => { eggStateLoaded = true })
}
export function eggSave(): void {
  try { localStorage.setItem(EGGS_CACHE_KEY, JSON.stringify(eggState)) } catch { /* 写不了忽略 */ }
  if (eggSaveTimer !== null) clearTimeout(eggSaveTimer)
  eggSaveTimer = setTimeout(() => {
    eggSaveTimer = null
    fetch(EGGS_API, {
      method: 'PUT',
      headers: { 'x-dsh-workbuddy': 'dsh', 'content-type': 'application/json' },
      body: JSON.stringify(eggState),
      cache: 'no-store',
    }).catch(() => { /* 宿主接口未就绪时只留镜像 */ })
  }, 400)
}

/* ---------------- 触发记录与节流 ---------------- */

export const EGG_REPEAT_GAP_MS = 10 * 60 * 1000   // 可重复彩蛋同编号最小间隔
export const EGG_BUBBLE_GAP_MS = 8 * 1000         // 任意两条气泡最小间隔（一次性豁免）
export const EGG_ONCE_DELAY_MS = 4 * 1000         // 一次性彩蛋固定延迟
export const EGG_SHOW_MS = 3800
let eggBubbleBusyUntil = 0

export function eggDateKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
export function eggDaysDiff(a: string, b: string): number | null {
  if (a === '' || b === '') return null
  const ta = new Date(a + 'T00:00:00').getTime()
  const tb = new Date(b + 'T00:00:00').getTime()
  if (!Number.isFinite(ta) || !Number.isFinite(tb)) return null
  return Math.round((tb - ta) / 86400000)
}

export interface EggRecordOptions {
  scope?: HostAny // 游戏上报的 scope 在运行时判型。
  tier?: HostAny // 连续打卡 tier 在运行时判型。
}

/** 记录一次触发。返回 true=这次算数（一次性未触发过、间隔达标）。
 *  opts.scope：E06 按 snake/tetris 各记一次；opts.tier：E09 每档一次。 */
export function eggRecord(id: string, opts?: EggRecordOptions): boolean {
  const def = EGG_DEF_MAP[id]
  if (def === undefined) return false
  const now = Date.now()
  const scope = opts !== undefined && typeof opts.scope === 'string' ? opts.scope : null
  const tier = opts !== undefined && typeof opts.tier === 'number' ? opts.tier : null
  let rec = eggState.eggs[id]
  if (tier !== null) {
    if (rec !== undefined && Array.isArray(rec.tiers) && rec.tiers.includes(tier)) return false
    if (rec === undefined) rec = { firstAt: now, lastAt: now, count: 0, once: true, tiers: [] }
    rec.tiers!.push(tier)
    rec.count = rec.tiers!.length
    rec.lastAt = now
    if (rec.firstAt === undefined) rec.firstAt = now
    eggState.eggs[id] = rec
    eggSave()
    return true
  }
  if (scope !== null) {
    if (rec !== undefined && rec.scopes !== undefined && rec.scopes[scope] !== undefined) return false
    if (rec === undefined) rec = { firstAt: now, lastAt: now, count: 0, once: def.once, scopes: {} }
    rec.scopes![scope] = now
    rec.count = Object.keys(rec.scopes!).length
    rec.lastAt = now
    if (rec.firstAt === undefined) rec.firstAt = now
    eggState.eggs[id] = rec
    eggSave()
    return true
  }
  if (def.once && rec !== undefined) return false
  if (!def.once && rec !== undefined && now - Number(rec.lastAt || 0) < EGG_REPEAT_GAP_MS) return false
  if (rec === undefined) rec = { firstAt: now, lastAt: now, count: 0, once: def.once }
  rec.count = (Number(rec.count) || 0) + 1
  rec.lastAt = now
  if (rec.firstAt === undefined) rec.firstAt = now
  eggState.eggs[id] = rec
  eggSave()
  return true
}

export function eggPlayBubble(text: string): void {
  const play = () => {
    if (petWindowEnabled() || petWindowOpenKnown) {
      petWindowRequest('toast', { text }).then((result) => {
        if (result === null || result.open !== true) eggShowLocalToast(text)
      })
      return
    }
    eggShowLocalToast(text)
  }
  play()
}

/** 气泡输出：可重复彩蛋遵守 8 秒间隔（同刻多余丢弃），
 *  一次性彩蛋固定延迟 4 秒入队、豁免间隔。 */
export function eggShowBubble(id: string, text: string): void {
  const def = EGG_DEF_MAP[id]
  const now = Date.now()
  if (def !== undefined && def.once) {
    const start = Math.max(now, eggBubbleBusyUntil) + EGG_ONCE_DELAY_MS
    eggBubbleBusyUntil = start + EGG_SHOW_MS
    setTimeout(() => eggPlayBubble(text), start - now)
    return
  }
  if (now < eggBubbleBusyUntil) return
  eggBubbleBusyUntil = now + EGG_SHOW_MS
  setTimeout(() => eggPlayBubble(text), 0)
}

let eggLocalToastEl: HTMLDivElement | null = null
export function eggShowLocalToast(text: string): void {
  try {
    if (eggLocalToastEl !== null) eggLocalToastEl.remove()
    const el = document.createElement('div')
    el.className = 'dsh-wb-egg-toast'
    el.textContent = text
    document.body.appendChild(el)
    eggLocalToastEl = el
    setTimeout(() => el.classList.add('out'), EGG_SHOW_MS - 350)
    setTimeout(() => { if (eggLocalToastEl === el) eggLocalToastEl = null; el.remove() }, EGG_SHOW_MS)
  } catch { /* DOM 不可用时静默 */ }
}

/** 宠物动作：桌宠窗开着才点播；关着降级为立牌文本。 */
export function eggPlayAction(name: string, fallbackText: string): void {
  if (petWindowEnabled() || petWindowOpenKnown) {
    petWindowRequest('action', { action: name }).then((result) => {
      if (result === null || result.open !== true) eggShowPerchNote(fallbackText)
    })
    return
  }
  eggShowPerchNote(fallbackText)
}

let eggPerchNoteEl: HTMLDivElement | null = null
export function eggShowPerchNote(text: string): void {
  try {
    const anchor = document.querySelector('.dsh-wb-actions')
    if (anchor === null || text === '') { eggShowLocalToast(text); return }
    if (eggPerchNoteEl !== null) eggPerchNoteEl.remove()
    const el = document.createElement('div')
    el.className = 'dsh-wb-perch-note'
    el.textContent = text
    anchor.appendChild(el)
    eggPerchNoteEl = el
    setTimeout(() => { if (eggPerchNoteEl === el) eggPerchNoteEl = null; el.remove() }, 4000)
  } catch { /* 立牌不在场就走应用内提示 */ eggShowLocalToast(text) }
}

/** 记录 + 输出一体化：返回 true=本次生效。 */
export function eggEmit(id: string, text: string, opts?: EggRecordOptions): boolean {
  if (!eggsEnabled()) return false
  const fresh = eggRecord(id, opts)
  if (!fresh) return false
  eggShowBubble(id, text)
  checkEgg12()
  notifyGate()
  return true
}

export function checkEgg12(): void {
  if (eggState.awards.E12 !== undefined) return
  const done = EGG_DEFS.every((d) => d.id === 'E12' || eggState.eggs[d.id] !== undefined)
  if (!done) return
  eggState.awards.E12 = { at: Date.now() }
  eggState.eggs.E12 = { firstAt: Date.now(), lastAt: Date.now(), count: 1, once: true }
  eggSave()
  eggShowBubble('E12', EGG_TEXT.E12)
  notifyGate()
}

/* ---------------- E01 / E02：立牌 ---------------- */

let perchClickCount = 0
let perchClickLastAt = 0
export function eggsPerchResetClicks(): void {
  perchClickCount = 0
  perchClickLastAt = 0
}
/** 单击（<300ms 未移动）：打开设置的同时记一次连点。 */
export function eggsOnPerchClick(): void {
  const now = Date.now()
  perchClickCount = now - perchClickLastAt < 800 ? perchClickCount + 1 : 1
  perchClickLastAt = now
  if (perchClickCount >= 5) {
    perchClickCount = 0
    eggEmit('E01', EGG_TEXT.E01[Math.floor(Math.random() * EGG_TEXT.E01.length)])
  }
}
/** 长按触发时清空连点计数（同一手势不两边算）。 */
export function eggsPerchFortune(petName: string): string | null {
  if (!eggsEnabled()) return null
  const today = eggDateKey(new Date())
  let seed = 0
  const src = today + '|' + petName
  for (let i = 0; i < src.length; i++) seed = (seed * 31 + src.charCodeAt(i)) >>> 0
  const text = EGG_FORTUNES[seed % EGG_FORTUNES.length]
  eggsPerchResetClicks()
  // 运势走立牌通道不走气泡：直接记录，不占用气泡队列。
  if (eggRecord('E02')) {
    checkEgg12()
    notifyGate()
  }
  return text
}

/* ---------------- E03–E06：小游戏 ---------------- */

export interface EggGameInfo {
  type: string
  score: number
  cause?: string
  maxClear?: number
  priorBest: number
}

/** 游戏结束上报。返回游戏内提示文案（结束浮层加一行）；气泡/动作在此函数内发。 */
export function eggsOnGameEnd(info: EggGameInfo): string[] {
  if (!eggsEnabled()) return []
  const hints: string[] = []
  const candidates: Array<{ id: string; text: string }> = []
  if (info.type === 'snake') {
    if (info.score > 0 && info.score % 100 === 90) candidates.push({ id: 'E03', text: EGG_TEXT.E03 })
    if (info.cause === 'self') candidates.push({ id: 'E05', text: EGG_TEXT.E05 })
  } else if (info.type === 'tetris') {
    if (info.maxClear === 4) candidates.push({ id: 'E04', text: EGG_TEXT.E04 })
  }
  // 同一时刻多条命中：按编号取第一条，其余丢弃。
  candidates.sort((a, b) => (a.id < b.id ? -1 : 1))
  if (candidates.length > 0) {
    const first = candidates[0]
    if (eggEmit(first.id, first.text)) hints.push(first.text)
  }
  // E06 一次性：不参与丢弃，两个游戏各记一次。
  if (info.priorBest > 0 && info.score > info.priorBest) {
    const scope = info.type === 'tetris' ? 'tetris' : 'snake'
    if (eggEmit('E06', EGG_TEXT.E06, { scope })) {
      hints.push(EGG_TEXT.E06)
      eggPlayAction('hop', EGG_TEXT.E06)
    }
  }
  return hints
}

/* ---------------- E07 / E08 / E09：时段与连续打卡 ---------------- */

export function eggDailyCheck(): void {
  if (!eggsEnabled()) return
  const now = new Date()
  const today = eggDateKey(now)
  const hour = now.getHours()
  const slot: 'E07' | 'E08' | null = hour < 5 ? 'E07' : (hour >= 5 && hour < 8 ? 'E08' : null)
  if (slot !== null) {
    const rec = eggState.eggs[slot]
    if (rec === undefined || rec.lastFiredDate !== today) {
      const fresh = eggRecord(slot)
      if (fresh) {
        eggState.eggs[slot]!.lastFiredDate = today
        eggSave()
        eggShowBubble(slot, EGG_TEXT[slot])
        checkEgg12()
        notifyGate()
      }
    }
  }
  const s = eggState.streak
  if (s.lastOpenDate === today) return
  if (s.maxSeenDate !== '' && today < s.maxSeenDate) {
    // 时钟回拨：不计数也不清零，maxSeenDate 只增不减。
    s.lastOpenDate = today
    eggSave()
    return
  }
  const diff = eggDaysDiff(s.lastOpenDate, today)
  s.days = diff === 1 ? s.days + 1 : 1
  if (s.maxSeenDate === '' || today > s.maxSeenDate) s.maxSeenDate = today
  s.lastOpenDate = today
  eggSave()
  for (const tier of EGG_STREAK_TIERS) {
    if (s.days >= tier) {
      eggEmit('E09', `连续打卡 ${tier} 天，保持！`, { tier })
    }
  }
}
export function eggsOnOverviewOpen(): void {
  eggDailyCheck()
}

/* ---------------- E10：集邮家（9 只宠物各选中一次） ---------------- */

export function eggsOnPetSelect(id: string): void {
  if (!eggsEnabled() || typeof id !== 'string' || id === '') return
  if (!eggState.triedPets.includes(id)) {
    eggState.triedPets.push(id)
    eggSave()
  }
  petInfo().then((info) => {
    const total = (info !== null && Array.isArray(info.pets) ? info.pets : []).length
    // 目录里至少两只才玩集邮；只有一只时点了就集齐太水。
    if (total >= 2 && eggState.triedPets.length >= total) {
      eggState.triedPets = []
      eggSave()
      eggEmit('E10', EGG_TEXT.E10)
    }
  }).catch(() => { /* 目录读取失败不判 */ })
}

/* ---------------- E11：关键词（聊天输入框命中宠物名） ---------------- */

export function eggNormalizeText(t: HostAny): string {
  return String(t)
    .trim()
    .toLowerCase()
    .replace(/[！-～]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/　/g, ' ')
    .replace(/\s+/g, ' ')
}

/* ---------------- 收集册数据 ---------------- */

export function eggCollectionInfo() {
  const cells = EGG_DEFS.map((def) => {
    const rec = eggState.eggs[def.id]
    const lit = rec !== undefined
    let sub = ''
    let badge = false
    if (def.id === 'E09' && lit) {
      const tiers = Array.isArray(rec.tiers) ? rec.tiers : []
      const top = tiers.length > 0 ? Math.max(...tiers) : 0
      sub = top > 0 ? `连续 ${top} 天` : ''
      badge = top >= 30
    }
    return { id: def.id, name: def.name, lit, firstAt: lit ? Number(rec.firstAt) || 0 : 0, sub, badge }
  })
  const litCount = cells.filter((c) => c.lit).length
  const rating = litCount === 0 ? '未开始' : litCount <= 4 ? '铜' : litCount <= 8 ? '银' : litCount <= 11 ? '金' : '全收集'
  return { cells, litCount, total: EGG_DEFS.length, rating }
}

/** 立牌身份牌用的只读摘要：连续打卡天数（引擎内部状态，不外露写口）。 */
export function eggStreakDays(): number {
  return Number(eggState.streak.days) || 0
}

export function eggResetProgress(): void {
  const keep = eggState.settings
  eggState = defaultEggState()
  eggState.settings = keep
  eggSave()
  notifyGate()
}

/* ---------------- 调试入口（伪造连续天数用） ---------------- */

export function installEggDebug(): void {
  try {
    ;(window as HostAny).__wbEggs = { // window 自定义调试入口没有宿主类型。
      state: () => eggState,
      fakeStreak(days: HostAny) {
        const n = Math.max(0, Math.floor(Number(days) || 0))
        const today = eggDateKey(new Date())
        const yesterday = eggDateKey(new Date(Date.now() - 86400000))
        eggState.streak.days = n
        eggState.streak.lastOpenDate = yesterday
        eggState.streak.maxSeenDate = yesterday
        eggSave()
        eggDailyCheck()
        return eggState.streak.days === n ? `${n} 天连续已模拟（今日=${today}）` : '模拟失败'
      },
      reset: eggResetProgress,
    }
  } catch { /* 无 window 环境忽略 */ }
}

/* ---------------- 安装 ---------------- */

export function installEggHooks(): () => void {
  let disposed = false
  eggLoad().then(() => {
    if (disposed) return
    eggDailyCheck()
    // 状态是异步来的：加载完成后通知概览/收集册按真实进度重渲染。
    notifyGate()
  })
  // 宠物窗是独立进程，它把 E13–E15 直接写到宿主 eggs-store；
  // 每 15 秒只合并远端新增条目（不覆盖本页新鲜记录），让收集册跨进程同步。
  const refreshTimer = setInterval(() => {
    if (disposed || !eggStateLoaded) return
    jsonOrNull(EGGS_API).then((info) => {
      if (disposed || info === null || info.state === null || typeof info.state !== 'object') return
      const remote = eggNormalizeState(info.state)
      let changed = false
      for (const [id, rec] of Object.entries(remote.eggs)) {
        if (eggState.eggs[id] === undefined) {
          eggState.eggs[id] = rec
          changed = true
        }
      }
      if (remote.awards.E12 !== undefined && eggState.awards.E12 === undefined) {
        eggState.awards.E12 = remote.awards.E12
        changed = true
      }
      if (changed) {
        eggSave()
        notifyGate()
      }
    }).catch(() => { /* 宿主临时不可用下一轮再试 */ })
  }, 15_000)
  installEggDebug()

  // E11：聊天输入框监听（去抖 300ms）；命中宠物名后本轮不再触发，
  // 点发送钮视为新一轮开始。归一化：trim + 小写 + 全角转半角 + 折叠空白。
  let debounceTimer: ReturnType<typeof setTimeout> | null = null
  let turnFired = false
  const onInput = (event: Event) => {
    if (!eggsEnabled()) return
    const el = event.target instanceof Element ? event.target : null
    if (el === null) return
    if (!el.matches('textarea, input[type="text"], [contenteditable="true"]')) return
    if (el.closest('[data-composer-input], [data-composer-card]') === null) return
    if (debounceTimer !== null) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      debounceTimer = null
      if (turnFired) return
      const raw = 'value' in el ? el.value : el.textContent
      const value = eggNormalizeText(raw)
      if (value === '') return
      petInfo().then((info) => {
        const pet = selectedPet(info)
        if (pet === null) return
        if (value !== eggNormalizeText(pet.name)) return
        turnFired = true
        if (eggEmit('E11', EGG_TEXT.E11)) eggPlayAction('wave', EGG_TEXT.E11)
      }).catch(() => { /* 宠物信息不可用不判 */ })
    }, 300)
  }
  // 发送钮点击 = 新一轮对话开始，解除本轮锁定。
  const onSend = (event: MouseEvent) => {
    const target = event.target instanceof Element ? event.target : null
    if (target === null || target.closest('[class*="GRgSLq_primary"]') === null) return
    turnFired = false
  }
  document.addEventListener('input', onInput, true)
  document.addEventListener('click', onSend, true)
  return () => {
    disposed = true
    clearInterval(refreshTimer)
    if (debounceTimer !== null) clearTimeout(debounceTimer)
    document.removeEventListener('input', onInput, true)
    document.removeEventListener('click', onSend, true)
  }
}
