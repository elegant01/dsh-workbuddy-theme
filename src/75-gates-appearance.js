    function applyCodehlGate() {
      document.documentElement.setAttribute('data-dsh-wb-codehl', isEnabled() && codehlEnabled() ? 'on' : 'off')
    }

    /** 边角浮层统一：滚动条 / 菜单 / toast 的 WorkBuddy 浅色化，默认开；
     *  暗色一律不碰（沿用宿主）。主题总开关关闭时一并撤掉。 */
    const SURFACE_KEY = 'dsh-workbuddy-theme:surface'
    function surfaceEnabled() {
      try { return localStorage.getItem(SURFACE_KEY) !== '0' } catch { return true }
    }
    function writeSurface(on) {
      try { localStorage.setItem(SURFACE_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applySurfaceGate()
    }
    function applySurfaceGate() {
      document.documentElement.setAttribute('data-dsh-wb-surface', isEnabled() && surfaceEnabled() ? 'on' : 'off')
    }

    /** 账号菜单「外观」入口开关：菜单每次弹出时现查现注入，开关即时生效（下次弹出）。 */
    const MENU_ENTRY_KEY = 'dsh-workbuddy-theme:menu-entry'
    /** lucide「palette」，viewBox 24 → 16px，stroke 1.3 对齐宿主 medium 描边。
     *  路径逐字取自 WorkBuddy 5.12.3 安装包 renderer 的 palette 图标 chunk。 */
    const PALETTE_ICON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor" stroke="none"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor" stroke="none"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor" stroke="none"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor" stroke="none"/></svg>'

    function menuEntryEnabled() {
      try { return localStorage.getItem(MENU_ENTRY_KEY) !== '0' } catch { return true }
    }

    function writeMenuEntryEnabled(on) {
      try {
        if (on) localStorage.removeItem(MENU_ENTRY_KEY)
        else localStorage.setItem(MENU_ENTRY_KEY, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
    }

    /** 设置页「高级」组的折叠记忆：默认收起，展开状态存本机。 */
    const ADVANCED_KEY = 'dsh-workbuddy-theme:advanced'
    function advancedOpen() {
      try { return localStorage.getItem(ADVANCED_KEY) === '1' } catch { return false }
    }
    function writeAdvancedOpen(on) {
      try {
        if (on) localStorage.setItem(ADVANCED_KEY, '1')
        else localStorage.removeItem(ADVANCED_KEY)
      } catch { /* 隐私模式写不了，忽略 */ }
    }

    /** 列表/按钮动效：默认开；主题总开关关闭时一并撤掉（量自 WorkBuddy --wb-motion-*）。 */
    const MOTION_KEY = 'dsh-workbuddy-theme:motion'
    function motionEnabled() {
      try { return localStorage.getItem(MOTION_KEY) !== '0' } catch { return true }
    }
    function writeMotion(on) {
      try { localStorage.setItem(MOTION_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyMotionGate()
    }
    function applyMotionGate() {
      document.documentElement.setAttribute('data-dsh-wb-motion', isEnabled() && motionEnabled() ? 'on' : 'off')
    }

    /** 启动动画：默认开。整页 SVG 盖住宿主 boot 屏；主题注入在页面加载前读这个键，
     *  当前会话改了不会立刻出现，下次启动生效。 */
    const BOOT_SPLASH_KEY = 'dsh-workbuddy-theme:boot-splash'
    function bootSplashEnabled() {
      try { return localStorage.getItem(BOOT_SPLASH_KEY) !== '0' } catch { return true }
    }
    function writeBootSplash(on) {
      try { localStorage.setItem(BOOT_SPLASH_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
    }

    /** 自定义启动 SVG：整段 SVG 源码存本机，启动注入脚本读它替换内置动画。
     *  上限与宿主端一致（300KB 字符）；空值表示用内置动画。 */
    const BOOT_SVG_KEY = 'dsh-workbuddy-theme:boot-svg'
    const BOOT_SVG_LIMIT = 300 * 1024
    function customBootSvg() {
      try { return localStorage.getItem(BOOT_SVG_KEY) || '' } catch { return '' }
    }
    function writeCustomBootSvg(text) {
      try {
        if (text === '') localStorage.removeItem(BOOT_SVG_KEY)
        else localStorage.setItem(BOOT_SVG_KEY, text)
        return true
      } catch { return false }
    }
    function validateBootSvg(text) {
      if (text.trim() === '') return { ok: false, message: '内容为空' }
      if (text.length > BOOT_SVG_LIMIT) return { ok: false, message: '超过 300KB' }
      let doc
      try { doc = new DOMParser().parseFromString(text, 'image/svg+xml') } catch { return { ok: false, message: '不是有效 XML' } }
      if (doc.getElementsByTagName('parsererror').length > 0) return { ok: false, message: '不是有效 SVG' }
      const root = doc.documentElement
      if (!root || String(root.nodeName).toLowerCase() !== 'svg') return { ok: false, message: '根元素必须是 <svg>' }
      return { ok: true, message: '' }
    }

    /** 启动文案池：每次启动随机挑一条；预览也用同一池子。
     *  index.js 的 BOOT_CUSTOM_SCRIPT 里有同一份池子的副本（启动时客户端还没跑），
     *  改文案要两边同步。 */
    const BOOT_TEXT_POOL = [
      '🚀 小火箭正在加燃料',
      '📡 正在连接信号',
      '🚇 正在穿过隧道',
      '🧺 正在把好东西捞出来',
      '⛽ 燃料加注中，马上出发',
      '🛰️ 正在追踪卫星信号',
      '🌊 正在打捞网上的好东西',
      '✨ 星星都已就位',
    ]
    function pickBootText() {
      return BOOT_TEXT_POOL[Math.floor(Math.random() * BOOT_TEXT_POOL.length)]
    }

    /** WorkBuddy lucide 图标（工具行/发送/新建会话）：默认开；主题总开关关闭时一并撤掉。 */
    const ICONS_KEY = 'dsh-workbuddy-theme:icons'
    function iconsEnabled() {
      try { return localStorage.getItem(ICONS_KEY) !== '0' } catch { return true }
    }
    function writeIcons(on) {
      try { localStorage.setItem(ICONS_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyIconsGate()
    }
    function applyIconsGate() {
      document.documentElement.setAttribute('data-dsh-wb-icons', isEnabled() && iconsEnabled() ? 'on' : 'off')
    }

    /** 回复时间后的坤坤运球（抠图版）：默认开；键名避开 text-dance 的旧 kun 键迁移。 */
    const KUNGIF_KEY = 'dsh-workbuddy-theme:kun-gif'
    function kunGifEnabled() {
      try { return localStorage.getItem(KUNGIF_KEY) !== '0' } catch { return true }
    }
    function writeKunGif(on) {
      try { localStorage.setItem(KUNGIF_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyKunGifGate()
    }
    function applyKunGifGate() {
      const on = isEnabled() && kunGifEnabled()
      document.documentElement.setAttribute('data-dsh-wb-kun-gif', on ? 'on' : 'off')
      // 素材走内联变量：写进 CSS 规则的话单条 data URI 会被解析上限/截断问题整条丢弃，
      // 开关随之失效。内联属性可被 CSSOM 完整接受，关闭时移除即回到无背景。
      if (on) document.documentElement.style.setProperty('--wb-kun-gif', 'url("' + KUN_GIF_SRC + '")')
      else document.documentElement.style.removeProperty('--wb-kun-gif')
    }

    /** 会话历史导航增强（WorkBuddy 式）：默认关，需在设置里显式打开。
     *  该功能依赖宿主轮次轨的悬停态，宿主重排时容易把整个 GUI 拖卡，
     *  先做成 opt-in，等稳定性验证过再考虑默认开。 */
    const HISTORY_NAV_KEY = 'dsh-workbuddy-theme:history-nav'
    function historyNavEnabled() {
      try { return localStorage.getItem(HISTORY_NAV_KEY) === '1' } catch { return false }
    }
    function writeHistoryNav(on) {
      try { localStorage.setItem(HISTORY_NAV_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyHistoryNavGate()
    }
    function applyHistoryNavGate() {
      document.documentElement.setAttribute('data-dsh-wb-history-nav', isEnabled() && historyNavEnabled() ? 'on' : 'off')
      notifyGate()
    }

    /** 上下文卡片（WorkBuddy 风，替换宿主 ContextMeter）：默认开。
     *  圆环+百分比常驻，点开弹出分类明细；宿主原生圆环用 CSS 藏掉。 */
    const CONTEXT_CARD_KEY = 'dsh-workbuddy-theme:context-card'
    function contextCardEnabled() {
      try { return localStorage.getItem(CONTEXT_CARD_KEY) !== '0' } catch { return true }
    }
    function writeContextCard(on) {
      try {
        if (on) localStorage.removeItem(CONTEXT_CARD_KEY)
        else localStorage.setItem(CONTEXT_CARD_KEY, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
      applyContextCardGate()
    }
    function applyContextCardGate() {
      document.documentElement.setAttribute('data-dsh-wb-context-card', isEnabled() && contextCardEnabled() ? 'on' : 'off')
      notifyGate()
    }

    /** 模型切换提示：会话中途换模型时插分隔线 + 全局警示 toast；默认开。 */
    const MODEL_SWITCH_KEY = 'dsh-workbuddy-theme:model-switch'
    function modelSwitchEnabled() {
      try { return localStorage.getItem(MODEL_SWITCH_KEY) !== '0' } catch { return true }
    }
    function writeModelSwitch(on) {
      try {
        if (on) localStorage.removeItem(MODEL_SWITCH_KEY)
        else localStorage.setItem(MODEL_SWITCH_KEY, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
      applyModelSwitchGate()
    }
    function applyModelSwitchGate() {
      document.documentElement.setAttribute('data-dsh-wb-model-switch', isEnabled() && modelSwitchEnabled() ? 'on' : 'off')
    }

    /** 自动化任务卡片（WorkBuddy 网格/描述/启用开关）：默认开。 */
    const AUTOMATION_CARDS_KEY = 'dsh-workbuddy-theme:automation-cards'
    function automationCardsEnabled() {
      try { return localStorage.getItem(AUTOMATION_CARDS_KEY) !== '0' } catch { return true }
    }
    function writeAutomationCards(on) {
      try {
        if (on) localStorage.removeItem(AUTOMATION_CARDS_KEY)
        else localStorage.setItem(AUTOMATION_CARDS_KEY, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
      applyAutomationCardsGate()
    }
    function applyAutomationCardsGate() {
      document.documentElement.setAttribute('data-dsh-wb-automation-cards', isEnabled() && automationCardsEnabled() ? 'on' : 'off')
      notifyGate()
    }

    /** 输入框占位提示（0.3.0 的 conversation.input.placeholder chain）：
     *  空输入框里轮播 WorkBuddy 风格的引导语，替代宿主固定英文提示。
     *  关掉后 selector 返回 null，回退宿主内置提示。默认开。 */
    const PLACEHOLDER_KEY = 'dsh-workbuddy-theme:placeholder'
    function placeholderEnabled() {
      try { return localStorage.getItem(PLACEHOLDER_KEY) !== '0' } catch { return true }
    }
    function writePlaceholder(on) {
      try {
        if (on) localStorage.removeItem(PLACEHOLDER_KEY)
        else localStorage.setItem(PLACEHOLDER_KEY, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
    }

    const PLACEHOLDER_POOL = [
      '说说你想完成什么，Enter 发送',
      '可以 @ 文件，/ 调用命令',
      'Shift+Enter 换行，Ctrl+F 搜索会话',
      '把想法丢过来，我来整理成任务',
      '需要我先看看项目结构吗',
      '描述得越具体，结果越接近预期',
    ]
    function pickPlaceholder() {
      return PLACEHOLDER_POOL[Math.floor(Math.random() * PLACEHOLDER_POOL.length)]
    }

    const gateListeners = new Set()
    function notifyGate() {
      for (const fn of gateListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
