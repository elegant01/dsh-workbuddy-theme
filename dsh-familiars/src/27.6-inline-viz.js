
    /** 对话内联可视化：默认关。把消息里的结构化数据直接渲染成图表，嵌在回答里。
     *  两种数据源，全程纯前端、零网络请求、零额外模型调用：
     *    1) dsh-viz 围栏块：```dsh-viz + JSON（type/title/labels/values 或 series）；
     *    2) markdown 表格：第一列当标签，其余数值列当系列，默认柱状图。
     *  解析失败就保持原样、绝不吞内容；关掉开关时撤掉图表、还原被藏起的原文。
     *  与 15-search 同构：MutationObserver 负责 React 重渲染后的补挂，注入节点
     *  自身带标记且扫描幂等，不会自触发成死循环。 */
    /** 一键复制用的系统提示词规则：粘进 DSH 系统提示词后模型才会稳定吐 dsh-viz 块。 */
    const VIZ_PROMPT_RULE = [
      '## 数据可视化输出规则',
      '',
      '当回答中包含可量化的数据（对比、趋势、占比、时间序列）且适合用图表表达时，在文字说明之外输出一个或多个 `dsh-viz` 代码块。渲染由客户端完成，你只需输出约定的 JSON。',
      '',
      '语法（严格照此，别写成别的代码块语言）：',
      '',
      '```dsh-viz',
      '{"type":"bar","title":"季度营收","labels":["Q1","Q2","Q3","Q4"],"values":[120,156,138,180]}',
      '```',
      '',
      '字段规则：',
      '- `type`：只能是 `bar`（柱状）、`line`（折线）、`pie`（饼图）三者之一。',
      '- `title`：可选，一句短标题。',
      '- `labels`：字符串数组，横坐标/类别名，最多 24 项。',
      '- `values`：与 labels 等长的数字数组（单系列时用这个）。',
      '- 多系列对比时用 `series` 代替 `values`：`"series":[{"name":"甲","values":[...]},{"name":"乙","values":[...]}]`，最多 6 个系列。',
      '- 块内只输出纯 JSON，不要注释、不要 markdown 表格、不要额外文字。',
      '',
      '示例 —— 折线图（看趋势）：',
      '```dsh-viz',
      '{"type":"line","title":"月度活跃","labels":["1月","2月","3月"],"values":[820,1150,1430]}',
      '```',
      '',
      '示例 —— 饼图（看占比）：',
      '```dsh-viz',
      '{"type":"pie","title":"渠道占比","labels":["搜索","直达","外链"],"values":[45,30,25]}',
      '```',
      '',
      '示例 —— 多系列：',
      '```dsh-viz',
      '{"type":"bar","title":"两年对比","labels":["Q1","Q2","Q3","Q4"],"series":[{"name":"2024","values":[120,156,138,180]},{"name":"2025","values":[150,178,165,210]}]}',
      '```',
      '',
      '没有适合可视化的数据时，不要输出 dsh-viz 块，正常用文字 / 表格回答即可。',
    ].join('\n')

    /** 复制提示词：Electron 下 clipboard API 可用；不可用时回退 execCommand。 */
    function copyVizPrompt() {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        return navigator.clipboard.writeText(VIZ_PROMPT_RULE)
      }
      const ta = document.createElement('textarea')
      ta.value = VIZ_PROMPT_RULE
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try { document.execCommand('copy') } catch { /* 复制失败由调用方提示 */ }
      ta.remove()
      return Promise.resolve()
    }

    const VIZ_KEY = 'dsh-familiars:inline-viz'
    const vizListeners = new Set()
    /** 源节点 → 注入的图表节点；热重载/关开关时据此整对回收。 */
    const vizMap = new Map()
    /** 待稳定源：源节点 → 上次签名。签名连续两次一致才注入图表。
     *  与 table-tools 同构：流式渲染期间源节点反复重建/内容持续变化，
     *  此时碰 DOM 会触发宿主「消息区 DOM 变动即滚到底」，正在看的位置被拉走。 */
    const vizPending = new Map()
    let vizObserver = null
    let vizTimer = 0

    function vizEnabled() {
      try { return localStorage.getItem(VIZ_KEY) === '1' } catch { return false }
    }
    function writeViz(on) {
      try { localStorage.setItem(VIZ_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyVizGate()
      for (const fn of vizListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
    /** html 门控属性 + 生效/回收；pets 总开关关闭时一并撤掉。 */
    function applyVizGate() {
      const on = petsEnabled() && vizEnabled()
      document.documentElement.setAttribute('data-dsh-wb-viz', on ? 'on' : 'off')
      if (!on) vizDeactivate()
      else vizSchedule()
    }

    function vizSchedule() {
      if (vizTimer !== 0) return
      vizTimer = setTimeout(() => { vizTimer = 0; vizScan() }, 180)
    }

    /** 撤掉全部注入图表，还原被藏起的源节点，清掉失败标记。 */
    function vizDeactivate() {
      vizPreserveScroll(() => {
        for (const [src, chart] of vizMap) {
          if (chart.parentNode !== null) chart.remove()
          src.classList.remove('dsh-wb-viz-src-hidden')
          src.removeAttribute('data-dsh-wb-viz-skip')
          src.removeAttribute('data-dsh-wb-viz-owned')
        }
      })
      vizMap.clear()
      vizPending.clear()
    }

    /** 消息滚动容器：DSH 在消息区 DOM 变动时会自动滚到底。装/拆图表前记下
     *  scrollTop，变动后原样写回，抵消这次自动滚动，用户正在看的位置不跳。 */
    function vizPreserveScroll(mutate) {
      const scrollers = Array.from(document.querySelectorAll('[data-conversation-scroll]'))
      const tops = scrollers.map((el) => el.scrollTop)
      mutate()
      scrollers.forEach((el, i) => { if (el.isConnected) el.scrollTop = tops[i] })
    }

    /** 源签名：类型 + 行数 + 各行文本。流式输出期间持续变化。 */
    function vizSignature(item) {
      if (item.kind === 'fence') {
        const code = item.node.querySelector('code')
        return 'f|' + String((code ? code.textContent : item.node.textContent) || '')
      }
      const table = item.node
      let s = 't|' + String(table.rows ? table.rows.length : 0)
      if (table.rows) for (const row of table.rows) s += '|' + String(row.textContent || '')
      return s
    }

    function vizInMessage(el) {
      return el !== null && typeof el.closest === 'function'
        && el.closest('[data-message-bubble],[class*="_markdown"]') !== null
    }

    /** 收集待处理源节点：dsh-viz 代码块取 pre，表格取 table；限定在消息正文里。
     *  代码块不依赖 language class——DSH 的 markdown 渲染器对 dsh-viz 这类自定义
     *  语言标记通常不打 class。改为按内容识别：文本里同时出现 labels 与
     *  values/series 才当候选，交给 vizParseSpec 严格解析，避免误伤普通代码块。 */
    function vizSources() {
      const out = []
      for (const code of document.querySelectorAll('pre code, pre > code')) {
        if (!vizInMessage(code)) continue
        if (code.closest('.dsh-wb-viz') !== null) continue
        const pre = code.parentElement
        if (pre === null) continue
        const text = code.textContent
        if (typeof text !== 'string' || text.indexOf('labels') < 0
          || (text.indexOf('values') < 0 && text.indexOf('series') < 0)) continue
        out.push({ node: pre, kind: 'fence', parse: () => vizParseSpec(text) })
      }
      for (const table of document.querySelectorAll('table')) {
        if (!vizInMessage(table)) continue
        if (table.closest('.dsh-wb-viz') !== null) continue
        out.push({ node: table, kind: 'table', parse: () => vizParseTable(table) })
      }
      return out
    }

    function vizScan() {
      if (document.documentElement.getAttribute('data-dsh-wb-viz') !== 'on') return
      const sources = vizSources()
      const live = new Set()
      for (const item of sources) {
        const src = item.node
        live.add(src)
        if (src.getAttribute('data-dsh-wb-viz-skip') === '1') continue
        const chart = vizMap.get(src)
        // 图表还在原位就跳过；React 重渲染冲掉后重建（幂等，不产生新变更）。
        if (chart !== undefined && chart.isConnected && chart.previousElementSibling === src) {
          vizPending.delete(src)
          continue
        }
        // 稳定判定：签名连续两次一致才动手。流式输出期间表格/代码块内容一直变，
        // 这里会一直跳过，既避免反复装拆触发宿主自动滚动，也不破坏正在渲染的内容。
        const sig = vizSignature(item)
        if (vizPending.get(src) !== sig) {
          vizPending.set(src, sig)
          continue
        }
        vizPending.delete(src)
        const spec = item.parse()
        if (spec === null) {
          src.setAttribute('data-dsh-wb-viz-skip', '1')
          continue
        }
        vizPreserveScroll(() => {
          if (chart !== undefined && chart.parentNode !== null) chart.remove()
          const built = vizBuild(spec)
          src.insertAdjacentElement('afterend', built)
          src.classList.add('dsh-wb-viz-src-hidden')
          // 与表格增强互斥：viz 优先，撤掉表格前可能残留的工具栏并打标。
          if (item.kind === 'table') {
            const prev = src.previousElementSibling
            if (prev !== null && prev.classList.contains('dsh-wb-tt-bar')) prev.remove()
            src.setAttribute('data-dsh-wb-viz-owned', '1')
          }
          vizMap.set(src, built)
        })
      }
      // 源节点被 React 换掉/移走：回收对应图表。
      for (const [src, chart] of vizMap) {
        if (live.has(src)) continue
        vizPreserveScroll(() => {
          if (chart.parentNode !== null) chart.remove()
          src.classList.remove('dsh-wb-viz-src-hidden')
          src.removeAttribute('data-dsh-wb-viz-owned')
        })
        vizMap.delete(src)
      }
      // 清掉已消失源的待判定快照，避免 Map 泄漏。
      for (const src of vizPending.keys()) if (!live.has(src)) vizPending.delete(src)
      // 还有未稳定的源：主动安排下一轮复查。防抖 scan 靠 mutation 触发，
      // 流一旦停下就不再有 mutation，不主动推进的话图表会永远装不上。
      if (vizPending.size > 0) vizSchedule()
    }

    function installVizObserver() {
      if (typeof MutationObserver === 'function') {
        vizObserver = new MutationObserver(() => vizSchedule())
        vizObserver.observe(document.body, { childList: true, subtree: true, characterData: true })
      }
      vizSchedule()
      return () => {
        if (vizObserver !== null) { vizObserver.disconnect(); vizObserver = null }
        if (vizTimer !== 0) { clearTimeout(vizTimer); vizTimer = 0 }
        vizDeactivate()
      }
    }

    /* ---- 数据解析 ---- */

    const vizFmt = (n) => {
      if (!Number.isFinite(n)) return String(n)
      const abs = Math.abs(n)
      const short = (v) => v >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10)
      if (abs >= 1e9) return short(n / 1e9) + 'B'
      if (abs >= 1e6) return short(n / 1e6) + 'M'
      if (abs >= 1e3) return short(n / 1e3) + 'K'
      return short(n)
    }
    const vizNum = (v) => {
      if (typeof v === 'number') return Number.isFinite(v) ? v : null
      if (typeof v !== 'string') return null
      const t = v.trim().replace(/,/g, '')
      if (t === '') return null
      const n = Number(t)
      return Number.isFinite(n) ? n : null
    }

    /** dsh-viz JSON → 规范结构；脏数据一律返回 null，保持原文。 */
    function vizParseSpec(text) {
      let s = String(text).trim()
      // 容忍围栏残留与前后杂文字：截取第一个 { … 最后一个 } 之间的 JSON。
      const open = s.indexOf('{')
      const close = s.lastIndexOf('}')
      if (open >= 0 && close > open) s = s.slice(open, close + 1)
      let raw
      try { raw = JSON.parse(s) } catch { return null }
      if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return null
      const type = raw.type === 'line' || raw.type === 'pie' ? raw.type : 'bar'
      const title = typeof raw.title === 'string' ? raw.title.slice(0, 60) : ''
      if (!Array.isArray(raw.labels)) return null
      const labels = raw.labels.slice(0, 24).map((x) => String(x).slice(0, 16))
      if (labels.length === 0) return null
      let series = []
      if (Array.isArray(raw.series)) {
        series = raw.series.slice(0, 6).map((s) => ({
          name: s && typeof s.name === 'string' ? s.name.slice(0, 20) : '',
          values: Array.isArray(s?.values) ? s.values.slice(0, labels.length).map((v) => vizNum(v)) : [],
        }))
      } else if (Array.isArray(raw.values)) {
        series = [{ name: '', values: raw.values.slice(0, labels.length).map((v) => vizNum(v)) }]
      }
      series = series.filter((s) => s.values.length === labels.length && s.values.some((v) => v !== null))
      if (series.length === 0) return null
      return { type, title, labels, series: series.map((s) => ({ name: s.name, values: s.values.map((v) => v ?? 0) })) }
    }

    /** markdown 表格 → 柱状图；第一列标签，其余列只要有一格是数字就当系列。 */
    function vizParseTable(table) {
      const rows = Array.from(table.querySelectorAll('tr'))
      if (rows.length < 2) return null
      const cells = (tr) => Array.from(tr.children).map((c) => (c.textContent ?? '').trim())
      const head = cells(rows[0])
      if (head.length < 2) return null
      const body = rows.slice(1).slice(0, 24).map(cells).filter((r) => r.length >= 2)
      if (body.length === 0) return null
      const labels = body.map((r) => r[0].slice(0, 16))
      const series = []
      for (let c = 1; c < head.length && series.length < 6; c++) {
        const vals = body.map((r) => vizNum(r[c] ?? ''))
        if (vals.some((v) => v !== null)) {
          series.push({ name: head[c].slice(0, 20), values: vals.map((v) => v ?? 0) })
        }
      }
      if (series.length === 0) return null
      return { type: 'bar', title: '', labels, series }
    }

    /* ---- SVG 渲染 ---- */

    function vizNode(tag, attrs, text) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
      if (attrs) for (const key in attrs) el.setAttribute(key, String(attrs[key]))
      if (text !== undefined) el.textContent = text
      return el
    }

    function vizBuild(spec) {
      const wrap = document.createElement('div')
      wrap.className = 'dsh-wb-viz'
      const head = document.createElement('div')
      head.className = 'dsh-wb-viz-head'
      if (spec.title !== '') {
        const t = document.createElement('span')
        t.className = 'dsh-wb-viz-title'
        t.textContent = spec.title
        head.appendChild(t)
      }
      const legend = document.createElement('span')
      legend.className = 'dsh-wb-viz-legend'
      spec.series.forEach((s, i) => {
        if (spec.series.length === 1 && s.name === '') return
        const item = document.createElement('span')
        item.className = 'dsh-wb-viz-legend-item'
        const dot = document.createElement('i')
        dot.className = 'dsh-wb-viz-dot'
        dot.style.background = 'var(--wb-viz-c' + ((i % 5) + 1) + ')'
        item.append(dot, document.createTextNode(s.name === '' ? '系列 ' + (i + 1) : s.name))
        legend.appendChild(item)
      })
      if (legend.childElementCount > 0) head.appendChild(legend)
      if (head.childElementCount > 0) wrap.appendChild(head)

      const W = 640
      const H = spec.type === 'pie' ? 260 : 280
      const svg = vizNode('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'dsh-wb-viz-svg', role: 'img', 'aria-label': '内联图表' })
      if (spec.type === 'pie') vizPie(svg, spec, W, H)
      else vizCartesian(svg, spec, W, H)
      wrap.appendChild(svg)
      return wrap
    }

    function vizCartesian(svg, spec, W, H) {
      const padL = 46
      const padR = 14
      const padT = 14
      const padB = 34
      const pw = W - padL - padR
      const ph = H - padT - padB
      const all = []
      for (const s of spec.series) for (const v of s.values) all.push(v)
      let max = Math.max.apply(null, all.concat([0]))
      let min = Math.min.apply(null, all.concat([0]))
      if (max === min) max = min + 1
      const head = (max - min) * 0.1
      max += head
      if (min < 0) min -= head
      const yOf = (v) => padT + ph - (v - min) / (max - min) * ph
      const base = yOf(0)

      // 网格线与刻度
      for (let k = 0; k <= 4; k++) {
        const val = min + (max - min) * k / 4
        const y = yOf(val)
        svg.appendChild(vizNode('line', { x1: padL, y1: y, x2: padL + pw, y2: y, class: 'dsh-wb-viz-grid' }))
        svg.appendChild(vizNode('text', { x: padL - 8, y: y + 4, class: 'dsh-wb-viz-axis', 'text-anchor': 'end' }, vizFmt(val)))
      }
      svg.appendChild(vizNode('line', { x1: padL, y1: base, x2: padL + pw, y2: base, class: 'dsh-wb-viz-base' }))
      const n = spec.labels.length
      const slot = pw / n
      // X 轴标签：挤则隔位显示
      const every = Math.max(1, Math.ceil(n / 12))
      for (let i = 0; i < n; i++) {
        if (i % every !== 0) continue
        const x = padL + slot * (i + 0.5)
        svg.appendChild(vizNode('text', { x, y: H - 10, class: 'dsh-wb-viz-axis', 'text-anchor': 'middle' }, spec.labels[i]))
      }

      if (spec.type === 'line') {
        spec.series.forEach((s, si) => {
          const pts = s.values.map((v, i) => (padL + slot * (i + 0.5)) + ',' + yOf(v))
          svg.appendChild(vizNode('polyline', {
            points: pts.join(' '), fill: 'none', stroke: 'var(--wb-viz-c' + ((si % 5) + 1) + ')',
            'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round',
          }))
          s.values.forEach((v, i) => {
            svg.appendChild(vizNode('circle', {
              cx: padL + slot * (i + 0.5), cy: yOf(v), r: 2.5,
              fill: 'var(--wb-viz-c' + ((si % 5) + 1) + ')',
            }))
          })
        })
      } else {
        const m = spec.series.length
        const bw = Math.max(2, Math.min(28, slot * 0.72 / m))
        spec.series.forEach((s, si) => {
          s.values.forEach((v, i) => {
            const x = padL + slot * (i + 0.5) - (bw * m) / 2 + si * bw
            const y = yOf(v)
            svg.appendChild(vizNode('rect', {
              x, y: Math.min(y, base), width: Math.max(1, bw - 1), height: Math.max(1, Math.abs(base - y)), rx: 2,
              fill: 'var(--wb-viz-c' + ((si % 5) + 1) + ')',
            }))
          })
        })
      }
    }

    function vizPie(svg, spec, W, H) {
      const cx = W / 2
      const cy = H / 2 - 6
      const r = Math.min(W, H) / 2 - 34
      const vals = spec.series[0].values
      const total = vals.reduce((a, b) => a + Math.max(0, b), 0)
      if (total <= 0) return
      let start = -Math.PI / 2
      vals.forEach((v, i) => {
        const frac = Math.max(0, v) / total
        if (frac <= 0) return
        const end = start + frac * Math.PI * 2
        const x1 = cx + r * Math.cos(start)
        const y1 = cy + r * Math.sin(start)
        const x2 = cx + r * Math.cos(end)
        const y2 = cy + r * Math.sin(end)
        const large = frac > 0.5 ? 1 : 0
        const d = 'M ' + cx + ' ' + cy + ' L ' + x1 + ' ' + y1
          + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2 + ' ' + y2 + ' Z'
        svg.appendChild(vizNode('path', { d, fill: 'var(--wb-viz-c' + ((i % 5) + 1) + ')', stroke: 'var(--wb-viz-pie-gap)', 'stroke-width': 1.5 }))
        start = end
      })
      // 扇区标签（占比够大才标，避免糊成一团）
      start = -Math.PI / 2
      vals.forEach((v) => {
        const frac = Math.max(0, v) / total
        if (frac >= 0.06) {
          const mid = start + frac * Math.PI
          const lx = cx + r * 0.62 * Math.cos(mid)
          const ly = cy + r * 0.62 * Math.sin(mid)
          svg.appendChild(vizNode('text', { x: lx, y: ly + 4, class: 'dsh-wb-viz-pie-label', 'text-anchor': 'middle' }, Math.round(frac * 100) + '%'))
        }
        start += frac * Math.PI * 2
      })
    }
