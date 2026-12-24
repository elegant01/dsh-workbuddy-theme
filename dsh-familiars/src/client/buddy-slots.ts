import { SEARCH } from './search.js'
import {
  ENHANCE_API,
  enhanceEnabled,
  enhanceRoute,
  enhanceStyleChoice,
  notifyEnhanceError,
} from './enhance.js'
import { eggCollectionInfo, eggShowLocalToast, eggStreakDays } from './eggs.js'
import { gateListeners } from './overview.js'
import { petInfo, petListeners, selectedPet } from './pet-core.js'
import type { Pet } from './pet-core.js'
import { petWindowRequest } from './pet-window-glue.js'
import { petsEnabled } from './runtime.js'
import type { AnyProps, HostAny, HostCtx, ReactNS } from './host.js'

/* ---------------- 0.3.0 新扩展点：会话面板 / 完成提醒 / 划词 / 消息改写 ----------------
   全部按宿主 0.3.0 的 Slot 与 Remote 契约挂载：
     · conversation.session.panel.section      —— 右栏会话面板的「Buddy」分节
     · conversation.session.panel.section.actions —— 分节标题右侧的彩蛋进度
     · conversation.chat.selection-actions      —— 划词浮条里的「搜这段」
     · conversation.chat.user-actions           —— 用户消息操作行里的「改写」
     · ctx.sessionPanelActivities              —— 改写进行中上报到 running 岛
     · ctx.uiSession.sessionStatus             —— 别的会话跑完/出错时桌宠播报
   旧宿主上没有这些声明，slots.inject / ctx.inject 不会回调，自然降级；
   每项一个独立开关，默认开。 */

export const BUDDY_PANEL_KEY = 'dsh-familiars:panel-section'
export const BUDDY_NOTIFY_KEY = 'dsh-familiars:pet-notify'
export const BUDDY_SELECT_KEY = 'dsh-familiars:selection-action'
export const BUDDY_UA_KEY = 'dsh-familiars:user-action'
export const buddyGateListeners = new Set<() => void>()

export function buddySwitch(key: string): boolean {
  try { return localStorage.getItem(key) !== '0' } catch { return true }
}
export function buddyWrite(key: string, on: boolean): void {
  try {
    if (on) localStorage.removeItem(key)
    else localStorage.setItem(key, '0')
  } catch { /* 隐私模式写不了，忽略 */ }
  for (const fn of buddyGateListeners) {
    try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
  }
}
export function buddyPanelEnabled(): boolean { return buddySwitch(BUDDY_PANEL_KEY) }
export function buddyNotifyEnabled(): boolean { return buddySwitch(BUDDY_NOTIFY_KEY) }
export function buddySelectEnabled(): boolean { return buddySwitch(BUDDY_SELECT_KEY) }
export function buddyUserActionEnabled(): boolean { return buddySwitch(BUDDY_UA_KEY) }
export function writeBuddyPanel(on: boolean): void { buddyWrite(BUDDY_PANEL_KEY, on) }
export function writeBuddyNotify(on: boolean): void { buddyWrite(BUDDY_NOTIFY_KEY, on) }
export function writeBuddySelect(on: boolean): void { buddyWrite(BUDDY_SELECT_KEY, on) }
export function writeBuddyUserAction(on: boolean): void { buddyWrite(BUDDY_UA_KEY, on) }

/** 面板行图标：16px 线性小 glyph，跟随行墨色。 */
export function buddyGlyph(React: ReactNS, name: string) {
  const common: import('react').SVGProps<SVGSVGElement> = { xmlns: 'http://www.w3.org/2000/svg', width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' }
  const path = (d: string) => ({ d })
  const map: Record<string, Array<{ d: string }>> = {
    pet: [path('M5 7.5c0-1.8 1.3-3 3-3s3 1.2 3 3v3.2c0 .7-.6 1.3-1.3 1.3h-3.4c-.7 0-1.3-.6-1.3-1.3z'), path('M3.4 4.6c.5-.7 1.3-.6 1.7.1l.5 1M12.6 4.6c-.5-.7-1.3-.6-1.7.1l-.5 1')],
    snake: [path('M3 11.5h7.5a2 2 0 0 0 0-4H6a2 2 0 0 1 0-4h5'), path('M3 11.5l1.6-1.4M3 11.5l1.6 1.4')],
    block: [path('M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H9zM9 9h4v4H9z')],
    egg: [path('M8 2.2c2.4 0 4.2 3 4.2 5.9 0 2.4-1.9 4.7-4.2 4.7S3.8 10.5 3.8 8.1C3.8 5.2 5.6 2.2 8 2.2z'), path('M6.6 6.4c.5-.6 1-.9 1.6-1')],
    streak: [path('M8.5 2.5c.4 1.6-.6 2.3-1.4 3.3-.7.9-.9 2 .1 2.9-.5-1.6.6-2.2 1.3-3.1.3 1.7 2 2.4 2 4.2 0 1.7-1.2 3-3 3s-3-1.4-3-3.1c0-1.4.7-2.4 1.6-3.5C7 5.1 8.1 4 8.5 2.5z')],
  }
  return React.createElement('svg', common, (map[name] || map.pet).map((p, i) => React.createElement('path', { key: i, ...p })))
}

export function buddyReadBest(key: string): number {
  try {
    const n = Number(localStorage.getItem(key))
    return Number.isFinite(n) && n > 0 ? n : 0
  } catch { return 0 }
}

interface BuddyRowProps {
  icon: string
  label: string
  value: string
}

/** 「Buddy」分节：宠物、两个小游戏最高分、彩蛋收集、连续打卡。
 *  纯静态事实，行按宿主的 data-session-panel-row 约定排版（图标 / 单行文字 / 行尾值）。 */
export function makeBuddyPanelSection(React: ReactNS) {
  const h = React.createElement
  function BuddyRow(props: BuddyRowProps) {
    return h('div', { className: 'dsh-wb-panel-buddy-row', 'data-session-panel-row': '' },
      h('span', { 'data-row-part': 'body' },
        h('span', { 'data-row-part': 'icon' }, buddyGlyph(React, props.icon)),
        h('span', { 'data-row-part': 'content' }, props.label),
      ),
      h('span', { 'data-row-part': 'trailing' }, props.value),
    )
  }
  return function BuddyPanelSection() {
    const [, setTick] = React.useState(0)
    const [pet, setPet] = React.useState<Pet | null>(null)
    React.useEffect(() => {
      let live = true
      const load = () => {
        petInfo().then((info) => { if (live) setPet(selectedPet(info)) })
      }
      load()
      const rerender = () => setTick((value) => value + 1)
      gateListeners.add(rerender)
      petListeners.add(load)
      buddyGateListeners.add(rerender)
      return () => {
        live = false
        gateListeners.delete(rerender)
        petListeners.delete(load)
        buddyGateListeners.delete(rerender)
      }
    }, [])
    if (!petsEnabled() || !buddyPanelEnabled()) return null
    const snakeBest = buddyReadBest('dsh-workbuddy-theme:snake-best')
    const tetrisBest = buddyReadBest('dsh-workbuddy-theme:tetris-best')
    const eggInfo = eggCollectionInfo()
    const streak = eggStreakDays()
    return h('div', { className: 'dsh-wb-panel-buddy' },
      h(BuddyRow, { icon: 'pet', label: '宠物', value: pet !== null ? pet.name : '未就绪' }),
      h(BuddyRow, { icon: 'snake', label: '贪吃蛇最高', value: snakeBest > 0 ? String(snakeBest) : '还没玩过' }),
      h(BuddyRow, { icon: 'block', label: '方块最高', value: tetrisBest > 0 ? String(tetrisBest) : '还没玩过' }),
      h(BuddyRow, { icon: 'egg', label: '彩蛋收集', value: eggInfo.litCount + '/' + eggInfo.total + ' · ' + eggInfo.rating }),
      h(BuddyRow, { icon: 'streak', label: '连续打卡', value: streak > 0 ? streak + ' 天' : '今天第一天' }),
    )
  }
}

/** 分节标题右侧的只读进度（key = 分节 id）。 */
export function makeBuddySectionTrailing(React: ReactNS) {
  return function BuddyTrailing() {
    const [, setTick] = React.useState(0)
    React.useEffect(() => {
      const rerender = () => setTick((value) => value + 1)
      gateListeners.add(rerender)
      buddyGateListeners.add(rerender)
      return () => {
        gateListeners.delete(rerender)
        buddyGateListeners.delete(rerender)
      }
    }, [])
    if (!petsEnabled() || !buddyPanelEnabled()) return null
    const info = eggCollectionInfo()
    return React.createElement('span', { className: 'dsh-wb-panel-buddy-count' },
      '彩蛋 ' + info.litCount + '/' + info.total)
  }
}

/** 划词浮条动作：把选中的文字直接灌进会话内搜索。 */
export function makeBuddySelectionAction(React: ReactNS) {
  return function BuddySelectionAction(props: AnyProps) {
    if (!petsEnabled() || !buddySelectEnabled()) return null
    return React.createElement('button', {
      type: 'button',
      className: 'dsh-wb-selaction',
      onPointerDown: (event: import('react').PointerEvent<HTMLButtonElement>) => { try { event.preventDefault() } catch { /* 忽略 */ } },
      onClick: () => {
        const text = typeof props.readText === 'function' ? props.readText() : null
        if (text === null || String(text).trim() === '') {
          try { props.dismiss?.() } catch { /* 忽略 */ }
          return
        }
        try { props.clearSelection?.() } catch { /* 忽略 */ }
        try { props.dismiss?.() } catch { /* 忽略 */ }
        SEARCH.open(String(text).slice(0, 200))
      },
    }, '搜这段')
  }
}

/** 从用户消息气泡里取正文（宿主 0.3.0 的 data-message-bubble 稳定锚点）。 */
export function buddyBubbleText(el: HostAny): string { // 宿主事件 DOM 内部形状没有公开类型。
  if (!el || typeof el.closest !== 'function') return ''
  const bubble = el.closest('[data-message-bubble]')
  if (bubble === null) return ''
  const markdown = bubble.querySelector('[class*="_markdown"]')
  const target = markdown !== null ? markdown : bubble
  return String(target.textContent || '').replace(/\s+\n/g, '\n').trim().slice(0, 4000)
}

interface BuddyInputActions {
  setDraft?: (text: string) => void
  focus?: () => void
  [key: string]: HostAny // 宿主输入动作还包含未消费的扩展成员。
}

/** 用户消息操作：把这条消息放进输入框并走一遍增强。 */
export function rewriteWithBuddy(text: string, actions: BuddyInputActions | null | undefined, sessionId: string): void {
  const source = String(text || '').trim()
  if (source === '' || !actions || typeof actions.setDraft !== 'function') return
  try {
    actions.setDraft(source)
    actions.focus?.()
  } catch { /* 宿主拒绝时保持现状 */ }
  if (!enhanceEnabled()) {
    try { eggShowLocalToast('增强未开启，原文已放回输入框') } catch { /* 忽略 */ }
    return
  }
  buddyEnhanceBegin(sessionId, '改写提示词中…')
  fetch(ENHANCE_API + '/run', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-dsh-workbuddy': 'dsh' },
    body: JSON.stringify({ text: source, style: enhanceStyleChoice(), ...enhanceRoute() }),
  })
    .then((response) => response.json().catch(() => null).then((json) => ({ response, json })))
    .then(({ response, json }) => {
      if (!response.ok || json === null || typeof json.text !== 'string') {
        const message = response.status === 404 || response.status === 405
          ? '增强暂不可用：需要重启 DSH 后生效'
          : (json?.error?.message ?? '增强失败（HTTP ' + response.status + '）')
        notifyEnhanceError(sessionId, message)
        return
      }
      try {
        actions.setDraft!(json.text)
        actions.focus?.()
      } catch { /* 忽略 */ }
    })
    .catch((error) => {
      if (error?.name === 'AbortError') return
      notifyEnhanceError(sessionId, '增强失败：' + String(error?.message ?? error))
    })
    .finally(() => buddyEnhanceEnd(sessionId))
}

export function makeBuddyUserAction(React: ReactNS) {
  return function BuddyUserAction(props: AnyProps) {
    if (!petsEnabled() || !buddyUserActionEnabled()) return null
    const actions = props.inputActions as BuddyInputActions | null | undefined
    if (!actions || typeof actions.setDraft !== 'function') return null
    return React.createElement('button', {
      type: 'button',
      className: 'dsh-wb-ua',
      title: '让 Buddy 改写这条消息',
      'aria-label': '让 Buddy 改写这条消息',
      onClick: (event: import('react').MouseEvent<HTMLButtonElement>) => {
        rewriteWithBuddy(buddyBubbleText(event.currentTarget), actions, props.sessionId)
      },
    }, '改写')
  }
}

/* ---------------- 改写进行中：running 岛活动 ---------------- */

export const buddyActivityEntries = new Map<string, { text: string; startedAt: number }>() // sessionId -> { text, startedAt }
export const buddyActivityListeners = new Set<() => void>()
export function buddyActivityNotify(): void {
  for (const fn of buddyActivityListeners) {
    try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
  }
}
export function buddyEnhanceBegin(sessionId: string, text: string): void {
  if (typeof sessionId !== 'string' || sessionId === '') return
  buddyActivityEntries.set(sessionId, { text: String(text || '改写提示词中…'), startedAt: Date.now() })
  buddyActivityNotify()
}
export function buddyEnhanceEnd(sessionId: string): void {
  if (typeof sessionId !== 'string') return
  if (!buddyActivityEntries.delete(sessionId)) return
  buddyActivityNotify()
}
export function buddyActivitySnapshot(sessionId: string) {
  return {
    getSnapshot: () => {
      const entry = buddyActivityEntries.get(sessionId)
      return entry === undefined
        ? []
        : [{ id: 'buddy-rewrite', status: 'running', text: entry.text, time: entry.startedAt }]
    },
    subscribe: (listener: () => void) => {
      buddyActivityListeners.add(listener)
      return () => { buddyActivityListeners.delete(listener) }
    },
  }
}

/** 只有宿主提供 sessionPanelActivities 时才注册（0.3.0+）。 */
export function installBuddyActivity(ctx: HostCtx | null | undefined): void {
  if (!ctx || typeof ctx.inject !== 'function') return
  try {
    ctx.inject(['sessionPanelActivities'], (inner: HostAny) => { // 宿主 inject 回调服务无公开类型。
      const off = inner.sessionPanelActivities.register({
        id: 'familiars-buddy',
        title: () => 'Buddy 改写',
        order: 260,
        showOnIsland: true,
        observe: (sessionId: string) => buddyActivitySnapshot(sessionId),
      })
      return () => { try { off() } catch { /* 忽略 */ } }
    })
  } catch (error) {
    console.info('[dsh-familiars] 活动岛注册跳过：', error)
  }
}

/* ---------------- 完成提醒：别的会话跑完/出错时桌宠播报 ---------------- */

let buddyAnnounceAt = 0
export function buddyAnnounce(text: string): void {
  const now = Date.now()
  if (now - buddyAnnounceAt < 15000) return
  buddyAnnounceAt = now
  petWindowRequest('toast', { text }).then((result) => {
    // 宠物窗没开：降级成应用内小 toast（与彩蛋同一条通道）。
    if (result === null || result.open !== true) {
      try { eggShowLocalToast(text) } catch { /* 忽略 */ }
    }
  })
}

interface BuddySessionStatus {
  completionUnread?: boolean
  completionFailed?: boolean
}

export function installBuddyCompletionWatch(ctx: HostCtx | null | undefined): void {
  if (!ctx || typeof ctx.inject !== 'function') return
  try {
    ctx.inject(['uiSession', 'uiSession.sessionStatus'], (inner: HostAny) => { // 宿主 inject 回调服务无公开类型。
      const status = inner.uiSession.sessionStatus
      if (!status || typeof status.getSnapshot !== 'function' || typeof status.subscribe !== 'function') return undefined
      let previous: Map<string, BuddySessionStatus> | null = null
      const check = () => {
        let snapshot: Map<string, BuddySessionStatus>
        try { snapshot = status.getSnapshot() as Map<string, BuddySessionStatus> } catch { return }
        if (previous === null) {
          previous = new Map(snapshot)
          return
        }
        let message: string | null = null
        snapshot.forEach((state, id) => {
          const was = previous!.get(id)
          if (message === null && state.completionUnread === true && !(was && was.completionUnread === true)) {
            message = state.completionFailed === true ? '有个会话出错了' : '有个会话跑完了'
          }
        })
        previous = new Map(snapshot)
        if (message !== null && petsEnabled() && buddyNotifyEnabled()) buddyAnnounce(message)
      }
      const off = status.subscribe(check)
      check()
      return () => { try { off() } catch { /* 忽略 */ } }
    })
  } catch (error) {
    console.info('[dsh-familiars] 完成提醒跳过：', error)
  }
}
