import { petsEnabled, registerGate } from './runtime.js'
import { vizInMessage } from './inline-viz.js'

export const TT_KEY = 'dsh-familiars:table-tools'
export const ttListeners = new Set<() => void>()
interface TableRecord {
  bar: HTMLDivElement | null
  input: HTMLInputElement | null
  countEl: HTMLSpanElement | null
  headCells: HTMLTableCellElement[]
  rows: HTMLTableRowElement[]
  bodyParent: HTMLElement | null
  sortCol: number
  sortDir: number
}
/** table → 工具栏与初始状态的快照；热重载/关开关时整对回收。 */
export const ttMap = new Map<HTMLTableElement, TableRecord>()
/** 待稳定表格：table → 上次签名。签名连续两次一致才认定表格渲染完毕。 */
export const ttPending = new Map<HTMLTableElement, string>()
let ttObserver: MutationObserver | null = null
let ttTimer: ReturnType<typeof setTimeout> | 0 = 0

export function ttEnabled(): boolean {
  try { return localStorage.getItem(TT_KEY) === '1' } catch { return false }
}
export function writeTableTools(on: boolean): void {
  try { localStorage.setItem(TT_KEY, on ? '1' : '0') } catch { /* 隐私模式忽略 */ }
  applyTableToolsGate()
  for (const fn of ttListeners) {
    try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
  }
}
export function applyTableToolsGate(): void {
  const on = petsEnabled() && ttEnabled()
  document.documentElement.setAttribute('data-dsh-wb-tabletools', on ? 'on' : 'off')
  if (!on) ttDeactivate()
  else ttSchedule()
}
registerGate(applyTableToolsGate)
export function ttSchedule(): void {
  if (ttTimer !== 0) return
  ttTimer = setTimeout(() => { ttTimer = 0; ttScan() }, 180)
}

/** 拆出表头行、数据行、数据行父节点；空表 / 无表头返回 null。 */
export function ttParts(table: HTMLTableElement): { headCells: HTMLTableCellElement[]; rows: HTMLTableRowElement[]; bodyParent: HTMLElement | null } | null {
  const headRow = (table.tHead && table.tHead.rows[0]) || table.rows[0]
  if (!headRow || headRow.cells.length === 0) return null
  const dataRows: HTMLTableRowElement[] = []
  for (const tr of table.rows) if (tr !== headRow) dataRows.push(tr)
  if (dataRows.length === 0) return null
  return {
    headCells: Array.from(headRow.cells),
    rows: dataRows,
    bodyParent: dataRows[0].parentElement,
  }
}

export function ttRemoveOne(table: HTMLTableElement, rec: TableRecord): void {
  if (rec.bar!.parentNode !== null) rec.bar!.remove()
  for (const row of rec.rows) {
    row.style.display = ''
    if (rec.bodyParent !== null) rec.bodyParent.appendChild(row)
  }
  rec.headCells.forEach((c) => c.classList.remove('dsh-wb-tt-sortable', 'dsh-wb-tt-asc', 'dsh-wb-tt-desc'))
  table.removeAttribute('data-dsh-wb-tt-owned')
}

export function ttDeactivate(): void {
  for (const [table, rec] of ttMap) ttRemoveOne(table, rec)
  ttMap.clear()
  ttPending.clear()
}

/** 消息滚动容器：DSH 会在消息区 DOM 变动时自动滚到底。装工具栏前记下
 *  scrollTop，变动后原样写回，抵消这次自动滚动，用户正在看的位置不跳。 */
export function ttPreserveScroll(mutate: () => void): void {
  const scrollers = Array.from(document.querySelectorAll<HTMLElement>('[data-conversation-scroll]'))
  const tops = scrollers.map((el) => el.scrollTop)
  mutate()
  scrollers.forEach((el, i) => { if (el.isConnected) el.scrollTop = tops[i] })
}

/** 表格签名：行数 + 表头 + 全部单元格文本。流式渲染期间会持续变化。 */
export function ttSignature(table: HTMLTableElement): string {
  let s = String(table.rows.length)
  for (const row of table.rows) s += '|' + String(row.textContent || '')
  return s
}

/** 清掉表格前紧邻的残留工具栏（含叠了好几层的情况）。 */
export function ttSweepAdjacentBars(table: HTMLTableElement): void {
  let prev = table.previousElementSibling
  while (prev !== null && prev.classList !== undefined && prev.classList.contains('dsh-wb-tt-bar')) {
    const up = prev.previousElementSibling
    prev.remove()
    prev = up
  }
}

/** 全局清孤儿工具栏：React 重建表格节点时，原生插入的 bar 不在 React
 *  管辖内会遗留下来。判据很简单——bar 后面紧跟的不再是表格就是孤儿。 */
export function ttSweepOrphans(): void {
  for (const bar of Array.from(document.querySelectorAll('.dsh-wb-tt-bar'))) {
    const next = bar.nextElementSibling
    if (next === null || next.tagName !== 'TABLE'
      || next.getAttribute('data-dsh-wb-viz-owned') === '1') bar.remove()
  }
}

export function ttScan(): void {
  if (document.documentElement.getAttribute('data-dsh-wb-tabletools') !== 'on') return
  // 先清孤儿，再扫描；清孤儿本身也是 DOM 变动，一并保护滚动位置。
  ttPreserveScroll(() => ttSweepOrphans())
  const live = new Set<HTMLTableElement>()
  for (const table of document.querySelectorAll<HTMLTableElement>('table')) {
    if (!vizInMessage(table)) continue
    if (table.closest('.dsh-wb-viz') !== null) continue
    // 已被内联图表接管：让路，避免同一张表被两处改动。
    if (table.getAttribute('data-dsh-wb-viz-owned') === '1') continue
    live.add(table)
    const parts = ttParts(table)
    if (parts === null) continue
    // 稳定判定：签名连续两次一致才动手。流式输出期间表格内容一直变，
    // 这里会一直跳过，既避免反复装拆触发宿主自动滚动，也不破坏正在渲染的表格。
    const sig = ttSignature(table)
    if (ttPending.get(table) !== sig) {
      ttPending.set(table, sig)
      continue
    }
    ttPending.delete(table)
    const existing = ttMap.get(table)
    if (existing !== undefined && table.previousElementSibling === existing.bar) continue
    ttPreserveScroll(() => {
      ttSweepAdjacentBars(table)
      if (existing !== undefined) ttRemoveOne(table, existing)
      ttMap.set(table, ttBuild(table, parts))
    })
  }
  for (const [table, rec] of ttMap) {
    if (live.has(table)) continue
    ttPending.delete(table)
    ttPreserveScroll(() => ttRemoveOne(table, rec))
    ttMap.delete(table)
  }
  // 清掉已消失表格的待判定快照，避免 Map 泄漏。
  for (const table of ttPending.keys()) if (!live.has(table)) ttPending.delete(table)
  // 还有未稳定的表格：主动安排下一轮复查。防抖 scan 靠 mutation 触发，
  // 而流一旦停下来就不再有 mutation，不主动推进的话工具栏会永远装不上。
  if (ttPending.size > 0) ttSchedule()
}

export function ttBuild(table: HTMLTableElement, parts: { headCells: HTMLTableCellElement[]; rows: HTMLTableRowElement[]; bodyParent: HTMLElement | null }): TableRecord {
  const rec: TableRecord = {
    bar: null, input: null, countEl: null,
    headCells: parts.headCells, rows: parts.rows.slice(), bodyParent: parts.bodyParent,
    sortCol: -1, sortDir: 1,
  }
  const bar = document.createElement('div')
  bar.className = 'dsh-wb-tt-bar'
  const input = document.createElement('input')
  input.className = 'dsh-wb-tt-input'
  input.type = 'text'
  input.placeholder = '筛选行…'
  input.spellcheck = false
  const count = document.createElement('span')
  count.className = 'dsh-wb-tt-count'
  count.textContent = rec.rows.length + ' 行'
  const exportBtn = document.createElement('button')
  exportBtn.type = 'button'
  exportBtn.className = 'dsh-wb-tt-btn'
  exportBtn.textContent = '导出 CSV'
  const resetBtn = document.createElement('button')
  resetBtn.type = 'button'
  resetBtn.className = 'dsh-wb-tt-btn'
  resetBtn.textContent = '重置'
  bar.append(input, count, exportBtn, resetBtn)
  rec.bar = bar
  rec.input = input
  rec.countEl = count

  let filterTimer: ReturnType<typeof setTimeout> | 0 = 0
  input.addEventListener('input', () => {
    if (filterTimer !== 0) clearTimeout(filterTimer)
    filterTimer = setTimeout(() => {
      filterTimer = 0
      ttApplyFilter(rec, input.value)
    }, 120)
  })
  exportBtn.addEventListener('click', () => ttExportCsv(rec))
  resetBtn.addEventListener('click', () => ttReset(rec))
  rec.headCells.forEach((cell, idx) => {
    cell.classList.add('dsh-wb-tt-sortable')
    cell.title = '点击排序'
    cell.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()
      ttSort(rec, idx)
    })
  })

  table.setAttribute('data-dsh-wb-tt-owned', '1')
  table.insertAdjacentElement('beforebegin', bar)
  return rec
}

export function ttApplyFilter(rec: TableRecord, query: string): void {
  const q = String(query).trim().toLowerCase()
  let shown = 0
  for (const row of rec.rows) {
    const hit = q === '' || String(row.textContent || '').toLowerCase().indexOf(q) >= 0
    row.style.display = hit ? '' : 'none'
    if (hit) shown++
  }
  rec.countEl!.textContent = q === '' ? (rec.rows.length + ' 行') : (shown + '/' + rec.rows.length + ' 行')
}

export function ttSort(rec: TableRecord, col: number): void {
  if (rec.sortCol === col) rec.sortDir = -rec.sortDir
  else { rec.sortCol = col; rec.sortDir = 1 }
  const numeric = rec.rows.every((r) => {
    const t = String(r.cells[col]?.textContent ?? '').trim().replace(/[,%]/g, '')
    return t === '' || Number.isFinite(Number(t))
  })
  const cellText = (r: HTMLTableRowElement): string => String(r.cells[col]?.textContent ?? '').trim()
  const sorted = rec.rows.slice().sort((a, b) => {
    const at = cellText(a)
    const bt = cellText(b)
    let cmp: number
    if (numeric) cmp = Number(at.replace(/[,%]/g, '')) - Number(bt.replace(/[,%]/g, ''))
    else cmp = at.localeCompare(bt, 'zh-CN')
    return rec.sortDir === 1 ? cmp : -cmp
  })
  if (rec.bodyParent !== null) for (const row of sorted) rec.bodyParent.appendChild(row)
  rec.headCells.forEach((cell, idx) => {
    cell.classList.toggle('dsh-wb-tt-asc', idx === col && rec.sortDir === 1)
    cell.classList.toggle('dsh-wb-tt-desc', idx === col && rec.sortDir === -1)
  })
  if (rec.input !== null) ttApplyFilter(rec, rec.input.value)
}

export function ttReset(rec: TableRecord): void {
  rec.sortCol = -1
  rec.sortDir = 1
  rec.headCells.forEach((c) => c.classList.remove('dsh-wb-tt-asc', 'dsh-wb-tt-desc'))
  if (rec.bodyParent !== null) for (const row of rec.rows) rec.bodyParent.appendChild(row)
  if (rec.input !== null) rec.input.value = ''
  ttApplyFilter(rec, '')
}

export function ttExportCsv(rec: TableRecord): void {
  const esc = (s: unknown): string => {
    const t = String(s ?? '')
    return /[",\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t
  }
  const lines = [rec.headCells.map((c) => esc(c.textContent)).join(',')]
  for (const row of rec.rows) {
    if (row.style.display === 'none') continue
    lines.push(Array.from(row.cells).map((c) => esc(c.textContent)).join(','))
  }
  const csv = '\ufeff' + lines.join('\r\n')
  try {
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'table-' + Date.now() + '.csv'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch { /* 下载被拦就静默，不影响界面 */ }
}

export function installTableToolsObserver(): () => void {
  if (typeof MutationObserver === 'function') {
    ttObserver = new MutationObserver(() => ttSchedule())
    ttObserver.observe(document.body, { childList: true, subtree: true })
  }
  ttSchedule()
  return () => {
    if (ttObserver !== null) { ttObserver.disconnect(); ttObserver = null }
    if (ttTimer !== 0) { clearTimeout(ttTimer); ttTimer = 0 }
    ttDeactivate()
  }
}
