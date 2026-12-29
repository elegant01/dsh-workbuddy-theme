// dsh-workbuddy-theme — 浏览器侧。
//
// 配色与字体走 DSH 官方扩展点 ctx.theme.overrideTokens()：
// 它把令牌写成 <body> 的内联样式，优先级高于任何 <style> 标签，
// 且一个令牌同时给 light / dark 两个值，随用户切配色自动换，
// 插件禁用或 HMR 时整层自动回收。这条路与 dsh-theme-native、
// @hmkk/dsh-appearance、dsh-fonttune 一致。
//
// 结构与细节（侧栏、输入卡、气泡、工具行）仍然只能靠一段自己的 CSS，
// 因为宿主没有为形状留扩展点；这段 CSS 值全部引用上面的令牌，
// 所以它随主题明暗自动切换，不需要第二份。
//
// 取值来自腾讯 WorkBuddy 桌面端 v5.0.2 的 renderer 设计令牌
// （resources/app.asar → /renderer/assets/src-Dml5RbhE.css，1985 个 --wb-* 变量）：
//   品牌 #00c29a；灰阶 #fafafa/#f7f7f7/#f2f2f2/#ebebeb/#e6e6e6；
//   字号刻度 12/13/14/16/18，正文 14px、行高 22px；对话栏 848px（≥1681px 屏 1008px）；
//   用户气泡 12px 圆角 + #f2f2f2；输入框 24px 圆角；工具卡 8px 圆角。
window.__ModuleLoader__.load({
  id: 'dsh-workbuddy-theme',
  factory(require) {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    // React 走模块加载器，不是 cordis 服务 —— 官方设置插件也是 require("react")。
    // 拿不到就退化成「只有配色和字体」，设置行跳过。
    let React = null
    try {
      React = require('react')
    } catch (error) {
      console.info('[dsh-workbuddy-theme] require("react") 失败，设置页入口跳过：', error)
    }

    /** 宿主 apply(ctx) 存下的上下文：槽位组件从这里取 ctx.remote 等服务。 */
    let HOST_CTX = null

    /** 宿主 ctx 上的 remote 服务：未注入或宿主缺该服务时读属性会被 cordis 代理
     *  直接抛「cannot get property "remote" without inject」，这里统一软着陆。 */
    function hostRemote() {
      try {
        return HOST_CTX !== null && HOST_CTX !== undefined && HOST_CTX.remote ? HOST_CTX.remote : null
      } catch { return null }
    }

    /** 覆盖层来源标识（同名再调用即整层替换并置顶）。 */
    const SOURCE = 'dsh-workbuddy-theme'
    const STYLE_ID = 'dsh-workbuddy-theme-css'
    const WIDGET_STYLE_ID = 'dsh-workbuddy-theme-widget-css'

    /** WorkBuddy 字体栈：中文 UI 字体不随包发布，只声明机器上有的。 */
    const UI_FONT =
      '"PingFang SC", "Microsoft YaHei", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    const CODE_FONT =
      '"Cascadia Code", "JetBrains Mono", "SFMono-Regular", Menlo, Consolas, "PingFang SC", monospace'

    /** WorkBuddy 的品牌绿。只在「交互色」上用：按钮、开关、选中、光标。 */
    const BRAND = { light: '#00c29a', dark: '#2dd4b0' }
    const BRAND_HOVER = { light: '#40d1b3', dark: '#4fe0c0' }

    /** 交互色三档：薄荷绿是 WorkBuddy 原版；靛蓝与琥珀是同饱和度的换肤。
     *  每档给 9 个令牌（含 deepseek/blue 静态档，发送按钮、选中色、光标都吃它们），
     *  buildTokens() 用选中的档覆盖 STATIC_TOKENS 里的薄荷绿字面量。 */
    const ACCENTS = {
      mint: {
        '--wb-control-on': { light: '#00c29a', dark: '#2dd4b0' },
        '--wb-control-on-hover': { light: '#40d1b3', dark: '#4fe0c0' },
        '--dsw-static-deepseek-500': { light: '#00c29a', dark: '#2dd4b0' },
        '--dsw-static-deepseek-450': { light: '#42c8a4', dark: '#30be9e' },
        '--dsw-static-deepseek-400': { light: '#00a885', dark: '#2dd4b0' },
        '--dsw-static-blue-500': { light: '#00c29a', dark: '#2dd4b0' },
        '--dsw-static-blue-450': { light: '#00ad89', dark: '#4dd8b6' },
        '--dsw-static-blue-400': { light: '#009979', dark: '#2dd4b0' },
        '--dsw-static-deepseek-50': { light: '#edf9f5', dark: '#1b2421' },
      },
      indigo: {
        '--wb-control-on': { light: '#4f6ef7', dark: '#8b9dfc' },
        '--wb-control-on-hover': { light: '#6f86f9', dark: '#a5b3fd' },
        '--dsw-static-deepseek-500': { light: '#4f6ef7', dark: '#8b9dfc' },
        '--dsw-static-deepseek-450': { light: '#6d84f8', dark: '#7e93f6' },
        '--dsw-static-deepseek-400': { light: '#3f5fe0', dark: '#8b9dfc' },
        '--dsw-static-blue-500': { light: '#4f6ef7', dark: '#8b9dfc' },
        '--dsw-static-blue-450': { light: '#5d77f7', dark: '#93a5fd' },
        '--dsw-static-blue-400': { light: '#4a63e0', dark: '#8b9dfc' },
        '--dsw-static-deepseek-50': { light: '#eef1fe', dark: '#1e2233' },
      },
      amber: {
        '--wb-control-on': { light: '#d97706', dark: '#f0a04b' },
        '--wb-control-on-hover': { light: '#e79a3a', dark: '#f5b56a' },
        '--dsw-static-deepseek-500': { light: '#d97706', dark: '#f0a04b' },
        '--dsw-static-deepseek-450': { light: '#e08a24', dark: '#e99a3d' },
        '--dsw-static-deepseek-400': { light: '#c76a05', dark: '#f0a04b' },
        '--dsw-static-blue-500': { light: '#d97706', dark: '#f0a04b' },
        '--dsw-static-blue-450': { light: '#dd8223', dark: '#f3ab5c' },
        '--dsw-static-blue-400': { light: '#cc6f04', dark: '#f0a04b' },
        '--dsw-static-deepseek-50': { light: '#fdf3e5', dark: '#2a221a' },
      },
    }

    /** 字体也走 overrideTokens —— 与 dsh-fonttune 同一做法，
     *  这样切主题时它和配色一起被宿主重新发布，不会出现「切走了字体还在」。 */
    const FONT_TOKENS = {
      '--dsw-font-family': { light: UI_FONT, dark: UI_FONT },
      '--ds-font-family-code': { light: CODE_FONT, dark: CODE_FONT },
    }

    /* ---- 按需字体：本机有 HarmonyOS Sans SC 就直接用；没有则经用户确认后
       从仓库/CDN 下载到 profile 私有目录，由宿主 /dsh-workbuddy-theme/font/file 路由提供。 ---- */
    const FONT_KEY = 'dsh-workbuddy-theme:bundled-font'
    const FONT_FAMILY = 'WorkBuddy Sans'
    const FONT_STYLE_ID = 'dsh-workbuddy-theme-font-face'
    const FONT_BASE = '/dsh-workbuddy-theme/font'
    const FONT_DESC = '开启后界面中文整站换成 HarmonyOS Sans SC：本机已装直接用；未装时询问后下载（约 3 MB，仅一次），不随插件更新重复下载。代码仍用等宽栈，遵循 HarmonyOS Sans 字体许可协议。'
    const FONT_OFF_DESC = '关闭时界面用系统中文栈（PingFang SC → 微软雅黑），代码用等宽栈。'
    const FONT = { listeners: new Set() }

    function bundledFontEnabled() {
      try { return localStorage.getItem(FONT_KEY) === '1' } catch { return false }
    }

    /** 写开关并广播。message 有值时由设置页那行显示 —— 失败原因不能只进 console。 */
    function writeBundledFont(next, message) {
      try {
        if (next) localStorage.setItem(FONT_KEY, '1')
        else localStorage.removeItem(FONT_KEY)
      } catch { /* 隐私模式写不了，忽略 */ }
      for (const fn of FONT.listeners) {
        try { fn(next, message) } catch { /* 单个订阅者失败不影响别的 */ }
      }
    }

    function fontFailureText(reason) {
      if (reason === 'declined') return '已取消，字体未下载'
      if (reason === 'unavailable') return '字体服务不可用，重启 DSH 后再试'
      if (reason === 'download_failed') return '字体下载失败，请检查网络后重试'
      if (reason === 'not_loaded') return '字体已下载但页面加载失败，已回退默认字体'
      return '字体下载失败，请稍后重试'
    }

    /** 系统是否已装 HarmonyOS Sans SC。measureText 是静默的，不触发权限弹窗。 */
    function hasSystemFont() {
      try {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        if (ctx === null) return false
        const probe = 'WorkBuddy 字体检测 FontCheck 1234'
        ctx.font = '64px "HarmonyOS Sans SC", monospace'
        const withFont = ctx.measureText(probe).width
        ctx.font = '64px monospace'
        const fallback = ctx.measureText(probe).width
        return Math.abs(withFont - fallback) > 0.5
      } catch {
        return false
      }
    }

    /** 注入 @font-face：local() 优先，本机有就不发请求；否则走宿主路由。
     *  只装一份，清理函数走 track，插件卸载时一并撤掉。 */
    let fontFaceDisposer = null
    function installFontFace() {
      if (fontFaceDisposer !== null) return
      let el = document.getElementById(FONT_STYLE_ID)
      if (el === null) {
        el = document.createElement('style')
        el.id = FONT_STYLE_ID
        document.head.appendChild(el)
      }
      el.textContent = '@font-face{font-family:"' + FONT_FAMILY
        + '";src:local("HarmonyOS Sans SC"),url("' + FONT_BASE + '/file") format("woff2");'
        + 'font-style:normal;font-weight:400 900;font-display:swap}'
      const disposer = () => {
        el.remove()
        if (fontFaceDisposer === disposer) fontFaceDisposer = null
      }
      fontFaceDisposer = disposer
      track(disposer)
    }

    function removeFontFace() {
      if (fontFaceDisposer !== null) fontFaceDisposer()
      else document.getElementById(FONT_STYLE_ID)?.remove()
    }

    /** 确认并下载。返回 { ok: true } 或 { ok: false, reason }。 */
    async function ensureFont() {
      if (hasSystemFont()) return { ok: true }
      let state
      try {
        // 宿主路由若一直不响应，不能把开关挂在「检查中」——超时按服务不可用处理。
        state = await fetch(FONT_BASE + '/state', { headers: { 'x-dsh-workbuddy': 'dsh' }, signal: AbortSignal.timeout(8000) }).then((r) => r.json())
      } catch {
        return { ok: false, reason: 'unavailable' }
      }
      if (typeof state?.present !== 'boolean') return { ok: false, reason: 'unavailable' }
      if (state.present === false) {
        const ok = window.confirm(
          'WorkBuddy 主题需要 HarmonyOS Sans SC（约 3 MB），本机未检测到。\n将从网络下载到本机（仅一次），确认吗？'
        )
        if (!ok) return { ok: false, reason: 'declined' }
        let result
        try {
          result = await fetch(FONT_BASE + '/download', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-dsh-workbuddy': 'dsh' },
            body: '{}',
            signal: AbortSignal.timeout(30_000),
          }).then((r) => r.json())
        } catch {
          return { ok: false, reason: 'unavailable' }
        }
        if (result?.ok !== true) return { ok: false, reason: result?.error?.code ?? 'copy_failed' }
      }
      return { ok: true }
    }

    /** 等浏览器真正把 @font-face 加载完：文件下载成功不等于页面能用。
     *  8 秒超时后仍 check 不到就按失败处理，避免开关亮着而字体静默回退。 */
    async function verifyFontFace() {
      if (typeof document.fonts?.load !== 'function' || typeof document.fonts?.check !== 'function') {
        return { ok: true }
      }
      try {
        await Promise.race([
          document.fonts.load('16px "' + FONT_FAMILY + '"'),
          new Promise((resolve) => setTimeout(resolve, 8000)),
        ])
        return document.fonts.check('16px "' + FONT_FAMILY + '"')
          ? { ok: true }
          : { ok: false, reason: 'not_loaded' }
      } catch {
        return { ok: false, reason: 'not_loaded' }
      }
    }

    /* 自己补偿的语义令牌。
       DSH 的 --dsw-specific-bubble 在浅色指向 deepseek-50、深色指向 neutral-bluish-850，
       两态不是同一种中性色；WorkBuddy 的用户气泡两侧都是中性灰，所以在插件里额外
       定义一个气泡专用令牌，明暗各写死一个值，避免跟着品牌色漂移。
       浅色 #f2f2f2 = WorkBuddy --wb-gray-3；深色 #2c2c2e = 比背景亮一档的深灰。 */
    const SEMANTIC_TOKENS = {
      '--wb-bubble-fill': { light: '#f2f2f2', dark: '#ffffff1a' },
      '--wb-border': { light: '#e6e6e6', dark: '#2a2c31' },
      /* 预览与令牌校验脚本会引用到它；真实环境里 body 的 font-family 已是 DSH 的
         --dsw-font-family（我们在 FONT_TOKENS 里给了值），这里给一份兜底即可。 */
      '--dsw-font-family': { light: UI_FONT, dark: UI_FONT },
      /* 开关轨道、复选框、发送按钮、光标全部走 --dsw-alias-brand-primary，
         而它指向 neutral-bluish-1000。那个档位必须是「正文色」（深灰），不能是品牌绿，
         否则整个界面的交互色会一起变绿、并且正文也就没了层次。
         这里把交互色单独拆出来，供第 18 节的自绘控件使用。 */
      '--wb-control-on': { light: BRAND.light, dark: BRAND.dark },
      '--wb-control-on-hover': { light: BRAND_HOVER.light, dark: BRAND_HOVER.dark },
      /* diff 代码块的六个色是宿主写死的 rgb，不派生静态色阶，
         不覆盖的话改主题后仍是宿主的绿/红。浅色换成 WorkBuddy 的
         green/red 色阶；暗色沿用宿主原值。 */
      '--dsw-alias-file-diff-added-bg': { light: '#d9eddc', dark: 'rgb(31, 49, 36)' },
      '--dsw-alias-file-diff-added-gutter': { light: '#e4f2e6', dark: 'rgb(19, 32, 22)' },
      '--dsw-alias-file-diff-added-marker': { light: '#31a354', dark: 'rgb(65, 201, 119)' },
      '--dsw-alias-file-diff-deleted-bg': { light: '#ffd9d3', dark: 'rgb(60, 31, 27)' },
      '--dsw-alias-file-diff-deleted-gutter': { light: '#ffe4df', dark: 'rgb(40, 19, 14)' },
      '--dsw-alias-file-diff-deleted-marker': { light: '#ec1313', dark: 'rgb(250, 66, 62)' },
    }

    // <dsh-workbuddy-skins:begin> 由 scripts/build-skins.mjs 生成，勿手改。
    const SKIN_PRESETS = [
      {
        "id": "purple",
        "name": "蓝紫 · Clear Sky",
        "accent": {
          "--wb-control-on": {
            "light": "#5E67FA",
            "dark": "#5E67FA"
          },
          "--wb-control-on-hover": {
            "light": "#4C55ECe6",
            "dark": "#4C55ECe6"
          },
          "--dsw-static-deepseek-500": {
            "light": "#5E67FA",
            "dark": "#5E67FA"
          },
          "--dsw-static-deepseek-450": {
            "light": "#8E96FC",
            "dark": "#8E96FC"
          },
          "--dsw-static-deepseek-400": {
            "light": "#2C34C4",
            "dark": "#2C34C4"
          },
          "--dsw-static-blue-500": {
            "light": "#5E67FA",
            "dark": "#5E67FA"
          },
          "--dsw-static-blue-450": {
            "light": "#8E96FC",
            "dark": "#8E96FC"
          },
          "--dsw-static-blue-400": {
            "light": "#2C34C4",
            "dark": "#2C34C4"
          },
          "--dsw-static-deepseek-50": {
            "light": "#f4f7fd",
            "dark": "#20233a"
          }
        },
        "bubble": {
          "light": "#E5EEFF",
          "dark": "#2c2c2e"
        },
        "border": {
          "light": "#e0eafe",
          "dark": "#3a3a3c"
        },
        "shadow": {
          "popover": "0 12px 24px -8px #05082e0f, 0 2px 4px -4px #05082e14",
          "stroke": "#e0eafe"
        },
        "surface": {
          "--dsw-alias-bg-base": "#F7FAFF",
          "--dsw-alias-bg-layer-1": "#ffffff",
          "--dsw-alias-bg-layer-2": "#ffffff",
          "--dsw-alias-bg-layer-3": "#ffffff",
          "--dsw-alias-bg-module-platform": "#E5EEFF",
          "--dsw-alias-bg-multi-select": "#EDF2FF",
          "--dsw-alias-bg-overlay": "#d6e2ff",
          "--dsw-alias-bg-skeleton": "#5E67FA1a",
          "--dsw-alias-card-fill": "#ffffff",
          "--dsw-alias-card-fill-hover": "#ebf1ff",
          "--dsw-alias-interactive-bg-hover": "#DEE7FF",
          "--dsw-alias-interactive-bg-active": "#EDF2FF",
          "--dsw-alias-interactive-bg-hover-solid": "#ebf1ff",
          "--dsw-alias-border-l1": "#05082e14",
          "--dsw-alias-border-l2": "#e0eafe",
          "--dsw-alias-border-l3": "#c7daff",
          "--dsw-alias-border-l4": "#c7daff",
          "--dsw-alias-border-selected": "#5E67FA",
          "--dsw-alias-label-primary": "#05082ee6",
          "--dsw-alias-label-secondary": "#05082eb3",
          "--dsw-alias-label-tertiary": "#05082e80",
          "--dsw-alias-label-caption": "#05082e4d",
          "--dsw-alias-label-dimmed": "#05082e4d",
          "--dsw-alias-link": "#111cb1",
          "--dsw-alias-button-info-fill": "#5E67FA",
          "--dsw-alias-button-info-hover": "#8E96FC",
          "--dsw-alias-button-primary-fill": "#5E67FA",
          "--dsw-alias-button-primary-hover": "#2C34C4",
          "--dsw-alias-markdown-inline-code": "#E5EEFF",
          "--dsw-alias-markdown-code-block": "#E5EEFF",
          "--dsw-alias-markdown-code-block-banner": "#E5EEFF",
          "--dsw-alias-markdown-tag": "#d1e0ff",
          "--dsw-alias-switch-thumb": "#f7f8f9",
          "--dsw-alias-scrollbar-bg-l1": "#05082e33",
          "--dsw-alias-scrollbar-bg-l2": "#05082e1f",
          "--dsw-alias-scrollbar-hover-l1": "#05082e4d",
          "--dsw-alias-scrollbar-hover-l2": "#05082e4d",
          "--dsw-specific-sidebar-fill": "#E5EEFF",
          "--dsw-specific-input-major": "#F0F4FF",
          "--dsw-specific-menu": "#ffffff",
          "--dsw-specific-selector": "#EDF2FF",
          "--dsw-specific-tip": "#05082ee6",
          "--dsw-specific-login-input": "#F0F4FF"
        }
      },
      {
        "id": "qqblue",
        "name": "晴空蓝",
        "accent": {
          "--wb-control-on": {
            "light": "#0099ff",
            "dark": "#0099ff"
          },
          "--wb-control-on-hover": {
            "light": "#0c8bdfe6",
            "dark": "#0c8bdfe6"
          },
          "--dsw-static-deepseek-500": {
            "light": "#0099ff",
            "dark": "#0099ff"
          },
          "--dsw-static-deepseek-450": {
            "light": "#42b4ff",
            "dark": "#42b4ff"
          },
          "--dsw-static-deepseek-400": {
            "light": "#0a78c2",
            "dark": "#0a78c2"
          },
          "--dsw-static-blue-500": {
            "light": "#0099ff",
            "dark": "#0099ff"
          },
          "--dsw-static-blue-450": {
            "light": "#42b4ff",
            "dark": "#42b4ff"
          },
          "--dsw-static-blue-400": {
            "light": "#0a78c2",
            "dark": "#0a78c2"
          },
          "--dsw-static-deepseek-50": {
            "light": "#f3fafe",
            "dark": "#132a3b"
          }
        },
        "bubble": {
          "light": "#e6f4ff",
          "dark": "#2c2c2e"
        },
        "border": {
          "light": "#e0f2fe",
          "dark": "#3a3a3c"
        },
        "shadow": {
          "popover": "0 12px 24px -8px #06263c0f, 0 2px 4px -4px #06263c14",
          "stroke": "#e0f2fe"
        },
        "surface": {
          "--dsw-alias-bg-base": "#f7fcff",
          "--dsw-alias-bg-layer-1": "#ffffff",
          "--dsw-alias-bg-layer-2": "#ffffff",
          "--dsw-alias-bg-layer-3": "#ffffff",
          "--dsw-alias-bg-module-platform": "#ccebff",
          "--dsw-alias-bg-multi-select": "#edf8ff",
          "--dsw-alias-bg-overlay": "#d6efff",
          "--dsw-alias-bg-skeleton": "#0099ff1a",
          "--dsw-alias-card-fill": "#ffffff",
          "--dsw-alias-card-fill-hover": "#ebf7ff",
          "--dsw-alias-interactive-bg-hover": "#def2ff",
          "--dsw-alias-interactive-bg-active": "#dbf1ff",
          "--dsw-alias-interactive-bg-hover-solid": "#ebf7ff",
          "--dsw-alias-border-l1": "#06263c14",
          "--dsw-alias-border-l2": "#e0f2fe",
          "--dsw-alias-border-l3": "#c2e7ff",
          "--dsw-alias-border-l4": "#c2e7ff",
          "--dsw-alias-border-selected": "#0099ff",
          "--dsw-alias-label-primary": "#06263ce6",
          "--dsw-alias-label-secondary": "#06263cb3",
          "--dsw-alias-label-tertiary": "#06263c80",
          "--dsw-alias-label-caption": "#06263c4d",
          "--dsw-alias-label-dimmed": "#06263c4d",
          "--dsw-alias-link": "#0966a5",
          "--dsw-alias-button-info-fill": "#0099ff",
          "--dsw-alias-button-info-hover": "#42b4ff",
          "--dsw-alias-button-primary-fill": "#0099ff",
          "--dsw-alias-button-primary-hover": "#0a78c2",
          "--dsw-alias-markdown-inline-code": "#e6f4ff",
          "--dsw-alias-markdown-code-block": "#e6f4ff",
          "--dsw-alias-markdown-code-block-banner": "#e6f4ff",
          "--dsw-alias-markdown-tag": "#d1edff",
          "--dsw-alias-switch-thumb": "#f2f9fe",
          "--dsw-alias-scrollbar-bg-l1": "#06263c33",
          "--dsw-alias-scrollbar-bg-l2": "#06263c1f",
          "--dsw-alias-scrollbar-hover-l1": "#06263c4d",
          "--dsw-alias-scrollbar-hover-l2": "#06263c4d",
          "--dsw-specific-sidebar-fill": "#ccebff",
          "--dsw-specific-input-major": "#f0f9ff",
          "--dsw-specific-menu": "#ffffff",
          "--dsw-specific-selector": "#edf8ff",
          "--dsw-specific-tip": "#06263ce6",
          "--dsw-specific-login-input": "#f0f9ff"
        }
      },
      {
        "id": "blue-video-fallback",
        "name": "柔和蓝",
        "accent": {
          "--wb-control-on": {
            "light": "#3a66ac",
            "dark": "#3a66ac"
          },
          "--wb-control-on-hover": {
            "light": "#4e79bee6",
            "dark": "#4e79bee6"
          },
          "--dsw-static-deepseek-500": {
            "light": "#3a66ac",
            "dark": "#3a66ac"
          },
          "--dsw-static-deepseek-450": {
            "light": "#88a9db",
            "dark": "#88a9db"
          },
          "--dsw-static-deepseek-400": {
            "light": "#22406e",
            "dark": "#22406e"
          },
          "--dsw-static-blue-500": {
            "light": "#3a66ac",
            "dark": "#3a66ac"
          },
          "--dsw-static-blue-450": {
            "light": "#88a9db",
            "dark": "#88a9db"
          },
          "--dsw-static-blue-400": {
            "light": "#22406e",
            "dark": "#22406e"
          },
          "--dsw-static-deepseek-50": {
            "light": "#f4f8ff",
            "dark": "#1b232f"
          }
        },
        "bubble": {
          "light": "#e6efff",
          "dark": "#2c2c2e"
        },
        "border": {
          "light": "#dce8ff",
          "dark": "#3a3a3c"
        },
        "shadow": {
          "popover": "0 12px 24px -8px #001f4f0f, 0 2px 4px -4px #001f4f14",
          "stroke": "#dce8ff"
        },
        "surface": {
          "--dsw-alias-bg-base": "#f5f9ff",
          "--dsw-alias-bg-layer-1": "#ffffff",
          "--dsw-alias-bg-layer-2": "#ffffff",
          "--dsw-alias-bg-layer-3": "#ffffff",
          "--dsw-alias-bg-module-platform": "#A8C1F0",
          "--dsw-alias-bg-multi-select": "#e6efff",
          "--dsw-alias-bg-overlay": "#B9CFF6",
          "--dsw-alias-bg-skeleton": "#3a66ac1a",
          "--dsw-alias-card-fill": "#ffffff",
          "--dsw-alias-card-fill-hover": "#e9f2ff",
          "--dsw-alias-interactive-bg-hover": "#e3edff",
          "--dsw-alias-interactive-bg-active": "#A8C1F0",
          "--dsw-alias-interactive-bg-hover-solid": "#e9f2ff",
          "--dsw-alias-border-l1": "#001f4f14",
          "--dsw-alias-border-l2": "#dce8ff",
          "--dsw-alias-border-l3": "#c4daf5",
          "--dsw-alias-border-l4": "#c4daf5",
          "--dsw-alias-border-selected": "#3a66ac",
          "--dsw-alias-label-primary": "#001f4fe6",
          "--dsw-alias-label-secondary": "#001f4fb3",
          "--dsw-alias-label-tertiary": "#001f4f80",
          "--dsw-alias-label-caption": "#001f4f4d",
          "--dsw-alias-label-dimmed": "#001f4f4d",
          "--dsw-alias-link": "#3a66ac",
          "--dsw-alias-button-info-fill": "#3a66ac",
          "--dsw-alias-button-info-hover": "#88a9db",
          "--dsw-alias-button-primary-fill": "#3a66ac",
          "--dsw-alias-button-primary-hover": "#22406e",
          "--dsw-alias-markdown-inline-code": "#e6efff",
          "--dsw-alias-markdown-code-block": "#e6efff",
          "--dsw-alias-markdown-code-block-banner": "#e6efff",
          "--dsw-alias-markdown-tag": "#d6e4fc",
          "--dsw-alias-switch-thumb": "#f7f8f9",
          "--dsw-alias-scrollbar-bg-l1": "#001f4f33",
          "--dsw-alias-scrollbar-bg-l2": "#001f4f1f",
          "--dsw-alias-scrollbar-hover-l1": "#001f4f4d",
          "--dsw-alias-scrollbar-hover-l2": "#001f4f4d",
          "--dsw-specific-sidebar-fill": "#e6efff",
          "--dsw-specific-input-major": "#eef3ff",
          "--dsw-specific-menu": "#ffffff",
          "--dsw-specific-selector": "#e6efff",
          "--dsw-specific-tip": "#001f4fe6",
          "--dsw-specific-login-input": "#eef3ff"
        }
      },
      {
        "id": "green",
        "name": "森林绿",
        "accent": {
          "--wb-control-on": {
            "light": "#3c8c4e",
            "dark": "#3c8c4e"
          },
          "--wb-control-on-hover": {
            "light": "#358a49e6",
            "dark": "#358a49e6"
          },
          "--dsw-static-deepseek-500": {
            "light": "#3c8c4e",
            "dark": "#3c8c4e"
          },
          "--dsw-static-deepseek-450": {
            "light": "#88bd92",
            "dark": "#88bd92"
          },
          "--dsw-static-deepseek-400": {
            "light": "#256d37",
            "dark": "#256d37"
          },
          "--dsw-static-blue-500": {
            "light": "#3c8c4e",
            "dark": "#3c8c4e"
          },
          "--dsw-static-blue-450": {
            "light": "#88bd92",
            "dark": "#88bd92"
          },
          "--dsw-static-blue-400": {
            "light": "#256d37",
            "dark": "#256d37"
          },
          "--dsw-static-deepseek-50": {
            "light": "#f4f7f4",
            "dark": "#1b2822"
          }
        },
        "bubble": {
          "light": "#e8f0e9",
          "dark": "#2c2c2e"
        },
        "border": {
          "light": "#dce7dd",
          "dark": "#3a3a3c"
        },
        "shadow": {
          "popover": "0 12px 24px -8px #12261a0f, 0 2px 4px -4px #12261a14",
          "stroke": "#dce7dd"
        },
        "surface": {
          "--dsw-alias-bg-base": "#f6f8f5",
          "--dsw-alias-bg-layer-1": "#ffffff",
          "--dsw-alias-bg-layer-2": "#ffffff",
          "--dsw-alias-bg-layer-3": "#ffffff",
          "--dsw-alias-bg-module-platform": "#e8f0e9",
          "--dsw-alias-bg-multi-select": "#edf2ed",
          "--dsw-alias-bg-overlay": "#d8e4d9",
          "--dsw-alias-bg-skeleton": "#3e8a4f1a",
          "--dsw-alias-card-fill": "#ffffff",
          "--dsw-alias-card-fill-hover": "#ecf2ec",
          "--dsw-alias-interactive-bg-hover": "#dde8df",
          "--dsw-alias-interactive-bg-active": "#edf2ed",
          "--dsw-alias-interactive-bg-hover-solid": "#ecf2ec",
          "--dsw-alias-border-l1": "#12261a14",
          "--dsw-alias-border-l2": "#dce7dd",
          "--dsw-alias-border-l3": "#cde0ce",
          "--dsw-alias-border-l4": "#cde0ce",
          "--dsw-alias-border-selected": "#3c8c4e",
          "--dsw-alias-label-primary": "#12261ae6",
          "--dsw-alias-label-secondary": "#12261ab3",
          "--dsw-alias-label-tertiary": "#12261a80",
          "--dsw-alias-label-caption": "#12261a4d",
          "--dsw-alias-label-dimmed": "#12261a4d",
          "--dsw-alias-link": "#1f7237",
          "--dsw-alias-button-info-fill": "#3c8c4e",
          "--dsw-alias-button-info-hover": "#88bd92",
          "--dsw-alias-button-primary-fill": "#3c8c4e",
          "--dsw-alias-button-primary-hover": "#256d37",
          "--dsw-alias-markdown-inline-code": "#e8f0e9",
          "--dsw-alias-markdown-code-block": "#e8f0e9",
          "--dsw-alias-markdown-code-block-banner": "#e8f0e9",
          "--dsw-alias-markdown-tag": "#d5e5d6",
          "--dsw-alias-switch-thumb": "#f7f8f9",
          "--dsw-alias-scrollbar-bg-l1": "#12261a33",
          "--dsw-alias-scrollbar-bg-l2": "#12261a1f",
          "--dsw-alias-scrollbar-hover-l1": "#12261a4d",
          "--dsw-alias-scrollbar-hover-l2": "#12261a4d",
          "--dsw-specific-sidebar-fill": "#e8f0e9",
          "--dsw-specific-input-major": "#f0f5f0",
          "--dsw-specific-menu": "#ffffff",
          "--dsw-specific-selector": "#edf2ed",
          "--dsw-specific-tip": "#12261ae6",
          "--dsw-specific-login-input": "#f0f5f0"
        }
      },
      {
        "id": "mint",
        "name": "深海青",
        "accent": {
          "--wb-control-on": {
            "light": "#194253",
            "dark": "#194253"
          },
          "--wb-control-on-hover": {
            "light": "#2b7791e6",
            "dark": "#2b7791e6"
          },
          "--dsw-static-deepseek-500": {
            "light": "#194253",
            "dark": "#194253"
          },
          "--dsw-static-deepseek-450": {
            "light": "#74b4c8",
            "dark": "#74b4c8"
          },
          "--dsw-static-deepseek-400": {
            "light": "#0f2f3d",
            "dark": "#0f2f3d"
          },
          "--dsw-static-blue-500": {
            "light": "#194253",
            "dark": "#194253"
          },
          "--dsw-static-blue-450": {
            "light": "#74b4c8",
            "dark": "#74b4c8"
          },
          "--dsw-static-blue-400": {
            "light": "#0f2f3d",
            "dark": "#0f2f3d"
          },
          "--dsw-static-deepseek-50": {
            "light": "#f2fbfc",
            "dark": "#161e23"
          }
        },
        "bubble": {
          "light": "#E5FAFF",
          "dark": "#2c2c2e"
        },
        "border": {
          "light": "#d5eef4",
          "dark": "#3a3a3c"
        },
        "shadow": {
          "popover": "0 12px 24px -8px #00232c0f, 0 2px 4px -4px #00232c14",
          "stroke": "#d5eef4"
        },
        "surface": {
          "--dsw-alias-bg-base": "#F8FDFF",
          "--dsw-alias-bg-layer-1": "#ffffff",
          "--dsw-alias-bg-layer-2": "#ffffff",
          "--dsw-alias-bg-layer-3": "#ffffff",
          "--dsw-alias-bg-module-platform": "#E5FAFF",
          "--dsw-alias-bg-multi-select": "#E5FAFF",
          "--dsw-alias-bg-overlay": "#cdedf5",
          "--dsw-alias-bg-skeleton": "#1942531a",
          "--dsw-alias-card-fill": "#ffffff",
          "--dsw-alias-card-fill-hover": "#e0f6fb",
          "--dsw-alias-interactive-bg-hover": "#D6F0F6",
          "--dsw-alias-interactive-bg-active": "#D2EEF4",
          "--dsw-alias-interactive-bg-hover-solid": "#e0f6fb",
          "--dsw-alias-border-l1": "#00232c14",
          "--dsw-alias-border-l2": "#d5eef4",
          "--dsw-alias-border-l3": "#bce7ef",
          "--dsw-alias-border-l4": "#bce7ef",
          "--dsw-alias-border-selected": "#194253",
          "--dsw-alias-label-primary": "#00232ce6",
          "--dsw-alias-label-secondary": "#00232cb3",
          "--dsw-alias-label-tertiary": "#00232c80",
          "--dsw-alias-label-caption": "#00232c4d",
          "--dsw-alias-label-dimmed": "#00232c4d",
          "--dsw-alias-link": "#194253",
          "--dsw-alias-button-info-fill": "#194253",
          "--dsw-alias-button-info-hover": "#74b4c8",
          "--dsw-alias-button-primary-fill": "#194253",
          "--dsw-alias-button-primary-hover": "#0f2f3d",
          "--dsw-alias-markdown-inline-code": "#E5FAFF",
          "--dsw-alias-markdown-code-block": "#E5FAFF",
          "--dsw-alias-markdown-code-block-banner": "#E5FAFF",
          "--dsw-alias-markdown-tag": "#cdedf5",
          "--dsw-alias-switch-thumb": "#f7f8f9",
          "--dsw-alias-scrollbar-bg-l1": "#00232c33",
          "--dsw-alias-scrollbar-bg-l2": "#00232c1f",
          "--dsw-alias-scrollbar-hover-l1": "#00232c4d",
          "--dsw-alias-scrollbar-hover-l2": "#00232c4d",
          "--dsw-specific-sidebar-fill": "#E5FAFF",
          "--dsw-specific-input-major": "#EAF7FA",
          "--dsw-specific-menu": "#ffffff",
          "--dsw-specific-selector": "#E5FAFF",
          "--dsw-specific-tip": "#00232ce6",
          "--dsw-specific-login-input": "#EAF7FA"
        }
      }
    ]
    // <dsh-workbuddy-skins:end>

    /* 静态色阶：WorkBuddy 调色板重排后的 DSH --dsw-static-* 全套。
       DSH 的 ~200 个别名令牌全部从这里派生，所以只要重排这一层，
       hover / border / elevation / 语法高亮等派生色自动跟上。
       由 gen_tokens.mjs 生成，勿手改。 */
    const STATIC_TOKENS = {
      "--dsw-static-neutral-bluish-00": { light: "#ffffff", dark: "#ffffff" },
      /* 暗色档映射自 WorkBuddy 官方暗色令牌（:root,.cr-theme 块）：
         bg-canvas #141414 / bg-primary #1a1b1e / bg-elevated #242629 /
         text-primary #ffffffeb / secondary #ffffffa6 / tertiary #ffffff73。 */
      "--dsw-static-neutral-bluish-50": { light: "#f7f7f7", dark: "#ffffffeb" },
      "--dsw-static-neutral-bluish-55": { light: "#f5f5f5", dark: "#f8f9fb" },
      "--dsw-static-neutral-bluish-60": { light: "#f4f4f4", dark: "#f7f8fa" },
      "--dsw-static-neutral-bluish-75": { light: "#f2f2f2", dark: "#f4f5f7" },
      "--dsw-static-neutral-bluish-90": { light: "#efefef", dark: "#f0f2f5" },
      "--dsw-static-neutral-bluish-100": { light: "#f2f2f2", dark: "#ffffffeb" },
      "--dsw-static-neutral-bluish-150": { light: "#ebebeb", dark: "#e9ecf2" },
      "--dsw-static-neutral-bluish-200": { light: "#e6e6e6", dark: "#e1e5ee" },
      "--dsw-static-neutral-bluish-300": { light: "#d9d9d9", dark: "#ffffffa6" },
      "--dsw-static-neutral-bluish-310": { light: "#d4d4d4", dark: "#cad2db" },
      "--dsw-static-neutral-bluish-400": { light: "#b3b3b3", dark: "#ffffff73" },
      "--dsw-static-neutral-bluish-500": { light: "#8c8c8c", dark: "#ffffff59" },
      "--dsw-static-neutral-bluish-600": { light: "#5c5c5c", dark: "#ffffff40" },
      "--dsw-static-neutral-bluish-700": { light: "#474747", dark: "#61666b" },
      "--dsw-static-neutral-bluish-750": { light: "#4a4a4a", dark: "#34373d" },
      "--dsw-static-neutral-bluish-800": { light: "#3d3d3d", dark: "#2a2c31" },
      "--dsw-static-neutral-bluish-850": { light: "#333333", dark: "#242629" },
      "--dsw-static-neutral-bluish-875": { light: "#2b2b2b", dark: "#1a1b1e" },
      "--dsw-static-neutral-bluish-900": { light: "#141414", dark: "#141518" },
      "--dsw-static-neutral-bluish-950": { light: "#1a1a1a", dark: "#141414" },
      "--dsw-static-neutral-bluish-1000": { light: "#1a1a1a", dark: "#0f1115" },
      "--dsw-static-neutral-00": { light: "#ffffff", dark: "#ffffff" },
      "--dsw-static-neutral-50": { light: "#fafafa", dark: "#fafafa" },
      "--dsw-static-neutral-100": { light: "#f5f5f5", dark: "#f5f5f5" },
      "--dsw-static-neutral-150": { light: "#ededed", dark: "#ededed" },
      "--dsw-static-neutral-200": { light: "#e5e5e5", dark: "#e5e5e5" },
      "--dsw-static-neutral-250": { light: "#dcdcdc", dark: "#dcdcdc" },
      "--dsw-static-neutral-300": { light: "#d4d4d4", dark: "#d4d4d4" },
      "--dsw-static-neutral-400": { light: "#a3a3a3", dark: "#a3a3a3" },
      "--dsw-static-neutral-500": { light: "#7f7f7f", dark: "#8c8c8c" },
      "--dsw-static-neutral-550": { light: "#6b6b6b", dark: "#6b6b6b" },
      "--dsw-static-neutral-600": { light: "#545454", dark: "#545454" },
      "--dsw-static-neutral-700": { light: "#3c3c3c", dark: "#3c3c3c" },
      "--dsw-static-neutral-800": { light: "#292929", dark: "#2a2c31" },
      "--dsw-static-neutral-850": { light: "#212121", dark: "#242629" },
      "--dsw-static-neutral-900": { light: "#0f0f0f", dark: "#181818" },
      "--dsw-static-neutral-1000": { light: "#000000", dark: "#0f0f0f" },
      "--dsw-static-amber-100": { light: "#ffecd9", dark: "#3a2f1f" },
      "--dsw-static-amber-400": { light: "#f9b35b", dark: "#c48b31" },
      "--dsw-static-amber-500": { light: "#f59e0b", dark: "#f7ad31" },
      "--dsw-static-amber-600": { light: "#c57e07", dark: "#da982a" },
      "--dsw-static-amber-900": { light: "#442901", dark: "#875d16" },
      "--dsw-static-blue-50": { light: "#ecf3ff", dark: "#1d2127" },
      "--dsw-static-blue-50p": { light: "#e0e6f2", dark: "#24282e" },
      "--dsw-static-blue-75": { light: "#e3ecff", dark: "#222731" },
      "--dsw-static-blue-100": { light: "#dae6ff", dark: "#262e3c" },
      "--dsw-static-blue-300": { light: "#93b3fc", dark: "#4e6898" },
      "--dsw-static-blue-400": { light: "#009979", dark: "#2dd4b0" },
      "--dsw-static-blue-450": { light: "#00ad89", dark: "#4dd8b6" },
      "--dsw-static-blue-500": { light: "#00c29a", dark: "#2dd4b0" },
      "--dsw-static-blue-600": { light: "#3e63c4", dark: "#6b95e1" },
      "--dsw-static-blue-800": { light: "#1e346c", dark: "#4e6da8" },
      "--dsw-static-blue-900": { light: "#101e44", dark: "#405b8c" },
      "--dsw-static-blue-950": { light: "#091431", dark: "#39527f" },
      "--dsw-static-deepseek-50": { light: "#edf9f5", dark: "#1b2421" },
      "--dsw-static-deepseek-100": { light: "#dbf3ea", dark: "#21352f" },
      "--dsw-static-deepseek-200": { light: "#b6e7d6", dark: "#2a594c" },
      "--dsw-static-deepseek-300": { light: "#8edbc1", dark: "#30806c" },
      "--dsw-static-deepseek-400": { light: "#00a885", dark: "#2dd4b0" },
      "--dsw-static-deepseek-450": { light: "#42c8a4", dark: "#30be9e" },
      "--dsw-static-deepseek-500": { light: "#00c29a", dark: "#2dd4b0" },
      "--dsw-static-deepseek-600": { light: "#009c7b", dark: "#26bb9b" },
      "--dsw-static-deepseek-700-delete": { light: "#00775e", dark: "#20a286" },
      "--dsw-static-deepseek-800": { light: "#005542", dark: "#1a8a72" },
      "--dsw-static-deepseek-900": { light: "#003427", dark: "#14735f" },
      "--dsw-static-green-100": { light: "#d9eddc", dark: "#233427" },
      "--dsw-static-green-400": { light: "#64b676", dark: "#45a767" },
      "--dsw-static-green-500": { light: "#31a354", dark: "#4ed17e" },
      "--dsw-static-green-500-a08": { light: "#31a35414", dark: "#4ed17e14" },
      "--dsw-static-green-500-a12": { light: "#31a3541f", dark: "#4ed17e1f" },
      "--dsw-static-green-900": { light: "#062a11", dark: "#277242" },
      "--dsw-static-red-50": { light: "#ffece9", dark: "#271b1a" },
      "--dsw-static-red-100": { light: "#ffd9d3", dark: "#3b2221" },
      "--dsw-static-red-400": { light: "#f75d4f", dark: "#bf4948" },
      "--dsw-static-red-400-a12": { light: "#f75d4f1f", dark: "#bf49481f" },
      "--dsw-static-red-500": { light: "#ec1313", dark: "#f05555" },
      "--dsw-static-red-600": { light: "#be0d0d", dark: "#d44a4a" },
      "--dsw-static-red-600-a08": { light: "#be0d0d14", dark: "#d44a4a14" },
      "--dsw-static-red-900": { light: "#420101", dark: "#832b2b" },
      "--dsw-static-violet-400": { light: "#9185ff", dark: "#8671c6" },
      "--dsw-static-violet-600": { light: "#624dce", dark: "#937add" },
  }

    /* 结构定制 CSS。
       原则：只引用令牌（--dsw-alias-* / --wb-*），不写死颜色，
       所以同一段 CSS 在浅色和深色下都对。
       选择器优先用宿主发布的 data-* 属性（稳定契约），
       类名 hash 只作兜底。 */
    const CSS = `
[data-dsh-wb] {
  --wb-radius: 12px;
  --wb-input-radius: 24px;
  --wb-fs-body: var(--dsh-content-font-size, 14px);
  --wb-lh-body: calc(22px + var(--dsh-content-font-delta, 0px));
}

/* 字号密度档：data-dsh-wb-density 由设置页写入。
   标准档不动，继续跟随宿主设置里的字号调节（--dsh-content-font-*）。 */
[data-dsh-wb][data-dsh-wb-density="compact"] { --wb-fs-body: 13px; --wb-lh-body: 21px; }
[data-dsh-wb][data-dsh-wb-density="roomy"] { --wb-fs-body: 15px; --wb-lh-body: 23px; }

html[data-dsh-wb-session-density="compact"][data-dsh-wb] [data-row-key^="session:"] {
  height: 28px;
  min-height: 28px;
  padding: 0 8px;
  font-size: 12px;
  line-height: 18px;
}
html[data-dsh-wb-session-density="compact"][data-dsh-wb] [data-row-key^="session:"] span {
  font-size: 12px;
  line-height: 18px;
}
html[data-dsh-wb-session-density="roomy"][data-dsh-wb] [data-row-key^="session:"] {
  height: 40px;
  min-height: 40px;
  padding: 0 8px;
  font-size: 15px;
  line-height: 23px;
}
html[data-dsh-wb-session-density="roomy"][data-dsh-wb] [data-row-key^="session:"] span {
  font-size: 15px;
  line-height: 23px;
}

/* ============ 1. 对话区正文 ============ */
[class*="_markdown"] { letter-spacing: 0.1px; }

/* 用户消息气泡：data-message-bubble 由 UserMessageBubble 发布（稳定属性），
   ._bubble_1sgyj_1 是全局样式类名，仅作兜底。
   WorkBuddy 的气泡是**中性灰**，不是品牌色的浅色版 —— 所以这里不直接用
   --dsw-specific-bubble（它浅色指向 deepseek-50，会跟着变薄荷绿），
   而是明暗各取一个中性档：浅色 gray-3 / 深色深灰。 */
[data-dsh-wb] [data-message-bubble],
[data-dsh-wb] ._bubble_1sgyj_1 {
  background: var(--wb-bubble-fill);
  border-radius: var(--wb-radius);
  padding: 10px 14px;
  color: var(--dsw-alias-label-primary);
}

/* ============ 2. 输入卡 ============
   DSH 输入卡本身无 border，视觉框来自 --dsw-elevation-stroke（内容盒内 .5px）
   + --dsw-elevation-soft 柔光。WorkBuddy 是单层 1px 实边、不外发光、聚焦不改描边，
   所以只换 box-shadow，不引入 border。描边色用 border-l2，深浅两态都成立。 */
[data-dsh-wb] [data-composer-card] {
  border: 0;
  border-radius: var(--wb-input-radius);
  box-shadow: 0 0 0 1px var(--dsw-alias-border-l3), 0 2px 4px -4px rgb(0 0 0 / 6%);
  transition: box-shadow 0.18s ease;
}
[data-dsh-wb] [data-composer-card]:focus-within {
  box-shadow: 0 0 0 1px var(--dsw-alias-border-l3), 0 2px 4px -4px rgb(0 0 0 / 6%);
}
[data-dsh-wb] [data-composer-input] {
  font-size: var(--wb-fs-body);
  line-height: var(--wb-lh-body);
  color: var(--dsw-alias-label-primary);
  caret-color: var(--dsw-static-deepseek-500);
}
[data-dsh-wb] [data-composer-placeholder],
[data-dsh-wb] textarea::placeholder {
  color: var(--dsw-alias-label-caption);
}
[data-dsh-wb] [class*="GRgSLq_row"] { padding: 2px 10px 8px; }
[data-dsh-wb] [class*="GRgSLq_select"] {
  font-size: 13px;
  color: var(--dsw-alias-label-secondary);
}
[data-dsh-wb] [class*="GRgSLq_add"] { border-radius: 8px; }
/* 发送按钮：宿主 .GRgSLq_primary 已有 34px 圆形 + --dsw-alias-button-info-fill
   底色（我们把这档令牌改成了品牌绿），这里只补宿主没写的 hover 档与禁用态。
   注意不要重写 background 简写，否则会覆盖宿主自己的状态切换。 */
[data-dsh-wb] [class*="GRgSLq_primary"]:hover:not(:disabled) {
  background-color: var(--dsw-alias-button-info-hover);
  color: #fff;
}
[data-dsh-wb] [class*="GRgSLq_primary"]:disabled {
  background-color: #0003;
  color: #fff;
}
/* 输入卡左下角的「+」：WorkBuddy 是 8px 圆角、无边框、悬停淡灰 */
[data-dsh-wb] [class*="GRgSLq_add"] {
  border-radius: 8px;
  color: var(--dsw-alias-label-secondary);
}
[data-dsh-wb] [class*="GRgSLq_add"]:hover {
  background-color: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

/* ============ 3. 工具行 ============
   data-tool 由 ToolRow 根节点发布（值=工具名），data-state / data-variant 同节点。
   WorkBuddy 工具卡 8px 圆角、悬停 4% 黑底。 */
[data-dsh-wb] [data-tool] {
  border-radius: 6px;
  transition: background-color 0.16s ease;
}
[data-dsh-wb] [data-tool]:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
[data-dsh-wb] [class*="hKdVjq_ioCard"],
[data-dsh-wb] [class*="hKdVjq_terminalBody"] {
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
}

/* ============ 4. 侧栏 ============
   宿主侧栏类名（SidebarRoot_module_css_default）没有 data-* 属性，
   只能按 .wtg9ga_* 精确命中；命中失败时整个区块不生效（见 probe()），
   不会把半套规则留在页面上。 */
[data-dsh-wb] .wtg9ga_root { padding: 6px 8px; }
[data-dsh-wb] .wtg9ga_panelRow {
  min-height: 40px;
  border-radius: 8px;
  padding: 9px 8px;
  font-size: var(--wb-fs-body);
  line-height: var(--wb-lh-body);
  font-weight: 400;
  color: var(--dsw-alias-label-primary);
}
[data-dsh-wb] .wtg9ga_panelRow:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
[data-dsh-wb] .wtg9ga_panelRow.wtg9ga_panelActive,
[data-dsh-wb] .wtg9ga_panelRow[aria-expanded="true"] {
  background-color: var(--dsw-alias-interactive-bg-active);
  color: var(--dsw-alias-label-primary);
}

/* ============ 4b. 应用导航坞 ============
   直接重排宿主全局面板：左轨仍是原生 PanelRow，页面切换、固定入口和更多菜单
   全部沿用宿主；右侧继续是工作区与会话列表。收起侧栏、移动抽屉时退出此布局。 */
html[data-dsh-wb-nav="on"] {
  --wb-nav-rail: 52px;
  --wb-nav-dock-top: 60px;
}
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-mode="full"] {
  --wb-nav-rail: 136px;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) {
  position: relative;
  box-sizing: border-box;
  width: calc(var(--wb-nav-panel-w, 232px) + var(--wb-nav-rail)) !important;
  padding-left: calc(var(--wb-nav-rail) + var(--dsh-sidebar-inline-padding));
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) > .wtg9ga_scrollRegion {
  position: static;
  container-type: normal;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelList {
  position: absolute;
  inset: var(--wb-nav-dock-top) auto auto 3px;
  z-index: 2;
  display: flex;
  box-sizing: border-box;
  width: calc(var(--wb-nav-rail) - 6px);
  max-height: calc(100% - var(--wb-nav-dock-top) - 116px);
  margin: 0;
  padding: 4px;
  flex-direction: column;
  gap: 5px;
  overflow-x: hidden;
  overflow-y: auto;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-base);
  scrollbar-width: none;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelList::-webkit-scrollbar {
  display: none;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) > .wtg9ga_footArea {
  position: absolute;
  left: 3px;
  bottom: 6px;
  z-index: 3;
  box-sizing: border-box;
  width: calc(var(--wb-nav-rail) - 6px);
  padding: 4px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-base);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) > .wtg9ga_footArea > .wtg9ga_footerActions {
  align-items: center;
  justify-content: center;
  min-height: 36px;
}
html[data-dsh-wb-nav="on"]:not([data-dsh-wb-nav-mode="full"]) .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) > .wtg9ga_footArea > .wtg9ga_footerActions {
  flex-direction: column;
}
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-mode="full"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) > .wtg9ga_footArea > .wtg9ga_footerActions {
  justify-content: flex-end;
}
html[data-dsh-wb-nav="on"]:not([data-dsh-wb-nav-mode="full"]) .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_settingsArea {
  display: flex;
  justify-content: center;
}
html[data-dsh-wb-nav="on"]:not([data-dsh-wb-nav-mode="full"]) .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_settingsArea ._5Qcc8a_root,
html[data-dsh-wb-nav="on"]:not([data-dsh-wb-nav-mode="full"]) .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_settingsArea ._5Qcc8a_anchor,
html[data-dsh-wb-nav="on"]:not([data-dsh-wb-nav-mode="full"]) .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_settingsArea .AnXs9G_triggerRow {
  flex: none;
  width: 36px;
  margin: 0;
}
html[data-dsh-wb-nav="on"]:not([data-dsh-wb-nav-mode="full"]) .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_settingsArea ._5Qcc8a_trigger,
html[data-dsh-wb-nav="on"]:not([data-dsh-wb-nav-mode="full"]) .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_settingsArea .AnXs9G_trigger {
  flex: none;
  justify-content: center;
  gap: 0;
  width: 36px;
  height: 36px;
  padding: 0;
  border-inline: 0;
}
html[data-dsh-wb-nav="on"]:not([data-dsh-wb-nav-mode="full"]) .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_settingsArea ._5Qcc8a_label,
html[data-dsh-wb-nav="on"]:not([data-dsh-wb-nav-mode="full"]) .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_settingsArea .AnXs9G_triggerLabel {
  display: none;
}
html[data-windows-titlebar][data-dsh-wb-nav="on"] {
  --wb-nav-dock-top: 48px;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelEntry {
  flex: none;
  border-inline: 0;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelEntryWide > :first-child {
  flex: none;
  min-width: 0;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelEntryWide .wtg9ga_panelRow,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_moreAnchor .wtg9ga_panelRow {
  justify-content: center;
  width: 100%;
  height: 38px;
  min-height: 38px;
  margin: 0;
  padding: 0;
  border-inline: 0;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelTitle,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelTrailing,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelUnpin {
  display: none;
}
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-mode="full"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelEntryWide .wtg9ga_panelRow,
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-mode="full"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_moreAnchor .wtg9ga_panelRow {
  justify-content: flex-start;
  gap: 10px;
  padding: 0 10px;
}
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-mode="full"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelTitle {
  display: block;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelEntryActive::after {
  content: "";
  position: absolute;
  left: -6px;
  top: 10px;
  width: 2px;
  height: 18px;
  border-radius: 0 2px 2px 0;
  background: var(--wb-control-on);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelEntry[draggable="true"] {
  cursor: grab;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelEntry.is-drag-over {
  background: var(--dsw-alias-interactive-bg-active);
}
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .dsh-wb-nav-light-layer {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
}
html[data-dsh-wb-nav-light="on"] .dsh-wb-nav-light-canvas {
  display: block;
  width: 100%;
  height: 100%;
}
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .dsh-wb-nav-light-layer::after {
  content: "";
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: inherit;
  background: radial-gradient(72px circle at var(--wb-nav-light-x, 50%) var(--wb-nav-light-y, 50%), #edf5ff 0, #eee9fa66 38%, transparent 74%);
  opacity: var(--wb-nav-light-alpha, 0);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
}
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelEntry,
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_moreAnchor {
  position: relative;
  z-index: 1;
}
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not(.wtg9ga_collapsed):not([role="dialog"]) .wtg9ga_panelRow svg {
  filter: drop-shadow(0 0 4px rgba(202, 216, 244, var(--wb-nav-icon-light, 0)));
}

/* ============ 5. 代码块 ============ */
html[data-dsh-wb-codehl="on"][data-dsh-wb] [class*="_markdown"] pre {
  border-radius: 8px;
  background-color: var(--dsw-static-neutral-bluish-50, #f7f7f7);
}
html[data-dsh-wb-codehl="on"][data-dsh-wb] [class*="_markdown"] [class*="_block"] {
  --dsl-code-block-border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background-color: var(--dsw-static-neutral-bluish-50, #f7f7f7);
}
html[data-dsh-wb-codehl="on"][data-dsh-wb]:has(body[data-ds-dark-theme]) [class*="_markdown"] pre,
html[data-dsh-wb-codehl="on"][data-dsh-wb]:has(body[data-ds-dark-theme]) [class*="_markdown"] [class*="_block"] {
  background-color: var(--dsw-static-neutral-bluish-900, #141518);
}

/* ============ 6. 正文排版 ============ */
/* WorkBuddy 正文行高 22px（DSH 是 24px），段间距 12px（DSH 16px），
   整体更紧凑。用 --dsh-content-font-delta 联动设置里的字号调节。 */
[data-dsh-wb] [class*="_markdown"] {
  letter-spacing: 0;
  font-size: var(--wb-fs-body);
  line-height: var(--wb-lh-body);
}
[data-dsh-wb] [class*="_markdown"] p {
  margin: 12px 0;
}
[data-dsh-wb] [class*="_markdown"] :where(h1, h2, h3) {
  margin: 24px 0 12px;
}
[data-dsh-wb] [class*="_markdown"] :where(h4, h5, h6) {
  margin: 16px 0 8px;
}

/* ============ 7. 行内代码 ============
   DSH 默认是「。5px 边框 + 浅底方块」，WorkBuddy 是无边框、只靠底色区分，
   圆角 4px。去掉边框让它更像文字而不是控件。 */
[data-dsh-wb] [class*="_markdown"] :not(pre) > code {
  border: 0;
  border-radius: 4px;
  padding: 1px 5px;
  background-color: var(--dsw-alias-markdown-inline-code);
  font-size: .857em;
}

/* ============ 8. 代码块 ============
   全部走宿主自己的 --dsl-code-block-* 变量，不改类名。
   WorkBuddy 的代码块：8px 圆角、标题栏与正文同底色但有一条分隔线、
   标题栏 12px、正文 13px/22px。 */
html[data-dsh-wb-codehl="on"][data-dsh-wb] [class*="_block_7gxqk"] {
  --dsl-code-block-border-radius: 8px;
  --dsl-code-block-banner-font: 12px/20px var(--dsw-font-family);
}
html[data-dsh-wb-codehl="on"][data-dsh-wb] [class*="_block_7gxqk"] [class*="_banner_7gxqk"] {
  padding: 8px 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  color: var(--dsw-alias-label-secondary);
}
html[data-dsh-wb-codehl="on"][data-dsh-wb] [class*="_block_7gxqk"] [class*="_infostring_7gxqk"] {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
html[data-dsh-wb-codehl="on"][data-dsh-wb] [class*="_block_7gxqk"] pre {
  padding: 14px 16px;
  font-size: 13px;
  line-height: 22px;
}

/* ============ 8b. 代码语法高亮（WorkBuddy/GitHub 浅色系） ============
   只重排宿主 shiki 的 --shiki-token-* 变量，不动类名；色值量自
   WorkBuddy --wb-code-syntax-*。开关属性见 applyCodehlGate()。 */
html[data-dsh-wb-codehl="on"] {
  --shiki-token-keyword: #0550ae;
  --shiki-token-string: #0a3069;
  --shiki-token-string-expression: #0a3069;
  --shiki-token-constant: #953800;
  --shiki-token-function: #8250df;
  --shiki-token-comment: #6e7781;
  --shiki-token-parameter: var(--dsw-alias-label-primary);
  --shiki-token-punctuation: var(--dsw-alias-label-primary);
  --shiki-token-link: #0550ae;
}
/* 暗色档：WorkBuddy IDE Night 语法色（keyword blue-10 #79c0ff / string #a5d6ff /
   number #ffa657 / function #d2a8ff / error #ff7b72；注释 = 正文 60%）。 */
html[data-dsh-wb-codehl="on"]:has(body[data-ds-dark-theme]) {
  --shiki-token-keyword: #79c0ff;
  --shiki-token-string: #a5d6ff;
  --shiki-token-string-expression: #a5d6ff;
  --shiki-token-constant: #ffa657;
  --shiki-token-function: #d2a8ff;
  --shiki-token-comment: #ffffff99;
  --shiki-token-parameter: var(--dsw-alias-label-primary);
  --shiki-token-punctuation: var(--dsw-alias-label-primary);
  --shiki-token-link: #79c0ff;
}
html[data-dsh-wb-codehl="on"] [class*="_markdown"] pre span[style*="--shiki-token-comment"] {
  font-style: italic;
}

/* ============ 8c. 列表/按钮动效（WorkBuddy motion 令牌） ============
   悬停 .15s standard 缓动淡入、按压 8% 黑、按钮按压深一档；
   色值量自 --wb-motion-* / --wb-bg-active。开关属性见 applyMotionGate()。 */
html[data-dsh-wb-motion="on"] .wtg9ga_panelRow,
html[data-dsh-wb-motion="on"] [data-tool],
html[data-dsh-wb-motion="on"] [class*="GRgSLq_add"] {
  transition: background-color .15s cubic-bezier(.4, 0, .2, 1), color .15s cubic-bezier(.4, 0, .2, 1);
}
html[data-dsh-wb-motion="on"] .wtg9ga_panelRow:active,
html[data-dsh-wb-motion="on"] [data-tool]:active,
html[data-dsh-wb-motion="on"] [class*="GRgSLq_add"]:active {
  background-color: color-mix(in srgb, #000 8%, transparent);
}
html[data-dsh-wb-motion="on"] [class*="GRgSLq_primary"] {
  transition: background-color .15s cubic-bezier(.4, 0, .2, 1), filter .1s cubic-bezier(.4, 0, .2, 1);
}
html[data-dsh-wb-motion="on"] [class*="GRgSLq_primary"]:active:not(:disabled) {
  filter: brightness(.92);
}
/* 工具行执行中：running / preparing 时行内一条品牌色系柔光缓慢扫过。
   宿主自己渲染的状态文案保留不动，只叠加点缀；受动效开关与系统减弱动效双重门控。 */
html[data-dsh-wb-motion="on"] :is([data-tool][data-state="running"], [data-tool][data-state="preparing"]) {
  position: relative;
}
html[data-dsh-wb-motion="on"] :is([data-tool][data-state="running"], [data-tool][data-state="preparing"])::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 8px;
  pointer-events: none;
  background: linear-gradient(100deg,
    transparent 30%,
    color-mix(in srgb, var(--dsw-alias-brand-primary, #0e9f6e) 12%, transparent) 50%,
    transparent 70%);
  background-size: 240% 100%;
  animation: dsh-wb-tool-sheen 1.8s ease-in-out infinite;
}
@keyframes dsh-wb-tool-sheen {
  from { background-position: 130% 0; }
  to { background-position: -40% 0; }
}
@media (prefers-reduced-motion: reduce) {
  html[data-dsh-wb-motion="on"] :is([data-tool][data-state="running"], [data-tool][data-state="preparing"])::after {
    animation: none;
    background: none;
  }
}

/* ============ 9. 引用块 ============
   WorkBuddy 用 3px 品牌色淡线（不是灰），文字降一档。 */
[data-dsh-wb] [class*="_markdown"] blockquote {
  border-left: 3px solid var(--dsw-static-neutral-bluish-200);
  padding: 2px 0 2px 14px;
  margin: 16px 0;
  color: var(--dsw-alias-label-secondary);
}
[data-dsh-wb] [class*="_markdown"] blockquote p:first-child { margin-top: 0; }
[data-dsh-wb] [class*="_markdown"] blockquote p:last-child { margin-bottom: 0; }

/* ============ 10. 表格 ============
   DSH 默认无外框。WorkBuddy 是「圆角外框 + 表头淡底 + 行分隔线」。
   注意：宿主表格的横向滚动条是逐行滚动条方案（.md-table-wide 用
   overflow-x:hidden + padding-bottom 模拟），这里**不能**写 overflow:hidden，
   否则会把横向滚动条和右侧超出部分一起裁掉。 */
[data-dsh-wb] [class*="_tableScroll_rve47"] {
  margin: 16px 0;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
}
[data-dsh-wb] [class*="_tableScroll_rve47"] table {
  border-collapse: separate;
  border-spacing: 0;
}
[data-dsh-wb] [class*="_tableScroll_rve47"] th {
  background-color: var(--dsw-static-neutral-bluish-50);
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
  padding: 10px 14px;
}
[data-dsh-wb] [class*="_tableScroll_rve47"] td {
  padding: 10px 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
[data-dsh-wb] [class*="_tableScroll_rve47"] tr:last-child td { border-bottom: 0; }
[data-dsh-wb] [class*="_tableScroll_rve47"] th:first-child,
[data-dsh-wb] [class*="_tableScroll_rve47"] td:first-child { padding-left: 14px; }
[data-dsh-wb] [class*="_tableScroll_rve47"] td:last-child { padding-right: 14px; }
/* 表格撑满圆角外框的四个角：首行上圆角、末行下圆角 */
[data-dsh-wb] [class*="_tableScroll_rve47"] thead tr:first-child th:first-child { border-top-left-radius: 7px; }
[data-dsh-wb] [class*="_tableScroll_rve47"] thead tr:first-child th:last-child { border-top-right-radius: 7px; }
[data-dsh-wb] [class*="_tableScroll_rve47"] tbody tr:last-child td:first-child { border-bottom-left-radius: 7px; }
[data-dsh-wb] [class*="_tableScroll_rve47"] tbody tr:last-child td:last-child { border-bottom-right-radius: 7px; }

/* ============ 11. 列表 ============
   WorkBuddy 项目符号是中性灰小圆点，行间距 6px。 */
[data-dsh-wb] [class*="_markdown"] :where(ul, ol) { margin: 12px 0; padding-left: 20px; }
[data-dsh-wb] [class*="_markdown"] li::marker { color: var(--dsw-alias-label-tertiary); }

/* ============ 12. 分隔线 ============ */
[data-dsh-wb] [class*="_markdown"] hr {
  margin: 24px 0;
  height: 1px;
  background: var(--dsw-alias-border-l2);
}

/* ============ 13. 工具卡展开态 ============
   WorkBuddy 展开体的标题是 14px，内容 13px/22px，内边距 12px 16px。 */
[data-dsh-wb] [class*="hKdVjq_ioCard"] > *:first-child,
[data-dsh-wb] [class*="hKdVjq_terminalBody"] > *:first-child {
  font-size: 14px;
}

/* ============ 14. 滚动条 ============
   WorkBuddy 滚动条很细、无轨道底、悬停才明显。 */
[data-dsh-wb] ::-webkit-scrollbar { width: 8px; height: 8px; }
[data-dsh-wb] ::-webkit-scrollbar-track { background: transparent; }
[data-dsh-wb] ::-webkit-scrollbar-thumb {
  background-color: var(--dsw-alias-scrollbar-bg-l1);
  border-radius: 4px;
  border: 2px solid transparent;
  background-clip: content-box;
}
[data-dsh-wb] ::-webkit-scrollbar-thumb:hover {
  background-color: var(--dsw-alias-scrollbar-hover-l1);
}

/* ============ 15. 选中文字 ============
   默认是系统蓝，改成品牌色 20% 透明。 */
[data-dsh-wb] ::selection {
  background-color: rgb(0 194 154 / 20%);
  color: var(--dsw-alias-label-primary);
}

/* ============ 16. 链接 ============
   WorkBuddy 链接是品牌深绿 #009273，无下划线，悬停才加虚线。 */
[data-dsh-wb] [class*="_markdown"] a {
  color: var(--dsw-alias-link);
  text-decoration: none;
}
[data-dsh-wb] [class*="_markdown"] a:hover {
  text-decoration: underline dotted;
  text-underline-offset: 3px;
}

/* ============ 17. 自动化任务卡片 ============
   WorkBuddy 定时任务卡片镜像：网格卡片（154px 定高、描述行、头部启用开关、
   底部左排期右侧下次执行时间）。来源：WorkBuddy 5.13.1 automation-ob_QSg_Y.css 的 .atm-task-card。
   开关属性见 applyAutomationCardsGate()：关掉恢复宿主单列列表原样。

   宿主行结构（dsh-client-ui-schedule，TaskManagerPage_module_css_default）：
     ul.olCj9W_listRows > li > button.olCj9W_row
       > svg.olCj9W_rowGlyph + span.olCj9W_rowContent
           > span.olCj9W_rowTitle + span.olCj9W_rowSummary > span.olCj9W_metadata × 1~3
   JS 增强（27-automation-cards.js）从 React fiber 的 record/宿主回调补充：
     .dsh-wb-auto-desc    描述（record.prompt 两行截断，插在标题后）
     .dsh-wb-auto-switch  启用开关（暂停/恢复走宿主注入回调）
     .dsh-wb-auto-run     立即执行（仅悬停/聚焦显示，走宿主注入回调）
   补不齐的行（fiber 读不到 record）保持卡片观感、不定高，等下一轮扫描。 */

/* 列表从单列改成网格：列宽机制照 WorkBuddy auto-fit minmax(360px,1fr)，
   常规窗口一行两张，详情面板挤窄或窗口变小时自动塌成一列 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane {
  position: relative;
  container-type: inline-size;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
@container (max-width: 600px) {
  [data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows {
    grid-template-columns: minmax(0, 1fr);
  }
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li {
  position: relative;
  min-width: 0;
}

/* 一行 = 一张卡片：16px 圆角、描边、浅阴影、20px 内边距（WorkBuddy 20/20/16） */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_row {
  box-sizing: border-box;
  position: relative;
  border-radius: 16px;
  outline: 1px solid var(--wb-border);
  outline-offset: -1px;
  padding: 20px 20px 16px;
  gap: 12px;
  align-items: stretch;
  box-shadow: 0 4px 12px rgb(0 0 0 / 3%);
  transition: background-color 0.15s, outline-color 0.15s, box-shadow 0.15s;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_row:hover {
  outline-color: var(--dsw-alias-border-l3);
}
/* 选中态：描边加深，底色沿用宿主选中 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_row.olCj9W_selectedRow {
  outline-color: var(--dsw-alias-border-l3);
}
/* 增强成功（描述/开关补齐）的卡片才定 154px */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_row.dsh-wb-auto-card {
  height: 154px;
}

/* 图标：WorkBuddy __head 的状态图标观感 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowGlyph {
  width: 16px;
  height: 16px;
  margin-top: 4px;
  flex: none;
  color: var(--dsw-alias-label-tertiary);
}

/* 内容区竖向铺满：标题在上、底部条贴底 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowContent {
  gap: 0;
  min-height: 0;
}

/* 任务名称加深加粗；右侧为悬停操作与开关预留空间 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_row.dsh-wb-auto-card .olCj9W_rowTitle {
  color: var(--dsw-alias-label-primary);
  font-size: 16px;
  font-weight: 700;
  line-height: 24px;
  padding-right: 96px;
}

/* 描述行 = WorkBuddy __desc：14px 两行截断，固定 44px 撑起卡片高度 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-desc {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  height: 44px;
  margin-top: 4px;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-tertiary);
  overflow-wrap: anywhere;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-desc:empty {
  display: none;
}

/* 底部条 = WorkBuddy __foot：贴底、分隔线、垂直居中 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowSummary {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--dsw-alias-border-l2);
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  margin-bottom: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-tertiary);
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowSummary .olCj9W_metadata {
  font-size: 14px;
  line-height: 22px;
  color: inherit;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
/* Keep the absolute next-run stamp, but omit its redundant relative status phrase (e.g. “进行中”). */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowSummary [class*="_nextRunRelative"] {
  display: none;
}
/* Active rows end with next-run details; paused/ended rows end with their cadence. */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowSummary .olCj9W_metadata:last-child {
  margin-left: auto;
  flex: none;
  max-width: 62%;
  text-align: right;
}
/* 段之间的 · 分隔符：flex 布局下改成小间隔 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowSummary .olCj9W_metadata + .olCj9W_metadata::before {
  content: "";
  padding: 0;
}

/* 启用开关：WorkBuddy __switch 观感（36×20 轨道 + 16px 滑块，与宿主 Switch 同尺寸），
   点击直调宿主 remote.schedule.edit，与详情页暂停/恢复同一接口 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li > .dsh-wb-auto-switch {
  position: absolute;
  z-index: 2;
  top: 20px;
  right: 20px;
  width: 36px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background-color: var(--dsw-static-neutral-bluish-200);
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li > .dsh-wb-auto-switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgb(0 0 0 / 18%);
  transition: transform 0.15s ease;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-switch[aria-checked="true"] {
  background-color: var(--wb-control-on) !important;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-switch[aria-checked="true"]::after {
  transform: translateX(16px);
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-switch:disabled {
  cursor: default;
  opacity: 0.55;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-switch.is-pending {
  opacity: 0.6;
  pointer-events: none;
}

/* 立即执行：仅卡片悬停/键盘聚焦时，在启停开关左侧露出播放图标 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li > .dsh-wb-auto-run {
  position: absolute;
  z-index: 2;
  top: 16px;
  right: 64px;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  pointer-events: none;
  cursor: pointer;
  transition: opacity 0.15s, color 0.15s, background-color 0.15s;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li:hover > .dsh-wb-auto-run,
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li:focus-within > .dsh-wb-auto-run {
  opacity: 1;
  pointer-events: auto;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li > .dsh-wb-auto-run:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--wb-control-on);
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li > .dsh-wb-auto-run.is-pending {
  opacity: 0.55;
  cursor: progress;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane.dsh-wb-auto-bulk-mode .dsh-wb-auto-run {
  display: none;
}

/* 暂停 / 已结束：内容降灰但任务名仍保持高对比度 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_endedRow.dsh-wb-auto-card {
  box-shadow: none;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_endedRow.dsh-wb-auto-card .dsh-wb-auto-desc {
  color: var(--dsw-alias-label-caption);
}

/* 列表底部留一点呼吸 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane {
  padding-bottom: 8px;
}

/* 批量管理入口：插在新建操作左侧，默认只出现文字按钮 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-manage {
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-manage:hover,
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-manage.is-active {
  border-color: var(--wb-control-on);
  color: var(--wb-control-on);
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-manage:disabled {
  opacity: 0.55;
  cursor: default;
}

/* 批量选择：checkbox 放在卡片左缘，与行按钮同级，避免嵌套交互控件 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-checkbox {
  display: none;
  position: absolute;
  z-index: 3;
  top: 20px;
  left: 18px;
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--wb-control-on);
  cursor: pointer;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane.dsh-wb-auto-bulk-mode .dsh-wb-auto-checkbox {
  display: block;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane.dsh-wb-auto-bulk-mode .olCj9W_row {
  padding-left: 44px;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane.dsh-wb-auto-bulk-mode .olCj9W_rowGlyph {
  display: none;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane.dsh-wb-auto-bulk-mode .olCj9W_rowTitle {
  padding-right: 48px;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane.dsh-wb-auto-bulk-mode {
  padding-bottom: 68px;
}

/* 底部批量操作栏：固定在任务列表窗格底部；禁用态明确不可点，启用态红色 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-toolbar {
  position: absolute;
  z-index: 5;
  right: 0;
  bottom: 0;
  left: 0;
  min-height: 60px;
  padding: 10px 20px;
  border-top: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  box-shadow: 0 -4px 14px rgb(0 0 0 / 4%);
  display: flex;
  align-items: center;
  gap: 14px;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-toolbar[hidden] {
  display: none;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-select-all {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-select-all input {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--wb-control-on);
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-count {
  margin-right: auto;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  white-space: nowrap;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-count b {
  color: var(--wb-control-on);
  font-weight: 600;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-delete {
  height: 32px;
  min-width: 64px;
  padding: 0 14px;
  border: 1px solid #c63737;
  border-radius: var(--dsw-radius-md);
  background: #c63737;
  color: #fff;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-delete:hover:not(:disabled) {
  border-color: #a92d2d;
  background: #a92d2d;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-delete:disabled {
  border-color: var(--dsw-alias-border-l2);
  background: var(--dsw-static-neutral-bluish-100, #f1f2f2);
  color: var(--dsw-alias-label-caption);
  cursor: not-allowed;
}
@media (max-width: 680px) {
  [data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-toolbar { padding-inline: 12px; gap: 10px; }
  [data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-count { font-size: 12px; }
}

/* ============ 18. 表单控件 ============
   DSH 默认的主色体系是蓝，开关/复选框都是「宿主默认蓝 + accent-color」。
   这里统一到 WorkBuddy 的品牌绿，并让所有交互控件的手感一致。

   类名来源（index-lh_YM6sT.css）：
     ._switch_1ik0f_5      开关轨道 36×20，背景 var(--dsw-alias-border-l3)
     ._thumb_1ik0f_33      开关滑块 16×16，选中时 translate(16px)
     ._checkbox_1wz3s_1    复选框，input 16×16，accent-color
   原生 accent-color 的勾色固定按填充亮度走（亮绿=黑勾），所以复选框
   在下面改成自绘绿底白勾；开关仍用 accent-color 的思路，直接上品牌绿。 */

/* 开关关闭态：WorkBuddy 用更浅的灰，边缘更柔和 */
[data-dsh-wb] ._switch_1ik0f_5 {
  background-color: var(--dsw-static-neutral-bluish-200);
  transition: background-color 0.15s ease;
}

/* 开关打开态：品牌绿轨道。
   宿主 Switch 的 DOM 是 <button role="switch" aria-checked={checked} class="_switch_1ik0f_5">，
   打开态只体现在 aria-checked 上，没有 data-state。 */
[data-dsh-wb] ._switch_1ik0f_5[aria-checked="true"] {
  background-color: var(--wb-control-on);
}

/* 滑块保持白色圆点，不加阴影（WorkBuddy 的 --wb-switch-thumb-shadow: none） */
[data-dsh-wb] ._thumb_1ik0f_33 {
  box-shadow: none;
}

/* 复选框：自绘绿底白勾。
   accent-color 的勾色由浏览器按填充色亮度决定，#00c29a 属中亮度，勾必是黑的，
   勾色无法单独改，所以对真实 input 关掉原生外观自己画。
   未勾态描边用 border-l3（与开关关闭态轨道同档），勾选态底色吃 --wb-control-on。
   宿主 ._checkbox_1wz3s_1 input 是 16×16 裸 input，尺寸仍由宿主管，
   这里只管外观；勾的 SVG 用百分比缩放，非 16px 的框也不会变形。
   没匹配到真实 input 的 DOM（宿主自绘的假复选框）不受影响，维持原状。 */
[data-dsh-wb] ._checkbox_1wz3s_1 input[type="checkbox"],
[data-dsh-wb] input[type="checkbox"] {
  appearance: none;
  margin: 0;
  /* 无类名的裸 input（如 dsh-codebuddy-cli 的勾选行）尺寸全靠原生外观撑着，
     关掉 appearance 会塌成 0 宽、描边挤成一条竖线。用 min 兜底：
     宿主 ._checkbox_1wz3s_1 的显式 16px 仍然优先。 */
  min-width: 13px;
  min-height: 13px;
  flex: none;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 5px;
  background: transparent;
  background-position: center;
  background-repeat: no-repeat;
  background-size: 68%;
  cursor: inherit;
}

/* 选中态：✅ 风——去描边、绿底、粗白圆头勾 */
[data-dsh-wb] input[type="checkbox"]:checked {
  border-color: transparent;
  background-color: var(--wb-control-on);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.6 8.6l3 3.2 6-7.6' fill='none' stroke='%23ffffff' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
}

[data-dsh-wb] input[type="checkbox"]:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

/* 单选框：与开关同族（Switch 语言）——未选中浅灰描边空心圆，
   选中整颗变品牌绿 + 中心白点（对应开关的绿轨道+白滑块），扁平无阴影。
   accent-color 只能染中心点、外圈仍是原生描边，改不了所以整颗自己画。
   白点用 radial-gradient 按 closest-side 取半径，随控件尺寸等比缩放。 */
[data-dsh-wb] input[type="radio"] {
  appearance: none;
  margin: 0;
  min-width: 13px;
  min-height: 13px;
  flex: none;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 50%;
  background: transparent;
  cursor: inherit;
}

[data-dsh-wb] input[type="radio"]:checked {
  border-color: var(--wb-control-on);
  background-color: var(--wb-control-on);
  background-image: radial-gradient(circle closest-side, #fff 0 52%, transparent 53%);
}

[data-dsh-wb] input[type="radio"]:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

/* ============ 19. 对话框 ============
   宿主对话框是 --dsw-radius-panel = 28px，WorkBuddy 的弹窗是 16px。
   锚点用 data-shortcut-modal（宿主 Dialog 组件发布的属性，所有快捷弹窗都有；
   旧类名 ._dialog_14mp3_33 已随 0.2.2-rc.5 改名漂移为 _dialog_1ytzq_33，弃用）。
   只改圆角，不改宽高、padding 与阴影（那些宿主调得比 WorkBuddy 细）。 */
[data-dsh-wb] [data-shortcut-modal] {
  border-radius: 16px;
}

/* 对话框标题 16px/500 宿主已经是了，保持不动；这里让关闭按钮更贴合圆角 */
[data-dsh-wb] [data-shortcut-modal] [class*="_close_"] {
  border-radius: 6px;
}

/* ============ 20. 提示框与悬停卡片 ============
   WorkBuddy 的 tooltip：深底、12px 圆角、12px 字号。
   来源：._tooltip_38b9q_20（11px/14px）、._keys_38b9q_1（12px）、
         ._card_bgejw_9（悬停卡 244px 宽、12px 圆角、#2C2C2E 底） */
[data-dsh-wb] ._tooltip_38b9q_20 {
  font-size: 12px;
  line-height: 16px;
}

/* 悬停卡片圆角统一到 12px */
[data-dsh-wb] ._card_bgejw_9 {
  border-radius: 12px;
}

/* ============ 21. 菜单 ============
   宿主菜单 padding 4px、项目高度靠 padding 撑（4px 7px）。
   WorkBuddy 的上下文菜单：项目 min-height 32px、10px 圆角、悬停淡灰。
   来源：._menu_3oazc_581 / ._menuItem_3oazc_595 / .js5r2G_item */

[data-dsh-wb] ._menu_3oazc_581 {
  border-radius: 10px;
  padding: 4px;
}

[data-dsh-wb] ._menuItem_3oazc_595 {
  min-height: 32px;
  padding: 6px 10px;
  border-radius: 6px;
}

[data-dsh-wb] .js5r2G_item {
  min-height: 32px;
  padding: 6px 10px;
  border-radius: 6px;
}

/* ============ 22. 输入框占位文字 ============
   WorkBuddy 的 placeholder 是 30% 黑（--wb-color-text-primary 的 4d）。
   宿主用 --dsw-alias-label-dimmed，这里统一到同一档。 */
[data-dsh-wb] ._input_14sgc_25::placeholder {
  color: var(--dsw-alias-label-dimmed);
}
/* ============ 23. 对话栏宽度（P0）============
   WorkBuddy 的对话栏是固定 848px，窗口宽于 1681px 时提到 1008px。
   宿主 .an3WzG_body 的 --dsh-chat-content-width 有三级来源：
     1. var(--dsh-chat-user-width)：用户拖拽宽度手柄时 JS 写进内联样式
     2. clamp(680px, 列宽*0.64, 920px)：没拖过时的默认值
   我们在 2 上做文章：给 fallback 换成分档常量。
   拖拽优先（1 在 2 前面），所以用户手感不变，只是「没设过」时的默认值变成 WorkBuddy 的档位。

   绝对不要给 [data-conversation-scroll] 加 max-width —— 它是满宽滚动容器，
   缩它会连可滚动区域一起缩窄（0.2.0 就是这么把对话区弄小的）。 */
[data-dsh-wb] .an3WzG_body {
  --dsh-chat-content-width: var(--dsh-chat-user-width, 848px);
  --dsh-composer-card-max-width: calc(var(--dsh-chat-content-width) + 32px);
}
@media (min-width: 1681px) {
  [data-dsh-wb] .an3WzG_body { --dsh-chat-content-width: var(--dsh-chat-user-width, 1008px); }
}
/* 窄窗口下 848px 会把两侧留白挤没，退回宿主的流式算式：
   列宽 * .86，夹在 560px 到 848px 之间。 */
@media (max-width: 1080px) {
  [data-dsh-wb] .an3WzG_body {
    --dsh-chat-content-width: var(--dsh-chat-user-width, clamp(560px, calc(var(--dsh-conversation-column-width, 0px) * .86), 848px));
  }
}

/* ============ 24. 输入卡内部分区（P0）============
   WorkBuddy 输入卡的纵向节奏：
     顶部留 8px → 正文（14/22，左右 14/8）→ 与底部工具条间距 12px → 工具条 padding 2 10 8
   宿主是 padding-top:8px、gap:12px、input min-height 36px、row padding 2 8 6，
   差得不多，只把左右对齐到 10px、点号按钮留 6px 呼吸空间。 */
[data-dsh-wb] [data-composer-card] { padding-top: 8px; }
[data-dsh-wb] [data-composer-input] { padding: 4px 8px 0 14px; min-height: 36px; }
[data-dsh-wb] [class*="GRgSLq_row"] { padding: 2px 10px 8px; gap: 10px; }
/* 输入区最大高度 336px（宿主值），这里不改，只确保内滚动条用我们的细模式 */

/* ============ 25. 工具卡展开态高度上限（P0）============
   WorkBuddy 展开体 320px 封顶；宿主 .hKdVjq_bodyScroll 是 260px。
   取 320px，并保证它跟着光标/字号一起缩放不出格。 */
[data-dsh-wb] [class*="hKdVjq_bodyScroll"] { max-height: 320px; }

/* ============ 26. 边角浮层统一（仅浅色；暗色沿用宿主）============
   滚动条：宿主所有滚动容器从 --dsw-alias-scrollbar-* 取色，重绑四个别名即可全局生效，
   不自绘滚动条（scrollbar-width 非 auto 会废掉 webkit 规则）。
   菜单：右键 / 模型下拉 / 账号菜单共用 MenuSurface（role=menu）+ menuitem 角色，
   用 ARIA 属性锚点，不依赖构建哈希类名。
   toast：类名带构建哈希（_toast_af3m1_6），用 class* 前缀匹配——宿主升级若改名，
   退化表现只是 toast 回到宿主深色药丸，不破坏布局。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) {
  --dsw-alias-scrollbar-bg-l1: rgba(0, 0, 0, .12) !important;
  --dsw-alias-scrollbar-bg-l2: rgba(0, 0, 0, .15) !important;
  --dsw-alias-scrollbar-hover-l1: rgba(0, 0, 0, .22) !important;
  --dsw-alias-scrollbar-hover-l2: rgba(0, 0, 0, .26) !important;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="menu"] {
  background: #ffffff;
  border-radius: 12px;
  border-color: rgba(0, 0, 0, .06);
  box-shadow: 0 10px 30px rgba(0, 0, 0, .14), 0 0 0 1px rgba(0, 0, 0, .03);
  padding: 6px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="menu"] :is([role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]) {
  border-radius: 8px;
  padding: 5px 9px;
  font-size: 12.5px;
}
/* 模型下拉的选中行：品牌绿 10% 底替代宿主的灰选中。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="menu"] [role="menuitemradio"][aria-checked="true"] {
  background: rgba(0, 194, 154, .10);
}
/* 分组标题（模型菜单的 sticky heading）去宿主灰底。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="menu"] [class*="_heading"] {
  background: transparent;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="menu"] [role="separator"] {
  background: rgba(0, 0, 0, .06);
}
/* toast 白卡：容器换底换字，动作链接换品牌绿；语义图标色沿用宿主（琥珀/成功绿）。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_toast"]:not([class*="_toastError"]):not([class*="_toastSuccess"]) {
  background: #ffffff;
  color: rgba(0, 0, 0, .92);
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .16), 0 0 0 1px rgba(0, 0, 0, .05);
  padding: 11px 14px;
  font-size: 13.5px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_toast"]:not([class*="_toastError"]):not([class*="_toastSuccess"]) [class*="_action"] {
  color: #00c29a;
}

/* 设置弹窗（Dialog 实例，data-shortcut-modal="settings"）：
   阴影换 WorkBuddy 软影；左导航铺 gray-1 底 + 右分隔线、行高 34 圆角 8、hover 5% 黑。
   选中态宿主无稳定标记，aria-current/aria-selected 有则补 6% 黑，没有就保持宿主高亮。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-shortcut-modal="settings"] {
  box-shadow: 0 24px 60px rgba(0, 0, 0, .18), 0 0 0 1px rgba(0, 0, 0, .05);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-shortcut-modal="settings"] nav {
  background: var(--dsw-static-neutral-bluish-50);
  border-right: 1px solid var(--dsw-alias-border-l2);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-shortcut-modal="settings"] nav button {
  min-height: 34px;
  border-radius: 8px;
}
@media (hover: hover) {
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-shortcut-modal="settings"] nav button:hover {
    background: rgba(0, 0, 0, .05);
  }
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-shortcut-modal="settings"] nav button:is([aria-current="true"], [aria-current="page"], [aria-selected="true"]) {
  background: rgba(0, 0, 0, .06);
}
/* 设置弹窗「外观」主题立方体：宿主选中 = 灰底 + 灰描边（派生自静态色阶），
   WorkBuddy 是品牌绿描边 + 8% 绿底。类名用 *_selected_* 前缀，只在设置弹窗内的
   button 上匹配（导航选中走 aria-current，不会误伤）。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-shortcut-modal="settings"] button[class*="_selected_"] {
  border-color: var(--wb-control-on);
  background: color-mix(in srgb, var(--wb-control-on) 8%, transparent);
}

/* 输入浮层（@ 引用菜单 / 命令面板）与右键菜单/模型下拉共用 MenuSurface。
   宿主材质是「70% 白 + 磨砂」，WorkBuddy 是实白；落点用 data-menu-material
   （宿主发布的稳定属性），子层类名 _material_* 做兜底。外壳圆角/软影同样
   挂这个属性，覆盖没有 role=menu 的 @ 菜单与命令面板。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-menu-material] > [class*="_material"] {
  background: #ffffff;
  backdrop-filter: none;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-menu-material] {
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .14), 0 0 0 1px rgba(0, 0, 0, .03);
}
/* 行选中：命令面板的选项在 role=listbox 里（MenuSurface 外壳本身无 role），
   @ 菜单是 item+active 双类。10% 品牌绿（color-mix 跟皮肤走）。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="listbox"] [role="option"][aria-selected="true"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="pc3rQa_item"][class*="pc3rQa_active"] {
  background: color-mix(in srgb, var(--wb-control-on) 10%, transparent);
}
/* 命令面板：勾选图标用品牌色，搜索框圆角对齐菜单行、聚焦给淡底。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="j99sVW_check"] {
  color: var(--wb-control-on);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="j99sVW_search"] {
  border-radius: 8px;
  background: rgba(0, 0, 0, .025);
  border-color: transparent;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="j99sVW_search"]:focus {
  background: #ffffff;
  border-color: color-mix(in srgb, var(--wb-control-on) 45%, transparent);
}
/* 审批/权限确认卡：琥珀语义色由静态色阶重排跟随，这里只对齐形状——
   宿主 radius-xl + 警告描边，WB 弹卡是 14px 圆角 + 软影。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="Zf6DNq_card"] {
  border-radius: 14px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .10);
}

/* 终端/命令输出块：底色和圆角本来就与代码块同令牌，
   缺的是头部节奏、字号和复制钮样式。四处对齐代码块：
   ① 头部与 banner 同底、上下 8px；② 输出 12.5/20（行高变量同步，
   runState 定位跟着走）；③ 复制钮从常驻文字变 24px 图标圆钮，
   复制成功后由 JS 挂 .dsh-wb-copied 短暂恢复「已复制」文字反馈；
   ④ 底部「展开全部」居中、12px。错误状态色沿用宿主语义红。
   锚点跨版本：0.2.2-rc.5 用「_名_哈希」后缀类名，0.3.0 起互换为
   「哈希_名」前缀（YktDMq_block），同时新增 data-terminal* 稳定属性；
   两代选择器并列，宿主再换哈希也只需补一侧。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_block_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal][class*="_block"] {
  --dsl-terminal-line-height: 20px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_header_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] {
  padding-top: 8px;
  padding-bottom: 8px;
  background: var(--dsw-alias-markdown-code-block-banner);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_output_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-output],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_prompt_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal-banner] > [class*="_prompt"] {
  font-size: 12.5px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_cwd_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-prompt] {
  font-size: 12px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_command_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] [class*="_command"] {
  font-weight: 500;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_expand_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [class*="_expand"] {
  text-align: center;
  font-size: 12px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] [class*="_copyButton"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 24px;
  height: 24px;
  margin-top: -1px;
  padding: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font-size: 0;
  line-height: 0;
  white-space: nowrap;
  overflow: hidden;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"]::before,
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] [class*="_copyButton"]::before {
  content: "";
  flex: none;
  width: 14px;
  height: 14px;
  background: currentColor;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23000' stroke-width='1.4'%3E%3Crect x='5.5' y='5.5' width='8' height='8' rx='1.5'/%3E%3Cpath d='M10.5 3.5v-1a1 1 0 0 0-1-1h-7a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h1'/%3E%3C/svg%3E") center / contain no-repeat;
}
@media (hover: hover) {
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"]:hover,
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] [class*="_copyButton"]:hover {
    background: rgba(0, 0, 0, .05);
    color: var(--dsw-alias-label-secondary);
  }
}
/* 复制成功：宿主把文字切成「已复制」，这里把按钮展开成 图标+文字。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"].dsh-wb-copied,
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] [class*="_copyButton"].dsh-wb-copied {
  width: auto;
  padding: 0 7px;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"].dsh-wb-copied::before,
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] [class*="_copyButton"].dsh-wb-copied::before {
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23000' stroke-width='1.8'%3E%3Cpath d='M3 8.5l3.3 3.3L13 5'/%3E%3C/svg%3E") center / contain no-repeat;
}

/* ============ 27. 会话面板（0.3.0 新增右栏）============
   0.3.0 给对话区加了「会话面板」：头部 toggle（含 running 岛）、docked/overlay
   两种形态的面板、分节标题、活动行与 hover 卡。宿主自己已经全部走
   --dsw-alias-* 令牌，这里只补白卡形状、标题排印、行悬停与品牌绿点缀。
   锚点全部用稳定 data-*（data-session-panel*、data-row-part），不受构建哈希
   改名影响；暗色一律沿用宿主。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel] {
  border-radius: var(--dsw-radius-xl);
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .10), 0 0 0 1px rgba(0, 0, 0, .04);
  padding-left: 10px;
  padding-right: calc(10px - 2px - var(--dsh-scrollbar-width, 0px));
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel="overlay"] {
  box-shadow: 0 16px 40px rgba(0, 0, 0, .18), 0 0 0 1px rgba(0, 0, 0, .05);
}
/* 分节：标题行 12px 半粗、悬停 3% 黑底、圆角 8；正文与行留白更像 WorkBuddy 卡片。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-section] {
  padding: 5px 0 7px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-section] > :first-child {
  border-radius: 8px;
  transition: background-color .15s ease;
}
@media (hover: hover) {
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-section] > :first-child:hover {
    background: rgba(0, 0, 0, .03);
  }
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-section] h2 {
  font-size: 12px;
  line-height: 18px;
  font-weight: 600;
  letter-spacing: .02em;
  color: var(--dsw-alias-label-secondary);
}
/* 计数徽标：总量徽标换品牌绿 12% 底。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-activity-badges] [data-activity-badge="total"] {
  background: rgba(0, 194, 154, .12);
  color: #009e82;
}
/* 行：28px 单行、圆角 8、悬停 4% 黑底；两行行的第二行保持三级灰。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-row] {
  border-radius: 8px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-row] [data-row-part="content"] {
  font-size: 12.5px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-row] [data-row-part="detail"] {
  font-size: 11.5px;
  color: var(--dsw-alias-label-tertiary);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-row] [data-row-part="trailing"] {
  font-size: 11.5px;
  color: var(--dsw-alias-label-tertiary);
  font-variant-numeric: tabular-nums;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-row]:not(.dsh-wb-panel-buddy-row) [data-row-part="icon"] {
  color: var(--dsw-alias-label-tertiary);
}
/* 头部 toggle：圆角 8、悬停 5% 黑；running 时宿主自己画绿光，不覆盖。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-toggle] {
  border-radius: 8px;
  color: var(--dsw-alias-label-secondary);
}
@media (hover: hover) {
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-toggle]:hover {
    background: rgba(0, 0, 0, .05);
  }
}

/* ============ 28. 划词浮条（0.3.0 Quote 气泡）============
   选中文字后弹出的 [data-selection-action-bar]：白卡 + 软阴影 + 8 圆角，
   「引用」按钮用品牌绿字，其余动作用次级墨色。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] {
  background: #ffffff;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .16), 0 0 0 1px rgba(0, 0, 0, .05);
  padding: 4px;
  gap: 2px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] button {
  border-radius: 7px;
  padding: 4px 9px;
  font-size: 12.5px;
  line-height: 18px;
  color: rgba(0, 0, 0, .78);
  background: transparent;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] button:first-child {
  color: #009e82;
  font-weight: 500;
}
/* Buddy 追加的动作（.dsh-wb-selaction）与「引用」同色，不被上面的基础墨色盖掉。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] button.dsh-wb-selaction {
  color: #009e82;
  font-weight: 500;
}
@media (hover: hover) {
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] button:hover {
    background: rgba(0, 0, 0, .05);
    color: rgba(0, 0, 0, .92);
  }
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] button:first-child:hover {
    background: rgba(0, 194, 154, .10);
    color: #009e82;
  }
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] button.dsh-wb-selaction:hover {
    background: rgba(0, 194, 154, .10);
    color: #009e82;
  }
}

/* ============ 29. 空输入框引导语（0.3.0 placeholder chain）============
   组件本体在 20-slot-static.js，这里只对齐宿主占位文字的色阶。 */
[data-dsh-wb] .dsh-wb-placeholder {
  color: var(--dsw-alias-label-dimmed);
  font: inherit;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ============ 30. 输入区上方滚动蒙层（无开关，默认开）============
   完全走宿主原生几何，插件零测量、零监听：

   宿主 0.3.x 已经把 composerSeat 放在 position:sticky / bottom:0 /
   z-index:9，宽度铺满 [data-conversation-scroll]，始终贴着输入卡；
   同时只在「没跟随尾部」时才渲染回到底部按钮，并把同一状态写成
   root 上的 data-chat-following-tail=""。两者由同一个 React state 驱动，
   所以读这个属性就等于读按钮的显隐，不需要自己算 scrollHeight-scrollTop。

   于是渐变直接挂 composerSeat 的 ::before：
     - bottom:100% 贴在输入卡上沿，向上铺 88px；
     - left/right:0 铺满整行，把右上角立牌和回到底部按钮一并压住；
     - :has() 读宿主属性切显隐，宿主流式渲染时由浏览器增量维护，
       不再有插件侧的 scroll / MutationObserver / rAF / getBoundingClientRect
       参与，流式对话不会因此掉帧。

   只有真的有消息流（[data-chat-flow]）且没跟随尾部时才亮；
   hero 空页面没有消息流，不会误显示。

   颜色用宿主 composerSeat 自带渐变同一个 --dsw-alias-bg-base，
   明暗主题自动跟随；不画自己的按钮——宿主按钮在立牌左侧，重复反而突兀。 */
/* 输入卡抬到蒙层之上：蒙层要向下探进 seat 盖住那段过渡缝，但不能糊住卡内文字。
   position:relative 只为本层 z-index 服务，不改布局。 */
[data-dsh-wb] [data-composer-card] { position: relative; z-index: 1; }
[data-dsh-wb] [data-composer-seat]::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  /* 底边下探 40px 进入 seat（宿主自带 36px 透明→实色过渡就在这段），
     高度补同量让上沿仍停在 seat 顶边上方 88px：遮罩一路盖到输入卡顶边，
     不再在两者之间留白。卡本身 z-index:1 压在蒙层上，文字不受影响。 */
  bottom: calc(100% - 40px);
  height: 128px;
  z-index: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity .24s ease;
  background: linear-gradient(to top,
    var(--dsw-alias-bg-base, var(--dsw-alias-bg-layer-1, #fff)) 0%,
    color-mix(in srgb, var(--dsw-alias-bg-base, var(--dsw-alias-bg-layer-1, #fff)) 92%, transparent) 26%,
    color-mix(in srgb, var(--dsw-alias-bg-base, var(--dsw-alias-bg-layer-1, #fff)) 55%, transparent) 58%,
    transparent 100%);
}
[data-dsh-wb] [data-conversation-scroll]:has([data-chat-flow]):not(:has([data-chat-following-tail])) [data-composer-seat]::before {
  opacity: 1;
}
`


    /* ---------------- 应用与回收 ---------------- */

    /** 各 effect 的清理函数。模块级，热重载时先清上一轮，避免叠加。 */
    let dispose = []

    function track(fn) {
      if (typeof fn === 'function') dispose.push(fn)
    }

    function teardown() {
      for (const fn of dispose.reverse()) {
        try { fn() } catch (error) { console.warn('[dsh-workbuddy-theme] cleanup failed', error) }
      }
      dispose = []
    }

    /** 装 CSS。返回清理函数。 */
    /* 常驻小部件层：设置页与四个槽位小部件的样式，只覆盖 .dsh-wb-* 命名空间类名。
       不受主题开关控制 —— 否则开关一关，结构层整个撤掉，设置页自己的
       分段按钮就退化成裸的原生 button（鸡生蛋：关主题关掉了关主题的界面）。
       颜色全走宿主原生 --dsw-alias-* 别名：关掉时自动回落成宿主灰，
       开着时被令牌层重排成 WorkBuddy 色，两层互不干扰。 */
    const WIDGET_CSS = `
/* ============ pets 回退令牌（拆分预埋，B1 单链）============
   theme 未装时 pets 部件的颜色来源：浅色默认写在 :root，深色覆盖用
   html:has(body[data-ds-dark-theme])（与代码库既有暗色选择器同型）。
   theme 在场时每条用法的第一候选 --wb-control-on 先命中，这层不参与取色；
   嵌套 var 写错是静默失效，改这条链前先跑回归。 */
:root { --wb-pets-fallback-control-on: #00c29a; }
html:has(body[data-ds-dark-theme]) { --wb-pets-fallback-control-on: #2dd4b0; }

/* ============ 26. 设置页排版（P2 支撑）============
   新设置页（settings.section: workbuddy）的样式。
   WorkBuddy 的设置项是一行标题 + 一行说明 + 右侧控件，行间距 24px。 */
.dsh-wb-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px 24px 24px;
  min-width: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-panel-title {
  margin: 22px 0 8px;
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-panel-title:first-child { margin-top: 8px; }
.dsh-wb-panel-hint {
  margin: -4px 0 8px;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-wb-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 24px;
  padding: 14px 0;
  border-bottom: .5px solid var(--dsw-alias-border-l2);
}
.dsh-wb-row:last-child { border-bottom: 0; }
.dsh-wb-row-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dsh-wb-row:not(.dsh-wb-row-stack) > .dsh-wb-row-main { flex: 1 1 220px; }
.dsh-wb-row:not(.dsh-wb-row-stack) > :not(.dsh-wb-row-main) { flex: none; margin-left: auto; }
.dsh-wb-row-stack { flex-direction: column; align-items: stretch; gap: 12px; }
.dsh-wb-skins {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.dsh-wb-skin-card {
  position: relative;
  display: block;
  padding: 0;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  overflow: hidden;
  background-color: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color .15s, box-shadow .15s;
}
.dsh-wb-skin-card:hover { border-color: var(--dsw-alias-border-l3); box-shadow: 0 2px 8px rgb(0 0 0 / 7%); }
.dsh-wb-skin-card.is-on { border-color: var(--bk-accent); box-shadow: inset 0 0 0 1px var(--bk-accent); }
.dsh-wb-skin-thumb {
  height: 104px;
  padding: 9px;
  box-sizing: border-box;
  background-color: var(--bk-bg);
}
.dsh-wb-skin-win {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--bk-line);
  border-radius: 6px;
  background-color: var(--bk-card);
  box-shadow: 0 1px 3px rgb(20 30 50 / 8%);
}
.dsh-wb-skin-bar {
  flex: none;
  display: flex;
  align-items: center;
  gap: 3px;
  height: 12px;
  padding: 0 6px;
  border-bottom: 1px solid var(--bk-line);
}
.dsh-wb-skin-bar i { width: 3px; height: 3px; border-radius: 50%; background: currentColor; opacity: .28; }
.dsh-wb-skin-body { flex: 1; display: flex; min-height: 0; }
.dsh-wb-skin-side {
  flex: none;
  width: 36px;
  padding: 7px 6px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background-color: var(--bk-side);
}
.dsh-wb-skin-side i { display: block; height: 3px; border-radius: 2px; background: currentColor; opacity: .18; }
.dsh-wb-skin-ava { width: 9px; height: 9px; margin-bottom: 1px; border-radius: 50%; background-color: var(--bk-accent); opacity: .85; }
.dsh-wb-skin-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 7px 8px 6px;
}
.dsh-wb-skin-main > i { height: 3px; border-radius: 2px; background: currentColor; opacity: .16; }
.dsh-wb-skin-main > i.l1 { width: 78%; }
.dsh-wb-skin-main > i.l2 { width: 56%; }
.dsh-wb-skin-bub {
  align-self: flex-end;
  width: 58%;
  height: 13px;
  box-sizing: border-box;
  border: 1px solid var(--bk-line);
  border-radius: 5px 5px 2px 5px;
  background-color: var(--bk-bubble);
}
.dsh-wb-skin-composer {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 14px;
  padding: 0 3px;
  border: 1px solid var(--bk-line);
  border-radius: 5px;
  background-color: var(--bk-card);
}
.dsh-wb-skin-composer span { width: 12px; height: 7px; border-radius: 3.5px; background-color: var(--bk-accent); }
.dsh-wb-skin-cap {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px 8px;
  border-top: 1px solid var(--dsw-alias-border-l2);
}
.dsh-wb-skin-name { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-primary); }
.dsh-wb-skin-sub { margin-left: auto; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-tertiary); }
.dsh-wb-skin-check {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: var(--bk-accent);
  color: #fff;
  font-size: 10px;
  line-height: 16px;
  text-align: center;
}
/* 原生 DOM 版弹窗的卡是常驻节点，勾选靠 is-on 显隐；React 版只在选中时渲染，规则对两者都成立。 */
.dsh-wb-skin-card:not(.is-on) .dsh-wb-skin-check { display: none; }
.dsh-wb-pet-chip { display: inline-flex; align-items: center; gap: 8px; }
.dsh-wb-pet-thumb {
  flex: none;
  width: 30px;
  height: 33px;
  border-radius: 6px;
  background-color: var(--dsw-alias-interactive-bg-hover);
  background-repeat: no-repeat;
}
.dsh-wb-pet-name { font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-primary); }
.dsh-wb-pet-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.dsh-wb-pet-open {
  flex: none;
  border: 1px solid var(--dsw-alias-border-secondary, rgba(15, 23, 42, .18));
  border-radius: 8px;
  padding: 4px 10px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
}
.dsh-wb-pet-open:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-fill-secondary, rgba(15, 23, 42, .06)); }
.dsh-wb-pet-list { display: flex; flex-wrap: wrap; gap: 8px; }
.dsh-wb-pet-option {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 3px 10px 3px 4px;
  border: .5px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background-color: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-wb-pet-option:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-pet-option.is-on {
  border-color: var(--wb-control-on);
  box-shadow: inset 0 0 0 1px var(--wb-control-on);
}
.dsh-wb-pet-option:focus-visible { outline: 2px solid var(--wb-control-on); outline-offset: 2px; }

.dsh-wb-row-label { font-size: 14px; line-height: 22px; color: var(--dsw-alias-label-primary); }
.dsh-wb-row-desc { font-size: 12px; line-height: 20px; color: var(--dsw-alias-label-tertiary); }
.dsh-wb-segmented {
  display: inline-flex;
  flex: none;
  flex-wrap: wrap;
  max-width: 100%;
  gap: 2px;
  padding: 2px;
  border-radius: 8px;
  background-color: var(--dsw-alias-interactive-bg-hover);
}
.dsh-wb-segmented > button {
  border: 0;
  border-radius: 6px;
  padding: 4px 12px;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  cursor: pointer;
}
.dsh-wb-segmented > button[aria-pressed="true"] {
  color: var(--dsw-alias-label-primary);
  background-color: var(--dsw-alias-bg-base);
  box-shadow: 0 1px 2px rgb(0 0 0 / 8%);
}
.dsh-wb-segmented > button:disabled { opacity: .45; cursor: default; }
/* 恢复默认 / 导出配置的小按钮 */
.dsh-wb-reset-actions { display: inline-flex; gap: 8px; flex: none; }
.dsh-wb-btn {
  padding: 4px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background-color: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-wb-btn:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-btn.is-danger { color: #e03131; }
/* 导入配置：粘贴导出的 JSON */
.dsh-wb-import-box {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background-color: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family-code, Consolas, monospace);
  font-size: 12px;
  line-height: 18px;
  resize: vertical;
  outline: none;
}
.dsh-wb-import-box:focus { border-color: var(--dsw-alias-brand-primary); }
/* 启动文案：单行输入 */
.dsh-wb-text-input {
  width: 200px;
  box-sizing: border-box;
  padding: 4px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background-color: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  outline: none;
}
.dsh-wb-text-input:focus { border-color: var(--dsw-alias-brand-primary); }
/* ============ 28. 会话行徽标（P2）============
   挂在 sidebar.session.row.trailing（list，inline: true），
   渲染在时间戳右边、行 hover 时随 .rowResting 一起隐藏。
   WorkBuddy 的会话行右边是一个小圆点 + 极小的状态字。 */
.dsh-wb-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--dsw-alias-label-tertiary);
  opacity: .55;
}
/* 进行中的会话（行首宿主状态点 data-state=ongoing）把尾点点亮成主题色；
   等审批/等回答（warning）用宿主告警色，两者可区分；完成/空闲保持灰色。 */
html[data-dsh-wb] [data-row-key^="session:"]:has([data-state="ongoing"]) .dsh-wb-dot {
  background-color: var(--wb-control-on);
  opacity: 1;
}
html[data-dsh-wb] [data-row-key^="session:"]:has([data-state="warning"]) .dsh-wb-dot {
  background-color: var(--dsw-alias-state-warn-primary);
  opacity: 1;
}

/* ============ 27. 输入框上方的快捷条（P2）============
   挂在 conversation.input.dock（list，scope: session），位于输入卡正上方。
   WorkBuddy 的同类条：浅灰胶囊、12px 字号、6px 圆角、横排可换行。 */
.dsh-wb-actions {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 2px 2px;
}
.dsh-wb-action {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: .5px solid var(--dsw-alias-border-l3);
  border-radius: 8px;
  padding: 4px 10px;
  font: inherit;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
  background-color: var(--dsw-alias-bg-layer-1);
  cursor: pointer;
  transition: background-color .15s ease, color .15s ease;
}
.dsh-wb-action:hover {
  color: var(--dsw-alias-label-primary);
  background-color: var(--dsw-alias-interactive-bg-hover);
}
.dsh-wb-action[disabled] { opacity: .45; cursor: default; }

/* ============ 30. 切换淡入淡出 ============
   主题开关与交互色/密度切换都走 document.startViewTransition，
   这里把默认 ~250ms 收到 200ms。不支持的宿主直接跳过动画、即时切换。 */
::view-transition-old(root),
::view-transition-new(root) { animation-duration: .2s; }

/* ============ 31. 控件预览 ============
   设置页底部的控件全家福：一格一件，主题生效时按主题渲染、
   关闭时回落宿主原生，哪格不对就说明哪处坏了。 */
.dsh-wb-preview {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
  padding: 12px;
  border: .5px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
}
.dsh-wb-preview-item { display: flex; flex-direction: column; gap: 6px; }
.dsh-wb-preview-label { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
.dsh-wb-preview-row { display: flex; align-items: center; gap: 10px; min-height: 24px; }
.dsh-wb-swatch {
  width: 24px;
  height: 16px;
  border-radius: 4px;
  border: .5px solid rgb(128 128 128 / 30%);
}
/* 页脚：版本号 + GitHub 仓库 + Star。外链交给宿主 setWindowOpenHandler 弹系统浏览器。 */
.dsh-wb-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 16px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: .5px solid var(--dsw-alias-border-l2);
}
.dsh-wb-footer--top {
  margin: 6px 0 14px;
  padding: 0 0 14px;
  border-top: none;
  border-bottom: .5px solid var(--dsw-alias-border-l2);
}
.dsh-wb-footer-meta { display: flex; align-items: center; gap: 8px; min-width: 0; flex-wrap: wrap; }
.dsh-wb-footer-name { font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.dsh-wb-footer-version {
  flex: none;
  padding: 0 8px;
  border-radius: 999px;
  background-color: var(--dsw-alias-interactive-bg-hover);
  font-size: 12px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-secondary);
}
.dsh-wb-footer-actions { display: inline-flex; gap: 8px; flex: none; }
/* GitHub · Star 胶囊：GitHub 图标 + 星形，悬停时星星变金色 */
.dsh-wb-github {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 999px;
  background-color: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  text-decoration: none;
}
.dsh-wb-github:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-github > svg { flex: none; }
.dsh-wb-github-sep { color: var(--dsw-alias-label-tertiary); }
.dsh-wb-github-star { transition: color 120ms ease; }
.dsh-wb-github:hover .dsh-wb-github-star { color: #e3b341; }
/* 一次性引导卡：未装 Buddy 陪伴精灵时提醒 + 一键安装按钮；可关，页面其余部分保持干净。 */
.dsh-wb-guide {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 12px 0 4px;
  padding: 12px 14px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  background-color: var(--dsw-alias-bg-layer-1);
}
.dsh-wb-guide-main { flex: 1; min-width: 0; }
.dsh-wb-guide-title { font-size: 14px; line-height: 22px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.dsh-wb-guide-desc { margin-top: 2px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-wb-guide-cmd { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
.dsh-wb-guide-cmd code {
  padding: 4px 8px;
  border-radius: 8px;
  background-color: var(--dsw-alias-interactive-bg-hover);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-guide-close {
  flex: none;
  padding: 0 2px;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font-size: 16px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-wb-guide-close:hover { color: var(--dsw-alias-label-primary); }
.dsh-wb-guide-err { margin-top: 6px; font-size: 12px; line-height: 18px; color: #d97706; }

/* ============ 33. 模型品牌图标 ============
   DSH 模型菜单在名字 span 上带 data-provider-id / data-model-id（ModelSelect
   的 renderModelLabel），这里按 id 关键字挂 WorkBuddy 同款 16px 品牌图标。
   用 mask + currentColor：明暗、hover、选中态全部自动跟随文字色。
   覆盖三处：输入框右下角的模型触发器、根菜单当前值、模型列表行。 */
html[data-dsh-wb] :is([role="menuitem"], [role="menuitemradio"], button[aria-haspopup="menu"]) [data-model-id][data-provider-id]::before {
  content: "";
  display: inline-block;
  width: 14px;
  height: 14px;
  margin-right: 6px;
  vertical-align: -2px;
  background-color: currentColor;
  -webkit-mask: var(--dsh-wb-brand-icon) center / 14px 14px no-repeat;
  mask: var(--dsh-wb-brand-icon) center / 14px 14px no-repeat;
}
html[data-dsh-wb] [data-model-id][data-provider-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgdHJhbnNmb3JtPSJtYXRyaXgoMSAwIDAgMSAwLjUgMC40OTg1OTYpIiBkPSJNMTIuODAzMyAyLjE5NjdDMTQuMjY3OCAzLjY2MTIgMTUgNS40Mjg5IDE1IDcuNUMxNSA5LjU3MTEgMTQuMjY3OCAxMS4zMzg4IDEyLjgwMzMgMTIuODAzM0MxMS4zMzg4IDE0LjI2NzggOS41NzExIDE1IDcuNSAxNUM1LjQyODkgMTUgMy42NjEyIDE0LjI2NzggMi4xOTY3IDEyLjgwMzNDMC43MzIyIDExLjMzODggMCA5LjU3MTEgMCA3LjVDMCA1LjQyODkgMC43MzIyIDMuNjYxMiAyLjE5NjcgMi4xOTY3QzMuNjYxMiAwLjczMjIgNS40Mjg5IDAgNy41IDBDOS41NzExIDAgMTEuMzM4OCAwLjczMjIgMTIuODAzMyAyLjE5NjdaTTEzLjU3IDUuNzUyNUMxMy4yODkgNC43NDM1IDEyLjc1MDYgMy44NDEgMTEuOTU0OCAzLjA0NTJDMTAuNzI0NiAxLjgxNTEgOS4yMzk3IDEuMiA3LjUgMS4yQzUuNzYwMyAxLjIgNC4yNzU0IDEuODE1MSAzLjA0NTIgMy4wNDUyQzEuODE1MSA0LjI3NTQgMS4yIDUuNzYwMyAxLjIgNy41QzEuMiA5LjE5OSAxLjc4NjYgMTAuNjU0OSAyLjk1OTggMTEuODY3OUwyLjk2MDEgMTEuODY3NkMzLjAzNTcgMTEuNzgxNCAzLjAzODIgMTEuNzc3OCAzLjAyMTYgMTEuNjMyOEMyLjk5NDMgMTEuMzk1NiAyLjk4MTkgMTEuMDQ0NCAyLjk5NDQgMTAuODE3OEwzLjAwNDMgMTAuNjA2MUwyLjY4NjQgMTAuMDQ0QzIuMTk0MyA5LjE2ODMgMS44ODE3IDguNDMyOSAxLjc2MTEgNy44NzEyQzEuNjk3NCA3LjU2MzEgMS43MDE0IDcuNDI2NCAxLjc3OTYgNy4zMjUzQzEuODI3MiA3LjI2NDIgMS45ODMyIDcuMjAxIDIuMTcxNCA3LjE2NjNDMi42NDUyIDcuMDgzMSAzLjY3ODIgNy4xNTgzIDQuODI3NiA3LjM2MTJMNC45NDcxIDcuMzgxOUw1LjIwOTQgNy4xNDk4QzUuNjQ0OSA2Ljc2NCA1LjkzNDMgNi41NDc3IDYuNDY3OCA2LjIxNTFDNy4wMjM4IDUuODY3MiA3LjY1MTIgNS41ODExIDguMzU3OCA1LjM1NDVMOC41ODQ2IDUuMjgxOEw4LjcwOTEgNC45NTQ3QzkuMTU1MyAzLjc3NjcgOS42MTIzIDIuOTA4MyA5LjkzODEgMi42MTk1QzEwLjA1MDMgMi41MTg5IDEwLjA1NyAyLjUxNSAxMC4xMzkyIDIuNTEwMUMxMC4yNzI0IDIuNTAwMyAxMC4zOTQ0IDIuNTY0MyAxMC42MDIxIDIuNzUzNEMxMS4wODczIDMuMTk0MiAxMS43NjI5IDQuMTAwNiAxMi4xODI5IDQuODc0N0wxMi4zNDUxIDUuMTc1MUwxMi41NzQzIDUuMjg5MUMxMi43OTU3IDUuNDAwOSAxMy4xNTg3IDUuNjMwMiAxMy4zMTAzIDUuNzUzMUMxMy4zNzg4IDUuODA5OCAxMy4zODg1IDUuODExIDEzLjQ1OTggNS43ODMyQzEzLjQ5NDkgNS43Njk1IDEzLjUzMTcgNS43NTkzIDEzLjU3IDUuNzUyNVpNMTMuNjkwNCA4LjcyNjZDMTMuNjA3IDguNTY5MSAxMy40OTU4IDguMzc2NiAxMy4zNDY0IDguMTE3OUMxMy4wNTQ5IDcuNjEyOSAxMi45MDkxIDcuMzYwNCAxMi43NDY4IDcuMTc1N0MxMi4wODg2IDYuNDI2NyAxMS4wMzY0IDYuMTQ0OCAxMC4wOTE5IDYuNDY0NEM5Ljg1OSA2LjU0MzEgOS42MDY2IDYuNjg4OSA5LjEwMTYgNi45ODA0TDYuMjAwNSA4LjY1NTNDNS42OTU1IDguOTQ2OSA1LjQ0MzEgOS4wOTI2IDUuMjU4NCA5LjI1NUM0LjUwOTQgOS45MTMyIDQuMDgzMiAxMS4wMjE3IDQuNDAyOCAxMS45NjYyQzQuNDgwOCAxMi4xOTY3IDQuNjI0NyAxMi40NDYgNC45MTA0IDEyLjk0MDhMNC45MjgyIDEyLjk3MTVDNS4wMTc5IDEzLjEyNjkgNS4wOTM2IDEzLjI1ODEgNS4xNjAzIDEzLjM3MDZDNS44ODA5IDEzLjY1NjkgNi42NjA4IDEzLjggNy41IDEzLjhDOS4yMzk3IDEzLjggMTAuNzI0NiAxMy4xODQ5IDExLjk1NDggMTEuOTU0OEMxMi44ODUxIDExLjAyNDQgMTMuNDYzNiA5Ljk0ODQgMTMuNjkwNCA4LjcyNjZaTTExLjAwMDQgOC44MzkzUTEwLjg4IDguNjMwOSAxMC42NDc1IDguNTY4NlExMC40MTQ5IDguNTA2MiAxMC4yMDY1IDguNjI2NlE5Ljk5OCA4Ljc0NyA5LjkzNTcgOC45Nzk1UTkuODczNCA5LjIxMiA5Ljk5MzcgOS40MjA1TDEwLjU3OTQgMTAuNDM0OVExMC42MzcyIDEwLjUzNSAxMC43Mjg5IDEwLjYwNTRRMTAuODIwNyAxMC42NzU4IDEwLjkzMjMgMTAuNzA1N1ExMS4wNDQgMTAuNzM1NiAxMS4xNTg2IDEwLjcyMDVRMTEuMjczMiAxMC43MDU1IDExLjM3MzMgMTAuNjQ3N1ExMS40NzM0IDEwLjU4OTkgMTEuNTQzOCAxMC40OTgxUTExLjYxNDIgMTAuNDA2NCAxMS42NDQxIDEwLjI5NDhRMTEuNjc0IDEwLjE4MzEgMTEuNjU4OSAxMC4wNjg1UTExLjY0MzggOS45NTM5IDExLjU4NiA5Ljg1MzhMMTEuMDAwNCA4LjgzOTNaTTcuNjI5NyAxMC4zMTE3UTcuNTE4IDEwLjI4MTggNy40MDM0IDEwLjI5NjlRNy4yODg4IDEwLjMxMiA3LjE4ODcgMTAuMzY5OFE3LjA4ODYgMTAuNDI3NiA3LjAxODIgMTAuNTE5M1E2Ljk0NzggMTAuNjExIDYuOTE3OSAxMC43MjI3UTYuODg4IDEwLjgzNDMgNi45MDMxIDEwLjk0ODlRNi45MTgxIDExLjA2MzYgNi45NzU5IDExLjE2MzdMNy41NjE2IDEyLjE3ODFRNy42ODIgMTIuMzg2NiA3LjkxNDUgMTIuNDQ4OVE4LjE0NyAxMi41MTEyIDguMzU1NSAxMi4zOTA4UTguNDU1NiAxMi4zMzMgOC41MjYgMTIuMjQxM1E4LjU5NjQgMTIuMTQ5NiA4LjYyNjMgMTIuMDM3OVE4LjY1NjIgMTEuOTI2MyA4LjY0MTEgMTEuODExNlE4LjYyNiAxMS42OTcgOC41NjgyIDExLjU5NjlMNy45ODI2IDEwLjU4MjVRNy45MjQ4IDEwLjQ4MjQgNy44MzMgMTAuNDEyUTcuNzQxMyAxMC4zNDE2IDcuNjI5NyAxMC4zMTE3WiIvPjwvc3ZnPg=="); }
/* deepseek */
html[data-dsh-wb] [data-model-id*="deepseek" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="deepseek" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTciIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2xpcFBhdGggaWQ9IndiLWRlZXBzZWVrLWNsaXAiPjxyZWN0IHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIvPjwvY2xpcFBhdGg+PGcgY2xpcC1wYXRoPSJ1cmwoI3diLWRlZXBzZWVrLWNsaXApIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIHRyYW5zZm9ybT0ibWF0cml4KDEgMCAwIDEgMCAxLjkyNzUyKSIgZD0iTTE1LjgzMTggMS4wMDg3QzE1LjY2MjQgMC45MjQgMTUuNTg5MyAxLjA4NTUgMTUuNDkwMyAxLjE2NzZDMTUuNDU2NSAxLjE5NDEgMTUuNDI3OCAxLjIyODUgMTUuMzk5IDEuMjYwM0MxNS4xNTE0IDEuNTMwMyAxNC44NjIxIDEuNzA3NyAxNC40ODM4IDEuNjg2NUMxMy45MzExIDEuNjU0OCAxMy40NTkxIDEuODMyMiAxMy4wNDIxIDIuMjYzN0MxMi45NTM0IDEuNzMxNSAxMi42NTg5IDEuNDEzOCAxMi4yMTA0IDEuMjA5OUMxMS45NzU0IDEuMTA0IDExLjczODQgMC45OTgxIDExLjU3MzkgMC43Njc4QzExLjQ1OTQgMC42MDM2IDExLjQyODMgMC40MjA5IDExLjM3MDcgMC4yNDA5QzExLjMzNDMgMC4xMzIzIDExLjI5NzkgMC4wMjExIDExLjE3NTUgMC4wMDI2QzExLjA0MjEgLTAuMDE4NiAxMC45OTAxIDAuMDk1MiAxMC45Mzc4IDAuMTkwNkMxMC43MjkzIDAuNTc5OCAxMC42NDgyIDEuMDA4NyAxMC42NTY1IDEuNDQzQzEwLjY3NDQgMi40MiAxMS4wNzg4IDMuMTk4NCAxMS44ODE3IDMuNzUxOEMxMS45NzMxIDMuODE1MyAxMS45OTY2IDMuODc4OSAxMS45Njc4IDMuOTcxNUMxMS45MTMyIDQuMTYyMiAxMS44NDc3IDQuMzQ3NSAxMS43OTA0IDQuNTM4MkMxMS43NTQgNC42NiAxMS42OTk0IDQuNjg2NCAxMS41NzEzIDQuNjMzNUMxMS4xMzA4IDQuNDQ1NSAxMC43NTAyIDQuMTY3NSAxMC40MTM2IDMuODMxMkM5Ljg0MjcgMy4yNjcyIDkuMzI2MyAyLjY0NSA4LjY4MjYgMi4xNTc4QzguNTMzNiAyLjA0NTUgOC4zODA0IDEuOTM4NiA4LjIyMzUgMS44Mzc1QzcuNTY2NiAxLjE4NjEgOC4zMDk2IDAuNjUxMyA4LjQ4MTcgMC41ODc3QzguNjYxNCAwLjUyMTUgOC41NDQzIDAuMjkzOCA3Ljk2MjcgMC4yOTY1QzcuMzgxMiAwLjI5OTEgNi44NDk0IDAuNDk3NyA2LjE3MTUgMC43NjI1QzYuMDcyMyAwLjgwMjIgNS45NjggMC44MzEzIDUuODYxNCAwLjg1NTJDNS4yNDU4IDAuNzM2IDQuNjA3MSAwLjcwOTUgMy45Mzk1IDAuNzg2M0MyLjY4MjggMC45MjkzIDEuNjc5IDEuNTM1NiAwLjk0MDkgMi41NzA5QzAuMDU0NiAzLjgxNTMgLTAuMTU0MyA1LjIyOTIgMC4xMDE2IDYuNzA0QzAuMzY5NyA4LjI1ODMgMS4xNDcxIDkuNTQ1MSAyLjM0MTIgMTAuNTUxMkMzLjU3OTcgMTEuNTk0NCA1LjAwNTkgMTIuMTA1NCA2LjYzMjkgMTIuMDA3NUM3LjYyMTIgMTEuOTQ5MiA4LjcyMTMgMTEuODE0MiA5Ljk2MjUgMTAuNzQxOUMxMC4yNzU1IDEwLjkwMDcgMTAuNjA0MiAxMC45NjQzIDExLjE0OSAxMS4wMTE5QzExLjU2OSAxMS4wNTE2IDExLjk3MzEgMTAuOTkwNyAxMi4yODU5IDEwLjkyNDVDMTIuNzc2IDEwLjgxODYgMTIuNzQxOSAxMC4zNTUzIDEyLjU2NDkgMTAuMjcwNUMxMS4xMjgxIDkuNTg3NCAxMS40NDM1IDkuODY1NCAxMS4xNTY5IDkuNjQwNEMxMS44ODcgOC43NTg3IDEyLjk4NzIgNy44NDI1IDEzLjQxNzQgNC44NzQ0QzEzLjQ1MTUgNC42Mzg4IDEzLjQyMjcgNC40OTA1IDEzLjQxNzQgNC4yOTk5QzEzLjQxNDggNC4xODM0IDEzLjQ0MDYgNC4xMzgzIDEzLjU3MTQgNC4xMjUxQzEzLjkzMTEgNC4wODI4IDE0LjI4MDYgMy45ODIxIDE0LjYwMTMgMy44MDIxQzE1LjUzMiAzLjI4MzEgMTUuOTA3NiAyLjQzMDYgMTUuOTk2MyAxLjQwODVDMTYuMDA5NiAxLjI1MjMgMTUuOTkzNyAxLjA5MDggMTUuODMxOCAxLjAwODdaTTcuNzIwMiAxMC4yMDdDNi4zMjgxIDkuMDg5NiA1LjY1MjYgOC43MjE2IDUuMzczNiA4LjczNzVDNS4xMTI4IDguNzUzNCA1LjE1OTggOS4wNTc5IDUuMjE3IDkuMjU2NEM1LjI3NjkgOS40NTI0IDUuMzU1NCA5LjU4NzQgNS40NjQ5IDkuNzU5NUM1LjU0MDQgOS44NzM0IDUuNTkyNyAxMC4wNDI4IDUuMzg5MSAxMC4xNjk5QzQuOTQwNyAxMC40NTMyIDQuMTYxMiAxMC4wNzQ2IDQuMTI0OCAxMC4wNTYxQzMuMjE3MyA5LjUxMDYgMi40NTg0IDguNzkwNCAxLjkyMzkgNy44MDU1QzEuNDA3NiA2Ljg1NzYgMS4xMDgxIDUuODQwOSAxLjA1ODQgNC43NTUzQzEuMDQ1MiA0LjQ5MzIgMS4xMjEgNC40MDA1IDEuMzc2MiA0LjM1MjhDMS43MTIyIDQuMjg3MyAyLjA1NjggNC4yNzg0IDIuMzk1OCA0LjMyNjRDMy44MTcgNC41MzgyIDUuMDI3MSA1LjE4NjkgNi4wNDExIDYuMjE0MkM2LjYyIDYuNzk5MyA3LjA1NzkgNy40OTg0IDcuNTA5MyA4LjE4MTVDNy45ODg5IDguOTA2OSA4LjUwNTIgOS41OTggOS4xNjIyIDEwLjE2NDZDOS4zOTQyIDEwLjM2MzIgOS41NzkyIDEwLjUxNDEgOS43NTY2IDEwLjYyNTNDOS4yMjIxIDEwLjY4NjIgOC4zMzAxIDEwLjY5OTUgNy43MjAyIDEwLjIwN1pNOC4zODc3IDUuODI1QzguMzg3NyA1LjcwODUgOC40NzkxIDUuNjE1OCA4LjU5MzkgNS42MTU4QzguNjE5OSA1LjYxNjIgOC42NDMzIDUuNjIwNyA4LjY2NDEgNS42MjlDOC43MDM2IDUuNjQ0MiA4LjczNzUgNS42NzExIDguNzYxMyA1LjcwNjFDOC43ODUxIDUuNzQxMiA4Ljc5NzYgNS43ODI2IDguNzk3MSA1LjgyNUM4Ljc5NzUgNS44NTIzIDguNzkyNCA1Ljg3OTMgOC43ODIyIDUuOTA0N0M4Ljc3MjEgNS45MyA4Ljc1NyA1Ljk1MyA4LjczNzggNS45NzI1QzguNzE4NyA1Ljk5MTkgOC42OTU5IDYuMDA3NCA4LjY3MDcgNi4wMThDOC42NDU1IDYuMDI4NiA4LjYxODUgNi4wMzQxIDguNTkxMiA2LjAzNDFDOC41NjQxIDYuMDM0MSA4LjUzNzIgNi4wMjg2IDguNTEyMSA2LjAxNzlDOC40ODcxIDYuMDA3MyA4LjQ2NDUgNS45OTE4IDguNDQ1NSA1Ljk3MjRDOC40MjY1IDUuOTUyOSA4LjQxMTcgNS45Mjk4IDguNDAxNyA1LjkwNDVDOC4zOTE4IDUuODc5MiA4LjM4NyA1Ljg1MjEgOC4zODc3IDUuODI1Wk0xMC40NjA2IDYuOTEwNkMxMC4zMjc4IDYuOTY2MiAxMC4xOTQ4IDcuMDEzOCAxMC4wNjY3IDcuMDE5MUM5Ljg2ODggNy4wMjk3IDkuNjUyMyA2Ljk0NzYgOS41MzUyIDYuODQ3QzkuMzUyNSA2LjY5MDggOS4yMjIxIDYuNjAzNCA5LjE2NzQgNi4zMzA3QzkuMTQ0IDYuMjE0MiA5LjE1NjkgNi4wMzQyIDkuMTc3NyA1LjkzMDlDOS4yMjQ3IDUuNzA4NSA5LjE3MjQgNS41NjU1IDkuMDE4OSA1LjQzNThDOC44OTM4IDUuMzI5OCA4LjczNDYgNS4zMDA3IDguNTU5OCA1LjMwMDdDOC40OTQ2IDUuMzAwNyA4LjQzNDcgNS4yNzE2IDguMzkwNCA1LjI0NzhDOC4zNjg4IDUuMjM3NCA4LjM0OTUgNS4yMjI3IDguMzMzOSA1LjIwNDZDOC4zMTgyIDUuMTg2NSA4LjMwNjUgNS4xNjUzIDguMjk5NCA1LjE0MjVDOC4yOTIzIDUuMTE5NiA4LjI5IDUuMDk1NSA4LjI5MjcgNS4wNzE3QzguMjk1NCA1LjA0NzkgOC4zMDI5IDUuMDI0OSA4LjMxNDkgNS4wMDQyQzguMzMzMSA0Ljk2NzEgOC40MjE4IDQuODc3MSA4LjQ0MjcgNC44NjEyQzguNjc5OSA0LjcyMzUgOC45NTM3IDQuNzY4NSA5LjIwNjUgNC44NzE4QzkuNDQxMiA0Ljk2OTcgOS42MTgyIDUuMTQ5OCA5Ljg3NDEgNS40MDRDMTAuMTM0OSA1LjcxMTEgMTAuMTgxOSA1Ljc5NTkgMTAuMzMwMiA2LjAyNjJDMTAuNDQ3NyA2LjIwNjIgMTAuNTU0NiA2LjM5MTYgMTAuNjI3NCA2LjYwMzRDMTAuNjcyIDYuNzM1OCAxMC42MTQ1IDYuODQ0MyAxMC40NjA2IDYuOTEwNloiLz48L2c+PC9zdmc+"); }
/* openai */
html[data-dsh-wb] [data-model-id*="gpt" i][data-provider-id], html[data-dsh-wb] [data-model-id^="o1" i][data-provider-id], html[data-dsh-wb] [data-model-id^="o3" i][data-provider-id], html[data-dsh-wb] [data-model-id^="o4" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="openai" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTQiIGhlaWdodD0iMTQiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC45IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHRyYW5zZm9ybT0ibWF0cml4KDEgMCAwIDEgMC41IDAuNTYpIiBkPSJNNS43NTMxIDUuNDExM0w1Ljc1MzEgMy45OTg3QzUuNzUzMSAzLjg4IDUuNzk4MSAzLjc5MDYgNS45MDE5IDMuNzMxM0w4Ljc0MTIgMi4wOTYzQzkuMTI4MSAxLjg3MzEgOS41ODg4IDEuNzY5NCAxMC4wNjQ0IDEuNzY5NEMxMS44NDgxIDEuNzY5NCAxMi45NzgxIDMuMTUxOSAxMi45NzgxIDQuNjIzMUMxMi45NzgxIDQuNzI3NSAxMi45NzgxIDQuODQ2MyAxMi45NjMxIDQuOTY1TDEwLjAxOTQgMy4yNDA2QzkuOTM5NCAzLjE4OTcgOS44NDY2IDMuMTYyNyA5Ljc1MTkgMy4xNjI3QzkuNjU3MSAzLjE2MjcgOS41NjQzIDMuMTg5NyA5LjQ4NDQgMy4yNDA2TDUuNzUzMSA1LjQxMTNaTTEyLjM4MzggMTAuOTExM0wxMi4zODM4IDcuNTM3NUMxMi4zODM3IDcuMzI5NCAxMi4yOTQ0IDcuMTgxMyAxMi4xMTU2IDcuMDc2OUw4LjM4NDQgNC45MDYyTDkuNjAzMSA0LjIwNzVDOS42NDczIDQuMTc4NCA5LjY5OSA0LjE2MyA5Ljc1MTkgNC4xNjNDOS44MDQ3IDQuMTYzIDkuODU2NSA0LjE3ODQgOS45MDA2IDQuMjA3NUwxMi43NCA1Ljg0MzFDMTMuNTU4MSA2LjMxODEgMTQuMTA4MSA3LjMyOTQgMTQuMTA4MSA4LjMxMDZDMTQuMTA4MSA5LjQ0MDYgMTMuNDM5NCAxMC40ODEyIDEyLjM4MzEgMTAuOTEyNUwxMi4zODM4IDEwLjkxMTNaTTQuODc2MyA3LjkzOTRMMy42NTc1IDcuMjI1NkMzLjU1MzEgNy4xNjYyIDMuNTA4MSA3LjA3NjkgMy41MDgxIDYuOTU4MUwzLjUwODEgMy42ODY5QzMuNTA4MSAyLjA5NjMgNC43MjY5IDAuODkxOSA2LjM3NzUgMC44OTE5QzcuMDAyNSAwLjg5MTkgNy41ODE5IDEuMSA4LjA3MjUgMS40NzE5TDUuMTQzNyAzLjE2NjlDNC45NjU2IDMuMjcwNiA0Ljg3NjMgMy40MTk0IDQuODc2MyAzLjYyNzVMNC44NzYzIDcuOTM4OEw0Ljg3NjMgNy45Mzk0Wk03LjUgOS40NTVMNS43NTMxIDguNDczOEw1Ljc1MzEgNi4zOTI1TDcuNSA1LjQxMTNMOS4yNDY5IDYuMzkyNUw5LjI0NjkgOC40NzM4TDcuNSA5LjQ1NVpNOC42MjI1IDEzLjk3MzhDNy45OTc1IDEzLjk3MzggNy40MTgxIDEzLjc2NjIgNi45Mjc1IDEzLjM5NDRMOS44NTYzIDExLjY5OTRDMTAuMDM0NCAxMS41OTU2IDEwLjEyMzcgMTEuNDQ2OSAxMC4xMjM3IDExLjIzODdMMTAuMTIzNyA2LjkyNzVMMTEuMzU3NSA3LjY0MTJDMTEuNDYxOSA3LjcwMDYgMTEuNTA2MyA3Ljc5IDExLjUwNjMgNy45MDg4TDExLjUwNjMgMTEuMTc5NEMxMS41MDYzIDEyLjc3IDEwLjI3MjUgMTMuOTczOCA4LjYyMjUgMTMuOTczOFpNNS4wOTk0IDEwLjY1OTRMMi4yNTk0IDkuMDIzN0MxLjQ0MTkgOC41NDgxIDAuODkxOSA3LjUzNzUgMC44OTE5IDYuNTU2MkMwLjg4OTkgNS45OTg3IDEuMDU0NCA1LjQ1MzMgMS4zNjQzIDQuOTg5N0MxLjY3NDIgNC41MjYyIDIuMTE1MyA0LjE2NTcgMi42MzEzIDMuOTU0NEwyLjYzMTMgNy4zNDM4QzIuNjMxMiA3LjU1MTkgMi43MjA2IDcuNzAwNiAyLjg5ODcgNy44MDVMNi42MTU2IDkuOTYwNkw1LjM5NjkgMTAuNjU5NEM1LjM1MjcgMTAuNjg4NSA1LjMwMSAxMC43MDQgNS4yNDgxIDEwLjcwNEM1LjE5NTIgMTAuNzA0IDUuMTQzNSAxMC42ODg1IDUuMDk5NCAxMC42NTk0Wk00LjkzNTYgMTMuMDk2OUMzLjI1NTYgMTMuMDk2OSAyLjAyMTkgMTEuODMzOCAyLjAyMTkgMTAuMjcyNUMyLjAyMTkgMTAuMTUzOCAyLjAzNjkgMTAuMDM1IDIuMDUxMiA5LjkxNjNMNC45OCAxMS42MUM1LjE1ODggMTEuNzE0NCA1LjMzNjkgMTEuNzE0NCA1LjUxNSAxMS42MUw5LjI0NjIgOS40NTVMOS4yNDYyIDEwLjg2NzVDOS4yNDYzIDEwLjk4NjIgOS4yMDI1IDExLjA3NTYgOS4wOTgxIDExLjEzNUw2LjI1ODggMTIuNzdDNS44NzE5IDEyLjk5MzEgNS40MTEzIDEzLjA5NjkgNC45MzU2IDEzLjA5NjlaTTguNjIyNSAxNC44NjU2QzkuNDc5MSAxNC44NjU3IDEwLjMwOTQgMTQuNTY5OSAxMC45NzMxIDE0LjAyODNDMTEuNjM2NyAxMy40ODY2IDEyLjA5MjggMTIuNzMyNCAxMi4yNjQ0IDExLjg5MzFDMTMuOTI5NCAxMS40NjE5IDE1IDkuOSAxNSA4LjMxQzE1IDcuMjY5NCAxNC41NTQ0IDYuMjU4NyAxMy43NTEzIDUuNTNDMTMuODI1NiA1LjIxNzUgMTMuODcgNC45MDU2IDEzLjg3IDQuNTkzOEMxMy44NyAyLjQ2ODEgMTIuMTQ1NiAwLjg3NjkgMTAuMTUzNyAwLjg3NjlDOS43NTI1IDAuODc2OSA5LjM2NjMgMC45MzYzIDguOTc4OCAxLjA3MDZDOC4yODUgMC4zODc4IDcuMzUxNiAwLjAwMzUgNi4zNzgxIDBDNS41MjE0IC0wIDQuNjkxIDAuMjk1OSA0LjAyNzQgMC44Mzc2QzMuMzYzOCAxLjM3OTQgMi45MDc3IDIuMTMzOCAyLjczNjIgMi45NzMxQzEuMDcwNiAzLjQwNDQgMCA0Ljk2NTYgMCA2LjU1NjJDMCA3LjU5NzUgMC40NDU2IDguNjA4MSAxLjI0ODcgOS4zMzYyQzEuMTc0NCA5LjY0ODggMS4xMyA5Ljk2MTMgMS4xMyAxMC4yNzMxQzEuMTMgMTIuMzk4OCAyLjg1NDQgMTMuOTg5NCA0Ljg0NjMgMTMuOTg5NEM1LjI0NzUgMTMuOTg5NCA1LjYzMzcgMTMuOTMgNi4wMjEyIDEzLjc5NjNDNi43MTUxIDE0LjQ3OTQgNy42NDg4IDE0Ljg2MzcgOC42MjI1IDE0Ljg2NjlMOC42MjI1IDE0Ljg2NTZaIi8+PC9zdmc+"); }
/* claude */
html[data-dsh-wb] [data-model-id*="claude" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="anthropic" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTQiIGhlaWdodD0iMTQiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIHRyYW5zZm9ybT0ibWF0cml4KDEgMCAwIDEgMC41OTg0NzUgMC41OTgwMSkiIGQ9Ik0yLjkwNTIgOS44NDQ0TDUuODE3OCA4LjIwODZMNS44NjU5IDguMDY4TDUuODE3OCA3Ljk5MDNMNS42NzcyIDcuOTkwM0w1LjE4ODYgNy45NjA3TDMuNTIzMiA3LjkxNjNMMi4wNzk5IDcuODU3TDAuNjgwOSA3Ljc4MzFMMC4zMjkzIDcuNzA5TDAgNy4yNzZMMC4wMzMzIDcuMDU3NkwwLjMyOTMgNi44NTc4TDAuNzUxMyA2Ljg5NDhMMS42ODc2IDYuOTU3N0wzLjA5MzkgNy4wNTM5TDQuMTExNyA3LjExMzJMNS42MjE2IDcuMjcyM0w1Ljg2MjMgNy4yNzIzTDUuODk1NiA3LjE3Nkw1LjgxNDEgNy4xMTY5TDUuNzUxMyA3LjA1NzZMNC4yOTY4IDYuMDczMkwyLjcyMzggNS4wMjk2TDEuODk4NiA0LjQzTDEuNDUwNyA0LjEyNjVMMS4yMjQ5IDMuODQxNkwxLjEyODggMy4yMTk4TDEuNTMyMiAyLjc3MkwyLjA3NjIgMi44MDlMMi4yMTMxIDIuODQ1OUwyLjc2NDYgMy4yNjc5TDMuOTQxNSA0LjE3ODNMNS40NzczIDUuMzEwOEw1LjcwMzEgNS40OTk1TDUuNzkxOSA1LjQzNjZMNS44MDMgNS4zOTIyTDUuNzAzMSA1LjIyMkw0Ljg2NjcgMy43MTJMMy45NzQ4IDIuMTc2MUwzLjU3ODcgMS41Mzk2TDMuNDc1MiAxLjE1ODNDMy40MzU5IDEuMDExIDMuNDE0NyAwLjg1OTMgMy40MTIyIDAuNzA2OEwzLjg3NDkgMC4wODE0TDQuMTMwMiAwTDQuNzQ0NSAwLjA4MTRMNS4wMDM2IDAuMzA3Mkw1LjM4NDkgMS4xODA1TDYuMDAyOSAyLjU1NzNMNi45NjE1IDQuNDI2M0w3LjI0MjYgNC45ODE0TDcuMzk0NCA1LjQ5NTlMNy40NSA1LjY1NUw3LjU0NjIgNS42NTVMNy41NDYyIDUuNTY2MUw3LjYyMzkgNC41MTE0TDcuNzY4MiAzLjIxOThMNy45MDg4IDEuNTU0NEw3Ljk1NyAxLjA4NDRMOC4xOTAxIDAuNTIxOEw4LjY1MjcgMC4yMTgzTDkuMDExNyAwLjM5MjJMOS4zMDc4IDAuODE0MUw5LjI2NzEgMS4wODgxTDkuMDg5NCAyLjIzMTdMOC43NDUzIDQuMDIyOUw4LjUxOTUgNS4yMjJMOC42NDkxIDUuMjIyTDguODAwOCA1LjA3MDNMOS40MDc3IDQuMjYzNUwxMC40MjU1IDIuOTkwM0wxMC44NzcgMi40ODMzTDExLjQwMjYgMS45MjQ0TDExLjczOTMgMS42NThMMTIuMzc1OSAxLjY1OEwxMi44NDU5IDIuMzUzOEwxMi42MzQ5IDMuMDcxN0wxMS45Nzk5IDMuOTA0NEwxMS40MzU5IDQuNjA3N0wxMC42NTQ5IDUuNjU4N0wxMC4xNjY0IDYuNDk4OEwxMC4yMTA4IDYuNTY1NEwxMC4zMjU2IDYuNTU0M0wxMi4wODcyIDYuMTgwNUwxMy4wMzgzIDYuMDA2NkwxNC4xNzQ1IDUuODEwNEwxNC42ODkgNi4wNTFMMTQuNzQ0NSA2LjI5NTNMMTQuNTQwOSA2Ljc5NDlMMTMuMzI3IDcuMDk0N0wxMS45MDIyIDcuMzc5Nkw5Ljc4MTYgNy44ODNMOS43NTU2IDcuOTAxNUw5Ljc4NTIgNy45Mzg1TDEwLjc0IDguMDI3M0wxMS4xNDcyIDguMDQ5NUwxMi4xNDY0IDguMDQ5NUwxNC4wMDggOC4xODY0TDE0LjQ5NjUgOC41MDg0TDE0Ljc4ODkgOC45MDA3TDE0Ljc0MDggOS4yMDA1TDEzLjk4OTUgOS41ODE3TDEyLjk3OTIgOS4zNDExTDEwLjYxNzkgOC43Nzg2TDkuODA3NCA4LjU3NUw5LjY5NjQgOC41NzVMOS42OTY0IDguNjQxNkwxMC4zNyA5LjMwMDRMMTEuNjA2IDEwLjQxODFMMTMuMTUzIDExLjg1NzhMMTMuMjMwOCAxMi4yMTNMMTMuMDMwOSAxMi40OTQzTDEyLjgyIDEyLjQ2NDdMMTEuNDU4MSAxMS40NDMyTDEwLjkzMjUgMTAuOTgwN0w5Ljc0NDUgOS45ODE0TDkuNjY2OCA5Ljk4MTRMOS42NjY4IDEwLjA4NUw5Ljk0MDYgMTAuNDg0NkwxMS4zODc3IDEyLjY1NzJMMTEuNDYxNyAxMy4zMjMzTDExLjM1ODIgMTMuNTQxN0wxMC45ODQzIDEzLjY3MTJMMTAuNTczNSAxMy41OTcyTDkuNzI2IDEyLjQwOTJMOC44NTI2IDExLjA2OTVMOC4xNDk0IDkuODcwNEw4LjA2NDMgOS45MTg0TDcuNjQ5OCAxNC4zOTY2TDcuNDUzNiAxNC42MjZMNy4wMDIxIDE0LjhMNi42Mjg0IDE0LjUxNUw2LjQyODUgMTQuMDUyNEw2LjYyODQgMTMuMTQyTDYuODY4OSAxMS45NTM5TDcuMDY1IDExLjAxMDJMNy4yNDI2IDkuODM3MUw3LjM0NjMgOS40NDg1TDcuMzM4OSA5LjQyMjVMNy4yNTM4IDkuNDMzNkw2LjM2OTMgMTAuNjQ3Nkw1LjAyMjEgMTIuNDY0N0wzLjk1NjIgMTMuNjA0NkwzLjcwMDkgMTMuNzA0NUwzLjI2MDUgMTMuNDc1TDMuMzAxMiAxMy4wNjhMMy41NDkyIDEyLjcwNTJMNS4wMjIxIDEwLjgzMjZMNS45MTAzIDkuNjcwNUw2LjQ4NCA5LjAwMDZMNi40ODQgOC45MDQ0TDYuNDQ3IDguOTA0NEwyLjUzNTEgMTEuNDQ3TDEuODM5MyAxMS41MzU4TDEuNTM5NiAxMS4yNTQ1TDEuNTc2NiAxMC43OTE5TDEuNzE3MiAxMC42NDAxTDIuODk0MSA5LjgyOTZMMi44OTA0IDkuODI5NkwyLjkwNTIgOS44NDQ0WiIvPjwvc3ZnPg=="); }
/* gemini */
html[data-dsh-wb] [data-model-id*="gemini" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="gemini" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIHRyYW5zZm9ybT0ibWF0cml4KDEgMCAwIDEgMC42NjY2NjcgMC42Njg1OTkpIiBkPSJNMTMuMDc3NSA2LjU1NDdDMTEuOTcgNi4wODMzIDEwLjk2MyA1LjQwNDIgMTAuMTEwOCA0LjU1NDFDOC45MjQxIDMuMzY0OSA4LjA3NzQgMS44Nzk3IDcuNjU4OCAwLjI1MjdDNy42NDA0IDAuMTgwNSA3LjU5ODUgMC4xMTY0IDcuNTM5NyAwLjA3MDZDNy40ODA4IDAuMDI0OCA3LjQwODQgMCA3LjMzMzggMEM3LjI1OTMgMCA3LjE4NjggMC4wMjQ4IDcuMTI4IDAuMDcwNkM3LjA2OTEgMC4xMTY0IDcuMDI3MiAwLjE4MDUgNy4wMDg4IDAuMjUyN0M2LjU4OTMgMS44Nzk1IDUuNzQyNSAzLjM2NDYgNC41NTYyIDQuNTU0MUMzLjcwMzkgNS40MDQgMi42OTY5IDYuMDgzMSAxLjU4OTUgNi41NTQ3QzEuMTU2MSA2Ljc0MTQgMC43MTA4IDYuODkxNCAwLjI1NDggNy4wMDY3QzAuMTgyMSA3LjAyNDYgMC4xMTc1IDcuMDY2MyAwLjA3MTMgNy4xMjUyQzAuMDI1MSA3LjE4NDIgMCA3LjI1NjkgMCA3LjMzMTdDMCA3LjQwNjYgMC4wMjUxIDcuNDc5MyAwLjA3MTMgNy41MzgyQzAuMTE3NSA3LjU5NzEgMC4xODIxIDcuNjM4OSAwLjI1NDggNy42NTY3QzAuNzEwOCA3Ljc3MTQgMS4xNTQ4IDcuOTIxNCAxLjU4OTUgOC4xMDgxQzIuNjk3IDguNTc5NSAzLjcwNCA5LjI1ODYgNC41NTYyIDEwLjEwODdDNS43NDMyIDExLjI5OCA2LjU5MDEgMTIuNzgzNCA3LjAwODggMTQuNDEwN0M3LjAyNjcgMTQuNDgzNCA3LjA2ODQgMTQuNTQ4IDcuMTI3MyAxNC41OTQyQzcuMTg2MiAxNC42NDA0IDcuMjU4OSAxNC42NjU1IDcuMzMzOCAxNC42NjU1QzcuNDA4NyAxNC42NjU1IDcuNDgxNCAxNC42NDA0IDcuNTQwMyAxNC41OTQyQzcuNTk5MiAxNC41NDggNy42NDA5IDE0LjQ4MzQgNy42NTg4IDE0LjQxMDdDNy43NzM1IDEzLjk1NDEgNy45MjM1IDEzLjUxMDEgOC4xMTAxIDEzLjA3NTRDOC41ODE2IDExLjk2NzkgOS4yNjA3IDEwLjk2MDkgMTAuMTEwOCAxMC4xMDg3QzExLjMwMDIgOC45MjE5IDEyLjc4NTYgOC4wNzUzIDE0LjQxMjggNy42NTY3QzE0LjQ4NTEgNy42Mzg0IDE0LjU0OTIgNy41OTY0IDE0LjU5NDkgNy41Mzc2QzE0LjY0MDcgNy40Nzg3IDE0LjY2NTUgNy40MDYzIDE0LjY2NTUgNy4zMzE3QzE0LjY2NTUgNy4yNTcyIDE0LjY0MDcgNy4xODQ3IDE0LjU5NDkgNy4xMjU5QzE0LjU0OTIgNy4wNjcgMTQuNDg1MSA3LjAyNTEgMTQuNDEyOCA3LjAwNjdDMTMuOTU2NCA2Ljg5MTkgMTMuNTA5OCA2Ljc0MDcgMTMuMDc3NSA2LjU1NDdaIi8+PC9zdmc+"); }
/* kimi */
html[data-dsh-wb] [data-model-id*="kimi" i][data-provider-id], html[data-dsh-wb] [data-model-id*="moonshot" i][data-provider-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgdHJhbnNmb3JtPSJtYXRyaXgoMSAwIDAgMSAxLjYgMi4wMDA5OSkiIGQ9Ik0xMy4zMzMxIDEuMzM1N0wxMy4zMzMxIDEuMzM1MUMxMy4zMzMgMS4xMTEyIDEzLjI3NjYgMC44OTEgMTMuMTY5MSAwLjY5NDZDMTMuMDYxNSAwLjQ5OCAxMi45MDYyIDAuMzMxNyAxMi43MTc1IDAuMjEwOEMxMi41Mjg4IDAuMDkgMTIuMzEyNyAwLjAxODYgMTIuMDg5MiAwLjAwMzJDMTEuODY1NiAtMC4wMTIzIDExLjY0MTggMC4wMjg4IDExLjQzODMgMC4xMjI1QzExLjIzNDcgMC4yMTYyIDExLjA1ODEgMC4zNTk3IDEwLjkyNDUgMC41Mzk2QzEwLjc5MDkgMC43MTk1IDEwLjcwNDcgMC45MzAxIDEwLjY3MzkgMS4xNTJDMTAuNjQzIDEuMzc0IDEwLjY2ODUgMS42MDAxIDEwLjc0NzkgMS44MDk3QzEwLjgyNzQgMi4wMTkyIDEwLjk1ODIgMi4yMDU0IDExLjEyODUgMi4zNTFDMTAuOTYyNSAyLjU3MSAxMC43NjE4IDIuODA0NCAxMC43NjE4IDIuODA0NEMxMC43NjE4IDIuODA0NCAxMS44MDI1IDIuNjcxIDExLjk5NzEgMi42NzExQzEyLjE3MjYgMi42NzExIDEyLjM0NjQgMi42MzY2IDEyLjUwODUgMi41Njk1QzEyLjY3MDYgMi41MDI0IDEyLjgxNzkgMi40MDQgMTIuOTQyIDIuMjc5OUMxMy4wNjYxIDIuMTU1OSAxMy4xNjQ1IDIuMDA4NSAxMy4yMzE2IDEuODQ2NEMxMy4yOTg2IDEuNjg0NSAxMy4zMzMxIDEuNTExIDEzLjMzMzEgMS4zMzU3Wk03LjEyNDcgMC40NjU3TDUuMTU0MiA1LjA3NEwyLjMwMzQgNS4wNzQzTDIuMzAzNCAwLjUzODRMMCAwLjUzODRMMCAxMi4wNTI0TDIuMzAzNCAxMi4wNTE3TDIuMzAzNCA3LjM0MzdMNi40NTYgNy4zNDM3QzYuODgxMSA3LjM0NDEgNy4yODkgNy4xNzU2IDcuNTg5OSA2Ljg3NTNDNy44ODAzIDYuNTg1NSA4LjA0ODIgNi4xOTU4IDguMDYgNS43ODY4TDguMDYgMTIuMjE5N0wxMC4zMyAxMi4yMTlMMTAuMzMgNy4zNDNDMTAuMzI5NSA2Ljc0MTIgMTAuMDkwMSA2LjE2NDIgOS42NjQ1IDUuNzM4N0M5LjIzODkgNS4zMTMyIDguNjYxOCA1LjA3NDEgOC4wNiA1LjA3MzdMNi4xNTE2IDUuMDczOUw2LjU0NTMgNS4wNzM3QzYuODg1NSA1LjA3MzcgNy4yMTgyIDQuOTczNyA3LjUwMjEgNC43ODYyQzcuNzg2IDQuNTk4NyA4LjAwODUgNC4zMzIgOC4xNDIgNC4wMTkxTDkuNjYyIDAuNDY1N0w3LjEyNDcgMC40NjU3WiIvPjwvc3ZnPg=="); }
/* glm */
html[data-dsh-wb] [data-model-id*="glm" i][data-provider-id], html[data-dsh-wb] [data-model-id*="zhipu" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="glm" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC45IiB0cmFuc2Zvcm09Im1hdHJpeCgxIDAgMCAxIDEuMjUgMi4zNzUpIiBkPSJNNi44MDkyIDBMNS41ODM3IDEuNjYxM0wwLjM2NzUgMS42NjEzTDEuNTkyMiAwTDYuODEgMEw2LjgwOTIgMFpNMTMuMDggOS41ODk1TDExLjg1NiAxMS4yNUw2LjY1NzcgMTEuMjVMNy44ODAyIDkuNTg5NUwxMy4wODA3IDkuNTg5NUwxMy4wOCA5LjU4OTVaTTEzLjUgMEw1LjIxMSAxMS4yNUwwIDExLjI1TDguMjg5IDBMMTMuNSAwWiIvPjwvc3ZnPg=="); }
/* hunyuan */
html[data-dsh-wb] [data-model-id*="hunyuan" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="hunyuan" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgdHJhbnNmb3JtPSJtYXRyaXgoMSAwIDAgMSAwLjA0OTk4NzggMCkiIGQ9Ik0yLjMyOCAyLjM0NDJDMC43NzYgMy45MDYyIDAgNS43OTE0IDAgNy45OTk5QzAgMTAuMjA4NCAwLjc3NiAxMi4wOTM2IDIuMzI4IDEzLjY1NTVDMy4wNzM2IDE0LjQwNTkgMy45MzM2IDE0Ljk4NDIgNC45MDc5IDE1LjM5MDRDNS44ODI0IDE1Ljc5NjcgNi44OTcyIDE1Ljk5OTggNy45NTIxIDE1Ljk5OThDOS4wMDcgMTUuOTk5OCAxMC4wMjE3IDE1Ljc5NjcgMTAuOTk2MiAxNS4zOTA0QzExLjk3MDUgMTQuOTg0MiAxMi44MzA1IDE0LjQwNTkgMTMuNTc2MSAxMy42NTU1QzE1LjEyODEgMTIuMDkzNiAxNS45MDQxIDEwLjIwODQgMTUuOTA0MSA3Ljk5OTlDMTUuOTA0MSA1Ljc5MTQgMTUuMTI4MSAzLjkwNjIgMTMuNTc2MSAyLjM0NDJDMTIuODMwNSAxLjU5MzggMTEuOTcwNSAxLjAxNTUgMTAuOTk2MiAwLjYwOTRDMTAuMDIxNyAwLjIwMzEgOS4wMDcgMCA3Ljk1MjEgMEM2Ljg5NzIgMCA1Ljg4MjQgMC4yMDMxIDQuOTA3OSAwLjYwOTRDMy45MzM2IDEuMDE1NSAzLjA3MzYgMS41OTM4IDIuMzI4IDIuMzQ0MlpNNC4wMTg0IDYuMDU5OEM0LjI4MzQgNS43NzAzIDQuNDMwNCA1LjM4ODcgNC40MzAzIDQuOTk2MkM0LjQzMDMgNC4xMjggMy43MzE4IDMuNDI1MSAyLjg2OTMgMy40MjUxQzIuNTgzOSAzLjQyNTcgMi4zMDQxIDMuNTA0NyAyLjA2MDQgMy42NTMzQzEuODY1MiAzLjc3MjQgMS42OTkyIDMuOTMyNiAxLjU3MzUgNC4xMjJDMS44ODIxIDMuNjA3NyAyLjI1MzUgMy4xMjg2IDIuNjgyNiAyLjY5NjdDNC4wODAyIDEuMjkwMiA1Ljk3NTcgMC41IDcuOTUyMSAwLjVDOC40NDA0IDAuNSA4LjkyMzkgMC41NDgyIDkuMzk2MSAwLjY0MjFDMTEuNzg3OSAxLjIwMzQgMTMuNTcxMSAzLjM2MzEgMTMuNTcyIDUuOTQ0MkMxMy41NzIgOC4yMjY4IDEyLjMyMDggMTAuMTc0NiAxMC4zMzc2IDEwLjk4MDRDMTAuMDMxMSAxMS4xMTcgOS41NDUzIDExLjIwMTIgOS4xODg2IDExLjIwMTJDNy44MTM0IDExLjIwMTIgNi42OTk1IDEwLjA4MDIgNi42OTk1IDguNjk2MkM2LjY5OTUgOC41MjY2IDYuNzE2MiA4LjM2MDkgNi43NDgyIDguMjAwN0M3LjEzMjggOC4wNzEgNy41MzU4IDguMDAzOCA3Ljk0MTggOC4wMDE2TDcuOTUwMSA4LjAwMTZDMTAuMDA4NCA4LjAwMiAxMS42NzUgNi4zMjMgMTEuNjc1IDQuMjUyOUwxMS42NzUgNC4yMzQ2QzExLjY3NDcgNC4xNzQzIDExLjY3MyA0LjExMzEgMTEuNjcgNC4wNTM2QzExLjY3MDIgNC4wNTg2IDExLjY3MDUgNC4wNjM3IDExLjY3MDcgNC4wNjg3QzExLjU5NzEgMi41MDYzIDEwLjU5MiAxLjIxNTYgOS4yMDg3IDAuNzIwNEM5LjIxMDggMC43MjEyIDkuMjEzIDAuNzIyIDkuMjE1MSAwLjcyMjdDOC44NDE0IDAuNTg4MiA4LjQ0IDAuNTExOCA4LjAyMTggMC41MDM3QzkuNTg5NiAwLjU0MjUgMTAuODQ3OSAxLjgzMDUgMTAuODQ3OSAzLjQxNjdDMTAuODQ3OSA0Ljc1NTEgOS45MzUgNS45MTgzIDguNjM2OSA2LjI1MjJDNy42NDg5IDYuNDgzMSA2LjkxOTIgNy4yNjY3IDYuNzQ4MiA4LjIwMDdDNi42NzI5IDguMjI2NSA2LjU5NzggOC4yNTQ0IDYuNTI0MSA4LjI4NTFDNi4wNzIxIDguNDczNSA1LjY2MTQgOC43NDk3IDUuMzE1NSA5LjA5NzlDNC45Njk1IDkuNDQ2IDQuNjk1MSA5Ljg1OTMgNC41MDc5IDEwLjMxNDJDNC4zMjA3IDEwLjc2OTEgNC4yMjQ0IDExLjI1NjcgNC4yMjQ0IDExLjc0OUM0LjIyNDQgMTIuMjQxMyA0LjMyMDcgMTIuNzI4OSA0LjUwNzkgMTMuMTgzOEM0LjY5NTEgMTMuNjM4NiA0Ljk2OTUgMTQuMDUyIDUuMzE1NSAxNC40MDAxQzUuNjYxNCAxNC43NDgzIDYuMDcyMSAxNS4wMjQ0IDYuNTI0MSAxNS4yMTI5QzYuOTc2MSAxNS40MDEzIDcuNDYwNSAxNS40OTgzIDcuOTQ5OCAxNS40OTgzQzcuODQ2IDE1LjQ5ODMgNy43NDI0IDE1LjQ5NjIgNy42MzkyIDE1LjQ5MTlDNC43NDAxIDE1LjMyOTggMi40MzU4IDEyLjkxMTYgMi40MzU4IDkuOTUwN0MyLjQzMzQgOC40OTY1IDMuMDAxNyA3LjA5OTUgNC4wMTg0IDYuMDU5OFpNNy4yNDY2IDE1LjQ2NTZDNy4zNzY5IDE1LjQ3NzggNy41MDc4IDE1LjQ4NjYgNy42MzkyIDE1LjQ5MTlDNy42NDgzIDE1LjQ5MjUgNy42NTc0IDE1LjQ5MyA3LjY2NjUgMTUuNDkzNEM3LjUyNTUgMTUuNDg4IDcuMzg1NSAxNS40Nzg3IDcuMjQ2NiAxNS40NjU2Wk03LjI0NjYgMTUuNDY1NkM3LjA4ODQgMTUuNDUwNyA2LjkzMTEgMTUuNDMwOCA2Ljc3NDggMTUuNDA1NkM2LjkzMDUgMTUuNDMwNSA3LjA4NzggMTUuNDUwNiA3LjI0NjYgMTUuNDY1NlpNOC4wMDc3IDAuNTAwM0M4LjAzNCAwLjUwMDUgOC4wNjAyIDAuNTAwOCA4LjA4NjQgMC41MDEzQzguMDgxIDAuNTAxNSA4LjA3NTYgMC41MDE2IDguMDcwMiAwLjUwMThDOC4wNDkzIDAuNTAxMSA4LjAyODUgMC41MDA2IDguMDA3NyAwLjUwMDNaIi8+PC9zdmc+"); }
/* minimax */
html[data-dsh-wb] [data-model-id*="minimax" i][data-provider-id], html[data-dsh-wb] [data-model-id*="abab" i][data-provider-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2xpcFBhdGggaWQ9IndiLW1pbmltYXgtY2xpcCI+PHJlY3Qgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2Ii8+PC9jbGlwUGF0aD48ZyBjbGlwLXBhdGg9InVybCgjd2ItbWluaW1heC1jbGlwKSI+PHBhdGggZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHRyYW5zZm9ybT0ibWF0cml4KDEgMCAwIDEgMCAxLjAwMDA4KSIgZD0iTTYuNDkgMTEuNTk4Mkw2LjQ5IDYuNDQyMUw2LjQ5MSA2LjQ0MjFMNi40ODM5IDYuNDM4MUw2LjQ3MzkgNi40MzgxTDYuNDczOSAzLjAxNkM2LjQ4NCAyLjQ0MDYgNi40NzM5IDEuODU0MyA2LjQ5NCAxLjI3NzlDNi41NTQgMC43NzU2IDcuNTkyNiAwLjY4MDYgNy42Mjk2IDEuMzgxQzcuNjE5NyA0LjE3MTcgNy42MTk3IDYuOTc3NCA3LjYxOTcgOS43NzIxQzcuNjYxNyAxMC4xMzY0IDguNDE4MSAxMC4zMzY1IDguNDE4MiA5LjQwNDlDOC40MTQzIDguMzY1MyA4LjQxNzYgNy4zMjIyIDguNDIwOSA2LjI3ODVDOC40MjYyIDQuNjI2IDguNDMxNCAyLjk3MjQgOC40MDgxIDEuMzNDOC4zOTAxIDAuMDIyMiA2LjQyMjkgLTAuNjY3MyA1Ljc3NDUgMC45MTI3QzUuNjcwNCAxLjExMDcgNS42Nzg0IDEuNjA0MyA1LjY4MyAxLjg4OEM1LjY4MzggMS45MzY5IDUuNjg0NSAxLjk3OTUgNS42ODQ1IDIuMDEzNEM1LjY4NDUgNC4yMzA3IDUuNjk0NSA2LjQ0OTEgNS42OTQ1IDguNjY3NUM1LjY5NDUgOS41NjggNS42ODQ1IDEwLjQ1NzUgNS42ODQ1IDExLjM1ODFDNS41MzU0IDEyLjEyMjYgNC42MDY4IDEyLjEzMzYgNC42MTY4IDExLjM3MDFDNC42MjY4IDEwLjc4MjggNC42MjY4IDEwLjE4ODQgNC42MjY4IDkuNjAyQzQuNjI2OCA5LjEzOTcgNC42MTY4IDguNjcxNSA0LjYxNjggOC4xOTgyQzQuNjE2OCA3LjQ2NzcgNC42MjY4IDYuNzMzMyA0LjYyNjggNi4wMDI4QzQuNjI2OCA1LjYzMjYgNC42MTY4IDUuMjY4NCA0LjYxNjggNC45MDIyQzQuNjA2OCA0LjUwNDkgNC4zNDY3IDQuMTM5NyA0LjIzNjYgNC4wMjQ2QzMuOTQ5NCAzLjY5OTQgMy42NTAyIDMuNTExMyAzLjIgMy41NTEzQzIuMTYwMyAzLjYyNTQgMS44ODIyIDQuNDIzOSAxLjg4MjEgNS40MDQ1QzEuODgyMiA2LjE4NjkgMS44ODIyIDYuOTYyNCAxLjg3MjEgNy43Mzc5QzEuNjY1IDguNjc4NSAwLjc4NTUgOC4yOTEyIDAuNzk1NSA3LjcxNTlDMC43OTk3IDcuNTkxMyAwLjc5OTcgNy40NjQ3IDAuNzk5NiA3LjMzNzZDMC43OTk0IDcuMTM1OSAwLjc5OTMgNi45MzI3IDAuODE2NSA2LjczMzNDMC44NTg1IDYuMDc2OSAwIDYuMTc5OSAwIDYuNjE4MkwwIDcuOTU5QzAuMDU0IDkuNTYxIDIuMzk3NSA5Ljg4MjIgMi42ODQ2IDcuOTQ4QzIuNjc0NiA3LjUwODggMi42NzQ2IDcuMDgxNSAyLjY3NDYgNi42NDEyQzIuNjg1NiA2LjA4MzkgMi42NzQ2IDUuNTMwNSAyLjY5NjcgNC45NjUyQzIuNzA2NyA0LjU0MzkgMy4xNzQ5IDQuMjAwNyAzLjU2NTIgNC40OTI5QzMuNzY1MyA0LjYzNiAzLjgxNTMgNC44MTcxIDMuODE1MyA1LjA0NjJMMy44MTUzIDYuODc3NEMzLjgxNTMgNy40MDI1IDMuODE0MSA3LjkyNzkgMy44MTI5IDguNDUzOUMzLjgxMDQgOS41MDkxIDMuODA4IDEwLjU2NjUgMy44MTUzIDExLjYyODJDMy44MjUzIDEyLjg5NCA2LjE0MTggMTMuMzQ0MyA2LjQ5IDExLjU5ODJaTTkuNTMwOCAxLjI1MTlMOS41MzA4IDYuNDAyTDkuNTMzOCA2LjQwMkw5LjUzMzggMTAuOTkyOUM5LjUzMzggMTEuNTgwMiA5LjUzMzggMTIuMTU1NiA5LjUxMjggMTIuNzMxOUM5LjQ2MzggMTMuMjQ1MiA4LjQyNTEgMTMuMzMwMyA4LjM4NzEgMTIuNjI3OEw4LjM4NzEgMTEuMTUyQzguMzU1MSAxMC43OTc3IDcuNjQ3NyAxMC41OTg2IDcuNTk4NiAxMS40MzYxTDcuNTk4NiAxMi42Nzk5QzcuNjE2NiAxMy45ODY3IDkuNTkzOSAxNC42NzcxIDEwLjI0MTIgMTMuMDk4MkMxMC4zMzcgMTIuOTAwOCAxMC4zMjg3IDEyLjQxMjMgMTAuMzIzOSAxMi4xMjg2QzEwLjMyMyAxMi4wNzcyIDEwLjMyMjMgMTIuMDMyNSAxMC4zMjIzIDExLjk5NzVMMTAuMzIyMyAxLjQ5MUMxMC40ODA0IDAuNzE2NiAxMS40MDkgMC43MTY2IDExLjM5OSAxLjQ4QzExLjM4ODkgMi4wNjY0IDExLjM4ODkgMi42NDk3IDExLjM4ODkgMy4yNDcxTDExLjM4ODkgNy45NEMxMS40MjEgOC42MzA0IDExLjgxODIgOS4zMTM4IDEyLjgwNjggOS4yOTA4QzEzLjg1NTUgOS4yMDU4IDE0LjEzNDYgOC40MjAzIDE0LjEzNDYgNy40MjU3TDE0LjEzNDYgNS4xMDQzQzE0LjM0MDggNC4xNTI3IDE1LjIzMTMgNC41NTA5IDE1LjIxMTMgNS4xMTYzQzE1LjIwNjIgNS4yNTgxIDE1LjIwNzQgNi4wMjM0IDE1LjIwODcgNi44ODZDMTUuMjEwNSA4LjA2NzggMTUuMjEyNiA5LjQzMjMgMTUuMTk5MyA5LjYyNkMxNS4xNjEzIDEwLjI4NDQgMTYuMDA5OCAxMC4xODA0IDE2LjAwOTggOS43NDAxTDE2LjAwOTggNC44ODcxQzE1Ljk2MDggMy4yODUxIDEzLjYyNDMgMi45NjM5IDEzLjMzNDIgNC44OTgxTDEzLjMzNDIgNi4xOTY5QzEzLjMzNDIgNi4zNDMgMTMuMzM0OSA2LjQ4ODIgMTMuMzM1NiA2LjYzMjZDMTMuMzM3NyA3LjA1MDIgMTMuMzM5OCA3LjQ2MjEgMTMuMzI0MSA3Ljg3MzlDMTMuMzAzMSA4LjMwMjIgMTIuODM1OCA4LjYzNzQgMTIuNDU1NiA4LjM1MjJDMTIuMjU0NSA4LjE5ODEgMTIuMTk1NCA4LjAyOSAxMi4xOTU1IDcuNzg4OUMxMi4yMDU1IDcuMTgyNSAxMi4yMDU1IDYuNTc0MSAxMi4yMDU0IDUuOTY3OEMxMi4xOTk5IDUuMTc4NSAxMi4xOTk5IDQuMzg2MiAxMi4xOTk5IDMuNTkzOEMxMi4yIDIuODAxIDEyLjIgMi4wMDggMTIuMTk0NSAxLjIxNzlDMTIuMTg0NCAtMC4wNDg5IDkuODY5IC0wLjUwNjIgOS41MzA4IDEuMjUxOVoiLz48L2c+PC9zdmc+"); }
/* mistral */
html[data-dsh-wb] [data-model-id*="mistral" i][data-provider-id], html[data-dsh-wb] [data-model-id*="mixtral" i][data-provider-id], html[data-dsh-wb] [data-model-id*="codestral" i][data-provider-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB4PSIxIiB5PSIxIiB3aWR0aD0iMyIgaGVpZ2h0PSIzIiBmaWxsPSIjRjdEMDQ2Ii8+PHJlY3QgeD0iMTIiIHk9IjEiIHdpZHRoPSIzIiBoZWlnaHQ9IjMiIGZpbGw9IiNGN0QwNDYiLz48cmVjdCB4PSIxIiB5PSI0IiB3aWR0aD0iMyIgaGVpZ2h0PSIzIiBmaWxsPSIjRjdEMDQ2Ii8+PHJlY3QgeD0iNCIgeT0iNCIgd2lkdGg9IjMiIGhlaWdodD0iMyIgZmlsbD0iI0YyQTczQiIvPjxyZWN0IHg9IjkiIHk9IjQiIHdpZHRoPSIzIiBoZWlnaHQ9IjMiIGZpbGw9IiNGMkE3M0IiLz48cmVjdCB4PSIxMiIgeT0iNCIgd2lkdGg9IjMiIGhlaWdodD0iMyIgZmlsbD0iI0Y3RDA0NiIvPjxyZWN0IHg9IjEiIHk9IjciIHdpZHRoPSIzIiBoZWlnaHQ9IjMiIGZpbGw9IiMwMDAwMDAiLz48cmVjdCB4PSI0IiB5PSI3IiB3aWR0aD0iMyIgaGVpZ2h0PSIzIiBmaWxsPSIjRUU3OTJGIi8+PHJlY3QgeD0iNyIgeT0iNyIgd2lkdGg9IjMiIGhlaWdodD0iMyIgZmlsbD0iI0VFNzkyRiIvPjxyZWN0IHg9IjkiIHk9IjciIHdpZHRoPSIzIiBoZWlnaHQ9IjMiIGZpbGw9IiNFRTc5MkYiLz48cmVjdCB4PSIxMiIgeT0iNyIgd2lkdGg9IjMiIGhlaWdodD0iMyIgZmlsbD0iIzAwMDAwMCIvPjxyZWN0IHg9IjEiIHk9IjEwIiB3aWR0aD0iMyIgaGVpZ2h0PSIzIiBmaWxsPSIjMDAwMDAwIi8+PHJlY3QgeD0iNCIgeT0iMTAiIHdpZHRoPSIzIiBoZWlnaHQ9IjMiIGZpbGw9IiMwMDAwMDAiLz48cmVjdCB4PSI5IiB5PSIxMCIgd2lkdGg9IjMiIGhlaWdodD0iMyIgZmlsbD0iIzAwMDAwMCIvPjxyZWN0IHg9IjEyIiB5PSIxMCIgd2lkdGg9IjMiIGhlaWdodD0iMyIgZmlsbD0iIzAwMDAwMCIvPjxyZWN0IHg9IjEiIHk9IjEzIiB3aWR0aD0iMyIgaGVpZ2h0PSIyIiBmaWxsPSIjMDAwMDAwIi8+PHJlY3QgeD0iMTIiIHk9IjEzIiB3aWR0aD0iMyIgaGVpZ2h0PSIyIiBmaWxsPSIjMDAwMDAwIi8+PC9zdmc+"); }
/* groq */
html[data-dsh-wb] [data-model-id*="groq" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="groq" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNOCAxQzQuMTM0IDEgMSA0LjEzNCAxIDhzMy4xMzQgNyA3IDcgNy0zLjEzNCA3LTctMy4xMzQtNy03LTd6bTAgMTEuMkE0LjIgNC4yIDAgMTExMi4yIDggNC4yMDUgNC4yMDUgMCAwMTggMTIuMnptMC02LjcyYTIuNTIgMi41MiAwIDEwMCA1LjA0IDIuNTIgMi41MiAwIDAwMC01LjA0eiIgZmlsbD0iI0Y1NTAzNiIvPjwvc3ZnPg=="); }
/* together */
html[data-dsh-wb] [data-model-id*="together" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="together" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSI0IiBjeT0iNCIgcj0iMiIgZmlsbD0iIzBGNkZGRiIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iNCIgcj0iMiIgZmlsbD0iIzBGNkZGRiIvPjxjaXJjbGUgY3g9IjQiIGN5PSIxMiIgcj0iMiIgZmlsbD0iIzBGNkZGRiIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjIiIGZpbGw9IiMwRjZGRkYiLz48Y2lyY2xlIGN4PSI4IiBjeT0iOCIgcj0iMi41IiBmaWxsPSIjMEY2RkZGIi8+PC9zdmc+"); }
/* fireworks */
html[data-dsh-wb] [data-model-id*="fireworks" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="fireworks" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNOCAxbDEuNSA0LjVMMTQgOGwtNC41IDEuNUw4IDE0bC0xLjUtNC41TDIgOGw0LjUtMS41TDggMXoiIGZpbGw9IiM3QzNBRUQiLz48cGF0aCBkPSJNMTIgMmwuNzUgMi4yNUwxNSA1bC0yLjI1Ljc1TDEyIDhsLS43NS0yLjI1TDkgNWwyLjI1LS43NUwxMiAyeiIgZmlsbD0iIzdDM0FFRCIgb3BhY2l0eT0iMC42Ii8+PHBhdGggZD0iTTQgOWwuNzUgMi4yNUw3IDEybC0yLjI1Ljc1TDQgMTVsLS43NS0yLjI1TDEgMTJsMi4yNS0uNzVMNCA5eiIgZmlsbD0iIzdDM0FFRCIgb3BhY2l0eT0iMC42Ii8+PC9zdmc+"); }
/* perplexity */
html[data-dsh-wb] [data-model-id*="perplexity" i][data-provider-id], html[data-dsh-wb] [data-model-id*="sonar" i][data-provider-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNOCAxTDIgNXY2bDYgNCA2LTRWNUw4IDF6IiBzdHJva2U9IiMyMDgwOEQiIHN0cm9rZS13aWR0aD0iMS4yIiBmaWxsPSJub25lIi8+PHBhdGggZD0iTTggMXYxNE0yIDVsNiAzLjVMMTQgNU0yIDExbDYtMi41IDYgMi41IiBzdHJva2U9IiMyMDgwOEQiIHN0cm9rZS13aWR0aD0iMS4yIi8+PC9zdmc+"); }

/* ============ 34. WorkBuddy lucide 图标 ============
   工具行 7 个变体走 [data-variant]（宿主承诺的钩子）+ 网页工具走 [data-tool]；
   发送钮、新建会话钮走类名/结构锚点（宿主升级可能失效，失效=回退原图标，不错位）。
   换法与品牌图标相同：原 SVG 保留，mask 罩成 lucide 形状，同色覆盖不可见。
   发送钮只罩空闲态箭头（无 class 且只含 path 的 svg）；停止方块（primaryStops，svg 含 rect、
   按钮无任何属性）、转圈（sendingSpinner，按钮挂 data-sending）、重试三角（continueIcon）都让出。
   工具行图标取自 WorkBuddy 安装包的 lucide chunk；发送钮是 WorkBuddy 主输入框的 SendCircleIcon（32 视框圆形
   镂空纸飞机，src-CFSfr0CS.js），只取镂空的飞机路径、裁掉外圈圆。开关见 applyIconsGate()。 */
html[data-dsh-wb-icons="on"] :is([data-variant="bash"], [data-variant="read"], [data-variant="write"], [data-variant="edit"], [data-variant="search"], [data-variant="code"], [data-variant="others"], [data-tool="web_search"], [data-tool="web_fetch"]) [class*="hKdVjq_leading"] svg,
html[data-dsh-wb-icons="on"] [class*="GRgSLq_primary"] svg:not([class]):not(:has(rect)),
html[data-dsh-wb-icons="on"] [data-sidebar-opener] + button svg {
  background-color: currentColor;
  -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat;
  mask: var(--dsh-wb-tool-icon) center / contain no-repeat;
}
html[data-dsh-wb-icons="on"] [data-variant="bash"] [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im03IDExIDItMi0yLTIiLz48cGF0aCBkPSJNMTEgMTNoNCIvPjxyZWN0IHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgeD0iMyIgeT0iMyIgcng9IjIiIHJ5PSIyIi8+PC9zdmc+"); }
html[data-dsh-wb-icons="on"] [data-variant="read"] [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik02IDIyYTIgMiAwIDAgMS0yLTJWNGEyIDIgMCAwIDEgMi0yaDhhMi40IDIuNCAwIDAgMSAxLjcwNC43MDZsMy41ODggMy41ODhBMi40IDIuNCAwIDAgMSAyMCA4djEyYTIgMiAwIDAgMS0yIDJ6Ii8+PHBhdGggZD0iTTE0IDJ2NWExIDEgMCAwIDAgMSAxaDUiLz48cGF0aCBkPSJNMTAgOUg4Ii8+PHBhdGggZD0iTTE2IDEzSDgiLz48cGF0aCBkPSJNMTYgMTdIOCIvPjwvc3ZnPg=="); }
html[data-dsh-wb-icons="on"] :is([data-variant="write"], [data-variant="edit"]) [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMi42NTkgMjJIMThhMiAyIDAgMCAwIDItMlY4YTIuNCAyLjQgMCAwIDAtLjcwNi0xLjcwNmwtMy41ODgtMy41ODhBMi40IDIuNCAwIDAgMCAxNCAySDZhMiAyIDAgMCAwLTIgMnY5LjM0Ii8+PHBhdGggZD0iTTE0IDJ2NWExIDEgMCAwIDAgMSAxaDUiLz48cGF0aCBkPSJNMTAuMzc4IDEyLjYyMmExIDEgMCAwIDEgMyAzLjAwM0w4LjM2IDIwLjYzN2EyIDIgMCAwIDEtLjg1NC41MDZsLTIuODY3LjgzN2EuNS41IDAgMCAxLS42Mi0uNjJsLjgzNi0yLjg2OWEyIDIgMCAwIDEgLjUwNi0uODUzeiIvPjwvc3ZnPg=="); }
html[data-dsh-wb-icons="on"] [data-variant="search"] [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0yMSAyMS00LjM0LTQuMzQiLz48Y2lyY2xlIGN4PSIxMSIgY3k9IjExIiByPSI4Ii8+PC9zdmc+"); }
html[data-dsh-wb-icons="on"] [data-variant="code"] [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAxOWg4Ii8+PHBhdGggZD0ibTQgMTcgNi02LTYtNiIvPjwvc3ZnPg=="); }
html[data-dsh-wb-icons="on"] [data-variant="others"] [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMyA1aDgiLz48cGF0aCBkPSJNMTMgMTJoOCIvPjxwYXRoIGQ9Ik0xMyAxOWg4Ii8+PHBhdGggZD0ibTMgMTcgMiAyIDQtNCIvPjxyZWN0IHg9IjMiIHk9IjQiIHdpZHRoPSI2IiBoZWlnaHQ9IjYiIHJ4PSIxIi8+PC9zdmc+"); }
html[data-dsh-wb-icons="on"] :is([data-tool="web_search"], [data-tool="web_fetch"]) [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PHBhdGggZD0iTTEyIDJhMTQuNSAxNC41IDAgMCAwIDAgMjAgMTQuNSAxNC41IDAgMCAwIDAtMjAiLz48cGF0aCBkPSJNMiAxMmgyMCIvPjwvc3ZnPg=="); }
html[data-dsh-wb-icons="on"] [class*="GRgSLq_primary"] svg:not([class]):not(:has(rect)) { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjggNyAxNiAxNiI+PHBhdGggZmlsbD0iYmxhY2siIGQ9Ik0xNiAxOS4yMTA0QzE1LjU1MjkgMTkuMjEwNCAxNS4xMzQyIDE5LjQwNzQgMTQuMjk2OCAxOS44MDE1TDEyLjkzNjkgMjAuNDQxNUMxMi42NzY4IDIwLjU2MzkgMTIuNDI4MyAyMC42ODM1IDEyLjE5MTUgMjAuNzk3NUMxMC42Mzc1IDIxLjU0NTYgOS41ODggMjIuMDUwOCA5LjA2ODYgMjEuNTA1N0M4LjU0OTMgMjAuOTYwNSA5LjEwNDggMTkuOTM2NyA5LjkyNzMgMTguNDIwOEMxMC4wNTI3IDE4LjE4OTggMTAuMTg0MiAxNy45NDc0IDEwLjMxOTEgMTcuNjkzNUwxNC4yMzM4IDEwLjMyNDdDMTQuMzEzNyAxMC4xNzQzIDE0LjM4OTEgMTAuMDMgMTQuNDYxIDkuODkyNUMxNS4wMzE1IDguODAxOCAxNS4zODIxIDguMTMxNSAxNiA4LjEzMTVDMTYuNjE3OSA4LjEzMTUgMTYuOTY4NSA4LjgwMTggMTcuNTM5IDkuODkyNUMxNy42MTA5IDEwLjAzIDE3LjY4NjMgMTAuMTc0MyAxNy43NjYyIDEwLjMyNDdMMjEuNjgwOSAxNy42OTM1QzIxLjgxNTggMTcuOTQ3NCAyMS45NDczIDE4LjE4OTggMjIuMDcyNyAxOC40MjA4QzIyLjg5NTIgMTkuOTM2NyAyMy40NTA3IDIwLjk2MDUgMjIuOTMxNCAyMS41MDU3QzIyLjQxMiAyMi4wNTA4IDIxLjM2MjUgMjEuNTQ1NiAxOS44MDg1IDIwLjc5NzVDMTkuNTcxNyAyMC42ODM1IDE5LjMyMzIgMjAuNTYzOSAxOS4wNjMxIDIwLjQ0MTVMMTcuNzAzMiAxOS44MDE1QzE2Ljg2NTggMTkuNDA3NCAxNi40NDcxIDE5LjIxMDQgMTYgMTkuMjEwNFoiLz48L3N2Zz4="); }
html[data-dsh-wb-icons="on"] [data-sidebar-opener] + button svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAzSDVhMiAyIDAgMCAwLTIgMnYxNGEyIDIgMCAwIDAgMiAyaDE0YTIgMiAwIDAgMCAyLTJ2LTciLz48cGF0aCBkPSJNMTguMzc1IDIuNjI1YTEgMSAwIDAgMSAzIDNsLTkuMDEzIDkuMDE0YTIgMiAwIDAgMS0uODUzLjUwNWwtMi44NzMuODRhLjUuNSAwIDAgMS0uNjItLjYybC44NC0yLjg3M2EyIDIgMCAwIDEgLjUwNi0uODUyeiIvPjwvc3ZnPg=="); }
/* ============ 34b. data-icon 全量图标替换 ============
   宿主产品图标全部经 ui-primitives sprite 渲染（<svg data-icon="dsw-icon-<名>-<regular|medium>"><use href="#…">），
   symbol id 是宿主承诺的稳定锚点，比散列类名可靠。这里按 data-icon 逐个把图标罩成
   WorkBuddy 安装包自带的 lucide 图标（path/几何逐字提取自 E:/WorkBuddy/resources/app.asar
   及 .asar.unpacked 的 per-icon chunk，24×24 stroke 2，脚本见 scripts/gen-wb-icons.mjs）。
   宿主原生 <use> 被 display:none 让位，mask + currentColor 重画，明暗自动跟文字色；
   没有 lucide 对应的图标不生成规则，保持原生。开关关闭时本段整体 no-op。 */
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-layers-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-layers-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMi44MyAyLjE4YTIgMiAwIDAgMC0xLjY2IDBMMi42IDYuMDhhMSAxIDAgMCAwIDAgMS44M2w4LjU4IDMuOTFhMiAyIDAgMCAwIDEuNjYgMGw4LjU4LTMuOWExIDEgMCAwIDAgMC0xLjgzeiIvPjxwYXRoIGQ9Ik0yIDEyYTEgMSAwIDAgMCAuNTguOTFsOC42IDMuOTFhMiAyIDAgMCAwIDEuNjUgMGw4LjU4LTMuOUExIDEgMCAwIDAgMjIgMTIiLz48cGF0aCBkPSJNMiAxN2ExIDEgMCAwIDAgLjU4LjkxbDguNiAzLjkxYTIgMiAwIDAgMCAxLjY1IDBsOC41OC0zLjlBMSAxIDAgMCAwIDIyIDE3Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-layers-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-layers-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-save-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-save-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNS4yIDNhMiAyIDAgMCAxIDEuNC42bDMuOCAzLjhhMiAyIDAgMCAxIC42IDEuNFYxOWEyIDIgMCAwIDEtMiAySDVhMiAyIDAgMCAxLTItMlY1YTIgMiAwIDAgMSAyLTJ6Ii8+PHBhdGggZD0iTTE3IDIxdi03YTEgMSAwIDAgMC0xLTFIOGExIDEgMCAwIDAtMSAxdjciLz48cGF0aCBkPSJNNyAzdjRhMSAxIDAgMCAwIDEgMWg3Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-save-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-save-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-new-chat-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-new-chat-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMiAxN2EyIDIgMCAwIDEtMiAySDYuODI4YTIgMiAwIDAgMC0xLjQxNC41ODZsLTIuMjAyIDIuMjAyQS43MS43MSAwIDAgMSAyIDIxLjI4NlY1YTIgMiAwIDAgMSAyLTJoMTZhMiAyIDAgMCAxIDIgMnoiLz48cGF0aCBkPSJNMTIgOHY2Ii8+PHBhdGggZD0iTTkgMTFoNiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-new-chat-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-new-chat-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-search-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-search-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0yMSAyMS00LjM0LTQuMzQiLz48Y2lyY2xlIGN4PSIxMSIgY3k9IjExIiByPSI4Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-search-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-search-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yLjA2MiAxMi4zNDhhMSAxIDAgMCAxIDAtLjY5NiAxMC43NSAxMC43NSAwIDAgMSAxOS44NzYgMCAxIDEgMCAwIDEgMCAuNjk2IDEwLjc1IDEwLjc1IDAgMCAxLTE5Ljg3NiAwIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMyIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-off-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-off-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMC43MzMgNS4wNzZhMTAuNzQ0IDEwLjc0NCAwIDAgMSAxMS4yMDUgNi41NzUgMSAxIDAgMCAxIDAgLjY5NiAxMC43NDcgMTAuNzQ3IDAgMCAxLTEuNDQ0IDIuNDkiLz48cGF0aCBkPSJNMTQuMDg0IDE0LjE1OGEzIDMgMCAwIDEtNC4yNDItNC4yNDIiLz48cGF0aCBkPSJNMTcuNDc5IDE3LjQ5OWExMC43NSAxMC43NSAwIDAgMS0xNS40MTctNS4xNTEgMSAxIDAgMCAxIDAtLjY5NiAxMC43NSAxMC43NSAwIDAgMSA0LjQ0Ni01LjE0MyIvPjxwYXRoIGQ9Im0yIDIgMjAgMjAiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-off-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-off-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-globe-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-globe-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PHBhdGggZD0iTTEyIDJhMTQuNSAxNC41IDAgMCAwIDAgMjAgMTQuNSAxNC41IDAgMCAwIDAtMjAiLz48cGF0aCBkPSJNMiAxMmgyMCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-globe-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-globe-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-settings-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-settings-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik05LjY3MSA0LjEzNmEyLjM0IDIuMzQgMCAwIDEgNC42NTkgMCAyLjM0IDIuMzQgMCAwIDAgMy4zMTkgMS45MTUgMi4zNCAyLjM0IDAgMCAxIDIuMzMgNC4wMzMgMi4zNCAyLjM0IDAgMCAwIDAgMy44MzEgMi4zNCAyLjM0IDAgMCAxLTIuMzMgNC4wMzMgMi4zNCAyLjM0IDAgMCAwLTMuMzE5IDEuOTE1IDIuMzQgMi4zNCAwIDAgMS00LjY1OSAwIDIuMzQgMi4zNCAwIDAgMC0zLjMyLTEuOTE1IDIuMzQgMi4zNCAwIDAgMS0yLjMzLTQuMDMzIDIuMzQgMi4zNCAwIDAgMCAwLTMuODMxQTIuMzQgMi4zNCAwIDAgMSA2LjM1IDYuMDUxYTIuMzQgMi4zNCAwIDAgMCAzLjMxOS0xLjkxNSIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-settings-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-settings-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-panel-left-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-panel-left-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgeD0iMyIgeT0iMyIgcng9IjIiLz48cGF0aCBkPSJNOSAzdjE4Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-panel-left-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-panel-left-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-ellipsis-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-ellipsis-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEiLz48Y2lyY2xlIGN4PSIxOSIgY3k9IjEyIiByPSIxIi8+PGNpcmNsZSBjeD0iNSIgY3k9IjEyIiByPSIxIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-ellipsis-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-ellipsis-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plus-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plus-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik01IDEyaDE0Ii8+PHBhdGggZD0iTTEyIDV2MTQiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plus-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plus-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMCA2IDkgMTdsLTUtNSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-branch-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-branch-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxsaW5lIHgxPSI2IiB4Mj0iNiIgeTE9IjMiIHkyPSIxNSIvPjxjaXJjbGUgY3g9IjE4IiBjeT0iNiIgcj0iMyIvPjxjaXJjbGUgY3g9IjYiIGN5PSIxOCIgcj0iMyIvPjxwYXRoIGQ9Ik0xOCA5YTkgOSAwIDAgMS05IDkiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-branch-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-branch-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-down-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-down-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im02IDkgNiA2IDYtNiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-down-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-down-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-left-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-left-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNSAxOC02LTYgNi02Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-left-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-left-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-right-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-right-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im05IDE4IDYtNi02LTYiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-right-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-right-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-up-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-up-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xOCAxNS02LTYtNiA2Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-up-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-up-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-triangle-right-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-triangle-right-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTUgNWEyIDIgMCAwIDEgMy4wMDgtMS43MjhsMTEuOTk3IDYuOTk4YTIgMiAwIDAgMSAuMDAzIDMuNDU4bC0xMiA3QTIgMiAwIDAgMSA1IDE5eiIgZmlsbD0iYmxhY2siIHN0cm9rZT0ibm9uZSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-triangle-right-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-triangle-right-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xOCA2IDYgMTgiLz48cGF0aCBkPSJtNiA2IDEyIDEyIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTE4IDYgNiAxOCIgZmlsbD0iYmxhY2siIHN0cm9rZT0ibm9uZSIvPjxwYXRoIGQ9Im02IDYgMTIgMTIiIGZpbGw9ImJsYWNrIiBzdHJva2U9Im5vbmUiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-circle-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-circle-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48cGF0aCBkPSJtMTUgOS02IDYiIGZpbGw9ImJsYWNrIiBzdHJva2U9Im5vbmUiLz48cGF0aCBkPSJtOSA5IDYgNiIgZmlsbD0iYmxhY2siIHN0cm9rZT0ibm9uZSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-circle-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-circle-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-copy-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-copy-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIxNCIgaGVpZ2h0PSIxNCIgeD0iOCIgeT0iOCIgcng9IjIiIHJ5PSIyIi8+PHBhdGggZD0iTTQgMTZjLTEuMSAwLTItLjktMi0yVjRjMC0xLjEuOS0yIDItMmgxMGMxLjEgMCAyIC45IDIgMiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-copy-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-copy-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-refresh-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-refresh-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMSAxMmE5IDkgMCAxIDEtOS05YzIuNTIgMCA0LjkzIDEgNi43NCAyLjc0TDIxIDgiLz48cGF0aCBkPSJNMjEgM3Y1aC01Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-refresh-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-refresh-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNSA1Ljg4IDE0IDEwaDUuODNhMiAyIDAgMCAxIDEuOTIgMi41NmwtMi4zMyA4QTIgMiAwIDAgMSAxNy41IDIySDRhMiAyIDAgMCAxLTItMnYtOGEyIDIgMCAwIDEgMi0yaDIuNzZhMiAyIDAgMCAwIDEuNzktMS4xMUwxMiAyYTMuMTMgMy4xMyAwIDAgMSAzIDMuODhaIi8+PHBhdGggZD0iTTcgMTB2MTIiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTE1IDUuODggMTQgMTBoNS44M2EyIDIgMCAwIDEgMS45MiAyLjU2bC0yLjMzIDhBMiAyIDAgMCAxIDE3LjUgMjJINGEyIDIgMCAwIDEtMi0ydi04YTIgMiAwIDAgMSAyLTJoMi43NmEyIDIgMCAwIDAgMS43OS0xLjExTDEyIDJhMy4xMyAzLjEzIDAgMCAxIDMgMy44OFoiIGZpbGw9ImJsYWNrIiBzdHJva2U9Im5vbmUiLz48cGF0aCBkPSJNNyAxMHYxMiIgZmlsbD0iYmxhY2siIHN0cm9rZT0ibm9uZSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik05IDE4LjEyIDEwIDE0SDQuMTdhMiAyIDAgMCAxLTEuOTItMi41NmwyLjMzLThBMiAyIDAgMCAxIDYuNSAySDIwYTIgMiAwIDAgMSAyIDJ2OGEyIDIgMCAwIDEtMiAyaC0yLjc2YTIgMiAwIDAgMC0xLjc5IDEuMTFMMTIgMjJhMy4xMyAzLjEzIDAgMCAxLTMtMy44OFoiLz48cGF0aCBkPSJNMTcgMTRWMiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTkgMTguMTIgMTAgMTRINC4xN2EyIDIgMCAwIDEtMS45Mi0yLjU2bDIuMzMtOEEyIDIgMCAwIDEgNi41IDJIMjBhMiAyIDAgMCAxIDIgMnY4YTIgMiAwIDAgMS0yIDJoLTIuNzZhMiAyIDAgMCAwLTEuNzkgMS4xMUwxMiAyMmEzLjEzIDMuMTMgMCAwIDEtMy0zLjg4WiIgZmlsbD0iYmxhY2siIHN0cm9rZT0ibm9uZSIvPjxwYXRoIGQ9Ik0xNyAxNFYyIiBmaWxsPSJibGFjayIgc3Ryb2tlPSJub25lIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-share-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-share-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAydjEzIi8+PHBhdGggZD0ibTE2IDYtNC00LTQgNCIvPjxwYXRoIGQ9Ik00IDEydjhhMiAyIDAgMCAwIDIgMmgxMmEyIDIgMCAwIDAgMi0ydi04Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-share-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-share-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-deliver-doc-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-deliver-doc-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik02IDIyYTIgMiAwIDAgMS0yLTJWNGEyIDIgMCAwIDEgMi0yaDhhMi40IDIuNCAwIDAgMSAxLjcwNC43MDZsMy41ODggMy41ODhBMi40IDIuNCAwIDAgMSAyMCA4djEyYTIgMiAwIDAgMS0yIDJ6Ii8+PHBhdGggZD0iTTE0IDJ2NWExIDEgMCAwIDAgMSAxaDUiLz48cGF0aCBkPSJNMTAgOUg4Ii8+PHBhdGggZD0iTTE2IDEzSDgiLz48cGF0aCBkPSJNMTYgMTdIOCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-deliver-doc-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-deliver-doc-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-edit-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-edit-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMS4xNzQgNi44MTJhMSAxIDAgMCAwLTMuOTg2LTMuOTg3TDMuODQyIDE2LjE3NGEyIDIgMCAwIDAtLjUuODNsLTEuMzIxIDQuMzUyYS41LjUgMCAwIDAgLjYyMy42MjJsNC4zNTMtMS4zMmEyIDIgMCAwIDAgLjgzLS40OTd6Ii8+PHBhdGggZD0ibTE1IDUgNCA0Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-edit-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-edit-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-think-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-think-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAxOFY1Ii8+PHBhdGggZD0iTTE1IDEzYTQuMTcgNC4xNyAwIDAgMS0zLTQgNC4xNyA0LjE3IDAgMCAxLTMgNCIvPjxwYXRoIGQ9Ik0xNy41OTggNi41QTMgMyAwIDEgMCAxMiA1YTMgMyAwIDEgMC01LjU5OCAxLjUiLz48cGF0aCBkPSJNMTcuOTk3IDUuMTI1YTQgNCAwIDAgMSAyLjUyNiA1Ljc3Ii8+PHBhdGggZD0iTTE4IDE4YTQgNCAwIDAgMCAyLTcuNDY0Ii8+PHBhdGggZD0iTTE5Ljk2NyAxNy40ODNBNCA0IDAgMSAxIDEyIDE4YTQgNCAwIDEgMS03Ljk2Ny0uNTE3Ii8+PHBhdGggZD0iTTYgMThhNCA0IDAgMCAxLTItNy40NjQiLz48cGF0aCBkPSJNNi4wMDMgNS4xMjVhNCA0IDAgMCAwLTIuNTI2IDUuNzciLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-think-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-think-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-agent-preset-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-agent-preset-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiA4VjRIOCIvPjxyZWN0IHdpZHRoPSIxNiIgaGVpZ2h0PSIxMiIgeD0iNCIgeT0iOCIgcng9IjIiLz48cGF0aCBkPSJNMiAxNGgyIi8+PHBhdGggZD0iTTIwIDE0aDIiLz48cGF0aCBkPSJNMTUgMTN2MiIvPjxwYXRoIGQ9Ik05IDEzdjIiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-agent-preset-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-agent-preset-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-browse-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-browse-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHg9IjIiIHk9IjQiIHdpZHRoPSIyMCIgaGVpZ2h0PSIxNiIgcng9IjIiLz48cGF0aCBkPSJNMTAgNHY0Ii8+PHBhdGggZD0iTTIgOGgyMCIvPjxwYXRoIGQ9Ik02IDR2NCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-browse-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-browse-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-link-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-link-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMCAxM2E1IDUgMCAwIDAgNy41NC41NGwzLTNhNSA1IDAgMCAwLTcuMDctNy4wN2wtMS43MiAxLjcxIi8+PHBhdGggZD0iTTE0IDExYTUgNSAwIDAgMC03LjU0LS41NGwtMyAzYTUgNSAwIDAgMCA3LjA3IDcuMDdsMS43MS0xLjcxIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-link-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-link-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-right-up-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-right-up-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik03IDdoMTB2MTAiLz48cGF0aCBkPSJNNyAxNyAxNyA3Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-right-up-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-right-up-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-enhance-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-enhance-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMS4wMTcgMi44MTRhMSAxIDAgMCAxIDEuOTY2IDBsMS4wNTEgNS41NThhMiAyIDAgMCAwIDEuNTk0IDEuNTk0bDUuNTU4IDEuMDUxYTEgMSAwIDAgMSAwIDEuOTY2bC01LjU1OCAxLjA1MWEyIDIgMCAwIDAtMS41OTQgMS41OTRsLTEuMDUxIDUuNTU4YTEgMSAwIDAgMS0xLjk2NiAwbC0xLjA1MS01LjU1OGEyIDIgMCAwIDAtMS41OTQtMS41OTRsLTUuNTU4LTEuMDUxYTEgMSAwIDAgMSAwLTEuOTY2bDUuNTU4LTEuMDUxYTIgMiAwIDAgMCAxLjU5NC0xLjU5NHoiLz48cGF0aCBkPSJNMjAgMnY0Ii8+PHBhdGggZD0iTTIyIDRoLTQiLz48Y2lyY2xlIGN4PSI0IiBjeT0iMjAiIHI9IjIiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-enhance-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-enhance-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-trash-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-trash-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMCAxMXY2Ii8+PHBhdGggZD0iTTE0IDExdjYiLz48cGF0aCBkPSJNMTkgNnYxNGEyIDIgMCAwIDEtMiAySDdhMiAyIDAgMCAxLTItMlY2Ii8+PHBhdGggZD0iTTMgNmgxOCIvPjxwYXRoIGQ9Ik04IDZWNGEyIDIgMCAwIDEgMi0yaDRhMiAyIDAgMCAxIDIgMnYyIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-trash-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-trash-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PGxpbmUgeDE9IjEyIiB4Mj0iMTIiIHkxPSI4IiB5Mj0iMTIiLz48bGluZSB4MT0iMTIiIHgyPSIxMi4wMSIgeTE9IjE2IiB5Mj0iMTYiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48cGF0aCBkPSJtOSAxMiAyIDIgNC00IiBmaWxsPSJibGFjayIgc3Ryb2tlPSJub25lIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PHBhdGggZD0ibTkgMTIgMiAyIDQtNCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-triangle-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-triangle-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0yMS43MyAxOC04LTE0YTIgMiAwIDAgMC0zLjQ4IDBsLTggMTRBMiAyIDAgMCAwIDQgMjFoMTZhMiAyIDAgMCAwIDEuNzMtMyIvPjxwYXRoIGQ9Ik0xMiA5djQiLz48cGF0aCBkPSJNMTIgMTdoLjAxIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-triangle-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-triangle-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-user-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-user-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xOSAyMXYtMmE0IDQgMCAwIDAtNC00SDlhNCA0IDAgMCAwLTQgNHYyIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSI3IiByPSI0Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-user-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-user-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-users-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-users-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNiAyMXYtMmE0IDQgMCAwIDAtNC00SDZhNCA0IDAgMCAwLTQgNHYyIi8+PHBhdGggZD0iTTE2IDMuMTI4YTQgNCAwIDAgMSAwIDcuNzQ0Ii8+PHBhdGggZD0iTTIyIDIxdi0yYTQgNCAwIDAgMC0zLTMuODciLz48Y2lyY2xlIGN4PSI5IiBjeT0iNyIgcj0iNCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-users-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-users-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paper-plane-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paper-plane-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAyIDQgMjJsOC00IDggNFoiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paper-plane-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paper-plane-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-stop-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-stop-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHJlY3Qgd2lkdGg9IjE4IiBoZWlnaHQ9IjE4IiB4PSIzIiB5PSIzIiByeD0iMiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-stop-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-stop-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paperclip-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paperclip-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNiA2LTguNDE0IDguNTg2YTIgMiAwIDAgMCAyLjgyOSAyLjgyOWw4LjQxNC04LjU4NmE0IDQgMCAxIDAtNS42NTctNS42NTdsLTguMzc5IDguNTUxYTYgNiAwIDEgMCA4LjQ4NSA4LjQ4NWw4LjM3OS04LjU1MSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paperclip-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paperclip-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-loading-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-loading-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMiAxMmExIDEgMCAwIDEtMTAgMCAxIDEgMCAwIDAtMTAgMCIvPjxwYXRoIGQ9Ik03IDIwLjdhMSAxIDAgMSAxIDUtOC43IDEgMSAwIDEgMCA1LTguNiIvPjxwYXRoIGQ9Ik03IDMuM2ExIDEgMCAxIDEgNSA4LjYgMSAxIDAgMSAwIDUgOC42Ii8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-loading-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-loading-outline-medium"] > use { display: none; }
/* 会话列表行首的运行中加载：宿主 StateDot 是纯 CSS 圆环（span[data-state="ongoing"]，
   无 data-icon，图标映射够不着）。风车 mask 罩在转子上、随宿主 1.5s 旋转动画一起转，
   轨道与两端呼吸弧片藏掉。只放行会话行（data-row-key="session:"），终端块等其他
   StateDot 保持原样。 */
html[data-dsh-wb-icons="on"] [data-row-key^="session:"] span[data-state="ongoing"] > span:first-child,
html[data-dsh-wb-icons="on"] [data-row-key^="session:"] span[data-state="ongoing"] > span:last-child > span { display: none; }
html[data-dsh-wb-icons="on"] [data-row-key^="session:"] span[data-state="ongoing"] > span:last-child { background-color: var(--wb-control-on, var(--wb-pets-fallback-control-on)); -webkit-mask: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMiAxMmExIDEgMCAwIDEtMTAgMCAxIDEgMCAwIDAtMTAgMCIvPjxwYXRoIGQ9Ik03IDIwLjdhMSAxIDAgMSAxIDUtOC43IDEgMSAwIDEgMCA1LTguNiIvPjxwYXRoIGQ9Ik03IDMuM2ExIDEgMCAxIDEgNSA4LjYgMSAxIDAgMSAwIDUgOC42Ii8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48L3N2Zz4=") center / contain no-repeat; mask: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMiAxMmExIDEgMCAwIDEtMTAgMCAxIDEgMCAwIDAtMTAgMCIvPjxwYXRoIGQ9Ik03IDIwLjdhMSAxIDAgMSAxIDUtOC43IDEgMSAwIDEgMCA1LTguNiIvPjxwYXRoIGQ9Ik03IDMuM2ExIDEgMCAxIDEgNSA4LjYgMSAxIDAgMSAwIDUgOC42Ii8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48L3N2Zz4=") center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-download-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-download-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAxNVYzIi8+PHBhdGggZD0iTTIxIDE1djRhMiAyIDAgMCAxLTIgMkg1YTIgMiAwIDAgMS0yLTJ2LTQiLz48cGF0aCBkPSJtNyAxMCA1IDUgNS01Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-download-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-download-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-upload-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-upload-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAzdjEyIi8+PHBhdGggZD0ibTE3IDgtNS01LTUgNSIvPjxwYXRoIGQ9Ik0yMSAxNXY0YTIgMiAwIDAgMS0yIDJINWEyIDIgMCAwIDEtMi0ydi00Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-upload-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-upload-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-play-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-play-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik01IDVhMiAyIDAgMCAxIDMuMDA4LTEuNzI4bDExLjk5NyA2Ljk5OGEyIDIgMCAwIDEgLjAwMyAzLjQ1OGwtMTIgN0EyIDIgMCAwIDEgNSAxOXoiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-play-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-play-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pause-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pause-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHg9IjE0IiB5PSIzIiB3aWR0aD0iNSIgaGVpZ2h0PSIxOCIgcng9IjEiLz48cmVjdCB4PSI1IiB5PSIzIiB3aWR0aD0iNSIgaGVpZ2h0PSIxOCIgcng9IjEiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pause-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pause-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-fullscreen-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-fullscreen-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik04IDNINWEyIDIgMCAwIDAtMiAydjMiLz48cGF0aCBkPSJNMjEgOFY1YTIgMiAwIDAgMC0yLTJoLTMiLz48cGF0aCBkPSJNMyAxNnYzYTIgMiAwIDAgMCAyIDJoMyIvPjxwYXRoIGQ9Ik0xNiAyMWgzYTIgMiAwIDAgMCAyLTJ2LTMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-fullscreen-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-fullscreen-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-code-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-code-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNiAxOCA2LTYtNi02Ii8+PHBhdGggZD0ibTggNi02IDYgNiA2Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-code-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-code-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-cordis-plugin-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-cordis-plugin-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNS4zOSA0LjM5YTEgMSAwIDAgMCAxLjY4LS40NzQgMi41IDIuNSAwIDEgMSAzLjAxNCAzLjAxNSAxIDEgMCAwIDAtLjQ3NCAxLjY4bDEuNjgzIDEuNjgyYTIuNDE0IDIuNDE0IDAgMCAxIDAgMy40MTRMMTkuNjEgMTUuMzlhMSAxIDAgMCAxLTEuNjgtLjQ3NCAyLjUgMi41IDAgMSAwLTMuMDE0IDMuMDE1IDEgMSAwIDAgMSAuNDc0IDEuNjhsLTEuNjgzIDEuNjgyYTIuNDE0IDIuNDE0IDAgMCAxLTMuNDE0IDBMOC42MSAxOS42MWExIDEgMCAwIDAtMS42OC40NzQgMi41IDIuNSAwIDEgMS0zLjAxNC0zLjAxNSAxIDEgMCAwIDAgLjQ3NC0xLjY4bC0xLjY4My0xLjY4MmEyLjQxNCAyLjQxNCAwIDAgMSAwLTMuNDE0TDQuMzkgOC42MWExIDEgMCAwIDEgMS42OC40NzQgMi41IDIuNSAwIDEgMCAzLjAxNC0zLjAxNSAxIDEgMCAwIDEtLjQ3NC0xLjY4bDEuNjgzLTEuNjgyYTIuNDE0IDIuNDE0IDAgMCAxIDMuNDE0IDB6Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-cordis-plugin-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-cordis-plugin-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-api-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-api-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xOCAxNi45OGgtNS45OWMtMS4xIDAtMS45NS45NC0yLjQ4IDEuOUE0IDQgMCAwIDEgMiAxN2MuMDEtLjcuMi0xLjQuNTctMiIvPjxwYXRoIGQ9Im02IDE3IDMuMTMtNS43OGMuNTMtLjk3LjEtMi4xOC0uNS0zLjFhNCA0IDAgMSAxIDYuODktNC4wNiIvPjxwYXRoIGQ9Im0xMiA2IDMuMTMgNS43M0MxNS42NiAxMi43IDE2LjkgMTMgMTggMTNhNCA0IDAgMCAxIDAgOCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-api-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-api-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-personalization-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-personalization-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMCA1SDMiLz48cGF0aCBkPSJNMTIgMTlIMyIvPjxwYXRoIGQ9Ik0xNCAzdjQiLz48cGF0aCBkPSJNMTYgMTd2NCIvPjxwYXRoIGQ9Ik0yMSAxMmgtOSIvPjxwYXRoIGQ9Ik0yMSAxOWgtNSIvPjxwYXRoIGQ9Ik0yMSA1aC03Ii8+PHBhdGggZD0iTTggMTB2NCIvPjxwYXRoIGQ9Ik04IDEySDMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-personalization-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-personalization-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-project-add-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-project-add-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAxMHY2Ii8+PHBhdGggZD0iTTkgMTNoNiIvPjxwYXRoIGQ9Ik0yMCAyMGEyIDIgMCAwIDAgMi0yVjhhMiAyIDAgMCAwLTItMmgtNy45YTIgMiAwIDAgMS0xLjY5LS45TDkuNiAzLjlBMiAyIDAgMCAwIDcuOTMgM0g0YTIgMiAwIDAgMC0yIDJ2MTNhMiAyIDAgMCAwIDIgMloiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-project-add-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-project-add-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im02IDE0IDEuNS0yLjlBMiAyIDAgMCAxIDkuMjQgMTBIMjBhMiAyIDAgMCAxIDEuOTQgMi41bC0xLjU0IDZhMiAyIDAgMCAxLTEuOTUgMS41SDRhMiAyIDAgMCAxLTItMlY1YTIgMiAwIDAgMSAyLTJoMy45YTIgMiAwIDAgMSAxLjY5LjlsLjgxIDEuMmEyIDIgMCAwIDAgMS42Ny45SDE4YTIgMiAwIDAgMSAyIDJ2MiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im02IDE0IDEuNS0yLjlBMiAyIDAgMCAxIDkuMjQgMTBIMjBhMiAyIDAgMCAxIDEuOTQgMi41bC0xLjU0IDZhMiAyIDAgMCAxLTEuOTUgMS41SDRhMiAyIDAgMCAxLTItMlY1YTIgMiAwIDAgMSAyLTJoMy45YTIgMiAwIDAgMSAxLjY5LjlsLjgxIDEuMmEyIDIgMCAwIDAgMS42Ny45SDE4YTIgMiAwIDAgMSAyIDJ2MiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-close-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-close-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMCAyMGEyIDIgMCAwIDAgMi0yVjhhMiAyIDAgMCAwLTItMmgtNy45YTIgMiAwIDAgMS0xLjY5LS45TDkuNiAzLjlBMiAyIDAgMCAwIDcuOTMgM0g0YTIgMiAwIDAgMC0yIDJ2MTNhMiAyIDAgMCAwIDIgMloiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-close-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-close-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-light-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-light-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjQiLz48cGF0aCBkPSJNMTIgMnYyIi8+PHBhdGggZD0iTTEyIDIwdjIiLz48cGF0aCBkPSJtNC45MyA0LjkzIDEuNDEgMS40MSIvPjxwYXRoIGQ9Im0xNy42NiAxNy42NiAxLjQxIDEuNDEiLz48cGF0aCBkPSJNMiAxMmgyIi8+PHBhdGggZD0iTTIwIDEyaDIiLz48cGF0aCBkPSJtNi4zNCAxNy42Ni0xLjQxIDEuNDEiLz48cGF0aCBkPSJtMTkuMDcgNC45My0xLjQxIDEuNDEiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-light-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-light-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dark-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dark-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMC45ODUgMTIuNDg2YTkgOSAwIDEgMS05LjQ3My05LjQ3MmMuNDA1LS4wMjIuNjE3LjQ2LjQwMi44MDNhNiA2IDAgMCAwIDguMjY4IDguMjY4Yy4zNDQtLjIxNS44MjUtLjAwNC44MDMuNDAxIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dark-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dark-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-followsystem-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-followsystem-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSIxNCIgeD0iMiIgeT0iMyIgcng9IjIiLz48bGluZSB4MT0iOCIgeDI9IjE2IiB5MT0iMjEiIHkyPSIyMSIvPjxsaW5lIHgxPSIxMiIgeDI9IjEyIiB5MT0iMTciIHkyPSIyMSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-followsystem-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-followsystem-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-data-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-data-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxsaW5lIHgxPSIyMiIgeDI9IjIiIHkxPSIxMiIgeTI9IjEyIi8+PHBhdGggZD0iTTUuNDUgNS4xMSAyIDEydjZhMiAyIDAgMCAwIDIgMmgxNmEyIDIgMCAwIDAgMi0ydi02bC0zLjQ1LTYuODlBMiAyIDAgMCAwIDE2Ljc2IDRINy4yNGEyIDIgMCAwIDAtMS43OSAxLjExeiIvPjxsaW5lIHgxPSI2IiB4Mj0iNi4wMSIgeTE9IjE2IiB5Mj0iMTYiLz48bGluZSB4MT0iMTAiIHgyPSIxMC4wMSIgeTE9IjE2IiB5Mj0iMTYiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-data-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-data-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-database-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-database-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxlbGxpcHNlIGN4PSIxMiIgY3k9IjUiIHJ4PSI5IiByeT0iMyIvPjxwYXRoIGQ9Ik0zIDVWMTlBOSAzIDAgMCAwIDIxIDE5VjUiLz48cGF0aCBkPSJNMyAxMkE5IDMgMCAwIDAgMjEgMTIiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-database-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-database-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-clock-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-clock-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiA2djZsNCAyIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-clock-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-clock-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-alarm-clock-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-alarm-clock-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTMiIHI9IjgiLz48cGF0aCBkPSJNMTIgOXY0bDIgMiIvPjxwYXRoIGQ9Ik01IDMgMiA2Ii8+PHBhdGggZD0ibTIyIDYtMy0zIi8+PHBhdGggZD0iTTYuMzggMTguNyA0IDIxIi8+PHBhdGggZD0iTTE3LjY0IDE4LjY3IDIwIDIxIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-alarm-clock-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-alarm-clock-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-gauge-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-gauge-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xMiAxNCA0LTQiLz48cGF0aCBkPSJNMy4zNCAxOWExMCAxMCAwIDEgMSAxNy4zMiAwIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-gauge-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-gauge-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-send-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-send-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAyIDQgMjJsOC00IDggNFoiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-send-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-send-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-queue-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-queue-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMSA1aDEwIi8+PHBhdGggZD0iTTExIDEyaDEwIi8+PHBhdGggZD0iTTExIDE5aDEwIi8+PHBhdGggZD0iTTQgNGgxdjUiLz48cGF0aCBkPSJNNCA5aDIiLz48cGF0aCBkPSJNNi41IDIwSDMuNGMwLTEgMi42LTEuOTI1IDIuNi0zLjVhMS41IDEuNSAwIDAgMC0yLjYtMS4wMiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-queue-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-queue-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-checklist-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-checklist-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMyA1aDgiLz48cGF0aCBkPSJNMTMgMTJoOCIvPjxwYXRoIGQ9Ik0xMyAxOWg4Ii8+PHBhdGggZD0ibTMgMTcgMiAyIDQtNCIvPjxwYXRoIGQ9Im0zIDcgMiAyIDQtNCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-checklist-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-checklist-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-list-pen-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-list-pen-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMy40IDJINmEyIDIgMCAwIDAtMiAydjE2YTIgMiAwIDAgMCAyIDJoMTJhMiAyIDAgMCAwIDItMnYtNy40Ii8+PHBhdGggZD0iTTIgNmg0Ii8+PHBhdGggZD0iTTIgMTBoNCIvPjxwYXRoIGQ9Ik0yIDE0aDQiLz48cGF0aCBkPSJNMiAxOGg0Ii8+PHBhdGggZD0iTTIxLjM3OCA1LjYyNmExIDEgMCAxIDAtMy4wMDQtMy4wMDRsLTUuMDEgNS4wMTJhMiAyIDAgMCAwLS41MDYuODU0bC0uODM3IDIuODdhLjUuNSAwIDAgMCAuNjIuNjJsMi44Ny0uODM3YTIgMiAwIDAgMCAuODU0LS41MDZ6Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-list-pen-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-list-pen-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-goal-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-goal-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iNiIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjIiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-goal-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-goal-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-inspect-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-inspect-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0zIDdWNWEyIDIgMCAwIDEgMi0yaDIiLz48cGF0aCBkPSJNMTcgM2gyYTIgMiAwIDAgMSAyIDJ2MiIvPjxwYXRoIGQ9Ik0yMSAxN3YyYTIgMiAwIDAgMS0yIDJoLTIiLz48cGF0aCBkPSJNNyAyMUg1YTIgMiAwIDAgMS0yLTJ2LTIiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIzIi8+PHBhdGggZD0ibTE2IDE2LTEuOS0xLjkiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-inspect-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-inspect-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-skill-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-skill-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik04LjMgMTBhLjcuNyAwIDAgMS0uNjI2LTEuMDc5TDExLjQgM2EuNy43IDAgMCAxIDEuMTk4LS4wNDNMMTYuMyA4LjlhLjcuNyAwIDAgMS0uNTcyIDEuMVoiLz48cmVjdCB4PSIzIiB5PSIxNCIgd2lkdGg9IjciIGhlaWdodD0iNyIgcng9IjEiLz48Y2lyY2xlIGN4PSIxNy41IiBjeT0iMTcuNSIgcj0iMy41Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-skill-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-skill-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-question-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-question-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PHBhdGggZD0iTTkuMDkgOWEzIDMgMCAwIDEgNS44MyAxYzAgMi0zIDMtMyAzIi8+PHBhdGggZD0iTTEyIDE3aC4wMSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-question-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-question-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-info-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-info-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PHBhdGggZD0iTTEyIDE2di00Ii8+PHBhdGggZD0iTTEyIDhoLjAxIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-info-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-info-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plugin-pinwheel-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plugin-pinwheel-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNS4zOSA0LjM5YTEgMSAwIDAgMCAxLjY4LS40NzQgMi41IDIuNSAwIDEgMSAzLjAxNCAzLjAxNSAxIDEgMCAwIDAtLjQ3NCAxLjY4bDEuNjgzIDEuNjgyYTIuNDE0IDIuNDE0IDAgMCAxIDAgMy40MTRMMTkuNjEgMTUuMzlhMSAxIDAgMCAxLTEuNjgtLjQ3NCAyLjUgMi41IDAgMSAwLTMuMDE0IDMuMDE1IDEgMSAwIDAgMSAuNDc0IDEuNjhsLTEuNjgzIDEuNjgyYTIuNDE0IDIuNDE0IDAgMCAxLTMuNDE0IDBMOC42MSAxOS42MWExIDEgMCAwIDAtMS42OC40NzQgMi41IDIuNSAwIDEgMS0zLjAxNC0zLjAxNSAxIDEgMCAwIDAgLjQ3NC0xLjY4bC0xLjY4My0xLjY4MmEyLjQxNCAyLjQxNCAwIDAgMSAwLTMuNDE0TDQuMzkgOC42MWExIDEgMCAwIDEgMS42OC40NzQgMi41IDIuNSAwIDEgMCAzLjAxNC0zLjAxNSAxIDEgMCAwIDEtLjQ3NC0xLjY4bDEuNjgzLTEuNjgyYTIuNDE0IDIuNDE0IDAgMCAxIDMuNDE0IDB6Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plugin-pinwheel-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plugin-pinwheel-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSI1IiB4PSIyIiB5PSIzIiByeD0iMSIvPjxwYXRoIGQ9Ik00IDh2MTFhMiAyIDAgMCAwIDIgMmgxMmEyIDIgMCAwIDAgMi0yVjgiLz48cGF0aCBkPSJNMTAgMTJoNCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-unarchive-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-unarchive-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSI1IiB4PSIyIiB5PSIzIiByeD0iMSIvPjxwYXRoIGQ9Ik00IDh2MTFhMiAyIDAgMCAwIDIgMmgyIi8+PHBhdGggZD0iTTIwIDh2MTFhMiAyIDAgMCAxLTIgMmgtMiIvPjxwYXRoIGQ9Im05IDE1IDMtMyAzIDMiLz48cGF0aCBkPSJNMTIgMTJ2OSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-unarchive-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-unarchive-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-off-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-off-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSI1IiB4PSIyIiB5PSIzIiByeD0iMSIvPjxwYXRoIGQ9Ik00IDh2MTFhMiAyIDAgMCAwIDIgMmgxMmEyIDIgMCAwIDAgMi0yVjgiLz48cGF0aCBkPSJtOS41IDE3IDUtNSIvPjxwYXRoIGQ9Im05LjUgMTIgNSA1Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-off-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-off-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-check-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-check-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSI1IiB4PSIyIiB5PSIzIiByeD0iMSIvPjxwYXRoIGQ9Ik00IDh2MTFhMiAyIDAgMCAwIDIgMmgxMmEyIDIgMCAwIDAgMi0yVjgiLz48cGF0aCBkPSJNMTAgMTJoNCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-check-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-check-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-lines-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-lines-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNiAxNi0zIDMgMyAzIi8+PHBhdGggZD0iTTMgMTJoMTQuNWExIDEgMCAwIDEgMCA3SDEzIi8+PHBhdGggZD0iTTMgMTloNiIvPjxwYXRoIGQ9Ik0zIDVoMTgiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-lines-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-lines-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-nowrap-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-nowrap-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNiAxNi0zIDMgMyAzIi8+PHBhdGggZD0iTTMgMTJoMTQuNWExIDEgMCAwIDEgMCA3SDEzIi8+PHBhdGggZD0iTTMgMTloNiIvPjxwYXRoIGQ9Ik0zIDVoMTgiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-nowrap-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-nowrap-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNiAxNi0zIDMgMyAzIi8+PHBhdGggZD0iTTMgMTJoMTQuNWExIDEgMCAwIDEgMCA3SDEzIi8+PHBhdGggZD0iTTMgMTloNiIvPjxwYXRoIGQ9Ik0zIDVoMTgiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compare-split-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compare-split-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgeD0iMyIgeT0iMyIgcng9IjIiLz48cGF0aCBkPSJNMTIgM3YxOCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compare-split-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compare-split-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plan-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plan-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMCA2aDgiLz48cGF0aCBkPSJNMTIgMTZoNiIvPjxwYXRoIGQ9Ik0zIDN2MTZhMiAyIDAgMCAwIDIgMmgxNiIvPjxwYXRoIGQ9Ik04IDExaDciLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plan-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plan-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compact-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compact-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNSAxNSA2IDZtLTYtNnY0LjhtMC00LjhoNC44Ii8+PHBhdGggZD0iTTkgMTkuOFYxNW0wIDBINC4yTTkgMTVsLTYgNiIvPjxwYXRoIGQ9Ik0xNSA0LjJWOW0wIDBoNC44TTE1IDlsNi02Ii8+PHBhdGggZD0iTTkgNC4yVjltMCAwSDQuMk05IDkgMyAzIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compact-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compact-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-shield-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-shield-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMCAxM2MwIDUtMy41IDcuNS03LjY2IDguOTVhMSAxIDAgMCAxLS42Ny0uMDFDNy41IDIwLjUgNCAxOCA0IDEzVjZhMSAxIDAgMCAxIDEtMWMyIDAgNC41LTEuMiA2LjI0LTIuNzJhMS4xNyAxLjE3IDAgMCAxIDEuNTIgMEMxNC41MSAzLjgxIDE3IDUgMTkgNWExIDEgMCAwIDEgMSAxeiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-shield-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-shield-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAxN3Y1Ii8+PHBhdGggZD0iTTkgMTAuNzZhMiAyIDAgMCAxLTEuMTEgMS43OWwtMS43OC45QTIgMiAwIDAgMCA1IDE1LjI0VjE2YTEgMSAwIDAgMCAxIDFoMTJhMSAxIDAgMCAwIDEtMXYtLjc2YTIgMiAwIDAgMC0xLjExLTEuNzlsLTEuNzgtLjlBMiAyIDAgMCAxIDE1IDEwLjc2VjdhMSAxIDAgMCAxIDEtMSAyIDIgMCAwIDAgMC00SDhhMiAyIDAgMCAwIDAgNCAxIDEgMCAwIDEgMSAxeiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTEyIDE3djUiIGZpbGw9ImJsYWNrIiBzdHJva2U9Im5vbmUiLz48cGF0aCBkPSJNOSAxMC43NmEyIDIgMCAwIDEtMS4xMSAxLjc5bC0xLjc4LjlBMiAyIDAgMCAwIDUgMTUuMjRWMTZhMSAxIDAgMCAwIDEgMWgxMmExIDEgMCAwIDAgMS0xdi0uNzZhMiAyIDAgMCAwLTEuMTEtMS43OWwtMS43OC0uOUEyIDIgMCAwIDEgMTUgMTAuNzZWN2ExIDEgMCAwIDEgMS0xIDIgMiAwIDAgMCAwLTRIOGEyIDIgMCAwIDAgMCA0IDEgMSAwIDAgMSAxIDF6IiBmaWxsPSJibGFjayIgc3Ryb2tlPSJub25lIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-flat-list-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-flat-list-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0zIDVoLjAxIi8+PHBhdGggZD0iTTMgMTJoLjAxIi8+PHBhdGggZD0iTTMgMTloLjAxIi8+PHBhdGggZD0iTTggNWgxMyIvPjxwYXRoIGQ9Ik04IDEyaDEzIi8+PHBhdGggZD0iTTggMTloMTMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-flat-list-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-flat-list-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-workspace-tree-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-workspace-tree-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik04IDVoMTMiLz48cGF0aCBkPSJNMTMgMTJoOCIvPjxwYXRoIGQ9Ik0xMyAxOWg4Ii8+PHBhdGggZD0iTTMgMTBhMiAyIDAgMCAwIDIgMmgzIi8+PHBhdGggZD0iTTMgNXYxMmEyIDIgMCAwIDAgMiAyaDMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-workspace-tree-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-workspace-tree-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevrons-up-down-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevrons-up-down-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im03IDE1IDUgNSA1LTUiLz48cGF0aCBkPSJtNyA5IDUtNSA1IDUiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevrons-up-down-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevrons-up-down-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-drag-handle-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-drag-handle-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjkiIGN5PSIxMiIgcj0iMSIvPjxjaXJjbGUgY3g9IjkiIGN5PSI1IiByPSIxIi8+PGNpcmNsZSBjeD0iOSIgY3k9IjE5IiByPSIxIi8+PGNpcmNsZSBjeD0iMTUiIGN5PSIxMiIgcj0iMSIvPjxjaXJjbGUgY3g9IjE1IiBjeT0iNSIgcj0iMSIvPjxjaXJjbGUgY3g9IjE1IiBjeT0iMTkiIHI9IjEiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-drag-handle-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-drag-handle-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-sliders-two-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-sliders-two-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMCA1SDMiLz48cGF0aCBkPSJNMTIgMTlIMyIvPjxwYXRoIGQ9Ik0xNCAzdjQiLz48cGF0aCBkPSJNMTYgMTd2NCIvPjxwYXRoIGQ9Ik0yMSAxMmgtOSIvPjxwYXRoIGQ9Ik0yMSAxOWgtNSIvPjxwYXRoIGQ9Ik0yMSA1aC03Ii8+PHBhdGggZD0iTTggMTB2NCIvPjxwYXRoIGQ9Ik04IDEySDMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-sliders-two-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-sliders-two-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-microphone-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-microphone-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAxOXYzIi8+PHBhdGggZD0iTTE5IDEwdjJhNyA3IDAgMCAxLTE0IDB2LTIiLz48cmVjdCB4PSI5IiB5PSIyIiB3aWR0aD0iNiIgaGVpZ2h0PSIxMyIgcng9IjMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-microphone-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-microphone-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSI3IiBoZWlnaHQ9IjciIHg9IjMiIHk9IjMiIHJ4PSIxIi8+PHJlY3Qgd2lkdGg9IjciIGhlaWdodD0iNyIgeD0iMTQiIHk9IjMiIHJ4PSIxIi8+PHJlY3Qgd2lkdGg9IjciIGhlaWdodD0iNyIgeD0iMTQiIHk9IjE0IiByeD0iMSIvPjxyZWN0IHdpZHRoPSI3IiBoZWlnaHQ9IjciIHg9IjMiIHk9IjE0IiByeD0iMSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-compact-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-compact-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSI3IiBoZWlnaHQ9IjciIHg9IjMiIHk9IjMiIHJ4PSIxIi8+PHJlY3Qgd2lkdGg9IjciIGhlaWdodD0iNyIgeD0iMTQiIHk9IjMiIHJ4PSIxIi8+PHJlY3Qgd2lkdGg9IjciIGhlaWdodD0iNyIgeD0iMTQiIHk9IjE0IiByeD0iMSIvPjxyZWN0IHdpZHRoPSI3IiBoZWlnaHQ9IjciIHg9IjMiIHk9IjE0IiByeD0iMSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-compact-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-compact-outline-medium"] > use { display: none; }

/* ============ 35. 弹层菜单 / 消息操作条 / 代码块工具条 ============
   菜单壳（共享 Menu 模块）与消息操作条都已吃 --dsw-alias-* 令牌，
   这里只补 WorkBuddy 的形状：12px 圆角浮层、8px 圆角行、圆形操作钮、
   扁平代码头。散列类名漂移时本段是 no-op，不会错位。 */
html[data-dsh-wb] :is([class*="_list_70kcw_"], [class*="_submenu_70kcw_"]) {
  border-radius: 12px;
  padding: 6px;
}
html[data-dsh-wb] :is([class*="_item_70kcw_"], [class*="_denseList_70kcw_"] > *) {
  border-radius: 8px;
}
/* 消息操作条：WB ghost 圆钮（24px → 26px 圆，悬停淡灰底由令牌接管） */
html[data-dsh-wb] [class*="_actions_"] > button {
  width: 26px;
  height: 26px;
  border-radius: 50%;
}
/* 代码块工具条：扁平头（与代码块同底）、小号灰字、悬停浅灰圆角 */
html[data-dsh-wb] [data-code-block-banner] {
  background-color: var(--dsw-alias-markdown-code-block);
  border-bottom: .5px solid var(--dsw-alias-border-l1);
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary);
}
html[data-dsh-wb] [data-code-block-banner] button {
  border-radius: 6px;
  padding: 2px 6px;
  color: var(--dsw-alias-label-secondary);
}
html[data-dsh-wb] [data-code-block-banner] button:hover {
  background-color: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

/* ============ 37. 设置页分类页签 ============ */
.dsh-wb-settings-tabs {
  display: flex;
  flex: none;
  gap: 20px;
  margin-top: 14px;
  overflow-x: auto;
  border-bottom: .5px solid var(--dsw-alias-border-l2);
  scrollbar-width: none;
}
.dsh-wb-settings-tabs::-webkit-scrollbar { display: none; }
.dsh-wb-settings-tabs > button {
  flex: none;
  margin: 0;
  padding: 8px 2px 10px;
  border: 0;
  border-bottom: 2px solid transparent;
  border-radius: 0;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-wb-settings-tabs > button:hover { color: var(--dsw-alias-label-primary); }
.dsh-wb-settings-tabs > button[aria-selected="true"] {
  border-bottom-color: var(--wb-control-on);
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-settings-tabs > button:focus-visible {
  outline: 2px solid var(--wb-control-on);
  outline-offset: -2px;
}
.dsh-wb-settings-page {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding-top: 4px;
}
.dsh-wb-settings-page[hidden] { display: none; }

/* ============ 38. 拖拽分隔线主题化 ============
   宿主两处拖拽把手：
   - 侧栏/右栏把手 .mP3x-q_handle[data-side]：8px 隐形 grip，本无可视线。
     这里 hover/拖拽时补一条 2px 主题色细线，中间亮、向上下两端渐隐。
     类名是宿主 CSS module 哈希，宿主更新后漂移会静默回落原样（无害）。
   - 会话区左右把手 [data-width-handle]：宿主自带 2px 线（跟随指针 Y 渐显），
     只把灰色换成交互色，中心亮、两侧渐隐。
   属性只跟主题总开关，见 applyDividerGate。 */
html[data-dsh-wb-divider="on"] .mP3x-q_handle::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 3px;
  width: 2px;
  border-radius: 2px;
  background: linear-gradient(to bottom,
    transparent 0%,
    color-mix(in srgb, var(--wb-control-on, #00c29a) 75%, transparent) 42%,
    var(--wb-control-on, #00c29a) 50%,
    color-mix(in srgb, var(--wb-control-on, #00c29a) 75%, transparent) 58%,
    transparent 100%);
  opacity: 0;
  transition: opacity .15s ease;
  pointer-events: none;
}
html[data-dsh-wb-divider="on"] .mP3x-q_handle[data-dragging]::after { opacity: 1; }
@media (hover: hover) {
  html[data-dsh-wb-divider="on"] .mP3x-q_handle:hover::after { opacity: 1; }
}
html[data-dsh-wb-divider="on"] [data-width-handle]::after {
  background: linear-gradient(to bottom,
    transparent calc(var(--dsh-width-handle-pointer-y, 50%) - 44px),
    color-mix(in srgb, var(--wb-control-on, #00c29a) 55%, transparent) calc(var(--dsh-width-handle-pointer-y, 50%) - 14px),
    var(--wb-control-on, #00c29a) var(--dsh-width-handle-pointer-y, 50%),
    color-mix(in srgb, var(--wb-control-on, #00c29a) 55%, transparent) calc(var(--dsh-width-handle-pointer-y, 50%) + 14px),
    transparent calc(var(--dsh-width-handle-pointer-y, 50%) + 44px));
}

/* ============ 39. 思考文案接管 ============
   思考中状态行 div[data-chat-running] 的 TextShimmer（span[data-shimmer]）是
   底层+流光装饰层双层文字，React 每秒重渲染，直接改文字会互相拉扯出重影。
   这里把宿主文字整体藏掉（font-size:0），::after 用 --wb-think-line（JS 1s 写入，
   值带引号，content 可直接消费）渲染池子文案+耗时，并自绘一条流光扫过。
   颜色复用宿主 deep-diving 令牌；鲸鱼尾不受影响；读屏 span（role=status）保留宿主原文。 */
html[data-dsh-wb] [data-chat-running] span[data-shimmer] {
  font-size: 0;
  /* 藏掉宿主文字后盒子高度塌 0，::after 的基线会和鲸鱼尾错位——
     撑成 inline-flex 居中，让 ::after 和鲸鱼在同一中轴线上。 */
  display: inline-flex;
  align-items: center;
}
html[data-dsh-wb] [data-chat-running] span[data-shimmer]::after {
  content: var(--wb-think-line, ' ');
  display: inline-block;
  font-size: var(--dsh-content-font-size-secondary, 13px);
  line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));
  white-space: nowrap;
  color: var(--dsw-alias-label-deep-diving, var(--dsw-alias-label-secondary, #666));
  background: linear-gradient(90deg,
    currentColor 0%,
    currentColor 42%,
    var(--dsw-alias-label-shimmer, currentColor) 50%,
    currentColor 58%,
    currentColor 100%);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  animation: dshWbThinkSweep 2.6s ease-in-out infinite;
}
@keyframes dshWbThinkSweep {
  0% { background-position: 100% 0; }
  100% { background-position: -100% 0; }
}
@media (prefers-reduced-motion: reduce) {
  html[data-dsh-wb] [data-chat-running] span[data-shimmer]::after {
    animation: none;
  }
}

/* ============ 40. 账号菜单「外观」设置弹窗 ============
   独立弹窗：外观皮肤预览卡 + 主题色，控件复用 .dsh-wb-skins/.dsh-wb-skin-card/
   .dsh-wb-segmented（样式在前面公共段），这里只带弹窗壳自己的样式。 */
.dsh-wb-appear-overlay {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,.32);
}
.dsh-wb-appear {
  width: 540px;
  max-width: calc(100vw - 48px);
  max-height: min(560px, calc(100vh - 64px));
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1, #fff);
  box-shadow: 0 24px 64px rgba(0,0,0,.24), 0 0 0 1px var(--dsw-alias-border-l1, rgba(0,0,0,.06));
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  overflow: hidden;
}
/* 皮肤 + 主题色要一屏放下不滚动：弹窗里皮肤卡改三列、缩略图压扁（设置页仍是两列大卡）。 */
.dsh-wb-appear .dsh-wb-skins { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.dsh-wb-appear .dsh-wb-skin-thumb { height: 88px; padding: 7px; }
.dsh-wb-appear-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px 8px;
  font-size: 15px;
  line-height: 22px;
  font-weight: 600;
}
.dsh-wb-appear-close {
  border: 0;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  padding: 0;
  background: transparent;
  cursor: pointer;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 16px;
  line-height: 1;
}
.dsh-wb-appear-close:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-appear-body {
  padding: 4px 20px 20px;
  overflow-y: auto;
  min-height: 0;
}
.dsh-wb-appear-label {
  margin: 14px 0 10px;
  font-size: 12px;
  line-height: 18px;
  font-weight: 600;
  letter-spacing: .05em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-wb-appear-label:first-child { margin-top: 4px; }
.dsh-wb-appear-note {
  margin-top: 8px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}

/* ============ 42. 坤坤运球（抠图透明底，独立开关）============
   三处共用 22-kun-gif.js 里的 KUN_GIF_SRC：
   ① 回复动作行时间后（React img 直接引用）
   ② 流式输出文字末尾的光标
   ③ 思考行（鲸鱼尾行）耗时后：挂 shimmer 文案父容器的 ::after，
      结构选择器 span:has(> span[data-shimmer]) 避开构建哈希类名。
   ②③ 用内联变量 --wb-kun-gif 取图（见 applyKunGifGate），不把 data URI
   写进本表，避免单条超长规则被解析器整条丢弃。 */

/* ============ 43. 会话历史导航增强（WorkBuddy 5.13.1 同款，镜像到宿主左侧轮次轨）============
   数值照 WorkBuddy app.asar 的 .conversation-history-navigation：
   收起宽 40 / 面板 96–320 / 最高 400 / 条目 26 / 紧凑步进 14 / 展开步进 28 /
   首条 21 / 展开 .543s cubic-bezier(.16,1,.3,1) / 收起 .343s cubic-bezier(.45,0,.3,1) /
   悬停开 60ms、关 180ms / 543ms 落定后切 .18s standard / 滚动提交期禁用过渡。
   镜像：WorkBuddy 靠右（indicator 在右、面板向左伸），这里靠左（indicator 在左、
   面板向右伸），文字对齐与位移方向一并翻转。宿主横线由本组件在相同位置重绘。 */
html[data-dsh-wb-history-nav="on"] [data-conversation-scroll] nav[aria-label] [role="tooltip"],
html[data-dsh-wb-history-nav="on"] [data-conversation-scroll] nav[aria-label] [class*="_preview"] {
  display: none !important;
}
html[data-dsh-wb-history-nav="on"][data-dsh-wb-hn="on"] [data-conversation-scroll] nav[aria-label] button[data-index]::before {
  opacity: 0 !important;
}

.dsh-wb-hn {
  --hn-expand-dur: .543s;
  --hn-collapse-dur: .343s;
  --hn-expand-ease: cubic-bezier(.16, 1, .3, 1);
  --hn-collapse-ease: cubic-bezier(.45, 0, .3, 1);
  --hn-ease-standard: cubic-bezier(.4, 0, .2, 1);
  position: fixed;
  visibility: hidden;
  width: var(--dsh-hn-panel-w, 300px);
  height: var(--dsh-hn-outer-h, 0px);
  transform: translateY(-50%);
  pointer-events: none;
  z-index: 30;
  font-family: inherit;
}
/* 1px 外阴影画在未裁切的 frame 上：__panel 自己有 clip-path/overflow:hidden，
   box-shadow 和 filter 会一起被裁掉；drop-shadow 挂在父层才能沿 clip 轮廓透出去。
   frame 必须 pointer-events:none，否则收起态会挡住整块会话区。
   只在展开落定（--open 且 --settled）后挂 filter：展开/收起过程中给整块 __panel 做
   drop-shadow 会让每一帧 clip-path 都要重栅格化整块 300×400 区域，主线程被拖住后
   横向裁剪明显滞后于合成线程上的横线/文字位移，看起来又变成「先竖向散开、再向右展开」。
   动画期间用 __surface 自己的 1px 边框描轮廓，落定后再补这层 1px 外阴影。 */
.dsh-wb-hn__frame {
  position: absolute;
  inset: 0;
  pointer-events: none;
  filter: none;
}
.dsh-wb-hn--open.dsh-wb-hn--settled .dsh-wb-hn__frame {
  filter: drop-shadow(0 0 1px rgba(0, 0, 0, .28));
}
html:has(body[data-ds-dark-theme]) .dsh-wb-hn--open.dsh-wb-hn--settled .dsh-wb-hn__frame {
  filter: drop-shadow(0 0 1px rgba(0, 0, 0, .55));
}
.dsh-wb-hn__panel {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  border-radius: 16px;
  position: relative;
  overflow: hidden;
  contain: layout paint;
  clip-path: inset(var(--dsh-hn-closed-inset, 0px) calc(100% - 40px) 0 0 round 16px);
  pointer-events: none;
  will-change: clip-path;
  transition: clip-path var(--hn-collapse-dur) var(--hn-collapse-ease);
}
.dsh-wb-hn__surface {
  position: absolute;
  inset: 0;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 16px;
  opacity: 0;
  /* 底色用不透明层色：WorkBuddy 原版是 90% + 背景模糊，DSH 里透出会话内容显得脏，
     用户要求实底，这里就不再用 color-mix 与 backdrop-filter。
     外阴影在 __panel 的 clip-path 下会被整块裁掉、白画还多一遍栅格化，这里不放；
     轮廓改由 1px 边框保证，外阴影交给 frame 落定后的 drop-shadow。 */
  background: var(--dsw-alias-bg-layer-1);
  /* 不再单独过渡 top/bottom/right：那些是布局属性，主线程晚一帧就会变成
     「先竖着展开、再横向展开」。现在只让 __panel 的 clip-path 一个属性同时驱动横竖。
     收起态 __surface 必须透明：__panel 的 40px clip 区域只是交互热区，
     不能画成常驻白块盖住宿主轮次轨。 */
}
.dsh-wb-hn__list {
  position: absolute;
  top: var(--dsh-hn-expanded-inset, 0px);
  left: 0;
  width: 100%;
  height: var(--dsh-hn-list-h, 0px);
  overflow: hidden auto;
  scrollbar-width: none;
}
.dsh-wb-hn__list::-webkit-scrollbar { display: none; }
.dsh-wb-hn__rows {
  position: relative;
  width: 100%;
  height: var(--dsh-hn-rows-h, 0px);
}
.dsh-wb-hn__item {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(-3px - 10px);
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  width: auto;
  height: 26px;
  padding: 3px 24px 3px 8px;
  border: 0;
  background: none;
  color: var(--dsw-alias-label-tertiary);
  font-family: inherit;
  font-size: 12px;
  line-height: 20px;
  font-weight: 400;
  text-align: left;
  cursor: default;
  pointer-events: none;
  transform: translateY(calc(var(--dsh-hn-compact-y, 0px) + var(--dsh-hn-compact-offset, 0px)));
  transition:
    transform var(--hn-collapse-dur) var(--hn-collapse-ease),
    color var(--hn-collapse-dur) var(--hn-collapse-ease);
}
.dsh-wb-hn__item:focus-visible {
  outline: 1px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -1px;
}
.dsh-wb-hn__text {
  flex: 1 0 0;
  min-width: 0;
  max-width: 252px;
  margin-left: 36px;
  align-self: stretch;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  opacity: 0;
  transform: translateX(-16px);
  transition:
    opacity var(--hn-collapse-dur) var(--hn-collapse-ease),
    transform var(--hn-collapse-dur) var(--hn-collapse-ease);
}
.dsh-wb-hn__mark {
  position: absolute;
  top: 50%;
  left: 16px;
  width: 8px;
  height: 0;
  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary) 20%, transparent);
  transform: translateY(-50%);
  transition:
    left var(--hn-collapse-dur) var(--hn-collapse-ease),
    width var(--hn-collapse-dur) var(--hn-collapse-ease),
    border-color var(--hn-collapse-dur) var(--hn-collapse-ease),
    opacity var(--hn-collapse-dur) var(--hn-collapse-ease);
}
.dsh-wb-hn__item--active .dsh-wb-hn__mark { border-top-color: var(--dsw-alias-label-primary); opacity: 1; }
.dsh-wb-hn--open .dsh-wb-hn__panel {
  clip-path: inset(var(--dsh-hn-expanded-inset, 0px) 0 0 0 round 16px);
  pointer-events: auto;
  transition-duration: var(--hn-expand-dur);
  transition-timing-function: var(--hn-expand-ease);
}
/* __surface 铺满 __panel，横竖显隐仍完全交给 __panel 的 clip-path；
   底色不能再做淡入：clip 用 easeOut 前段几乎走完，若 opacity 这时候才慢慢升，
   用户只会先看到内部线条竖向撑开，白底像第二轮才横向出现。展开瞬间直接置 1，
   收回时等 clip 收完（.343s）再瞬间隐藏。 */
.dsh-wb-hn--open .dsh-wb-hn__surface {
  opacity: 1;
  transition: none;
}
.dsh-wb-hn--closing .dsh-wb-hn__surface {
  opacity: 0;
  transition: opacity 0s linear var(--hn-collapse-dur);
}
.dsh-wb-hn--open .dsh-wb-hn__list {
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent;
}
.dsh-wb-hn--open .dsh-wb-hn__list::-webkit-scrollbar { width: 4px; display: block; }
.dsh-wb-hn--open .dsh-wb-hn__list::-webkit-scrollbar-track { background: transparent; }
.dsh-wb-hn--open .dsh-wb-hn__list::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: var(--dsw-alias-scrollbar-bg-l1);
}
.dsh-wb-hn--open .dsh-wb-hn__item {
  cursor: pointer;
  pointer-events: auto;
  transform: translateY(calc(var(--dsh-hn-expanded-y, 0px) + var(--dsh-hn-expanded-offset, 0px)));
  transition-duration: var(--hn-expand-dur);
  transition-timing-function: var(--hn-expand-ease);
}
.dsh-wb-hn--open .dsh-wb-hn__text {
  opacity: 1;
  transition:
    opacity var(--hn-expand-dur) var(--hn-expand-ease),
    transform var(--hn-expand-dur) var(--hn-expand-ease);
}
.dsh-wb-hn--open .dsh-wb-hn__mark {
  left: 8px;
  opacity: 1;
  transition-duration: var(--hn-expand-dur);
  transition-timing-function: var(--hn-expand-ease);
}
.dsh-wb-hn--open .dsh-wb-hn__item--hovered { color: var(--dsw-alias-label-primary); }
.dsh-wb-hn--open .dsh-wb-hn__item--hovered .dsh-wb-hn__text { transform: translateX(-12px); }
.dsh-wb-hn--open .dsh-wb-hn__item--hovered .dsh-wb-hn__mark {
  width: 16px;
  border-top-color: currentColor;
}
.dsh-wb-hn--open .dsh-wb-hn__item--active {
  color: var(--dsw-alias-label-primary);
  font-weight: 500;
}
.dsh-wb-hn--open .dsh-wb-hn__item--active .dsh-wb-hn__text { transform: translate(0); }
.dsh-wb-hn--open .dsh-wb-hn__item--active .dsh-wb-hn__mark {
  width: 24px;
  border-top-color: currentColor;
}
.dsh-wb-hn--open.dsh-wb-hn--settled .dsh-wb-hn__item,
.dsh-wb-hn--open.dsh-wb-hn--settled .dsh-wb-hn__text,
.dsh-wb-hn--open.dsh-wb-hn--settled .dsh-wb-hn__mark {
  transition-duration: .18s;
  transition-delay: 0s;
  transition-timing-function: var(--hn-ease-standard);
}
.dsh-wb-hn--closing .dsh-wb-hn__item {
  transform: translateY(calc(var(--dsh-hn-expanded-y, 0px) + var(--dsh-hn-expanded-offset, 0px))) !important;
  transition: none !important;
}
.dsh-wb-hn--scroll-commit .dsh-wb-hn__item,
.dsh-wb-hn--scroll-commit .dsh-wb-hn__text,
.dsh-wb-hn--scroll-commit .dsh-wb-hn__mark { transition: none !important; }
.dsh-wb-hn__list--fade-top {
  mask-image: linear-gradient(to bottom, transparent 0, #000 16px, #000 100%);
}
/* 底部不再做渐隐：这条 mask 会把列表最后一行文字抹成半透明，
   用户反馈"底部透明"看着脏、不像 WorkBuddy。只保留顶部渐隐。
   保留类名拼法（-webkit- 前缀一并清掉），避免旧样式残留。 */
.dsh-wb-hn__list--fade-bottom,
.dsh-wb-hn__list--fade-top.dsh-wb-hn__list--fade-bottom {
  -webkit-mask-image: none;
  mask-image: none;
}
.dsh-wb-hn__list--fade-top.dsh-wb-hn__list--fade-bottom {
  mask-image: linear-gradient(to bottom, transparent 0, #000 16px, #000 100%);
}
@media (prefers-reduced-motion: reduce) {
  .dsh-wb-hn__panel,
  .dsh-wb-hn__surface,
  .dsh-wb-hn__list,
  .dsh-wb-hn__mark,
  .dsh-wb-hn__item,
  .dsh-wb-hn__text { transition: none; }
}

/* 18x28 运球素材不再写进 CSS：此处原有的 data URI 在编辑中被截断
   （缺结尾引号、base64 不完整），Chrome 把这条规则连同表尾规则全部丢弃，
   导致「坤坤运球」开关关不掉、思考行与流式末尾两处也不生效。素材改由
   applyKunGifGate() 用 22-kun-gif.js 里完整的 KUN_GIF_SRC 写成内联变量。 */

html[data-dsh-wb-kun-gif="on"] [data-chat-running] span:has(> span[data-shimmer])::after {
  content: '';
  display: inline-flex;
  width: 10px;
  height: 15px;
  background: var(--wb-kun-gif) center / contain no-repeat;
  margin-left: 5px;
}
/* ① 回复动作行时间后：宿主动作行是 flex，order 100 把小人排到 endInfo（时间）之后。
   素材=原图 89 帧中值背景差分抠人形，26x40 透明底，浅深背景都融得进去。 */
.dsh-wb-kun {
  order: 100;
  display: inline-block;
  width: auto;
  height: 20px;
  margin-left: 6px;
  vertical-align: -6px;
  pointer-events: none;
}
html:not([data-dsh-wb-kun-gif="on"]) .dsh-wb-kun { display: none; }

/* 流式末尾的运球光标：挂到最后一块内容的 ::after 上，跟在新文字后面。
   透明底人形（89 帧），浅深背景都融得进去；尺寸由这里的宽高控制。 */
html[data-dsh-wb-kun-gif="on"] [data-streaming] > div > *:last-child::after {
  content: '';
  display: inline-block;
  width: 13px;
  height: 20px;
  background: var(--wb-kun-gif) center / contain no-repeat;
  margin-left: 3px;
  vertical-align: -4px;
}

/* ---------------- 35. 上下文卡片（WorkBuddy 风） ---------------- */
/* 宿主原生 ContextMeter 硬编码不占槽，开关打开时用 CSS 藏掉：
   锚点 = dock 里的 span 容器里有 _trigger 类且内含 circle._fill（哈希类名随宿主版本变，用后缀匹配）。 */
html[data-dsh-wb-context-card="on"] [data-composer-dock] > span[class$="_root"]:has([class$="_trigger"] circle[class$="_fill"]) {
  display: none;
}

.dsh-wb-ctxcard-trigger {
  height: 32px;
  padding: 0 8px;
  border-radius: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  flex-shrink: 0;
  cursor: pointer;
  user-select: none;
  transition: background-color .2s;
  outline: none;
}
.dsh-wb-ctxcard-trigger:hover {
  background: var(--dsw-alias-bg-hover, rgba(128,128,128,.08));
}
.dsh-wb-ctxcard-trigger.is-open {
  background: var(--dsw-alias-bg-active, rgba(128,128,128,.12));
}
.dsh-wb-ctxcard-trigger:focus-visible {
  box-shadow: 0 0 0 2px var(--dsw-alias-focus-ring, rgba(0,194,154,.45));
}
.dsh-wb-ctxcard-track {
  fill: none;
  stroke: rgba(128, 128, 128, .2);
}
.dsh-wb-ctxcard-progress {
  fill: none;
  stroke: var(--wb-control-on, #9ca3af);
  transition: stroke-dasharray .3s;
}
.dsh-wb-ctxcard-reading {
  font-size: 12px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
}

.dsh-wb-ctxcard-pop {
  position: fixed;
  z-index: 9999;
  width: 280px;
  padding: 16px;
  border-radius: 16px;
  background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-1, #fff));
  border: 1px solid var(--dsw-alias-line, rgba(128,128,128,.16));
  box-shadow: var(--dsw-elevation-prominent, 0 8px 28px rgba(0,0,0,.14));
  font-size: 12px;
  color: var(--dsw-alias-label-primary, #333);
}
.dsh-wb-ctxcard-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.dsh-wb-ctxcard-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary, #333);
}
.dsh-wb-ctxcard-close {
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 6px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
  cursor: pointer;
  transition: background-color .2s;
}
.dsh-wb-ctxcard-close:hover {
  background: var(--dsw-alias-bg-hover, rgba(128,128,128,.08));
  color: var(--dsw-alias-label-primary, #333);
}
.dsh-wb-ctxcard-stats {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 10px;
}
.dsh-wb-ctxcard-pc {
  font-size: 20px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary, #333);
}
.dsh-wb-ctxcard-used {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
}
.dsh-wb-ctxcard-used > span:last-child {
  font-variant-numeric: tabular-nums;
}
.dsh-wb-ctxcard-bartrack {
  height: 8px;
  border-radius: 4px;
  overflow: hidden;
  background: rgba(128,128,128,.12);
  margin-bottom: 12px;
}
.dsh-wb-ctxcard-barfill {
  height: 100%;
  display: flex;
  border-radius: 4px;
  overflow: hidden;
  transition: width .3s;
}
.dsh-wb-ctxcard-barfill .seg-sp { background: var(--wb-control-on, #00c29a); }
.dsh-wb-ctxcard-barfill .seg-tools { background: #e7b86d; }
.dsh-wb-ctxcard-barfill .seg-conv { background: #835cff; }
.dsh-wb-ctxcard-barfill .seg-rest { background: rgba(128,128,128,.25); }
.dsh-wb-ctxcard-legend {
  display: flex;
  flex-direction: column;
}
.dsh-wb-ctxcard-lrow {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 0;
  font-variant-numeric: tabular-nums;
}
.dsh-wb-ctxcard-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
.dsh-wb-ctxcard-dot.seg-sp { background: var(--wb-control-on, #00c29a); }
.dsh-wb-ctxcard-dot.seg-tools { background: #e7b86d; }
.dsh-wb-ctxcard-dot.seg-conv { background: #835cff; }
.dsh-wb-ctxcard-ico {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
  display: inline-flex;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
}
.dsh-wb-ctxcard-lname {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary, #666);
}
.dsh-wb-ctxcard-lval {
  color: var(--dsw-alias-label-tertiary, #9ca3af);
  flex-shrink: 0;
}

/* ============ 36. 模型切换提示 ============
   分隔线插在 [data-chat-flow] 末尾；toast 挂 body 顶部居中。
   文字色对齐 WorkBuddy 的 cb-text-tertiary（亮 #a0a0a0 / 暗 #ffffff73）。
   都套门控属性：开关关掉时已有分隔线也一并隐藏。 */
html[data-dsh-wb-model-switch="on"] .dsh-wb-model-switch {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 16px 24px calc(var(--dsh-composer-height, 152px) + 16px);
  font-size: 12px;
  line-height: 20px;
  color: #a0a0a0;
  user-select: none;
}
html[data-dsh-wb-model-switch="on"] body[data-ds-dark-theme] .dsh-wb-model-switch {
  color: rgba(255, 255, 255, .45);
}
html[data-dsh-wb-model-switch="on"] .dsh-wb-model-switch::before,
html[data-dsh-wb-model-switch="on"] .dsh-wb-model-switch::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--dsw-alias-line, rgba(128,128,128,.16));
}
html[data-dsh-wb-model-switch="off"] .dsh-wb-model-switch {
  display: none;
}
.dsh-wb-model-switch-toast {
  position: fixed;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: min(420px, calc(100vw - 48px));
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 13px;
  line-height: 18px;
  color: var(--dsw-alias-label-primary, #333);
  background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-1, #fff));
  border: 1px solid var(--dsw-alias-line, rgba(128,128,128,.16));
  box-shadow: var(--dsw-elevation-prominent, 0 8px 28px rgba(0,0,0,.14));
  animation: dsh-wb-model-switch-toast-in .2s ease-out;
  transition: opacity .3s, transform .3s;
}
.dsh-wb-model-switch-toast.is-hide {
  opacity: 0;
  transform: translateX(-50%) translateY(-6px);
}
.dsh-wb-model-switch-toast-ico {
  display: inline-flex;
  flex-shrink: 0;
  color: #d97706;
}
@keyframes dsh-wb-model-switch-toast-in {
  from { opacity: 0; transform: translateX(-50%) translateY(-6px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}

`

    function installWidgetStyle() {
      const existing = document.getElementById(WIDGET_STYLE_ID)
      if (existing !== null) existing.remove()
      const tag = document.createElement('style')
      tag.id = WIDGET_STYLE_ID
      tag.textContent = WIDGET_CSS
      document.head.appendChild(tag)
      return () => {
        const node = document.getElementById(WIDGET_STYLE_ID)
        if (node !== null) node.remove()
      }
    }

    function installStyle() {
      const existing = document.getElementById(STYLE_ID)
      if (existing !== null) existing.remove()
      const tag = document.createElement('style')
      tag.id = STYLE_ID
      tag.textContent = CSS
      document.head.appendChild(tag)
      return () => {
        const node = document.getElementById(STYLE_ID)
        if (node !== null) node.remove()
      }
    }

    /** 适配漂移信号：宿主升级改了类名时 probe() 把它置真，
     *  会话头胶囊与设置页「适配状态」行订阅它变黄——把静默失效变成一眼可见。 */
    const DRIFT = { active: false, listeners: new Set() }

    function setDrift(active) {
      if (DRIFT.active === active) return
      DRIFT.active = active
      for (const fn of DRIFT.listeners) {
        try { fn(active) } catch { /* 忽略 */ }
      }
    }

    /**
     * 侧栏探测：.wtg9ga_* 命中才给 <html> 挂 data-dsh-wb，否则整个结构层不生效。
     * 这样 DSH 升级改名时，最坏结果是「只剩配色和字体」，而不是留下半套错位样式。
     */
    function probe() {
      const root = document.documentElement
      /** @type {MutationObserver | null} */
      let observer = null

      const stop = () => {
        if (observer !== null) {
          observer.disconnect()
          observer = null
        }
      }

      const check = () => {
        if (document.querySelector('.wtg9ga_panelRow, .wtg9ga_root') === null) return false
        root.setAttribute('data-dsh-wb', '')
        setDrift(false)
        stop()
        return true
      }

      if (check()) return stop

      if (typeof MutationObserver === 'function') {
        const current = new MutationObserver(() => { check() })
        observer = current
        current.observe(root, { childList: true, subtree: true })
        // 侧栏 10 秒内没出现就不再等：视为宿主类名漂移，告警置位
        setTimeout(() => {
          stop()
          if (root.hasAttribute('data-dsh-wb')) return
          setDrift(true)
          console.warn(
            '[dsh-workbuddy-theme] 侧栏节点 10 秒未出现：宿主类名疑似漂移，结构层已停用，' +
            '配色与字体不受影响。请更新 dsh-workbuddy-theme 到最新版。',
          )
        }, 10000)
      }

      console.info(
        '[dsh-workbuddy-theme] 尚未找到 DSH 侧栏节点（.wtg9ga_*）。' +
        '配色与字体会立即生效，侧栏与输入卡的结构细节等侧栏挂载后再启用；' +
        '若长时间无效，说明 DSH 已升级，请查看插件是否有新版本。',
      )

      return stop
    }

    /* ---------------- 设置页入口 ----------------
       宿主把「外观」写成一张写死三块的卡片（dsh-client-ui-theme 的 CUBES 里只有
       light / dark / system），注册进主题表的新 id 不会自动长出来。
       所以这里注册自己的一行 settings.general.item，order 9.5 —— 排在
       appearance(10) 之前紧挨着，视觉上就是外观页多出来的那一块。
       走 slot 注册而不是手塞 DOM：宿主重渲染时由 React 自己保住节点。 */

    const ROW_ID = 'workbuddy-theme'
    const LABEL = 'WorkBuddy 主题'
    const ENABLED_KEY = 'dsh-workbuddy-theme:enabled'

    /** 开关存 localStorage —— 与 dsh-theme-native 的 codex-theme:enabled 同一做法。
     *  不用 configForms：那需要宿主侧声明 schema，而本插件宿主端是故意空的。 */
    function isEnabled() {
      try {
        return localStorage.getItem(ENABLED_KEY) !== '0'
      } catch {
        return true
      }
    }

    function writeEnabled(next) {
      try {
        if (next) localStorage.removeItem(ENABLED_KEY)
        else localStorage.setItem(ENABLED_KEY, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
    }

    const CUBE_ICON = '<svg data-icon="dsh-wb-sparkle" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">'
      + '<path d="M8 1.5 9.4 6 14 7.4 9.4 8.9 8 13.4 6.6 8.9 2 7.4 6.6 6z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>'
      + '<path d="M12.8 11.2l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>'
      + '</svg>'

    /** apply() 每次挂载时把开关函数写到 .call 上，行组件用它。
     *  用对象包一层是因为 apply 可能被重载，组件自身 instance 不变。 */
    const ON_SWITCH = { call: () => {} }

    /** 交互色/密度切换的落点，apply 每次挂载时写入（同 ON_SWITCH 模式）。 */
    const REAPPLY = { call: () => {} }

    /** 组件自包含：不用 store、不用 inject，开关状态只在自己 useState 里。
     *  宿主的 slot 机制对 store / inject 的约定很细（store 必须带 .actions、
     *  inject 只收位置参数），任一条不满足整行会被错误边界吞成一个空 div。
     *  这里只依赖 React 本身和 localStorage，最坏情况也只是「点了没反应」。 */
    function makeRow(React) {
      const h = React.createElement

      const cubeStyle = (selected) => ({
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        padding: '20px 32px',
        minWidth: 180,
        font: 'inherit',
        fontSize: 14,
        lineHeight: '22px',
        color: 'var(--dsw-alias-label-primary)',
        cursor: 'pointer',
        background: selected ? 'var(--dsw-alias-bg-module-platform)' : 'transparent',
        border: '.5px solid ' + (selected ? 'var(--dsw-alias-state-business-primary)' : 'var(--dsw-alias-border-l4)'),
        borderRadius: 'var(--dsw-radius-xl)',
      })

      return function WorkBuddyRow() {
        const [active, setActive] = React.useState(isEnabled)

        const toggle = () => {
          const next = !isEnabled()
          try {
            ON_SWITCH.call(next)
          } catch (error) {
            console.warn('[dsh-workbuddy-theme] 切换主题失败：', error)
          }
          setActive(next)
        }

        return h('div', {
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            padding: '16px 0',
            borderBottom: '.5px solid var(--dsw-alias-border-l2)',
          },
        },
          h('div', { style: { fontSize: 14, lineHeight: '22px', color: 'var(--dsw-alias-label-primary)' } }, LABEL),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } },
            h('button', {
              type: 'button',
              className: 'dsh-wb-cube',
              'aria-pressed': active ? 'true' : 'false',
              style: cubeStyle(active),
              onClick: toggle,
            },
              h('span', { style: { display: 'flex' }, dangerouslySetInnerHTML: { __html: CUBE_ICON } }),
              h('span', null, 'WorkBuddy'),
            ),
          ),
          h('div', { style: { fontSize: 12, lineHeight: '20px', color: 'var(--dsw-alias-label-tertiary)' } },
            active
              ? '当前生效：配色、字体与对话区排版均来自 WorkBuddy 的设计令牌。'
              : '启用后使用 WorkBuddy 的配色与字体；随时可切回浅色 / 深色 / 跟随系统。'),
        )
      }
    }

    /* ---------------- P2：槽位组件 ---------------- */

    /** 空输入框引导语（0.3.0 chain slot）。
     *  select 返回非 null 时宿主把结果作为 matched 传进来；这里 6 秒轮播一条。
     *  关掉开关时组件直接不渲染，链路自然回落宿主内置提示。 */
    function makePlaceholder(React) {
      return function WorkBuddyPlaceholder(props) {
        const [index, setIndex] = React.useState(() => Math.floor(Math.random() * PLACEHOLDER_POOL.length))
        React.useEffect(() => {
          const timer = setInterval(() => {
            setIndex((value) => (value + 1) % PLACEHOLDER_POOL.length)
          }, 6000)
          return () => clearInterval(timer)
        }, [])
        if (!props || props.matched === null || props.matched === undefined) return null
        if (!placeholderEnabled()) return null
        return React.createElement('span', { className: 'dsh-wb-placeholder' }, PLACEHOLDER_POOL[index])
      }
    }

    /** 会话行右侧的小圆点。
     *  宿主 ownProps 里给的是 { sessionId }，只用来做 key 的稳定来源。 */
    function makeTrailing(React) {
      return function WorkBuddyTrailing() {
        return React.createElement('span', { className: 'dsh-wb-dot', 'aria-hidden': 'true' })
      }
    }
    // 坤坤运球（重挂版）：原图 GIF（89 帧 60ms，620x346）中值背景差分抠人形，
    // 26x40 透明底全帧嵌入，避免插件依赖外部资源。
    const KUN_GIF_SRC = 'data:image/gif;base64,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'

    function makeKunAction(React) {
      return function WorkBuddyKun() {
        return React.createElement('img', {
          className: 'dsh-wb-kun', src: KUN_GIF_SRC, alt: '', draggable: false,
          'aria-hidden': 'true', title: '你干嘛～哎哟',
        })
      }
    }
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
    function installTerminalCopyHooks() {
      const timers = new WeakMap()
      const onClick = (event) => {
        const target = event.target instanceof Element ? event.target : null
        const btn = target?.closest('[class*="_copyButton_15hvo"], [data-terminal] [data-terminal-banner] [class*="_copyButton"]')
        if (!btn) return
        setTimeout(() => {
          btn.classList.add('dsh-wb-copied')
          const prev = timers.get(btn)
          if (prev) clearTimeout(prev)
          timers.set(btn, setTimeout(() => {
            btn.classList.remove('dsh-wb-copied')
            timers.delete(btn)
          }, 1600))
        }, 0)
      }
      document.addEventListener('click', onClick, true)
      return () => document.removeEventListener('click', onClick, true)
    }
    /** 输入卡上方的快捷条。
     *  zone.session 拿得到 cwd，据此显示工作区名；点击没有任何副作用。
     *  新会话（composerHero）时在右端追加当前宠物，脚踩输入卡边框（CSS 门控显示）。 */
    function makeDock(React) {
      return function WorkBuddyDock(props) {
        const cwd = props && props.session ? props.session.cwd : undefined
        if (typeof cwd !== 'string' || cwd === '') return null
        const name = cwd.replace(/[\\/]+$/, '').split(/[\\/]/).pop()
        return React.createElement('div', { className: 'dsh-wb-actions' },
          React.createElement('span', { className: 'dsh-wb-action', title: cwd }, name),
        )
      }
    }

    /** 完整的一页设置。
     *  label 必须是函数：宿主的 SettingsPanel 用 resolveSlotLabel 取值，
     *  而且 nav 列表只在 locale / slot 变化时重建。 */
    function makeSection(React) {
      const h = React.createElement

      function Row(props) {
        return h('div', { className: 'dsh-wb-row' },
          h('div', { className: 'dsh-wb-row-main' },
            h('div', { className: 'dsh-wb-row-label' }, props.label),
            props.desc ? h('div', { className: 'dsh-wb-row-desc' }, props.desc) : null,
          ),
          props.control ?? null,
        )
      }

      function Segmented(props) {
        return h('div', { className: 'dsh-wb-segmented' },
          props.options.map((o) => h('button', {
            key: o.id,
            type: 'button',
            'aria-pressed': props.value === o.id ? 'true' : 'false',
            disabled: o.disabled === true,
            onClick: () => { if (o.disabled !== true) props.onChange(o.id) },
          }, o.label)),
        )
      }

      function PreviewItem(props) {
        return h('div', { className: 'dsh-wb-preview-item' },
          h('div', { className: 'dsh-wb-preview-label' }, props.label),
          h('div', { className: 'dsh-wb-preview-row' }, props.children),
        )
      }

      function SwitchReplica(props) {
        return h('button', {
          type: 'button',
          role: 'switch',
          'aria-checked': props.on ? 'true' : 'false',
          className: '_switch_1ik0f_5',
          tabIndex: -1,
        }, h('span', { className: '_thumb_1ik0f_33' }))
      }

      function Swatch(props) {
        return h('span', { className: 'dsh-wb-swatch', style: { background: props.fill } })
      }

      function SkinCard(props) {
        return h('button', {
          type: 'button',
          role: 'radio',
          className: 'dsh-wb-skin-card' + (props.selected ? ' is-on' : ''),
          'aria-checked': props.selected ? 'true' : 'false',
          style: props.vars,
          onClick: props.onSelect,
          onMouseEnter: props.onHover,
          onMouseLeave: props.onLeave,
        },
          h('div', { className: 'dsh-wb-skin-thumb' },
            h('div', { className: 'dsh-wb-skin-win' },
              h('div', { className: 'dsh-wb-skin-bar' }, h('i'), h('i'), h('i')),
              h('div', { className: 'dsh-wb-skin-body' },
                h('div', { className: 'dsh-wb-skin-side' },
                  h('span', { className: 'dsh-wb-skin-ava' }),
                  h('i'), h('i'), h('i'),
                ),
                h('div', { className: 'dsh-wb-skin-main' },
                  h('div', { className: 'dsh-wb-skin-bub' }),
                  h('i', { className: 'l1' }),
                  h('i', { className: 'l2' }),
                  h('div', { className: 'dsh-wb-skin-composer' }, h('span')),
                ),
              ),
            ),
          ),
          h('div', { className: 'dsh-wb-skin-cap' },
            h('span', { className: 'dsh-wb-skin-name' }, props.name),
            props.sub ? h('span', { className: 'dsh-wb-skin-sub' }, props.sub) : null,
          ),
          props.selected ? h('span', { className: 'dsh-wb-skin-check' }, '✓') : null,
        )
      }

      /** 未装 Buddy 陪伴精灵时的一次性引导卡。检测用 familiars apply 落的门控属性：
          装了（哪怕总开关关着）属性就在；未装/卸载后完全不存在。 */
      const GUIDE_DISMISS_KEY = 'dsh-workbuddy-theme:familiars-guide'
      function guideDismissed() {
        try { return localStorage.getItem(GUIDE_DISMISS_KEY) === '1' } catch { return false }
      }

      /** 从目录里找 provider/model 对；找不到返回 null。 */
      return function WorkBuddySection() {
        const [on, setOn] = React.useState(isEnabled)
        const [bundledFont, setBundledFont] = React.useState(bundledFontEnabled)
        const [fontStatus, setFontStatus] = React.useState('')
        const [accent, setAccent] = React.useState(accentChoice)
        const [density, setDensity] = React.useState(densityChoice)
        const [sessionDensity, setSessionDensity] = React.useState(sessionListDensityChoice)
        const [skin, setSkin] = React.useState(skinChoice)
        const [drift, setDriftState] = React.useState(DRIFT.active)
        const [codehl, setCodehl] = React.useState(codehlEnabled)
        const [surface, setSurface] = React.useState(surfaceEnabled)
        const [historyNav, setHistoryNav] = React.useState(historyNavEnabled)
        const [contextCard, setContextCard] = React.useState(contextCardEnabled)
        const [modelSwitch, setModelSwitch] = React.useState(modelSwitchEnabled)
        const [automationCards, setAutomationCards] = React.useState(automationCardsEnabled)
        const [navDock, setNavDock] = React.useState(navDockEnabled)
        const [navMode, setNavMode] = React.useState(navDockMode)
        const [navLight, setNavLight] = React.useState(navDockLightEnabled)
        const [placeholder, setPlaceholderState] = React.useState(placeholderEnabled)
        const [menuEntry, setMenuEntry] = React.useState(menuEntryEnabled)
        const [settingsTab, setSettingsTab] = React.useState('appearance')
        const [motion, setMotion] = React.useState(motionEnabled)
        const [icons, setIcons] = React.useState(iconsEnabled)
        const [kunGif, setKunGif] = React.useState(kunGifEnabled)
        const [bootSplash, setBootSplash] = React.useState(bootSplashEnabled)
        const [bootSvg, setBootSvg] = React.useState(customBootSvg)
        const [bootSvgText, setBootSvgText] = React.useState('')
        const [bootSvgOpen, setBootSvgOpen] = React.useState(false)
        const [bootSvgStatus, setBootSvgStatus] = React.useState('')
        const [meta, setMeta] = React.useState(null)
        React.useEffect(() => {
          let live = true
          pluginInfo().then((info) => { if (live) setMeta(info) })
          return () => { live = false }
        }, [])
        const [familiarsPresent, setFamiliarsPresent] = React.useState(() => document.documentElement.hasAttribute('data-dsh-wb-pets'))
        const [guideHidden, setGuideHidden] = React.useState(guideDismissed)
        const [guideInstall, setGuideInstall] = React.useState('')
        const [guideError, setGuideError] = React.useState('')
        function dismissGuide() {
          try { localStorage.setItem(GUIDE_DISMISS_KEY, '1') } catch { /* 隐私模式写不了，忽略 */ }
          setGuideHidden(true)
        }
        /** 一键安装：宿主 pluginManager 负责 pnpm 安装与 profile 接线，
            返回 applied（已热加载）/ restart-required（待重启）/ 错误码。 */
        function installFamiliars() {
          if (guideInstall === 'installing') return
          setGuideInstall('installing')
          setGuideError('')
          fetch('/dsh-workbuddy-theme/familiars/install', {
            method: 'POST',
            headers: { 'x-dsh-workbuddy': 'dsh' },
            cache: 'no-store',
          })
            .then((response) => (response.ok ? response.json() : null))
            .then((info) => {
              if (info === null || info.ok !== true) {
                setGuideInstall('error')
                const code = info && info.error && info.error.code
                setGuideError(code === 'management-required'
                  ? '宿主插件管理不可用：重启 DSH 后再试（本次安装路由需整启生效）。'
                  : code ? '安装失败（错误码 ' + code + '），请重试。' : '安装失败，请重试。')
                return
              }
              setGuideInstall('done')
              if (info.application === 'restart-required') setGuideInstall('restart')
              if (info.application === 'applied') setFamiliarsPresent(true)
            })
            .catch(() => {
              setGuideInstall('error')
              setGuideError('安装失败：宿主接口未就绪（本次安装路由需重启 DSH 后生效）。')
            })
        }
        const [importOpen, setImportOpen] = React.useState(false)
        const [importText, setImportText] = React.useState('')
        const [exportStatus, setExportStatus] = React.useState('')
        React.useEffect(() => {
          let live = true
          return () => { live = false }
        }, [])
        React.useEffect(() => {
          DRIFT.listeners.add(setDriftState)
          return () => DRIFT.listeners.delete(setDriftState)
        }, [])
        React.useEffect(() => {
          const fn = (enabled, message) => {
            setBundledFont(enabled)
            if (typeof message === 'string') setFontStatus(message)
          }
          FONT.listeners.add(fn)
          return () => { FONT.listeners.delete(fn) }
        }, [])
        function pickSkin(id) {
          clearSkinPreview()
          writeSkin(id)
          try {
            REAPPLY.call()
          } catch (error) {
            console.warn('[dsh-workbuddy-theme] 切换皮肤失败：', error)
          }
          setSkin(id)
        }
        /** 启动屏预览：克隆注入的 .wb-boot-splash 整屏显示——它的 CSS 与启动令牌
         *  常驻在当前页面（html[data-dsh-wb-boot] 属性全程挂着），克隆出来跟真启动
         *  的配色/皮肤/深浅/动画完全一致。编辑器打开且合法的草稿 SVG 优先于已保存
         *  的自定义 SVG，都空就预览内置动画；文案从固定池随机挑（与启动一致）。
         *  预览节点独立挂在 body，点击任意处/Esc 关闭，不影响页面本身。 */
        function previewBootSplash() {
          const source = document.querySelector('.wb-boot-splash')
          if (!source) { setBootSvgStatus('预览失败：启动屏还没注入（index.js 改动需重启 DSH 后生效）'); return }
          const draft = bootSvgOpen ? bootSvgText.trim() : ''
          const customRaw = draft !== '' ? draft : bootSvg
          if (draft !== '') {
            const check = validateBootSvg(draft)
            if (!check.ok) { setBootSvgStatus('预览失败：' + check.message); return }
          }
          const node = source.cloneNode(true)
          node.removeAttribute('aria-hidden')
          node.style.display = 'block'
          node.style.pointerEvents = 'auto'
          node.style.zIndex = '2147483646'
          if (customRaw !== '') {
            const parsed = new DOMParser().parseFromString(customRaw, 'image/svg+xml')
            const root = parsed.documentElement
            if (parsed.getElementsByTagName('parsererror').length === 0 && String(root.nodeName).toLowerCase() === 'svg') {
              /* 与启动注入脚本同一套清洗：只留图形与样式 */
              const bad = { script: 1, foreignobject: 1, iframe: 1, object: 1, embed: 1, audio: 1, video: 1 }
              const walk = (el) => {
                if (bad[String(el.nodeName).toLowerCase()]) {
                  if (el.parentNode) el.parentNode.removeChild(el)
                  return
                }
                for (const attr of [...(el.attributes || [])]) {
                  const name = String(attr.name).toLowerCase()
                  const val = String(attr.value || '')
                  if (name.slice(0, 2) === 'on') el.removeAttribute(attr.name)
                  else if (name === 'href' || name === 'xlink:href' || name === 'src') {
                    const v = val.trim().toLowerCase()
                    if (v.charAt(0) !== '#' && v.slice(0, 5) !== 'data:') el.removeAttribute(attr.name)
                  }
                }
                for (const child of [...el.children]) walk(child)
              }
              walk(root)
              const num = /^\s*([0-9.]+)(px)?\s*$/i
              const mw = num.exec(root.getAttribute('width') || '')
              const mh = num.exec(root.getAttribute('height') || '')
              root.setAttribute('width', '100%')
              root.setAttribute('height', '100%')
              if (!root.getAttribute('viewBox') && mw && mh && parseFloat(mw[1]) > 0 && parseFloat(mh[1]) > 0) {
                root.setAttribute('viewBox', '0 0 ' + parseFloat(mw[1]) + ' ' + parseFloat(mh[1]))
              }
              const art = node.querySelector('.wb-boot-splash-art')
              if (art) {
                art.textContent = ''
                art.appendChild(document.importNode(root, true))
                node.classList.add('wb-boot-splash-custom')
              }
            }
          }
          const hintText = pickBootText()
          const hint = node.querySelector('.wb-boot-hint')
          if (hint) hint.textContent = hintText
          for (const el of node.querySelectorAll('.ws-hint')) el.textContent = hintText
          const tip = document.createElement('div')
          tip.textContent = '预览 · 点击任意处或按 Esc 退出'
          tip.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#000000a6;color:#fff;font-size:12px;line-height:18px;padding:6px 12px;border-radius:999px'
          node.appendChild(tip)
          const onKey = (event) => {
            if (event.key !== 'Escape') return
            event.preventDefault()
            event.stopPropagation()
            node.remove()
            document.removeEventListener('keydown', onKey, true)
          }
          node.addEventListener('click', () => {
            node.remove()
            document.removeEventListener('keydown', onKey, true)
          }, { once: true })
          document.addEventListener('keydown', onKey, true)
          document.body.appendChild(node)
        }
        const SETTINGS_TABS = [
          { id: 'appearance', label: '外观' },
          { id: 'layout', label: '布局' },
          { id: 'conversation', label: '对话' },
          { id: 'components', label: '组件' },
          { id: 'startup', label: '启动' },
          { id: 'advanced', label: '高级' },
        ]
        function onSettingsTabKeyDown(event, index) {
          let next = -1
          if (event.key === 'ArrowRight') next = (index + 1) % SETTINGS_TABS.length
          else if (event.key === 'ArrowLeft') next = (index + SETTINGS_TABS.length - 1) % SETTINGS_TABS.length
          else if (event.key === 'Home') next = 0
          else if (event.key === 'End') next = SETTINGS_TABS.length - 1
          if (next < 0) return
          event.preventDefault()
          const id = SETTINGS_TABS[next].id
          setSettingsTab(id)
          document.getElementById('dsh-wb-settings-tab-' + id)?.focus()
        }
        const settingsPage = (id, ...children) => h('div', {
          key: id,
          id: 'dsh-wb-settings-panel-' + id,
          className: 'dsh-wb-settings-page',
          role: 'tabpanel',
          'aria-labelledby': 'dsh-wb-settings-tab-' + id,
          hidden: settingsTab !== id,
        }, ...children)
        return h('div', { className: 'dsh-wb-panel' },
          h('div', { className: 'dsh-wb-panel-title' }, 'WorkBuddy 外观'),
          h('div', { className: 'dsh-wb-panel-hint' }, '复刻自 WorkBuddy 的设计令牌：中性灰底 + 薄荷绿交互色，正文 14/22，对话栏 848px。'),
          h('div', { className: 'dsh-wb-footer dsh-wb-footer--top' },
            h('div', { className: 'dsh-wb-footer-meta' },
              h('span', { className: 'dsh-wb-footer-name' }, 'WorkBuddy 主题'),
              meta !== null && meta.version !== ''
                ? h('span', { className: 'dsh-wb-footer-version' }, 'v' + meta.version)
                : null,
            ),
            h('div', { className: 'dsh-wb-footer-actions' },
              h('a', {
                className: 'dsh-wb-github',
                href: meta !== null && meta.repo !== '' ? meta.repo : REPO_URL,
                target: '_blank',
                rel: 'noreferrer noopener',
                title: '打开 GitHub 仓库，点个 Star 支持一下',
              },
                h('svg', { viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': 'true', style: { fill: 'currentColor' } },
                  h('path', { d: 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z' }),
                ),
                'GitHub',
                h('span', { className: 'dsh-wb-github-sep', 'aria-hidden': 'true' }, '·'),
                h('svg', { className: 'dsh-wb-github-star', viewBox: '0 0 24 24', width: 14, height: 14, 'aria-hidden': 'true', style: { fill: 'currentColor' } },
                  h('path', { d: 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z' }),
                ),
                'Star',
              ),
            ),
          ),
          !familiarsPresent && !guideHidden ? h('div', { className: 'dsh-wb-guide', role: 'note' },
            h('div', { className: 'dsh-wb-guide-main' },
              h('div', { className: 'dsh-wb-guide-title' }, '装上「Buddy 陪伴精灵」，功能才齐全'),
              h('div', { className: 'dsh-wb-guide-desc' }, '主题只负责外观。每轮模型标签、会话内搜索、概览卡、增强提示词、宠物立牌与桌宠窗在独立包 dsh-familiars 里；装好自动协作，装完重启 DSH 生效。'),
              h('div', { className: 'dsh-wb-guide-cmd' },
                h('button', {
                  type: 'button',
                  className: 'dsh-wb-btn',
                  disabled: guideInstall === 'installing' || guideInstall === 'restart' || guideInstall === 'done',
                  onClick: installFamiliars,
                },
                  guideInstall === 'installing' ? '正在安装…'
                    : guideInstall === 'restart' ? '已安装，重启 DSH 生效'
                      : guideInstall === 'done' ? '已安装' : '安装 Buddy 陪伴精灵'),
              ),
              guideError !== '' ? h('div', { className: 'dsh-wb-guide-err' }, guideError) : null,
            ),
            h('button', {
              type: 'button',
              className: 'dsh-wb-guide-close',
              'aria-label': '不再提示',
              title: '不再提示',
              onClick: dismissGuide,
            }, '×'),
          ) : null,
          h(Row, {
            label: '启用 WorkBuddy 主题',
            desc: '关闭后立即回到 DSH 默认配色与字体，开关状态记在本机。',
            control: h(Segmented, {
              value: on ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                try {
                  ON_SWITCH.call(next)
                } catch (error) {
                  console.warn('[dsh-workbuddy-theme] 切换主题失败：', error)
                }
                setOn(next)
              },
            }),
          }),
          h('div', { className: 'dsh-wb-settings-tabs', role: 'tablist', 'aria-label': '主题设置分类' },
            SETTINGS_TABS.map((tab, index) => h('button', {
              key: tab.id,
              id: 'dsh-wb-settings-tab-' + tab.id,
              type: 'button',
              role: 'tab',
              'aria-selected': settingsTab === tab.id ? 'true' : 'false',
              'aria-controls': 'dsh-wb-settings-panel-' + tab.id,
              tabIndex: settingsTab === tab.id ? 0 : -1,
              onClick: () => setSettingsTab(tab.id),
              onKeyDown: (event) => onSettingsTabKeyDown(event, index),
            }, tab.label)),
          ),
          settingsPage('appearance',
          h(Row, {
            label: 'HarmonyOS Sans SC 字体',
            desc: fontStatus !== ''
              ? fontStatus
              : on
                ? FONT_DESC
                : '需先启用 WorkBuddy 主题。' + FONT_OFF_DESC,
            control: h(Segmented, {
              value: bundledFont ? 'on' : 'off',
              options: [
                { id: 'on', label: '开', disabled: !on },
                { id: 'off', label: '关' },
              ],
              onChange: (id) => {
                const next = id === 'on'
                if (!next) {
                  writeBundledFont(false)
                  setFontStatus('')
                  removeFontFace()
                  REAPPLY.call()
                  return
                }
                writeBundledFont(true)
                setFontStatus('正在检查本机字体…')
                ensureFont().then((result) => {
                  // 期间用户可能又关掉了；以落盘状态为准，别把样式装回来。
                  if (!bundledFontEnabled()) { setFontStatus(''); return }
                  if (!result.ok) {
                    writeBundledFont(false)
                    setFontStatus(fontFailureText(result.reason))
                    REAPPLY.call()
                    return
                  }
                  installFontFace()
                  REAPPLY.call()
                  verifyFontFace().then((check) => {
                    if (!bundledFontEnabled()) return
                    if (!check.ok) {
                      console.info('[dsh-workbuddy-theme] 字体加载失败：', check.reason, document.fonts?.status)
                      writeBundledFont(false)
                      setFontStatus(fontFailureText(check.reason))
                      removeFontFace()
                      REAPPLY.call()
                      return
                    }
                    setFontStatus('字体已生效')
                  })
                })
              },
            }),
          }),
          h('div', { className: 'dsh-wb-row dsh-wb-row-stack' },
            h('div', { className: 'dsh-wb-row-main' },
              h('div', { className: 'dsh-wb-row-label' }, '外观皮肤'),
              h('div', { className: 'dsh-wb-row-desc' }, '默认系统外观（WorkBuddy 薄荷绿）；选中皮肤后接管背景、侧栏、气泡、边框与主色，交互色三档随之禁用，仅作用于浅色主题。'),
            ),
            h('div', { className: 'dsh-wb-skins', role: 'radiogroup', 'aria-label': '外观皮肤' },
              h(SkinCard, {
                key: 'system',
                name: '系统（默认）',
                sub: '薄荷绿',
                selected: skin === '',
                vars: {
                  '--bk-bg': 'var(--dsw-alias-bg-base)',
                  '--bk-side': 'var(--dsw-specific-sidebar-fill)',
                  '--bk-card': 'var(--dsw-alias-bg-layer-1)',
                  '--bk-bubble': 'var(--wb-bubble-fill)',
                  '--bk-line': 'var(--wb-border)',
                  '--bk-accent': (ACCENTS[accent] ?? ACCENTS.mint)['--wb-control-on'].light,
                },
                onSelect: () => pickSkin(''),
                onHover: () => previewSkin(''),
                onLeave: () => endSkinPreview(),
              }),
              SKIN_PRESETS.map((preset) => h(SkinCard, {
                key: preset.id,
                name: preset.name,
                sub: '',
                selected: skin === preset.id,
                vars: skinPreviewVars(preset),
                onSelect: () => pickSkin(preset.id),
                onHover: () => previewSkin(preset.id),
                onLeave: () => endSkinPreview(),
              })),
            ),
          ),
          h(Row, {
            label: '交互色',
            desc: skin === ''
              ? '按钮、开关、复选框、发送键、光标与选中色共用；切换时 200ms 淡入。'
              : '已由皮肤提供，切回「系统」后可手动选择。',
            control: h(Segmented, {
              value: accent,
              options: [
                { id: 'mint', label: '薄荷绿', disabled: skin !== '' },
                { id: 'indigo', label: '靛蓝', disabled: skin !== '' },
                { id: 'amber', label: '琥珀', disabled: skin !== '' },
              ],
              onChange: (id) => {
                writeAccent(id)
                try {
                  REAPPLY.call()
                } catch (error) {
                  console.warn('[dsh-workbuddy-theme] 切换交互色失败：', error)
                }
                setAccent(id)
              },
            }),
          }),
          h(Row, {
            label: '字号密度',
            desc: '紧凑 13px / 宽松 15px；标准档跟随宿主设置里的字号调节。',
            control: h(Segmented, {
              value: density,
              options: [{ id: 'compact', label: '紧凑' }, { id: 'standard', label: '标准' }, { id: 'roomy', label: '宽松' }],
              onChange: (id) => {
                writeDensity(id)
                try {
                  REAPPLY.call()
                } catch (error) {
                  console.warn('[dsh-workbuddy-theme] 切换字号密度失败：', error)
                }
                setDensity(id)
              },
            }),
          }),
          ),
          settingsPage('layout',
          h(Row, {
            label: '会话列表密度',
            desc: '只调整侧栏会话行高度、内边距和文字字号，不影响正文密度。',
            control: h(Segmented, {
              value: sessionDensity,
              options: [{ id: 'compact', label: '紧凑' }, { id: 'standard', label: '标准' }, { id: 'roomy', label: '宽松' }],
              onChange: (id) => {
                writeSessionListDensity(id)
                setSessionDensity(id)
              },
            }),
          }),
          h(Row, {
            label: '应用导航坞',
            desc: '把宿主全局面板拆成独立左轨，更新操作与账号入口落在左轨底部，右侧保留工作区与会话列表；入口切换和「更多」菜单里的固定操作都沿用宿主。拖动入口排序，聚焦后也可按 Alt+↑/↓ 微调。',
            control: h(Segmented, {
              value: navDock ? 'on' : 'off',
              options: [{ id: 'on', label: '开', disabled: !on }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeNavDock(next)
                setNavDock(next)
              },
            }),
          }),
          h(Row, {
            label: '导航轨模式',
            desc: navDock && on ? 'Mini 只显示图标；完整模式同时显示入口名称。收起整个侧栏时使用宿主原生收起态。' : '需先启用主题和应用导航坞。',
            control: h(Segmented, {
              value: navMode,
              options: [
                { id: 'mini', label: 'Mini', disabled: !on || !navDock },
                { id: 'full', label: '完整', disabled: !on || !navDock },
              ],
              onChange: (id) => {
                writeNavDockMode(id)
                setNavMode(id)
              },
            }),
          }),
          h(Row, {
            label: '导航坞沉浸光感',
            desc: navDock && on ? '指针划过入口时留下接近白光的柔光轨迹和细光尘，离开后自然消散；遵循系统减少动态效果设置。' : '需先启用主题和应用导航坞。',
            control: h(Segmented, {
              value: navLight ? 'on' : 'off',
              options: [{ id: 'on', label: '开', disabled: !on || !navDock }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeNavDockLight(next)
                setNavLight(next)
              },
            }),
          }),
          h(Row, {
            label: '自动化任务卡片',
            desc: '自动化任务改为 WorkBuddy 定时任务的双列卡片：显示任务描述和启用开关；关闭后恢复宿主原样。',
            control: h(Segmented, {
              value: automationCards ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeAutomationCards(next)
                setAutomationCards(next)
              },
            }),
          }),
          ),
          settingsPage('conversation',
          h(Row, {
            label: '代码块外观',
            desc: '代码块使用圆角、浅灰底和细边框，并切换 WorkBuddy 深浅色语法色板。',
            control: h(Segmented, {
              value: codehl ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeCodehl(next)
                setCodehl(next)
              },
            }),
          }),
          h(Row, {
            label: '坤坤运球',
            desc: '透明底运球小人（原动图 89 帧抠图，浅深背景都融得进去）出现在三处：每条回复的时间后面（非最新轮悬停才显示）、思考行耗时后面、流式输出的文字末尾。',
            control: h(Segmented, {
              value: kunGif ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeKunGif(next)
                setKunGif(next)
              },
            }),
          }),
          h(Row, {
            label: '会话历史导航',
            desc: '增强宿主左侧自带的轮次导航：那列横线在悬停时向右展开玻璃列表，列出全部用户消息（可滚动），点击平滑跳到该条；原生单轮预览被替换，关掉恢复宿主原样。',
            control: h(Segmented, {
              value: historyNav ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeHistoryNav(next)
                setHistoryNav(next)
              },
            }),
          }),
          h(Row, {
            label: '上下文卡片',
            desc: '输入区左侧换用 WorkBuddy 风格圆环卡片：常驻显示上下文占用百分比，点击弹出分类明细（系统提示词/工具/对话消息/MCP/技能）；宿主原生圆环隐藏，关掉恢复宿主原样。',
            control: h(Segmented, {
              value: contextCard ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeContextCard(next)
                setContextCard(next)
              },
            }),
          }),
          h(Row, {
            label: '模型切换提示',
            desc: '对话中途换模型时，会话流末尾插一条「模型已从 A 更换为 B」分隔线，并弹出全局提示（降低性能/积分消耗增加的警示）；空会话换模型不提示。关掉后不插线、不弹窗。',
            control: h(Segmented, {
              value: modelSwitch ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeModelSwitch(next)
                setModelSwitch(next)
              },
            }),
          }),
          h(Row, {
            label: '输入框占位提示',
            desc: '空输入框里轮播 6 条 WorkBuddy 风格引导语（@ 文件、/ 命令、换行与搜索快捷键等）替代宿主固定提示；关掉回退宿主原样。新会话或刷新后生效。',
            control: h(Segmented, {
              value: placeholder ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writePlaceholder(next)
                setPlaceholderState(next)
              },
            }),
          }),
          ),
          settingsPage('components',
          h(Row, {
            label: '账号菜单外观入口',
            desc: '左下角账号菜单在「设置」下面多一条「外观」，点击弹出独立的外观设置弹窗（皮肤预览卡 + 主题色，悬停试穿、点击即生效，与设置页同款）；关掉后菜单保持宿主原样（下次弹出生效）。',
            control: h(Segmented, {
              value: menuEntry ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeMenuEntryEnabled(next)
                setMenuEntry(next)
              },
            }),
          }),
          h(Row, {
            label: '列表动效',
            desc: '侧栏会话与工具行悬停 0.15s 缓动淡入、按住再深一档，发送按钮按压变深；量自 WorkBuddy 动效令牌。',
            control: h(Segmented, {
              value: motion ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeMotion(next)
                setMotion(next)
              },
            }),
          }),
          h(Row, {
            label: '图标',
            desc: '工具行 7 类、发送钮（纸飞机）、新建会话钮（方框笔）换成 WorkBuddy 的 lucide 图标；关掉回退 DSH 自绘图标。',
            control: h(Segmented, {
              value: icons ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeIcons(next)
                setIcons(next)
              },
            }),
          }),
          h(Row, {
            label: '浮层皮肤',
            desc: '右键菜单、模型下拉、账号菜单、toast、滚动条与会话面板统一成 WorkBuddy 浅色浮层：白卡、圆角 12、软阴影、hover 5% 黑；暗色一律沿用宿主。',
            control: h(Segmented, {
              value: surface ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeSurface(next)
                setSurface(next)
              },
            }),
          }),
          ),
          settingsPage('startup',
          h(Row, {
            label: '启动动画',
            desc: 'DSH 启动加载时用整页 SVG 动画（品牌光场 + 星芒涟漪）替代宿主加载页；关掉回退宿主原始加载页。下次启动生效。',
            control: h(Segmented, {
              value: bootSplash ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeBootSplash(next)
                setBootSplash(next)
              },
            }),
          }),
          h(Row, {
            label: '自定义启动动画',
            desc: bootSvgOpen
              ? '粘贴一个完整 SVG（≤300KB）整页覆盖内置动画。宽高会强制铺满，没写 viewBox 时按 width/height 或内容自动适配。只保留图形与样式：脚本、事件属性、外链资源会被剔除。'
              : bootSvgStatus !== ''
                ? bootSvgStatus
                : bootSvg !== ''
                  ? '已使用自定义 SVG（约 ' + Math.max(1, Math.round(bootSvg.length / 1024)) + 'KB），内置的加载提示会一并被替换。下次启动生效。'
                  : '粘贴自己的 SVG 整页覆盖内置动画；留空则用内置的光场星芒。可用 var(--wb-boot-accent)、var(--wb-boot-canvas) 等启动页变量跟随皮肤与深浅色。下次启动生效。',
            control: bootSvgOpen
              ? h('div', { className: 'dsh-wb-reset-actions' },
                h('button', {
                  type: 'button',
                  className: 'dsh-wb-btn',
                  onClick: () => { setBootSvgOpen(false); setBootSvgStatus('') },
                }, '收起'),
              )
              : h('div', { className: 'dsh-wb-reset-actions' },
                h('button', {
                  type: 'button',
                  className: 'dsh-wb-btn',
                  onClick: () => {
                    setBootSvgText(bootSvg)
                    setBootSvgOpen(true)
                    setBootSvgStatus('')
                  },
                }, bootSvg !== '' ? '更换 SVG' : '自定义 SVG'),
                h('button', {
                  type: 'button',
                  className: 'dsh-wb-btn',
                  onClick: () => previewBootSplash(),
                }, '预览'),
                bootSvg !== ''
                  ? h('button', {
                    type: 'button',
                    className: 'dsh-wb-btn',
                    onClick: () => {
                      writeCustomBootSvg('')
                      setBootSvg('')
                      setBootSvgStatus('已恢复内置动画，下次启动生效')
                    },
                  }, '恢复内置')
                  : null,
              ),
          }),
          bootSvgOpen ? h('div', { className: 'dsh-wb-row dsh-wb-row-stack' },
            h('div', { className: 'dsh-wb-row-main' },
              h('div', { className: 'dsh-wb-row-label' }, 'SVG 源码'),
              h('div', { className: 'dsh-wb-row-desc' }, bootSvgStatus !== ''
                ? bootSvgStatus
                : '粘贴完整 <svg>…</svg>' + (bootSvgText !== '' ? '；当前 ' + bootSvgText.length + ' 字符（上限 300KB）' : '。')),
            ),
            h('textarea', {
              className: 'dsh-wb-import-box',
              rows: 8,
              spellCheck: false,
              placeholder: '<svg viewBox="0 0 1440 900" xmlns="http://www.w3.org/2000/svg">…</svg>',
              value: bootSvgText,
              onChange: (event) => setBootSvgText(event.target.value),
            }),
            h('div', { className: 'dsh-wb-reset-actions' },
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => {
                  const raw = bootSvgText.trim()
                  const check = validateBootSvg(raw)
                  if (!check.ok) { setBootSvgStatus('保存失败：' + check.message); return }
                  if (!writeCustomBootSvg(raw)) { setBootSvgStatus('保存失败：本机存储不可写'); return }
                  setBootSvg(raw)
                  setBootSvgOpen(false)
                  setBootSvgStatus('已保存，下次启动生效')
                },
              }, '保存'),
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => previewBootSplash(),
              }, '预览'),
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => {
                  setBootSvgOpen(false)
                  setBootSvgText(bootSvg)
                  setBootSvgStatus('')
                },
              }, '取消'),
            ),
          ) : null,
          ),
          settingsPage('advanced',
          h(Row, {
            label: '恢复默认 / 导出',
            desc: exportStatus !== ''
              ? exportStatus
              : '恢复默认清空本机全部 WorkBuddy 设置并回退宿主原生（立即生效）；导出把当前设置复制成 JSON。',
            control: h('div', { className: 'dsh-wb-reset-actions' },
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => {
                  const config = {}
                  try {
                    for (const key of Object.keys(localStorage)) {
                      if (key.startsWith('dsh-workbuddy-theme:')) config[key.slice('dsh-workbuddy-theme:'.length)] = localStorage.getItem(key)
                    }
                    navigator.clipboard.writeText(JSON.stringify(config, null, 2))
                      .then(() => setExportStatus('已导出并复制到剪贴板'))
                      .catch(() => setExportStatus('复制失败：浏览器拒绝了剪贴板权限'))
                  } catch {
                    setExportStatus('导出失败：本机存储不可读')
                  }
                },
              }, '导出配置'),
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => {
                  setImportOpen(!importOpen)
                  setExportStatus('')
                },
              }, importOpen ? '收起导入' : '导入配置'),
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn is-danger',
                onClick: () => {
                  try {
                    for (const key of Object.keys(localStorage)) {
                      if (key.startsWith('dsh-workbuddy-theme:')) localStorage.removeItem(key)
                    }
                  } catch { /* 隐私模式写不了，忽略 */ }
                  try { ON_SWITCH.call(true) } catch { /* 宿主拒绝时保持现状 */ }
                  setOn(true)
                  setBundledFont(bundledFontEnabled())
                  setFontStatus('')
                  removeFontFace()
                  setAccent(accentChoice())
                  setDensity(densityChoice())
                  setSessionDensity(sessionListDensityChoice())
                  applySessionListDensity()
                  setSkin(skinChoice())
                  setCodehl(codehlEnabled())
                  setMotion(motionEnabled())
                  setIcons(iconsEnabled())
                  setKunGif(kunGifEnabled())
                  setSurface(true)
                  setAutomationCards(automationCardsEnabled())
                  setNavDock(navDockEnabled())
                  setNavMode(navDockMode())
                  setNavLight(navDockLightEnabled())
                  setBootSplash(bootSplashEnabled())
                  setBootSvg(customBootSvg())
                  setBootSvgOpen(false)
                  setBootSvgText('')
                  setBootSvgStatus('')
                  setImportOpen(false)
                  setImportText('')
                  setExportStatus('已恢复默认设置')
                },
              }, '恢复默认'),
            ),
          }),
          importOpen ? h('div', { className: 'dsh-wb-row dsh-wb-row-stack' },
            h('div', { className: 'dsh-wb-row-main' },
              h('div', { className: 'dsh-wb-row-label' }, '导入配置'),
              h('div', { className: 'dsh-wb-row-desc' }, '粘贴「导出配置」复制出的 JSON；只恢复白名单键（主题开关、字体、交互色、密度、皮肤、宠物、各功能开关、自定义启动 SVG、增强模型与风格），未知或非法值忽略。'),
            ),
            h('textarea', {
              className: 'dsh-wb-import-box',
              rows: 5,
              spellCheck: false,
              placeholder: '{"accent": "indigo", "density": "compact", ...}',
              value: importText,
              onChange: (event) => setImportText(event.target.value),
            }),
            h('div', { className: 'dsh-wb-reset-actions' },
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => {
                  const raw = importText.trim()
                  if (raw === '') { setExportStatus('导入失败：内容为空'); return }
                  let parsed
                  try { parsed = JSON.parse(raw) } catch { setExportStatus('导入失败：不是有效 JSON'); return }
                  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
                    setExportStatus('导入失败：应为键值对象（导出文件的格式）')
                    return
                  }
                  const IMPORT_KEYS = [
                    'enabled', 'bundled-font', 'accent', 'density', 'session-density', 'skin',
                    'codehl', 'motion', 'icons', 'kun-gif', 'surface', 'history-nav', 'automation-cards', 'nav-dock', 'nav-dock-mode', 'nav-dock-order', 'nav-dock-light', 'boot-splash', 'boot-svg',
                  ]
                  let applied = 0
                  try {
                    for (const key of IMPORT_KEYS) {
                      if (!Object.prototype.hasOwnProperty.call(parsed, key)) continue
                      const value = parsed[key]
                      const limit = key === 'boot-svg' ? BOOT_SVG_LIMIT : key === 'nav-dock-order' ? 4000 : 200
                      if (typeof value !== 'string' || value.length > limit) continue
                      if (key === 'boot-svg' && (value === '' || !validateBootSvg(value).ok)) continue
                      localStorage.setItem('dsh-workbuddy-theme:' + key, value)
                      applied += 1
                    }
                  } catch { setExportStatus('导入失败：本机存储不可写'); return }
                  if (applied === 0) { setExportStatus('导入失败：没有可识别的白名单键'); return }
                  // 即时生效：令牌/密度/皮肤走 REAPPLY，其余开关走各自 gate。
                  try { ON_SWITCH.call(isEnabled()) } catch { /* 忽略 */ }
                  try { REAPPLY.call() } catch { /* 忽略 */ }
                  try { applySessionListDensity() } catch { /* 忽略 */ }
                  try {
                    applyCodehlGate()
                    applySurfaceGate()
                    applyMotionGate()
                    applyIconsGate()
                    applyKunGifGate()
                    applyHistoryNavGate()
                    applyAutomationCardsGate()
                    applyNavDockGate()
                    applyNavDockLightGate()
                    notifyGate()
                  } catch { /* 单个 gate 失败不影响其余 */ }
                  try {
                    if (bundledFontEnabled()) installFontFace()
                    else removeFontFace()
                  } catch { /* 忽略 */ }
                  setOn(isEnabled())
                  setBundledFont(bundledFontEnabled())
                  setAccent(accentChoice())
                  setDensity(densityChoice())
                  setSessionDensity(sessionListDensityChoice())
                  applySessionListDensity()
                  setSkin(skinChoice())
                  setCodehl(codehlEnabled())
                  setMotion(motionEnabled())
                  setIcons(iconsEnabled())
                  setKunGif(kunGifEnabled())
                  setSurface(surfaceEnabled())
                  setHistoryNav(historyNavEnabled())
                  setNavDock(navDockEnabled())
                  setNavMode(navDockMode())
                  setNavLight(navDockLightEnabled())
                  setBootSplash(bootSplashEnabled())
                  setBootSvg(customBootSvg())
                  setBootSvgOpen(false)
                  setBootSvgText('')
                  setBootSvgStatus('')
                  setImportOpen(false)
                  setImportText('')
                  setExportStatus('已导入 ' + applied + ' 项配置')
                },
              }, '应用导入'),
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => { setImportOpen(false); setImportText(''); setExportStatus('') },
              }, '取消'),
            ),
          ) : null,
          h(Row, { label: '配色', desc: '由 --dsw-static-* 静态色阶整体重排，明暗两态各自成对。', control: h('span', { className: 'dsh-wb-row-label' }, '浅色 / 跟随系统') }),
          h(Row, { label: '对话栏宽度', desc: '默认 848px；窗口宽于 1681px 时 1008px；仍可用宽度手柄拖拽覆盖。' }),
          h(Row, { label: '已知取舍', desc: '中性 14 档明暗同值；深色是「跟随」而非逐档复刻。' }),
          h(Row, {
            label: '适配状态',
            desc: '宿主升级改了类名时，结构层自动停用并在这里与会话头胶囊提示；配色不受影响。',
            control: h('span', {
              className: 'dsh-wb-row-label',
              style: drift ? { color: '#d97706' } : undefined,
            }, drift ? '适配失效 · 请更新插件' : '正常'),
          }),
          h('div', { className: 'dsh-wb-panel-title', style: { marginTop: 14 } }, '控件预览'),
          h('div', { className: 'dsh-wb-panel-hint' }, '主题当前实际生效的效果；哪一项看着不对，就是那一处坏了。'),
          h('div', { className: 'dsh-wb-preview' },
            h(PreviewItem, { label: '复选框' },
              h('input', { type: 'checkbox', defaultChecked: true }),
              h('input', { type: 'checkbox' }),
            ),
            h(PreviewItem, { label: '单选框' },
              h('input', { type: 'radio', defaultChecked: true }),
              h('input', { type: 'radio' }),
            ),
            h(PreviewItem, { label: '开关' },
              h(SwitchReplica, { on: true }),
              h(SwitchReplica, { on: false }),
            ),
            h(PreviewItem, { label: '交互色' }, h(Swatch, { fill: 'var(--wb-control-on)' })),
            h(PreviewItem, { label: '用户气泡' }, h(Swatch, { fill: 'var(--wb-bubble-fill)' })),
            h(PreviewItem, { label: '文字层级' },
              h('span', { style: { color: 'var(--dsw-alias-label-primary)' } }, '一'),
              h('span', { style: { color: 'var(--dsw-alias-label-secondary)' } }, '二'),
              h('span', { style: { color: 'var(--dsw-alias-label-tertiary)' } }, '三'),
            ),
          ),
          ),
        )
      }
    }

    /** 一次性把 P2 的四个槽位挂上。任何一个槽位未声明都不影响其它几项。 */
    /* ---------------- Composer dock 上下文卡片（WorkBuddy B2 形态） ----------------
     * 镜像 WorkBuddy 5.13.1 的「上下文用量」卡片：32×32 圆环触发器 + 280px 弹层
     * （大数字百分比 + 分段条 + 图例行），挂在 conversation.composer.dock（order 3），
     * 原生 ContextMeter 由 CSS 在 html[data-dsh-wb-context-card="on"] 下隐藏。
     * 数据用 DSH 实有口径：
     *  - useProjection('contextPressure') → 百分比 / 已用 / 窗口（provider 锚定）
     *  - useProjection('contextBreakdown') → 系统 / 工具（含 MCP）/ 对话 三段（启发式，标 ~）
     *  - MCP 与 Skills 没有独立 token 数，改成计数行
     *    （HOST_CTX.remote.mcpManager.watch / remote.skills.list，弹层开着才拉）。
     * 占用未知（还没跑过请求）或开关关掉时不渲染，与原生显隐口径一致。 */
    /** token 数的紧凑写法：<1000 原样、<1M 一位小数 K、其余 M。 */
    function wbCompact(n) {
      if (n < 1000) return String(n)
      if (n < 1000000) return (n / 1000).toFixed(1) + 'K'
      return (n / 1000000).toFixed(1) + 'M'
    }

    /** contextPressure 投影 → {used, window, percent}；窗口或已用缺失（还没跑过请求）返回 null。 */
    function wbContextOccupancy(pressure) {
      if (pressure === null || pressure === undefined) return null
      const projected = typeof pressure.projectedTokens === 'number' ? pressure.projectedTokens : 0
      const used = projected > 0 ? projected
        : (typeof pressure.pressureTokens === 'number' ? pressure.pressureTokens : null)
      const win = typeof pressure.contextWindow === 'number' ? pressure.contextWindow : null
      if (used === null || win === null || win <= 0) return null
      return { used, window: win, percent: Math.min(100, Math.max(0, Math.round(used / win * 100))) }
    }

    function makeContextCard(React) {
      const CIRC = 2 * Math.PI * 7

      // 渲染期崩溃边界：rc.2 起条目崩一次即被宿主终身剔除（abdication），
      // 兜住只损失本卡片一次渲染，不丢整格。
      class CtxCardBoundary extends React.Component {
        constructor(p) { super(p); this.state = { err: null } }
        static getDerivedStateFromError(err) { return { err: String(err && err.message || err) } }
        componentDidCatch(err) { try { console.error('[dsh-workbuddy-theme] 上下文卡片渲染失败', err) } catch { /* 忽略 */ } }
        render() { return this.state.err === null ? this.props.children : null }
      }

      function ringSvg(percent) {
        return React.createElement('svg', { width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': 'true' },
          React.createElement('circle', { cx: 8, cy: 8, r: 7, fill: 'none', className: 'dsh-wb-ctxcard-track', strokeWidth: 2 }),
          React.createElement('circle', {
            cx: 8, cy: 8, r: 7, fill: 'none', className: 'dsh-wb-ctxcard-progress', strokeWidth: 2,
            strokeLinecap: 'round',
            strokeDasharray: (CIRC * percent / 100).toFixed(2) + ' ' + CIRC.toFixed(2),
            transform: 'rotate(-90 8 8)',
          }),
        )
      }

      function WorkBuddyContextCardInner(props) {
        const useProjection = props && props.useProjection
        const sessionId = props && props.sessionId
        const useDocumentPortal = props && props.useDocumentPortal
        const remote = hostRemote()

        const pressure = typeof useProjection === 'function' ? useProjection('contextPressure') : undefined
        const breakdown = typeof useProjection === 'function' ? useProjection('contextBreakdown') : undefined
        const occ = wbContextOccupancy(pressure)
        // useDocumentPortal 必须和 useState/useEffect 一样无条件调用：
        // gate/occ 会随开关与投影更新变化，放在提前 return 之后会在
        // 重渲染时多出 hook，直接炸掉整个槽位入口。
        const Portal = typeof useDocumentPortal === 'function' ? useDocumentPortal() : null

        const [gate, setGate] = React.useState(() => isEnabled() && contextCardEnabled())
        const [open, setOpen] = React.useState(false)
        const [pos, setPos] = React.useState(null)
        const [mcpRows, setMcpRows] = React.useState(null)
        const [skillList, setSkillList] = React.useState(null)
        const triggerRef = React.useRef(null)
        const panelRef = React.useRef(null)

        // 开关走 gateListeners 广播（writeContextCard → notifyGate），即刻显隐。
        React.useEffect(() => {
          const fn = () => setGate(isEnabled() && contextCardEnabled())
          gateListeners.add(fn)
          return () => { gateListeners.delete(fn) }
        }, [])

        // 打开期间：定位（触发器正上方、右对齐）、外点关闭、Esc 关闭、拉 MCP/Skills。
        React.useEffect(() => {
          if (!open) return undefined
          const update = () => {
            const el = triggerRef.current
            if (el === null) return
            const rect = el.getBoundingClientRect()
            setPos({
              left: Math.max(12, Math.min(rect.right - 280, window.innerWidth - 292)),
              bottom: Math.max(8, window.innerHeight - rect.top + 8),
            })
          }
          const onPointer = (e) => {
            const t = e.target
            if (panelRef.current !== null && panelRef.current.contains(t)) return
            if (triggerRef.current !== null && triggerRef.current.contains(t)) return
            setOpen(false)
          }
          const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
          update()
          window.addEventListener('resize', update)
          document.addEventListener('pointerdown', onPointer, true)
          document.addEventListener('keydown', onKey)

          const ac = new AbortController()
          let disposed = false
          let stream = null
          if (remote !== null) {
            ;(async () => {
              try {
                const res = await remote.skills.list({ sessionId }, ac.signal)
                if (disposed || !res) return
                if (res.ok) setSkillList(res.value && Array.isArray(res.value.skills) ? res.value.skills : [])
                else setSkillList([])
              } catch { if (!disposed) setSkillList([]) }
            })()
            ;(async () => {
              try {
                stream = remote.$stream({
                  name: 'WorkBuddyContextCard MCP',
                  open: (signal) => remote.mcpManager.watch(signal),
                  ended: () => new Error('MCP watch stream ended'),
                })
                for await (const item of stream) {
                  if (disposed) break
                  if (item && item.value) {
                    setMcpRows(Array.isArray(item.value) ? item.value : [])
                    if (item.accept) item.accept()
                  }
                }
              } catch { /* 流失败即停，保留最后一次快照 */ }
            })()
          }

          return () => {
            disposed = true
            window.removeEventListener('resize', update)
            document.removeEventListener('pointerdown', onPointer, true)
            document.removeEventListener('keydown', onKey)
            try { if (stream && stream.dispose) stream.dispose() } catch { /* 忽略 */ }
            try { ac.abort() } catch { /* 忽略 */ }
          }
        }, [open, remote, sessionId])

        if (!gate || occ === null || Portal === null) return null

        const sys = breakdown && typeof breakdown.systemTokens === 'number' ? breakdown.systemTokens : null
        const tools = breakdown && typeof breakdown.toolsTokens === 'number' ? breakdown.toolsTokens : null
        const msg = breakdown && typeof breakdown.messageTokens === 'number' ? breakdown.messageTokens : null
        const rows = [
          { key: 'sp', label: '系统提示词', val: sys },
          { key: 'tools', label: '工具及子智能体（含 MCP）', val: tools },
          { key: 'conv', label: '对话消息', val: msg },
        ]
        const total = rows.reduce((a, r) => a + (r.val !== null && r.val > 0 ? r.val : 0), 0)
        const segs = total > 0
          ? rows.filter((r) => r.val !== null && r.val > 0).map((r) => ({ key: r.key, pct: r.val / total * 100 }))
          : [{ key: 'rest', pct: 100 }]

        return React.createElement(React.Fragment, null,
          React.createElement('div', {
            ref: triggerRef,
            className: 'dsh-wb-ctxcard-trigger' + (open ? ' is-open' : ''),
            role: 'button',
            tabIndex: 0,
            'aria-expanded': open ? 'true' : 'false',
            'aria-label': '上下文已用 ' + occ.percent + '%',
            title: occ.percent + '% · ' + wbCompact(occ.used) + ' / ' + wbCompact(occ.window) + ' 上下文已用',
            onClick: () => setOpen(!open),
            onKeyDown: (e) => {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(!open) }
            },
          }, ringSvg(occ.percent),
            React.createElement('span', { className: 'dsh-wb-ctxcard-reading' }, occ.percent + '%'),
          ),
          open && pos !== null && React.createElement(Portal, null,
            React.createElement('div', {
              ref: panelRef,
              className: 'dsh-wb-ctxcard-pop',
              role: 'dialog',
              'aria-label': '上下文用量',
              style: { left: pos.left + 'px', bottom: pos.bottom + 'px' },
            },
              React.createElement('div', { className: 'dsh-wb-ctxcard-head' },
                React.createElement('span', { className: 'dsh-wb-ctxcard-title' }, '上下文用量'),
                React.createElement('button', {
                  type: 'button', className: 'dsh-wb-ctxcard-close', 'aria-label': '关闭',
                  onClick: () => setOpen(false),
                },
                  React.createElement('svg', { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' },
                    React.createElement('line', { x1: 4, y1: 4, x2: 12, y2: 12 }),
                    React.createElement('line', { x1: 12, y1: 4, x2: 4, y2: 12 }),
                  ),
                ),
              ),
              React.createElement('div', { className: 'dsh-wb-ctxcard-stats' },
                React.createElement('span', { className: 'dsh-wb-ctxcard-pc' }, occ.percent + '%'),
                React.createElement('span', { className: 'dsh-wb-ctxcard-used' },
                  React.createElement('span', null, '已使用'),
                  React.createElement('span', null, wbCompact(occ.used) + ' / ' + wbCompact(occ.window)),
                ),
              ),
              React.createElement('div', { className: 'dsh-wb-ctxcard-bartrack' },
                React.createElement('div', { className: 'dsh-wb-ctxcard-barfill', style: { width: occ.percent + '%' } },
                  segs.map((s) => React.createElement('i', { key: s.key, className: 'seg-' + s.key, style: { width: s.pct.toFixed(2) + '%' } })),
                ),
              ),
              React.createElement('div', { className: 'dsh-wb-ctxcard-legend' },
                rows.map((r) => React.createElement('div', { key: r.key, className: 'dsh-wb-ctxcard-lrow' },
                  React.createElement('span', { className: 'dsh-wb-ctxcard-dot seg-' + r.key, 'aria-hidden': 'true' }),
                  React.createElement('span', { className: 'dsh-wb-ctxcard-lname' }, r.label),
                  React.createElement('span', { className: 'dsh-wb-ctxcard-lval' }, r.val !== null ? '~' + wbCompact(r.val) + ' 个 token' : '—'),
                )),
                mcpRows !== null && React.createElement('div', { className: 'dsh-wb-ctxcard-lrow' },
                  React.createElement('span', { className: 'dsh-wb-ctxcard-ico', 'aria-hidden': 'true' },
                    React.createElement('svg', { width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' },
                      React.createElement('path', { d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' }),
                      React.createElement('path', { d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' }),
                    ),
                  ),
                  React.createElement('span', { className: 'dsh-wb-ctxcard-lname' }, '连接器及MCP'),
                  React.createElement('span', { className: 'dsh-wb-ctxcard-lval' },
                    mcpRows.length === 0 ? '未配置' : (() => {
                      const connected = mcpRows.filter((r) => r && r.status && r.status.state === 'connected')
                      const toolsCount = connected.reduce((a, r) => a + (r.status && typeof r.status.toolCount === 'number' ? r.status.toolCount : 0), 0)
                      return connected.length + '/' + mcpRows.length + ' 已连接 · ' + toolsCount + ' 工具'
                    })(),
                  ),
                ),
                skillList !== null && React.createElement('div', { className: 'dsh-wb-ctxcard-lrow' },
                  React.createElement('span', { className: 'dsh-wb-ctxcard-ico', 'aria-hidden': 'true' },
                    React.createElement('svg', { width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' },
                      React.createElement('path', { d: 'm12 3 9 5-9 5-9-5 9-5Z' }),
                      React.createElement('path', { d: 'm3 13 9 5 9-5' }),
                    ),
                  ),
                  React.createElement('span', { className: 'dsh-wb-ctxcard-lname' }, '技能'),
                  React.createElement('span', { className: 'dsh-wb-ctxcard-lval' },
                    skillList.length === 0
                      ? '无'
                      : skillList.length + ' 个（模型可调用 ' + skillList.filter((s) => s && s.modelInvocable).length + '）',
                  ),
                ),
              ),
            ),
          ),
        )
      }

      return function WorkBuddyContextCard(props) {
        return React.createElement(CtxCardBoundary, null, React.createElement(WorkBuddyContextCardInner, props))
      }
    }
    /** 会话历史导航增强：样式与动画照搬 WorkBuddy 5.13.1 的
     *  .conversation-history-navigation，水平镜像到宿主左侧轮次轨。
     *
     *  WorkBuddy app.asar 实测值：
     *    收起宽 40 / 面板 96–320 / 最高 400 / 条目 26 / 紧凑步进 14 /
     *    展开步进 28 / 首条 21 / 展开 .543s cubic-bezier(.16,1,.3,1) /
     *    收起 .343s cubic-bezier(.45,0,.3,1) / 悬停开 60ms、关 180ms /
     *    543ms 落定后切 .18s standard / 滚动提交期禁用过渡；
     *    横线收起 8px、悬停 16px、活跃 24px；文字 12/20，悬停位移 8px。
     *
     *  镜像：WorkBuddy 靠右（indicator 在右、面板向左伸），DSH 靠左
     *  （indicator 在左、面板向右伸），文字对齐与位移方向一并翻转。
     *
     *  宿主结构（0.3.0）：
     *    [data-conversation-scroll]（真正滚动层）> … > nav > button[data-index]
     *  轮次数据从 TurnNavigator 的 React props 取（含未加载 outline），
     *  读不到再按正文 [data-message-bubble] 收集。 */
    const HN_COLLAPSED = 40
    const HN_COMPACT_STEP = 14
    const HN_EXPANDED_STEP = 28
    const HN_ITEM_H = 26
    const HN_ITEM_GAP = 2
    const HN_MAX_LIST = 400
    const HN_COMPACT_CAP = 28
    const HN_EXPAND_MS = 543
    const HN_COLLAPSE_MS = 343

    function normalizeHistoryNavText(text) {
      return String(text === undefined || text === null ? '' : text).replace(/\s+/g, ' ').trim()
    }

    function truncateHistoryNavText(text, limit) {
      return text.length > limit ? text.slice(0, limit) + '…' : text
    }

    function installHistoryNav() {
      /* 热重载/重复安装时先卸掉上一份实例：两份浮层各自 buildPanel 会互相
         删节点，表现就是弹窗不停出现消失、整个界面发卡。 */
      try {
        const prev = window.__dshWorkbuddyHistoryNav
        if (typeof prev === 'function') prev()
      } catch { /* 忽略 */ }
      let root = null
      let nav = null
      let scroller = null
      let column = null
      let layer = null
      let list = null
      let rows = null
      let items = []
      let itemTops = []
      let appliedFromNative = false
      let harvestDone = false
      let harvesting = false
      let harvestTimer = 0
      let lastActive = -2
      let lastHovered = -2
      let observer = null
      let resizeObserver = null
      let raf = 0
      let forceSync = false
      let open = false
      let settled = false
      let active = -1
      let hovered = -1
      let visible = false
      let panelWidth = 300
      let listHeight = 0
      let rowsHeight = 0
      let outerHeight = 0
      let compactHeight = 0
      let closedInset = 0
      let expandedInset = 0
      let compactOffset = 0
      let compactScrollTop = 0
      let compactReturn = 0
      let openTime = 0
      let pendingRebuild = false
      let suppressNavClickUntil = 0
      let closeSafetyTimer = 0
      let openTimer = 0
      let closeTimer = 0
      let settleTimer = 0
      let closeCleanupTimer = 0
      let scrollCommitTimer = 0
      let retryTimer = 0
      let navBound = null
      let rootBound = false
      let pointerX = 0
      let pointerY = 0
      let pointerSeen = false
      let hiddenSince = 0
      let lostCount = 0
      let debugEl = null
      let debugTimer = 0
      let debugLines = []
      let lastShownKey = ''

      /** 本地日志：事件写进 localStorage，开发侧直接从 LevelDB 读取分析，
       *  不再需要截图。上限 160 条，只在开/收/离开/异常等关键点写。 */
      const HN_LOG_KEY = 'dsh-workbuddy-theme:hn-log'
      const HN_LOG_DEBUG = (() => { try { return localStorage.getItem('dsh-workbuddy-theme:hn-debug') === '1' } catch { return false } })()
      let hnLogCache = null
      function hnLog(text) {
        if (!HN_LOG_DEBUG) return
        try {
          const now = Date.now()
          if (hnLogCache === null) {
            try { hnLogCache = JSON.parse(localStorage.getItem(HN_LOG_KEY) || '[]') } catch { hnLogCache = [] }
          }
          if (!Array.isArray(hnLogCache)) hnLogCache = []
          hnLogCache.push(String(now) + ' ' + text)
          if (hnLogCache.length > 160) hnLogCache.splice(0, hnLogCache.length - 160)
          localStorage.setItem(HN_LOG_KEY, JSON.stringify(hnLogCache))
        } catch { /* 写不了就放弃 */ }
      }

      /** 重新安装时重置日志：一次刷新只保留本次会话的记录，读起来干净。 */
      function hnLogReset(text) {
        if (!HN_LOG_DEBUG) {
          try { localStorage.removeItem(HN_LOG_KEY) } catch { /* 忽略 */ }
          return
        }
        hnLogCache = [String(Date.now()) + ' ' + text]
        try { localStorage.setItem(HN_LOG_KEY, JSON.stringify(hnLogCache)) } catch { /* 忽略 */ }
      }

      /** 屏上诊断条：默认关，排查时把 HN_DEBUG 改 true，日志照常写盘。 */
      const HN_DEBUG = false
      function debugEvent(text) {
        hnLog(text)
        if (!HN_DEBUG) return
        try {
          if (debugEl === null) {
            debugEl = document.createElement('div')
            debugEl.id = 'dsh-wb-hn-debug'
            debugEl.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483647;padding:4px 10px;border-radius:10px;background:rgba(0,0,0,.82);color:#fff;font:12px/18px sans-serif;pointer-events:none;max-width:70vw;white-space:normal;word-break:break-all;display:none'
            document.body.appendChild(debugEl)
          }
          debugLines.push(text)
          while (debugLines.length > 4) debugLines.shift()
          debugEl.textContent = debugLines.join(' ｜ ')
          debugEl.style.display = 'block'
          if (debugTimer !== 0) clearTimeout(debugTimer)
          debugTimer = setTimeout(() => { debugTimer = 0; if (debugEl !== null) debugEl.style.display = 'none' }, 20000)
        } catch { /* 忽略 */ }
      }

      function reduceMotion() {
        try { return window.matchMedia !== undefined && window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
      }

      function clearTimers() {
        if (openTimer !== 0) { clearTimeout(openTimer); openTimer = 0 }
        if (closeTimer !== 0) { clearTimeout(closeTimer); closeTimer = 0 }
        if (settleTimer !== 0) { clearTimeout(settleTimer); settleTimer = 0 }
        if (closeCleanupTimer !== 0) { clearTimeout(closeCleanupTimer); closeCleanupTimer = 0 }
        if (scrollCommitTimer !== 0) { clearTimeout(scrollCommitTimer); scrollCommitTimer = 0 }
      }

      function isScrollable(node, host) {
        let cursor = node
        while (cursor instanceof HTMLElement) {
          const style = getComputedStyle(cursor)
          if ((style.overflowY === 'auto' || style.overflowY === 'scroll') && cursor.clientHeight > 0) return cursor
          if (cursor === host) break
          cursor = cursor.parentElement
        }
        return host
      }

      function findContext() {
        const hosts = document.querySelectorAll('[data-conversation-scroll]')
        for (const host of hosts) {
          if (!(host instanceof HTMLElement)) continue
          if (host.getClientRects().length === 0) continue
          const col = host.querySelector('[data-chat-flow]')
          if (!(col instanceof HTMLElement)) continue
          let rail = null
          const navs = host.querySelectorAll('nav')
          for (const candidate of navs) {
            if (candidate.querySelector('button[data-index]') !== null) { rail = candidate; break }
          }
          if (rail === null) continue
          const sc = isScrollable(col, host)
          if (!(sc instanceof HTMLElement)) continue
          const layer = sc.parentElement
          if (!(layer instanceof HTMLElement)) continue
          return { scroller: sc, column: col, layer, nav: rail }
        }
        return null
      }

      function schedule(force) {
        if (force === true) forceSync = true
        if (raf !== 0) return
        raf = requestAnimationFrame(() => {
          raf = 0
          const runForce = forceSync
          forceSync = false
          try { sync(runForce) } catch (err) { debugEvent('ERR sync ' + String(err && err.message ? err.message : err).slice(0, 70)) }
        })
      }

      function buildPanel() {
        /* 重建新壳：旧壳上的打开态/监听标记都必须归零，
           否则新壳既不会挂监听，也会因为 open 还是 true 而永远打不开。 */
        clearTimers()
        open = false
        settled = false
        rootBound = false
        compactScrollTop = 0
        root = document.createElement('div')
        root.className = 'dsh-wb-hn'
        root.setAttribute('aria-hidden', 'true')
        root.innerHTML =
          '<div class="dsh-wb-hn__frame">' +
            '<div class="dsh-wb-hn__panel">' +
              '<div class="dsh-wb-hn__surface"></div>' +
              '<div class="dsh-wb-hn__list"><div class="dsh-wb-hn__rows"></div></div>' +
            '</div>' +
          '</div>'
        list = root.querySelector('.dsh-wb-hn__list')
        rows = root.querySelector('.dsh-wb-hn__rows')
        /* 挂 body + fixed：宿主每次悬浮/流式都会重渲染会话子树，
           挂在会话层里的节点会被 React 顺手清掉，表现就是轨和弹窗一起闪、消失。 */
        for (const stray of document.querySelectorAll('.dsh-wb-hn')) stray.remove()
        document.body.appendChild(root)
        bindRoot()
      }

      function bindRoot() {
        if (rootBound || root === null) return
        rootBound = true
        root.addEventListener('mouseover', onRootOver)
        root.addEventListener('mouseout', onRootOut)
        root.addEventListener('focusin', onRootFocusIn)
        root.addEventListener('focusout', onRootFocusOut)
        root.addEventListener('keydown', onKeyDown)
        if (list !== null) list.addEventListener('scroll', onListScroll, { passive: true })
        document.addEventListener('keydown', onDocKeyDown)
        document.addEventListener('click', onDocClickCapture, true)
        document.addEventListener('pointermove', onDocPointerMove, { passive: true })
        document.documentElement.addEventListener('pointerleave', onDocPointerLeave, { passive: true })
        window.addEventListener('blur', onWindowBlur)
      }

      /** WorkBuddy 在列表滚动提交期间关掉 item/text/indicator 过渡，
       *  免得手指滚一下整列文字跟着抖；滚动停下再恢复。 */
      function onListScroll() {
        updateFades()
        if (!open || root === null) return
        root.classList.add('dsh-wb-hn--scroll-commit')
        if (scrollCommitTimer !== 0) clearTimeout(scrollCommitTimer)
        scrollCommitTimer = setTimeout(() => {
          scrollCommitTimer = 0
          if (root !== null) root.classList.remove('dsh-wb-hn--scroll-commit')
        }, 120)
      }

      function bindNav(target) {
        if (navBound === target) return
        unbindNav()
        if (target === null) return
        navBound = target
        target.addEventListener('mouseover', onNavOver)
        target.addEventListener('mouseout', onNavOut)
        target.addEventListener('focusin', onNavFocusIn)
        target.addEventListener('focusout', onNavFocusOut)
      }

      function unbindNav() {
        if (navBound === null) return
        navBound.removeEventListener('mouseover', onNavOver)
        navBound.removeEventListener('mouseout', onNavOut)
        navBound.removeEventListener('focusin', onNavFocusIn)
        navBound.removeEventListener('focusout', onNavFocusOut)
        navBound = null
      }

      function inside(node, event) {
        const to = event.relatedTarget
        return to instanceof Node && node !== null && node.contains(to)
      }

      function trackPointer(event) {
        if (typeof event.clientX !== 'number') return
        pointerX = event.clientX
        pointerY = event.clientY
        pointerSeen = true
      }

      /** 宿主在悬浮时会重渲染横线，mouseout 的 relatedTarget 偶发为 null；
       *  用真实指针坐标兜底，防止「收起→指针落在轨上→又开」来回闪。 */
      function pointIn(node) {
        if (!pointerSeen || node === null) return false
        const rect = node.getBoundingClientRect()
        return pointerX >= rect.left && pointerX <= rect.right && pointerY >= rect.top && pointerY <= rect.bottom
      }

      /** 收起判据：指针是否还在展开面板的矩形里（带少量余量）。
       *  之前把宿主轨也算进保持区，从左侧离开时永远判「还在里面」，
       *  就出现移开鼠标不收起的情况。 */
      function pointerOverPanel(margin) {
        if (!pointerSeen || root === null) return false
        const rect = root.getBoundingClientRect()
        if (rect.height <= 0) return false
        const m = margin === undefined ? 6 : margin
        return pointerX >= rect.left - m && pointerX <= rect.right + m && pointerY >= rect.top - m && pointerY <= rect.bottom + m
      }

      function onNavOver(event) {
        trackPointer(event)
        if (inside(nav, event)) return
        scheduleOpen()
      }

      function onNavOut(event) {
        trackPointer(event)
      }

      function onNavFocusIn() {
        scheduleOpen()
      }

      function onNavFocusOut() {
        /* 宿主虚拟列表会替换被聚焦的横线按钮，focusout 的 relatedTarget
           经常是 null；不拿它当收起依据，收起只认指针离开 / Esc。 */
      }

      function onRootOver(event) {
        trackPointer(event)
        if (inside(root, event)) return
        scheduleOpen()
      }

      /** 指针兜底：mouseout 在指针快速离开窗口/被宿主元素接走时可能不派发，
       *  文档级 pointermove + pointerleave 一定覆盖；只在已打开时参与收起。 */
      function onDocPointerMove(event) {
        trackPointer(event)
        if (!open) return
        if (pointerOverPanel(6)) {
          if (closeTimer !== 0) { clearTimeout(closeTimer); closeTimer = 0 }
          return
        }
        scheduleClose('move')
      }

      function onDocPointerLeave() {
        if (open) scheduleClose('window-out')
      }

      function onWindowBlur() {
        if (open) closeNow('blur')
      }

      function onRootOut(event) {
        trackPointer(event)
        if (inside(root, event)) return
        const to = event.relatedTarget
        debugEvent('leave ' + Math.round(pointerX) + ',' + Math.round(pointerY) + ' keep=' + (pointerOverPanel(6) ? 1 : 0) + ' to=' + (to instanceof Element ? String(to.className || to.nodeName).slice(0, 30) : 'null'))
        scheduleClose('leave')
      }

      function onRootFocusIn() {
        scheduleOpen()
      }

      function onRootFocusOut() {
        /* 同上：焦点被宿主重渲染带走时不收，避免「闪一下没了」。 */
      }

      function onKeyDown(event) {
        if (event.key !== 'Escape' || !open) return
        event.preventDefault()
        event.stopPropagation()
        closeNow('esc')
        if (nav !== null) nav.focus()
      }

      /** 文档级 Esc：面板焦点不一定在浮层里，也必须能收掉，
       *  避免万一停在打开态把轨道热区卡住。 */
      /** 收起的瞬间面板会在指针下消失，点击会穿透到宿主横线造成「关闭后又跳一下」。 */
      function onDocClickCapture(event) {
        if (Date.now() >= suppressNavClickUntil) return
        const target = event.target
        if (target instanceof Element && target.closest('nav[aria-label]') !== null) {
          event.preventDefault()
          event.stopPropagation()
        }
      }

      function onDocKeyDown(event) {
        if (event.key !== 'Escape' || !open) return
        closeNow('esc-doc')
      }

      function scheduleOpen() {
        if (!visible) return
        if (closeTimer !== 0) { clearTimeout(closeTimer); closeTimer = 0 }
        if (open || openTimer !== 0) return
        /* WorkBuddy：悬停 60ms 才开，快速掠过不弹。 */
        debugEvent('open-timer')
        openTimer = setTimeout(() => {
          openTimer = 0
          try { openNow() } catch (err) { debugEvent('ERR open ' + String(err && err.message ? err.message : err).slice(0, 70)) }
        }, 60)
      }

      function scheduleClose(reason) {
        if (!open) return
        if (openTimer !== 0) { clearTimeout(openTimer); openTimer = 0 }
        if (closeTimer !== 0) return
        /* 打开后的 300ms 内即使收到 mouseout 也先压住：宿主悬停重排时
           指针下元素会短暂换人，false-leave 会让面板 开→收→开 地抖。 */
        const age = Date.now() - openTime
        const delay = Math.max(180, 300 - age)
        debugEvent('close-timer ' + String(reason || '') + ' d=' + delay + ' age=' + Math.round(age))
        closeTimer = setTimeout(() => {
          closeTimer = 0
          /* 浮层盖住轮次轨后，面板在指针下方展开也会触发一次 mouseout；
             指针坐标仍在浮层/横线范围内就不收，避免开合来回闪。 */
          if (pointerOverPanel(6)) { debugEvent('close-cancel keep=1'); return }
          closeNow('out')
        }, delay)
      }

      function collectItems() {
        const out = []
        if (scroller === null) return out
        for (const node of scroller.querySelectorAll('[data-message-bubble]')) {
          if (!(node instanceof HTMLElement)) continue
          if (node.closest('[hidden], [inert]') !== null) continue
          const rect = node.getBoundingClientRect()
          if (rect.width === 0 && rect.height === 0) continue
          const text = normalizeHistoryNavText(node.innerText || node.textContent)
          if (text === '') continue
          out.push({ el: node, text })
        }
        return out
      }

      function measurePanelWidth() {
        let max = 0
        try {
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d')
          const style = root === null ? null : getComputedStyle(root)
          if (ctx !== null && style !== null) {
            ctx.font = '12px ' + style.fontFamily
            for (const item of items) max = Math.max(max, ctx.measureText(truncateHistoryNavText(item.text, 160)).width)
          }
        } catch { /* 量不了就用默认宽 */ }
        /* WorkBuddy 的 sizer：文本 + 左 24 / 右 44 内边距，96–320 夹取 */
        return Math.max(96, Math.min(320, Math.ceil(max) + 68))
      }

      /** WorkBuddy 的几何解算原样搬过来（见 app.asar ConversationHistoryNavigation）：
       *  Et 收起高度 / Dt 收起内容高 / Ot 展开内容高 / kt 列表高 / At 外层高 /
       *  jt 收起居中偏移 / Jt 收起上下裁切 / Yt 展开上下裁切。 */
      function computeMetrics() {
        const count = items.length
        const compactCount = Math.min(count, HN_COMPACT_CAP)
        compactHeight = compactCount * HN_COMPACT_STEP + 20
        const fullCompact = count * HN_COMPACT_STEP + 20
        const expandedFull = count * HN_ITEM_H + Math.max(0, count - 1) * HN_ITEM_GAP + 16
        listHeight = Math.min(HN_MAX_LIST, expandedFull)
        outerHeight = Math.max(compactHeight, listHeight)
        /* 左下角锚点：收起窄条贴 __panel 底边（bottom inset 恒 0），展开时底边与左边固定，
           只有上边往上、右边往右，横竖同一进度 → 从左下角向右上角展开；收回反向。
           compactOffset 让收起态的行仍落在底部窄条里居中，而不是整个 __panel 居中。 */
        compactOffset = listHeight - compactHeight
        rowsHeight = Math.max(fullCompact, expandedFull)
        closedInset = outerHeight - compactHeight
        expandedInset = outerHeight - listHeight
      }

      function compactY(index) {
        return compactOffset + 17 + index * HN_COMPACT_STEP
      }

      function expandedY(index) {
        return 21 + index * HN_EXPANDED_STEP
      }

      /** WorkBuddy 的收起轨是会滚动的：54 轮时只显示活跃轮附近的 28 颗，
       *  而不是永远钉在前 28 条。留 1px 容差，已经在窗口里就不动。 */
      function compactWindowScroll(index, current) {
        if (index < 0 || index >= items.length) return 0
        const contentH = items.length * HN_COMPACT_STEP + 20
        const max = Math.max(0, contentH - listHeight)
        const center = compactY(index)
        if (center >= current - 1 && center <= current + listHeight + 1) return Math.max(0, Math.min(max, current))
        return Math.max(0, Math.min(max, center - listHeight / 2))
      }

      function desiredScroll(index) {
        if (index < 0 || index >= items.length) return 0
        /* expandedY 是条目中心（WorkBuddy item top:-13 + height 26） */
        return Math.max(0, Math.min(Math.max(0, rowsHeight - listHeight), expandedY(index) - listHeight / 2))
      }

      function waitFrame() {
        return new Promise((resolve) => {
          if (typeof requestAnimationFrame !== 'function') { setTimeout(resolve, 16); return }
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        })
      }

      function navScrollerEl() {
        if (nav === null) return null
        let node = nav.querySelector('button[data-index]')
        node = node === null ? null : node.parentElement
        while (node !== null && node !== nav) {
          const style = getComputedStyle(node)
          if (style.overflowY === 'auto' || style.overflowY === 'scroll') return node
          node = node.parentElement
        }
        return null
      }

      function nativeActiveTurn() {
        if (nav === null) return -1
        const button = nav.querySelector('button[data-index][aria-current="true"]')
        if (button === null) return -1
        const turn = Number(button.getAttribute('data-index'))
        return Number.isFinite(turn) ? turn : -1
      }

      /** 宿主 TurnNavigator 的 props 里带着完整轮次数组（loaded + 还没渲染的
       *  outline），每项有 turn/prompt/response。轮次轨本身是虚拟列表，DOM 里
       *  永远只有可视区那几颗横线，所以从 React fiber 上读这份数据才拿得到
       *  整个会话；读不到再退回悬浮 tooltip 逐颗采集。 */
      function readNativeItems() {
        if (nav === null) return null
        let fiber = null
        for (const key of Object.getOwnPropertyNames(nav)) {
          if (key.startsWith('__reactFiber$')) { fiber = nav[key]; break }
        }
        let node = fiber
        for (let depth = 0; node !== null && depth < 12; depth += 1) {
          const props = node.memoizedProps
          if (props !== null && typeof props === 'object' && Array.isArray(props.items) && props.items.length > 0) {
            const first = props.items[0]
            if (first !== null && typeof first === 'object' && typeof first.turn === 'number' && first.anchor !== undefined) return props.items
          }
          node = node.return
        }
        return null
      }

      function adoptNativeItems(native) {
        const next = []
        for (let slot = 0; slot < native.length; slot += 1) {
          const raw = native[slot]
          if (raw === null || typeof raw !== 'object') continue
          const turn = Number(raw.turn)
          if (!Number.isFinite(turn)) continue
          const prompt = normalizeHistoryNavText(raw.prompt)
          next.push({ slot, turn, text: prompt === '' ? '第 ' + String(turn + 1) + ' 轮' : prompt })
        }
        if (next.length === 0) return false
        let changed = next.length !== items.length
        if (!changed) {
          for (let index = 0; index < next.length; index += 1) {
            if (next[index].turn !== items[index].turn || next[index].text !== items[index].text) { changed = true; break }
          }
        }
        if (!changed) return false
        /* 打开中只记待重建：宿主悬停会 prefetch 旧轮次，54+ 轮的会话里
           items 每变一次就整列重建，文字会一轮轮重新淡入，看起来就是弹窗反复闪。 */
        if (open) { pendingRebuild = true; return false }
        items = next
        appliedFromNative = true
        harvestDone = true
        pendingRebuild = false
        rebuild()
        return true
      }

      /** 宿主轮次轨的数据里有全部轮次（包括还没加载进正文的），但 prompt 文本
       *  只存在 React 状态里、不落 DOM。这里借用它自己的悬浮预览：逐颗横线
       *  pointermove 一下读 role=tooltip 的 prompt，收完还原滚动位置。
       *  20 轮大约 1 秒，挂在空闲时跑；失败就退回 DOM 里已加载的消息。 */
      async function harvestTurns() {
        if (harvesting || harvestDone || nav === null || !nav.isConnected) return
        const marks = nav.querySelector('button[data-index]')
        if (marks === null) return
        harvesting = true
        const sc = navScrollerEl()
        const originalTop = sc === null ? 0 : sc.scrollTop
        const found = new Map()
        try {
          const maxTop = sc === null ? 0 : Math.max(0, sc.scrollHeight - sc.clientHeight)
          let position = 0
          for (let step = 0; step < 60; step += 1) {
            if (nav === null || !nav.isConnected) break
            if (sc !== null) sc.scrollTop = Math.min(position, maxTop)
            await waitFrame()
            const buttons = Array.from(nav.querySelectorAll('button[data-index]'))
            if (buttons.length === 0) break
            for (const button of buttons) {
              const index = Number(button.getAttribute('data-index'))
              if (!Number.isFinite(index) || found.has(index)) continue
              try {
                button.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' }))
              } catch {
                button.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }))
              }
              await waitFrame()
              const tip = nav.querySelector('[role="tooltip"]')
              let text = ''
              if (tip !== null) {
                const first = tip.firstElementChild
                text = normalizeHistoryNavText(first !== null ? first.textContent : tip.textContent)
              }
              found.set(index, text)
            }
            if (position >= maxTop) break
            position = Math.min(maxTop, position + Math.max(80, (sc === null ? 200 : sc.clientHeight) * 0.6))
          }
        } finally {
          if (sc !== null) sc.scrollTop = originalTop
          try { nav.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' })) } catch { /* 忽略 */ }
          harvesting = false
        }
        if (found.size === 0 || nav === null || !nav.isConnected) return
        harvestDone = true
        appliedFromNative = true
        const list = []
        for (const [index, text] of found) list.push({ slot: index, turn: index, text: text === '' ? '第 ' + String(index + 1) + ' 轮' : text })
        list.sort((left, right) => left.slot - right.slot)
        items = list
        rebuild()
        active = computeActive()
        paintItemStates()
        if (open) {
          applyLayout()
          scrollActiveIntoView()
        }
      }

      function scheduleHarvest(delay) {
        if (harvestDone || harvesting) return
        if (harvestTimer !== 0) clearTimeout(harvestTimer)
        harvestTimer = setTimeout(() => {
          harvestTimer = 0
          harvestTurns().catch(() => {})
        }, delay)
      }

      function scrollActiveIntoView() {
        if (list === null || active < 0) return
        list.scrollTop = desiredScroll(active)
      }

      function clickNativeTurn(turn) {
        if (nav === null) return false
        const selector = 'button[data-index="' + String(turn) + '"]'
        const button = nav.querySelector(selector)
        if (button !== null) { button.click(); return true }
        const sc = navScrollerEl()
        if (sc === null) return false
        const saved = sc.scrollTop
        sc.scrollTop = Math.max(0, turn * 10 - sc.clientHeight / 2)
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const late = nav === null ? null : nav.querySelector(selector)
          if (late !== null) late.click()
          if (sc !== null) sc.scrollTop = saved
        }))
        return true
      }

      function rebuild() {
        active = -1
        hovered = -1
        lastActive = -2
        lastHovered = -2
        if (rows === null) return
        computeMetrics()
        panelWidth = Math.max(96, Math.min(320, measurePanelWidth()))
        rows.textContent = ''
        for (let index = 0; index < items.length; index += 1) {
          const button = document.createElement('button')
          button.type = 'button'
          button.className = 'dsh-wb-hn__item'
          button.tabIndex = -1
          button.setAttribute('data-index', String(index))
          button.style.setProperty('--dsh-hn-compact-y', compactY(index) + 'px')
          button.style.setProperty('--dsh-hn-expanded-y', expandedY(index) + 'px')
          const mark = document.createElement('span')
          mark.className = 'dsh-wb-hn__mark'
          mark.setAttribute('aria-hidden', 'true')
          const text = document.createElement('span')
          text.className = 'dsh-wb-hn__text'
          text.textContent = truncateHistoryNavText(items[index].text, 160)
          button.appendChild(mark)
          button.appendChild(text)
          button.setAttribute('aria-label', '跳转到第 ' + String(index + 1) + ' 条用户消息')
          button.addEventListener('mouseenter', () => { hovered = index; paintItemStates() })
          button.addEventListener('mouseleave', () => { if (hovered === index) { hovered = -1; paintItemStates() } })
          button.addEventListener('focus', () => { hovered = index; paintItemStates() })
          button.addEventListener('blur', () => { if (hovered === index) { hovered = -1; paintItemStates() } })
          button.addEventListener('click', () => jumpTo(index))
          rows.appendChild(button)
        }
        if (root !== null) {
          root.style.setProperty('--dsh-hn-panel-w', panelWidth + 'px')
          root.style.setProperty('--dsh-hn-outer-h', outerHeight + 'px')
          root.style.setProperty('--dsh-hn-compact-h', compactHeight + 'px')
          root.style.setProperty('--dsh-hn-closed-inset', closedInset + 'px')
          root.style.setProperty('--dsh-hn-expanded-inset', expandedInset + 'px')
          root.style.setProperty('--dsh-hn-list-h', listHeight + 'px')
          root.style.setProperty('--dsh-hn-rows-h', rowsHeight + 'px')
        }
        paintItemStates()
      }

      function paintItemStates() {
        if (rows === null) return
        if (active === lastActive && hovered === lastHovered) return
        lastActive = active
        lastHovered = hovered
        const buttons = rows.children
        for (let index = 0; index < buttons.length; index += 1) {
          buttons[index].classList.toggle('dsh-wb-hn__item--active', index === active)
          buttons[index].classList.toggle('dsh-wb-hn__item--hovered', index === hovered)
        }
      }

      /** 滚动时不再逐条读布局：消息的文档坐标在重建/尺寸变化时缓存一次，
       *  活跃项用二分查找。100 条消息滚起来也不会每帧 N 次 getBoundingClientRect。 */
      function refreshItemTops() {
        itemTops = []
        if (scroller === null || appliedFromNative) return
        const base = scroller.getBoundingClientRect().top - scroller.scrollTop
        for (const item of items) itemTops.push(item.el.getBoundingClientRect().top - base)
      }

      function computeActive() {
        if (items.length === 0 || scroller === null) return -1
        if (appliedFromNative) {
          const current = nativeActiveTurn()
          if (current >= 0 && current < items.length) return current
          return items.length - 1
        }
        const remain = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight
        if (remain <= 2) return items.length - 1
        const y = scroller.scrollTop + 8
        let lo = 0
        let hi = itemTops.length - 1
        let found = -1
        while (lo <= hi) {
          const mid = (lo + hi) >> 1
          if (itemTops[mid] <= y) { found = mid; lo = mid + 1 } else { hi = mid - 1 }
        }
        return found < 0 ? 0 : found
      }

      function setPx(prop, value) {
        if (root === null) return
        const text = value + 'px'
        if (root.style[prop] !== text) root.style[prop] = text
      }

      function syncMetricVars() {
        if (root === null) return
        root.style.setProperty('--dsh-hn-panel-w', panelWidth + 'px')
        root.style.setProperty('--dsh-hn-outer-h', outerHeight + 'px')
        root.style.setProperty('--dsh-hn-compact-h', compactHeight + 'px')
        root.style.setProperty('--dsh-hn-closed-inset', closedInset + 'px')
        root.style.setProperty('--dsh-hn-expanded-inset', expandedInset + 'px')
        root.style.setProperty('--dsh-hn-list-h', listHeight + 'px')
        root.style.setProperty('--dsh-hn-rows-h', rowsHeight + 'px')
      }

      function applyLayout() {
        if (root === null || nav === null) return
        const navRect = nav.getBoundingClientRect()
        if (navRect.height <= 0) return
        /* 镜像 WorkBuddy 的右缘锚点：面板贴住轮次轨左缘，向右展开。 */
        const left = Math.max(8, navRect.left)
        const maxLeft = Math.max(8, window.innerWidth - panelWidth - 8)
        const half = outerHeight / 2
        /* 面板在 CSS 里 translateY(-50%)；收起窄条贴 __panel 底边、高 compactHeight，
           让窄条中线对齐轮次轨锚点，所以根节点中心要再上移 (outerHeight - compactHeight)/2。
           展开时底边钉住不动、只有上边往上长，配合右侧向右长，形成从左下到右上的展开。 */
        const anchor = navRect.top + navRect.height / 2 + (compactHeight - outerHeight) / 2
        const top = Math.max(half + 8, Math.min(window.innerHeight - half - 8, anchor))
        setPx('width', panelWidth)
        setPx('height', outerHeight)
        setPx('left', Math.round(Math.min(left, maxLeft)))
        setPx('top', Math.round(top))
        if (root.style.visibility !== 'visible') root.style.visibility = 'visible'
        syncMetricVars()
        return true
      }

      /** 打开动画的锚点：用指针压着的那颗收起横线，而不是「当前轮」。
       *  WorkBuddy 的观感是「从哪来回哪去」——从哪里悬停就在哪里撑开；
       *  只看 aria-current 的话 50+ 轮会话会永远从最底下往上展开。 */
      function anchorFromPointer() {
        const fallback = computeActive()
        if (!pointerSeen || list === null) return fallback
        const listRect = list.getBoundingClientRect()
        if (listRect.height <= 0) return fallback
        const y = pointerY - listRect.top + list.scrollTop
        let best = fallback
        let bestDist = 20
        for (let index = 0; index < items.length; index += 1) {
          const dist = Math.abs(compactY(index) - y)
          if (dist < bestDist) { bestDist = dist; best = index }
        }
        return best
      }

      function openNow() {
        if (root === null || list === null || open || !visible) return
        clearTimers()
        /* 空壳保护：行数与条目对不上就地重建；仍然是空的就别开，
           否则打开的是一个空面（之后还会因为 open=true 卡住热区）。 */
        if (rows === null || rows.children.length !== items.length) rebuild()
        if (items.length === 0 || rows === null || rows.children.length === 0) {
          debugEvent('空 n=' + items.length + ' r=' + (rows === null ? -1 : rows.children.length))
          return
        }
        computeMetrics()
        syncMetricVars()
        compactReturn = compactScrollTop
        active = anchorFromPointer()
        /* WorkBuddy resolveExpandedOpenTransaction：量活跃条目此刻在列表里的
           真实屏幕偏移，展开后的滚动位置按「展开 y − 屏幕偏移」解算，
           整列围绕当前那颗活跃横线原地展开；offset 取 scrollTop − target，
           落定后一次提交 scrollTop 时画面不跳。 */
        const maxScroll = Math.max(0, rowsHeight - listHeight)
        let target = Math.max(0, Math.min(maxScroll, listHeight / 2))
        if (active >= 0 && active < items.length) {
          let screenOffset = compactY(active) - (list === null ? 0 : list.scrollTop)
          const node = rows === null ? null : rows.children[active]
          if (node instanceof HTMLElement && list !== null) {
            const listRect = list.getBoundingClientRect()
            const nodeRect = node.getBoundingClientRect()
            if (listRect.height > 0) screenOffset = (nodeRect.top + nodeRect.bottom) / 2 - listRect.top
          }
          target = Math.max(0, Math.min(maxScroll, expandedY(active) - screenOffset))
        }
        const scrollNow = list.scrollTop
        root.style.setProperty('--dsh-hn-compact-offset', '0px')
        root.style.setProperty('--dsh-hn-expanded-offset', (scrollNow - target) + 'px')
        paintItemStates()
        /* 先落位、再开：fixed 元素在设置 left/top 前会停在 body 静态位置，
           直接加 --open 会先在左上角（菜单栏上）闪一帧断掉的弹窗。 */
        if (applyLayout() !== true) return
        open = true
        settled = false
        openTime = Date.now()
        root.classList.remove('dsh-wb-hn--settled')
        root.classList.remove('dsh-wb-hn--closing')
        root.classList.remove('dsh-wb-hn--scroll-commit')
        root.classList.add('dsh-wb-hn--open')
        root.setAttribute('aria-hidden', 'false')
        if (closeSafetyTimer !== 0) clearInterval(closeSafetyTimer)
        closeSafetyTimer = setInterval(() => {
          if (!open) { clearInterval(closeSafetyTimer); closeSafetyTimer = 0; return }
          if (pointerSeen && !pointerOverPanel(6)) scheduleClose('poll')
        }, 400)
        debugEvent('开 a=' + active + ' n=' + items.length + ' t=' + Math.round(target) + ' w=' + Math.round(panelWidth) + ' h=' + Math.round(outerHeight))
        for (const button of rows === null ? [] : rows.children) button.tabIndex = 0
        /* 宿主轨在悬停时可能还在做位移动画；打开后的一小段时间里再落几次位，
           避免面板停在一个已经过期的坐标上（表现为打开了但什么也看不到）。 */
        for (const delay of [80, 200, 420]) {
          setTimeout(() => { if (open) applyLayout() }, reduceMotion() ? 0 : delay)
        }
        settleTimer = setTimeout(() => {
          settleTimer = 0
          /* WorkBuddy 的 scroll-commit：落定这一刻一次性提交 scrollTop，
             同时关掉过渡，否则 transform 会从 -target 慢慢回 0，
             和刚提交的滚动叠加，画面会先跳一下/空一帧。 */
          if (root !== null) root.classList.add('dsh-wb-hn--scroll-commit')
          if (list !== null) list.scrollTop = target
          if (root !== null) {
            root.style.setProperty('--dsh-hn-expanded-offset', '0px')
            root.classList.add('dsh-wb-hn--settled')
          }
          settled = true
          updateFades()
          setTimeout(() => {
            if (!open || root === null) return
            try {
              const panel = root.querySelector('.dsh-wb-hn__panel')
              const surface = root.querySelector('.dsh-wb-hn__surface')
              const rect = root.getBoundingClientRect()
              debugEvent('落 clip=' + String(getComputedStyle(panel).clipPath).replace(/\s+/g, ' ').slice(0, 44) +
                ' op=' + getComputedStyle(surface).opacity +
                ' x=' + Math.round(rect.left) + ' y=' + Math.round(rect.top) +
                ' h=' + Math.round(rect.height) + ' rows=' + (rows === null ? -1 : rows.children.length))
            } catch { /* 忽略 */ }
          }, 650)
          requestAnimationFrame(() => requestAnimationFrame(() => {
            if (root !== null) root.classList.remove('dsh-wb-hn--scroll-commit')
          }))
        }, reduceMotion() ? 0 : HN_EXPAND_MS + 20)
        if (!harvestDone) scheduleHarvest(0)
      }

      function closeNow(reason) {
        if (root === null || !open) return
        if (closeSafetyTimer !== 0) { clearInterval(closeSafetyTimer); closeSafetyTimer = 0 }
        suppressNavClickUntil = Date.now() + 400
        debugEvent('close ' + String(reason || '') + ' age=' + Math.round(Date.now() - openTime) + ' n=' + items.length + ' r=' + (rows === null ? -1 : rows.children.length))
        clearTimers()
        /* 收起时把行冻结在展开位：只让面板边缘横向缩回，
           不再让整列条目从 28px 间距挤回 14px 间距（那看起来就是栏在滚动）。
           收起结束后再一次性还原成收起态，过程被 40px 的窄条遮住。 */
        root.classList.add('dsh-wb-hn--closing')
        root.classList.remove('dsh-wb-hn--open')
        root.classList.remove('dsh-wb-hn--settled')
        root.classList.remove('dsh-wb-hn--scroll-commit')
        root.setAttribute('aria-hidden', 'true')
        open = false
        settled = false
        for (const button of rows === null ? [] : rows.children) button.tabIndex = -1
        hovered = -1
        paintItemStates()
        closeCleanupTimer = setTimeout(() => {
          closeCleanupTimer = 0
          if (root !== null) root.classList.add('dsh-wb-hn--scroll-commit')
          if (list !== null) list.scrollTop = compactReturn
          if (root !== null) {
            root.style.setProperty('--dsh-hn-compact-offset', '0px')
            root.style.setProperty('--dsh-hn-expanded-offset', '0px')
            root.classList.remove('dsh-wb-hn--closing')
          }
          debugEvent('cleanup top=' + (list === null ? -1 : Math.round(list.scrollTop)) + ' back=' + Math.round(compactReturn))
          updateFades()
          requestAnimationFrame(() => requestAnimationFrame(() => {
            if (root !== null) root.classList.remove('dsh-wb-hn--scroll-commit')
          }))
          if (pendingRebuild) { pendingRebuild = false; schedule(true) }
        }, reduceMotion() ? 0 : HN_COLLAPSE_MS + 60)
      }

      function jumpTo(index) {
        const item = items[index]
        if (item === undefined || scroller === null) return
        if (appliedFromNative) { clickNativeTurn(item.slot); return }
        const rect = item.el.getBoundingClientRect()
        const scrollRect = scroller.getBoundingClientRect()
        const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
        const target = Math.max(0, Math.min(max, scroller.scrollTop + rect.top - scrollRect.top - 16))
        try { scroller.scrollTo({ top: target, behavior: reduceMotion() ? 'auto' : 'smooth' }) } catch { scroller.scrollTop = target }
      }

      function updateFades() {
        if (list === null) return
        const atTop = list.scrollTop > 1
        const atBottom = list.scrollTop < list.scrollHeight - list.clientHeight - 1
        list.classList.toggle('dsh-wb-hn__list--fade-top', open && atTop)
        list.classList.toggle('dsh-wb-hn__list--fade-bottom', open && atBottom)
      }

      function unmount() {
        clearTimers()
        document.documentElement.removeAttribute('data-dsh-wb-hn')
        if (raf !== 0) { cancelAnimationFrame(raf); raf = 0 }
        if (retryTimer !== 0) { clearTimeout(retryTimer); retryTimer = 0 }
        if (harvestTimer !== 0) { clearTimeout(harvestTimer); harvestTimer = 0 }
        if (observer !== null) { observer.disconnect(); observer = null }
        if (resizeObserver !== null) { resizeObserver.disconnect(); resizeObserver = null }
        document.removeEventListener('keydown', onDocKeyDown)
        document.removeEventListener('click', onDocClickCapture, true)
        document.removeEventListener('pointermove', onDocPointerMove)
        document.documentElement.removeEventListener('pointerleave', onDocPointerLeave)
        window.removeEventListener('blur', onWindowBlur)
        if (closeSafetyTimer !== 0) { clearInterval(closeSafetyTimer); closeSafetyTimer = 0 }
        unbindNav()
        if (root !== null && root.parentElement !== null) root.parentElement.removeChild(root)
        if (scroller !== null) scroller.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onResize)
        root = null
        nav = null
        scroller = null
        column = null
        layer = null
        list = null
        rows = null
        items = []
        itemTops = []
        appliedFromNative = false
        harvestDone = false
        harvesting = false
        compactScrollTop = 0
        pendingRebuild = false
        open = false
        settled = false
        active = -1
        hovered = -1
        visible = false
        rootBound = false
        navBound = null
      }

      function onScroll() {
        schedule(false)
      }

      function onResize() {
        schedule(true)
      }

      function detachContext() {
        if (observer !== null) { observer.disconnect(); observer = null }
        if (resizeObserver !== null) { resizeObserver.disconnect(); resizeObserver = null }
        if (scroller !== null) scroller.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onResize)
      }

      /** 宿主换会话/重渲染时可能把 nav 或滚动层整颗换掉；这里只重绑新节点，
       *  不销毁 body 上的浮层，打开中的面板也不会被「卸载」掉。 */
      function mount() {
        if (root !== null && root.isConnected && nav !== null && nav.isConnected && scroller !== null && scroller.isConnected) {
          bindNav(nav)
          schedule(true)
          return true
        }
        const found = findContext()
        if (found === null) {
          lostCount += 1
          if (lostCount === 1) debugEvent('找不到会话 x' + lostCount)
          if (lostCount >= 5 && root !== null) {
            root.style.display = 'none'
            document.documentElement.removeAttribute('data-dsh-wb-hn')
            if (open) closeNow('lost')
          }
          return false
        }
        lostCount = 0
        detachContext()
        scroller = found.scroller
        column = found.column
        layer = found.layer
        nav = found.nav
        if (root === null || !root.isConnected) {
          buildPanel()
        }
        if (typeof MutationObserver === 'function') {
          /* 只有用户消息气泡增删、或宿主轮次轨被 React 换掉才重算；
             助手流式输出每 token 都会改文本节点，不能跟着全量测量。 */
          observer = new MutationObserver((records) => {
            for (const record of records) {
              if (record.target instanceof Element && record.target.closest('nav[aria-label]') !== null) {
                schedule(true)
                return
              }
              for (const node of record.addedNodes) {
                if (node instanceof Element && (node.matches('[data-message-bubble]') || node.querySelector('[data-message-bubble]') !== null)) {
                  schedule(true)
                  return
                }
              }
              for (const node of record.removedNodes) {
                if (node instanceof Element && (node.matches('[data-message-bubble]') || node.querySelector('[data-message-bubble]') !== null)) {
                  schedule(true)
                  return
                }
              }
            }
          })
          observer.observe(scroller, { childList: true, subtree: true })
        }
        if (typeof ResizeObserver === 'function') {
          resizeObserver = new ResizeObserver(() => { schedule(true) })
          resizeObserver.observe(scroller)
          if (scroller.parentElement instanceof HTMLElement) resizeObserver.observe(scroller.parentElement)
        }
        scroller.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onResize)
        bindNav(nav)
        schedule(true)
        return true
      }

      function sync(force) {
        if (!isEnabled() || !historyNavEnabled()) { unmount(); return }
        if (root === null || nav === null || !nav.isConnected || scroller === null || !scroller.isConnected) {
          if (!mount()) scheduleRetry()
          return
        }
        bindNav(nav)
        let changed = false
        const native = readNativeItems()
        if (native !== null) {
          changed = adoptNativeItems(native)
        } else if (items.length === 0) {
          const next = collectItems()
          changed = next.length !== items.length
          if (!changed) {
            for (let index = 0; index < next.length; index += 1) {
              if (next[index].el !== items[index].el || next[index].text !== items[index].text) { changed = true; break }
            }
          }
          if (changed) {
            /* 打开中不换条目：整列重建会让文字重新淡入，表现为弹窗反复闪。 */
            if (open) {
              pendingRebuild = true
            } else {
              items = next
              pendingRebuild = false
              rebuild()
            }
          }
          refreshItemTops()
          if (!harvestDone) scheduleHarvest(900)
        }
        /* 自愈：buildPanel 换壳或宿主替换节点后，rows 可能是空的、
           items 却还在；只差行数时补一次重建，避免整块面板空白。 */
        if (rows !== null && rows.children.length !== items.length) rebuild()
        /* 打开态但内容已经空了（宿主换节点/重建壳的瞬间）：直接收掉，
           不留一个看不见的空面卡在轨道上挡住点击。 */
        if (open && (items.length === 0 || rows === null || rows.children.length === 0)) closeNow('empty')
        const style = getComputedStyle(nav)
        const navRect = nav.getBoundingClientRect()
        const visibleBase = items.length > 0 && navRect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden'
        /* 已经打开的面板不跟着宿主轨的可见性抖：宿主在悬停/流式时会短暂
           收起或重排轮次轨，若跟着量就表现为「弹窗闪一下/消失后打不开」。 */
        visible = visibleBase || (open && items.length > 0)
        /* 宿主悬浮时重渲染横线，量到的可见性会抖一帧；不立刻 display:none，
           连续不可见 300ms 才算真隐藏，否则整条轨和面板都会闪。 */
        if (visible) hiddenSince = 0
        else if (hiddenSince === 0) hiddenSince = Date.now()
        const hiddenLong = hiddenSince !== 0 && Date.now() - hiddenSince > 300
        const shown = visible || !hiddenLong
        const previousActive = lastActive
        /* 打开中不重算 active：否则宿主一报 aria-current（通常是最新一轮），
           刚围绕悬停横线撑开的列表会立刻滚回底部，观感又变成「从下往上」。 */
        if (open) { /* 保持打开时定的锚点 */ }
        else if (shown) active = computeActive()
        else active = -1
        paintItemStates()
        /* 收起态把轨滚到活跃轮附近（WorkBuddy resolveCompactScrollTop 的镜像），
           否则 54 轮时收起轨永远只看得见第 1–28 条，展开锚点也会落在屏外。 */
        if (!open && list !== null) {
          const nextTop = compactWindowScroll(active, compactScrollTop)
          compactScrollTop = nextTop
          if (Math.abs(list.scrollTop - nextTop) > 0.5) list.scrollTop = nextTop
        }
        if (visible) {
          applyLayout()
          if (open && settled && (changed || active !== previousActive)) scrollActiveIntoView()
        }
        root.style.display = shown ? '' : 'none'
        /* 原生横线只在自绘面板真正就绪时才隐藏；面板隐藏/空空如也时
           撤掉标记，宿主自己的轮次轨立刻回来，不再出现整栏空白。 */
        if (shown && items.length > 0 && rows !== null && rows.children.length > 0) {
          document.documentElement.setAttribute('data-dsh-wb-hn', 'on')
        } else {
          document.documentElement.removeAttribute('data-dsh-wb-hn')
        }
        const rowsCount = rows === null ? -1 : rows.children.length
        const stateKey = (shown ? 'S' : 'H') + (visible ? 'v' : 'x') + '|' + String(items.length) + '|' + String(rowsCount) + '|' + String(active)
        if (stateKey !== lastShownKey) {
          lastShownKey = stateKey
          debugEvent((shown ? 'show' : 'hide') + ' v=' + (visible ? 1 : 0) + ' n=' + items.length + ' r=' + rowsCount + ' a=' + active + ' nh=' + Math.round(navRect.height))
        }
        if (!shown && open) closeNow('hidden')
        updateFades()
      }

      function scheduleRetry() {
        if (retryTimer !== 0) return
        retryTimer = setTimeout(() => {
          retryTimer = 0
          if (!isEnabled() || !historyNavEnabled()) { unmount(); return }
          if (!mount()) scheduleRetry()
          else schedule(true)
        }, 1200)
      }

      function ensure() {
        if (!isEnabled() || !historyNavEnabled()) { unmount(); return }
        if (root !== null && root.isConnected && nav !== null && nav.isConnected) { schedule(true); return }
        if (!mount()) scheduleRetry()
      }

      const onGateChange = () => { ensure() }
      gateListeners.add(onGateChange)
      hnLogReset('install v11 enabled=' + (historyNavEnabled() ? 1 : 0))
      ensure()

      const watchdog = setInterval(() => {
        if (!isEnabled() || !historyNavEnabled()) { unmount(); return }
        if (root === null || !root.isConnected || nav === null || !nav.isConnected) ensure()
      }, 1500)

      const dispose = () => {
        clearInterval(watchdog)
        gateListeners.delete(onGateChange)
        unmount()
        if (window.__dshWorkbuddyHistoryNav === dispose) {
          try { delete window.__dshWorkbuddyHistoryNav } catch { window.__dshWorkbuddyHistoryNav = null }
        }
      }
      window.__dshWorkbuddyHistoryNav = dispose
      return dispose
    }
    /** 输入区上方渐变蒙层。
     *
     *  已改为纯 CSS 实现：见 02-css-structure.js 第 30 节。
     *  宿主自己把 composerSeat 放在 position:sticky / bottom:0 / z-index:9，
     *  满宽且始终贴着输入卡；回到底部按钮是否出现则由宿主 root 上的
     *  data-chat-following-tail 精确表达。于是渐变层直接挂在 composerSeat 的
     *  ::before 上，靠 :has() 读这个属性切换显隐即可 —— 不需要 scroll 监听、
     *  MutationObserver、ResizeObserver、getBoundingClientRect 或 rAF。
     *
     *  这里只留一个动作：清掉旧版遗留在 body 上的 fixed 节点。旧版包曾把
     *  .dsh-wb-shade 挂到 body，热重载后不会自动消失，会与新 CSS 叠成两层。
     *
     *  不再做跨窗口立牌淡化：用户已经确认红框不是独立窗口造成，而是遮罩
     *  与输入卡之间的缝隙；那个 bridge 只增加常驻 observer/轮询/fetch，
     *  没有解决实际问题，已从热路径移除。 */
    function installScrollShade() {
      const clear = () => {
        for (const stray of document.querySelectorAll('.dsh-wb-shade')) stray.remove()
      }
      clear()
      return clear
    }
    function registerSurfaces(slots, React, note) {
      const offs = []
      const attach = (slot, spec, component) => {
        try {
          offs.push(slots.inject(slot, () => slots.register({ ...spec, name: slot }, component)))
          note('已挂到 ' + slot)
        } catch (error) {
          note('挂 ' + slot + ' 失败：' + String(error && error.message))
        }
      }

      if (React !== null && React !== undefined) {
        attach('sidebar.session.row.trailing', { id: 'workbuddy-dot', order: 10 }, makeTrailing(React))
        attach('conversation.input.dock', { id: 'workbuddy-actions', order: 30 }, makeDock(React))
        attach('conversation.composer.dock', { id: 'workbuddy-context-card', order: 3 }, makeContextCard(React))
        // 回复时间后的抠图运球小人：order 100 排到 copy / branch / endInfo 之后。
        attach('conversation.chat.assistant-actions', { id: 'workbuddy-kun', order: 100 }, makeKunAction(React))
        // 0.3.0 的空输入框引导语：chain 只此一条，开关关掉时 select 返回 null 回落宿主。
        attach('conversation.input.placeholder', {
          select: () => (placeholderEnabled() && isEnabled() ? 'workbuddy-guidance' : null),
        }, makePlaceholder(React))
      }

      // 整页设置：order 18 排在 agent-presets(20) 之前、plugins(15) 之后
      attach('settings.section', {
        id: 'workbuddy',
        order: 18,
        label: () => 'WorkBuddy 外观',
      }, makeSection(React))

      return () => { for (const off of offs) { try { off() } catch { /* 忽略 */ } } }
    }

    /** 结构层：装 CSS + 探测侧栏。返回清理函数。 */
    /* ---------------- 模型切换提示 ----------------
     * 输入框右下角 ModelSelect 换模型后：会话流末尾插一条
     * 「模型已从 A 更换为 B」分隔线，并弹一个全局警示 toast。
     * 检测锚点：宿主 ModelSelect 的触发器按钮与菜单项的名字 span 都带
     * data-model-id / data-provider-id（见 CSS 33 节）。点触发器（capture click，
     * 先于菜单打开）快照旧值，点菜单项取新值；两者不同才算一次有效切换。
     * 「对话中途」口径：可见的 [data-chat-flow] 里已有 [data-message-bubble]；
     * 空会话换模型不算中途，分隔线与 toast 都不出。
     * 任务进行中（可见的思考状态行 data-chat-running 或流式内容 data-streaming）
     * 切换模型也不出提示。
     * 分隔线只插在 DOM（不写会话文件）：切走会话或宿主重排列表后不保留；
     * 当前会话发出新消息（消息气泡数增加）时也移除。 */
    function installModelSwitchHooks() {
      let from = null

      const dropOnNewMessage = () => {
        for (const divider of document.querySelectorAll('.dsh-wb-model-switch')) {
          const flow = divider.closest('[data-chat-flow]')
          if (flow === null) continue
          const baseline = Number(divider.dataset.bubbleCount)
          if (!Number.isFinite(baseline)) continue
          if (flow.querySelectorAll('[data-message-bubble]').length > baseline) divider.remove()
        }
      }
      const observer = new MutationObserver(dropOnNewMessage)
      observer.observe(document.body, { childList: true, subtree: true })

      const readModel = (root) => {
        const span = root.querySelector('[data-model-id][data-provider-id]')
        if (span === null) return null
        const label = (span.textContent || '').trim()
        if (label === '') return null
        return {
          id: span.getAttribute('data-provider-id') + '/' + span.getAttribute('data-model-id'),
          label,
        }
      }

      const onClick = (e) => {
        if (!isEnabled() || !modelSwitchEnabled()) return
        const t = e.target
        if (!(t instanceof Element)) return
        const trigger = t.closest('button[aria-haspopup="menu"]')
        if (trigger !== null) {
          const model = readModel(trigger)
          if (model !== null) from = model
          return
        }
        const item = t.closest('[role="menuitemradio"], [role="menuitem"]')
        if (item === null) return
        const to = readModel(item)
        if (to === null || from === null || from.id === to.id) return
        const old = from
        from = to
        // 菜单关闭、宿主应用完选择后再插：下一拍读会话流更稳。
        setTimeout(() => applyModelSwitch(old, to), 50)
      }

      document.addEventListener('click', onClick, true)
      return () => {
        document.removeEventListener('click', onClick, true)
        observer.disconnect()
      }
    }

    function applyModelSwitch(from, to) {
      if (!isEnabled() || !modelSwitchEnabled()) return
      const running = Array.from(document.querySelectorAll('[data-chat-running], [data-streaming]'))
        .some((el) => el.getClientRects().length > 0)
      if (running) return
      const flows = Array.from(document.querySelectorAll('[data-chat-flow]'))
        .filter((el) => el.closest('[hidden], [inert]') === null)
      const flow = flows.find((el) => el.querySelector('[data-message-bubble]') !== null)
      if (flow === undefined) return

      // 只留一条：新切换覆盖旧标记，不逐次累加。
      for (const stale of flow.querySelectorAll('.dsh-wb-model-switch')) stale.remove()

      const divider = document.createElement('div')
      divider.className = 'dsh-wb-model-switch'
      divider.setAttribute('role', 'separator')
      divider.textContent = '模型已从 ' + from.label + ' 更换为 ' + to.label
      divider.dataset.bubbleCount = String(flow.querySelectorAll('[data-message-bubble]').length)

      // 找真正的滚动容器：data-conversation-scroll 可能是外层包装，
      // 往它写 scrollTop 会把整个面板顶上跑（「往上滚」的错觉来源）。
      // 从 flow 向上取第一个 overflowY 可滚且确实溢出的祖先。
      let scroller = flow.parentElement
      while (scroller !== null) {
        const oy = getComputedStyle(scroller).overflowY
        if ((oy === 'auto' || oy === 'scroll') && scroller.scrollHeight > scroller.clientHeight + 4) break
        scroller = scroller.parentElement
      }

      // 插入前量贴底（插完后 scrollHeight 已含分隔线高度，再量会失准）；
      // 贴底才跟滚，同帧直写 scrollTop，不 rAF（rAF 会先画一帧未滚状态）。
      const nearBottom = scroller !== null &&
        (scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight) < 120
      flow.appendChild(divider)
      if (nearBottom && scroller !== null) {
        scroller.scrollTop = scroller.scrollHeight
      }

      showModelSwitchToast('在对话中途更改模型会降低性能，且可能导致积分消耗增加。')
    }

    function showModelSwitchToast(text) {
      const stale = document.querySelector('.dsh-wb-model-switch-toast')
      if (stale !== null) stale.remove()
      const toast = document.createElement('div')
      toast.className = 'dsh-wb-model-switch-toast'
      toast.setAttribute('role', 'alert')
      const icon = document.createElement('span')
      icon.className = 'dsh-wb-model-switch-toast-ico'
      icon.setAttribute('aria-hidden', 'true')
      icon.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>'
      const body = document.createElement('span')
      body.textContent = text
      toast.appendChild(icon)
      toast.appendChild(body)
      document.body.appendChild(toast)
      setTimeout(() => { toast.classList.add('is-hide') }, 3600)
      setTimeout(() => { toast.remove() }, 4000)
    }
    /* ---------------- 定时任务会话置顶 ----------------
     * 定时任务以「新建会话」方式运行时，每个产物会话自动加入宿主置顶集合
     * （remote.workspace.pinSession），因此在工作区会话列表里排在最上面。
     * 来源两路：宿主 schedule/catalog + schedule/history 的 targetSessionId
     * （覆盖被折叠/隐藏或改名的会话）；可见行标题形如「任务名 · YYYY-MM-DD HH:MM」兜底
     * （任务已删除或远程接口不可用时仍能识别当前显示的会话）。
     * 本机记住已处理的会话 id：用户手动取消置顶后不会再被自动钉回。 */
    function installScheduleSessionPins() {
      const STORE_KEY = 'dsh-workbuddy-theme:schedule-pinned-ids'
      const TITLE_RE = / · \d{4}-\d{2}-\d{2} \d{2}:\d{2}$/
      const ROW_SELECTOR = '[data-row-key^="session:"]'
      const POLL_MS = 8000
      let disposed = false
      let busy = false
      let pollTimer = null
      let scanTimer = null
      let handled = new Set()
      try {
        const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]')
        if (Array.isArray(raw)) handled = new Set(raw.filter(id => typeof id === 'string' && id !== ''))
      } catch { /* 存储读不了就按空集处理 */ }
      const pending = new Set()
      const retryIds = new Set()
      const failedLogged = new Set()
      const fullScanned = new Set()
      const lastSeen = new Map()

      const gateOn = () => isEnabled()

      const persist = () => {
        try {
          const ids = Array.from(handled)
          if (ids.length > 800) for (const id of ids.slice(0, ids.length - 800)) handled.delete(id)
          localStorage.setItem(STORE_KEY, JSON.stringify(Array.from(handled)))
        } catch { /* 隐私模式写不了，忽略 */ }
      }

      const workspaceApi = () => {
        const remote = hostRemote()
        if (remote === null || remote === undefined) return null
        try {
          const workspace = remote.workspace
          return workspace !== null && workspace !== undefined && typeof workspace.pinSession === 'function' ? workspace : null
        } catch { return null }
      }

      const scheduleApi = () => {
        const remote = hostRemote()
        if (remote === null || remote === undefined) return null
        try {
          const schedule = remote.schedule
          return schedule !== null && schedule !== undefined && typeof schedule.catalog === 'function' && typeof schedule.history === 'function' ? schedule : null
        } catch { return null }
      }

      const pinSession = async (id) => {
        if (typeof id !== 'string' || id === '' || handled.has(id) || pending.has(id)) return
        const workspace = workspaceApi()
        if (workspace === null) return
        pending.add(id)
        try {
          await workspace.pinSession({ sessionId: id })
          handled.add(id)
          retryIds.delete(id)
          persist()
        } catch (error) {
          const text = String((error && error.message) || error || '')
          if (/archiv|not.?found|unknown.?session/i.test(text)) {
            handled.add(id)
            retryIds.delete(id)
            persist()
          } else {
            retryIds.add(id)
            if (!failedLogged.has(id)) {
              failedLogged.add(id)
              console.info('[dsh-workbuddy-theme] 定时任务会话置顶失败：', id, text)
            }
          }
        } finally {
          pending.delete(id)
        }
      }

      const syncSchedule = async () => {
        if (workspaceApi() === null) return
        const schedule = scheduleApi()
        if (schedule === null) return
        const entries = await schedule.catalog()
        if (!Array.isArray(entries)) return
        for (const entry of entries) {
          if (entry === null || typeof entry !== 'object' || typeof entry.id !== 'string') continue
          const kind = entry.target === null || entry.target === undefined ? '' : entry.target.kind
          if (kind !== 'new' && kind !== 'new_once') continue
          const lastId = entry.lastDelivery && typeof entry.lastDelivery.messageId === 'string' ? entry.lastDelivery.messageId : ''
          const seen = lastSeen.get(entry.id)
          const firstTime = !fullScanned.has(entry.id)
          if (!firstTime && seen === lastId) continue
          // 首次全量翻页找回历史产物；之后只拉最新一页。
          const maxPages = firstTime ? 20 : 1
          let before
          for (let page = 0; page < maxPages; page += 1) {
            const request = { id: entry.id, limit: 100 }
            if (before !== undefined) request.before = before
            const result = await schedule.history(request)
            if (result === null || typeof result !== 'object' || !Array.isArray(result.records)) break
            for (const record of result.records) {
              if (record !== null && typeof record === 'object' && typeof record.targetSessionId === 'string') {
                await pinSession(record.targetSessionId)
              }
            }
            if (!firstTime) break
            if (typeof result.nextBefore !== 'string' || result.records.length === 0) break
            before = result.nextBefore
          }
          fullScanned.add(entry.id)
          lastSeen.set(entry.id, lastId)
        }
      }

      const readRowNode = (row) => {
        let fiber = null
        for (const key of Object.getOwnPropertyNames(row)) {
          if (key.startsWith('__reactFiber$')) { fiber = row[key]; break }
        }
        let node = fiber
        for (let depth = 0; node !== null && node !== undefined && depth < 16; depth += 1) {
          const props = node.memoizedProps
          const data = props !== null && typeof props === 'object' ? props.node : null
          if (data !== null && data !== undefined && typeof data === 'object'
            && typeof data.id === 'string' && typeof data.title === 'string' && typeof data.pinned === 'boolean') return data
          node = node.return
        }
        return null
      }

      const scanRows = () => {
        for (const row of document.querySelectorAll(ROW_SELECTOR)) {
          const data = readRowNode(row)
          if (data === null || data.pinned || data.blank || data.archived) continue
          if (TITLE_RE.test(data.title)) void pinSession(data.id)
        }
      }

      const tick = () => {
        if (disposed || !gateOn() || busy) return
        busy = true
        try { scanRows() } catch { /* 单行读取失败不影响置顶流程 */ }
        for (const id of Array.from(retryIds)) void pinSession(id)
        syncSchedule()
          .catch((error) => {
            if (!failedLogged.has('__schedule__')) {
              failedLogged.add('__schedule__')
              console.info('[dsh-workbuddy-theme] 读取定时任务失败：', String((error && error.message) || error))
            }
          })
          .finally(() => { busy = false })
      }

      const onGateChange = () => { if (gateOn()) tick() }
      const observer = new MutationObserver(() => {
        if (disposed || !gateOn() || scanTimer !== null) return
        scanTimer = setTimeout(() => { scanTimer = null; tick() }, 250)
      })
      observer.observe(document.body, { childList: true, subtree: true })
      gateListeners.add(onGateChange)
      pollTimer = setInterval(tick, POLL_MS)
      tick()

      return () => {
        disposed = true
        observer.disconnect()
        if (pollTimer !== null) { clearInterval(pollTimer); pollTimer = null }
        if (scanTimer !== null) { clearTimeout(scanTimer); scanTimer = null }
        gateListeners.delete(onGateChange)
      }
    }
    /* ---------------- 应用导航坞 ----------------
     * 宿主已有全局面板、固定入口与页面切换；这里只把面板列重排成左轨，
     * 并补充入口排序。不要在导航项上另写页面或 fiber 操作回调。 */
    const NAV_DOCK_KEY = 'dsh-workbuddy-theme:nav-dock'
    const NAV_DOCK_MODE_KEY = 'dsh-workbuddy-theme:nav-dock-mode'
    const NAV_DOCK_ORDER_KEY = 'dsh-workbuddy-theme:nav-dock-order'
    const NAV_DOCK_LIGHT_KEY = 'dsh-workbuddy-theme:nav-dock-light'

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

    function navDockLightEnabled() {
      try { return localStorage.getItem(NAV_DOCK_LIGHT_KEY) === '1' } catch { return false }
    }

    function writeNavDockLight(on) {
      try {
        if (on) localStorage.setItem(NAV_DOCK_LIGHT_KEY, '1')
        else localStorage.removeItem(NAV_DOCK_LIGHT_KEY)
      } catch { /* 隐私模式写不了，忽略 */ }
      applyNavDockLightGate()
    }

    function applyNavDockGate() {
      const on = isEnabled() && navDockEnabled()
      document.documentElement.setAttribute('data-dsh-wb-nav', on ? 'on' : 'off')
      document.documentElement.setAttribute('data-dsh-wb-nav-mode', navDockMode())
      document.documentElement.setAttribute('data-dsh-wb-nav-light', on && navDockLightEnabled() ? 'on' : 'off')
      notifyGate()
    }

    function applyNavDockLightGate() {
      const on = isEnabled() && navDockEnabled() && navDockLightEnabled()
      document.documentElement.setAttribute('data-dsh-wb-nav-light', on ? 'on' : 'off')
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

    function installNavDockLight() {
      const surfaces = new Map()
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const lightColors = ['214,234,255', '232,224,255', '220,245,237', '255,255,255']
      const resizeObserver = new ResizeObserver((records) => {
        for (const record of records) surfaces.get(record.target)?.resize()
      })

      function createSurface(list) {
        const layer = document.createElement('div')
        layer.className = 'dsh-wb-nav-light-layer'
        layer.setAttribute('aria-hidden', 'true')
        const canvas = document.createElement('canvas')
        canvas.className = 'dsh-wb-nav-light-canvas'
        layer.appendChild(canvas)
        list.prepend(layer)
        const context = canvas.getContext('2d')
        const particles = []
        const points = []
        const glow = { x: 0, y: 0, targetX: 0, targetY: 0, life: 0 }
        let frame = 0
        let width = 0
        let height = 0
        let lastTime = 0
        let inside = false

        function clear() {
          inside = false
          particles.length = 0
          points.length = 0
          glow.life = 0
          if (frame) cancelAnimationFrame(frame)
          frame = 0
          context.clearRect(0, 0, width, height)
          layer.style.setProperty('--wb-nav-light-alpha', '0')
          for (const row of list.querySelectorAll('.wtg9ga_panelRow')) row.style.setProperty('--wb-nav-icon-light', '0')
        }

        function resize() {
          const rect = list.getBoundingClientRect()
          const ratio = Math.min(window.devicePixelRatio || 1, 2)
          width = rect.width
          height = rect.height
          canvas.width = Math.max(1, Math.round(width * ratio))
          canvas.height = Math.max(1, Math.round(height * ratio))
          context.setTransform(ratio, 0, 0, ratio, 0, 0)
          clear()
        }

        function requestFrame() {
          if (!frame && !reducedMotion.matches && surfaces.get(list) !== undefined) frame = requestAnimationFrame(draw)
        }

        function spawnDust(x, y, dx, dy, amount) {
          for (let index = 0; index < amount; index += 1) {
            particles.push({
              x: x + (Math.random() - .5) * 6 - dx * .12,
              y: y + (Math.random() - .5) * 9 - dy * .12,
              vx: -dx * .035 + (Math.random() - .5) * .42,
              vy: -dy * .035 + (Math.random() - .5) * .42,
              life: .65 + Math.random() * .35,
              size: .35 + Math.random() * .85,
              color: lightColors[Math.floor(Math.random() * lightColors.length)],
              glint: Math.random() > .82,
            })
          }
          if (particles.length > 140) particles.splice(0, particles.length - 140)
        }

        function addPoint(x, y, amount) {
          if (reducedMotion.matches || width <= 0) return
          const time = performance.now()
          const previous = points[points.length - 1]
          const dx = previous ? x - previous.x : 0
          const dy = previous ? y - previous.y : 0
          const distance = Math.hypot(dx, dy)
          if (previous && distance < .7 && amount === 0) {
            glow.targetX = x
            glow.targetY = y
            return
          }
          if (glow.life === 0) {
            glow.x = x
            glow.y = y
          }
          points.push({ x, y, born: time, speed: distance, hue: 205 + Math.sin(time / 530) * 65 })
          if (points.length > 44) points.splice(0, points.length - 44)
          glow.targetX = x
          glow.targetY = y
          glow.life = 1
          if (amount > 0) spawnDust(x, y, dx, dy, amount)
          requestFrame()
        }

        function syncSurface() {
          const alpha = Math.min(1, glow.life)
          layer.style.setProperty('--wb-nav-light-x', glow.x + 'px')
          layer.style.setProperty('--wb-nav-light-y', glow.y + 'px')
          layer.style.setProperty('--wb-nav-light-alpha', String(alpha))
          const listRect = list.getBoundingClientRect()
          for (const row of list.querySelectorAll('.wtg9ga_panelRow')) {
            const rect = row.getBoundingClientRect()
            const x = rect.left - listRect.left + rect.width / 2
            const y = rect.top - listRect.top + rect.height / 2
            const intensity = Math.max(0, 1 - Math.hypot(x - glow.x, y - glow.y) / 64) * alpha
            row.style.setProperty('--wb-nav-icon-light', (intensity * .8).toFixed(3))
          }
        }

        function drawGlow(delta) {
          glow.x += (glow.targetX - glow.x) * Math.min(1, .22 * delta)
          glow.y += (glow.targetY - glow.y) * Math.min(1, .22 * delta)
          if (!inside) glow.life = Math.max(0, glow.life - .018 * delta)
          if (glow.life > 0) {
            const alpha = Math.min(1, glow.life)
            const radius = Math.max(38, width * .95)
            const gradient = context.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, radius)
            gradient.addColorStop(0, `rgba(255,255,255,${alpha * .46})`)
            gradient.addColorStop(.2, `rgba(214,234,255,${alpha * .17})`)
            gradient.addColorStop(.5, `rgba(232,224,255,${alpha * .09})`)
            gradient.addColorStop(.78, `rgba(220,245,237,${alpha * .04})`)
            gradient.addColorStop(1, 'rgba(220,245,237,0)')
            context.fillStyle = gradient
            context.fillRect(0, 0, width, height)
            const floorAlpha = Math.max(0, 1 - Math.abs(glow.y - height) / 90) * alpha
            if (floorAlpha > 0) {
              context.save()
              context.translate(glow.x, height - 2)
              context.scale(1, .24)
              const floor = context.createRadialGradient(0, 0, 0, 0, 0, 42)
              floor.addColorStop(0, `rgba(232,240,255,${floorAlpha * .28})`)
              floor.addColorStop(.48, `rgba(237,231,255,${floorAlpha * .1})`)
              floor.addColorStop(1, 'rgba(220,245,237,0)')
              context.fillStyle = floor
              context.fillRect(-42, -42, 84, 84)
              context.restore()
            }
          }
          syncSurface()
        }

        function drawTrail(time) {
          for (let index = points.length - 1; index >= 0; index -= 1) {
            if (time - points[index].born > 760) points.splice(index, 1)
          }
          if (points.length < 2) return
          const passes = [{ width: 22, alpha: .05, blur: 18 }, { width: 8, alpha: .13, blur: 10 }, { width: 1.6, alpha: .68, blur: 5 }]
          context.lineCap = 'round'
          context.lineJoin = 'round'
          for (const pass of passes) {
            for (let index = 1; index < points.length; index += 1) {
              const point = points[index]
              const previous = points[index - 1]
              const age = Math.max(0, (time - point.born) / 760)
              const alpha = Math.pow(1 - age, 2)
              if (alpha <= 0) continue
              context.beginPath()
              context.strokeStyle = `hsla(${point.hue},52%,91%,${alpha * pass.alpha})`
              context.lineWidth = pass.width * (.82 + Math.min(1, point.speed / 24) * .18)
              context.shadowColor = `hsla(${point.hue},58%,87%,${alpha * .25})`
              context.shadowBlur = pass.blur
              context.moveTo(previous.x, previous.y)
              context.lineTo(point.x, point.y)
              context.stroke()
            }
          }
          context.shadowBlur = 0
        }

        function drawDust(delta) {
          for (let index = particles.length - 1; index >= 0; index -= 1) {
            const particle = particles[index]
            const drag = Math.pow(.965, delta)
            particle.vx *= drag
            particle.vy *= drag
            particle.x += particle.vx * delta
            particle.y += particle.vy * delta
            particle.life -= .015 * delta
            if (particle.life <= 0) {
              particles.splice(index, 1)
              continue
            }
            const alpha = Math.min(1, particle.life) * .58
            context.beginPath()
            context.fillStyle = `rgba(${particle.color},${alpha})`
            context.shadowColor = `rgba(${particle.color},${alpha * .45})`
            context.shadowBlur = 6
            context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
            context.fill()
            if (particle.glint) {
              context.strokeStyle = `rgba(${particle.color},${alpha * .38})`
              context.lineWidth = .55
              context.beginPath()
              context.moveTo(particle.x - 2.5, particle.y)
              context.lineTo(particle.x + 2.5, particle.y)
              context.moveTo(particle.x, particle.y - 2.5)
              context.lineTo(particle.x, particle.y + 2.5)
              context.stroke()
            }
          }
          context.shadowBlur = 0
        }

        function draw(time) {
          const delta = Math.min(2, (time - lastTime) / 16.67 || 1)
          lastTime = time
          context.clearRect(0, 0, width, height)
          drawGlow(delta)
          drawTrail(time)
          drawDust(delta)
          if (particles.length || points.length || glow.life > .01) frame = requestAnimationFrame(draw)
          else {
            frame = 0
            context.clearRect(0, 0, width, height)
            clear()
          }
        }

        function pointFromEvent(event, amount) {
          inside = true
          const rect = list.getBoundingClientRect()
          addPoint(event.clientX - rect.left, event.clientY - rect.top, amount)
        }

        function onEnter(event) { pointFromEvent(event, 8) }
        function onMove(event) { pointFromEvent(event, 3) }
        function onDown(event) { pointFromEvent(event, 14) }
        function onLeave() {
          inside = false
          for (const point of points.slice(-10)) spawnDust(point.x, point.y, 0, 0, 2)
          glow.life = Math.min(glow.life, .8)
          requestFrame()
        }
        function onScroll() { layer.style.transform = `translateY(${list.scrollTop}px)` }

        list.addEventListener('pointerenter', onEnter)
        list.addEventListener('pointermove', onMove)
        list.addEventListener('pointerdown', onDown)
        list.addEventListener('pointerleave', onLeave)
        list.addEventListener('scroll', onScroll, { passive: true })
        resizeObserver.observe(list)
        resize()

        return {
          resize,
          clear,
          destroy() {
            clear()
            resizeObserver.unobserve(list)
            list.removeEventListener('pointerenter', onEnter)
            list.removeEventListener('pointermove', onMove)
            list.removeEventListener('pointerdown', onDown)
            list.removeEventListener('pointerleave', onLeave)
            list.removeEventListener('scroll', onScroll)
            layer.remove()
            for (const row of list.querySelectorAll('.wtg9ga_panelRow')) row.style.removeProperty('--wb-nav-icon-light')
          },
        }
      }

      function eligible(list) {
        const root = list.closest('.wtg9ga_root')
        return isEnabled() && navDockEnabled() && navDockLightEnabled() && root !== null
          && !root.classList.contains('wtg9ga_collapsed') && root.getAttribute('role') !== 'dialog'
      }

      function sync() {
        const current = new Set()
        for (const list of document.querySelectorAll('.wtg9ga_root .wtg9ga_panelList')) {
          if (!eligible(list)) continue
          current.add(list)
          if (!surfaces.has(list)) surfaces.set(list, createSurface(list))
        }
        for (const [list, surface] of surfaces) {
          if (current.has(list) && list.isConnected) continue
          surface.destroy()
          surfaces.delete(list)
        }
      }

      function onMotionChange() {
        for (const surface of surfaces.values()) surface.clear()
      }

      const observer = new MutationObserver((records) => {
        const relevant = records.some((record) => {
          if (record.target instanceof Element && record.target.closest('.wtg9ga_root') !== null) return true
          return [...record.addedNodes, ...record.removedNodes].some((node) => node instanceof Element
            && (node.matches('.wtg9ga_root, .wtg9ga_panelList') || node.querySelector('.wtg9ga_root, .wtg9ga_panelList') !== null))
        })
        if (relevant) sync()
      })
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'role'] })
      gateListeners.add(sync)
      reducedMotion.addEventListener('change', onMotionChange)
      sync()

      return () => {
        observer.disconnect()
        resizeObserver.disconnect()
        gateListeners.delete(sync)
        reducedMotion.removeEventListener('change', onMotionChange)
        for (const surface of surfaces.values()) surface.destroy()
        surfaces.clear()
        document.documentElement.removeAttribute('data-dsh-wb-nav-light')
      }
    }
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
    function applyDividerGate() {
      document.documentElement.setAttribute('data-dsh-wb-divider', isEnabled() ? 'on' : 'off')
    }

/** 全局快捷键：Ctrl+F / Cmd+F 唤起（capture 拦截，避免宿主与浏览器内置查找抢占）。 */
    /** 模型思考文案：宿主思考中状态行（div[data-chat-running]，鲸鱼尾 + shimmer 文字
     *  「深度求索中，用时 Xs」）替换为启动文案池随机一条 + 实时耗时；无开关，主题开着即生效。
     *  渲染走 CSS 接管（WIDGET_CSS 39 节）：宿主的 shimmer 双层文字（底层+流光装饰层，
     *  span[data-shimmer]）整体 font-size:0 藏掉，::after 用 --wb-think-line 变量渲染
     *  我们的文案——React 每秒重渲染只能改它自己的文字节点，碰不到 CSS 变量，
     *  不会出现两份文字互相拉扯的重影/闪烁（12-04 直接写文字节点的方案实测踩坑）。
     *  JS 无状态+确定性：选词按时间窗取模（插件重载攒下多个旧实例也会写出同一个词），
     *  耗时优先读宿主读屏 span（role=status）里的原文字（自带权威计时），
     *  解析失败再兜底自计时。 */
    const THINK_ROTATE_MS = 6000
    function formatThinkElapsed(ms) {
      return formatThinkSeconds(Math.max(1, Math.floor(ms / 1000)))
    }
    function formatThinkSeconds(total) {
      if (total < 60) return total + 's'
      const m = Math.floor(total / 60)
      const s = total % 60
      if (m < 60) return m + 'm ' + s + 's'
      return Math.floor(m / 60) + 'h ' + (m % 60) + 'm'
    }
    function parseThinkSeconds(text) {
      if (!text) return null
      const re = /(\d+(?:\.\d+)?)\s*(ms|s|秒|m|min|分|h|hr|小时|时)?/g
      let total = 0
      let matched = false
      let m
      while ((m = re.exec(text)) !== null) {
        const unit = m[2] || 's'
        const mul = unit === 'ms' ? 0.001
          : unit === 'm' || unit === 'min' || unit === '分' ? 60
          : unit === 'h' || unit === 'hr' || unit === '小时' || unit === '时' ? 3600
          : 1
        total += parseFloat(m[1]) * mul
        matched = true
      }
      return matched ? Math.max(1, Math.round(total)) : null
    }
    /** 本轮只有一个连续的钟：start 锚点不在行消失时清零，切 tab 重挂载后接着数。
     *  「同一轮」靠行的位置签名判断（父容器 className + 行的下标）：新一轮会在
     *  行前面多出上一轮的回答节点，签名必然变化；重挂载 rebuild 的 DOM 结构
     *  不变，签名不变。行消失超过 RESUME_GAP_MS 也按新一轮处理，防跨轮沿用旧钟。
     *  宿主读数明显倒退（重挂载重启了宿主自己的计时）且仍是同一轮时，沿用我们的
     *  连续钟；其余情况一律采信宿主权威读数（含新一轮从 0 起算）。 */
    function installThinkingHooks() {
      let start = 0
      let lastSeen = 0
      let rowSig = ''
      const RESUME_GAP_MS = 12000
      const timer = setInterval(() => {
        const html = document.documentElement
        const row = document.querySelector('[data-chat-running]:not([data-holding])')
        if (row === null || !isEnabled()) {
          html.style.removeProperty('--wb-think-line')
          return
        }
        const now = Date.now()
        const parent = row.parentElement
        const sig = parent ? String(parent.className) + '#' + Array.prototype.indexOf.call(parent.children, row) : ''
        const sameTurn = start !== 0 && sig === rowSig && now - lastSeen <= RESUME_GAP_MS
        const a11y = row.querySelector('[role="status"]')
        const seconds = parseThinkSeconds(a11y === null ? '' : a11y.textContent)
        let shown
        if (seconds === null) {
          if (!sameTurn) start = now
          shown = formatThinkElapsed(now - start)
        } else {
          const ours = Math.max(1, Math.round((now - start) / 1000))
          if (sameTurn && seconds < ours - 3) {
            shown = formatThinkSeconds(ours)
          } else {
            shown = formatThinkSeconds(seconds)
            start = now - seconds * 1000
          }
        }
        rowSig = sig
        lastSeen = now
        const line = BOOT_TEXT_POOL[Math.floor(now / THINK_ROTATE_MS) % BOOT_TEXT_POOL.length]
        html.style.setProperty('--wb-think-line', JSON.stringify(line + ' · ' + shown))
      }, 1000)
      return () => clearInterval(timer)
    }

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
    /** 插件元信息：版本号与仓库地址由宿主读 package.json 提供，设置页页脚展示。 */
    const META_API = '/dsh-workbuddy-theme/meta/state'
    const REPO_URL = 'https://github.com/elegant01/dsh-workbuddy-theme'
    let metaRequest = null
    function jsonOrNull(url) {
      return fetch(url, { headers: { 'x-dsh-workbuddy': 'dsh' } })
        .then((response) => (response.ok ? response.json() : null)).catch(() => null)
    }
    function pluginInfo() {
      if (metaRequest === null) {
        metaRequest = jsonOrNull(META_API).then((info) => {
          if (info !== null && typeof info.version === 'string' && info.version !== '') return info
          metaRequest = null // 宿主路由未就绪（只热换了 client）时下次挂载再试
          return null
        })
      }
      return metaRequest
    }

    /** 代码语法高亮：默认开；主题总开关关闭时一并撤掉（量自 WorkBuddy --wb-code-syntax-*）。 */
    const CODEHL_KEY = 'dsh-workbuddy-theme:codehl'
    function codehlEnabled() {
      try { return localStorage.getItem(CODEHL_KEY) !== '0' } catch { return true }
    }
    function writeCodehl(on) {
      try { localStorage.setItem(CODEHL_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyCodehlGate()
    }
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
