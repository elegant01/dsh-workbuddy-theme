    /* ---------------- 应用导航坞 ----------------
     * 宿主已有全局面板、固定入口与页面切换；这里只把面板列重排成左轨，
     * 并补充入口排序。不要在导航项上另写页面或 fiber 操作回调。 */
    const NAV_DOCK_KEY = 'dsh-workbuddy-theme:nav-dock'
    const NAV_DOCK_MODE_KEY = 'dsh-workbuddy-theme:nav-dock-mode'
    const NAV_DOCK_ORDER_KEY = 'dsh-workbuddy-theme:nav-dock-order'

    function navDockEnabled() {
      try { return localStorage.getItem(NAV_DOCK_KEY) !== '0' } catch { return true }
    }

    function navDockMode() {
      try { return localStorage.getItem(NAV_DOCK_MODE_KEY) === 'full' ? 'full' : 'mini' } catch { return 'mini' }
    }

    function writeNavDock(on) {
      try {
        if (on) localStorage.removeItem(NAV_DOCK_KEY)
        else localStorage.setItem(NAV_DOCK_KEY, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
      applyNavDockGate()
    }

    function writeNavDockMode(mode) {
      try {
        if (mode === 'full') localStorage.setItem(NAV_DOCK_MODE_KEY, 'full')
        else localStorage.removeItem(NAV_DOCK_MODE_KEY)
      } catch { /* 隐私模式写不了，忽略 */ }
      applyNavDockGate()
    }

    function applyNavDockGate() {
      const on = isEnabled() && navDockEnabled()
      document.documentElement.setAttribute('data-dsh-wb-nav', on ? 'on' : 'off')
      document.documentElement.setAttribute('data-dsh-wb-nav-mode', navDockMode())
      notifyGate()
    }

    function readNavDockOrder() {
      try {
        const value = JSON.parse(localStorage.getItem(NAV_DOCK_ORDER_KEY) || '[]')
        if (!Array.isArray(value)) return []
        return value.filter((id, index) => typeof id === 'string' && /^[\w.-]{1,80}$/.test(id) && value.indexOf(id) === index).slice(0, 40)
      } catch { return [] }
    }

    function writeNavDockOrder(ids) {
      try {
        if (ids.length === 0) localStorage.removeItem(NAV_DOCK_ORDER_KEY)
        else localStorage.setItem(NAV_DOCK_ORDER_KEY, JSON.stringify(ids))
      } catch { /* 隐私模式写不了，忽略 */ }
    }

    function navDockPanelId(entry) {
      let fiber = null
      for (const key of Object.getOwnPropertyNames(entry)) {
        if (key.startsWith('__reactFiber$')) { fiber = entry[key]; break }
      }
      let node = fiber
      for (let depth = 0; node !== null && depth < 6; depth += 1) {
        const props = node.memoizedProps
        if (props !== null && typeof props === 'object' && typeof props.id === 'string'
          && typeof props.selectPanel === 'function') return props.id
        node = node.return
      }
      return ''
    }

    function installNavDock() {
      let draggedId = ''
      let observer = null
      let resizeObserver = null
      let tip = null
      let tipRow = null
      let pendingTipRow = null
      let tipTimer = null
      const frameLayouts = new Map()

      function entriesOf(list) {
        return [...list.querySelectorAll(':scope > .wtg9ga_panelEntry')]
          .map((element) => ({ element, id: navDockPanelId(element) }))
          .filter((entry) => entry.id !== '')
      }

      function orderedIds(list) {
        return entriesOf(list).sort((a, b) => {
          const delta = Number(getComputedStyle(a.element).order) - Number(getComputedStyle(b.element).order)
          return delta
        }).map((entry) => entry.id)
      }

      function navDockTipLabel(row) {
        const root = row.closest('.wtg9ga_root')
        if (!isEnabled() || !navDockEnabled() || navDockMode() !== 'mini' || root === null
          || root.classList.contains('wtg9ga_collapsed') || root.getAttribute('role') === 'dialog') return ''
        return row.getAttribute('aria-label') || ''
      }

      function hideTip() {
        if (tipTimer !== null) clearTimeout(tipTimer)
        tipTimer = null
        pendingTipRow = null
        tipRow = null
        tip?.remove()
        tip = null
      }

      function showTip(row) {
        tipTimer = null
        pendingTipRow = null
        const label = navDockTipLabel(row)
        if (label === '' || !row.isConnected) return
        hideTip()
        tipRow = row
        // 复用宿主 Tooltip 泡泡，黑底白字与原生菜单提示一致。
        tip = document.createElement('div')
        tip.className = 'eHXGia_bubble'
        tip.setAttribute('data-portal', '')
        tip.setAttribute('role', 'tooltip')
        tip.textContent = label
        document.body.appendChild(tip)
        const anchor = row.getBoundingClientRect()
        const width = tip.offsetWidth
        const height = tip.offsetHeight
        const left = Math.max(12, Math.min(anchor.right + 8, window.innerWidth - width - 12))
        const top = Math.max(12, Math.min(anchor.top + (anchor.height - height) / 2, window.innerHeight - height - 12))
        tip.style.left = Math.round(left) + 'px'
        tip.style.top = Math.round(top) + 'px'
      }

      function scheduleTip(row) {
        if (navDockTipLabel(row) === '') return
        hideTip()
        pendingTipRow = row
        tipTimer = setTimeout(() => showTip(row), 500)
      }

      function onTipOver(event) {
        const row = event.target.closest('.wtg9ga_panelRow')
        if (row === null || (event.relatedTarget instanceof Node && row.contains(event.relatedTarget))) return
        scheduleTip(row)
      }

      function onTipOut(event) {
        const row = event.target.closest('.wtg9ga_panelRow')
        if (row === null || (event.relatedTarget instanceof Node && row.contains(event.relatedTarget))) return
        if (row === tipRow || row === pendingTipRow) hideTip()
      }

      function syncFrameLayout(root, split) {
        const frame = root.closest('.mP3x-q_frame')
        if (frame === null) return false
        const current = frame.style.gridTemplateColumns
        const previous = frameLayouts.get(frame)
        const source = previous !== undefined && current === previous.applied ? previous.source : current
        const match = source.match(/^(\d+(?:\.\d+)?)px\s+(.+)$/)
        const handle = frame.querySelector(':scope > .mP3x-q_handle[data-side="sidebar"]')
        if (!split || match === null) {
          if (previous !== undefined && current === previous.applied) frame.style.gridTemplateColumns = previous.source
          frameLayouts.delete(frame)
          handle?.style.removeProperty('transform')
          return false
        }
        const rail = navDockMode() === 'full' ? 136 : 52
        const applied = (Number(match[1]) + rail) + 'px ' + match[2]
        frameLayouts.set(frame, { source, applied })
        if (current !== applied) frame.style.gridTemplateColumns = applied
        if (handle !== null && handle.style.transform !== 'translateX(var(--wb-nav-rail))') {
          handle.style.transform = 'translateX(var(--wb-nav-rail))'
        }
        return true
      }

      function syncRootWidth(root, split) {
        if (!split) {
          root.style.removeProperty('--wb-nav-panel-w')
          resizeObserver?.unobserve(root)
          return
        }
        const hostWidth = root.style.width
        if (/^\d+(?:\.\d+)?px$/.test(hostWidth) && root.style.getPropertyValue('--wb-nav-panel-w') !== hostWidth) {
          root.style.setProperty('--wb-nav-panel-w', hostWidth)
        }
        resizeObserver?.observe(root)
      }

      function sync() {
        const on = isEnabled() && navDockEnabled()
        const saved = readNavDockOrder()
        if ((!on || navDockMode() !== 'mini') || (tipRow !== null && !tipRow.isConnected)) hideTip()
        for (const root of document.querySelectorAll('.wtg9ga_root')) {
          const eligible = on && !root.classList.contains('wtg9ga_collapsed') && root.getAttribute('role') !== 'dialog'
          const split = syncFrameLayout(root, eligible)
          syncRootWidth(root, split)
          for (const list of root.querySelectorAll(':scope .wtg9ga_panelList')) {
            list.removeAttribute('title')
            const entries = entriesOf(list)
            for (let index = 0; index < entries.length; index += 1) {
              const { element, id } = entries[index]
              element.draggable = split
              element.dataset.dshWbPanelId = split ? id : ''
              if (split && saved.includes(id)) element.style.order = String(saved.indexOf(id) + 1)
              else element.style.removeProperty('order')
              element.querySelector('.wtg9ga_panelRow')?.removeAttribute('title')
            }
            const more = list.querySelector(':scope > .wtg9ga_moreAnchor')
            if (more !== null) {
              if (split) more.style.order = '10000'
              else more.style.removeProperty('order')
              more.querySelector('.wtg9ga_panelRow')?.removeAttribute('title')
            }
          }
        }
      }

      function move(list, id, targetId) {
        const ids = orderedIds(list)
        const from = ids.indexOf(id)
        const to = ids.indexOf(targetId)
        if (from < 0 || to < 0 || from === to) return
        const [moved] = ids.splice(from, 1)
        ids.splice(to, 0, moved)
        writeNavDockOrder(ids)
        sync()
      }

      function onDragStart(event) {
        hideTip()
        const entry = event.target.closest('.wtg9ga_panelEntry[draggable="true"]')
        if (entry === null) return
        draggedId = navDockPanelId(entry)
        if (draggedId === '') return
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', draggedId)
      }

      function onDragOver(event) {
        const entry = event.target.closest('.wtg9ga_panelEntry[draggable="true"]')
        if (entry === null || draggedId === '') return
        event.preventDefault()
        entry.classList.add('is-drag-over')
      }

      function onDragLeave(event) {
        event.target.closest('.wtg9ga_panelEntry')?.classList.remove('is-drag-over')
      }

      function onDrop(event) {
        const entry = event.target.closest('.wtg9ga_panelEntry[draggable="true"]')
        if (entry === null || draggedId === '') return
        event.preventDefault()
        const list = entry.closest('.wtg9ga_panelList')
        move(list, draggedId, navDockPanelId(entry))
        draggedId = ''
        for (const el of document.querySelectorAll('.wtg9ga_panelEntry.is-drag-over')) el.classList.remove('is-drag-over')
      }

      function onKeyDown(event) {
        if (!event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return
        const button = event.target.closest('.wtg9ga_panelRow')
        const entry = button?.closest('.wtg9ga_panelEntry[draggable="true"]')
        if (entry === null || entry === undefined) return
        const list = entry.closest('.wtg9ga_panelList')
        const ids = orderedIds(list)
        const id = navDockPanelId(entry)
        const index = ids.indexOf(id)
        const target = event.key === 'ArrowUp' ? index - 1 : index + 1
        if (index < 0 || target < 0 || target >= ids.length) return
        event.preventDefault()
        move(list, id, ids[target])
        list.querySelector('[data-dsh-wb-panel-id="' + id + '"] .wtg9ga_panelRow')?.focus()
      }

      resizeObserver = new ResizeObserver((records) => {
        for (const record of records) {
          const root = record.target
          const eligible = isEnabled() && navDockEnabled() && !root.classList.contains('wtg9ga_collapsed') && root.getAttribute('role') !== 'dialog'
          const split = syncFrameLayout(root, eligible)
          syncRootWidth(root, split)
        }
      })
      observer = new MutationObserver((records) => {
        const relevant = records.some((record) => {
          if (record.attributeName === 'style') {
            return record.target instanceof Element && record.target.matches('.mP3x-q_frame, .mP3x-q_handle[data-side="sidebar"], .wtg9ga_root')
          }
          if (record.target instanceof Element && record.target.closest('.wtg9ga_root') !== null) return true
          return [...record.addedNodes].some((node) => node instanceof Element
            && (node.matches('.wtg9ga_root') || node.querySelector('.wtg9ga_root') !== null))
        })
        if (relevant) sync()
      })
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'role', 'aria-label', 'style'] })
      gateListeners.add(sync)
      document.addEventListener('dragstart', onDragStart)
      document.addEventListener('dragover', onDragOver)
      document.addEventListener('dragleave', onDragLeave)
      document.addEventListener('drop', onDrop)
      document.addEventListener('keydown', onKeyDown)
      document.addEventListener('pointerover', onTipOver)
      document.addEventListener('pointerout', onTipOut)
      document.addEventListener('focusin', onTipOver)
      document.addEventListener('focusout', onTipOut)
      document.addEventListener('pointerdown', hideTip)
      document.addEventListener('scroll', hideTip, true)
      window.addEventListener('resize', hideTip)
      window.addEventListener('blur', hideTip)
      sync()

      return () => {
        observer.disconnect()
        resizeObserver.disconnect()
        hideTip()
        document.documentElement.removeAttribute('data-dsh-wb-nav')
        document.documentElement.removeAttribute('data-dsh-wb-nav-mode')
        gateListeners.delete(sync)
        document.removeEventListener('dragstart', onDragStart)
        document.removeEventListener('dragover', onDragOver)
        document.removeEventListener('dragleave', onDragLeave)
        document.removeEventListener('drop', onDrop)
        document.removeEventListener('keydown', onKeyDown)
        document.removeEventListener('pointerover', onTipOver)
        document.removeEventListener('pointerout', onTipOut)
        document.removeEventListener('focusin', onTipOver)
        document.removeEventListener('focusout', onTipOut)
        document.removeEventListener('pointerdown', hideTip)
        document.removeEventListener('scroll', hideTip, true)
        window.removeEventListener('resize', hideTip)
        window.removeEventListener('blur', hideTip)
        for (const [frame, layout] of frameLayouts) {
          if (frame.style.gridTemplateColumns === layout.applied) frame.style.gridTemplateColumns = layout.source
          frame.querySelector(':scope > .mP3x-q_handle[data-side="sidebar"]')?.style.removeProperty('transform')
        }
        frameLayouts.clear()
        for (const root of document.querySelectorAll('.wtg9ga_root')) {
          root.style.removeProperty('--wb-nav-panel-w')
          for (const entry of root.querySelectorAll('.wtg9ga_panelEntry')) {
            entry.draggable = false
            entry.style.removeProperty('order')
            delete entry.dataset.dshWbPanelId
            entry.querySelector('.wtg9ga_panelRow')?.removeAttribute('title')
          }
          for (const list of root.querySelectorAll('.wtg9ga_panelList')) list.removeAttribute('title')
          for (const more of root.querySelectorAll('.wtg9ga_moreAnchor')) {
            more.style.removeProperty('order')
            more.querySelector('.wtg9ga_panelRow')?.removeAttribute('title')
          }
        }
      }
    }
