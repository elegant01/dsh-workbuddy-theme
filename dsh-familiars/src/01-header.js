// dsh-familiars — 浏览器侧。
//
// 从 dsh-workbuddy-theme 拆出的附加功能独立包（方案 D，见 docs/SPLIT-PLAN.md）：
// 不依赖主题包安装，颜色自带 --wb-pets-fallback-* 回退层，设置行样式自带小份复制。
// 与 theme 同装时各挂各的部件、互不包含；开关与设置在 settings.section「Buddy 陪伴精灵」。
window.__ModuleLoader__.load({
  id: 'dsh-familiars',
  factory(require) {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    // React 走模块加载器（同 theme）：拿不到就退化成「只有 CSS 与开关」。
    let React = null
    try {
      React = require('react')
    } catch (error) {
      console.info('[dsh-familiars] require("react") 失败，槽位组件跳过：', error)
    }

    /** 覆盖层来源标识（同名再调用即整层替换并置顶）。 */
    const SOURCE = 'dsh-familiars'
    const WIDGET_STYLE_ID = 'dsh-familiars-css'

    /** pets 总开关：轻量停用手段（保留 localStorage 与 ~/.codex/pets 数据），
     *  整包卸载走宿主。默认开。 */
    const PETS_KEY = 'dsh-familiars:enabled'
    function petsEnabled() {
      try { return localStorage.getItem(PETS_KEY) !== '0' } catch { return true }
    }
    const petsListeners = new Set()
    function writePetsEnabled(on) {
      try { localStorage.setItem(PETS_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyPetsGate()
      applySearchGate()
      applyTurnModelGate()
      applyOverviewGate()
      applyEnhanceGate()
      applyVizGate()
      applyTableToolsGate()
      notifyGate()
      for (const fn of petsListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
    function applyPetsGate() {
      document.documentElement.setAttribute('data-dsh-wb-pets', petsEnabled() ? 'on' : 'off')
    }

    /* ---------------- 应用与回收 ---------------- */

    /** 各 effect 的清理函数。模块级，热重载时先清上一轮，避免叠加。 */
    let dispose = []

    function track(fn) {
      if (typeof fn === 'function') dispose.push(fn)
    }

    function teardown() {
      for (const fn of dispose.reverse()) {
        try { fn() } catch (error) { console.warn('[dsh-familiars] cleanup failed', error) }
      }
      dispose = []
    }

    /** 装常驻小部件层 CSS：只覆盖 .dsh-wb-* 命名空间类名，不受开关控制
     *  （否则关掉开关会把设置页自己的分段按钮一起退化成裸 button）。 */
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
