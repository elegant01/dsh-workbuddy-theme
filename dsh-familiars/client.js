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
/* 桌宠窗开不起来/页面没出来：原因常驻在开关下方，不用悬停。 */
.dsh-wb-pet-warn {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin: -6px 0 10px;
  padding: 7px 10px;
  border-radius: 8px;
  border: .5px solid rgba(224, 49, 49, .28);
  background: rgba(224, 49, 49, .07);
  color: #d33a3a;
  font-size: 12px;
  line-height: 18px;
}
.dsh-wb-pet-warn-icon { flex: none; line-height: 18px; }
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
/* 搜索触发按钮：裸图标，尺寸与悬停照「显示会话面板」toggle——28×28 图标方、
   圆角 8、悬停淡底（宿主 compact Button .sm 的 16px 图标 + 双侧 6px）。 */
.dsh-wb-search-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: none;
  box-shadow: none;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background-color .15s ease, color .15s ease;
}
@media (hover: hover) {
  .dsh-wb-search-trigger:hover {
    background: rgba(0, 0, 0, .05);
    color: var(--dsw-alias-label-primary);
  }
}
html[data-ds-dark-theme] .dsh-wb-search-trigger:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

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
  width: 180px;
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
/* 命中范围筛选（全部/用户/助手/工具）：按钮常驻当前档，菜单开在按钮正下方 */
.dsh-wb-search-filterwrap { position: relative; display: flex; flex: none; }
.dsh-wb-search-filter {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px 6px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
  transition: background-color .15s ease, color .15s ease;
}
.dsh-wb-search-filter:hover,
.dsh-wb-search-filter[aria-expanded="true"] {
  background-color: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-search-filter-caret { display: flex; color: var(--dsw-alias-label-tertiary); }
.dsh-wb-search-filter-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 50%;
  transform: translateX(-50%);
  min-width: 92px;
  padding: 4px;
  border: .5px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background-color: var(--dsw-alias-bg-layer-1);
  box-shadow: var(--dsh-wb-elevation-panel, 0 8px 24px rgba(0, 0, 0, .14));
  display: flex;
  flex-direction: column;
}
.dsh-wb-search-filter-menu[hidden] { display: none; }
.dsh-wb-search-filter-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 5px 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-wb-search-filter-item:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-search-filter-check {
  color: var(--wb-control-on, var(--wb-pets-fallback-control-on));
  visibility: hidden;
}
.dsh-wb-search-filter-item.is-on .dsh-wb-search-filter-check { visibility: visible; }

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
/* 自然周对比节（Tokens/会话页）：卡片固定高 232，拿到周数据后全页签统一撑到 330
   （bottom 锚定往上长，切页签高度不跳）。 */
.dsh-wb-ov.has-week { height: 330px; }
/* 彩蛋页主体原 200：同步 +98 与 330 卡高对齐。 */
.dsh-wb-ov.has-week.eggs .dsh-wb-ov-body { height: 298px; }
.dsh-wb-ov-week { margin-top: 10px; position: relative; z-index: 3; }
.dsh-wb-ov-week-head { display: flex; align-items: baseline; gap: 10px; }
.dsh-wb-ov-week-title { font-size: 12px; line-height: 15px; color: var(--dsw-alias-label-tertiary); }
.dsh-wb-ov-week-val {
  font-size: 15px; line-height: 20px; font-weight: 600;
  color: var(--dsw-alias-label-primary);
  font-variant-numeric: tabular-nums;
}
.dsh-wb-ov-week-val small { font-size: 11px; font-weight: 400; color: var(--dsw-alias-label-tertiary); margin-left: 2px; }
.dsh-wb-ov-week-delta { font-size: 12px; line-height: 15px; font-variant-numeric: tabular-nums; }
.dsh-wb-ov-week-delta.up { color: var(--wb-control-on, var(--wb-pets-fallback-control-on)); }
.dsh-wb-ov-week-delta.down { color: var(--dsw-alias-label-tertiary); }
.dsh-wb-ov-week-sub { margin-top: 1px; font-size: 11px; line-height: 14px; color: var(--dsw-alias-label-tertiary); }
.dsh-wb-ov-week-bars { display: flex; gap: 12px; margin-top: 8px; align-items: flex-end; }
.dsh-wb-ov-week-col { display: flex; flex-direction: column; align-items: center; gap: 3px; }
.dsh-wb-ov-week-pair { display: flex; align-items: flex-end; gap: 2px; height: 26px; }
.dsh-wb-ov-week-bar { width: 7px; border-radius: 2px 2px 0 0; }
.dsh-wb-ov-week-bar.cur { background: var(--wb-control-on, var(--wb-pets-fallback-control-on)); }
.dsh-wb-ov-week-bar.prev { background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 45%, transparent); }
.dsh-wb-ov-week-day { font-size: 10px; line-height: 12px; color: var(--dsw-alias-label-tertiary); }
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
/* 热度方块：seg 打底（方块色），亮边标记带热度分 */
.dsh-wb-ov.game .dsh-wb-ov-cell.bseg { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--wb-control-on, #00c29a) 55%, var(--dsw-alias-bg-layer-1)); }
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
/* 增强提示词钮：输入卡工具栏（发送钮左侧），ghost 圆钮；
   右侧小三角开「风格预设」菜单（fixed 上开，防输入卡 overflow 裁切）。 */
.dsh-wb-enhance-wrap { position: relative; display: inline-flex; align-items: center; flex: none; }
.dsh-wb-enhance-caret {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 30px;
  margin-left: -2px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  transition: background-color .15s cubic-bezier(.4, 0, .2, 1), color .15s cubic-bezier(.4, 0, .2, 1);
}
.dsh-wb-enhance-caret:hover,
.dsh-wb-enhance-caret[aria-expanded="true"] {
  background-color: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-enhance-menu {
  position: fixed;
  min-width: 132px;
  padding: 4px;
  border: .5px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  background-color: var(--dsw-alias-bg-layer-1);
  box-shadow: var(--dsh-wb-elevation-panel, 0 8px 24px rgb(0 0 0 / 14%));
  display: flex;
  flex-direction: column;
  z-index: 2147482000;
}
.dsh-wb-enhance-menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-wb-enhance-menu-item:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-enhance-menu-check {
  color: var(--wb-control-on, var(--wb-pets-fallback-control-on));
  visibility: hidden;
}
.dsh-wb-enhance-menu-item.is-on .dsh-wb-enhance-menu-check { visibility: visible; }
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
.dsh-wb-pet-thumb {
  flex: none;
  width: 30px;
  height: 33px;
  border-radius: 6px;
  background-color: var(--dsw-alias-interactive-bg-hover);
  background-repeat: no-repeat;
}
.dsh-wb-pet-name { font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-primary); }
/* 内置动作包占位：未下载时是虚线空框。 */
.dsh-wb-pet-thumb.is-empty {
  background-color: transparent;
  border: 1px dashed var(--dsw-alias-border-secondary, rgba(15, 23, 42, .3));
  box-sizing: border-box;
}
/* 宠物悬浮预览卡：浮在设置面板之上，不挡鼠标（悬停链全在列表项上）。 */
.dsh-wb-pet-preview {
  position: fixed; z-index: 30; pointer-events: none;
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  padding: 10px 12px 8px;
  background: var(--dsw-alias-bg-elevated, #fff);
  border: 1px solid var(--dsw-alias-border-secondary, rgba(15, 23, 42, .14));
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, .18);
}
.dsh-wb-pet-preview-sprite { width: 140px; background-repeat: no-repeat; }
/* Codex 图集：第 0 行 6 帧呼吸，单行 steps 循环。 */
.dsh-wb-pet-preview-sprite.is-atlas { animation: dsh-wb-pet-preview-idle 1.16s steps(6, end) infinite; }
@keyframes dsh-wb-pet-preview-idle { from { background-position: 0 0; } to { background-position: -840px 0; } }
.dsh-wb-pet-preview-name { font-size: 12px; line-height: 16px; color: var(--dsw-alias-label-secondary); }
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
/* 统一宠物列表：行=缩略图+名字+立牌/桌宠两列单选圈（12-18 批准的合并方案）。 */
.dsh-wb-pet-grid { display: grid; gap: 2px; }
.dsh-wb-pet-grid-head,
.dsh-wb-pet-gridrow {
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr) 56px 56px;
  align-items: center;
  gap: 8px;
}
.dsh-wb-pet-grid-head {
  padding: 0 8px 5px;
  border-bottom: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, .1));
  font-size: 11px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-wb-pet-grid-head .c { text-align: center; }
.dsh-wb-pet-gridrow { padding: 5px 8px; border-radius: 10px; }
.dsh-wb-pet-gridrow:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-pet-gridrow.is-on .dsh-wb-pet-name { font-weight: 600; }
.dsh-wb-pet-radio {
  justify-self: center;
  width: 16px; height: 16px; padding: 0;
  border-radius: 50%;
  border: 1.5px solid var(--dsw-alias-border-secondary, rgba(15, 23, 42, .3));
  background: var(--dsw-alias-bg-base, #fff);
  cursor: pointer;
}
.dsh-wb-pet-radio:hover { border-color: var(--wb-control-on, var(--wb-pets-fallback-control-on)); }
.dsh-wb-pet-radio.is-on {
  border-color: var(--wb-control-on, var(--wb-pets-fallback-control-on));
  background: var(--wb-control-on, var(--wb-pets-fallback-control-on));
  box-shadow: inset 0 0 0 3px var(--dsw-alias-bg-base, #fff);
}
.dsh-wb-pet-radio:focus-visible { outline: 2px solid var(--wb-control-on, var(--wb-pets-fallback-control-on)); outline-offset: 2px; }
.dsh-wb-pet-dlbtn {
  grid-column: 3 / 5;
  justify-self: center;
  border: 1px dashed var(--dsw-alias-border-secondary, rgba(15, 23, 42, .3));
  border-radius: 8px;
  padding: 2px 10px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
  white-space: nowrap;
}
.dsh-wb-pet-dlbtn:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-fill-secondary, rgba(15, 23, 42, .06)); }
.dsh-wb-pet-dlbtn.is-busy { opacity: .65; cursor: progress; }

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
/* 顶部元信息条：包名 + 版本号 + GitHub 入口，底边一条分隔线。 */
.dsh-wb-meta-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 16px;
  margin-bottom: 14px;
  padding-bottom: 12px;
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


/* ============ 32. 宠物联动 ============
   宠物图由本插件宿主端直接从 ~/.codex/pets 读出，主题只负责摆位：
   始终摆在输入卡右上角、脚踩边框。门控两档：
   - 默认：仅新会话（composerHero 布局）显示；
   - data-dsh-wb-perch-always="on"：所有对话页都显示（输入卡在即立牌在）。 */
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
   72px 宽对应单元格 72×78，行 3 的纵向偏移固定 -234px。
   选择器必须带 :hover/:focus-visible：裸选择器会让动画无条件常挂，
   宿主重渲染/祖先类名抖动时动画被重置重播，表现就是立牌「闪一下」
   （2026-12-15 修复，此前两行裸选择器丢了伪类）。 */
html[data-dsh-wb-pet="on"] .an3WzG_composerHero .dsh-wb-perch:hover,
html[data-dsh-wb-pet="on"][data-dsh-wb-perch-always="on"] .dsh-wb-perch:hover,
html[data-dsh-wb-pet="on"] .an3WzG_composerHero .dsh-wb-perch:focus-visible,
html[data-dsh-wb-pet="on"][data-dsh-wb-perch-always="on"] .dsh-wb-perch:focus-visible {
  animation: dsh-wb-perch-wave .7s steps(4, end) 1;
}
@keyframes dsh-wb-perch-wave {
  from { background-position: 0 -234px; }
  to { background-position: -288px -234px; }
}
/* 发送消息时蹦一下（第 5 行跳跃，8 帧；行 4 偏移 -312px）。
   类名由 installPetHooks 的点击委托加上，animationend 自摘；
   只认 .is-hop——裸选择器常挂动画会随宿主重渲染误重播（同上）。 */
html[data-dsh-wb-pet="on"] .an3WzG_composerHero .dsh-wb-perch.is-hop,
html[data-dsh-wb-pet="on"][data-dsh-wb-perch-always="on"] .dsh-wb-perch.is-hop {
  animation: dsh-wb-perch-hop .9s steps(8, end) 1;
}
@keyframes dsh-wb-perch-hop {
  from { background-position: 0 -312px; }
  to { background-position: -576px -312px; }
}
@media (prefers-reduced-motion: reduce) {
  html[data-dsh-wb-pet="on"] .an3WzG_composerHero .dsh-wb-perch:hover,
  html[data-dsh-wb-pet="on"][data-dsh-wb-perch-always="on"] .dsh-wb-perch:hover,
  html[data-dsh-wb-pet="on"] .an3WzG_composerHero .dsh-wb-perch:focus-visible,
  html[data-dsh-wb-pet="on"][data-dsh-wb-perch-always="on"] .dsh-wb-perch:focus-visible,
  html[data-dsh-wb-pet="on"] .an3WzG_composerHero .dsh-wb-perch.is-hop,
  html[data-dsh-wb-pet="on"][data-dsh-wb-perch-always="on"] .dsh-wb-perch.is-hop { animation: none; }
}
html[data-dsh-wb-pet="on"] .an3WzG_composerHero .dsh-wb-perch,
html[data-dsh-wb-pet="on"][data-dsh-wb-perch-always="on"] .dsh-wb-perch { display: block; }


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

/* ---------------- 彩蛋系统 ---------------- */

/* 应用内提示（桌宠窗未开时的气泡降级）：右下角小卡，4 秒自收。 */
.dsh-wb-egg-toast {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 9999;
  max-width: 260px;
  padding: 8px 12px;
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1, #fff);
  border: 1px solid var(--dsw-alias-border-secondary, rgba(15, 23, 42, .1));
  box-shadow: 0 6px 16px rgba(15, 23, 42, .18);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-primary);
  animation: dsh-wb-egg-toast-in .18s ease-out;
}
.dsh-wb-egg-toast.out {
  animation: dsh-wb-egg-toast-out .35s ease-in forwards;
}
@keyframes dsh-wb-egg-toast-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
}
@keyframes dsh-wb-egg-toast-out {
  to { opacity: 0; transform: translateY(6px); }
}

/* 立牌旁文本（今日运势 / 动作降级提示）：贴在立牌左侧，4 秒由 JS 摘除。 */
.dsh-wb-perch-note {
  position: absolute;
  right: 82px;
  top: 50%;
  transform: translateY(-50%);
  max-width: 190px;
  padding: 4px 9px;
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-1, #fff);
  border: 1px solid var(--dsw-alias-border-secondary, rgba(15, 23, 42, .1));
  box-shadow: 0 4px 10px rgba(15, 23, 42, .14);
  font-size: 11px;
  line-height: 16px;
  color: var(--dsw-alias-label-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  pointer-events: none;
  z-index: 6;
}

/* 游戏结束浮层里的彩蛋行。 */
.dsh-wb-ov-go-eggs {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  margin-top: 6px;
}
.dsh-wb-ov-go-egg {
  font-size: 12px;
  font-weight: 600;
  color: var(--wb-control-on, #2fbf71);
}

/* 收集册：彩蛋页隐藏热力图家族，面板顶满 body。 */
.dsh-wb-ov.eggs .dsh-wb-ov-stats,
.dsh-wb-ov.eggs .dsh-wb-ov-hm,
.dsh-wb-ov.eggs .dsh-wb-ov-months,
.dsh-wb-ov.eggs .dsh-wb-ov-hint {
  display: none;
}
.dsh-wb-ov.eggs .dsh-wb-ov-body {
  margin-top: 10px;
  height: 200px;
}
.dsh-wb-ov-eggs {
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 100%;
}
.dsh-wb-ov-eggs-head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-wb-ov-eggs-count {
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-ov-eggs-rating {
  flex: none;
  padding: 1px 7px;
  border-radius: 7px;
  font-size: 10px;
  font-weight: 600;
  color: var(--wb-control-on, #2fbf71);
  background: color-mix(in srgb, var(--wb-control-on, #2fbf71) 12%, transparent);
}
.dsh-wb-ov-eggs-bar {
  flex: 1;
  height: 6px;
  border-radius: 3px;
  background: var(--dsw-alias-fill-secondary, rgba(15, 23, 42, .12));
  overflow: hidden;
}
.dsh-wb-ov-eggs-bar > span {
  display: block;
  height: 100%;
  border-radius: 3px;
  background: var(--wb-control-on, #2fbf71);
  transition: width .3s ease-out;
}
.dsh-wb-ov-eggs-grid {
  flex: 1;
  min-height: 0;
  overflow: auto;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: minmax(44px, auto);
  gap: 6px;
}
.dsh-wb-ov-egg {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 1px;
  padding: 4px 6px;
  border-radius: 9px;
  border: 1px dashed var(--dsw-alias-border-secondary, rgba(15, 23, 42, .16));
  color: var(--dsw-alias-label-tertiary);
  text-align: center;
}
.dsh-wb-ov-egg.lit {
  border-style: solid;
  border-color: color-mix(in srgb, var(--wb-control-on, #2fbf71) 45%, transparent);
  background: color-mix(in srgb, var(--wb-control-on, #2fbf71) 8%, var(--dsw-alias-bg-layer-1, #fff));
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-ov-egg.e12.lit {
  border-color: color-mix(in srgb, var(--wb-control-on, #2fbf71) 80%, transparent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--wb-control-on, #2fbf71) 18%, transparent);
}
.dsh-wb-ov-egg-name {
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
}
.dsh-wb-ov-egg-date,
.dsh-wb-ov-egg-sub {
  font-size: 10px;
  line-height: 14px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-wb-ov-egg-badge {
  font-size: 9px;
  font-weight: 600;
  line-height: 13px;
  padding: 0 5px;
  border-radius: 6px;
  color: #fff;
  background: var(--wb-control-on, #2fbf71);
}

/* 立牌身份牌：右键立牌开合，卡片挂在立牌左上方（纯展示）。
   锚点是 .dsh-wb-actions：立牌 bottom:100%; margin-bottom:-10px; height:78px，
   顶边在容器顶上方 68px；卡片底边再留 6px，故 bottom: calc(100% + 74px)。 */
.dsh-wb-perch-idcard {
  position: absolute;
  right: 18px;
  bottom: calc(100% + 74px);
  top: auto;
  z-index: 6;
  width: 172px;
  padding: 8px 10px;
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1, #fff);
  border: 1px solid var(--dsw-alias-border-secondary, rgba(15, 23, 42, .1));
  box-shadow: 0 6px 16px rgba(15, 23, 42, .16);
  display: flex;
  flex-direction: column;
  gap: 5px;
  animation: dsh-wb-egg-toast-in .15s ease-out;
}
.dsh-wb-perch-idrow {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  font-size: 11px;
  line-height: 16px;
}
.dsh-wb-perch-idrow > span:first-child {
  flex: none;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-wb-perch-idrow > span:last-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: right;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}

/* ============ 0.3.0 新扩展点 ============ */
/* 用户消息操作行里的「改写」：跟宿主 icon 动作同排，做成小文字按钮。 */
.dsh-wb-ua {
  flex: none;
  height: 20px;
  padding: 0 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-wb-ua:hover {
  background: rgba(0, 0, 0, .05);
  color: var(--dsw-alias-label-secondary);
}
html:has(body[data-ds-dark-theme]) .dsh-wb-ua:hover {
  background: rgba(255, 255, 255, .08);
}
/* 划词浮条里的「搜这段」：与「引用」按钮同排版，用品牌色描出附加动作。 */
.dsh-wb-selaction {
  border: 0;
  border-radius: 7px;
  padding: 4px 9px;
  background: transparent;
  color: var(--wb-control-on, var(--wb-pets-fallback-control-on));
  font: inherit;
  font-size: 12.5px;
  line-height: 18px;
  cursor: pointer;
  white-space: nowrap;
}
.dsh-wb-selaction:hover {
  background: rgba(0, 194, 154, .10);
}
/* 「Buddy」分节行：宿主负责 28px 行高与三栏对齐，这里只补图标墨色。 */
.dsh-wb-panel-buddy-row [data-row-part="icon"] {
  color: var(--wb-control-on, var(--wb-pets-fallback-control-on));
}
.dsh-wb-panel-buddy-count {
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary);
}

/* ============ 对话内联可视化 ============
   把 dsh-viz 代码块 / markdown 表格替换成嵌在消息里的 SVG。
   系列色第一支走品牌交互色，其余固定色阶并在暗色下略提亮，深浅都能分辨。 */
:root {
  --wb-viz-c1: var(--wb-control-on, var(--wb-pets-fallback-control-on));
  --wb-viz-c2: #4c7dff;
  --wb-viz-c3: #f0932b;
  --wb-viz-c4: #9b59d0;
  --wb-viz-c5: #e0527a;
  --wb-viz-pie-gap: var(--dsw-alias-bg-layer-1, #fff);
}
html:has(body[data-ds-dark-theme]) {
  --wb-viz-c2: #6f96ff;
  --wb-viz-c3: #f5a742;
  --wb-viz-c4: #b479e0;
  --wb-viz-c5: #f06b91;
}
html[data-dsh-wb-viz="off"] .dsh-wb-viz { display: none !important; }
.dsh-wb-viz {
  margin: 10px 0 4px;
  padding: 12px 14px 8px;
  border: .5px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base));
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-viz-src-hidden { display: none !important; }
.dsh-wb-viz-copy {
  flex: none;
  border: 1px solid var(--dsw-alias-border-secondary, rgba(15, 23, 42, .18));
  border-radius: 8px;
  padding: 4px 12px;
  background: transparent;
  color: var(--wb-control-on, var(--wb-pets-fallback-control-on));
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
  white-space: nowrap;
}
.dsh-wb-viz-copy:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-viz-copy:active { background: var(--dsw-alias-interactive-bg-active, var(--dsw-alias-interactive-bg-hover)); }
.dsh-wb-viz-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 14px;
  margin-bottom: 6px;
}
.dsh-wb-viz-title { font-size: 13px; font-weight: 500; line-height: 20px; }
.dsh-wb-viz-legend { display: flex; flex-wrap: wrap; gap: 6px 14px; }
.dsh-wb-viz-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-wb-viz-dot { width: 8px; height: 8px; border-radius: 2px; flex: none; }
.dsh-wb-viz-svg { display: block; width: 100%; height: auto; }
.dsh-wb-viz-grid { stroke: var(--dsw-alias-border-l1); stroke-width: .5; }
.dsh-wb-viz-base { stroke: var(--dsw-alias-border-l2); stroke-width: 1; }
.dsh-wb-viz-axis {
  fill: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  font-family: var(--dsw-font-sans, sans-serif);
}
.dsh-wb-viz-pie-label { fill: var(--dsw-alias-bg-layer-1, #fff); font-size: 12px; font-weight: 500; }

/* ============ 表格增强 ============
   工具栏插在 markdown 表格前；表头可点排序，用品牌色标出方向。 */
.dsh-wb-tt-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 10px 0 2px;
  padding: 6px 8px;
  border: .5px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base));
}
.dsh-wb-tt-input {
  flex: 1 1 120px;
  min-width: 90px;
  max-width: 220px;
  padding: 3px 9px;
  border: .5px solid var(--dsw-alias-border-secondary, rgba(15, 23, 42, .18));
  border-radius: 6px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
}
.dsh-wb-tt-count {
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary);
  font-variant-numeric: tabular-nums;
}
.dsh-wb-tt-btn {
  flex: none;
  border: 1px solid var(--dsw-alias-border-secondary, rgba(15, 23, 42, .18));
  border-radius: 7px;
  padding: 3px 10px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
  white-space: nowrap;
}
.dsh-wb-tt-btn:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-tt-sortable { cursor: pointer; user-select: none; }
.dsh-wb-tt-sortable:hover { color: var(--wb-control-on, var(--wb-pets-fallback-control-on)); }
.dsh-wb-tt-asc, .dsh-wb-tt-desc { color: var(--wb-control-on, var(--wb-pets-fallback-control-on)); }
.dsh-wb-tt-asc::after { content: ' ↑'; }
.dsh-wb-tt-desc::after { content: ' ↓'; }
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
      /** 命中范围筛选：全部 / 用户气泡 / 助手正文 / 工具调用。 */
      const FILTER_OPTIONS = [
        { id: 'all', label: '全部' },
        { id: 'user', label: '用户' },
        { id: 'assistant', label: '助手' },
        { id: 'tool', label: '工具' },
      ]
      let root = null
      let input = null
      let count = null
      let filterWrap = null
      let filterBtn = null
      let filterLabel = null
      let filterMenu = null
      let isOpen = false
      let filter = 'all'
      let groups = []
      let index = -1
      let observer = null
      let rescanTimer = null
      /** 重复求值接管后置真：本闭包已死，open 等入口全部空转，
       *  防止旧 keydown 监听再造出新浮层。 */
      let retired = false
      /** 当前带 is-cur 的组下标：翻页只动新旧两组，不再全量 toggle。 */
      let curGroup = -1
      /** 上一次成功扫描的现场快照：滚动/ MutationObserver 触发的重扫先比对，
       *  作用域、文本、关键词都没变且高亮未被 React 冲掉就直接跳过重建。 */
      let lastScope = null
      let lastText = ''
      let lastQuery = ''
      let lastFilter = 'all'
      let markTotal = 0

      /** 文本段归属：用户气泡（UserMessageBubble 发的 data-message-bubble）、
       *  工具行（ToolRow 根的 data-tool），其余会话正文都算助手。 */
      function roleOfText(node) {
        const el = node.parentElement
        if (el === null || typeof el.closest !== 'function') return 'assistant'
        if (el.closest('[data-message-bubble]') !== null) return 'user'
        if (el.closest('[data-tool]') !== null) return 'tool'
        return 'assistant'
      }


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
        return el.querySelector('[data-message-bubble],[class*="_markdown"]') !== null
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

      /** 只切换新旧两组的 is-cur：命中量大时逐组 toggle 全部 mark 是翻页卡顿的主源。 */
      function setCurrent() {
        if (curGroup !== index) {
          if (curGroup >= 0 && curGroup < groups.length) {
            for (const mark of groups[curGroup]) mark.classList.remove('is-cur')
          }
          if (index >= 0 && index < groups.length) {
            for (const mark of groups[index]) mark.classList.add('is-cur')
          }
          curGroup = index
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
       *  命中收集后按文档序倒序注入，同一文本节点内的偏移不会被前面的拆分打乱。
       *  大数据量口径：小写化只算一次、命中按段双指针归组，均为 O(全文+命中数)。 */
      function run(autofocus) {
        // 先断 observer 再动 DOM：拆 mark 的变更不能回流成下一次重扫（否则死循环闪烁）
        if (observer !== null) observer.disconnect()
        unwrapMarks()
        const query = input.value.trim()
        const prevIndex = index
        groups = []
        index = -1
        curGroup = -1
        lastScope = null
        lastText = ''
        lastQuery = query
        lastFilter = filter
        markTotal = 0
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
            // 搜索浮层自身、以及 composer（[data-composer-seat] 在 data-conversation-scroll 里面，
            // 是 Lexical contenteditable）：Lexical 对账会把外来 mark 当脏 DOM 回滚，
            // 用户在输入框里正在打的字会被清掉，必须整棵排除
            if (typeof parent.closest === 'function' && parent.closest('.dsh-wb-search,[data-composer-seat],[contenteditable]') !== null) return NodeFilter.FILTER_REJECT
            return NodeFilter.FILTER_ACCEPT
          },
        })
        // 拼接全文并记录每个文本节点的全局偏移与长度（长度落缓存，后面不再回读 DOM）
        const segments = []
        let whole = ''
        while (walker.nextNode()) {
          const node = walker.currentNode
          const text = node.nodeValue
          if (!text) continue
          const last = segments[segments.length - 1]
          if (last !== undefined && last.node.parentElement !== node.parentElement) whole += '\n'
          segments.push({ node, at: whole.length, len: text.length, role: roleOfText(node) })
          whole += text
        }
        const hits = []
        const lowered = whole.toLowerCase()
        let from = 0
        for (;;) {
          const at = lowered.indexOf(needle, from)
          if (at < 0) break
          hits.push([at, at + needle.length])
          from = at + needle.length
        }
        // 命中按段归组：hits 与 segments 均升序，双指针一遍走完。
        // （旧实现每个命中都倒扫全部段，O(命中数×段数) 且每轮都回读 nodeValue）
        // 筛选：命中按起始段归属分类（跨段命中归起始段那类），计数与跳转只算留下的。
        const remap = new Array(hits.length).fill(-1)
        if (filter !== 'all') {
          let fi = 0
          for (let h = 0; h < hits.length; h++) {
            while (fi < segments.length && segments[fi].at + segments[fi].len <= hits[h][0]) fi++
            if (fi < segments.length && segments[fi].role === filter) remap[h] = 0
          }
        } else {
          remap.fill(0)
        }
        let kept = 0
        for (let h = 0; h < hits.length; h++) {
          if (remap[h] === 0) { remap[h] = kept; kept += 1 }
        }
        const perSeg = []
        let si = 0
        for (let h = 0; h < hits.length; h++) {
          const hitStart = hits[h][0]
          const hitEnd = hits[h][1]
          while (si < segments.length && segments[si].at + segments[si].len <= hitStart) si++
          if (remap[h] < 0) continue
          for (let k = si; k < segments.length && segments[k].at < hitEnd; k++) {
            const seg = segments[k]
            const s = Math.max(seg.at, hitStart) - seg.at
            const e = Math.min(seg.at + seg.len, hitEnd) - seg.at
            let arr = perSeg[k]
            if (arr === undefined) { arr = []; perSeg[k] = arr }
            arr.push([s, e, h])
          }
        }
        groups = []
        for (let h = 0; h < hits.length; h++) { if (remap[h] >= 0) groups.push([]) }
        for (let k = segments.length - 1; k >= 0; k--) {
          const arr = perSeg[k]
          if (arr === undefined) continue
          const seg = segments[k]
          for (let i = arr.length - 1; i >= 0; i--) {
            const [s, e, h] = arr[i]
            const mark = document.createElement('mark')
            mark.className = MARK_CLASS
            seg.node.splitText(e)
            const mid = seg.node.splitText(s)
            seg.node.parentElement.insertBefore(mark, mid)
            mark.appendChild(mid)
            groups[remap[h]].push(mark)
          }
        }
        for (const group of groups) group.reverse()
        for (const group of groups) markTotal += group.length
        lastScope = scope
        lastText = scope.textContent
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
        // 快路径：作用域/文本/关键词都没变且高亮数量对得上（未被 React 冲掉）就不用重建。
        // 滚动触发的重扫大多落在这里，原来每次滚动停顿都要全量拆 mark 重扫一遍。
        if (scopeForSearch() === lastScope && lastScope !== null && input.value.trim() === lastQuery
          && filter === lastFilter
          && lastScope.textContent === lastText
          && document.querySelectorAll('mark.' + MARK_CLASS).length === markTotal) return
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

      /** 筛选菜单：按钮常驻显示当前档，菜单点外面或 Esc 收起。 */
      function syncFilterUi() {
        if (filterLabel === null || filterMenu === null) return
        const opt = FILTER_OPTIONS.find((item) => item.id === filter)
        filterLabel.textContent = opt === undefined ? '全部' : opt.label
        for (const item of filterMenu.children) {
          const on = item.getAttribute('data-filter') === filter
          item.setAttribute('aria-checked', on ? 'true' : 'false')
          item.classList.toggle('is-on', on)
        }
      }
      function onFilterOutside(event) {
        if (filterWrap !== null && event.target instanceof Node && filterWrap.contains(event.target)) return
        closeFilterMenu()
      }
      function openFilterMenu() {
        if (filterMenu === null) return
        filterMenu.hidden = false
        filterBtn.setAttribute('aria-expanded', 'true')
        document.addEventListener('mousedown', onFilterOutside, true)
      }
      function closeFilterMenu() {
        if (filterMenu === null || filterMenu.hidden) return
        filterMenu.hidden = true
        filterBtn.setAttribute('aria-expanded', 'false')
        document.removeEventListener('mousedown', onFilterOutside, true)
      }
      function setFilter(id) {
        filter = id
        syncFilterUi()
        closeFilterMenu()
        if (input.value.trim() !== '') { index = -1; run(true) }
        input.focus()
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
        filterWrap = document.createElement('span')
        filterWrap.className = 'dsh-wb-search-filterwrap'
        filterBtn = document.createElement('button')
        filterBtn.type = 'button'
        filterBtn.className = 'dsh-wb-search-filter'
        filterBtn.title = '筛选命中范围'
        filterBtn.setAttribute('aria-label', '筛选命中范围')
        filterBtn.setAttribute('aria-haspopup', 'menu')
        filterBtn.setAttribute('aria-expanded', 'false')
        filterLabel = document.createElement('span')
        const filterCaret = document.createElement('span')
        filterCaret.className = 'dsh-wb-search-filter-caret'
        filterCaret.innerHTML = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
        filterBtn.append(filterLabel, filterCaret)
        filterMenu = document.createElement('div')
        filterMenu.className = 'dsh-wb-search-filter-menu'
        filterMenu.setAttribute('role', 'menu')
        filterMenu.hidden = true
        for (const opt of FILTER_OPTIONS) {
          const item = document.createElement('button')
          item.type = 'button'
          item.className = 'dsh-wb-search-filter-item'
          item.setAttribute('role', 'menuitemradio')
          item.setAttribute('data-filter', opt.id)
          const text = document.createElement('span')
          text.textContent = opt.label
          const check = document.createElement('span')
          check.className = 'dsh-wb-search-filter-check'
          check.setAttribute('aria-hidden', 'true')
          check.textContent = '✓'
          item.append(text, check)
          item.addEventListener('click', () => setFilter(opt.id))
          filterMenu.appendChild(item)
        }
        filterBtn.addEventListener('click', () => {
          if (filterMenu.hidden) openFilterMenu()
          else closeFilterMenu()
        })
        filterWrap.append(filterBtn, filterMenu)
        syncFilterUi()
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
        root.append(icon, input, filterWrap, count, sep, prev, next, closeBtn)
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
            // 菜单开着先收菜单，再按一次才关整个浮层
            if (filterMenu !== null && !filterMenu.hidden) { closeFilterMenu(); return }
            close()
          }
        })
      }

      /** 打开浮层。initialQuery 用于「搜这段」：带初词打开并立即高亮。 */
      function open(initialQuery) {
        if (retired) return
        const preset = typeof initialQuery === 'string' ? initialQuery : ''
        if (isOpen) {
          if (preset !== '') {
            input.value = preset
            index = -1
            run(true)
          } else {
            input.select()
          }
          return
        }
        ensureDom()
        if (preset !== '') input.value = preset
        positionBar()
        isOpen = true
        root.hidden = false
        input.focus()
        if (preset !== '') {
          index = -1
        } else {
          input.select()
        }
        startWatch()
        if (input.value.trim() !== '') run(true)
      }

      function close() {
        if (!isOpen) return
        isOpen = false
        closeFilterMenu()
        root.hidden = true
        stopWatch()
        unwrapMarks()
        groups = []
        index = -1
        curGroup = -1
        lastScope = null
        lastText = ''
        lastQuery = ''
        markTotal = 0
        count.textContent = ''
      }

      function dispose() {
        close()
        document.removeEventListener('mousedown', onFilterOutside, true)
        if (root !== null) {
          root.remove()
          root = null
          input = null
          count = null
          filterWrap = null
          filterBtn = null
          filterLabel = null
          filterMenu = null
        }
        searchListeners.delete(gateWatcher)
      }

      /** 宿主重复求值 client.js 时由新闭包调用：永久停用本闭包（拆浮层、收监听），
       *  之后旧 keydown 等残留入口调 open 会直接空转。 */
      function retire() {
        retired = true
        dispose()
      }

      /** pets 总开关关掉时收起浮层、清高亮。 */
      const gateWatcher = () => { if (!petsEnabled()) close() }
      searchListeners.add(gateWatcher)

      return { open, close, dispose, retire }
    })()

    /** 宿主要在会话窗口/视图重挂载时可能重复求值 client.js，每次求值都会造一个
     *  新的 SEARCH 闭包：不处理的话旧浮层留在 body 上没人收，叠出多个搜索框。
     *  用 window 上的交接位让新闭包退役旧闭包。 */
    const prevSearch = window.__dshFamiliarsSearch
    if (prevSearch !== null && typeof prevSearch === 'object' && typeof prevSearch.retire === 'function') {
      try { prevSearch.retire() } catch { /* 旧闭包退役失败不挡新闭包 */ }
    }
    window.__dshFamiliarsSearch = { retire: () => SEARCH.retire() }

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
      const SEARCH_SVG = React.createElement('svg', {
        xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24',
        width: 16, height: 16, fill: 'none', 'aria-hidden': 'true',
        stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round',
      },
        React.createElement('circle', { cx: 11, cy: 11, r: 7 }),
        React.createElement('path', { d: 'm20 20-3.5-3.5' }),
      )
      return function WorkBuddySearch() {
        return React.createElement('button', {
          type: 'button',
          className: 'dsh-wb-search-trigger',
          'aria-label': '搜索会话（Ctrl+F）',
          title: '搜索会话（Ctrl+F）',
          onClick: () => SEARCH.open(),
        }, SEARCH_SVG)
      }
    }

    /** 设置页页脚数据：版本号与仓库地址由宿主端读本包 package.json 提供。 */
    const FAMILIARS_META_API = '/dsh-familiars/meta/state'
    const RESTART_ENTRY_API = '/dsh-familiars/restart'
    const DSML_GUARD_API = '/dsh-familiars/dsml'
    const FAMILIARS_REPO_URL = 'https://github.com/elegant01/dsh-workbuddy-theme'

    /** Buddy 陪伴精灵设置页（settings.section: familiars）。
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
        const [viz, setViz] = React.useState(vizEnabled)
        const [vizCopied, setVizCopied] = React.useState(false)
        const [ttOn, setTtOn] = React.useState(ttEnabled)
        const [enhanceOn, setEnhanceOn] = React.useState(enhanceEnabled)
        const [enhanceModel, setEnhanceModelState] = React.useState(enhanceModelChoice)
        const [enhanceStyle, setEnhanceStyleState] = React.useState(enhanceStyleChoice)
        const [buddyPanel, setBuddyPanelState] = React.useState(buddyPanelEnabled)
        const [buddyNotify, setBuddyNotifyState] = React.useState(buddyNotifyEnabled)
        const [buddySelect, setBuddySelectState] = React.useState(buddySelectEnabled)
        const [buddyUA, setBuddyUAState] = React.useState(buddyUserActionEnabled)
        const [catalog, setCatalog] = React.useState(null)
        const [pets, setPets] = React.useState([])
        // 内置动作包下载状态：id -> { downloaded, state:{status,done,total,error} | null }
        const [builtinMap, setBuiltinMap] = React.useState({})
        const [petOn, setPetOn] = React.useState(petEnabled)
        const [perchAlways, setPerchAlways] = React.useState(perchAlwaysEnabled)
        const [petWindowOn, setPetWindowOn] = React.useState(petWindowEnabled)
        const [petThinking, setPetThinking] = React.useState(petThinkingEnabled)
        const [petCare, setPetCare] = React.useState(petCareEnabled)
        const [petChat, setPetChat] = React.useState(petChatEnabled)
        const [petDrink, setPetDrink] = React.useState(petDrinkEnabled)
        const [petWinError, setPetWinError] = React.useState(petWindowErrorText)
        const [restartEntry, setRestartEntry] = React.useState('off')
        const [restartEntryBusy, setRestartEntryBusy] = React.useState(false)
        const [restartEntryStatus, setRestartEntryStatus] = React.useState('')
        const [dsmlGuard, setDsmlGuard] = React.useState('on')
        const [dsmlGuardBusy, setDsmlGuardBusy] = React.useState(false)
        const [dsmlGuardStatus, setDsmlGuardStatus] = React.useState('')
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
          jsonOrNull(RESTART_ENTRY_API).then((state) => {
            if (!live || !state) return
            if (state.pending) {
              setRestartEntry(state.pending.action === 'install' ? 'on' : 'off')
              setRestartEntryStatus(state.pending.action === 'install' ? '已安排启用，重启 DSH 后生效。' : '已安排关闭，退出并重启 DSH 后还原。')
            } else if (state.patched === true || state.patched === false) {
              setRestartEntry(state.patched ? 'on' : 'off')
            } else if (state.statusError) {
              setRestartEntryStatus('状态读取失败：' + state.statusError)
            }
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
          jsonOrNull(DSML_GUARD_API).then((state) => {
            if (!live || !state || typeof state.enabled !== 'boolean') return
            setDsmlGuard(state.enabled ? 'on' : 'off')
          })
          return () => { live = false }
        }, [])
        async function toggleDsmlGuard(id) {
          if (dsmlGuardBusy) return
          setDsmlGuardBusy(true)
          setDsmlGuardStatus('')
          try {
            const response = await fetch(DSML_GUARD_API, {
              method: 'POST',
              headers: { 'x-dsh-workbuddy': 'dsh', 'content-type': 'application/json' },
              body: JSON.stringify({ enabled: id === 'on' }),
              cache: 'no-store',
            })
            const result = await response.json().catch(() => null)
            if (!response.ok || typeof result?.enabled !== 'boolean') throw new Error('保存失败，开关状态未变。')
            setDsmlGuard(result.enabled ? 'on' : 'off')
          } catch (error) {
            setDsmlGuardStatus(error instanceof Error ? error.message : '保存失败。')
            const state = await jsonOrNull(DSML_GUARD_API)
            if (state && typeof state.enabled === 'boolean') setDsmlGuard(state.enabled ? 'on' : 'off')
          } finally {
            setDsmlGuardBusy(false)
          }
        }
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
        /* 内置动作包下载状态：挂载拉一次；有下载进行中时 2 秒轮询。
           某只从「下载中」变「已下载」时刷新宠物列表（url 就位后变成可选项）。 */
        React.useEffect(() => {
          let live = true
          let timer = null
          const wasDownloading = new Set()
          const pull = () => {
            fetch('/dsh-familiars/pet/builtin', { headers: { 'x-dsh-workbuddy': 'dsh' }, cache: 'no-store' })
              .then((r) => (r.ok ? r.json() : null))
              .then((info) => {
                if (!live || info === null || !Array.isArray(info.pets)) return
                const map = {}
                let busy = false
                for (const p of info.pets) {
                  map[p.id] = p
                  if (p.state !== null && p.state?.status === 'downloading') {
                    busy = true
                    wasDownloading.add(p.id)
                  } else if (p.downloaded === true && wasDownloading.delete(p.id)) {
                    refreshPets()
                  }
                }
                setBuiltinMap(map)
                if (live && busy) timer = setTimeout(pull, 2000)
              })
              .catch(() => { if (live) timer = setTimeout(pull, 8000) })
          }
          pull()
          return () => { live = false; if (timer !== null) clearTimeout(timer) }
        }, [])
        function downloadBuiltinPet(id) {
          const entry = builtinMap[id]
          if (entry?.state?.status === 'downloading') return
          fetch('/dsh-familiars/pet/builtin/download', {
            method: 'POST',
            headers: { 'x-dsh-workbuddy': 'dsh', 'content-type': 'application/json' },
            body: JSON.stringify({ id }),
          }).then(() => {
            // 立刻进入轮询节奏：本地先标下载中，下一次拉取拿到真实进度。
            setBuiltinMap((m) => ({ ...m, [id]: { ...(m[id] ?? { id }), state: { status: 'downloading', done: 0, total: 0 } } }))
          }).catch(() => { /* 下一轮轮询会带上真实状态 */ })
        }
        /** 内置动作包占位行：未下载时不可选，下载按钮横跨两个选择列。 */
        function renderBuiltinRow(item) {
          const entry = builtinMap[item.id]
          const st = entry?.state ?? null
          const busy = st?.status === 'downloading'
          const label = busy
            ? (st.total > 0 ? `下载中 ${st.done}/${st.total}` : '下载中…')
            : st?.status === 'error'
              ? '下载失败 · 点击重试'
              : '内置 · 点击下载'
          return h('div', {
            key: item.id,
            className: 'dsh-wb-pet-gridrow is-builtin',
            onMouseEnter: hidePetPreview,
          },
            h('span', { className: 'dsh-wb-pet-thumb is-empty' }),
            h('span', { className: 'dsh-wb-pet-name', title: item.name || item.id }, item.name || item.id),
            h('button', {
              type: 'button',
              className: 'dsh-wb-pet-dlbtn' + (busy ? ' is-busy' : ''),
              title: '内置动作包，约 20MB，点击下载',
              onClick: () => downloadBuiltinPet(item.id),
            }, label),
          )
        }

        /* 宠物悬浮预览：悬停 250ms 后在选项上方浮出 idle 循环动画，离开即收。
           v3 动作包 JS 步进 120 帧；Codex 图集走 CSS steps 播它的 6 帧呼吸行。
           卡片 pointer-events:none，不干扰列表 hover 链。 */
        const [petPreview, setPetPreview] = React.useState(null)
        const petPreviewTimer = React.useRef(null)
        function showPetPreview(item, event) {
          if (item.builtin === true || typeof item.url !== 'string' || item.url === '') return
          const rect = event.currentTarget.getBoundingClientRect()
          if (petPreviewTimer.current !== null) clearTimeout(petPreviewTimer.current)
          petPreviewTimer.current = setTimeout(() => {
            petPreviewTimer.current = null
            const width = 164
            const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 12))
            // 上方空间不够就翻到选项下面。
            const pos = rect.top > 240
              ? { bottom: window.innerHeight - rect.top + 8 }
              : { top: rect.bottom + 8 }
            setPetPreview({ pet: item, left, ...pos })
          }, 250)
        }
        function hidePetPreview() {
          if (petPreviewTimer.current !== null) {
            clearTimeout(petPreviewTimer.current)
            petPreviewTimer.current = null
          }
          setPetPreview(null)
        }
        /** 悬浮预览卡：v3 步进播放 idle 全帧；图集宠物靠 CSS steps 播 6 帧呼吸行。 */
        function PetPreviewCard(props) {
          const p = props.pet
          const spriteRef = React.useRef(null)
          const isV3 = Number(p.version) >= 3 && p.frame && p.actions && p.actions.idle
          React.useEffect(() => {
            if (!isV3) return undefined
            const el = spriteRef.current
            if (el === null) return undefined
            const width = 140
            const cols = Number(p.cols) || 8
            const idle = p.actions.idle
            const rows = Math.ceil(idle.frames / cols)
            const cellH = width * p.frame.h / p.frame.w
            el.style.backgroundImage = 'url("' + p.url + '/' + idle.file + '")'
            el.style.backgroundSize = (width * cols) + 'px ' + (cellH * rows) + 'px'
            let i = 0
            const timer = setInterval(() => {
              el.style.backgroundPosition = (-(i % cols) * width) + 'px ' + (-Math.floor(i / cols) * cellH) + 'px'
              i = (i + 1) % idle.frames
            }, Math.max(30, Math.round(1000 / (Number(p.fps) || 12))))
            return () => clearInterval(timer)
          }, [p, isV3])
          const cellH = isV3 ? (140 * p.frame.h / p.frame.w) : (140 * 208 / 192)
          const pos = { left: props.left + 'px' }
          if (props.top !== undefined) pos.top = props.top + 'px'
          else pos.bottom = props.bottom + 'px'
          return h('div', { className: 'dsh-wb-pet-preview', style: pos },
            h('div', {
              className: 'dsh-wb-pet-preview-sprite' + (isV3 ? '' : ' is-atlas'),
              ref: spriteRef,
              style: isV3
                ? { height: cellH.toFixed(2) + 'px' }
                : { ...petFrameStyle(p, 140), height: cellH.toFixed(2) + 'px' },
            }),
            h('div', { className: 'dsh-wb-pet-preview-name' }, p.name || p.id),
          )
        }
        const pet = selectedPet(pets.length === 0 ? null : { pets })
        const deskPet = deskSelectedPet(pets.length === 0 ? null : { pets })
        function pickPet(id) {
          if (pet !== null && pet.id === id) return
          try { localStorage.setItem(PET_ID_KEY, id) } catch { /* 隐私模式写不了，忽略 */ }
          refreshPets()
          // 桌宠没单独选过形象时跟随立牌；单独选过就不再被这里改掉。
          if (deskPetId() === '') void petWindowRequest('pet', { pet: id })
          // 彩蛋 E10 集邮家：每只宠物选中过一次即触发（触发后清空重新累计）。
          eggsOnPetSelect(id)
        }
        /** 桌宠列单选：点新的一只=单独选；再点当前这只=取消单独选择回到跟随立牌
         *  （/deskpet/pet 不认空串，回跟随时要立刻把立牌那只推给宠物窗）。 */
        function toggleDeskPet(id) {
          if (deskPetId() === id) {
            writeDeskPetId('')
            if (pet !== null) void petWindowRequest('pet', { pet: pet.id })
          } else {
            writeDeskPetId(id)
            void petWindowRequest('pet', { pet: id })
          }
          refreshPets()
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
        async function toggleRestartEntry(id) {
          if (restartEntryBusy) return
          setRestartEntryBusy(true)
          setRestartEntryStatus('')
          try {
            const action = id === 'on' ? 'install' : 'uninstall'
            const response = await fetch(`${RESTART_ENTRY_API}/${action}`, {
              method: 'POST',
              headers: { 'x-dsh-workbuddy': 'dsh' },
              cache: 'no-store',
            })
            const result = await response.json()
            if (!response.ok || result?.ok !== true) {
              const messages = {
                'unsupported-platform': '当前平台暂不支持。',
                'backup-missing': '找不到原始备份，无法关闭。',
                'spawn-failed': '后台任务启动失败，未安排。',
              }
              throw new Error(messages[result?.code] ?? '操作失败，宿主文件未修改。')
            }
            setRestartEntry(id)
            if (result.already) {
              setRestartEntryStatus(id === 'on' ? '重启入口已是启用状态。' : '重启入口已是关闭状态。')
            } else {
              setRestartEntryStatus(id === 'on'
                ? '已安排启用：退出并重启 DSH 后，应用菜单和系统托盘会显示重启项。'
                : '已安排关闭：退出 DSH 时自动还原原始 app.asar，重启后生效。')
            }
          } catch (error) {
            setRestartEntryStatus(error instanceof Error ? error.message : '操作失败。')
            const state = await jsonOrNull(RESTART_ENTRY_API)
            if (state) setRestartEntry(state.pending ? (state.pending.action === 'install' ? 'on' : 'off') : (state.patched ? 'on' : 'off'))
          } finally {
            setRestartEntryBusy(false)
          }
        }
        // 总开关/宠物窗状态变化时同步（pets 总开关广播 notifyGate，宠物窗 glue 也走同一把）。
        React.useEffect(() => {
          const fn = () => {
            setPetWindowOn(petWindowEnabled())
            setPetWinError(petWindowErrorText)
            setPetOn(petEnabled())
            setPerchAlways(perchAlwaysEnabled())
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
          meta !== null ? h('div', { className: 'dsh-wb-meta-bar' },
            h('div', { className: 'dsh-wb-footer-meta' },
              h('span', { className: 'dsh-wb-footer-name' }, 'Buddy 陪伴精灵'),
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
                'GitHub',
              ),
            ),
          ) : null,
          /* 统一宠物列表（12-18 批准的合并方案）：行=缩略图+名字+立牌列/桌宠列两个单选圈，
             各列独立单选，同一行两列都勾=两边同一只；悬浮预览保留。
             门控看列表不看选中：全新机器只有内置占位（pet=null）时行也要在，否则永远下载不了。 */
          pet === null && pets.length === 0 ? null : h('div', { className: 'dsh-wb-row dsh-wb-row-stack' },
            h('div', { className: 'dsh-wb-row-main' },
              h('div', { className: 'dsh-wb-row-label' }, '宠物列表'),
              h('div', { className: 'dsh-wb-row-desc' },
                !petOn
                  ? '已关闭：新会话不显示宠物；下面的选择保留，重开即恢复。'
                  : '立牌列选输入卡右上角的立牌，桌宠列选桌面宠物窗；同一行勾两列=两边同一只。桌宠列再点一次选中的圆圈=改回跟随立牌。来源：内置动作包（点占位行下载）+ Codex 宠物（自动导入）+ ~/.codex/pets + 自制目录（点「打开宠物目录」放图集）。',
              ),
            ),
            h('div', { className: 'dsh-wb-pet-bar' },
              h('button', {
                type: 'button',
                className: 'dsh-wb-pet-open',
                title: '打开自制宠物目录（图集放这里会被自动发现）',
                onClick: openPetDir,
              }, '打开宠物目录'),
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
            h('div', { className: 'dsh-wb-pet-grid', role: 'group', 'aria-label': '宠物列表' },
              h('div', { className: 'dsh-wb-pet-grid-head' },
                h('span', null, ''),
                h('span', null, '宠物'),
                h('span', { className: 'c' }, '立牌'),
                h('span', { className: 'c' }, '桌宠'),
              ),
              pets.map((item) => {
                if (item.builtin === true) return renderBuiltinRow(item)
                const perchOn = pet !== null && pet.id === item.id
                const deskOn = deskPet !== null && deskPet.id === item.id
                const deskFollow = deskPetId() === ''
                return h('div', {
                  key: item.id,
                  className: 'dsh-wb-pet-gridrow' + (perchOn || deskOn ? ' is-on' : ''),
                  onMouseEnter: (event) => showPetPreview(item, event),
                  onMouseLeave: hidePetPreview,
                },
                  h('span', { className: 'dsh-wb-pet-thumb', style: petFrameStyle(item, 30) }),
                  h('span', { className: 'dsh-wb-pet-name', title: item.name || item.id }, item.name || item.id),
                  h('button', {
                    type: 'button',
                    role: 'radio',
                    'aria-checked': perchOn ? 'true' : 'false',
                    className: 'dsh-wb-pet-radio' + (perchOn ? ' is-on' : ''),
                    title: '立牌用这只',
                    onClick: () => pickPet(item.id),
                  }),
                  h('button', {
                    type: 'button',
                    role: 'radio',
                    'aria-checked': deskOn ? 'true' : 'false',
                    className: 'dsh-wb-pet-radio' + (deskOn ? ' is-on' : ''),
                    title: deskOn && !deskFollow ? '桌宠用这只（再点一次改回跟随立牌）' : '桌宠用这只',
                    onClick: () => toggleDeskPet(item.id),
                  }),
                )
              }),
            ),
          ),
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
            label: '应用重启入口',
            desc: '在应用菜单和系统托盘显示“重启 DeepSeek Harness”，重启沿用宿主任务确认。DSH 运行中改不了 app.asar，开/关都在退出并重启 DSH 后生效；关闭会自动还原原始备份。',
            control: h(Segmented, {
              value: restartEntry,
              options: [
                { id: 'on', label: '开', disabled: restartEntryBusy },
                { id: 'off', label: '关', disabled: restartEntryBusy },
              ],
              onChange: toggleRestartEntry,
            }),
          }),
          restartEntryStatus ? h('div', { className: 'dsh-wb-pet-warn', role: 'status' }, restartEntryStatus) : null,
          h(Row, {
            label: '网关标签泄漏守卫',
            desc: '有些网关转发 DeepSeek 工具调用时解析失败，会把 DSML 控制标签当正文吐出来，这一轮静默结束、标签还写进历史。开启后自动剥掉标签：整块标签直接丢弃、正文后带标签的截断，本轮交给宿主自动重试；标签后确有工具调用时只剥标签、工具照跑。默认开。',
            control: h(Segmented, {
              value: dsmlGuard,
              options: [
                { id: 'on', label: '开', disabled: dsmlGuardBusy },
                { id: 'off', label: '关', disabled: dsmlGuardBusy },
              ],
              onChange: toggleDsmlGuard,
            }),
          }),
          dsmlGuardStatus ? h('div', { className: 'dsh-wb-pet-warn', role: 'status' }, dsmlGuardStatus) : null,
          h(Row, {
            label: '桌面宠物窗',
            desc: '在应用外开一只独立透明置顶的宠物，可拖到窗口外。单击抚摸、双击弹当前会话用量卡、拖动跑动（松手回弹，用力抛会生气）、右键菜单（喂食 / 和宠物聊聊 / 宠物详情 / 换下一只宠物）；有进行中的会话时，宠物头顶自动冒出窄卡气泡（进行中在最上，中断/失败的往下堆），全部结束自动消失。右键菜单「关闭宠物窗」后，这个开关会自动回到「关」。默认关。',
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
          petWinError ? h('div', { className: 'dsh-wb-pet-warn', role: 'alert' },
            h('span', { className: 'dsh-wb-pet-warn-icon', 'aria-hidden': 'true' }, '⚠'),
            h('span', null, petWinError),
          ) : null,
          h(Row, {
            label: '生成状态提示',
            desc: '当前会话生成时，在桌宠气泡卡上显示“思考中”；空闲时保持现有待机状态。只读取宿主运行标记，不读取对话内容。默认关。',
            control: h(Segmented, {
              value: petThinking ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writePetThinkingEnabled(next)
                setPetThinking(next)
              },
            }),
          }),
          h(Row, {
            label: '宠物互动养成',
            desc: '桌宠互动：单击抚摸加好感（3 秒冷却，当前会话一轮烧太多 token 时它会喊累）、双击弹出当前会话的用量卡（本轮 / 累计 token、轮数、模型）、拖拽松手会回弹、用力抛它会生气、会话跑完它欢呼并加好感、闲置 10 分钟打瞌睡；右键菜单每日签到（+2 好感 +3 饲料，连续 7 天加送）/ 喂食（每完成一轮会话自动结一份饲料，喂一次精力回满，精力 ≥80 抚摸会解锁专属表情）/ 番茄专注（25 分钟计时，到点提醒）/ 宠物详情 / 换下一只宠物；每天第一次醒来弹一次当日消耗简报。好感度与饲料只记在本机，互动本身不调用模型、不消耗 token。默认开。',
            control: h(Segmented, {
              value: petCare ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writePetCareEnabled(next)
                setPetCare(next)
              },
            }),
          }),
          h(Row, {
            label: '喝水提醒',
            desc: '桌宠每 45 分钟冒一句「喝点水，起来走走」（深夜 23:00–07:00 不打扰）；纯本机计时，不调用模型。默认开。',
            control: h(Segmented, {
              value: petDrink ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writePetDrinkEnabled(next)
                setPetDrink(next)
              },
            }),
          }),
          h(Row, {
            label: '宠物迷你聊天',
            desc: '右键菜单「和宠物聊聊 / 玩游戏」唤起迷你聊天窗：用你 DSH 里配置的默认模型和宠物闲聊（独立短上下文，不进你的任何正式会话），每条回复下方标注模型与 token 消耗；输入「找 + 关键词」让宠物搜历史会话、点卡片直达（搜索是纯本地接口，不耗 token）；窗口顶部还能玩猜数字 / 石头剪刀布 / 反应测试，赢了好感 +1（5 分钟冷却，反应破纪录才加）。闲聊是养成系唯一会调用模型的功能，默认关；检索和小游戏不耗 token，不受这个开关管。',
            control: h(Segmented, {
              value: petChat ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writePetChatEnabled(next)
                setPetChat(next)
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
            label: '立牌常驻',
            desc: '关：宠物立牌只在新会话的输入卡右上角显示（默认）。开：立牌常驻，所有对话页的输入卡右上角都在；仍受「宠物联动」总控，宠物关时一并隐藏。',
            control: h(Segmented, {
              value: perchAlways ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writePerchAlways(next)
                setPerchAlways(next)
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
            label: '对话内联可视化',
            desc: '把回答里的数据直接画成图表嵌在消息里，不用点开附件：识别 dsh-viz 代码块（JSON）与 markdown 表格，支持柱状 / 折线 / 饼图。纯本机渲染，不联网、不额外调用模型；解析失败保持原文。默认关。',
            control: h(Segmented, {
              value: viz ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeViz(next)
                setViz(next)
              },
            }),
          }),
          h(Row, {
            label: 'dsh-viz 提示词',
            desc: '一键复制系统提示词规则，粘进 DSH 的系统提示词后，模型就会在适合时用 dsh-viz 块输出折线图 / 饼图。不粘也能用——表格照样画成柱状图。',
            control: h('button', {
              type: 'button',
              className: 'dsh-wb-viz-copy',
              onClick: () => {
                copyVizPrompt().then(() => {
                  setVizCopied(true)
                  setTimeout(() => setVizCopied(false), 1600)
                }).catch(() => { setVizCopied(false) })
              },
            }, vizCopied ? '已复制' : '一键复制'),
          }),
          h(Row, {
            label: '表格增强',
            desc: '给回答里的 markdown 表格加工具栏：点表头排序（数值列按数值、其余按拼音，再点反向），输入关键字筛行，「导出 CSV」把当前可见行下载成表格。纯本机处理，不联网。与「对话内联可视化」互斥——同一张表若已画成图表，这里就不再加工具栏。默认关。',
            control: h(Segmented, {
              value: ttOn ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeTableTools(next)
                setTtOn(next)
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
            desc: '只改变增强结果的写法，不改变铁律（不回答请求、语言一致、只输出提示词）：精简更短；严谨规格按「目标 / 范围与约束 / 预期输出」分节；头脑风暴引导多方案探索后再收敛。输入框魔棒旁的小三角也能快速切换。',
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
            label: '会话面板分节',
            desc: 'DSH 0.3.0 会话头部右侧的「会话面板」里加一节 Buddy：宠物、贪吃蛇/方块最高分、彩蛋收集、连续打卡；标题右侧显示彩蛋进度。旧版 DSH 没有这个面板，开关保留但不出现。',
            control: h(Segmented, {
              value: buddyPanel ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeBuddyPanel(next)
                setBuddyPanelState(next)
              },
            }),
          }),
          h(Row, {
            label: '会话完成提醒',
            desc: '别的会话跑完或出错时，让桌宠冒一句气泡（宠物窗没开就用应用内小提示）；正在看的会话不打扰，15 秒内最多一次。',
            control: h(Segmented, {
              value: buddyNotify ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeBuddyNotify(next)
                setBuddyNotifyState(next)
              },
            }),
          }),
          h(Row, {
            label: '划词搜索',
            desc: '选中对话文字时，划词浮条里「引用」后面多一个「搜这段」，点一下带着选区打开会话内搜索。',
            control: h(Segmented, {
              value: buddySelect ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeBuddySelect(next)
                setBuddySelectState(next)
              },
            }),
          }),
          h(Row, {
            label: '消息改写',
            desc: '每条用户消息的操作行里加「改写」：把这条原文放回输入框，再用增强提示词同款链路润色一遍（每次消耗所选模型额度）。',
            control: h(Segmented, {
              value: buddyUA ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeBuddyUserAction(next)
                setBuddyUAState(next)
              },
            }),
          }),
          petPreview !== null ? h(PetPreviewCard, {
            key: petPreview.pet.id,
            pet: petPreview.pet,
            left: petPreview.left,
            top: petPreview.top,
            bottom: petPreview.bottom,
          }) : null,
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
      const WEEK_FETCH = '/dsh-familiars/usage/weekly'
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

      /* 彩蛋收集册：已触发点亮（名称 + 首次时间），未触发只给问号不暴露条件；
         收集记录不提供删除入口（12-18 他定案：能删太恶心，重置按钮撤掉）；
         数据由 29.5-eggs 引擎提供，触发后 notifyGate 广播让本组件重渲染。 */
      function EggCollectionView() {
        const info = eggCollectionInfo()
        const fmt = (ts) => {
          const d = new Date(ts)
          return `${d.getMonth() + 1}-${d.getDate()}`
        }
        return h('div', { className: 'dsh-wb-ov-eggs' },
          h('div', { className: 'dsh-wb-ov-eggs-head' },
            h('span', { className: 'dsh-wb-ov-eggs-count' }, `已收集 ${info.litCount}/${info.total}`),
            h('span', { className: 'dsh-wb-ov-eggs-rating' }, info.rating),
            h('div', { className: 'dsh-wb-ov-eggs-bar' },
              h('span', { style: { width: `${Math.round((info.litCount / info.total) * 100)}%` } }))),
          h('div', { className: 'dsh-wb-ov-eggs-grid' },
            info.cells.map((cell) => h('div', {
              key: cell.id,
              className: 'dsh-wb-ov-egg' + (cell.lit ? ' lit' : '') + (cell.id === 'E12' ? ' e12' : ''),
              title: cell.lit
                ? `${cell.name} · 首次触发 ${fmt(cell.firstAt)}${cell.sub !== '' ? ` · ${cell.sub}` : ''}`
                : '未触发的彩蛋',
            },
              h('span', { className: 'dsh-wb-ov-egg-name' }, cell.lit ? cell.name : '？'),
              cell.lit && cell.firstAt > 0 ? h('span', { className: 'dsh-wb-ov-egg-date' }, fmt(cell.firstAt)) : null,
              cell.sub !== '' ? h('span', { className: 'dsh-wb-ov-egg-sub' }, cell.sub) : null,
              cell.badge ? h('span', { className: 'dsh-wb-ov-egg-badge' }, '30 天徽章') : null))))
      }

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
        const [weekly, setWeekly] = React.useState(null)
        const [view, setView] = React.useState('tokens')
        const [tip, setTip] = React.useState(null)
        const [inv, setInv] = React.useState(null)
        const [eggHints, setEggHints] = React.useState([])
        const cardRef = React.useRef(null)
        const bodyRef = React.useRef(null)
        const audioRef = React.useRef(null)
        const game = React.useRef({
          active: false, paused: false, over: false, type: 'snake',
          snake: [], dir: { r: 0, c: -1 }, nextDir: null,
          food: null, score: 0, best: 0,
          timer: 0, speed: 150, bonusEaten: new Set(), sound: false,
          tset: null, piece: null,
          // 彩蛋口径：单局单次消列最大值（E04）、开局历史最高分（E06）。
          maxClear: 0, priorBest: 0,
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
          // 自然周对比独立取数：失败只藏那一节，不拖垮热力图
          setWeekly(null)
          fetch(WEEK_FETCH, { headers: { 'x-dsh-workbuddy': 'dsh' }, signal: AbortSignal.timeout(60000) })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
            .then((json) => { if (!cancelled) setWeekly(json) })
            .catch(() => { if (!cancelled) setWeekly('err') })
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
        const endGame = (cause) => {
          stopTimer()
          game.over = true
          if (game.score > game.best) {
            game.best = game.score
            writeBest(game.type === 'tetris' ? TETRIS_BEST_KEY : BEST_KEY, game.best)
          }
          beep(220)
          // 彩蛋判定：cause 为 self/wall/stack；提示文案挂到结束浮层。
          setEggHints(eggsOnGameEnd({
            type: game.type, score: game.score, cause: cause ?? 'over',
            maxClear: game.maxClear ?? 0, priorBest: game.priorBest ?? 0,
          }))
          force()
        }
        const bestKeyOf = () => (game.type === 'tetris' ? TETRIS_BEST_KEY : BEST_KEY)
        const tetBlocked = (shape, r0, c0) => shape.some(([dr, dc]) => {
          const rr = r0 + dr
          const cc = c0 + dc
          // 右边界必须挡住（cc >= COLS）：漏了的话方块会一路右移出热力图，
          // 既渲染不到也永不落定，游戏假死（2026-12-15 修复）。
          return rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS || game.tset.has(cc * ROWS + rr)
        })
        const tetSpawn = () => {
          const rots = TET_ROTATIONS[Math.floor(Math.random() * TET_ROTATIONS.length)]
          const rot = Math.floor(Math.random() * rots.length)
          const shape = rots[rot]
          const h = Math.max(...shape.map((p) => p[0])) + 1
          const r0 = Math.max(0, Math.min(ROWS - h, Math.floor((ROWS - h) / 2)))
          const c0 = 0
          if (tetBlocked(shape, r0, c0)) { endGame('stack'); return }
          game.piece = { rots, rot, r: r0, c: c0 }
        }
        const tetLock = () => {
          const { rots, rot, r, c } = game.piece
          for (const [dr, dc] of rots[rot]) game.tset.add((c + dc) * ROWS + (r + dr))
          game.piece = null
          // 满列先一次性判定、再统一清除并做右落重力：老实现逐列边清边移，
          // 相邻两列同时满时，左列会被移进刚清掉的位置而不再复查，整列漏消
          // 永久卡在棋盘上（2026-12-15 修复）。
          const fullCols = []
          for (let col = 0; col < COLS; col++) {
            let full = true
            for (let row = 0; row < ROWS; row++) {
              if (!game.tset.has(col * ROWS + row)) { full = false; break }
            }
            if (full) fullCols.push(col)
          }
          if (fullCols.length === 0) return
          const clearedSet = new Set(fullCols)
          const next = new Set()
          const nextHeat = new Map()
          for (const idx of game.tset) {
            const col = Math.floor(idx / ROWS)
            const row = idx % ROWS
            if (clearedSet.has(col)) {
              // 热度方块加分：每局每块只记一次，按开局日期格（origin）记账，
              // 方块被重力移位后不重置。
              const origin = game.hset.get(idx)
              if (origin !== undefined && !game.bonusEaten.has(origin)) {
                const rec = cells[origin].rec
                if (rec !== undefined && rec.r > 0) {
                  game.bonusEaten.add(origin)
                  game.score += 2 + Math.min(5, rec.s || 1)
                }
              }
              continue
            }
            // 右落重力：每格右移的量 = 它右侧被清掉的列数。
            let shift = 0
            for (const cc of fullCols) if (cc > col) shift++
            const to = (col + shift) * ROWS + row
            next.add(to)
            if (game.hset.has(idx)) nextHeat.set(to, game.hset.get(idx))
          }
          game.tset = next
          game.hset = nextHeat
          const cleared = fullCols.length
          game.maxClear = Math.max(game.maxClear ?? 0, cleared)
          game.score += cleared * 10
          game.speed = Math.max(85, game.speed - 2 * cleared)
          beep(660)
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
          if (hitsWall || hitsSelf) { endGame(hitsSelf ? 'self' : 'wall'); return }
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
            hset: type === 'tetris' ? new Map() : null,
            maxClear: 0,
          })
          game.best = readBest(bestKeyOf())
          // 历史最高分快照：E06「新纪录」只认开局前就存在的纪录。
          game.priorBest = game.best
          setEggHints([])
          if (type === 'snake') {
            game.snake = [{ r: 3, c: 48 }, { r: 3, c: 49 }, { r: 3, c: 50 }]
            placeFood()
          } else {
            // 热度格即方块：最近 21 天（右端 3 列）当日活跃的格子开局预填成
            // 实体方块，消掉所在列吃热度分。不设窗口的话活跃用户棋盘开局
            // 就是六成满、出生点直接被卡死，所以只取最近三周（12-15 定案）。
            // 更早的热度格不进 tetris——虚格高亮被方块穿过等于没有。
            for (let i = cells.length - 1; i >= 0; i--) {
              const c = cells[i]
              if (c.col < COLS - 3) break
              if (c.future || c.rec === undefined || !(c.rec.r > 0)) continue
              const idx = c.col * ROWS + c.row
              game.tset.add(idx)
              game.hset.set(idx, idx)
            }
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
              kv('缓存命中', h('span', null, fmtNum(Math.max(0, payload.total - payload.fresh)), h('small', null, 'tok'))),
              kv('彩蛋', `${eggCollectionInfo().litCount}/${eggCollectionInfo().total} · ${eggCollectionInfo().rating}`))
            : h('div', { className: 'dsh-wb-ov-stats' },
              kv('活跃天数', `${payload.activeDays} 天`),
              kv('连续', `${payload.streak} 天`))

        /* 自然周对比：本周一至今 vs 上周同时段，按会话日志实际记录；
           Tokens 页比 token、会话页比会话数（按当天活跃会话去重），同一位置切换不跳版；
           上周同时段一条记录都没有就只说实话，不画假趋势。 */
        const WEEKDAYS_CN = ['一', '二', '三', '四', '五', '六', '日']
        const weeklyBlock = (view === 'tokens' || view === 'sessions') && weekly !== null && weekly !== 'err' && typeof weekly === 'object'
          ? (() => {
              const cur = weekly.current
              const prev = weekly.previous
              const isTokens = view === 'tokens'
              const metric = isTokens ? 't' : 's'
              const unit = isTokens ? 'tok' : '个会话'
              const fmt = isTokens ? fmtNum : (v) => String(v)
              const maxV = Math.max(1, ...cur.days.map((d) => d[metric]), ...prev.days.map((d) => d[metric]))
              const curSum = cur[metric] ?? 0
              const prevSum = prev[metric] ?? 0
              const prevHas = prevSum > 0
              const delta = prevHas ? Math.round(((curSum - prevSum) / prevSum) * 100) : null
              return h('div', { className: 'dsh-wb-ov-week' },
                h('div', { className: 'dsh-wb-ov-week-head' },
                  h('span', { className: 'dsh-wb-ov-week-title' }, '本周（周一至今）'),
                  h('span', { className: 'dsh-wb-ov-week-val' }, fmt(curSum), h('small', null, unit)),
                  delta !== null
                    ? h('span', { className: 'dsh-wb-ov-week-delta ' + (delta >= 0 ? 'up' : 'down') }, (delta >= 0 ? '↑ ' : '↓ ') + String(Math.abs(delta)) + '%')
                    : null),
                h('div', { className: 'dsh-wb-ov-week-sub' }, prevHas ? `上周同时段 ${fmt(prevSum)} ${unit}` : '上周同时段无记录'),
                h('div', { className: 'dsh-wb-ov-week-bars' },
                  cur.days.map((d, i) => {
                    const pd = prev.days[i]
                    const curH = Math.round(((d[metric] ?? 0) / maxV) * 26)
                    const prevH = pd === undefined ? 0 : Math.round(((pd[metric] ?? 0) / maxV) * 26)
                    return h('div', {
                      key: d.d,
                      className: 'dsh-wb-ov-week-col',
                      title: `${d.d} 本周 ${fmt(d[metric] ?? 0)} ${unit} · 上周同期 ${fmt(pd === undefined ? 0 : (pd[metric] ?? 0))} ${unit}`,
                    },
                      h('div', { className: 'dsh-wb-ov-week-pair' },
                        prevHas ? h('span', { className: 'dsh-wb-ov-week-bar prev', style: { height: prevH + 'px' } }) : null,
                        h('span', { className: 'dsh-wb-ov-week-bar cur', style: { height: curH + 'px' } })),
                      h('span', { className: 'dsh-wb-ov-week-day' }, WEEKDAYS_CN[i]))
                  })))
            })()
          : null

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
              if (game.tset !== null && game.tset.has(idx)) {
                // 热度格=实体方块：方块色打底（seg），亮边标记它带着热度分。
                // tetris 里没有虚格热度高亮——穿过去等于没有（12-15 定案）。
                return base + (game.hset !== null && game.hset.has(idx) ? ' seg bseg' : ' seg')
              }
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
          className: 'dsh-wb-ov' + (game.active ? ' game' : '') + (view === 'eggs' ? ' eggs' : '')
            + (weekly !== null && weekly !== 'err' && typeof weekly === 'object' ? ' has-week' : ''),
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
              h('button', { type: 'button', className: 'dsh-wb-ov-tab' + (view === 'tokens' ? ' on' : ''), onClick: () => { setView('tokens'); hidePopups() } }, 'Tokens'),
              h('button', { type: 'button', className: 'dsh-wb-ov-tab' + (view === 'eggs' ? ' on' : ''), onClick: () => { setView('eggs'); hidePopups() } }, '彩蛋')),
            h('button', { type: 'button', className: 'dsh-wb-ov-close', 'aria-label': '关闭概览', onClick: closeOverview }, CLOSE_SVG)),
          statsBlock,
          game.active ? null : weeklyBlock,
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
            view === 'eggs' && !game.active ? h(EggCollectionView) : null,
            game.active ? null : h('div', { className: 'dsh-wb-ov-months' }, months.map((m) => h('span', { key: m.col, style: { gridColumnStart: m.col + 1 } }, MONTH[m.m]))),
            h('div', { className: 'dsh-wb-ov-hint' }, game.type === 'tetris'
              ? '↑↓ 移动 · ← 旋转 · → 加速 · 空格暂停 · Esc 退出 · 亮边块=近三周活跃，消列吃分'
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
              eggHints.length > 0
                ? h('div', { className: 'dsh-wb-ov-go-eggs' }, eggHints.map((t, i) => h('div', { key: i, className: 'dsh-wb-ov-go-egg' }, t)))
                : null,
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
            onClick: () => {
              const next = !open
              setOpen(next)
              // 打开概览算一次「打开事件」：时段彩蛋（E07/E08）与连续打卡（E09）在这里判定。
              if (next) eggsOnOverviewOpen()
            },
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
    const ENHANCE_STYLES = [
      { id: '', label: '默认' },
      { id: 'concise', label: '精简' },
      { id: 'spec', label: '严谨规格' },
      { id: 'brainstorm', label: '头脑风暴' },
    ]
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
      const CARET_SVG = React.createElement('svg', {
        xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24',
        width: 10, height: 10, fill: 'none', 'aria-hidden': 'true',
        stroke: 'currentColor', strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round',
      }, React.createElement('path', { d: 'm6 9 6 6 6-6' }))
      return function WorkBuddyEnhance(props) {
        const [tick, setTick] = React.useState(0)
        const [enhancing, setEnhancing] = React.useState(false)
        const [error, setError] = React.useState(null)
        const [menuOpen, setMenuOpen] = React.useState(false)
        const backupRef = React.useRef(null)
        const abortRef = React.useRef(null)
        const wrapRef = React.useRef(null)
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
          setMenuOpen(false)
          setTick((value) => value + 1)
        }, [props.sessionId])
        // 风格菜单：点外面或 Esc 收起
        React.useEffect(() => {
          if (!menuOpen) return undefined
          const onDown = (event) => {
            if (wrapRef.current !== null && event.target instanceof Node && wrapRef.current.contains(event.target)) return
            setMenuOpen(false)
          }
          const onKey = (event) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              setMenuOpen(false)
            }
          }
          document.addEventListener('mousedown', onDown, true)
          document.addEventListener('keydown', onKey, true)
          return () => {
            document.removeEventListener('mousedown', onDown, true)
            document.removeEventListener('keydown', onKey, true)
          }
        }, [menuOpen])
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
          buddyEnhanceBegin(props.sessionId, '增强提示词中…')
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
              buddyEnhanceEnd(props.sessionId)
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
        const style = enhanceStyleChoice()
        const styleOpt = ENHANCE_STYLES.find((item) => item.id === style) ?? ENHANCE_STYLES[0]
        const mainBtn = React.createElement('button', {
          type: 'button',
          className: 'dsh-wb-enhance' + (showRevert ? ' is-revert' : '') + (error !== null ? ' is-error' : ''),
          title,
          'aria-label': title,
          disabled,
          onClick,
        }, enhancing
          ? React.createElement('span', { className: 'dsh-wb-enhance-spin', 'aria-hidden': 'true' })
          : showRevert ? REVERT_SVG : WAND_SVG)
        // 风格小菜单：fixed 定位贴着按钮上沿，避免被输入卡祖先的 overflow 裁掉
        let menuStyle
        if (menuOpen && wrapRef.current !== null) {
          const rect = wrapRef.current.getBoundingClientRect()
          menuStyle = {
            right: Math.max(8, window.innerWidth - rect.right) + 'px',
            bottom: (window.innerHeight - rect.top + 6) + 'px',
          }
        }
        const caret = React.createElement('button', {
          type: 'button',
          className: 'dsh-wb-enhance-caret',
          title: '增强风格：' + styleOpt.label,
          'aria-label': '选择增强风格（当前：' + styleOpt.label + '）',
          'aria-haspopup': 'menu',
          'aria-expanded': menuOpen ? 'true' : 'false',
          onClick: () => setMenuOpen((open) => !open),
        }, CARET_SVG)
        const menu = menuOpen
          ? React.createElement('div', {
              className: 'dsh-wb-enhance-menu',
              role: 'menu',
              'aria-label': '增强风格',
              style: menuStyle,
            }, ENHANCE_STYLES.map((item) => React.createElement('button', {
              key: item.id === '' ? 'default' : item.id,
              type: 'button',
              className: 'dsh-wb-enhance-menu-item' + (item.id === style ? ' is-on' : ''),
              role: 'menuitemradio',
              'aria-checked': item.id === style ? 'true' : 'false',
              onClick: () => {
                writeEnhanceStyle(item.id)
                setMenuOpen(false)
                setTick((value) => value + 1)
              },
            },
              React.createElement('span', null, item.label),
              React.createElement('span', { className: 'dsh-wb-enhance-menu-check', 'aria-hidden': 'true' }, '✓'),
            )))
          : null
        return React.createElement('span', { className: 'dsh-wb-enhance-wrap', ref: wrapRef }, mainBtn, caret, menu)
      }
    }

    /** 宠物联动：素材来自 Codex 原生目录 ~/.codex/pets，宿主端负责列目录、
     *  客户端按名字展示并按本机记录选中。
     *  贴图是 8 列 × 9/11 行的精灵表，静态预览取第 0 帧（idle 第一格）。 */
    const PET_API = '/dsh-familiars/pet/state'
    const PET_SWITCH_KEY = 'dsh-workbuddy-theme:pet'
    const PET_ID_KEY = 'dsh-workbuddy-theme:pet-id'
    // 立牌常驻：关=只在新会话 hero 显示（现状），开=所有对话页输入卡右上角都显示。
    const PERCH_ALWAYS_KEY = 'dsh-familiars:perch-always'
    // 桌面宠物窗的独立形象；没单独选过时留空，跟随「宠物联动」那只。
    const DESKPET_ID_KEY = 'dsh-workbuddy-theme:deskpet-pet-id'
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
    /** 立牌常驻开关：默认关（只在新会话显示）；开时按属性放宽 CSS 门控。 */
    function perchAlwaysEnabled() {
      try { return localStorage.getItem(PERCH_ALWAYS_KEY) === '1' } catch { return false }
    }
    function writePerchAlways(on) {
      try {
        if (on) localStorage.setItem(PERCH_ALWAYS_KEY, '1')
        else localStorage.removeItem(PERCH_ALWAYS_KEY)
      } catch { /* 隐私模式写不了，忽略 */ }
      applyPerchAlwaysGate()
    }
    function applyPerchAlwaysGate() {
      document.documentElement.setAttribute('data-dsh-wb-perch-always', perchAlwaysEnabled() ? 'on' : 'off')
    }

    function petById(info, id) {
      if (!info || !Array.isArray(info.pets)) return null
      const pet = typeof id === 'string' ? info.pets.find((item) => item.id === id) : null
      if (!pet || typeof pet.url !== 'string' || pet.url === '') return null
      const out = {
        id: pet.id,
        name: pet.name || pet.id,
        url: pet.url,
        version: Number(pet.version) || 1,
      }
      // v3 动作包：帧规格与动作表一并透传给立牌/桌宠窗渲染层。
      if (out.version >= 3 && pet.frame && typeof pet.actions === 'object' && pet.actions !== null) {
        out.frame = pet.frame
        out.cols = Number(pet.cols) || 8
        out.fps = Number(pet.fps) || 12
        out.actions = pet.actions
      }
      return out
    }
    function selectedPet(info) {
      if (!info || !Array.isArray(info.pets) || info.pets.length === 0) return null
      let id = null
      try { id = localStorage.getItem(PET_ID_KEY) } catch { id = null }
      return petById(info, id) || petById(info, info.pets[0].id)
    }
    /** 桌宠专用形象：单独记一个 id；没单独选过就跟随「宠物联动」那只。 */
    function deskPetId() {
      try { return localStorage.getItem(DESKPET_ID_KEY) || '' } catch { return '' }
    }
    function writeDeskPetId(id) {
      try { localStorage.setItem(DESKPET_ID_KEY, id) } catch { /* 隐私模式写不了，忽略 */ }
    }
    function deskSelectedPet(info) {
      const id = deskPetId()
      if (id !== '') {
        const pet = petById(info, id)
        if (pet !== null) return pet
      }
      return selectedPet(info)
    }
    /** v3 动作文件的完整地址；动作缺失时回退 idle，再缺退回 null（调用方判空）。 */
    function petActionUrl(pet, name) {
      if (!pet || pet.version < 3 || !pet.actions) return null
      const action = pet.actions[name] || pet.actions.idle
      if (!action || typeof action.file !== 'string') return null
      return pet.url + '/' + action.file
    }
    function petFrameStyle(pet, width) {
      // v3 动作包：静态预览取 idle 表首帧，帧是横格，高宽比按清单帧规格算。
      // 高度必须一起改：容器（立牌 78px / 缩略图 33px）是按 Codex 192:208 写死的，
      // 帧高宽比不同又不盖高度时，底部会露出下一行帧的顶部（角色上身）。
      if (pet && pet.version >= 3 && pet.frame && pet.actions && pet.actions.idle) {
        const idle = petActionUrl(pet, 'idle')
        if (idle === null) return {}
        const cols = pet.cols || 8
        const idleRows = Math.ceil((pet.actions.idle.frames || cols) / cols)
        const cell = width * pet.frame.h / pet.frame.w
        return {
          height: cell.toFixed(2) + 'px',
          backgroundImage: 'url("' + idle + '")',
          backgroundSize: (width * cols) + 'px ' + (cell * idleRows) + 'px',
          backgroundPosition: '0 0',
        }
      }
      const rows = pet.version >= 2 ? 11 : 9
      const cell = width * 208 / 192
      return {
        backgroundImage: 'url("' + pet.url + '")',
        backgroundSize: (width * 8) + 'px ' + (cell * rows) + 'px',
        backgroundPosition: '0 0',
      }
    }

    /** v3 立牌跳跃：hop 表跨多行，CSS 单行 steps 走不了，用 83ms 间隔步进
     *  36 帧（3 秒）后还原 idle 首帧。播放中重进直接忽略，避免叠定时器。 */
    function hopV3Perch(perch, pet) {
      if (!pet || pet.version < 3 || !pet.frame || !pet.actions) return false
      const hop = pet.actions.hop
      if (!hop) return false
      if (perch.dataset.v3hop === '1') return true
      perch.dataset.v3hop = '1'
      const width = 72
      const cols = pet.cols || 8
      const cellH = width * pet.frame.h / pet.frame.w
      const frames = Math.min(hop.frames, 36)
      const idleUrl = petActionUrl(pet, 'idle')
      const idleRows = Math.ceil(pet.actions.idle.frames / cols)
      perch.style.backgroundImage = 'url("' + petActionUrl(pet, 'hop') + '")'
      perch.style.backgroundSize = (width * cols) + 'px ' + (cellH * Math.ceil(hop.frames / cols)) + 'px'
      let i = 0
      const timer = setInterval(() => {
        if (i >= frames || !document.contains(perch)) {
          clearInterval(timer)
          if (document.contains(perch)) {
            delete perch.dataset.v3hop
            perch.style.backgroundImage = 'url("' + idleUrl + '")'
            perch.style.backgroundSize = (width * cols) + 'px ' + (cellH * idleRows) + 'px'
            perch.style.backgroundPosition = '0 0'
          }
          return
        }
        perch.style.backgroundPosition = (-(i % cols) * width) + 'px ' + (-Math.floor(i / cols) * cellH) + 'px'
        i += 1
      }, 83)
      return true
    }

    /** 宠物点击：打开设置弹窗并切到「Buddy 陪伴精灵」分区。
     *  宿主没有把设置开关暴露成服务（只有 settings.launcher 的 owner prop），
     *  所以走用户同款路径：侧栏底部账号菜单 →「设置」→ 本插件导航行。
     *  没装账号入口时，设置壳会自己渲染一个 aria-haspopup="dialog" 的按钮。
     *  弹窗已打开时只切分区，不再重复点入口。 */
    const FAMILIARS_SECTION_LABELS = ['Buddy 陪伴精灵', 'Familiars']
    const SETTINGS_MENU_LABELS = ['设置', 'Settings', '設定', 'Configuración', 'Paramètres', 'Einstellungen', 'Настройки', 'Configurações']

    function findSettingsPanel() {
      return document.querySelector('[data-shortcut-modal="settings"]')
    }

    function selectFamiliarsSection(panel) {
      for (const row of panel.querySelectorAll('nav button')) {
        const raw = row.textContent + ' ' + (row.getAttribute('aria-label') || '') + ' ' + (row.getAttribute('title') || '')
        const text = raw.replace(/\s+/g, ' ').trim()
        /* 设置分组的注册名已经改成「Buddy 陪伴精灵」，旧版判断还写死 Familiars，
           点立牌打开设置后会停在默认分组，找不到自己那一页。两个名字都认。 */
        if (!FAMILIARS_SECTION_LABELS.some((label) => text.includes(label)) && !text.includes('陪伴精灵')) continue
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

    /** 等设置弹窗挂出后切到本分区；React 提交发生在点击后，轮询若干帧。
     *  弹窗壳先挂出、右侧导航按钮晚一帧时也要继续等，不能看到壳就停。 */
    function waitForSettingsPanel() {
      let tries = 0
      const tick = () => {
        const panel = findSettingsPanel()
        if (panel !== null && selectFamiliarsSection(panel)) return
        if (++tries < 30) setTimeout(tick, 16)
      }
      setTimeout(tick, 16)
    }

    function openFamiliarsSettings() {
      const open = findSettingsPanel()
      if (open !== null) {
        if (selectFamiliarsSection(open)) return
        waitForSettingsPanel()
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
     *  图集宠物给 .dsh-wb-perch 加 is-hop 类播第 5 行跳跃帧（animationend 自摘）；
     *  v3 动作包走 hopV3Perch 的 JS 步进。新会话首屏之后 perch 会随 hero 卸载，届时空转。 */
    function installPetHooks() {
      const onClick = (event) => {
        const target = event.target instanceof Element ? event.target : null
        if (target === null || target.closest('[class*="GRgSLq_primary"]') === null) return
        if (!petEnabled()) return
        const perch = document.querySelector('.dsh-wb-perch')
        if (perch === null) return
        // v3 动作包走 JS 步进；图集宠物维持 CSS is-hop。
        petInfo().then((info) => {
          const pet = selectedPet(info)
          if (pet !== null && pet.version >= 3 && hopV3Perch(perch, pet)) return
          cssHop(perch)
        }).catch(() => cssHop(perch))
      }
      const cssHop = (perch) => {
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

    /** 对话内联可视化：默认关。把消息里的结构化数据直接渲染成图表，嵌在回答里。
     *  两种数据源，全程纯前端、零网络请求、零额外模型调用：
     *    1) dsh-viz 围栏块：```dsh-viz + JSON（type/title/labels/values 或 series）；
     *    2) markdown 表格：第一列当标签，其余数值列当系列，默认柱状图。
     *  解析失败就保持原样、绝不吞内容；关掉开关时撤掉图表、还原被藏起的原文。
     *  与 15-search 同构：MutationObserver 负责 React 重渲染后的补挂，注入节点
     *  自身带标记且扫描幂等，不会自触发成死循环。 */
    /** 一键复制用的系统提示词规则：粘进 DSH 系统提示词后模型才会稳定吐 dsh-viz 块。 */
    const VIZ_PROMPT_RULE = [
      '## 数据可视化输出规则',
      '',
      '当回答中包含可量化的数据（对比、趋势、占比、时间序列）且适合用图表表达时，在文字说明之外输出一个或多个 `dsh-viz` 代码块。渲染由客户端完成，你只需输出约定的 JSON。',
      '',
      '语法（严格照此，别写成别的代码块语言）：',
      '',
      '```dsh-viz',
      '{"type":"bar","title":"季度营收","labels":["Q1","Q2","Q3","Q4"],"values":[120,156,138,180]}',
      '```',
      '',
      '字段规则：',
      '- `type`：只能是 `bar`（柱状）、`line`（折线）、`pie`（饼图）三者之一。',
      '- `title`：可选，一句短标题。',
      '- `labels`：字符串数组，横坐标/类别名，最多 24 项。',
      '- `values`：与 labels 等长的数字数组（单系列时用这个）。',
      '- 多系列对比时用 `series` 代替 `values`：`"series":[{"name":"甲","values":[...]},{"name":"乙","values":[...]}]`，最多 6 个系列。',
      '- 块内只输出纯 JSON，不要注释、不要 markdown 表格、不要额外文字。',
      '',
      '示例 —— 折线图（看趋势）：',
      '```dsh-viz',
      '{"type":"line","title":"月度活跃","labels":["1月","2月","3月"],"values":[820,1150,1430]}',
      '```',
      '',
      '示例 —— 饼图（看占比）：',
      '```dsh-viz',
      '{"type":"pie","title":"渠道占比","labels":["搜索","直达","外链"],"values":[45,30,25]}',
      '```',
      '',
      '示例 —— 多系列：',
      '```dsh-viz',
      '{"type":"bar","title":"两年对比","labels":["Q1","Q2","Q3","Q4"],"series":[{"name":"2024","values":[120,156,138,180]},{"name":"2025","values":[150,178,165,210]}]}',
      '```',
      '',
      '没有适合可视化的数据时，不要输出 dsh-viz 块，正常用文字 / 表格回答即可。',
    ].join('\n')

    /** 复制提示词：Electron 下 clipboard API 可用；不可用时回退 execCommand。 */
    function copyVizPrompt() {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        return navigator.clipboard.writeText(VIZ_PROMPT_RULE)
      }
      const ta = document.createElement('textarea')
      ta.value = VIZ_PROMPT_RULE
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try { document.execCommand('copy') } catch { /* 复制失败由调用方提示 */ }
      ta.remove()
      return Promise.resolve()
    }

    const VIZ_KEY = 'dsh-familiars:inline-viz'
    const vizListeners = new Set()
    /** 源节点 → 注入的图表节点；热重载/关开关时据此整对回收。 */
    const vizMap = new Map()
    /** 待稳定源：源节点 → 上次签名。签名连续两次一致才注入图表。
     *  与 table-tools 同构：流式渲染期间源节点反复重建/内容持续变化，
     *  此时碰 DOM 会触发宿主「消息区 DOM 变动即滚到底」，正在看的位置被拉走。 */
    const vizPending = new Map()
    let vizObserver = null
    let vizTimer = 0

    function vizEnabled() {
      try { return localStorage.getItem(VIZ_KEY) === '1' } catch { return false }
    }
    function writeViz(on) {
      try { localStorage.setItem(VIZ_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyVizGate()
      for (const fn of vizListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
    /** html 门控属性 + 生效/回收；pets 总开关关闭时一并撤掉。 */
    function applyVizGate() {
      const on = petsEnabled() && vizEnabled()
      document.documentElement.setAttribute('data-dsh-wb-viz', on ? 'on' : 'off')
      if (!on) vizDeactivate()
      else vizSchedule()
    }

    function vizSchedule() {
      if (vizTimer !== 0) return
      vizTimer = setTimeout(() => { vizTimer = 0; vizScan() }, 180)
    }

    /** 撤掉全部注入图表，还原被藏起的源节点，清掉失败标记。 */
    function vizDeactivate() {
      vizPreserveScroll(() => {
        for (const [src, chart] of vizMap) {
          if (chart.parentNode !== null) chart.remove()
          src.classList.remove('dsh-wb-viz-src-hidden')
          src.removeAttribute('data-dsh-wb-viz-skip')
          src.removeAttribute('data-dsh-wb-viz-owned')
        }
      })
      vizMap.clear()
      vizPending.clear()
    }

    /** 消息滚动容器：DSH 在消息区 DOM 变动时会自动滚到底。装/拆图表前记下
     *  scrollTop，变动后原样写回，抵消这次自动滚动，用户正在看的位置不跳。 */
    function vizPreserveScroll(mutate) {
      const scrollers = Array.from(document.querySelectorAll('[data-conversation-scroll]'))
      const tops = scrollers.map((el) => el.scrollTop)
      mutate()
      scrollers.forEach((el, i) => { if (el.isConnected) el.scrollTop = tops[i] })
    }

    /** 源签名：类型 + 行数 + 各行文本。流式输出期间持续变化。 */
    function vizSignature(item) {
      if (item.kind === 'fence') {
        const code = item.node.querySelector('code')
        return 'f|' + String((code ? code.textContent : item.node.textContent) || '')
      }
      const table = item.node
      let s = 't|' + String(table.rows ? table.rows.length : 0)
      if (table.rows) for (const row of table.rows) s += '|' + String(row.textContent || '')
      return s
    }

    function vizInMessage(el) {
      return el !== null && typeof el.closest === 'function'
        && el.closest('[data-message-bubble],[class*="_markdown"]') !== null
    }

    /** 收集待处理源节点：dsh-viz 代码块取 pre，表格取 table；限定在消息正文里。
     *  代码块不依赖 language class——DSH 的 markdown 渲染器对 dsh-viz 这类自定义
     *  语言标记通常不打 class。改为按内容识别：文本里同时出现 labels 与
     *  values/series 才当候选，交给 vizParseSpec 严格解析，避免误伤普通代码块。 */
    function vizSources() {
      const out = []
      for (const code of document.querySelectorAll('pre code, pre > code')) {
        if (!vizInMessage(code)) continue
        if (code.closest('.dsh-wb-viz') !== null) continue
        const pre = code.parentElement
        if (pre === null) continue
        const text = code.textContent
        if (typeof text !== 'string' || text.indexOf('labels') < 0
          || (text.indexOf('values') < 0 && text.indexOf('series') < 0)) continue
        out.push({ node: pre, kind: 'fence', parse: () => vizParseSpec(text) })
      }
      for (const table of document.querySelectorAll('table')) {
        if (!vizInMessage(table)) continue
        if (table.closest('.dsh-wb-viz') !== null) continue
        out.push({ node: table, kind: 'table', parse: () => vizParseTable(table) })
      }
      return out
    }

    function vizScan() {
      if (document.documentElement.getAttribute('data-dsh-wb-viz') !== 'on') return
      const sources = vizSources()
      const live = new Set()
      for (const item of sources) {
        const src = item.node
        live.add(src)
        if (src.getAttribute('data-dsh-wb-viz-skip') === '1') continue
        const chart = vizMap.get(src)
        // 图表还在原位就跳过；React 重渲染冲掉后重建（幂等，不产生新变更）。
        if (chart !== undefined && chart.isConnected && chart.previousElementSibling === src) {
          vizPending.delete(src)
          continue
        }
        // 稳定判定：签名连续两次一致才动手。流式输出期间表格/代码块内容一直变，
        // 这里会一直跳过，既避免反复装拆触发宿主自动滚动，也不破坏正在渲染的内容。
        const sig = vizSignature(item)
        if (vizPending.get(src) !== sig) {
          vizPending.set(src, sig)
          continue
        }
        vizPending.delete(src)
        const spec = item.parse()
        if (spec === null) {
          src.setAttribute('data-dsh-wb-viz-skip', '1')
          continue
        }
        vizPreserveScroll(() => {
          if (chart !== undefined && chart.parentNode !== null) chart.remove()
          const built = vizBuild(spec)
          src.insertAdjacentElement('afterend', built)
          src.classList.add('dsh-wb-viz-src-hidden')
          // 与表格增强互斥：viz 优先，撤掉表格前可能残留的工具栏并打标。
          if (item.kind === 'table') {
            const prev = src.previousElementSibling
            if (prev !== null && prev.classList.contains('dsh-wb-tt-bar')) prev.remove()
            src.setAttribute('data-dsh-wb-viz-owned', '1')
          }
          vizMap.set(src, built)
        })
      }
      // 源节点被 React 换掉/移走：回收对应图表。
      for (const [src, chart] of vizMap) {
        if (live.has(src)) continue
        vizPreserveScroll(() => {
          if (chart.parentNode !== null) chart.remove()
          src.classList.remove('dsh-wb-viz-src-hidden')
          src.removeAttribute('data-dsh-wb-viz-owned')
        })
        vizMap.delete(src)
      }
      // 清掉已消失源的待判定快照，避免 Map 泄漏。
      for (const src of vizPending.keys()) if (!live.has(src)) vizPending.delete(src)
      // 还有未稳定的源：主动安排下一轮复查。防抖 scan 靠 mutation 触发，
      // 流一旦停下就不再有 mutation，不主动推进的话图表会永远装不上。
      if (vizPending.size > 0) vizSchedule()
    }

    function installVizObserver() {
      if (typeof MutationObserver === 'function') {
        vizObserver = new MutationObserver(() => vizSchedule())
        vizObserver.observe(document.body, { childList: true, subtree: true, characterData: true })
      }
      vizSchedule()
      return () => {
        if (vizObserver !== null) { vizObserver.disconnect(); vizObserver = null }
        if (vizTimer !== 0) { clearTimeout(vizTimer); vizTimer = 0 }
        vizDeactivate()
      }
    }

    /* ---- 数据解析 ---- */

    const vizFmt = (n) => {
      if (!Number.isFinite(n)) return String(n)
      const abs = Math.abs(n)
      const short = (v) => v >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10)
      if (abs >= 1e9) return short(n / 1e9) + 'B'
      if (abs >= 1e6) return short(n / 1e6) + 'M'
      if (abs >= 1e3) return short(n / 1e3) + 'K'
      return short(n)
    }
    const vizNum = (v) => {
      if (typeof v === 'number') return Number.isFinite(v) ? v : null
      if (typeof v !== 'string') return null
      const t = v.trim().replace(/,/g, '')
      if (t === '') return null
      const n = Number(t)
      return Number.isFinite(n) ? n : null
    }

    /** dsh-viz JSON → 规范结构；脏数据一律返回 null，保持原文。 */
    function vizParseSpec(text) {
      let s = String(text).trim()
      // 容忍围栏残留与前后杂文字：截取第一个 { … 最后一个 } 之间的 JSON。
      const open = s.indexOf('{')
      const close = s.lastIndexOf('}')
      if (open >= 0 && close > open) s = s.slice(open, close + 1)
      let raw
      try { raw = JSON.parse(s) } catch { return null }
      if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return null
      const type = raw.type === 'line' || raw.type === 'pie' ? raw.type : 'bar'
      const title = typeof raw.title === 'string' ? raw.title.slice(0, 60) : ''
      if (!Array.isArray(raw.labels)) return null
      const labels = raw.labels.slice(0, 24).map((x) => String(x).slice(0, 16))
      if (labels.length === 0) return null
      let series = []
      if (Array.isArray(raw.series)) {
        series = raw.series.slice(0, 6).map((s) => ({
          name: s && typeof s.name === 'string' ? s.name.slice(0, 20) : '',
          values: Array.isArray(s?.values) ? s.values.slice(0, labels.length).map((v) => vizNum(v)) : [],
        }))
      } else if (Array.isArray(raw.values)) {
        series = [{ name: '', values: raw.values.slice(0, labels.length).map((v) => vizNum(v)) }]
      }
      series = series.filter((s) => s.values.length === labels.length && s.values.some((v) => v !== null))
      if (series.length === 0) return null
      return { type, title, labels, series: series.map((s) => ({ name: s.name, values: s.values.map((v) => v ?? 0) })) }
    }

    /** markdown 表格 → 柱状图；第一列标签，其余列只要有一格是数字就当系列。 */
    function vizParseTable(table) {
      const rows = Array.from(table.querySelectorAll('tr'))
      if (rows.length < 2) return null
      const cells = (tr) => Array.from(tr.children).map((c) => (c.textContent ?? '').trim())
      const head = cells(rows[0])
      if (head.length < 2) return null
      const body = rows.slice(1).slice(0, 24).map(cells).filter((r) => r.length >= 2)
      if (body.length === 0) return null
      const labels = body.map((r) => r[0].slice(0, 16))
      const series = []
      for (let c = 1; c < head.length && series.length < 6; c++) {
        const vals = body.map((r) => vizNum(r[c] ?? ''))
        if (vals.some((v) => v !== null)) {
          series.push({ name: head[c].slice(0, 20), values: vals.map((v) => v ?? 0) })
        }
      }
      if (series.length === 0) return null
      return { type: 'bar', title: '', labels, series }
    }

    /* ---- SVG 渲染 ---- */

    function vizNode(tag, attrs, text) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
      if (attrs) for (const key in attrs) el.setAttribute(key, String(attrs[key]))
      if (text !== undefined) el.textContent = text
      return el
    }

    function vizBuild(spec) {
      const wrap = document.createElement('div')
      wrap.className = 'dsh-wb-viz'
      const head = document.createElement('div')
      head.className = 'dsh-wb-viz-head'
      if (spec.title !== '') {
        const t = document.createElement('span')
        t.className = 'dsh-wb-viz-title'
        t.textContent = spec.title
        head.appendChild(t)
      }
      const legend = document.createElement('span')
      legend.className = 'dsh-wb-viz-legend'
      spec.series.forEach((s, i) => {
        if (spec.series.length === 1 && s.name === '') return
        const item = document.createElement('span')
        item.className = 'dsh-wb-viz-legend-item'
        const dot = document.createElement('i')
        dot.className = 'dsh-wb-viz-dot'
        dot.style.background = 'var(--wb-viz-c' + ((i % 5) + 1) + ')'
        item.append(dot, document.createTextNode(s.name === '' ? '系列 ' + (i + 1) : s.name))
        legend.appendChild(item)
      })
      if (legend.childElementCount > 0) head.appendChild(legend)
      if (head.childElementCount > 0) wrap.appendChild(head)

      const W = 640
      const H = spec.type === 'pie' ? 260 : 280
      const svg = vizNode('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'dsh-wb-viz-svg', role: 'img', 'aria-label': '内联图表' })
      if (spec.type === 'pie') vizPie(svg, spec, W, H)
      else vizCartesian(svg, spec, W, H)
      wrap.appendChild(svg)
      return wrap
    }

    function vizCartesian(svg, spec, W, H) {
      const padL = 46
      const padR = 14
      const padT = 14
      const padB = 34
      const pw = W - padL - padR
      const ph = H - padT - padB
      const all = []
      for (const s of spec.series) for (const v of s.values) all.push(v)
      let max = Math.max.apply(null, all.concat([0]))
      let min = Math.min.apply(null, all.concat([0]))
      if (max === min) max = min + 1
      const head = (max - min) * 0.1
      max += head
      if (min < 0) min -= head
      const yOf = (v) => padT + ph - (v - min) / (max - min) * ph
      const base = yOf(0)

      // 网格线与刻度
      for (let k = 0; k <= 4; k++) {
        const val = min + (max - min) * k / 4
        const y = yOf(val)
        svg.appendChild(vizNode('line', { x1: padL, y1: y, x2: padL + pw, y2: y, class: 'dsh-wb-viz-grid' }))
        svg.appendChild(vizNode('text', { x: padL - 8, y: y + 4, class: 'dsh-wb-viz-axis', 'text-anchor': 'end' }, vizFmt(val)))
      }
      svg.appendChild(vizNode('line', { x1: padL, y1: base, x2: padL + pw, y2: base, class: 'dsh-wb-viz-base' }))
      const n = spec.labels.length
      const slot = pw / n
      // X 轴标签：挤则隔位显示
      const every = Math.max(1, Math.ceil(n / 12))
      for (let i = 0; i < n; i++) {
        if (i % every !== 0) continue
        const x = padL + slot * (i + 0.5)
        svg.appendChild(vizNode('text', { x, y: H - 10, class: 'dsh-wb-viz-axis', 'text-anchor': 'middle' }, spec.labels[i]))
      }

      if (spec.type === 'line') {
        spec.series.forEach((s, si) => {
          const pts = s.values.map((v, i) => (padL + slot * (i + 0.5)) + ',' + yOf(v))
          svg.appendChild(vizNode('polyline', {
            points: pts.join(' '), fill: 'none', stroke: 'var(--wb-viz-c' + ((si % 5) + 1) + ')',
            'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round',
          }))
          s.values.forEach((v, i) => {
            svg.appendChild(vizNode('circle', {
              cx: padL + slot * (i + 0.5), cy: yOf(v), r: 2.5,
              fill: 'var(--wb-viz-c' + ((si % 5) + 1) + ')',
            }))
          })
        })
      } else {
        const m = spec.series.length
        const bw = Math.max(2, Math.min(28, slot * 0.72 / m))
        spec.series.forEach((s, si) => {
          s.values.forEach((v, i) => {
            const x = padL + slot * (i + 0.5) - (bw * m) / 2 + si * bw
            const y = yOf(v)
            svg.appendChild(vizNode('rect', {
              x, y: Math.min(y, base), width: Math.max(1, bw - 1), height: Math.max(1, Math.abs(base - y)), rx: 2,
              fill: 'var(--wb-viz-c' + ((si % 5) + 1) + ')',
            }))
          })
        })
      }
    }

    function vizPie(svg, spec, W, H) {
      const cx = W / 2
      const cy = H / 2 - 6
      const r = Math.min(W, H) / 2 - 34
      const vals = spec.series[0].values
      const total = vals.reduce((a, b) => a + Math.max(0, b), 0)
      if (total <= 0) return
      let start = -Math.PI / 2
      vals.forEach((v, i) => {
        const frac = Math.max(0, v) / total
        if (frac <= 0) return
        const end = start + frac * Math.PI * 2
        const x1 = cx + r * Math.cos(start)
        const y1 = cy + r * Math.sin(start)
        const x2 = cx + r * Math.cos(end)
        const y2 = cy + r * Math.sin(end)
        const large = frac > 0.5 ? 1 : 0
        const d = 'M ' + cx + ' ' + cy + ' L ' + x1 + ' ' + y1
          + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2 + ' ' + y2 + ' Z'
        svg.appendChild(vizNode('path', { d, fill: 'var(--wb-viz-c' + ((i % 5) + 1) + ')', stroke: 'var(--wb-viz-pie-gap)', 'stroke-width': 1.5 }))
        start = end
      })
      // 扇区标签（占比够大才标，避免糊成一团）
      start = -Math.PI / 2
      vals.forEach((v) => {
        const frac = Math.max(0, v) / total
        if (frac >= 0.06) {
          const mid = start + frac * Math.PI
          const lx = cx + r * 0.62 * Math.cos(mid)
          const ly = cy + r * 0.62 * Math.sin(mid)
          svg.appendChild(vizNode('text', { x: lx, y: ly + 4, class: 'dsh-wb-viz-pie-label', 'text-anchor': 'middle' }, Math.round(frac * 100) + '%'))
        }
        start += frac * Math.PI * 2
      })
    }

    /** 表格增强：默认关。给消息区 markdown 表格加表头排序 / 文本筛选 / 导出 CSV。
     *  工具栏插在表格前，点表头列排序（数值列按数值、其余按中文拼音），再点反向。
     *  与内联可视化互斥：被图表接管的表格不注入工具栏，两者不会同时改一张表。
     *  排序/筛选是用户交互状态，observer 只管工具栏在不在，不重置行序。
     *  关开关时移除工具栏、恢复原始行序与可见性。 */
    const TT_KEY = 'dsh-familiars:table-tools'
    const ttListeners = new Set()
    /** table → 工具栏与初始状态的快照；热重载/关开关时整对回收。 */
    const ttMap = new Map()
    /** 待稳定表格：table → 上次签名。签名连续两次一致才认定表格渲染完毕。 */
    const ttPending = new Map()
    let ttObserver = null
    let ttTimer = 0

    function ttEnabled() {
      try { return localStorage.getItem(TT_KEY) === '1' } catch { return false }
    }
    function writeTableTools(on) {
      try { localStorage.setItem(TT_KEY, on ? '1' : '0') } catch { /* 隐私模式忽略 */ }
      applyTableToolsGate()
      for (const fn of ttListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
    function applyTableToolsGate() {
      const on = petsEnabled() && ttEnabled()
      document.documentElement.setAttribute('data-dsh-wb-tabletools', on ? 'on' : 'off')
      if (!on) ttDeactivate()
      else ttSchedule()
    }
    function ttSchedule() {
      if (ttTimer !== 0) return
      ttTimer = setTimeout(() => { ttTimer = 0; ttScan() }, 180)
    }

    /** 拆出表头行、数据行、数据行父节点；空表 / 无表头返回 null。 */
    function ttParts(table) {
      const headRow = (table.tHead && table.tHead.rows[0]) || table.rows[0]
      if (!headRow || headRow.cells.length === 0) return null
      const dataRows = []
      for (const tr of table.rows) if (tr !== headRow) dataRows.push(tr)
      if (dataRows.length === 0) return null
      return {
        headCells: Array.from(headRow.cells),
        rows: dataRows,
        bodyParent: dataRows[0].parentElement,
      }
    }

    function ttRemoveOne(table, rec) {
      if (rec.bar.parentNode !== null) rec.bar.remove()
      for (const row of rec.rows) {
        row.style.display = ''
        if (rec.bodyParent !== null) rec.bodyParent.appendChild(row)
      }
      rec.headCells.forEach((c) => c.classList.remove('dsh-wb-tt-sortable', 'dsh-wb-tt-asc', 'dsh-wb-tt-desc'))
      table.removeAttribute('data-dsh-wb-tt-owned')
    }

    function ttDeactivate() {
      for (const [table, rec] of ttMap) ttRemoveOne(table, rec)
      ttMap.clear()
      ttPending.clear()
    }

    /** 消息滚动容器：DSH 会在消息区 DOM 变动时自动滚到底。装工具栏前记下
     *  scrollTop，变动后原样写回，抵消这次自动滚动，用户正在看的位置不跳。 */
    function ttPreserveScroll(mutate) {
      const scrollers = Array.from(document.querySelectorAll('[data-conversation-scroll]'))
      const tops = scrollers.map((el) => el.scrollTop)
      mutate()
      scrollers.forEach((el, i) => { if (el.isConnected) el.scrollTop = tops[i] })
    }

    /** 表格签名：行数 + 表头 + 全部单元格文本。流式渲染期间会持续变化。 */
    function ttSignature(table) {
      let s = String(table.rows.length)
      for (const row of table.rows) s += '|' + String(row.textContent || '')
      return s
    }

    /** 清掉表格前紧邻的残留工具栏（含叠了好几层的情况）。 */
    function ttSweepAdjacentBars(table) {
      let prev = table.previousElementSibling
      while (prev !== null && prev.classList !== undefined && prev.classList.contains('dsh-wb-tt-bar')) {
        const up = prev.previousElementSibling
        prev.remove()
        prev = up
      }
    }

    /** 全局清孤儿工具栏：React 重建表格节点时，原生插入的 bar 不在 React
     *  管辖内会遗留下来。判据很简单——bar 后面紧跟的不再是表格就是孤儿。 */
    function ttSweepOrphans() {
      for (const bar of Array.from(document.querySelectorAll('.dsh-wb-tt-bar'))) {
        const next = bar.nextElementSibling
        if (next === null || next.tagName !== 'TABLE'
          || next.getAttribute('data-dsh-wb-viz-owned') === '1') bar.remove()
      }
    }

    function ttScan() {
      if (document.documentElement.getAttribute('data-dsh-wb-tabletools') !== 'on') return
      // 先清孤儿，再扫描；清孤儿本身也是 DOM 变动，一并保护滚动位置。
      ttPreserveScroll(() => ttSweepOrphans())
      const live = new Set()
      for (const table of document.querySelectorAll('table')) {
        if (!vizInMessage(table)) continue
        if (table.closest('.dsh-wb-viz') !== null) continue
        // 已被内联图表接管：让路，避免同一张表被两处改动。
        if (table.getAttribute('data-dsh-wb-viz-owned') === '1') continue
        live.add(table)
        const parts = ttParts(table)
        if (parts === null) continue
        // 稳定判定：签名连续两次一致才动手。流式输出期间表格内容一直变，
        // 这里会一直跳过，既避免反复装拆触发宿主自动滚动，也不破坏正在渲染的表格。
        const sig = ttSignature(table)
        if (ttPending.get(table) !== sig) {
          ttPending.set(table, sig)
          continue
        }
        ttPending.delete(table)
        const existing = ttMap.get(table)
        if (existing !== undefined && table.previousElementSibling === existing.bar) continue
        ttPreserveScroll(() => {
          ttSweepAdjacentBars(table)
          if (existing !== undefined) ttRemoveOne(table, existing)
          ttMap.set(table, ttBuild(table, parts))
        })
      }
      for (const [table, rec] of ttMap) {
        if (live.has(table)) continue
        ttPending.delete(table)
        ttPreserveScroll(() => ttRemoveOne(table, rec))
        ttMap.delete(table)
      }
      // 清掉已消失表格的待判定快照，避免 Map 泄漏。
      for (const table of ttPending.keys()) if (!live.has(table)) ttPending.delete(table)
      // 还有未稳定的表格：主动安排下一轮复查。防抖 scan 靠 mutation 触发，
      // 而流一旦停下来就不再有 mutation，不主动推进的话工具栏会永远装不上。
      if (ttPending.size > 0) ttSchedule()
    }

    function ttBuild(table, parts) {
      const rec = {
        bar: null, input: null, countEl: null,
        headCells: parts.headCells, rows: parts.rows.slice(), bodyParent: parts.bodyParent,
        sortCol: -1, sortDir: 1,
      }
      const bar = document.createElement('div')
      bar.className = 'dsh-wb-tt-bar'
      const input = document.createElement('input')
      input.className = 'dsh-wb-tt-input'
      input.type = 'text'
      input.placeholder = '筛选行…'
      input.spellcheck = false
      const count = document.createElement('span')
      count.className = 'dsh-wb-tt-count'
      count.textContent = rec.rows.length + ' 行'
      const exportBtn = document.createElement('button')
      exportBtn.type = 'button'
      exportBtn.className = 'dsh-wb-tt-btn'
      exportBtn.textContent = '导出 CSV'
      const resetBtn = document.createElement('button')
      resetBtn.type = 'button'
      resetBtn.className = 'dsh-wb-tt-btn'
      resetBtn.textContent = '重置'
      bar.append(input, count, exportBtn, resetBtn)
      rec.bar = bar
      rec.input = input
      rec.countEl = count

      let filterTimer = 0
      input.addEventListener('input', () => {
        if (filterTimer !== 0) clearTimeout(filterTimer)
        filterTimer = setTimeout(() => {
          filterTimer = 0
          ttApplyFilter(rec, input.value)
        }, 120)
      })
      exportBtn.addEventListener('click', () => ttExportCsv(rec))
      resetBtn.addEventListener('click', () => ttReset(rec))
      rec.headCells.forEach((cell, idx) => {
        cell.classList.add('dsh-wb-tt-sortable')
        cell.title = '点击排序'
        cell.addEventListener('click', (event) => {
          event.preventDefault()
          event.stopPropagation()
          ttSort(rec, idx)
        })
      })

      table.setAttribute('data-dsh-wb-tt-owned', '1')
      table.insertAdjacentElement('beforebegin', bar)
      return rec
    }

    function ttApplyFilter(rec, query) {
      const q = String(query).trim().toLowerCase()
      let shown = 0
      for (const row of rec.rows) {
        const hit = q === '' || String(row.textContent || '').toLowerCase().indexOf(q) >= 0
        row.style.display = hit ? '' : 'none'
        if (hit) shown++
      }
      rec.countEl.textContent = q === '' ? (rec.rows.length + ' 行') : (shown + '/' + rec.rows.length + ' 行')
    }

    function ttSort(rec, col) {
      if (rec.sortCol === col) rec.sortDir = -rec.sortDir
      else { rec.sortCol = col; rec.sortDir = 1 }
      const numeric = rec.rows.every((r) => {
        const t = String(r.cells[col]?.textContent ?? '').trim().replace(/[,%]/g, '')
        return t === '' || Number.isFinite(Number(t))
      })
      const cellText = (r) => String(r.cells[col]?.textContent ?? '').trim()
      const sorted = rec.rows.slice().sort((a, b) => {
        const at = cellText(a)
        const bt = cellText(b)
        let cmp
        if (numeric) cmp = Number(at.replace(/[,%]/g, '')) - Number(bt.replace(/[,%]/g, ''))
        else cmp = at.localeCompare(bt, 'zh-CN')
        return rec.sortDir === 1 ? cmp : -cmp
      })
      if (rec.bodyParent !== null) for (const row of sorted) rec.bodyParent.appendChild(row)
      rec.headCells.forEach((cell, idx) => {
        cell.classList.toggle('dsh-wb-tt-asc', idx === col && rec.sortDir === 1)
        cell.classList.toggle('dsh-wb-tt-desc', idx === col && rec.sortDir === -1)
      })
      if (rec.input !== null) ttApplyFilter(rec, rec.input.value)
    }

    function ttReset(rec) {
      rec.sortCol = -1
      rec.sortDir = 1
      rec.headCells.forEach((c) => c.classList.remove('dsh-wb-tt-asc', 'dsh-wb-tt-desc'))
      if (rec.bodyParent !== null) for (const row of rec.rows) rec.bodyParent.appendChild(row)
      if (rec.input !== null) rec.input.value = ''
      ttApplyFilter(rec, '')
    }

    function ttExportCsv(rec) {
      const esc = (s) => {
        const t = String(s ?? '')
        return /[",\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t
      }
      const lines = [rec.headCells.map((c) => esc(c.textContent)).join(',')]
      for (const row of rec.rows) {
        if (row.style.display === 'none') continue
        lines.push(Array.from(row.cells).map((c) => esc(c.textContent)).join(','))
      }
      const csv = '\ufeff' + lines.join('\r\n')
      try {
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
        const a = document.createElement('a')
        a.href = url
        a.download = 'table-' + Date.now() + '.csv'
        document.body.appendChild(a)
        a.click()
        a.remove()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      } catch { /* 下载被拦就静默，不影响界面 */ }
    }

    function installTableToolsObserver() {
      if (typeof MutationObserver === 'function') {
        ttObserver = new MutationObserver(() => ttSchedule())
        ttObserver.observe(document.body, { childList: true, subtree: true })
      }
      ttSchedule()
      return () => {
        if (ttObserver !== null) { ttObserver.disconnect(); ttObserver = null }
        if (ttTimer !== 0) { clearTimeout(ttTimer); ttTimer = 0 }
        ttDeactivate()
      }
    }
    /** 桌面宠物窗：应用外独立透明置顶宠物（可拖出窗口），点气泡里的会话回主窗。
     *  窗口由宿主拉起；主窗只负责开关、把当前宠物告诉窗口、轮询会话跳转队列。 */
    const PET_WINDOW_SWITCH_KEY = 'dsh-workbuddy-theme:pet-window'
    const PET_THINKING_KEY = 'dsh-workbuddy-theme:pet-thinking'
    const PET_WINDOW_API = '/dsh-familiars/deskpet'
    const ACTIVITY_PENDING_API = '/dsh-familiars/activity/pending'
    function petThinkingEnabled() {
      try { return localStorage.getItem(PET_THINKING_KEY) === '1' } catch { return false }
    }
    function writePetThinkingEnabled(on) {
      try { localStorage.setItem(PET_THINKING_KEY, on ? '1' : '0') } catch { /* 忽略 */ }
      notifyGate()
    }
    function installPetThinkingWatch() {
      let lastSignature = ''
      let lastSentAt = 0
      let timer = null
      const publish = (force) => {
        const row = document.querySelector('[data-row-key^="session:"][aria-selected="true"]')
        const sessionId = row === null ? '' : row.getAttribute('data-row-key').slice(8)
        // 「当前选中的会话」只要宠物窗开着就上报（双击弹卡要靠它定位会话）；
        // thinking 标记仍受「生成状态提示」开关控制，开关语义不变。
        const running = petThinkingEnabled() && sessionId !== ''
          && Array.from(document.querySelectorAll('[data-chat-running]')).some((el) => el.getClientRects().length > 0)
        const signature = sessionId + ':' + (running ? '1' : '0')
        const now = Date.now()
        if (!force && signature === lastSignature && now - lastSentAt < 3000) return
        lastSignature = signature
        lastSentAt = now
        void petWindowRequest('thinking', { sessionId, thinking: running })
      }
      const update = () => {
        const enabled = petsEnabled() && petWindowEnabled()
        if (!enabled) {
          if (timer !== null) clearInterval(timer)
          timer = null
          lastSignature = ''
          void petWindowRequest('thinking', { sessionId: '', thinking: false })
          return
        }
        publish(true)
        if (timer === null) timer = setInterval(() => publish(false), 1000)
      }
      gateListeners.add(update)
      update()
      return () => {
        gateListeners.delete(update)
        if (timer !== null) clearInterval(timer)
        void petWindowRequest('thinking', { sessionId: '', thinking: false })
      }
    }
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
          // 桌宠有独立形象就用自己的；没单独选过跟随立牌那只。
          const pet = deskSelectedPet(info)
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
    // 开窗失败/页面没出来时的原因：设置页常驻一条，应用内再弹一次 toast（不靠 hover）。
    const PET_WINDOW_PAGE_FAIL = '宠物窗进程已启动，但页面没有加载出来（宿主准入被拒或宠物图集加载失败）。重启 DSH 后再试。'
    const PET_WINDOW_NO_PETS = '宠物窗页面已加载，但没有可用的宠物图集。'
    let petWindowToastAt = 0
    function petWindowToast(text) {
      const now = Date.now()
      if (now - petWindowToastAt < 60_000) return
      petWindowToastAt = now
      try {
        if (typeof eggShowLocalToast === 'function') eggShowLocalToast('桌宠：' + text)
      } catch { /* 提示层不可用时设置页仍会显示 */ }
    }
    function setPetWindowError(text) {
      if (petWindowErrorText === text) return
      petWindowErrorText = text
      if (text !== '') petWindowToast(text)
      notifyGate()
    }
    /* 宿主只报「进程开没开」不够：页面被准入拦住时进程还活着。
       新宿主 /state 带 ready（宠物页画完精灵图后报到），据此判页面是否真的出来了。 */
    function judgePetWindowState(state, checkOpen) {
      if (state === null) {
        setPetWindowError('宠物窗接口不可用：宿主端改动需要重启 DSH 后生效。')
        return
      }
      if (checkOpen && state.open !== true) {
        setPetWindowError('宠物窗进程没有起来：' + (state.error ? String(state.error) : '未知原因'))
        return
      }
      if (typeof state.ready === 'boolean' && state.ready !== true) {
        setPetWindowError(PET_WINDOW_PAGE_FAIL)
        return
      }
      if (state.problem === 'no-pets') {
        setPetWindowError(PET_WINDOW_NO_PETS)
        return
      }
      if (petWindowErrorText !== '') setPetWindowError('')
    }
    /* 拉起重试环：apply 时的第一次 open 常撞上宿主启动/热重载竞态
       （路由还没注册→404；令牌服务没就绪→页面被准入拦成透明僵尸窗），
       只试一次就等于「开关开着但窗永远不出来」。5 秒一拍最多 8 拍：
       进程没起→重拉；进程在但页面没 ready→杀僵尸重拉；页面 ready 才收工。 */
    let petWindowBootTimer = null
    let petWindowBootAttempts = 0
    function clearPetWindowBoot() {
      if (petWindowBootTimer !== null) { clearTimeout(petWindowBootTimer); petWindowBootTimer = null }
      petWindowBootAttempts = 0
    }
    function schedulePetWindowBoot() {
      clearPetWindowBoot()
      petWindowBootAttempts = 8
      const tick = async () => {
        petWindowBootTimer = null
        if (!petsEnabled() || !petWindowEnabled()) return
        const state = await petWindowState()
        const up = state !== null && state.open === true
        const pageOk = up && (typeof state.ready !== 'boolean' || state.ready === true)
        if (pageOk) {
          petWindowSeenOpen = true
          petWindowOpenedAt = Date.now()
          petWindowOpenKnown = true
          judgePetWindowState(state, false)
          return
        }
        if (petWindowBootAttempts <= 0) {
          judgePetWindowState(state, true)
          return
        }
        petWindowBootAttempts -= 1
        if (up) {
          // 僵尸窗（进程活着、页面 401/没图集）：不杀重拉永远好不了。
          await petWindowRequest('close')
          petWindowOpenKnown = false
        }
        const pet = await currentPetId()
        const result = await petWindowRequest('open', { pet })
        if (result !== null && result.ok === true && result.open === true) {
          petWindowSeenOpen = true
          petWindowOpenedAt = Date.now()
          petWindowOpenKnown = true
        }
        petWindowBootTimer = setTimeout(tick, 5000)
      }
      petWindowBootTimer = setTimeout(tick, 5000)
    }
    async function applyPetWindowState() {
      if (!petsEnabled()) {
        petWindowSeenOpen = false
        await petWindowRequest('close')
        petWindowOpenKnown = false
        if (petWindowEnabled()) setPetWindowError('「总开关」已关闭，桌面宠物窗不会出现。')
        else setPetWindowError('')
        return
      }
      if (!petWindowEnabled()) {
        if (petWindowUserOff) {
          petWindowSeenOpen = false
          await petWindowRequest('close')
          petWindowOpenKnown = false
          setPetWindowError('')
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
      if (result === null) setPetWindowError('宠物窗接口不可用：宿主端改动需要重启 DSH 后生效。')
      else if (result.ok === false) setPetWindowError(String(result.error || '宠物窗启动失败'))
      else {
        setPetWindowError('')
        if (result.open === true) {
          petWindowSeenOpen = true
          petWindowOpenedAt = Date.now()
          petWindowOpenKnown = true
        }
      }
      // 成败都挂重试环：竞态失败会自愈，一切正常时第一拍就确认收工。
      schedulePetWindowBoot()
      notifyGate()
    }
    function writePetWindowEnabled(on) {
      petWindowUserOff = !on
      try { localStorage.setItem(PET_WINDOW_SWITCH_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      if (!on) {
        petWindowSeenOpen = false
        clearPetWindowBoot()
        setPetWindowError('')
      }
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
              if (petWindowEnabled() && Date.now() - petWindowOpenedAt >= 9000) judgePetWindowState(state, false)
              // 宠物窗右键菜单「换下一只宠物」只改了宿主侧 petId：回写到桌宠独立选择，
              // 下次开窗/同步不再被旧值盖回（与客户端会推的 id 相同则不写）。
              if (typeof state.petId === 'string' && state.petId !== '') {
                const picked = state.petId
                petInfo().then((info) => {
                  const expected = deskSelectedPet(info)
                  if (expected !== null && picked !== expected.id) writeDeskPetId(picked)
                }).catch(() => { /* 列表取不到就不回写 */ })
              }
              pollPending()
              return
            }
            petWindowOpenKnown = false
            if (!petWindowSeenOpen) return
            // 拉起后十几秒内退出多半是重启竞态（旧宠物进程还占着配置目录），别把开关误关。
            if (Date.now() - petWindowOpenedAt < 15_000) return
            // 重试环正在杀僵尸重拉：中途的 open=false 是刻意的，不能当成「用户关了窗」。
            if (petWindowBootTimer !== null) return
            petWindowSeenOpen = false
            try { localStorage.setItem(PET_WINDOW_SWITCH_KEY, '0') } catch { /* 忽略 */ }
            setPetWindowError('')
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


    /** 年度使用报告：限时活动（入口与接口都到 2027-01-01 为止），无开关、默认展示。
     *  数据来自宿主路由 /dsh-familiars/year-report/summary（只读聚合本机会话日志）。
     *  署名用打工人标签（yrWorkerLabel：搬砖人/燃料添加者/牛马），不读任何账号信息。
     *  视觉基准：他批准的 dsh-wrapped.html（2026-12-24）——深藏青外底 + 32px 圆角
     *  卡片 8 页翻页 + 底部三按钮操作栏；1~7 页插画风，第 8 页极简暖白数据页。 */
    const YR_DEADLINE = new Date(2027, 0, 1).getTime()
    const YR_FETCH = '/dsh-familiars/year-report/summary'
    const YR_PROGRESS = '/dsh-familiars/year-report/progress'
    const YR_STYLE_ID = 'dsh-familiars-yr-css'
    const YR_MONO = `ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`
    const YR_CSS = `
.dsh-wb-yr-layer{position:fixed;inset:0;z-index:1200;display:none}
.dsh-wb-yr-layer.dsh-wb-yr-open{display:block}
.dsh-wb-yr-navy{position:absolute;inset:0;background:#0B1033;display:flex;justify-content:center;overflow:hidden;color:#fff;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;-webkit-font-smoothing:antialiased}
.dsh-wb-yr-navy *{margin:0;padding:0;box-sizing:border-box}
.dsh-wb-yr-phone{width:100%;max-width:480px;height:100%;display:flex;flex-direction:column;padding:18px 14px 12px;position:relative;margin:0 auto}
.dsh-wb-yr-close{position:absolute;top:16px;right:16px;z-index:3;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;cursor:pointer;display:grid;place-items:center}
.dsh-wb-yr-close:hover{border-color:#f050a0;color:#f050a0}
.dsh-wb-yr-cardwrap{flex:1;min-height:0;display:flex;padding-bottom:12px}
.dsh-wb-yr-card{flex:1;min-height:0;border-radius:32px;overflow:hidden;position:relative;padding:18px 20px 22px;display:flex;flex-direction:column;animation:dshWbYrSlide .35s ease}
@keyframes dshWbYrSlide{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.dsh-wb-yr-navy .topbar{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.dsh-wb-yr-navy .dots{display:flex;gap:7px;align-items:center}
.dsh-wb-yr-navy .dots i{width:10px;height:10px;border-radius:50%;border:1.5px dashed rgba(255,255,255,.55);background:transparent;cursor:pointer}
.dsh-wb-yr-navy .dots i.done{border-style:solid;border-color:transparent}
.dsh-wb-yr-navy .dots i.cur{box-shadow:0 0 0 2.5px rgba(255,255,255,.9)}
.dsh-wb-yr-navy .dots i.c1{background:#F05B9A}.dsh-wb-yr-navy .dots i.c2{background:#F5C84C}
.dsh-wb-yr-navy .dots i.c3{background:#4FAE6A}.dsh-wb-yr-navy .dots i.c4{background:#8A6FE8}
.dsh-wb-yr-navy .dots i.c5{background:#F28A3C}.dsh-wb-yr-navy .dots i.c6{background:#2E6BE6}
.dsh-wb-yr-navy .dots i.c7{background:#E8443A}.dsh-wb-yr-navy .dots i.c8{background:#B06FE8}
.dsh-wb-yr-navy .top-icons{display:flex;gap:12px;font-size:15px;opacity:.9}
.dsh-wb-yr-navy .topbar2{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;font-size:12px}
.dsh-wb-yr-navy .chapter{font-weight:700;letter-spacing:.06em}
.dsh-wb-yr-navy .egg{padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.2);font-size:11px}
.dsh-wb-yr-navy .eyebrow{font-size:13px;letter-spacing:.14em;opacity:.85;margin-bottom:6px}
.dsh-wb-yr-navy .giant{font-size:96px;font-weight:900;line-height:.95;letter-spacing:-.01em}
.dsh-wb-yr-navy .giant small{font-size:20px;font-weight:700;letter-spacing:.05em;margin-left:8px}
.dsh-wb-yr-navy .h1{font-size:34px;font-weight:800;line-height:1.15;letter-spacing:.02em}
.dsh-wb-yr-navy .sub{font-size:14px;line-height:1.8;opacity:.88;margin-top:10px}
.dsh-wb-yr-navy .capsule-cta{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding:12px 16px;border-radius:999px;background:rgba(255,255,255,.16);font-size:12.5px;cursor:pointer;border:0;color:inherit;width:100%;text-align:left}
.dsh-wb-yr-navy .capsule-cta b{font-weight:600}
.dsh-wb-yr-navy .cat{position:absolute;width:74px;height:64px}
.dsh-wb-yr-navy .cat .head{position:absolute;left:8px;top:14px;width:58px;height:48px;background:#fff;border-radius:46% 46% 50% 50%}
.dsh-wb-yr-navy .cat .ear{position:absolute;top:4px;width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-bottom:16px solid #fff}
.dsh-wb-yr-navy .cat .ear.l{left:12px;transform:rotate(-14deg)}
.dsh-wb-yr-navy .cat .ear.r{right:12px;transform:rotate(14deg)}
.dsh-wb-yr-navy .cat .eye{position:absolute;top:32px;width:6px;height:8px;border-radius:50%;background:#14162E}
.dsh-wb-yr-navy .cat .eye.l{left:24px}.dsh-wb-yr-navy .cat .eye.r{right:24px}
.dsh-wb-yr-navy .cat .blush{position:absolute;top:42px;width:8px;height:5px;border-radius:50%;background:rgba(240,91,154,.5)}
.dsh-wb-yr-navy .cat .blush.l{left:16px}.dsh-wb-yr-navy .cat .blush.r{right:16px}
.dsh-wb-yr-navy .cat .tail{position:absolute;right:-14px;top:34px;width:22px;height:22px;border:5px solid #fff;border-left:0;border-bottom:0;border-radius:0 14px 0 0}
.dsh-wb-yr-navy .ball{border-radius:50%;display:inline-block}
.dsh-wb-yr-navy .balloon{position:absolute;border-radius:50% 50% 50% 50%/55% 55% 45% 45%}
.dsh-wb-yr-navy .balloon::after{content:"";position:absolute;left:50%;top:100%;width:1.5px;height:34px;background:rgba(255,255,255,.6)}
.dsh-wb-yr-navy .star{position:absolute;color:#F5C84C;font-size:18px}
/* 第 1 页 · 封面 */
.dsh-wb-yr-navy .p1{background:#2E6BE6;color:#fff}
.dsh-wb-yr-navy .p1 .logo-row{display:flex;align-items:center;gap:10px;margin:6px 0 30px}
.dsh-wb-yr-navy .p1 .logo-g{width:40px;height:40px;border-radius:12px;background:#fff;color:#2E6BE6;display:grid;place-items:center;font-size:24px;font-weight:900}
.dsh-wb-yr-navy .p1 .logo-tag{font-size:13px;letter-spacing:.1em;opacity:.9}
.dsh-wb-yr-navy .p1 .h1{font-size:40px}
.dsh-wb-yr-navy .p1 .giant{font-size:118px;margin-top:34px;text-shadow:6px 6px 0 rgba(11,16,51,.28)}
.dsh-wb-yr-navy .p1 .scene{position:relative;flex:1;min-height:150px;margin-top:8px}
.dsh-wb-yr-navy .p1 .cloud{position:absolute;border-radius:999px;background:rgba(255,255,255,.22)}
.dsh-wb-yr-navy .p1 .cat{right:26px;bottom:44px}
.dsh-wb-yr-navy .p1 .b1{left:30px;bottom:120px;width:56px;height:66px;background:#F05B9A}
.dsh-wb-yr-navy .p1 .b2{left:96px;bottom:150px;width:44px;height:52px;background:#F5C84C}
.dsh-wb-yr-navy .p1 .b3{left:60px;bottom:60px;width:38px;height:46px;background:#8A6FE8}
/* 第 2 页 · 全年对话（纸底） */
.dsh-wb-yr-navy .p2{background:#F6F4EE;color:#14162E}
.dsh-wb-yr-navy .p2 .dots i{border-color:rgba(20,22,46,.4)}
.dsh-wb-yr-navy .p2 .dots i.cur{box-shadow:0 0 0 2.5px #14162E}
.dsh-wb-yr-navy .p2 .egg{background:rgba(20,22,46,.08)}
.dsh-wb-yr-navy .p2 .capsule-cta{background:rgba(20,22,46,.08)}
.dsh-wb-yr-navy .p2 .giant{font-size:88px}
.dsh-wb-yr-navy .p2 .months{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:26px;position:relative}
.dsh-wb-yr-navy .p2 .m-cell{aspect-ratio:1.25;border-radius:12px;background:#EAE7DC;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px;color:#6D7385}
.dsh-wb-yr-navy .p2 .m-cell b{font-size:16px;color:#14162E}
.dsh-wb-yr-navy .p2 .m-cell.lv1{background:#F9D9E8}
.dsh-wb-yr-navy .p2 .m-cell.lv2{background:#F3A9CC}
.dsh-wb-yr-navy .p2 .m-cell.lv3{background:#F05B9A;color:#fff}
.dsh-wb-yr-navy .p2 .m-cell.lv3 b{color:#fff}
.dsh-wb-yr-navy .p2 .m-cell.lv4{background:#D63C7F;color:#fff}
.dsh-wb-yr-navy .p2 .m-cell.lv4 b{color:#fff}
.dsh-wb-yr-navy .p2 .sticker{position:absolute;right:-6px;top:-14px;background:#F5C84C;color:#14162E;font-size:11px;font-weight:700;padding:5px 10px;border-radius:10px 10px 10px 2px;transform:rotate(6deg);box-shadow:0 3px 0 rgba(20,22,46,.15);z-index:2}
.dsh-wb-yr-navy .p2 .sticker small{display:block;font-weight:500;font-size:10px}
.dsh-wb-yr-navy .p2 .p2-foot{display:flex;justify-content:space-between;align-items:flex-end;margin-top:auto}
.dsh-wb-yr-navy .p2 .mini-stats{display:flex;gap:22px}
.dsh-wb-yr-navy .p2 .mini-stats small{display:block;font-size:11px;color:#6D7385}
.dsh-wb-yr-navy .p2 .mini-stats b{font-size:22px;font-weight:800}
.dsh-wb-yr-navy .p2 .cat{position:relative;right:auto;bottom:auto}
/* 第 3 页 · 最忙的一天 */
.dsh-wb-yr-navy .p3{background:#2E6BE6;color:#fff}
.dsh-wb-yr-navy .p3 .giant{font-size:86px}
.dsh-wb-yr-navy .p3 .tower{position:absolute;right:44px;bottom:170px;width:54px;height:190px;border-radius:10px 10px 0 0;background:repeating-linear-gradient(180deg,#E8443A 0 16px,#fff 16px 32px)}
.dsh-wb-yr-navy .p3 .tower::before{content:"";position:absolute;left:50%;top:-14px;transform:translateX(-50%);width:26px;height:14px;border-radius:8px 8px 0 0;background:#F5C84C}
.dsh-wb-yr-navy .p3 .cat{right:34px;bottom:300px;transform:scale(.85)}
.dsh-wb-yr-navy .p3 .clock{position:absolute;left:30px;bottom:220px;width:56px;height:56px;border-radius:50%;background:#fff;border:4px solid #14162E}
.dsh-wb-yr-navy .p3 .clock::before{content:"";position:absolute;left:50%;top:50%;width:3px;height:18px;background:#14162E;transform:translate(-50%,-100%);border-radius:2px}
.dsh-wb-yr-navy .p3 .clock::after{content:"";position:absolute;left:50%;top:50%;width:14px;height:3px;background:#F05B9A;transform:translate(0,-50%);border-radius:2px}
.dsh-wb-yr-navy .p3 .week{display:flex;align-items:flex-end;gap:8px;height:110px;margin-top:auto;padding:14px 12px 10px;background:rgba(240,91,154,.9);border-radius:20px}
.dsh-wb-yr-navy .p3 .wk{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end}
.dsh-wb-yr-navy .p3 .wk i{display:block;width:100%;border-radius:6px 6px 0 0;background:rgba(255,255,255,.55)}
.dsh-wb-yr-navy .p3 .wk.hot i{background:#fff}
.dsh-wb-yr-navy .p3 .wk span{font-size:10px;opacity:.9}
.dsh-wb-yr-navy .p3 .wk.hot span{font-weight:800}
.dsh-wb-yr-navy .p3 .capsule-cta{margin-top:14px}
/* 第 4 页 · 最长连续（浅粉底） */
.dsh-wb-yr-navy .p4{background:#F6DCE8;color:#14162E}
.dsh-wb-yr-navy .p4 .dots i{border-color:rgba(20,22,46,.4)}
.dsh-wb-yr-navy .p4 .dots i.cur{box-shadow:0 0 0 2.5px #14162E}
.dsh-wb-yr-navy .p4 .egg{background:rgba(20,22,46,.08)}
.dsh-wb-yr-navy .p4 .capsule-cta{background:rgba(20,22,46,.08)}
.dsh-wb-yr-navy .p4 .giant{font-size:92px}
.dsh-wb-yr-navy .p4 .caterpillar{display:flex;align-items:center;margin-top:auto;padding:20px 0 8px;position:relative}
.dsh-wb-yr-navy .p4 .caterpillar .ball{width:30px;height:30px;margin-left:-6px;box-shadow:inset -4px -5px 0 rgba(11,16,51,.12);flex:none}
.dsh-wb-yr-navy .p4 .caterpillar .ball:first-of-type{margin-left:0}
.dsh-wb-yr-navy .p4 .worm-note{text-align:center;font-size:12px;color:#6D7385;padding:6px 0 4px}
.dsh-wb-yr-navy .p4 .cat{position:relative;margin:10px auto 0;transform:scale(.9)}
/* 第 5 页 · 对话节奏 */
.dsh-wb-yr-navy .p5{background:#2E6BE6;color:#fff}
.dsh-wb-yr-navy .p5 .giant{font-size:88px}
.dsh-wb-yr-navy .p5 .fuel{display:flex;align-items:center;gap:26px;margin-top:auto;margin-bottom:26px}
.dsh-wb-yr-navy .p5 .donut{position:relative;width:150px;height:150px;border-radius:50%;flex:none;margin-bottom:24px}
.dsh-wb-yr-navy .p5 .donut::after{content:"";position:absolute;inset:18px;border-radius:50%;background:#2E6BE6}
.dsh-wb-yr-navy .p5 .donut b{position:absolute;inset:0;display:grid;place-items:center;z-index:1;font-size:26px;font-weight:800}
.dsh-wb-yr-navy .p5 .donut small{position:absolute;left:0;right:0;top:100%;margin-top:10px;text-align:center;font-size:12px;opacity:.9}
.dsh-wb-yr-navy .p5 .fuel-stats{display:flex;flex-direction:column;gap:14px}
.dsh-wb-yr-navy .p5 .fuel-stats small{display:block;font-size:11px;opacity:.75}
.dsh-wb-yr-navy .p5 .fuel-stats b{font-size:22px;font-weight:800;font-variant-numeric:tabular-nums}
.dsh-wb-yr-navy .p5 .cat{right:16px;bottom:120px;transform:scale(.85)}
.dsh-wb-yr-navy .p5 .capsule-cta{margin-top:16px}
/* 第 6 页 · 趁手工具 */
.dsh-wb-yr-navy .p6{background:#2E6BE6;color:#fff}
.dsh-wb-yr-navy .p6 .giant{font-size:56px;letter-spacing:0}
.dsh-wb-yr-navy .p6 .balloons{position:relative;flex:1;min-height:220px;margin-top:14px}
.dsh-wb-yr-navy .p6 .bl{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-weight:800;border-radius:50%}
.dsh-wb-yr-navy .p6 .bl small{font-weight:600;font-size:12px;opacity:.95}
.dsh-wb-yr-navy .p6 .bl::after{content:"";position:absolute;left:50%;top:100%;width:1.5px;height:44px;background:rgba(255,255,255,.55)}
.dsh-wb-yr-navy .p6 .bl1{left:8px;top:26px;width:128px;height:128px;background:#F05B9A;font-size:22px}
.dsh-wb-yr-navy .p6 .bl2{right:26px;top:6px;width:92px;height:92px;background:#F5C84C;color:#14162E;font-size:18px}
.dsh-wb-yr-navy .p6 .bl3{right:66px;top:118px;width:80px;height:80px;background:#4FAE6A;font-size:16px}
.dsh-wb-yr-navy .p6 .palette{position:absolute;left:14px;bottom:6px;width:64px;height:48px;border-radius:50% 50% 46% 46%;background:#fff}
.dsh-wb-yr-navy .p6 .palette i{position:absolute;width:10px;height:10px;border-radius:50%}
.dsh-wb-yr-navy .p6 .cat{right:16px;bottom:0;transform:scale(.85)}
/* 第 7 页 · 新的疆土（蓝+绿地） */
.dsh-wb-yr-navy .p7{background:#2E6BE6;color:#fff;padding-bottom:0}
.dsh-wb-yr-navy .p7 .giant{font-size:96px}
.dsh-wb-yr-navy .p7 .field{position:relative;margin:auto -20px 0;flex:1;min-height:250px;background:linear-gradient(180deg,rgba(79,174,106,0) 0%,#3E9E5C 34%,#358B50 100%);padding:0 20px}
.dsh-wb-yr-navy .p7 .sprouts{position:absolute;left:0;right:0;bottom:86px;display:flex;justify-content:space-around;align-items:flex-end;padding:0 26px}
.dsh-wb-yr-navy .p7 .sprout{display:flex;flex-direction:column;align-items:center}
.dsh-wb-yr-navy .p7 .sprout .stem{width:3px;height:26px;background:#1F6B38;border-radius:2px}
.dsh-wb-yr-navy .p7 .sprout .leaf{width:22px;height:14px;border-radius:50% 50% 50% 0;background:#7FD695;transform:rotate(-24deg);margin-bottom:-4px}
.dsh-wb-yr-navy .p7 .sprout .flower{width:20px;height:20px;border-radius:50%;margin-bottom:-2px;border:3px solid #fff}
.dsh-wb-yr-navy .p7 .cat{left:26px;bottom:66px;transform:scale(.9)}
.dsh-wb-yr-navy .p7 .can{position:absolute;left:96px;bottom:96px;width:44px;height:34px;border-radius:8px 8px 10px 10px;background:#F5C84C;transform:rotate(18deg)}
.dsh-wb-yr-navy .p7 .can::before{content:"";position:absolute;right:-16px;top:2px;width:18px;height:6px;border-radius:3px;background:#F5C84C;transform:rotate(30deg)}
.dsh-wb-yr-navy .p7 .drop{position:absolute;width:5px;height:8px;border-radius:50% 50% 60% 60%;background:#BFE3FF}
.dsh-wb-yr-navy .p7 .maple{position:absolute;right:30px;bottom:150px;font-size:26px;transform:rotate(-16deg)}
.dsh-wb-yr-navy .p7 .capsule-cta{position:absolute;left:20px;right:20px;bottom:22px;width:auto}
/* 第 8 页 · DSH 极简收尾页 */
.dsh-wb-yr-navy .p8{background:#F7F7F2;color:#14161A;padding:26px 24px 20px}
.dsh-wb-yr-navy .p8 .d-hd{display:flex;justify-content:space-between;align-items:baseline}
.dsh-wb-yr-navy .p8 .d-hd b{font-size:20px;font-weight:800;letter-spacing:.02em}
.dsh-wb-yr-navy .p8 .d-hd span{font-size:12px;color:#6E7264}
.dsh-wb-yr-navy .p8 .d-title{font-size:56px;font-weight:800;line-height:1.05;margin-top:26px;letter-spacing:.01em}
.dsh-wb-yr-navy .p8 .d-user{font-size:15px;color:#6E7264;margin-top:10px}
.dsh-wb-yr-navy .p8 .d-range{font-size:13.5px;color:#6E7264;margin-top:4px}
.dsh-wb-yr-navy .p8 .d-giant{display:flex;align-items:baseline;gap:12px;margin-top:18px}
.dsh-wb-yr-navy .p8 .d-giant b{font-size:68px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1}
.dsh-wb-yr-navy .p8 .d-giant span{font-size:15px;color:#6E7264}
.dsh-wb-yr-navy .p8 .d-heat{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,8px);grid-auto-columns:8px;gap:3px;margin-top:22px;justify-content:space-between}
.dsh-wb-yr-navy .p8 .d-heat i{width:8px;height:8px;border-radius:1.5px;background:#E6E6E1}
.dsh-wb-yr-navy .p8 .d-heat i.a1{background:#B9B9B0}
.dsh-wb-yr-navy .p8 .d-heat i.a2{background:#6F6F66}
.dsh-wb-yr-navy .p8 .d-heat i.a3{background:#2A2A26}
.dsh-wb-yr-navy .p8 .d-heat i.pk{background:#EC4899}
.dsh-wb-yr-navy .p8 .d-heatnote{display:flex;justify-content:space-between;font-size:10px;color:#6E7264;margin-top:6px}
.dsh-wb-yr-navy .p8 .d-s4{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:18px}
.dsh-wb-yr-navy .p8 .d-s4>div{border-top:1.5px solid #14161A;padding-top:8px}
.dsh-wb-yr-navy .p8 .d-s4 small{display:block;font-size:10px;color:#6E7264;margin-bottom:5px}
.dsh-wb-yr-navy .p8 .d-s4 b{font-size:15px;font-weight:800;font-variant-numeric:tabular-nums}
.dsh-wb-yr-navy .p8 .d-bar1{height:24px;background:#EC4899;margin-top:22px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 10px;color:#fff;font-size:11px;font-weight:600;font-variant-numeric:tabular-nums}
.dsh-wb-yr-navy .p8 .d-bar1 span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-wb-yr-navy .p8 .d-bar2{margin-top:12px}
.dsh-wb-yr-navy .p8 .d-bar2 .lab{display:flex;justify-content:space-between;gap:10px;margin-bottom:5px;font-size:10px;color:#6E7264}
.dsh-wb-yr-navy .p8 .d-bar2 .lab em{font-style:normal;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-wb-yr-navy .p8 .d-bar2 i{display:block;height:6px;background:#14161A}
.dsh-wb-yr-navy .p8 .d-bar2 span{font-size:10px;color:#6E7264;font-variant-numeric:tabular-nums;white-space:nowrap}
.dsh-wb-yr-navy .p8 .d-title2{display:flex;justify-content:space-between;align-items:flex-end;margin-top:auto;padding-top:18px;gap:12px}
.dsh-wb-yr-navy .p8 .d-title2 small{display:block;font-size:11px;color:#6E7264;letter-spacing:.24em;margin-bottom:6px}
.dsh-wb-yr-navy .p8 .d-title2 p{font-size:13px;font-weight:700;color:#3A3D33;max-width:180px;line-height:1.5}
.dsh-wb-yr-navy .p8 .d-title2 b{font-size:26px;font-weight:800;color:#EC4899;white-space:nowrap}
.dsh-wb-yr-navy .p8 .d-ft{display:flex;justify-content:space-between;margin-top:14px;padding-top:10px;border-top:1px solid rgba(20,22,26,.18);font-size:10px;color:#6E7264}
/* 底部固定操作栏 */
.dsh-wb-yr-navy .actions{display:flex;gap:10px;padding:0 2px}
.dsh-wb-yr-navy .abtn{flex:1;height:46px;border-radius:999px;font-size:14px;font-weight:700;border:0;cursor:pointer;letter-spacing:.02em}
.dsh-wb-yr-navy .abtn.replay{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.5)}
.dsh-wb-yr-navy .abtn.save{background:#F6C744;color:#121735}
.dsh-wb-yr-navy .abtn.share{background:#F25D95;color:#fff}
.dsh-wb-yr-navy .toast{position:absolute;left:50%;bottom:84px;transform:translateX(-50%);background:rgba(20,22,46,.92);color:#fff;font-size:12.5px;padding:9px 16px;border-radius:999px;opacity:0;transition:opacity .25s;pointer-events:none;z-index:5;white-space:nowrap}
.dsh-wb-yr-navy .toast.on{opacity:1}
/* 加载 / 失败 */
.dsh-wb-yr-navy .loading{margin:auto;width:100%;max-width:360px;color:#fff;padding:0 10px}
.dsh-wb-yr-navy .load-line{font:13px ui-monospace,Menlo,monospace;margin-bottom:14px}
.dsh-wb-yr-navy .loadbar{height:4px;background:rgba(255,255,255,.18);overflow:hidden;border-radius:2px}
.dsh-wb-yr-navy .loadbar i{display:block;height:100%;width:0;background:#F25D95;transition:width .4s ease}
.dsh-wb-yr-navy .loadbar.ind i{width:35%;transition:none;animation:dshWbYrInd 1.3s ease-in-out infinite}
@keyframes dshWbYrInd{0%{margin-left:-35%}100%{margin-left:100%}}
.dsh-wb-yr-navy .load-note{margin-top:14px;font:11px ui-monospace,Menlo,monospace;color:rgba(255,255,255,.55)}
.dsh-wb-yr-navy .load-err{color:#F6A9C6;font:13px ui-monospace,Menlo,monospace}
.dsh-wb-yr-navy .load-err button{margin-left:12px;padding:5px 12px;border:1px solid rgba(242,93,149,.6);background:transparent;color:#F6A9C6;cursor:pointer;font:12px ui-monospace,Menlo,monospace;border-radius:6px}
/* 工具行入口按钮 */
.dsh-wb-yr-entry{width:28px;height:28px;display:grid;place-items:center;border-radius:8px;color:inherit;background:none;border:0;cursor:pointer;padding:0}
.dsh-wb-yr-entry:hover{background:rgba(0,0,0,.06)}
.dsh-wb-yr-entry svg{width:16px;height:16px;display:block}
/* 立牌旁的年报气泡：锚点与 .dsh-wb-perch 同容器（.dsh-wb-actions），
   显隐跟立牌走（默认仅新会话页 composerHero）。 */
.dsh-wb-yr-bubble{display:none;position:absolute;right:100px;bottom:calc(100% + 22px);z-index:6;align-items:center;gap:8px;padding:8px 8px 8px 12px;border-radius:6px;background:var(--dsw-alias-bg-layer-1,#fff);border:1px solid rgba(16,16,32,.14);box-shadow:0 4px 12px rgba(16,16,32,.1);cursor:pointer;white-space:nowrap;font:12.5px/1.4 Inter,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif}
.an3WzG_composerHero .dsh-wb-yr-bubble{display:flex}
.dsh-wb-yr-bubble::after{content:"";position:absolute;right:-5.5px;top:50%;width:10px;height:10px;margin-top:-5px;background:inherit;border-top:1px solid rgba(16,16,32,.14);border-right:1px solid rgba(16,16,32,.14);transform:rotate(45deg)}
.dsh-wb-yr-bubble:hover{border-color:rgba(240,80,160,.5)}
.dsh-wb-yr-bubble-text{color:#101020}
.dsh-wb-yr-bubble-cta{color:#f050a0;font-weight:600}
.dsh-wb-yr-bubble-x{display:grid;place-items:center;width:20px;height:20px;border:0;border-radius:4px;background:none;color:#8a8a92;cursor:pointer;font:14px/1 ui-monospace,Menlo,monospace;padding:0}
.dsh-wb-yr-bubble-x:hover{background:rgba(16,16,32,.07);color:#101020}
`
    function installYearReportStyle() {
      document.getElementById(YR_STYLE_ID)?.remove()
      const el = document.createElement('style')
      el.id = YR_STYLE_ID
      el.textContent = YR_CSS
      document.head.appendChild(el)
      return () => { document.getElementById(YR_STYLE_ID)?.remove() }
    }

    /** 人格规则：全部从摘要 JSON 推导，≤11 条；主人格取优先级最高的一类，
        副签从其余命中规则里按权重取前两条。 */
    function yrPersonaOf(p) {
      const msgTotal = p.msgTotal || p.hours.reduce((a, b) => a + b, 0)
      const shellNames = new Set(['ops_bash', 'pwsh', 'bash'])
      const shell = p.tools.reduce((a, [n, c]) => a + (shellNames.has(n) ? c : 0), 0)
      const shellShare = p.toolTotal > 0 ? shell / p.toolTotal : 0
      const weekendShare = msgTotal > 0 ? (p.dow[0] + p.dow[6]) / msgTotal : 0
      const workdayShare = msgTotal > 0 ? (p.dow[1] + p.dow[2] + p.dow[3] + p.dow[4] + p.dow[5]) / msgTotal : 0
      const dayShare = msgTotal > 0 ? p.hours.slice(9, 19).reduce((a, b) => a + b, 0) / msgTotal : 0
      const pctText = (x) => `${Math.round(x * 100)}%`
      const tags = []
      if (p.lateRatio >= 10) tags.push({ id: 'night', weight: 10, name: '夜猫子', desc: `深夜（0–6 点）贡献了 ${p.lateRatio}% 的对话` })
      if (p.lateRatio <= 1 && msgTotal >= 1000) tags.push({ id: 'early', weight: 4, name: '自律作息', desc: `深夜只占 ${p.lateRatio}%，几乎不熬夜` })
      if (shellShare >= 0.5) tags.push({ id: 'shell', weight: 9, name: '命令行原住民', desc: `shell 占了全部工具调用的 ${pctText(shellShare)}` })
      if (p.cacheHit >= 70) tags.push({ id: 'cache', weight: 8, name: '缓存理财师', desc: `缓存命中率 ${p.cacheHit}%，省下了大头开销` })
      if (weekendShare >= 0.3) tags.push({ id: 'weekend', weight: 9, name: '周末战士', desc: `周末贡献了 ${pctText(weekendShare)} 的对话` })
      if (workdayShare >= 0.8 && dayShare >= 0.6) tags.push({ id: 'commuter', weight: 9, name: '通勤型', desc: `周一到周五的白天贡献了近九成对话` })
      if (p.longestStreak >= 30) tags.push({ id: 'streak', weight: 7, name: '铁人连续', desc: `最长连续使用 ${p.longestStreak} 天` })
      else if (p.longestStreak >= 13) tags.push({ id: 'streak', weight: 5, name: '连续作战', desc: `最长连续使用 ${p.longestStreak} 天` })
      if (p.peakTurns >= 100) tags.push({ id: 'burst', weight: 6, name: '单日爆发', desc: `单日最高 ${p.peakTurns} 轮（${p.peakDay}）` })
      if (p.toolTotal >= 50000) tags.push({ id: 'toolmaster', weight: 8, name: '工具狂魔', desc: `全年 ${p.toolTotal.toLocaleString()} 次工具调用` })
      if (p.completionRate >= 90 && p.ended >= 100) tags.push({ id: 'finisher', weight: 5, name: '有始有终', desc: `轮次完成率 ${p.completionRate}%` })
      const pick = (id) => tags.find((t) => t.id === id)
      let main
      if (pick('night')) main = { id: 'night', title: '深夜驯兽师', desc: `一年里 ${p.lateRatio}% 的对话发生在凌晨。别人睡觉的时候，你在和模型较劲。` }
      else if (pick('commuter')) main = { id: 'commuter', title: '通勤型架构师', desc: `工作时间高度规律：白天贡献了近九成对话，深夜占比只有 ${p.lateRatio}%。不靠熬夜堆产量，靠 ${p.cacheHit}% 的缓存命中率和 ${p.toolTotal.toLocaleString()} 次工具调用稳步推进。` }
      else if (pick('weekend')) main = { id: 'weekend', title: '周末造物主', desc: `周末贡献了 ${pctText(weekendShare)} 的对话。工作日归工作，周末才是你的建造时间。` }
      else if (pick('toolmaster')) main = { id: 'toolmaster', title: '工具狂魔本魔', desc: `全年 ${p.toolTotal.toLocaleString()} 次工具调用，平均每个活跃日 ${Math.round(p.toolTotal / Math.max(1, p.activeDays))} 次。` }
      else main = { id: 'steady', title: '稳定输出型选手', desc: `${p.activeDays} 个活跃日、${p.turns.toLocaleString()} 轮对话，没有极端峰值，但一直在场。` }
      const subs = tags.filter((t) => t.id !== main.id).sort((a, b) => b.weight - a.weight).slice(0, 2)
      let hash = 0
      for (const ch of main.title) hash = (hash + ch.codePointAt(0)) % 97
      return { ...main, subs, no: (hash % 13) + 1, shellShare }
    }

    /** 数字格式化：千分位空格分组。 */
    const yrFmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
    const yrFmtToken = (n) => {
      if (n >= 1e8) return `${Math.round(n / 1e7) / 10} 亿`
      if (n >= 1e4) return `${Math.round(n / 1e3) / 10} 万`
      return String(n)
    }

    /** 署名标签：不要真实账号名，打工人自嘲三选一，按轮次取模（同一数据集稳定）。 */
    const YR_WORKER_LABELS = ['搬砖人', '燃料添加者', '牛马']
    function yrWorkerLabel(p) {
      return YR_WORKER_LABELS[(p.turns ?? 0) % YR_WORKER_LABELS.length]
    }

    /** 贡献热力图数据：最近 371 天（53 列 × 7 行，列=周，行=周日~周六），
        按轮次分 5 级；峰值日单独标 pk。 */
    function yrHeatCells(days, peakDay) {
      const pad2 = (n) => String(n).padStart(2, '0')
      const keyOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
      const values = Object.values(days)
      const q = (p) => {
        const v = values.filter((n) => n > 0).sort((a, b) => a - b)
        return v.length === 0 ? 0 : v[Math.min(v.length - 1, Math.floor(v.length * p))]
      }
      const th = [q(0.4), q(0.65), q(0.85), q(0.97)]
      const level = (n) => {
        if (!n || n <= 0) return 0
        let l = 1
        for (let i = 0; i < th.length; i++) if (n >= th[i] && th[i] > 0) l = i + 2
        return Math.min(4, l)
      }
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const end = new Date(today)
      end.setDate(end.getDate() + (6 - end.getDay()))
      const start = new Date(end)
      start.setDate(start.getDate() - 370)
      const cells = []
      for (let i = 0; i < 371; i++) {
        const d = new Date(start)
        d.setDate(start.getDate() + i)
        const key = keyOf(d)
        const n = days[key] ?? 0
        cells.push({ key, n, level: key === peakDay ? 'pk' : `l${level(n)}`, future: d > today })
      }
      return cells
    }

    /** 最活跃月份（按轮次）。 */
    function yrPeakMonth(days) {
      const byMonth = new Map()
      for (const [k, v] of Object.entries(days)) {
        const m = Number(k.slice(5, 7))
        byMonth.set(m, (byMonth.get(m) ?? 0) + v)
      }
      let best = 0
      let bestV = 0
      for (const [m, v] of byMonth) {
        if (v > bestV) { best = m; bestV = v }
      }
      return best
    }

    /** 分享卡：canvas 渲 1080×1920 PNG（极简暖白第 8 页的竖版），本地生成不上传。 */
    function yrRenderShareCard(p, persona, heat) {
      const W = 1080
      const H = 1920
      const cv = document.createElement('canvas')
      cv.width = W
      cv.height = H
      const g = cv.getContext('2d')
      const mono = (size, weight = 600) => `${weight} ${size}px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`
      const sans = (size, weight = 700) => `${weight} ${size}px -apple-system,'PingFang SC','Microsoft YaHei',sans-serif`
      const INK = '#14161A'
      const FG = '#6E7264'
      const PINK = '#EC4899'
      g.fillStyle = '#F7F7F2'
      g.fillRect(0, 0, W, H)
      const M = 80
      // 头部：logo + 年份标签
      g.fillStyle = INK
      g.font = sans(40, 800)
      g.fillText('DSH', M, 210)
      g.font = mono(30)
      g.fillStyle = FG
      g.textAlign = 'right'
      g.fillText(`${p.year} · 年 度 报 告`, W - M, 210)
      g.textAlign = 'left'
      // 大标题 + 用户行
      g.fillStyle = INK
      g.font = sans(104, 700)
      g.fillText(`我 的 ${p.year}`, M, 380)
      g.font = mono(34)
      g.fillStyle = FG
      g.fillText(`${yrWorkerLabel(p)} · 从 ${p.firstDate ?? '—'} 相遇`, M, 458)
      g.fillText(`全 年 使 用 · 截 至 ${p.generatedAt.slice(5, 7)} 月 ${p.generatedAt.slice(8, 10)} 日`, M, 570)
      // 巨号数字：轮次
      g.fillStyle = INK
      g.font = sans(150, 800)
      g.fillText(yrFmt(p.turns), M - 6, 760)
      const giantW = g.measureText(yrFmt(p.turns)).width
      g.font = mono(30)
      g.fillStyle = FG
      g.fillText('轮 对 话', M + giantW + 16, 760)
      // 热力图
      const heatTop = 830
      const gap = 5
      const cell = Math.floor((W - M * 2 - gap * 52) / 53)
      const LEVELS = { l0: '#E6E6E1', l1: '#D8D8CF', l2: '#B9B9B0', l3: '#6F6F66', l4: '#2A2A26', pk: PINK }
      heat.forEach((c, i) => {
        const col = Math.floor(i / 7)
        const row = i % 7
        g.fillStyle = LEVELS[c.future ? 'l0' : c.level] ?? LEVELS.l0
        g.fillRect(M + col * (cell + gap), heatTop + row * (cell + gap), cell, cell)
      })
      g.font = mono(22)
      g.fillStyle = FG
      g.fillText('少', M, heatTop + 7 * (cell + gap) + 30)
      g.textAlign = 'right'
      g.fillText('多', W - M, heatTop + 7 * (cell + gap) + 30)
      g.textAlign = 'left'
      // 四列统计
      const s4Top = heatTop + 7 * (cell + gap) + 78
      const s4 = [
        ['最 长 连 续', `${p.longestStreak} 天`],
        ['最 活 跃 月 份', `${yrPeakMonth(p.days)} 月`],
        ['最 爱 周 几', ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][p.dow.indexOf(Math.max(...p.dow))]],
        ['活 跃 天 数', `${p.activeDays} 天`],
      ]
      const colW = (W - M * 2 - 3 * 40) / 4
      s4.forEach(([label, value], i) => {
        const x = M + i * (colW + 40)
        g.fillStyle = INK
        g.fillRect(x, s4Top, colW, 3)
        g.font = mono(24)
        g.fillStyle = FG
        g.fillText(label, x, s4Top + 42)
        g.font = sans(46, 700)
        g.fillStyle = INK
        g.fillText(value, x, s4Top + 100)
      })
      // 模型横条：第一名全宽粉，二三名墨条（与第 8 页一致，工具已有专页）
      const barTop = s4Top + 168
      const top = p.models.slice(0, 3)
      const modelTotal = p.models.reduce((a, [, c]) => a + c, 0)
      if (top.length > 0 && modelTotal > 0) {
        g.fillStyle = PINK
        g.fillRect(M, barTop, W - M * 2, 44)
        g.fillStyle = '#fff'
        g.font = mono(26, 600)
        g.fillText(top[0][0], M + 18, barTop + 31)
        g.textAlign = 'right'
        g.fillText(`${Math.round((top[0][1] / modelTotal) * 100)}%`, W - M - 18, barTop + 31)
        g.textAlign = 'left'
        top.slice(1).forEach(([name, count], i) => {
          const y = barTop + 62 + i * 34
          g.font = mono(20)
          g.fillStyle = FG
          g.fillText(`${name} · ${Math.round((count / modelTotal) * 100)}%`, M, y + 8)
          g.fillStyle = INK
          g.fillRect(M, y + 16, (W - M * 2) * (count / top[0][1]), 12)
        })
      }
      // 年度称号
      const capY = H - 330
      g.fillStyle = FG
      g.font = mono(24)
      g.fillText('年 度 称 号', M, capY)
      g.font = mono(26)
      g.fillText(persona.subs[0]?.desc ?? '', M, capY + 42)
      g.fillStyle = PINK
      g.font = sans(64, 800)
      g.textAlign = 'right'
      g.fillText(persona.title, W - M, capY + 52)
      g.textAlign = 'left'
      // 底部
      g.strokeStyle = 'rgba(20,22,26,.18)'
      g.beginPath()
      g.moveTo(M, H - 132.5)
      g.lineTo(W - M, H - 132.5)
      g.stroke()
      g.font = mono(24)
      g.fillStyle = FG
      g.fillText('dsh · 本 机 会 话 日 志', M, H - 76)
      g.textAlign = 'right'
      g.fillText(`只 读 · ${p.generatedAt.slice(0, 10)} 生 成`, W - M, H - 76)
      g.textAlign = 'left'
      return cv
    }

    function makeYearReportOverlay(React) {
      const h = React.createElement
      const CLOSE_SVG = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', { d: 'm4 4 8 8M12 4l-8 8', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }))
      const DOW_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      const DOW_MON_FIRST = [1, 2, 3, 4, 5, 6, 0]
      const BALL_COLORS = ['#F05B9A', '#F5C84C', '#4FAE6A', '#8A6FE8', '#F28A3C', '#2E6BE6', '#E8443A']
      const fmtDay = (k) => (k ? `${Number(k.slice(5, 7))}月${Number(k.slice(8, 10))}日` : '—')
      const dowNameOf = (k) => DOW_NAMES[new Date(`${k}T00:00:00`).getDay()]

      const Cat = ({ style }) => h('div', { className: 'cat', style },
        h('i', { className: 'ear l' }), h('i', { className: 'ear r' }),
        h('div', { className: 'head' }),
        h('i', { className: 'eye l' }), h('i', { className: 'eye r' }),
        h('i', { className: 'blush l' }), h('i', { className: 'blush r' }),
        h('i', { className: 'tail' }))
      Cat.displayName = 'YrCat'

      /** 卡片顶栏：8 彩点（≤当前页实心、当前页加白环、之后虚线）+ 星/播放 + 章节名 + 彩蛋胶囊。 */
      const TopBar = ({ page, chapter, eggText, onGo }) => h('div', null,
        h('div', { className: 'topbar' },
          h('div', { className: 'dots' },
            Array.from({ length: 8 }, (_, i) => h('i', {
              key: i,
              className: `c${i + 1}${i + 1 <= page ? ' done' : ''}${i + 1 === page ? ' cur' : ''}`,
              onClick: () => onGo(i),
            }))),
          h('div', { className: 'top-icons' }, '☆ ▶')),
        h('div', { className: 'topbar2' },
          h('div', { className: 'chapter' }, chapter),
          h('div', null, h('span', { className: 'egg' }, eggText))))
      TopBar.displayName = 'YrTopBar'

      const Capsule = ({ left, mid, right, onNext }) => h('button', { type: 'button', className: 'capsule-cta', onClick: onNext },
        h('b', null, left), h('span', null, mid), h('span', null, right ?? '↑'))
      Capsule.displayName = 'YrCapsule'

      function YrReport({ payload, onClose }) {
        const persona = React.useMemo(() => yrPersonaOf(payload), [payload])
        const heat = React.useMemo(() => yrHeatCells(payload.days ?? {}, payload.peakDay), [payload])
        const [slide, setSlide] = React.useState(0)
        const [notice, setNotice] = React.useState('')
        const noticeTimer = React.useRef(0)
        const say = (text) => {
          setNotice(text)
          clearTimeout(noticeTimer.current)
          noticeTimer.current = setTimeout(() => setNotice(''), 3200)
        }
        React.useEffect(() => () => clearTimeout(noticeTimer.current), [])
        const go = (i) => setSlide(Math.max(0, Math.min(7, i)))
        const next = () => setSlide((s) => Math.min(7, s + 1))
        React.useEffect(() => {
          const onKey = (e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') setSlide((s) => Math.min(7, s + 1))
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') setSlide((s) => Math.max(0, s - 1))
          }
          window.addEventListener('keydown', onKey)
          return () => window.removeEventListener('keydown', onKey)
        }, [])
        /* 数据派生 */
        const days = payload.days ?? {}
        const monthTotals = Array(12).fill(0)
        for (const [k, v] of Object.entries(days)) monthTotals[Number(k.slice(5, 7)) - 1] += v
        const monthsActive = monthTotals.filter((v) => v > 0).length
        const monthMax = Math.max(...monthTotals)
        const peakMonth = yrPeakMonth(days)
        const dowPeakIdx = payload.dow.indexOf(Math.max(...payload.dow))
        const dowPeak = DOW_NAMES[dowPeakIdx]
        const dowMonFirst = DOW_MON_FIRST.map((i) => payload.dow[i] ?? 0)
        const dowMax = Math.max(...dowMonFirst)
        const avg = payload.activeDays > 0 ? Math.round(payload.turns / payload.activeDays) : 0
        const peakPct = payload.turns > 0 ? Math.max(1, Math.round((payload.peakTurns / payload.turns) * 100)) : 0
        const egg = eggCollectionInfo()
        const eggText = `🎁 彩蛋 ${egg.litCount}/${egg.total}`
        const accountLabel = yrWorkerLabel(payload)
        const shellPct = Math.round((persona.shellShare ?? 0) * 100)
        const top3 = payload.tools.slice(0, 3)
        const top1Pct = payload.toolTotal > 0 && top3.length > 0 ? Math.round((top3[0][1] / payload.toolTotal) * 100) : 0
        const topModels = payload.models.slice(0, 5)
        const modelTotal = payload.models.reduce((a, [, c]) => a + c, 0)
        const untilText = `${Number(payload.generatedAt.slice(5, 7))} 月 ${Number(payload.generatedAt.slice(8, 10))} 日`
        const monthLv = (v) => (v <= 0 ? '' : v === monthMax ? 'lv4' : v >= monthMax * 0.5 ? 'lv3' : v >= monthMax * 0.25 ? 'lv2' : 'lv1')
        const streakTail = payload.longestStreak >= 14 ? '，已经超过两周' : payload.longestStreak >= 10 ? '，快顶满两周' : payload.longestStreak >= 7 ? '，已经顶满一整周' : '，再加把劲就满一周'
        const saveCard = () => {
          try {
            yrRenderShareCard(payload, persona, heat).toBlob((blob) => {
              if (blob === null) { say('生成图片失败'); return }
              const a = document.createElement('a')
              a.href = URL.createObjectURL(blob)
              a.download = `dsh-${payload.year}-year-report.png`
              a.click()
              setTimeout(() => URL.revokeObjectURL(a.href), 5000)
              say('已保存 1080×1920 PNG 分享卡')
            }, 'image/png')
          } catch { say('生成图片失败') }
        }
        const copyCard = async () => {
          try {
            const blob = await new Promise((resolve) => yrRenderShareCard(payload, persona, heat).toBlob(resolve, 'image/png'))
            if (blob === null || typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) throw new Error('no clipboard')
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
            say('分享卡已复制到剪贴板')
          } catch {
            say('复制不可用，已改为保存图片')
            saveCard()
          }
        }
        const p8heat = heat.slice(-294)
        const slides = [
          /* 01 封面 */
          h('section', { key: 'p1', className: 'dsh-wb-yr-card p1' },
            h(TopBar, { page: 1, chapter: '01 · 封面', eggText, onGo: go }),
            h('div', { className: 'logo-row' },
              h('div', { className: 'logo-g' }, 'D'),
              h('div', { className: 'logo-tag' }, `DSH · ${payload.year} 年度报告`)),
            h('h1', { className: 'h1' }, '常驻的一年'),
            h('p', { className: 'sub' }, monthsActive >= 2
              ? `相遇的 ${monthsActive} 个月里，有 ${payload.activeDays} 天都有你的身影`
              : `从 ${payload.firstDate ?? '—'} 相遇，${payload.activeDays} 天都有你的身影`),
            h('div', { className: 'giant' }, String(payload.year)),
            h('div', { className: 'scene' },
              h('div', { className: 'cloud', style: { left: '10px', top: '24px', width: '86px', height: '26px' } }),
              h('div', { className: 'cloud', style: { right: '34px', top: '0', width: '64px', height: '20px' } }),
              h('span', { className: 'star', style: { left: '150px', top: '10px' } }, '✦'),
              h('span', { className: 'star', style: { right: '100px', top: '60px', fontSize: '12px' } }, '✦'),
              h('div', { className: 'balloon b1' }), h('div', { className: 'balloon b2' }), h('div', { className: 'balloon b3' }),
              h(Cat, null)),
            h(Capsule, { left: `${payload.year} · 年度报告`, mid: '下一章 · 全年对话', right: `上滑 · 共 8 章 ↑`, onNext: next })),
          /* 02 全年对话 */
          h('section', { key: 'p2', className: 'dsh-wb-yr-card p2' },
            h(TopBar, { page: 2, chapter: '02 · 全年对话', eggText, onGo: go }),
            h('div', { className: 'eyebrow' }, 'YEAR IN CONVERSATION'),
            h('div', { className: 'giant' }, yrFmt(payload.turns), h('small', null, '轮对话')),
            h('p', { className: 'sub', style: { color: '#6D7385' } }, `日均 ${avg} 轮，每一轮都算数`),
            h('div', { className: 'months' },
              peakMonth > 0 ? h('div', { className: 'sticker' }, `${peakMonth}月最忙`,
                h('small', null, `${fmtDay(payload.peakDay)} · ${payload.peakTurns}轮`)) : null,
              monthTotals.map((v, i) => h('div', { key: i, className: `m-cell ${monthLv(v)}` },
                v > 0 ? h('b', null, yrFmt(v)) : null,
                h('span', null, `${i + 1}月`)))),
            h('div', { className: 'p2-foot' },
              h('div', { className: 'mini-stats' },
                h('div', null, h('small', null, '活跃天数'), h('b', null, String(payload.activeDays))),
                h('div', null, h('small', null, '活跃日平均'), h('b', null, String(avg)))),
              h(Cat, null)),
            h(Capsule, { left: '02 · 全年对话', mid: '下一章 · 最忙的一天', onNext: next })),
          /* 03 最忙的一天 */
          h('section', { key: 'p3', className: 'dsh-wb-yr-card p3' },
            h(TopBar, { page: 3, chapter: '03 · 最忙的一天', eggText, onGo: go }),
            h('div', { className: 'eyebrow' }, 'PEAK DAY'),
            h('div', { className: 'giant' }, String(payload.peakTurns), h('small', null, '轮')),
            h('h1', { className: 'h1', style: { fontSize: '28px', marginTop: '12px' } }, '格外亮眼的一天'),
            h('p', { className: 'sub' }, `${fmtDay(payload.peakDay)} · ${dowNameOf(payload.peakDay)}`, h('br', null),
              `一天就拿下全年 ${peakPct}% 的对话`),
            h('span', { className: 'star', style: { right: '140px', top: '180px' } }, '✦'),
            h('span', { className: 'star', style: { right: '60px', top: '150px', fontSize: '12px' } }, '✦'),
            h('div', { className: 'tower' }),
            h(Cat, null),
            h('div', { className: 'clock' }),
            h('div', { className: 'week' },
              dowMonFirst.map((v, i) => h('div', { key: i, className: `wk${v === dowMax && v > 0 ? ' hot' : ''}` },
                h('i', { style: { height: `${Math.max(4, Math.round((v / Math.max(1, dowMax)) * 72))}px` } }),
                h('span', null, `周${'一二三四五六日'[i]}`)))),
            h(Capsule, { left: '03 · 最忙的一天', mid: '上滑看下一页', onNext: next })),
          /* 04 最长连续 */
          h('section', { key: 'p4', className: 'dsh-wb-yr-card p4' },
            h(TopBar, { page: 4, chapter: '04 · 最长连续', eggText, onGo: go }),
            h('div', { className: 'eyebrow' }, 'LONGEST STREAK'),
            h('div', { className: 'giant' }, String(payload.longestStreak), h('small', null, '天 · 不间断')),
            h('p', { className: 'sub', style: { color: '#6D7385' } },
              payload.streakFrom !== null && payload.streakFrom !== undefined
                ? `从 ${fmtDay(payload.streakFrom)} 到 ${fmtDay(payload.streakTo)}`
                : '还没有连成串的记录',
              h('br', null),
              `${Math.min(payload.longestStreak, 13)} 颗毛球连成一串${payload.longestStreak > 0 ? streakTail : ''}`),
            h(Cat, null),
            h('div', { className: 'caterpillar' },
              Array.from({ length: Math.min(Math.max(payload.longestStreak, 0), 13) }, (_, b) =>
                h('i', { key: b, className: 'ball', style: { background: BALL_COLORS[b % BALL_COLORS.length] } }))),
            h('div', { className: 'worm-note' }, '摸摸毛虫'),
            h(Capsule, { left: '04 · 最长连续', mid: '下一章 · 对话的节奏', onNext: next })),
          /* 05 token 消耗 */
          h('section', { key: 'p5', className: 'dsh-wb-yr-card p5' },
            h(TopBar, { page: 5, chapter: '05 · token 消耗', eggText, onGo: go }),
            h('div', { className: 'eyebrow' }, 'TOKEN BILL'),
            h('h1', { className: 'h1', style: { fontSize: '26px' } }, '燃料都烧在哪了'),
            h('div', { className: 'giant' }, yrFmtToken(payload.tin + payload.tout + payload.tcache), h('small', null, 'token')),
            h('p', { className: 'sub' }, `轮次完成率 ${payload.completionRate}%，有始有终`),
            h('div', { className: 'fuel' },
              h('div', {
                className: 'donut',
                style: { background: `conic-gradient(#F25D95 ${payload.cacheHit}%, rgba(255,255,255,.18) 0)` },
              },
                h('b', null, `${payload.cacheHit}%`),
                h('small', null, '缓存命中率')),
              h('div', { className: 'fuel-stats' },
                h('div', null, h('small', null, '输入'), h('b', null, yrFmtToken(payload.tin))),
                h('div', null, h('small', null, '输出'), h('b', null, yrFmtToken(payload.tout))),
                h('div', null, h('small', null, '缓存读'), h('b', null, yrFmtToken(payload.tcache))))),
            h(Cat, null),
            h(Capsule, { left: '05 · token 消耗', mid: '下一章 · 趁手工具', onNext: next })),
          /* 06 趁手工具 */
          h('section', { key: 'p6', className: 'dsh-wb-yr-card p6' },
            h(TopBar, { page: 6, chapter: '06 · 趁手工具', eggText, onGo: go }),
            h('div', { className: 'eyebrow' }, 'FAVORITE TOOL'),
            h('h1', { className: 'h1', style: { fontSize: '26px' } }, shellPct >= 50 ? '命令行原住民' : '头号趁手工具'),
            h('div', { className: 'giant' }, top3.length > 0 ? top3[0][0] : '—'),
            h('p', { className: 'sub' },
              `占全部工具调用的 ${top1Pct}%`, h('br', null),
              shellPct >= 50 ? `shell 三兄弟合计 ${shellPct}%，终端就是你的家` : `全年 ${yrFmt(payload.toolTotal)} 次工具调用`),
            h('div', { className: 'balloons' },
              top3.length > 0 ? h('div', { className: 'bl bl1' },
                h('b', null, `${top1Pct}%`), h('small', null, top3[0][0])) : null,
              top3.length > 1 ? h('div', { className: 'bl bl2' },
                h('b', null, `${Math.round((top3[1][1] / payload.toolTotal) * 100)}%`), h('small', null, top3[1][0])) : null,
              top3.length > 2 ? h('div', { className: 'bl bl3' },
                h('b', null, `${Math.round((top3[2][1] / payload.toolTotal) * 100)}%`), h('small', null, top3[2][0])) : null,
              h('div', { className: 'palette' },
                h('i', { style: { left: '10px', top: '12px', background: '#F05B9A' } }),
                h('i', { style: { left: '26px', top: '8px', background: '#F5C84C' } }),
                h('i', { style: { right: '12px', top: '14px', background: '#4FAE6A' } }),
                h('i', { style: { left: '18px', bottom: '10px', background: '#8A6FE8' } })),
              h(Cat, null)),
            h(Capsule, { left: '06 · 趁手工具', mid: '下一章 · 新的疆土', onNext: next })),
          /* 07 新的疆土 */
          h('section', { key: 'p7', className: 'dsh-wb-yr-card p7' },
            h(TopBar, { page: 7, chapter: '07 · 新的疆土', eggText, onGo: go }),
            h('div', { className: 'eyebrow' }, 'NEW TERRITORY'),
            h('div', { className: 'giant' }, String(payload.cwds), h('small', null, '个工作区')),
            h('p', { className: 'sub' }, `${payload.cwds} 颗种子已经发芽`, h('br', null), '每一个都是新的开始'),
            h('div', { className: 'field' },
              h('span', { className: 'maple' }, '🍁'),
              h(Cat, null),
              h('div', { className: 'can' }),
              h('i', { className: 'drop', style: { left: '150px', bottom: '118px' } }),
              h('i', { className: 'drop', style: { left: '162px', bottom: '106px' } }),
              h('i', { className: 'drop', style: { left: '172px', bottom: '96px' } }),
              h('div', { className: 'sprouts' },
                h('div', { className: 'sprout' }, h('i', { className: 'flower', style: { background: '#F05B9A' } }), h('i', { className: 'stem' })),
                h('div', { className: 'sprout' }, h('i', { className: 'leaf' }), h('i', { className: 'stem', style: { height: '20px' } })),
                h('div', { className: 'sprout' }, h('i', { className: 'flower', style: { background: '#F5C84C' } }), h('i', { className: 'stem', style: { height: '32px' } })),
                h('div', { className: 'sprout' }, h('i', { className: 'leaf' }), h('i', { className: 'stem', style: { height: '18px' } })),
                h('div', { className: 'sprout' }, h('i', { className: 'flower', style: { background: '#8A6FE8' } }), h('i', { className: 'stem' })),
                h('div', { className: 'sprout' }, h('i', { className: 'flower', style: { background: '#F28A3C' } }), h('i', { className: 'stem', style: { height: '24px' } }))),
              h(Capsule, { left: '07 · 新的疆土', mid: '最后一章 · 我的 2026', onNext: next }))),
          /* 08 DSH 极简收尾页 */
          h('section', { key: 'p8', className: 'dsh-wb-yr-card p8' },
            h('div', { className: 'd-hd' }, h('b', null, 'DSH'), h('span', null, `${payload.year} · 年度报告`)),
            h('div', { className: 'd-title' }, `我的 ${payload.year}`),
            h('div', { className: 'd-user' }, `${accountLabel} · 从 ${payload.firstDate ?? '—'} 相遇`),
            h('div', { className: 'd-range' }, `全年使用 · 截至 ${untilText}`),
            h('div', { className: 'd-giant' }, h('b', null, yrFmt(payload.turns)), h('span', null, '轮 对 话')),
            h('div', { className: 'd-heat' },
              p8heat.map((c) => h('i', {
                key: c.key,
                className: c.future ? '' : c.level === 'pk' ? 'pk' : c.level === 'l4' ? 'a3' : c.level === 'l3' ? 'a2' : c.level === 'l2' ? 'a1' : c.level === 'l1' ? 'a1' : '',
                title: `${c.key} · ${c.n} 轮`,
              }))),
            h('div', { className: 'd-heatnote' }, h('span', null, '少'), h('span', null, '多')),
            h('div', { className: 'd-s4' },
              h('div', null, h('small', null, '最长连续'), h('b', null, `${payload.longestStreak} 天`)),
              h('div', null, h('small', null, '最活跃月份'), h('b', null, `${peakMonth} 月`)),
              h('div', null, h('small', null, '最爱周几'), h('b', null, dowPeak)),
              h('div', null, h('small', null, '活跃天数'), h('b', null, `${payload.activeDays} 天`))),
            topModels.length > 0 ? h('div', { className: 'd-bar1' },
              h('span', null, topModels[0][0]),
              h('span', null, `${Math.round((topModels[0][1] / modelTotal) * 100)}%`)) : null,
            topModels.slice(1).map(([name, count]) => h('div', { className: 'd-bar2', key: name },
              h('div', { className: 'lab' },
                h('em', null, name),
                h('span', null, `${Math.round((count / modelTotal) * 100)}%`)),
              h('i', { style: { width: `${Math.max(4, Math.round((count / topModels[0][1]) * 100))}%` } }))),
            h('div', { className: 'd-title2' },
              h('div', null,
                h('small', null, '年 度 称 号'),
                h('p', null, persona.subs[0]?.desc ?? `${payload.activeDays} 个活跃日`)),
              h('b', null, persona.title)),
            h('div', { className: 'd-ft' },
              h('span', null, 'dsh · 本机会话日志'),
              h('span', null, `只读 · ${payload.generatedAt.slice(0, 10)} 生成`))),
        ]
        return h('div', { className: 'dsh-wb-yr-navy' },
          h('button', { type: 'button', className: 'dsh-wb-yr-close', onClick: onClose, 'aria-label': '关闭年报' }, CLOSE_SVG),
          h('div', { className: 'dsh-wb-yr-phone' },
            h('div', { className: 'dsh-wb-yr-cardwrap', key: slide }, slides[slide]),
            h('div', { className: 'actions' },
              h('button', { type: 'button', className: 'abtn replay', onClick: () => go(0) }, '重播'),
              h('button', { type: 'button', className: 'abtn save', onClick: saveCard }, '保存这一页'),
              h('button', { type: 'button', className: 'abtn share', onClick: () => { void copyCard() } }, '分享给好友')),
            h('div', { className: `toast${notice !== '' ? ' on' : ''}` }, notice)))
      }
      YrReport.displayName = 'YrReport'

      function YrOverlay({ onClose }) {
        const [phase, setPhase] = React.useState('loading')
        const [payload, setPayload] = React.useState(null)
        const [prog, setProg] = React.useState(null)
        const [round, setRound] = React.useState(0)
        React.useEffect(() => {
          let cancelled = false
          fetch(YR_FETCH, { headers: { 'x-dsh-workbuddy': 'dsh' }, signal: AbortSignal.timeout(180000) })
            .then(async (res) => {
              if (!res.ok) throw new Error(`HTTP ${res.status}`)
              return res.json()
            })
            .then((data) => {
              if (cancelled) return
              setPayload(data)
              setPhase('ready')
            })
            .catch(() => { if (!cancelled) setPhase('error') })
          return () => { cancelled = true }
        }, [round])
        // 加载期间轮询扫描进度（host /progress）；拿不到就只显示不定态进度条。
        React.useEffect(() => {
          if (phase !== 'loading') return undefined
          let live = true
          const poll = () => {
            fetch(YR_PROGRESS, { headers: { 'x-dsh-workbuddy': 'dsh' }, signal: AbortSignal.timeout(8000) })
              .then((res) => (res.ok ? res.json() : null))
              .then((j) => {
                if (live && j !== null && Number.isSafeInteger(j.total) && j.total > 0) setProg(j)
              })
              .catch(() => { /* 进度拿不到不影响主请求 */ })
          }
          poll()
          const timer = setInterval(poll, 700)
          return () => { live = false; clearInterval(timer) }
        }, [phase, round])
        React.useEffect(() => {
          const onKey = (e) => { if (e.key === 'Escape') onClose() }
          window.addEventListener('keydown', onKey)
          const prevOverflow = document.body.style.overflow
          document.body.style.overflow = 'hidden'
          return () => {
            window.removeEventListener('keydown', onKey)
            document.body.style.overflow = prevOverflow
          }
        }, [onClose])
        return h('div', { className: 'dsh-wb-yr-layer dsh-wb-yr-open' },
          phase === 'ready' && payload !== null
            ? h(YrReport, { payload, onClose })
            : h('div', { className: 'dsh-wb-yr-navy' },
              h('button', { type: 'button', className: 'dsh-wb-yr-close', onClick: onClose, 'aria-label': '关闭年报' }, CLOSE_SVG),
              h('div', { className: 'dsh-wb-yr-phone' },
                h('div', { className: 'loading' },
                  phase === 'loading'
                    ? h('div', null,
                      h('div', { className: 'load-line' },
                        prog !== null && prog.total > 0
                          ? `已扫描 ${prog.done} / ${prog.total} 个会话文件 · ${Math.round((prog.done / prog.total) * 100)}%`
                          : '正在扫描本机会话日志…'),
                      h('div', { className: `loadbar${prog !== null && prog.total > 0 ? '' : ' ind'}` },
                        h('i', prog !== null && prog.total > 0 ? { style: { width: `${Math.round((prog.done / prog.total) * 100)}%` } } : null)),
                      h('div', { className: 'load-note' }, '首次全量扫描约需半分钟，之后只重扫变动文件'))
                    : h('div', { className: 'load-err' }, '年报数据加载失败（首次扫描全量日志可能需要一两分钟）',
                      h('button', { type: 'button', onClick: () => { setPhase('loading'); setRound((x) => x + 1) } }, '重试'))))))
      }

      return YrOverlay
    }

    function makeYearReportEntry(React) {
      const h = React.createElement
      const YrOverlay = makeYearReportOverlay(React)
      const YR_ICON = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('rect', { x: 2.5, y: 3, width: 11, height: 10.5, rx: 1.5, fill: 'none', stroke: 'currentColor', strokeWidth: 1.2 }),
        h('path', { d: 'M2.5 6h11', stroke: 'currentColor', strokeWidth: 1.2 }),
        h('path', { d: 'M5.2 8.6v3M8 7.6v4M10.8 9.6v2', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round' }))
      return function WorkBuddyYearReportEntry() {
        const [open, setOpen] = React.useState(false)
        const [, force] = React.useReducer((x) => x + 1, 0)
        React.useEffect(() => {
          const fn = () => force()
          gateListeners.add(fn)
          return () => { gateListeners.delete(fn) }
        }, [])
        // 与概览卡同约束：只在新会话页（composerHero 布局）挂入口，
        // 聊天页输入卡的 transform 祖先会把 position:fixed 困成局部定位。
        const inHero = document.querySelector('[class*="composerHero"]') !== null
        if (!petsEnabled() || Date.now() >= YR_DEADLINE || !inHero) return null
        return h('div', { style: { display: 'contents' } },
          h('button', {
            type: 'button',
            className: 'dsh-wb-yr-entry',
            title: '2026 年度使用报告',
            'aria-label': '年度使用报告',
            'aria-haspopup': 'dialog',
            'aria-expanded': open,
            onClick: () => setOpen(true),
          }, YR_ICON),
          open ? h(YrOverlay, { onClose: () => setOpen(false) }) : null)
      }
    }

    /** 年报悬浮气泡：贴在立牌（perch）旁边，2026-12-24 他要求加（工具行入口找不到）。
        点气泡本体开年报；× 永久关闭（localStorage 记 dismissed，活动到期反正也消失）。 */
    const YR_BUBBLE_KEY = 'dsh-workbuddy-theme:yr-bubble'
    function yrBubbleDismissed() {
      try { return localStorage.getItem(YR_BUBBLE_KEY) === '1' } catch { return false }
    }

    function makeYearReportBubble(React) {
      const h = React.createElement
      const YrOverlay = makeYearReportOverlay(React)
      return function WorkBuddyYearReportBubble() {
        const [open, setOpen] = React.useState(false)
        const [dismissed, setDismissed] = React.useState(yrBubbleDismissed)
        const [, force] = React.useReducer((x) => x + 1, 0)
        React.useEffect(() => {
          const fn = () => force()
          gateListeners.add(fn)
          return () => { gateListeners.delete(fn) }
        }, [])
        if (!petsEnabled() || Date.now() >= YR_DEADLINE || dismissed) return null
        const dismiss = (event) => {
          event.stopPropagation()
          try { localStorage.setItem(YR_BUBBLE_KEY, '1') } catch { /* 隐私模式写不了，忽略 */ }
          setDismissed(true)
        }
        return h('div', { style: { display: 'contents' } },
          h('div', {
            className: 'dsh-wb-yr-bubble',
            role: 'button',
            tabIndex: 0,
            'aria-label': '打开你的 2026 年度使用报告',
            onClick: () => setOpen(true),
            onKeyDown: (event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return
              event.preventDefault()
              setOpen(true)
            },
          },
            h('span', { className: 'dsh-wb-yr-bubble-text' }, '你的 2026 年报出炉了'),
            h('span', { className: 'dsh-wb-yr-bubble-cta' }, '点击查看 →'),
            h('button', {
              type: 'button',
              className: 'dsh-wb-yr-bubble-x',
              'aria-label': '关闭并不再提示',
              title: '关闭并不再提示',
              onClick: dismiss,
            }, '×')),
          open ? h(YrOverlay, { onClose: () => setOpen(false) }) : null)
      }
    }

    /** 宠物立牌：挂 conversation.input.dock（与 theme 的 cwd 名片同槽位各挂各的）。
     *  CSS §32 把它 absolute 摆到新会话输入卡右上角（hero 门控显示），
     *  对话页 hero 卸载时随槽位一起消失。
     *  指针口径（彩蛋 E01/E02 共用）：
     *  - click：按下至抬起 <300ms 且未移动 → 打开设置 + 记一次连点；
     *  - longpress：持续按下 ≥2000ms → 今日运势（不打开设置），清空连点计数；
     *  - 300ms～2000ms 的抬起视为无效交互，不进任何计数。 */
    /** 立牌身份牌：把散在各模块的数据收拢到宠物身上——宠物名、两个游戏的
     *  最高分、彩蛋收集进度、连续打卡天数。纯展示，点开即看，不参与养成。
     *  最高分 key 与概览卡共用（25-overview 的 BEST_KEY/TETRIS_BEST_KEY）。 */
    function readPerchBest(key) {
      try {
        const n = Number(localStorage.getItem(key))
        return Number.isSafeInteger(n) && n > 0 ? n : 0
      } catch { return 0 }
    }

    function makePerch(React) {
      /* pet 模块级缓存：dock 槽位若随宿主重渲染整个重挂载，useState(null)
         会先渲染一拍 null 再等异步 petInfo 回来——立牌凭空消失又出现，
         同样是「闪一下」（2026-12-15 修复）。缓存让重挂载立即出图。 */
      let lastPet = null
      // 年报气泡组件类型在 makePerch 层级建一次：放渲染里每次新建类型会整树重挂载。
      const YearReportBubble = makeYearReportBubble(React)
      return function WorkBuddyPerch() {
        const h = React.createElement
        const [pet, setPet] = React.useState(lastPet)
        const [cardOpen, setCardOpen] = React.useState(false)
        const [, force] = React.useReducer((x) => x + 1, 0)
        const pressRef = React.useRef(null)
        const idRef = React.useRef(null)
        React.useEffect(() => {
          let live = true
          const load = () => {
            petInfo().then((info) => {
              if (!live) return
              lastPet = selectedPet(info)
              setPet(lastPet)
            })
          }
          load()
          petListeners.add(load)
          // 彩蛋进度/连续天数变化走 gateListeners 广播，身份牌跟着刷新。
          gateListeners.add(force)
          return () => {
            live = false
            petListeners.delete(load)
            gateListeners.delete(force)
            if (pressRef.current !== null && pressRef.current.timer !== null) {
              clearTimeout(pressRef.current.timer)
            }
          }
        }, [])
        React.useEffect(() => {
          if (!cardOpen) return undefined
          const onDocDown = (event) => {
            const target = event.target instanceof Element ? event.target : null
            // 右键立牌本身不参与「点外部关闭」：mousedown 先于 contextmenu，
            // 否则右键关卡的开关会被这里先关掉再被 contextmenu 拨回来，永远关不上。
            if (target !== null && target.closest('.dsh-wb-perch') !== null) return
            if (idRef.current !== null && !idRef.current.contains(event.target)) setCardOpen(false)
          }
          document.addEventListener('mousedown', onDocDown)
          return () => document.removeEventListener('mousedown', onDocDown)
        }, [cardOpen])
        if (pet === null) return null
        /* 立牌是 absolute 定位，锚点是 .dsh-wb-actions（position:relative）；
           拆分后与 theme 的 cwd 名片各挂各的容器，这层包装必须自己带。 */
        const onPointerDown = (event) => {
          if (event.button !== 0) return
          pressRef.current = {
            at: Date.now(),
            moved: false,
            long: false,
            startX: event.clientX,
            startY: event.clientY,
            timer: setTimeout(() => {
              if (pressRef.current === null || pressRef.current.moved) return
              pressRef.current.long = true
              pressRef.current.timer = null
              const text = eggsPerchFortune(pet.name)
              if (text !== null) eggShowPerchNote(text)
            }, 2000),
          }
        }
        const onPointerMove = (event) => {
          const press = pressRef.current
          if (press === null || press.moved) return
          const dx = event.clientX - press.startX
          const dy = event.clientY - press.startY
          if (Math.abs(dx) + Math.abs(dy) > 8) {
            press.moved = true
            if (press.timer !== null) { clearTimeout(press.timer); press.timer = null }
          }
        }
        const onPointerUp = () => {
          const press = pressRef.current
          if (press === null) return
          pressRef.current = null
          if (press.timer !== null) clearTimeout(press.timer)
          const dt = Date.now() - press.at
          // 长按已触发：运势已出、连点已清，抬起不做事。
          if (press.long) return
          // 移动过的手势是拖动意图，什么也不算。
          if (press.moved) return
          // click：打开设置 + 连点计数；300ms～2000ms 是无效交互，两边都不进。
          if (dt < 300) {
            setCardOpen(false)
            openFamiliarsSettings()
            eggsOnPerchClick()
          }
        }
        // 身份牌挂在立牌上：右键立牌开合，屏蔽原生右键菜单。
        const onContextMenu = (event) => {
          event.preventDefault()
          setCardOpen((open) => !open)
        }
        const onPointerCancel = () => {
          const press = pressRef.current
          if (press !== null && press.timer !== null) clearTimeout(press.timer)
          pressRef.current = null
        }
        // 键盘激活（Enter/空格）兜底：鼠标走 pointer 链路，detail=0 的 click 只在键盘时补开设置。
        const onClick = (event) => {
          if (event.detail === 0) openFamiliarsSettings()
        }
        const idRow = (label, value) => h('div', { className: 'dsh-wb-perch-idrow' },
          h('span', null, label),
          h('span', null, value))
        // 最高分 key 与概览卡同源（25-overview 内的局部常量，这里按约定字面量取用）。
        const snakeBest = readPerchBest('dsh-workbuddy-theme:snake-best')
        const tetrisBest = readPerchBest('dsh-workbuddy-theme:tetris-best')
        const eggInfo = eggCollectionInfo()
        const streak = eggStreakDays()
        return h('div', { className: 'dsh-wb-actions' },
          h('button', {
            type: 'button',
            className: 'dsh-wb-perch',
            title: pet.name + ' · 左键打开设置 · 右键身份牌',
            'aria-label': '打开 Familiars 设置',
            style: petFrameStyle(pet, 72),
            onPointerDown,
            onPointerMove,
            onPointerUp,
            onPointerCancel,
            onClick,
            onContextMenu,
          }),
          cardOpen ? h('div', { className: 'dsh-wb-perch-idcard', ref: idRef },
            idRow('宠物', pet.name),
            idRow('贪吃蛇最高', snakeBest > 0 ? String(snakeBest) : '还没玩过'),
            idRow('方块最高', tetrisBest > 0 ? String(tetrisBest) : '还没玩过'),
            idRow('彩蛋收集', `${eggInfo.litCount}/${eggInfo.total} · ${eggInfo.rating}`),
            idRow('连续打卡', streak > 0 ? `${streak} 天` : '今天第一天'),
          ) : null,
          h(YearReportBubble, null),
        )
      }
    }

    /** 彩蛋系统：15 条隐藏规则、收集册与气泡队列。
     *  判定全在浏览器侧；宿主只提供整份持久化（/dsh-familiars/eggs/state）
     *  与桌宠窗指令通道（deskpet/action、deskpet/toast）。
     *  编号 E01–E15 固定，保持稀有性；文案集中在 EGG_TEXT/EGG_FORTUNES 一处。 */
    const EGGS_API = '/dsh-familiars/eggs/state'
    const EGGS_CACHE_KEY = 'dsh-workbuddy-theme:eggs-state'

    /* 彩蛋无开关（他定案：彩蛋不需要开关，固定常开）；pets 总开关撤部件时
       立牌/概览入口本来就不渲染，事件源消失自然不触发。 */
    function eggsEnabled() { return true }

    /* 文案表：气泡单条 ≤24 字，立牌单行 ≤16 字。 */
    const EGG_TEXT = {
      E01: ['手痒了吧？歇一会儿', '连点五下，它都听见了', '再点要收按摩费了'],
      E03: '就差 10 分破整百，可惜',
      E04: '四行！漂亮的一次清屏',
      E05: '撞到自己了，转弯别急',
      E06: '新纪录！给你鼓掌',
      E07: '都这个点了，还不睡？',
      E08: '早啊，今日份元气到账',
      E10: '集齐全部宠物，集邮家！',
      E11: '它听见你叫它名字了',
      E12: '彩蛋全收集！你是最强的',
      E13: '数字被你逮住啦！',
      E14: '拳头比我快！',
      E15: '手速刷新纪录！',
    }
    const EGG_FORTUNES = [
      '大吉：适合开工', '中吉：稳步推进', '小吉：小有收获', '吉：平常心就好',
      '末吉：慢一点更稳', '凶：别硬撑，先喝水', '大凶：今天宜摸鱼', '吉：灵感在路上',
      '小凶：记得保存草稿', '中吉：贵人是好工具', '大吉：适合发版', '平：适合整理桌面',
    ]
    const EGG_DEFS = [
      { id: 'E01', name: '手痒', once: false },
      { id: 'E02', name: '今日运势', once: false },
      { id: 'E03', name: '就差一点', once: false },
      { id: 'E04', name: '四行！', once: false },
      { id: 'E05', name: '自己撞自己', once: false },
      { id: 'E06', name: '新纪录', once: true },
      { id: 'E07', name: '还不睡', once: false },
      { id: 'E08', name: '早起鸟', once: false },
      { id: 'E09', name: '连续打卡', once: true },
      { id: 'E10', name: '集邮家', once: false },
      { id: 'E11', name: '关键词', once: false },
      { id: 'E12', name: '全收集', once: true },
      { id: 'E13', name: '数字捕手', once: true },
      { id: 'E14', name: '拳头最快', once: true },
      { id: 'E15', name: '反应之王', once: true },
    ]
    const EGG_DEF_MAP = Object.fromEntries(EGG_DEFS.map((d) => [d.id, d]))
    const EGG_STREAK_TIERS = [3, 7, 30]

    function defaultEggState() {
      return {
        version: 1,
        eggs: {},
        streak: { days: 0, lastOpenDate: '', maxSeenDate: '' },
        triedPets: [],
        awards: {},
        settings: { enabled: true, muteBubble: false },
      }
    }
    let eggState = defaultEggState()
    let eggStateLoaded = false
    let eggSaveTimer = null

    function eggNormalizeState(raw) {
      const base = defaultEggState()
      if (raw === null || typeof raw !== 'object') return base
      if (raw.eggs !== null && typeof raw.eggs === 'object' && !Array.isArray(raw.eggs)) base.eggs = raw.eggs
      if (raw.streak !== null && typeof raw.streak === 'object') {
        base.streak.days = Number(raw.streak.days) || 0
        base.streak.lastOpenDate = typeof raw.streak.lastOpenDate === 'string' ? raw.streak.lastOpenDate : ''
        base.streak.maxSeenDate = typeof raw.streak.maxSeenDate === 'string' ? raw.streak.maxSeenDate : ''
      }
      if (Array.isArray(raw.triedPets)) base.triedPets = raw.triedPets.filter((id) => typeof id === 'string')
      if (raw.awards !== null && typeof raw.awards === 'object' && !Array.isArray(raw.awards)) base.awards = raw.awards
      return base
    }

    /* 宿主接口优先；宿主未重启（接口 404）时退回 localStorage 镜像，
       功能不瘸，重启后镜像会盖回宿主。 */
    function eggLoad() {
      if (eggStateLoaded) return Promise.resolve()
      return jsonOrNull(EGGS_API)
        .then((info) => {
          if (info !== null && typeof info === 'object' && 'state' in info) {
            eggState = eggNormalizeState(info.state)
          } else {
            let cached = null
            try { cached = JSON.parse(localStorage.getItem(EGGS_CACHE_KEY) || 'null') } catch { cached = null }
            eggState = eggNormalizeState(cached)
          }
          eggStateLoaded = true
        })
        .catch(() => { eggStateLoaded = true })
    }
    function eggSave() {
      try { localStorage.setItem(EGGS_CACHE_KEY, JSON.stringify(eggState)) } catch { /* 写不了忽略 */ }
      if (eggSaveTimer !== null) clearTimeout(eggSaveTimer)
      eggSaveTimer = setTimeout(() => {
        eggSaveTimer = null
        fetch(EGGS_API, {
          method: 'PUT',
          headers: { 'x-dsh-workbuddy': 'dsh', 'content-type': 'application/json' },
          body: JSON.stringify(eggState),
          cache: 'no-store',
        }).catch(() => { /* 宿主接口未就绪时只留镜像 */ })
      }, 400)
    }

    /* ---------------- 触发记录与节流 ---------------- */

    const EGG_REPEAT_GAP_MS = 10 * 60 * 1000   // 可重复彩蛋同编号最小间隔
    const EGG_BUBBLE_GAP_MS = 8 * 1000         // 任意两条气泡最小间隔（一次性豁免）
    const EGG_ONCE_DELAY_MS = 4 * 1000         // 一次性彩蛋固定延迟
    const EGG_SHOW_MS = 3800
    let eggBubbleBusyUntil = 0

    function eggDateKey(d) {
      const p = (n) => String(n).padStart(2, '0')
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
    }
    function eggDaysDiff(a, b) {
      if (a === '' || b === '') return null
      const ta = new Date(a + 'T00:00:00').getTime()
      const tb = new Date(b + 'T00:00:00').getTime()
      if (!Number.isFinite(ta) || !Number.isFinite(tb)) return null
      return Math.round((tb - ta) / 86400000)
    }

    /** 记录一次触发。返回 true=这次算数（一次性未触发过、间隔达标）。
     *  opts.scope：E06 按 snake/tetris 各记一次；opts.tier：E09 每档一次。 */
    function eggRecord(id, opts) {
      const def = EGG_DEF_MAP[id]
      if (def === undefined) return false
      const now = Date.now()
      const scope = opts !== undefined && typeof opts.scope === 'string' ? opts.scope : null
      const tier = opts !== undefined && typeof opts.tier === 'number' ? opts.tier : null
      let rec = eggState.eggs[id]
      if (tier !== null) {
        if (rec !== undefined && Array.isArray(rec.tiers) && rec.tiers.includes(tier)) return false
        if (rec === undefined) rec = { firstAt: now, lastAt: now, count: 0, once: true, tiers: [] }
        rec.tiers.push(tier)
        rec.count = rec.tiers.length
        rec.lastAt = now
        if (rec.firstAt === undefined) rec.firstAt = now
        eggState.eggs[id] = rec
        eggSave()
        return true
      }
      if (scope !== null) {
        if (rec !== undefined && rec.scopes !== undefined && rec.scopes[scope] !== undefined) return false
        if (rec === undefined) rec = { firstAt: now, lastAt: now, count: 0, once: def.once, scopes: {} }
        rec.scopes[scope] = now
        rec.count = Object.keys(rec.scopes).length
        rec.lastAt = now
        if (rec.firstAt === undefined) rec.firstAt = now
        eggState.eggs[id] = rec
        eggSave()
        return true
      }
      if (def.once && rec !== undefined) return false
      if (!def.once && rec !== undefined && now - Number(rec.lastAt || 0) < EGG_REPEAT_GAP_MS) return false
      if (rec === undefined) rec = { firstAt: now, lastAt: now, count: 0, once: def.once }
      rec.count = (Number(rec.count) || 0) + 1
      rec.lastAt = now
      if (rec.firstAt === undefined) rec.firstAt = now
      eggState.eggs[id] = rec
      eggSave()
      return true
    }

    function eggPlayBubble(text) {
      const play = () => {
        if (petWindowEnabled() || petWindowOpenKnown) {
          petWindowRequest('toast', { text }).then((result) => {
            if (result === null || result.open !== true) eggShowLocalToast(text)
          })
          return
        }
        eggShowLocalToast(text)
      }
      play()
    }

    /** 气泡输出：可重复彩蛋遵守 8 秒间隔（同刻多余丢弃），
     *  一次性彩蛋固定延迟 4 秒入队、豁免间隔。 */
    function eggShowBubble(id, text) {
      const def = EGG_DEF_MAP[id]
      const now = Date.now()
      if (def !== undefined && def.once) {
        const start = Math.max(now, eggBubbleBusyUntil) + EGG_ONCE_DELAY_MS
        eggBubbleBusyUntil = start + EGG_SHOW_MS
        setTimeout(() => eggPlayBubble(text), start - now)
        return
      }
      if (now < eggBubbleBusyUntil) return
      eggBubbleBusyUntil = now + EGG_SHOW_MS
      setTimeout(() => eggPlayBubble(text), 0)
    }

    let eggLocalToastEl = null
    function eggShowLocalToast(text) {
      try {
        if (eggLocalToastEl !== null) eggLocalToastEl.remove()
        const el = document.createElement('div')
        el.className = 'dsh-wb-egg-toast'
        el.textContent = text
        document.body.appendChild(el)
        eggLocalToastEl = el
        setTimeout(() => el.classList.add('out'), EGG_SHOW_MS - 350)
        setTimeout(() => { if (eggLocalToastEl === el) eggLocalToastEl = null; el.remove() }, EGG_SHOW_MS)
      } catch { /* DOM 不可用时静默 */ }
    }

    /** 宠物动作：桌宠窗开着才点播；关着降级为立牌文本。 */
    function eggPlayAction(name, fallbackText) {
      if (petWindowEnabled() || petWindowOpenKnown) {
        petWindowRequest('action', { action: name }).then((result) => {
          if (result === null || result.open !== true) eggShowPerchNote(fallbackText)
        })
        return
      }
      eggShowPerchNote(fallbackText)
    }

    let eggPerchNoteEl = null
    function eggShowPerchNote(text) {
      try {
        const anchor = document.querySelector('.dsh-wb-actions')
        if (anchor === null || text === '') { eggShowLocalToast(text); return }
        if (eggPerchNoteEl !== null) eggPerchNoteEl.remove()
        const el = document.createElement('div')
        el.className = 'dsh-wb-perch-note'
        el.textContent = text
        anchor.appendChild(el)
        eggPerchNoteEl = el
        setTimeout(() => { if (eggPerchNoteEl === el) eggPerchNoteEl = null; el.remove() }, 4000)
      } catch { /* 立牌不在场就走应用内提示 */ eggShowLocalToast(text) }
    }

    /** 记录 + 输出一体化：返回 true=本次生效。 */
    function eggEmit(id, text, opts) {
      if (!eggsEnabled()) return false
      const fresh = eggRecord(id, opts)
      if (!fresh) return false
      eggShowBubble(id, text)
      checkEgg12()
      notifyGate()
      return true
    }

    function checkEgg12() {
      if (eggState.awards.E12 !== undefined) return
      const done = EGG_DEFS.every((d) => d.id === 'E12' || eggState.eggs[d.id] !== undefined)
      if (!done) return
      eggState.awards.E12 = { at: Date.now() }
      eggState.eggs.E12 = { firstAt: Date.now(), lastAt: Date.now(), count: 1, once: true }
      eggSave()
      eggShowBubble('E12', EGG_TEXT.E12)
      notifyGate()
    }

    /* ---------------- E01 / E02：立牌 ---------------- */

    let perchClickCount = 0
    let perchClickLastAt = 0
    function eggsPerchResetClicks() {
      perchClickCount = 0
      perchClickLastAt = 0
    }
    /** 单击（<300ms 未移动）：打开设置的同时记一次连点。 */
    function eggsOnPerchClick() {
      const now = Date.now()
      perchClickCount = now - perchClickLastAt < 800 ? perchClickCount + 1 : 1
      perchClickLastAt = now
      if (perchClickCount >= 5) {
        perchClickCount = 0
        eggEmit('E01', EGG_TEXT.E01[Math.floor(Math.random() * EGG_TEXT.E01.length)])
      }
    }
    /** 长按触发时清空连点计数（同一手势不两边算）。 */
    function eggsPerchFortune(petName) {
      if (!eggsEnabled()) return null
      const today = eggDateKey(new Date())
      let seed = 0
      const src = today + '|' + petName
      for (let i = 0; i < src.length; i++) seed = (seed * 31 + src.charCodeAt(i)) >>> 0
      const text = EGG_FORTUNES[seed % EGG_FORTUNES.length]
      eggsPerchResetClicks()
      // 运势走立牌通道不走气泡：直接记录，不占用气泡队列。
      if (eggRecord('E02')) {
        checkEgg12()
        notifyGate()
      }
      return text
    }

    /* ---------------- E03–E06：小游戏 ---------------- */

    /** 游戏结束上报。返回游戏内提示文案（结束浮层加一行）；气泡/动作在此函数内发。 */
    function eggsOnGameEnd(info) {
      if (!eggsEnabled()) return []
      const hints = []
      const candidates = []
      if (info.type === 'snake') {
        if (info.score > 0 && info.score % 100 === 90) candidates.push({ id: 'E03', text: EGG_TEXT.E03 })
        if (info.cause === 'self') candidates.push({ id: 'E05', text: EGG_TEXT.E05 })
      } else if (info.type === 'tetris') {
        if (info.maxClear === 4) candidates.push({ id: 'E04', text: EGG_TEXT.E04 })
      }
      // 同一时刻多条命中：按编号取第一条，其余丢弃。
      candidates.sort((a, b) => (a.id < b.id ? -1 : 1))
      if (candidates.length > 0) {
        const first = candidates[0]
        if (eggEmit(first.id, first.text)) hints.push(first.text)
      }
      // E06 一次性：不参与丢弃，两个游戏各记一次。
      if (info.priorBest > 0 && info.score > info.priorBest) {
        const scope = info.type === 'tetris' ? 'tetris' : 'snake'
        if (eggEmit('E06', EGG_TEXT.E06, { scope })) {
          hints.push(EGG_TEXT.E06)
          eggPlayAction('hop', EGG_TEXT.E06)
        }
      }
      return hints
    }

    /* ---------------- E07 / E08 / E09：时段与连续打卡 ---------------- */

    function eggDailyCheck() {
      if (!eggsEnabled()) return
      const now = new Date()
      const today = eggDateKey(now)
      const hour = now.getHours()
      const slot = hour < 5 ? 'E07' : (hour >= 5 && hour < 8 ? 'E08' : null)
      if (slot !== null) {
        const rec = eggState.eggs[slot]
        if (rec === undefined || rec.lastFiredDate !== today) {
          const fresh = eggRecord(slot)
          if (fresh) {
            eggState.eggs[slot].lastFiredDate = today
            eggSave()
            eggShowBubble(slot, EGG_TEXT[slot])
            checkEgg12()
            notifyGate()
          }
        }
      }
      const s = eggState.streak
      if (s.lastOpenDate === today) return
      if (s.maxSeenDate !== '' && today < s.maxSeenDate) {
        // 时钟回拨：不计数也不清零，maxSeenDate 只增不减。
        s.lastOpenDate = today
        eggSave()
        return
      }
      const diff = eggDaysDiff(s.lastOpenDate, today)
      s.days = diff === 1 ? s.days + 1 : 1
      if (s.maxSeenDate === '' || today > s.maxSeenDate) s.maxSeenDate = today
      s.lastOpenDate = today
      eggSave()
      for (const tier of EGG_STREAK_TIERS) {
        if (s.days >= tier) {
          eggEmit('E09', `连续打卡 ${tier} 天，保持！`, { tier })
        }
      }
    }
    function eggsOnOverviewOpen() {
      eggDailyCheck()
    }

    /* ---------------- E10：集邮家（9 只宠物各选中一次） ---------------- */

    function eggsOnPetSelect(id) {
      if (!eggsEnabled() || typeof id !== 'string' || id === '') return
      if (!eggState.triedPets.includes(id)) {
        eggState.triedPets.push(id)
        eggSave()
      }
      petInfo().then((info) => {
        const total = (info !== null && Array.isArray(info.pets) ? info.pets : []).length
        // 目录里至少两只才玩集邮；只有一只时点了就集齐太水。
        if (total >= 2 && eggState.triedPets.length >= total) {
          eggState.triedPets = []
          eggSave()
          eggEmit('E10', EGG_TEXT.E10)
        }
      }).catch(() => { /* 目录读取失败不判 */ })
    }

    /* ---------------- E11：关键词（聊天输入框命中宠物名） ---------------- */

    function eggNormalizeText(t) {
      return String(t)
        .trim()
        .toLowerCase()
        .replace(/[！-～]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
        .replace(/　/g, ' ')
        .replace(/\s+/g, ' ')
    }

    /* ---------------- 收集册数据 ---------------- */

    function eggCollectionInfo() {
      const cells = EGG_DEFS.map((def) => {
        const rec = eggState.eggs[def.id]
        const lit = rec !== undefined
        let sub = ''
        let badge = false
        if (def.id === 'E09' && lit) {
          const tiers = Array.isArray(rec.tiers) ? rec.tiers : []
          const top = tiers.length > 0 ? Math.max(...tiers) : 0
          sub = top > 0 ? `连续 ${top} 天` : ''
          badge = top >= 30
        }
        return { id: def.id, name: def.name, lit, firstAt: lit ? Number(rec.firstAt) || 0 : 0, sub, badge }
      })
      const litCount = cells.filter((c) => c.lit).length
      const rating = litCount === 0 ? '未开始' : litCount <= 4 ? '铜' : litCount <= 8 ? '银' : litCount <= 11 ? '金' : '全收集'
      return { cells, litCount, total: EGG_DEFS.length, rating }
    }

    /** 立牌身份牌用的只读摘要：连续打卡天数（引擎内部状态，不外露写口）。 */
    function eggStreakDays() {
      return Number(eggState.streak.days) || 0
    }

    function eggResetProgress() {
      const keep = eggState.settings
      eggState = defaultEggState()
      eggState.settings = keep
      eggSave()
      notifyGate()
    }

    /* ---------------- 调试入口（伪造连续天数用） ---------------- */

    function installEggDebug() {
      try {
        window.__wbEggs = {
          state: () => eggState,
          fakeStreak(days) {
            const n = Math.max(0, Math.floor(Number(days) || 0))
            const today = eggDateKey(new Date())
            const yesterday = eggDateKey(new Date(Date.now() - 86400000))
            eggState.streak.days = n
            eggState.streak.lastOpenDate = yesterday
            eggState.streak.maxSeenDate = yesterday
            eggSave()
            eggDailyCheck()
            return eggState.streak.days === n ? `${n} 天连续已模拟（今日=${today}）` : '模拟失败'
          },
          reset: eggResetProgress,
        }
      } catch { /* 无 window 环境忽略 */ }
    }

    /* ---------------- 安装 ---------------- */

    function installEggHooks() {
      let disposed = false
      eggLoad().then(() => {
        if (disposed) return
        eggDailyCheck()
        // 状态是异步来的：加载完成后通知概览/收集册按真实进度重渲染。
        notifyGate()
      })
      // 宠物窗是独立进程，它把 E13–E15 直接写到宿主 eggs-store；
      // 每 15 秒只合并远端新增条目（不覆盖本页新鲜记录），让收集册跨进程同步。
      const refreshTimer = setInterval(() => {
        if (disposed || !eggStateLoaded) return
        jsonOrNull(EGGS_API).then((info) => {
          if (disposed || info === null || info.state === null || typeof info.state !== 'object') return
          const remote = eggNormalizeState(info.state)
          let changed = false
          for (const [id, rec] of Object.entries(remote.eggs)) {
            if (eggState.eggs[id] === undefined) {
              eggState.eggs[id] = rec
              changed = true
            }
          }
          if (remote.awards.E12 !== undefined && eggState.awards.E12 === undefined) {
            eggState.awards.E12 = remote.awards.E12
            changed = true
          }
          if (changed) {
            eggSave()
            notifyGate()
          }
        }).catch(() => { /* 宿主临时不可用下一轮再试 */ })
      }, 15_000)
      installEggDebug()

      // E11：聊天输入框监听（去抖 300ms）；命中宠物名后本轮不再触发，
      // 点发送钮视为新一轮开始。归一化：trim + 小写 + 全角转半角 + 折叠空白。
      let debounceTimer = null
      let turnFired = false
      const onInput = (event) => {
        if (!eggsEnabled()) return
        const el = event.target instanceof Element ? event.target : null
        if (el === null) return
        if (!el.matches('textarea, input[type="text"], [contenteditable="true"]')) return
        if (el.closest('[data-composer-input], [data-composer-card]') === null) return
        if (debounceTimer !== null) clearTimeout(debounceTimer)
        debounceTimer = setTimeout(() => {
          debounceTimer = null
          if (turnFired) return
          const raw = 'value' in el ? el.value : el.textContent
          const value = eggNormalizeText(raw)
          if (value === '') return
          petInfo().then((info) => {
            const pet = selectedPet(info)
            if (pet === null) return
            if (value !== eggNormalizeText(pet.name)) return
            turnFired = true
            if (eggEmit('E11', EGG_TEXT.E11)) eggPlayAction('wave', EGG_TEXT.E11)
          }).catch(() => { /* 宠物信息不可用不判 */ })
        }, 300)
      }
      // 发送钮点击 = 新一轮对话开始，解除本轮锁定。
      const onSend = (event) => {
        const target = event.target instanceof Element ? event.target : null
        if (target === null || target.closest('[class*="GRgSLq_primary"]') === null) return
        turnFired = false
      }
      document.addEventListener('input', onInput, true)
      document.addEventListener('click', onSend, true)
      return () => {
        disposed = true
        clearInterval(refreshTimer)
        if (debounceTimer !== null) clearTimeout(debounceTimer)
        document.removeEventListener('input', onInput, true)
        document.removeEventListener('click', onSend, true)
      }
    }
    /* ---------------- 0.3.0 新扩展点：会话面板 / 完成提醒 / 划词 / 消息改写 ----------------
       全部按宿主 0.3.0 的 Slot 与 Remote 契约挂载：
         · conversation.session.panel.section      —— 右栏会话面板的「Buddy」分节
         · conversation.session.panel.section.actions —— 分节标题右侧的彩蛋进度
         · conversation.chat.selection-actions      —— 划词浮条里的「搜这段」
         · conversation.chat.user-actions           —— 用户消息操作行里的「改写」
         · ctx.sessionPanelActivities              —— 改写进行中上报到 running 岛
         · ctx.uiSession.sessionStatus             —— 别的会话跑完/出错时桌宠播报
       旧宿主上没有这些声明，slots.inject / ctx.inject 不会回调，自然降级；
       每项一个独立开关，默认开。 */

    const BUDDY_PANEL_KEY = 'dsh-familiars:panel-section'
    const BUDDY_NOTIFY_KEY = 'dsh-familiars:pet-notify'
    const BUDDY_SELECT_KEY = 'dsh-familiars:selection-action'
    const BUDDY_UA_KEY = 'dsh-familiars:user-action'
    const buddyGateListeners = new Set()

    function buddySwitch(key) {
      try { return localStorage.getItem(key) !== '0' } catch { return true }
    }
    function buddyWrite(key, on) {
      try {
        if (on) localStorage.removeItem(key)
        else localStorage.setItem(key, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
      for (const fn of buddyGateListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
    function buddyPanelEnabled() { return buddySwitch(BUDDY_PANEL_KEY) }
    function buddyNotifyEnabled() { return buddySwitch(BUDDY_NOTIFY_KEY) }
    function buddySelectEnabled() { return buddySwitch(BUDDY_SELECT_KEY) }
    function buddyUserActionEnabled() { return buddySwitch(BUDDY_UA_KEY) }
    function writeBuddyPanel(on) { buddyWrite(BUDDY_PANEL_KEY, on) }
    function writeBuddyNotify(on) { buddyWrite(BUDDY_NOTIFY_KEY, on) }
    function writeBuddySelect(on) { buddyWrite(BUDDY_SELECT_KEY, on) }
    function writeBuddyUserAction(on) { buddyWrite(BUDDY_UA_KEY, on) }

    /** 面板行图标：16px 线性小 glyph，跟随行墨色。 */
    function buddyGlyph(name) {
      const common = { xmlns: 'http://www.w3.org/2000/svg', width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' }
      const path = (d) => ({ d })
      const map = {
        pet: [path('M5 7.5c0-1.8 1.3-3 3-3s3 1.2 3 3v3.2c0 .7-.6 1.3-1.3 1.3h-3.4c-.7 0-1.3-.6-1.3-1.3z'), path('M3.4 4.6c.5-.7 1.3-.6 1.7.1l.5 1M12.6 4.6c-.5-.7-1.3-.6-1.7.1l-.5 1')],
        snake: [path('M3 11.5h7.5a2 2 0 0 0 0-4H6a2 2 0 0 1 0-4h5'), path('M3 11.5l1.6-1.4M3 11.5l1.6 1.4')],
        block: [path('M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z')],
        egg: [path('M8 2.2c2.4 0 4.2 3 4.2 5.9 0 2.4-1.9 4.7-4.2 4.7S3.8 10.5 3.8 8.1C3.8 5.2 5.6 2.2 8 2.2z'), path('M6.6 6.4c.5-.6 1-.9 1.6-1')],
        streak: [path('M8.5 2.5c.4 1.6-.6 2.3-1.4 3.3-.7.9-.9 2 .1 2.9-.5-1.6.6-2.2 1.3-3.1.3 1.7 2 2.4 2 4.2 0 1.7-1.2 3-3 3s-3-1.4-3-3.1c0-1.4.7-2.4 1.6-3.5C7 5.1 8.1 4 8.5 2.5z')],
      }
      return React.createElement('svg', common, (map[name] || map.pet).map((p, i) => React.createElement('path', { key: i, ...p })))
    }

    function buddyReadBest(key) {
      try {
        const n = Number(localStorage.getItem(key))
        return Number.isFinite(n) && n > 0 ? n : 0
      } catch { return 0 }
    }

    /** 「Buddy」分节：宠物、两个小游戏最高分、彩蛋收集、连续打卡。
     *  纯静态事实，行按宿主的 data-session-panel-row 约定排版（图标 / 单行文字 / 行尾值）。 */
    function makeBuddyPanelSection(React) {
      const h = React.createElement
      function BuddyRow(props) {
        return h('div', { className: 'dsh-wb-panel-buddy-row', 'data-session-panel-row': '' },
          h('span', { 'data-row-part': 'body' },
            h('span', { 'data-row-part': 'icon' }, buddyGlyph(props.icon)),
            h('span', { 'data-row-part': 'content' }, props.label),
          ),
          h('span', { 'data-row-part': 'trailing' }, props.value),
        )
      }
      return function BuddyPanelSection() {
        const [, setTick] = React.useState(0)
        const [pet, setPet] = React.useState(null)
        React.useEffect(() => {
          let live = true
          const load = () => {
            petInfo().then((info) => { if (live) setPet(selectedPet(info)) })
          }
          load()
          const rerender = () => setTick((value) => value + 1)
          gateListeners.add(rerender)
          petListeners.add(load)
          buddyGateListeners.add(rerender)
          return () => {
            live = false
            gateListeners.delete(rerender)
            petListeners.delete(load)
            buddyGateListeners.delete(rerender)
          }
        }, [])
        if (!petsEnabled() || !buddyPanelEnabled()) return null
        const snakeBest = buddyReadBest('dsh-workbuddy-theme:snake-best')
        const tetrisBest = buddyReadBest('dsh-workbuddy-theme:tetris-best')
        const eggInfo = eggCollectionInfo()
        const streak = eggStreakDays()
        return h('div', { className: 'dsh-wb-panel-buddy' },
          h(BuddyRow, { icon: 'pet', label: '宠物', value: pet !== null ? pet.name : '未就绪' }),
          h(BuddyRow, { icon: 'snake', label: '贪吃蛇最高', value: snakeBest > 0 ? String(snakeBest) : '还没玩过' }),
          h(BuddyRow, { icon: 'block', label: '方块最高', value: tetrisBest > 0 ? String(tetrisBest) : '还没玩过' }),
          h(BuddyRow, { icon: 'egg', label: '彩蛋收集', value: eggInfo.litCount + '/' + eggInfo.total + ' · ' + eggInfo.rating }),
          h(BuddyRow, { icon: 'streak', label: '连续打卡', value: streak > 0 ? streak + ' 天' : '今天第一天' }),
        )
      }
    }

    /** 分节标题右侧的只读进度（key = 分节 id）。 */
    function makeBuddySectionTrailing(React) {
      return function BuddyTrailing() {
        const [, setTick] = React.useState(0)
        React.useEffect(() => {
          const rerender = () => setTick((value) => value + 1)
          gateListeners.add(rerender)
          buddyGateListeners.add(rerender)
          return () => {
            gateListeners.delete(rerender)
            buddyGateListeners.delete(rerender)
          }
        }, [])
        if (!petsEnabled() || !buddyPanelEnabled()) return null
        const info = eggCollectionInfo()
        return React.createElement('span', { className: 'dsh-wb-panel-buddy-count' },
          '彩蛋 ' + info.litCount + '/' + info.total)
      }
    }

    /** 划词浮条动作：把选中的文字直接灌进会话内搜索。 */
    function makeBuddySelectionAction(React) {
      return function BuddySelectionAction(props) {
        if (!petsEnabled() || !buddySelectEnabled()) return null
        return React.createElement('button', {
          type: 'button',
          className: 'dsh-wb-selaction',
          onPointerDown: (event) => { try { event.preventDefault() } catch { /* 忽略 */ } },
          onClick: () => {
            const text = typeof props.readText === 'function' ? props.readText() : null
            if (text === null || String(text).trim() === '') {
              try { props.dismiss?.() } catch { /* 忽略 */ }
              return
            }
            try { props.clearSelection?.() } catch { /* 忽略 */ }
            try { props.dismiss?.() } catch { /* 忽略 */ }
            SEARCH.open(String(text).slice(0, 200))
          },
        }, '搜这段')
      }
    }

    /** 从用户消息气泡里取正文（宿主 0.3.0 的 data-message-bubble 稳定锚点）。 */
    function buddyBubbleText(el) {
      if (!el || typeof el.closest !== 'function') return ''
      const bubble = el.closest('[data-message-bubble]')
      if (bubble === null) return ''
      const markdown = bubble.querySelector('[class*="_markdown"]')
      const target = markdown !== null ? markdown : bubble
      return String(target.textContent || '').replace(/\s+\n/g, '\n').trim().slice(0, 4000)
    }

    /** 用户消息操作：把这条消息放进输入框并走一遍增强。 */
    function rewriteWithBuddy(text, actions, sessionId) {
      const source = String(text || '').trim()
      if (source === '' || !actions || typeof actions.setDraft !== 'function') return
      try {
        actions.setDraft(source)
        actions.focus?.()
      } catch { /* 宿主拒绝时保持现状 */ }
      if (!enhanceEnabled()) {
        try { eggShowLocalToast('增强未开启，原文已放回输入框') } catch { /* 忽略 */ }
        return
      }
      buddyEnhanceBegin(sessionId, '改写提示词中…')
      fetch(ENHANCE_API + '/run', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-dsh-workbuddy': 'dsh' },
        body: JSON.stringify({ text: source, style: enhanceStyleChoice(), ...enhanceRoute() }),
      })
        .then((response) => response.json().catch(() => null).then((json) => ({ response, json })))
        .then(({ response, json }) => {
          if (!response.ok || json === null || typeof json.text !== 'string') {
            const message = response.status === 404 || response.status === 405
              ? '增强暂不可用：需要重启 DSH 后生效'
              : (json?.error?.message ?? '增强失败（HTTP ' + response.status + '）')
            notifyEnhanceError(sessionId, message)
            return
          }
          try {
            actions.setDraft(json.text)
            actions.focus?.()
          } catch { /* 忽略 */ }
        })
        .catch((error) => {
          if (error?.name === 'AbortError') return
          notifyEnhanceError(sessionId, '增强失败：' + String(error?.message ?? error))
        })
        .finally(() => buddyEnhanceEnd(sessionId))
    }

    function makeBuddyUserAction(React) {
      return function BuddyUserAction(props) {
        if (!petsEnabled() || !buddyUserActionEnabled()) return null
        const actions = props.inputActions
        if (!actions || typeof actions.setDraft !== 'function') return null
        return React.createElement('button', {
          type: 'button',
          className: 'dsh-wb-ua',
          title: '让 Buddy 改写这条消息',
          'aria-label': '让 Buddy 改写这条消息',
          onClick: (event) => {
            rewriteWithBuddy(buddyBubbleText(event.currentTarget), actions, props.sessionId)
          },
        }, '改写')
      }
    }

    /* ---------------- 改写进行中：running 岛活动 ---------------- */

    const buddyActivityEntries = new Map() // sessionId -> { text, startedAt }
    const buddyActivityListeners = new Set()
    function buddyActivityNotify() {
      for (const fn of buddyActivityListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
    function buddyEnhanceBegin(sessionId, text) {
      if (typeof sessionId !== 'string' || sessionId === '') return
      buddyActivityEntries.set(sessionId, { text: String(text || '改写提示词中…'), startedAt: Date.now() })
      buddyActivityNotify()
    }
    function buddyEnhanceEnd(sessionId) {
      if (typeof sessionId !== 'string') return
      if (!buddyActivityEntries.delete(sessionId)) return
      buddyActivityNotify()
    }
    function buddyActivitySnapshot(sessionId) {
      return {
        getSnapshot: () => {
          const entry = buddyActivityEntries.get(sessionId)
          return entry === undefined
            ? []
            : [{ id: 'buddy-rewrite', status: 'running', text: entry.text, time: entry.startedAt }]
        },
        subscribe: (listener) => {
          buddyActivityListeners.add(listener)
          return () => { buddyActivityListeners.delete(listener) }
        },
      }
    }

    /** 只有宿主提供 sessionPanelActivities 时才注册（0.3.0+）。 */
    function installBuddyActivity(ctx) {
      if (!ctx || typeof ctx.inject !== 'function') return
      try {
        ctx.inject(['sessionPanelActivities'], (inner) => {
          const off = inner.sessionPanelActivities.register({
            id: 'familiars-buddy',
            title: () => 'Buddy 改写',
            order: 260,
            showOnIsland: true,
            observe: (sessionId) => buddyActivitySnapshot(sessionId),
          })
          return () => { try { off() } catch { /* 忽略 */ } }
        })
      } catch (error) {
        console.info('[dsh-familiars] 活动岛注册跳过：', error)
      }
    }

    /* ---------------- 完成提醒：别的会话跑完/出错时桌宠播报 ---------------- */

    let buddyAnnounceAt = 0
    function buddyAnnounce(text) {
      const now = Date.now()
      if (now - buddyAnnounceAt < 15000) return
      buddyAnnounceAt = now
      petWindowRequest('toast', { text }).then((result) => {
        // 宠物窗没开：降级成应用内小 toast（与彩蛋同一条通道）。
        if (result === null || result.open !== true) {
          try { eggShowLocalToast(text) } catch { /* 忽略 */ }
        }
      })
    }

    function installBuddyCompletionWatch(ctx) {
      if (!ctx || typeof ctx.inject !== 'function') return
      try {
        ctx.inject(['uiSession', 'uiSession.sessionStatus'], (inner) => {
          const status = inner.uiSession.sessionStatus
          if (!status || typeof status.getSnapshot !== 'function' || typeof status.subscribe !== 'function') return undefined
          let previous = null
          const check = () => {
            let snapshot
            try { snapshot = status.getSnapshot() } catch { return }
            if (previous === null) {
              previous = new Map(snapshot)
              return
            }
            let message = null
            snapshot.forEach((state, id) => {
              const was = previous.get(id)
              if (message === null && state.completionUnread === true && !(was && was.completionUnread === true)) {
                message = state.completionFailed === true ? '有个会话出错了' : '有个会话跑完了'
              }
            })
            previous = new Map(snapshot)
            if (message !== null && petsEnabled() && buddyNotifyEnabled()) buddyAnnounce(message)
          }
          const off = status.subscribe(check)
          check()
          return () => { try { off() } catch { /* 忽略 */ } }
        })
      } catch (error) {
        console.info('[dsh-familiars] 完成提醒跳过：', error)
      }
    }

    /** 宠物互动养成：好感度计数在宿主端（/dsh-familiars/care/*，带服务端冷却），
     *  客户端只负责把「总开关」同步给宿主（PUT 只合并 settings，碰不到计数）。
     *  默认开；关掉后桌宠退回旧行为（单击挥手、双击跳跃、深夜才睡觉）。 */
    const PET_CARE_KEY = 'dsh-familiars:pet-care'
    const PET_CHAT_KEY = 'dsh-familiars:pet-chat'
    const PET_DRINK_KEY = 'dsh-familiars:pet-drink'
    const PET_CARE_API = '/dsh-familiars/care/state'
    function petCareEnabled() {
      try { return localStorage.getItem(PET_CARE_KEY) !== '0' } catch { return true }
    }
    /** 迷你聊天：养成系唯一会烧 token 的功能，默认关（服务端双保险，没推过去也是关）。 */
    function petChatEnabled() {
      try { return localStorage.getItem(PET_CHAT_KEY) === '1' } catch { return false }
    }
    /** 喝水提醒：默认开；宠物窗每 45 分钟提醒一次（深夜不打扰）。 */
    function petDrinkEnabled() {
      try { return localStorage.getItem(PET_DRINK_KEY) !== '0' } catch { return true }
    }
    function pushPetCareSettings() {
      fetch(PET_CARE_API, {
        method: 'PUT',
        headers: { 'x-dsh-workbuddy': 'dsh', 'content-type': 'application/json' },
        body: JSON.stringify({ settings: { enabled: petCareEnabled(), chat: petChatEnabled(), drink: petDrinkEnabled() } }),
        cache: 'no-store',
      }).catch(() => { /* 宿主未重启时只留本地开关，重启后 apply 会再推一次 */ })
    }
    function writePetCareEnabled(on) {
      try { localStorage.setItem(PET_CARE_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      pushPetCareSettings()
    }
    function writePetChatEnabled(on) {
      try { localStorage.setItem(PET_CHAT_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      pushPetCareSettings()
    }
    function writePetDrinkEnabled(on) {
      try { localStorage.setItem(PET_DRINK_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      pushPetCareSettings()
    }
    /** apply 时把开关推给宿主：宠物窗进程只认宿主侧状态，客户端 localStorage 它读不到。 */
    function installPetCareSync() {
      pushPetCareSettings()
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
      attach('conversation.input.right', { id: 'workbuddy-year-report', order: 8 }, makeYearReportEntry(React))
      attach('conversation.input.dock', { id: 'workbuddy-perch', order: 31 }, makePerch(React))

      // 0.3.0 新扩展点：会话面板分节 / 划词动作 / 用户消息动作（旧宿主无声明时不回调）。
      attach('conversation.session.panel.section', {
        id: 'buddy',
        order: 150,
        label: () => 'Buddy',
      }, makeBuddyPanelSection(React))
      attach('conversation.session.panel.section.actions', { key: 'buddy' }, makeBuddySectionTrailing(React))
      attach('conversation.chat.selection-actions', { id: 'buddy-search', order: 30 }, makeBuddySelectionAction(React))
      attach('conversation.chat.user-actions', { id: 'buddy-rewrite', order: 30 }, makeBuddyUserAction(React))

      // 设置分组：order 18 与 theme 的「WorkBuddy 外观」同档；theme 不在时它照样出现
      attach('settings.section', {
        id: 'familiars',
        order: 18,
        label: () => 'Buddy 陪伴精灵',
      }, makeSection(React))

      return () => { for (const off of offs) { try { off() } catch { /* 忽略 */ } } }
    }

    function apply(ctx) {
      teardown()
      HOST_CTX = ctx

      // 常驻小部件层 + 门控：不依赖任何宿主服务，先于槽位注册生效。
      track(installWidgetStyle())
      track(installYearReportStyle())
      applyPetsGate()
      applyTurnModelGate()
      applyOverviewGate()
      applyEnhanceGate()
      applyVizGate()
      applyTableToolsGate()
      applyPetGate()
      applyPerchAlwaysGate()
      track(installSearchHooks())
      track(installVizObserver())
      track(installTableToolsObserver())
      track(installPetHooks())
      track(installPetThinkingWatch())
      installPetCareSync()
      track(installEggHooks())
      track(watchPendingSessions())
      // 0.3.0：改写进行中上报 running 岛 + 其它会话完成时桌宠播报。
      installBuddyActivity(ctx)
      installBuddyCompletionWatch(ctx)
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
