    /** 桌面宠物窗：应用外独立透明置顶宠物（可拖出窗口），点气泡里的会话回主窗。
     *  窗口由宿主拉起；主窗只负责开关、把当前宠物告诉窗口、轮询会话跳转队列。 */
    const PET_WINDOW_SWITCH_KEY = 'dsh-workbuddy-theme:pet-window'
    const PET_WINDOW_API = '/dsh-familiars/deskpet'
    const ACTIVITY_PENDING_API = '/dsh-familiars/activity/pending'
    let petWindowErrorText = ''
    let pendingTimer = null
    let pendingTick = 0
    // 窗口右上角 × 会退出宠物进程；只有先见过「开着」才把开关翻回关，
    // 避免拉起后那几秒 open=false 被误判。
    let petWindowSeenOpen = false
    let petWindowOpenedAt = 0
    // 用户刚把开关拨到关：这次必须真的关掉，不能被「窗口还活着就修回开」的保护吃掉。
    let petWindowUserOff = false
    // 宿主才是窗口开关的真相：重启竞态里开关可能被误置成 0，宠物窗还活着也得继续接气泡跳转。
    let petWindowOpenKnown = false
    function petWindowEnabled() {
      try { return localStorage.getItem(PET_WINDOW_SWITCH_KEY) === '1' } catch { return false }
    }
    function petWindowRequest(action, payload) {
      return fetch(`${PET_WINDOW_API}/${action}`, {
        method: 'POST',
        headers: { 'x-dsh-workbuddy': 'dsh', 'content-type': 'application/json' },
        body: JSON.stringify(payload || {}),
        cache: 'no-store',
      })
        .then((response) => (response.ok ? response.json() : null))
        .catch(() => null)
    }
    function currentPetId() {
      return petInfo()
        .then((info) => {
          const pet = selectedPet(info)
          return pet !== null ? pet.id : ''
        })
        .catch(() => '')
    }
    // 开关/主题切换可能连着触发；串行执行，避免 open 与 close 乱序留下幽灵窗口。
    let petWindowQueue = Promise.resolve()
    function syncPetWindow() {
      petWindowQueue = petWindowQueue.then(applyPetWindowState, applyPetWindowState)
      return petWindowQueue
    }
    function petWindowState() {
      return fetch(`${PET_WINDOW_API}/state`, { headers: { 'x-dsh-workbuddy': 'dsh' }, cache: 'no-store' })
        .then((response) => (response.ok ? response.json() : null))
        .catch(() => null)
    }
    async function applyPetWindowState() {
      if (!petsEnabled()) {
        petWindowSeenOpen = false
        await petWindowRequest('close')
        petWindowOpenKnown = false
        return
      }
      if (!petWindowEnabled()) {
        if (petWindowUserOff) {
          petWindowSeenOpen = false
          await petWindowRequest('close')
          petWindowOpenKnown = false
          return
        }
        // 宿主说窗口还活着，就别按陈旧开关误杀：重启竞态会把开关置成 0。把开关修回开。
        const state = await petWindowState()
        if (state === null || state.open !== true) {
          petWindowSeenOpen = false
          await petWindowRequest('close')
          petWindowOpenKnown = false
          return
        }
        try { localStorage.setItem(PET_WINDOW_SWITCH_KEY, '1') } catch { /* 忽略 */ }
        notifyGate()
      }
      const pet = await currentPetId()
      const result = await petWindowRequest('open', { pet })
      if (result === null) petWindowErrorText = '宠物窗接口未就绪：宿主端改动需重启 DSH 后生效。'
      else if (result.ok === false) petWindowErrorText = String(result.error || '宠物窗启动失败')
      else {
        petWindowErrorText = ''
        if (result.open === true) {
          petWindowSeenOpen = true
          petWindowOpenedAt = Date.now()
          petWindowOpenKnown = true
        }
      }
      notifyGate()
    }
    function writePetWindowEnabled(on) {
      petWindowUserOff = !on
      try { localStorage.setItem(PET_WINDOW_SWITCH_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      if (!on) petWindowSeenOpen = false
      notifyGate()
      void syncPetWindow()
    }
    let petWindowScaleTimer = null
    function petWindowScaleRequest(percent) {
      if (petWindowScaleTimer !== null) clearTimeout(petWindowScaleTimer)
      petWindowScaleTimer = setTimeout(() => {
        petWindowScaleTimer = null
        fetch(`${PET_WINDOW_API}/scale`, {
          method: 'POST',
          headers: { 'x-dsh-workbuddy': 'dsh', 'content-type': 'application/json' },
          body: JSON.stringify({ scale: percent / 100 }),
          cache: 'no-store',
        })
          .catch(() => { /* 宿主未就绪时下一轮再试 */ })
      }, 60)
    }
    function watchPendingSessions() {
      if (pendingTimer !== null) clearInterval(pendingTimer)
      pendingTimer = setInterval(() => {
        if (!petsEnabled()) return
        pendingTick += 1
        const pollPending = () => {
          // 宿主说窗口开着也算在用：重启竞态会把开关误置成 0，但宠物窗还活着。
          if (!petWindowEnabled() && !petWindowOpenKnown) return
          // 隐藏页也跑着同一份客户端，会抢先把队列吃掉再切到自己看不见的页面。
          // 只让「最近获得过焦点」的页面领任务：隐藏页拿不到焦点，点气泡时会先把 DSH 抢到前台。
          if (Date.now() - lastFocusAt > 30000) return
          fetch(ACTIVITY_PENDING_API + '?visible=1', { headers: { 'x-dsh-workbuddy': 'dsh' }, cache: 'no-store' })
            .then((response) => (response.ok ? response.json() : null))
            .then((info) => {
              if (info === null || typeof info.id !== 'string' || info.id === '') return
              // 宿主会对多个页面重复投递同一 id：同一页只执行一次，避免重复打开。
              if (info.id === lastPendingOpen.id && Date.now() - lastPendingOpen.at < 12_000) return
              lastPendingOpen = { id: info.id, at: Date.now() }
              openChatSession(info.id, typeof info.workspace === 'string' ? info.workspace : '')
            })
            .catch(() => { /* 偶发失败下一轮再试 */ })
        }
        if (pendingTick % 3 !== 1) {
          pollPending()
          return
        }
        petWindowState()
          .then((state) => {
            if (state === null) return
            if (state.open === true) {
              petWindowOpenKnown = true
              pollPending()
              return
            }
            petWindowOpenKnown = false
            if (!petWindowSeenOpen) return
            // 拉起后十几秒内退出多半是重启竞态（旧宠物进程还占着配置目录），别把开关误关。
            if (Date.now() - petWindowOpenedAt < 15_000) return
            petWindowSeenOpen = false
            try { localStorage.setItem(PET_WINDOW_SWITCH_KEY, '0') } catch { /* 忽略 */ }
            notifyGate()
          })
          .catch(() => { /* 忽略 */ })
      }, 600)
    }
    // openSession 只切主视图，不展开侧栏树；分组被手动折叠过时宿主不会自动展开。
    // 等渲染完找不到会话行，就按工作区名把折叠的分组头点开。
    function revealSessionInTree(sessionId, workspaceHint) {
      if (workspaceHint === '') return
      setTimeout(() => {
        try {
          if (document.querySelector(`[data-row-key="session:${sessionId}"]`) !== null) return
          const folded = [...document.querySelectorAll('[data-row-key^="workspace:"][aria-expanded="false"]')]
          const texts = folded.map((row) => row.textContent.trim())
          const exact = texts.indexOf(workspaceHint)
          const prefix = texts.findIndex((t) => t.startsWith(workspaceHint))
          const target = folded[exact !== -1 ? exact : prefix]
          if (target !== undefined) target.click()
        } catch { /* 树结构随宿主版本变化时放弃展开 */ }
      }, 250)
    }
    function openChatSession(sessionId, workspaceHint) {
      try {
        const uiWorkspace = HOST_CTX?.get?.('uiWorkspace')
        if (uiWorkspace !== null && uiWorkspace !== undefined && typeof uiWorkspace.openSession === 'function') {
          uiWorkspace.openSession(sessionId)
          revealSessionInTree(sessionId, workspaceHint)
          return true
        }
      } catch { /* 宿主还没提供导航服务时落回失败提示 */ }
      return false
    }

