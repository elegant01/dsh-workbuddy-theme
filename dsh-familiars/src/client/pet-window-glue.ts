import { deskSelectedPet, petInfo, writeDeskPetId } from './pet-core.js'
import { eggShowLocalToast } from './eggs.js'
import { gateListeners, notifyGate } from './overview.js'
import { focusState, HOST_CTX, petsEnabled } from './runtime.js'
import type { HostAny } from './host.js'

/** 桌面宠物窗：应用外独立透明置顶宠物（可拖出窗口），点气泡里的会话回主窗。
 *  窗口由宿主拉起；主窗只负责开关、把当前宠物告诉窗口、轮询会话跳转队列。 */
export const PET_WINDOW_SWITCH_KEY = 'dsh-workbuddy-theme:pet-window'
export const PET_THINKING_KEY = 'dsh-workbuddy-theme:pet-thinking'
export const PET_WINDOW_API = '/dsh-familiars/deskpet'
export const ACTIVITY_PENDING_API = '/dsh-familiars/activity/pending'

export interface PetWindowResult {
  ok?: boolean
  open?: boolean
  ready?: boolean
  error?: HostAny // 宿主返回的错误 JSON 形状不固定。
  problem?: string
  petId?: string
  id?: string
  workspace?: string
  [key: string]: HostAny // 宿主桌宠接口的未知 JSON 扩展字段。
}

export function petThinkingEnabled(): boolean {
  try { return localStorage.getItem(PET_THINKING_KEY) === '1' } catch { return false }
}
export function writePetThinkingEnabled(on: boolean): void {
  try { localStorage.setItem(PET_THINKING_KEY, on ? '1' : '0') } catch { /* 忽略 */ }
  notifyGate()
}
export function installPetThinkingWatch(): () => void {
  let lastSignature = ''
  let lastSentAt = 0
  let timer: ReturnType<typeof setInterval> | null = null
  const publish = (force: boolean) => {
    const row = document.querySelector('[data-row-key^="session:"][aria-selected="true"]')
    const sessionId = row === null ? '' : (row.getAttribute('data-row-key') as string).slice(8)
    // 「当前选中的会话」只要宠物窗开着就上报（双击弹卡要靠它定位会话）；
    // thinking 标记仍受「生成状态提示」开关控制，开关语义不变。
    const running = petThinkingEnabled() && sessionId !== ''
      && Array.from(document.querySelectorAll('[data-chat-running]')).some((el) => el.getClientRects().length > 0)
    const signature = sessionId + ':' + (running ? '1' : '0')
    const now = Date.now()
    if (!force && signature === lastSignature && now - lastSentAt < 3000) return
    lastSignature = signature
    lastSentAt = now
    void petWindowRequest('thinking', { sessionId, thinking: running })
  }
  const update = () => {
    const enabled = petsEnabled() && petWindowEnabled()
    if (!enabled) {
      if (timer !== null) clearInterval(timer)
      timer = null
      lastSignature = ''
      void petWindowRequest('thinking', { sessionId: '', thinking: false })
      return
    }
    publish(true)
    if (timer === null) timer = setInterval(() => publish(false), 1000)
  }
  gateListeners.add(update)
  update()
  return () => {
    gateListeners.delete(update)
    if (timer !== null) clearInterval(timer)
    void petWindowRequest('thinking', { sessionId: '', thinking: false })
  }
}
export let petWindowErrorText = ''
let pendingTimer: ReturnType<typeof setInterval> | null = null
let pendingTick = 0
// 窗口右上角 × 会退出宠物进程；只有先见过「开着」才把开关翻回关，
// 避免拉起后那几秒 open=false 被误判。
let petWindowSeenOpen = false
let petWindowOpenedAt = 0
// 用户刚把开关拨到关：这次必须真的关掉，不能被「窗口还活着就修回开」的保护吃掉。
let petWindowUserOff = false
// 宿主才是窗口开关的真相：重启竞态里开关可能被误置成 0，宠物窗还活着也得继续接气泡跳转。
export let petWindowOpenKnown = false
export function petWindowEnabled(): boolean {
  try { return localStorage.getItem(PET_WINDOW_SWITCH_KEY) === '1' } catch { return false }
}
export function petWindowRequest(action: string, payload?: Record<string, unknown>): Promise<PetWindowResult | null> {
  return fetch(`${PET_WINDOW_API}/${action}`, {
    method: 'POST',
    headers: { 'x-dsh-workbuddy': 'dsh', 'content-type': 'application/json' },
    body: JSON.stringify(payload || {}),
    cache: 'no-store',
  })
    .then((response) => (response.ok ? response.json() as Promise<PetWindowResult> : null))
    .catch(() => null)
}
export function currentPetId(): Promise<string> {
  return petInfo()
    .then((info) => {
      // 桌宠有独立形象就用自己的；没单独选过跟随立牌那只。
      const pet = deskSelectedPet(info)
      return pet !== null ? pet.id : ''
    })
    .catch(() => '')
}
// 开关/主题切换可能连着触发；串行执行，避免 open 与 close 乱序留下幽灵窗口。
let petWindowQueue = Promise.resolve()
export function syncPetWindow(): Promise<void> {
  petWindowQueue = petWindowQueue.then(applyPetWindowState, applyPetWindowState)
  return petWindowQueue
}
export function petWindowState(): Promise<PetWindowResult | null> {
  return fetch(`${PET_WINDOW_API}/state`, { headers: { 'x-dsh-workbuddy': 'dsh' }, cache: 'no-store' })
    .then((response) => (response.ok ? response.json() as Promise<PetWindowResult> : null))
    .catch(() => null)
}
// 开窗失败/页面没出来时的原因：设置页常驻一条，应用内再弹一次 toast（不靠 hover）。
export const PET_WINDOW_PAGE_FAIL = '宠物窗进程已启动，但页面没有加载出来（宿主准入被拒或宠物图集加载失败）。重启 DSH 后再试。'
export const PET_WINDOW_NO_PETS = '宠物窗页面已加载，但没有可用的宠物图集。'
let petWindowToastAt = 0
export function petWindowToast(text: string): void {
  const now = Date.now()
  if (now - petWindowToastAt < 60_000) return
  petWindowToastAt = now
  try {
    if (typeof eggShowLocalToast === 'function') eggShowLocalToast('桌宠：' + text)
  } catch { /* 提示层不可用时设置页仍会显示 */ }
}
export function setPetWindowError(text: string): void {
  if (petWindowErrorText === text) return
  petWindowErrorText = text
  if (text !== '') petWindowToast(text)
  notifyGate()
}
/* 宿主只报「进程开没开」不够：页面被准入拦住时进程还活着。
   新宿主 /state 带 ready（宠物页画完精灵图后报到），据此判页面是否真的出来了。 */
export function judgePetWindowState(state: PetWindowResult | null, checkOpen: boolean): void {
  if (state === null) {
    setPetWindowError('宠物窗接口不可用：宿主端改动需要重启 DSH 后生效。')
    return
  }
  if (checkOpen && state.open !== true) {
    setPetWindowError('宠物窗进程没有起来：' + (state.error ? String(state.error) : '未知原因'))
    return
  }
  if (typeof state.ready === 'boolean' && state.ready !== true) {
    setPetWindowError(PET_WINDOW_PAGE_FAIL)
    return
  }
  if (state.problem === 'no-pets') {
    setPetWindowError(PET_WINDOW_NO_PETS)
    return
  }
  if (petWindowErrorText !== '') setPetWindowError('')
}
/* 拉起重试环：apply 时的第一次 open 常撞上宿主启动/热重载竞态
   （路由还没注册→404；令牌服务没就绪→页面被准入拦成透明僵尸窗），
   只试一次就等于「开关开着但窗永远不出来」。5 秒一拍最多 8 拍：
   进程没起→重拉；进程在但页面没 ready→杀僵尸重拉；页面 ready 才收工。 */
let petWindowBootTimer: ReturnType<typeof setTimeout> | null = null
let petWindowBootAttempts = 0
export function clearPetWindowBoot(): void {
  if (petWindowBootTimer !== null) { clearTimeout(petWindowBootTimer); petWindowBootTimer = null }
  petWindowBootAttempts = 0
}
export function schedulePetWindowBoot(): void {
  clearPetWindowBoot()
  petWindowBootAttempts = 8
  const tick = async () => {
    petWindowBootTimer = null
    if (!petsEnabled() || !petWindowEnabled()) return
    const state = await petWindowState()
    const up = state !== null && state.open === true
    const pageOk = up && (typeof state.ready !== 'boolean' || state.ready === true)
    if (pageOk) {
      petWindowSeenOpen = true
      petWindowOpenedAt = Date.now()
      petWindowOpenKnown = true
      judgePetWindowState(state, false)
      return
    }
    if (petWindowBootAttempts <= 0) {
      judgePetWindowState(state, true)
      return
    }
    petWindowBootAttempts -= 1
    if (up) {
      // 僵尸窗（进程活着、页面 401/没图集）：不杀重拉永远好不了。
      await petWindowRequest('close')
      petWindowOpenKnown = false
    }
    const pet = await currentPetId()
    const result = await petWindowRequest('open', { pet })
    if (result !== null && result.ok === true && result.open === true) {
      petWindowSeenOpen = true
      petWindowOpenedAt = Date.now()
      petWindowOpenKnown = true
    }
    petWindowBootTimer = setTimeout(tick, 5000)
  }
  petWindowBootTimer = setTimeout(tick, 5000)
}
export async function applyPetWindowState(): Promise<void> {
  if (!petsEnabled()) {
    petWindowSeenOpen = false
    await petWindowRequest('close')
    petWindowOpenKnown = false
    if (petWindowEnabled()) setPetWindowError('「总开关」已关闭，桌面宠物窗不会出现。')
    else setPetWindowError('')
    return
  }
  if (!petWindowEnabled()) {
    if (petWindowUserOff) {
      petWindowSeenOpen = false
      await petWindowRequest('close')
      petWindowOpenKnown = false
      setPetWindowError('')
      return
    }
    // 宿主说窗口还活着，就别按陈旧开关误杀：重启竞态会把开关置成 0。把开关修回开。
    const state = await petWindowState()
    if (state === null || state.open !== true) {
      petWindowSeenOpen = false
      await petWindowRequest('close')
      petWindowOpenKnown = false
      return
    }
    try { localStorage.setItem(PET_WINDOW_SWITCH_KEY, '1') } catch { /* 忽略 */ }
    notifyGate()
  }
  const pet = await currentPetId()
  const result = await petWindowRequest('open', { pet })
  if (result === null) setPetWindowError('宠物窗接口不可用：宿主端改动需要重启 DSH 后生效。')
  else if (result.ok === false) setPetWindowError(String(result.error || '宠物窗启动失败'))
  else {
    setPetWindowError('')
    if (result.open === true) {
      petWindowSeenOpen = true
      petWindowOpenedAt = Date.now()
      petWindowOpenKnown = true
    }
  }
  // 成败都挂重试环：竞态失败会自愈，一切正常时第一拍就确认收工。
  schedulePetWindowBoot()
  notifyGate()
}
export function writePetWindowEnabled(on: boolean): void {
  petWindowUserOff = !on
  try { localStorage.setItem(PET_WINDOW_SWITCH_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
  if (!on) {
    petWindowSeenOpen = false
    clearPetWindowBoot()
    setPetWindowError('')
  }
  notifyGate()
  void syncPetWindow()
}
let petWindowScaleTimer: ReturnType<typeof setTimeout> | null = null
export function petWindowScaleRequest(percent: number): void {
  if (petWindowScaleTimer !== null) clearTimeout(petWindowScaleTimer)
  petWindowScaleTimer = setTimeout(() => {
    petWindowScaleTimer = null
    fetch(`${PET_WINDOW_API}/scale`, {
      method: 'POST',
      headers: { 'x-dsh-workbuddy': 'dsh', 'content-type': 'application/json' },
      body: JSON.stringify({ scale: percent / 100 }),
      cache: 'no-store',
    })
      .catch(() => { /* 宿主未就绪时下一轮再试 */ })
  }, 60)
}
let lastPendingOpen = { id: '', at: 0 }
export function watchPendingSessions(): void {
  if (pendingTimer !== null) clearInterval(pendingTimer)
  pendingTimer = setInterval(() => {
    if (!petsEnabled()) return
    pendingTick += 1
    const pollPending = () => {
      // 宿主说窗口开着也算在用：重启竞态会把开关误置成 0，但宠物窗还活着。
      if (!petWindowEnabled() && !petWindowOpenKnown) return
      // 隐藏页也跑着同一份客户端，会抢先把队列吃掉再切到自己看不见的页面。
      // 只让「最近获得过焦点」的页面领任务：隐藏页拿不到焦点，点气泡时会先把 DSH 抢到前台。
      if (Date.now() - focusState.lastFocusAt > 30000) return
      fetch(ACTIVITY_PENDING_API + '?visible=1', { headers: { 'x-dsh-workbuddy': 'dsh' }, cache: 'no-store' })
        .then((response) => (response.ok ? response.json() as Promise<PetWindowResult> : null))
        .then((info) => {
          if (info === null || typeof info.id !== 'string' || info.id === '') return
          // 宿主会对多个页面重复投递同一 id：同一页只执行一次，避免重复打开。
          if (info.id === lastPendingOpen.id && Date.now() - lastPendingOpen.at < 12_000) return
          lastPendingOpen = { id: info.id, at: Date.now() }
          openChatSession(info.id, typeof info.workspace === 'string' ? info.workspace : '')
        })
        .catch(() => { /* 偶发失败下一轮再试 */ })
    }
    if (pendingTick % 3 !== 1) {
      pollPending()
      return
    }
    petWindowState()
      .then((state) => {
        if (state === null) return
        if (state.open === true) {
          petWindowOpenKnown = true
          if (petWindowEnabled() && Date.now() - petWindowOpenedAt >= 9000) judgePetWindowState(state, false)
          // 宠物窗右键菜单「换下一只宠物」只改了宿主侧 petId：回写到桌宠独立选择，
          // 下次开窗/同步不再被旧值盖回（与客户端会推的 id 相同则不写）。
          if (typeof state.petId === 'string' && state.petId !== '') {
            const picked = state.petId
            petInfo().then((info) => {
              const expected = deskSelectedPet(info)
              if (expected !== null && picked !== expected.id) writeDeskPetId(picked)
            }).catch(() => { /* 列表取不到就不回写 */ })
          }
          pollPending()
          return
        }
        petWindowOpenKnown = false
        if (!petWindowSeenOpen) return
        // 拉起后十几秒内退出多半是重启竞态（旧宠物进程还占着配置目录），别把开关误关。
        if (Date.now() - petWindowOpenedAt < 15_000) return
        // 重试环正在杀僵尸重拉：中途的 open=false 是刻意的，不能当成「用户关了窗」。
        if (petWindowBootTimer !== null) return
        petWindowSeenOpen = false
        try { localStorage.setItem(PET_WINDOW_SWITCH_KEY, '0') } catch { /* 忽略 */ }
        setPetWindowError('')
        notifyGate()
      })
      .catch(() => { /* 忽略 */ })
  }, 600)
}
// openSession 只切主视图，不展开侧栏树；分组被手动折叠过时宿主不会自动展开。
// 等渲染完找不到会话行，就按工作区名把折叠的分组头点开。
export function revealSessionInTree(sessionId: string, workspaceHint: string): void {
  if (workspaceHint === '') return
  setTimeout(() => {
    try {
      if (document.querySelector(`[data-row-key="session:${sessionId}"]`) !== null) return
      const folded = [...document.querySelectorAll<HTMLElement>('[data-row-key^="workspace:"][aria-expanded="false"]')]
      const texts = folded.map((row) => (row.textContent as string).trim())
      const exact = texts.indexOf(workspaceHint)
      const prefix = texts.findIndex((t) => t.startsWith(workspaceHint))
      const target = folded[exact !== -1 ? exact : prefix]
      if (target !== undefined) target.click()
    } catch { /* 树结构随宿主版本变化时放弃展开 */ }
  }, 250)
}
export function openChatSession(sessionId: string, workspaceHint: string): boolean {
  try {
    const uiWorkspace = HOST_CTX?.get?.('uiWorkspace') as HostAny // 宿主导航服务没有公开类型。
    if (uiWorkspace !== null && uiWorkspace !== undefined && typeof uiWorkspace.openSession === 'function') {
      uiWorkspace.openSession(sessionId)
      revealSessionInTree(sessionId, workspaceHint)
      return true
    }
  } catch { /* 宿主还没提供导航服务时落回失败提示 */ }
  return false
}
