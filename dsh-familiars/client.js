// dsh-familiars — 浏览器侧。
//
// 从 dsh-workbuddy-theme 拆出的附加功能独立包（方案 D，见 docs/SPLIT-PLAN.md）：
// 不依赖主题包安装，颜色自带 --wb-pets-fallback-* 回退层，设置行样式自带小份复制。
// 与 theme 同装时各挂各的部件、互不包含；开关与设置在 settings.section「Buddy 陪伴」。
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
    const WIDGET_CSS = `
/* ============ pets 回退令牌（§5 共享基建复制）============
   theme 未装时 pets 部件的颜色来源：浅色默认写在 :root，深色覆盖用
   html:has(body[data-ds-dark-theme])（与代码库既有暗色选择器同型）。
   theme 在场时第一候选 --wb-control-on 先命中，这层不参与取色。
   与 theme 包同名同值：两包同装时重复定义无害。 */
:root { --wb-pets-fallback-control-on: #00c29a; }
html:has(body[data-ds-dark-theme]) { --wb-pets-fallback-control-on: #2dd4b0; }

/* ============ 设置页行组件（小而全复制）============
   类名与 theme 设置页同名（.dsh-wb-row / .dsh-wb-segmented）：
   theme 同装时两份定义等值重复无害；theme 不在时这层保证设置页不塌。 */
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
  -webkit-mask: var(--dsh-wb-brand-icon, url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgdHJhbnNmb3JtPSJtYXRyaXgoMSAwIDAgMSAwLjUgMC40OTg1OTYpIiBkPSJNMTIuODAzMyAyLjE5NjdDMTQuMjY3OCAzLjY2MTIgMTUgNS40Mjg5IDE1IDcuNUMxNSA5LjU3MTEgMTQuMjY3OCAxMS4zMzg4IDEyLjgwMzMgMTIuODAzM0MxMS4zMzg4IDE0LjI2NzggOS41NzExIDE1IDcuNSAxNUM1LjQyODkgMTUgMy42NjEyIDE0LjI2NzggMi4xOTY3IDEyLjgwMzNDMC43MzIyIDExLjMzODggMCA5LjU3MTEgMCA3LjVDMCA1LjQyODkgMC43MzIyIDMuNjYxMiAyLjE5NjcgMi4xOTY3QzMuNjYxMiAwLjczMjIgNS40Mjg5IDAgNy41IDBDOS41NzExIDAgMTEuMzM4OCAwLjczMjIgMTIuODAzMyAyLjE5NjdaTTEzLjU3IDUuNzUyNUMxMy4yODkgNC43NDM1IDEyLjc1MDYgMy44NDEgMTEuOTU0OCAzLjA0NTJDMTAuNzI0NiAxLjgxNTEgOS4yMzk3IDEuMiA3LjUgMS4yQzUuNzYwMyAxLjIgNC4yNzU0IDEuODE1MSAzLjA0NTIgMy4wNDUyQzEuODE1MSA0LjI3NTQgMS4yIDUuNzYwMyAxLjIgNy41QzEuMiA5LjE5OSAxLjc4NjYgMTAuNjU0OSAyLjk1OTggMTEuODY3OUwyLjk2MDEgMTEuODY3NkMzLjAzNTcgMTEuNzgxNCAzLjAzODIgMTEuNzc3OCAzLjAyMTYgMTEuNjMyOEMyLjk5NDMgMTEuMzk1NiAyLjk4MTkgMTEuMDQ0NCAyLjk5NDQgMTAuODE3OEwzLjAwNDMgMTAuNjA2MUwyLjY4NjQgMTAuMDQ0QzIuMTk0MyA5LjE2ODMgMS44ODE3IDguNDMyOSAxLjc2MTEgNy44NzEyQzEuNjk3NCA3LjU2MzEgMS43MDE0IDcuNDI2NCAxLjc3OTYgNy4zMjUzQzEuODI3MiA3LjI2NDIgMS45ODMyIDcuMjAxIDIuMTcxNCA3LjE2NjNDMi42NDUyIDcuMDgzMSAzLjY3ODIgNy4xNTgzIDQuODI3NiA3LjM2MTJMNC45NDcxIDcuMzgxOUw1LjIwOTQgNy4xNDk4QzUuNjQ0OSA2Ljc2NCA1LjkzNDMgNi41NDc3IDYuNDY3OCA2LjIxNTFDNy4wMjM4IDUuODY3MiA3LjY1MTIgNS41ODExIDguMzU3OCA1LjM1NDVMOC41ODQ2IDUuMjgxOEw4LjcwOTEgNC45NTQ3QzkuMTU1MyAzLjc3NjcgOS42MTIzIDIuOTA4MyA5LjkzODEgMi42MTk1QzEwLjA1MDMgMi41MTg5IDEwLjA1NyAyLjUxNSAxMC4xMzkyIDIuNTEwMUMxMC4yNzI0IDIuNTAwMyAxMC4zOTQ0IDIuNTY0MyAxMC42MDIxIDIuNzUzNEMxMS4wODczIDMuMTk0MiAxMS43NjI5IDQuMTAwNiAxMi4xODI5IDQuODc0N0wxMi4zNDUxIDUuMTc1MUwxMi41NzQzIDUuMjg5MUMxMi43OTU3IDUuNDAwOSAxMy4xNTg3IDUuNjMwMiAxMy4zMTAzIDUuNzUzMUMxMy4zNzg4IDUuODA5OCAxMy4zODg1IDUuODExIDEzLjQ1OTggNS43ODMyQzEzLjQ5NDkgNS43Njk1IDEzLjUzMTcgNS43NTkzIDEzLjU3IDUuNzUyNVpNMTMuNjkwNCA4LjcyNjZDMTMuNjA3IDguNTY5MSAxMy40OTU4IDguMzc2NiAxMy4zNDY0IDguMTE3OUMxMy4wNTQ5IDcuNjEyOSAxMi45MDkxIDcuMzYwNCAxMi43NDY4IDcuMTc1N0MxMi4wODg2IDYuNDI2NyAxMS4wMzY0IDYuMTQ0OCAxMC4wOTE5IDYuNDY0NEM5Ljg1OSA2LjU0MzEgOS42MDY2IDYuNjg4OSA5LjEwMTYgNi45ODA0TDYuMjAwNSA4LjY1NTNDNS42OTU1IDguOTQ2OSA1LjQ0MzEgOS4wOTI2IDUuMjU4NCA5LjI1NUM0LjUwOTQgOS45MTMyIDQuMDgzMiAxMS4wMjE3IDQuNDAyOCAxMS45NjYyQzQuNDgwOCAxMi4xOTY3IDQuNjI0NyAxMi40NDYgNC45MTA0IDEyLjk0MDhMNC45MjgyIDEyLjk3MTVDNS4wMTc5IDEzLjEyNjkgNS4wOTM2IDEzLjI1ODEgNS4xNjAzIDEzLjM3MDZDNS44ODA5IDEzLjY1NjkgNi42NjA4IDEzLjggNy41IDEzLjhDOS4yMzk3IDEzLjggMTAuNzI0NiAxMy4xODQ5IDExLjk1NDggMTEuOTU0OEMxMi44ODUxIDExLjAyNDQgMTMuNDYzNiA5Ljk0ODQgMTMuNjkwNCA4LjcyNjZaTTExLjAwMDQgOC44MzkzUTEwLjg4IDguNjMwOSAxMC42NDc1IDguNTY4NlExMC40MTQ5IDguNTA2MiAxMC4yMDY1IDguNjI2NlE5Ljk5OCA4Ljc0NyA5LjkzNTcgOC45Nzk1UTkuODczNCA5LjIxMiA5Ljk5MzcgOS40MjA1TDEwLjU3OTQgMTAuNDM0OVExMC42MzcyIDEwLjUzNSAxMC43Mjg5IDEwLjYwNTRRMTAuODIwNyAxMC42NzU4IDEwLjkzMjMgMTAuNzA1N1ExMS4wNDQgMTAuNzM1NiAxMS4xNTg2IDEwLjcyMDVRMTEuMjczMiAxMC43MDU1IDExLjM3MzMgMTAuNjQ3N1ExMS40NzM0IDEwLjU4OTkgMTEuNTQzOCAxMC40OTgxUTExLjYxNDIgMTAuNDA2NCAxMS42NDQxIDEwLjI5NDhRMTEuNjc0IDEwLjE4MzEgMTEuNjU4OSAxMC4wNjg1UTExLjY0MzggOS45NTM5IDExLjU4NiA5Ljg1MzhMMTEuMDAwNCA4LjgzOTNaTTcuNjI5NyAxMC4zMTE3UTcuNTE4IDEwLjI4MTggNy40MDM0IDEwLjI5NjlRNy4yODg4IDEwLjMxMiA3LjE4ODcgMTAuMzY5OFE3LjA4ODYgMTAuNDI3NiA3LjAxODIgMTAuNTE5M1E2Ljk0NzggMTAuNjExIDYuOTE3OSAxMC43MjI3UTYuODg4IDEwLjgzNDMgNi45MDMxIDEwLjk0ODlRNi45MTgxIDExLjA2MzYgNi45NzU5IDExLjE2MzdMNy41NjE2IDEyLjE3ODFRNy42ODIgMTIuMzg2NiA3LjkxNDUgMTIuNDQ4OVE4LjE0NyAxMi41MTEyIDguMzU1NSAxMi4zOTA4UTguNDU1NiAxMi4zMzMgOC41MjYgMTIuMjQxM1E4LjU5NjQgMTIuMTQ5NiA4LjYyNjMgMTIuMDM3OVE4LjY1NjIgMTEuOTI2MyA4LjY0MTEgMTEuODExNlE4LjYyNiAxMS42OTcgOC41NjgyIDExLjU5NjlMNy45ODI2IDEwLjU4MjVRNy45MjQ4IDEwLjQ4MjQgNy44MzMgMTAuNDEyUTcuNzQxMyAxMC4zNDE2IDcuNjI5NyAxMC4zMTE3WiIvPjwvc3ZnPg==")) center / 14px 14px no-repeat;
  mask: var(--dsh-wb-brand-icon, url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgdHJhbnNmb3JtPSJtYXRyaXgoMSAwIDAgMSAwLjUgMC40OTg1OTYpIiBkPSJNMTIuODAzMyAyLjE5NjdDMTQuMjY3OCAzLjY2MTIgMTUgNS40Mjg5IDE1IDcuNUMxNSA5LjU3MTEgMTQuMjY3OCAxMS4zMzg4IDEyLjgwMzMgMTIuODAzM0MxMS4zMzg4IDE0LjI2NzggOS41NzExIDE1IDcuNSAxNUM1LjQyODkgMTUgMy42NjEyIDE0LjI2NzggMi4xOTY3IDEyLjgwMzNDMC43MzIyIDExLjMzODggMCA5LjU3MTEgMCA3LjVDMCA1LjQyODkgMC43MzIyIDMuNjYxMiAyLjE5NjcgMi4xOTY3QzMuNjYxMiAwLjczMjIgNS40Mjg5IDAgNy41IDBDOS41NzExIDAgMTEuMzM4OCAwLjczMjIgMTIuODAzMyAyLjE5NjdaTTEzLjU3IDUuNzUyNUMxMy4yODkgNC43NDM1IDEyLjc1MDYgMy44NDEgMTEuOTU0OCAzLjA0NTJDMTAuNzI0NiAxLjgxNTEgOS4yMzk3IDEuMiA3LjUgMS4yQzUuNzYwMyAxLjIgNC4yNzU0IDEuODE1MSAzLjA0NTIgMy4wNDUyQzEuODE1MSA0LjI3NTQgMS4yIDUuNzYwMyAxLjIgNy41QzEuMiA5LjE5OSAxLjc4NjYgMTAuNjU0OSAyLjk1OTggMTEuODY3OUwyLjk2MDEgMTEuODY3NkMzLjAzNTcgMTEuNzgxNCAzLjAzODIgMTEuNzc3OCAzLjAyMTYgMTEuNjMyOEMyLjk5NDMgMTEuMzk1NiAyLjk4MTkgMTEuMDQ0NCAyLjk5NDQgMTAuODE3OEwzLjAwNDMgMTAuNjA2MUwyLjY4NjQgMTAuMDQ0QzIuMTk0MyA5LjE2ODMgMS44ODE3IDguNDMyOSAxLjc2MTEgNy44NzEyQzEuNjk3NCA3LjU2MzEgMS43MDE0IDcuNDI2NCAxLjc3OTYgNy4zMjUzQzEuODI3MiA3LjI2NDIgMS45ODMyIDcuMjAxIDIuMTcxNCA3LjE2NjNDMi42NDUyIDcuMDgzMSAzLjY3ODIgNy4xNTgzIDQuODI3NiA3LjM2MTJMNC45NDcxIDcuMzgxOUw1LjIwOTQgNy4xNDk4QzUuNjQ0OSA2Ljc2NCA1LjkzNDMgNi41NDc3IDYuNDY3OCA2LjIxNTFDNy4wMjM4IDUuODY3MiA3LjY1MTIgNS41ODExIDguMzU3OCA1LjM1NDVMOC41ODQ2IDUuMjgxOEw4LjcwOTEgNC45NTQ3QzkuMTU1MyAzLjc3NjcgOS42MTIzIDIuOTA4MyA5LjkzODEgMi42MTk1QzEwLjA1MDMgMi41MTg5IDEwLjA1NyAyLjUxNSAxMC4xMzkyIDIuNTEwMUMxMC4yNzI0IDIuNTAwMyAxMC4zOTQ0IDIuNTY0MyAxMC42MDIxIDIuNzUzNEMxMS4wODczIDMuMTk0MiAxMS43NjI5IDQuMTAwNiAxMi4xODI5IDQuODc0N0wxMi4zNDUxIDUuMTc1MUwxMi41NzQzIDUuMjg5MUMxMi43OTU3IDUuNDAwOSAxMy4xNTg3IDUuNjMwMiAxMy4zMTAzIDUuNzUzMUMxMy4zNzg4IDUuODA5OCAxMy4zODg1IDUuODExIDEzLjQ1OTggNS43ODMyQzEzLjQ5NDkgNS43Njk1IDEzLjUzMTcgNS43NTkzIDEzLjU3IDUuNzUyNVpNMTMuNjkwNCA4LjcyNjZDMTMuNjA3IDguNTY5MSAxMy40OTU4IDguMzc2NiAxMy4zNDY0IDguMTE3OUMxMy4wNTQ5IDcuNjEyOSAxMi45MDkxIDcuMzYwNCAxMi43NDY4IDcuMTc1N0MxMi4wODg2IDYuNDI2NyAxMS4wMzY0IDYuMTQ0OCAxMC4wOTE5IDYuNDY0NEM5Ljg1OSA2LjU0MzEgOS42MDY2IDYuNjg4OSA5LjEwMTYgNi45ODA0TDYuMjAwNSA4LjY1NTNDNS42OTU1IDguOTQ2OSA1LjQ0MzEgOS4wOTI2IDUuMjU4NCA5LjI1NUM0LjUwOTQgOS45MTMyIDQuMDgzMiAxMS4wMjE3IDQuNDAyOCAxMS45NjYyQzQuNDgwOCAxMi4xOTY3IDQuNjI0NyAxMi40NDYgNC45MTA0IDEyLjk0MDhMNC45MjgyIDEyLjk3MTVDNS4wMTc5IDEzLjEyNjkgNS4wOTM2IDEzLjI1ODEgNS4xNjAzIDEzLjM3MDZDNS44ODA5IDEzLjY1NjkgNi42NjA4IDEzLjggNy41IDEzLjhDOS4yMzk3IDEzLjggMTAuNzI0NiAxMy4xODQ5IDExLjk1NDggMTEuOTU0OEMxMi44ODUxIDExLjAyNDQgMTMuNDYzNiA5Ljk0ODQgMTMuNjkwNCA4LjcyNjZaTTExLjAwMDQgOC44MzkzUTEwLjg4IDguNjMwOSAxMC42NDc1IDguNTY4NlExMC40MTQ5IDguNTA2MiAxMC4yMDY1IDguNjI2NlE5Ljk5OCA4Ljc0NyA5LjkzNTcgOC45Nzk1UTkuODczNCA5LjIxMiA5Ljk5MzcgOS40MjA1TDEwLjU3OTQgMTAuNDM0OVExMC42MzcyIDEwLjUzNSAxMC43Mjg5IDEwLjYwNTRRMTAuODIwNyAxMC42NzU4IDEwLjkzMjMgMTAuNzA1N1ExMS4wNDQgMTAuNzM1NiAxMS4xNTg2IDEwLjcyMDVRMTEuMjczMiAxMC43MDU1IDExLjM3MzMgMTAuNjQ3N1ExMS40NzM0IDEwLjU4OTkgMTEuNTQzOCAxMC40OTgxUTExLjYxNDIgMTAuNDA2NCAxMS42NDQxIDEwLjI5NDhRMTEuNjc0IDEwLjE4MzEgMTEuNjU4OSAxMC4wNjg1UTExLjY0MzggOS45NTM5IDExLjU4NiA5Ljg1MzhMMTEuMDAwNCA4LjgzOTNaTTcuNjI5NyAxMC4zMTE3UTcuNTE4IDEwLjI4MTggNy40MDM0IDEwLjI5NjlRNy4yODg4IDEwLjMxMiA3LjE4ODcgMTAuMzY5OFE3LjA4ODYgMTAuNDI3NiA3LjAxODIgMTAuNTE5M1E2Ljk0NzggMTAuNjExIDYuOTE3OSAxMC43MjI3UTYuODg4IDEwLjgzNDMgNi45MDMxIDEwLjk0ODlRNi45MTgxIDExLjA2MzYgNi45NzU5IDExLjE2MzdMNy41NjE2IDEyLjE3ODFRNy42ODIgMTIuMzg2NiA3LjkxNDUgMTIuNDQ4OVE4LjE0NyAxMi41MTEyIDguMzU1NSAxMi4zOTA4UTguNDU1NiAxMi4zMzMgOC41MjYgMTIuMjQxM1E4LjU5NjQgMTIuMTQ5NiA4LjYyNjMgMTIuMDM3OVE4LjY1NjIgMTEuOTI2MyA4LjY0MTEgMTEuODExNlE4LjYyNiAxMS42OTcgOC41NjgyIDExLjU5NjlMNy45ODI2IDEwLjU4MjVRNy45MjQ4IDEwLjQ4MjQgNy44MzMgMTAuNDEyUTcuNzQxMyAxMC4zNDE2IDcuNjI5NyAxMC4zMTE3WiIvPjwvc3ZnPg==")) center / 14px 14px no-repeat;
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
/* ============ 会话头统计胶囊（小样，搜索触发按钮复用）============ */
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
.dsh-wb-stat-value { color: var(--dsw-alias-label-secondary); }

/* ============ 36. 会话内搜索浮层 ============
   Ctrl+F / 会话头「搜索」按钮唤起。命中高亮是注入的 <mark class="dsh-wb-hit">，
   壳的配色走 --dsw-alias-* 令牌，随主题与明暗自动跟。 */
mark.dsh-wb-hit { background-color: color-mix(in srgb, var(--wb-control-on, var(--wb-pets-fallback-control-on)) 30%, transparent); color: inherit; border-radius: 2px; padding: 0 1px; transition: none; }
mark.dsh-wb-hit.is-cur { background-color: var(--wb-control-on, var(--wb-pets-fallback-control-on)); color: #111; }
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
/* 增强块 CSS（自 theme 迁入）。modelpick 项的品牌图标规则属 theme 图标表（§33，
   跟 data-dsh-wb-icons gate），独立安装时菜单项降级为纯文本名，不塌版。 */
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
.dsh-wb-modelpick-check { margin-left: auto; color: var(--wb-control-on, var(--wb-pets-fallback-control-on)); }
.dsh-wb-modelpick-empty {
  padding: 10px;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}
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
.dsh-wb-enhance.is-revert { color: var(--wb-control-on, var(--wb-pets-fallback-control-on)); }
.dsh-wb-enhance.is-revert:hover:not(:disabled) { color: var(--wb-control-on, var(--wb-pets-fallback-control-on)); }
.dsh-wb-enhance.is-error { color: #e03131; }
.dsh-wb-enhance svg { width: 16px; height: 16px; }
.dsh-wb-enhance-spin {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid color-mix(in srgb, var(--wb-control-on, var(--wb-pets-fallback-control-on)) 25%, transparent);
  border-top-color: var(--wb-control-on, var(--wb-pets-fallback-control-on));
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
  border-color: var(--wb-control-on, var(--wb-pets-fallback-control-on));
  box-shadow: inset 0 0 0 1px var(--wb-control-on, var(--wb-pets-fallback-control-on));
}
.dsh-wb-pet-option:focus-visible { outline: 2px solid var(--wb-control-on, var(--wb-pets-fallback-control-on)); outline-offset: 2px; }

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
  background-color: var(--wb-control-on, var(--wb-pets-fallback-control-on));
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
.dsh-wb-footer-url {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 320px;
}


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
.dsh-wb-perch:focus-visible { outline: 2px solid var(--wb-control-on, var(--wb-pets-fallback-control-on)); outline-offset: 2px; }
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
`

    /** 每轮底部模型标签：默认开。数据取宿主 turn-tail 的 routes（provider/model），
     *  标签插在尾部动作行的时间后面；关掉时组件不落任何节点。
     *  开关键沿用 theme 时代的名字（dsh-workbuddy-theme:turnmodel），
     *  老配置与 theme 设置页的导入导出还能对上；pets 拆出后键不迁移。 */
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
      document.documentElement.setAttribute('data-dsh-wb-turnmodel', petsEnabled() && turnModelEnabled() ? 'on' : 'off')
    }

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

    /** 每轮底部动作行时间后的模型标签（conversation.chat.turnTail）。
     *  owner props 带 TurnLocation，turn.data.source('turn-tail') 里的
     *  tokenUsage.routes 就是本轮实际计费的 provider/model。
     *  宿主 action 行用 data-clock="end" 标注，endInfo 的末子节点是时间；
     *  标签用原生节点插在时间后面，MutationObserver 负责在宿主重渲染后补回。
     *  拆分说明：theme 时代这里还要求 html 带 data-dsh-wb（theme 结构标记），
     *  独立包后不再依赖 theme，只认 pets 自己的 turnmodel 门控。 */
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
            if (rootEl.getAttribute('data-dsh-wb-turnmodel') !== 'on') return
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

    /** 会话内搜索：跟随 pets 总开关、无独立开关行（沿用 theme 时代的常驻口径）。
     *  Ctrl+F 或会话头「搜索」按钮唤起浮层，在当前会话已加载的消息
     *  （[data-conversation-scroll] 内文本）里查找并高亮。
     *  高亮用 <mark> 注入：拆文本节点包住命中（宿主 Chromium 实测 ::highlight()
     *  不渲染），扫描前先还原旧 mark、扫描期间断开 MutationObserver 防自触发；
     *  React 重渲染冲掉 mark 由重扫兜底。 */
    const searchListeners = new Set()
    /** pets 总开关关闭时收起还开着的浮层；快捷键与按钮本身按 petsEnabled 门控。 */
    function applySearchGate() {
      if (petsEnabled()) return
      for (const fn of searchListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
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

      /** pets 总开关关掉时收起浮层、清高亮。 */
      const gateWatcher = () => { if (!petsEnabled()) close() }
      searchListeners.add(gateWatcher)

      return { open, close, dispose }
    })()

    /** 全局快捷键：Ctrl+F / Cmd+F 唤起（capture 拦截，避免宿主与浏览器内置查找抢占）。 */
    function installSearchHooks() {
      const onKey = (event) => {
        if (!petsEnabled()) return
        if ((event.ctrlKey || event.metaKey) && !event.altKey && String(event.key).toLowerCase() === 'f') {
          event.preventDefault()
          event.stopPropagation()
          SEARCH.open()
        }
      }
      window.addEventListener('keydown', onKey, true)
      return () => window.removeEventListener('keydown', onKey, true)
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

    /** 设置页页脚数据：版本号与仓库地址由宿主端读本包 package.json 提供。 */
    const FAMILIARS_META_API = '/dsh-familiars/meta/state'
    const FAMILIARS_REPO_URL = 'https://github.com/elegant01/dsh-workbuddy-theme'

    /** Buddy 陪伴设置页（settings.section: familiars）。
     *  行组件与分段按钮的类名跟 theme 设置页同名（.dsh-wb-row / .dsh-wb-segmented），
     *  样式在本包 WIDGET_CSS 里复制了一份小而全的：theme 不在时也能正常渲染。 */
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

      function findCatalogModel(catalog, value) {
        if (!catalog || !Array.isArray(catalog.providers) || typeof value !== 'string') return null
        const slash = value.indexOf('/')
        if (slash <= 0) return null
        const providerId = value.slice(0, slash)
        const modelId = value.slice(slash + 1)
        for (const group of catalog.providers) {
          if (group.id !== providerId || !Array.isArray(group.models)) continue
          for (const model of group.models) {
            if (model.id === modelId) return { providerId, modelId, name: model.name }
          }
        }
        return null
      }

      /** 增强用模型选择器：对齐 DSH 对话区的模型菜单形态（按 provider 分组、勾选回显）。
       *  独立安装时菜单项不带品牌图标（图标表属 theme 包），名字与勾选不受影响。 */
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

      function PlayPetsSection() {
        const [master, setMaster] = React.useState(petsEnabled)
        const [turnModel, setTurnModel] = React.useState(turnModelEnabled)
        const [overview, setOverview] = React.useState(overviewEnabled)
        const [enhanceOn, setEnhanceOn] = React.useState(enhanceEnabled)
        const [enhanceModel, setEnhanceModelState] = React.useState(enhanceModelChoice)
        const [enhanceStyle, setEnhanceStyleState] = React.useState(enhanceStyleChoice)
        const [catalog, setCatalog] = React.useState(null)
        const [pets, setPets] = React.useState([])
        const [petOn, setPetOn] = React.useState(petEnabled)
        const [petWindowOn, setPetWindowOn] = React.useState(petWindowEnabled)
        const [petWinError, setPetWinError] = React.useState(petWindowErrorText)
        const [petWinScale, setPetWinScale] = React.useState(100)
        const [meta, setMeta] = React.useState(null)
        const scaleBusy = React.useRef(0)
        React.useEffect(() => {
          let live = true
          jsonOrNull(FAMILIARS_META_API).then((info) => {
            if (!live || info === null || typeof info.version !== 'string' || info.version === '') return
            setMeta(info)
          })
          return () => { live = false }
        }, [])
        React.useEffect(() => {
          let live = true
          enhanceCatalog().then((info) => { if (live) setCatalog(info ?? false) })
          return () => { live = false }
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
          fetch('/dsh-familiars/pet/open-dir', { method: 'POST', headers: { 'x-dsh-workbuddy': 'dsh' } })
            .then((r) => r.json())
            .then((info) => {
              if (info === null || info.ok !== true) throw new Error(info?.error ?? '打开失败')
              btn.textContent = '已打开'
            })
            .catch(() => { btn.textContent = '打开失败' })
            .finally(() => { setTimeout(() => { btn.textContent = '打开宠物目录' }, 1600) })
        }
        // 总开关/宠物窗状态变化时同步（pets 总开关广播 notifyGate，宠物窗 glue 也走同一把）。
        React.useEffect(() => {
          const fn = () => {
            setPetWindowOn(petWindowEnabled())
            setPetWinError(petWindowErrorText)
            setPetOn(petEnabled())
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
        return h('div', { className: 'dsh-wb-panel' },
          h(Row, {
            label: '总开关',
            desc: '全部附加功能（每轮模型标签、会话内搜索、概览卡、增强提示词、宠物系）一起停用；各功能的开关与数据保留，重开即恢复。整包卸载请在插件页操作。',
            control: h(Segmented, {
              value: master ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writePetsEnabled(next)
                setMaster(next)
              },
            }),
          }),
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
          meta !== null ? h('div', { className: 'dsh-wb-footer' },
            h('div', { className: 'dsh-wb-footer-meta' },
              h('span', { className: 'dsh-wb-footer-name' }, 'Buddy 陪伴'),
              meta.version !== ''
                ? h('span', { className: 'dsh-wb-footer-version' }, 'v' + meta.version)
                : null,
            ),
            h('div', { className: 'dsh-wb-footer-actions' },
              h('a', {
                className: 'dsh-wb-github',
                href: meta.repo !== '' ? meta.repo : FAMILIARS_REPO_URL,
                target: '_blank',
                rel: 'noreferrer noopener',
                title: '打开项目地址',
              },
                h('svg', { viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': 'true', style: { fill: 'currentColor' } },
                  h('path', { d: 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z' }),
                ),
                h('span', { className: 'dsh-wb-footer-url' },
                  (meta.repo !== '' ? meta.repo : FAMILIARS_REPO_URL).replace(/^https?:\/\//, '')),
              ),
            ),
          ) : null,
        )
      }

      return PlayPetsSection
    }
    /** 用量概览（热力图 + 游戏）：默认开；pets 总开关关闭时一并撤掉。
     *  入口挂在输入框工具行，开关与总开关变化通过 gateListeners 通知组件重判。 */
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
      document.documentElement.setAttribute('data-dsh-wb-overview', petsEnabled() && overviewEnabled() ? 'on' : 'off')
    }

    function makeOverviewEntry(React) {
      const h = React.createElement
      const COLS = 53
      const ROWS = 7
      const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      const MONTH = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
      const OV_FETCH = '/dsh-familiars/usage/heatmap'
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

        if (!petsEnabled() || !overviewEnabled()) return null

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
        if (!petsEnabled() || !overviewEnabled() || !found || !inHero) return null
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
    /** 宿主客户端 ctx：错误通知要借 conversation.input.for(actx).notify()，
     *  和 /commands 的提示走同一条通道（输入卡旁浮出，不依赖 hover）。 */
    let HOST_CTX = null
    let lastFocusAt = 0
    let lastPendingOpen = { id: '', at: 0 }
    function jsonOrNull(url) {
      return fetch(url, { headers: { 'x-dsh-workbuddy': 'dsh' } })
        .then((response) => (response.ok ? response.json() : null)).catch(() => null)
    }

    /** 增强提示词：默认开。按钮挂 conversation.input.right（发送钮左侧），
     *  调用宿主 /dsh-familiars/enhance 路由（ctx.llm 副调用）；
     *  「增强用模型」取自 DSH 模型目录，存 provider/model 对，空 = 跟随默认模型。 */
    const ENHANCE_KEY = 'dsh-workbuddy-theme:enhance'
    const ENHANCE_MODEL_KEY = 'dsh-workbuddy-theme:enhance-model'
    const ENHANCE_STYLE_KEY = 'dsh-workbuddy-theme:enhance-style'
    const ENHANCE_API = '/dsh-familiars/enhance'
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
      document.documentElement.setAttribute('data-dsh-wb-enhance', petsEnabled() && enhanceEnabled() ? 'on' : 'off')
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
        if (!petsEnabled() || !enhanceEnabled()) return null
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

    /** 宠物联动：素材来自 Codex 原生目录 ~/.codex/pets，宿主端负责列目录、
     *  客户端按名字展示并按本机记录选中。
     *  贴图是 8 列 × 9/11 行的精灵表，静态预览取第 0 帧（idle 第一格）。 */
    const PET_API = '/dsh-familiars/pet/state'
    const PET_SWITCH_KEY = 'dsh-workbuddy-theme:pet'
    const PET_ID_KEY = 'dsh-workbuddy-theme:pet-id'
    let petRequest = null
    const petListeners = new Set()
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
    function applyPetGate() {
      document.documentElement.setAttribute('data-dsh-wb-pet', petsEnabled() && petEnabled() ? 'on' : 'off')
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

    /** 宠物点击：打开设置弹窗并切到 Familiars 分区。
     *  宿主没有把设置开关暴露成服务（只有 settings.launcher 的 owner prop），
     *  所以走用户同款路径：侧栏底部账号菜单 →「设置」→ 本插件导航行。
     *  没装账号入口时，设置壳会自己渲染一个 aria-haspopup="dialog" 的按钮。
     *  弹窗已打开时只切分区，不再重复点入口。 */
    const FAMILIARS_SECTION_LABEL = 'Familiars'
    const SETTINGS_MENU_LABELS = ['设置', 'Settings', '設定', 'Configuración', 'Paramètres', 'Einstellungen', 'Настройки', 'Configurações']

    function findSettingsPanel() {
      return document.querySelector('[data-shortcut-modal="settings"]')
    }

    function selectFamiliarsSection(panel) {
      for (const row of panel.querySelectorAll('nav button')) {
        if (row.textContent.trim() !== FAMILIARS_SECTION_LABEL) continue
        row.scrollIntoView({ block: 'nearest' })
        row.click()
        return true
      }
      return false
    }

    /** 账号菜单里的「设置」项；菜单项可能带快捷键后缀，按前缀匹配各语言文案。 */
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

    /** 等设置弹窗挂出后切到本分区；React 提交发生在点击后，轮询若干帧。 */
    function waitForSettingsPanel() {
      let tries = 0
      const tick = () => {
        const panel = findSettingsPanel()
        if (panel !== null) {
          selectFamiliarsSection(panel)
          return
        }
        if (++tries < 30) setTimeout(tick, 16)
      }
      setTimeout(tick, 16)
    }

    function openFamiliarsSettings() {
      const open = findSettingsPanel()
      if (open !== null) {
        selectFamiliarsSection(open)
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
    /** 桌面宠物窗：应用外独立透明置顶宠物（可拖出窗口），点气泡里的会话回主窗。
     *  窗口由宿主拉起；主窗只负责开关、把当前宠物告诉窗口、轮询会话跳转队列。 */
    const PET_WINDOW_SWITCH_KEY = 'dsh-workbuddy-theme:pet-window'
    const PET_WINDOW_API = '/dsh-familiars/deskpet'
    const ACTIVITY_PENDING_API = '/dsh-familiars/activity/pending'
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
      if (!petsEnabled()) {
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
        if (!petsEnabled()) return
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


    /** 宠物立牌：挂 conversation.input.dock（与 theme 的 cwd 名片同槽位各挂各的）。
     *  CSS §32 把它 absolute 摆到新会话输入卡右上角（hero 门控显示），
     *  点击打开 Familiars 设置分区；对话页 hero 卸载时随槽位一起消失。 */
    function makePerch(React) {
      return function WorkBuddyPerch() {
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
        if (pet === null) return null
        /* 立牌是 absolute 定位，锚点是 .dsh-wb-actions（position:relative）；
           拆分后与 theme 的 cwd 名片各挂各的容器，这层包装必须自己带。 */
        return React.createElement('div', { className: 'dsh-wb-actions' },
          React.createElement('button', {
            type: 'button',
            className: 'dsh-wb-perch',
            title: pet.name + ' · 打开 Familiars 设置',
            'aria-label': '打开 Familiars 设置',
            style: petFrameStyle(pet, 72),
            onClick: openFamiliarsSettings,
          }),
        )
      }
    }

    /** ---------------- 插件入口 ---------------- */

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

      attach('conversation.chat.turnTail', { id: 'workbuddy-turnmodel', order: 10 }, makeTurnModel(React))
      attach('conversation.session.header.utilities', { id: 'workbuddy-search', order: 12 }, makeSearchButton(React))
      attach('conversation.input.right', { id: 'workbuddy-enhance', order: 10 }, makeEnhanceButton(React))
      attach('conversation.input.right', { id: 'workbuddy-overview-entry', order: 9 }, makeOverviewEntry(React))
      attach('conversation.input.dock', { id: 'workbuddy-perch', order: 31 }, makePerch(React))

      // 设置分组：order 18 与 theme 的「WorkBuddy 外观」同档；theme 不在时它照样出现
      attach('settings.section', {
        id: 'familiars',
        order: 18,
        label: () => 'Buddy 陪伴',
      }, makeSection(React))

      return () => { for (const off of offs) { try { off() } catch { /* 忽略 */ } } }
    }

    function apply(ctx) {
      teardown()
      HOST_CTX = ctx

      // 常驻小部件层 + 门控：不依赖任何宿主服务，先于槽位注册生效。
      track(installWidgetStyle())
      applyPetsGate()
      applyTurnModelGate()
      applyOverviewGate()
      applyEnhanceGate()
      applyPetGate()
      track(installSearchHooks())
      track(installPetHooks())
      track(watchPendingSessions())
      void syncPetWindow()
      window.addEventListener('focus', () => { lastFocusAt = Date.now() })
      if (document.hasFocus()) lastFocusAt = Date.now()

      const slots = ctx.get('slots')
      const note = (msg) => console.info('[dsh-familiars] ' + msg)

      if (React === null || React === undefined || slots === null || slots === undefined) {
        note('宿主未提供 slots/react，槽位与设置页跳过（门控与样式仍然生效）')
        return teardown
      }

      track(registerSurfaces(slots, React, note))
      return teardown
    }

    // slots：槽位挂载（turnTail 标签、设置分组）。没有 theme 依赖。
    exports.inject = ['slots']
    exports.apply = apply
    return module.exports
  },
})
