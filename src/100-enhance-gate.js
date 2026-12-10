    function applyEnhanceGate() {
      document.documentElement.setAttribute('data-dsh-wb-enhance', isEnabled() && enhanceEnabled() ? 'on' : 'off')
    }
    function enhanceModelChoice() {
      try { return localStorage.getItem(ENHANCE_MODEL_KEY) ?? '' } catch { return '' }
    }
    function writeEnhanceModel(value) {
      try {
        if (value === '') localStorage.removeItem(ENHANCE_MODEL_KEY)
        else localStorage.setItem(ENHANCE_MODEL_KEY, value)
      } catch { /* 隐私模式写不了，忽略 */ }
    }
    /** 增强风格档：'' 默认；可选精简 / 严谨规格 / 头脑风暴。 */
    function enhanceStyleChoice() {
      try {
        const v = localStorage.getItem(ENHANCE_STYLE_KEY)
        return v === 'concise' || v === 'spec' || v === 'brainstorm' ? v : ''
      } catch { return '' }
    }
    function writeEnhanceStyle(value) {
      try {
        if (value !== 'concise' && value !== 'spec' && value !== 'brainstorm') localStorage.removeItem(ENHANCE_STYLE_KEY)
        else localStorage.setItem(ENHANCE_STYLE_KEY, value)
      } catch { /* 隐私模式写不了，忽略 */ }
    }
    function enhanceRoute() {
      const value = enhanceModelChoice()
      const slash = value.indexOf('/')
      if (slash <= 0 || slash === value.length - 1) return {}
      return { provider: value.slice(0, slash), model: value.slice(slash + 1) }
    }
    /** 宿主客户端 ctx：错误通知要借 conversation.input.for(actx).notify()，
     *  和 /commands 的提示走同一条通道（输入卡旁浮出，不依赖 hover）。 */
    let HOST_CTX = null
    let lastFocusAt = 0
    let lastPendingOpen = { id: '', at: 0 }
    function notifyEnhanceError(sessionId, message) {
      try {
        const sessions = HOST_CTX?.get?.('sessions')
        if (sessions === null || sessions === undefined || typeof sessions.scope !== 'function') return
        if (typeof sessionId !== 'string' || sessionId === '') return
        const actx = sessions.scope(sessionId)
        if (actx === undefined) return
        const conversation = actx.get('conversation')
        conversation?.input?.for?.(actx)?.notify?.('error', message)
      } catch { /* 提示通道不可用时静默，按钮 title 仍保留错误 */ }
    }
    let enhanceCatalogRequest = null
    function enhanceCatalog() {
      if (enhanceCatalogRequest === null) {
        enhanceCatalogRequest = jsonOrNull(ENHANCE_API + '/models').then((info) => {
          if (info !== null && Array.isArray(info.providers) && info.providers.length > 0) return info
          // 宿主端路由可能还没挂上（index.js 改动需整启），失败不缓存。
          enhanceCatalogRequest = null
          return null
        })
      }
      return enhanceCatalogRequest
    }
    function selectedPet(info) {
      if (!info) return null
      const list = info.pets
      let id = null
      try { id = localStorage.getItem(PET_ID_KEY) } catch { id = null }
      const pet = (typeof id === 'string' && list.find((item) => item.id === id)) || list[0]
      if (!pet || typeof pet.url !== 'string' || pet.url === '') return null
      return {
        id: pet.id,
        name: pet.name || pet.id,
        url: pet.url,
        version: Number(pet.version) || 1,
      }
    }
    function petFrameStyle(pet, width) {
      const rows = pet.version >= 2 ? 11 : 9
      const cell = width * 208 / 192
      return {
        backgroundImage: 'url("' + pet.url + '")',
        backgroundSize: (width * 8) + 'px ' + (cell * rows) + 'px',
        backgroundPosition: '0 0',
      }
    }

    /** 宠物点击：打开设置弹窗并切到本插件分区。
     *  宿主没有把设置开关暴露成服务（只有 settings.launcher 的 owner prop），
     *  所以走用户同款路径：侧栏底部账号菜单 →「设置」→ 本插件导航行。
     *  没装账号入口时，设置壳会自己渲染一个 aria-haspopup="dialog" 的按钮。
     *  弹窗已打开时只切分区，不再重复点入口。 */
    const SETTINGS_SECTION_LABEL = 'WorkBuddy 外观'
    const SETTINGS_MENU_LABELS = ['设置', 'Settings', '設定', 'Configuración', 'Paramètres', 'Einstellungen', 'Настройки', 'Configurações']

    function findSettingsPanel() {
      return document.querySelector('[data-shortcut-modal="settings"]')
    }

    function selectWorkBuddySection(panel) {
      for (const row of panel.querySelectorAll('nav button')) {
        if (row.textContent.trim() !== SETTINGS_SECTION_LABEL) continue
        row.scrollIntoView({ block: 'nearest' })
        row.click()
        return true
      }
      return false
    }

    /** 账号菜单里的「设置」项；菜单项可能带快捷键后缀，按前缀匹配各语言文案。
     *  传 scope 时只在那一棵菜单子树里找（种子注入用），默认全文档。 */
    function findSettingsMenuEntry(scope) {
      for (const item of (scope ?? document).querySelectorAll('[role="menuitem"]')) {
        const text = item.textContent.trim()
        if (SETTINGS_MENU_LABELS.some((label) => text.startsWith(label))) return item
      }
      return null
    }

    function findSettingsTrigger() {
      const sidebar = document.querySelector('.wtg9ga_root')
      const scope = sidebar ?? document
      let dialog = null
      for (const button of scope.querySelectorAll('button[aria-haspopup="dialog"][aria-expanded="false"]')) {
        dialog = button
      }
      if (dialog !== null) return { mode: 'dialog', element: dialog }
      // 默认组成是账号菜单：设置入口在侧栏 foot 最末，取最后一个菜单触发器。
      let menu = null
      for (const button of scope.querySelectorAll('button[aria-haspopup="menu"][aria-expanded]')) {
        menu = button
      }
      return menu === null ? null : { mode: 'menu', element: menu }
    }

    /** 等设置弹窗挂出后切到本插件分区；React 提交发生在点击之后，轮询若干帧。 */
    function waitForSettingsPanel() {
      let tries = 0
      const tick = () => {
        const panel = findSettingsPanel()
        if (panel !== null) {
          selectWorkBuddySection(panel)
          return
        }
        if (++tries < 30) setTimeout(tick, 16)
      }
      setTimeout(tick, 16)
    }

    function openWorkBuddySettings() {
      const open = findSettingsPanel()
      if (open !== null) {
        selectWorkBuddySection(open)
        return
      }
      const trigger = findSettingsTrigger()
      if (trigger === null) return
      trigger.element.click()
      if (trigger.mode === 'dialog') {
        waitForSettingsPanel()
        return
      }
      let tries = 0
      const clickSettingsEntry = () => {
        const entry = findSettingsMenuEntry()
        if (entry !== null) {
          entry.click()
          waitForSettingsPanel()
          return
        }
        if (++tries < 30) setTimeout(clickSettingsEntry, 16)
      }
      setTimeout(clickSettingsEntry, 16)
    }

    /** ---------------- 账号菜单「外观」入口 ----------------
     *  左下角账号菜单弹出时，把「设置」项克隆一条「外观」插在它下面，
     *  点击复用宠物同款路径：触发宿主「设置」项打开设置弹窗并切到本插件分区。
     *  菜单是 React 每次弹出重新挂载的 portal，注入的节点不归它管，
     *  所以靠 MutationObserver 在每次挂出后补种；菜单关闭即随宿主一起卸载。 */
    /** 账号菜单「外观」入口：菜单每次弹出时现查现注入，开关即时生效（下次弹出）。
     *  键与读写函数见上方 SURFACE_KEY 之后的 menuEntry 组。 */
    function seedMenuEntry(menu) {
      if (menu.querySelector('[data-dsh-wb-menu-entry]') !== null) return
      const settingsItem = findSettingsMenuEntry(menu)
      if (settingsItem === null) return
      const wrap = settingsItem.parentElement
      if (wrap === null) return
      const anchor = wrap.getAttribute('role') === 'menu' ? settingsItem : wrap
      const clone = anchor.cloneNode(true)
      clone.setAttribute('data-dsh-wb-menu-entry', '')
      // 快捷键提示只属于「设置」；id 是 React 管理的，克隆里必须去掉。
      for (const el of clone.querySelectorAll('[class*="shortcut"], kbd')) el.remove()
      for (const el of clone.querySelectorAll('[aria-keyshortcuts]')) el.removeAttribute('aria-keyshortcuts')
      for (const el of clone.querySelectorAll('[id]')) el.removeAttribute('id')
      let labeled = false
      for (const el of clone.querySelectorAll('[class*="itemLabel"]')) {
        el.textContent = '外观'
        labeled = true
      }
      if (!labeled) {
        // 兜底：拿不到标签容器时直接替换匹配「设置」的文本节点。
        const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT)
        for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
          const text = node.textContent.trim()
          if (SETTINGS_MENU_LABELS.some((label) => text.startsWith(label))) {
            node.textContent = '外观'
            labeled = true
            break
          }
        }
      }
      if (!labeled) return
      // 图标：宿主 sprite 没有画盘类字形（personalization 渲染成滑杆列表），
      // 直接内嵌 lucide 调色盘，描边粗细与宿主 16px medium 图标一致、随 currentColor。
      for (const iconWrap of clone.querySelectorAll('[class*="itemIcon"]')) iconWrap.innerHTML = PALETTE_ICON_SVG
      clone.addEventListener('click', (event) => {
        event.preventDefault()
        event.stopPropagation()
        // 借宿主菜单自己的 Escape 处理关掉它，再弹出独立的外观设置弹窗。
        document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
        openAppearanceDialog()
      })
      anchor.after(clone)
    }

