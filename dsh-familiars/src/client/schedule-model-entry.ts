import { openModelDefaultDialog } from './workspace-model-menu.js'

type TaskRecord = { id: string; name?: string; prompt?: string }

function taskRecord(row: HTMLElement): TaskRecord | null {
  let fiber: Record<string, unknown> | null = null
  for (const key of Object.getOwnPropertyNames(row)) {
    if (key.startsWith('__reactFiber$')) { fiber = (row as unknown as Record<string, unknown>)[key] as Record<string, unknown>; break }
  }
  let current = fiber
  for (let depth = 0; current !== null && depth < 16; depth += 1) {
    const props = current.memoizedProps as Record<string, unknown> | null
    const record = props !== null && typeof props === 'object' ? props.record : null
    if (record !== null && typeof record === 'object') {
      const candidate = record as Record<string, unknown>
      if (typeof candidate.id === 'string' && candidate.id !== '') {
        return {
          id: candidate.id,
          ...(typeof candidate.name === 'string' ? { name: candidate.name } : {}),
          ...(typeof candidate.prompt === 'string' ? { prompt: candidate.prompt } : {}),
        }
      }
    }
    current = current.return as Record<string, unknown> | null
  }
  return null
}

function addButton(row: HTMLElement, record: TaskRecord): void {
  const item = row.parentElement
  if (item === null) return
  let button = item.querySelector<HTMLButtonElement>(':scope > .dsh-wb-schedule-model-card-button')
  if (button === null) {
    button = document.createElement('button')
    button.type = 'button'
    button.className = 'dsh-wb-schedule-model-card-button'
    button.innerHTML = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><ellipse cx="7" cy="4" rx="5.5" ry="2"></ellipse><path d="M1.5 4v8c0 1.1 2.5 2 5.5 2h1M12.5 4v4M1.5 8c0 1.1 2.5 2 5.5 2h1"></path></svg>'
    button.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()
      const current = taskRecord(row)
      if (current === null) return
      openModelDefaultDialog({ scope: 'schedule', id: current.id, displayTitle: current.name || '自动化任务' })
    })
    item.appendChild(button)
  }
  const label = record.name || '自动化任务'
  button.title = '设置「' + label + '」的默认模型'
  button.setAttribute('aria-label', '设置自动化任务「' + label + '」的默认模型')
}

/** 每张自动化任务卡片就地提供模型按钮，复用工作区模型选择弹窗。 */
export function installScheduleModelEntry(): () => void {
  let disposed = false
  let observer: MutationObserver | null = null
  let frame = 0
  const pageSelector = 'section[data-testid="task-manager-page"]'
  const rowSelector = 'button.olCj9W_row'
  const sync = () => {
    frame = 0
    if (disposed) return
    const page = document.querySelector<HTMLElement>(pageSelector)
    if (page === null) {
      document.querySelectorAll('.dsh-wb-schedule-model-card-button').forEach((button) => button.remove())
      return
    }
    for (const row of page.querySelectorAll<HTMLElement>(rowSelector)) {
      const record = taskRecord(row)
      if (record !== null) addButton(row, record)
    }
  }
  const scheduleSync = () => {
    if (frame !== 0 || disposed) return
    frame = requestAnimationFrame(sync)
  }
  observer = new MutationObserver(scheduleSync)
  observer.observe(document.body, { childList: true, subtree: true })
  sync()
  return () => {
    disposed = true
    observer?.disconnect()
    if (frame !== 0) cancelAnimationFrame(frame)
    document.querySelectorAll('.dsh-wb-schedule-model-card-button').forEach((button) => button.remove())
  }
}
