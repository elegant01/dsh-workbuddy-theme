    /* ---------------- 自动化任务卡片（WorkBuddy 定时任务风） ----------------
     * 从宿主行的 React fiber 读取 ScheduleCatalogEntry，补充描述、启停、立即执行与批量管理控件。
     * 启停和删除复用任务页 fiber 上的宿主注入回调，保留其授权、结果提示与目录刷新。 */
    function installAutomationCards() {
      const ROW_SELECTOR = 'button.olCj9W_row'
      const PAGE_SELECTOR = 'section[data-testid="task-manager-page"]'
      const selectedIds = new Set()
      let observer = null
      let scanTimer = null
      let pollTimer = null
      let disposed = false
      let bulkMode = false
      let deleting = false
      let pageRoot = null
      let listPane = null
      let toolbar = null
      let manageButton = null
      let allCheckbox = null
      let countLabel = null
      let deleteButton = null

      function gateOn() {
        return isEnabled() && automationCardsEnabled()
      }

      function readRecord(el) {
        let fiber = null
        for (const key of Object.getOwnPropertyNames(el)) {
          if (key.startsWith('__reactFiber$')) { fiber = el[key]; break }
        }
        let node = fiber
        for (let depth = 0; node !== null && depth < 16; depth += 1) {
          const props = node.memoizedProps
          const record = props !== null && typeof props === 'object' ? props.record : null
          if (record !== null && typeof record === 'object'
            && typeof record.id === 'string' && typeof record.status === 'string') return record
          node = node.return
        }
        return null
      }

      function readTaskActions(el) {
        let fiber = null
        for (const key of Object.getOwnPropertyNames(el)) {
          if (key.startsWith('__reactFiber$')) { fiber = el[key]; break }
        }
        let node = fiber
        for (let depth = 0; node !== null && depth < 20; depth += 1) {
          const props = node.memoizedProps
          if (props !== null && typeof props === 'object'
            && props.hostActions !== null && typeof props.hostActions === 'object'
            && typeof props.hostActions.edit === 'function'
            && typeof props.onDelete === 'function') return props
          node = node.return
        }
        return null
      }

      function ensureRowCheckbox(row, record) {
        const listItem = row.parentElement
        let checkbox = listItem.querySelector(':scope > .dsh-wb-auto-checkbox')
        if (checkbox === null) {
          checkbox = document.createElement('input')
          checkbox.type = 'checkbox'
          checkbox.className = 'dsh-wb-auto-checkbox'
          checkbox.addEventListener('click', event => event.stopPropagation())
          checkbox.addEventListener('change', () => {
            const current = readRecord(row)
            if (current === null) return
            if (checkbox.checked) selectedIds.add(current.id)
            else selectedIds.delete(current.id)
            syncToolbar()
          })
          listItem.appendChild(checkbox)
        }
        checkbox.setAttribute('aria-label', '选择任务：' + (record.name || record.prompt || record.id))
        checkbox.checked = selectedIds.has(record.id)
      }

      function enhance(row) {
        const record = readRecord(row)
        if (record === null) return
        const title = row.querySelector('.olCj9W_rowTitle')
        const summary = row.querySelector('.olCj9W_rowSummary')
        if (title === null || summary === null) return

        row.classList.add('dsh-wb-auto-card')
        let desc = row.querySelector('.dsh-wb-auto-desc')
        if (desc === null) {
          desc = document.createElement('span')
          desc.className = 'dsh-wb-auto-desc'
          title.insertAdjacentElement('afterend', desc)
        }
        const prompt = typeof record.prompt === 'string' ? record.prompt.trim() : ''
        if (desc.textContent !== prompt) desc.textContent = prompt

        const listItem = row.parentElement
        let sw = listItem.querySelector(':scope > .dsh-wb-auto-switch')
        if (sw === null) {
          sw = document.createElement('button')
          sw.type = 'button'
          sw.className = 'dsh-wb-auto-switch'
          sw.setAttribute('role', 'switch')
          sw.addEventListener('click', event => {
            event.preventDefault()
            event.stopPropagation()
            onToggle(sw, row)
          })
          listItem.appendChild(sw)
        }
        const active = record.status === 'active'
        if (!sw.classList.contains('is-pending')) {
          sw.setAttribute('aria-checked', active ? 'true' : 'false')
          sw.setAttribute('aria-label', active ? '暂停任务' : '启用任务')
          sw.disabled = record.status === 'ended'
        }

        let runButton = listItem.querySelector(':scope > .dsh-wb-auto-run')
        if (runButton === null) {
          runButton = document.createElement('button')
          runButton.type = 'button'
          runButton.className = 'dsh-wb-auto-run'
          runButton.setAttribute('aria-label', '立即执行')
          runButton.title = '立即执行'
          runButton.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5.5v13l10-6.5-10-6.5Z"/></svg>'
          runButton.addEventListener('click', event => {
            event.preventDefault()
            event.stopPropagation()
            onRun(runButton, row)
          })
          listItem.appendChild(runButton)
        }
        ensureRowCheckbox(row, record)
      }

      async function onToggle(sw, row) {
        if (sw.disabled || sw.classList.contains('is-pending')) return
        const record = readRecord(row)
        if (record === null) return
        const actions = readTaskActions(row)
        if (actions === null) {
          showModelSwitchToast('任务开关不可用：宿主任务操作尚未就绪。')
          return
        }
        const next = record.status !== 'active'
        sw.classList.add('is-pending')
        sw.setAttribute('aria-checked', next ? 'true' : 'false')
        sw.setAttribute('aria-label', next ? '暂停任务' : '启用任务')
        try {
          const result = await actions.hostActions.edit({
            id: record.id,
            action: 'update',
            patch: { active: next },
            expectedUpdatedAt: record.updatedAt ?? null,
          })
          if (result !== 'saved') {
            sw.setAttribute('aria-checked', next ? 'false' : 'true')
            sw.setAttribute('aria-label', next ? '启用任务' : '暂停任务')
            showModelSwitchToast(result?.failed === 'host.conflict'
              ? '任务刚在其他地方改过，状态已刷新，请再试一次。'
              : '任务状态切换失败，请稍后重试。')
          }
        } catch {
          sw.setAttribute('aria-checked', next ? 'false' : 'true')
          sw.setAttribute('aria-label', next ? '启用任务' : '暂停任务')
          showModelSwitchToast('任务状态切换失败，请稍后重试。')
        }
        sw.classList.remove('is-pending')
        setTimeout(scan, 800)
      }

      async function onRun(button, row) {
        if (button.disabled || button.classList.contains('is-pending')) return
        const record = readRecord(row)
        const actions = readTaskActions(row)
        if (record === null || actions === null) {
          showModelSwitchToast('立即执行不可用：宿主任务操作尚未就绪。')
          return
        }
        button.classList.add('is-pending')
        button.disabled = true
        try {
          const result = await actions.hostActions.run(record.id)
          if (result !== 'queued') {
            showModelSwitchToast(result?.failed === 'host.executionPending'
              ? '该任务已有执行正在进行。'
              : '任务未能立即执行，请稍后重试。')
          }
        } catch {
          showModelSwitchToast('任务未能立即执行，请稍后重试。')
        }
        button.classList.remove('is-pending')
        button.disabled = false
      }

      function ensureToolbar() {
        const root = document.querySelector(PAGE_SELECTOR)
        if (root === null) return false
        if (pageRoot !== root) {
          pageRoot = root
          listPane = root.querySelector('.olCj9W_listPane')
        }
        if (listPane === null) return false
        const heading = root.querySelector('h1')?.parentElement
        const actions = heading?.querySelector(':scope > div')
        if (actions !== null && actions !== undefined) {
          manageButton = actions.querySelector('.dsh-wb-auto-manage')
          if (manageButton === null) {
            manageButton = document.createElement('button')
            manageButton.type = 'button'
            manageButton.className = 'dsh-wb-auto-manage'
            manageButton.addEventListener('click', toggleBulkMode)
            actions.insertBefore(manageButton, actions.firstChild)
          }
          manageButton.textContent = bulkMode ? '完成管理' : '批量管理'
          manageButton.classList.toggle('is-active', bulkMode)
          manageButton.disabled = deleting
        }
        toolbar = listPane.querySelector(':scope > .dsh-wb-auto-toolbar')
        if (toolbar === null) {
          toolbar = document.createElement('div')
          toolbar.className = 'dsh-wb-auto-toolbar'
          toolbar.innerHTML = '<label class="dsh-wb-auto-select-all"><input type="checkbox"><span>全选</span></label><span class="dsh-wb-auto-count">已选中 <b>0</b> 项</span><button type="button" class="dsh-wb-auto-delete" disabled>删除</button>'
          toolbar.querySelector('input').addEventListener('change', onSelectAll)
          toolbar.querySelector('button').addEventListener('click', deleteSelected)
          listPane.appendChild(toolbar)
        }
        allCheckbox = toolbar.querySelector('input')
        countLabel = toolbar.querySelector('.dsh-wb-auto-count b')
        deleteButton = toolbar.querySelector('button')
        listPane.classList.toggle('dsh-wb-auto-bulk-mode', bulkMode)
        toolbar.hidden = !bulkMode
        return true
      }

      function visibleRecords() {
        const records = new Map()
        for (const row of document.querySelectorAll(ROW_SELECTOR)) {
          if (pageRoot === null || !pageRoot.contains(row)) continue
          const record = readRecord(row)
          if (record !== null) records.set(record.id, record)
        }
        return records
      }

      function syncToolbar() {
        if (toolbar === null || allCheckbox === null || countLabel === null || deleteButton === null) return
        const visible = visibleRecords()
        for (const id of selectedIds) if (!visible.has(id)) selectedIds.delete(id)
        const n = selectedIds.size
        countLabel.textContent = String(n)
        deleteButton.disabled = n === 0 || deleting
        allCheckbox.disabled = visible.size === 0 || deleting
        allCheckbox.checked = visible.size > 0 && n === visible.size
        allCheckbox.indeterminate = n > 0 && n < visible.size
        for (const row of document.querySelectorAll(ROW_SELECTOR)) {
          if (pageRoot === null || !pageRoot.contains(row)) continue
          const record = readRecord(row)
          const checkbox = row.parentElement.querySelector(':scope > .dsh-wb-auto-checkbox')
          if (record !== null && checkbox !== null) checkbox.checked = selectedIds.has(record.id)
        }
      }

      function onSelectAll() {
        if (allCheckbox === null || deleting) return
        const visible = visibleRecords()
        if (allCheckbox.checked) for (const id of visible.keys()) selectedIds.add(id)
        else for (const id of visible.keys()) selectedIds.delete(id)
        syncToolbar()
      }

      function toggleBulkMode() {
        if (deleting) return
        bulkMode = !bulkMode
        selectedIds.clear()
        if (listPane !== null) listPane.classList.toggle('dsh-wb-auto-bulk-mode', bulkMode)
        if (toolbar !== null) toolbar.hidden = !bulkMode
        if (manageButton !== null) manageButton.textContent = bulkMode ? '完成管理' : '批量管理'
        syncToolbar()
      }

      function onRowClick(event) {
        if (!bulkMode || deleting || !(event.target instanceof Element)) return
        const row = event.target.closest(ROW_SELECTOR)
        if (row === null || pageRoot === null || !pageRoot.contains(row)) return
        event.preventDefault()
        event.stopPropagation()
        const record = readRecord(row)
        if (record === null) return
        if (selectedIds.has(record.id)) selectedIds.delete(record.id)
        else selectedIds.add(record.id)
        syncToolbar()
      }

      async function deleteSelected() {
        if (deleting || selectedIds.size === 0) return
        const ids = Array.from(selectedIds)
        if (!window.confirm('确定删除选中的 ' + ids.length + ' 项自动化任务？此操作不可撤销。')) return
        const firstRow = pageRoot?.querySelector(ROW_SELECTOR)
        const actions = firstRow !== null && firstRow !== undefined ? readTaskActions(firstRow) : null
        if (actions === null) {
          showModelSwitchToast('批量删除不可用：宿主任务操作尚未就绪。')
          return
        }
        deleting = true
        if (deleteButton !== null) deleteButton.disabled = true
        if (manageButton !== null) manageButton.disabled = true
        let deleted = 0
        const failed = []
        for (const id of ids) {
          try {
            const result = await actions.onDelete(id)
            if (result === 'deleted') { deleted += 1; selectedIds.delete(id) }
            else failed.push(id)
          } catch { failed.push(id) }
        }
        deleting = false
        if (manageButton !== null) manageButton.disabled = false
        syncToolbar()
        showModelSwitchToast(failed.length === 0
          ? '已删除 ' + deleted + ' 项自动化任务。'
          : '已删除 ' + deleted + ' 项，' + failed.length + ' 项删除失败。')
        setTimeout(scan, 800)
      }

      function unenhanceAll() {
        const root = pageRoot ?? document
        for (const row of root.querySelectorAll(ROW_SELECTOR)) {
          row.classList.remove('dsh-wb-auto-card')
          row.querySelectorAll('.dsh-wb-auto-desc').forEach(node => node.remove())
          row.parentElement.querySelector(':scope > .dsh-wb-auto-switch')?.remove()
          row.parentElement.querySelector(':scope > .dsh-wb-auto-run')?.remove()
          row.parentElement.querySelector(':scope > .dsh-wb-auto-checkbox')?.remove()
        }
        listPane?.classList.remove('dsh-wb-auto-bulk-mode')
        manageButton?.remove()
        toolbar?.remove()
        selectedIds.clear()
        pageRoot = null
        listPane = null
        toolbar = null
        manageButton = null
        allCheckbox = null
        countLabel = null
        deleteButton = null
        bulkMode = false
      }

      function scan() {
        if (disposed) return
        if (!gateOn()) return
        ensureToolbar()
        for (const row of document.querySelectorAll(ROW_SELECTOR)) {
          if (pageRoot !== null && pageRoot.contains(row)) enhance(row)
        }
        syncToolbar()
      }

      function scheduleScan() {
        if (scanTimer !== null) return
        scanTimer = requestAnimationFrame(() => {
          scanTimer = null
          scan()
        })
      }

      function onGateChange() {
        if (gateOn()) scan()
        else unenhanceAll()
      }

      document.addEventListener('click', onRowClick, true)
      observer = new MutationObserver(() => { if (gateOn()) scheduleScan() })
      observer.observe(document.body, { subtree: true, childList: true })
      pollTimer = setInterval(() => { if (gateOn()) scan() }, 2000)
      gateListeners.add(onGateChange)
      scan()

      return () => {
        disposed = true
        document.removeEventListener('click', onRowClick, true)
        if (observer !== null) { observer.disconnect(); observer = null }
        if (scanTimer !== null) { cancelAnimationFrame(scanTimer); scanTimer = null }
        if (pollTimer !== null) { clearInterval(pollTimer); pollTimer = null }
        gateListeners.delete(onGateChange)
        unenhanceAll()
      }
    }
