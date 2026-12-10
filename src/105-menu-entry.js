    function installMenuEntryHooks() {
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
    const ACCENT_LABELS = { mint: '薄荷绿', indigo: '靛蓝', amber: '琥珀' }
    let appearDialog = null
    let appearDialogCleanup = null

    function closeAppearanceDialog() {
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
    function buildSkinCard(id, name, sub, vars) {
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
      side.firstElementChild.className = 'dsh-wb-skin-ava'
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

    function openAppearanceDialog() {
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
          : skinPreviewVars(preset)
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
        for (const card of skins.children) {
          const on = card.dataset.skinId === selected
          card.classList.toggle('is-on', on)
          card.setAttribute('aria-checked', on ? 'true' : 'false')
        }
        // 「系统」预览卡的主色跟随当前主题色。
        const systemCard = skins.querySelector('[data-skin-id=""]')
        if (systemCard !== null) {
          systemCard.style.setProperty('--bk-accent', (ACCENTS[accentChoice()] ?? ACCENTS.mint)['--wb-control-on'].light)
        }
        for (const btn of segmented.children) {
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
      const onKey = (event) => {
        if (event.key === 'Escape') closeAppearanceDialog()
      }
      document.addEventListener('keydown', onKey, true)
      appearDialogCleanup = () => document.removeEventListener('keydown', onKey, true)
      close.addEventListener('click', closeAppearanceDialog)
      document.body.append(overlay)
      appearDialog = overlay
    }

    /** 皮肤只覆盖浅色：选择器带 :not([data-ds-dark-theme])，
     *  深色下这条规则整条不命中，界面回到插件默认深色，不需要另配一套深色皮肤。
     *  用样式层而不是 overrideTokens，是因为宿主要求每个令牌成对给明暗两值，
     *  而皮肤只有浅色一份；样式层能让浅色生效、深色零改动。 */
