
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
      let root = null
      let input = null
      let count = null
      let isOpen = false
      let groups = []
      let index = -1
      let observer = null
      let rescanTimer = null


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
        return el.querySelector('[data-message-bubble],[class*="_markdown_"]') !== null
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

      function setCurrent() {
        for (let i = 0; i < groups.length; i++) {
          for (const mark of groups[i]) mark.classList.toggle('is-cur', i === index)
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
       *  命中收集后按文档序倒序注入，同一文本节点内的偏移不会被前面的拆分打乱。 */
      function run(autofocus) {
        // 先断 observer 再动 DOM：拆 mark 的变更不能回流成下一次重扫（否则死循环闪烁）
        if (observer !== null) observer.disconnect()
        unwrapMarks()
        const query = input.value.trim()
        const prevIndex = index
        groups = []
        index = -1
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
            if (typeof parent.closest === 'function' && parent.closest('.dsh-wb-search') !== null) return NodeFilter.FILTER_REJECT
            return NodeFilter.FILTER_ACCEPT
          },
        })
        // 拼接全文并记录每个文本节点的全局偏移
        const segments = []
        let whole = ''
        while (walker.nextNode()) {
          const node = walker.currentNode
          const text = node.nodeValue
          if (!text) continue
          const last = segments[segments.length - 1]
          if (last !== undefined && last.node.parentElement !== node.parentElement) whole += '\n'
          segments.push({ node, at: whole.length })
          whole += text
        }
        const hits = []
        let from = 0
        for (;;) {
          const at = whole.toLowerCase().indexOf(needle, from)
          if (at < 0) break
          hits.push([at, at + needle.length])
          from = at + needle.length
        }
        for (let i = hits.length - 1; i >= 0; i--) {
          const [hitStart, hitEnd] = hits[i]
          const group = []
          for (let s = segments.length - 1; s >= 0; s--) {
            const seg = segments[s]
            const nodeLen = seg.node.nodeValue.length
            const segEnd = seg.at + nodeLen
            if (segEnd <= hitStart || seg.at >= hitEnd) continue
            const start = Math.max(seg.at, hitStart) - seg.at
            const end = Math.min(segEnd, hitEnd) - seg.at
            const mark = document.createElement('mark')
            mark.className = MARK_CLASS
            seg.node.splitText(end)
            const mid = seg.node.splitText(start)
            seg.node.parentElement.insertBefore(mark, mid)
            mark.appendChild(mid)
            group.push(mark)
          }
          group.reverse()
          groups.push(group)
        }
        groups.reverse()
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
        root.append(icon, input, count, sep, prev, next, closeBtn)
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
            close()
          }
        })
      }

      function open() {
        if (isOpen) { input.select(); return }
        ensureDom()
        positionBar()
        isOpen = true
        root.hidden = false
        input.focus()
        input.select()
        startWatch()
        if (input.value.trim() !== '') run(true)
      }

      function close() {
        if (!isOpen) return
        isOpen = false
        root.hidden = true
        stopWatch()
        unwrapMarks()
        groups = []
        index = -1
        count.textContent = ''
      }

      function dispose() {
        close()
        if (root !== null) { root.remove(); root = null; input = null; count = null }
        searchListeners.delete(gateWatcher)
      }

      /** pets 总开关关掉时收起浮层、清高亮。 */
      const gateWatcher = () => { if (!petsEnabled()) close() }
      searchListeners.add(gateWatcher)

      return { open, close, dispose }
    })()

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
      return function WorkBuddySearch() {
        return React.createElement('button', {
          type: 'button',
          className: 'dsh-wb-stat dsh-wb-search-trigger',
          'aria-label': '搜索会话（Ctrl+F）',
          onClick: () => SEARCH.open(),
        }, React.createElement('span', { className: 'dsh-wb-stat-value' }, '搜索'))
      }
    }
