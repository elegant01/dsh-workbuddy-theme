import { enhanceCatalog } from './enhance.js'
import { eggShowLocalToast } from './eggs.js'
import { loadModelDefaults, saveModelDefault } from './model-defaults.js'
import type { ModelDefaultSelection } from './model-defaults.js'
import type { HostAny, HostCtx, ReactNS } from './host.js'

interface WorkspaceMenuTarget {
  workspaceId: string
  path: string
  displayTitle: string
}

export interface ModelDefaultDialogTarget {
  scope: 'workspace' | 'schedule'
  id: string
  displayTitle: string
  path?: string
}

interface ModelCatalogGroup {
  id: string
  name: string
  models: Array<{ id: string; name: string }>
}

let closeActiveDialog: (() => void) | null = null

const WORKSPACE_MODEL_ICON_SRC = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="1">'
  + '<ellipse cx="7" cy="4" rx="5.5" ry="2" stroke="#6b7280"></ellipse>'
  + '<path d="M1.5 4V12C1.5 13.1 4 14 7 14H8.5M12.5 4V8M1.5 8C1.5 9.1 4 10 7 10H8.5" stroke="#6b7280"></path>'
  + '<path d="M12.8936 10.0361L13.2061 10.5566C13.2296 10.5959 13.2651 10.6562 13.3027 10.707C13.3469 10.7666 13.4148 10.8431 13.5195 10.9023C13.6244 10.9617 13.725 10.9801 13.7988 10.9873C13.8619 10.9934 13.9318 10.9932 13.9775 10.9932H14.6162L14.8896 11.4502L14.5947 11.9443C14.5698 11.9859 14.5312 12.0483 14.5029 12.1084C14.4781 12.1611 14.4514 12.2312 14.4395 12.3164L14.4326 12.4072L14.4395 12.4971C14.4514 12.5825 14.4781 12.6532 14.5029 12.7061C14.5312 12.7661 14.5689 12.8287 14.5938 12.8701L14.8896 13.3633L14.6162 13.8213H13.9775C13.9318 13.8213 13.8619 13.821 13.7988 13.8271C13.7433 13.8326 13.6728 13.8442 13.5967 13.875L13.5195 13.9121C13.4148 13.9714 13.3469 14.0478 13.3027 14.1074C13.265 14.1583 13.2296 14.2186 13.2061 14.2578L12.8936 14.7783H12.3115L11.999 14.2578C11.9755 14.2186 11.9401 14.1583 11.9023 14.1074C11.8693 14.0628 11.823 14.0083 11.7578 13.959L11.6855 13.9121L11.6074 13.875C11.5316 13.8445 11.4615 13.8325 11.4062 13.8271C11.3432 13.821 11.2733 13.8213 11.2275 13.8213H10.5889L10.3135 13.3633L10.6104 12.8701C10.6352 12.8287 10.6739 12.7661 10.7021 12.7061C10.7352 12.6357 10.7724 12.534 10.7725 12.4072C10.7724 12.2804 10.7352 12.1788 10.7021 12.1084C10.6739 12.0483 10.6353 11.9859 10.6104 11.9443L10.3135 11.4502L10.5889 10.9932H11.2275C11.2733 10.9932 11.3432 10.9934 11.4062 10.9873C11.4801 10.9801 11.5808 10.9616 11.6855 10.9023C11.7903 10.843 11.8582 10.7666 11.9023 10.707C11.94 10.6562 11.9755 10.5959 11.999 10.5566L12.3115 10.0361H12.8936Z" stroke="#6b7280" stroke-miterlimit="10"></path></svg>',
)

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function spriteIcon(id: string, size: number): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('data-icon', id)
  svg.setAttribute('aria-hidden', 'true')
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use')
  use.setAttribute('href', '#' + id)
  svg.appendChild(use)
  return svg
}

function makeWorkspaceModelIcon(React: ReactNS) {
  return function WorkspaceModelIcon(props: { size?: number }) {
    const size = typeof props.size === 'number' ? props.size : 16
    return React.createElement('img', {
      src: WORKSPACE_MODEL_ICON_SRC,
      width: size,
      height: size,
      alt: '',
      'data-icon': 'dsw-icon-data-outline-regular',
      'aria-hidden': 'true',
    })
  }
}

function selectionFromValue(value: string): ModelDefaultSelection | null {
  const slash = value.indexOf('/')
  if (value === '' || slash <= 0 || slash === value.length - 1) return null
  return { provider: value.slice(0, slash), model: value.slice(slash + 1) }
}

function selectionValue(selection: ModelDefaultSelection | null): string {
  return selection === null ? '' : selection.provider + '/' + selection.model
}

function fuzzyMatch(query: string, text: string): boolean {
  const normalized = query.trim().toLocaleLowerCase()
  if (normalized === '') return true
  const candidate = text.toLocaleLowerCase()
  let at = 0
  for (const char of normalized) {
    at = candidate.indexOf(char, at)
    if (at < 0) return false
    at += 1
  }
  return true
}

export function openModelDefaultDialog(target: ModelDefaultDialogTarget): void {
  closeActiveDialog?.()
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const overlay = element('div', 'dsh-wb-model-default-overlay')
  const panel = element('div', 'dsh-wb-model-default-dialog')
  panel.setAttribute('role', 'dialog')
  panel.setAttribute('aria-modal', 'true')
  panel.setAttribute('aria-labelledby', 'dsh-wb-model-default-title')
  const title = element('div', 'dsh-wb-model-default-title', '选择默认模型')
  title.id = 'dsh-wb-model-default-title'
  const subtitle = element('div', 'dsh-wb-model-default-subtitle', target.displayTitle)
  const path = element('div', 'dsh-wb-model-default-path', target.path ?? '')
  path.title = target.path ?? ''
  if (target.path === undefined || target.path === '') path.hidden = true
  const explanation = element('div', 'dsh-wb-model-default-desc', target.scope === 'workspace'
    ? '只用于这个工作区以后新建的会话；已有会话和 DSH 全局默认模型不变。'
    : '只用于这个自动化任务下一次执行；留空时跟随所属工作区或 DSH 默认。')
  const searchRow = element('div', 'dsh-wb-model-default-search-row')
  searchRow.hidden = false
  const search = element('input', 'dsh-wb-model-default-search')
  search.type = 'text'
  search.placeholder = '搜索模型'
  search.setAttribute('aria-label', '搜索模型')
  search.setAttribute('role', 'searchbox')
  const clearSearch = element('button', 'dsh-wb-model-default-search-clear')
  clearSearch.type = 'button'
  clearSearch.setAttribute('aria-label', '清空搜索')
  clearSearch.hidden = true
  clearSearch.appendChild(spriteIcon('dsw-icon-close-fill-regular', 14))
  searchRow.append(search, clearSearch)
  const options = element('div', 'dsh-wb-model-default-options scrollable')
  options.setAttribute('role', 'menu')
  options.setAttribute('aria-label', '模型')
  const loading = element('div', 'dsh-wb-model-default-loading', '正在读取模型列表…')
  options.appendChild(loading)
  const error = element('div', 'dsh-wb-model-default-error')
  error.setAttribute('role', 'alert')
  panel.append(title, subtitle, path, explanation, searchRow, options, error)
  overlay.appendChild(panel)
  document.body.appendChild(overlay)

  let live = true
  let busy = false
  let ready = false
  let value = ''
  let query = ''
  let groups: ModelCatalogGroup[] = []
  const optionButtons = new Set<HTMLButtonElement>()

  const close = () => {
    if (!live) return
    live = false
    document.removeEventListener('keydown', onKey, true)
    overlay.remove()
    if (closeActiveDialog === close) closeActiveDialog = null
    previousFocus?.focus()
  }
  closeActiveDialog = close

  const syncSelection = () => {
    for (const button of optionButtons) {
      const selected = button.dataset.value === value
      button.classList.toggle('is-on', selected)
      button.setAttribute('aria-checked', selected ? 'true' : 'false')
      button.disabled = busy
    }
  }
  const select = (next: string) => {
    if (!ready || busy) return
    if (next === value) { close(); return }
    busy = true
    error.textContent = ''
    syncSelection()
    saveModelDefault(target.scope, target.id, selectionFromValue(next)).then(() => {
      if (!live) return
      try {
        eggShowLocalToast(target.scope === 'workspace'
          ? '已保存「' + target.displayTitle + '」的默认模型，以后新建会话生效'
          : '已保存自动化任务「' + target.displayTitle + '」的默认模型')
      } catch { /* 保存成功，通知失败不撤回 */ }
      close()
    }).catch((reason: unknown) => {
      if (!live) return
      busy = false
      error.textContent = reason instanceof Error ? reason.message : '保存失败，请重试。'
      syncSelection()
    })
  }
  const addOption = (next: string, label: string, parent: HTMLElement, provider?: string) => {
    const button = element('button', 'dsh-wb-model-default-option')
    button.type = 'button'
    button.dataset.value = next
    button.title = label
    button.setAttribute('role', 'menuitemradio')
    button.setAttribute('aria-checked', 'false')
    const copy = element('span', 'dsh-wb-model-default-option-copy')
    const name = element('span', 'dsh-wb-model-default-option-name', label)
    if (provider !== undefined) {
      name.dataset.providerId = provider
      name.dataset.modelId = next.slice(next.indexOf('/') + 1)
    }
    copy.appendChild(name)
    const check = element('span', 'dsh-wb-model-default-option-check')
    check.appendChild(spriteIcon('dsw-icon-check-outline-regular', 14))
    check.setAttribute('aria-hidden', 'true')
    button.append(copy, check)
    button.addEventListener('click', () => select(next))
    optionButtons.add(button)
    parent.appendChild(button)
  }
  const syncStickyHeadings = () => {
    const top = options.getBoundingClientRect().top
    for (const section of options.querySelectorAll<HTMLElement>('[data-menu-group]')) {
      const heading = section.querySelector<HTMLElement>('[data-menu-group-heading]')
      if (heading === null) continue
      const rect = section.getBoundingClientRect()
      heading.toggleAttribute('data-stuck', rect.top <= top + 1 && rect.bottom > top + 20)
    }
  }
  options.addEventListener('scroll', syncStickyHeadings)

  const renderOptions = (focusSelected = false) => {
    options.replaceChildren()
    optionButtons.clear()
    if (query.trim() === '') addOption('', '跟随 DSH 默认', options)
    let visibleModels = 0
    for (const group of groups) {
      const models = group.models.filter((model) => fuzzyMatch(query, model.name + ' ' + model.id))
      if (models.length === 0) continue
      visibleModels += models.length
      const section = element('section', 'dsh-wb-model-default-group')
      section.setAttribute('role', 'group')
      section.dataset.menuGroup = ''
      const start = element('span', 'dsh-wb-model-default-group-start')
      start.setAttribute('aria-hidden', 'true')
      start.dataset.menuGroupStart = ''
      const heading = element('div', 'dsh-wb-model-default-provider', group.name || group.id)
      heading.dataset.menuGroupHeading = ''
      section.append(start, heading)
      for (const model of models) addOption(group.id + '/' + model.id, model.name || model.id, section, group.id)
      options.appendChild(section)
    }
    if (visibleModels === 0 && query.trim() !== '') {
      options.appendChild(element('div', 'dsh-wb-model-default-loading', '没有匹配的模型'))
    }
    syncSelection()
    syncStickyHeadings()
    if (focusSelected) {
      const selected = [...optionButtons].find((button) => button.dataset.value === value)
      selected?.scrollIntoView({ block: 'nearest' })
      ;(selected ?? search).focus()
    }
  }

  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      close()
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const buttons = [...optionButtons].filter((button) => !button.disabled)
      if (buttons.length > 0) {
        event.preventDefault()
        const current = buttons.findIndex((button) => button === document.activeElement)
        const offset = event.key === 'ArrowDown' ? 1 : -1
        const next = current < 0 ? (offset > 0 ? 0 : buttons.length - 1) : (current + offset + buttons.length) % buttons.length
        buttons[next].focus()
        return
      }
    }
    if (event.key !== 'Tab') return
    const focusable = [...panel.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), [tabindex="0"]')]
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
  document.addEventListener('keydown', onKey, true)
  overlay.addEventListener('mousedown', (event) => { if (event.target === overlay) close() })
  search.addEventListener('input', () => {
    query = search.value
    clearSearch.hidden = query === ''
    renderOptions()
  })
  clearSearch.addEventListener('click', () => {
    search.value = ''
    query = ''
    clearSearch.hidden = true
    renderOptions()
    search.focus()
  })
  void Promise.all([loadModelDefaults(), enhanceCatalog()]).then(([defaults, rawCatalog]) => {
    if (!live) return
    loading.remove()
    const configured = target.scope === 'workspace'
      ? defaults?.workspaces.find((item) => item.id === target.id)
      : defaults?.schedules.find((item) => item.id === target.id)
    if (defaults === null || configured === undefined) {
      error.textContent = target.scope === 'workspace' ? '模型配置接口未就绪，请整启 DSH 后再试。' : '自动化任务已不存在，请刷新后重试。'
      options.appendChild(element('div', 'dsh-wb-model-default-loading', target.scope === 'workspace' ? '暂时无法读取这个工作区。' : '暂时无法读取这个自动化任务。'))
      return
    }
    value = selectionValue(configured.selection)
    groups = (rawCatalog?.providers ?? []) as ModelCatalogGroup[]
    const modelCount = groups.reduce((total, group) => total + (Array.isArray(group.models) ? group.models.length : 0), 0)
    if (modelCount === 0) {
      options.appendChild(element('div', 'dsh-wb-model-default-loading', 'DSH 模型列表为空。'))
      return
    }
    ready = true
    searchRow.style.display = modelCount > 4 ? 'block' : 'none'
    renderOptions(true)
  }).catch(() => {
    if (!live) return
    loading.textContent = '模型列表读取失败，请关闭后重试。'
  })
}

/** 工作区「⋯」菜单：使用宿主结构化菜单契约，菜单与右键入口自然一致。 */
export function installWorkspaceModelMenu(ctx: HostCtx, React: ReactNS | null): () => void {
  const contextMenus = ((ctx as HostAny).contextMenus ?? ctx.get('contextMenus')) as HostAny
  if (!contextMenus || typeof contextMenus.register !== 'function') return () => {}
  const disposers: Array<(() => void) | undefined> = []
  const slots = ctx.get('slots')
  if (React !== null && slots) {
    try {
      disposers.push(slots.inject('contextMenu.icon', function* () {
        yield slots.register({
          name: 'contextMenu.icon', key: 'workspace.familiarsDefaultModel',
        }, makeWorkspaceModelIcon(React))
      }))
    } catch { /* 老宿主没有图标槽时文字入口仍可用 */ }
  }
  disposers.push(contextMenus.register({
    id: 'workspace.familiarsDefaultModel',
    target: 'workspace',
    order: 200,
    resolve: (target: WorkspaceMenuTarget) => [{
      id: 'familiars-default-model',
      label: '选择默认模型',
      icon: { key: 'workspace.familiarsDefaultModel', src: WORKSPACE_MODEL_ICON_SRC },
      run: () => openModelDefaultDialog({ scope: 'workspace', id: target.workspaceId, displayTitle: target.displayTitle, path: target.path }),
    }],
  }) as (() => void) | undefined)
  return () => {
    for (const dispose of disposers) {
      try { dispose?.() } catch { /* 已注销 */ }
    }
    closeActiveDialog?.()
  }
}
