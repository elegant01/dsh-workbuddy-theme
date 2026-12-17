    function installStructure() {
      const removeStyle = installStyle()
      const stopProbe = probe()
      applySessionListDensity()
      return () => {
        stopProbe()
        removeStyle()
        document.documentElement.removeAttribute('data-dsh-wb')
        document.documentElement.removeAttribute('data-dsh-wb-density')
        document.documentElement.removeAttribute('data-dsh-wb-session-density')
      }
    }

    /** 交互色档位：读 localStorage，脏值一律回落薄荷绿。 */
    const ACCENT_KEY = 'dsh-workbuddy-theme:accent'

    function accentChoice() {
      try {
        const v = localStorage.getItem(ACCENT_KEY)
        return v === 'indigo' || v === 'amber' ? v : 'mint'
      } catch { return 'mint' }
    }

    function writeAccent(id) {
      try {
        if (id === 'mint') localStorage.removeItem(ACCENT_KEY)
        else localStorage.setItem(ACCENT_KEY, id)
      } catch { /* 隐私模式写不了，忽略 */ }
    }

    /** 字号密度档：compact/roomy 写属性到 <html>，结构 CSS 里按属性切换字号变量；
     *  标准档不写，跟随宿主自己的字号设置。 */
    const DENSITY_KEY = 'dsh-workbuddy-theme:density'

    function densityChoice() {
      try {
        const v = localStorage.getItem(DENSITY_KEY)
        return v === 'compact' || v === 'roomy' ? v : 'standard'
      } catch { return 'standard' }
    }

    function writeDensity(id) {
      try {
        if (id === 'standard') localStorage.removeItem(DENSITY_KEY)
        else localStorage.setItem(DENSITY_KEY, id)
      } catch { /* 隐私模式写不了，忽略 */ }
    }

    const SESSION_DENSITY_KEY = 'dsh-workbuddy-theme:session-density'

    function sessionListDensityChoice() {
      try {
        const value = localStorage.getItem(SESSION_DENSITY_KEY)
        return value === 'compact' || value === 'roomy' ? value : 'standard'
      } catch { return 'standard' }
    }

    function writeSessionListDensity(id) {
      try {
        if (id === 'standard') localStorage.removeItem(SESSION_DENSITY_KEY)
        else localStorage.setItem(SESSION_DENSITY_KEY, id)
      } catch { /* 隐私模式写不了，忽略 */ }
      applySessionListDensity()
    }

    function applySessionListDensity() {
      const value = sessionListDensityChoice()
      if (value === 'standard') document.documentElement.removeAttribute('data-dsh-wb-session-density')
      else document.documentElement.setAttribute('data-dsh-wb-session-density', value)
    }

    /** 外观皮肤：空字符串 = 系统（插件默认的 WorkBuddy 外观）。 */
    const SKIN_KEY = 'dsh-workbuddy-theme:skin'
    const SKIN_STYLE_ID = 'dsh-workbuddy-skin-css'

    function skinChoice() {
      try {
        const v = localStorage.getItem(SKIN_KEY)
        if (v === null || v === '') return ''
        return SKIN_PRESETS.some((p) => p.id === v) ? v : ''
      } catch { return '' }
    }

    /** 悬停试穿：只改渲染（走 REAPPLY 重铺令牌与皮肤层），不写 localStorage。
     *  null=未试穿；''＝试穿「系统」；其它=对应皮肤 id。鼠标移开时回落。
     *  不走 withFade：View Transition 会把真实 DOM 藏进快照层，悬停态丢失，
     *  mouseleave/mouseenter 互相触发形成无限闪烁循环，必须同步换。 */
    let skinPreviewId = null
    let skinPreviewTimer = 0
    /** 点击生效/弹窗关闭时立即放弃试穿并清掉待回落定时器。 */
    function clearSkinPreview() {
      if (skinPreviewTimer !== 0) { clearTimeout(skinPreviewTimer); skinPreviewTimer = 0 }
      skinPreviewId = null
    }
    function previewSkin(id) {
      if (skinPreviewTimer !== 0) { clearTimeout(skinPreviewTimer); skinPreviewTimer = 0 }
      if (skinPreviewId === id) return
      skinPreviewId = id
      try { REAPPLY.call({ fade: false }) } catch { /* 主题未启用时保持现状 */ }
    }
    /** 卡间有 12px 空隙：A→B 快速掠过时先 mouseleave 再 mouseenter，
     *  立即回落会让已应用皮肤闪一下。延后 150ms，enter 下一张卡即取消。 */
    function endSkinPreview() {
      if (skinPreviewId === null || skinPreviewTimer !== 0) return
      skinPreviewTimer = setTimeout(() => {
        skinPreviewTimer = 0
        if (skinPreviewId === null) return
        skinPreviewId = null
        try { REAPPLY.call({ fade: false }) } catch { /* 忽略 */ }
      }, 150)
    }

    function currentSkin() {
      const id = skinPreviewId !== null ? skinPreviewId : skinChoice()
      return id === '' ? null : SKIN_PRESETS.find((p) => p.id === id) ?? null
    }

    function writeSkin(id) {
      try {
        if (id === '' || id === null || id === undefined) localStorage.removeItem(SKIN_KEY)
        else localStorage.setItem(SKIN_KEY, id)
      } catch { /* 隐私模式写不了，忽略 */ }
    }

    /** 皮肤预览卡的配色变量（设置页与账号菜单「外观」弹窗共用）。 */
    function skinPreviewVars(preset) {
      const surface = preset.surface ?? {}
      return {
        '--bk-bg': surface['--dsw-alias-bg-base'] ?? '#ffffff',
        '--bk-side': surface['--dsw-specific-sidebar-fill'] ?? '#f7f7f7',
        '--bk-card': surface['--dsw-alias-bg-layer-1'] ?? '#ffffff',
        '--bk-bubble': preset.bubble?.light ?? '#f2f2f2',
        '--bk-line': preset.border?.light ?? '#e6e6e6',
        '--bk-accent': preset.accent?.['--wb-control-on']?.light ?? '#00c29a',
      }
    }

