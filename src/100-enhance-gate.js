    /** ---------------- 账号菜单「外观」入口 ----------------
     *  左下角账号菜单弹出时，把「设置」项克隆一条「外观」插在它下面，
     *  点击复用宠物同款路径：触发宿主「设置」项打开设置弹窗并切到本插件分区。
     *  菜单是 React 每次弹出重新挂载的 portal，注入的节点不归它管，
     *  所以靠 MutationObserver 在每次挂出后补种；菜单关闭即随宿主一起卸载。 */
    /** 账号菜单「外观」入口：菜单每次弹出时现查现注入，开关即时生效（下次弹出）。
     *  键与读写函数见上方 SURFACE_KEY 之后的 menuEntry 组。 */
    const SETTINGS_MENU_LABELS = ['设置', 'Settings', '設定', 'Configuración', 'Paramètres', 'Einstellungen', 'Настройки', 'Configurações']

    /** 账号菜单里的「设置」项；菜单项可能带快捷键后缀，按前缀匹配各语言文案。
     *  传 scope 时只在那一棵菜单子树里找（种子注入用），默认全文档。 */
    function findSettingsMenuEntry(scope) {
      for (const item of (scope ?? document).querySelectorAll('[role="menuitem"]')) {
        const text = item.textContent.trim()
        if (SETTINGS_MENU_LABELS.some((label) => text.startsWith(label))) return item
      }
      return null
    }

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

