import { isEnabled, REAPPLY } from './runtime.js'
import { SKIN_PRESETS, ACCENTS } from './tokens.js'
import { accentChoice, clearSkinPreview, endSkinPreview, previewSkin, skinChoice, skinPreviewId, skinPreviewVars, writeAccent, writeSkin } from './appearance.js'

    /** 账号菜单「外观」入口开关：菜单每次弹出时现查现注入，开关即时生效（下次弹出）。 */
    export const MENU_ENTRY_KEY = 'dsh-workbuddy-theme:menu-entry'
    /** lucide「palette」，viewBox 24 → 16px，stroke 1.3 对齐宿主 medium 描边。
     *  路径逐字取自 WorkBuddy 5.12.3 安装包 renderer 的 palette 图标 chunk。 */
    export const PALETTE_ICON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor" stroke="none"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor" stroke="none"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor" stroke="none"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor" stroke="none"/></svg>'

    export function menuEntryEnabled() {
      try { return localStorage.getItem(MENU_ENTRY_KEY) !== '0' } catch { return true }
    }

    export function writeMenuEntryEnabled(on: any) {
      try {
        if (on) localStorage.removeItem(MENU_ENTRY_KEY)
        else localStorage.setItem(MENU_ENTRY_KEY, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
    }
    /** ---------------- 账号菜单「外观」入口 ----------------
     *  左下角账号菜单弹出时，把「设置」项克隆一条「外观」插在它下面，
     *  点击复用宠物同款路径：触发宿主「设置」项打开设置弹窗并切到本插件分区。
     *  菜单是 React 每次弹出重新挂载的 portal，注入的节点不归它管，
     *  所以靠 MutationObserver 在每次挂出后补种；菜单关闭即随宿主一起卸载。 */
    /** 账号菜单「外观」入口：菜单每次弹出时现查现注入，开关即时生效（下次弹出）。
     *  键与读写函数见上方 SURFACE_KEY 之后的 menuEntry 组。 */
    export const SETTINGS_MENU_LABELS = ['设置', 'Settings', '設定', 'Configuración', 'Paramètres', 'Einstellungen', 'Настройки', 'Configurações']

    /** 账号菜单里的「设置」项；菜单项可能带快捷键后缀，按前缀匹配各语言文案。
     *  传 scope 时只在那一棵菜单子树里找（种子注入用），默认全文档。 */
    export function findSettingsMenuEntry(scope: any) {
      for (const item of (scope ?? document).querySelectorAll('[role="menuitem"]')) {
        const text = item.textContent.trim()
        if (SETTINGS_MENU_LABELS.some((label) => text.startsWith(label))) return item
      }
      return null
    }

    export function seedMenuEntry(menu: any) {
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
          const text = node.textContent!.trim()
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
      clone.addEventListener('click', (event: any) => {
        event.preventDefault()
        event.stopPropagation()
        // 借宿主菜单自己的 Escape 处理关掉它，再弹出独立的外观设置弹窗。
        document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
        openAppearanceDialog()
      })
      anchor.after(clone)
    }


    export function installMenuEntryHooks() {
      const observer = new MutationObserver((records) => {
        if (!isEnabled() || !menuEntryEnabled()) return
        for (const record of records) {
          for (const node of record.addedNodes) {
            if (!(node instanceof Element)) continue
            const targets = new Set()
            const own = node.closest('[role="menu"]')
            if (own !== null) targets.add(own)
            for (const el of node.querySelectorAll('[role="menu"]')) targets.add(el)
            for (const menu of targets) seedMenuEntry(menu)
          }
        }
      })
      observer.observe(document.body, { childList: true, subtree: true })
      return () => observer.disconnect()
    }

    /** ---------------- 外观设置弹窗 ----------------
     *  「外观」入口点开的是一个独立的外观设置弹窗：外观皮肤预览卡 + 主题色，
     *  控件与行为跟设置页同款 —— 悬停试穿、点击即生效。纯 DOM 构建，
     *  直接复用常驻层 .dsh-wb-skins / .dsh-wb-skin-card / .dsh-wb-segmented 的样式。 */
    export const ACCENT_LABELS: Record<string, string> = { mint: '薄荷绿', indigo: '靛蓝', amber: '琥珀' }
    let appearDialog: any = null
    let appearDialogCleanup: any = null

    export function closeAppearanceDialog() {
      // 关弹窗时指针可能还停在卡上（Esc/点遮罩），不补回落会一直停在试穿色。
      if (skinPreviewId !== null) {
        clearSkinPreview()
        try { REAPPLY.call() } catch { /* 忽略 */ }
      }
      if (appearDialogCleanup !== null) {
        appearDialogCleanup()
        appearDialogCleanup = null
      }
      if (appearDialog !== null) {
        appearDialog.remove()
        appearDialog = null
      }
    }

    /** 复刻设置页 SkinCard 的缩略图结构，类名同一套，样式走常驻层。 */
    export function buildSkinCard(id: string, name: string, sub: string, vars: Record<string, string>) {
      const card = document.createElement('button')
      card.type = 'button'
      card.dataset.skinId = id
      card.className = 'dsh-wb-skin-card'
      card.setAttribute('role', 'radio')
      for (const [key, value] of Object.entries(vars)) card.style.setProperty(key, value)
      const thumb = document.createElement('div')
      thumb.className = 'dsh-wb-skin-thumb'
      const win = document.createElement('div')
      win.className = 'dsh-wb-skin-win'
      const bar = document.createElement('div')
      bar.className = 'dsh-wb-skin-bar'
      for (let i = 0; i < 3; i++) bar.append(document.createElement('i'))
      const body = document.createElement('div')
      body.className = 'dsh-wb-skin-body'
      const side = document.createElement('div')
      side.className = 'dsh-wb-skin-side'
      side.append(document.createElement('span'))
      for (let i = 0; i < 3; i++) side.append(document.createElement('i'))
      side.firstElementChild!.className = 'dsh-wb-skin-ava'
      const main = document.createElement('div')
      main.className = 'dsh-wb-skin-main'
      const bub = document.createElement('div')
      bub.className = 'dsh-wb-skin-bub'
      const l1 = document.createElement('i')
      l1.className = 'l1'
      const l2 = document.createElement('i')
      l2.className = 'l2'
      const composer = document.createElement('div')
      composer.className = 'dsh-wb-skin-composer'
      composer.append(document.createElement('span'))
      main.append(bub, l1, l2, composer)
      body.append(side, main)
      win.append(bar, body)
      thumb.append(win)
      const cap = document.createElement('div')
      cap.className = 'dsh-wb-skin-cap'
      const nameEl = document.createElement('span')
      nameEl.className = 'dsh-wb-skin-name'
      nameEl.textContent = name
      cap.append(nameEl)
      if (sub !== '') {
        const subEl = document.createElement('span')
        subEl.className = 'dsh-wb-skin-sub'
        subEl.textContent = sub
        cap.append(subEl)
      }
      const check = document.createElement('span')
      check.className = 'dsh-wb-skin-check'
      check.textContent = '✓'
      card.append(thumb, cap, check)
      return card
    }

    export function openAppearanceDialog() {
      closeAppearanceDialog()
      const current = () => {
        const id = skinPreviewId !== null ? skinPreviewId : skinChoice()
        return id === '' ? '' : id
      }
      const overlay = document.createElement('div')
      overlay.className = 'dsh-wb-appear-overlay'
      const panel = document.createElement('div')
      panel.className = 'dsh-wb-appear'
      panel.setAttribute('role', 'dialog')
      panel.setAttribute('aria-label', '外观')
      const head = document.createElement('div')
      head.className = 'dsh-wb-appear-head'
      const title = document.createElement('span')
      title.textContent = '外观'
      const close = document.createElement('button')
      close.type = 'button'
      close.className = 'dsh-wb-appear-close'
      close.setAttribute('aria-label', '关闭')
      close.textContent = '×'
      head.append(title, close)
      const body = document.createElement('div')
      body.className = 'dsh-wb-appear-body'

      const skinLabel = document.createElement('div')
      skinLabel.className = 'dsh-wb-appear-label'
      skinLabel.textContent = '外观皮肤'
      const skins = document.createElement('div')
      skins.className = 'dsh-wb-skins'
      skins.setAttribute('role', 'radiogroup')
      skins.setAttribute('aria-label', '外观皮肤')
      const accentLabel = document.createElement('div')
      accentLabel.className = 'dsh-wb-appear-label'
      accentLabel.textContent = '主题色'
      const segmented = document.createElement('div')
      segmented.className = 'dsh-wb-segmented'
      const note = document.createElement('div')
      note.className = 'dsh-wb-appear-note'
      note.textContent = '当前皮肤接管了主题色，切回「系统」皮肤后可在此切换。'
      note.hidden = true

      // 皮肤卡：悬停试穿（走设置页同一条预览通道），点击生效。
      for (const preset of [{ id: '', name: '系统（默认）', sub: '薄荷绿' }, ...SKIN_PRESETS]) {
        const vars = preset.id === ''
          ? {
            '--bk-bg': 'var(--dsw-alias-bg-base)',
            '--bk-side': 'var(--dsw-specific-sidebar-fill)',
            '--bk-card': 'var(--dsw-alias-bg-layer-1)',
            '--bk-bubble': 'var(--wb-bubble-fill)',
            '--bk-line': 'var(--wb-border)',
            '--bk-accent': (ACCENTS[accentChoice()] ?? ACCENTS.mint)['--wb-control-on'].light,
          }
          : skinPreviewVars(preset as import('./tokens.js').SkinPreset)
        const card = buildSkinCard(preset.id, preset.name, preset.sub ?? '', vars)
        card.addEventListener('mouseenter', () => previewSkin(preset.id))
        card.addEventListener('mouseleave', () => endSkinPreview())
        card.addEventListener('click', () => {
          clearSkinPreview()
          writeSkin(preset.id)
          try {
            REAPPLY.call()
          } catch (error) {
            console.warn('[dsh-workbuddy-theme] 切换皮肤失败：', error)
          }
          refresh()
        })
        skins.append(card)
      }

      // 主题色：皮肤接管时整组禁用，口径与设置页一致。
      for (const id of Object.keys(ACCENTS)) {
        const btn = document.createElement('button')
        btn.type = 'button'
        btn.dataset.accentId = id
        btn.textContent = ACCENT_LABELS[id] ?? id
        btn.addEventListener('click', () => {
          writeAccent(id)
          try {
            REAPPLY.call()
          } catch (error) {
            console.warn('[dsh-workbuddy-theme] 切换主题色失败：', error)
          }
          refresh()
        })
        segmented.append(btn)
      }

      function refresh() {
        const selected = current()
        const locked = skinChoice() !== ''
        for (const card of skins.children as unknown as Iterable<HTMLElement>) {
          const on = card.dataset.skinId === selected
          card.classList.toggle('is-on', on)
          card.setAttribute('aria-checked', on ? 'true' : 'false')
        }
        // 「系统」预览卡的主色跟随当前主题色。
        const systemCard = skins.querySelector<HTMLElement>('[data-skin-id=""]')
        if (systemCard !== null) {
          systemCard.style.setProperty('--bk-accent', (ACCENTS[accentChoice()] ?? ACCENTS.mint)['--wb-control-on'].light)
        }
        for (const btn of segmented.children as unknown as Iterable<HTMLButtonElement>) {
          const id = btn.dataset.accentId
          btn.setAttribute('aria-pressed', id === accentChoice() ? 'true' : 'false')
          btn.disabled = locked
        }
        note.hidden = !locked
      }
      refresh()

      body.append(skinLabel, skins, accentLabel, segmented, note)
      panel.append(head, body)
      overlay.append(panel)
      overlay.addEventListener('pointerdown', (event) => {
        if (event.target === overlay) closeAppearanceDialog()
      })
      const onKey = (event: any) => {
        if (event.key === 'Escape') closeAppearanceDialog()
      }
      document.addEventListener('keydown', onKey, true)
      appearDialogCleanup = () => document.removeEventListener('keydown', onKey, true)
      close.addEventListener('click', closeAppearanceDialog)
      document.body.append(overlay)
      appearDialog = overlay
    }
