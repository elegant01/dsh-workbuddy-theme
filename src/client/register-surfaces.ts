import { isEnabled } from './runtime.js'
import { placeholderEnabled } from './gates.js'
import { makePlaceholder, makeTrailing } from './slot-static.js'
import { makeContextCard } from './context-card.js'
import { makeKunAction } from './kun-gif.js'
import { makeSection } from './settings-page.js'
import type { Dispose, ReactNS, SlotsService } from './host.js'

export function registerSurfaces(slots: SlotsService, React: ReactNS, note: (message: string) => void): Dispose {
  const offs: Dispose[] = []
  const attach = (slot: string, spec: Record<string, unknown>, component: unknown): void => {
    try {
      offs.push(slots.inject(slot, () => slots.register({ ...spec, name: slot }, component)))
      note('已挂到 ' + slot)
    } catch (error) {
      note('挂 ' + slot + ' 失败：' + String(error && (error as Error).message))
    }
  }

  if (React !== null && React !== undefined) {
    attach('sidebar.session.row.trailing', { id: 'workbuddy-dot', order: 10 }, makeTrailing(React))
    attach('conversation.composer.dock', { id: 'workbuddy-context-card', order: 3 }, makeContextCard(React))
    attach('conversation.chat.assistant-actions', { id: 'workbuddy-kun', order: 100 }, makeKunAction(React))
    attach('conversation.input.placeholder', {
      select: () => (placeholderEnabled() && isEnabled() ? 'workbuddy-guidance' : null),
    }, makePlaceholder(React))
  }

  attach('settings.section', {
    id: 'workbuddy',
    order: 18,
    label: () => 'WorkBuddy 外观',
  }, makeSection(React))

  return () => { for (const off of offs) { try { off() } catch { /* 忽略 */ } } }
}
