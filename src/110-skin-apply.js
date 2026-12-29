    function installSkinStyle() {
      const existing = document.getElementById(SKIN_STYLE_ID)
      if (existing !== null) existing.remove()
      const skin = currentSkin()
      if (skin === null) return () => {}
      const body = Object.entries(skin.surface)
        .map(([name, value]) => `  ${name}: ${value};`)
        .join('\n')
      let css = `body:not([data-ds-dark-theme]) {\n${body}\n}\n`
      if (skin.shadow) {
        // 宿主的 --dsw-elevation-* 定义在 body 与每个元素上，必须同时覆盖元素级变量。
        const elev = ['--dsw-elevation-panel', '--dsw-elevation-prominent', '--dsw-elevation-soft']
          .map((name) => `  ${name}: var(--dsw-elevation-stroke), ${skin.shadow.popover};`)
          .join('\n')
        const stroke = skin.shadow.stroke ? `  --dsw-elevation-stroke-color: ${skin.shadow.stroke};\n` : ''
        css += `body:not([data-ds-dark-theme]),\nbody:not([data-ds-dark-theme]) * {\n${stroke}${elev}\n}\n`
      }
      const tag = document.createElement('style')
      tag.id = SKIN_STYLE_ID
      tag.textContent = css
      document.head.appendChild(tag)
      return () => {
        const node = document.getElementById(SKIN_STYLE_ID)
        if (node !== null) node.remove()
      }
    }

    /** 令牌负载：WorkBuddy 静态色阶 + 字体栈 + 插件自用的语义色，全部明暗成对。
     *  交互色按当前档位覆盖 STATIC_TOKENS 里的薄荷绿字面量；
     *  选了皮肤时再用皮肤自带的主色与气泡色覆盖（皮肤优先于交互色档位）。 */
    function buildTokens() {
      const tokens = {}
      for (const [name, pair] of Object.entries(STATIC_TOKENS)) tokens[name] = { light: pair.light, dark: pair.dark }
      for (const [name, pair] of Object.entries(FONT_TOKENS)) tokens[name] = { light: pair.light, dark: pair.dark }
      for (const [name, pair] of Object.entries(SEMANTIC_TOKENS)) tokens[name] = { light: pair.light, dark: pair.dark }
      for (const [name, pair] of Object.entries(ACCENTS[accentChoice()])) tokens[name] = { light: pair.light, dark: pair.dark }
      const skin = currentSkin()
      if (skin !== null) {
        for (const [name, pair] of Object.entries(skin.accent)) tokens[name] = { light: pair.light, dark: pair.dark }
        tokens['--wb-bubble-fill'] = { light: skin.bubble.light, dark: skin.bubble.dark }
        tokens['--wb-border'] = { light: skin.border.light, dark: skin.border.dark }
      }
      /* 必须放在 SEMANTIC_TOKENS 之后：那里有一份 --dsw-font-family 兜底，
         先写字体栈会被它覆盖回 UI_FONT，开关亮着也不生效。 */
      if (bundledFontEnabled()) {
        const stack = '"' + FONT_FAMILY + '", ' + UI_FONT
        tokens['--dsw-font-family'] = { light: stack, dark: stack }
      }
      return tokens
    }

    /** 切换动效：View Transition 截新旧两帧做 200ms 交叉淡化；
     *  宿主不支持就退化成即时切换。 */
    function withFade(fn) {
      if (typeof document.startViewTransition === 'function') {
        try {
          document.startViewTransition(fn)
          return
        } catch { /* 不支持或被中断，落回直接换 */ }
      }
      fn()
    }

    /** ---------------- 插件入口 ---------------- */

    function apply(ctx) {
      teardown()
      HOST_CTX = ctx
      try {
        lastFocusAt = document.hasFocus() ? Date.now() : lastFocusAt
        window.addEventListener('focus', () => { lastFocusAt = Date.now() })
      } catch { /* 忽略 */ }

      // 3'. 常驻小部件层：不随主题开关装卸（见 WIDGET_CSS 顶部说明）。
      track(installWidgetStyle())

      const theme = ctx.get('theme')
      if (theme === null || theme === undefined || typeof theme.overrideTokens !== 'function') {
        console.warn('[dsh-workbuddy-theme] 宿主没有提供 theme 服务，主题未启用')
        return teardown
      }

      // 1+2. 两层效果：
      //   令牌层 —— 配色与字体，宿主写成 body 内联样式，随明暗自动切；
      //   结构层 —— 自己的 CSS，只管侧栏 / 输入卡 / 气泡 / 工具行的形状。
      //   开关关掉时两层都撤，页面立即回到 DSH 原样。
      //   （设置页/小部件的 .dsh-wb-* 样式在常驻层 WIDGET_CSS，见顶部说明。）
      // 用对象持有两个句柄：setWorkbuddy 重建两层后句柄会更新，
      // 而 track 出去的清理函数通过闭包读的是对象的最新值，
      // 不会像捕获变量那样指向已经失效的旧函数。
      const handles = { tokens: () => {}, structure: () => {}, skin: () => {} }

      /** 设置页开关的落点：apply 每次挂载时把当前实例的切换函数挂到这里，
       *  行组件通过 ON_SWITCH 拿到它 —— 避免把闭包塞进组件 props。 */
      ON_SWITCH.call = (next) => {
        withFade(() => {
          writeEnabled(next)
          handles.structure()
          handles.tokens()
          handles.skin()
          handles.structure = () => {}
          handles.tokens = () => {}
          handles.skin = () => {}
          applyTheme()
          applyCodehlGate()
          applySurfaceGate()
          applyMotionGate()
          applyIconsGate()
          applyKunGifGate()
          applyDividerGate()
          applyHistoryNavGate()
          applyContextCardGate()
          applyModelSwitchGate()
          applyAutomationCardsGate()
          applyNavDockGate()
          applyNavDockLightGate()
          notifyGate()
        })
      }

      /** 交互色/密度/皮肤切换的落点：不动开关状态，只按新档位重铺令牌、密度属性与皮肤层。
       *  opts.fade=false 时跳过 View Transition（悬停试穿用：过渡会弄丢悬停态引发闪烁循环）。 */
      REAPPLY.call = (opts = {}) => {
        if (!isEnabled()) return
        const reapply = () => {
          handles.tokens()
          handles.tokens = () => {}
          handles.tokens = theme.overrideTokens(SOURCE, buildTokens())
          document.documentElement.setAttribute('data-dsh-wb-density', densityChoice())
          handles.skin()
          handles.skin = installSkinStyle()
        }
        if (opts.fade === false) reapply()
        else withFade(reapply)
      }

      // 字体开关可能在主题关闭期间一直开着：每次开主题都要补装 @font-face，
      // 否则令牌里的 "WorkBuddy Sans" 会落空，必须重启才生效。
      // 宿主路由刚启动时可能还没挂上，unavailable 先重试一次再判定失败。
      const checkFontAfterApply = (attempt) => {
        ensureFont().then((result) => {
          if (!isEnabled() || !bundledFontEnabled()) return
          if (result.ok) {
            installFontFace()
            verifyFontFace().then((check) => {
              if (!isEnabled() || !bundledFontEnabled() || check.ok) return
              console.info('[dsh-workbuddy-theme] 字体加载失败：', check.reason, document.fonts?.status)
              writeBundledFont(false, fontFailureText(check.reason))
              removeFontFace()
              REAPPLY.call()
            })
            return
          }
          if (result.reason === 'unavailable' && attempt < 1) {
            const timer = setTimeout(() => checkFontAfterApply(attempt + 1), 3000)
            track(() => clearTimeout(timer))
            return
          }
          writeBundledFont(false, fontFailureText(result.reason))
          REAPPLY.call()
        })
      }
      const applyTheme = () => {
        if (!isEnabled()) return
        handles.tokens = theme.overrideTokens(SOURCE, buildTokens())
        handles.structure = installStructure()
        handles.skin = installSkinStyle()
        document.documentElement.setAttribute('data-dsh-wb-density', densityChoice())
        if (bundledFontEnabled()) checkFontAfterApply(0)
      }

      track(() => handles.structure())
      track(() => handles.tokens())
      track(() => handles.skin())
      applyCodehlGate()
      applySurfaceGate()
      applyMotionGate()
      applyIconsGate()
      applyKunGifGate()
      applyDividerGate()
      applyHistoryNavGate()
      applyContextCardGate()
      applyModelSwitchGate()
      applyAutomationCardsGate()
      applyNavDockGate()
      applyNavDockLightGate()
      applyTheme()
      track(installTerminalCopyHooks())
      track(installThinkingHooks())
      track(installModelSwitchHooks())
      track(installAutomationCards())
      track(installNavDock())
      track(installNavDockLight())
      track(installScheduleSessionPins())
      track(installMenuEntryHooks())
      track(installScrollShade())

      // 3. 设置页那一行：用 enabled 决定是否叠加令牌层，而不是靠点主题。
      //    宿主的主题偏好只认 light / dark / system，
      //    注册自定义 id 既不会长进外观卡片、也不会被持久化，
      //    所以开关握在我们自己的配置里。
      const slots = ctx.get('slots')
      const note = (msg) => console.info('[dsh-workbuddy-theme] ' + msg)

      // 上一版留下的常驻黑框，清掉。
      try {
        const stale = document.getElementById('dsh-wb-diag')
        if (stale !== null && stale !== undefined) stale.remove()
      } catch { /* 忽略 */ }

      const registerRow = () => {
        // slot 的声明晚于本插件 apply 时，直接 register 会抛
        // `slot "settings.general.item" is not declared`。inject 会等声明出现再回调，
        // 是唯一正确的姿势 —— 声明来了才注册，声明塌了自动撤。
        const off = slots.inject('settings.general.item', () => slots.register({
          name: 'settings.general.item',
          id: ROW_ID,
          order: 9.5,
          label: LABEL,
        }, makeRow(React)))
        note('设置行已挂到 settings.general.item')
        return off
      }

      if (React === null || React === undefined || slots === null || slots === undefined) {
        note('宿主未提供 slots/react，设置页入口跳过（主题仍然生效）')
        return teardown
      }

      track(registerRow())

      // P2：会话行徽标 / 会话头统计 / 输入卡上方快捷条 / 独立设置页
      track(registerSurfaces(slots, React, note))

      // 会话历史导航：右缘消息短横线 + 悬停展开的用户消息列表（WorkBuddy 同款）。
      track(installHistoryNav())

      // 把本轮的全部清理登记交给宿主：插件被卸载 / 禁用 / 热重载时，
      // cordis 会调用 apply 的返回值。没有这一句，令牌层与结构 CSS 就会
      // 留在页面上撤不掉 —— 这正是「切走再切回来不对」的根源之一。
      return teardown
    }

    // 只声明真正用到的服务。少一项会排队等它出现（整个插件 pending），
    // 多一项不存在同样会 pending —— 宁可退化成「只有配色」，也不能拖住宿主启动。
    exports.inject = ['theme', 'slots', 'remote']
    exports.apply = apply
    return module.exports
  },
})
