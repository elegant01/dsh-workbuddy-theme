
    /** 会话内搜索：跟随 pets 总开关、无独立开关行（沿用 theme 时代的常驻口径）。
     *  Ctrl+F 或会话头「搜索」按钮唤起浮层，在当前会话已加载的消息
     *  （[data-conversation-scroll] 内文本）里查找并高亮。
     *  高亮用 <mark> 注入：拆文本节点包住命中（宿主 Chromium 实测 ::highlight()
     *  不渲染），扫描前先还原旧 mark、扫描期间断开 MutationObserver 防自触发；
     *  React 重渲染冲掉 mark 由重扫兜底。 */
    const searchListeners = new Set()
    /** pets 总开关关闭时收起还开着的浮层；快捷键与按钮本身按 petsEnabled 门控。 */
    function applySearchGate() {
      if (petsEnabled()) return
      for (const fn of searchListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }

    const SEARCH = (() => {
      const MARK_CLASS = 'dsh-wb-hit'
      /** 命中范围筛选：全部 / 用户气泡 / 助手正文 / 工具调用。 */
      const FILTER_OPTIONS = [
        { id: 'all', label: '全部' },
        { id: 'user', label: '用户' },
        { id: 'assistant', label: '助手' },
        { id: 'tool', label: '工具' },
      ]
      let root = null
      let input = null
      let count = null
      let filterWrap = null
      let filterBtn = null
      let filterLabel = null
      let filterMenu = null
      let isOpen = false
      let filter = 'all'
      let groups = []
      let index = -1
      let observer = null
      let rescanTimer = null
      /** 重复求值接管后置真：本闭包已死，open 等入口全部空转，
       *  防止旧 keydown 监听再造出新浮层。 */
      let retired = false
      /** 当前带 is-cur 的组下标：翻页只动新旧两组，不再全量 toggle。 */
      let curGroup = -1
      /** 上一次成功扫描的现场快照：滚动/ MutationObserver 触发的重扫先比对，
       *  作用域、文本、关键词都没变且高亮未被 React 冲掉就直接跳过重建。 */
      let lastScope = null
      let lastText = ''
      let lastQuery = ''
      let lastFilter = 'all'
      let markTotal = 0

      /** 文本段归属：用户气泡（UserMessageBubble 发的 data-message-bubble）、
       *  工具行（ToolRow 根的 data-tool），其余会话正文都算助手。 */
      function roleOfText(node) {
        const el = node.parentElement
        if (el === null || typeof el.closest !== 'function') return 'assistant'
        if (el.closest('[data-message-bubble]') !== null) return 'user'
        if (el.closest('[data-tool]') !== null) return 'tool'
        return 'assistant'
      }


      /** 搜索范围：页面上可能同时挂着多个会话容器（后台会话），querySelector
       *  拿第一个常是隐藏的空壳。挑可见且有消息内容的；都没有再退消息气泡的
       *  公共祖先（容器锚点漂移时的兜底）。 */
      function isVisible(el) {
        if (typeof el.checkVisibility === 'function') {
          try { return el.checkVisibility({ checkVisibilityCSS: true }) } catch { /* 老参数兜底 */ }
        }
        return el.getClientRects().length > 0
      }
      function hasMessages(el) {
        return el.querySelector('[data-message-bubble],[class*="_markdown"]') !== null
      }
      function scopeForSearch() {
        const list = document.querySelectorAll('[data-conversation-scroll]')
        for (const el of list) { if (isVisible(el) && hasMessages(el)) return el }
        for (const el of list) { if (isVisible(el)) return el }
        const bubbles = [...document.querySelectorAll('[data-message-bubble]')].filter(isVisible)
        if (bubbles.length > 0) {
          let ancestor = bubbles[0].parentElement
          while (ancestor !== null && !ancestor.contains(bubbles[bubbles.length - 1])) ancestor = ancestor.parentElement
          if (ancestor !== null) return ancestor
        }
        return list.length > 0 ? list[0] : null
      }

      /** 浮层定位到会话滚动容器顶部居中（不压标题栏），随会话切换/窗口变化重摆。 */
      function positionBar() {
        const scope = scopeForSearch()
        if (scope === null || root === null) return
        const rect = scope.getBoundingClientRect()
        if (rect.width <= 0 && rect.height <= 0) return
        root.style.left = String(rect.left + rect.width / 2) + 'px'
        root.style.top = String(Math.max(rect.top + 10, 10)) + 'px'
      }

      /** 摘掉上一次注入的 mark（含 React 重渲染后的残留），文本节点放回原位；
       *  不做 normalize —— 合并文本节点会让 React 持有的引用失效。 */
      function unwrapMarks() {
        const nodes = document.querySelectorAll('mark.' + MARK_CLASS)
        for (const node of nodes) {
          const parent = node.parentNode
          if (parent === null) continue
          while (node.firstChild) parent.insertBefore(node.firstChild, node)
          node.remove()
        }
      }

      /** 只切换新旧两组的 is-cur：命中量大时逐组 toggle 全部 mark 是翻页卡顿的主源。 */
      function setCurrent() {
        if (curGroup !== index) {
          if (curGroup >= 0 && curGroup < groups.length) {
            for (const mark of groups[curGroup]) mark.classList.remove('is-cur')
          }
          if (index >= 0 && index < groups.length) {
            for (const mark of groups[index]) mark.classList.add('is-cur')
          }
          curGroup = index
        }
        count.textContent = groups.length === 0 ? '无结果' : String(index + 1) + '/' + String(groups.length)
      }

      function jump() {
        if (index < 0 || index >= groups.length) return
        const el = groups[index][0]
        if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'center' })
        setCurrent()
      }

      /** 全文拼接后跨节点查找：语法高亮/富文本会把一个词拆进多个文本节点，
       *  单节点匹配会漏。相邻文本节点不同父元素时插入边界，避免跨消息误拼。
       *  命中收集后按文档序倒序注入，同一文本节点内的偏移不会被前面的拆分打乱。
       *  大数据量口径：小写化只算一次、命中按段双指针归组，均为 O(全文+命中数)。 */
      function run(autofocus) {
        // 先断 observer 再动 DOM：拆 mark 的变更不能回流成下一次重扫（否则死循环闪烁）
        if (observer !== null) observer.disconnect()
        unwrapMarks()
        const query = input.value.trim()
        const prevIndex = index
        groups = []
        index = -1
        curGroup = -1
        lastScope = null
        lastText = ''
        lastQuery = query
        lastFilter = filter
        markTotal = 0
        if (query === '') { count.textContent = ''; return }
        const scope = scopeForSearch()
        if (scope === null) { count.textContent = '未找到会话区'; return }
        const needle = query.toLowerCase()
        const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            const parent = node.parentElement
            if (parent === null) return NodeFilter.FILTER_REJECT
            const tag = parent.tagName
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA' || tag === 'MARK') return NodeFilter.FILTER_REJECT
            // 搜索浮层自身、以及 composer（[data-composer-seat] 在 data-conversation-scroll 里面，
            // 是 Lexical contenteditable）：Lexical 对账会把外来 mark 当脏 DOM 回滚，
            // 用户在输入框里正在打的字会被清掉，必须整棵排除
            if (typeof parent.closest === 'function' && parent.closest('.dsh-wb-search,[data-composer-seat],[contenteditable]') !== null) return NodeFilter.FILTER_REJECT
            return NodeFilter.FILTER_ACCEPT
          },
        })
        // 拼接全文并记录每个文本节点的全局偏移与长度（长度落缓存，后面不再回读 DOM）
        const segments = []
        let whole = ''
        while (walker.nextNode()) {
          const node = walker.currentNode
          const text = node.nodeValue
          if (!text) continue
          const last = segments[segments.length - 1]
          if (last !== undefined && last.node.parentElement !== node.parentElement) whole += '\n'
          segments.push({ node, at: whole.length, len: text.length, role: roleOfText(node) })
          whole += text
        }
        const hits = []
        const lowered = whole.toLowerCase()
        let from = 0
        for (;;) {
          const at = lowered.indexOf(needle, from)
          if (at < 0) break
          hits.push([at, at + needle.length])
          from = at + needle.length
        }
        // 命中按段归组：hits 与 segments 均升序，双指针一遍走完。
        // （旧实现每个命中都倒扫全部段，O(命中数×段数) 且每轮都回读 nodeValue）
        // 筛选：命中按起始段归属分类（跨段命中归起始段那类），计数与跳转只算留下的。
        const remap = new Array(hits.length).fill(-1)
        if (filter !== 'all') {
          let fi = 0
          for (let h = 0; h < hits.length; h++) {
            while (fi < segments.length && segments[fi].at + segments[fi].len <= hits[h][0]) fi++
            if (fi < segments.length && segments[fi].role === filter) remap[h] = 0
          }
        } else {
          remap.fill(0)
        }
        let kept = 0
        for (let h = 0; h < hits.length; h++) {
          if (remap[h] === 0) { remap[h] = kept; kept += 1 }
        }
        const perSeg = []
        let si = 0
        for (let h = 0; h < hits.length; h++) {
          const hitStart = hits[h][0]
          const hitEnd = hits[h][1]
          while (si < segments.length && segments[si].at + segments[si].len <= hitStart) si++
          if (remap[h] < 0) continue
          for (let k = si; k < segments.length && segments[k].at < hitEnd; k++) {
            const seg = segments[k]
            const s = Math.max(seg.at, hitStart) - seg.at
            const e = Math.min(seg.at + seg.len, hitEnd) - seg.at
            let arr = perSeg[k]
            if (arr === undefined) { arr = []; perSeg[k] = arr }
            arr.push([s, e, h])
          }
        }
        groups = []
        for (let h = 0; h < hits.length; h++) { if (remap[h] >= 0) groups.push([]) }
        for (let k = segments.length - 1; k >= 0; k--) {
          const arr = perSeg[k]
          if (arr === undefined) continue
          const seg = segments[k]
          for (let i = arr.length - 1; i >= 0; i--) {
            const [s, e, h] = arr[i]
            const mark = document.createElement('mark')
            mark.className = MARK_CLASS
            seg.node.splitText(e)
            const mid = seg.node.splitText(s)
            seg.node.parentElement.insertBefore(mark, mid)
            mark.appendChild(mid)
            groups[remap[h]].push(mark)
          }
        }
        for (const group of groups) group.reverse()
        for (const group of groups) markTotal += group.length
        lastScope = scope
        lastText = scope.textContent
        if (observer !== null) observer.observe(document.body, { childList: true, subtree: true, characterData: true })
        if (groups.length > 0) {
          index = autofocus ? 0 : Math.min(Math.max(prevIndex, 0), groups.length - 1)
          if (autofocus) jump()
          else setCurrent()
        } else {
          setCurrent()
        }
      }

      function rescan() {
        if (!isOpen || input.value.trim() === '') return
        positionBar()
        // 快路径：作用域/文本/关键词都没变且高亮数量对得上（未被 React 冲掉）就不用重建。
        // 滚动触发的重扫大多落在这里，原来每次滚动停顿都要全量拆 mark 重扫一遍。
        if (scopeForSearch() === lastScope && lastScope !== null && input.value.trim() === lastQuery
          && filter === lastFilter
          && lastScope.textContent === lastText
          && document.querySelectorAll('mark.' + MARK_CLASS).length === markTotal) return
        run(false)
      }

      function scheduleRescan() {
        if (rescanTimer !== null) return
        rescanTimer = setTimeout(() => { rescanTimer = null; rescan() }, 300)
      }

      function startWatch() {
        if (typeof MutationObserver !== 'undefined' && observer === null) {
          observer = new MutationObserver(scheduleRescan)
          observer.observe(document.body, { childList: true, subtree: true, characterData: true })
        }
        window.addEventListener('scroll', scheduleRescan, true)
        window.addEventListener('resize', positionBar)
      }

      function stopWatch() {
        if (observer !== null) { observer.disconnect(); observer = null }
        window.removeEventListener('scroll', scheduleRescan, true)
        window.removeEventListener('resize', positionBar)
        if (rescanTimer !== null) { clearTimeout(rescanTimer); rescanTimer = null }
      }

      function step(delta) {
        if (groups.length === 0) { run(true); return }
        index = (index + delta + groups.length) % groups.length
        jump()
      }

      /** 筛选菜单：按钮常驻显示当前档，菜单点外面或 Esc 收起。 */
      function syncFilterUi() {
        if (filterLabel === null || filterMenu === null) return
        const opt = FILTER_OPTIONS.find((item) => item.id === filter)
        filterLabel.textContent = opt === undefined ? '全部' : opt.label
        for (const item of filterMenu.children) {
          const on = item.getAttribute('data-filter') === filter
          item.setAttribute('aria-checked', on ? 'true' : 'false')
          item.classList.toggle('is-on', on)
        }
      }
      function onFilterOutside(event) {
        if (filterWrap !== null && event.target instanceof Node && filterWrap.contains(event.target)) return
        closeFilterMenu()
      }
      function openFilterMenu() {
        if (filterMenu === null) return
        filterMenu.hidden = false
        filterBtn.setAttribute('aria-expanded', 'true')
        document.addEventListener('mousedown', onFilterOutside, true)
      }
      function closeFilterMenu() {
        if (filterMenu === null || filterMenu.hidden) return
        filterMenu.hidden = true
        filterBtn.setAttribute('aria-expanded', 'false')
        document.removeEventListener('mousedown', onFilterOutside, true)
      }
      function setFilter(id) {
        filter = id
        syncFilterUi()
        closeFilterMenu()
        if (input.value.trim() !== '') { index = -1; run(true) }
        input.focus()
      }

      function ensureDom() {
        if (root !== null) return
        root = document.createElement('div')
        root.className = 'dsh-wb-search'
        root.setAttribute('role', 'search')
        root.setAttribute('aria-label', '会话内搜索')
        root.hidden = true
        const icon = document.createElement('span')
        icon.className = 'dsh-wb-search-icon'
        icon.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'
        input = document.createElement('input')
        input.className = 'dsh-wb-search-input'
        input.type = 'text'
        input.placeholder = '在会话中搜索'
        input.spellcheck = false
        filterWrap = document.createElement('span')
        filterWrap.className = 'dsh-wb-search-filterwrap'
        filterBtn = document.createElement('button')
        filterBtn.type = 'button'
        filterBtn.className = 'dsh-wb-search-filter'
        filterBtn.title = '筛选命中范围'
        filterBtn.setAttribute('aria-label', '筛选命中范围')
        filterBtn.setAttribute('aria-haspopup', 'menu')
        filterBtn.setAttribute('aria-expanded', 'false')
        filterLabel = document.createElement('span')
        const filterCaret = document.createElement('span')
        filterCaret.className = 'dsh-wb-search-filter-caret'
        filterCaret.innerHTML = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
        filterBtn.append(filterLabel, filterCaret)
        filterMenu = document.createElement('div')
        filterMenu.className = 'dsh-wb-search-filter-menu'
        filterMenu.setAttribute('role', 'menu')
        filterMenu.hidden = true
        for (const opt of FILTER_OPTIONS) {
          const item = document.createElement('button')
          item.type = 'button'
          item.className = 'dsh-wb-search-filter-item'
          item.setAttribute('role', 'menuitemradio')
          item.setAttribute('data-filter', opt.id)
          const text = document.createElement('span')
          text.textContent = opt.label
          const check = document.createElement('span')
          check.className = 'dsh-wb-search-filter-check'
          check.setAttribute('aria-hidden', 'true')
          check.textContent = '✓'
          item.append(text, check)
          item.addEventListener('click', () => setFilter(opt.id))
          filterMenu.appendChild(item)
        }
        filterBtn.addEventListener('click', () => {
          if (filterMenu.hidden) openFilterMenu()
          else closeFilterMenu()
        })
        filterWrap.append(filterBtn, filterMenu)
        syncFilterUi()
        count = document.createElement('span')
        count.className = 'dsh-wb-search-count'
        const sep = document.createElement('span')
        sep.className = 'dsh-wb-search-sep'
        const mkBtn = (act, title, svg) => {
          const btn = document.createElement('button')
          btn.type = 'button'
          btn.className = 'dsh-wb-search-btn'
          btn.title = title
          btn.setAttribute('aria-label', title)
          btn.innerHTML = svg
          btn.addEventListener('click', () => {
            if (act === 'close') close()
            else { if (input.value.trim() === '') { run(true) } step(act === 'next' ? 1 : -1) }
          })
          return btn
        }
        const prev = mkBtn('prev', '上一个（Shift+Enter）', '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>')
        const next = mkBtn('next', '下一个（Enter）', '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>')
        const closeBtn = mkBtn('close', '关闭（Esc）', '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>')
        root.append(icon, input, filterWrap, count, sep, prev, next, closeBtn)
        document.body.appendChild(root)
        let inputTimer = null
        input.addEventListener('input', () => {
          if (inputTimer !== null) clearTimeout(inputTimer)
          inputTimer = setTimeout(() => { inputTimer = null; index = -1; run(true) }, 200)
        })
        input.addEventListener('keydown', (event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            step(event.shiftKey ? -1 : 1)
          } else if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            // 菜单开着先收菜单，再按一次才关整个浮层
            if (filterMenu !== null && !filterMenu.hidden) { closeFilterMenu(); return }
            close()
          }
        })
      }

      /** 打开浮层。initialQuery 用于「搜这段」：带初词打开并立即高亮。 */
      function open(initialQuery) {
        if (retired) return
        const preset = typeof initialQuery === 'string' ? initialQuery : ''
        if (isOpen) {
          if (preset !== '') {
            input.value = preset
            index = -1
            run(true)
          } else {
            input.select()
          }
          return
        }
        ensureDom()
        if (preset !== '') input.value = preset
        positionBar()
        isOpen = true
        root.hidden = false
        input.focus()
        if (preset !== '') {
          index = -1
        } else {
          input.select()
        }
        startWatch()
        if (input.value.trim() !== '') run(true)
      }

      function close() {
        if (!isOpen) return
        isOpen = false
        closeFilterMenu()
        root.hidden = true
        stopWatch()
        unwrapMarks()
        groups = []
        index = -1
        curGroup = -1
        lastScope = null
        lastText = ''
        lastQuery = ''
        markTotal = 0
        count.textContent = ''
      }

      function dispose() {
        close()
        document.removeEventListener('mousedown', onFilterOutside, true)
        if (root !== null) {
          root.remove()
          root = null
          input = null
          count = null
          filterWrap = null
          filterBtn = null
          filterLabel = null
          filterMenu = null
        }
        searchListeners.delete(gateWatcher)
      }

      /** 宿主重复求值 client.js 时由新闭包调用：永久停用本闭包（拆浮层、收监听），
       *  之后旧 keydown 等残留入口调 open 会直接空转。 */
      function retire() {
        retired = true
        dispose()
      }

      /** pets 总开关关掉时收起浮层、清高亮。 */
      const gateWatcher = () => { if (!petsEnabled()) close() }
      searchListeners.add(gateWatcher)

      return { open, close, dispose, retire }
    })()

    /** 宿主要在会话窗口/视图重挂载时可能重复求值 client.js，每次求值都会造一个
     *  新的 SEARCH 闭包：不处理的话旧浮层留在 body 上没人收，叠出多个搜索框。
     *  用 window 上的交接位让新闭包退役旧闭包。 */
    const prevSearch = window.__dshFamiliarsSearch
    if (prevSearch !== null && typeof prevSearch === 'object' && typeof prevSearch.retire === 'function') {
      try { prevSearch.retire() } catch { /* 旧闭包退役失败不挡新闭包 */ }
    }
    window.__dshFamiliarsSearch = { retire: () => SEARCH.retire() }

    /** 全局快捷键：Ctrl+F / Cmd+F 唤起（capture 拦截，避免宿主与浏览器内置查找抢占）。 */
    function installSearchHooks() {
      const onKey = (event) => {
        if (!petsEnabled()) return
        if ((event.ctrlKey || event.metaKey) && !event.altKey && String(event.key).toLowerCase() === 'f') {
          event.preventDefault()
          event.stopPropagation()
          SEARCH.open()
        }
      }
      window.addEventListener('keydown', onKey, true)
      return () => window.removeEventListener('keydown', onKey, true)
    }

    /** 会话头「搜索」按钮：点开或 Ctrl+F 唤起会话内搜索浮层（常驻）。 */
    function makeSearchButton(React) {
      const SEARCH_SVG = React.createElement('svg', {
        xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24',
        width: 16, height: 16, fill: 'none', 'aria-hidden': 'true',
        stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round',
      },
        React.createElement('circle', { cx: 11, cy: 11, r: 7 }),
        React.createElement('path', { d: 'm20 20-3.5-3.5' }),
      )
      return function WorkBuddySearch() {
        return React.createElement('button', {
          type: 'button',
          className: 'dsh-wb-search-trigger',
          'aria-label': '搜索会话（Ctrl+F）',
          title: '搜索会话（Ctrl+F）',
          onClick: () => SEARCH.open(),
        }, SEARCH_SVG)
      }
    }
