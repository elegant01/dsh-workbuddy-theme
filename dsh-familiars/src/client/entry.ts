import { WIDGET_CSS } from './styles.js'

declare const require: (id: string) => unknown
import { applyTurnModelGate, makeTurnModel } from './turn-model.js'
import { applySearchGate, installSearchHooks, makeSearchButton } from './search.js'
import { makeSection } from './settings.js'
import { applyOverviewGate, makeOverviewEntry } from './overview.js'
import { applyEnhanceGate, makeEnhanceButton } from './enhance.js'
import { applyPerchAlwaysGate, applyPetGate, installPetHooks } from './pet-core.js'
import { applyVizGate, installVizObserver } from './inline-viz.js'
import { applyTableToolsGate, installTableToolsObserver } from './table-tools.js'
import { installPetThinkingWatch, syncPetWindow, watchPendingSessions } from './pet-window-glue.js'
import { installYearReportStyle, makeYearReportEntry } from './year-report.js'
import { makePerch } from './perch.js'
import { installEggHooks } from './eggs.js'
import { installBuddyActivity, installBuddyCompletionWatch, makeBuddyPanelSection, makeBuddySectionTrailing, makeBuddySelectionAction, makeBuddyUserAction } from './buddy-slots.js'
import { installModelDefaultErrorWatch } from './model-defaults.js'
import { installWorkspaceModelMenu } from './workspace-model-menu.js'
import { installScheduleModelEntry } from './schedule-model-entry.js'
import { installPetCareSync } from './pet-care.js'
import { installBalanceSync } from './balance.js'
import { applyPetsGate, focusState, setHostCtx, teardown, track } from './runtime.js'
import type { ReactNS, HostCtx, SlotsService } from './host.js'

export let React: ReactNS | null = null
export function configureReact(loader: (id: string) => unknown): void {
  try {
    React = loader('react') as ReactNS
  } catch (error) {
    React = null
    console.info('[dsh-familiars] require("react") 失败，槽位组件跳过：', error)
  }
}

configureReact(require)

export const inject = ['slots', 'contextMenus']
const WIDGET_STYLE_ID = 'dsh-familiars-css'

function installWidgetStyle(): () => void {
  const existing = document.getElementById(WIDGET_STYLE_ID)
  if (existing !== null) existing.remove()
  const tag = document.createElement('style')
  tag.id = WIDGET_STYLE_ID
  tag.textContent = WIDGET_CSS
  document.head.appendChild(tag)
  return () => {
    const node = document.getElementById(WIDGET_STYLE_ID)
    if (node !== null) node.remove()
  }
}

function registerSurfaces(slots: SlotsService, react: ReactNS, note: (msg: string) => void): () => void {
  const offs: Array<() => void> = []
  const attach = (slot: string, spec: Record<string, unknown>, component: unknown) => {
    try {
      offs.push(slots.inject(slot, () => slots.register({ ...spec, name: slot }, component)))
      note('已挂到 ' + slot)
    } catch (error) {
      note('挂 ' + slot + ' 失败：' + String(error && (error as Error).message))
    }
  }
  attach('conversation.chat.turnTail', { id: 'workbuddy-turnmodel', order: 10 }, makeTurnModel(react))
  attach('conversation.session.header.utilities', { id: 'workbuddy-search', order: 12 }, makeSearchButton(react))
  attach('conversation.input.right', { id: 'workbuddy-enhance', order: 10 }, makeEnhanceButton(react))
  attach('conversation.input.right', { id: 'workbuddy-overview-entry', order: 9 }, makeOverviewEntry(react))
  attach('conversation.input.right', { id: 'workbuddy-year-report', order: 8 }, makeYearReportEntry(react))
  attach('conversation.input.dock', { id: 'workbuddy-perch', order: 31 }, makePerch(react))
  attach('conversation.session.panel.section', { id: 'buddy', order: 150, label: () => 'Buddy' }, makeBuddyPanelSection(react))
  attach('conversation.session.panel.section.actions', { key: 'buddy' }, makeBuddySectionTrailing(react))
  attach('conversation.chat.selection-actions', { id: 'buddy-search', order: 30 }, makeBuddySelectionAction(react))
  attach('conversation.chat.user-actions', { id: 'buddy-rewrite', order: 30 }, makeBuddyUserAction(react))
  attach('settings.section', { id: 'familiars', order: 18, label: () => 'Buddy 陪伴精灵' }, makeSection(react))
  return () => { for (const off of offs) { try { off() } catch { /* 忽略 */ } } }
}

export function apply(ctx: HostCtx): () => void {
  teardown()
  setHostCtx(ctx)
  track(installWidgetStyle())
  track(installYearReportStyle())
  applyPetsGate()
  applyTurnModelGate()
  applySearchGate()
  applyOverviewGate()
  applyEnhanceGate()
  applyVizGate()
  applyTableToolsGate()
  applyPetGate()
  applyPerchAlwaysGate()
  track(installSearchHooks())
  track(installVizObserver())
  track(installTableToolsObserver())
  track(installPetHooks())
  track(installPetThinkingWatch())
  installPetCareSync()
  track(installBalanceSync())
  track(installEggHooks())
  track(watchPendingSessions())
  installBuddyActivity(ctx)
  installBuddyCompletionWatch(ctx)
  track(installModelDefaultErrorWatch())
  track(installWorkspaceModelMenu(ctx, React))
  track(installScheduleModelEntry())
  void syncPetWindow()
  window.addEventListener('focus', () => { focusState.lastFocusAt = Date.now() })
  if (document.hasFocus()) focusState.lastFocusAt = Date.now()
  const slots = ctx.get('slots')
  const note = (msg: string) => console.info('[dsh-familiars] ' + msg)
  if (React === null || slots === null || slots === undefined) {
    note('宿主未提供 slots/react，槽位与设置页跳过（门控与样式仍然生效）')
    return teardown
  }
  track(registerSurfaces(slots, React, note))
  return teardown
}
