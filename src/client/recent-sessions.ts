/* ---------------- 最近会话分组 ----------------
 * Dock（导航坞）开启时，在工作区列表上方增加一个原生的「最近会话」分组：
 * 主题把一份成员列表（按 updatedAt 倒序取最新 RECENT_LIMIT 条的可见会话）通过
 * `window.__DSH_WORKSPACE_THEME__.recentSessions(workspaces, list, archivedSessionIds,
 * archivedFilter)` 交给打过主题钩子的宿主 WorkspaceBrowser（见 scripts/patch-workspace-hook.mjs）。
 * 宿主把它当作普通工作区渲染成虚拟分组 `__theme_recent__`，于是折叠、原生会话行、
 * 右键菜单、重命名、状态点全部走宿主自己的实现，主题不接管 slot、不插入 DOM。
 *
 * 这里只负责：算出「哪 10 条、按什么顺序」；把钩子挂到 window 上 / 卸载时摘掉；
 * 维护一个版本号外部 store，让宿主组件在 dock 开关、会话列表、会话状态变化时重渲染
 * （宿主组件靠它重新读取 document 上的 `data-dsh-wb-nav` 决定是否插入分组）。
 * 会话同时留在原工作区，这里不拥有任何成员关系。 */

import { gateListeners, isEnabled } from './runtime.js'
import { navDockEnabled } from './nav-dock.js'
import type { Dispose, HostAny, HostCtx, ReactNS } from './host.js'

declare global {
  interface Window {
    __DSH_WORKSPACE_THEME__?: {
      recentSessions?: RecentSessionsHook
      [key: string]: unknown
    }
    __DSH_RECENT_SYNC__?: RecentSyncStore
  }
}

export const RECENT_LIMIT = 8
export const RECENT_KEY = '__theme_recent__'
/** dock 关或没有可见会话时返回的冻结空结果（引用稳定，避免无谓重算）。 */
const NONE = Object.freeze({ ids: Object.freeze([]) as readonly string[] }) as { ids: readonly string[] }

export type RecentSessionsHook = (
  workspaces: readonly HostAny[],
  list: HostAny,
  archivedSessionIds: readonly string[],
  archivedFilter: string,
) => { ids: readonly string[] }

interface RecentSyncStore {
  version: number
  listeners: Set<() => void>
  subscribe(fn: () => void): Dispose
  getSnapshot(): number
  bump(): void
}

function dockOn(): boolean {
  try {
    return isEnabled() && navDockEnabled()
      && document.documentElement.getAttribute('data-dsh-wb-nav') === 'on'
  } catch { return false }
}

/** 当前主视图会话：与宿主 currentRowSessionId 同口径（折叠沿的父子关系不处理，视图行本身已足够）。 */
function currentRowId(list: HostAny): string | undefined {
  const byId = list?.byId
  if (!byId) return undefined
  for (const row of Object.values(byId) as HostAny[]) {
    if ((row?.retainedBy?.mainView ?? 0) > 0) return String(row.id)
  }
  return undefined
}

/**
 * 可见普通会话里按 updatedAt 倒序取前 limit 条（含 fork；不含子代理/侧会话/非当前空白会话）。
 * 与宿主 sessionVisible 同口径处理 archivedFilter：default 隐藏归档、show 显示归档、only 只列归档
 * （「最近会话」不参与只列归档的场景，返回空）。
 */
export function pickRecentIds(
  list: HostAny,
  archivedSessionIds: readonly string[],
  archivedFilter: string,
  limit = RECENT_LIMIT,
): string[] {
  if (!list || typeof list !== 'object' || !list.byId) return []
  if (archivedFilter === 'only') return []
  const archived = new Set<string>(Array.isArray(archivedSessionIds) ? archivedSessionIds as string[] : [])
  const current = currentRowId(list)
  const ids: string[] = Array.isArray(list.ids) ? list.ids as string[] : Object.keys(list.byId)
  const rows: { id: string; updatedAt: number }[] = []
  for (const id of ids) {
    const row = list.byId[id]
    if (!row) continue
    if (row.origin === 'subagent' || row.origin === 'side') continue
    if (row.blank === true) continue
    if (archivedFilter !== 'show' && archived.has(id)) continue
    if (typeof row.updatedAt !== 'number' || !Number.isFinite(row.updatedAt)) continue
    rows.push({ id, updatedAt: row.updatedAt })
  }
  rows.sort((a, b) => (a.updatedAt !== b.updatedAt ? b.updatedAt - a.updatedAt : a.id < b.id ? -1 : 1))
  return rows.slice(0, limit).map((row) => row.id)
}

function makeSyncStore(): RecentSyncStore {
  const listeners = new Set<() => void>()
  const store: RecentSyncStore = {
    version: 0,
    listeners,
    subscribe(fn) {
      listeners.add(fn)
      return () => { listeners.delete(fn) }
    },
    getSnapshot() { return store.version },
    bump() {
      store.version += 1
      for (const fn of listeners) { try { fn() } catch { /* 单个订阅方出错不影响其他 */ } }
    },
  }
  return store
}

export function installRecentSessions(ctx: HostCtx, React: ReactNS | null | undefined): Dispose {
  void ctx
  void React
  const store = makeSyncStore()
  let subscriptions: Dispose[] = []
  let queued = false

  const hook: RecentSessionsHook = (_workspaces, list, archivedSessionIds, archivedFilter) => {
    if (!dockOn()) return NONE
    const ids = pickRecentIds(list, archivedSessionIds, archivedFilter)
    return ids.length === 0 ? NONE : { ids }
  }

  /** 合并同一轮里的多次数据变化，只通知宿主一次。 */
  const scheduleBump = () => {
    if (queued) return
    queued = true
    queueMicrotask(() => {
      queued = false
      store.bump()
    })
  }

  const publish = () => {
    try {
      const host = window as HostAny
      const previous = host.__DSH_WORKSPACE_THEME__
      const next = previous !== null && typeof previous === 'object' ? previous : {}
      next.recentSessions = hook
      host.__DSH_WORKSPACE_THEME__ = next
      host.__DSH_RECENT_SYNC__ = store
    } catch { /* 忽略 */ }
  }

  const unsubscribe = (svc: HostAny, path: string[]) => {
    try {
      if (svc === null || svc === undefined) return
      let cur: HostAny = svc
      for (const seg of path) cur = cur?.[seg]
      if (cur && typeof cur.subscribe === 'function') {
        const off = cur.subscribe(scheduleBump)
        if (typeof off === 'function') subscriptions.push(off)
      }
    } catch { /* 忽略 */ }
  }

  const onGate = () => {
    // dock / 主题开关变化：属性已由 nav-dock 的 gate 写好，立刻通知宿主重渲染。
    if (isEnabled() && navDockEnabled()) publish()
    scheduleBump()
  }
  gateListeners.add(onGate)
  publish()
  unsubscribe(ctx.get('sessions'), ['list'])
  unsubscribe(ctx.get('workspaces'), ['list'])
  unsubscribe(ctx.get('uiSession:sessionStatus'), [])
  unsubscribe(ctx.get('uiSession'), ['sessionStatus'])

  return () => {
    gateListeners.delete(onGate)
    for (const off of subscriptions.splice(0)) { try { off() } catch { /* 忽略 */ } }
    try {
      const host = window as HostAny
      const obj = host.__DSH_WORKSPACE_THEME__
      if (obj !== null && typeof obj === 'object' && obj.recentSessions === hook) {
        delete obj.recentSessions
        if (Object.keys(obj).length === 0) delete host.__DSH_WORKSPACE_THEME__
      }
      if (host.__DSH_RECENT_SYNC__ === store) delete host.__DSH_RECENT_SYNC__
    } catch { /* 忽略 */ }
  }
}
