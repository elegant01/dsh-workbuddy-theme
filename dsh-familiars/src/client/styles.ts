export const WIDGET_CSS = `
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

/* 设置页分类页签：与 theme 同款，独立安装时也完整生效。 */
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
  border-bottom-color: var(--wb-control-on, var(--wb-pets-fallback-control-on));
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-settings-tabs > button:focus-visible {
  outline: 2px solid var(--wb-control-on, var(--wb-pets-fallback-control-on));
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

/* 官方 API 轮后用量：独立气泡，不与彩蛋的 4 秒单实例 note 互相覆盖。 */
.dsh-wb-perch-balance {
  position: absolute;
  right: 82px;
  top: 50%;
  transform: translateY(-50%);
  min-width: 118px;
  max-width: 190px;
  padding: 7px 10px;
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-1, #fff);
  border: 1px solid var(--dsw-alias-border-secondary, rgba(15, 23, 42, .1));
  box-shadow: 0 4px 10px rgba(15, 23, 42, .14);
  font-size: 11px;
  line-height: 18px;
  color: var(--dsw-alias-label-primary);
  white-space: nowrap;
  pointer-events: none;
  z-index: 5;
}
.dsh-wb-perch-balance > div:first-child {
  color: var(--dsw-alias-label-secondary);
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

/* ============ 工作区默认模型：⋯ 菜单弹窗 ============ */
.dsh-wb-model-default-overlay {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--dsw-alias-bg-mask, rgba(0, 0, 0, .32));
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-sans, sans-serif);
}
.dsh-wb-model-default-dialog {
  display: flex;
  flex-direction: column;
  width: min(440px, 100%);
  max-height: min(680px, calc(100vh - 48px));
  border: .5px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1, var(--dsw-alias-bg-base));
  box-shadow: 0 12px 36px rgba(0, 0, 0, .18);
  overflow: hidden;
}
.dsh-wb-model-default-title { padding: 18px 20px 2px; font-size: 16px; font-weight: 600; line-height: 24px; }
.dsh-wb-model-default-subtitle { padding: 4px 20px 0; font-size: 13px; line-height: 20px; }
.dsh-wb-model-default-path {
  padding: 0 20px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.dsh-wb-model-default-desc {
  padding: 10px 20px 12px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 19px;
}
.dsh-wb-model-default-search-row { position: relative; flex-shrink: 0; margin: 2px 20px 3px; }
.dsh-wb-model-default-search {
  box-sizing: border-box;
  width: 100%;
  height: 30px;
  padding: 5px 7px;
  border: 0 solid transparent;
  border-radius: var(--dsw-radius-md);
  outline: none;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  line-height: normal;
}
.dsh-wb-model-default-search::placeholder { color: var(--dsw-alias-label-caption); }
.dsh-wb-model-default-search:focus { border-color: transparent; }
.dsh-wb-model-default-search:not(:placeholder-shown) { padding-right: 34px; }
.dsh-wb-model-default-search-clear {
  position: absolute;
  top: 50%;
  right: 4px;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.dsh-wb-model-default-search-clear:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-model-default-search-clear[hidden] { display: none; }
.dsh-wb-model-default-options {
  min-height: 96px;
  max-height: 360px;
  margin: 0 12px;
  padding: 4px;
  overflow-x: hidden;
  overflow-y: auto;
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}
.dsh-wb-model-default-group { position: relative; }
.dsh-wb-model-default-group + .dsh-wb-model-default-group { margin-top: 3px; }
.dsh-wb-model-default-group-start { position: absolute; top: 0; left: 0; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.dsh-wb-model-default-provider {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 4px 7px 2px;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
  font-weight: 500;
}
.dsh-wb-model-default-provider[data-stuck] { background: var(--dsw-alias-menu-group-header-fill, var(--dsw-alias-bg-layer-1)); }
.dsh-wb-model-default-option {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: 34px;
  padding: 5px 7px;
  border: 0;
  border-radius: var(--dsw-radius-md);
  outline: none;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 18px;
  text-align: left;
  cursor: pointer;
}
.dsh-wb-model-default-option:hover,
.dsh-wb-model-default-option:focus-visible { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-model-default-option.is-on { background: transparent; }
.dsh-wb-model-default-option-copy { display: flex; flex: 1; flex-direction: column; min-width: 0; }
.dsh-wb-model-default-option-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-wb-model-default-option-check {
  display: grid;
  place-items: center;
  flex: 0 0 14px;
  margin-left: auto;
  color: var(--dsw-alias-label-primary);
  visibility: hidden;
}
.dsh-wb-model-default-option.is-on .dsh-wb-model-default-option-check { visibility: visible; }
.dsh-wb-model-default-loading { padding: 22px 10px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 20px; text-align: center; }
.dsh-wb-model-default-error { padding: 0 20px; color: var(--dsw-alias-text-danger, #d92d20); font-size: 12px; line-height: 18px; }
.dsh-wb-model-default-error:not(:empty) { padding-top: 10px; }
.dsh-wb-model-default-footer { display: flex; justify-content: flex-end; gap: 8px; padding: 16px 20px 18px; }
.dsh-wb-model-default-footer button {
  min-width: 68px;
  padding: 5px 13px;
  border: .5px solid var(--dsw-alias-border-l2);
  border-radius: 5px;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-wb-model-default-footer button:disabled { opacity: .45; cursor: default; }
.dsh-wb-model-default-cancel { background: transparent; color: var(--dsw-alias-label-secondary); }
.dsh-wb-model-default-cancel:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-model-default-save {
  border-color: var(--wb-control-on, var(--wb-pets-fallback-control-on)) !important;
  background: var(--wb-control-on, var(--wb-pets-fallback-control-on));
  color: var(--dsw-alias-label-inverse, #fff);
}
@media (max-width: 520px) {
  .dsh-wb-model-default-overlay { padding: 12px; }
  .dsh-wb-model-default-dialog { max-height: calc(100vh - 24px); }
}

section[data-testid="task-manager-page"] .olCj9W_listRows > li { position: relative; }
.dsh-wb-schedule-model-card-button {
  position: absolute;
  z-index: 3;
  top: 16px;
  right: 100px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition: opacity .15s, color .15s, background-color .15s;
}
.dsh-wb-schedule-model-card-button svg { flex: none; }
section[data-testid="task-manager-page"] .olCj9W_listRows > li:hover > .dsh-wb-schedule-model-card-button,
section[data-testid="task-manager-page"] .olCj9W_listRows > li:focus-within > .dsh-wb-schedule-model-card-button {
  opacity: 1;
  pointer-events: auto;
}
.dsh-wb-schedule-model-card-button:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--wb-control-on, var(--wb-pets-fallback-control-on)); }

`
