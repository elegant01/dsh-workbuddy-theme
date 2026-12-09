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

/* ============ 1. 对话区正文 ============ */
[class*="_markdown_"] { letter-spacing: 0.1px; }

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

/* ============ 5. 代码块 ============ */
[data-dsh-wb] [class*="_markdown_"] pre { border-radius: 8px; }

/* ============ 6. 正文排版 ============ */
/* WorkBuddy 正文行高 22px（DSH 是 24px），段间距 12px（DSH 16px），
   整体更紧凑。用 --dsh-content-font-delta 联动设置里的字号调节。 */
[data-dsh-wb] [class*="_markdown_"] {
  letter-spacing: 0;
  font-size: var(--wb-fs-body);
  line-height: var(--wb-lh-body);
}
[data-dsh-wb] [class*="_markdown_"] p {
  margin: 12px 0;
}
[data-dsh-wb] [class*="_markdown_"] :where(h1, h2, h3) {
  margin: 24px 0 12px;
}
[data-dsh-wb] [class*="_markdown_"] :where(h4, h5, h6) {
  margin: 16px 0 8px;
}

/* ============ 7. 行内代码 ============
   DSH 默认是「。5px 边框 + 浅底方块」，WorkBuddy 是无边框、只靠底色区分，
   圆角 4px。去掉边框让它更像文字而不是控件。 */
[data-dsh-wb] [class*="_markdown_"] :not(pre) > code {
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
[data-dsh-wb] [class*="_block_7gxqk"] {
  --dsl-code-block-border-radius: 8px;
  --dsl-code-block-banner-font: 12px/20px var(--dsw-font-family);
}
[data-dsh-wb] [class*="_block_7gxqk"] [class*="_banner_7gxqk"] {
  padding: 8px 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  color: var(--dsw-alias-label-secondary);
}
[data-dsh-wb] [class*="_block_7gxqk"] [class*="_infostring_7gxqk"] {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
[data-dsh-wb] [class*="_block_7gxqk"] pre {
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
html[data-dsh-wb-codehl="on"] [class*="_markdown_"] pre span[style*="--shiki-token-comment"] {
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
[data-dsh-wb] [class*="_markdown_"] blockquote {
  border-left: 3px solid var(--dsw-static-neutral-bluish-200);
  padding: 2px 0 2px 14px;
  margin: 16px 0;
  color: var(--dsw-alias-label-secondary);
}
[data-dsh-wb] [class*="_markdown_"] blockquote p:first-child { margin-top: 0; }
[data-dsh-wb] [class*="_markdown_"] blockquote p:last-child { margin-bottom: 0; }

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
[data-dsh-wb] [class*="_markdown_"] :where(ul, ol) { margin: 12px 0; padding-left: 20px; }
[data-dsh-wb] [class*="_markdown_"] li::marker { color: var(--dsw-alias-label-tertiary); }

/* ============ 12. 分隔线 ============ */
[data-dsh-wb] [class*="_markdown_"] hr {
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
[data-dsh-wb] [class*="_markdown_"] a {
  color: var(--dsw-alias-link);
  text-decoration: none;
}
[data-dsh-wb] [class*="_markdown_"] a:hover {
  text-decoration: underline dotted;
  text-underline-offset: 3px;
}

/* ============ 17. 自动化任务列表 ============
   照 WorkBuddy 定时任务卡片的观感，但保持 DSH 的单列列表结构（不动布局）。
   来源：WorkBuddy /renderer/assets/automation-Osg-EzsL.css 的 .atm-task-card

   宿主行结构（dsh-client-ui-schedule，TaskManagerPage_module_css_default）：
     ul.olCj9W_listRows > li > button.olCj9W_row
       > svg.olCj9W_rowGlyph
       + span.olCj9W_rowContent
           > span.olCj9W_rowTitle
           + span.olCj9W_rowSummary > span.olCj9W_metadata × 1~3
             顺序（由 TaskManagerPage.jsx 决定）：
               非 active 任务：  [状态] [频率]              （1~2 段）
               active 任务：     [频率] [下次运行]           （2 段）
             即「频率」永远存在且永远不是最后一段之外的东西，
             最后一段永远是「下次运行」；非 active 时第一段是状态。

   本节的思路：
     1. 卡片外观（描边 / 16px 圆角 / 20px 内边距）照搬 WorkBuddy。
     2. WorkBuddy 底部是「🕐 排期 …… 状态」，DSH 的元数据是一串用 · 分隔的 span。
        用 flex + :last-child 把最后一段（下次运行）推到右边，前面几段（状态/频率）留在左边，
        视觉上就等价于 WorkBuddy 的 __foot。 */

/* 行与行之间从 2px 缝隙改成 16px，对应 WorkBuddy .atm-task-card-grid 的 gap */
[data-dsh-wb] .olCj9W_listRows {
  gap: 16px;
}

/* 一行 = 一张卡片：16px 圆角、20px 内边距。
   高度不强制 154px：WorkBuddy 卡片的 154px 是「名字 + 两行描述(prompt)」撑出来的，
   而 DSH 的列表行里没有描述字段，照搬定高只会空出一大块。 */
[data-dsh-wb] .olCj9W_row {
  box-sizing: border-box;
  border-radius: 16px;
  outline: 1px solid var(--wb-border);
  outline-offset: -1px;
  padding: 16px 20px;
  gap: 12px;
  align-items: flex-start;
  transition: background-color 0.15s;
}

/* 选中态：WorkBuddy 卡片被点开时描边加深，底色不变（宿主用 hover 态底色，这里保留） */
[data-dsh-wb] .olCj9W_row.olCj9W_selectedRow {
  outline-color: var(--dsw-alias-border-l3);
}

/* 图标改为 WorkBuddy __foot 里的 14px 时钟观感（宿主是 16×20） */
[data-dsh-wb] .olCj9W_rowGlyph {
  width: 16px;
  height: 16px;
  margin-top: 0;
  align-self: flex-start;
  color: var(--dsw-alias-label-tertiary);
}

/* 内容区竖向铺满卡片高度：标题在上、元数据贴底 */
[data-dsh-wb] .olCj9W_rowContent {
  gap: 0;
}

/* 标题 16px / 600，与 WorkBuddy 的 .atm-task-card__name 一致 */
[data-dsh-wb] .olCj9W_rowTitle {
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

/* 元数据条 = WorkBuddy 的 __foot：居中于卡片下半区，上下留白，贴底 */
[data-dsh-wb] .olCj9W_rowSummary {
  margin-top: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--dsw-alias-border-l2);
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-tertiary);
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  margin-bottom: 0;
}

/* 把「下次运行」推到右边，等价于 WorkBuddy 的左排期右状态 */
[data-dsh-wb] .olCj9W_rowSummary .olCj9W_metadata {
  font-size: 14px;
  line-height: 22px;
  color: inherit;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
[data-dsh-wb] .olCj9W_rowSummary .olCj9W_metadata:last-child {
  margin-left: auto;
  flex: none;
  max-width: 55%;
}
/* 段之间的 · 分隔符：flex 布局下宿主用 ::before 加的「 · 」会紧贴，改成小间隔 */
[data-dsh-wb] .olCj9W_rowSummary .olCj9W_metadata + .olCj9W_metadata:before {
  content: "";
  padding: 0;
}
[data-dsh-wb] .olCj9W_rowSummary .olCj9W_metadata + .olCj9W_metadata {
  position: relative;
}

/* 已结束的任务：标题降一级灰（对应 WorkBuddy --paused / --expired 的观感） */
[data-dsh-wb] .olCj9W_endedRow .olCj9W_rowTitle {
  color: var(--dsw-alias-label-tertiary);
}

/* 列表底部留一点呼吸 */
[data-dsh-wb] .olCj9W_listPane {
  padding-bottom: 8px;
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
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="menu"] [class*="_heading_"] {
  background: transparent;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="menu"] [role="separator"] {
  background: rgba(0, 0, 0, .06);
}
/* toast 白卡：容器换底换字，动作链接换品牌绿；语义图标色沿用宿主（琥珀/成功绿）。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_toast_"] {
  background: #ffffff;
  color: rgba(0, 0, 0, .92);
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .16), 0 0 0 1px rgba(0, 0, 0, .05);
  padding: 11px 14px;
  font-size: 13.5px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_toast_"] [class*="_action_"] {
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
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-menu-material] > [class*="_material_"] {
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

/* 终端/命令输出块（_block_15hvo_*）：底色和圆角本来就与代码块同令牌，
   缺的是头部节奏、字号和复制钮样式。四处对齐代码块：
   ① 头部与 banner 同底、上下 8px；② 输出 12.5/20（行高变量同步，
   runState 定位跟着走）；③ 复制钮从常驻文字变 24px 图标圆钮，
   复制成功后由 JS 挂 .dsh-wb-copied 短暂恢复「已复制」文字反馈；
   ④ 底部「展开全部」居中、12px。错误状态色沿用宿主语义红。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_block_15hvo"] {
  --dsl-terminal-line-height: 20px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_header_15hvo"] {
  padding-top: 8px;
  padding-bottom: 8px;
  background: var(--dsw-alias-markdown-code-block-banner);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_output_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_prompt_15hvo"] {
  font-size: 12.5px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_cwd_15hvo"] {
  font-size: 12px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_command_15hvo"] {
  font-weight: 500;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_expand_15hvo"] {
  text-align: center;
  font-size: 12px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"] {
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
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"]::before {
  content: "";
  flex: none;
  width: 14px;
  height: 14px;
  background: currentColor;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23000' stroke-width='1.4'%3E%3Crect x='5.5' y='5.5' width='8' height='8' rx='1.5'/%3E%3Cpath d='M10.5 3.5v-1a1 1 0 0 0-1-1h-7a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h1'/%3E%3C/svg%3E") center / contain no-repeat;
}
@media (hover: hover) {
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"]:hover {
    background: rgba(0, 0, 0, .05);
    color: var(--dsw-alias-label-secondary);
  }
}
/* 复制成功：宿主把文字切成「已复制」，这里把按钮展开成 图标+文字。 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"].dsh-wb-copied {
  width: auto;
  padding: 0 7px;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"].dsh-wb-copied::before {
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23000' stroke-width='1.8'%3E%3Cpath d='M3 8.5l3.3 3.3L13 5'/%3E%3C/svg%3E") center / contain no-repeat;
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
.dsh-wb-row-label { font-size: 14px; line-height: 22px; color: var(--dsw-alias-label-primary); }
.dsh-wb-row-desc { font-size: 12px; line-height: 20px; color: var(--dsw-alias-label-tertiary); }
.dsh-wb-pet-scale {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex: none;
}
.dsh-wb-pet-scale input[type="range"] {
  width: 176px;
  height: 20px;
  appearance: none;
  -webkit-appearance: none;
  background: transparent;
  cursor: pointer;
}
.dsh-wb-pet-scale input[type="range"]::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 2px;
  background: var(--dsw-alias-fill-secondary, rgba(15, 23, 42, .14));
}
.dsh-wb-pet-scale input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  margin-top: -5px;
  border-radius: 50%;
  background: var(--wb-control-on, #2fbf71);
  border: 2px solid #fff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, .25);
}
.dsh-wb-pet-scale-num {
  min-width: 40px;
  text-align: right;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
}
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
/* 增强用模型选择器：对齐 DSH 对话区的模型菜单形态——
   触发器 = 品牌图标 + 具体模型名；菜单按 provider 分组，每项带图标与勾选。
   品牌图标复用第 33 段的 mask 规则（带 data-model-id/data-provider-id 的
   trigger 与 menuitemradio 都命中），主题关闭时自动回落宿主原生图标位。 */
.dsh-wb-modelpick { position: relative; flex: none; }
.dsh-wb-modelpick-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 180px;
  max-width: 300px;
  padding: 5px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background-color: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
  transition: background-color .15s cubic-bezier(.4, 0, .2, 1);
}
.dsh-wb-modelpick-trigger:hover:not(:disabled) { background-color: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-modelpick-trigger:disabled { opacity: .5; cursor: default; }
.dsh-wb-modelpick-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-wb-modelpick-name.is-empty { color: var(--dsw-alias-label-tertiary); }
.dsh-wb-modelpick-caret {
  flex: none;
  display: inline-block;
  color: var(--dsw-alias-label-tertiary);
  font-size: 10px;
  margin-left: auto;
  transition: transform .15s cubic-bezier(.4, 0, .2, 1);
}
.dsh-wb-modelpick-trigger[aria-expanded="true"] .dsh-wb-modelpick-caret { transform: rotate(180deg); }
.dsh-wb-modelpick-menu {
  position: absolute;
  right: 0;
  top: calc(100% + 4px);
  min-width: 240px;
  max-height: 320px;
  overflow-y: auto;
  padding: 6px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  background-color: var(--dsw-alias-bg-base);
  box-shadow: 0 8px 24px rgb(0 0 0 / 12%);
  z-index: 60;
}
.dsh-wb-modelpick-group + .dsh-wb-modelpick-group { margin-top: 4px; }
.dsh-wb-modelpick-group-title {
  padding: 6px 10px 2px;
  font-size: 11px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-wb-modelpick-item {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 6px 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
}
.dsh-wb-modelpick-item:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-modelpick-check { margin-left: auto; color: var(--wb-control-on); }
.dsh-wb-modelpick-empty {
  padding: 10px;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}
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
/* 增强提示词钮：输入卡工具栏（发送钮左侧），ghost 圆钮 */
.dsh-wb-enhance {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background-color .15s cubic-bezier(.4, 0, .2, 1), color .15s cubic-bezier(.4, 0, .2, 1);
}
.dsh-wb-enhance:hover:not(:disabled) {
  background-color: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-enhance:active:not(:disabled) { background-color: var(--dsw-alias-interactive-bg-active, var(--dsw-alias-interactive-bg-hover)); }
.dsh-wb-enhance:disabled { opacity: .4; cursor: default; }
.dsh-wb-enhance.is-revert { color: var(--wb-control-on); }
.dsh-wb-enhance.is-revert:hover:not(:disabled) { color: var(--wb-control-on); }
.dsh-wb-enhance.is-error { color: #e03131; }
.dsh-wb-enhance svg { width: 16px; height: 16px; }
.dsh-wb-enhance-spin {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid color-mix(in srgb, var(--wb-control-on) 25%, transparent);
  border-top-color: var(--wb-control-on);
  animation: dsh-wb-enhance-rot .8s linear infinite;
}
@keyframes dsh-wb-enhance-rot { to { transform: rotate(360deg); } }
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

/* ============ 29. 会话头统计（P2）============
   挂在 conversation.session.header.utilities（list，scope: session）。
   宿主容器本身 gap 8px、margin-left 20px，这里只定义胶囊本身。 */
.dsh-wb-stat {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 9999px;
  padding: 2px 10px;
  font-size: 12px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary);
  background-color: var(--dsw-alias-interactive-bg-hover);
  white-space: nowrap;
  cursor: default;
}
.dsh-wb-stat-label { color: var(--dsw-alias-label-tertiary); }
.dsh-wb-stat-value { color: var(--dsw-alias-label-secondary); }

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

/* ============ 31. 控件预览与适配告警 ============
   设置页底部的控件全家福：一格一件，主题生效时按主题渲染、
   关闭时回落宿主原生，哪格不对就说明哪处坏了。
   琥珀色告警（#b45309/#d97706）在明暗两态都成立。 */
.dsh-wb-stat-warn {
  color: #b45309;
  background-color: transparent;
  border: .5px solid #d97706;
}
.dsh-wb-stat-warn .dsh-wb-stat-value { color: inherit; }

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

/* ============ 32. 宠物联动 ============
   宠物图由本插件宿主端直接从 ~/.codex/pets 读出，主题只负责摆位：
   新会话（composerHero 布局）把宠物摆在输入卡右上角，脚踩边框。 */
.dsh-wb-perch {
  display: none;
  position: absolute;
  right: 18px;
  bottom: 100%;
  margin-bottom: -10px;
  width: 72px;
  height: 78px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background-color: transparent;
  background-repeat: no-repeat;
  cursor: pointer;
  filter: drop-shadow(0 2px 3px rgb(0 0 0 / 12%));
}
.dsh-wb-perch:focus-visible { outline: 2px solid var(--wb-control-on); outline-offset: 2px; }
/* 悬浮/聚焦时播一次第 4 行「挥手」（4 帧，与 Codex 原生宠物一致）；
   72px 宽对应单元格 72×78，行 3 的纵向偏移固定 -234px。 */
html[data-dsh-wb-pet="on"] .an3WzG_composerHero .dsh-wb-perch:hover,
html[data-dsh-wb-pet="on"] .an3WzG_composerHero .dsh-wb-perch:focus-visible {
  animation: dsh-wb-perch-wave .7s steps(4, end) 1;
}
@keyframes dsh-wb-perch-wave {
  from { background-position: 0 -234px; }
  to { background-position: -288px -234px; }
}
/* 发送消息时蹦一下（第 5 行跳跃，8 帧；行 4 偏移 -312px）。
   类名由 installPetHooks 的点击委托加上，animationend 自摘。 */
html[data-dsh-wb-pet="on"] .an3WzG_composerHero .dsh-wb-perch.is-hop {
  animation: dsh-wb-perch-hop .9s steps(8, end) 1;
}
@keyframes dsh-wb-perch-hop {
  from { background-position: 0 -312px; }
  to { background-position: -576px -312px; }
}
@media (prefers-reduced-motion: reduce) {
  html[data-dsh-wb-pet="on"] .an3WzG_composerHero .dsh-wb-perch:hover,
  html[data-dsh-wb-pet="on"] .an3WzG_composerHero .dsh-wb-perch:focus-visible { animation: none; }
}
html[data-dsh-wb-pet="on"] .an3WzG_composerHero .dsh-wb-perch { display: block; }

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
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paper-plane-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNC41MzYgMjEuNjg2YS41LjUgMCAwIDAgLjkzNy0uMDI0bDYuNS0xOWEuNDk2LjQ5NiAwIDAgMC0uNjM1LS42MzVsLTE5IDYuNWEuNS41IDAgMCAwLS4wMjQuOTM3bDcuOTMgMy4xOGEyIDIgMCAwIDEgMS4xMTIgMS4xMXoiLz48cGF0aCBkPSJtMjEuODU0IDIuMTQ3LTEwLjk0IDEwLjkzOSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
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
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-loading-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMSAxMmE5IDkgMCAxIDEtNi4yMTktOC41NiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-loading-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-loading-outline-medium"] > use { display: none; }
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
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-send-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNC41MzYgMjEuNjg2YS41LjUgMCAwIDAgLjkzNy0uMDI0bDYuNS0xOWEuNDk2LjQ5NiAwIDAgMC0uNjM1LS42MzVsLTE5IDYuNWEuNS41IDAgMCAwLS4wMjQuOTM3bDcuOTMgMy4xOGEyIDIgMCAwIDEgMS4xMTIgMS4xMXoiLz48cGF0aCBkPSJtMjEuODU0IDIuMTQ3LTEwLjk0IDEwLjkzOSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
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

/* ============ 36. 每轮底部的模型标签 ============
   挂在每轮尾部动作行的时间后面（data-clock="end" 的 endInfo 末尾）。
   数据取宿主 turn-tail 的 tokenUsage.routes；图标复用第 33 段品牌 mask。
   动作行对更早轮次本就悬停才显形，标签跟着一起显隐。 */
html[data-dsh-wb-turnmodel="on"] .dsh-wb-turnmodel {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
  white-space: nowrap;
}
html[data-dsh-wb-turnmodel="on"] .dsh-wb-turnmodel-part {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
html[data-dsh-wb-turnmodel="on"] .dsh-wb-turnmodel-icon,
html[data-dsh-wb-turnmodel="on"] .dsh-wb-turnmodel-usage-icon {
  width: 14px;
  height: 14px;
  flex: none;
  background-color: currentColor;
}
html[data-dsh-wb-turnmodel="on"] .dsh-wb-turnmodel-icon {
  -webkit-mask: var(--dsh-wb-brand-icon) center / 14px 14px no-repeat;
  mask: var(--dsh-wb-brand-icon) center / 14px 14px no-repeat;
}
html[data-dsh-wb-turnmodel="on"] .dsh-wb-turnmodel-usage-icon {
  -webkit-mask: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwIiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48ZWxsaXBzZSBjeD0iMTIiIGN5PSI1IiByeD0iOSIgcnk9IjMiLz48cGF0aCBkPSJNMyA1djE0YTkgMyAwIDAgMCAxOCAwVjUiLz48cGF0aCBkPSJNMyAxMmE5IDMgMCAwIDAgMTggMCIvPjwvc3ZnPg==") center / 14px 14px no-repeat;
  mask: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwIiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48ZWxsaXBzZSBjeD0iMTIiIGN5PSI1IiByeD0iOSIgcnk9IjMiLz48cGF0aCBkPSJNMyA1djE0YTkgMyAwIDAgMCAxOCAwVjUiLz48cGF0aCBkPSJNMyAxMmE5IDMgMCAwIDAgMTggMCIvPjwvc3ZnPg==") center / 14px 14px no-repeat;
}
/* 悬停卡片：挂在 body 上的 fixed 浮层，避免被对话滚动容器裁切 */
.dsh-wb-turnmodel-card {
  position: fixed;
  z-index: 9999;
  width: 236px;
  box-sizing: border-box; /* 挂在 body 上，不在宿主的 *{box-sizing} 作用域内 */
  padding: 12px;
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1, #fff);
  box-shadow: 0 8px 28px rgba(0,0,0,.14), 0 0 0 1px var(--dsw-alias-border-l1, rgba(0,0,0,.06));
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 12px;
  line-height: 1.5;
  text-align: left;
  pointer-events: none;
}
.dsh-wb-turnmodel-card::after {
  content: "";
  position: absolute;
  left: var(--wb-card-arrow-x, 14px);
  top: 100%;
  width: 8px;
  height: 8px;
  transform: translate(-50%, -4px) rotate(45deg);
  background: inherit;
  box-shadow: 1px 1px 0 var(--dsw-alias-border-l1, rgba(0,0,0,.06));
}
.dsh-wb-turnmodel-card.is-below::after {
  top: auto;
  bottom: 100%;
  transform: translate(-50%, 4px) rotate(45deg);
}
html[data-dsh-wb-turnmodel="on"] .dsh-wb-turnmodel-card .dsh-wb-turnmodel-usage-icon {
  display: inline-block;
  color: var(--dsw-alias-label-secondary);
}
.dsh-wb-turnmodel-card .dsh-wb-turnmodel-card-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
}
.dsh-wb-turnmodel-card .dsh-wb-turnmodel-card-total {
  margin-left: auto;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.dsh-wb-turnmodel-card .dsh-wb-turnmodel-card-rule {
  height: 1px;
  margin: 9px 0 8px;
  background: var(--dsw-alias-border-l1, rgba(0,0,0,.08));
}
.dsh-wb-turnmodel-card .dsh-wb-turnmodel-card-rows {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: 16px;
  row-gap: 5px;
}
.dsh-wb-turnmodel-card .dsh-wb-turnmodel-card-key {
  color: var(--dsw-alias-label-tertiary);
  white-space: nowrap;
}
.dsh-wb-turnmodel-card .dsh-wb-turnmodel-card-value {
  min-width: 0;
  text-align: right;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsh-wb-turnmodel-card .dsh-wb-turnmodel-card-value.is-route {
  font-family: var(--dsw-font-family-code, "SF Mono", Consolas, monospace);
  font-size: 11.5px;
  /* 长路由不许把标签列挤成竖排：允许在 / . - 处换行 */
  white-space: normal;
  overflow-wrap: anywhere;
}
/* ============ 37. 设置页分组 ============
   组标题 + 「高级」折叠组。折叠用 CSS 显隐（行组件保持挂载，避免重挂时闪动），
   展开状态存 localStorage（dsh-workbuddy-theme:advanced）。 */
.dsh-wb-group-title {
  margin: 18px 0 2px;
  padding: 2px 2px 6px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .08em;
  color: var(--dsw-alias-label-tertiary);
  border-bottom: .5px solid var(--dsw-alias-border-l2);
}
.dsh-wb-adv-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  margin: 16px 0 2px;
  padding: 8px 10px;
  border: 0;
  border-radius: 8px;
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
  text-align: left;
}
.dsh-wb-adv-toggle:hover { color: var(--dsw-alias-label-primary); }
.dsh-wb-adv-arrow { display: inline-block; transition: transform .15s ease; font-size: 11px; }
.dsh-wb-adv-toggle.is-open .dsh-wb-adv-arrow { transform: rotate(90deg); }
.dsh-wb-advanced { display: none; }
.dsh-wb-advanced.is-open { display: block; }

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

/* ============ 36. 会话内搜索浮层 ============
   Ctrl+F / 会话头「搜索」按钮唤起。命中高亮是注入的 <mark class="dsh-wb-hit">，
   壳的配色走 --dsw-alias-* 令牌，随主题与明暗自动跟。 */
mark.dsh-wb-hit { background-color: color-mix(in srgb, var(--wb-control-on, #f59e0b) 30%, transparent); color: inherit; border-radius: 2px; padding: 0 1px; transition: none; }
mark.dsh-wb-hit.is-cur { background-color: var(--wb-control-on, #f59e0b); color: #111; }
mark.dsh-wb-hit code { background-color: transparent; }
.dsh-wb-search {
  position: fixed;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  -webkit-app-region: no-drag;
  z-index: 2147482000;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: .5px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  background-color: var(--dsw-alias-bg-layer-1);
  box-shadow: var(--dsh-wb-elevation-panel, 0 8px 24px rgba(0, 0, 0, .14));
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
}
.dsh-wb-search[hidden] { display: none; }
.dsh-wb-search-icon { display: flex; color: var(--dsw-alias-label-tertiary); }
.dsh-wb-search-input {
  border: none;
  outline: none;
  background: transparent;
  color: inherit;
  font: inherit;
  width: 220px;
}
.dsh-wb-search-input::placeholder { color: var(--dsw-alias-label-tertiary); }
.dsh-wb-search-count {
  font-variant-numeric: tabular-nums;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  white-space: nowrap;
  min-width: 38px;
  text-align: center;
}
.dsh-wb-search-sep { width: .5px; height: 18px; background-color: var(--dsw-alias-border-l2); }
.dsh-wb-search-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 9999px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background-color .15s ease, color .15s ease;
}
.dsh-wb-search-btn:hover {
  background-color: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
/* 会话头工具行宽度紧，快捷键不印在按钮上：hover / 键盘聚焦时
   在按钮下方右对齐弹出自绘气泡，立刻出现（原生 title 要等 ~1s）。 */
.dsh-wb-search-trigger {
  position: relative;
  cursor: pointer;
  transition: background-color .15s ease, color .15s ease;
}
.dsh-wb-search-trigger:hover {
  color: var(--dsw-alias-label-primary);
  background-color: var(--dsw-alias-interactive-bg-hover);
}
.dsh-wb-search-trigger::after {
  content: '搜索会话 · Ctrl+F';
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 2147483000;
  padding: 4px 8px;
  border-radius: 8px;
  background-color: var(--dsw-alias-label-primary);
  color: var(--dsw-alias-bg-layer-1);
  font-size: 12px;
  line-height: 16px;
  font-weight: 400;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transform: translateY(-2px);
  transition: opacity .12s ease, transform .12s ease;
}
.dsh-wb-search-trigger:hover::after,
.dsh-wb-search-trigger:focus-visible::after {
  opacity: 1;
  transform: none;
}

/* ============ 27. 新会话概览（入口 + 热力图弹层）============
   平时页面不挂任何东西：输入框工具行一个入口按钮，点击弹 Qoder 式浮层，
   关闭后整层撤掉。配色全走别名令牌，明暗自动跟随主题层。 */
/* 入口在输入卡工具行（优化提示词左侧）；:has(composerHero) 门控——
   只有新会话页显示，对话里隐藏。 */
html:not(:has([class*="composerHero"])) .dsh-wb-ov-entry { display: none; }
.dsh-wb-ov-entry {
  position: relative;
  z-index: 201;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background-color .15s cubic-bezier(.4, 0, .2, 1), color .15s cubic-bezier(.4, 0, .2, 1);
}
.dsh-wb-ov-entry:hover {
  background-color: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-ov-entry svg { width: 16px; height: 16px; }
.dsh-wb-ov-entry[data-has-data="1"]::after {
  content: "";
  position: absolute;
  margin-left: 9px;
  margin-top: -11px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--wb-control-on, #00c29a);
}
.dsh-wb-ov-layer { display: contents; }
.dsh-wb-ov-scrim {
  position: fixed;
  inset: 0;
  z-index: 199;
  background: rgba(8, 10, 14, .5);
  opacity: 0;
  visibility: hidden;
  transition: opacity 180ms cubic-bezier(.4, 0, .2, 1), visibility 0s linear 180ms;
}
.dsh-wb-ov-layer.dsh-wb-ov-open .dsh-wb-ov-scrim {
  opacity: 1;
  visibility: visible;
  transition: opacity 180ms cubic-bezier(.4, 0, .2, 1);
}
.dsh-wb-ov {
  position: fixed;
  z-index: 200;
  width: 768px;
  max-width: calc(100vw - 48px);
  height: 232px;
  padding: 16px;
  border-radius: 12px;
  border: .5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base)));
  box-shadow: 0 18px 48px rgba(16, 24, 32, .16), 0 2px 8px rgba(16, 24, 32, .06);
  overflow: hidden;
  outline: none;
  box-sizing: border-box;
  font: inherit;
  color: var(--dsw-alias-label-primary);
  user-select: none;
  opacity: 0;
  visibility: hidden;
  transform: translateY(8px) scale(.97);
  transform-origin: 50% calc(100% + 40px);
  transition: opacity 180ms cubic-bezier(.4, 0, .2, 1), transform 180ms cubic-bezier(.4, 0, .2, 1), visibility 0s linear 180ms;
}
.dsh-wb-ov-layer.dsh-wb-ov-open .dsh-wb-ov {
  opacity: 1;
  visibility: visible;
  transform: none;
  transition: opacity 180ms cubic-bezier(.4, 0, .2, 1), transform 180ms cubic-bezier(.4, 0, .2, 1);
}
.dsh-wb-ov:focus-visible {
  box-shadow: 0 18px 48px rgba(16, 24, 32, .16), 0 0 0 2px color-mix(in srgb, var(--wb-control-on, #00c29a) 45%, transparent);
}
.dsh-wb-ov-head { position: relative; height: 22px; z-index: 3; }
.dsh-wb-ov-tabs { display: flex; align-items: center; gap: 12px; height: 22px; }
.dsh-wb-ov-tab {
  height: 22px; padding: 0; border: 0; background: transparent;
  font: inherit; font-size: 13px; font-weight: 500; line-height: 22px;
  color: var(--dsw-alias-label-dimmed); cursor: pointer; transition: color .15s ease;
}
.dsh-wb-ov-tab:hover { color: var(--dsw-alias-label-secondary); }
.dsh-wb-ov-tab.on { color: var(--dsw-alias-label-secondary); }
.dsh-wb-ov-head .dsh-wb-ov-sound,
.dsh-wb-ov-head .dsh-wb-ov-close { position: absolute; right: 0; top: 0; }
/* 弹层 × 只关弹层不写开关（他 12-04 点名），加大好点。 */
.dsh-wb-ov-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 28px;
  height: 28px;
  margin: -3px 0 0 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background-color .15s cubic-bezier(.4, 0, .2, 1), color .15s cubic-bezier(.4, 0, .2, 1);
}
.dsh-wb-ov-close:hover { background-color: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dsh-wb-ov-close svg { width: 18px; height: 18px; }
/* 概览数据行：K/V 两行式（键上值下），一排四项，值用 K/M/B 短单位。 */
.dsh-wb-ov-stats {
  display: flex;
  gap: 36px;
  margin-top: 10px;
  height: 38px;
  z-index: 3;
  position: relative;
}
.dsh-wb-ov-kv { display: flex; flex-direction: column; justify-content: center; gap: 1px; }
.dsh-wb-ov-kv-l { font-size: 12px; line-height: 15px; color: var(--dsw-alias-label-tertiary); }
.dsh-wb-ov-kv-v {
  font-size: 15px; line-height: 20px; font-weight: 600;
  color: var(--dsw-alias-label-primary);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsh-wb-ov-kv-v small { font-size: 11px; font-weight: 400; color: var(--dsw-alias-label-tertiary); margin-left: 2px; }
.dsh-wb-ov.game .dsh-wb-ov-stats { display: none; }
.dsh-wb-ov-body { position: relative; z-index: 2; margin-top: 8px; height: 122px; }
.dsh-wb-ov-hm {
  display: grid;
  grid-template-columns: repeat(53, minmax(0, 1fr));
  grid-template-rows: repeat(7, minmax(0, 1fr));
  grid-auto-flow: column;
  gap: 3px;
  width: 100%;
}
.dsh-wb-ov-cell {
  position: relative; aspect-ratio: 1 / 1; min-width: 0;
  border-radius: 2px; background: var(--dsw-alias-border-l2);
  transition: transform .12s ease, background .25s ease;
}
.dsh-wb-ov-cell.lvl1 { background: color-mix(in srgb, var(--wb-control-on, #00c29a) 16%, transparent); }
.dsh-wb-ov-cell.lvl2 { background: color-mix(in srgb, var(--wb-control-on, #00c29a) 32%, transparent); }
.dsh-wb-ov-cell.lvl3 { background: color-mix(in srgb, var(--wb-control-on, #00c29a) 52%, transparent); }
.dsh-wb-ov-cell.lvl4 { background: color-mix(in srgb, var(--wb-control-on, #00c29a) 72%, transparent); }
.dsh-wb-ov-cell.lvl5 { background: var(--wb-control-on, #00c29a); }
.dsh-wb-ov-cell.future { background: transparent; }
.dsh-wb-ov-cell.today { box-shadow: inset 0 0 0 1px var(--dsw-alias-label-dimmed); }
@media (hover: hover) {
  .dsh-wb-ov:not(.game) .dsh-wb-ov-cell:not(.future):hover { transform: scale(1.32); z-index: 5; }
}
.dsh-wb-ov-cell.apple-hover { transform: scale(1.32); z-index: 5; }
.dsh-wb-ov-apple {
  position: absolute; inset: 12%; display: flex; align-items: center; justify-content: center;
  pointer-events: none; filter: drop-shadow(0 1px 1px rgba(0, 0, 0, .18));
}
.dsh-wb-ov-apple svg { width: 100%; height: 100%; display: block; overflow: visible; }
.dsh-wb-ov-months {
  display: grid; grid-template-columns: repeat(53, minmax(0, 1fr));
  gap: 3px; margin-top: 5px; height: 13px;
}
.dsh-wb-ov-months span {
  font-size: 10px; line-height: 12px; color: var(--dsw-alias-label-dimmed);
  white-space: nowrap; grid-row: 1;
}
.dsh-wb-ov-hint {
  position: absolute; left: 0; right: 0; bottom: 0; height: 13px;
  font-size: 10.5px; line-height: 13px; color: var(--dsw-alias-label-dimmed); display: none;
}
.dsh-wb-ov.game .dsh-wb-ov-months { display: none; }
.dsh-wb-ov.game .dsh-wb-ov-hint { display: block; }
.dsh-wb-ov-tip, .dsh-wb-ov-invite {
  position: absolute; z-index: 20; display: none;
  padding: 8px 10px; border-radius: 7px;
  background: var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base)));
  border: .5px solid var(--dsw-alias-border-l2);
  box-shadow: var(--dsw-elevation-soft, 0 12px 28px -12px rgba(10, 30, 20, .22), 0 2px 6px -4px rgba(10, 30, 20, .10));
  pointer-events: none; transform: translate(-50%, -100%); white-space: nowrap;
}
.dsh-wb-ov-tip.below, .dsh-wb-ov-invite.below { transform: translate(-50%, 0); }
.dsh-wb-ov-tip-title { font-size: 12px; font-weight: 500; line-height: 16px; color: var(--dsw-alias-label-primary); }
.dsh-wb-ov-tip-sub { margin-top: 2px; font-size: 11px; line-height: 14px; color: var(--dsw-alias-label-tertiary); }
.dsh-wb-ov-tip-val {
  margin-top: 4px; font-family: var(--ds-font-family-code, monospace); font-size: 12.5px; font-weight: 600;
  line-height: 16px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums;
}
.dsh-wb-ov-tip-val small { font-size: 10px; font-weight: 400; color: var(--dsw-alias-label-tertiary); margin-left: 2px; }
.dsh-wb-ov-invite { padding: 7px 12px 8px; text-align: center; }
.dsh-wb-ov-invite-hand {
  font-family: "Segoe Script", "Ink Free", "Bradley Hand", cursive;
  font-size: 17px; line-height: 20px; letter-spacing: .4px;
  color: color-mix(in srgb, var(--wb-control-on, #00c29a) 60%, var(--dsw-alias-label-primary));
}
.dsh-wb-ov-invite-go { margin-top: 2px; font-size: 10.5px; line-height: 14px; color: var(--dsw-alias-label-tertiary); }

.dsh-wb-ov.game { background: var(--dsw-alias-bg-base); height: 186px; }
.dsh-wb-ov-gameframe {
  position: absolute; inset: 3px; z-index: 0; pointer-events: none;
  border: .5px solid var(--dsw-alias-border-l2); border-radius: 6px;
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base));
}
.dsh-wb-ov.game .dsh-wb-ov-head { display: none; }
.dsh-wb-ov.game .dsh-wb-ov-body { margin-top: 0; height: 154px; }
.dsh-wb-ov-gamehead {
  position: absolute; left: 16px; right: 16px; top: 16px; z-index: 4;
  height: 22px; display: none; align-items: center; gap: 10px;
}
.dsh-wb-ov.game .dsh-wb-ov-gamehead { display: flex; }
.dsh-wb-ov-gameback {
  display: inline-flex; align-items: center; gap: 3px; height: 22px; padding: 0;
  border: 0; background: transparent; color: var(--dsw-alias-label-secondary);
  font: inherit; font-size: 13px; font-weight: 500; cursor: pointer;
}
.dsh-wb-ov-gameback svg { width: 14px; height: 14px; }
.dsh-wb-ov-gamefill { flex: 1; }
.dsh-wb-ov-score {
  font-family: var(--ds-font-family-code, monospace); font-size: 11.5px;
  color: var(--dsw-alias-label-tertiary); font-variant-numeric: tabular-nums; white-space: nowrap;
}
.dsh-wb-ov-score b { color: var(--dsw-alias-label-primary); font-weight: 600; }
.dsh-wb-ov-sound {
  width: 22px; height: 22px; border: 0; border-radius: 5px; background: transparent;
  color: var(--dsw-alias-label-tertiary); display: flex; align-items: center; justify-content: center; cursor: pointer;
}
.dsh-wb-ov-sound:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-ov-sound svg { width: 14px; height: 14px; }
.dsh-wb-ov.game .dsh-wb-ov-hm { margin-top: 26px; }
.dsh-wb-ov.game .dsh-wb-ov-cell { background: color-mix(in srgb, var(--wb-control-on, #00c29a) 8%, var(--dsw-alias-bg-layer-1)); }
.dsh-wb-ov.game .dsh-wb-ov-cell.bonus {
  background: color-mix(in srgb, var(--wb-control-on, #00c29a) 16%, var(--dsw-alias-bg-layer-1));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--wb-control-on, #00c29a) 22%, transparent);
}
.dsh-wb-ov.game .dsh-wb-ov-cell.eaten {
  background: color-mix(in srgb, var(--wb-control-on, #00c29a) 8%, var(--dsw-alias-bg-layer-1));
  box-shadow: none;
}
.dsh-wb-ov.game .dsh-wb-ov-cell.future { background: color-mix(in srgb, var(--wb-control-on, #00c29a) 8%, var(--dsw-alias-bg-layer-1)); }
.dsh-wb-ov.game .dsh-wb-ov-cell.today { box-shadow: none; }
.dsh-wb-ov.game .dsh-wb-ov-cell.seg { background: color-mix(in srgb, var(--wb-control-on, #00c29a) 82%, var(--dsw-alias-bg-layer-1)); }
.dsh-wb-ov.game .dsh-wb-ov-cell.tail { background: color-mix(in srgb, var(--wb-control-on, #00c29a) 62%, var(--dsw-alias-bg-layer-1)); }
.dsh-wb-ov.game .dsh-wb-ov-cell.head { background: var(--wb-control-on, #00c29a); border-radius: 3px; z-index: 2; }
.dsh-wb-ov.game .dsh-wb-ov-cell.head::before, .dsh-wb-ov.game .dsh-wb-ov-cell.head::after {
  content: ""; position: absolute; width: 18%; height: 18%; border-radius: 50%;
  background: #08211b; top: 26%;
}
.dsh-wb-ov.game .dsh-wb-ov-cell.head::before { left: 24%; }
.dsh-wb-ov.game .dsh-wb-ov-cell.head::after { right: 24%; }
.dsh-wb-ov.game .dsh-wb-ov-cell.food { background: transparent; z-index: 2; }
.dsh-wb-ov.game .dsh-wb-ov-cell.food .dsh-wb-ov-apple { inset: 8%; }
.dsh-wb-ov.game .dsh-wb-ov-cell.tactive {
  background: var(--wb-control-on, #00c29a); border-radius: 3px; z-index: 2;
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--wb-control-on, #00c29a) 40%, transparent);
}
.dsh-wb-ov-gswitch { display: inline-flex; gap: 2px; margin-left: 6px; }
.dsh-wb-ov-gopt {
  height: 20px; padding: 0 8px; border: 0; border-radius: 999px; background: transparent;
  color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 11.5px; line-height: 20px; cursor: pointer;
}
.dsh-wb-ov-gopt:hover { color: var(--dsw-alias-label-secondary); }
.dsh-wb-ov-gopt.on {
  background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--wb-control-on, #00c29a) 12%, transparent));
  color: var(--dsw-alias-label-primary); font-weight: 500;
}
.dsh-wb-ov-tentry { display: none; }
.dsh-wb-ov-paused {
  position: absolute; z-index: 30; left: 50%; top: 50%; transform: translate(-50%, -50%);
  padding: 6px 12px; border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base)));
  border: .5px solid var(--dsw-alias-border-l2);
  box-shadow: var(--dsw-elevation-soft, 0 12px 28px -12px rgba(10, 30, 20, .22));
  font-size: 11.5px; color: var(--dsw-alias-label-secondary); white-space: nowrap;
}
.dsh-wb-ov-over {
  position: absolute; inset: 3px; z-index: 40; display: none;
  align-items: center; justify-content: center;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 82%, transparent);
  backdrop-filter: blur(3px); border-radius: 6px;
}
.dsh-wb-ov-over.show { display: flex; }
.dsh-wb-ov-go-title { font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-primary); text-align: center; }
.dsh-wb-ov-go-score {
  margin-top: 3px; font-family: var(--ds-font-family-code, monospace); font-size: 12px;
  color: var(--dsw-alias-label-tertiary); text-align: center;
}
.dsh-wb-ov-go-actions { margin-top: 8px; display: flex; gap: 8px; justify-content: center; }
.dsh-wb-ov-go-btn {
  height: 26px; padding: 0 12px; border-radius: 7px; font: inherit; font-size: 12px; cursor: pointer;
  border: .5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base)); color: var(--dsw-alias-label-secondary);
}
.dsh-wb-ov-go-btn.primary { border-color: transparent; background: var(--wb-control-on, #00c29a); color: #fff; }
@media (prefers-reduced-motion: reduce) {
  .dsh-wb-ov-cell { transition: none; }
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

    /** 会话行右侧的小圆点。
     *  宿主 ownProps 里给的是 { sessionId }，只用来做 key 的稳定来源。 */
    function makeTrailing(React) {
      return function WorkBuddyTrailing() {
        return React.createElement('span', { className: 'dsh-wb-dot', 'aria-hidden': 'true' })
      }
    }

    /** 会话头右侧的统计胶囊。
     *  宿主 ownProps 给的是 sessionId；attachedMessages 之类的计数拿不到稳定契约，
     *  所以这里只显示「当前会话」这个无害信息，不猜数字。
     *  适配漂移（probe 超时）时变成琥珀色告警：主题结构层已被停用，提示更新插件。 */
    function makeUtility(React) {
      return function WorkBuddyUtility() {
        const [drift, setDriftState] = React.useState(DRIFT.active)
        React.useEffect(() => {
          DRIFT.listeners.add(setDriftState)
          return () => DRIFT.listeners.delete(setDriftState)
        }, [])
        return React.createElement('span', {
          className: 'dsh-wb-stat' + (drift ? ' dsh-wb-stat-warn' : ''),
          title: drift
            ? 'DSH 升级改了类名，主题结构层已停用（配色不受影响）。请更新 dsh-workbuddy-theme。'
            : 'WorkBuddy 主题已启用（设置 → 通用 可关闭）',
        },
          React.createElement('span', { className: 'dsh-wb-stat-value' }, drift ? 'WorkBuddy · 适配失效' : 'WorkBuddy'),
        )
      }
    }

    /** 会话头「搜索」按钮：点开或 Ctrl+F 唤起会话内搜索浮层（常驻）。 */
    function makeSearchButton(React) {
      return function WorkBuddySearch() {
        return React.createElement('button', {
          type: 'button',
          className: 'dsh-wb-stat dsh-wb-search-trigger',
          'aria-label': '搜索会话（Ctrl+F）',
          onClick: () => SEARCH.open(),
        }, React.createElement('span', { className: 'dsh-wb-stat-value' }, '搜索'))
      }
    }

    /** 每轮底部动作行时间后的模型标签（conversation.chat.turnTail）。
     *  owner props 带 TurnLocation，turn.data.source('turn-tail') 里的
     *  tokenUsage.routes 就是本轮实际计费的 provider/model。
     *  宿主 action 行用 data-clock="end" 标注，endInfo 的末子节点是时间；
     *  标签用原生节点插在时间后面，MutationObserver 负责在宿主重渲染后补回。 */
    const MODEL_BRANDS = {
      deepseek: 'DeepSeek', gpt: 'GPT', glm: 'GLM', qwen: 'Qwen', kimi: 'Kimi',
      gemini: 'Gemini', claude: 'Claude', llama: 'Llama', mistral: 'Mistral',
      hunyuan: 'Hunyuan', minimax: 'MiniMax', groq: 'Groq', sonar: 'Sonar',
    }
    function prettyModelName(id) {
      const parts = String(id).split(/[-_./]/).filter(Boolean).map((part) => {
        const known = MODEL_BRANDS[part.toLowerCase()]
        if (known !== undefined) return known
        if (/^\d/.test(part)) return part
        return part.charAt(0).toUpperCase() + part.slice(1)
      })
      const merged = []
      for (const part of parts) {
        const prev = merged[merged.length - 1]
        // claude-sonnet-4-5 / gpt-4-1：相邻的纯数字段还原成 4.5 这类版本号
        if (prev !== undefined && /^\d+(\.\d+)*$/.test(prev) && /^\d+$/.test(part)) {
          merged[merged.length - 1] = prev + '.' + part
          continue
        }
        merged.push(part)
      }
      return merged.join(' ')
    }
    const turnModelListeners = new Set()

    /** 与宿主 tail 用量药丸同一套紧凑格式：517 / 12.2K / 517K / 1.2M。 */
    function formatCompactTokens(value) {
      const scaled = (candidate) => candidate >= 100 ? String(Math.round(candidate)) : String(Math.round(candidate * 10) / 10)
      if (value < 1000) return String(value)
      if (value < 1000000) return scaled(value / 1000) + 'K'
      return scaled(value / 1000000) + 'M'
    }
    function formatExactTokens(value) {
      return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    }
    /** 轮耗时：<1s 显示毫秒，<60s 一位小数，再长显示 m/s。 */
    function formatTurnDuration(ms) {
      if (!Number.isFinite(ms) || ms < 0) return ''
      if (ms < 1000) return Math.max(1, Math.round(ms)) + 'ms'
      const seconds = ms / 1000
      if (seconds < 60) return (seconds >= 10 ? String(Math.round(seconds)) : String(Math.round(seconds * 10) / 10)) + 's'
      const minutes = Math.floor(seconds / 60)
      const rest = Math.round(seconds % 60)
      return minutes + 'm ' + (rest < 10 ? '0' + rest : String(rest)) + 's'
    }

    function makeTurnModel(React) {
      return function WorkBuddyTurnModel({ turn }) {
        const anchorRef = React.useRef(null)
        const [usage, setUsageState] = React.useState(null)
        const [enabledTick, setEnabledTick] = React.useState(0)
        // 本轮模型调用步数：TurnLocation.steps 一步一次模型调用；
        // 重试发生在步内，宿主未向每轮尾部暴露，卡片只报步数。
        const stepCount = turn !== null && turn !== undefined && Array.isArray(turn.steps) ? turn.steps.length : 0
        // 轮耗时 = turn/start → turn/end 的墙钟时间，含工具调用等待。
        const turnStart = turn !== null && turn !== undefined && turn.start !== undefined ? turn.start.time : undefined
        const turnEnd = turn !== null && turn !== undefined && turn.end !== undefined ? turn.end.time : undefined
        const turnDuration = Number.isFinite(turnStart) && Number.isFinite(turnEnd) && turnEnd >= turnStart
          ? turnEnd - turnStart
          : null

        React.useEffect(() => {
          const listener = () => setEnabledTick((value) => value + 1)
          turnModelListeners.add(listener)
          return () => { turnModelListeners.delete(listener) }
        }, [])

        React.useEffect(() => {
          if (turn === null || turn === undefined) return undefined
          const data = turn.data
          if (data === null || data === undefined || typeof data.source !== 'function') return undefined
          const source = data.source('turn-tail')
          const read = () => {
            const value = source.getSnapshot()
            const next = value === undefined ? undefined : value.tokenUsage
            setUsageState(next !== undefined && next !== null ? next : null)
          }
          read()
          return source.subscribe(read)
        }, [turn])

        React.useEffect(() => {
          const anchor = anchorRef.current
          if (anchor === null) return undefined
          const root = anchor.closest('[data-turn-tail]')
          if (root === null) return undefined

          let span = null
          let observer = null
          let card = null
          let hoverTimer = null
          let viewportOff = null

          function hideCard() {
            if (hoverTimer !== null) { clearTimeout(hoverTimer); hoverTimer = null }
            if (card !== null) { card.remove(); card = null }
            if (viewportOff !== null) {
              window.removeEventListener('scroll', viewportOff, true)
              window.removeEventListener('resize', viewportOff)
              viewportOff = null
            }
          }

          /** 悬停卡片，内容与宿主「本轮用量」面板同构；缺哪桶就不显示哪行。 */
          function buildCard() {
            const el = document.createElement('div')
            el.className = 'dsh-wb-turnmodel-card'
            el.setAttribute('role', 'tooltip')
            const title = document.createElement('div')
            title.className = 'dsh-wb-turnmodel-card-title'
            const icon = document.createElement('span')
            icon.className = 'dsh-wb-turnmodel-usage-icon'
            icon.setAttribute('aria-hidden', 'true')
            const label = document.createElement('span')
            label.textContent = '本轮用量'
            const total = document.createElement('span')
            total.className = 'dsh-wb-turnmodel-card-total'
            total.textContent = Number.isSafeInteger(usage.totalTokens) ? formatExactTokens(usage.totalTokens) : '—'
            title.append(icon, label, total)
            const rule = document.createElement('div')
            rule.className = 'dsh-wb-turnmodel-card-rule'
            const rows = document.createElement('div')
            rows.className = 'dsh-wb-turnmodel-card-rows'
            const add = (key, value, isRoute) => {
              const keyEl = document.createElement('span')
              keyEl.className = 'dsh-wb-turnmodel-card-key'
              keyEl.textContent = key
              const valueEl = document.createElement('span')
              valueEl.className = 'dsh-wb-turnmodel-card-value' + (isRoute ? ' is-route' : '')
              valueEl.textContent = value
              rows.append(keyEl, valueEl)
            }
            const routes = usage.routes
            if (routes !== undefined && routes.length > 0) {
              add('模型', routes.map((route) => route.provider + '/' + route.model).join(', '), true)
            }
            if (stepCount > 0) add('调用次数', stepCount + ' 次')
            if (turnDuration !== null) add('本轮耗时', formatTurnDuration(turnDuration))
            if (Number.isSafeInteger(usage.cacheReadTokens)
              && Number.isSafeInteger(usage.totalTokens) && Number.isSafeInteger(usage.outputTokens)) {
              const prompt = usage.totalTokens - usage.outputTokens
              if (prompt > 0) add('缓存命中', Math.round(usage.cacheReadTokens * 1000 / prompt) / 10 + '%')
            }
            if (Number.isSafeInteger(usage.uncachedInputTokens)) add('未缓存输入', formatExactTokens(usage.uncachedInputTokens))
            if (Number.isSafeInteger(usage.cacheReadTokens)) add('缓存读取', formatExactTokens(usage.cacheReadTokens))
            if (Number.isSafeInteger(usage.cacheWriteTokens)) add('缓存写入', formatExactTokens(usage.cacheWriteTokens))
            if (Number.isSafeInteger(usage.outputTokens)) {
              let output = formatExactTokens(usage.outputTokens)
              if (Number.isSafeInteger(usage.reasoningTokens)) {
                output += '（含推理 ' + formatExactTokens(usage.reasoningTokens) + '）'
              }
              add('输出', output)
            }
            el.append(title, rule, rows)
            return el
          }

          function positionCard() {
            if (span === null || card === null) return
            const rect = span.getBoundingClientRect()
            const width = card.offsetWidth
            const height = card.offsetHeight
            const margin = 8
            const left = Math.min(Math.max(margin, rect.left), Math.max(margin, window.innerWidth - width - margin))
            let top = rect.top - height - 10
            let below = false
            if (top < margin) { top = rect.bottom + 10; below = true }
            card.style.left = left + 'px'
            card.style.top = top + 'px'
            card.classList.toggle('is-below', below)
            card.style.setProperty('--wb-card-arrow-x', Math.min(Math.max(rect.left + 10 - left, 14), width - 14) + 'px')
          }

          function showCard() {
            hoverTimer = null
            if (span === null || !span.isConnected) return
            const rootEl = document.documentElement
            if (rootEl.getAttribute('data-dsh-wb-turnmodel') !== 'on' || !rootEl.hasAttribute('data-dsh-wb')) return
            if (usage === null || card !== null) return
            card = buildCard()
            document.body.append(card)
            positionCard()
            const off = () => hideCard()
            viewportOff = off
            window.addEventListener('scroll', off, true)
            window.addEventListener('resize', off)
          }

          const paint = () => {
            if (span === null || usage === null) return
            const routes = usage.routes
            const hasRoutes = routes !== undefined && routes.length > 0
            const hasTokens = Number.isSafeInteger(usage.totalTokens)
            if (!hasRoutes && !hasTokens) return
            const key = [
              hasRoutes ? routes.map((route) => route.provider + '/' + route.model).join('|') : '',
              hasTokens ? usage.totalTokens : '',
            ].join('#')
            if (span.wbKey === key) return
            span.wbKey = key
            span.textContent = ''
            if (hasRoutes) {
              const modelPart = document.createElement('span')
              modelPart.className = 'dsh-wb-turnmodel-part'
              if (routes.length === 1) {
                const icon = document.createElement('span')
                icon.className = 'dsh-wb-turnmodel-icon'
                icon.setAttribute('data-model-id', routes[0].model)
                icon.setAttribute('data-provider-id', routes[0].provider)
                modelPart.append(icon)
              }
              const name = document.createElement('span')
              name.textContent = routes.map((route) => prettyModelName(route.model)).join(' + ')
              modelPart.append(name)
              span.append(modelPart)
            }
            if (hasTokens) {
              const usagePart = document.createElement('span')
              usagePart.className = 'dsh-wb-turnmodel-part'
              const icon = document.createElement('span')
              icon.className = 'dsh-wb-turnmodel-usage-icon'
              icon.setAttribute('aria-hidden', 'true')
              const count = document.createElement('span')
              count.textContent = formatCompactTokens(usage.totalTokens) + ' tok'
              usagePart.append(icon, count)
              span.append(usagePart)
            }
          }

          const ensure = () => {
            const rootEl = document.documentElement
            const active = rootEl.getAttribute('data-dsh-wb-turnmodel') === 'on'
              && rootEl.hasAttribute('data-dsh-wb')
            const hasContent = usage !== null
              && ((usage.routes !== undefined && usage.routes.length > 0) || Number.isSafeInteger(usage.totalTokens))
            if (!active || !hasContent) {
              if (span !== null) { hideCard(); span.remove(); span = null }
              return
            }
            const actions = root.querySelector('[data-clock="end"]')
            const endInfo = actions === null ? null : actions.lastElementChild
            if (endInfo === null) return
            let clock = endInfo.lastElementChild
            while (clock !== null && (clock === span || clock.classList.contains('dsh-wb-turnmodel'))) {
              clock = clock.previousElementSibling
            }
            if (clock === null) return
            if (span === null) {
              span = document.createElement('span')
              span.className = 'dsh-wb-turnmodel'
              span.addEventListener('mouseenter', () => {
                if (hoverTimer !== null) clearTimeout(hoverTimer)
                hoverTimer = setTimeout(showCard, 120)
              })
              span.addEventListener('mouseleave', hideCard)
              span.addEventListener('focusin', () => { hideCard(); showCard() })
              span.addEventListener('focusout', hideCard)
            }
            if (span.parentNode !== endInfo || span.previousSibling !== clock) clock.after(span)
            paint()
          }

          ensure()
          if (typeof MutationObserver === 'function') {
            observer = new MutationObserver(() => { ensure() })
            observer.observe(root, { childList: true, subtree: true })
          }
          return () => {
            hideCard()
            if (observer !== null) observer.disconnect()
            if (span !== null) span.remove()
            span = null
          }
        }, [turn, usage, enabledTick])

        return React.createElement('span', {
          ref: anchorRef,
          hidden: true,
          'aria-hidden': 'true',
        })
      }
    }

    /** 发送消息时让浮宠蹦一下：点击委托到发送钮（GRgSLq_primary），
     *  给输入卡右上角的 .dsh-wb-perch 加 is-hop 类播第 5 行跳跃帧，
     *  animationend 自摘；新会话首屏之后 perch 会随 hero 卸载，届时空转。 */
    function installPetHooks() {
      const onClick = (event) => {
        const target = event.target instanceof Element ? event.target : null
        if (target === null || target.closest('[class*="GRgSLq_primary"]') === null) return
        if (!petEnabled()) return
        const perch = document.querySelector('.dsh-wb-perch')
        if (perch === null) return
        perch.classList.remove('is-hop')
        void perch.offsetWidth
        perch.classList.add('is-hop')
        const done = () => {
          perch.classList.remove('is-hop')
          perch.removeEventListener('animationend', done)
        }
        perch.addEventListener('animationend', done)
      }
      document.addEventListener('click', onClick, true)
      return () => document.removeEventListener('click', onClick, true)
    }

    /** 终端/命令输出块的复制钮：宿主是纯文字按钮（复制 → 已复制）。
     *  皮肤把它做成 24px 图标钮，复制成功后挂 .dsh-wb-copied 短暂恢复
     *  「已复制」文字反馈，1.6s 后回到图标。类在 setTimeout(0) 里补挂——
     *  宿主点击后会重渲染按钮并重置 className，同步挂会被抹掉。 */
    function installTerminalCopyHooks() {
      const timers = new WeakMap()
      const onClick = (event) => {
        const target = event.target instanceof Element ? event.target : null
        const btn = target?.closest('[class*="_copyButton_15hvo"]')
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

    /** 输入卡工具栏的增强提示词钮（挂 conversation.input.right，发送钮左侧）。
     *  会话标准 props 提供 useInput（读草稿/阶段）与 inputActions.setDraft（整段替换）。
     *  流程照 WorkBuddy：增强中可点取消；成功后备份 {before, after}，
     *  手改草稿或换会话后撤销钮自动消失。调用宿主 /enhance 路由（ctx.llm 副调用）。 */
    function makeEnhanceButton(React) {
      const WAND_SVG = React.createElement('svg', {
        xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 15.5597 14.8428',
        width: 16, height: 16, fill: 'none', 'aria-hidden': 'true',
      }, React.createElement('path', {
        fill: 'currentColor',
        fillRule: 'evenodd',
        transform: 'matrix(1 0 0 1 0.280101 0.0764168)',
        d: 'M6.184 2.2189C6.6024 1.309 7.8631 1.2263 8.1049 2.093L8.8402 4.7326C8.9921 5.2777 9.3894 5.6894 9.929 5.8596L12.5424 6.6828C13.401 6.9534 13.276 8.2113 12.352 8.5988L9.9975 9.5852L9.8362 9.6584C9.0366 10.04 8.3723 10.7087 8.0023 11.5139L6.9379 13.8342L6.849 13.9943C6.3972 14.7005 5.3899 14.7664 5.0736 14.1106L5.016 13.9602L4.2816 11.3205C4.1487 10.8436 3.8278 10.468 3.3881 10.2678L3.1918 10.1936L0.5785 9.3703C-0.2801 9.0997 -0.1551 7.8417 0.7689 7.4543L3.1234 6.468C3.9404 6.1254 4.6321 5.4847 5.0404 4.6984L5.1185 4.5392L6.184 2.2189ZM6.3168 4.9162C5.7518 6.1462 4.7086 7.1556 3.4603 7.6789L1.9027 8.3312L3.7748 8.9221C4.6647 9.2024 5.3214 9.8816 5.5717 10.7805L6.099 12.6711L6.8041 11.1369C7.369 9.907 8.4123 8.8985 9.6606 8.3752L11.2172 7.7219L9.3461 7.132C8.4563 6.8517 7.7995 6.1723 7.5492 5.2736L7.0219 3.382L6.3168 4.9162ZM12.7065 0.2141C12.8287 -0.0521 13.1972 -0.0764 13.2679 0.1769L13.6194 1.4396C13.6418 1.5191 13.7 1.5788 13.7787 1.6037L15.0287 1.9973C15.2797 2.0764 15.2431 2.4445 14.9731 2.5578L13.6283 3.1213C13.5434 3.1569 13.4724 3.2261 13.434 3.3098L12.8246 4.634C12.7023 4.9002 12.3337 4.9247 12.2631 4.6711L11.9124 3.4094C11.8903 3.3296 11.8313 3.2692 11.7523 3.2443L10.5033 2.8508C10.2523 2.7717 10.2888 2.4035 10.559 2.2902L11.9037 1.7267C11.9885 1.6911 12.0596 1.6228 12.0981 1.5392L12.7065 0.2141Z',
      }))
      const REVERT_SVG = React.createElement('svg', {
        xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 17 16',
        width: 17, height: 16, fill: 'none', 'aria-hidden': 'true',
      },
        React.createElement('path', {
          d: 'M6.26558 9.33268L2.93225 5.99935L6.26558 2.66602',
          stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
        React.createElement('path', {
          d: 'M2.93225 6H9.93225C10.4138 6 10.8906 6.09484 11.3354 6.27911C11.7803 6.46338 12.1845 6.73346 12.525 7.07394C12.8655 7.41442 13.1355 7.81863 13.3198 8.26349C13.5041 8.70835 13.5989 9.18515 13.5989 9.66667C13.5989 10.1482 13.5041 10.625 13.3198 11.0698C13.1355 11.5147 12.8655 11.9189 12.525 12.2594C12.1845 12.5999 11.7803 12.87 11.3354 13.0542C10.8906 13.2385 10.4138 13.3333 9.93225 13.3333H7.59892',
          stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
      )
      return function WorkBuddyEnhance(props) {
        const [tick, setTick] = React.useState(0)
        const [enhancing, setEnhancing] = React.useState(false)
        const [error, setError] = React.useState(null)
        const backupRef = React.useRef(null)
        const abortRef = React.useRef(null)
        const useInput = props.useInput
        const draft = typeof useInput === 'function' ? useInput((state) => state.draft) : ''
        const phase = typeof useInput === 'function' ? useInput((state) => state.phase) : 'plain'
        React.useEffect(() => {
          const fn = () => setTick((value) => value + 1)
          enhanceListeners.add(fn)
          return () => { enhanceListeners.delete(fn) }
        }, [])
        // 换会话：旧备份与在飞的请求都作废
        React.useEffect(() => {
          backupRef.current = null
          const controller = abortRef.current
          abortRef.current = null
          if (controller !== null) controller.abort()
          setEnhancing(false)
          setError(null)
          setTick((value) => value + 1)
        }, [props.sessionId])
        // 手改草稿：与增强结果不再一致时撤销钮退掉
        React.useEffect(() => {
          const backup = backupRef.current
          if (backup !== null && draft !== backup.after) {
            backupRef.current = null
            setTick((value) => value + 1)
          }
        }, [draft])
        if (!isEnabled() || !enhanceEnabled()) return null
        const actions = props.inputActions
        if (actions === null || actions === undefined || typeof actions.setDraft !== 'function') return null
        const hasText = typeof draft === 'string' && draft.trim().length > 0
        const showRevert = backupRef.current !== null
        const disabled = !enhancing && (!hasText || phase !== 'plain')
        const onClick = () => {
          if (enhancing) {
            abortRef.current?.abort()
            abortRef.current = null
            return
          }
          if (backupRef.current !== null) {
            const before = backupRef.current.before
            backupRef.current = null
            try { actions.setDraft(before) } catch { /* 宿主拒绝时保持现状 */ }
            setError(null)
            setTick((value) => value + 1)
            return
          }
          const text = typeof draft === 'string' ? draft : ''
          if (text.trim() === '') return
          const controller = new AbortController()
          abortRef.current = controller
          setEnhancing(true)
          setError(null)
          fetch(ENHANCE_API + '/run', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-dsh-workbuddy': 'dsh' },
            body: JSON.stringify({ text, style: enhanceStyleChoice(), ...enhanceRoute() }),
            signal: controller.signal,
          })
            .then((response) => response.json().catch(() => null).then((json) => ({ response, json })))
            .then(({ response, json }) => {
              if (controller.signal.aborted) return
              if (!response.ok || json === null || typeof json.text !== 'string') {
                const unreachable = response.status === 404 || response.status === 405
                const message = unreachable
                  ? '增强暂不可用：需要重启 DSH 后生效'
                  : (json?.error?.message ?? '增强失败（HTTP ' + response.status + '）')
                setError(message)
                notifyEnhanceError(props.sessionId, message)
                return
              }
              backupRef.current = { before: text, after: json.text }
              try { actions.setDraft(json.text) } catch { /* 忽略 */ }
              try { actions.focus?.() } catch { /* 忽略 */ }
              setTick((value) => value + 1)
            })
            .catch((err) => {
              if (controller.signal.aborted || err?.name === 'AbortError') return
              const message = String(err?.message ?? err)
              setError(message)
              notifyEnhanceError(props.sessionId, '增强失败：' + message)
            })
            .finally(() => {
              if (abortRef.current === controller) abortRef.current = null
              setEnhancing(false)
            })
        }
        const title = error !== null
          ? '增强失败：' + error
          : enhancing
            ? '增强中…（点击取消）'
            : showRevert
              ? '撤销增强'
              : '增强提示词'
        return React.createElement('button', {
          type: 'button',
          className: 'dsh-wb-enhance' + (showRevert ? ' is-revert' : '') + (error !== null ? ' is-error' : ''),
          title,
          'aria-label': title,
          disabled,
          onClick,
        }, enhancing
          ? React.createElement('span', { className: 'dsh-wb-enhance-spin', 'aria-hidden': 'true' })
          : showRevert ? REVERT_SVG : WAND_SVG)
      }
    }

    /** 用量概览：Tokens 热力图（会话/Tokens 双视图）+ 像素贪吃蛇/俄罗斯方块。
     *  入口挂 conversation.input.right（优化提示词左侧），:has(composerHero)
     *  门控只在新建会话显示；弹层与输入卡对齐，全屏遮罩，fixed 出层。 */
    function makeOverviewEntry(React) {
      const h = React.createElement
      const COLS = 53
      const ROWS = 7
      const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      const MONTH = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
      const OV_FETCH = '/dsh-workbuddy-theme/usage/heatmap'
      const BEST_KEY = 'dsh-workbuddy-theme:snake-best'
      const TETRIS_BEST_KEY = 'dsh-workbuddy-theme:tetris-best'
      // 横向俄罗斯方块：方块从左往右落，整列（7 格）填满即消列。
      const TET_SHAPES = [
        [[0, 0], [0, 1], [0, 2], [0, 3]], // I
        [[0, 0], [0, 1], [1, 0], [1, 1]], // O
        [[0, 1], [1, 0], [1, 1], [1, 2]], // T
        [[0, 0], [1, 0], [1, 1], [1, 2]], // J
        [[0, 2], [1, 0], [1, 1], [1, 2]], // L
        [[0, 1], [0, 2], [1, 0], [1, 1]], // S
        [[0, 0], [0, 1], [1, 1], [1, 2]], // Z
      ]
      const tetSigOf = (cells) => {
        const mr = Math.min(...cells.map((p) => p[0]))
        const mc = Math.min(...cells.map((p) => p[1]))
        return JSON.stringify(cells.map(([r, c]) => [r - mr, c - mc]).sort((a, b) => a[0] - b[0] || a[1] - b[1]))
      }
      const TET_ROTATIONS = TET_SHAPES.map((base) => {
        const rots = [base]
        for (let k = 1; k < 4; k++) {
          const prev = rots[k - 1]
          const maxR = Math.max(...prev.map((p) => p[0]))
          const next = prev.map(([r, c]) => [c, maxR - r])
          if (rots.some((x) => tetSigOf(x) === tetSigOf(next))) break
          rots.push(next)
        }
        return rots
      })
      const APPLE_SVG = '<svg viewBox="0 0 9 9" aria-hidden="true">'
        + '<rect x="3.9" y="0" width="1" height="2.2" fill="#7a5340"/>'
        + '<rect x="4.9" y="1" width="2.2" height="1.1" rx=".4" fill="#31a354"/>'
        + '<rect x="2" y="2.4" width="5" height="5.6" rx="1.3" fill="#e5484d"/>'
        + '<rect x="2.4" y="3" width="1.2" height="1.2" rx=".5" fill="#fff" opacity=".38"/>'
        + '<rect x="6.1" y="4" width="1" height="2.4" rx=".5" fill="#b4232a" opacity=".45"/>'
        + '</svg>'
      const BACK_SVG = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', { d: 'm9.5 3.5-4.5 4.5 4.5 4.5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }))
      const SOUND_ON = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', { d: 'M3 6.2v3.6h2.2L8.6 12V4L5.2 6.2H3Z', fill: 'currentColor' }),
        h('path', { d: 'M10.4 5.6a3.4 3.4 0 0 1 0 4.8M11.9 4.2a5.2 5.2 0 0 1 0 7.6', fill: 'none', stroke: 'currentColor', strokeWidth: 1.1, strokeLinecap: 'round' }))
      const SOUND_OFF = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', { d: 'M3 6.2v3.6h2.2L8.6 12V4L5.2 6.2H3Z', fill: 'currentColor' }),
        h('path', { d: 'm10.4 6.4 3 3.2M13.4 6.4l-3 3.2', stroke: 'currentColor', strokeWidth: 1.1, strokeLinecap: 'round' }))
      const CLOSE_SVG = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', { d: 'm4 4 8 8M12 4l-8 8', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }))

      const pad2 = (n) => String(n).padStart(2, '0')
      const dateKeyOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
      const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
      /* 单位口径：宿主对话末尾用量卡同款 K/M 短单位，按他要求加 B 档；
         不展示千分位原值（太长，2026-12-04）。 */
      const fmtNum = (n) => {
        const scaled = (c) => (c >= 100 ? String(Math.round(c)) : String(Math.round(c * 10) / 10))
        if (n < 1000) return String(n)
        if (n < 1e6) return scaled(n / 1e3) + 'K'
        if (n < 1e9) return scaled(n / 1e6) + 'M'
        return scaled(n / 1e9) + 'B'
      }
      function quantiles(values, ps) {
        const v = values.filter((n) => n > 0).sort((a, b) => a - b)
        if (v.length === 0) return ps.map(() => 0)
        return ps.map((p) => v[Math.min(v.length - 1, Math.floor(v.length * p))])
      }
      function buildCells(payload) {
        const byDate = new Map((payload?.days ?? []).map((d) => [d.d, d]))
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const end = new Date(today)
        end.setDate(end.getDate() + (6 - end.getDay()))
        const start = new Date(end)
        start.setDate(start.getDate() - 370)
        const cells = []
        for (let i = 0; i < 371; i++) {
          const date = new Date(start)
          date.setDate(start.getDate() + i)
          const key = dateKeyOf(date)
          cells.push({ date, key, rec: byDate.get(key), future: date > today, row: i % ROWS, col: Math.floor(i / ROWS) })
        }
        return cells
      }
      const tokenLevelOf = (t, th) => {
        if (!t) return 0
        let l = 1
        for (let i = 0; i < th.length; i++) if (t >= th[i]) l = i + 2
        return Math.min(5, l)
      }
      const sessionLevelOf = (s) => (s > 0 ? Math.min(5, s) : 0)
      const readBest = (key) => {
        try {
          const n = Number(localStorage.getItem(key))
          return Number.isSafeInteger(n) && n >= 0 ? n : 0
        } catch { return 0 }
      }
      const writeBest = (key, n) => {
        try { localStorage.setItem(key, String(n)) } catch { /* 隐私模式写不了，忽略 */ }
      }

      function WbOverviewInner(props) {
        const [, force] = React.useReducer((x) => x + 1, 0)
        const [phase, setPhase] = React.useState('loading')
        const [payload, setPayload] = React.useState(null)
        const [view, setView] = React.useState('tokens')
        const [tip, setTip] = React.useState(null)
        const [inv, setInv] = React.useState(null)
        const cardRef = React.useRef(null)
        const bodyRef = React.useRef(null)
        const audioRef = React.useRef(null)
        const game = React.useRef({
          active: false, paused: false, over: false, type: 'snake',
          snake: [], dir: { r: 0, c: -1 }, nextDir: null,
          food: null, score: 0, best: 0,
          timer: 0, speed: 150, bonusEaten: new Set(), sound: false,
          tset: null, piece: null,
        }).current

        React.useEffect(() => {
          const fn = () => force()
          gateListeners.add(fn)
          return () => {
            gateListeners.delete(fn)
            clearTimeout(game.timer)
          }
        }, [game])

        const open = props.open === true
        React.useEffect(() => {
          if (!open) return
          let cancelled = false
          setPhase('loading')
          fetch(OV_FETCH, { headers: { 'x-dsh-workbuddy': 'dsh' }, signal: AbortSignal.timeout(60000) })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
            .then((json) => { if (!cancelled) { setPayload(json); setPhase('ready') } })
            .catch(() => { if (!cancelled) setPhase('error') })
          return () => { cancelled = true }
        }, [open])

        // 弹层收起时游戏跟着停：外面点一下不该让蛇在看不见的地方继续跑。
        React.useEffect(() => {
          if (open) return
          stopTimer()
          if (game.active) {
            Object.assign(game, { active: false, paused: false, over: false, food: null, piece: null })
            force()
          }
        }, [open])

        const cells = React.useMemo(() => buildCells(payload), [payload])
        const tokTh = React.useMemo(() => quantiles(cells.map((c) => (c.future ? 0 : (c.rec ? c.rec.f : 0))), [.18, .36, .55, .75, .9]), [cells])
        const appleIndex = React.useMemo(() => {
          // 苹果放在热力图的空白处：挑 8 邻域空白最多的格子，而不是最近的空格
          // （最近空格总在右上角边缘，挤成一团）；并列取更靠后的一天。
          const blank = (i) => {
            const c = cells[i]
            return !c.future && !(c.rec && c.rec.t > 0)
          }
          let best = -1
          let bestScore = -1
          for (let i = 0; i < cells.length; i++) {
            if (!blank(i)) continue
            const col = Math.floor(i / ROWS)
            const row = i % ROWS
            let score = 0
            for (let dc = -1; dc <= 1; dc++) {
              for (let dr = -1; dr <= 1; dr++) {
                if (dc === 0 && dr === 0) continue
                const nc = col + dc
                const nr = row + dr
                if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue
                if (blank(nc * ROWS + nr)) score += 1
              }
            }
            if (score > bestScore || (score === bestScore && best >= 0 && i > best)) {
              best = i
              bestScore = score
            }
          }
          return best
        }, [cells])

        const levelOf = (c) => {
          if (c.future || !c.rec) return 0
          return view === 'sessions' ? sessionLevelOf(c.rec.s) : tokenLevelOf(c.rec.t, tokTh)
        }

        const popupPos = (i) => {
          const body = bodyRef.current
          const cellEl = body === null ? null : body.querySelector(`[data-i="${i}"]`)
          if (body === null || cellEl === null) return null
          const br = body.getBoundingClientRect()
          const cr = cellEl.getBoundingClientRect()
          return { i, x: cr.left - br.left + cr.width / 2, y: cr.top - br.top - 8 }
        }
        const showTip = (i) => {
          const pos = popupPos(i)
          if (pos !== null) setTip(pos)
          setInv(null)
        }
        const showInv = () => {
          const pos = appleIndex < 0 ? null : popupPos(appleIndex)
          if (pos !== null) setInv(pos)
          setTip(null)
        }
        const hidePopups = () => { setTip(null); setInv(null) }
        const clampX = (x, halfWidth) => {
          const bw = bodyRef.current === null ? 720 : bodyRef.current.clientWidth
          return Math.max(halfWidth, Math.min(bw - halfWidth, x))
        }

        const stopTimer = () => { clearTimeout(game.timer); game.timer = 0 }
        const beep = (freq) => {
          if (!game.sound) return
          try {
            audioRef.current = audioRef.current ?? new (window.AudioContext || window.webkitAudioContext)()
            const ctx = audioRef.current
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.type = 'sine'
            osc.frequency.value = freq
            gain.gain.value = 0.03
            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.start()
            osc.stop(ctx.currentTime + 0.09)
          } catch { /* 忽略 */ }
        }
        const placeFood = () => {
          for (let tries = 0; tries < 371; tries++) {
            const r = Math.floor(Math.random() * ROWS)
            const c = Math.floor(Math.random() * COLS)
            if (!game.snake.some((s) => s.r === r && s.c === c)) {
              game.food = { r, c }
              return
            }
          }
        }
        const endGame = () => {
          stopTimer()
          game.over = true
          if (game.score > game.best) {
            game.best = game.score
            writeBest(game.type === 'tetris' ? TETRIS_BEST_KEY : BEST_KEY, game.best)
          }
          beep(220)
          force()
        }
        const bestKeyOf = () => (game.type === 'tetris' ? TETRIS_BEST_KEY : BEST_KEY)
        const tetBlocked = (shape, r0, c0) => shape.some(([dr, dc]) => {
          const rr = r0 + dr
          const cc = c0 + dc
          return rr < 0 || rr >= ROWS || cc < 0 || game.tset.has(cc * ROWS + rr)
        })
        const tetSpawn = () => {
          const rots = TET_ROTATIONS[Math.floor(Math.random() * TET_ROTATIONS.length)]
          const rot = Math.floor(Math.random() * rots.length)
          const shape = rots[rot]
          const h = Math.max(...shape.map((p) => p[0])) + 1
          const r0 = Math.max(0, Math.min(ROWS - h, Math.floor((ROWS - h) / 2)))
          const c0 = 0
          if (tetBlocked(shape, r0, c0)) { endGame(); return }
          game.piece = { rots, rot, r: r0, c: c0 }
        }
        const tetLock = () => {
          const { rots, rot, r, c } = game.piece
          for (const [dr, dc] of rots[rot]) game.tset.add((c + dc) * ROWS + (r + dr))
          game.piece = null
          let cleared = 0
          for (let col = COLS - 1; col >= 0; col--) {
            let full = true
            for (let row = 0; row < ROWS; row++) {
              if (!game.tset.has(col * ROWS + row)) { full = false; break }
            }
            if (!full) continue
            cleared++
            for (let row = 0; row < ROWS; row++) {
              const idx = col * ROWS + row
              game.tset.delete(idx)
              const rec = cells[idx].rec
              if (rec !== undefined && rec.r > 0) game.score += 2 + Math.min(5, rec.s || 1)
            }
            // 右落重力：清掉的列由左侧列整体右移补位。
            for (let cc = col; cc > 0; cc--) {
              for (let row = 0; row < ROWS; row++) {
                const from = (cc - 1) * ROWS + row
                if (game.tset.has(from)) { game.tset.delete(from); game.tset.add(cc * ROWS + row) }
              }
            }
          }
          if (cleared > 0) {
            game.score += cleared * 10
            game.speed = Math.max(85, game.speed - 2 * cleared)
            beep(660)
          }
        }
        const tetTick = () => {
          if (!game.active || game.paused || game.over || game.type !== 'tetris') return
          const p = game.piece
          if (p !== null && !tetBlocked(p.rots[p.rot], p.r, p.c + 1)) p.c += 1
          else tetLock()
          if (!game.over && game.piece === null) tetSpawn()
          if (!game.over) game.timer = setTimeout(tetTick, game.speed)
          force()
        }
        const tetMoveRow = (dr) => {
          const p = game.piece
          if (p !== null && !tetBlocked(p.rots[p.rot], p.r + dr, p.c)) { p.r += dr; force() }
        }
        const tetRotate = () => {
          const p = game.piece
          if (p === null) return
          const rot = (p.rot + 1) % p.rots.length
          for (const kick of [0, -1, 1]) {
            if (!tetBlocked(p.rots[rot], p.r, p.c + kick)) {
              p.rot = rot
              p.c += kick
              force()
              return
            }
          }
        }
        const tetSoftDrop = () => {
          const p = game.piece
          if (p !== null && !tetBlocked(p.rots[p.rot], p.r, p.c + 1)) { p.c += 1; force() }
        }
        const tick = () => {
          if (!game.active || game.paused || game.over) return
          const dir = game.nextDir || game.dir
          game.dir = dir
          game.nextDir = null
          const head = game.snake[0]
          const nr = head.r + dir.r
          const nc = head.c + dir.c
          const hitsWall = nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS
          const hitsSelf = game.snake.some((s, i) => i < game.snake.length - 1 && s.r === nr && s.c === nc)
          if (hitsWall || hitsSelf) { endGame(); return }
          const ate = game.food !== null && nr === game.food.r && nc === game.food.c
          game.snake.unshift({ r: nr, c: nc })
          if (!ate) game.snake.pop()
          const idx = nc * ROWS + nr
          const rec = cells[idx].rec
          if (rec !== undefined && rec.r > 0 && !game.bonusEaten.has(idx)) {
            game.bonusEaten.add(idx)
            game.score += 2 + Math.min(5, rec.s || 1)
          }
          if (ate) {
            game.score += 10
            placeFood()
            game.speed = Math.max(85, game.speed - 3)
            beep(660)
          }
          game.timer = setTimeout(tick, game.speed)
          force()
        }
        const startGame = (type) => {
          if (type !== 'tetris') type = 'snake'
          stopTimer()
          Object.assign(game, {
            active: true, paused: false, over: false, type,
            snake: [], dir: { r: 0, c: -1 }, nextDir: null, food: null,
            score: 0, speed: type === 'snake' ? 150 : 220, bonusEaten: new Set(),
            tset: type === 'tetris' ? new Set() : null, piece: null,
          })
          game.best = readBest(bestKeyOf())
          if (type === 'snake') {
            game.snake = [{ r: 3, c: 48 }, { r: 3, c: 49 }, { r: 3, c: 50 }]
            placeFood()
          } else {
            tetSpawn()
          }
          if (!game.over) game.timer = setTimeout(type === 'snake' ? tick : tetTick, game.speed)
          hidePopups()
          force()
          if (cardRef.current !== null) cardRef.current.focus()
        }
        const exitGame = () => {
          stopTimer()
          Object.assign(game, { active: false, paused: false, over: false, food: null })
          force()
        }
        const togglePause = () => {
          if (!game.active || game.over) return
          game.paused = !game.paused
          if (game.paused) stopTimer()
          else game.timer = setTimeout(game.type === 'tetris' ? tetTick : tick, game.speed)
          force()
        }
        /* 弹层右上角 × 只负责关弹层（他 12-04 点名：既然是弹出的，× 不该写总开关）。 */
        const closeOverview = () => {
          stopTimer()
          props.onClose?.()
        }

        React.useEffect(() => {
          const DIRS = {
            ArrowUp: { r: -1, c: 0 }, ArrowDown: { r: 1, c: 0 },
            ArrowLeft: { r: 0, c: -1 }, ArrowRight: { r: 0, c: 1 },
            w: { r: -1, c: 0 }, s: { r: 1, c: 0 }, a: { r: 0, c: -1 }, d: { r: 0, c: 1 },
          }
          const onKey = (e) => {
            const tag = (e.target.tagName || '').toLowerCase()
            if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return
            if (e.key === 'Escape' && !game.active) { e.preventDefault(); props.onClose?.(); return }
            if (game.active) {
              if (e.key === 'Escape') { exitGame(); return }
              if (e.key === ' ') { e.preventDefault(); togglePause(); return }
              if (game.paused || game.over) {
                if (e.key === 'Enter') { e.preventDefault(); startGame(game.type) }
                return
              }
              if (game.type === 'tetris') {
                const k = e.key === 'ArrowUp' || e.key === 'w' ? 'up'
                  : e.key === 'ArrowDown' || e.key === 's' ? 'down'
                  : e.key === 'ArrowLeft' || e.key === 'a' ? 'rot'
                  : e.key === 'ArrowRight' || e.key === 'd' ? 'soft' : null
                if (k === 'up') { e.preventDefault(); tetMoveRow(-1) }
                else if (k === 'down') { e.preventDefault(); tetMoveRow(1) }
                else if (k === 'rot') { e.preventDefault(); tetRotate() }
                else if (k === 'soft') { e.preventDefault(); tetSoftDrop() }
                return
              }
              const k = DIRS[e.key] || DIRS[String(e.key).toLowerCase()]
              if (k !== undefined) {
                e.preventDefault()
                const opposite = game.dir.r + k.r === 0 && game.dir.c + k.c === 0
                if (!opposite) game.nextDir = k
              }
              return
            }
            if (e.key === 'Enter' && inv !== null) {
              e.preventDefault()
              startGame('snake')
            }
          }
          if (!props.open) return undefined
          window.addEventListener('keydown', onKey)
          return () => window.removeEventListener('keydown', onKey)
        }, [inv, props.open])

        if (!isEnabled() || !overviewEnabled()) return null

        const todayDate = new Date()
        todayDate.setHours(0, 0, 0, 0)

        const metaText = payload === null
          ? (phase === 'error' ? '用量数据不可用' : '读取用量…')
          : ''

        /* 概览数据行：K/V 两行式（键在上、值在下），值全部走 K/M/B 短单位，
           不展示千分位原值——原值太长，他嫌丑（2026-12-04）。
           内容跟 tab 走（他 12-04 定案：顶部的内容装进 tab）：Tokens 页给
           消耗/缓存命中，会话页给活跃天数/连续。 */
        const kv = (k, v) => h('div', { className: 'dsh-wb-ov-kv' },
          h('span', { className: 'dsh-wb-ov-kv-l' }, k),
          h('span', { className: 'dsh-wb-ov-kv-v' }, v))
        const statsBlock = payload === null
          ? h('div', { className: 'dsh-wb-ov-stats' }, h('span', { className: 'dsh-wb-ov-kv-l' }, metaText))
          : view === 'tokens'
            ? h('div', { className: 'dsh-wb-ov-stats' },
              kv('近一年 Tokens', h('span', null, fmtNum(payload.fresh), h('small', null, 'tok'))),
              kv('缓存命中', h('span', null, fmtNum(Math.max(0, payload.total - payload.fresh)), h('small', null, 'tok'))))
            : h('div', { className: 'dsh-wb-ov-stats' },
              kv('活跃天数', `${payload.activeDays} 天`),
              kv('连续', `${payload.streak} 天`))

        const months = []
        let lastMonth = -1
        const year = todayDate.getFullYear()
        /* 按天扫：月份标在当月第一天所在列（列首格可能还是上月，比如 12 月
           落在 11-29 开头的那列——按列首扫会漏掉 12 月）。 */
        for (let i = 0; i < cells.length; i++) {
          const d = cells[i].date
          if (d.getFullYear() !== year) continue
          if (d.getMonth() !== lastMonth) {
            lastMonth = d.getMonth()
            months.push({ col: Math.floor(i / ROWS), m: d.getMonth() })
          }
        }

        const cellClass = (i) => {
          const c = cells[i]
          const base = 'dsh-wb-ov-cell'
          if (game.active) {
            if (game.type === 'tetris') {
              const idx = c.col * ROWS + c.row
              const p = game.piece
              if (p !== null && p.rots[p.rot].some(([dr, dc]) => p.r + dr === c.row && p.c + dc === c.col)) return base + ' tactive'
              if (game.tset !== null && game.tset.has(idx)) return base + ' seg'
              return base
            }
            const seg = game.snake.findIndex((s) => s.r === c.row && s.c === c.col)
            if (seg === 0) return base + ' head'
            if (seg === game.snake.length - 1 && seg > 0) return base + ' tail'
            if (seg > 0) return base + ' seg'
            if (game.food !== null && game.food.r === c.row && game.food.c === c.col) return base + ' food'
            if (!c.future && c.rec !== undefined && c.rec.r > 0) return base + (game.bonusEaten.has(i) ? ' eaten' : ' bonus')
            return base
          }
          const lv = levelOf(c)
          return base + (lv ? ' lvl' + lv : '') + (c.future ? ' future' : '') + (sameDay(c.date, todayDate) ? ' today' : '')
        }

        const tipRec = tip !== null ? (cells[tip.i].rec ?? { t: 0, f: 0, r: 0, s: 0 }) : null
        const tipDate = tip !== null ? cells[tip.i].date : null

        return h('div', {
          ref: (el) => { cardRef.current = el; if (props.popRef) props.popRef.current = el },
          className: 'dsh-wb-ov' + (game.active ? ' game' : ''),
          tabIndex: 0,
          'aria-label': '新会话概览：Tokens 热力图与像素小游戏',
          onClick: (e) => e.stopPropagation(),
          onPointerDown: (e) => e.stopPropagation(),
          onMouseDown: (e) => e.stopPropagation(),
        },
          game.active ? h('div', { className: 'dsh-wb-ov-gameframe', 'aria-hidden': true }) : null,
          h('div', { className: 'dsh-wb-ov-gamehead' },
            h('button', { type: 'button', className: 'dsh-wb-ov-gameback', onClick: exitGame }, BACK_SVG, '返回热力图'),
            h('div', { className: 'dsh-wb-ov-gswitch', role: 'group', 'aria-label': '切换小游戏' },
              h('button', { type: 'button', className: 'dsh-wb-ov-gopt' + (game.type !== 'tetris' ? ' on' : ''), onClick: () => { if (game.type === 'tetris') startGame('snake') } }, '贪吃蛇'),
              h('button', { type: 'button', className: 'dsh-wb-ov-gopt' + (game.type === 'tetris' ? ' on' : ''), onClick: () => { if (game.type !== 'tetris') startGame('tetris') } }, '俄罗斯方块')),
            h('div', { className: 'dsh-wb-ov-gamefill' }),
            h('span', { className: 'dsh-wb-ov-score' }, '得分 ', h('b', null, String(game.score))),
            h('span', { className: 'dsh-wb-ov-score' }, '最高 ', h('b', null, String(Math.max(game.best, game.score)))),
            h('button', {
              type: 'button',
              className: 'dsh-wb-ov-sound',
              'aria-label': game.sound ? '关闭游戏声音' : '打开游戏声音',
              onClick: () => { game.sound = !game.sound; force() },
            }, game.sound ? SOUND_ON : SOUND_OFF),
            h('button', { type: 'button', className: 'dsh-wb-ov-close', 'aria-label': '关闭概览', onClick: closeOverview }, CLOSE_SVG)),
          h('div', { className: 'dsh-wb-ov-head' },
            h('div', { className: 'dsh-wb-ov-tabs', role: 'group', 'aria-label': '切换会话与 Tokens 热力图' },
              h('button', { type: 'button', className: 'dsh-wb-ov-tab' + (view === 'sessions' ? ' on' : ''), onClick: () => { setView('sessions'); hidePopups() } }, '会话'),
              h('button', { type: 'button', className: 'dsh-wb-ov-tab' + (view === 'tokens' ? ' on' : ''), onClick: () => { setView('tokens'); hidePopups() } }, 'Tokens')),
            h('button', { type: 'button', className: 'dsh-wb-ov-close', 'aria-label': '关闭概览', onClick: closeOverview }, CLOSE_SVG)),
          statsBlock,
          h('div', { className: 'dsh-wb-ov-body', ref: bodyRef },
            h('div', { className: 'dsh-wb-ov-hm', onMouseLeave: hidePopups },
              cells.map((c, i) => {
                const isApple = i === appleIndex && !game.active
                const isFood = game.active && game.food !== null && game.food.r === c.row && game.food.c === c.col
                return h('div', {
                  key: i,
                  className: cellClass(i) + (isApple && inv !== null ? ' apple-hover' : ''),
                  'data-i': i,
                  onMouseEnter: () => {
                    if (game.active || c.future) return
                    if (isApple) showInv()
                    else showTip(i)
                  },
                  onClick: (e) => {
                    e.stopPropagation()
                    if (!game.active && isApple) startGame()
                  },
                }, isApple || isFood
                  ? h('span', { className: 'dsh-wb-ov-apple', dangerouslySetInnerHTML: { __html: APPLE_SVG } })
                  : null)
              })),
            game.active ? null : h('div', { className: 'dsh-wb-ov-months' }, months.map((m) => h('span', { key: m.col, style: { gridColumnStart: m.col + 1 } }, MONTH[m.m]))),
            h('div', { className: 'dsh-wb-ov-hint' }, game.type === 'tetris'
              ? '↑↓ 移动 · ← 旋转 · → 加速 · 空格暂停 · Esc 退出'
              : '方向键 / WASD 移动 · 空格暂停 · Esc 退出'),
            tip !== null && !game.active && tipRec !== null && tipDate !== null
              ? h('div', {
                className: 'dsh-wb-ov-tip' + (tip.y < 78 ? ' below' : ''),
                style: { left: clampX(tip.x, 120), top: tip.y, display: 'block' },
              },
                h('div', { className: 'dsh-wb-ov-tip-title' }, `${tipDate.getMonth() + 1}月${tipDate.getDate()}日 ${WEEK[tipDate.getDay()]}`),
                h('div', { className: 'dsh-wb-ov-tip-sub' }, view === 'tokens'
                  ? `缓存命中 ${fmtNum(Math.max(0, tipRec.t - tipRec.f))} tok · ${tipRec.s} 个会话`
                  : `单日活跃会话 · ${tipRec.r} 轮对话`),
                h('div', { className: 'dsh-wb-ov-tip-val' }, view === 'tokens' ? fmtNum(tipRec.f) : String(tipRec.s), h('small', null, view === 'tokens' ? 'tok' : '个会话')))
              : null,
            inv !== null && !game.active
              ? h('div', {
                className: 'dsh-wb-ov-invite' + (inv.y < 60 ? ' below' : ''),
                style: { left: clampX(inv.x, 90), top: inv.y, display: 'block' },
              },
                h('div', { className: 'dsh-wb-ov-invite-hand' }, 'Juuuuuuust Relax'),
                h('div', { className: 'dsh-wb-ov-invite-go' }, '点击或按 Enter 开始'))
              : null,
          ),
          game.paused ? h('div', { className: 'dsh-wb-ov-paused' }, '已暂停 · 空格继续') : null,
          h('div', { className: 'dsh-wb-ov-over' + (game.over ? ' show' : '') },
            h('div', null,
              h('div', { className: 'dsh-wb-ov-go-title' }, '游戏结束'),
              h('div', { className: 'dsh-wb-ov-go-score' }, `得分 ${game.score} · 最高 ${game.best}`),
              h('div', { className: 'dsh-wb-ov-go-actions' },
                h('button', { type: 'button', className: 'dsh-wb-ov-go-btn primary', onClick: () => startGame(game.type) }, '再来一局'),
                h('button', { type: 'button', className: 'dsh-wb-ov-go-btn', onClick: exitGame }, '返回热力图')))),
        )
      }

      /* 用量概览入口：挂 conversation.input.right（「优化提示词」左侧），
         CSS :has(composerHero) 门控——只有新会话页显示，对话里隐藏。
         弹层按输入卡实测矩形定位（左右对齐、同宽、悬在其上方），遮罩全屏，
         点击/Esc 关闭；弹层常挂（visibility 藏），180ms 淡入上浮过渡，
         游戏状态保留。不用 portal（宿主 require('react-dom') 不保证可用），
         全靠 position:fixed 出层。 */
      const OV_ICON = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('rect', { x: '2.5', y: '8.2', width: '2.6', height: '5.3', rx: '1', fill: 'currentColor' }),
        h('rect', { x: '6.7', y: '4.8', width: '2.6', height: '8.7', rx: '1', fill: 'currentColor' }),
        h('rect', { x: '10.9', y: '2.2', width: '2.6', height: '11.3', rx: '1', fill: 'currentColor' }))
      return function WorkBuddyOverviewEntry() {
        const [open, setOpen] = React.useState(false)
        const [found, setFound] = React.useState(false)
        const popRef = React.useRef(null)
        const [, force] = React.useReducer((x) => x + 1, 0)
        React.useEffect(() => {
          const fn = () => force()
          gateListeners.add(fn)
          return () => { gateListeners.delete(fn) }
        }, [])
        const measure = () => {
          /* 新会话页 DOM 里可能同时存在隐藏的聊天输入卡，querySelector 取第一个
             不一定是可见的那张——遍历所有候选锚点挑第一个真可见的。 */
          const visibleRect = (sel) => {
            for (const el of document.querySelectorAll(sel)) {
              if (el.getClientRects().length > 0) return el.getBoundingClientRect()
            }
            return null
          }
          const r = visibleRect('[data-composer-card]') ?? visibleRect('[data-composer-input]')
          if (r === null) return false
          const pop = popRef.current
          if (pop !== null) {
            /* 宽度固定 768（跟输入卡同宽在宽窗口下太散，他否了）：
               水平以输入卡中心对齐、钳制在视口内，垂直悬在输入卡上方。 */
            const w = Math.min(768, window.innerWidth - 24)
            const left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2))
            pop.style.left = `${left}px`
            pop.style.width = `${w}px`
            pop.style.bottom = `${window.innerHeight - r.top + 12}px`
          }
          return true
        }
        React.useEffect(() => {
          let raf = 0
          let tries = 0
          const step = () => {
            if (measure()) { setFound(true); return }
            tries += 1
            if (tries < 120) raf = requestAnimationFrame(step)
          }
          raf = requestAnimationFrame(step)
          const onWin = () => { measure() }
          window.addEventListener('resize', onWin)
          return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener('resize', onWin)
          }
        }, [])
        React.useEffect(() => {
          if (open) measure()
        }, [open])
        /* found 翻 true 后入口/弹层这轮才挂上：补一轮把坐标写到真实节点上。 */
        React.useEffect(() => {
          if (found) measure()
        }, [found])
        /* 只在新会话页（composerHero 布局）渲染整层：聊天页输入卡祖先带
           transform/contain 会把 position:fixed 困成局部绝对定位、往布局里溢
           （文档被撑高 91px），而弹层在聊天页本来就没有入口可开——直接不挂。
           也不把节点搬去 body：搬出去会脱离 React 根容器，事件委托全灭。 */
        const inHero = document.querySelector('[class*="composerHero"]') !== null
        if (!isEnabled() || !overviewEnabled() || !found || !inHero) return null
        return h('div', { style: { display: 'contents' } },
          h('button', {
            type: 'button',
            className: 'dsh-wb-ov-entry',
            'data-has-data': '1',
            title: '会话用量概览',
            'aria-label': '会话用量概览',
            'aria-haspopup': 'dialog',
            'aria-expanded': open,
            onClick: () => { setOpen(!open) },
          }, OV_ICON),
          h('div', { className: 'dsh-wb-ov-layer' + (open ? ' dsh-wb-ov-open' : '') },
            h('div', { className: 'dsh-wb-ov-scrim', onClick: () => { setOpen(false) } }),
            h(WbOverviewInner, {
              open,
              onClose: () => { setOpen(false) },
              popRef,
            })))
      }
    }

    /** 输入卡上方的快捷条。
     *  zone.session 拿得到 cwd，据此显示工作区名；点击没有任何副作用。
     *  新会话（composerHero）时在右端追加当前宠物，脚踩输入卡边框（CSS 门控显示）。 */
    function makeDock(React) {
      return function WorkBuddyDock(props) {
        const [pet, setPet] = React.useState(null)
        React.useEffect(() => {
          let live = true
          const load = () => {
            petInfo().then((info) => { if (live) setPet(selectedPet(info)) })
          }
          load()
          petListeners.add(load)
          return () => {
            live = false
            petListeners.delete(load)
          }
        }, [])
        const cwd = props && props.session ? props.session.cwd : undefined
        const hasCwd = typeof cwd === 'string' && cwd !== ''
        // 新会话还没有 session（也就没有 cwd），但宠物要能爬到输入卡上，所以这里不整体返回 null。
        if (!hasCwd && pet === null) return null
        const name = hasCwd ? cwd.replace(/[\\/]+$/, '').split(/[\\/]/).pop() : null
        return React.createElement('div', { className: 'dsh-wb-actions' },
          hasCwd ? React.createElement('span', { className: 'dsh-wb-action', title: cwd }, name) : null,
          pet === null ? null : React.createElement('button', {
            type: 'button',
            className: 'dsh-wb-perch',
            title: pet.name + ' · 打开 WorkBuddy 主题设置',
            'aria-label': '打开 WorkBuddy 主题设置',
            style: petFrameStyle(pet, 72),
            onClick: openWorkBuddySettings,
          }),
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

      function PetScaleSlider(props) {
        return h('div', { className: 'dsh-wb-pet-scale' },
          h('input', {
            type: 'range',
            min: '75',
            max: '150',
            step: '5',
            value: String(props.value),
            'aria-label': '宠物大小',
            onChange: (event) => props.onChange(Number(event.target.value)),
          }),
          h('span', { className: 'dsh-wb-pet-scale-num' }, props.value + '%'),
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

      /** 从目录里找 provider/model 对；找不到返回 null。 */
      function findCatalogModel(catalog, value) {
        if (!catalog || typeof value !== 'string') return null
        const slash = value.indexOf('/')
        if (slash <= 0) return null
        const providerId = value.slice(0, slash)
        const modelId = value.slice(slash + 1)
        const group = catalog.providers.find((item) => item.id === providerId)
        if (group === undefined) return null
        const model = group.models.find((item) => item.id === modelId)
        if (model === undefined) return null
        return { providerId, modelId, name: model.name, providerName: group.name }
      }

      /** 增强用模型选择器：触发器 = 品牌图标 + 具体模型名（空/失效显示「请选择模型」），
       *  菜单按 provider 分组。data-model-id/data-provider-id 交给第 33 段品牌图标规则。 */
      function ModelPicker(props) {
        const [open, setOpen] = React.useState(false)
        const rootRef = React.useRef(null)
        React.useEffect(() => {
          if (!open) return undefined
          const onDocDown = (event) => {
            if (rootRef.current !== null && !rootRef.current.contains(event.target)) setOpen(false)
          }
          document.addEventListener('mousedown', onDocDown)
          return () => document.removeEventListener('mousedown', onDocDown)
        }, [open])
        const catalog = props.catalog
        const groups = catalog && Array.isArray(catalog.providers) ? catalog.providers : []
        let display = findCatalogModel(catalog, props.value)
        if (display === null && props.value === '' && catalog && catalog.default) {
          display = findCatalogModel(catalog, catalog.default.provider + '/' + catalog.default.model)
        }
        const triggerName = h('span', {
          className: 'dsh-wb-modelpick-name' + (display === null ? ' is-empty' : ''),
          ...(display === null ? {} : { 'data-model-id': display.modelId, 'data-provider-id': display.providerId }),
        }, display !== null ? display.name : '请选择模型')
        return h('div', { className: 'dsh-wb-modelpick', ref: rootRef },
          h('button', {
            type: 'button',
            className: 'dsh-wb-modelpick-trigger',
            'aria-haspopup': 'menu',
            'aria-expanded': open ? 'true' : 'false',
            disabled: props.disabled === true,
            onClick: () => setOpen((value) => !value),
          },
            triggerName,
            h('span', { className: 'dsh-wb-modelpick-caret', 'aria-hidden': 'true' }, '▾'),
          ),
          open
            ? h('div', { className: 'dsh-wb-modelpick-menu', role: 'menu' },
              groups.length === 0
                ? h('div', { className: 'dsh-wb-modelpick-empty' }, '模型列表不可用（需重启 DSH 后可用）')
                : groups.map((group) => h('div', { key: group.id, className: 'dsh-wb-modelpick-group' },
                  h('div', { className: 'dsh-wb-modelpick-group-title' }, group.name),
                  group.models.map((model) => {
                    const value = group.id + '/' + model.id
                    const selected = value === props.value
                    return h('button', {
                      key: value,
                      type: 'button',
                      role: 'menuitemradio',
                      'aria-checked': selected ? 'true' : 'false',
                      className: 'dsh-wb-modelpick-item' + (selected ? ' is-on' : ''),
                      onClick: () => {
                        props.onChange(value)
                        setOpen(false)
                      },
                    },
                      h('span', { 'data-model-id': model.id, 'data-provider-id': group.id }, model.name),
                      selected ? h('span', { className: 'dsh-wb-modelpick-check', 'aria-hidden': 'true' }, '✓') : null,
                    )
                  }),
                )),
            )
            : null,
        )
      }

      return function WorkBuddySection() {
        const [on, setOn] = React.useState(isEnabled)
        const [bundledFont, setBundledFont] = React.useState(bundledFontEnabled)
        const [fontStatus, setFontStatus] = React.useState('')
        const [accent, setAccent] = React.useState(accentChoice)
        const [density, setDensity] = React.useState(densityChoice)
        const [skin, setSkin] = React.useState(skinChoice)
        const [drift, setDriftState] = React.useState(DRIFT.active)
        const [pets, setPets] = React.useState([])
        const [petOn, setPetOn] = React.useState(petEnabled)
        const [codehl, setCodehl] = React.useState(codehlEnabled)
        const [surface, setSurface] = React.useState(surfaceEnabled)
        const [menuEntry, setMenuEntry] = React.useState(menuEntryEnabled)
        const [advanced, setAdvanced] = React.useState(advancedOpen)
        const [motion, setMotion] = React.useState(motionEnabled)
        const [icons, setIcons] = React.useState(iconsEnabled)
        const [bootSplash, setBootSplash] = React.useState(bootSplashEnabled)
        const [bootSvg, setBootSvg] = React.useState(customBootSvg)
        const [bootSvgText, setBootSvgText] = React.useState('')
        const [bootSvgOpen, setBootSvgOpen] = React.useState(false)
        const [bootSvgStatus, setBootSvgStatus] = React.useState('')
        const [turnModel, setTurnModel] = React.useState(turnModelEnabled)
        const [overview, setOverview] = React.useState(overviewEnabled)
        const [petWindowOn, setPetWindowOn] = React.useState(petWindowEnabled)
        const [petWinError, setPetWinError] = React.useState(petWindowErrorText)
        const [petWinScale, setPetWinScale] = React.useState(100)
        const scaleBusy = React.useRef(0)
        const [meta, setMeta] = React.useState(null)
        React.useEffect(() => {
          let live = true
          pluginInfo().then((info) => { if (live) setMeta(info) })
          return () => { live = false }
        }, [])
        // 卡片右上角 × 关闭时走同一把 gate：设置行的分段控件要跟着跳到「关」。
        React.useEffect(() => {
          const fn = () => setOverview(overviewEnabled())
          gateListeners.add(fn)
          return () => { gateListeners.delete(fn) }
        }, [])
        React.useEffect(() => {
          const fn = () => {
            setPetWindowOn(petWindowEnabled())
            setPetWinError(petWindowErrorText)
          }
          gateListeners.add(fn)
          return () => { gateListeners.delete(fn) }
        }, [])
        // 宠物窗开着时从宿主取当前缩放，滑块跟宠物窗保持一致（右键菜单调过也能同步回来）。
        React.useEffect(() => {
          if (!petWindowOn) return undefined
          let live = true
          const pull = () => {
            fetch(`${PET_WINDOW_API}/state`, { headers: { 'x-dsh-workbuddy': 'dsh' }, cache: 'no-store' })
              .then((response) => (response.ok ? response.json() : null))
              .then((state) => {
                if (!live || state === null || typeof state.scale !== 'number') return
                if (Date.now() < scaleBusy.current) return
                setPetWinScale(Math.round(state.scale * 100))
              })
              .catch(() => { /* 下一轮再试 */ })
          }
          pull()
          const timer = setInterval(pull, 1500)
          return () => { live = false; clearInterval(timer) }
        }, [petWindowOn])
        const [enhanceOn, setEnhanceOn] = React.useState(enhanceEnabled)
        const [enhanceModel, setEnhanceModelState] = React.useState(enhanceModelChoice)
        const [enhanceStyle, setEnhanceStyleState] = React.useState(enhanceStyleChoice)
        const [importOpen, setImportOpen] = React.useState(false)
        const [importText, setImportText] = React.useState('')
        const [catalog, setCatalog] = React.useState(null)
        const [exportStatus, setExportStatus] = React.useState('')
        React.useEffect(() => {
          let live = true
          enhanceCatalog().then((info) => { if (live) setCatalog(info ?? false) })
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
        React.useEffect(() => {
          let live = true
          const load = () => {
            petInfo().then((info) => { if (live) setPets(info === null ? [] : info.pets) })
          }
          load()
          petListeners.add(load)
          return () => {
            live = false
            petListeners.delete(load)
          }
        }, [])
        const pet = selectedPet(pets.length === 0 ? null : { pets })
        function pickPet(id) {
          if (pet !== null && pet.id === id) return
          try { localStorage.setItem(PET_ID_KEY, id) } catch { /* 隐私模式写不了，忽略 */ }
          refreshPets()
          void petWindowRequest('pet', { pet: id })
        }
        function openPetDir(event) {
          const btn = event.currentTarget
          fetch('/dsh-workbuddy-theme/pet/open-dir', { method: 'POST', headers: { 'x-dsh-workbuddy': 'dsh' } })
            .then((r) => r.json())
            .then((info) => {
              if (info === null || info.ok !== true) throw new Error(info?.error ?? '打开失败')
              btn.textContent = '已打开'
            })
            .catch(() => { btn.textContent = '打开失败' })
            .finally(() => { setTimeout(() => { btn.textContent = '打开宠物目录' }, 1600) })
        }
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
        const groupTitle = (text) => h('div', { className: 'dsh-wb-group-title' }, text)
        return h('div', { className: 'dsh-wb-panel' },
          h('div', { className: 'dsh-wb-panel-title' }, 'WorkBuddy 外观'),
          h('div', { className: 'dsh-wb-panel-hint' }, '复刻自 WorkBuddy 的设计令牌：中性灰底 + 薄荷绿交互色，正文 14/22，对话栏 848px。'),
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
          groupTitle('视觉'),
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
          h(Row, {
            label: '代码高亮',
            desc: '代码块语法色换成 WorkBuddy/GitHub 浅色系：关键字深蓝、字符串藏青、数字橙棕、注释灰色斜体。',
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
            desc: '右键菜单、模型下拉、账号菜单、toast 与滚动条统一成 WorkBuddy 浅色浮层：白卡、圆角 12、软阴影、hover 5% 黑；暗色一律沿用宿主。',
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
          groupTitle('启动'),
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
          groupTitle('会话'),
          h(Row, {
            label: '每轮显示模型',
            desc: '每轮回复底部的时间后面加一行「模型名 · 本轮 token 消耗」，悬停弹出本轮用量卡片（模型路由、缓存命中、输入/输出/缓存明细）；数据取本轮实际计费路由，重试或子代理换了模型会并列。最新一轮常驻，更早轮次随动作行悬停出现。',
            control: h(Segmented, {
              value: turnModel ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeTurnModel(next)
                setTurnModel(next)
              },
            }),
          }),
          h(Row, {
            label: '新会话概览',
            desc: '新会话页底部挂一张概览卡：近一年会话 / Tokens 双视图热力图，悬停看单日明细；无活跃日的格子上有一颗像素苹果，点一下整卡变像素贪吃蛇（方向键或 WASD 移动、空格暂停、Esc 退出），活跃日格子是加分奖励格，最高分记本机。',
            control: h(Segmented, {
              value: overview ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeOverview(next)
                setOverview(next)
              },
            }),
          }),
          h(Row, {
            label: '桌面宠物窗',
            desc: '在应用外开一只独立透明置顶的宠物，可拖到窗口外。单击挥手、双击跳跃、拖动跑动、右键菜单；有进行中的会话时，宠物头顶自动冒出窄卡气泡（进行中在最上，中断/失败的往下堆），全部结束自动消失。右键菜单「关闭宠物窗」后，这个开关会自动回到「关」。默认关。'
              + (petWinError ? ' ⚠ ' + petWinError : ''),
            control: h(Segmented, {
              value: petWindowOn ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writePetWindowEnabled(next)
                setPetWindowOn(next)
              },
            }),
          }),
          petWindowOn ? h(Row, {
            label: '宠物大小',
            desc: '拖动滑块实时调整桌面宠物的大小（75%～150%）；在宠物上右键菜单也能调。',
            control: h(PetScaleSlider, {
              value: petWinScale,
              onChange: (value) => {
                scaleBusy.current = Date.now() + 700
                setPetWinScale(value)
                petWindowScaleRequest(value)
              },
            }),
          }) : null,
          h(Row, {
            label: '增强提示词',
            desc: '输入框发送钮左侧加魔法棒：点一下把草稿扩写成更完整的提示词，完成后可撤销，手改即失效；每次点击消耗所选模型额度。',
            control: h(Segmented, {
              value: enhanceOn ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeEnhance(next)
                setEnhanceOn(next)
              },
            }),
          }),
          h(Row, {
            label: '增强用模型',
            desc: catalog === false
              ? '宿主端接口未就绪：重启 DSH 后可用（client.js 热更不挂宿主路由）。'
              : catalog === null
                ? '正在读取 DSH 模型列表…'
                : '选项取自 DSH 模型列表（按 provider 分组）；不选时显示当前默认模型。',
            control: h(ModelPicker, {
              catalog: catalog || null,
              value: enhanceModel,
              disabled: !enhanceOn,
              onChange: (value) => {
                writeEnhanceModel(value)
                setEnhanceModelState(value)
              },
            }),
          }),
          h(Row, {
            label: '增强风格',
            desc: '只改变增强结果的写法，不改变铁律（不回答请求、语言一致、只输出提示词）：精简更短；严谨规格按「目标 / 范围与约束 / 预期输出」分节；头脑风暴引导多方案探索后再收敛。',
            control: h(Segmented, {
              value: enhanceStyle === '' ? 'default' : enhanceStyle,
              options: [
                { id: 'default', label: '默认' },
                { id: 'concise', label: '精简' },
                { id: 'spec', label: '严谨规格' },
                { id: 'brainstorm', label: '头脑风暴' },
              ],
              onChange: (id) => {
                const next = id === 'default' ? '' : id
                writeEnhanceStyle(next)
                setEnhanceStyleState(next)
              },
            }),
          }),
          pet === null ? null : h('div', { className: 'dsh-wb-row dsh-wb-row-stack' },
            h('div', { className: 'dsh-wb-row-main' },
              h('div', { className: 'dsh-wb-row-label' }, '宠物联动'),
              h('div', { className: 'dsh-wb-row-desc' },
                !petOn
                  ? '已关闭：新会话不显示宠物。'
                  : '来源：内置 Codex 宠物（自动导入）+ ~/.codex/pets + 自制目录。做新宠物：在 DSH 对话里说「帮我做一只宠物」，或点「打开宠物目录」手工放图集（1536×2288，规范见插件 docs/CODEX-PET-CONTRACT.md）。',
              ),
            ),
            h('div', { className: 'dsh-wb-pet-bar' },
              h('button', {
                type: 'button',
                className: 'dsh-wb-pet-open',
                title: '打开自制宠物目录（图集放这里会被自动发现）',
                onClick: openPetDir,
              }, '打开宠物目录'),
              pets.length > 1
                ? h('div', { className: 'dsh-wb-pet-list', role: 'radiogroup', 'aria-label': '选择宠物' },
                  pets.map((item) => {
                    const on = pet.id === item.id
                    return h('button', {
                      key: item.id,
                      type: 'button',
                      role: 'radio',
                      'aria-checked': on ? 'true' : 'false',
                      className: 'dsh-wb-pet-option' + (on ? ' is-on' : ''),
                      title: item.name || item.id,
                      onClick: () => pickPet(item.id),
                    },
                      h('span', { className: 'dsh-wb-pet-thumb', style: petFrameStyle(item, 30) }),
                      h('span', { className: 'dsh-wb-pet-name' }, item.name || item.id),
                    )
                  }),
                )
                : h('span', { className: 'dsh-wb-pet-chip' },
                  h('span', { className: 'dsh-wb-pet-thumb', style: petFrameStyle(pet, 30) }),
                  h('span', { className: 'dsh-wb-pet-name' }, pet.name),
                ),
              h(Segmented, {
                value: petOn ? 'on' : 'off',
                options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
                onChange: (id) => {
                  const next = id === 'on'
                  writePetEnabled(next)
                  setPetOn(next)
                },
              }),
            ),
          ),
          h('button', {
            type: 'button',
            className: 'dsh-wb-adv-toggle' + (advanced ? ' is-open' : ''),
            'aria-expanded': advanced ? 'true' : 'false',
            onClick: () => {
              const next = !advanced
              writeAdvancedOpen(next)
              setAdvanced(next)
            },
          },
            h('span', { className: 'dsh-wb-adv-arrow', 'aria-hidden': 'true' }, '▸'),
            '高级（配置导入导出、适配状态、控件预览）',
          ),
          h('div', { className: 'dsh-wb-advanced' + (advanced ? ' is-open' : '') },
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
                  void syncPetWindow()
                  setOn(true)
                  setBundledFont(bundledFontEnabled())
                  setFontStatus('')
                  removeFontFace()
                  setAccent(accentChoice())
                  setDensity(densityChoice())
                  setSkin(skinChoice())
                  setPetOn(petEnabled())
                  setCodehl(codehlEnabled())
                  setMotion(motionEnabled())
                  setIcons(iconsEnabled())
                  setSurface(true)
                  setBootSplash(bootSplashEnabled())
                  setBootSvg(customBootSvg())
                  setBootSvgOpen(false)
                  setBootSvgText('')
                  setBootSvgStatus('')
                  setTurnModel(turnModelEnabled())
                  setOverview(overviewEnabled())
                  setPetWindowOn(petWindowEnabled())
                  setPetWinError(petWindowErrorText)
                  setEnhanceOn(enhanceEnabled())
                  setEnhanceModelState(enhanceModelChoice())
                  setEnhanceStyleState(enhanceStyleChoice())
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
                    'enabled', 'bundled-font', 'accent', 'density', 'skin', 'pet', 'pet-id',
                    'codehl', 'motion', 'icons', 'surface', 'boot-splash', 'boot-svg', 'turnmodel', 'enhance', 'enhance-model', 'enhance-style', 'overview', 'pet-window',
                  ]
                  let applied = 0
                  try {
                    for (const key of IMPORT_KEYS) {
                      if (!Object.prototype.hasOwnProperty.call(parsed, key)) continue
                      const value = parsed[key]
                      const limit = key === 'boot-svg' ? BOOT_SVG_LIMIT : 200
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
                  try {
                    applyPetGate()
                    applyCodehlGate()
                    applySurfaceGate()
                    applyMotionGate()
                    applyIconsGate()
                    applyTurnModelGate()
                    applyEnhanceGate()
                    applyOverviewGate()
                    notifyGate()
                  } catch { /* 单个 gate 失败不影响其余 */ }
                  void syncPetWindow()
                  try {
                    if (bundledFontEnabled()) installFontFace()
                    else removeFontFace()
                  } catch { /* 忽略 */ }
                  setOn(isEnabled())
                  setBundledFont(bundledFontEnabled())
                  setAccent(accentChoice())
                  setDensity(densityChoice())
                  setSkin(skinChoice())
                  setPetOn(petEnabled())
                  setCodehl(codehlEnabled())
                  setMotion(motionEnabled())
                  setIcons(iconsEnabled())
                  setSurface(surfaceEnabled())
                  setBootSplash(bootSplashEnabled())
                  setBootSvg(customBootSvg())
                  setBootSvgOpen(false)
                  setBootSvgText('')
                  setBootSvgStatus('')
                  setTurnModel(turnModelEnabled())
                  setOverview(overviewEnabled())
                  setPetWindowOn(petWindowEnabled())
                  setPetWinError(petWindowErrorText)
                  setEnhanceOn(enhanceEnabled())
                  setEnhanceModelState(enhanceModelChoice())
                  setEnhanceStyleState(enhanceStyleChoice())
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
          h('div', { className: 'dsh-wb-footer' },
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
          ),
        )
      }
    }

    /** 一次性把 P2 的四个槽位挂上。任何一个槽位未声明都不影响其它几项。 */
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
        attach('conversation.session.header.utilities', { id: 'workbuddy-stat', order: 10 }, makeUtility(React))
        attach('conversation.session.header.utilities', { id: 'workbuddy-search', order: 12 }, makeSearchButton(React))
        attach('conversation.input.dock', { id: 'workbuddy-actions', order: 30 }, makeDock(React))
        attach('conversation.input.right', { id: 'workbuddy-enhance', order: 10 }, makeEnhanceButton(React))
        attach('conversation.chat.turnTail', { id: 'workbuddy-turnmodel', order: 10 }, makeTurnModel(React))
        attach('conversation.input.right', { id: 'workbuddy-overview-entry', order: 9 }, makeOverviewEntry(React))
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
    function installStructure() {
      const removeStyle = installStyle()
      const stopProbe = probe()
      return () => {
        stopProbe()
        removeStyle()
        document.documentElement.removeAttribute('data-dsh-wb')
        document.documentElement.removeAttribute('data-dsh-wb-density')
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

    /** 宠物联动：素材来自 Codex 原生目录 ~/.codex/pets，宿主端负责列目录、
     *  客户端按名字展示并按本机记录选中。
     *  贴图是 8 列 × 9/11 行的精灵表，静态预览取第 0 帧（idle 第一格）。 */
    const PET_API = '/dsh-workbuddy-theme/pet/state'
    const PET_SWITCH_KEY = 'dsh-workbuddy-theme:pet'
    const PET_ID_KEY = 'dsh-workbuddy-theme:pet-id'
    let petRequest = null
    const petListeners = new Set()
    function jsonOrNull(url) {
      return fetch(url, { headers: { 'x-dsh-workbuddy': 'dsh' } })
        .then((response) => (response.ok ? response.json() : null)).catch(() => null)
    }
    function petInfo() {
      if (petRequest === null) {
        petRequest = jsonOrNull(PET_API).then((info) => {
          if (info !== null && Array.isArray(info.pets) && info.pets.length > 0) return info
          // 宿主刚启动时接口可能还没挂上，失败不缓存，下次挂载再试一次。
          petRequest = null
          return null
        })
      }
      return petRequest
    }
    /** 换宠物或目录变动后清缓存并通知所有已挂载的浮宠与设置行重新取值。 */
    function refreshPets() {
      petRequest = null
      for (const fn of petListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
    function petEnabled() {
      try { return localStorage.getItem(PET_SWITCH_KEY) !== '0' } catch { return true }
    }
    function writePetEnabled(on) {
      try { localStorage.setItem(PET_SWITCH_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyPetGate()
    }
    /** 宠物样式属于主题的一部分：主题总开关关闭时一并收起，避免只残留一只浮宠。 */
    function applyPetGate() {
      document.documentElement.setAttribute('data-dsh-wb-pet', isEnabled() && petEnabled() ? 'on' : 'off')
    }

    /** 桌面宠物窗：应用外独立透明置顶宠物（可拖出窗口），点气泡里的会话回主窗。
     *  窗口由宿主拉起；主窗只负责开关、把当前宠物告诉窗口、轮询会话跳转队列。 */
    const PET_WINDOW_SWITCH_KEY = 'dsh-workbuddy-theme:pet-window'
    const PET_WINDOW_API = '/dsh-workbuddy-theme/deskpet'
    const ACTIVITY_PENDING_API = '/dsh-workbuddy-theme/activity/pending'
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
      if (!isEnabled()) {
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
        if (!isEnabled()) return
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

    /** 插件元信息：版本号与仓库地址由宿主读 package.json 提供，设置页页脚展示。 */
    const META_API = '/dsh-workbuddy-theme/meta/state'
    const REPO_URL = 'https://github.com/elegant01/dsh-workbuddy-theme'
    let metaRequest = null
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

    /** 用量概览（热力图 + 游戏）：默认开；主题总开关关闭时一并撤掉。
     *  入口挂在输入框工具行，开关与主题状态变化通过 gateListeners 通知组件重判。 */
    const OV_KEY = 'dsh-workbuddy-theme:overview'
    const gateListeners = new Set()
    function notifyGate() {
      for (const fn of gateListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
    function overviewEnabled() {
      try { return localStorage.getItem(OV_KEY) !== '0' } catch { return true }
    }
    function writeOverview(on) {
      try { localStorage.setItem(OV_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyOverviewGate()
      notifyGate()
    }
    function applyOverviewGate() {
      document.documentElement.setAttribute('data-dsh-wb-overview', isEnabled() && overviewEnabled() ? 'on' : 'off')
    }

    /** 每轮底部模型标签：默认开。数据取宿主 turn-tail 的 routes（provider/model），
     *  标签插在尾部动作行的时间后面；关掉时组件不落任何节点。 */
    const TURNMODEL_KEY = 'dsh-workbuddy-theme:turnmodel'
    function turnModelEnabled() {
      try { return localStorage.getItem(TURNMODEL_KEY) !== '0' } catch { return true }
    }
    function writeTurnModel(on) {
      try { localStorage.setItem(TURNMODEL_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyTurnModelGate()
      for (const fn of turnModelListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
    function applyTurnModelGate() {
      document.documentElement.setAttribute('data-dsh-wb-turnmodel', isEnabled() && turnModelEnabled() ? 'on' : 'off')
    }

    /** 会话内搜索：常驻。Ctrl+F 或会话头「搜索」按钮唤起浮层，
     *  在当前会话已加载的消息（[data-conversation-scroll] 内文本）里查找并高亮。
     *  高亮用 <mark> 注入：拆文本节点包住命中（宿主 Chromium 实测 ::highlight()
     *  不渲染），扫描前先还原旧 mark、扫描期间断开 MutationObserver 防自触发；
     *  React 重渲染冲掉 mark 由重扫兜底。 */
    const searchListeners = new Set()
    /** 主题总开关关闭时收起还开着的浮层；快捷键与按钮本身按 isEnabled 门控。 */
    function applySearchGate() {
      if (isEnabled()) return
      for (const fn of searchListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }

    /** 拖拽分隔线主题化：常驻。侧栏/右栏把手补主题色细线、会话区把手换色，
     *  纯 CSS 落在 data-dsh-wb-divider 属性上（只跟主题总开关），见 WIDGET_CSS 第 38 节。 */
    function applyDividerGate() {
      document.documentElement.setAttribute('data-dsh-wb-divider', isEnabled() ? 'on' : 'off')
    }

    const SEARCH = (() => {
      const MARK_CLASS = 'dsh-wb-hit'
      let root = null
      let input = null
      let count = null
      let isOpen = false
      let groups = []
      let index = -1
      let observer = null
      let rescanTimer = null


      /** 搜索范围：页面上可能同时挂着多个会话容器（后台会话），querySelector
       *  拿第一个常是隐藏的空壳。挑可见且有消息内容的；都没有再退消息气泡的
       *  公共祖先（容器锚点漂移时的兜底）。 */
      function isVisible(el) {
        if (typeof el.checkVisibility === 'function') {
          try { return el.checkVisibility({ checkVisibilityCSS: true }) } catch { /* 老参数兜底 */ }
        }
        return el.getClientRects().length > 0
      }
      function hasMessages(el) {
        return el.querySelector('[data-message-bubble],[class*="_markdown_"]') !== null
      }
      function scopeForSearch() {
        const list = document.querySelectorAll('[data-conversation-scroll]')
        for (const el of list) { if (isVisible(el) && hasMessages(el)) return el }
        for (const el of list) { if (isVisible(el)) return el }
        const bubbles = [...document.querySelectorAll('[data-message-bubble]')].filter(isVisible)
        if (bubbles.length > 0) {
          let ancestor = bubbles[0].parentElement
          while (ancestor !== null && !ancestor.contains(bubbles[bubbles.length - 1])) ancestor = ancestor.parentElement
          if (ancestor !== null) return ancestor
        }
        return list.length > 0 ? list[0] : null
      }

      /** 浮层定位到会话滚动容器顶部居中（不压标题栏），随会话切换/窗口变化重摆。 */
      function positionBar() {
        const scope = scopeForSearch()
        if (scope === null || root === null) return
        const rect = scope.getBoundingClientRect()
        if (rect.width <= 0 && rect.height <= 0) return
        root.style.left = String(rect.left + rect.width / 2) + 'px'
        root.style.top = String(Math.max(rect.top + 10, 10)) + 'px'
      }

      /** 摘掉上一次注入的 mark（含 React 重渲染后的残留），文本节点放回原位；
       *  不做 normalize —— 合并文本节点会让 React 持有的引用失效。 */
      function unwrapMarks() {
        const nodes = document.querySelectorAll('mark.' + MARK_CLASS)
        for (const node of nodes) {
          const parent = node.parentNode
          if (parent === null) continue
          while (node.firstChild) parent.insertBefore(node.firstChild, node)
          node.remove()
        }
      }

      function setCurrent() {
        for (let i = 0; i < groups.length; i++) {
          for (const mark of groups[i]) mark.classList.toggle('is-cur', i === index)
        }
        count.textContent = groups.length === 0 ? '无结果' : String(index + 1) + '/' + String(groups.length)
      }

      function jump() {
        if (index < 0 || index >= groups.length) return
        const el = groups[index][0]
        if (typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'center' })
        setCurrent()
      }

      /** 全文拼接后跨节点查找：语法高亮/富文本会把一个词拆进多个文本节点，
       *  单节点匹配会漏。相邻文本节点不同父元素时插入边界，避免跨消息误拼。
       *  命中收集后按文档序倒序注入，同一文本节点内的偏移不会被前面的拆分打乱。 */
      function run(autofocus) {
        // 先断 observer 再动 DOM：拆 mark 的变更不能回流成下一次重扫（否则死循环闪烁）
        if (observer !== null) observer.disconnect()
        unwrapMarks()
        const query = input.value.trim()
        const prevIndex = index
        groups = []
        index = -1
        if (query === '') { count.textContent = ''; return }
        const scope = scopeForSearch()
        if (scope === null) { count.textContent = '未找到会话区'; return }
        const needle = query.toLowerCase()
        const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            const parent = node.parentElement
            if (parent === null) return NodeFilter.FILTER_REJECT
            const tag = parent.tagName
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA' || tag === 'MARK') return NodeFilter.FILTER_REJECT
            if (typeof parent.closest === 'function' && parent.closest('.dsh-wb-search') !== null) return NodeFilter.FILTER_REJECT
            return NodeFilter.FILTER_ACCEPT
          },
        })
        // 拼接全文并记录每个文本节点的全局偏移
        const segments = []
        let whole = ''
        while (walker.nextNode()) {
          const node = walker.currentNode
          const text = node.nodeValue
          if (!text) continue
          const last = segments[segments.length - 1]
          if (last !== undefined && last.node.parentElement !== node.parentElement) whole += '\n'
          segments.push({ node, at: whole.length })
          whole += text
        }
        const hits = []
        let from = 0
        for (;;) {
          const at = whole.toLowerCase().indexOf(needle, from)
          if (at < 0) break
          hits.push([at, at + needle.length])
          from = at + needle.length
        }
        for (let i = hits.length - 1; i >= 0; i--) {
          const [hitStart, hitEnd] = hits[i]
          const group = []
          for (let s = segments.length - 1; s >= 0; s--) {
            const seg = segments[s]
            const nodeLen = seg.node.nodeValue.length
            const segEnd = seg.at + nodeLen
            if (segEnd <= hitStart || seg.at >= hitEnd) continue
            const start = Math.max(seg.at, hitStart) - seg.at
            const end = Math.min(segEnd, hitEnd) - seg.at
            const mark = document.createElement('mark')
            mark.className = MARK_CLASS
            seg.node.splitText(end)
            const mid = seg.node.splitText(start)
            seg.node.parentElement.insertBefore(mark, mid)
            mark.appendChild(mid)
            group.push(mark)
          }
          group.reverse()
          groups.push(group)
        }
        groups.reverse()
        if (observer !== null) observer.observe(document.body, { childList: true, subtree: true, characterData: true })
        if (groups.length > 0) {
          index = autofocus ? 0 : Math.min(Math.max(prevIndex, 0), groups.length - 1)
          if (autofocus) jump()
          else setCurrent()
        } else {
          setCurrent()
        }
      }

      function rescan() {
        if (!isOpen || input.value.trim() === '') return
        positionBar()
        run(false)
      }

      function scheduleRescan() {
        if (rescanTimer !== null) return
        rescanTimer = setTimeout(() => { rescanTimer = null; rescan() }, 300)
      }

      function startWatch() {
        if (typeof MutationObserver !== 'undefined' && observer === null) {
          observer = new MutationObserver(scheduleRescan)
          observer.observe(document.body, { childList: true, subtree: true, characterData: true })
        }
        window.addEventListener('scroll', scheduleRescan, true)
        window.addEventListener('resize', positionBar)
      }

      function stopWatch() {
        if (observer !== null) { observer.disconnect(); observer = null }
        window.removeEventListener('scroll', scheduleRescan, true)
        window.removeEventListener('resize', positionBar)
        if (rescanTimer !== null) { clearTimeout(rescanTimer); rescanTimer = null }
      }

      function step(delta) {
        if (groups.length === 0) { run(true); return }
        index = (index + delta + groups.length) % groups.length
        jump()
      }

      function ensureDom() {
        if (root !== null) return
        root = document.createElement('div')
        root.className = 'dsh-wb-search'
        root.setAttribute('role', 'search')
        root.setAttribute('aria-label', '会话内搜索')
        root.hidden = true
        const icon = document.createElement('span')
        icon.className = 'dsh-wb-search-icon'
        icon.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'
        input = document.createElement('input')
        input.className = 'dsh-wb-search-input'
        input.type = 'text'
        input.placeholder = '在会话中搜索'
        input.spellcheck = false
        count = document.createElement('span')
        count.className = 'dsh-wb-search-count'
        const sep = document.createElement('span')
        sep.className = 'dsh-wb-search-sep'
        const mkBtn = (act, title, svg) => {
          const btn = document.createElement('button')
          btn.type = 'button'
          btn.className = 'dsh-wb-search-btn'
          btn.title = title
          btn.setAttribute('aria-label', title)
          btn.innerHTML = svg
          btn.addEventListener('click', () => {
            if (act === 'close') close()
            else { if (input.value.trim() === '') { run(true) } step(act === 'next' ? 1 : -1) }
          })
          return btn
        }
        const prev = mkBtn('prev', '上一个（Shift+Enter）', '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>')
        const next = mkBtn('next', '下一个（Enter）', '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>')
        const closeBtn = mkBtn('close', '关闭（Esc）', '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>')
        root.append(icon, input, count, sep, prev, next, closeBtn)
        document.body.appendChild(root)
        let inputTimer = null
        input.addEventListener('input', () => {
          if (inputTimer !== null) clearTimeout(inputTimer)
          inputTimer = setTimeout(() => { inputTimer = null; index = -1; run(true) }, 200)
        })
        input.addEventListener('keydown', (event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            step(event.shiftKey ? -1 : 1)
          } else if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            close()
          }
        })
      }

      function open() {
        if (isOpen) { input.select(); return }
        ensureDom()
        positionBar()
        isOpen = true
        root.hidden = false
        input.focus()
        input.select()
        startWatch()
        if (input.value.trim() !== '') run(true)
      }

      function close() {
        if (!isOpen) return
        isOpen = false
        root.hidden = true
        stopWatch()
        unwrapMarks()
        groups = []
        index = -1
        count.textContent = ''
      }

      function dispose() {
        close()
        if (root !== null) { root.remove(); root = null; input = null; count = null }
        searchListeners.delete(gateWatcher)
      }

      /** 主题关掉时收起浮层、清高亮。 */
      const gateWatcher = () => { if (!isEnabled()) close() }
      searchListeners.add(gateWatcher)

      return { open, close, dispose }
    })()

    /** 全局快捷键：Ctrl+F / Cmd+F 唤起（capture 拦截，避免宿主与浏览器内置查找抢占）。 */
    function installSearchHooks() {
      const onKey = (event) => {
        if (!isEnabled()) return
        if ((event.ctrlKey || event.metaKey) && !event.altKey && String(event.key).toLowerCase() === 'f') {
          event.preventDefault()
          event.stopPropagation()
          SEARCH.open()
        }
      }
      window.addEventListener('keydown', onKey, true)
      return () => window.removeEventListener('keydown', onKey, true)
    }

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
    function installThinkingHooks() {
      let start = 0
      const timer = setInterval(() => {
        const html = document.documentElement
        const row = document.querySelector('[data-chat-running]:not([data-holding])')
        if (row === null || !isEnabled()) {
          start = 0
          html.style.removeProperty('--wb-think-line')
          return
        }
        const now = Date.now()
        const a11y = row.querySelector('[role="status"]')
        const seconds = parseThinkSeconds(a11y === null ? '' : a11y.textContent)
        let shown
        if (seconds === null) {
          if (start === 0) start = now
          shown = formatThinkElapsed(now - start)
        } else {
          start = 0
          shown = formatThinkSeconds(seconds)
        }
        const line = BOOT_TEXT_POOL[Math.floor(now / THINK_ROTATE_MS) % BOOT_TEXT_POOL.length]
        html.style.setProperty('--wb-think-line', JSON.stringify(line + ' · ' + shown))
      }, 1000)
      return () => clearInterval(timer)
    }

    /** 增强提示词：默认开。按钮挂 conversation.input.right（发送钮左侧），
     *  调用宿主 /dsh-workbuddy-theme/enhance 路由（ctx.llm 副调用）；
     *  「增强用模型」取自 DSH 模型目录，存 provider/model 对，空 = 跟随默认模型。 */
    const ENHANCE_KEY = 'dsh-workbuddy-theme:enhance'
    const ENHANCE_MODEL_KEY = 'dsh-workbuddy-theme:enhance-model'
    const ENHANCE_STYLE_KEY = 'dsh-workbuddy-theme:enhance-style'
    const ENHANCE_API = '/dsh-workbuddy-theme/enhance'
    const enhanceListeners = new Set()
    function enhanceEnabled() {
      try { return localStorage.getItem(ENHANCE_KEY) !== '0' } catch { return true }
    }
    function writeEnhance(on) {
      try { localStorage.setItem(ENHANCE_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyEnhanceGate()
      for (const fn of enhanceListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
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
          applyPetGate()
          applyCodehlGate()
          applySurfaceGate()
          applyMotionGate()
          applyIconsGate()
          applyEnhanceGate()
          applyTurnModelGate()
          applySearchGate()
          applyDividerGate()
          applyOverviewGate()
          notifyGate()
          void syncPetWindow()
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
      applyPetGate()
      applyCodehlGate()
      applySurfaceGate()
      applyMotionGate()
      applyIconsGate()
      applyEnhanceGate()
      applyTurnModelGate()
      applySearchGate()
      applyDividerGate()
      applyOverviewGate()
      applyTheme()
      watchPendingSessions()
      void syncPetWindow()
      track(installPetHooks())
      track(installTerminalCopyHooks())
      track(installSearchHooks())
      track(installThinkingHooks())
      track(installMenuEntryHooks())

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

      // 把本轮的全部清理登记交给宿主：插件被卸载 / 禁用 / 热重载时，
      // cordis 会调用 apply 的返回值。没有这一句，令牌层与结构 CSS 就会
      // 留在页面上撤不掉 —— 这正是「切走再切回来不对」的根源之一。
      return teardown
    }

    // 只声明真正用到的服务。少一项会排队等它出现（整个插件 pending），
    // 多一项不存在同样会 pending —— 宁可退化成「只有配色」，也不能拖住宿主启动。
    exports.inject = ['theme', 'slots']
    exports.apply = apply
    return module.exports
  },
})
