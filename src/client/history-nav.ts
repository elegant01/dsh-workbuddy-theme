import { isEnabled, gateListeners } from './runtime.js'
import { historyNavEnabled } from './gates.js'
import type { Dispose, HostAny } from './host.js'

declare global {
  interface Window {
    __dshWorkbuddyHistoryNav?: Dispose | null
  }
}

type HistoryTimer = ReturnType<typeof setTimeout>
type HistoryInterval = ReturnType<typeof setInterval>

interface HistoryNavItem {
  el?: HTMLElement
  slot?: number
  turn?: number
  text: string
}

    /** 会话历史导航增强：样式与动画照搬 WorkBuddy 5.13.1 的
     *  .conversation-history-navigation，水平镜像到宿主左侧轮次轨。
     *
     *  WorkBuddy app.asar 实测值：
     *    收起宽 40 / 面板 96–320 / 最高 400 / 条目 26 / 紧凑步进 14 /
     *    展开步进 28 / 首条 21 / 展开 .543s cubic-bezier(.16,1,.3,1) /
     *    收起 .343s cubic-bezier(.45,0,.3,1) / 悬停开 60ms、关 180ms /
     *    543ms 落定后切 .18s standard / 滚动提交期禁用过渡；
     *    横线收起 8px、悬停 16px、活跃 24px；文字 12/20，悬停位移 8px。
     *
     *  镜像：WorkBuddy 靠右（indicator 在右、面板向左伸），DSH 靠左
     *  （indicator 在左、面板向右伸），文字对齐与位移方向一并翻转。
     *
     *  宿主结构（0.3.0）：
     *    [data-conversation-scroll]（真正滚动层）> … > nav > button[data-index]
     *  轮次数据从 TurnNavigator 的 React props 取（含未加载 outline），
     *  读不到再按正文 [data-message-bubble] 收集。 */
    const HN_COLLAPSED = 40
    const HN_COMPACT_STEP = 14
    const HN_EXPANDED_STEP = 28
    const HN_ITEM_H = 26
    const HN_ITEM_GAP = 2
    const HN_MAX_LIST = 400
    const HN_COMPACT_CAP = 28
    const HN_EXPAND_MS = 543
    const HN_COLLAPSE_MS = 343

    function normalizeHistoryNavText(text: HostAny): string {
      return String(text === undefined || text === null ? '' : text).replace(/\s+/g, ' ').trim()
    }

    function truncateHistoryNavText(text: string, limit: number): string {
      return text.length > limit ? text.slice(0, limit) + '…' : text
    }

    export function installHistoryNav(): Dispose {
      /* 热重载/重复安装时先卸掉上一份实例：两份浮层各自 buildPanel 会互相
         删节点，表现就是弹窗不停出现消失、整个界面发卡。 */
      try {
        const prev = window.__dshWorkbuddyHistoryNav
        if (typeof prev === 'function') prev()
      } catch { /* 忽略 */ }
      let root: HTMLElement | null = null
      let nav: HTMLElement | null = null
      let scroller: HTMLElement | null = null
      let column: HTMLElement | null = null
      let layer: HTMLElement | null = null
      let list: HTMLElement | null = null
      let rows: HTMLElement | null = null
      let items: HistoryNavItem[] = []
      let itemTops: number[] = []
      let appliedFromNative = false
      let harvestDone = false
      let harvesting = false
      let harvestTimer: HistoryTimer | 0 = 0
      let lastActive = -2
      let lastHovered = -2
      let observer: MutationObserver | null = null
      let resizeObserver: ResizeObserver | null = null
      let raf = 0
      let forceSync = false
      let open = false
      let settled = false
      let active = -1
      let hovered = -1
      let visible = false
      let panelWidth = 300
      let listHeight = 0
      let rowsHeight = 0
      let outerHeight = 0
      let compactHeight = 0
      let closedInset = 0
      let expandedInset = 0
      let compactOffset = 0
      let compactScrollTop = 0
      let compactReturn = 0
      let openTime = 0
      let pendingRebuild = false
      let suppressNavClickUntil = 0
      let closeSafetyTimer: HistoryInterval | 0 = 0
      let openTimer: HistoryTimer | 0 = 0
      let closeTimer: HistoryTimer | 0 = 0
      let settleTimer: HistoryTimer | 0 = 0
      let closeCleanupTimer: HistoryTimer | 0 = 0
      let scrollCommitTimer: HistoryTimer | 0 = 0
      let retryTimer: HistoryTimer | 0 = 0
      let navBound: HTMLElement | null = null
      let rootBound = false
      let pointerX = 0
      let pointerY = 0
      let pointerSeen = false
      let hiddenSince = 0
      let lostCount = 0
      let debugEl: HTMLDivElement | null = null
      let debugTimer: HistoryTimer | 0 = 0
      let debugLines: string[] = []
      let lastShownKey = ''

      /** 本地日志：事件写进 localStorage，开发侧直接从 LevelDB 读取分析，
       *  不再需要截图。上限 160 条，只在开/收/离开/异常等关键点写。 */
      const HN_LOG_KEY = 'dsh-workbuddy-theme:hn-log'
      const HN_LOG_DEBUG = (() => { try { return localStorage.getItem('dsh-workbuddy-theme:hn-debug') === '1' } catch { return false } })()
      let hnLogCache: string[] | null = null
      function hnLog(text: string): void {
        if (!HN_LOG_DEBUG) return
        try {
          const now = Date.now()
          if (hnLogCache === null) {
            try { hnLogCache = JSON.parse(localStorage.getItem(HN_LOG_KEY) || '[]') } catch { hnLogCache = [] }
          }
          if (!Array.isArray(hnLogCache)) hnLogCache = []
          hnLogCache.push(String(now) + ' ' + text)
          if (hnLogCache.length > 160) hnLogCache.splice(0, hnLogCache.length - 160)
          localStorage.setItem(HN_LOG_KEY, JSON.stringify(hnLogCache))
        } catch { /* 写不了就放弃 */ }
      }

      /** 重新安装时重置日志：一次刷新只保留本次会话的记录，读起来干净。 */
      function hnLogReset(text: string): void {
        if (!HN_LOG_DEBUG) {
          try { localStorage.removeItem(HN_LOG_KEY) } catch { /* 忽略 */ }
          return
        }
        hnLogCache = [String(Date.now()) + ' ' + text]
        try { localStorage.setItem(HN_LOG_KEY, JSON.stringify(hnLogCache)) } catch { /* 忽略 */ }
      }

      /** 屏上诊断条：默认关，排查时把 HN_DEBUG 改 true，日志照常写盘。 */
      const HN_DEBUG = false
      function debugEvent(text: string): void {
        hnLog(text)
        if (!HN_DEBUG) return
        try {
          if (debugEl === null) {
            debugEl = document.createElement('div')
            debugEl.id = 'dsh-wb-hn-debug'
            debugEl.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483647;padding:4px 10px;border-radius:10px;background:rgba(0,0,0,.82);color:#fff;font:12px/18px sans-serif;pointer-events:none;max-width:70vw;white-space:normal;word-break:break-all;display:none'
            document.body.appendChild(debugEl)
          }
          debugLines.push(text)
          while (debugLines.length > 4) debugLines.shift()
          debugEl.textContent = debugLines.join(' ｜ ')
          debugEl.style.display = 'block'
          if (debugTimer !== 0) clearTimeout(debugTimer)
          debugTimer = setTimeout(() => { debugTimer = 0; if (debugEl !== null) debugEl.style.display = 'none' }, 20000)
        } catch { /* 忽略 */ }
      }

      function reduceMotion() {
        try { return window.matchMedia !== undefined && window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
      }

      function clearTimers() {
        if (openTimer !== 0) { clearTimeout(openTimer); openTimer = 0 }
        if (closeTimer !== 0) { clearTimeout(closeTimer); closeTimer = 0 }
        if (settleTimer !== 0) { clearTimeout(settleTimer); settleTimer = 0 }
        if (closeCleanupTimer !== 0) { clearTimeout(closeCleanupTimer); closeCleanupTimer = 0 }
        if (scrollCommitTimer !== 0) { clearTimeout(scrollCommitTimer); scrollCommitTimer = 0 }
      }

      function isScrollable(node: HTMLElement, host: HTMLElement): HTMLElement {
        let cursor: HTMLElement | null = node
        while (cursor instanceof HTMLElement) {
          const style = getComputedStyle(cursor)
          if ((style.overflowY === 'auto' || style.overflowY === 'scroll') && cursor.clientHeight > 0) return cursor
          if (cursor === host) break
          cursor = cursor.parentElement
        }
        return host
      }

      function findContext(): { scroller: HTMLElement; column: HTMLElement; layer: HTMLElement; nav: HTMLElement } | null {
        const hosts = document.querySelectorAll('[data-conversation-scroll]')
        for (const host of hosts) {
          if (!(host instanceof HTMLElement)) continue
          if (host.getClientRects().length === 0) continue
          const col = host.querySelector('[data-chat-flow]')
          if (!(col instanceof HTMLElement)) continue
          let rail: HTMLElement | null = null
          const navs = host.querySelectorAll('nav')
          for (const candidate of navs) {
            if (candidate.querySelector('button[data-index]') !== null) { rail = candidate; break }
          }
          if (rail === null) continue
          const sc = isScrollable(col, host)
          if (!(sc instanceof HTMLElement)) continue
          const layer = sc.parentElement
          if (!(layer instanceof HTMLElement)) continue
          return { scroller: sc, column: col, layer, nav: rail }
        }
        return null
      }

      function schedule(force: boolean): void {
        if (force === true) forceSync = true
        if (raf !== 0) return
        raf = requestAnimationFrame(() => {
          raf = 0
          const runForce = forceSync
          forceSync = false
          try { sync(runForce) } catch (err: HostAny) { debugEvent('ERR sync ' + String(err && err.message ? err.message : err).slice(0, 70)) }
        })
      }

      function buildPanel() {
        /* 重建新壳：旧壳上的打开态/监听标记都必须归零，
           否则新壳既不会挂监听，也会因为 open 还是 true 而永远打不开。 */
        clearTimers()
        open = false
        settled = false
        rootBound = false
        compactScrollTop = 0
        root = document.createElement('div')
        root.className = 'dsh-wb-hn'
        root.setAttribute('aria-hidden', 'true')
        root.innerHTML =
          '<div class="dsh-wb-hn__frame">' +
            '<div class="dsh-wb-hn__panel">' +
              '<div class="dsh-wb-hn__surface"></div>' +
              '<div class="dsh-wb-hn__list"><div class="dsh-wb-hn__rows"></div></div>' +
            '</div>' +
          '</div>'
        list = root.querySelector<HTMLElement>('.dsh-wb-hn__list')
        rows = root.querySelector<HTMLElement>('.dsh-wb-hn__rows')
        /* 挂 body + fixed：宿主每次悬浮/流式都会重渲染会话子树，
           挂在会话层里的节点会被 React 顺手清掉，表现就是轨和弹窗一起闪、消失。 */
        for (const stray of document.querySelectorAll('.dsh-wb-hn')) stray.remove()
        document.body.appendChild(root)
        bindRoot()
      }

      function bindRoot() {
        if (rootBound || root === null) return
        rootBound = true
        root.addEventListener('mouseover', onRootOver)
        root.addEventListener('mouseout', onRootOut)
        root.addEventListener('focusin', onRootFocusIn)
        root.addEventListener('focusout', onRootFocusOut)
        root.addEventListener('keydown', onKeyDown)
        if (list !== null) list.addEventListener('scroll', onListScroll, { passive: true })
        document.addEventListener('keydown', onDocKeyDown)
        document.addEventListener('click', onDocClickCapture, true)
        document.addEventListener('pointermove', onDocPointerMove, { passive: true })
        document.documentElement.addEventListener('pointerleave', onDocPointerLeave, { passive: true })
        window.addEventListener('blur', onWindowBlur)
      }

      /** WorkBuddy 在列表滚动提交期间关掉 item/text/indicator 过渡，
       *  免得手指滚一下整列文字跟着抖；滚动停下再恢复。 */
      function onListScroll() {
        updateFades()
        if (!open || root === null) return
        root.classList.add('dsh-wb-hn--scroll-commit')
        if (scrollCommitTimer !== 0) clearTimeout(scrollCommitTimer)
        scrollCommitTimer = setTimeout(() => {
          scrollCommitTimer = 0
          if (root !== null) root.classList.remove('dsh-wb-hn--scroll-commit')
        }, 120)
      }

      function bindNav(target: HTMLElement | null): void {
        if (navBound === target) return
        unbindNav()
        if (target === null) return
        navBound = target
        target.addEventListener('mouseover', onNavOver)
        target.addEventListener('mouseout', onNavOut)
        target.addEventListener('focusin', onNavFocusIn)
        target.addEventListener('focusout', onNavFocusOut)
      }

      function unbindNav() {
        if (navBound === null) return
        navBound.removeEventListener('mouseover', onNavOver)
        navBound.removeEventListener('mouseout', onNavOut)
        navBound.removeEventListener('focusin', onNavFocusIn)
        navBound.removeEventListener('focusout', onNavFocusOut)
        navBound = null
      }

      function inside(node: HTMLElement | null, event: MouseEvent): boolean {
        const to = event.relatedTarget
        return to instanceof Node && node !== null && node.contains(to)
      }

      function trackPointer(event: MouseEvent): void {
        if (typeof event.clientX !== 'number') return
        pointerX = event.clientX
        pointerY = event.clientY
        pointerSeen = true
      }

      /** 宿主在悬浮时会重渲染横线，mouseout 的 relatedTarget 偶发为 null；
       *  用真实指针坐标兜底，防止「收起→指针落在轨上→又开」来回闪。 */
      function pointIn(node: HTMLElement | null): boolean {
        if (!pointerSeen || node === null) return false
        const rect = node.getBoundingClientRect()
        return pointerX >= rect.left && pointerX <= rect.right && pointerY >= rect.top && pointerY <= rect.bottom
      }

      /** 收起判据：指针是否还在展开面板的矩形里（带少量余量）。
       *  之前把宿主轨也算进保持区，从左侧离开时永远判「还在里面」，
       *  就出现移开鼠标不收起的情况。 */
      function pointerOverPanel(margin?: number): boolean {
        if (!pointerSeen || root === null) return false
        const rect = root.getBoundingClientRect()
        if (rect.height <= 0) return false
        const m = margin === undefined ? 6 : margin
        return pointerX >= rect.left - m && pointerX <= rect.right + m && pointerY >= rect.top - m && pointerY <= rect.bottom + m
      }

      function onNavOver(event: MouseEvent): void {
        trackPointer(event)
        if (inside(nav, event)) return
        scheduleOpen()
      }

      function onNavOut(event: MouseEvent): void {
        trackPointer(event)
      }

      function onNavFocusIn() {
        scheduleOpen()
      }

      function onNavFocusOut() {
        /* 宿主虚拟列表会替换被聚焦的横线按钮，focusout 的 relatedTarget
           经常是 null；不拿它当收起依据，收起只认指针离开 / Esc。 */
      }

      function onRootOver(event: MouseEvent): void {
        trackPointer(event)
        if (inside(root, event)) return
        scheduleOpen()
      }

      /** 指针兜底：mouseout 在指针快速离开窗口/被宿主元素接走时可能不派发，
       *  文档级 pointermove + pointerleave 一定覆盖；只在已打开时参与收起。 */
      function onDocPointerMove(event: PointerEvent): void {
        trackPointer(event)
        if (!open) return
        if (pointerOverPanel(6)) {
          if (closeTimer !== 0) { clearTimeout(closeTimer); closeTimer = 0 }
          return
        }
        scheduleClose('move')
      }

      function onDocPointerLeave() {
        if (open) scheduleClose('window-out')
      }

      function onWindowBlur() {
        if (open) closeNow('blur')
      }

      function onRootOut(event: MouseEvent): void {
        trackPointer(event)
        if (inside(root, event)) return
        const to = event.relatedTarget
        debugEvent('leave ' + Math.round(pointerX) + ',' + Math.round(pointerY) + ' keep=' + (pointerOverPanel(6) ? 1 : 0) + ' to=' + (to instanceof Element ? String(to.className || to.nodeName).slice(0, 30) : 'null'))
        scheduleClose('leave')
      }

      function onRootFocusIn() {
        scheduleOpen()
      }

      function onRootFocusOut() {
        /* 同上：焦点被宿主重渲染带走时不收，避免「闪一下没了」。 */
      }

      function onKeyDown(event: KeyboardEvent): void {
        if (event.key !== 'Escape' || !open) return
        event.preventDefault()
        event.stopPropagation()
        closeNow('esc')
        if (nav !== null) nav.focus()
      }

      /** 文档级 Esc：面板焦点不一定在浮层里，也必须能收掉，
       *  避免万一停在打开态把轨道热区卡住。 */
      /** 收起的瞬间面板会在指针下消失，点击会穿透到宿主横线造成「关闭后又跳一下」。 */
      function onDocClickCapture(event: MouseEvent): void {
        if (Date.now() >= suppressNavClickUntil) return
        const target = event.target
        if (target instanceof Element && target.closest('nav[aria-label]') !== null) {
          event.preventDefault()
          event.stopPropagation()
        }
      }

      function onDocKeyDown(event: KeyboardEvent): void {
        if (event.key !== 'Escape' || !open) return
        closeNow('esc-doc')
      }

      function scheduleOpen() {
        if (!visible) return
        if (closeTimer !== 0) { clearTimeout(closeTimer); closeTimer = 0 }
        if (open || openTimer !== 0) return
        /* WorkBuddy：悬停 60ms 才开，快速掠过不弹。 */
        debugEvent('open-timer')
        openTimer = setTimeout(() => {
          openTimer = 0
          try { openNow() } catch (err: HostAny) { debugEvent('ERR open ' + String(err && err.message ? err.message : err).slice(0, 70)) }
        }, 60)
      }

      function scheduleClose(reason: string): void {
        if (!open) return
        if (openTimer !== 0) { clearTimeout(openTimer); openTimer = 0 }
        if (closeTimer !== 0) return
        /* 打开后的 300ms 内即使收到 mouseout 也先压住：宿主悬停重排时
           指针下元素会短暂换人，false-leave 会让面板 开→收→开 地抖。 */
        const age = Date.now() - openTime
        const delay = Math.max(180, 300 - age)
        debugEvent('close-timer ' + String(reason || '') + ' d=' + delay + ' age=' + Math.round(age))
        closeTimer = setTimeout(() => {
          closeTimer = 0
          /* 浮层盖住轮次轨后，面板在指针下方展开也会触发一次 mouseout；
             指针坐标仍在浮层/横线范围内就不收，避免开合来回闪。 */
          if (pointerOverPanel(6)) { debugEvent('close-cancel keep=1'); return }
          closeNow('out')
        }, delay)
      }

      function collectItems(): HistoryNavItem[] {
        const out: HistoryNavItem[] = []
        if (scroller === null) return out
        for (const node of scroller.querySelectorAll('[data-message-bubble]')) {
          if (!(node instanceof HTMLElement)) continue
          if (node.closest('[hidden], [inert]') !== null) continue
          const rect = node.getBoundingClientRect()
          if (rect.width === 0 && rect.height === 0) continue
          const text = normalizeHistoryNavText(node.innerText || node.textContent)
          if (text === '') continue
          out.push({ el: node, text })
        }
        return out
      }

      function measurePanelWidth() {
        let max = 0
        try {
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d')
          const style = root === null ? null : getComputedStyle(root)
          if (ctx !== null && style !== null) {
            ctx.font = '12px ' + style.fontFamily
            for (const item of items) max = Math.max(max, ctx.measureText(truncateHistoryNavText(item.text, 160)).width)
          }
        } catch { /* 量不了就用默认宽 */ }
        /* WorkBuddy 的 sizer：文本 + 左 24 / 右 44 内边距，96–320 夹取 */
        return Math.max(96, Math.min(320, Math.ceil(max) + 68))
      }

      /** WorkBuddy 的几何解算原样搬过来（见 app.asar ConversationHistoryNavigation）：
       *  Et 收起高度 / Dt 收起内容高 / Ot 展开内容高 / kt 列表高 / At 外层高 /
       *  jt 收起居中偏移 / Jt 收起上下裁切 / Yt 展开上下裁切。 */
      function computeMetrics() {
        const count = items.length
        const compactCount = Math.min(count, HN_COMPACT_CAP)
        compactHeight = compactCount * HN_COMPACT_STEP + 20
        const fullCompact = count * HN_COMPACT_STEP + 20
        const expandedFull = count * HN_ITEM_H + Math.max(0, count - 1) * HN_ITEM_GAP + 16
        listHeight = Math.min(HN_MAX_LIST, expandedFull)
        outerHeight = Math.max(compactHeight, listHeight)
        /* 左下角锚点：收起窄条贴 __panel 底边（bottom inset 恒 0），展开时底边与左边固定，
           只有上边往上、右边往右，横竖同一进度 → 从左下角向右上角展开；收回反向。
           compactOffset 让收起态的行仍落在底部窄条里居中，而不是整个 __panel 居中。 */
        compactOffset = listHeight - compactHeight
        rowsHeight = Math.max(fullCompact, expandedFull)
        closedInset = outerHeight - compactHeight
        expandedInset = outerHeight - listHeight
      }

      function compactY(index: number): number {
        return compactOffset + 17 + index * HN_COMPACT_STEP
      }

      function expandedY(index: number): number {
        return 21 + index * HN_EXPANDED_STEP
      }

      /** WorkBuddy 的收起轨是会滚动的：54 轮时只显示活跃轮附近的 28 颗，
       *  而不是永远钉在前 28 条。留 1px 容差，已经在窗口里就不动。 */
      function compactWindowScroll(index: number, current: number): number {
        if (index < 0 || index >= items.length) return 0
        const contentH = items.length * HN_COMPACT_STEP + 20
        const max = Math.max(0, contentH - listHeight)
        const center = compactY(index)
        if (center >= current - 1 && center <= current + listHeight + 1) return Math.max(0, Math.min(max, current))
        return Math.max(0, Math.min(max, center - listHeight / 2))
      }

      function desiredScroll(index: number): number {
        if (index < 0 || index >= items.length) return 0
        /* expandedY 是条目中心（WorkBuddy item top:-13 + height 26） */
        return Math.max(0, Math.min(Math.max(0, rowsHeight - listHeight), expandedY(index) - listHeight / 2))
      }

      function waitFrame(): Promise<HostAny> {
        return new Promise((resolve) => {
          if (typeof requestAnimationFrame !== 'function') { setTimeout(resolve, 16); return }
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        })
      }

      function navScrollerEl(): HTMLElement | null {
        if (nav === null) return null
        let node: HTMLElement | null = nav.querySelector('button[data-index]')
        node = node === null ? null : node.parentElement
        while (node !== null && node !== nav) {
          const style = getComputedStyle(node)
          if (style.overflowY === 'auto' || style.overflowY === 'scroll') return node
          node = node.parentElement
        }
        return null
      }

      function nativeActiveTurn() {
        if (nav === null) return -1
        const button = nav.querySelector('button[data-index][aria-current="true"]')
        if (button === null) return -1
        const turn = Number(button.getAttribute('data-index'))
        return Number.isFinite(turn) ? turn : -1
      }

      /** 宿主 TurnNavigator 的 props 里带着完整轮次数组（loaded + 还没渲染的
       *  outline），每项有 turn/prompt/response。轮次轨本身是虚拟列表，DOM 里
       *  永远只有可视区那几颗横线，所以从 React fiber 上读这份数据才拿得到
       *  整个会话；读不到再退回悬浮 tooltip 逐颗采集。 */
      function readNativeItems(): HostAny[] | null {
        if (nav === null) return null
        let fiber: HostAny = null
        for (const key of Object.getOwnPropertyNames(nav)) {
          if (key.startsWith('__reactFiber$')) { fiber = (nav as HostAny)[key]; break }
        }
        let node = fiber
        for (let depth = 0; node !== null && depth < 12; depth += 1) {
          const props = node.memoizedProps
          if (props !== null && typeof props === 'object' && Array.isArray(props.items) && props.items.length > 0) {
            const first = props.items[0]
            if (first !== null && typeof first === 'object' && typeof first.turn === 'number' && first.anchor !== undefined) return props.items
          }
          node = node.return
        }
        return null
      }

      function adoptNativeItems(native: HostAny[]): boolean {
        const next: HistoryNavItem[] = []
        for (let slot = 0; slot < native.length; slot += 1) {
          const raw = native[slot]
          if (raw === null || typeof raw !== 'object') continue
          const turn = Number(raw.turn)
          if (!Number.isFinite(turn)) continue
          const prompt = normalizeHistoryNavText(raw.prompt)
          next.push({ slot, turn, text: prompt === '' ? '第 ' + String(turn + 1) + ' 轮' : prompt })
        }
        if (next.length === 0) return false
        let changed = next.length !== items.length
        if (!changed) {
          for (let index = 0; index < next.length; index += 1) {
            if (next[index].turn !== items[index].turn || next[index].text !== items[index].text) { changed = true; break }
          }
        }
        if (!changed) return false
        /* 打开中只记待重建：宿主悬停会 prefetch 旧轮次，54+ 轮的会话里
           items 每变一次就整列重建，文字会一轮轮重新淡入，看起来就是弹窗反复闪。 */
        if (open) { pendingRebuild = true; return false }
        items = next
        appliedFromNative = true
        harvestDone = true
        pendingRebuild = false
        rebuild()
        return true
      }

      /** 宿主轮次轨的数据里有全部轮次（包括还没加载进正文的），但 prompt 文本
       *  只存在 React 状态里、不落 DOM。这里借用它自己的悬浮预览：逐颗横线
       *  pointermove 一下读 role=tooltip 的 prompt，收完还原滚动位置。
       *  20 轮大约 1 秒，挂在空闲时跑；失败就退回 DOM 里已加载的消息。 */
      async function harvestTurns() {
        if (harvesting || harvestDone || nav === null || !nav.isConnected) return
        const marks = nav.querySelector('button[data-index]')
        if (marks === null) return
        harvesting = true
        const sc = navScrollerEl()
        const originalTop = sc === null ? 0 : sc.scrollTop
        const found = new Map<number, string>()
        try {
          const maxTop = sc === null ? 0 : Math.max(0, sc.scrollHeight - sc.clientHeight)
          let position = 0
          for (let step = 0; step < 60; step += 1) {
            if (nav === null || !nav.isConnected) break
            if (sc !== null) sc.scrollTop = Math.min(position, maxTop)
            await waitFrame()
            const buttons = Array.from(nav.querySelectorAll('button[data-index]'))
            if (buttons.length === 0) break
            for (const button of buttons) {
              const index = Number(button.getAttribute('data-index'))
              if (!Number.isFinite(index) || found.has(index)) continue
              try {
                button.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' }))
              } catch {
                button.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }))
              }
              await waitFrame()
              const tip = nav.querySelector('[role="tooltip"]')
              let text = ''
              if (tip !== null) {
                const first = tip.firstElementChild
                text = normalizeHistoryNavText(first !== null ? first.textContent : tip.textContent)
              }
              found.set(index, text)
            }
            if (position >= maxTop) break
            position = Math.min(maxTop, position + Math.max(80, (sc === null ? 200 : sc.clientHeight) * 0.6))
          }
        } finally {
          if (sc !== null) sc.scrollTop = originalTop
          try { nav.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' })) } catch { /* 忽略 */ }
          harvesting = false
        }
        if (found.size === 0 || nav === null || !nav.isConnected) return
        harvestDone = true
        appliedFromNative = true
        const list = []
        for (const [index, text] of found) list.push({ slot: index, turn: index, text: text === '' ? '第 ' + String(index + 1) + ' 轮' : text })
        list.sort((left, right) => left.slot - right.slot)
        items = list
        rebuild()
        active = computeActive()
        paintItemStates()
        if (open) {
          applyLayout()
          scrollActiveIntoView()
        }
      }

      function scheduleHarvest(delay: number): void {
        if (harvestDone || harvesting) return
        if (harvestTimer !== 0) clearTimeout(harvestTimer)
        harvestTimer = setTimeout(() => {
          harvestTimer = 0
          harvestTurns().catch(() => {})
        }, delay)
      }

      function scrollActiveIntoView() {
        if (list === null || active < 0) return
        list.scrollTop = desiredScroll(active)
      }

      function clickNativeTurn(turn: number): boolean {
        if (nav === null) return false
        const selector = 'button[data-index="' + String(turn) + '"]'
        const button = nav.querySelector<HTMLElement>(selector)
        if (button !== null) { button.click(); return true }
        const sc = navScrollerEl()
        if (sc === null) return false
        const saved = sc.scrollTop
        sc.scrollTop = Math.max(0, turn * 10 - sc.clientHeight / 2)
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const late = nav === null ? null : nav.querySelector<HTMLElement>(selector)
          if (late !== null) late.click()
          if (sc !== null) sc.scrollTop = saved
        }))
        return true
      }

      function rebuild() {
        active = -1
        hovered = -1
        lastActive = -2
        lastHovered = -2
        if (rows === null) return
        computeMetrics()
        panelWidth = Math.max(96, Math.min(320, measurePanelWidth()))
        rows.textContent = ''
        for (let index = 0; index < items.length; index += 1) {
          const button = document.createElement('button')
          button.type = 'button'
          button.className = 'dsh-wb-hn__item'
          button.tabIndex = -1
          button.setAttribute('data-index', String(index))
          button.style.setProperty('--dsh-hn-compact-y', compactY(index) + 'px')
          button.style.setProperty('--dsh-hn-expanded-y', expandedY(index) + 'px')
          const mark = document.createElement('span')
          mark.className = 'dsh-wb-hn__mark'
          mark.setAttribute('aria-hidden', 'true')
          const text = document.createElement('span')
          text.className = 'dsh-wb-hn__text'
          text.textContent = truncateHistoryNavText(items[index].text, 160)
          button.appendChild(mark)
          button.appendChild(text)
          button.setAttribute('aria-label', '跳转到第 ' + String(index + 1) + ' 条用户消息')
          button.addEventListener('mouseenter', () => { hovered = index; paintItemStates() })
          button.addEventListener('mouseleave', () => { if (hovered === index) { hovered = -1; paintItemStates() } })
          button.addEventListener('focus', () => { hovered = index; paintItemStates() })
          button.addEventListener('blur', () => { if (hovered === index) { hovered = -1; paintItemStates() } })
          button.addEventListener('click', () => jumpTo(index))
          rows.appendChild(button)
        }
        if (root !== null) {
          root.style.setProperty('--dsh-hn-panel-w', panelWidth + 'px')
          root.style.setProperty('--dsh-hn-outer-h', outerHeight + 'px')
          root.style.setProperty('--dsh-hn-compact-h', compactHeight + 'px')
          root.style.setProperty('--dsh-hn-closed-inset', closedInset + 'px')
          root.style.setProperty('--dsh-hn-expanded-inset', expandedInset + 'px')
          root.style.setProperty('--dsh-hn-list-h', listHeight + 'px')
          root.style.setProperty('--dsh-hn-rows-h', rowsHeight + 'px')
        }
        paintItemStates()
      }

      function paintItemStates() {
        if (rows === null) return
        if (active === lastActive && hovered === lastHovered) return
        lastActive = active
        lastHovered = hovered
        const buttons = rows.children
        for (let index = 0; index < buttons.length; index += 1) {
          buttons[index].classList.toggle('dsh-wb-hn__item--active', index === active)
          buttons[index].classList.toggle('dsh-wb-hn__item--hovered', index === hovered)
        }
      }

      /** 滚动时不再逐条读布局：消息的文档坐标在重建/尺寸变化时缓存一次，
       *  活跃项用二分查找。100 条消息滚起来也不会每帧 N 次 getBoundingClientRect。 */
      function refreshItemTops() {
        itemTops = []
        if (scroller === null || appliedFromNative) return
        const base = scroller.getBoundingClientRect().top - scroller.scrollTop
        for (const item of items) itemTops.push(item.el!.getBoundingClientRect().top - base)
      }

      function computeActive() {
        if (items.length === 0 || scroller === null) return -1
        if (appliedFromNative) {
          const current = nativeActiveTurn()
          if (current >= 0 && current < items.length) return current
          return items.length - 1
        }
        const remain = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight
        if (remain <= 2) return items.length - 1
        const y = scroller.scrollTop + 8
        let lo = 0
        let hi = itemTops.length - 1
        let found = -1
        while (lo <= hi) {
          const mid = (lo + hi) >> 1
          if (itemTops[mid] <= y) { found = mid; lo = mid + 1 } else { hi = mid - 1 }
        }
        return found < 0 ? 0 : found
      }

      function setPx(prop: 'width' | 'height' | 'left' | 'top', value: number): void {
        if (root === null) return
        const text = value + 'px'
        if (root.style[prop] !== text) root.style[prop] = text
      }

      function syncMetricVars() {
        if (root === null) return
        root.style.setProperty('--dsh-hn-panel-w', panelWidth + 'px')
        root.style.setProperty('--dsh-hn-outer-h', outerHeight + 'px')
        root.style.setProperty('--dsh-hn-compact-h', compactHeight + 'px')
        root.style.setProperty('--dsh-hn-closed-inset', closedInset + 'px')
        root.style.setProperty('--dsh-hn-expanded-inset', expandedInset + 'px')
        root.style.setProperty('--dsh-hn-list-h', listHeight + 'px')
        root.style.setProperty('--dsh-hn-rows-h', rowsHeight + 'px')
      }

      function applyLayout() {
        if (root === null || nav === null) return
        const navRect = nav.getBoundingClientRect()
        if (navRect.height <= 0) return
        /* 镜像 WorkBuddy 的右缘锚点：面板贴住轮次轨左缘，向右展开。 */
        const left = Math.max(8, navRect.left)
        const maxLeft = Math.max(8, window.innerWidth - panelWidth - 8)
        const half = outerHeight / 2
        /* 面板在 CSS 里 translateY(-50%)；收起窄条贴 __panel 底边、高 compactHeight，
           让窄条中线对齐轮次轨锚点，所以根节点中心要再上移 (outerHeight - compactHeight)/2。
           展开时底边钉住不动、只有上边往上长，配合右侧向右长，形成从左下到右上的展开。 */
        const anchor = navRect.top + navRect.height / 2 + (compactHeight - outerHeight) / 2
        const top = Math.max(half + 8, Math.min(window.innerHeight - half - 8, anchor))
        setPx('width', panelWidth)
        setPx('height', outerHeight)
        setPx('left', Math.round(Math.min(left, maxLeft)))
        setPx('top', Math.round(top))
        if (root.style.visibility !== 'visible') root.style.visibility = 'visible'
        syncMetricVars()
        return true
      }

      /** 打开动画的锚点：用指针压着的那颗收起横线，而不是「当前轮」。
       *  WorkBuddy 的观感是「从哪来回哪去」——从哪里悬停就在哪里撑开；
       *  只看 aria-current 的话 50+ 轮会话会永远从最底下往上展开。 */
      function anchorFromPointer() {
        const fallback = computeActive()
        if (!pointerSeen || list === null) return fallback
        const listRect = list.getBoundingClientRect()
        if (listRect.height <= 0) return fallback
        const y = pointerY - listRect.top + list.scrollTop
        let best = fallback
        let bestDist = 20
        for (let index = 0; index < items.length; index += 1) {
          const dist = Math.abs(compactY(index) - y)
          if (dist < bestDist) { bestDist = dist; best = index }
        }
        return best
      }

      function openNow() {
        if (root === null || list === null || open || !visible) return
        clearTimers()
        /* 空壳保护：行数与条目对不上就地重建；仍然是空的就别开，
           否则打开的是一个空面（之后还会因为 open=true 卡住热区）。 */
        if (rows === null || rows.children.length !== items.length) rebuild()
        if (items.length === 0 || rows === null || rows.children.length === 0) {
          debugEvent('空 n=' + items.length + ' r=' + (rows === null ? -1 : rows.children.length))
          return
        }
        computeMetrics()
        syncMetricVars()
        compactReturn = compactScrollTop
        active = anchorFromPointer()
        /* WorkBuddy resolveExpandedOpenTransaction：量活跃条目此刻在列表里的
           真实屏幕偏移，展开后的滚动位置按「展开 y − 屏幕偏移」解算，
           整列围绕当前那颗活跃横线原地展开；offset 取 scrollTop − target，
           落定后一次提交 scrollTop 时画面不跳。 */
        const maxScroll = Math.max(0, rowsHeight - listHeight)
        let target = Math.max(0, Math.min(maxScroll, listHeight / 2))
        if (active >= 0 && active < items.length) {
          let screenOffset = compactY(active) - (list === null ? 0 : list.scrollTop)
          const node = rows === null ? null : rows.children[active]
          if (node instanceof HTMLElement && list !== null) {
            const listRect = list.getBoundingClientRect()
            const nodeRect = node.getBoundingClientRect()
            if (listRect.height > 0) screenOffset = (nodeRect.top + nodeRect.bottom) / 2 - listRect.top
          }
          target = Math.max(0, Math.min(maxScroll, expandedY(active) - screenOffset))
        }
        const scrollNow = list.scrollTop
        root.style.setProperty('--dsh-hn-compact-offset', '0px')
        root.style.setProperty('--dsh-hn-expanded-offset', (scrollNow - target) + 'px')
        paintItemStates()
        /* 先落位、再开：fixed 元素在设置 left/top 前会停在 body 静态位置，
           直接加 --open 会先在左上角（菜单栏上）闪一帧断掉的弹窗。 */
        if (applyLayout() !== true) return
        open = true
        settled = false
        openTime = Date.now()
        root.classList.remove('dsh-wb-hn--settled')
        root.classList.remove('dsh-wb-hn--closing')
        root.classList.remove('dsh-wb-hn--scroll-commit')
        root.classList.add('dsh-wb-hn--open')
        root.setAttribute('aria-hidden', 'false')
        if (closeSafetyTimer !== 0) clearInterval(closeSafetyTimer)
        closeSafetyTimer = setInterval(() => {
          if (!open) { clearInterval(closeSafetyTimer); closeSafetyTimer = 0; return }
          if (pointerSeen && !pointerOverPanel(6)) scheduleClose('poll')
        }, 400)
        debugEvent('开 a=' + active + ' n=' + items.length + ' t=' + Math.round(target) + ' w=' + Math.round(panelWidth) + ' h=' + Math.round(outerHeight))
        for (const button of rows === null ? [] : rows.children) (button as HTMLElement).tabIndex = 0
        /* 宿主轨在悬停时可能还在做位移动画；打开后的一小段时间里再落几次位，
           避免面板停在一个已经过期的坐标上（表现为打开了但什么也看不到）。 */
        for (const delay of [80, 200, 420]) {
          setTimeout(() => { if (open) applyLayout() }, reduceMotion() ? 0 : delay)
        }
        settleTimer = setTimeout(() => {
          settleTimer = 0
          /* WorkBuddy 的 scroll-commit：落定这一刻一次性提交 scrollTop，
             同时关掉过渡，否则 transform 会从 -target 慢慢回 0，
             和刚提交的滚动叠加，画面会先跳一下/空一帧。 */
          if (root !== null) root.classList.add('dsh-wb-hn--scroll-commit')
          if (list !== null) list.scrollTop = target
          if (root !== null) {
            root.style.setProperty('--dsh-hn-expanded-offset', '0px')
            root.classList.add('dsh-wb-hn--settled')
          }
          settled = true
          updateFades()
          setTimeout(() => {
            if (!open || root === null) return
            try {
              const panel = root.querySelector('.dsh-wb-hn__panel')
              const surface = root.querySelector('.dsh-wb-hn__surface')
              const rect = root.getBoundingClientRect()
              debugEvent('落 clip=' + String(getComputedStyle(panel as Element).clipPath).replace(/\s+/g, ' ').slice(0, 44) +
                ' op=' + getComputedStyle(surface as Element).opacity +
                ' x=' + Math.round(rect.left) + ' y=' + Math.round(rect.top) +
                ' h=' + Math.round(rect.height) + ' rows=' + (rows === null ? -1 : rows.children.length))
            } catch { /* 忽略 */ }
          }, 650)
          requestAnimationFrame(() => requestAnimationFrame(() => {
            if (root !== null) root.classList.remove('dsh-wb-hn--scroll-commit')
          }))
        }, reduceMotion() ? 0 : HN_EXPAND_MS + 20)
        if (!harvestDone) scheduleHarvest(0)
      }

      function closeNow(reason: string): void {
        if (root === null || !open) return
        if (closeSafetyTimer !== 0) { clearInterval(closeSafetyTimer); closeSafetyTimer = 0 }
        suppressNavClickUntil = Date.now() + 400
        debugEvent('close ' + String(reason || '') + ' age=' + Math.round(Date.now() - openTime) + ' n=' + items.length + ' r=' + (rows === null ? -1 : rows.children.length))
        clearTimers()
        /* 收起时把行冻结在展开位：只让面板边缘横向缩回，
           不再让整列条目从 28px 间距挤回 14px 间距（那看起来就是栏在滚动）。
           收起结束后再一次性还原成收起态，过程被 40px 的窄条遮住。 */
        root.classList.add('dsh-wb-hn--closing')
        root.classList.remove('dsh-wb-hn--open')
        root.classList.remove('dsh-wb-hn--settled')
        root.classList.remove('dsh-wb-hn--scroll-commit')
        root.setAttribute('aria-hidden', 'true')
        open = false
        settled = false
        for (const button of rows === null ? [] : rows.children) (button as HTMLElement).tabIndex = -1
        hovered = -1
        paintItemStates()
        closeCleanupTimer = setTimeout(() => {
          closeCleanupTimer = 0
          if (root !== null) root.classList.add('dsh-wb-hn--scroll-commit')
          if (list !== null) list.scrollTop = compactReturn
          if (root !== null) {
            root.style.setProperty('--dsh-hn-compact-offset', '0px')
            root.style.setProperty('--dsh-hn-expanded-offset', '0px')
            root.classList.remove('dsh-wb-hn--closing')
          }
          debugEvent('cleanup top=' + (list === null ? -1 : Math.round(list.scrollTop)) + ' back=' + Math.round(compactReturn))
          updateFades()
          requestAnimationFrame(() => requestAnimationFrame(() => {
            if (root !== null) root.classList.remove('dsh-wb-hn--scroll-commit')
          }))
          if (pendingRebuild) { pendingRebuild = false; schedule(true) }
        }, reduceMotion() ? 0 : HN_COLLAPSE_MS + 60)
      }

      function jumpTo(index: number): void {
        const item = items[index]
        if (item === undefined || scroller === null) return
        if (appliedFromNative) { clickNativeTurn(item.slot!); return }
        const rect = item.el!.getBoundingClientRect()
        const scrollRect = scroller.getBoundingClientRect()
        const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
        const target = Math.max(0, Math.min(max, scroller.scrollTop + rect.top - scrollRect.top - 16))
        try { scroller.scrollTo({ top: target, behavior: reduceMotion() ? 'auto' : 'smooth' }) } catch { scroller.scrollTop = target }
      }

      function updateFades() {
        if (list === null) return
        const atTop = list.scrollTop > 1
        const atBottom = list.scrollTop < list.scrollHeight - list.clientHeight - 1
        list.classList.toggle('dsh-wb-hn__list--fade-top', open && atTop)
        list.classList.toggle('dsh-wb-hn__list--fade-bottom', open && atBottom)
      }

      function unmount() {
        clearTimers()
        document.documentElement.removeAttribute('data-dsh-wb-hn')
        if (raf !== 0) { cancelAnimationFrame(raf); raf = 0 }
        if (retryTimer !== 0) { clearTimeout(retryTimer); retryTimer = 0 }
        if (harvestTimer !== 0) { clearTimeout(harvestTimer); harvestTimer = 0 }
        if (observer !== null) { observer.disconnect(); observer = null }
        if (resizeObserver !== null) { resizeObserver.disconnect(); resizeObserver = null }
        document.removeEventListener('keydown', onDocKeyDown)
        document.removeEventListener('click', onDocClickCapture, true)
        document.removeEventListener('pointermove', onDocPointerMove)
        document.documentElement.removeEventListener('pointerleave', onDocPointerLeave)
        window.removeEventListener('blur', onWindowBlur)
        if (closeSafetyTimer !== 0) { clearInterval(closeSafetyTimer); closeSafetyTimer = 0 }
        unbindNav()
        if (root !== null && root.parentElement !== null) root.parentElement.removeChild(root)
        if (scroller !== null) scroller.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onResize)
        root = null
        nav = null
        scroller = null
        column = null
        layer = null
        list = null
        rows = null
        items = []
        itemTops = []
        appliedFromNative = false
        harvestDone = false
        harvesting = false
        compactScrollTop = 0
        pendingRebuild = false
        open = false
        settled = false
        active = -1
        hovered = -1
        visible = false
        rootBound = false
        navBound = null
      }

      function onScroll() {
        schedule(false)
      }

      function onResize() {
        schedule(true)
      }

      function detachContext() {
        if (observer !== null) { observer.disconnect(); observer = null }
        if (resizeObserver !== null) { resizeObserver.disconnect(); resizeObserver = null }
        if (scroller !== null) scroller.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onResize)
      }

      /** 宿主换会话/重渲染时可能把 nav 或滚动层整颗换掉；这里只重绑新节点，
       *  不销毁 body 上的浮层，打开中的面板也不会被「卸载」掉。 */
      function mount() {
        if (root !== null && root.isConnected && nav !== null && nav.isConnected && scroller !== null && scroller.isConnected) {
          bindNav(nav)
          schedule(true)
          return true
        }
        const found = findContext()
        if (found === null) {
          lostCount += 1
          if (lostCount === 1) debugEvent('找不到会话 x' + lostCount)
          if (lostCount >= 5 && root !== null) {
            root.style.display = 'none'
            document.documentElement.removeAttribute('data-dsh-wb-hn')
            if (open) closeNow('lost')
          }
          return false
        }
        lostCount = 0
        detachContext()
        scroller = found.scroller
        column = found.column
        layer = found.layer
        nav = found.nav
        if (root === null || !root.isConnected) {
          buildPanel()
        }
        if (typeof MutationObserver === 'function') {
          /* 只有用户消息气泡增删、或宿主轮次轨被 React 换掉才重算；
             助手流式输出每 token 都会改文本节点，不能跟着全量测量。 */
          observer = new MutationObserver((records) => {
            for (const record of records) {
              if (record.target instanceof Element && record.target.closest('nav[aria-label]') !== null) {
                schedule(true)
                return
              }
              for (const node of record.addedNodes) {
                if (node instanceof Element && (node.matches('[data-message-bubble]') || node.querySelector('[data-message-bubble]') !== null)) {
                  schedule(true)
                  return
                }
              }
              for (const node of record.removedNodes) {
                if (node instanceof Element && (node.matches('[data-message-bubble]') || node.querySelector('[data-message-bubble]') !== null)) {
                  schedule(true)
                  return
                }
              }
            }
          })
          observer.observe(scroller, { childList: true, subtree: true })
        }
        if (typeof ResizeObserver === 'function') {
          resizeObserver = new ResizeObserver(() => { schedule(true) })
          resizeObserver.observe(scroller)
          if (scroller.parentElement instanceof HTMLElement) resizeObserver.observe(scroller.parentElement)
        }
        scroller.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onResize)
        bindNav(nav)
        schedule(true)
        return true
      }

      function sync(force: boolean): void {
        if (!isEnabled() || !historyNavEnabled()) { unmount(); return }
        if (root === null || nav === null || !nav.isConnected || scroller === null || !scroller.isConnected) {
          if (!mount()) scheduleRetry()
          return
        }
        bindNav(nav)
        let changed = false
        const native = readNativeItems()
        if (native !== null) {
          changed = adoptNativeItems(native)
        } else if (items.length === 0) {
          const next = collectItems()
          changed = next.length !== items.length
          if (!changed) {
            for (let index = 0; index < next.length; index += 1) {
              if (next[index].el !== items[index].el || next[index].text !== items[index].text) { changed = true; break }
            }
          }
          if (changed) {
            /* 打开中不换条目：整列重建会让文字重新淡入，表现为弹窗反复闪。 */
            if (open) {
              pendingRebuild = true
            } else {
              items = next
              pendingRebuild = false
              rebuild()
            }
          }
          refreshItemTops()
          if (!harvestDone) scheduleHarvest(900)
        }
        /* 自愈：buildPanel 换壳或宿主替换节点后，rows 可能是空的、
           items 却还在；只差行数时补一次重建，避免整块面板空白。 */
        if (rows !== null && rows.children.length !== items.length) rebuild()
        /* 打开态但内容已经空了（宿主换节点/重建壳的瞬间）：直接收掉，
           不留一个看不见的空面卡在轨道上挡住点击。 */
        if (open && (items.length === 0 || rows === null || rows.children.length === 0)) closeNow('empty')
        const style = getComputedStyle(nav)
        const navRect = nav.getBoundingClientRect()
        const visibleBase = items.length > 0 && navRect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden'
        /* 已经打开的面板不跟着宿主轨的可见性抖：宿主在悬停/流式时会短暂
           收起或重排轮次轨，若跟着量就表现为「弹窗闪一下/消失后打不开」。 */
        visible = visibleBase || (open && items.length > 0)
        /* 宿主悬浮时重渲染横线，量到的可见性会抖一帧；不立刻 display:none，
           连续不可见 300ms 才算真隐藏，否则整条轨和面板都会闪。 */
        if (visible) hiddenSince = 0
        else if (hiddenSince === 0) hiddenSince = Date.now()
        const hiddenLong = hiddenSince !== 0 && Date.now() - hiddenSince > 300
        const shown = visible || !hiddenLong
        const previousActive = lastActive
        /* 打开中不重算 active：否则宿主一报 aria-current（通常是最新一轮），
           刚围绕悬停横线撑开的列表会立刻滚回底部，观感又变成「从下往上」。 */
        if (open) { /* 保持打开时定的锚点 */ }
        else if (shown) active = computeActive()
        else active = -1
        paintItemStates()
        /* 收起态把轨滚到活跃轮附近（WorkBuddy resolveCompactScrollTop 的镜像），
           否则 54 轮时收起轨永远只看得见第 1–28 条，展开锚点也会落在屏外。 */
        if (!open && list !== null) {
          const nextTop = compactWindowScroll(active, compactScrollTop)
          compactScrollTop = nextTop
          if (Math.abs(list.scrollTop - nextTop) > 0.5) list.scrollTop = nextTop
        }
        if (visible) {
          applyLayout()
          if (open && settled && (changed || active !== previousActive)) scrollActiveIntoView()
        }
        root!.style.display = shown ? '' : 'none'
        /* 原生横线只在自绘面板真正就绪时才隐藏；面板隐藏/空空如也时
           撤掉标记，宿主自己的轮次轨立刻回来，不再出现整栏空白。 */
        if (shown && items.length > 0 && rows !== null && rows.children.length > 0) {
          document.documentElement.setAttribute('data-dsh-wb-hn', 'on')
        } else {
          document.documentElement.removeAttribute('data-dsh-wb-hn')
        }
        const rowsCount = rows === null ? -1 : rows.children.length
        const stateKey = (shown ? 'S' : 'H') + (visible ? 'v' : 'x') + '|' + String(items.length) + '|' + String(rowsCount) + '|' + String(active)
        if (stateKey !== lastShownKey) {
          lastShownKey = stateKey
          debugEvent((shown ? 'show' : 'hide') + ' v=' + (visible ? 1 : 0) + ' n=' + items.length + ' r=' + rowsCount + ' a=' + active + ' nh=' + Math.round(navRect.height))
        }
        if (!shown && open) closeNow('hidden')
        updateFades()
      }

      function scheduleRetry() {
        if (retryTimer !== 0) return
        retryTimer = setTimeout(() => {
          retryTimer = 0
          if (!isEnabled() || !historyNavEnabled()) { unmount(); return }
          if (!mount()) scheduleRetry()
          else schedule(true)
        }, 1200)
      }

      function ensure() {
        if (!isEnabled() || !historyNavEnabled()) { unmount(); return }
        if (root !== null && root.isConnected && nav !== null && nav.isConnected) { schedule(true); return }
        if (!mount()) scheduleRetry()
      }

      const onGateChange = () => { ensure() }
      gateListeners.add(onGateChange)
      hnLogReset('install v11 enabled=' + (historyNavEnabled() ? 1 : 0))
      ensure()

      const watchdog = setInterval(() => {
        if (!isEnabled() || !historyNavEnabled()) { unmount(); return }
        if (root === null || !root.isConnected || nav === null || !nav.isConnected) ensure()
      }, 1500)

      const dispose: Dispose = () => {
        clearInterval(watchdog)
        gateListeners.delete(onGateChange)
        unmount()
        if (window.__dshWorkbuddyHistoryNav === dispose) {
          try { delete window.__dshWorkbuddyHistoryNav } catch { window.__dshWorkbuddyHistoryNav = null }
        }
      }
      window.__dshWorkbuddyHistoryNav = dispose
      return dispose
    }
