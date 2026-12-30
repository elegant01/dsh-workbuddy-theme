import { isEnabled, gateListeners, notifyGate } from './runtime.js'
import { motionEnabled } from './gates.js'
import type { Dispose, HostAny } from './host.js'

declare global {
  interface Window {
    __dshWorkbuddyNavDock?: Dispose | null
  }
}

type NavDockMode = 'full' | 'mini'

interface FrameLayout {
  source: string
  applied: string
  rail: number
}

interface NavDockEntry {
  element: HTMLElement
  id: string
}

interface NavLightSurface {
  resize(): void
  clear(): void
  destroy(): void
}

interface DustParticle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  size: number
  color: string
  glint: boolean
}

interface TrailPoint {
  x: number
  y: number
  born: number
  speed: number
  hue: number
}

/* ---------------- 应用导航坞 ----------------
 * 宿主已有全局面板、固定入口与页面切换；这里只把面板列重排成左轨，
 * 并补充入口排序。不要在导航项上另写页面或 fiber 操作回调。 */
export const NAV_DOCK_KEY = 'dsh-workbuddy-theme:nav-dock'
export const NAV_DOCK_MODE_KEY = 'dsh-workbuddy-theme:nav-dock-mode'
export const NAV_DOCK_ORDER_KEY = 'dsh-workbuddy-theme:nav-dock-order'
export const NAV_DOCK_LIGHT_KEY = 'dsh-workbuddy-theme:nav-dock-light'
export const NAV_DOCK_JOIN_KEY = 'dsh-workbuddy-theme:nav-dock-join'

export function navDockEnabled(): boolean {
  try { return localStorage.getItem(NAV_DOCK_KEY) !== '0' } catch { return true }
}

export function navDockMode(): NavDockMode {
  try { return localStorage.getItem(NAV_DOCK_MODE_KEY) === 'full' ? 'full' : 'mini' } catch { return 'mini' }
}

export function writeNavDock(on: boolean): void {
  try {
    if (on) localStorage.removeItem(NAV_DOCK_KEY)
    else localStorage.setItem(NAV_DOCK_KEY, '0')
  } catch { /* 隐私模式写不了，忽略 */ }
  applyNavDockGate()
}

export function writeNavDockMode(mode: string): void {
  try {
    if (mode === 'full') localStorage.setItem(NAV_DOCK_MODE_KEY, 'full')
    else localStorage.removeItem(NAV_DOCK_MODE_KEY)
  } catch { /* 隐私模式写不了，忽略 */ }
  applyNavDockGate()
}

export function navDockLightEnabled(): boolean {
  try { return localStorage.getItem(NAV_DOCK_LIGHT_KEY) === '1' } catch { return false }
}

export function writeNavDockLight(on: boolean): void {
  try {
    if (on) localStorage.setItem(NAV_DOCK_LIGHT_KEY, '1')
    else localStorage.removeItem(NAV_DOCK_LIGHT_KEY)
  } catch { /* 隐私模式写不了，忽略 */ }
  applyNavDockLightGate()
}

export function navDockJoined(): boolean {
  try { return localStorage.getItem(NAV_DOCK_JOIN_KEY) === '1' } catch { return false }
}

export function writeNavDockJoin(joined: boolean): void {
  try {
    if (joined) localStorage.setItem(NAV_DOCK_JOIN_KEY, '1')
    else localStorage.removeItem(NAV_DOCK_JOIN_KEY)
  } catch { /* 隐私模式写不了，忽略 */ }
  applyNavDockJoinGate()
}

function navDockJoinEligible(): boolean {
  return isEnabled() && navDockEnabled()
    && document.querySelector('.wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList') !== null
}

function syncNavDockJoinGate(): void {
  const on = navDockJoinEligible() && navDockJoined()
  const root = document.documentElement
  const was = root.getAttribute('data-dsh-wb-nav-join')
  if (was !== null && was !== (on ? 'on' : 'off')) pulseNavAnim()
  root.setAttribute('data-dsh-wb-nav-join', on ? 'on' : 'off')
}

export function applyNavDockJoinGate(): void {
  syncNavDockJoinGate()
  notifyGate()
}

/* 门控真正翻转的那一刻给根节点挂一个短命的 class，只在切档/开关的这几百毫秒里
   启用分栏、轨宽与卡片宽度的过渡；平时不挂，拖动侧栏时分栏才不会被拖出尾巴。 */
let navAnimTimer: ReturnType<typeof setTimeout> | null = null
let navExitTimer: ReturnType<typeof setTimeout> | null = null

function pulseNavAnim(): void {
  const root = document.documentElement
  root.classList.add('dsh-wb-nav-anim')
  // 强制刷一次样式：过渡规则和属性变更若落在同一个样式变更事件里，
  // 浏览器取不到「变化前」的 transition，动画根本不会启动（完整→迷你尤其明显）。
  void root.offsetWidth

  if (navAnimTimer !== null) clearTimeout(navAnimTimer)
  navAnimTimer = setTimeout(() => {
    navAnimTimer = null
    root.classList.remove('dsh-wb-nav-anim')
  }, 340)
}

/* 侧栏收起时宿主把首列压成 0，坞只剩一条 60px 窄轨。此时无论设置里选的是哪一档，
   一律按迷你档呈现 —— 136px 的完整档塞不进这条窄轨，卡片会溢出列外，
   图标看着就像被放大了。 */
function effectiveMode(): NavDockMode {
  return document.querySelector('.wtg9ga_root.wtg9ga_collapsed:not([role="dialog"])') !== null ? 'mini' : navDockMode()
}

export function applyNavDockGate(): void {
  const on = isEnabled() && navDockEnabled()
  const root = document.documentElement
  const was = root.getAttribute('data-dsh-wb-nav')
  const wasMode = root.getAttribute('data-dsh-wb-nav-mode')
  const mode = effectiveMode()
  if (navExitTimer !== null) {
    clearTimeout(navExitTimer)
    navExitTimer = null
    root.classList.remove('dsh-wb-nav-leaving')
  }
  // 关坞时属性一撤，宿主样式立刻接管，卡片是硬切没的。所以先演 160ms 退场再撤。
  if (was === 'on' && !on && motionEnabled() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.setAttribute('data-dsh-wb-nav-light', 'off')
    root.classList.add('dsh-wb-nav-leaving')
    navExitTimer = setTimeout(() => {
      navExitTimer = null
      root.classList.remove('dsh-wb-nav-leaving')
      root.setAttribute('data-dsh-wb-nav', 'off')
      root.setAttribute('data-dsh-wb-nav-mode', mode)
      root.setAttribute('data-dsh-wb-nav-light', 'off')
      notifyGate()
    }, 160)
    return
  }
  if (was !== null && (was !== (on ? 'on' : 'off') || wasMode !== mode)) pulseNavAnim()
  root.setAttribute('data-dsh-wb-nav', on ? 'on' : 'off')
  root.setAttribute('data-dsh-wb-nav-mode', mode)
  root.setAttribute('data-dsh-wb-nav-light', on && navDockLightEnabled() ? 'on' : 'off')
  syncNavDockJoinGate()
  notifyGate()
}

export function applyNavDockLightGate(): void {
  const on = isEnabled() && navDockEnabled() && navDockLightEnabled()
  document.documentElement.setAttribute('data-dsh-wb-nav-light', on ? 'on' : 'off')
  notifyGate()
}

export function readNavDockOrder(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(NAV_DOCK_ORDER_KEY) || '[]')
    if (!Array.isArray(value)) return []
    return value.filter((id, index) => typeof id === 'string' && /^[\w.-]{1,80}$/.test(id) && value.indexOf(id) === index).slice(0, 40)
  } catch { return [] }
}

export function writeNavDockOrder(ids: string[]): void {
  try {
    if (ids.length === 0) localStorage.removeItem(NAV_DOCK_ORDER_KEY)
    else localStorage.setItem(NAV_DOCK_ORDER_KEY, JSON.stringify(ids))
  } catch { /* 隐私模式写不了，忽略 */ }
}

function navDockPanelId(entry: HostAny): string {
  let fiber: HostAny = null
  for (const key of Object.getOwnPropertyNames(entry)) {
    if (key.startsWith('__reactFiber$')) { fiber = entry[key]; break }
  }
  let node = fiber
  for (let depth = 0; node !== null && depth < 6; depth += 1) {
    const props = node.memoizedProps
    if (props !== null && typeof props === 'object' && typeof props.id === 'string'
      && typeof props.selectPanel === 'function') return props.id
    node = node.return
  }
  return ''
}

export function installNavDock(): Dispose {
  /* 两份实例会把对方加过的轨宽当成原值继续累加，热重载前先卸载旧实例。 */
  try {
    const previous = window.__dshWorkbuddyNavDock
    if (typeof previous === 'function') previous()
  } catch { /* 忽略 */ }
  let draggedId = ''
  let observer: MutationObserver | null = null
  let resizeObserver: ResizeObserver | null = null
  let joinResizeObserver: ResizeObserver | null = null
  const joins = new Map<HTMLElement, { line: HTMLElement; button: HTMLButtonElement }>()
  let tip: HTMLDivElement | null = null
  let tipRow: Element | null = null
  let pendingTipRow: Element | null = null
  let tipTimer: ReturnType<typeof setTimeout> | null = null
  const frameLayouts = new Map<HTMLElement, FrameLayout>()

  function entriesOf(list: Element): NavDockEntry[] {
    return [...list.querySelectorAll<HTMLElement>(':scope > .wtg9ga_panelEntry')]
      .map((element) => ({ element, id: navDockPanelId(element) }))
      .filter((entry) => entry.id !== '')
  }

  function orderedIds(list: Element): string[] {
    return entriesOf(list).sort((a, b) => {
      const delta = Number(getComputedStyle(a.element).order) - Number(getComputedStyle(b.element).order)
      return delta
    }).map((entry) => entry.id)
  }

  function navDockTipLabel(row: Element): string {
    const root = row.closest('.wtg9ga_root')
    if (!isEnabled() || !navDockEnabled() || navDockMode() !== 'mini' || root === null
      || root.classList.contains('wtg9ga_collapsed') || root.getAttribute('role') === 'dialog') return ''
    return row.getAttribute('aria-label') || ''
  }

  function hideTip(): void {
    if (tipTimer !== null) clearTimeout(tipTimer)
    tipTimer = null
    pendingTipRow = null
    tipRow = null
    tip?.remove()
    tip = null
  }

  function showTip(row: Element): void {
    tipTimer = null
    pendingTipRow = null
    const label = navDockTipLabel(row)
    if (label === '' || !row.isConnected) return
    hideTip()
    tipRow = row
    // 复用宿主 Tooltip 泡泡，黑底白字与原生菜单提示一致。
    tip = document.createElement('div')
    tip.className = 'eHXGia_bubble'
    tip.setAttribute('data-portal', '')
    tip.setAttribute('role', 'tooltip')
    tip.textContent = label
    document.body.appendChild(tip)
    const anchor = row.getBoundingClientRect()
    const width = tip.offsetWidth
    const height = tip.offsetHeight
    const left = Math.max(12, Math.min(anchor.right + 8, window.innerWidth - width - 12))
    const top = Math.max(12, Math.min(anchor.top + (anchor.height - height) / 2, window.innerHeight - height - 12))
    tip.style.left = Math.round(left) + 'px'
    tip.style.top = Math.round(top) + 'px'
  }

  function scheduleTip(row: Element): void {
    if (navDockTipLabel(row) === '') return
    hideTip()
    pendingTipRow = row
    tipTimer = setTimeout(() => showTip(row), 500)
  }

  function onTipOver(event: PointerEvent | FocusEvent): void {
    const row = (event.target as Element).closest('.wtg9ga_panelRow')
    if (row === null || (event.relatedTarget instanceof Node && row.contains(event.relatedTarget))) return
    scheduleTip(row)
  }

  function onTipOut(event: PointerEvent | FocusEvent): void {
    const row = (event.target as Element).closest('.wtg9ga_panelRow')
    if (row === null || (event.relatedTarget instanceof Node && row.contains(event.relatedTarget))) return
    if (row === tipRow || row === pendingTipRow) hideTip()
  }

  function syncFrameLayout(root: Element, split: boolean): boolean {
    const frame = root.closest<HTMLElement>('.mP3x-q_frame')
    if (frame === null) return false
    const collapsed = root.classList.contains('wtg9ga_collapsed')
    const current = frame.style.gridTemplateColumns
    const previous = frameLayouts.get(frame)
    const source = previous !== undefined && current === previous.applied ? previous.source : current
    const match = source.match(/^(\d+(?:\.\d+)?)px\s+(.+)$/)
    const handle = frame.querySelector<HTMLElement>(':scope > .mP3x-q_handle[data-side="sidebar"]')
    if (!split || match === null) {
      if (previous !== undefined && current === previous.applied) frame.style.gridTemplateColumns = previous.source
      frameLayouts.delete(frame)
      handle?.style.removeProperty('transform')
      return false
    }
    // 收起态宿主把首列压成 0（Windows 标题栏模式下 collapsedWidth=0），
    // 这里直接把首列写成坞宽度，内容让位，坞本身仍然悬在侧栏那一列里。
    const collapsedRail = 60
    const rail = collapsed ? collapsedRail : navDockMode() === 'full' ? 136 : 52
    const applied = (collapsed ? rail : Number(match[1]) + rail) + 'px ' + match[2]
    // 收起/展开切换会改轨宽，那一刻补一次过渡脉冲；拖侧栏时轨宽不变，不会触发。
    if (previous !== undefined && previous.rail !== rail) pulseNavAnim()
    frameLayouts.set(frame, { source, applied, rail })
    if (current !== applied) frame.style.gridTemplateColumns = applied
    if (handle !== null && handle.style.transform !== 'translateX(var(--wb-nav-rail))') {
      handle.style.transform = 'translateX(var(--wb-nav-rail))'
    }
    return true
  }

  function syncRootWidth(root: HTMLElement, split: boolean): void {
    if (!split) {
      root.style.removeProperty('--wb-nav-panel-w')
      resizeObserver?.unobserve(root)
      return
    }
    const hostWidth = root.style.width
    if (/^\d+(?:\.\d+)?px$/.test(hostWidth) && root.style.getPropertyValue('--wb-nav-panel-w') !== hostWidth) {
      root.style.setProperty('--wb-nav-panel-w', hostWidth)
    }
    resizeObserver?.observe(root)
  }

  /* 上卡片与下卡片之间的可切换连接：分离态是一条竖虚线 + 中间图标，
     合并态合成同一个坞，以可点击横线分隔。纯装饰层，不动宿主 DOM 结构。 */
  function lineLabel(joined: boolean): string {
    return joined ? '分离导航坞上下部分' : '合并导航坞上下部分'
  }

  function joinIcon(joined: boolean): string {
    return joined
      ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.9995 0.499512L16.9492 5.44926L15.535 6.86347L12.9995 4.32794V9.99951H10.9995L10.9995 4.32794L8.46643 6.86099L7.05222 5.44678L11.9995 0.499512ZM10.9995 13.9995L10.9995 19.6704L8.46448 17.1353L7.05026 18.5496L12 23.4995L16.9497 18.5498L15.5355 17.1356L12.9995 19.6716V13.9995H10.9995Z"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.9995 13.4995 16.9492 18.4493 15.535 19.8635 12.9995 17.3279 12.9995 22.9995H10.9995L10.9995 17.3279 8.46643 19.861 7.05222 18.4468 11.9995 13.4995ZM10.9995.999512 10.9995 6.67035 8.46448 4.13535 7.05026 5.54956 12 10.4995 16.9497 5.54977 15.5355 4.13555 12.9995 6.67157V.999512L10.9995.999512Z"/></svg>'
  }

  function syncJoin(root: HTMLElement, eligible: boolean): void {
    const list = root.querySelector<HTMLElement>(':scope .wtg9ga_panelList')
    const foot = root.querySelector<HTMLElement>(':scope > .wtg9ga_footArea')
    const existing = joins.get(root)
    const shouldShow = eligible && list !== null && foot !== null
    if (!shouldShow) {
      existing?.line.remove()
      joins.delete(root)
      joinResizeObserver?.unobserve(root)
      return
    }
    let line = existing?.line
    let button = existing?.button
    if (!line || !button) {
      line = document.createElement('div')
      line.className = 'dsh-wb-nav-join'
      button = document.createElement('button')
      button.type = 'button'
      button.className = 'dsh-wb-nav-join-btn'
      line.appendChild(button)
      root.appendChild(line)
      line.addEventListener('click', onJoinClick)
      joins.set(root, { line, button })
      joinResizeObserver?.observe(root)
    }
    const joined = navDockJoined()
    const label = lineLabel(joined)
    if (button.getAttribute('aria-label') !== label) {
      button.setAttribute('aria-label', label)
      button.title = label
      button.innerHTML = joinIcon(joined)
    }
    line.classList.toggle('is-joined', joined)
    line.classList.toggle('is-tight', !joined)
    const rootRect = root.getBoundingClientRect()
    const listRect = list!.getBoundingClientRect()
    const footRect = foot!.getBoundingClientRect()
    const listBottom = listRect.bottom - rootRect.top
    // 分离态让下卡片贴底（原 bottom:8px）；合并态接到上卡片下方，
    // 中间横线落在接缝上，点击横线即可分离。
    const splitFootTop = rootRect.height - 8 - footRect.height
    const joinedFootTop = listBottom
    const footTop = Math.round(joined ? joinedFootTop : splitFootTop) + 'px'
    if (root.style.getPropertyValue('--wb-nav-foot-top') !== footTop) {
      root.style.setProperty('--wb-nav-foot-top', footTop)
    }
    if (joined) {
      line.style.top = Math.round(listBottom - 8) + 'px'
      line.style.height = '16px'
    } else {
      const gap = Math.max(0, splitFootTop - listBottom - 12)
      line.style.top = Math.round(listBottom + 6) + 'px'
      line.style.height = Math.round(gap) + 'px'
    }
  }

  function onJoinClick(event: MouseEvent): void {
    event.preventDefault()
    event.stopPropagation()
    pulseNavAnim()
    writeNavDockJoin(!navDockJoined())
  }

  function sync(): void {
    const on = isEnabled() && navDockEnabled()
    const saved = readNavDockOrder()
    // 收起态统一按迷你档呈现：完整档的 136px 轨宽塞不进宿主压成 0 的那一列，
    // 卡片会溢出列外，看着就像图标被放大了。这里把「有效档位」写回属性。
    const effective = effectiveMode()
    if (document.documentElement.getAttribute('data-dsh-wb-nav-mode') !== effective) {
      // 先挂过渡类并强制一次样式，再改档位属性，收起/展开时轨宽才是滑过去的。
      pulseNavAnim()
      document.documentElement.setAttribute('data-dsh-wb-nav-mode', effective)
    }
    if ((!on || navDockMode() !== 'mini') || (tipRow !== null && !tipRow.isConnected)) hideTip()
    for (const root of document.querySelectorAll<HTMLElement>('.wtg9ga_root')) {
      // 收起态也算命中：坞在收起时继续存在，只是宿主那侧的内容全隐藏。
      const eligible = on && root.getAttribute('role') !== 'dialog'
      const split = syncFrameLayout(root, eligible)
      syncRootWidth(root, split)
      syncNavDockJoinGate()
      syncJoin(root, eligible)
      for (const list of root.querySelectorAll<HTMLElement>(':scope .wtg9ga_panelList')) {
        list.removeAttribute('title')
        const entries = entriesOf(list)
        for (let index = 0; index < entries.length; index += 1) {
          const { element, id } = entries[index]
          element.draggable = eligible
          element.dataset.dshWbPanelId = eligible ? id : ''
          // 排序只看「坞是否启用」，不看「分栏是否改写成功」：展开态里首列模板一旦没匹配上，
          // syncFrameLayout 会返回 false，之前 order 就被这条条件一起跳过，于是展开时退回
          // 宿主默认顺序、收起时才是拖拽顺序。未入过排序表的入口排在已排的后面，保持宿主相对序。
          const rank = eligible ? saved.indexOf(id) : -1
          if (eligible) element.style.order = String(rank >= 0 ? rank + 1 : saved.length + index + 1)
          else element.style.removeProperty('order')
          element.querySelector('.wtg9ga_panelRow')?.removeAttribute('title')
        }
        const more = list.querySelector<HTMLElement>(':scope > .wtg9ga_moreAnchor')
        if (more !== null) {
          if (eligible) more.style.order = '10000'
          else more.style.removeProperty('order')
          more.querySelector('.wtg9ga_panelRow')?.removeAttribute('title')
        }
      }
    }
  }

  function move(list: Element, id: string, targetId: string): void {
    const ids = orderedIds(list)
    const from = ids.indexOf(id)
    const to = ids.indexOf(targetId)
    if (from < 0 || to < 0 || from === to) return
    const [moved] = ids.splice(from, 1)
    ids.splice(to, 0, moved)
    writeNavDockOrder(ids)
    sync()
  }

  function onDragStart(event: DragEvent): void {
    hideTip()
    const entry = (event.target as Element).closest('.wtg9ga_panelEntry[draggable="true"]')
    if (entry === null) return
    draggedId = navDockPanelId(entry)
    if (draggedId === '') return
    event.dataTransfer!.effectAllowed = 'move'
    event.dataTransfer!.setData('text/plain', draggedId)
  }

  function onDragOver(event: DragEvent): void {
    const entry = (event.target as Element).closest('.wtg9ga_panelEntry[draggable="true"]')
    if (entry === null || draggedId === '') return
    event.preventDefault()
    entry.classList.add('is-drag-over')
  }

  function onDragLeave(event: DragEvent): void {
    (event.target as Element).closest('.wtg9ga_panelEntry')?.classList.remove('is-drag-over')
  }

  function onDrop(event: DragEvent): void {
    const entry = (event.target as Element).closest('.wtg9ga_panelEntry[draggable="true"]')
    if (entry === null || draggedId === '') return
    event.preventDefault()
    const list = entry.closest('.wtg9ga_panelList')
    move(list!, draggedId, navDockPanelId(entry))
    draggedId = ''
    for (const el of document.querySelectorAll('.wtg9ga_panelEntry.is-drag-over')) el.classList.remove('is-drag-over')
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (!event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return
    const button = (event.target as Element).closest('.wtg9ga_panelRow')
    const entry = button?.closest('.wtg9ga_panelEntry[draggable="true"]')
    if (entry === null || entry === undefined) return
    const list = entry.closest('.wtg9ga_panelList')
    const ids = orderedIds(list!)
    const id = navDockPanelId(entry)
    const index = ids.indexOf(id)
    const target = event.key === 'ArrowUp' ? index - 1 : index + 1
    if (index < 0 || target < 0 || target >= ids.length) return
    event.preventDefault()
    move(list!, id, ids[target])
    list!.querySelector<HTMLElement>('[data-dsh-wb-panel-id="' + id + '"] .wtg9ga_panelRow')?.focus()
  }

  resizeObserver = new ResizeObserver((records) => {
    for (const record of records) {
      const root = record.target as HTMLElement
      const eligible = isEnabled() && navDockEnabled() && root.getAttribute('role') !== 'dialog'
      const split = syncFrameLayout(root, eligible)
      syncRootWidth(root, split)
      syncJoin(root, eligible)
    }
  })
  joinResizeObserver = new ResizeObserver((records) => {
    for (const record of records) {
      const root = record.target as HTMLElement
      syncJoin(root, isEnabled() && navDockEnabled() && root.getAttribute('role') !== 'dialog')
    }
  })
  observer = new MutationObserver((records) => {
    const relevant = records.some((record) => {
      if (record.attributeName === 'style') {
        return record.target instanceof Element && record.target.matches('.mP3x-q_frame, .mP3x-q_handle[data-side="sidebar"], .wtg9ga_root')
      }
      if (record.target instanceof Element && record.target.closest('.wtg9ga_root') !== null) return true
      return [...record.addedNodes].some((node) => node instanceof Element
        && (node.matches('.wtg9ga_root') || node.querySelector('.wtg9ga_root') !== null))
    })
    if (relevant) sync()
  })
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'role', 'aria-label', 'style'] })
  gateListeners.add(sync)
  document.addEventListener('dragstart', onDragStart)
  document.addEventListener('dragover', onDragOver)
  document.addEventListener('dragleave', onDragLeave)
  document.addEventListener('drop', onDrop)
  document.addEventListener('keydown', onKeyDown)
  document.addEventListener('pointerover', onTipOver)
  document.addEventListener('pointerout', onTipOut)
  document.addEventListener('focusin', onTipOver)
  document.addEventListener('focusout', onTipOut)
  document.addEventListener('pointerdown', hideTip)
  document.addEventListener('scroll', hideTip, true)
  window.addEventListener('resize', hideTip)
  window.addEventListener('blur', hideTip)

  const dispose = () => {
    if (window.__dshWorkbuddyNavDock === dispose) {
      try { delete window.__dshWorkbuddyNavDock } catch { window.__dshWorkbuddyNavDock = null }
    }
    observer!.disconnect()
    resizeObserver!.disconnect()
    joinResizeObserver!.disconnect()
    hideTip()
    document.documentElement.removeAttribute('data-dsh-wb-nav')
    document.documentElement.removeAttribute('data-dsh-wb-nav-mode')
    document.documentElement.removeAttribute('data-dsh-wb-nav-join')
    for (const { line } of joins.values()) {
      line.removeEventListener('click', onJoinClick)
      line.remove()
    }
    joins.clear()
    gateListeners.delete(sync)
    document.removeEventListener('dragstart', onDragStart)
    document.removeEventListener('dragover', onDragOver)
    document.removeEventListener('dragleave', onDragLeave)
    document.removeEventListener('drop', onDrop)
    document.removeEventListener('keydown', onKeyDown)
    document.removeEventListener('pointerover', onTipOver)
    document.removeEventListener('pointerout', onTipOut)
    document.removeEventListener('focusin', onTipOver)
    document.removeEventListener('focusout', onTipOut)
    document.removeEventListener('pointerdown', hideTip)
    document.removeEventListener('scroll', hideTip, true)
    window.removeEventListener('resize', hideTip)
    window.removeEventListener('blur', hideTip)
    for (const [frame, layout] of frameLayouts) {
      if (frame.style.gridTemplateColumns === layout.applied) frame.style.gridTemplateColumns = layout.source
      frame.querySelector<HTMLElement>(':scope > .mP3x-q_handle[data-side="sidebar"]')?.style.removeProperty('transform')
    }
    frameLayouts.clear()
    for (const root of document.querySelectorAll<HTMLElement>('.wtg9ga_root')) {
      root.style.removeProperty('--wb-nav-panel-w')
      root.style.removeProperty('--wb-nav-foot-top')
      for (const entry of root.querySelectorAll<HTMLElement>('.wtg9ga_panelEntry')) {
        entry.draggable = false
        entry.style.removeProperty('order')
        delete entry.dataset.dshWbPanelId
        entry.querySelector('.wtg9ga_panelRow')?.removeAttribute('title')
      }
      for (const list of root.querySelectorAll('.wtg9ga_panelList')) list.removeAttribute('title')
      for (const more of root.querySelectorAll<HTMLElement>('.wtg9ga_moreAnchor')) {
        more.style.removeProperty('order')
        more.querySelector('.wtg9ga_panelRow')?.removeAttribute('title')
      }
    }
  }
  window.__dshWorkbuddyNavDock = dispose
  applyNavDockGate()
  sync()
  return dispose
}

export function installNavDockLight(): Dispose {
  const surfaces = new Map<Element, NavLightSurface>()
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const lightColors = ['214,234,255', '232,224,255', '220,245,237', '255,255,255']
  const resizeObserver = new ResizeObserver((records) => {
    for (const record of records) surfaces.get(record.target)?.resize()
  })

  function createSurface(list: HTMLElement): NavLightSurface {
    // 卡片根也是绝对定位的，光感层设 inset:0 才能铺满整张卡片（padding/圆角与卡片一致）。
    if (getComputedStyle(list).position === 'static') list.style.position = 'relative'
    const layer = document.createElement('div')
    layer.className = 'dsh-wb-nav-light-layer'
    layer.setAttribute('aria-hidden', 'true')
    const canvas = document.createElement('canvas')
    canvas.className = 'dsh-wb-nav-light-canvas'
    layer.appendChild(canvas)
    list.prepend(layer)
    const context = canvas.getContext('2d')!
    const particles: DustParticle[] = []
    const points: TrailPoint[] = []
    const glow = { x: 0, y: 0, targetX: 0, targetY: 0, life: 0 }
    let frame = 0
    let width = 0
    let height = 0
    let lastTime = 0
    let inside = false

    function clear(): void {
      inside = false
      particles.length = 0
      points.length = 0
      glow.life = 0
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      context.clearRect(0, 0, width, height)
      layer.style.setProperty('--wb-nav-light-alpha', '0')
      for (const row of list.querySelectorAll<HTMLElement>('.wtg9ga_panelRow')) row.style.setProperty('--wb-nav-icon-light', '0')
    }

    function resize(): void {
      const rect = list.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.round(width * ratio))
      canvas.height = Math.max(1, Math.round(height * ratio))
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      clear()
    }

    function requestFrame(): void {
      if (!frame && !reducedMotion.matches && surfaces.get(list) !== undefined) frame = requestAnimationFrame(draw)
    }

    function spawnDust(x: number, y: number, dx: number, dy: number, amount: number): void {
      for (let index = 0; index < amount; index += 1) {
        particles.push({
          x: x + (Math.random() - .5) * 6 - dx * .12,
          y: y + (Math.random() - .5) * 9 - dy * .12,
          vx: -dx * .035 + (Math.random() - .5) * .42,
          vy: -dy * .035 + (Math.random() - .5) * .42,
          life: .65 + Math.random() * .35,
          size: .35 + Math.random() * .85,
          color: lightColors[Math.floor(Math.random() * lightColors.length)],
          glint: Math.random() > .82,
        })
      }
      if (particles.length > 140) particles.splice(0, particles.length - 140)
    }

    function addPoint(x: number, y: number, amount: number): void {
      if (reducedMotion.matches || width <= 0) return
      const time = performance.now()
      const previous = points[points.length - 1]
      const dx = previous ? x - previous.x : 0
      const dy = previous ? y - previous.y : 0
      const distance = Math.hypot(dx, dy)
      if (previous && distance < .7 && amount === 0) {
        glow.targetX = x
        glow.targetY = y
        return
      }
      if (glow.life === 0) {
        glow.x = x
        glow.y = y
      }
      points.push({ x, y, born: time, speed: distance, hue: 205 + Math.sin(time / 530) * 65 })
      if (points.length > 44) points.splice(0, points.length - 44)
      glow.targetX = x
      glow.targetY = y
      glow.life = 1
      if (amount > 0) spawnDust(x, y, dx, dy, amount)
      requestFrame()
    }

    function syncSurface(): void {
      const alpha = Math.min(1, glow.life)
      layer.style.setProperty('--wb-nav-light-x', glow.x + 'px')
      layer.style.setProperty('--wb-nav-light-y', glow.y + 'px')
      layer.style.setProperty('--wb-nav-light-alpha', String(alpha))
      const listRect = list.getBoundingClientRect()
      for (const row of list.querySelectorAll<HTMLElement>('.wtg9ga_panelRow')) {
        const rect = row.getBoundingClientRect()
        const x = rect.left - listRect.left + rect.width / 2
        const y = rect.top - listRect.top + rect.height / 2
        const intensity = Math.max(0, 1 - Math.hypot(x - glow.x, y - glow.y) / 64) * alpha
        row.style.setProperty('--wb-nav-icon-light', (intensity * .8).toFixed(3))
      }
    }

    function drawGlow(delta: number): void {
      glow.x += (glow.targetX - glow.x) * Math.min(1, .22 * delta)
      glow.y += (glow.targetY - glow.y) * Math.min(1, .22 * delta)
      if (!inside) glow.life = Math.max(0, glow.life - .018 * delta)
      if (glow.life > 0) {
        const alpha = Math.min(1, glow.life)
        const radius = Math.max(38, width * .95)
        const gradient = context.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, radius)
        gradient.addColorStop(0, `rgba(255,255,255,${alpha * .46})`)
        gradient.addColorStop(.2, `rgba(214,234,255,${alpha * .17})`)
        gradient.addColorStop(.5, `rgba(232,224,255,${alpha * .09})`)
        gradient.addColorStop(.78, `rgba(220,245,237,${alpha * .04})`)
        gradient.addColorStop(1, 'rgba(220,245,237,0)')
        context.fillStyle = gradient
        context.fillRect(0, 0, width, height)
        const floorAlpha = Math.max(0, 1 - Math.abs(glow.y - height) / 90) * alpha
        if (floorAlpha > 0) {
          context.save()
          context.translate(glow.x, height - 2)
          context.scale(1, .24)
          const floor = context.createRadialGradient(0, 0, 0, 0, 0, 42)
          floor.addColorStop(0, `rgba(232,240,255,${floorAlpha * .28})`)
          floor.addColorStop(.48, `rgba(237,231,255,${floorAlpha * .1})`)
          floor.addColorStop(1, 'rgba(220,245,237,0)')
          context.fillStyle = floor
          context.fillRect(-42, -42, 84, 84)
          context.restore()
        }
      }
      syncSurface()
    }

    function drawTrail(time: number): void {
      for (let index = points.length - 1; index >= 0; index -= 1) {
        if (time - points[index].born > 760) points.splice(index, 1)
      }
      if (points.length < 2) return
      const passes = [{ width: 22, alpha: .05, blur: 18 }, { width: 8, alpha: .13, blur: 10 }, { width: 1.6, alpha: .68, blur: 5 }]
      context.lineCap = 'round'
      context.lineJoin = 'round'
      for (const pass of passes) {
        for (let index = 1; index < points.length; index += 1) {
          const point = points[index]
          const previous = points[index - 1]
          const age = Math.max(0, (time - point.born) / 760)
          const alpha = Math.pow(1 - age, 2)
          if (alpha <= 0) continue
          context.beginPath()
          context.strokeStyle = `hsla(${point.hue},52%,91%,${alpha * pass.alpha})`
          context.lineWidth = pass.width * (.82 + Math.min(1, point.speed / 24) * .18)
          context.shadowColor = `hsla(${point.hue},58%,87%,${alpha * .25})`
          context.shadowBlur = pass.blur
          context.moveTo(previous.x, previous.y)
          context.lineTo(point.x, point.y)
          context.stroke()
        }
      }
      context.shadowBlur = 0
    }

    function drawDust(delta: number): void {
      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index]
        const drag = Math.pow(.965, delta)
        particle.vx *= drag
        particle.vy *= drag
        particle.x += particle.vx * delta
        particle.y += particle.vy * delta
        particle.life -= .015 * delta
        if (particle.life <= 0) {
          particles.splice(index, 1)
          continue
        }
        const alpha = Math.min(1, particle.life) * .58
        context.beginPath()
        context.fillStyle = `rgba(${particle.color},${alpha})`
        context.shadowColor = `rgba(${particle.color},${alpha * .45})`
        context.shadowBlur = 6
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        context.fill()
        if (particle.glint) {
          context.strokeStyle = `rgba(${particle.color},${alpha * .38})`
          context.lineWidth = .55
          context.beginPath()
          context.moveTo(particle.x - 2.5, particle.y)
          context.lineTo(particle.x + 2.5, particle.y)
          context.moveTo(particle.x, particle.y - 2.5)
          context.lineTo(particle.x, particle.y + 2.5)
          context.stroke()
        }
      }
      context.shadowBlur = 0
    }

    function draw(time: number): void {
      const delta = Math.min(2, (time - lastTime) / 16.67 || 1)
      lastTime = time
      context.clearRect(0, 0, width, height)
      drawGlow(delta)
      drawTrail(time)
      drawDust(delta)
      if (particles.length || points.length || glow.life > .01) frame = requestAnimationFrame(draw)
      else {
        frame = 0
        context.clearRect(0, 0, width, height)
        clear()
      }
    }

    function pointFromEvent(event: PointerEvent, amount: number): void {
      inside = true
      const rect = list.getBoundingClientRect()
      addPoint(event.clientX - rect.left, event.clientY - rect.top, amount)
    }

    function onEnter(event: PointerEvent): void { pointFromEvent(event, 8) }
    function onMove(event: PointerEvent): void { pointFromEvent(event, 3) }
    function onDown(event: PointerEvent): void { pointFromEvent(event, 14) }
    function onLeave(): void {
      inside = false
      for (const point of points.slice(-10)) spawnDust(point.x, point.y, 0, 0, 2)
      glow.life = Math.min(glow.life, .8)
      requestFrame()
    }
    function onScroll(): void { layer.style.transform = `translateY(${list.scrollTop}px)` }

    list.addEventListener('pointerenter', onEnter)
    list.addEventListener('pointermove', onMove)
    list.addEventListener('pointerdown', onDown)
    list.addEventListener('pointerleave', onLeave)
    list.addEventListener('scroll', onScroll, { passive: true })
    resizeObserver.observe(list)
    resize()

    return {
      resize,
      clear,
      destroy() {
        clear()
        resizeObserver.unobserve(list)
        list.removeEventListener('pointerenter', onEnter)
        list.removeEventListener('pointermove', onMove)
        list.removeEventListener('pointerdown', onDown)
        list.removeEventListener('pointerleave', onLeave)
        list.removeEventListener('scroll', onScroll)
        layer.remove()
        for (const row of list.querySelectorAll<HTMLElement>('.wtg9ga_panelRow')) row.style.removeProperty('--wb-nav-icon-light')
      },
    }
  }

    function eligible(list: HTMLElement): boolean {
      const root = list.closest('.wtg9ga_root')
      return isEnabled() && navDockEnabled() && navDockLightEnabled() && root !== null
        && !root.classList.contains('wtg9ga_collapsed') && root.getAttribute('role') !== 'dialog'
    }

    // 上下两张卡片（区域列表 + 底部卡片）都要有光感：只挂 panelList 时下半 dock 没有粒子。
    function lightContainers(): HTMLElement[] {
      const containers: HTMLElement[] = []
      for (const root of document.querySelectorAll<HTMLElement>('.wtg9ga_root')) {
        if (!eligible(root)) continue
        const list = root.querySelector<HTMLElement>(':scope .wtg9ga_panelList')
        const foot = root.querySelector<HTMLElement>(':scope > .wtg9ga_footArea')
        if (list !== null) containers.push(list)
        if (foot !== null) containers.push(foot)
      }
      return containers
    }

    function sync(): void {
      const current = new Set<HTMLElement>()
      for (const container of lightContainers()) {
        current.add(container)
        if (!surfaces.has(container)) surfaces.set(container, createSurface(container))
      }
      for (const [list, surface] of surfaces) {
        if (current.has(list as HTMLElement) && list.isConnected) continue
        surface.destroy()
        surfaces.delete(list)
      }
    }

    function onMotionChange(): void {
      for (const surface of surfaces.values()) surface.clear()
    }

    const observer = new MutationObserver((records) => {
      const relevant = records.some((record) => {
        if (record.target instanceof Element && record.target.closest('.wtg9ga_root') !== null) return true
        return [...record.addedNodes, ...record.removedNodes].some((node) => node instanceof Element
          && (node.matches('.wtg9ga_root, .wtg9ga_panelList, .wtg9ga_footArea') || node.querySelector('.wtg9ga_root, .wtg9ga_panelList, .wtg9ga_footArea') !== null))
      })
      if (relevant) sync()
    })
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'role'] })
    gateListeners.add(sync)
    reducedMotion.addEventListener('change', onMotionChange)
    sync()

    return () => {
      observer.disconnect()
      resizeObserver.disconnect()
      gateListeners.delete(sync)
      reducedMotion.removeEventListener('change', onMotionChange)
      for (const surface of surfaces.values()) surface.destroy()
      surfaces.clear()
      document.documentElement.removeAttribute('data-dsh-wb-nav-light')
    }
}
