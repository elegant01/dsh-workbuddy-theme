import { gateListeners, isEnabled } from './runtime.js'
import { noWorkspaceEnabled } from './gates.js'
import type { Dispose, HostAny, HostCtx, ReactNS } from './host.js'

const NO_WORKSPACE_ID = '__dsh_workbuddy_no_workspace__'
const API_BASE = '/dsh-workbuddy-theme/standalone'
const PICKER_SLOT = 'conversation.hero.workspace'
const COMPOSER_SLOT = 'conversation.composer.bar'
const WRAPPED = Symbol.for('dsh-workbuddy-theme:no-workspace-wrapped')

function localized(zh: string, en: string): string {
  try { return (document.documentElement.lang || navigator.language).toLowerCase().startsWith('zh') ? zh : en } catch { return en }
}

async function post(path: string, body: Record<string, unknown> = {}): Promise<HostAny> {
  const response = await fetch(API_BASE + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-dsh-workbuddy': 'dsh' },
    body: JSON.stringify(body),
  })
  const result = await response.json()
  if (!response.ok || result?.ok !== true) throw new Error(result?.error?.message || `HTTP ${response.status}`)
  return result
}

export function installNoWorkspacePicker(ctx: HostCtx, React: ReactNS): Dispose {
  const navigation = ctx.get('uiWorkspace') as HostAny
  const sessions = ctx.get('sessions') as HostAny
  const workspaces = ctx.get('workspaces') as HostAny
  const slots = ctx.get('slots') as HostAny
  const restorers = new Map<HostAny, Dispose>()
  const subscriptions: Dispose[] = []
  const optionCreations = new Map<string, Promise<void>>()
  const snapshots = new WeakMap<object, HostAny>()
  let active = false
  let standaloneCreation: Promise<void> | null = null
  let expandPending = false
  let expandLastAt = 0
  let restoreNavigation: Dispose | undefined
  let workspaceSelection: HostAny = null
  let chipObserver: MutationObserver | undefined
  let chipSyncQueued = false

  // 宿主只会用「真实工作区」列表去解析输入框上方那枚胶囊的标题，我们这个虚拟的
  // 「无工作区」选项不在它的 store 里，所以选中后胶囊只会退回占位文案。
  // 这里记下由本主题创建的独立会话，再把这枚胶囊的文案接管成「无工作区」。
  const STANDALONE_KEY = 'dsh.workbuddy.standalone.sessions'
  const CHIP_PLACEHOLDER = () => localized('选择工作区', 'Select workspace')
  const CHIP_LABEL = () => localized('无工作区', 'No Workspace')

  function rememberStandalone(sessionId: string | undefined): void {
    if (typeof sessionId !== 'string' || sessionId === '') return
    try {
      const list: string[] = JSON.parse(window.localStorage.getItem(STANDALONE_KEY) ?? '[]')
      if (list.includes(sessionId)) return
      list.push(sessionId)
      window.localStorage.setItem(STANDALONE_KEY, JSON.stringify(list.slice(-200)))
    } catch {
      // 隐私模式等场景下没有 localStorage，直接跳过
    }
  }

  function isStandalone(sessionId: string | undefined): boolean {
    if (typeof sessionId !== 'string' || sessionId === '') return false
    try {
      const list: string[] = JSON.parse(window.localStorage.getItem(STANDALONE_KEY) ?? '[]')
      if (list.includes(sessionId)) return true
    } catch {
      // 忽略
    }
    // 兜底：没有挂在任何真实工作区下的会话，也正是宿主丢进「未分组」的那批。
    const items = workspaces.list.getSnapshot()?.items
    if (!Array.isArray(items)) return false
    return !items.some((item: HostAny) => item?.workspaceId !== NO_WORKSPACE_ID
      && Array.isArray(item?.sessionIds) && item.sessionIds.includes(sessionId))
  }

  // React 每次重渲染都会把胶囊文案写回占位，所以这里做幂等覆盖 + MutationObserver 兜底。
  function syncChipLabel(): void {
    const sessionId = currentSessionId()
    const standalone = isStandalone(sessionId)
    if (standalone) document.documentElement.setAttribute('data-dsh-wb-standalone', 'on')
    else document.documentElement.removeAttribute('data-dsh-wb-standalone')
    if (!standalone) return
    const placeholder = CHIP_PLACEHOLDER()
    const label = CHIP_LABEL()
    for (const element of Array.from(document.querySelectorAll('button'))) {
      const className = typeof element.className === 'string' ? element.className : ''
      if (!/(^|[^a-zA-Z0-9_-])[A-Za-z0-9]*_workspace([^a-zA-Z0-9_-]|$)/.test(className)) continue
      const text = (element.textContent ?? '').trim()
      if (text !== placeholder && element.getAttribute('aria-label') !== placeholder) continue
      // 只改文字节点，保留按钮里的图标
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      let node = walker.nextNode()
      while (node !== null) {
        if ((node.nodeValue ?? '').trim() === placeholder) node.nodeValue = label
        node = walker.nextNode()
      }
      if (element.getAttribute('aria-label') === placeholder) element.setAttribute('aria-label', label)
    }
  }

  function queueChipSync(): void {
    if (chipSyncQueued) return
    chipSyncQueued = true
    requestAnimationFrame(() => {
      chipSyncQueued = false
      syncChipLabel()
    })
  }

  function currentSessionId(): string | undefined {
    const snapshot = sessions.list.getSnapshot()
    return Object.keys(snapshot.byId || {}).find((id) => (snapshot.byId[id]?.retainedBy?.mainView || 0) > 0)
  }

  function notifyError(error: unknown): void {
    const message = localized('无工作区会话操作失败：', 'No-workspace operation failed: ') + (error instanceof Error ? error.message : String(error))
    if (typeof navigation?.notify === 'function') navigation.notify({ kind: 'createFailed', message })
    console.error('[dsh-workbuddy-theme] no-workspace operation failed', error)
  }

  function reusableBlank(currentOnly: boolean, preset?: string): string | undefined {
    const sessionSnapshot = sessions.list.getSnapshot()
    const workspaceSnapshot = workspaces.list.getSnapshot()
    const attached = new Set((workspaceSnapshot.items || []).flatMap((item: HostAny) => item.sessionIds || []))
    const archived = new Set(workspaceSnapshot.archivedSessionIds || [])
    const current = currentSessionId()
    const candidates = currentOnly ? [current] : [current, ...(sessionSnapshot.ids || []).filter((id: string) => id !== current)]
    return candidates.find((id): id is string => {
      const summary = id ? sessionSnapshot.byId[id] : null
      const listedPreset = summary?.projectionValues?.agentPreset
      return Boolean(summary?.blank && !summary.origin && !attached.has(id) && !archived.has(id)
        && (preset === undefined || typeof listedPreset !== 'string' || listedPreset === preset))
    })
  }

  async function waitForWorkspaceSelection(): Promise<void> {
    while (active && workspaceSelection) await workspaceSelection.promise
  }

  // 侧栏「未分组」分组的 key 是空串。宿主只在「点分组头的 + 新建」时才 setGroupExpanded(key,true)，
  // 用代码建会话不会触发，新会话就躺在折叠的分组里看不见 —— 这里补上手工展开。
  function expandUngrouped(): void {
    // 「未分组」分组的 key 是空串；用宿主的 view store 直接置为展开。
    // 侧栏要等会话列表刷新后才重渲染，所以补两次（setGroupExpanded 是幂等写，重复调用无害）。
    const apply = () => {
      try {
        const view = (ctx.get('uiWorkspace') as HostAny)?.view
        if (typeof view?.setGroupExpanded === 'function') view.setGroupExpanded('', true)
      } catch {
        // 宿主没有该动作时静默跳过
      }
    }
    setTimeout(apply, 250)
    setTimeout(apply, 900)
  }

  function openPrepared(sessionId: string, options?: HostAny): void {
    expandUngrouped()
    const initialize = options && (options.prompt !== undefined
      || (options.whenDraftExists ?? (options.clearPreviousDraft === true ? 'replace' : 'keep')) === 'replace')
    if (!initialize) {
      navigation.openSession(sessionId)
      return
    }
    const reference = sessions.retain(sessionId, { source: 'controllerOperation' })
    try {
      const input = ctx.get('conversation') as HostAny
      if (typeof input?.input?.requestDraftInitialization !== 'function'
        || input.input.requestDraftInitialization(reference.binding, {
          prompt: options.prompt,
          clearPreviousDraft: options.clearPreviousDraft,
          ...(options.whenDraftExists === undefined ? {} : { whenDraftExists: options.whenDraftExists }),
        }) === 'blocked') {
        throw new Error(localized('暂时无法填入草稿，请稍后重试', 'Could not fill the draft right now.'))
      }
      navigation.openSession(sessionId)
    } finally {
      reference.release()
    }
  }

  function openStandalone(options?: HostAny): Promise<void> {
    const task = (async () => {
      await waitForWorkspaceSelection()
      if (!active) return
      const preset = options?.agentPreset
      const reusable = options !== undefined && reusableBlank(preset !== undefined, preset)
      if (reusable) {
        openPrepared(reusable, options)
        return
      }
      const body: Record<string, unknown> = preset === undefined ? {} : { agentPreset: preset }
      const result = await post('/create', body)
      if (!active) return
      rememberStandalone(result.sessionId)
      openPrepared(result.sessionId, options)
    })().catch(notifyError)
    return task
  }

  function startStandalone(options?: HostAny): Promise<void> {
    if (options !== undefined) {
      const key = JSON.stringify([options.agentPreset, options.prompt, options.clearPreviousDraft, options.whenDraftExists])
      const existing = optionCreations.get(key)
      if (existing) return existing
      const task = openStandalone(options).finally(() => { optionCreations.delete(key) })
      optionCreations.set(key, task)
      return task
    }
    if (!standaloneCreation) {
      standaloneCreation = openStandalone().finally(() => { standaloneCreation = null })
    }
    return standaloneCreation
  }

  async function selectNoWorkspace(props: HostAny): Promise<void> {
    try {
      props.onClose?.()
      await waitForWorkspaceSelection()
      if (!active) return
      const current = currentSessionId()
      if (!current) {
        await startStandalone()
        return
      }
      await post('/detach', { sessionId: current })
      rememberStandalone(current)
      if (active) { expandUngrouped(); navigation.openSession(current) }
    } catch (error) {
      notifyError(error)
    }
  }

  function trackWorkspaceSelection(workspaceId: string): (error?: unknown) => void {
    if (!active) return () => {}
    workspaceSelection?.finish()
    const disposers: Dispose[] = []
    let resolve: () => void = () => {}
    let reject: (error: unknown) => void = () => {}
    let timer: ReturnType<typeof setTimeout>
    const transition: HostAny = {
      promise: new Promise<void>((yes, no) => { resolve = yes; reject = no }),
      finish: () => {},
    }
    workspaceSelection = transition
    const finish = (error?: unknown) => {
      if (workspaceSelection !== transition) return
      workspaceSelection = null
      clearTimeout(timer)
      for (const dispose of disposers.splice(0)) dispose()
      if (error) reject(error)
      else resolve()
    }
    transition.finish = finish
    transition.promise.catch(() => {})
    const check = () => {
      const current = currentSessionId()
      const destination = workspaces.list.getSnapshot().items.find((item: HostAny) => item.workspaceId === workspaceId)
      if (current && destination?.sessionIds?.includes(current)) finish()
    }
    timer = setTimeout(() => finish(new Error('工作区切换未完成，请重新选择')), 15000)
    disposers.push(sessions.list.subscribe(check), workspaces.list.subscribe(check))
    check()
    return finish
  }

  function withNoWorkspace(snapshot: HostAny): HostAny {
    if (!snapshot || typeof snapshot !== 'object') return snapshot
    const title = localized('无工作区', 'No Workspace')
    const cached = snapshots.get(snapshot)
    if (cached && cached.items[0]?.title === title) return cached
    const next = {
      ...snapshot,
      items: [
        { workspaceId: NO_WORKSPACE_ID, title, path: '', sessionIds: [] },
        ...(snapshot.items || []).filter((item: HostAny) => item?.workspaceId !== NO_WORKSPACE_ID),
      ],
    }
    snapshots.set(snapshot, next)
    return next
  }

  function wrapPicker(entry: HostAny): Dispose {
    const NativePicker = entry.component
    if (entry[WRAPPED] === 'picker') return () => {}
    function NoWorkspacePicker(props: HostAny) {
      const nativeUseWorkspaces = props.useWorkspaces
      const nativeOnPick = props.onPick
      function useWorkspaces(selector: (snapshot: HostAny) => unknown, equality?: unknown) {
        return nativeUseWorkspaces((snapshot: HostAny) => selector(withNoWorkspace(snapshot)), equality)
      }
      // 「无工作区」只在这两件事成立时才默认高亮：当前根本没有会话，
      // 或者当前会话不属于任何真实工作区。否则会话已绑了工作区却被标成「无工作区」，
      // 菜单上就会一直挂着错误的勾（用户报过）。
      const current = currentSessionId()
      const bound = current !== undefined
        && (workspaces.list.getSnapshot()?.items ?? []).some((item: HostAny) => item?.workspaceId !== NO_WORKSPACE_ID
          && Array.isArray(item?.sessionIds) && item.sessionIds.includes(current))
      return React.createElement(NativePicker, {
        ...props,
        useWorkspaces: useWorkspaces,
        selectedId: props.selectedId ?? (bound ? undefined : NO_WORKSPACE_ID),
        onPick: (workspaceId: string) => {
          if (workspaceId === NO_WORKSPACE_ID) return selectNoWorkspace(props)
          const finish = trackWorkspaceSelection(workspaceId)
          try { return nativeOnPick(workspaceId) } catch (error) {
            finish(error)
            throw error
          }
        },
      })
    }
    NoWorkspacePicker.displayName = `NoWorkspacePicker(${NativePicker.displayName || NativePicker.name || 'Native'})`
    entry.component = NoWorkspacePicker
    entry[WRAPPED] = 'picker'
    return () => {
      if (entry.component === NoWorkspacePicker) entry.component = NativePicker
      delete entry[WRAPPED]
    }
  }

  function wrapComposer(entry: HostAny): Dispose {
    const NativeComposer = entry.component
    if (entry[WRAPPED] === 'composer') return () => {}
    // 还没有会话时，宿主不会给 composer 注入 input/keyboard/inputActions，
    // 于是 InputBar 里 live=false、locked 恒为 true —— 光把 disabled 改 false 也救不回来。
    // 唯一可行的做法：用户一碰这个输入框，就先把「无工作区」会话建出来并打开，
    // 界面随即切到带真实会话的 composer，输入、发送、附件全部走宿主原生通路。
    let priming: Promise<void> | null = null
    function primeStandalone(): void {
      if (priming !== null) return
      priming = startStandalone()
      priming.catch(() => {}).then(() => { priming = null })
    }
    function NoWorkspaceComposer(props: HostAny) {
      if (props.disabled !== true || props.occurrence === 'embedded'
        || props.workspacePickerOpen === undefined) {
        return React.createElement(NativeComposer, props)
      }
      // 会话已经存在、只是这张卡还没解析出工作区：宿主注入的 keyboard/inputActions 都是齐的，
      // 解掉 inert 就能直接输入和发送，不需要再建会话。
      if (props.sessionId !== undefined) {
        return React.createElement(NativeComposer, {
          ...props,
          disabled: false,
          workspacePickerOpen: false,
          onRequestWorkspace: undefined,
        })
      }
      return React.createElement('div', {
        style: { display: 'contents' },
        onPointerDownCapture: (event: HostAny) => { event?.preventDefault?.(); event?.stopPropagation?.(); primeStandalone() },
        onKeyDownCapture: (event: HostAny) => { event?.preventDefault?.(); event?.stopPropagation?.(); primeStandalone() },
      }, React.createElement(NativeComposer, {
        ...props,
        disabled: false,
        workspacePickerOpen: false,
        onRequestWorkspace: undefined,
        placeholder: localized('描述你想完成什么', 'Send a message to start chatting...'),
      }))
    }
    NoWorkspaceComposer.displayName = `NoWorkspaceComposer(${NativeComposer.displayName || NativeComposer.name || 'Native'})`
    entry.component = NoWorkspaceComposer
    entry[WRAPPED] = 'composer'
    return () => {
      if (entry.component === NoWorkspaceComposer) entry.component = NativeComposer
      delete entry[WRAPPED]
    }
  }

  function wrapEntry(entry: HostAny, slot: string): void {
    // 宿主注册的组件常常是 memo / forwardRef 对象（typeof 为 'object'），
    // 只认 'function' 会把 composer 这类 entry 整个漏掉——之前就是这样，包装从未生效。
    const component = entry.component
    const renderable = typeof component === 'function'
      || (component !== null && typeof component === 'object' && component.$$typeof !== undefined)
    if (restorers.has(entry) || (entry.options?.priority || 0) !== 0 || !renderable) return
    restorers.set(entry, slot === PICKER_SLOT ? wrapPicker(entry) : wrapComposer(entry))
  }

  function reconcile(): void {
    if (!active) return
    for (const entry of slots.entries(PICKER_SLOT) || []) wrapEntry(entry, PICKER_SLOT)
    for (const entry of slots.entries(COMPOSER_SLOT) || []) wrapEntry(entry, COMPOSER_SLOT)
  }

  function start(): void {
    if (active) return
    active = true
    const original = navigation.startSession
    const descriptor = Object.getOwnPropertyDescriptor(navigation, 'startSession')
    if (typeof original === 'function') {
      const wrapped = function (this: HostAny, workspaceId?: string, options?: HostAny) {
        // Explicit workspace actions (e.g. "Add session" under a sidebar workspace)
        // must keep their target; only unscoped new sessions become no-workspace.
        if (workspaceId !== undefined) return original.call(this, workspaceId, options)
        return startStandalone(options)
      }
      navigation.startSession = wrapped
      restoreNavigation = () => {
        if (Object.getOwnPropertyDescriptor(navigation, 'startSession')?.value !== wrapped) return
        if (descriptor) Object.defineProperty(navigation, 'startSession', descriptor)
        else delete navigation.startSession
      }
    }
    reconcile()
    subscriptions.push(slots.subscribe(PICKER_SLOT, reconcile), slots.subscribe(COMPOSER_SLOT, reconcile))
    // 宿主在「无工作区」状态给 composer 传 disabled:true，使输入框只读、发送键禁用。
    // 发送能力由 session 绑定提供，会话已存在时解除 inert 即可直接输入并发送；
    // 同时用 MutationObserver 兜底宿主晚于本插件重建 slot entry 的情况。
    let scheduled = false
    const schedule = () => {
      if (scheduled || !active) return
      scheduled = true
      setTimeout(() => { scheduled = false; reconcile() }, 0)
    }
    const observer = new MutationObserver(schedule)
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true })
    subscriptions.push(() => observer.disconnect())
    // 侧栏「未分组」分组默认折叠，宿主只在点分组头的「+」时才展开它；
    // 无工作区会话被创建或打开后在这里补一次展开，否则新会话躺在折叠分组里看不见。
    let expandScheduled = false
    const expandIfUngrouped = () => {
      if (expandScheduled || !active) return
      expandScheduled = true
      setTimeout(() => {
        expandScheduled = false
        if (!active) return
        const id = currentSessionId()
        if (id === undefined) return
        const items = workspaces.list.getSnapshot()?.items
        const grouped = Array.isArray(items) && items.some((item: HostAny) =>
          item?.workspaceId !== NO_WORKSPACE_ID
          && Array.isArray(item?.sessionIds) && item.sessionIds.includes(id))
        if (!grouped) expandUngrouped()
      }, 0)
    }
    subscriptions.push(sessions.list.subscribe(expandIfUngrouped), workspaces.list.subscribe(expandIfUngrouped))
    // 输入框上方胶囊的文案：宿主每次重渲染都会写回占位，这里持续覆盖。
    chipObserver = new MutationObserver(queueChipSync)
    chipObserver.observe(document.body, { childList: true, subtree: true, characterData: true })
    subscriptions.push(() => { chipObserver?.disconnect(); chipObserver = undefined })
    subscriptions.push(sessions.list.subscribe(queueChipSync))
    queueChipSync()
  }

  function stop(): void {
    active = false
    restoreNavigation?.()
    restoreNavigation = undefined
    workspaceSelection?.finish()
    for (const unsubscribe of subscriptions.splice(0)) unsubscribe()
    for (const restore of restorers.values()) restore()
    restorers.clear()
  }

  const sync = () => {
    if (isEnabled() && noWorkspaceEnabled()) start()
    else stop()
  }
  gateListeners.add(sync)
  sync()
  return () => {
    gateListeners.delete(sync)
    stop()
  }
}
