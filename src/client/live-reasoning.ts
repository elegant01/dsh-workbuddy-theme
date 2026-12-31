import { gateListeners, isEnabled } from './runtime.js'
import { liveReasoningEnabled } from './gates.js'
import type { AnyProps, Dispose, HostAny, ReactNS } from './host.js'

const SLOT = 'conversation.chat.node'
const REASONING_BODY = 'conversation.chat.reasoning.body'
const MESSAGE_IMAGES = 'conversation.chat.message.images'
const REASONING_ALIAS = 'dsh-workbuddy-theme.live-reasoning.body'
const IMAGES_ALIAS = 'dsh-workbuddy-theme.live-reasoning.images'
const CHILD_ALIASES: Record<string, string> = {
  [REASONING_BODY]: REASONING_ALIAS,
  [MESSAGE_IMAGES]: IMAGES_ALIAS,
}
const COLLAPSE_MS = 280

function reasoningRoots(nodeKey: string, expandedOnly = false): HTMLElement[] {
  const selector = expandedOnly ? '[data-variant="think"][data-expanded]' : '[data-variant="think"]'
  const roots: HTMLElement[] = []
  for (const seat of document.querySelectorAll('[data-chat-node-key]')) {
    if (seat.getAttribute('data-chat-node-key') !== nodeKey || seat.closest('[hidden], [inert]') !== null) continue
    for (const root of seat.querySelectorAll<HTMLElement>(selector)) roots.push(root)
  }
  return roots
}

function reducedMotion(): boolean {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
}

function createReasoningStore(nodeKey: string, initiallyRunning: boolean) {
  let running = initiallyRunning
  let targetRunning = initiallyRunning
  let revision = 0
  const choices = new Map<string, boolean>()
  const listeners = new Set<() => void>()
  const collapses = new Set<() => void>()
  const bodyCleanups: Dispose[] = []
  const managedBodies = new WeakSet<HTMLElement>()
  const autoScrollTargets = new WeakMap<HTMLElement, number>()
  const emit = () => {
    revision += 1
    for (const listener of listeners) listener()
  }
  const cancelCollapses = () => {
    for (const cancel of [...collapses]) cancel()
  }
  const setRunning = (next: boolean) => {
    if (running === next) return
    running = next
    choices.clear()
    emit()
  }
  const setChoice = (id: string, open: boolean) => {
    choices.set(id, open)
    emit()
  }
  const collapse = (roots: HTMLElement[], done: () => void) => {
    const visible = roots.filter((root) => root.isConnected)
    if (visible.length === 0 || reducedMotion()) { done(); return }
    let settled = false
    const animations: Animation[] = []
    let timer = 0
    const cleanup = () => {
      clearTimeout(timer)
      for (const animation of animations) {
        try { animation.cancel() } catch { /* 已结束 */ }
      }
      for (const root of visible) root.removeAttribute('data-wb-reasoning-closing')
      collapses.delete(cancel)
    }
    const finish = () => {
      if (settled) return
      settled = true
      cleanup()
      done()
    }
    const cancel = () => {
      if (settled) return
      settled = true
      cleanup()
    }
    collapses.add(cancel)
    for (const root of visible) {
      const from = root.getBoundingClientRect().height
      const header = root.querySelector<HTMLElement>('[data-disclosure-header]')
      const to = header?.getBoundingClientRect().height || 24
      if (from <= to + 1 || typeof root.animate !== 'function') continue
      root.setAttribute('data-wb-reasoning-closing', '')
      animations.push(root.animate([
        { height: from + 'px', opacity: 1 },
        { height: to + 'px', opacity: 0.72 },
      ], { duration: COLLAPSE_MS, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }))
    }
    if (animations.length === 0) { finish(); return }
    Promise.all(animations.map((animation) => animation.finished.catch(() => undefined))).then(finish)
    timer = window.setTimeout(finish, COLLAPSE_MS + 100)
  }
  const manageBody = (body: HTMLElement) => {
    if (managedBodies.has(body)) return
    managedBodies.add(body)
    body.dataset.wbReasoningFollow = '1'
    const pause = () => {
      autoScrollTargets.delete(body)
      body.dataset.wbReasoningFollow = '0'
    }
    const onScroll = () => {
      const target = autoScrollTargets.get(body)
      if (target !== undefined) {
        if (Math.abs(body.scrollTop - target) > 2) return
        autoScrollTargets.delete(body)
      }
      const nearBottom = body.scrollHeight - body.scrollTop - body.clientHeight < 5
      body.dataset.wbReasoningFollow = nearBottom ? '1' : '0'
    }
    body.addEventListener('wheel', pause, { passive: true })
    body.addEventListener('pointerdown', pause, { passive: true })
    body.addEventListener('scroll', onScroll, { passive: true })
    bodyCleanups.push(() => {
      body.removeEventListener('wheel', pause)
      body.removeEventListener('pointerdown', pause)
      body.removeEventListener('scroll', onScroll)
      delete body.dataset.wbReasoningFollow
    })
  }
  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    getSnapshot: () => revision,
    expanded: (id: string) => choices.get(id) ?? running,
    setChoice,
    toggle: (id: string, expanded: boolean) => {
      if (!expanded) { setChoice(id, true); return }
      const roots = reasoningRoots(nodeKey, true)
      if (roots.length === 1) collapse(roots, () => setChoice(id, false))
      else setChoice(id, false)
    },
    syncRunning: (next: boolean) => {
      if (next) {
        if (!targetRunning) cancelCollapses()
        targetRunning = true
        setRunning(true)
      } else {
        const shouldCollapse = targetRunning
        targetRunning = false
        if (shouldCollapse && running) {
          const roots = reasoningRoots(nodeKey, true)
          if (roots.length === 0) setRunning(false)
          else collapse(roots, () => setRunning(false))
        }
      }
    },
    reset: () => {
      targetRunning = false
      cancelCollapses()
      setRunning(false)
    },
    follow: (active: boolean) => {
      if (!active) return
      for (const root of reasoningRoots(nodeKey, true)) {
        const body = root.querySelector<HTMLElement>('[data-open] > div[class*="_thinkBody"]')
        if (body === null) continue
        manageBody(body)
        if (body.dataset.wbReasoningFollow !== '1') continue
        const top = body.scrollHeight
        if (Math.abs(body.scrollHeight - body.scrollTop - body.clientHeight) <= 1) continue
        autoScrollTargets.set(body, Math.max(0, body.scrollHeight - body.clientHeight))
        body.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' })
      }
    },
    dispose: () => {
      cancelCollapses()
      for (const cleanup of bodyCleanups.splice(0)) cleanup()
      listeners.clear()
      choices.clear()
    },
  }
}

function mirrorSingleSlot(slots: HostAny, source: string, target: string): Dispose {
  let current: HostAny = null
  let dispose: Dispose = () => {}
  const reconcile = () => {
    const next = slots.entriesOfSlot(source)[0]
    if (next === current) return
    dispose()
    current = next
    if (next === null || next === undefined) { dispose = () => {}; return }
    const { component, options, children: _children, ...metadata } = next
    dispose = slots.register({ ...options, ...metadata, name: target }, component)
  }
  const unsubscribe = slots.subscribe(source, reconcile)
  reconcile()
  return () => { unsubscribe(); dispose(); current = null }
}

export function installLiveReasoning(slots: HostAny, React: ReactNS): Dispose {
  let officialEntry: HostAny = null
  let Native: HostAny = null
  let teardownReplacement: Dispose = () => {}

  const reconcile = () => {
    const nextEntry = (slots.entries(SLOT) || []).find((entry: HostAny) =>
      entry.options?.key === 'assistant-step' && (entry.options?.priority ?? 0) === 0)
    const nextNative = nextEntry?.component
    if (nextEntry === officialEntry && nextNative === Native) return
    teardownReplacement()
    officialEntry = nextEntry ?? null
    Native = nextNative ?? null
    const renderable = typeof Native === 'function'
      || (Native !== null && typeof Native === 'object' && Native.$$typeof !== undefined)
    if (officialEntry === null || !renderable) { teardownReplacement = () => {}; return }

    function LiveReasoningAssistant(props: AnyProps) {
      const [gate, setGate] = React.useState(() => isEnabled() && liveReasoningEnabled())
      React.useEffect(() => {
        const update = () => setGate(isEnabled() && liveReasoningEnabled())
        gateListeners.add(update)
        return () => { gateListeners.delete(update) }
      }, [])
      const node = props?.node
      const nodeKey = String(node?.key ?? '')
      const running = node?.data?.status === 'running'
      const hasReasoning = Array.isArray(node?.data?.blocks)
        && node.data.blocks.some((block: HostAny) => block?.kind === 'reasoning' && String(block.text || '').trim() !== '')
      const active = gate && hasReasoning && props?.groupPart !== 'response'
      const store = React.useMemo(() => createReasoningStore(nodeKey, running), [nodeKey])
      const nativeRenderSlot = props?.renderSlot
      const renderSlot = React.useCallback((key: string, owner: unknown, options?: unknown) =>
        nativeRenderSlot(CHILD_ALIASES[key] ?? key, owner, options), [nativeRenderSlot])
      const useDisclosure = React.useMemo(() => function useLiveReasoningDisclosure() {
        const id = React.useId()
        React.useSyncExternalStore(store.subscribe, store.getSnapshot)
        const expanded = store.expanded(id)
        return {
          expanded,
          setExpanded: (open: boolean) => store.setChoice(id, open),
          toggle: () => store.toggle(id, expanded),
        }
      }, [store])

      React.useLayoutEffect(() => {
        if (!active) { store.reset(); return }
        store.syncRunning(running)
      }, [active, running, store])
      React.useLayoutEffect(() => { store.follow(active && running) })
      React.useEffect(() => () => store.dispose(), [store])

      return React.createElement(Native, {
        ...props,
        renderSlot,
        ...(active ? { useDisclosure } : {}),
      })
    }

    const disposers: Dispose[] = []
    try {
      disposers.push(slots.register({
        name: SLOT,
        key: 'assistant-step',
        priority: -10,
        locale: officialEntry.locale,
        inject: officialEntry.inject,
        store: officialEntry.store,
        module: officialEntry.module,
        registrant: 'dsh-workbuddy-theme',
        children: {
          [REASONING_ALIAS]: officialEntry.children?.[REASONING_BODY] ?? { kind: 'single', scope: 'session' },
          [IMAGES_ALIAS]: officialEntry.children?.[MESSAGE_IMAGES] ?? { kind: 'single', scope: 'session' },
        },
      }, LiveReasoningAssistant))
      disposers.push(mirrorSingleSlot(slots, REASONING_BODY, REASONING_ALIAS))
      disposers.push(mirrorSingleSlot(slots, MESSAGE_IMAGES, IMAGES_ALIAS))
      teardownReplacement = () => { for (const dispose of disposers.splice(0).reverse()) dispose() }
    } catch (error) {
      for (const dispose of disposers.splice(0).reverse()) dispose()
      teardownReplacement = () => {}
      console.warn('[dsh-workbuddy-theme] 思考过程槽位接管失败，已回落宿主：', error)
    }
  }

  const off = slots.inject(SLOT, () => {
    reconcile()
    const unsubscribe = slots.subscribe(SLOT, reconcile)
    return () => { unsubscribe(); teardownReplacement() }
  })
  return () => { off(); teardownReplacement() }
}
