#!/usr/bin/env node
/**
 * patch-workspace-hook.mjs — 给宿主 ui-workspace 的 client bundle 打「最近会话」分组钩子。
 *
 * 宿主把 ui-workspace 的 lib/client.js 作为普通字符串 bundle 加载（没有源码 map），
 * 主题无法从外部替换 WorkspaceBrowser，所以这里直接在 bundle 文本上做 5 处最小改动：
 *   1. orderedWorkspaces：dock 开且 `window.__DSH_WORKSPACE_THEME__.recentSessions` 存在时，
 *      把主题给的最近会话挂成虚拟工作区 `__theme_recent__`（cwd/createdAt 为空 →
 *      无 hover 卡、无工作区菜单、无新建按钮），插在工作区列表最前面。
 *   2. SessionTree 的 expandedGroups：虚拟分组默认展开（宿主组扩展状态会被
 *      retainAccountKeys 清掉，不能依赖存储值）。
 *   3. parents 的 keysByPath / 映射：虚拟工作区不参与「按目录嵌套」。
 *   4. retainAccountKeys：保留 `__theme_recent__` 的展开状态，折叠可记住。
 *   5. SessionTree 的「当前会话所在组」：如果当前会话在虚拟分组里，用真实工作区
 *      判断高亮/自动展开，避免把真实工作区的高亮吞掉。
 * 另外 WorkspaceBrowser 用 useSyncExternalStore 订阅主题的 `__DSH_RECENT_SYNC__`
 * 版本号，这样 dock 开关/会话列表变化时它会重渲染并重新读 `data-dsh-wb-nav`。
 *
 * 用法：node scripts/patch-workspace-hook.mjs <orig-client.js> <out-client.js>
 * 幂等：已打过（含同名标记）则直接跳过并退出 0。
 */
import fs from 'node:fs'

const ORIG_MARK = '/* dsh-workbuddy-theme:recent-hook v2 */'

function repOnce(s, needle, replacement, label) {
  const i = s.indexOf(needle)
  if (i < 0) throw new Error(`anchor missing: ${label}`)
  if (s.indexOf(needle, i + 1) >= 0) throw new Error(`anchor ambiguous: ${label}`)
  return s.slice(0, i) + replacement + s.slice(i + needle.length)
}

export function patchWorkspaceBundle(source) {
  let s = source
  if (s.includes(ORIG_MARK)) return { text: s, changed: false }

  // ---- 1) themeRecentWorkspace：独立「最近会话」区块的数据（不进工作区树） ----
  const memoStart = 'const orderedWorkspaces=(0,react.useMemo)(()=>workspaces.map(workspace=>{'
  const i = s.indexOf(memoStart)
  if (i < 0) throw new Error('orderedWorkspaces anchor missing')
  const tail = ',workspaces]);'
  const j = s.indexOf(tail, i)
  if (j < 0) throw new Error('orderedWorkspaces tail missing')
  const origMemo = s.slice(i, j + tail.length)
  const newMemo = [
    ORIG_MARK,
    'const THEME_RECENT_KEY=`__theme_recent__`;',
    'const __themeRecentSyncStore=globalThis.__DSH_RECENT_SYNC__||null;',
    'const __themeRecentVer=(0,react.useSyncExternalStore)(__themeRecentSyncStore?__themeRecentSyncStore.subscribe:()=>()=>{},__themeRecentSyncStore?__themeRecentSyncStore.getSnapshot:()=>0);',
    'const themeRecentOn=(()=>{try{return typeof document!==`undefined`&&document.documentElement.getAttribute(`data-dsh-wb-nav`)===`on`}catch(e){return false}})();',
    'const themeRecentWorkspace=(0,react.useMemo)(()=>{',
    'if(!themeRecentOn)return null;',
    'let custom=null;try{const h=globalThis.__DSH_WORKSPACE_THEME__;if(h&&typeof h.recentSessions===`function`)custom=h.recentSessions(workspaces,list,archivedSessionIds,archivedFilter)}catch(e){}',
    'if(!custom||!Array.isArray(custom.ids)||custom.ids.length===0)return null;',
    'const visibleRecent=custom.ids.filter(id=>{const row=list.byId[id];if(row===void 0)return false;if(archivedFilter===`only`)return false;if(archivedFilter!==`show`&&archivedSessionIds.includes(id))return false;return true});',
    'if(visibleRecent.length===0)return null;',
    'return{workspaceId:THEME_RECENT_KEY,title:`最近会话`,path:void 0,createdAt:void 0,sessionIds:orderByRecency(visibleRecent,list.byId)};',
    '},[list.byId,workspaces,archivedSessionIds,archivedFilter,themeRecentOn,__themeRecentVer]);',
    origMemo,
  ].join('')
  s = s.slice(0, i) + newMemo + s.slice(j + tail.length)

  // ---- 1b) 侧栏根部、「工作区」标题上方：独立 SessionTree 实例渲染最近会话 ----
  s = repOnce(
    s,
    'clsx(WorkspaceBrowser_module_css_default.root,!wide&&WorkspaceBrowser_module_css_default.rail),children:[',
    'clsx(WorkspaceBrowser_module_css_default.root,!wide&&WorkspaceBrowser_module_css_default.rail),children:[wide&&normalizedQuery===``&&groupBy!==`flat`&&themeRecentWorkspace&&(0,react_jsx_runtime.jsx)(SessionTree,{useSessionAccess,useWorkspaceAccess,usePanelInfo,list,shortcuts,useSessionStatus,onSessionRenameRequest:requestSessionRename,renderSlot,renderFactorySlot,useContextMenu,useContextMenuOpener,workspaces:[themeRecentWorkspace],ungroupedSessionIds:[],workspaceReady,nestWorkspaces:false,animationResetKey:`recent`,groupExpansion,setGroupExpanded:actions.setGroupExpanded,setSessionOrder:saveSessionOrder,rowState,onLeaveArchivedOnly:leaveArchivedOnly,startSession,open:guardedOpen,insertWorkspaceBefore,revealSessionId,onSessionRevealed:acknowledgeSessionReveal,home,t}),',
    'root recent section',
  )

  // ---- 1c) 独立实例不渲染「未分组」空组 ----
  s = repOnce(
    s,
    'const groups=(0,react.useMemo)(()=>deriveGroups(list,workspaces,rowState,statuses,{expandedGroups,ungroupedOrder:ungroupedSessionIds}),[list,workspaces,rowState,statuses,expandedGroups,ungroupedSessionIds]);',
    'const groups=(0,react.useMemo)(()=>{const all=deriveGroups(list,workspaces,rowState,statuses,{expandedGroups,ungroupedOrder:ungroupedSessionIds});return workspaces.length===1&&workspaces[0].workspaceId===`__theme_recent__`?all.filter(g=>g.key!==``):all},[list,workspaces,rowState,statuses,expandedGroups,ungroupedSessionIds]);',
    'groups ungrouped filter',
  )

  // ---- 2) expandedGroups：虚拟分组默认展开 ----
  s = repOnce(
    s,
    'const expandedGroups=(0,react.useMemo)(()=>{const ancestorKeys=new Set(parents.values());return[...workspaces.map(workspace=>workspace.workspaceId),``].filter(key=>groupExpansion[key]??ancestorKeys.has(key))},[groupExpansion,parents,workspaces]);',
    'const expandedGroups=(0,react.useMemo)(()=>{const ancestorKeys=new Set(parents.values());return[...workspaces.map(workspace=>workspace.workspaceId),``].filter(key=>key===`__theme_recent__`?(Object.hasOwn(groupExpansion,key)?groupExpansion[key]:true):(groupExpansion[key]??ancestorKeys.has(key)))},[groupExpansion,parents,workspaces]);',
    'expandedGroups',
  )

  // ---- 3) parents：虚拟工作区不参与目录嵌套 ----
  s = repOnce(
    s,
    'const keysByPath=new Map(workspaces.map(workspace=>[workspace.path,workspace.workspaceId]));',
    'const keysByPath=new Map(workspaces.filter(workspace=>workspace.workspaceId!==`__theme_recent__`).map(workspace=>[workspace.path,workspace.workspaceId]));',
    'keysByPath',
  )
  s = repOnce(
    s,
    'const paths=[...keysByPath.keys()];return new Map(workspaces.map(workspace=>{const path=owningParentFolder(workspace.path,paths);return[workspace.workspaceId,path===void 0?void 0:keysByPath.get(path)]}))',
    'const paths=[...keysByPath.keys()];return new Map(workspaces.map(workspace=>{if(workspace.workspaceId===`__theme_recent__`)return[workspace.workspaceId,void 0];const path=owningParentFolder(workspace.path,paths);return[workspace.workspaceId,path===void 0?void 0:keysByPath.get(path)]}))',
    'parents map',
  )

  // ---- 4) retainAccountKeys：保留虚拟分组折叠状态 ----
  s = repOnce(
    s,
    'actions.retainAccountKeys([``,FLAT_SESSION_ORDER_KEY,...workspaces.map(workspace=>workspace.workspaceId)])',
    'actions.retainAccountKeys([``,FLAT_SESSION_ORDER_KEY,...workspaces.map(workspace=>workspace.workspaceId),`__theme_recent__`])',
    'retainAccountKeys',
  )

  // ---- 5) currentGroup：当前会话在虚拟分组时用真实工作区判定 ----
  s = repOnce(
    s,
    'const currentGroup=current===void 0||!workspaceReady?void 0:owningGroupKey(workspaces,current);',
    'const currentGroup=current===void 0||!workspaceReady?void 0:owningGroupKey(workspaces.filter(workspace=>workspace.workspaceId!==`__theme_recent__`),current);',
    'currentGroup',
  )

  // ---- 6) WorkspaceBrowser：订阅主题版本号（dock 切换/数据变化时重渲染） ----
  s = repOnce(
    s,
    'const home=useHostInfo(info=>info.home);const searchRetryMs=useSearchRetryMs(ms=>ms);',
    'const __dshThemeRecentSync=(typeof window!==`undefined`&&window.__DSH_RECENT_SYNC__)||null;(0,react.useSyncExternalStore)(__dshThemeRecentSync?__dshThemeRecentSync.subscribe:()=>()=>{},__dshThemeRecentSync?__dshThemeRecentSync.getSnapshot:()=>0);const home=useHostInfo(info=>info.home);const searchRetryMs=useSearchRetryMs(ms=>ms);',
    'useHostInfo home anchor',
  )

  return { text: s, changed: true }
}

const invokedDirectly = process.argv[1] !== undefined
  && fs.existsSync(process.argv[1])
  && fs.realpathSync(process.argv[1]) === fs.realpathSync(new URL(import.meta.url))
if (invokedDirectly) {
  const [, , src, out] = process.argv
  if (!src || !out) {
    console.error('用法: node scripts/patch-workspace-hook.mjs <orig-client.js> <out-client.js>')
    process.exit(2)
  }
  const original = fs.readFileSync(src, 'utf8')
  const { text, changed } = patchWorkspaceBundle(original)
  fs.writeFileSync(out, text)
  console.log(changed
    ? `patched: ${out} (${original.length} -> ${text.length} chars)`
    : `already patched: ${out} (unchanged)`)
}
