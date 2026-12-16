/* 生成「data-icon 全量图标替换」CSS：把 DSH 产品图标（<svg data-icon="dsw-icon-…">）
   在 data-dsh-wb-icons="on" 时整体罩成 WorkBuddy 安装包自带的 lucide 图标。
   图标节点逐字提取自 E:/WorkBuddy/resources/app.asar(.unpacked) 的 per-icon chunk。
   产物：scripts/wb-icons.css（拼进 client.js 第 34b 节）。
   用法：node scripts/gen-wb-icons.mjs */
import { readFileSync, writeFileSync } from 'node:fs'

const ASAR = 'E:/WorkBuddy/resources/app.asar'
const UNPACKED = 'E:/WorkBuddy/resources/app.asar.unpacked'

/* ── DSH 图标名（data-icon 中段）→ WorkBuddy lucide 图标；数组 = 候选链，命中即用 ──
   第二个元素为 true 表示实心版（fill 渲染）。没有候选或全部 MISS 的 DSH
   图标不生成规则，保持原生（fail-safe）。 */
const MAP = {
  'layers-outline': ['layers'],
  'save-outline': ['save'],
  'new-chat-outline': ['message-square-plus'],
  'search-outline': ['search'],
  'eye-outline': ['eye'],
  'eye-off-outline': ['eye-off'],
  'globe-outline': ['globe'],
  'settings-outline': ['settings'],
  'panel-left-outline': ['panel-left'],
  'ellipsis-outline': ['ellipsis'],
  'plus-outline': ['plus'],
  'check-outline': ['check'],
  'branch-outline': ['git-branch'],
  'chevron-down-outline': ['chevron-down'],
  'chevron-left-outline': ['chevron-left'],
  'chevron-right-outline': ['chevron-right'],
  'chevron-up-outline': ['chevron-up'],
  'triangle-right-fill': ['play', true],
  'close-outline': ['x'],
  'close-fill': ['x', true],
  'close-circle-fill': ['circle-x', true],
  'copy-outline': ['copy'],
  'refresh-outline': ['rotate-cw'],
  'like-outline': ['thumbs-up'],
  'like-fill': ['thumbs-up', true],
  'dislike-outline': ['thumbs-down'],
  'dislike-fill': ['thumbs-down', true],
  'share-outline': ['share'],
  'deliver-doc': ['file-text'],
  'edit-outline': ['pencil'],
  'think-outline': ['brain', 'sparkles'],
  'agent-preset-outline': ['bot'],
  'browse-outline': ['app-window'],
  'link-outline': ['link'],
  'right-up-outline': ['arrow-up-right'],
  'enhance-outline': ['sparkles'],
  'trash-outline': ['trash-2'],
  'warning-outline': ['circle-alert'],
  'check-circle-fill': ['circle-check', true],
  'check-circle-outline': ['circle-check'],
  'warning-triangle-outline': ['triangle-alert'],
  'user-outline': ['user'],
  'users-outline': ['users'],
  'paper-plane-outline': ['send'],
  'stop-fill': ['square', true],
  'paperclip-outline': ['paperclip'],
  'loading-outline': ['loader-pinwheel'],
  'download-outline': ['download'],
  'upload-outline': ['upload'],
  'play-outline': ['play'],
  'pause-outline': ['pause'],
  'fullscreen-outline': ['maximize'],
  'code-outline': ['code'],
  'cordis-plugin-outline': ['puzzle'],
  'api-outline': ['webhook'],
  'personalization-outline': ['sliders-horizontal'],
  'project-add-outline': ['folder-plus'],
  'folder-open-outline': ['folder-open'],
  'folder-open': ['folder-open'],
  'folder-close': ['folder'],
  'light-outline': ['sun'],
  'dark-outline': ['moon'],
  'followsystem-outline': ['monitor'],
  'data-outline': ['hard-drive'],
  'database-outline': ['database'],
  'clock-outline': ['clock'],
  'alarm-clock-outline': ['alarm-clock'],
  'gauge-outline': ['gauge'],
  'send-outline': ['__custom_send_triangle'],
  'queue-outline': ['list-ordered'],
  'checklist-outline': ['list-checks'],
  'list-pen-outline': ['notebook-pen'],
  'goal-outline': ['target'],
  'inspect-outline': ['scan-search', 'search-code'],
  'skill-outline': ['shapes', 'puzzle'],
  'question-outline': ['circle-question-mark', 'circle-help'],
  'info-outline': ['info'],
  'plugin-pinwheel-outline': ['pinwheel', 'puzzle'],
  'archive-outline': ['archive'],
  'unarchive-outline': ['archive-restore'],
  'archive-off-outline': ['archive-x'],
  'archive-check-outline': ['archive-check', 'archive'],
  'wrap-lines-outline': ['text-wrap'],
  'nowrap-fill': ['text-wrap'],
  'wrap-fill': ['text-wrap'],
  'compare-split-outline': ['columns-2'],
  'plan-outline': ['chart-gantt', 'square-chart-gantt'],
  'compact-outline': ['shrink'],
  'shield-outline': ['shield'],
  'pin-outline': ['pin'],
  'pin-fill': ['pin', true],
  'flat-list-outline': ['list'],
  'workspace-tree-outline': ['list-tree'],
  'chevrons-up-down-outline': ['chevrons-up-down'],
  'drag-handle-outline': ['grip-vertical'],
  'sliders-two-outline': ['sliders-horizontal'],
  'microphone-outline': ['mic'],
  'apps-add-outline': ['layout-grid'],
  'apps-add-compact-outline': ['layout-grid'],
}

/* ── 自绘图标（WorkBuddy 安装包内没有对应 lucide chunk 的，直接给节点）──
   send-outline 用在排队条「插话发送」按钮，WorkBuddy 是尖朝上的三角（底部凹口），
   lucide 的 send 是斜纸飞机，形状不同，故按 WorkBuddy 自绘路径内联。 */
const CUSTOM = {
  __custom_send_triangle: [['path', { d: 'M12 2 4 22l8-4 8 4Z' }]],
}

/* ── WorkBuddy asar 读取与 per-icon chunk 定位 ── */
const b = readFileSync(ASAR)
const hs = b.readUInt32LE(12)
const header = JSON.parse(b.slice(16, 16 + hs).toString())
const fileIndex = {}
;(function walk(node, prefix) {
  for (const [n, c] of Object.entries(node.files || {})) {
    if (c.files) walk(c, prefix + n + '/')
    else fileIndex[prefix + n] = c
  }
})(header, '')

function chunkText(path) {
  const e = fileIndex[path]
  if (!e) return null
  if (e.offset == null) {
    try { return readFileSync(UNPACKED + '/' + path).toString('latin1') } catch { return null }
  }
  const s = Number(e.offset)
  return b.subarray(s, s + e.size).toString('latin1')
}

/* name-hash chunk：renderer/assets/<lucide名>-<8位hash>.js */
const nameToFile = {}
for (const p of Object.keys(fileIndex)) {
  const m = p.match(/renderer\/assets\/([a-z0-9]+(?:-[a-z0-9]+)*)-[A-Za-z0-9_-]{8}\.js$/)
  if (m) nameToFile[m[1]] = p
}

function backBalanced(str, end) {
  let d = 0, i = end
  while (i >= 0) {
    const c = str[i]
    if (c === '`') {
      let j = i - 1
      while (j >= 0) { if (str[j] === '`' && str[j - 1] !== '\\') { i = j; break } j-- }
      if (j < 0) return null
      i--; continue
    }
    if (c === ']' || c === '}') d++
    else if (c === '[' || c === '{') { d--; if (d === 0) return i }
    i--
  }
  return null
}

/* lucide chunk 内注册模式：i=[[...]],V=`<名>`,i */
function extractNodes(str, name) {
  const reg = '`' + name + '`,'
  let idx = -1
  while ((idx = str.indexOf(reg, idx + 1)) !== -1) {
    let j = idx - 1
    if (str[j] !== '(') continue
    j--
    while (j >= 0 && /[a-zA-Z_$]/.test(str[j])) j--
    if (j >= 0 && str[j] === '=') { j--; while (j >= 0 && /[a-zA-Z_$]/.test(str[j])) j-- }
    if (j < 0 || str[j] !== ',') continue
    if (str[j - 1] !== ']') continue
    const start = backBalanced(str, j - 1)
    if (start == null || str[start - 1] !== '=') continue
    const lit = str.slice(start, j)
    if (lit.startsWith('[[')) return JSON.parse(lit.replace(/`/g, '"').replace(/([{,])([a-zA-Z_][a-zA-Z0-9_]*):/g, '$1"$2":').replace(/,([}\]])/g, '$1'))
  }
  return null
}

function lucideNodes(name) {
  const p = nameToFile[name]
  if (p) {
    const t = chunkText(p)
    if (t) { const n = extractNodes(t, name); if (n) return n }
  }
  const whole = b.toString('latin1')
  return extractNodes(whole, name)
}

function dataUri(nodes, filled) {
  const body = nodes.map(([tag, attrs]) => {
    const a = Object.entries(attrs).filter(([k]) => k !== 'key')
      .map(([k, v]) => `${k}="${v}"`).join(' ')
    const extra = filled && tag === 'path' ? ' fill="black" stroke="none"' : ''
    return `<${tag} ${a}${extra}/>`
  }).join('')
  const head = filled
    ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'
    : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
  return Buffer.from(head + body + '</svg>').toString('base64')
}

/* ── 生成 CSS ── */
const out = []
const miss = []
const used = new Set()
for (const [dsh, cand] of Object.entries(MAP)) {
  const filled = cand[1] === true
  let nodes = null, lucide = null
  for (const name of (filled ? [cand[0]] : cand)) {
    nodes = CUSTOM[name] || lucideNodes(name)
    if (nodes) { lucide = name; break }
  }
  if (!nodes) { miss.push(dsh + '→' + cand.join('/')); continue }
  if (!CUSTOM[lucide]) used.add(lucide)
  const uri = dataUri(nodes, filled)
  const a = `html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-${dsh}-regular"]`
  const m = `html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-${dsh}-medium"]`
  out.push(`${a},\n${m} { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,${uri}"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }`)
  out.push(`${a} > use,\n${m} > use { display: none; }`)
}

const css = out.join('\n') + '\n'
writeFileSync(new URL('./wb-icons.css', import.meta.url), css)
console.log('mapped:', Object.keys(MAP).length - miss.length, '/', Object.keys(MAP).length, '| lucide used:', used.size)
if (miss.length) console.log('MISS:', miss.join('  '))
