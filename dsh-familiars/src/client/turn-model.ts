import { petsEnabled, registerGate } from './runtime.js'
import type { HostAny, ReactNS } from './host.js'

/** 每轮底部模型标签：默认开。数据取宿主 turn-tail 的 routes（provider/model），
 *  标签插在尾部动作行的时间后面；关掉时组件不落任何节点。
 *  开关键沿用 theme 时代的名字（dsh-workbuddy-theme:turnmodel），
 *  老配置与 theme 设置页的导入导出还能对上；pets 拆出后键不迁移。 */
export const TURNMODEL_KEY = 'dsh-workbuddy-theme:turnmodel'
export function turnModelEnabled(): boolean {
  try { return localStorage.getItem(TURNMODEL_KEY) !== '0' } catch { return true }
}
export function writeTurnModel(on: boolean): void {
  try { localStorage.setItem(TURNMODEL_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
  applyTurnModelGate()
  for (const fn of turnModelListeners) {
    try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
  }
}
export function applyTurnModelGate(): void {
  document.documentElement.setAttribute('data-dsh-wb-turnmodel', petsEnabled() && turnModelEnabled() ? 'on' : 'off')
}
registerGate(applyTurnModelGate)

export const MODEL_BRANDS: Record<string, string> = {
  deepseek: 'DeepSeek', gpt: 'GPT', glm: 'GLM', qwen: 'Qwen', kimi: 'Kimi',
  gemini: 'Gemini', claude: 'Claude', llama: 'Llama', mistral: 'Mistral',
  hunyuan: 'Hunyuan', minimax: 'MiniMax', groq: 'Groq', sonar: 'Sonar',
}
export function prettyModelName(id: unknown): string {
  const parts = String(id).split(/[-_./]/).filter(Boolean).map((part) => {
    const known = MODEL_BRANDS[part.toLowerCase()]
    if (known !== undefined) return known
    if (/^\d/.test(part)) return part
    return part.charAt(0).toUpperCase() + part.slice(1)
  })
  const merged: string[] = []
  for (const part of parts) {
    const prev = merged[merged.length - 1]
    // claude-sonnet-4-5 / gpt-4-1：相邻的纯数字段还原成 4.5 这类版本号
    if (prev !== undefined && /^\d+(\.\d+)*$/.test(prev) && /^\d+$/.test(part)) {
      merged[merged.length - 1] = prev + '.' + part
      continue
    }
    merged.push(part)
  }
  return merged.join(' ')
}
export const turnModelListeners = new Set<() => void>()

interface TurnRoute {
  provider: string
  model: string
}

interface TurnUsage {
  routes?: TurnRoute[]
  totalTokens?: number
  cacheReadTokens?: number
  outputTokens?: number
  uncachedInputTokens?: number
  cacheWriteTokens?: number
  reasoningTokens?: number
}

interface TurnModelProps {
  /** 宿主 TurnLocation 无公开类型，沿用原运行时检查。 */
  turn?: HostAny | null
}

/** 与宿主 tail 用量药丸同一套紧凑格式：517 / 12.2K / 517K / 1.2M。 */
export function formatCompactTokens(value: number): string {
  const scaled = (candidate: number): string => candidate >= 100 ? String(Math.round(candidate)) : String(Math.round(candidate * 10) / 10)
  if (value < 1000) return String(value)
  if (value < 1000000) return scaled(value / 1000) + 'K'
  return scaled(value / 1000000) + 'M'
}
export function formatExactTokens(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}
/** 轮耗时：<1s 显示毫秒，<60s 一位小数，再长显示 m/s。 */
export function formatTurnDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return ''
  if (ms < 1000) return Math.max(1, Math.round(ms)) + 'ms'
  const seconds = ms / 1000
  if (seconds < 60) return (seconds >= 10 ? String(Math.round(seconds)) : String(Math.round(seconds * 10) / 10)) + 's'
  const minutes = Math.floor(seconds / 60)
  const rest = Math.round(seconds % 60)
  return minutes + 'm ' + (rest < 10 ? '0' + rest : String(rest)) + 's'
}

/** 每轮底部动作行时间后的模型标签（conversation.chat.turnTail）。
 *  owner props 带 TurnLocation，turn.data.source('turn-tail') 里的
 *  tokenUsage.routes 就是本轮实际计费的 provider/model。
 *  宿主 action 行用 data-clock="end" 标注，endInfo 的末子节点是时间；
 *  标签用原生节点插在时间后面，MutationObserver 负责在宿主重渲染后补回。
 *  拆分说明：theme 时代这里还要求 html 带 data-dsh-wb（theme 结构标记），
 *  独立包后不再依赖 theme，只认 pets 自己的 turnmodel 门控。 */
export function makeTurnModel(React: ReactNS) {
  return function WorkBuddyTurnModel({ turn }: TurnModelProps) {
    const anchorRef = React.useRef<HTMLSpanElement | null>(null)
    const [usage, setUsageState] = React.useState<TurnUsage | null>(null)
    const [enabledTick, setEnabledTick] = React.useState(0)
    // 本轮模型调用步数：TurnLocation.steps 一步一次模型调用；
    // 重试发生在步内，宿主未向每轮尾部暴露，卡片只报步数。
    const stepCount = turn !== null && turn !== undefined && Array.isArray(turn.steps) ? turn.steps.length : 0
    // 轮耗时 = turn/start → turn/end 的墙钟时间，含工具调用等待。
    const turnStart = turn !== null && turn !== undefined && turn.start !== undefined ? turn.start.time : undefined
    const turnEnd = turn !== null && turn !== undefined && turn.end !== undefined ? turn.end.time : undefined
    const turnDuration = Number.isFinite(turnStart) && Number.isFinite(turnEnd) && turnEnd >= turnStart
      ? turnEnd - turnStart
      : null

    React.useEffect(() => {
      const listener = () => setEnabledTick((value) => value + 1)
      turnModelListeners.add(listener)
      return () => { turnModelListeners.delete(listener) }
    }, [])

    React.useEffect(() => {
      if (turn === null || turn === undefined) return undefined
      const data = turn.data
      if (data === null || data === undefined || typeof data.source !== 'function') return undefined
      const source = data.source('turn-tail')
      const read = () => {
        const value = source.getSnapshot()
        const next = value === undefined ? undefined : value.tokenUsage
        setUsageState(next !== undefined && next !== null ? next : null)
      }
      read()
      return source.subscribe(read)
    }, [turn])

    React.useEffect(() => {
      const anchor = anchorRef.current
      if (anchor === null) return undefined
      const root = anchor.closest('[data-turn-tail]')
      if (root === null) return undefined

      let span: (HTMLSpanElement & { wbKey?: string }) | null = null
      let observer: MutationObserver | null = null
      let card: HTMLDivElement | null = null
      let hoverTimer: ReturnType<typeof setTimeout> | null = null
      let viewportOff: (() => void) | null = null

      function hideCard() {
        if (hoverTimer !== null) { clearTimeout(hoverTimer); hoverTimer = null }
        if (card !== null) { card.remove(); card = null }
        if (viewportOff !== null) {
          window.removeEventListener('scroll', viewportOff, true)
          window.removeEventListener('resize', viewportOff)
          viewportOff = null
        }
      }

      /** 悬停卡片，内容与宿主「本轮用量」面板同构；缺哪桶就不显示哪行。 */
      function buildCard() {
        const data = usage!
        const el = document.createElement('div')
        el.className = 'dsh-wb-turnmodel-card'
        el.setAttribute('role', 'tooltip')
        const title = document.createElement('div')
        title.className = 'dsh-wb-turnmodel-card-title'
        const icon = document.createElement('span')
        icon.className = 'dsh-wb-turnmodel-usage-icon'
        icon.setAttribute('aria-hidden', 'true')
        const label = document.createElement('span')
        label.textContent = '本轮用量'
        const total = document.createElement('span')
        total.className = 'dsh-wb-turnmodel-card-total'
        total.textContent = Number.isSafeInteger(data.totalTokens) ? formatExactTokens(data.totalTokens!) : '—'
        title.append(icon, label, total)
        const rule = document.createElement('div')
        rule.className = 'dsh-wb-turnmodel-card-rule'
        const rows = document.createElement('div')
        rows.className = 'dsh-wb-turnmodel-card-rows'
        const add = (key: string, value: string, isRoute = false) => {
          const keyEl = document.createElement('span')
          keyEl.className = 'dsh-wb-turnmodel-card-key'
          keyEl.textContent = key
          const valueEl = document.createElement('span')
          valueEl.className = 'dsh-wb-turnmodel-card-value' + (isRoute ? ' is-route' : '')
          valueEl.textContent = value
          rows.append(keyEl, valueEl)
        }
        const routes = data.routes
        if (routes !== undefined && routes.length > 0) {
          add('模型', routes.map((route) => route.provider + '/' + route.model).join(', '), true)
        }
        if (stepCount > 0) add('调用次数', stepCount + ' 次')
        if (turnDuration !== null) add('本轮耗时', formatTurnDuration(turnDuration))
        if (Number.isSafeInteger(data.cacheReadTokens)
          && Number.isSafeInteger(data.totalTokens) && Number.isSafeInteger(data.outputTokens)) {
          const prompt = data.totalTokens! - data.outputTokens!
          if (prompt > 0) add('缓存命中', Math.round(data.cacheReadTokens! * 1000 / prompt) / 10 + '%')
        }
        if (Number.isSafeInteger(data.uncachedInputTokens)) add('未缓存输入', formatExactTokens(data.uncachedInputTokens!))
        if (Number.isSafeInteger(data.cacheReadTokens)) add('缓存读取', formatExactTokens(data.cacheReadTokens!))
        if (Number.isSafeInteger(data.cacheWriteTokens)) add('缓存写入', formatExactTokens(data.cacheWriteTokens!))
        if (Number.isSafeInteger(data.outputTokens)) {
          let output = formatExactTokens(data.outputTokens!)
          if (Number.isSafeInteger(data.reasoningTokens)) {
            output += '（含推理 ' + formatExactTokens(data.reasoningTokens!) + '）'
          }
          add('输出', output)
        }
        el.append(title, rule, rows)
        return el
      }

      function positionCard() {
        if (span === null || card === null) return
        const rect = span.getBoundingClientRect()
        const width = card.offsetWidth
        const height = card.offsetHeight
        const margin = 8
        const left = Math.min(Math.max(margin, rect.left), Math.max(margin, window.innerWidth - width - margin))
        let top = rect.top - height - 10
        let below = false
        if (top < margin) { top = rect.bottom + 10; below = true }
        card.style.left = left + 'px'
        card.style.top = top + 'px'
        card.classList.toggle('is-below', below)
        card.style.setProperty('--wb-card-arrow-x', Math.min(Math.max(rect.left + 10 - left, 14), width - 14) + 'px')
      }

      function showCard() {
        hoverTimer = null
        if (span === null || !span.isConnected) return
        const rootEl = document.documentElement
        if (rootEl.getAttribute('data-dsh-wb-turnmodel') !== 'on') return
        if (usage === null || card !== null) return
        card = buildCard()
        document.body.append(card)
        positionCard()
        const off = () => hideCard()
        viewportOff = off
        window.addEventListener('scroll', off, true)
        window.addEventListener('resize', off)
      }

      const paint = () => {
        if (span === null || usage === null) return
        const routes = usage.routes
        const hasRoutes = routes !== undefined && routes.length > 0
        const hasTokens = Number.isSafeInteger(usage.totalTokens)
        if (!hasRoutes && !hasTokens) return
        const key = [
          hasRoutes ? routes.map((route) => route.provider + '/' + route.model).join('|') : '',
          hasTokens ? usage.totalTokens : '',
        ].join('#')
        if (span.wbKey === key) return
        span.wbKey = key
        span.textContent = ''
        if (hasRoutes) {
          const modelPart = document.createElement('span')
          modelPart.className = 'dsh-wb-turnmodel-part'
          if (routes.length === 1) {
            const icon = document.createElement('span')
            icon.className = 'dsh-wb-turnmodel-icon'
            icon.setAttribute('data-model-id', routes[0].model)
            icon.setAttribute('data-provider-id', routes[0].provider)
            modelPart.append(icon)
          }
          const name = document.createElement('span')
          name.textContent = routes.map((route) => prettyModelName(route.model)).join(' + ')
          modelPart.append(name)
          span.append(modelPart)
        }
        if (hasTokens) {
          const usagePart = document.createElement('span')
          usagePart.className = 'dsh-wb-turnmodel-part'
          const icon = document.createElement('span')
          icon.className = 'dsh-wb-turnmodel-usage-icon'
          icon.setAttribute('aria-hidden', 'true')
          const count = document.createElement('span')
          count.textContent = formatCompactTokens(usage.totalTokens!) + ' tok'
          usagePart.append(icon, count)
          span.append(usagePart)
        }
      }

      const ensure = () => {
        const rootEl = document.documentElement
        const active = rootEl.getAttribute('data-dsh-wb-turnmodel') === 'on'
        const hasContent = usage !== null
          && ((usage.routes !== undefined && usage.routes.length > 0) || Number.isSafeInteger(usage.totalTokens))
        if (!active || !hasContent) {
          if (span !== null) { hideCard(); span.remove(); span = null }
          return
        }
        const actions = root.querySelector('[data-clock="end"]')
        const endInfo = actions === null ? null : actions.lastElementChild
        if (endInfo === null) return
        let clock = endInfo.lastElementChild
        while (clock !== null && (clock === span || clock.classList.contains('dsh-wb-turnmodel'))) {
          clock = clock.previousElementSibling
        }
        if (clock === null) return
        if (span === null) {
          span = document.createElement('span')
          span.className = 'dsh-wb-turnmodel'
          span.addEventListener('mouseenter', () => {
            if (hoverTimer !== null) clearTimeout(hoverTimer)
            hoverTimer = setTimeout(showCard, 120)
          })
          span.addEventListener('mouseleave', hideCard)
          span.addEventListener('focusin', () => { hideCard(); showCard() })
          span.addEventListener('focusout', hideCard)
        }
        if (span.parentNode !== endInfo || span.previousSibling !== clock) clock.after(span)
        paint()
      }

      ensure()
      if (typeof MutationObserver === 'function') {
        observer = new MutationObserver(() => { ensure() })
        observer.observe(root, { childList: true, subtree: true })
      }
      return () => {
        hideCard()
        if (observer !== null) observer.disconnect()
        if (span !== null) span.remove()
        span = null
      }
    }, [turn, usage, enabledTick])

    return React.createElement('span', {
      ref: anchorRef,
      hidden: true,
      'aria-hidden': 'true',
    })
  }
}
