window.__ModuleLoader__.load({
  id: 'dsh-familiars',
  factory(require) {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/entry.ts
var entry_exports = {};
__export(entry_exports, {
  React: () => React,
  apply: () => apply,
  configureReact: () => configureReact,
  inject: () => inject
});
module.exports = __toCommonJS(entry_exports);

// src/client/styles.ts
var WIDGET_CSS = `
/* ============ pets \u56DE\u9000\u4EE4\u724C\uFF08\xA75 \u5171\u4EAB\u57FA\u5EFA\u590D\u5236\uFF09============
   theme \u672A\u88C5\u65F6 pets \u90E8\u4EF6\u7684\u989C\u8272\u6765\u6E90\uFF1A\u6D45\u8272\u9ED8\u8BA4\u5199\u5728 :root\uFF0C\u6DF1\u8272\u8986\u76D6\u7528
   html:has(body[data-ds-dark-theme])\uFF08\u4E0E\u4EE3\u7801\u5E93\u65E2\u6709\u6697\u8272\u9009\u62E9\u5668\u540C\u578B\uFF09\u3002
   theme \u5728\u573A\u65F6\u7B2C\u4E00\u5019\u9009 --wb-control-on \u5148\u547D\u4E2D\uFF0C\u8FD9\u5C42\u4E0D\u53C2\u4E0E\u53D6\u8272\u3002
   \u4E0E theme \u5305\u540C\u540D\u540C\u503C\uFF1A\u4E24\u5305\u540C\u88C5\u65F6\u91CD\u590D\u5B9A\u4E49\u65E0\u5BB3\u3002 */
:root { --wb-pets-fallback-control-on: #00c29a; }
html:has(body[data-ds-dark-theme]) { --wb-pets-fallback-control-on: #2dd4b0; }

/* ============ \u8BBE\u7F6E\u9875\u884C\u7EC4\u4EF6\uFF08\u5C0F\u800C\u5168\u590D\u5236\uFF09============
   \u7C7B\u540D\u4E0E theme \u8BBE\u7F6E\u9875\u540C\u540D\uFF08.dsh-wb-row / .dsh-wb-segmented\uFF09\uFF1A
   theme \u540C\u88C5\u65F6\u4E24\u4EFD\u5B9A\u4E49\u7B49\u503C\u91CD\u590D\u65E0\u5BB3\uFF1Btheme \u4E0D\u5728\u65F6\u8FD9\u5C42\u4FDD\u8BC1\u8BBE\u7F6E\u9875\u4E0D\u584C\u3002 */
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
/* \u684C\u5BA0\u7A97\u5F00\u4E0D\u8D77\u6765/\u9875\u9762\u6CA1\u51FA\u6765\uFF1A\u539F\u56E0\u5E38\u9A7B\u5728\u5F00\u5173\u4E0B\u65B9\uFF0C\u4E0D\u7528\u60AC\u505C\u3002 */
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

/* \u8BBE\u7F6E\u9875\u5206\u7C7B\u9875\u7B7E\uFF1A\u4E0E theme \u540C\u6B3E\uFF0C\u72EC\u7ACB\u5B89\u88C5\u65F6\u4E5F\u5B8C\u6574\u751F\u6548\u3002 */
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

/* ============ 36. \u6BCF\u8F6E\u5E95\u90E8\u7684\u6A21\u578B\u6807\u7B7E ============
   \u6302\u5728\u6BCF\u8F6E\u5C3E\u90E8\u52A8\u4F5C\u884C\u7684\u65F6\u95F4\u540E\u9762\uFF08data-clock="end" \u7684 endInfo \u672B\u5C3E\uFF09\u3002
   \u6570\u636E\u53D6\u5BBF\u4E3B turn-tail \u7684 tokenUsage.routes\uFF1B\u56FE\u6807\u590D\u7528\u7B2C 33 \u6BB5\u54C1\u724C mask\u3002
   \u52A8\u4F5C\u884C\u5BF9\u66F4\u65E9\u8F6E\u6B21\u672C\u5C31\u60AC\u505C\u624D\u663E\u5F62\uFF0C\u6807\u7B7E\u8DDF\u7740\u4E00\u8D77\u663E\u9690\u3002 */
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
/* \u60AC\u505C\u5361\u7247\uFF1A\u6302\u5728 body \u4E0A\u7684 fixed \u6D6E\u5C42\uFF0C\u907F\u514D\u88AB\u5BF9\u8BDD\u6EDA\u52A8\u5BB9\u5668\u88C1\u5207 */
.dsh-wb-turnmodel-card {
  position: fixed;
  z-index: 9999;
  width: 236px;
  box-sizing: border-box; /* \u6302\u5728 body \u4E0A\uFF0C\u4E0D\u5728\u5BBF\u4E3B\u7684 *{box-sizing} \u4F5C\u7528\u57DF\u5185 */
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
  /* \u957F\u8DEF\u7531\u4E0D\u8BB8\u628A\u6807\u7B7E\u5217\u6324\u6210\u7AD6\u6392\uFF1A\u5141\u8BB8\u5728 / . - \u5904\u6362\u884C */
  white-space: normal;
  overflow-wrap: anywhere;
}
/* ============ \u4F1A\u8BDD\u5934\u7EDF\u8BA1\u80F6\u56CA\uFF08\u5C0F\u6837\uFF0C\u641C\u7D22\u89E6\u53D1\u6309\u94AE\u590D\u7528\uFF09============ */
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
/* \u641C\u7D22\u89E6\u53D1\u6309\u94AE\uFF1A\u88F8\u56FE\u6807\uFF0C\u5C3A\u5BF8\u4E0E\u60AC\u505C\u7167\u300C\u663E\u793A\u4F1A\u8BDD\u9762\u677F\u300Dtoggle\u2014\u201428\xD728 \u56FE\u6807\u65B9\u3001
   \u5706\u89D2 8\u3001\u60AC\u505C\u6DE1\u5E95\uFF08\u5BBF\u4E3B compact Button .sm \u7684 16px \u56FE\u6807 + \u53CC\u4FA7 6px\uFF09\u3002 */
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

/* ============ 36. \u4F1A\u8BDD\u5185\u641C\u7D22\u6D6E\u5C42 ============
   Ctrl+F / \u4F1A\u8BDD\u5934\u300C\u641C\u7D22\u300D\u6309\u94AE\u5524\u8D77\u3002\u547D\u4E2D\u9AD8\u4EAE\u662F\u6CE8\u5165\u7684 <mark class="dsh-wb-hit">\uFF0C
   \u58F3\u7684\u914D\u8272\u8D70 --dsw-alias-* \u4EE4\u724C\uFF0C\u968F\u4E3B\u9898\u4E0E\u660E\u6697\u81EA\u52A8\u8DDF\u3002 */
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
/* \u547D\u4E2D\u8303\u56F4\u7B5B\u9009\uFF08\u5168\u90E8/\u7528\u6237/\u52A9\u624B/\u5DE5\u5177\uFF09\uFF1A\u6309\u94AE\u5E38\u9A7B\u5F53\u524D\u6863\uFF0C\u83DC\u5355\u5F00\u5728\u6309\u94AE\u6B63\u4E0B\u65B9 */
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

/* ============ 27. \u65B0\u4F1A\u8BDD\u6982\u89C8\uFF08\u5165\u53E3 + \u70ED\u529B\u56FE\u5F39\u5C42\uFF09============
   \u5E73\u65F6\u9875\u9762\u4E0D\u6302\u4EFB\u4F55\u4E1C\u897F\uFF1A\u8F93\u5165\u6846\u5DE5\u5177\u884C\u4E00\u4E2A\u5165\u53E3\u6309\u94AE\uFF0C\u70B9\u51FB\u5F39 Qoder \u5F0F\u6D6E\u5C42\uFF0C
   \u5173\u95ED\u540E\u6574\u5C42\u64A4\u6389\u3002\u914D\u8272\u5168\u8D70\u522B\u540D\u4EE4\u724C\uFF0C\u660E\u6697\u81EA\u52A8\u8DDF\u968F\u4E3B\u9898\u5C42\u3002 */
/* \u5165\u53E3\u5728\u8F93\u5165\u5361\u5DE5\u5177\u884C\uFF08\u4F18\u5316\u63D0\u793A\u8BCD\u5DE6\u4FA7\uFF09\uFF1B:has(composerHero) \u95E8\u63A7\u2014\u2014
   \u53EA\u6709\u65B0\u4F1A\u8BDD\u9875\u663E\u793A\uFF0C\u5BF9\u8BDD\u91CC\u9690\u85CF\u3002 */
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
/* \u5F39\u5C42 \xD7 \u53EA\u5173\u5F39\u5C42\u4E0D\u5199\u5F00\u5173\uFF08\u4ED6 12-04 \u70B9\u540D\uFF09\uFF0C\u52A0\u5927\u597D\u70B9\u3002 */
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
/* \u6982\u89C8\u6570\u636E\u884C\uFF1AK/V \u4E24\u884C\u5F0F\uFF08\u952E\u4E0A\u503C\u4E0B\uFF09\uFF0C\u4E00\u6392\u56DB\u9879\uFF0C\u503C\u7528 K/M/B \u77ED\u5355\u4F4D\u3002 */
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
/* \u81EA\u7136\u5468\u5BF9\u6BD4\u8282\uFF08Tokens/\u4F1A\u8BDD\u9875\uFF09\uFF1A\u5361\u7247\u56FA\u5B9A\u9AD8 232\uFF0C\u62FF\u5230\u5468\u6570\u636E\u540E\u5168\u9875\u7B7E\u7EDF\u4E00\u6491\u5230 330
   \uFF08bottom \u951A\u5B9A\u5F80\u4E0A\u957F\uFF0C\u5207\u9875\u7B7E\u9AD8\u5EA6\u4E0D\u8DF3\uFF09\u3002 */
.dsh-wb-ov.has-week { height: 330px; }
/* \u5F69\u86CB\u9875\u4E3B\u4F53\u539F 200\uFF1A\u540C\u6B65 +98 \u4E0E 330 \u5361\u9AD8\u5BF9\u9F50\u3002 */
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
/* \u70ED\u5EA6\u65B9\u5757\uFF1Aseg \u6253\u5E95\uFF08\u65B9\u5757\u8272\uFF09\uFF0C\u4EAE\u8FB9\u6807\u8BB0\u5E26\u70ED\u5EA6\u5206 */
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
/* \u589E\u5F3A\u5757 CSS\uFF08\u81EA theme \u8FC1\u5165\uFF09\u3002modelpick \u9879\u7684\u54C1\u724C\u56FE\u6807\u89C4\u5219\u5C5E theme \u56FE\u6807\u8868\uFF08\xA733\uFF0C
   \u8DDF data-dsh-wb-icons gate\uFF09\uFF0C\u72EC\u7ACB\u5B89\u88C5\u65F6\u83DC\u5355\u9879\u964D\u7EA7\u4E3A\u7EAF\u6587\u672C\u540D\uFF0C\u4E0D\u584C\u7248\u3002 */
/* \u589E\u5F3A\u7528\u6A21\u578B\u9009\u62E9\u5668\uFF1A\u5BF9\u9F50 DSH \u5BF9\u8BDD\u533A\u7684\u6A21\u578B\u83DC\u5355\u5F62\u6001\u2014\u2014
   \u89E6\u53D1\u5668 = \u54C1\u724C\u56FE\u6807 + \u5177\u4F53\u6A21\u578B\u540D\uFF1B\u83DC\u5355\u6309 provider \u5206\u7EC4\uFF0C\u6BCF\u9879\u5E26\u56FE\u6807\u4E0E\u52FE\u9009\u3002
   \u54C1\u724C\u56FE\u6807\u590D\u7528\u7B2C 33 \u6BB5\u7684 mask \u89C4\u5219\uFF08\u5E26 data-model-id/data-provider-id \u7684
   trigger \u4E0E menuitemradio \u90FD\u547D\u4E2D\uFF09\uFF0C\u4E3B\u9898\u5173\u95ED\u65F6\u81EA\u52A8\u56DE\u843D\u5BBF\u4E3B\u539F\u751F\u56FE\u6807\u4F4D\u3002 */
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
/* \u589E\u5F3A\u63D0\u793A\u8BCD\u94AE\uFF1A\u8F93\u5165\u5361\u5DE5\u5177\u680F\uFF08\u53D1\u9001\u94AE\u5DE6\u4FA7\uFF09\uFF0Cghost \u5706\u94AE\uFF1B
   \u53F3\u4FA7\u5C0F\u4E09\u89D2\u5F00\u300C\u98CE\u683C\u9884\u8BBE\u300D\u83DC\u5355\uFF08fixed \u4E0A\u5F00\uFF0C\u9632\u8F93\u5165\u5361 overflow \u88C1\u5207\uFF09\u3002 */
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
/* \u539F\u751F DOM \u7248\u5F39\u7A97\u7684\u5361\u662F\u5E38\u9A7B\u8282\u70B9\uFF0C\u52FE\u9009\u9760 is-on \u663E\u9690\uFF1BReact \u7248\u53EA\u5728\u9009\u4E2D\u65F6\u6E32\u67D3\uFF0C\u89C4\u5219\u5BF9\u4E24\u8005\u90FD\u6210\u7ACB\u3002 */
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
/* \u5185\u7F6E\u52A8\u4F5C\u5305\u5360\u4F4D\uFF1A\u672A\u4E0B\u8F7D\u65F6\u662F\u865A\u7EBF\u7A7A\u6846\u3002 */
.dsh-wb-pet-thumb.is-empty {
  background-color: transparent;
  border: 1px dashed var(--dsw-alias-border-secondary, rgba(15, 23, 42, .3));
  box-sizing: border-box;
}
/* \u5BA0\u7269\u60AC\u6D6E\u9884\u89C8\u5361\uFF1A\u6D6E\u5728\u8BBE\u7F6E\u9762\u677F\u4E4B\u4E0A\uFF0C\u4E0D\u6321\u9F20\u6807\uFF08\u60AC\u505C\u94FE\u5168\u5728\u5217\u8868\u9879\u4E0A\uFF09\u3002 */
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
/* Codex \u56FE\u96C6\uFF1A\u7B2C 0 \u884C 6 \u5E27\u547C\u5438\uFF0C\u5355\u884C steps \u5FAA\u73AF\u3002 */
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
/* \u7EDF\u4E00\u5BA0\u7269\u5217\u8868\uFF1A\u884C=\u7F29\u7565\u56FE+\u540D\u5B57+\u7ACB\u724C/\u684C\u5BA0\u4E24\u5217\u5355\u9009\u5708\uFF0812-18 \u6279\u51C6\u7684\u5408\u5E76\u65B9\u6848\uFF09\u3002 */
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

/* ============ 28. \u4F1A\u8BDD\u884C\u5FBD\u6807\uFF08P2\uFF09============
   \u6302\u5728 sidebar.session.row.trailing\uFF08list\uFF0Cinline: true\uFF09\uFF0C
   \u6E32\u67D3\u5728\u65F6\u95F4\u6233\u53F3\u8FB9\u3001\u884C hover \u65F6\u968F .rowResting \u4E00\u8D77\u9690\u85CF\u3002
   WorkBuddy \u7684\u4F1A\u8BDD\u884C\u53F3\u8FB9\u662F\u4E00\u4E2A\u5C0F\u5706\u70B9 + \u6781\u5C0F\u7684\u72B6\u6001\u5B57\u3002 */
.dsh-wb-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--dsw-alias-label-tertiary);
  opacity: .55;
}
/* \u8FDB\u884C\u4E2D\u7684\u4F1A\u8BDD\uFF08\u884C\u9996\u5BBF\u4E3B\u72B6\u6001\u70B9 data-state=ongoing\uFF09\u628A\u5C3E\u70B9\u70B9\u4EAE\u6210\u4E3B\u9898\u8272\uFF1B
   \u7B49\u5BA1\u6279/\u7B49\u56DE\u7B54\uFF08warning\uFF09\u7528\u5BBF\u4E3B\u544A\u8B66\u8272\uFF0C\u4E24\u8005\u53EF\u533A\u5206\uFF1B\u5B8C\u6210/\u7A7A\u95F2\u4FDD\u6301\u7070\u8272\u3002 */
html[data-dsh-wb] [data-row-key^="session:"]:has([data-state="ongoing"]) .dsh-wb-dot {
  background-color: var(--wb-control-on, var(--wb-pets-fallback-control-on));
  opacity: 1;
}
html[data-dsh-wb] [data-row-key^="session:"]:has([data-state="warning"]) .dsh-wb-dot {
  background-color: var(--dsw-alias-state-warn-primary);
  opacity: 1;
}

/* ============ 29. \u4F1A\u8BDD\u5934\u7EDF\u8BA1\uFF08P2\uFF09============
   \u6302\u5728 conversation.session.header.utilities\uFF08list\uFF0Cscope: session\uFF09\u3002
   \u5BBF\u4E3B\u5BB9\u5668\u672C\u8EAB gap 8px\u3001margin-left 20px\uFF0C\u8FD9\u91CC\u53EA\u5B9A\u4E49\u80F6\u56CA\u672C\u8EAB\u3002 */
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

/* ============ 27. \u8F93\u5165\u6846\u4E0A\u65B9\u7684\u5FEB\u6377\u6761\uFF08P2\uFF09============
   \u6302\u5728 conversation.input.dock\uFF08list\uFF0Cscope: session\uFF09\uFF0C\u4F4D\u4E8E\u8F93\u5165\u5361\u6B63\u4E0A\u65B9\u3002
   WorkBuddy \u7684\u540C\u7C7B\u6761\uFF1A\u6D45\u7070\u80F6\u56CA\u300112px \u5B57\u53F7\u30016px \u5706\u89D2\u3001\u6A2A\u6392\u53EF\u6362\u884C\u3002 */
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

/* ============ 30. \u5207\u6362\u6DE1\u5165\u6DE1\u51FA ============
   \u4E3B\u9898\u5F00\u5173\u4E0E\u4EA4\u4E92\u8272/\u5BC6\u5EA6\u5207\u6362\u90FD\u8D70 document.startViewTransition\uFF0C
   \u8FD9\u91CC\u628A\u9ED8\u8BA4 ~250ms \u6536\u5230 200ms\u3002\u4E0D\u652F\u6301\u7684\u5BBF\u4E3B\u76F4\u63A5\u8DF3\u8FC7\u52A8\u753B\u3001\u5373\u65F6\u5207\u6362\u3002 */
::view-transition-old(root),
::view-transition-new(root) { animation-duration: .2s; }

/* ============ 31. \u63A7\u4EF6\u9884\u89C8\u4E0E\u9002\u914D\u544A\u8B66 ============
   \u8BBE\u7F6E\u9875\u5E95\u90E8\u7684\u63A7\u4EF6\u5168\u5BB6\u798F\uFF1A\u4E00\u683C\u4E00\u4EF6\uFF0C\u4E3B\u9898\u751F\u6548\u65F6\u6309\u4E3B\u9898\u6E32\u67D3\u3001
   \u5173\u95ED\u65F6\u56DE\u843D\u5BBF\u4E3B\u539F\u751F\uFF0C\u54EA\u683C\u4E0D\u5BF9\u5C31\u8BF4\u660E\u54EA\u5904\u574F\u4E86\u3002
   \u7425\u73C0\u8272\u544A\u8B66\uFF08#b45309/#d97706\uFF09\u5728\u660E\u6697\u4E24\u6001\u90FD\u6210\u7ACB\u3002 */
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
/* \u9875\u811A\uFF1A\u7248\u672C\u53F7 + GitHub \u4ED3\u5E93 + Star\u3002\u5916\u94FE\u4EA4\u7ED9\u5BBF\u4E3B setWindowOpenHandler \u5F39\u7CFB\u7EDF\u6D4F\u89C8\u5668\u3002 */
/* \u9876\u90E8\u5143\u4FE1\u606F\u6761\uFF1A\u5305\u540D + \u7248\u672C\u53F7 + GitHub \u5165\u53E3\uFF0C\u5E95\u8FB9\u4E00\u6761\u5206\u9694\u7EBF\u3002 */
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
/* GitHub \xB7 Star \u80F6\u56CA\uFF1AGitHub \u56FE\u6807 + \u661F\u5F62\uFF0C\u60AC\u505C\u65F6\u661F\u661F\u53D8\u91D1\u8272 */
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


/* ============ 32. \u5BA0\u7269\u8054\u52A8 ============
   \u5BA0\u7269\u56FE\u7531\u672C\u63D2\u4EF6\u5BBF\u4E3B\u7AEF\u76F4\u63A5\u4ECE ~/.codex/pets \u8BFB\u51FA\uFF0C\u4E3B\u9898\u53EA\u8D1F\u8D23\u6446\u4F4D\uFF1A
   \u59CB\u7EC8\u6446\u5728\u8F93\u5165\u5361\u53F3\u4E0A\u89D2\u3001\u811A\u8E29\u8FB9\u6846\u3002\u95E8\u63A7\u4E24\u6863\uFF1A
   - \u9ED8\u8BA4\uFF1A\u4EC5\u65B0\u4F1A\u8BDD\uFF08composerHero \u5E03\u5C40\uFF09\u663E\u793A\uFF1B
   - data-dsh-wb-perch-always="on"\uFF1A\u6240\u6709\u5BF9\u8BDD\u9875\u90FD\u663E\u793A\uFF08\u8F93\u5165\u5361\u5728\u5373\u7ACB\u724C\u5728\uFF09\u3002 */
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
/* \u60AC\u6D6E/\u805A\u7126\u65F6\u64AD\u4E00\u6B21\u7B2C 4 \u884C\u300C\u6325\u624B\u300D\uFF084 \u5E27\uFF0C\u4E0E Codex \u539F\u751F\u5BA0\u7269\u4E00\u81F4\uFF09\uFF1B
   72px \u5BBD\u5BF9\u5E94\u5355\u5143\u683C 72\xD778\uFF0C\u884C 3 \u7684\u7EB5\u5411\u504F\u79FB\u56FA\u5B9A -234px\u3002
   \u9009\u62E9\u5668\u5FC5\u987B\u5E26 :hover/:focus-visible\uFF1A\u88F8\u9009\u62E9\u5668\u4F1A\u8BA9\u52A8\u753B\u65E0\u6761\u4EF6\u5E38\u6302\uFF0C
   \u5BBF\u4E3B\u91CD\u6E32\u67D3/\u7956\u5148\u7C7B\u540D\u6296\u52A8\u65F6\u52A8\u753B\u88AB\u91CD\u7F6E\u91CD\u64AD\uFF0C\u8868\u73B0\u5C31\u662F\u7ACB\u724C\u300C\u95EA\u4E00\u4E0B\u300D
   \uFF082026-12-15 \u4FEE\u590D\uFF0C\u6B64\u524D\u4E24\u884C\u88F8\u9009\u62E9\u5668\u4E22\u4E86\u4F2A\u7C7B\uFF09\u3002 */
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
/* \u53D1\u9001\u6D88\u606F\u65F6\u8E66\u4E00\u4E0B\uFF08\u7B2C 5 \u884C\u8DF3\u8DC3\uFF0C8 \u5E27\uFF1B\u884C 4 \u504F\u79FB -312px\uFF09\u3002
   \u7C7B\u540D\u7531 installPetHooks \u7684\u70B9\u51FB\u59D4\u6258\u52A0\u4E0A\uFF0Canimationend \u81EA\u6458\uFF1B
   \u53EA\u8BA4 .is-hop\u2014\u2014\u88F8\u9009\u62E9\u5668\u5E38\u6302\u52A8\u753B\u4F1A\u968F\u5BBF\u4E3B\u91CD\u6E32\u67D3\u8BEF\u91CD\u64AD\uFF08\u540C\u4E0A\uFF09\u3002 */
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

/* ---------------- \u5F69\u86CB\u7CFB\u7EDF ---------------- */

/* \u5E94\u7528\u5185\u63D0\u793A\uFF08\u684C\u5BA0\u7A97\u672A\u5F00\u65F6\u7684\u6C14\u6CE1\u964D\u7EA7\uFF09\uFF1A\u53F3\u4E0B\u89D2\u5C0F\u5361\uFF0C4 \u79D2\u81EA\u6536\u3002 */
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

/* \u7ACB\u724C\u65C1\u6587\u672C\uFF08\u4ECA\u65E5\u8FD0\u52BF / \u52A8\u4F5C\u964D\u7EA7\u63D0\u793A\uFF09\uFF1A\u8D34\u5728\u7ACB\u724C\u5DE6\u4FA7\uFF0C4 \u79D2\u7531 JS \u6458\u9664\u3002 */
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

/* \u5B98\u65B9 API \u8F6E\u540E\u7528\u91CF\uFF1A\u72EC\u7ACB\u6C14\u6CE1\uFF0C\u4E0D\u4E0E\u5F69\u86CB\u7684 4 \u79D2\u5355\u5B9E\u4F8B note \u4E92\u76F8\u8986\u76D6\u3002 */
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

/* \u6E38\u620F\u7ED3\u675F\u6D6E\u5C42\u91CC\u7684\u5F69\u86CB\u884C\u3002 */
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

/* \u6536\u96C6\u518C\uFF1A\u5F69\u86CB\u9875\u9690\u85CF\u70ED\u529B\u56FE\u5BB6\u65CF\uFF0C\u9762\u677F\u9876\u6EE1 body\u3002 */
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

/* \u7ACB\u724C\u8EAB\u4EFD\u724C\uFF1A\u53F3\u952E\u7ACB\u724C\u5F00\u5408\uFF0C\u5361\u7247\u6302\u5728\u7ACB\u724C\u5DE6\u4E0A\u65B9\uFF08\u7EAF\u5C55\u793A\uFF09\u3002
   \u951A\u70B9\u662F .dsh-wb-actions\uFF1A\u7ACB\u724C bottom:100%; margin-bottom:-10px; height:78px\uFF0C
   \u9876\u8FB9\u5728\u5BB9\u5668\u9876\u4E0A\u65B9 68px\uFF1B\u5361\u7247\u5E95\u8FB9\u518D\u7559 6px\uFF0C\u6545 bottom: calc(100% + 74px)\u3002 */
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

/* ============ 0.3.0 \u65B0\u6269\u5C55\u70B9 ============ */
/* \u7528\u6237\u6D88\u606F\u64CD\u4F5C\u884C\u91CC\u7684\u300C\u6539\u5199\u300D\uFF1A\u8DDF\u5BBF\u4E3B icon \u52A8\u4F5C\u540C\u6392\uFF0C\u505A\u6210\u5C0F\u6587\u5B57\u6309\u94AE\u3002 */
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
/* \u5212\u8BCD\u6D6E\u6761\u91CC\u7684\u300C\u641C\u8FD9\u6BB5\u300D\uFF1A\u4E0E\u300C\u5F15\u7528\u300D\u6309\u94AE\u540C\u6392\u7248\uFF0C\u7528\u54C1\u724C\u8272\u63CF\u51FA\u9644\u52A0\u52A8\u4F5C\u3002 */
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
/* \u300CBuddy\u300D\u5206\u8282\u884C\uFF1A\u5BBF\u4E3B\u8D1F\u8D23 28px \u884C\u9AD8\u4E0E\u4E09\u680F\u5BF9\u9F50\uFF0C\u8FD9\u91CC\u53EA\u8865\u56FE\u6807\u58A8\u8272\u3002 */
.dsh-wb-panel-buddy-row [data-row-part="icon"] {
  color: var(--wb-control-on, var(--wb-pets-fallback-control-on));
}
.dsh-wb-panel-buddy-count {
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary);
}

/* ============ \u5BF9\u8BDD\u5185\u8054\u53EF\u89C6\u5316 ============
   \u628A dsh-viz \u4EE3\u7801\u5757 / markdown \u8868\u683C\u66FF\u6362\u6210\u5D4C\u5728\u6D88\u606F\u91CC\u7684 SVG\u3002
   \u7CFB\u5217\u8272\u7B2C\u4E00\u652F\u8D70\u54C1\u724C\u4EA4\u4E92\u8272\uFF0C\u5176\u4F59\u56FA\u5B9A\u8272\u9636\u5E76\u5728\u6697\u8272\u4E0B\u7565\u63D0\u4EAE\uFF0C\u6DF1\u6D45\u90FD\u80FD\u5206\u8FA8\u3002 */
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

/* ============ \u8868\u683C\u589E\u5F3A ============
   \u5DE5\u5177\u680F\u63D2\u5728 markdown \u8868\u683C\u524D\uFF1B\u8868\u5934\u53EF\u70B9\u6392\u5E8F\uFF0C\u7528\u54C1\u724C\u8272\u6807\u51FA\u65B9\u5411\u3002 */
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
.dsh-wb-tt-asc::after { content: ' \u2191'; }
.dsh-wb-tt-desc::after { content: ' \u2193'; }

/* ============ \u5DE5\u4F5C\u533A\u9ED8\u8BA4\u6A21\u578B\uFF1A\u22EF \u83DC\u5355\u5F39\u7A97 ============ */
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

`;

// src/client/runtime.ts
var PETS_KEY = "dsh-familiars:enabled";
function petsEnabled() {
  try {
    return localStorage.getItem(PETS_KEY) !== "0";
  } catch {
    return true;
  }
}
var petsListeners = /* @__PURE__ */ new Set();
var gates = [];
function registerGate(fn) {
  gates.push(fn);
}
function writePetsEnabled(on) {
  try {
    localStorage.setItem(PETS_KEY, on ? "1" : "0");
  } catch {
  }
  for (const fn of gates) {
    try {
      fn();
    } catch (error) {
      console.warn("[dsh-familiars] gate failed", error);
    }
  }
  for (const fn of petsListeners) {
    try {
      fn();
    } catch {
    }
  }
}
function applyPetsGate() {
  document.documentElement.setAttribute("data-dsh-wb-pets", petsEnabled() ? "on" : "off");
}
var dispose = [];
function track(fn) {
  if (typeof fn === "function") dispose.push(fn);
}
function teardown() {
  for (const fn of dispose.reverse()) {
    try {
      fn();
    } catch (error) {
      console.warn("[dsh-familiars] cleanup failed", error);
    }
  }
  dispose = [];
}
var HOST_CTX = null;
function setHostCtx(ctx) {
  HOST_CTX = ctx;
}
var focusState = { lastFocusAt: 0 };

// src/client/turn-model.ts
var TURNMODEL_KEY = "dsh-workbuddy-theme:turnmodel";
function turnModelEnabled() {
  try {
    return localStorage.getItem(TURNMODEL_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeTurnModel(on) {
  try {
    localStorage.setItem(TURNMODEL_KEY, on ? "1" : "0");
  } catch {
  }
  applyTurnModelGate();
  for (const fn of turnModelListeners) {
    try {
      fn();
    } catch {
    }
  }
}
function applyTurnModelGate() {
  document.documentElement.setAttribute("data-dsh-wb-turnmodel", petsEnabled() && turnModelEnabled() ? "on" : "off");
}
registerGate(applyTurnModelGate);
var MODEL_BRANDS = {
  deepseek: "DeepSeek",
  gpt: "GPT",
  glm: "GLM",
  qwen: "Qwen",
  kimi: "Kimi",
  gemini: "Gemini",
  claude: "Claude",
  llama: "Llama",
  mistral: "Mistral",
  hunyuan: "Hunyuan",
  minimax: "MiniMax",
  groq: "Groq",
  sonar: "Sonar"
};
function prettyModelName(id) {
  const parts = String(id).split(/[-_./]/).filter(Boolean).map((part) => {
    const known = MODEL_BRANDS[part.toLowerCase()];
    if (known !== void 0) return known;
    if (/^\d/.test(part)) return part;
    return part.charAt(0).toUpperCase() + part.slice(1);
  });
  const merged = [];
  for (const part of parts) {
    const prev = merged[merged.length - 1];
    if (prev !== void 0 && /^\d+(\.\d+)*$/.test(prev) && /^\d+$/.test(part)) {
      merged[merged.length - 1] = prev + "." + part;
      continue;
    }
    merged.push(part);
  }
  return merged.join(" ");
}
var turnModelListeners = /* @__PURE__ */ new Set();
function formatCompactTokens(value) {
  const scaled = (candidate) => candidate >= 100 ? String(Math.round(candidate)) : String(Math.round(candidate * 10) / 10);
  if (value < 1e3) return String(value);
  if (value < 1e6) return scaled(value / 1e3) + "K";
  return scaled(value / 1e6) + "M";
}
function formatExactTokens(value) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
function formatTurnDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return "";
  if (ms < 1e3) return Math.max(1, Math.round(ms)) + "ms";
  const seconds = ms / 1e3;
  if (seconds < 60) return (seconds >= 10 ? String(Math.round(seconds)) : String(Math.round(seconds * 10) / 10)) + "s";
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return minutes + "m " + (rest < 10 ? "0" + rest : String(rest)) + "s";
}
function makeTurnModel(React2) {
  return function WorkBuddyTurnModel({ turn }) {
    const anchorRef = React2.useRef(null);
    const [usage, setUsageState] = React2.useState(null);
    const [enabledTick, setEnabledTick] = React2.useState(0);
    const stepCount = turn !== null && turn !== void 0 && Array.isArray(turn.steps) ? turn.steps.length : 0;
    const turnStart = turn !== null && turn !== void 0 && turn.start !== void 0 ? turn.start.time : void 0;
    const turnEnd = turn !== null && turn !== void 0 && turn.end !== void 0 ? turn.end.time : void 0;
    const turnDuration = Number.isFinite(turnStart) && Number.isFinite(turnEnd) && turnEnd >= turnStart ? turnEnd - turnStart : null;
    React2.useEffect(() => {
      const listener = () => setEnabledTick((value) => value + 1);
      turnModelListeners.add(listener);
      return () => {
        turnModelListeners.delete(listener);
      };
    }, []);
    React2.useEffect(() => {
      if (turn === null || turn === void 0) return void 0;
      const data = turn.data;
      if (data === null || data === void 0 || typeof data.source !== "function") return void 0;
      const source = data.source("turn-tail");
      const read = () => {
        const value = source.getSnapshot();
        const next = value === void 0 ? void 0 : value.tokenUsage;
        setUsageState(next !== void 0 && next !== null ? next : null);
      };
      read();
      return source.subscribe(read);
    }, [turn]);
    React2.useEffect(() => {
      const anchor = anchorRef.current;
      if (anchor === null) return void 0;
      const root = anchor.closest("[data-turn-tail]");
      if (root === null) return void 0;
      let span = null;
      let observer = null;
      let card = null;
      let hoverTimer = null;
      let viewportOff = null;
      function hideCard() {
        if (hoverTimer !== null) {
          clearTimeout(hoverTimer);
          hoverTimer = null;
        }
        if (card !== null) {
          card.remove();
          card = null;
        }
        if (viewportOff !== null) {
          window.removeEventListener("scroll", viewportOff, true);
          window.removeEventListener("resize", viewportOff);
          viewportOff = null;
        }
      }
      function buildCard() {
        const data = usage;
        const el = document.createElement("div");
        el.className = "dsh-wb-turnmodel-card";
        el.setAttribute("role", "tooltip");
        const title = document.createElement("div");
        title.className = "dsh-wb-turnmodel-card-title";
        const icon = document.createElement("span");
        icon.className = "dsh-wb-turnmodel-usage-icon";
        icon.setAttribute("aria-hidden", "true");
        const label = document.createElement("span");
        label.textContent = "\u672C\u8F6E\u7528\u91CF";
        const total = document.createElement("span");
        total.className = "dsh-wb-turnmodel-card-total";
        total.textContent = Number.isSafeInteger(data.totalTokens) ? formatExactTokens(data.totalTokens) : "\u2014";
        title.append(icon, label, total);
        const rule = document.createElement("div");
        rule.className = "dsh-wb-turnmodel-card-rule";
        const rows = document.createElement("div");
        rows.className = "dsh-wb-turnmodel-card-rows";
        const add = (key, value, isRoute = false) => {
          const keyEl = document.createElement("span");
          keyEl.className = "dsh-wb-turnmodel-card-key";
          keyEl.textContent = key;
          const valueEl = document.createElement("span");
          valueEl.className = "dsh-wb-turnmodel-card-value" + (isRoute ? " is-route" : "");
          valueEl.textContent = value;
          rows.append(keyEl, valueEl);
        };
        const routes = data.routes;
        if (routes !== void 0 && routes.length > 0) {
          add("\u6A21\u578B", routes.map((route) => route.provider + "/" + route.model).join(", "), true);
        }
        if (stepCount > 0) add("\u8C03\u7528\u6B21\u6570", stepCount + " \u6B21");
        if (turnDuration !== null) add("\u672C\u8F6E\u8017\u65F6", formatTurnDuration(turnDuration));
        if (Number.isSafeInteger(data.cacheReadTokens) && Number.isSafeInteger(data.totalTokens) && Number.isSafeInteger(data.outputTokens)) {
          const prompt = data.totalTokens - data.outputTokens;
          if (prompt > 0) add("\u7F13\u5B58\u547D\u4E2D", Math.round(data.cacheReadTokens * 1e3 / prompt) / 10 + "%");
        }
        if (Number.isSafeInteger(data.uncachedInputTokens)) add("\u672A\u7F13\u5B58\u8F93\u5165", formatExactTokens(data.uncachedInputTokens));
        if (Number.isSafeInteger(data.cacheReadTokens)) add("\u7F13\u5B58\u8BFB\u53D6", formatExactTokens(data.cacheReadTokens));
        if (Number.isSafeInteger(data.cacheWriteTokens)) add("\u7F13\u5B58\u5199\u5165", formatExactTokens(data.cacheWriteTokens));
        if (Number.isSafeInteger(data.outputTokens)) {
          let output = formatExactTokens(data.outputTokens);
          if (Number.isSafeInteger(data.reasoningTokens)) {
            output += "\uFF08\u542B\u63A8\u7406 " + formatExactTokens(data.reasoningTokens) + "\uFF09";
          }
          add("\u8F93\u51FA", output);
        }
        el.append(title, rule, rows);
        return el;
      }
      function positionCard() {
        if (span === null || card === null) return;
        const rect = span.getBoundingClientRect();
        const width = card.offsetWidth;
        const height = card.offsetHeight;
        const margin = 8;
        const left = Math.min(Math.max(margin, rect.left), Math.max(margin, window.innerWidth - width - margin));
        let top = rect.top - height - 10;
        let below = false;
        if (top < margin) {
          top = rect.bottom + 10;
          below = true;
        }
        card.style.left = left + "px";
        card.style.top = top + "px";
        card.classList.toggle("is-below", below);
        card.style.setProperty("--wb-card-arrow-x", Math.min(Math.max(rect.left + 10 - left, 14), width - 14) + "px");
      }
      function showCard() {
        hoverTimer = null;
        if (span === null || !span.isConnected) return;
        const rootEl = document.documentElement;
        if (rootEl.getAttribute("data-dsh-wb-turnmodel") !== "on") return;
        if (usage === null || card !== null) return;
        card = buildCard();
        document.body.append(card);
        positionCard();
        const off = () => hideCard();
        viewportOff = off;
        window.addEventListener("scroll", off, true);
        window.addEventListener("resize", off);
      }
      const paint = () => {
        if (span === null || usage === null) return;
        const routes = usage.routes;
        const hasRoutes = routes !== void 0 && routes.length > 0;
        const hasTokens = Number.isSafeInteger(usage.totalTokens);
        if (!hasRoutes && !hasTokens) return;
        const key = [
          hasRoutes ? routes.map((route) => route.provider + "/" + route.model).join("|") : "",
          hasTokens ? usage.totalTokens : ""
        ].join("#");
        if (span.wbKey === key) return;
        span.wbKey = key;
        span.textContent = "";
        if (hasRoutes) {
          const modelPart = document.createElement("span");
          modelPart.className = "dsh-wb-turnmodel-part";
          if (routes.length === 1) {
            const icon = document.createElement("span");
            icon.className = "dsh-wb-turnmodel-icon";
            icon.setAttribute("data-model-id", routes[0].model);
            icon.setAttribute("data-provider-id", routes[0].provider);
            modelPart.append(icon);
          }
          const name = document.createElement("span");
          name.textContent = routes.map((route) => prettyModelName(route.model)).join(" + ");
          modelPart.append(name);
          span.append(modelPart);
        }
        if (hasTokens) {
          const usagePart = document.createElement("span");
          usagePart.className = "dsh-wb-turnmodel-part";
          const icon = document.createElement("span");
          icon.className = "dsh-wb-turnmodel-usage-icon";
          icon.setAttribute("aria-hidden", "true");
          const count = document.createElement("span");
          count.textContent = formatCompactTokens(usage.totalTokens) + " tok";
          usagePart.append(icon, count);
          span.append(usagePart);
        }
      };
      const ensure = () => {
        const rootEl = document.documentElement;
        const active = rootEl.getAttribute("data-dsh-wb-turnmodel") === "on";
        const hasContent = usage !== null && (usage.routes !== void 0 && usage.routes.length > 0 || Number.isSafeInteger(usage.totalTokens));
        if (!active || !hasContent) {
          if (span !== null) {
            hideCard();
            span.remove();
            span = null;
          }
          return;
        }
        const actions = root.querySelector('[data-clock="end"]');
        const endInfo = actions === null ? null : actions.lastElementChild;
        if (endInfo === null) return;
        let clock = endInfo.lastElementChild;
        while (clock !== null && (clock === span || clock.classList.contains("dsh-wb-turnmodel"))) {
          clock = clock.previousElementSibling;
        }
        if (clock === null) return;
        if (span === null) {
          span = document.createElement("span");
          span.className = "dsh-wb-turnmodel";
          span.addEventListener("mouseenter", () => {
            if (hoverTimer !== null) clearTimeout(hoverTimer);
            hoverTimer = setTimeout(showCard, 120);
          });
          span.addEventListener("mouseleave", hideCard);
          span.addEventListener("focusin", () => {
            hideCard();
            showCard();
          });
          span.addEventListener("focusout", hideCard);
        }
        if (span.parentNode !== endInfo || span.previousSibling !== clock) clock.after(span);
        paint();
      };
      ensure();
      if (typeof MutationObserver === "function") {
        observer = new MutationObserver(() => {
          ensure();
        });
        observer.observe(root, { childList: true, subtree: true });
      }
      return () => {
        hideCard();
        if (observer !== null) observer.disconnect();
        if (span !== null) span.remove();
        span = null;
      };
    }, [turn, usage, enabledTick]);
    return React2.createElement("span", {
      ref: anchorRef,
      hidden: true,
      "aria-hidden": "true"
    });
  };
}

// src/client/search.ts
var searchListeners = /* @__PURE__ */ new Set();
function applySearchGate() {
  if (petsEnabled()) return;
  for (const fn of searchListeners) {
    try {
      fn();
    } catch {
    }
  }
}
registerGate(applySearchGate);
var SEARCH = (() => {
  const MARK_CLASS = "dsh-wb-hit";
  const FILTER_OPTIONS = [
    { id: "all", label: "\u5168\u90E8" },
    { id: "user", label: "\u7528\u6237" },
    { id: "assistant", label: "\u52A9\u624B" },
    { id: "tool", label: "\u5DE5\u5177" }
  ];
  let root = null;
  let input = null;
  let count = null;
  let filterWrap = null;
  let filterBtn = null;
  let filterLabel = null;
  let filterMenu = null;
  let isOpen = false;
  let filter = "all";
  let groups = [];
  let index = -1;
  let observer = null;
  let rescanTimer = null;
  let retired = false;
  let curGroup = -1;
  let lastScope = null;
  let lastText = "";
  let lastQuery = "";
  let lastFilter = "all";
  let markTotal = 0;
  function roleOfText(node) {
    const el = node.parentElement;
    if (el === null || typeof el.closest !== "function") return "assistant";
    if (el.closest("[data-message-bubble]") !== null) return "user";
    if (el.closest("[data-tool]") !== null) return "tool";
    return "assistant";
  }
  function isVisible(el) {
    if (typeof el.checkVisibility === "function") {
      try {
        return el.checkVisibility({ checkVisibilityCSS: true });
      } catch {
      }
    }
    return el.getClientRects().length > 0;
  }
  function hasMessages(el) {
    return el.querySelector('[data-message-bubble],[class*="_markdown"]') !== null;
  }
  function scopeForSearch() {
    const list = document.querySelectorAll("[data-conversation-scroll]");
    for (const el of list) {
      if (isVisible(el) && hasMessages(el)) return el;
    }
    for (const el of list) {
      if (isVisible(el)) return el;
    }
    const bubbles = [...document.querySelectorAll("[data-message-bubble]")].filter(isVisible);
    if (bubbles.length > 0) {
      let ancestor = bubbles[0].parentElement;
      while (ancestor !== null && !ancestor.contains(bubbles[bubbles.length - 1])) ancestor = ancestor.parentElement;
      if (ancestor !== null) return ancestor;
    }
    return list.length > 0 ? list[0] : null;
  }
  function positionBar() {
    const scope = scopeForSearch();
    if (scope === null || root === null) return;
    const rect = scope.getBoundingClientRect();
    if (rect.width <= 0 && rect.height <= 0) return;
    root.style.left = String(rect.left + rect.width / 2) + "px";
    root.style.top = String(Math.max(rect.top + 10, 10)) + "px";
  }
  function unwrapMarks() {
    const nodes = document.querySelectorAll("mark." + MARK_CLASS);
    for (const node of nodes) {
      const parent = node.parentNode;
      if (parent === null) continue;
      while (node.firstChild) parent.insertBefore(node.firstChild, node);
      node.remove();
    }
  }
  function setCurrent() {
    if (curGroup !== index) {
      if (curGroup >= 0 && curGroup < groups.length) {
        for (const mark of groups[curGroup]) mark.classList.remove("is-cur");
      }
      if (index >= 0 && index < groups.length) {
        for (const mark of groups[index]) mark.classList.add("is-cur");
      }
      curGroup = index;
    }
    count.textContent = groups.length === 0 ? "\u65E0\u7ED3\u679C" : String(index + 1) + "/" + String(groups.length);
  }
  function jump() {
    if (index < 0 || index >= groups.length) return;
    const el = groups[index][0];
    if (typeof el.scrollIntoView === "function") el.scrollIntoView({ block: "center" });
    setCurrent();
  }
  function run(autofocus) {
    if (observer !== null) observer.disconnect();
    unwrapMarks();
    const query = input.value.trim();
    const prevIndex = index;
    groups = [];
    index = -1;
    curGroup = -1;
    lastScope = null;
    lastText = "";
    lastQuery = query;
    lastFilter = filter;
    markTotal = 0;
    if (query === "") {
      count.textContent = "";
      return;
    }
    const scope = scopeForSearch();
    if (scope === null) {
      count.textContent = "\u672A\u627E\u5230\u4F1A\u8BDD\u533A";
      return;
    }
    const needle = query.toLowerCase();
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (parent === null) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "TEXTAREA" || tag === "MARK") return NodeFilter.FILTER_REJECT;
        if (typeof parent.closest === "function" && parent.closest(".dsh-wb-search,[data-composer-seat],[contenteditable]") !== null) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const segments = [];
    let whole = "";
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.nodeValue;
      if (!text) continue;
      const last = segments[segments.length - 1];
      if (last !== void 0 && last.node.parentElement !== node.parentElement) whole += "\n";
      segments.push({ node, at: whole.length, len: text.length, role: roleOfText(node) });
      whole += text;
    }
    const hits = [];
    const lowered = whole.toLowerCase();
    let from = 0;
    for (; ; ) {
      const at = lowered.indexOf(needle, from);
      if (at < 0) break;
      hits.push([at, at + needle.length]);
      from = at + needle.length;
    }
    const remap = new Array(hits.length).fill(-1);
    if (filter !== "all") {
      let fi = 0;
      for (let h = 0; h < hits.length; h++) {
        while (fi < segments.length && segments[fi].at + segments[fi].len <= hits[h][0]) fi++;
        if (fi < segments.length && segments[fi].role === filter) remap[h] = 0;
      }
    } else {
      remap.fill(0);
    }
    let kept = 0;
    for (let h = 0; h < hits.length; h++) {
      if (remap[h] === 0) {
        remap[h] = kept;
        kept += 1;
      }
    }
    const perSeg = [];
    let si = 0;
    for (let h = 0; h < hits.length; h++) {
      const hitStart = hits[h][0];
      const hitEnd = hits[h][1];
      while (si < segments.length && segments[si].at + segments[si].len <= hitStart) si++;
      if (remap[h] < 0) continue;
      for (let k = si; k < segments.length && segments[k].at < hitEnd; k++) {
        const seg = segments[k];
        const s = Math.max(seg.at, hitStart) - seg.at;
        const e = Math.min(seg.at + seg.len, hitEnd) - seg.at;
        let arr = perSeg[k];
        if (arr === void 0) {
          arr = [];
          perSeg[k] = arr;
        }
        arr.push([s, e, h]);
      }
    }
    groups = [];
    for (let h = 0; h < hits.length; h++) {
      if (remap[h] >= 0) groups.push([]);
    }
    for (let k = segments.length - 1; k >= 0; k--) {
      const arr = perSeg[k];
      if (arr === void 0) continue;
      const seg = segments[k];
      for (let i = arr.length - 1; i >= 0; i--) {
        const [s, e, h] = arr[i];
        const mark = document.createElement("mark");
        mark.className = MARK_CLASS;
        seg.node.splitText(e);
        const mid = seg.node.splitText(s);
        seg.node.parentElement.insertBefore(mark, mid);
        mark.appendChild(mid);
        groups[remap[h]].push(mark);
      }
    }
    for (const group of groups) group.reverse();
    for (const group of groups) markTotal += group.length;
    lastScope = scope;
    lastText = scope.textContent;
    if (observer !== null) observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    if (groups.length > 0) {
      index = autofocus ? 0 : Math.min(Math.max(prevIndex, 0), groups.length - 1);
      if (autofocus) jump();
      else setCurrent();
    } else {
      setCurrent();
    }
  }
  function rescan() {
    if (!isOpen || input.value.trim() === "") return;
    positionBar();
    if (scopeForSearch() === lastScope && lastScope !== null && input.value.trim() === lastQuery && filter === lastFilter && lastScope.textContent === lastText && document.querySelectorAll("mark." + MARK_CLASS).length === markTotal) return;
    run(false);
  }
  function scheduleRescan() {
    if (rescanTimer !== null) return;
    rescanTimer = setTimeout(() => {
      rescanTimer = null;
      rescan();
    }, 300);
  }
  function startWatch() {
    if (typeof MutationObserver !== "undefined" && observer === null) {
      observer = new MutationObserver(scheduleRescan);
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    window.addEventListener("scroll", scheduleRescan, true);
    window.addEventListener("resize", positionBar);
  }
  function stopWatch() {
    if (observer !== null) {
      observer.disconnect();
      observer = null;
    }
    window.removeEventListener("scroll", scheduleRescan, true);
    window.removeEventListener("resize", positionBar);
    if (rescanTimer !== null) {
      clearTimeout(rescanTimer);
      rescanTimer = null;
    }
  }
  function step(delta) {
    if (groups.length === 0) {
      run(true);
      return;
    }
    index = (index + delta + groups.length) % groups.length;
    jump();
  }
  function syncFilterUi() {
    if (filterLabel === null || filterMenu === null) return;
    const opt = FILTER_OPTIONS.find((item) => item.id === filter);
    filterLabel.textContent = opt === void 0 ? "\u5168\u90E8" : opt.label;
    for (const item of filterMenu.children) {
      const on = item.getAttribute("data-filter") === filter;
      item.setAttribute("aria-checked", on ? "true" : "false");
      item.classList.toggle("is-on", on);
    }
  }
  function onFilterOutside(event) {
    if (filterWrap !== null && event.target instanceof Node && filterWrap.contains(event.target)) return;
    closeFilterMenu();
  }
  function openFilterMenu() {
    if (filterMenu === null) return;
    filterMenu.hidden = false;
    filterBtn.setAttribute("aria-expanded", "true");
    document.addEventListener("mousedown", onFilterOutside, true);
  }
  function closeFilterMenu() {
    if (filterMenu === null || filterMenu.hidden) return;
    filterMenu.hidden = true;
    filterBtn.setAttribute("aria-expanded", "false");
    document.removeEventListener("mousedown", onFilterOutside, true);
  }
  function setFilter(id) {
    filter = id;
    syncFilterUi();
    closeFilterMenu();
    if (input.value.trim() !== "") {
      index = -1;
      run(true);
    }
    input.focus();
  }
  function ensureDom() {
    if (root !== null) return;
    root = document.createElement("div");
    root.className = "dsh-wb-search";
    root.setAttribute("role", "search");
    root.setAttribute("aria-label", "\u4F1A\u8BDD\u5185\u641C\u7D22");
    root.hidden = true;
    const icon = document.createElement("span");
    icon.className = "dsh-wb-search-icon";
    icon.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    input = document.createElement("input");
    input.className = "dsh-wb-search-input";
    input.type = "text";
    input.placeholder = "\u5728\u4F1A\u8BDD\u4E2D\u641C\u7D22";
    input.spellcheck = false;
    filterWrap = document.createElement("span");
    filterWrap.className = "dsh-wb-search-filterwrap";
    filterBtn = document.createElement("button");
    filterBtn.type = "button";
    filterBtn.className = "dsh-wb-search-filter";
    filterBtn.title = "\u7B5B\u9009\u547D\u4E2D\u8303\u56F4";
    filterBtn.setAttribute("aria-label", "\u7B5B\u9009\u547D\u4E2D\u8303\u56F4");
    filterBtn.setAttribute("aria-haspopup", "menu");
    filterBtn.setAttribute("aria-expanded", "false");
    filterLabel = document.createElement("span");
    const filterCaret = document.createElement("span");
    filterCaret.className = "dsh-wb-search-filter-caret";
    filterCaret.innerHTML = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    filterBtn.append(filterLabel, filterCaret);
    filterMenu = document.createElement("div");
    filterMenu.className = "dsh-wb-search-filter-menu";
    filterMenu.setAttribute("role", "menu");
    filterMenu.hidden = true;
    for (const opt of FILTER_OPTIONS) {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "dsh-wb-search-filter-item";
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("data-filter", opt.id);
      const text = document.createElement("span");
      text.textContent = opt.label;
      const check = document.createElement("span");
      check.className = "dsh-wb-search-filter-check";
      check.setAttribute("aria-hidden", "true");
      check.textContent = "\u2713";
      item.append(text, check);
      item.addEventListener("click", () => setFilter(opt.id));
      filterMenu.appendChild(item);
    }
    filterBtn.addEventListener("click", () => {
      if (filterMenu.hidden) openFilterMenu();
      else closeFilterMenu();
    });
    filterWrap.append(filterBtn, filterMenu);
    syncFilterUi();
    count = document.createElement("span");
    count.className = "dsh-wb-search-count";
    const sep = document.createElement("span");
    sep.className = "dsh-wb-search-sep";
    const mkBtn = (act, title, svg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dsh-wb-search-btn";
      btn.title = title;
      btn.setAttribute("aria-label", title);
      btn.innerHTML = svg;
      btn.addEventListener("click", () => {
        if (act === "close") close();
        else {
          if (input.value.trim() === "") {
            run(true);
          }
          step(act === "next" ? 1 : -1);
        }
      });
      return btn;
    };
    const prev = mkBtn("prev", "\u4E0A\u4E00\u4E2A\uFF08Shift+Enter\uFF09", '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>');
    const next = mkBtn("next", "\u4E0B\u4E00\u4E2A\uFF08Enter\uFF09", '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>');
    const closeBtn = mkBtn("close", "\u5173\u95ED\uFF08Esc\uFF09", '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>');
    root.append(icon, input, filterWrap, count, sep, prev, next, closeBtn);
    document.body.appendChild(root);
    let inputTimer = null;
    input.addEventListener("input", () => {
      if (inputTimer !== null) clearTimeout(inputTimer);
      inputTimer = setTimeout(() => {
        inputTimer = null;
        index = -1;
        run(true);
      }, 200);
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        step(event.shiftKey ? -1 : 1);
      } else if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        if (filterMenu !== null && !filterMenu.hidden) {
          closeFilterMenu();
          return;
        }
        close();
      }
    });
  }
  function open(initialQuery) {
    if (retired) return;
    const preset = typeof initialQuery === "string" ? initialQuery : "";
    if (isOpen) {
      if (preset !== "") {
        input.value = preset;
        index = -1;
        run(true);
      } else {
        input.select();
      }
      return;
    }
    ensureDom();
    if (preset !== "") input.value = preset;
    positionBar();
    isOpen = true;
    root.hidden = false;
    input.focus();
    if (preset !== "") {
      index = -1;
    } else {
      input.select();
    }
    startWatch();
    if (input.value.trim() !== "") run(true);
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    closeFilterMenu();
    root.hidden = true;
    stopWatch();
    unwrapMarks();
    groups = [];
    index = -1;
    curGroup = -1;
    lastScope = null;
    lastText = "";
    lastQuery = "";
    markTotal = 0;
    count.textContent = "";
  }
  function dispose2() {
    close();
    document.removeEventListener("mousedown", onFilterOutside, true);
    if (root !== null) {
      root.remove();
      root = null;
      input = null;
      count = null;
      filterWrap = null;
      filterBtn = null;
      filterLabel = null;
      filterMenu = null;
    }
    searchListeners.delete(gateWatcher);
  }
  function retire() {
    retired = true;
    dispose2();
  }
  const gateWatcher = () => {
    if (!petsEnabled()) close();
  };
  searchListeners.add(gateWatcher);
  return { open, close, dispose: dispose2, retire };
})();
var prevSearch = window.__dshFamiliarsSearch;
if (prevSearch !== null && typeof prevSearch === "object" && typeof prevSearch.retire === "function") {
  try {
    prevSearch.retire();
  } catch {
  }
}
window.__dshFamiliarsSearch = { retire: () => SEARCH.retire() };
function installSearchHooks() {
  const onKey = (event) => {
    if (!petsEnabled()) return;
    if ((event.ctrlKey || event.metaKey) && !event.altKey && String(event.key).toLowerCase() === "f") {
      event.preventDefault();
      event.stopPropagation();
      SEARCH.open();
    }
  };
  window.addEventListener("keydown", onKey, true);
  return () => window.removeEventListener("keydown", onKey, true);
}
function makeSearchButton(React2) {
  const SEARCH_SVG = React2.createElement(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 24 24",
      width: 16,
      height: 16,
      fill: "none",
      "aria-hidden": "true",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round"
    },
    React2.createElement("circle", { cx: 11, cy: 11, r: 7 }),
    React2.createElement("path", { d: "m20 20-3.5-3.5" })
  );
  return function WorkBuddySearch() {
    return React2.createElement("button", {
      type: "button",
      className: "dsh-wb-search-trigger",
      "aria-label": "\u641C\u7D22\u4F1A\u8BDD\uFF08Ctrl+F\uFF09",
      title: "\u641C\u7D22\u4F1A\u8BDD\uFF08Ctrl+F\uFF09",
      onClick: () => SEARCH.open()
    }, SEARCH_SVG);
  };
}

// src/client/pet-core.ts
var PET_API = "/dsh-familiars/pet/state";
var PET_SWITCH_KEY = "dsh-workbuddy-theme:pet";
var PET_ID_KEY = "dsh-workbuddy-theme:pet-id";
var PERCH_ALWAYS_KEY = "dsh-familiars:perch-always";
var DESKPET_ID_KEY = "dsh-workbuddy-theme:deskpet-pet-id";
var petRequest = null;
var petListeners = /* @__PURE__ */ new Set();
function petInfo() {
  if (petRequest === null) {
    petRequest = jsonOrNull(PET_API).then((info) => {
      if (info !== null && Array.isArray(info.pets) && info.pets.length > 0) return info;
      petRequest = null;
      return null;
    });
  }
  return petRequest;
}
function refreshPets() {
  petRequest = null;
  for (const fn of petListeners) {
    try {
      fn();
    } catch {
    }
  }
}
function petEnabled() {
  try {
    return localStorage.getItem(PET_SWITCH_KEY) !== "0";
  } catch {
    return true;
  }
}
function writePetEnabled(on) {
  try {
    localStorage.setItem(PET_SWITCH_KEY, on ? "1" : "0");
  } catch {
  }
  applyPetGate();
}
function applyPetGate() {
  document.documentElement.setAttribute("data-dsh-wb-pet", petsEnabled() && petEnabled() ? "on" : "off");
}
function perchAlwaysEnabled() {
  try {
    return localStorage.getItem(PERCH_ALWAYS_KEY) === "1";
  } catch {
    return false;
  }
}
function writePerchAlways(on) {
  try {
    if (on) localStorage.setItem(PERCH_ALWAYS_KEY, "1");
    else localStorage.removeItem(PERCH_ALWAYS_KEY);
  } catch {
  }
  applyPerchAlwaysGate();
}
function applyPerchAlwaysGate() {
  document.documentElement.setAttribute("data-dsh-wb-perch-always", perchAlwaysEnabled() ? "on" : "off");
}
registerGate(applyPetGate);
registerGate(applyPerchAlwaysGate);
function petById(info, id) {
  if (!info || !Array.isArray(info.pets)) return null;
  const pet = typeof id === "string" ? info.pets.find((item) => item.id === id) : null;
  if (!pet || typeof pet.url !== "string" || pet.url === "") return null;
  const out = {
    id: pet.id,
    name: pet.name || pet.id,
    url: pet.url,
    version: Number(pet.version) || 1
  };
  if (out.version >= 3 && pet.frame && typeof pet.actions === "object" && pet.actions !== null) {
    out.frame = pet.frame;
    out.cols = Number(pet.cols) || 8;
    out.fps = Number(pet.fps) || 12;
    out.actions = pet.actions;
  }
  return out;
}
function selectedPet(info) {
  if (!info || !Array.isArray(info.pets) || info.pets.length === 0) return null;
  let id = null;
  try {
    id = localStorage.getItem(PET_ID_KEY);
  } catch {
    id = null;
  }
  return petById(info, id) || petById(info, info.pets[0].id);
}
function deskPetId() {
  try {
    return localStorage.getItem(DESKPET_ID_KEY) || "";
  } catch {
    return "";
  }
}
function writeDeskPetId(id) {
  try {
    localStorage.setItem(DESKPET_ID_KEY, id);
  } catch {
  }
}
function deskSelectedPet(info) {
  const id = deskPetId();
  if (id !== "") {
    const pet = petById(info, id);
    if (pet !== null) return pet;
  }
  return selectedPet(info);
}
function petActionUrl(pet, name) {
  if (!pet || pet.version < 3 || !pet.actions) return null;
  const action = pet.actions[name] || pet.actions.idle;
  if (!action || typeof action.file !== "string") return null;
  return pet.url + "/" + action.file;
}
function petFrameStyle(pet, width) {
  const version = Number(pet.version);
  if (pet && version >= 3 && pet.frame && pet.actions && pet.actions.idle) {
    const compatiblePet = {
      id: pet.id,
      name: pet.name || pet.id,
      url: pet.url,
      version,
      frame: pet.frame,
      cols: Number(pet.cols) || 8,
      fps: Number(pet.fps) || 12,
      actions: pet.actions
    };
    const idle = petActionUrl(compatiblePet, "idle");
    if (idle === null) return {};
    const cols = Number(pet.cols) || 8;
    const idleRows = Math.ceil((Number(pet.actions.idle.frames) || cols) / cols);
    const cell2 = width * Number(pet.frame.h) / Number(pet.frame.w);
    return {
      height: cell2.toFixed(2) + "px",
      backgroundImage: 'url("' + idle + '")',
      backgroundSize: width * cols + "px " + cell2 * idleRows + "px",
      backgroundPosition: "0 0"
    };
  }
  const rows = version >= 2 ? 11 : 9;
  const cell = width * 208 / 192;
  return {
    backgroundImage: 'url("' + pet.url + '")',
    backgroundSize: width * 8 + "px " + cell * rows + "px",
    backgroundPosition: "0 0"
  };
}
function hopV3Perch(perch, pet) {
  if (!pet || pet.version < 3 || !pet.frame || !pet.actions) return false;
  const hop = pet.actions.hop;
  if (!hop) return false;
  if (perch.dataset.v3hop === "1") return true;
  perch.dataset.v3hop = "1";
  const width = 72;
  const cols = pet.cols || 8;
  const cellH = width * pet.frame.h / pet.frame.w;
  const frames = Math.min(hop.frames, 36);
  const idleUrl = petActionUrl(pet, "idle");
  const idleRows = Math.ceil(pet.actions.idle.frames / cols);
  perch.style.backgroundImage = 'url("' + petActionUrl(pet, "hop") + '")';
  perch.style.backgroundSize = width * cols + "px " + cellH * Math.ceil(hop.frames / cols) + "px";
  let i = 0;
  const timer = setInterval(() => {
    if (i >= frames || !document.contains(perch)) {
      clearInterval(timer);
      if (document.contains(perch)) {
        delete perch.dataset.v3hop;
        perch.style.backgroundImage = 'url("' + idleUrl + '")';
        perch.style.backgroundSize = width * cols + "px " + cellH * idleRows + "px";
        perch.style.backgroundPosition = "0 0";
      }
      return;
    }
    perch.style.backgroundPosition = -(i % cols) * width + "px " + -Math.floor(i / cols) * cellH + "px";
    i += 1;
  }, 83);
  return true;
}
var FAMILIARS_SECTION_LABELS = ["Buddy \u966A\u4F34\u7CBE\u7075", "Familiars"];
var SETTINGS_MENU_LABELS = ["\u8BBE\u7F6E", "Settings", "\u8A2D\u5B9A", "Configuraci\xF3n", "Param\xE8tres", "Einstellungen", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438", "Configura\xE7\xF5es"];
function findSettingsPanel() {
  return document.querySelector('[data-shortcut-modal="settings"]');
}
function selectFamiliarsSection(panel) {
  for (const row of panel.querySelectorAll("nav button")) {
    const raw = row.textContent + " " + (row.getAttribute("aria-label") || "") + " " + (row.getAttribute("title") || "");
    const text = raw.replace(/\s+/g, " ").trim();
    if (!FAMILIARS_SECTION_LABELS.some((label) => text.includes(label)) && !text.includes("\u966A\u4F34\u7CBE\u7075")) continue;
    row.scrollIntoView({ block: "nearest" });
    row.click();
    return true;
  }
  return false;
}
function findSettingsMenuEntry(scope) {
  for (const item of (scope ?? document).querySelectorAll('[role="menuitem"]')) {
    const text = item.textContent.trim();
    if (SETTINGS_MENU_LABELS.some((label) => text.startsWith(label))) return item;
  }
  return null;
}
function findSettingsTrigger() {
  const sidebar = document.querySelector(".wtg9ga_root");
  const scope = sidebar ?? document;
  let dialog = null;
  for (const button of scope.querySelectorAll('button[aria-haspopup="dialog"][aria-expanded="false"]')) {
    dialog = button;
  }
  if (dialog !== null) return { mode: "dialog", element: dialog };
  let menu = null;
  for (const button of scope.querySelectorAll('button[aria-haspopup="menu"][aria-expanded]')) {
    menu = button;
  }
  return menu === null ? null : { mode: "menu", element: menu };
}
function waitForSettingsPanel() {
  let tries = 0;
  const tick = () => {
    const panel = findSettingsPanel();
    if (panel !== null && selectFamiliarsSection(panel)) return;
    if (++tries < 30) setTimeout(tick, 16);
  };
  setTimeout(tick, 16);
}
function openFamiliarsSettings() {
  const open = findSettingsPanel();
  if (open !== null) {
    if (selectFamiliarsSection(open)) return;
    waitForSettingsPanel();
    return;
  }
  const trigger = findSettingsTrigger();
  if (trigger === null) return;
  trigger.element.click();
  if (trigger.mode === "dialog") {
    waitForSettingsPanel();
    return;
  }
  let tries = 0;
  const clickSettingsEntry = () => {
    const entry = findSettingsMenuEntry();
    if (entry !== null) {
      entry.click();
      waitForSettingsPanel();
      return;
    }
    if (++tries < 30) setTimeout(clickSettingsEntry, 16);
  };
  setTimeout(clickSettingsEntry, 16);
}
function installPetHooks() {
  const onClick = (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target === null || target.closest('[class*="GRgSLq_primary"]') === null) return;
    if (!petEnabled()) return;
    const perch = document.querySelector(".dsh-wb-perch");
    if (perch === null) return;
    petInfo().then((info) => {
      const pet = selectedPet(info);
      if (pet !== null && pet.version >= 3 && hopV3Perch(perch, pet)) return;
      cssHop(perch);
    }).catch(() => cssHop(perch));
  };
  const cssHop = (perch) => {
    perch.classList.remove("is-hop");
    void perch.offsetWidth;
    perch.classList.add("is-hop");
    const done = () => {
      perch.classList.remove("is-hop");
      perch.removeEventListener("animationend", done);
    };
    perch.addEventListener("animationend", done);
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}

// src/client/pet-window-glue.ts
var PET_WINDOW_SWITCH_KEY = "dsh-workbuddy-theme:pet-window";
var PET_THINKING_KEY = "dsh-workbuddy-theme:pet-thinking";
var PET_WINDOW_API = "/dsh-familiars/deskpet";
var ACTIVITY_PENDING_API = "/dsh-familiars/activity/pending";
function petThinkingEnabled() {
  try {
    return localStorage.getItem(PET_THINKING_KEY) === "1";
  } catch {
    return false;
  }
}
function writePetThinkingEnabled(on) {
  try {
    localStorage.setItem(PET_THINKING_KEY, on ? "1" : "0");
  } catch {
  }
  notifyGate();
}
function installPetThinkingWatch() {
  let lastSignature = "";
  let lastSentAt = 0;
  let timer = null;
  const publish = (force) => {
    const row = document.querySelector('[data-row-key^="session:"][aria-selected="true"]');
    const sessionId = row === null ? "" : row.getAttribute("data-row-key").slice(8);
    const running = petThinkingEnabled() && sessionId !== "" && Array.from(document.querySelectorAll("[data-chat-running]")).some((el) => el.getClientRects().length > 0);
    const signature = sessionId + ":" + (running ? "1" : "0");
    const now = Date.now();
    if (!force && signature === lastSignature && now - lastSentAt < 3e3) return;
    lastSignature = signature;
    lastSentAt = now;
    void petWindowRequest("thinking", { sessionId, thinking: running });
  };
  const update = () => {
    const enabled = petsEnabled() && petWindowEnabled();
    if (!enabled) {
      if (timer !== null) clearInterval(timer);
      timer = null;
      lastSignature = "";
      void petWindowRequest("thinking", { sessionId: "", thinking: false });
      return;
    }
    publish(true);
    if (timer === null) timer = setInterval(() => publish(false), 1e3);
  };
  gateListeners.add(update);
  update();
  return () => {
    gateListeners.delete(update);
    if (timer !== null) clearInterval(timer);
    void petWindowRequest("thinking", { sessionId: "", thinking: false });
  };
}
var petWindowErrorText = "";
var pendingTimer = null;
var pendingTick = 0;
var petWindowSeenOpen = false;
var petWindowOpenedAt = 0;
var petWindowUserOff = false;
var petWindowOpenKnown = false;
function petWindowEnabled() {
  try {
    return localStorage.getItem(PET_WINDOW_SWITCH_KEY) === "1";
  } catch {
    return false;
  }
}
function petWindowRequest(action, payload) {
  return fetch(`${PET_WINDOW_API}/${action}`, {
    method: "POST",
    headers: { "x-dsh-workbuddy": "dsh", "content-type": "application/json" },
    body: JSON.stringify(payload || {}),
    cache: "no-store"
  }).then((response) => response.ok ? response.json() : null).catch(() => null);
}
function currentPetId() {
  return petInfo().then((info) => {
    const pet = deskSelectedPet(info);
    return pet !== null ? pet.id : "";
  }).catch(() => "");
}
var petWindowQueue = Promise.resolve();
function syncPetWindow() {
  petWindowQueue = petWindowQueue.then(applyPetWindowState, applyPetWindowState);
  return petWindowQueue;
}
function petWindowState() {
  return fetch(`${PET_WINDOW_API}/state`, { headers: { "x-dsh-workbuddy": "dsh" }, cache: "no-store" }).then((response) => response.ok ? response.json() : null).catch(() => null);
}
var PET_WINDOW_PAGE_FAIL = "\u5BA0\u7269\u7A97\u8FDB\u7A0B\u5DF2\u542F\u52A8\uFF0C\u4F46\u9875\u9762\u6CA1\u6709\u52A0\u8F7D\u51FA\u6765\uFF08\u5BBF\u4E3B\u51C6\u5165\u88AB\u62D2\u6216\u5BA0\u7269\u56FE\u96C6\u52A0\u8F7D\u5931\u8D25\uFF09\u3002\u91CD\u542F DSH \u540E\u518D\u8BD5\u3002";
var PET_WINDOW_NO_PETS = "\u5BA0\u7269\u7A97\u9875\u9762\u5DF2\u52A0\u8F7D\uFF0C\u4F46\u6CA1\u6709\u53EF\u7528\u7684\u5BA0\u7269\u56FE\u96C6\u3002";
var petWindowToastAt = 0;
function petWindowToast(text) {
  const now = Date.now();
  if (now - petWindowToastAt < 6e4) return;
  petWindowToastAt = now;
  try {
    if (typeof eggShowLocalToast === "function") eggShowLocalToast("\u684C\u5BA0\uFF1A" + text);
  } catch {
  }
}
function setPetWindowError(text) {
  if (petWindowErrorText === text) return;
  petWindowErrorText = text;
  if (text !== "") petWindowToast(text);
  notifyGate();
}
function judgePetWindowState(state, checkOpen) {
  if (state === null) {
    setPetWindowError("\u5BA0\u7269\u7A97\u63A5\u53E3\u4E0D\u53EF\u7528\uFF1A\u5BBF\u4E3B\u7AEF\u6539\u52A8\u9700\u8981\u91CD\u542F DSH \u540E\u751F\u6548\u3002");
    return;
  }
  if (checkOpen && state.open !== true) {
    setPetWindowError("\u5BA0\u7269\u7A97\u8FDB\u7A0B\u6CA1\u6709\u8D77\u6765\uFF1A" + (state.error ? String(state.error) : "\u672A\u77E5\u539F\u56E0"));
    return;
  }
  if (typeof state.ready === "boolean" && state.ready !== true) {
    setPetWindowError(PET_WINDOW_PAGE_FAIL);
    return;
  }
  if (state.problem === "no-pets") {
    setPetWindowError(PET_WINDOW_NO_PETS);
    return;
  }
  if (petWindowErrorText !== "") setPetWindowError("");
}
var petWindowBootTimer = null;
var petWindowBootAttempts = 0;
function clearPetWindowBoot() {
  if (petWindowBootTimer !== null) {
    clearTimeout(petWindowBootTimer);
    petWindowBootTimer = null;
  }
  petWindowBootAttempts = 0;
}
function schedulePetWindowBoot() {
  clearPetWindowBoot();
  petWindowBootAttempts = 8;
  const tick = async () => {
    petWindowBootTimer = null;
    if (!petsEnabled() || !petWindowEnabled()) return;
    const state = await petWindowState();
    const up = state !== null && state.open === true;
    const pageOk = up && (typeof state.ready !== "boolean" || state.ready === true);
    if (pageOk) {
      petWindowSeenOpen = true;
      petWindowOpenedAt = Date.now();
      petWindowOpenKnown = true;
      judgePetWindowState(state, false);
      return;
    }
    if (petWindowBootAttempts <= 0) {
      judgePetWindowState(state, true);
      return;
    }
    petWindowBootAttempts -= 1;
    if (up) {
      await petWindowRequest("close");
      petWindowOpenKnown = false;
    }
    const pet = await currentPetId();
    const result = await petWindowRequest("open", { pet });
    if (result !== null && result.ok === true && result.open === true) {
      petWindowSeenOpen = true;
      petWindowOpenedAt = Date.now();
      petWindowOpenKnown = true;
    }
    petWindowBootTimer = setTimeout(tick, 5e3);
  };
  petWindowBootTimer = setTimeout(tick, 5e3);
}
async function applyPetWindowState() {
  if (!petsEnabled()) {
    petWindowSeenOpen = false;
    await petWindowRequest("close");
    petWindowOpenKnown = false;
    if (petWindowEnabled()) setPetWindowError("\u300C\u603B\u5F00\u5173\u300D\u5DF2\u5173\u95ED\uFF0C\u684C\u9762\u5BA0\u7269\u7A97\u4E0D\u4F1A\u51FA\u73B0\u3002");
    else setPetWindowError("");
    return;
  }
  if (!petWindowEnabled()) {
    if (petWindowUserOff) {
      petWindowSeenOpen = false;
      await petWindowRequest("close");
      petWindowOpenKnown = false;
      setPetWindowError("");
      return;
    }
    const state = await petWindowState();
    if (state === null || state.open !== true) {
      petWindowSeenOpen = false;
      await petWindowRequest("close");
      petWindowOpenKnown = false;
      return;
    }
    try {
      localStorage.setItem(PET_WINDOW_SWITCH_KEY, "1");
    } catch {
    }
    notifyGate();
  }
  const pet = await currentPetId();
  const result = await petWindowRequest("open", { pet });
  if (result === null) setPetWindowError("\u5BA0\u7269\u7A97\u63A5\u53E3\u4E0D\u53EF\u7528\uFF1A\u5BBF\u4E3B\u7AEF\u6539\u52A8\u9700\u8981\u91CD\u542F DSH \u540E\u751F\u6548\u3002");
  else if (result.ok === false) setPetWindowError(String(result.error || "\u5BA0\u7269\u7A97\u542F\u52A8\u5931\u8D25"));
  else {
    setPetWindowError("");
    if (result.open === true) {
      petWindowSeenOpen = true;
      petWindowOpenedAt = Date.now();
      petWindowOpenKnown = true;
    }
  }
  schedulePetWindowBoot();
  notifyGate();
}
function writePetWindowEnabled(on) {
  petWindowUserOff = !on;
  try {
    localStorage.setItem(PET_WINDOW_SWITCH_KEY, on ? "1" : "0");
  } catch {
  }
  if (!on) {
    petWindowSeenOpen = false;
    clearPetWindowBoot();
    setPetWindowError("");
  }
  notifyGate();
  void syncPetWindow();
}
var petWindowScaleTimer = null;
function petWindowScaleRequest(percent) {
  if (petWindowScaleTimer !== null) clearTimeout(petWindowScaleTimer);
  petWindowScaleTimer = setTimeout(() => {
    petWindowScaleTimer = null;
    fetch(`${PET_WINDOW_API}/scale`, {
      method: "POST",
      headers: { "x-dsh-workbuddy": "dsh", "content-type": "application/json" },
      body: JSON.stringify({ scale: percent / 100 }),
      cache: "no-store"
    }).catch(() => {
    });
  }, 60);
}
var lastPendingOpen = { id: "", at: 0 };
function watchPendingSessions() {
  if (pendingTimer !== null) clearInterval(pendingTimer);
  pendingTimer = setInterval(() => {
    if (!petsEnabled()) return;
    pendingTick += 1;
    const pollPending = () => {
      if (!petWindowEnabled() && !petWindowOpenKnown) return;
      if (Date.now() - focusState.lastFocusAt > 3e4) return;
      fetch(ACTIVITY_PENDING_API + "?visible=1", { headers: { "x-dsh-workbuddy": "dsh" }, cache: "no-store" }).then((response) => response.ok ? response.json() : null).then((info) => {
        if (info === null || typeof info.id !== "string" || info.id === "") return;
        if (info.id === lastPendingOpen.id && Date.now() - lastPendingOpen.at < 12e3) return;
        lastPendingOpen = { id: info.id, at: Date.now() };
        openChatSession(info.id, typeof info.workspace === "string" ? info.workspace : "");
      }).catch(() => {
      });
    };
    if (pendingTick % 3 !== 1) {
      pollPending();
      return;
    }
    petWindowState().then((state) => {
      if (state === null) return;
      if (state.open === true) {
        petWindowOpenKnown = true;
        if (petWindowEnabled() && Date.now() - petWindowOpenedAt >= 9e3) judgePetWindowState(state, false);
        if (typeof state.petId === "string" && state.petId !== "") {
          const picked = state.petId;
          petInfo().then((info) => {
            const expected = deskSelectedPet(info);
            if (expected !== null && picked !== expected.id) writeDeskPetId(picked);
          }).catch(() => {
          });
        }
        pollPending();
        return;
      }
      petWindowOpenKnown = false;
      if (!petWindowSeenOpen) return;
      if (Date.now() - petWindowOpenedAt < 15e3) return;
      if (petWindowBootTimer !== null) return;
      petWindowSeenOpen = false;
      try {
        localStorage.setItem(PET_WINDOW_SWITCH_KEY, "0");
      } catch {
      }
      setPetWindowError("");
      notifyGate();
    }).catch(() => {
    });
  }, 600);
}
function revealSessionInTree(sessionId, workspaceHint) {
  if (workspaceHint === "") return;
  setTimeout(() => {
    try {
      if (document.querySelector(`[data-row-key="session:${sessionId}"]`) !== null) return;
      const folded = [...document.querySelectorAll('[data-row-key^="workspace:"][aria-expanded="false"]')];
      const texts = folded.map((row) => row.textContent.trim());
      const exact = texts.indexOf(workspaceHint);
      const prefix = texts.findIndex((t) => t.startsWith(workspaceHint));
      const target = folded[exact !== -1 ? exact : prefix];
      if (target !== void 0) target.click();
    } catch {
    }
  }, 250);
}
function openChatSession(sessionId, workspaceHint) {
  try {
    const uiWorkspace = HOST_CTX?.get?.("uiWorkspace");
    if (uiWorkspace !== null && uiWorkspace !== void 0 && typeof uiWorkspace.openSession === "function") {
      uiWorkspace.openSession(sessionId);
      revealSessionInTree(sessionId, workspaceHint);
      return true;
    }
  } catch {
  }
  return false;
}

// src/client/buddy-slots.ts
var BUDDY_PANEL_KEY = "dsh-familiars:panel-section";
var BUDDY_NOTIFY_KEY = "dsh-familiars:pet-notify";
var BUDDY_SELECT_KEY = "dsh-familiars:selection-action";
var BUDDY_UA_KEY = "dsh-familiars:user-action";
var buddyGateListeners = /* @__PURE__ */ new Set();
function buddySwitch(key) {
  try {
    return localStorage.getItem(key) !== "0";
  } catch {
    return true;
  }
}
function buddyWrite(key, on) {
  try {
    if (on) localStorage.removeItem(key);
    else localStorage.setItem(key, "0");
  } catch {
  }
  for (const fn of buddyGateListeners) {
    try {
      fn();
    } catch {
    }
  }
}
function buddyPanelEnabled() {
  return buddySwitch(BUDDY_PANEL_KEY);
}
function buddyNotifyEnabled() {
  return buddySwitch(BUDDY_NOTIFY_KEY);
}
function buddySelectEnabled() {
  return buddySwitch(BUDDY_SELECT_KEY);
}
function buddyUserActionEnabled() {
  return buddySwitch(BUDDY_UA_KEY);
}
function writeBuddyPanel(on) {
  buddyWrite(BUDDY_PANEL_KEY, on);
}
function writeBuddyNotify(on) {
  buddyWrite(BUDDY_NOTIFY_KEY, on);
}
function writeBuddySelect(on) {
  buddyWrite(BUDDY_SELECT_KEY, on);
}
function writeBuddyUserAction(on) {
  buddyWrite(BUDDY_UA_KEY, on);
}
function buddyGlyph(React2, name) {
  const common = { xmlns: "http://www.w3.org/2000/svg", width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" };
  const path = (d) => ({ d });
  const map = {
    pet: [path("M5 7.5c0-1.8 1.3-3 3-3s3 1.2 3 3v3.2c0 .7-.6 1.3-1.3 1.3h-3.4c-.7 0-1.3-.6-1.3-1.3z"), path("M3.4 4.6c.5-.7 1.3-.6 1.7.1l.5 1M12.6 4.6c-.5-.7-1.3-.6-1.7.1l-.5 1")],
    snake: [path("M3 11.5h7.5a2 2 0 0 0 0-4H6a2 2 0 0 1 0-4h5"), path("M3 11.5l1.6-1.4M3 11.5l1.6 1.4")],
    block: [path("M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H9zM9 9h4v4H9z")],
    egg: [path("M8 2.2c2.4 0 4.2 3 4.2 5.9 0 2.4-1.9 4.7-4.2 4.7S3.8 10.5 3.8 8.1C3.8 5.2 5.6 2.2 8 2.2z"), path("M6.6 6.4c.5-.6 1-.9 1.6-1")],
    streak: [path("M8.5 2.5c.4 1.6-.6 2.3-1.4 3.3-.7.9-.9 2 .1 2.9-.5-1.6.6-2.2 1.3-3.1.3 1.7 2 2.4 2 4.2 0 1.7-1.2 3-3 3s-3-1.4-3-3.1c0-1.4.7-2.4 1.6-3.5C7 5.1 8.1 4 8.5 2.5z")]
  };
  return React2.createElement("svg", common, (map[name] || map.pet).map((p, i) => React2.createElement("path", { key: i, ...p })));
}
function buddyReadBest(key) {
  try {
    const n = Number(localStorage.getItem(key));
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}
function makeBuddyPanelSection(React2) {
  const h = React2.createElement;
  function BuddyRow(props) {
    return h(
      "div",
      { className: "dsh-wb-panel-buddy-row", "data-session-panel-row": "" },
      h(
        "span",
        { "data-row-part": "body" },
        h("span", { "data-row-part": "icon" }, buddyGlyph(React2, props.icon)),
        h("span", { "data-row-part": "content" }, props.label)
      ),
      h("span", { "data-row-part": "trailing" }, props.value)
    );
  }
  return function BuddyPanelSection() {
    const [, setTick] = React2.useState(0);
    const [pet, setPet] = React2.useState(null);
    React2.useEffect(() => {
      let live = true;
      const load = () => {
        petInfo().then((info) => {
          if (live) setPet(selectedPet(info));
        });
      };
      load();
      const rerender = () => setTick((value) => value + 1);
      gateListeners.add(rerender);
      petListeners.add(load);
      buddyGateListeners.add(rerender);
      return () => {
        live = false;
        gateListeners.delete(rerender);
        petListeners.delete(load);
        buddyGateListeners.delete(rerender);
      };
    }, []);
    if (!petsEnabled() || !buddyPanelEnabled()) return null;
    const snakeBest = buddyReadBest("dsh-workbuddy-theme:snake-best");
    const tetrisBest = buddyReadBest("dsh-workbuddy-theme:tetris-best");
    const eggInfo = eggCollectionInfo();
    const streak = eggStreakDays();
    return h(
      "div",
      { className: "dsh-wb-panel-buddy" },
      h(BuddyRow, { icon: "pet", label: "\u5BA0\u7269", value: pet !== null ? pet.name : "\u672A\u5C31\u7EEA" }),
      h(BuddyRow, { icon: "snake", label: "\u8D2A\u5403\u86C7\u6700\u9AD8", value: snakeBest > 0 ? String(snakeBest) : "\u8FD8\u6CA1\u73A9\u8FC7" }),
      h(BuddyRow, { icon: "block", label: "\u65B9\u5757\u6700\u9AD8", value: tetrisBest > 0 ? String(tetrisBest) : "\u8FD8\u6CA1\u73A9\u8FC7" }),
      h(BuddyRow, { icon: "egg", label: "\u5F69\u86CB\u6536\u96C6", value: eggInfo.litCount + "/" + eggInfo.total + " \xB7 " + eggInfo.rating }),
      h(BuddyRow, { icon: "streak", label: "\u8FDE\u7EED\u6253\u5361", value: streak > 0 ? streak + " \u5929" : "\u4ECA\u5929\u7B2C\u4E00\u5929" })
    );
  };
}
function makeBuddySectionTrailing(React2) {
  return function BuddyTrailing() {
    const [, setTick] = React2.useState(0);
    React2.useEffect(() => {
      const rerender = () => setTick((value) => value + 1);
      gateListeners.add(rerender);
      buddyGateListeners.add(rerender);
      return () => {
        gateListeners.delete(rerender);
        buddyGateListeners.delete(rerender);
      };
    }, []);
    if (!petsEnabled() || !buddyPanelEnabled()) return null;
    const info = eggCollectionInfo();
    return React2.createElement(
      "span",
      { className: "dsh-wb-panel-buddy-count" },
      "\u5F69\u86CB " + info.litCount + "/" + info.total
    );
  };
}
function makeBuddySelectionAction(React2) {
  return function BuddySelectionAction(props) {
    if (!petsEnabled() || !buddySelectEnabled()) return null;
    return React2.createElement("button", {
      type: "button",
      className: "dsh-wb-selaction",
      onPointerDown: (event) => {
        try {
          event.preventDefault();
        } catch {
        }
      },
      onClick: () => {
        const text = typeof props.readText === "function" ? props.readText() : null;
        if (text === null || String(text).trim() === "") {
          try {
            props.dismiss?.();
          } catch {
          }
          return;
        }
        try {
          props.clearSelection?.();
        } catch {
        }
        try {
          props.dismiss?.();
        } catch {
        }
        SEARCH.open(String(text).slice(0, 200));
      }
    }, "\u641C\u8FD9\u6BB5");
  };
}
function buddyBubbleText(el) {
  if (!el || typeof el.closest !== "function") return "";
  const bubble = el.closest("[data-message-bubble]");
  if (bubble === null) return "";
  const markdown = bubble.querySelector('[class*="_markdown"]');
  const target = markdown !== null ? markdown : bubble;
  return String(target.textContent || "").replace(/\s+\n/g, "\n").trim().slice(0, 4e3);
}
function rewriteWithBuddy(text, actions, sessionId) {
  const source = String(text || "").trim();
  if (source === "" || !actions || typeof actions.setDraft !== "function") return;
  try {
    actions.setDraft(source);
    actions.focus?.();
  } catch {
  }
  if (!enhanceEnabled()) {
    try {
      eggShowLocalToast("\u589E\u5F3A\u672A\u5F00\u542F\uFF0C\u539F\u6587\u5DF2\u653E\u56DE\u8F93\u5165\u6846");
    } catch {
    }
    return;
  }
  buddyEnhanceBegin(sessionId, "\u6539\u5199\u63D0\u793A\u8BCD\u4E2D\u2026");
  fetch(ENHANCE_API + "/run", {
    method: "POST",
    headers: { "content-type": "application/json", "x-dsh-workbuddy": "dsh" },
    body: JSON.stringify({ text: source, style: enhanceStyleChoice(), ...enhanceRoute() })
  }).then((response) => response.json().catch(() => null).then((json) => ({ response, json }))).then(({ response, json }) => {
    if (!response.ok || json === null || typeof json.text !== "string") {
      const message = response.status === 404 || response.status === 405 ? "\u589E\u5F3A\u6682\u4E0D\u53EF\u7528\uFF1A\u9700\u8981\u91CD\u542F DSH \u540E\u751F\u6548" : json?.error?.message ?? "\u589E\u5F3A\u5931\u8D25\uFF08HTTP " + response.status + "\uFF09";
      notifyEnhanceError(sessionId, message);
      return;
    }
    try {
      actions.setDraft(json.text);
      actions.focus?.();
    } catch {
    }
  }).catch((error) => {
    if (error?.name === "AbortError") return;
    notifyEnhanceError(sessionId, "\u589E\u5F3A\u5931\u8D25\uFF1A" + String(error?.message ?? error));
  }).finally(() => buddyEnhanceEnd(sessionId));
}
function makeBuddyUserAction(React2) {
  return function BuddyUserAction(props) {
    if (!petsEnabled() || !buddyUserActionEnabled()) return null;
    const actions = props.inputActions;
    if (!actions || typeof actions.setDraft !== "function") return null;
    return React2.createElement("button", {
      type: "button",
      className: "dsh-wb-ua",
      title: "\u8BA9 Buddy \u6539\u5199\u8FD9\u6761\u6D88\u606F",
      "aria-label": "\u8BA9 Buddy \u6539\u5199\u8FD9\u6761\u6D88\u606F",
      onClick: (event) => {
        rewriteWithBuddy(buddyBubbleText(event.currentTarget), actions, props.sessionId);
      }
    }, "\u6539\u5199");
  };
}
var buddyActivityEntries = /* @__PURE__ */ new Map();
var buddyActivityListeners = /* @__PURE__ */ new Set();
function buddyActivityNotify() {
  for (const fn of buddyActivityListeners) {
    try {
      fn();
    } catch {
    }
  }
}
function buddyEnhanceBegin(sessionId, text) {
  if (typeof sessionId !== "string" || sessionId === "") return;
  buddyActivityEntries.set(sessionId, { text: String(text || "\u6539\u5199\u63D0\u793A\u8BCD\u4E2D\u2026"), startedAt: Date.now() });
  buddyActivityNotify();
}
function buddyEnhanceEnd(sessionId) {
  if (typeof sessionId !== "string") return;
  if (!buddyActivityEntries.delete(sessionId)) return;
  buddyActivityNotify();
}
function buddyActivitySnapshot(sessionId) {
  return {
    getSnapshot: () => {
      const entry = buddyActivityEntries.get(sessionId);
      return entry === void 0 ? [] : [{ id: "buddy-rewrite", status: "running", text: entry.text, time: entry.startedAt }];
    },
    subscribe: (listener) => {
      buddyActivityListeners.add(listener);
      return () => {
        buddyActivityListeners.delete(listener);
      };
    }
  };
}
function installBuddyActivity(ctx) {
  if (!ctx || typeof ctx.inject !== "function") return;
  try {
    ctx.inject(["sessionPanelActivities"], (inner) => {
      const off = inner.sessionPanelActivities.register({
        id: "familiars-buddy",
        title: () => "Buddy \u6539\u5199",
        order: 260,
        showOnIsland: true,
        observe: (sessionId) => buddyActivitySnapshot(sessionId)
      });
      return () => {
        try {
          off();
        } catch {
        }
      };
    });
  } catch (error) {
    console.info("[dsh-familiars] \u6D3B\u52A8\u5C9B\u6CE8\u518C\u8DF3\u8FC7\uFF1A", error);
  }
}
var buddyAnnounceAt = 0;
function buddyAnnounce(text) {
  const now = Date.now();
  if (now - buddyAnnounceAt < 15e3) return;
  buddyAnnounceAt = now;
  petWindowRequest("toast", { text }).then((result) => {
    if (result === null || result.open !== true) {
      try {
        eggShowLocalToast(text);
      } catch {
      }
    }
  });
}
function installBuddyCompletionWatch(ctx) {
  if (!ctx || typeof ctx.inject !== "function") return;
  try {
    ctx.inject(["uiSession", "uiSession.sessionStatus"], (inner) => {
      const status = inner.uiSession.sessionStatus;
      if (!status || typeof status.getSnapshot !== "function" || typeof status.subscribe !== "function") return void 0;
      let previous = null;
      const check = () => {
        let snapshot;
        try {
          snapshot = status.getSnapshot();
        } catch {
          return;
        }
        if (previous === null) {
          previous = new Map(snapshot);
          return;
        }
        let message = null;
        snapshot.forEach((state, id) => {
          const was = previous.get(id);
          if (message === null && state.completionUnread === true && !(was && was.completionUnread === true)) {
            message = state.completionFailed === true ? "\u6709\u4E2A\u4F1A\u8BDD\u51FA\u9519\u4E86" : "\u6709\u4E2A\u4F1A\u8BDD\u8DD1\u5B8C\u4E86";
          }
        });
        previous = new Map(snapshot);
        if (message !== null && petsEnabled() && buddyNotifyEnabled()) buddyAnnounce(message);
      };
      const off = status.subscribe(check);
      check();
      return () => {
        try {
          off();
        } catch {
        }
      };
    });
  } catch (error) {
    console.info("[dsh-familiars] \u5B8C\u6210\u63D0\u9192\u8DF3\u8FC7\uFF1A", error);
  }
}

// src/client/enhance.ts
function jsonOrNull(url) {
  return fetch(url, { headers: { "x-dsh-workbuddy": "dsh" } }).then((response) => response.ok ? response.json() : null).catch(() => null);
}
var ENHANCE_KEY = "dsh-workbuddy-theme:enhance";
var ENHANCE_MODEL_KEY = "dsh-workbuddy-theme:enhance-model";
var ENHANCE_STYLE_KEY = "dsh-workbuddy-theme:enhance-style";
var ENHANCE_API = "/dsh-familiars/enhance";
var enhanceListeners = /* @__PURE__ */ new Set();
function enhanceEnabled() {
  try {
    return localStorage.getItem(ENHANCE_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeEnhance(on) {
  try {
    localStorage.setItem(ENHANCE_KEY, on ? "1" : "0");
  } catch {
  }
  applyEnhanceGate();
  for (const fn of enhanceListeners) {
    try {
      fn();
    } catch {
    }
  }
}
function applyEnhanceGate() {
  document.documentElement.setAttribute("data-dsh-wb-enhance", petsEnabled() && enhanceEnabled() ? "on" : "off");
}
registerGate(applyEnhanceGate);
function enhanceModelChoice() {
  try {
    return localStorage.getItem(ENHANCE_MODEL_KEY) ?? "";
  } catch {
    return "";
  }
}
function writeEnhanceModel(value) {
  try {
    if (value === "") localStorage.removeItem(ENHANCE_MODEL_KEY);
    else localStorage.setItem(ENHANCE_MODEL_KEY, value);
  } catch {
  }
}
var ENHANCE_STYLES = [
  { id: "", label: "\u9ED8\u8BA4" },
  { id: "concise", label: "\u7CBE\u7B80" },
  { id: "spec", label: "\u4E25\u8C28\u89C4\u683C" },
  { id: "brainstorm", label: "\u5934\u8111\u98CE\u66B4" }
];
function enhanceStyleChoice() {
  try {
    const v = localStorage.getItem(ENHANCE_STYLE_KEY);
    return v === "concise" || v === "spec" || v === "brainstorm" ? v : "";
  } catch {
    return "";
  }
}
function writeEnhanceStyle(value) {
  try {
    if (value !== "concise" && value !== "spec" && value !== "brainstorm") localStorage.removeItem(ENHANCE_STYLE_KEY);
    else localStorage.setItem(ENHANCE_STYLE_KEY, value);
  } catch {
  }
}
function enhanceRoute() {
  const value = enhanceModelChoice();
  const slash = value.indexOf("/");
  if (slash <= 0 || slash === value.length - 1) return {};
  return { provider: value.slice(0, slash), model: value.slice(slash + 1) };
}
function notifyEnhanceError(sessionId, message) {
  try {
    const sessions = HOST_CTX?.get?.("sessions");
    if (sessions === null || sessions === void 0 || typeof sessions.scope !== "function") return;
    if (typeof sessionId !== "string" || sessionId === "") return;
    const actx = sessions.scope(sessionId);
    if (actx === void 0) return;
    const conversation = actx.get("conversation");
    conversation?.input?.for?.(actx)?.notify?.("error", message);
  } catch {
  }
}
var enhanceCatalogRequest = null;
function enhanceCatalog() {
  if (enhanceCatalogRequest === null) {
    enhanceCatalogRequest = jsonOrNull(ENHANCE_API + "/models").then((info) => {
      if (info !== null && Array.isArray(info.providers) && info.providers.length > 0) return info;
      enhanceCatalogRequest = null;
      return null;
    });
  }
  return enhanceCatalogRequest;
}
function makeEnhanceButton(React2) {
  const WAND_SVG = React2.createElement("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 15.5597 14.8428",
    width: 16,
    height: 16,
    fill: "none",
    "aria-hidden": "true"
  }, React2.createElement("path", {
    fill: "currentColor",
    fillRule: "evenodd",
    transform: "matrix(1 0 0 1 0.280101 0.0764168)",
    d: "M6.184 2.2189C6.6024 1.309 7.8631 1.2263 8.1049 2.093L8.8402 4.7326C8.9921 5.2777 9.3894 5.6894 9.929 5.8596L12.5424 6.6828C13.401 6.9534 13.276 8.2113 12.352 8.5988L9.9975 9.5852L9.8362 9.6584C9.0366 10.04 8.3723 10.7087 8.0023 11.5139L6.9379 13.8342L6.849 13.9943C6.3972 14.7005 5.3899 14.7664 5.0736 14.1106L5.016 13.9602L4.2816 11.3205C4.1487 10.8436 3.8278 10.468 3.3881 10.2678L3.1918 10.1936L0.5785 9.3703C-0.2801 9.0997 -0.1551 7.8417 0.7689 7.4543L3.1234 6.468C3.9404 6.1254 4.6321 5.4847 5.0404 4.6984L5.1185 4.5392L6.184 2.2189ZM6.3168 4.9162C5.7518 6.1462 4.7086 7.1556 3.4603 7.6789L1.9027 8.3312L3.7748 8.9221C4.6647 9.2024 5.3214 9.8816 5.5717 10.7805L6.099 12.6711L6.8041 11.1369C7.369 9.907 8.4123 8.8985 9.6606 8.3752L11.2172 7.7219L9.3461 7.132C8.4563 6.8517 7.7995 6.1723 7.5492 5.2736L7.0219 3.382L6.3168 4.9162ZM12.7065 0.2141C12.8287 -0.0521 13.1972 -0.0764 13.2679 0.1769L13.6194 1.4396C13.6418 1.5191 13.7 1.5788 13.7787 1.6037L15.0287 1.9973C15.2797 2.0764 15.2431 2.4445 14.9731 2.5578L13.6283 3.1213C13.5434 3.1569 13.4724 3.2261 13.434 3.3098L12.8246 4.634C12.7023 4.9002 12.3337 4.9247 12.2631 4.6711L11.9124 3.4094C11.8903 3.3296 11.8313 3.2692 11.7523 3.2443L10.5033 2.8508C10.2523 2.7717 10.2888 2.4035 10.559 2.2902L11.9037 1.7267C11.9885 1.6911 12.0596 1.6228 12.0981 1.5392L12.7065 0.2141Z"
  }));
  const REVERT_SVG = React2.createElement(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 17 16",
      width: 17,
      height: 16,
      fill: "none",
      "aria-hidden": "true"
    },
    React2.createElement("path", {
      d: "M6.26558 9.33268L2.93225 5.99935L6.26558 2.66602",
      stroke: "currentColor",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }),
    React2.createElement("path", {
      d: "M2.93225 6H9.93225C10.4138 6 10.8906 6.09484 11.3354 6.27911C11.7803 6.46338 12.1845 6.73346 12.525 7.07394C12.8655 7.41442 13.1355 7.81863 13.3198 8.26349C13.5041 8.70835 13.5989 9.18515 13.5989 9.66667C13.5989 10.1482 13.5041 10.625 13.3198 11.0698C13.1355 11.5147 12.8655 11.9189 12.525 12.2594C12.1845 12.5999 11.7803 12.87 11.3354 13.0542C10.8906 13.2385 10.4138 13.3333 9.93225 13.3333H7.59892",
      stroke: "currentColor",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    })
  );
  const CARET_SVG = React2.createElement("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    width: 10,
    height: 10,
    fill: "none",
    "aria-hidden": "true",
    stroke: "currentColor",
    strokeWidth: 2.5,
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, React2.createElement("path", { d: "m6 9 6 6 6-6" }));
  return function WorkBuddyEnhance(props) {
    const [tick, setTick] = React2.useState(0);
    const [enhancing, setEnhancing] = React2.useState(false);
    const [error, setError] = React2.useState(null);
    const [menuOpen, setMenuOpen] = React2.useState(false);
    const backupRef = React2.useRef(null);
    const abortRef = React2.useRef(null);
    const wrapRef = React2.useRef(null);
    const useInput = props.useInput;
    const draft = typeof useInput === "function" ? useInput((state) => state.draft) : "";
    const phase = typeof useInput === "function" ? useInput((state) => state.phase) : "plain";
    React2.useEffect(() => {
      const fn = () => setTick((value) => value + 1);
      enhanceListeners.add(fn);
      return () => {
        enhanceListeners.delete(fn);
      };
    }, []);
    React2.useEffect(() => {
      backupRef.current = null;
      const controller = abortRef.current;
      abortRef.current = null;
      if (controller !== null) controller.abort();
      setEnhancing(false);
      setError(null);
      setMenuOpen(false);
      setTick((value) => value + 1);
    }, [props.sessionId]);
    React2.useEffect(() => {
      if (!menuOpen) return void 0;
      const onDown = (event) => {
        if (wrapRef.current !== null && event.target instanceof Node && wrapRef.current.contains(event.target)) return;
        setMenuOpen(false);
      };
      const onKey = (event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          setMenuOpen(false);
        }
      };
      document.addEventListener("mousedown", onDown, true);
      document.addEventListener("keydown", onKey, true);
      return () => {
        document.removeEventListener("mousedown", onDown, true);
        document.removeEventListener("keydown", onKey, true);
      };
    }, [menuOpen]);
    React2.useEffect(() => {
      const backup = backupRef.current;
      if (backup !== null && draft !== backup.after) {
        backupRef.current = null;
        setTick((value) => value + 1);
      }
    }, [draft]);
    if (!petsEnabled() || !enhanceEnabled()) return null;
    const actions = props.inputActions;
    if (actions === null || actions === void 0 || typeof actions.setDraft !== "function") return null;
    const hasText = typeof draft === "string" && draft.trim().length > 0;
    const showRevert = backupRef.current !== null;
    const disabled = !enhancing && (!hasText || phase !== "plain");
    const onClick = () => {
      if (enhancing) {
        abortRef.current?.abort();
        abortRef.current = null;
        return;
      }
      if (backupRef.current !== null) {
        const before = backupRef.current.before;
        backupRef.current = null;
        try {
          actions.setDraft(before);
        } catch {
        }
        setError(null);
        setTick((value) => value + 1);
        return;
      }
      const text = typeof draft === "string" ? draft : "";
      if (text.trim() === "") return;
      const controller = new AbortController();
      abortRef.current = controller;
      setEnhancing(true);
      setError(null);
      buddyEnhanceBegin(props.sessionId, "\u589E\u5F3A\u63D0\u793A\u8BCD\u4E2D\u2026");
      fetch(ENHANCE_API + "/run", {
        method: "POST",
        headers: { "content-type": "application/json", "x-dsh-workbuddy": "dsh" },
        body: JSON.stringify({ text, style: enhanceStyleChoice(), ...enhanceRoute() }),
        signal: controller.signal
      }).then((response) => response.json().catch(() => null).then((json) => ({ response, json }))).then(({ response, json }) => {
        if (controller.signal.aborted) return;
        if (!response.ok || json === null || typeof json.text !== "string") {
          const unreachable = response.status === 404 || response.status === 405;
          const message = unreachable ? "\u589E\u5F3A\u6682\u4E0D\u53EF\u7528\uFF1A\u9700\u8981\u91CD\u542F DSH \u540E\u751F\u6548" : json?.error?.message ?? "\u589E\u5F3A\u5931\u8D25\uFF08HTTP " + response.status + "\uFF09";
          setError(message);
          notifyEnhanceError(props.sessionId, message);
          return;
        }
        backupRef.current = { before: text, after: json.text };
        try {
          actions.setDraft(json.text);
        } catch {
        }
        try {
          actions.focus?.();
        } catch {
        }
        setTick((value) => value + 1);
      }).catch((err) => {
        if (controller.signal.aborted || err?.name === "AbortError") return;
        const message = String(err?.message ?? err);
        setError(message);
        notifyEnhanceError(props.sessionId, "\u589E\u5F3A\u5931\u8D25\uFF1A" + message);
      }).finally(() => {
        buddyEnhanceEnd(props.sessionId);
        if (abortRef.current === controller) abortRef.current = null;
        setEnhancing(false);
      });
    };
    const title = error !== null ? "\u589E\u5F3A\u5931\u8D25\uFF1A" + error : enhancing ? "\u589E\u5F3A\u4E2D\u2026\uFF08\u70B9\u51FB\u53D6\u6D88\uFF09" : showRevert ? "\u64A4\u9500\u589E\u5F3A" : "\u589E\u5F3A\u63D0\u793A\u8BCD";
    const style = enhanceStyleChoice();
    const styleOpt = ENHANCE_STYLES.find((item) => item.id === style) ?? ENHANCE_STYLES[0];
    const mainBtn = React2.createElement("button", {
      type: "button",
      className: "dsh-wb-enhance" + (showRevert ? " is-revert" : "") + (error !== null ? " is-error" : ""),
      title,
      "aria-label": title,
      disabled,
      onClick
    }, enhancing ? React2.createElement("span", { className: "dsh-wb-enhance-spin", "aria-hidden": "true" }) : showRevert ? REVERT_SVG : WAND_SVG);
    let menuStyle;
    if (menuOpen && wrapRef.current !== null) {
      const rect = wrapRef.current.getBoundingClientRect();
      menuStyle = {
        right: Math.max(8, window.innerWidth - rect.right) + "px",
        bottom: window.innerHeight - rect.top + 6 + "px"
      };
    }
    const caret = React2.createElement("button", {
      type: "button",
      className: "dsh-wb-enhance-caret",
      title: "\u589E\u5F3A\u98CE\u683C\uFF1A" + styleOpt.label,
      "aria-label": "\u9009\u62E9\u589E\u5F3A\u98CE\u683C\uFF08\u5F53\u524D\uFF1A" + styleOpt.label + "\uFF09",
      "aria-haspopup": "menu",
      "aria-expanded": menuOpen ? "true" : "false",
      onClick: () => setMenuOpen((open) => !open)
    }, CARET_SVG);
    const menu = menuOpen ? React2.createElement("div", {
      className: "dsh-wb-enhance-menu",
      role: "menu",
      "aria-label": "\u589E\u5F3A\u98CE\u683C",
      style: menuStyle
    }, ENHANCE_STYLES.map((item) => React2.createElement(
      "button",
      {
        key: item.id === "" ? "default" : item.id,
        type: "button",
        className: "dsh-wb-enhance-menu-item" + (item.id === style ? " is-on" : ""),
        role: "menuitemradio",
        "aria-checked": item.id === style ? "true" : "false",
        onClick: () => {
          writeEnhanceStyle(item.id);
          setMenuOpen(false);
          setTick((value) => value + 1);
        }
      },
      React2.createElement("span", null, item.label),
      React2.createElement("span", { className: "dsh-wb-enhance-menu-check", "aria-hidden": "true" }, "\u2713")
    ))) : null;
    return React2.createElement("span", { className: "dsh-wb-enhance-wrap", ref: wrapRef }, mainBtn, caret, menu);
  };
}

// src/client/eggs.ts
var EGGS_API = "/dsh-familiars/eggs/state";
var EGGS_CACHE_KEY = "dsh-workbuddy-theme:eggs-state";
function eggsEnabled() {
  return true;
}
var EGG_TEXT = {
  E01: ["\u624B\u75D2\u4E86\u5427\uFF1F\u6B47\u4E00\u4F1A\u513F", "\u8FDE\u70B9\u4E94\u4E0B\uFF0C\u5B83\u90FD\u542C\u89C1\u4E86", "\u518D\u70B9\u8981\u6536\u6309\u6469\u8D39\u4E86"],
  E03: "\u5C31\u5DEE 10 \u5206\u7834\u6574\u767E\uFF0C\u53EF\u60DC",
  E04: "\u56DB\u884C\uFF01\u6F02\u4EAE\u7684\u4E00\u6B21\u6E05\u5C4F",
  E05: "\u649E\u5230\u81EA\u5DF1\u4E86\uFF0C\u8F6C\u5F2F\u522B\u6025",
  E06: "\u65B0\u7EAA\u5F55\uFF01\u7ED9\u4F60\u9F13\u638C",
  E07: "\u90FD\u8FD9\u4E2A\u70B9\u4E86\uFF0C\u8FD8\u4E0D\u7761\uFF1F",
  E08: "\u65E9\u554A\uFF0C\u4ECA\u65E5\u4EFD\u5143\u6C14\u5230\u8D26",
  E10: "\u96C6\u9F50\u5168\u90E8\u5BA0\u7269\uFF0C\u96C6\u90AE\u5BB6\uFF01",
  E11: "\u5B83\u542C\u89C1\u4F60\u53EB\u5B83\u540D\u5B57\u4E86",
  E12: "\u5F69\u86CB\u5168\u6536\u96C6\uFF01\u4F60\u662F\u6700\u5F3A\u7684",
  E13: "\u6570\u5B57\u88AB\u4F60\u902E\u4F4F\u5566\uFF01",
  E14: "\u62F3\u5934\u6BD4\u6211\u5FEB\uFF01",
  E15: "\u624B\u901F\u5237\u65B0\u7EAA\u5F55\uFF01"
};
var EGG_FORTUNES = [
  "\u5927\u5409\uFF1A\u9002\u5408\u5F00\u5DE5",
  "\u4E2D\u5409\uFF1A\u7A33\u6B65\u63A8\u8FDB",
  "\u5C0F\u5409\uFF1A\u5C0F\u6709\u6536\u83B7",
  "\u5409\uFF1A\u5E73\u5E38\u5FC3\u5C31\u597D",
  "\u672B\u5409\uFF1A\u6162\u4E00\u70B9\u66F4\u7A33",
  "\u51F6\uFF1A\u522B\u786C\u6491\uFF0C\u5148\u559D\u6C34",
  "\u5927\u51F6\uFF1A\u4ECA\u5929\u5B9C\u6478\u9C7C",
  "\u5409\uFF1A\u7075\u611F\u5728\u8DEF\u4E0A",
  "\u5C0F\u51F6\uFF1A\u8BB0\u5F97\u4FDD\u5B58\u8349\u7A3F",
  "\u4E2D\u5409\uFF1A\u8D35\u4EBA\u662F\u597D\u5DE5\u5177",
  "\u5927\u5409\uFF1A\u9002\u5408\u53D1\u7248",
  "\u5E73\uFF1A\u9002\u5408\u6574\u7406\u684C\u9762"
];
var EGG_DEFS = [
  { id: "E01", name: "\u624B\u75D2", once: false },
  { id: "E02", name: "\u4ECA\u65E5\u8FD0\u52BF", once: false },
  { id: "E03", name: "\u5C31\u5DEE\u4E00\u70B9", once: false },
  { id: "E04", name: "\u56DB\u884C\uFF01", once: false },
  { id: "E05", name: "\u81EA\u5DF1\u649E\u81EA\u5DF1", once: false },
  { id: "E06", name: "\u65B0\u7EAA\u5F55", once: true },
  { id: "E07", name: "\u8FD8\u4E0D\u7761", once: false },
  { id: "E08", name: "\u65E9\u8D77\u9E1F", once: false },
  { id: "E09", name: "\u8FDE\u7EED\u6253\u5361", once: true },
  { id: "E10", name: "\u96C6\u90AE\u5BB6", once: false },
  { id: "E11", name: "\u5173\u952E\u8BCD", once: false },
  { id: "E12", name: "\u5168\u6536\u96C6", once: true },
  { id: "E13", name: "\u6570\u5B57\u6355\u624B", once: true },
  { id: "E14", name: "\u62F3\u5934\u6700\u5FEB", once: true },
  { id: "E15", name: "\u53CD\u5E94\u4E4B\u738B", once: true }
];
var EGG_DEF_MAP = Object.fromEntries(EGG_DEFS.map((d) => [d.id, d]));
var EGG_STREAK_TIERS = [3, 7, 30];
function defaultEggState() {
  return {
    version: 1,
    eggs: {},
    streak: { days: 0, lastOpenDate: "", maxSeenDate: "" },
    triedPets: [],
    awards: {},
    settings: { enabled: true, muteBubble: false }
  };
}
var eggState = defaultEggState();
var eggStateLoaded = false;
var eggSaveTimer = null;
function eggNormalizeState(raw) {
  const base = defaultEggState();
  if (raw === null || typeof raw !== "object") return base;
  if (raw.eggs !== null && typeof raw.eggs === "object" && !Array.isArray(raw.eggs)) base.eggs = raw.eggs;
  if (raw.streak !== null && typeof raw.streak === "object") {
    base.streak.days = Number(raw.streak.days) || 0;
    base.streak.lastOpenDate = typeof raw.streak.lastOpenDate === "string" ? raw.streak.lastOpenDate : "";
    base.streak.maxSeenDate = typeof raw.streak.maxSeenDate === "string" ? raw.streak.maxSeenDate : "";
  }
  if (Array.isArray(raw.triedPets)) base.triedPets = raw.triedPets.filter((id) => typeof id === "string");
  if (raw.awards !== null && typeof raw.awards === "object" && !Array.isArray(raw.awards)) base.awards = raw.awards;
  return base;
}
function eggLoad() {
  if (eggStateLoaded) return Promise.resolve();
  return jsonOrNull(EGGS_API).then((info) => {
    if (info !== null && typeof info === "object" && "state" in info) {
      eggState = eggNormalizeState(info.state);
    } else {
      let cached = null;
      try {
        cached = JSON.parse(localStorage.getItem(EGGS_CACHE_KEY) || "null");
      } catch {
        cached = null;
      }
      eggState = eggNormalizeState(cached);
    }
    eggStateLoaded = true;
  }).catch(() => {
    eggStateLoaded = true;
  });
}
function eggSave() {
  try {
    localStorage.setItem(EGGS_CACHE_KEY, JSON.stringify(eggState));
  } catch {
  }
  if (eggSaveTimer !== null) clearTimeout(eggSaveTimer);
  eggSaveTimer = setTimeout(() => {
    eggSaveTimer = null;
    fetch(EGGS_API, {
      method: "PUT",
      headers: { "x-dsh-workbuddy": "dsh", "content-type": "application/json" },
      body: JSON.stringify(eggState),
      cache: "no-store"
    }).catch(() => {
    });
  }, 400);
}
var EGG_REPEAT_GAP_MS = 10 * 60 * 1e3;
var EGG_BUBBLE_GAP_MS = 8 * 1e3;
var EGG_ONCE_DELAY_MS = 4 * 1e3;
var EGG_SHOW_MS = 3800;
var eggBubbleBusyUntil = 0;
function eggDateKey(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function eggDaysDiff(a, b) {
  if (a === "" || b === "") return null;
  const ta = (/* @__PURE__ */ new Date(a + "T00:00:00")).getTime();
  const tb = (/* @__PURE__ */ new Date(b + "T00:00:00")).getTime();
  if (!Number.isFinite(ta) || !Number.isFinite(tb)) return null;
  return Math.round((tb - ta) / 864e5);
}
function eggRecord(id, opts) {
  const def = EGG_DEF_MAP[id];
  if (def === void 0) return false;
  const now = Date.now();
  const scope = opts !== void 0 && typeof opts.scope === "string" ? opts.scope : null;
  const tier = opts !== void 0 && typeof opts.tier === "number" ? opts.tier : null;
  let rec = eggState.eggs[id];
  if (tier !== null) {
    if (rec !== void 0 && Array.isArray(rec.tiers) && rec.tiers.includes(tier)) return false;
    if (rec === void 0) rec = { firstAt: now, lastAt: now, count: 0, once: true, tiers: [] };
    rec.tiers.push(tier);
    rec.count = rec.tiers.length;
    rec.lastAt = now;
    if (rec.firstAt === void 0) rec.firstAt = now;
    eggState.eggs[id] = rec;
    eggSave();
    return true;
  }
  if (scope !== null) {
    if (rec !== void 0 && rec.scopes !== void 0 && rec.scopes[scope] !== void 0) return false;
    if (rec === void 0) rec = { firstAt: now, lastAt: now, count: 0, once: def.once, scopes: {} };
    rec.scopes[scope] = now;
    rec.count = Object.keys(rec.scopes).length;
    rec.lastAt = now;
    if (rec.firstAt === void 0) rec.firstAt = now;
    eggState.eggs[id] = rec;
    eggSave();
    return true;
  }
  if (def.once && rec !== void 0) return false;
  if (!def.once && rec !== void 0 && now - Number(rec.lastAt || 0) < EGG_REPEAT_GAP_MS) return false;
  if (rec === void 0) rec = { firstAt: now, lastAt: now, count: 0, once: def.once };
  rec.count = (Number(rec.count) || 0) + 1;
  rec.lastAt = now;
  if (rec.firstAt === void 0) rec.firstAt = now;
  eggState.eggs[id] = rec;
  eggSave();
  return true;
}
function eggPlayBubble(text) {
  const play = () => {
    if (petWindowEnabled() || petWindowOpenKnown) {
      petWindowRequest("toast", { text }).then((result) => {
        if (result === null || result.open !== true) eggShowLocalToast(text);
      });
      return;
    }
    eggShowLocalToast(text);
  };
  play();
}
function eggShowBubble(id, text) {
  const def = EGG_DEF_MAP[id];
  const now = Date.now();
  if (def !== void 0 && def.once) {
    const start = Math.max(now, eggBubbleBusyUntil) + EGG_ONCE_DELAY_MS;
    eggBubbleBusyUntil = start + EGG_SHOW_MS;
    setTimeout(() => eggPlayBubble(text), start - now);
    return;
  }
  if (now < eggBubbleBusyUntil) return;
  eggBubbleBusyUntil = now + EGG_SHOW_MS;
  setTimeout(() => eggPlayBubble(text), 0);
}
var eggLocalToastEl = null;
function eggShowLocalToast(text) {
  try {
    if (eggLocalToastEl !== null) eggLocalToastEl.remove();
    const el = document.createElement("div");
    el.className = "dsh-wb-egg-toast";
    el.textContent = text;
    document.body.appendChild(el);
    eggLocalToastEl = el;
    setTimeout(() => el.classList.add("out"), EGG_SHOW_MS - 350);
    setTimeout(() => {
      if (eggLocalToastEl === el) eggLocalToastEl = null;
      el.remove();
    }, EGG_SHOW_MS);
  } catch {
  }
}
function eggPlayAction(name, fallbackText) {
  if (petWindowEnabled() || petWindowOpenKnown) {
    petWindowRequest("action", { action: name }).then((result) => {
      if (result === null || result.open !== true) eggShowPerchNote(fallbackText);
    });
    return;
  }
  eggShowPerchNote(fallbackText);
}
var eggPerchNoteEl = null;
function eggShowPerchNote(text) {
  try {
    const anchor = document.querySelector(".dsh-wb-actions");
    if (anchor === null || text === "") {
      eggShowLocalToast(text);
      return;
    }
    if (eggPerchNoteEl !== null) eggPerchNoteEl.remove();
    const el = document.createElement("div");
    el.className = "dsh-wb-perch-note";
    el.textContent = text;
    anchor.appendChild(el);
    eggPerchNoteEl = el;
    setTimeout(() => {
      if (eggPerchNoteEl === el) eggPerchNoteEl = null;
      el.remove();
    }, 4e3);
  } catch {
    eggShowLocalToast(text);
  }
}
function eggEmit(id, text, opts) {
  if (!eggsEnabled()) return false;
  const fresh = eggRecord(id, opts);
  if (!fresh) return false;
  eggShowBubble(id, text);
  checkEgg12();
  notifyGate();
  return true;
}
function checkEgg12() {
  if (eggState.awards.E12 !== void 0) return;
  const done = EGG_DEFS.every((d) => d.id === "E12" || eggState.eggs[d.id] !== void 0);
  if (!done) return;
  eggState.awards.E12 = { at: Date.now() };
  eggState.eggs.E12 = { firstAt: Date.now(), lastAt: Date.now(), count: 1, once: true };
  eggSave();
  eggShowBubble("E12", EGG_TEXT.E12);
  notifyGate();
}
var perchClickCount = 0;
var perchClickLastAt = 0;
function eggsPerchResetClicks() {
  perchClickCount = 0;
  perchClickLastAt = 0;
}
function eggsOnPerchClick() {
  const now = Date.now();
  perchClickCount = now - perchClickLastAt < 800 ? perchClickCount + 1 : 1;
  perchClickLastAt = now;
  if (perchClickCount >= 5) {
    perchClickCount = 0;
    eggEmit("E01", EGG_TEXT.E01[Math.floor(Math.random() * EGG_TEXT.E01.length)]);
  }
}
function eggsPerchFortune(petName) {
  if (!eggsEnabled()) return null;
  const today = eggDateKey(/* @__PURE__ */ new Date());
  let seed = 0;
  const src = today + "|" + petName;
  for (let i = 0; i < src.length; i++) seed = seed * 31 + src.charCodeAt(i) >>> 0;
  const text = EGG_FORTUNES[seed % EGG_FORTUNES.length];
  eggsPerchResetClicks();
  if (eggRecord("E02")) {
    checkEgg12();
    notifyGate();
  }
  return text;
}
function eggsOnGameEnd(info) {
  if (!eggsEnabled()) return [];
  const hints = [];
  const candidates = [];
  if (info.type === "snake") {
    if (info.score > 0 && info.score % 100 === 90) candidates.push({ id: "E03", text: EGG_TEXT.E03 });
    if (info.cause === "self") candidates.push({ id: "E05", text: EGG_TEXT.E05 });
  } else if (info.type === "tetris") {
    if (info.maxClear === 4) candidates.push({ id: "E04", text: EGG_TEXT.E04 });
  }
  candidates.sort((a, b) => a.id < b.id ? -1 : 1);
  if (candidates.length > 0) {
    const first = candidates[0];
    if (eggEmit(first.id, first.text)) hints.push(first.text);
  }
  if (info.priorBest > 0 && info.score > info.priorBest) {
    const scope = info.type === "tetris" ? "tetris" : "snake";
    if (eggEmit("E06", EGG_TEXT.E06, { scope })) {
      hints.push(EGG_TEXT.E06);
      eggPlayAction("hop", EGG_TEXT.E06);
    }
  }
  return hints;
}
function eggDailyCheck() {
  if (!eggsEnabled()) return;
  const now = /* @__PURE__ */ new Date();
  const today = eggDateKey(now);
  const hour = now.getHours();
  const slot = hour < 5 ? "E07" : hour >= 5 && hour < 8 ? "E08" : null;
  if (slot !== null) {
    const rec = eggState.eggs[slot];
    if (rec === void 0 || rec.lastFiredDate !== today) {
      const fresh = eggRecord(slot);
      if (fresh) {
        eggState.eggs[slot].lastFiredDate = today;
        eggSave();
        eggShowBubble(slot, EGG_TEXT[slot]);
        checkEgg12();
        notifyGate();
      }
    }
  }
  const s = eggState.streak;
  if (s.lastOpenDate === today) return;
  if (s.maxSeenDate !== "" && today < s.maxSeenDate) {
    s.lastOpenDate = today;
    eggSave();
    return;
  }
  const diff = eggDaysDiff(s.lastOpenDate, today);
  s.days = diff === 1 ? s.days + 1 : 1;
  if (s.maxSeenDate === "" || today > s.maxSeenDate) s.maxSeenDate = today;
  s.lastOpenDate = today;
  eggSave();
  for (const tier of EGG_STREAK_TIERS) {
    if (s.days >= tier) {
      eggEmit("E09", `\u8FDE\u7EED\u6253\u5361 ${tier} \u5929\uFF0C\u4FDD\u6301\uFF01`, { tier });
    }
  }
}
function eggsOnOverviewOpen() {
  eggDailyCheck();
}
function eggsOnPetSelect(id) {
  if (!eggsEnabled() || typeof id !== "string" || id === "") return;
  if (!eggState.triedPets.includes(id)) {
    eggState.triedPets.push(id);
    eggSave();
  }
  petInfo().then((info) => {
    const total = (info !== null && Array.isArray(info.pets) ? info.pets : []).length;
    if (total >= 2 && eggState.triedPets.length >= total) {
      eggState.triedPets = [];
      eggSave();
      eggEmit("E10", EGG_TEXT.E10);
    }
  }).catch(() => {
  });
}
function eggNormalizeText(t) {
  return String(t).trim().toLowerCase().replace(/[！-～]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 65248)).replace(/　/g, " ").replace(/\s+/g, " ");
}
function eggCollectionInfo() {
  const cells = EGG_DEFS.map((def) => {
    const rec = eggState.eggs[def.id];
    const lit = rec !== void 0;
    let sub = "";
    let badge = false;
    if (def.id === "E09" && lit) {
      const tiers = Array.isArray(rec.tiers) ? rec.tiers : [];
      const top = tiers.length > 0 ? Math.max(...tiers) : 0;
      sub = top > 0 ? `\u8FDE\u7EED ${top} \u5929` : "";
      badge = top >= 30;
    }
    return { id: def.id, name: def.name, lit, firstAt: lit ? Number(rec.firstAt) || 0 : 0, sub, badge };
  });
  const litCount = cells.filter((c) => c.lit).length;
  const rating = litCount === 0 ? "\u672A\u5F00\u59CB" : litCount <= 4 ? "\u94DC" : litCount <= 8 ? "\u94F6" : litCount <= 11 ? "\u91D1" : "\u5168\u6536\u96C6";
  return { cells, litCount, total: EGG_DEFS.length, rating };
}
function eggStreakDays() {
  return Number(eggState.streak.days) || 0;
}
function eggResetProgress() {
  const keep = eggState.settings;
  eggState = defaultEggState();
  eggState.settings = keep;
  eggSave();
  notifyGate();
}
function installEggDebug() {
  try {
    ;
    window.__wbEggs = {
      // window 自定义调试入口没有宿主类型。
      state: () => eggState,
      fakeStreak(days) {
        const n = Math.max(0, Math.floor(Number(days) || 0));
        const today = eggDateKey(/* @__PURE__ */ new Date());
        const yesterday = eggDateKey(new Date(Date.now() - 864e5));
        eggState.streak.days = n;
        eggState.streak.lastOpenDate = yesterday;
        eggState.streak.maxSeenDate = yesterday;
        eggSave();
        eggDailyCheck();
        return eggState.streak.days === n ? `${n} \u5929\u8FDE\u7EED\u5DF2\u6A21\u62DF\uFF08\u4ECA\u65E5=${today}\uFF09` : "\u6A21\u62DF\u5931\u8D25";
      },
      reset: eggResetProgress
    };
  } catch {
  }
}
function installEggHooks() {
  let disposed = false;
  eggLoad().then(() => {
    if (disposed) return;
    eggDailyCheck();
    notifyGate();
  });
  const refreshTimer = setInterval(() => {
    if (disposed || !eggStateLoaded) return;
    jsonOrNull(EGGS_API).then((info) => {
      if (disposed || info === null || info.state === null || typeof info.state !== "object") return;
      const remote = eggNormalizeState(info.state);
      let changed = false;
      for (const [id, rec] of Object.entries(remote.eggs)) {
        if (eggState.eggs[id] === void 0) {
          eggState.eggs[id] = rec;
          changed = true;
        }
      }
      if (remote.awards.E12 !== void 0 && eggState.awards.E12 === void 0) {
        eggState.awards.E12 = remote.awards.E12;
        changed = true;
      }
      if (changed) {
        eggSave();
        notifyGate();
      }
    }).catch(() => {
    });
  }, 15e3);
  installEggDebug();
  let debounceTimer = null;
  let turnFired = false;
  const onInput = (event) => {
    if (!eggsEnabled()) return;
    const el = event.target instanceof Element ? event.target : null;
    if (el === null) return;
    if (!el.matches('textarea, input[type="text"], [contenteditable="true"]')) return;
    if (el.closest("[data-composer-input], [data-composer-card]") === null) return;
    if (debounceTimer !== null) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      if (turnFired) return;
      const raw = "value" in el ? el.value : el.textContent;
      const value = eggNormalizeText(raw);
      if (value === "") return;
      petInfo().then((info) => {
        const pet = selectedPet(info);
        if (pet === null) return;
        if (value !== eggNormalizeText(pet.name)) return;
        turnFired = true;
        if (eggEmit("E11", EGG_TEXT.E11)) eggPlayAction("wave", EGG_TEXT.E11);
      }).catch(() => {
      });
    }, 300);
  };
  const onSend = (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target === null || target.closest('[class*="GRgSLq_primary"]') === null) return;
    turnFired = false;
  };
  document.addEventListener("input", onInput, true);
  document.addEventListener("click", onSend, true);
  return () => {
    disposed = true;
    clearInterval(refreshTimer);
    if (debounceTimer !== null) clearTimeout(debounceTimer);
    document.removeEventListener("input", onInput, true);
    document.removeEventListener("click", onSend, true);
  };
}

// src/client/overview.ts
var OV_KEY = "dsh-workbuddy-theme:overview";
var gateListeners = /* @__PURE__ */ new Set();
function notifyGate() {
  for (const fn of gateListeners) {
    try {
      fn();
    } catch {
    }
  }
}
function overviewEnabled() {
  try {
    return localStorage.getItem(OV_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeOverview(on) {
  try {
    localStorage.setItem(OV_KEY, on ? "1" : "0");
  } catch {
  }
  applyOverviewGate();
  notifyGate();
}
function applyOverviewGate() {
  document.documentElement.setAttribute("data-dsh-wb-overview", petsEnabled() && overviewEnabled() ? "on" : "off");
}
registerGate(applyOverviewGate);
registerGate(notifyGate);
function makeOverviewEntry(React2) {
  const h = React2.createElement;
  const COLS = 53;
  const ROWS = 7;
  const WEEK = ["\u5468\u65E5", "\u5468\u4E00", "\u5468\u4E8C", "\u5468\u4E09", "\u5468\u56DB", "\u5468\u4E94", "\u5468\u516D"];
  const MONTH = ["1\u6708", "2\u6708", "3\u6708", "4\u6708", "5\u6708", "6\u6708", "7\u6708", "8\u6708", "9\u6708", "10\u6708", "11\u6708", "12\u6708"];
  const OV_FETCH = "/dsh-familiars/usage/heatmap";
  const WEEK_FETCH = "/dsh-familiars/usage/weekly";
  const BEST_KEY = "dsh-workbuddy-theme:snake-best";
  const TETRIS_BEST_KEY = "dsh-workbuddy-theme:tetris-best";
  const TET_SHAPES = [
    [[0, 0], [0, 1], [0, 2], [0, 3]],
    // I
    [[0, 0], [0, 1], [1, 0], [1, 1]],
    // O
    [[0, 1], [1, 0], [1, 1], [1, 2]],
    // T
    [[0, 0], [1, 0], [1, 1], [1, 2]],
    // J
    [[0, 2], [1, 0], [1, 1], [1, 2]],
    // L
    [[0, 1], [0, 2], [1, 0], [1, 1]],
    // S
    [[0, 0], [0, 1], [1, 1], [1, 2]]
    // Z
  ];
  const tetSigOf = (cells) => {
    const mr = Math.min(...cells.map((p) => p[0]));
    const mc = Math.min(...cells.map((p) => p[1]));
    return JSON.stringify(cells.map(([r, c]) => [r - mr, c - mc]).sort((a, b) => a[0] - b[0] || a[1] - b[1]));
  };
  const TET_ROTATIONS = TET_SHAPES.map((base) => {
    const rots = [base];
    for (let k = 1; k < 4; k++) {
      const prev = rots[k - 1];
      const maxR = Math.max(...prev.map((p) => p[0]));
      const next = prev.map(([r, c]) => [c, maxR - r]);
      if (rots.some((x) => tetSigOf(x) === tetSigOf(next))) break;
      rots.push(next);
    }
    return rots;
  });
  const APPLE_SVG = '<svg viewBox="0 0 9 9" aria-hidden="true"><rect x="3.9" y="0" width="1" height="2.2" fill="#7a5340"/><rect x="4.9" y="1" width="2.2" height="1.1" rx=".4" fill="#31a354"/><rect x="2" y="2.4" width="5" height="5.6" rx="1.3" fill="#e5484d"/><rect x="2.4" y="3" width="1.2" height="1.2" rx=".5" fill="#fff" opacity=".38"/><rect x="6.1" y="4" width="1" height="2.4" rx=".5" fill="#b4232a" opacity=".45"/></svg>';
  const BACK_SVG = h(
    "svg",
    { viewBox: "0 0 16 16", "aria-hidden": true },
    h("path", { d: "m9.5 3.5-4.5 4.5 4.5 4.5", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" })
  );
  const SOUND_ON = h(
    "svg",
    { viewBox: "0 0 16 16", "aria-hidden": true },
    h("path", { d: "M3 6.2v3.6h2.2L8.6 12V4L5.2 6.2H3Z", fill: "currentColor" }),
    h("path", { d: "M10.4 5.6a3.4 3.4 0 0 1 0 4.8M11.9 4.2a5.2 5.2 0 0 1 0 7.6", fill: "none", stroke: "currentColor", strokeWidth: 1.1, strokeLinecap: "round" })
  );
  const SOUND_OFF = h(
    "svg",
    { viewBox: "0 0 16 16", "aria-hidden": true },
    h("path", { d: "M3 6.2v3.6h2.2L8.6 12V4L5.2 6.2H3Z", fill: "currentColor" }),
    h("path", { d: "m10.4 6.4 3 3.2M13.4 6.4l-3 3.2", stroke: "currentColor", strokeWidth: 1.1, strokeLinecap: "round" })
  );
  const CLOSE_SVG = h(
    "svg",
    { viewBox: "0 0 16 16", "aria-hidden": true },
    h("path", { d: "m4 4 8 8M12 4l-8 8", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" })
  );
  function EggCollectionView() {
    const info = eggCollectionInfo();
    const fmt = (ts) => {
      const d = new Date(ts);
      return `${d.getMonth() + 1}-${d.getDate()}`;
    };
    return h(
      "div",
      { className: "dsh-wb-ov-eggs" },
      h(
        "div",
        { className: "dsh-wb-ov-eggs-head" },
        h("span", { className: "dsh-wb-ov-eggs-count" }, `\u5DF2\u6536\u96C6 ${info.litCount}/${info.total}`),
        h("span", { className: "dsh-wb-ov-eggs-rating" }, info.rating),
        h(
          "div",
          { className: "dsh-wb-ov-eggs-bar" },
          h("span", { style: { width: `${Math.round(info.litCount / info.total * 100)}%` } })
        )
      ),
      h(
        "div",
        { className: "dsh-wb-ov-eggs-grid" },
        info.cells.map((cell) => h(
          "div",
          {
            key: cell.id,
            className: "dsh-wb-ov-egg" + (cell.lit ? " lit" : "") + (cell.id === "E12" ? " e12" : ""),
            title: cell.lit ? `${cell.name} \xB7 \u9996\u6B21\u89E6\u53D1 ${fmt(cell.firstAt)}${cell.sub !== "" ? ` \xB7 ${cell.sub}` : ""}` : "\u672A\u89E6\u53D1\u7684\u5F69\u86CB"
          },
          h("span", { className: "dsh-wb-ov-egg-name" }, cell.lit ? cell.name : "\uFF1F"),
          cell.lit && cell.firstAt > 0 ? h("span", { className: "dsh-wb-ov-egg-date" }, fmt(cell.firstAt)) : null,
          cell.sub !== "" ? h("span", { className: "dsh-wb-ov-egg-sub" }, cell.sub) : null,
          cell.badge ? h("span", { className: "dsh-wb-ov-egg-badge" }, "30 \u5929\u5FBD\u7AE0") : null
        ))
      )
    );
  }
  const pad2 = (n) => String(n).padStart(2, "0");
  const dateKeyOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const fmtNum = (n) => {
    const scaled = (c) => c >= 100 ? String(Math.round(c)) : String(Math.round(c * 10) / 10);
    if (n < 1e3) return String(n);
    if (n < 1e6) return scaled(n / 1e3) + "K";
    if (n < 1e9) return scaled(n / 1e6) + "M";
    return scaled(n / 1e9) + "B";
  };
  function quantiles(values, ps) {
    const v = values.filter((n) => n > 0).sort((a, b) => a - b);
    if (v.length === 0) return ps.map(() => 0);
    return ps.map((p) => v[Math.min(v.length - 1, Math.floor(v.length * p))]);
  }
  function buildCells(payload) {
    const byDate = new Map((payload?.days ?? []).map((d) => [d.d, d]));
    const today = /* @__PURE__ */ new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(today);
    end.setDate(end.getDate() + (6 - end.getDay()));
    const start = new Date(end);
    start.setDate(start.getDate() - 370);
    const cells = [];
    for (let i = 0; i < 371; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const key = dateKeyOf(date);
      cells.push({ date, key, rec: byDate.get(key), future: date > today, row: i % ROWS, col: Math.floor(i / ROWS) });
    }
    return cells;
  }
  const tokenLevelOf = (t, th) => {
    if (!t) return 0;
    let l = 1;
    for (let i = 0; i < th.length; i++) if (t >= th[i]) l = i + 2;
    return Math.min(5, l);
  };
  const sessionLevelOf = (s) => s > 0 ? Math.min(5, s) : 0;
  const readBest = (key) => {
    try {
      const n = Number(localStorage.getItem(key));
      return Number.isSafeInteger(n) && n >= 0 ? n : 0;
    } catch {
      return 0;
    }
  };
  const writeBest = (key, n) => {
    try {
      localStorage.setItem(key, String(n));
    } catch {
    }
  };
  function WbOverviewInner(props) {
    const [, force] = React2.useReducer((x) => x + 1, 0);
    const [phase, setPhase] = React2.useState("loading");
    const [payload, setPayload] = React2.useState(null);
    const [weekly, setWeekly] = React2.useState(null);
    const [view, setView] = React2.useState("tokens");
    const [tip, setTip] = React2.useState(null);
    const [inv, setInv] = React2.useState(null);
    const [eggHints, setEggHints] = React2.useState([]);
    const cardRef = React2.useRef(null);
    const bodyRef = React2.useRef(null);
    const audioRef = React2.useRef(null);
    const game = React2.useRef({
      active: false,
      paused: false,
      over: false,
      type: "snake",
      snake: [],
      dir: { r: 0, c: -1 },
      nextDir: null,
      food: null,
      score: 0,
      best: 0,
      timer: 0,
      speed: 150,
      bonusEaten: /* @__PURE__ */ new Set(),
      sound: false,
      tset: null,
      piece: null,
      // 彩蛋口径：单局单次消列最大值（E04）、开局历史最高分（E06）。
      maxClear: 0,
      priorBest: 0
    }).current;
    React2.useEffect(() => {
      const fn = () => force();
      gateListeners.add(fn);
      return () => {
        gateListeners.delete(fn);
        clearTimeout(game.timer);
      };
    }, [game]);
    const open = props.open === true;
    React2.useEffect(() => {
      if (!open) return;
      let cancelled = false;
      setPhase("loading");
      fetch(OV_FETCH, { headers: { "x-dsh-workbuddy": "dsh" }, signal: AbortSignal.timeout(6e4) }).then((r) => r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status))).then((json) => {
        if (!cancelled) {
          setPayload(json);
          setPhase("ready");
        }
      }).catch(() => {
        if (!cancelled) setPhase("error");
      });
      setWeekly(null);
      fetch(WEEK_FETCH, { headers: { "x-dsh-workbuddy": "dsh" }, signal: AbortSignal.timeout(6e4) }).then((r) => r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status))).then((json) => {
        if (!cancelled) setWeekly(json);
      }).catch(() => {
        if (!cancelled) setWeekly("err");
      });
      return () => {
        cancelled = true;
      };
    }, [open]);
    React2.useEffect(() => {
      if (open) return;
      stopTimer();
      if (game.active) {
        Object.assign(game, { active: false, paused: false, over: false, food: null, piece: null });
        force();
      }
    }, [open]);
    const cells = React2.useMemo(() => buildCells(payload), [payload]);
    const tokTh = React2.useMemo(() => quantiles(cells.map((c) => c.future ? 0 : c.rec ? c.rec.f : 0), [0.18, 0.36, 0.55, 0.75, 0.9]), [cells]);
    const appleIndex = React2.useMemo(() => {
      const blank = (i) => {
        const c = cells[i];
        return !c.future && !(c.rec && c.rec.t > 0);
      };
      let best = -1;
      let bestScore = -1;
      for (let i = 0; i < cells.length; i++) {
        if (!blank(i)) continue;
        const col = Math.floor(i / ROWS);
        const row = i % ROWS;
        let score = 0;
        for (let dc = -1; dc <= 1; dc++) {
          for (let dr = -1; dr <= 1; dr++) {
            if (dc === 0 && dr === 0) continue;
            const nc = col + dc;
            const nr = row + dr;
            if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
            if (blank(nc * ROWS + nr)) score += 1;
          }
        }
        if (score > bestScore || score === bestScore && best >= 0 && i > best) {
          best = i;
          bestScore = score;
        }
      }
      return best;
    }, [cells]);
    const levelOf = (c) => {
      if (c.future || !c.rec) return 0;
      return view === "sessions" ? sessionLevelOf(c.rec.s) : tokenLevelOf(c.rec.t, tokTh);
    };
    const popupPos = (i) => {
      const body = bodyRef.current;
      const cellEl = body === null ? null : body.querySelector(`[data-i="${i}"]`);
      if (body === null || cellEl === null) return null;
      const br = body.getBoundingClientRect();
      const cr = cellEl.getBoundingClientRect();
      return { i, x: cr.left - br.left + cr.width / 2, y: cr.top - br.top - 8 };
    };
    const showTip = (i) => {
      const pos = popupPos(i);
      if (pos !== null) setTip(pos);
      setInv(null);
    };
    const showInv = () => {
      const pos = appleIndex < 0 ? null : popupPos(appleIndex);
      if (pos !== null) setInv(pos);
      setTip(null);
    };
    const hidePopups = () => {
      setTip(null);
      setInv(null);
    };
    const clampX = (x, halfWidth) => {
      const bw = bodyRef.current === null ? 720 : bodyRef.current.clientWidth;
      return Math.max(halfWidth, Math.min(bw - halfWidth, x));
    };
    const stopTimer = () => {
      clearTimeout(game.timer);
      game.timer = 0;
    };
    const beep = (freq) => {
      if (!game.sound) return;
      try {
        const audioWindow = window;
        const AudioContextConstructor = window.AudioContext ?? audioWindow.webkitAudioContext;
        if (AudioContextConstructor === void 0) return;
        audioRef.current = audioRef.current ?? new AudioContextConstructor();
        const ctx = audioRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.value = 0.03;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.09);
      } catch {
      }
    };
    const placeFood = () => {
      for (let tries = 0; tries < 371; tries++) {
        const r = Math.floor(Math.random() * ROWS);
        const c = Math.floor(Math.random() * COLS);
        if (!game.snake.some((s) => s.r === r && s.c === c)) {
          game.food = { r, c };
          return;
        }
      }
    };
    const endGame = (cause) => {
      stopTimer();
      game.over = true;
      if (game.score > game.best) {
        game.best = game.score;
        writeBest(game.type === "tetris" ? TETRIS_BEST_KEY : BEST_KEY, game.best);
      }
      beep(220);
      setEggHints(eggsOnGameEnd({
        type: game.type,
        score: game.score,
        cause: cause ?? "over",
        maxClear: game.maxClear ?? 0,
        priorBest: game.priorBest ?? 0
      }));
      force();
    };
    const bestKeyOf = () => game.type === "tetris" ? TETRIS_BEST_KEY : BEST_KEY;
    const tetBlocked = (shape, r0, c0) => shape.some(([dr, dc]) => {
      const rr = r0 + dr;
      const cc = c0 + dc;
      return rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS || game.tset.has(cc * ROWS + rr);
    });
    const tetSpawn = () => {
      const rots = TET_ROTATIONS[Math.floor(Math.random() * TET_ROTATIONS.length)];
      const rot = Math.floor(Math.random() * rots.length);
      const shape = rots[rot];
      const h2 = Math.max(...shape.map((p) => p[0])) + 1;
      const r0 = Math.max(0, Math.min(ROWS - h2, Math.floor((ROWS - h2) / 2)));
      const c0 = 0;
      if (tetBlocked(shape, r0, c0)) {
        endGame("stack");
        return;
      }
      game.piece = { rots, rot, r: r0, c: c0 };
    };
    const tetLock = () => {
      const { rots, rot, r, c } = game.piece;
      for (const [dr, dc] of rots[rot]) game.tset.add((c + dc) * ROWS + (r + dr));
      game.piece = null;
      const fullCols = [];
      for (let col = 0; col < COLS; col++) {
        let full = true;
        for (let row = 0; row < ROWS; row++) {
          if (!game.tset.has(col * ROWS + row)) {
            full = false;
            break;
          }
        }
        if (full) fullCols.push(col);
      }
      if (fullCols.length === 0) return;
      const clearedSet = new Set(fullCols);
      const next = /* @__PURE__ */ new Set();
      const nextHeat = /* @__PURE__ */ new Map();
      for (const idx of game.tset) {
        const col = Math.floor(idx / ROWS);
        const row = idx % ROWS;
        if (clearedSet.has(col)) {
          const origin = game.hset.get(idx);
          if (origin !== void 0 && !game.bonusEaten.has(origin)) {
            const rec = cells[origin].rec;
            if (rec !== void 0 && rec.r > 0) {
              game.bonusEaten.add(origin);
              game.score += 2 + Math.min(5, rec.s || 1);
            }
          }
          continue;
        }
        let shift = 0;
        for (const cc of fullCols) if (cc > col) shift++;
        const to = (col + shift) * ROWS + row;
        next.add(to);
        if (game.hset.has(idx)) nextHeat.set(to, game.hset.get(idx));
      }
      game.tset = next;
      game.hset = nextHeat;
      const cleared = fullCols.length;
      game.maxClear = Math.max(game.maxClear ?? 0, cleared);
      game.score += cleared * 10;
      game.speed = Math.max(85, game.speed - 2 * cleared);
      beep(660);
    };
    const tetTick = () => {
      if (!game.active || game.paused || game.over || game.type !== "tetris") return;
      const p = game.piece;
      if (p !== null && !tetBlocked(p.rots[p.rot], p.r, p.c + 1)) p.c += 1;
      else tetLock();
      if (!game.over && game.piece === null) tetSpawn();
      if (!game.over) game.timer = setTimeout(tetTick, game.speed);
      force();
    };
    const tetMoveRow = (dr) => {
      const p = game.piece;
      if (p !== null && !tetBlocked(p.rots[p.rot], p.r + dr, p.c)) {
        p.r += dr;
        force();
      }
    };
    const tetRotate = () => {
      const p = game.piece;
      if (p === null) return;
      const rot = (p.rot + 1) % p.rots.length;
      for (const kick of [0, -1, 1]) {
        if (!tetBlocked(p.rots[rot], p.r, p.c + kick)) {
          p.rot = rot;
          p.c += kick;
          force();
          return;
        }
      }
    };
    const tetSoftDrop = () => {
      const p = game.piece;
      if (p !== null && !tetBlocked(p.rots[p.rot], p.r, p.c + 1)) {
        p.c += 1;
        force();
      }
    };
    const tick = () => {
      if (!game.active || game.paused || game.over) return;
      const dir = game.nextDir || game.dir;
      game.dir = dir;
      game.nextDir = null;
      const head = game.snake[0];
      const nr = head.r + dir.r;
      const nc = head.c + dir.c;
      const hitsWall = nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS;
      const hitsSelf = game.snake.some((s, i) => i < game.snake.length - 1 && s.r === nr && s.c === nc);
      if (hitsWall || hitsSelf) {
        endGame(hitsSelf ? "self" : "wall");
        return;
      }
      const ate = game.food !== null && nr === game.food.r && nc === game.food.c;
      game.snake.unshift({ r: nr, c: nc });
      if (!ate) game.snake.pop();
      const idx = nc * ROWS + nr;
      const rec = cells[idx].rec;
      if (rec !== void 0 && rec.r > 0 && !game.bonusEaten.has(idx)) {
        game.bonusEaten.add(idx);
        game.score += 2 + Math.min(5, rec.s || 1);
      }
      if (ate) {
        game.score += 10;
        placeFood();
        game.speed = Math.max(85, game.speed - 3);
        beep(660);
      }
      game.timer = setTimeout(tick, game.speed);
      force();
    };
    const startGame = (type) => {
      if (type !== "tetris") type = "snake";
      stopTimer();
      Object.assign(game, {
        active: true,
        paused: false,
        over: false,
        type,
        snake: [],
        dir: { r: 0, c: -1 },
        nextDir: null,
        food: null,
        score: 0,
        speed: type === "snake" ? 150 : 220,
        bonusEaten: /* @__PURE__ */ new Set(),
        tset: type === "tetris" ? /* @__PURE__ */ new Set() : null,
        piece: null,
        hset: type === "tetris" ? /* @__PURE__ */ new Map() : null,
        maxClear: 0
      });
      game.best = readBest(bestKeyOf());
      game.priorBest = game.best;
      setEggHints([]);
      if (type === "snake") {
        game.snake = [{ r: 3, c: 48 }, { r: 3, c: 49 }, { r: 3, c: 50 }];
        placeFood();
      } else {
        for (let i = cells.length - 1; i >= 0; i--) {
          const c = cells[i];
          if (c.col < COLS - 3) break;
          if (c.future || c.rec === void 0 || !(c.rec.r > 0)) continue;
          const idx = c.col * ROWS + c.row;
          game.tset.add(idx);
          game.hset.set(idx, idx);
        }
        tetSpawn();
      }
      if (!game.over) game.timer = setTimeout(type === "snake" ? tick : tetTick, game.speed);
      hidePopups();
      force();
      if (cardRef.current !== null) cardRef.current.focus();
    };
    const exitGame = () => {
      stopTimer();
      Object.assign(game, { active: false, paused: false, over: false, food: null });
      force();
    };
    const togglePause = () => {
      if (!game.active || game.over) return;
      game.paused = !game.paused;
      if (game.paused) stopTimer();
      else game.timer = setTimeout(game.type === "tetris" ? tetTick : tick, game.speed);
      force();
    };
    const closeOverview = () => {
      stopTimer();
      props.onClose?.();
    };
    React2.useEffect(() => {
      const DIRS = {
        ArrowUp: { r: -1, c: 0 },
        ArrowDown: { r: 1, c: 0 },
        ArrowLeft: { r: 0, c: -1 },
        ArrowRight: { r: 0, c: 1 },
        w: { r: -1, c: 0 },
        s: { r: 1, c: 0 },
        a: { r: 0, c: -1 },
        d: { r: 0, c: 1 }
      };
      const onKey = (e) => {
        const tag = (e.target.tagName || "").toLowerCase();
        if (tag === "input" || tag === "textarea" || e.target.isContentEditable) return;
        if (e.key === "Escape" && !game.active) {
          e.preventDefault();
          props.onClose?.();
          return;
        }
        if (game.active) {
          if (e.key === "Escape") {
            exitGame();
            return;
          }
          if (e.key === " ") {
            e.preventDefault();
            togglePause();
            return;
          }
          if (game.paused || game.over) {
            if (e.key === "Enter") {
              e.preventDefault();
              startGame(game.type);
            }
            return;
          }
          if (game.type === "tetris") {
            const k2 = e.key === "ArrowUp" || e.key === "w" ? "up" : e.key === "ArrowDown" || e.key === "s" ? "down" : e.key === "ArrowLeft" || e.key === "a" ? "rot" : e.key === "ArrowRight" || e.key === "d" ? "soft" : null;
            if (k2 === "up") {
              e.preventDefault();
              tetMoveRow(-1);
            } else if (k2 === "down") {
              e.preventDefault();
              tetMoveRow(1);
            } else if (k2 === "rot") {
              e.preventDefault();
              tetRotate();
            } else if (k2 === "soft") {
              e.preventDefault();
              tetSoftDrop();
            }
            return;
          }
          const k = DIRS[e.key] || DIRS[String(e.key).toLowerCase()];
          if (k !== void 0) {
            e.preventDefault();
            const opposite = game.dir.r + k.r === 0 && game.dir.c + k.c === 0;
            if (!opposite) game.nextDir = k;
          }
          return;
        }
        if (e.key === "Enter" && inv !== null) {
          e.preventDefault();
          startGame("snake");
        }
      };
      if (!props.open) return void 0;
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [inv, props.open]);
    if (!petsEnabled() || !overviewEnabled()) return null;
    const todayDate = /* @__PURE__ */ new Date();
    todayDate.setHours(0, 0, 0, 0);
    const metaText = payload === null ? phase === "error" ? "\u7528\u91CF\u6570\u636E\u4E0D\u53EF\u7528" : "\u8BFB\u53D6\u7528\u91CF\u2026" : "";
    const kv = (k, v) => h(
      "div",
      { className: "dsh-wb-ov-kv" },
      h("span", { className: "dsh-wb-ov-kv-l" }, k),
      h("span", { className: "dsh-wb-ov-kv-v" }, v)
    );
    const statsBlock = payload === null ? h("div", { className: "dsh-wb-ov-stats" }, h("span", { className: "dsh-wb-ov-kv-l" }, metaText)) : view === "tokens" ? h(
      "div",
      { className: "dsh-wb-ov-stats" },
      kv("\u8FD1\u4E00\u5E74 Tokens", h("span", null, fmtNum(payload.fresh), h("small", null, "tok"))),
      kv("\u7F13\u5B58\u547D\u4E2D", h("span", null, fmtNum(Math.max(0, payload.total - payload.fresh)), h("small", null, "tok"))),
      kv("\u5F69\u86CB", `${eggCollectionInfo().litCount}/${eggCollectionInfo().total} \xB7 ${eggCollectionInfo().rating}`)
    ) : h(
      "div",
      { className: "dsh-wb-ov-stats" },
      kv("\u6D3B\u8DC3\u5929\u6570", `${payload.activeDays} \u5929`),
      kv("\u8FDE\u7EED", `${payload.streak} \u5929`)
    );
    const WEEKDAYS_CN = ["\u4E00", "\u4E8C", "\u4E09", "\u56DB", "\u4E94", "\u516D", "\u65E5"];
    const weeklyBlock = (view === "tokens" || view === "sessions") && weekly !== null && weekly !== "err" && typeof weekly === "object" ? (() => {
      const cur = weekly.current;
      const prev = weekly.previous;
      const isTokens = view === "tokens";
      const metric = isTokens ? "t" : "s";
      const unit = isTokens ? "tok" : "\u4E2A\u4F1A\u8BDD";
      const fmt = isTokens ? fmtNum : (v) => String(v);
      const maxV = Math.max(1, ...cur.days.map((d) => d[metric]), ...prev.days.map((d) => d[metric]));
      const curSum = cur[metric] ?? 0;
      const prevSum = prev[metric] ?? 0;
      const prevHas = prevSum > 0;
      const delta = prevHas ? Math.round((curSum - prevSum) / prevSum * 100) : null;
      return h(
        "div",
        { className: "dsh-wb-ov-week" },
        h(
          "div",
          { className: "dsh-wb-ov-week-head" },
          h("span", { className: "dsh-wb-ov-week-title" }, "\u672C\u5468\uFF08\u5468\u4E00\u81F3\u4ECA\uFF09"),
          h("span", { className: "dsh-wb-ov-week-val" }, fmt(curSum), h("small", null, unit)),
          delta !== null ? h("span", { className: "dsh-wb-ov-week-delta " + (delta >= 0 ? "up" : "down") }, (delta >= 0 ? "\u2191 " : "\u2193 ") + String(Math.abs(delta)) + "%") : null
        ),
        h("div", { className: "dsh-wb-ov-week-sub" }, prevHas ? `\u4E0A\u5468\u540C\u65F6\u6BB5 ${fmt(prevSum)} ${unit}` : "\u4E0A\u5468\u540C\u65F6\u6BB5\u65E0\u8BB0\u5F55"),
        h(
          "div",
          { className: "dsh-wb-ov-week-bars" },
          cur.days.map((d, i) => {
            const pd = prev.days[i];
            const curH = Math.round((d[metric] ?? 0) / maxV * 26);
            const prevH = pd === void 0 ? 0 : Math.round((pd[metric] ?? 0) / maxV * 26);
            return h(
              "div",
              {
                key: d.d,
                className: "dsh-wb-ov-week-col",
                title: `${d.d} \u672C\u5468 ${fmt(d[metric] ?? 0)} ${unit} \xB7 \u4E0A\u5468\u540C\u671F ${fmt(pd === void 0 ? 0 : pd[metric] ?? 0)} ${unit}`
              },
              h(
                "div",
                { className: "dsh-wb-ov-week-pair" },
                prevHas ? h("span", { className: "dsh-wb-ov-week-bar prev", style: { height: prevH + "px" } }) : null,
                h("span", { className: "dsh-wb-ov-week-bar cur", style: { height: curH + "px" } })
              ),
              h("span", { className: "dsh-wb-ov-week-day" }, WEEKDAYS_CN[i])
            );
          })
        )
      );
    })() : null;
    const months = [];
    let lastMonth = -1;
    const year = todayDate.getFullYear();
    for (let i = 0; i < cells.length; i++) {
      const d = cells[i].date;
      if (d.getFullYear() !== year) continue;
      if (d.getMonth() !== lastMonth) {
        lastMonth = d.getMonth();
        months.push({ col: Math.floor(i / ROWS), m: d.getMonth() });
      }
    }
    const cellClass = (i) => {
      const c = cells[i];
      const base = "dsh-wb-ov-cell";
      if (game.active) {
        if (game.type === "tetris") {
          const idx = c.col * ROWS + c.row;
          const p = game.piece;
          if (p !== null && p.rots[p.rot].some(([dr, dc]) => p.r + dr === c.row && p.c + dc === c.col)) return base + " tactive";
          if (game.tset !== null && game.tset.has(idx)) {
            return base + (game.hset !== null && game.hset !== void 0 && game.hset.has(idx) ? " seg bseg" : " seg");
          }
          return base;
        }
        const seg = game.snake.findIndex((s) => s.r === c.row && s.c === c.col);
        if (seg === 0) return base + " head";
        if (seg === game.snake.length - 1 && seg > 0) return base + " tail";
        if (seg > 0) return base + " seg";
        if (game.food !== null && game.food.r === c.row && game.food.c === c.col) return base + " food";
        if (!c.future && c.rec !== void 0 && c.rec.r > 0) return base + (game.bonusEaten.has(i) ? " eaten" : " bonus");
        return base;
      }
      const lv = levelOf(c);
      return base + (lv ? " lvl" + lv : "") + (c.future ? " future" : "") + (sameDay(c.date, todayDate) ? " today" : "");
    };
    const tipRec = tip !== null ? cells[tip.i].rec ?? { t: 0, f: 0, r: 0, s: 0 } : null;
    const tipDate = tip !== null ? cells[tip.i].date : null;
    return h(
      "div",
      {
        ref: (el) => {
          cardRef.current = el;
          if (props.popRef) props.popRef.current = el;
        },
        className: "dsh-wb-ov" + (game.active ? " game" : "") + (view === "eggs" ? " eggs" : "") + (weekly !== null && weekly !== "err" && typeof weekly === "object" ? " has-week" : ""),
        tabIndex: 0,
        "aria-label": "\u65B0\u4F1A\u8BDD\u6982\u89C8\uFF1ATokens \u70ED\u529B\u56FE\u4E0E\u50CF\u7D20\u5C0F\u6E38\u620F",
        onClick: (e) => e.stopPropagation(),
        onPointerDown: (e) => e.stopPropagation(),
        onMouseDown: (e) => e.stopPropagation()
      },
      game.active ? h("div", { className: "dsh-wb-ov-gameframe", "aria-hidden": true }) : null,
      h(
        "div",
        { className: "dsh-wb-ov-gamehead" },
        h("button", { type: "button", className: "dsh-wb-ov-gameback", onClick: exitGame }, BACK_SVG, "\u8FD4\u56DE\u70ED\u529B\u56FE"),
        h(
          "div",
          { className: "dsh-wb-ov-gswitch", role: "group", "aria-label": "\u5207\u6362\u5C0F\u6E38\u620F" },
          h("button", { type: "button", className: "dsh-wb-ov-gopt" + (game.type !== "tetris" ? " on" : ""), onClick: () => {
            if (game.type === "tetris") startGame("snake");
          } }, "\u8D2A\u5403\u86C7"),
          h("button", { type: "button", className: "dsh-wb-ov-gopt" + (game.type === "tetris" ? " on" : ""), onClick: () => {
            if (game.type !== "tetris") startGame("tetris");
          } }, "\u4FC4\u7F57\u65AF\u65B9\u5757")
        ),
        h("div", { className: "dsh-wb-ov-gamefill" }),
        h("span", { className: "dsh-wb-ov-score" }, "\u5F97\u5206 ", h("b", null, String(game.score))),
        h("span", { className: "dsh-wb-ov-score" }, "\u6700\u9AD8 ", h("b", null, String(Math.max(game.best, game.score)))),
        h("button", {
          type: "button",
          className: "dsh-wb-ov-sound",
          "aria-label": game.sound ? "\u5173\u95ED\u6E38\u620F\u58F0\u97F3" : "\u6253\u5F00\u6E38\u620F\u58F0\u97F3",
          onClick: () => {
            game.sound = !game.sound;
            force();
          }
        }, game.sound ? SOUND_ON : SOUND_OFF),
        h("button", { type: "button", className: "dsh-wb-ov-close", "aria-label": "\u5173\u95ED\u6982\u89C8", onClick: closeOverview }, CLOSE_SVG)
      ),
      h(
        "div",
        { className: "dsh-wb-ov-head" },
        h(
          "div",
          { className: "dsh-wb-ov-tabs", role: "group", "aria-label": "\u5207\u6362\u4F1A\u8BDD\u4E0E Tokens \u70ED\u529B\u56FE" },
          h("button", { type: "button", className: "dsh-wb-ov-tab" + (view === "sessions" ? " on" : ""), onClick: () => {
            setView("sessions");
            hidePopups();
          } }, "\u4F1A\u8BDD"),
          h("button", { type: "button", className: "dsh-wb-ov-tab" + (view === "tokens" ? " on" : ""), onClick: () => {
            setView("tokens");
            hidePopups();
          } }, "Tokens"),
          h("button", { type: "button", className: "dsh-wb-ov-tab" + (view === "eggs" ? " on" : ""), onClick: () => {
            setView("eggs");
            hidePopups();
          } }, "\u5F69\u86CB")
        ),
        h("button", { type: "button", className: "dsh-wb-ov-close", "aria-label": "\u5173\u95ED\u6982\u89C8", onClick: closeOverview }, CLOSE_SVG)
      ),
      statsBlock,
      game.active ? null : weeklyBlock,
      h(
        "div",
        { className: "dsh-wb-ov-body", ref: bodyRef },
        h(
          "div",
          { className: "dsh-wb-ov-hm", onMouseLeave: hidePopups },
          cells.map((c, i) => {
            const isApple = i === appleIndex && !game.active;
            const isFood = game.active && game.food !== null && game.food.r === c.row && game.food.c === c.col;
            return h("div", {
              key: i,
              className: cellClass(i) + (isApple && inv !== null ? " apple-hover" : ""),
              "data-i": i,
              onMouseEnter: () => {
                if (game.active || c.future) return;
                if (isApple) showInv();
                else showTip(i);
              },
              onClick: (e) => {
                e.stopPropagation();
                if (!game.active && isApple) startGame();
              }
            }, isApple || isFood ? h("span", { className: "dsh-wb-ov-apple", dangerouslySetInnerHTML: { __html: APPLE_SVG } }) : null);
          })
        ),
        view === "eggs" && !game.active ? h(EggCollectionView) : null,
        game.active ? null : h("div", { className: "dsh-wb-ov-months" }, months.map((m) => h("span", { key: m.col, style: { gridColumnStart: m.col + 1 } }, MONTH[m.m]))),
        h("div", { className: "dsh-wb-ov-hint" }, game.type === "tetris" ? "\u2191\u2193 \u79FB\u52A8 \xB7 \u2190 \u65CB\u8F6C \xB7 \u2192 \u52A0\u901F \xB7 \u7A7A\u683C\u6682\u505C \xB7 Esc \u9000\u51FA \xB7 \u4EAE\u8FB9\u5757=\u8FD1\u4E09\u5468\u6D3B\u8DC3\uFF0C\u6D88\u5217\u5403\u5206" : "\u65B9\u5411\u952E / WASD \u79FB\u52A8 \xB7 \u7A7A\u683C\u6682\u505C \xB7 Esc \u9000\u51FA"),
        tip !== null && !game.active && tipRec !== null && tipDate !== null ? h(
          "div",
          {
            className: "dsh-wb-ov-tip" + (tip.y < 78 ? " below" : ""),
            style: { left: clampX(tip.x, 120), top: tip.y, display: "block" }
          },
          h("div", { className: "dsh-wb-ov-tip-title" }, `${tipDate.getMonth() + 1}\u6708${tipDate.getDate()}\u65E5 ${WEEK[tipDate.getDay()]}`),
          h("div", { className: "dsh-wb-ov-tip-sub" }, view === "tokens" ? `\u7F13\u5B58\u547D\u4E2D ${fmtNum(Math.max(0, tipRec.t - tipRec.f))} tok \xB7 ${tipRec.s} \u4E2A\u4F1A\u8BDD` : `\u5355\u65E5\u6D3B\u8DC3\u4F1A\u8BDD \xB7 ${tipRec.r} \u8F6E\u5BF9\u8BDD`),
          h("div", { className: "dsh-wb-ov-tip-val" }, view === "tokens" ? fmtNum(tipRec.f) : String(tipRec.s), h("small", null, view === "tokens" ? "tok" : "\u4E2A\u4F1A\u8BDD"))
        ) : null,
        inv !== null && !game.active ? h(
          "div",
          {
            className: "dsh-wb-ov-invite" + (inv.y < 60 ? " below" : ""),
            style: { left: clampX(inv.x, 90), top: inv.y, display: "block" }
          },
          h("div", { className: "dsh-wb-ov-invite-hand" }, "Juuuuuuust Relax"),
          h("div", { className: "dsh-wb-ov-invite-go" }, "\u70B9\u51FB\u6216\u6309 Enter \u5F00\u59CB")
        ) : null
      ),
      game.paused ? h("div", { className: "dsh-wb-ov-paused" }, "\u5DF2\u6682\u505C \xB7 \u7A7A\u683C\u7EE7\u7EED") : null,
      h(
        "div",
        { className: "dsh-wb-ov-over" + (game.over ? " show" : "") },
        h(
          "div",
          null,
          h("div", { className: "dsh-wb-ov-go-title" }, "\u6E38\u620F\u7ED3\u675F"),
          h("div", { className: "dsh-wb-ov-go-score" }, `\u5F97\u5206 ${game.score} \xB7 \u6700\u9AD8 ${game.best}`),
          eggHints.length > 0 ? h("div", { className: "dsh-wb-ov-go-eggs" }, eggHints.map((t, i) => h("div", { key: i, className: "dsh-wb-ov-go-egg" }, t))) : null,
          h(
            "div",
            { className: "dsh-wb-ov-go-actions" },
            h("button", { type: "button", className: "dsh-wb-ov-go-btn primary", onClick: () => startGame(game.type) }, "\u518D\u6765\u4E00\u5C40"),
            h("button", { type: "button", className: "dsh-wb-ov-go-btn", onClick: exitGame }, "\u8FD4\u56DE\u70ED\u529B\u56FE")
          )
        )
      )
    );
  }
  const OV_ICON = h(
    "svg",
    { viewBox: "0 0 16 16", "aria-hidden": true },
    h("rect", { x: "2.5", y: "8.2", width: "2.6", height: "5.3", rx: "1", fill: "currentColor" }),
    h("rect", { x: "6.7", y: "4.8", width: "2.6", height: "8.7", rx: "1", fill: "currentColor" }),
    h("rect", { x: "10.9", y: "2.2", width: "2.6", height: "11.3", rx: "1", fill: "currentColor" })
  );
  return function WorkBuddyOverviewEntry() {
    const [open, setOpen] = React2.useState(false);
    const [found, setFound] = React2.useState(false);
    const popRef = React2.useRef(null);
    const [, force] = React2.useReducer((x) => x + 1, 0);
    React2.useEffect(() => {
      const fn = () => force();
      gateListeners.add(fn);
      return () => {
        gateListeners.delete(fn);
      };
    }, []);
    const measure = () => {
      const visibleRect = (sel) => {
        for (const el of document.querySelectorAll(sel)) {
          if (el.getClientRects().length > 0) return el.getBoundingClientRect();
        }
        return null;
      };
      const r = visibleRect("[data-composer-card]") ?? visibleRect("[data-composer-input]");
      if (r === null) return false;
      const pop = popRef.current;
      if (pop !== null) {
        const w = Math.min(768, window.innerWidth - 24);
        const left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2));
        pop.style.left = `${left}px`;
        pop.style.width = `${w}px`;
        pop.style.bottom = `${window.innerHeight - r.top + 12}px`;
      }
      return true;
    };
    React2.useEffect(() => {
      let raf = 0;
      let tries = 0;
      const step = () => {
        if (measure()) {
          setFound(true);
          return;
        }
        tries += 1;
        if (tries < 120) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      const onWin = () => {
        measure();
      };
      window.addEventListener("resize", onWin);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", onWin);
      };
    }, []);
    React2.useEffect(() => {
      if (open) measure();
    }, [open]);
    React2.useEffect(() => {
      if (found) measure();
    }, [found]);
    const inHero = document.querySelector('[class*="composerHero"]') !== null;
    if (!petsEnabled() || !overviewEnabled() || !found || !inHero) return null;
    return h(
      "div",
      { style: { display: "contents" } },
      h("button", {
        type: "button",
        className: "dsh-wb-ov-entry",
        "data-has-data": "1",
        title: "\u4F1A\u8BDD\u7528\u91CF\u6982\u89C8",
        "aria-label": "\u4F1A\u8BDD\u7528\u91CF\u6982\u89C8",
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        onClick: () => {
          const next = !open;
          setOpen(next);
          if (next) eggsOnOverviewOpen();
        }
      }, OV_ICON),
      h(
        "div",
        { className: "dsh-wb-ov-layer" + (open ? " dsh-wb-ov-open" : "") },
        h("div", { className: "dsh-wb-ov-scrim", onClick: () => {
          setOpen(false);
        } }),
        h(WbOverviewInner, {
          open,
          onClose: () => {
            setOpen(false);
          },
          popRef
        })
      )
    );
  };
}

// src/client/inline-viz.ts
var VIZ_PROMPT_RULE = [
  "## \u6570\u636E\u53EF\u89C6\u5316\u8F93\u51FA\u89C4\u5219",
  "",
  "\u5F53\u56DE\u7B54\u4E2D\u5305\u542B\u53EF\u91CF\u5316\u7684\u6570\u636E\uFF08\u5BF9\u6BD4\u3001\u8D8B\u52BF\u3001\u5360\u6BD4\u3001\u65F6\u95F4\u5E8F\u5217\uFF09\u4E14\u9002\u5408\u7528\u56FE\u8868\u8868\u8FBE\u65F6\uFF0C\u5728\u6587\u5B57\u8BF4\u660E\u4E4B\u5916\u8F93\u51FA\u4E00\u4E2A\u6216\u591A\u4E2A `dsh-viz` \u4EE3\u7801\u5757\u3002\u6E32\u67D3\u7531\u5BA2\u6237\u7AEF\u5B8C\u6210\uFF0C\u4F60\u53EA\u9700\u8F93\u51FA\u7EA6\u5B9A\u7684 JSON\u3002",
  "",
  "\u8BED\u6CD5\uFF08\u4E25\u683C\u7167\u6B64\uFF0C\u522B\u5199\u6210\u522B\u7684\u4EE3\u7801\u5757\u8BED\u8A00\uFF09\uFF1A",
  "",
  "```dsh-viz",
  '{"type":"bar","title":"\u5B63\u5EA6\u8425\u6536","labels":["Q1","Q2","Q3","Q4"],"values":[120,156,138,180]}',
  "```",
  "",
  "\u5B57\u6BB5\u89C4\u5219\uFF1A",
  "- `type`\uFF1A\u53EA\u80FD\u662F `bar`\uFF08\u67F1\u72B6\uFF09\u3001`line`\uFF08\u6298\u7EBF\uFF09\u3001`pie`\uFF08\u997C\u56FE\uFF09\u4E09\u8005\u4E4B\u4E00\u3002",
  "- `title`\uFF1A\u53EF\u9009\uFF0C\u4E00\u53E5\u77ED\u6807\u9898\u3002",
  "- `labels`\uFF1A\u5B57\u7B26\u4E32\u6570\u7EC4\uFF0C\u6A2A\u5750\u6807/\u7C7B\u522B\u540D\uFF0C\u6700\u591A 24 \u9879\u3002",
  "- `values`\uFF1A\u4E0E labels \u7B49\u957F\u7684\u6570\u5B57\u6570\u7EC4\uFF08\u5355\u7CFB\u5217\u65F6\u7528\u8FD9\u4E2A\uFF09\u3002",
  '- \u591A\u7CFB\u5217\u5BF9\u6BD4\u65F6\u7528 `series` \u4EE3\u66FF `values`\uFF1A`"series":[{"name":"\u7532","values":[...]},{"name":"\u4E59","values":[...]}]`\uFF0C\u6700\u591A 6 \u4E2A\u7CFB\u5217\u3002',
  "- \u5757\u5185\u53EA\u8F93\u51FA\u7EAF JSON\uFF0C\u4E0D\u8981\u6CE8\u91CA\u3001\u4E0D\u8981 markdown \u8868\u683C\u3001\u4E0D\u8981\u989D\u5916\u6587\u5B57\u3002",
  "",
  "\u793A\u4F8B \u2014\u2014 \u6298\u7EBF\u56FE\uFF08\u770B\u8D8B\u52BF\uFF09\uFF1A",
  "```dsh-viz",
  '{"type":"line","title":"\u6708\u5EA6\u6D3B\u8DC3","labels":["1\u6708","2\u6708","3\u6708"],"values":[820,1150,1430]}',
  "```",
  "",
  "\u793A\u4F8B \u2014\u2014 \u997C\u56FE\uFF08\u770B\u5360\u6BD4\uFF09\uFF1A",
  "```dsh-viz",
  '{"type":"pie","title":"\u6E20\u9053\u5360\u6BD4","labels":["\u641C\u7D22","\u76F4\u8FBE","\u5916\u94FE"],"values":[45,30,25]}',
  "```",
  "",
  "\u793A\u4F8B \u2014\u2014 \u591A\u7CFB\u5217\uFF1A",
  "```dsh-viz",
  '{"type":"bar","title":"\u4E24\u5E74\u5BF9\u6BD4","labels":["Q1","Q2","Q3","Q4"],"series":[{"name":"2024","values":[120,156,138,180]},{"name":"2025","values":[150,178,165,210]}]}',
  "```",
  "",
  "\u6CA1\u6709\u9002\u5408\u53EF\u89C6\u5316\u7684\u6570\u636E\u65F6\uFF0C\u4E0D\u8981\u8F93\u51FA dsh-viz \u5757\uFF0C\u6B63\u5E38\u7528\u6587\u5B57 / \u8868\u683C\u56DE\u7B54\u5373\u53EF\u3002"
].join("\n");
function copyVizPrompt() {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    return navigator.clipboard.writeText(VIZ_PROMPT_RULE);
  }
  const ta = document.createElement("textarea");
  ta.value = VIZ_PROMPT_RULE;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
  } catch {
  }
  ta.remove();
  return Promise.resolve();
}
var VIZ_KEY = "dsh-familiars:inline-viz";
var vizListeners = /* @__PURE__ */ new Set();
var vizMap = /* @__PURE__ */ new Map();
var vizPending = /* @__PURE__ */ new Map();
var vizObserver = null;
var vizTimer = 0;
function vizEnabled() {
  try {
    return localStorage.getItem(VIZ_KEY) === "1";
  } catch {
    return false;
  }
}
function writeViz(on) {
  try {
    localStorage.setItem(VIZ_KEY, on ? "1" : "0");
  } catch {
  }
  applyVizGate();
  for (const fn of vizListeners) {
    try {
      fn();
    } catch {
    }
  }
}
function applyVizGate() {
  const on = petsEnabled() && vizEnabled();
  document.documentElement.setAttribute("data-dsh-wb-viz", on ? "on" : "off");
  if (!on) vizDeactivate();
  else vizSchedule();
}
registerGate(applyVizGate);
function vizSchedule() {
  if (vizTimer !== 0) return;
  vizTimer = setTimeout(() => {
    vizTimer = 0;
    vizScan();
  }, 180);
}
function vizDeactivate() {
  vizPreserveScroll(() => {
    for (const [src, chart] of vizMap) {
      if (chart.parentNode !== null) chart.remove();
      src.classList.remove("dsh-wb-viz-src-hidden");
      src.removeAttribute("data-dsh-wb-viz-skip");
      src.removeAttribute("data-dsh-wb-viz-owned");
    }
  });
  vizMap.clear();
  vizPending.clear();
}
function vizPreserveScroll(mutate) {
  const scrollers = Array.from(document.querySelectorAll("[data-conversation-scroll]"));
  const tops = scrollers.map((el) => el.scrollTop);
  mutate();
  scrollers.forEach((el, i) => {
    if (el.isConnected) el.scrollTop = tops[i];
  });
}
function vizSignature(item) {
  if (item.kind === "fence") {
    const code = item.node.querySelector("code");
    return "f|" + String((code ? code.textContent : item.node.textContent) || "");
  }
  const table = item.node;
  let s = "t|" + String(table.rows ? table.rows.length : 0);
  if (table.rows) for (const row of table.rows) s += "|" + String(row.textContent || "");
  return s;
}
function vizInMessage(el) {
  return el !== null && typeof el.closest === "function" && el.closest('[data-message-bubble],[class*="_markdown"]') !== null;
}
function vizSources() {
  const out = [];
  for (const code of document.querySelectorAll("pre code, pre > code")) {
    if (!vizInMessage(code)) continue;
    if (code.closest(".dsh-wb-viz") !== null) continue;
    const pre = code.parentElement;
    if (pre === null) continue;
    const text = code.textContent;
    if (typeof text !== "string" || text.indexOf("labels") < 0 || text.indexOf("values") < 0 && text.indexOf("series") < 0) continue;
    out.push({ node: pre, kind: "fence", parse: () => vizParseSpec(text) });
  }
  for (const table of document.querySelectorAll("table")) {
    if (!vizInMessage(table)) continue;
    if (table.closest(".dsh-wb-viz") !== null) continue;
    out.push({ node: table, kind: "table", parse: () => vizParseTable(table) });
  }
  return out;
}
function vizScan() {
  if (document.documentElement.getAttribute("data-dsh-wb-viz") !== "on") return;
  const sources = vizSources();
  const live = /* @__PURE__ */ new Set();
  for (const item of sources) {
    const src = item.node;
    live.add(src);
    if (src.getAttribute("data-dsh-wb-viz-skip") === "1") continue;
    const chart = vizMap.get(src);
    if (chart !== void 0 && chart.isConnected && chart.previousElementSibling === src) {
      vizPending.delete(src);
      continue;
    }
    const sig = vizSignature(item);
    if (vizPending.get(src) !== sig) {
      vizPending.set(src, sig);
      continue;
    }
    vizPending.delete(src);
    const spec = item.parse();
    if (spec === null) {
      src.setAttribute("data-dsh-wb-viz-skip", "1");
      continue;
    }
    vizPreserveScroll(() => {
      if (chart !== void 0 && chart.parentNode !== null) chart.remove();
      const built = vizBuild(spec);
      src.insertAdjacentElement("afterend", built);
      src.classList.add("dsh-wb-viz-src-hidden");
      if (item.kind === "table") {
        const prev = src.previousElementSibling;
        if (prev !== null && prev.classList.contains("dsh-wb-tt-bar")) prev.remove();
        src.setAttribute("data-dsh-wb-viz-owned", "1");
      }
      vizMap.set(src, built);
    });
  }
  for (const [src, chart] of vizMap) {
    if (live.has(src)) continue;
    vizPreserveScroll(() => {
      if (chart.parentNode !== null) chart.remove();
      src.classList.remove("dsh-wb-viz-src-hidden");
      src.removeAttribute("data-dsh-wb-viz-owned");
    });
    vizMap.delete(src);
  }
  for (const src of vizPending.keys()) if (!live.has(src)) vizPending.delete(src);
  if (vizPending.size > 0) vizSchedule();
}
function installVizObserver() {
  if (typeof MutationObserver === "function") {
    vizObserver = new MutationObserver(() => vizSchedule());
    vizObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  vizSchedule();
  return () => {
    if (vizObserver !== null) {
      vizObserver.disconnect();
      vizObserver = null;
    }
    if (vizTimer !== 0) {
      clearTimeout(vizTimer);
      vizTimer = 0;
    }
    vizDeactivate();
  };
}
var vizFmt = (n) => {
  if (!Number.isFinite(n)) return String(n);
  const abs = Math.abs(n);
  const short = (v) => v >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10);
  if (abs >= 1e9) return short(n / 1e9) + "B";
  if (abs >= 1e6) return short(n / 1e6) + "M";
  if (abs >= 1e3) return short(n / 1e3) + "K";
  return short(n);
};
var vizNum = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string") return null;
  const t = v.trim().replace(/,/g, "");
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};
function vizParseSpec(text) {
  let s = String(text).trim();
  const open = s.indexOf("{");
  const close = s.lastIndexOf("}");
  if (open >= 0 && close > open) s = s.slice(open, close + 1);
  let raw;
  try {
    raw = JSON.parse(s);
  } catch {
    return null;
  }
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return null;
  const type = raw.type === "line" || raw.type === "pie" ? raw.type : "bar";
  const title = typeof raw.title === "string" ? raw.title.slice(0, 60) : "";
  if (!Array.isArray(raw.labels)) return null;
  const labels = raw.labels.slice(0, 24).map((x) => String(x).slice(0, 16));
  if (labels.length === 0) return null;
  let series = [];
  if (Array.isArray(raw.series)) {
    series = raw.series.slice(0, 6).map((value) => {
      const item = value;
      return {
        name: item && typeof item.name === "string" ? item.name.slice(0, 20) : "",
        values: Array.isArray(item?.values) ? item.values.slice(0, labels.length).map((v) => vizNum(v)) : []
      };
    });
  } else if (Array.isArray(raw.values)) {
    series = [{ name: "", values: raw.values.slice(0, labels.length).map((v) => vizNum(v)) }];
  }
  series = series.filter((item) => item.values.length === labels.length && item.values.some((v) => v !== null));
  if (series.length === 0) return null;
  return { type, title, labels, series: series.map((item) => ({ name: item.name, values: item.values.map((v) => v ?? 0) })) };
}
function vizParseTable(table) {
  const rows = Array.from(table.querySelectorAll("tr"));
  if (rows.length < 2) return null;
  const cells = (tr) => Array.from(tr.children).map((c) => (c.textContent ?? "").trim());
  const head = cells(rows[0]);
  if (head.length < 2) return null;
  const body = rows.slice(1).slice(0, 24).map(cells).filter((r) => r.length >= 2);
  if (body.length === 0) return null;
  const labels = body.map((r) => r[0].slice(0, 16));
  const series = [];
  for (let c = 1; c < head.length && series.length < 6; c++) {
    const vals = body.map((r) => vizNum(r[c] ?? ""));
    if (vals.some((v) => v !== null)) {
      series.push({ name: head[c].slice(0, 20), values: vals.map((v) => v ?? 0) });
    }
  }
  if (series.length === 0) return null;
  return { type: "bar", title: "", labels, series };
}
function vizNode(tag, attrs, text) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  if (attrs) for (const key in attrs) el.setAttribute(key, String(attrs[key]));
  if (text !== void 0) el.textContent = text;
  return el;
}
function vizBuild(spec) {
  const wrap = document.createElement("div");
  wrap.className = "dsh-wb-viz";
  const head = document.createElement("div");
  head.className = "dsh-wb-viz-head";
  if (spec.title !== "") {
    const t = document.createElement("span");
    t.className = "dsh-wb-viz-title";
    t.textContent = spec.title;
    head.appendChild(t);
  }
  const legend = document.createElement("span");
  legend.className = "dsh-wb-viz-legend";
  spec.series.forEach((s, i) => {
    if (spec.series.length === 1 && s.name === "") return;
    const item = document.createElement("span");
    item.className = "dsh-wb-viz-legend-item";
    const dot = document.createElement("i");
    dot.className = "dsh-wb-viz-dot";
    dot.style.background = "var(--wb-viz-c" + (i % 5 + 1) + ")";
    item.append(dot, document.createTextNode(s.name === "" ? "\u7CFB\u5217 " + (i + 1) : s.name));
    legend.appendChild(item);
  });
  if (legend.childElementCount > 0) head.appendChild(legend);
  if (head.childElementCount > 0) wrap.appendChild(head);
  const W = 640;
  const H = spec.type === "pie" ? 260 : 280;
  const svg = vizNode("svg", { viewBox: "0 0 " + W + " " + H, class: "dsh-wb-viz-svg", role: "img", "aria-label": "\u5185\u8054\u56FE\u8868" });
  if (spec.type === "pie") vizPie(svg, spec, W, H);
  else vizCartesian(svg, spec, W, H);
  wrap.appendChild(svg);
  return wrap;
}
function vizCartesian(svg, spec, W, H) {
  const padL = 46;
  const padR = 14;
  const padT = 14;
  const padB = 34;
  const pw = W - padL - padR;
  const ph = H - padT - padB;
  const all = [];
  for (const s of spec.series) for (const v of s.values) all.push(v);
  let max = Math.max.apply(null, all.concat([0]));
  let min = Math.min.apply(null, all.concat([0]));
  if (max === min) max = min + 1;
  const head = (max - min) * 0.1;
  max += head;
  if (min < 0) min -= head;
  const yOf = (v) => padT + ph - (v - min) / (max - min) * ph;
  const base = yOf(0);
  for (let k = 0; k <= 4; k++) {
    const val = min + (max - min) * k / 4;
    const y = yOf(val);
    svg.appendChild(vizNode("line", { x1: padL, y1: y, x2: padL + pw, y2: y, class: "dsh-wb-viz-grid" }));
    svg.appendChild(vizNode("text", { x: padL - 8, y: y + 4, class: "dsh-wb-viz-axis", "text-anchor": "end" }, vizFmt(val)));
  }
  svg.appendChild(vizNode("line", { x1: padL, y1: base, x2: padL + pw, y2: base, class: "dsh-wb-viz-base" }));
  const n = spec.labels.length;
  const slot = pw / n;
  const every = Math.max(1, Math.ceil(n / 12));
  for (let i = 0; i < n; i++) {
    if (i % every !== 0) continue;
    const x = padL + slot * (i + 0.5);
    svg.appendChild(vizNode("text", { x, y: H - 10, class: "dsh-wb-viz-axis", "text-anchor": "middle" }, spec.labels[i]));
  }
  if (spec.type === "line") {
    spec.series.forEach((s, si) => {
      const pts = s.values.map((v, i) => padL + slot * (i + 0.5) + "," + yOf(v));
      svg.appendChild(vizNode("polyline", {
        points: pts.join(" "),
        fill: "none",
        stroke: "var(--wb-viz-c" + (si % 5 + 1) + ")",
        "stroke-width": 2,
        "stroke-linejoin": "round",
        "stroke-linecap": "round"
      }));
      s.values.forEach((v, i) => {
        svg.appendChild(vizNode("circle", {
          cx: padL + slot * (i + 0.5),
          cy: yOf(v),
          r: 2.5,
          fill: "var(--wb-viz-c" + (si % 5 + 1) + ")"
        }));
      });
    });
  } else {
    const m = spec.series.length;
    const bw = Math.max(2, Math.min(28, slot * 0.72 / m));
    spec.series.forEach((s, si) => {
      s.values.forEach((v, i) => {
        const x = padL + slot * (i + 0.5) - bw * m / 2 + si * bw;
        const y = yOf(v);
        svg.appendChild(vizNode("rect", {
          x,
          y: Math.min(y, base),
          width: Math.max(1, bw - 1),
          height: Math.max(1, Math.abs(base - y)),
          rx: 2,
          fill: "var(--wb-viz-c" + (si % 5 + 1) + ")"
        }));
      });
    });
  }
}
function vizPie(svg, spec, W, H) {
  const cx = W / 2;
  const cy = H / 2 - 6;
  const r = Math.min(W, H) / 2 - 34;
  const vals = spec.series[0].values;
  const total = vals.reduce((a, b) => a + Math.max(0, b), 0);
  if (total <= 0) return;
  let start = -Math.PI / 2;
  vals.forEach((v, i) => {
    const frac = Math.max(0, v) / total;
    if (frac <= 0) return;
    const end = start + frac * Math.PI * 2;
    const x1 = cx + r * Math.cos(start);
    const y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end);
    const y2 = cy + r * Math.sin(end);
    const large = frac > 0.5 ? 1 : 0;
    const d = "M " + cx + " " + cy + " L " + x1 + " " + y1 + " A " + r + " " + r + " 0 " + large + " 1 " + x2 + " " + y2 + " Z";
    svg.appendChild(vizNode("path", { d, fill: "var(--wb-viz-c" + (i % 5 + 1) + ")", stroke: "var(--wb-viz-pie-gap)", "stroke-width": 1.5 }));
    start = end;
  });
  start = -Math.PI / 2;
  vals.forEach((v) => {
    const frac = Math.max(0, v) / total;
    if (frac >= 0.06) {
      const mid = start + frac * Math.PI;
      const lx = cx + r * 0.62 * Math.cos(mid);
      const ly = cy + r * 0.62 * Math.sin(mid);
      svg.appendChild(vizNode("text", { x: lx, y: ly + 4, class: "dsh-wb-viz-pie-label", "text-anchor": "middle" }, Math.round(frac * 100) + "%"));
    }
    start += frac * Math.PI * 2;
  });
}

// src/client/table-tools.ts
var TT_KEY = "dsh-familiars:table-tools";
var ttListeners = /* @__PURE__ */ new Set();
var ttMap = /* @__PURE__ */ new Map();
var ttPending = /* @__PURE__ */ new Map();
var ttObserver = null;
var ttTimer = 0;
function ttEnabled() {
  try {
    return localStorage.getItem(TT_KEY) === "1";
  } catch {
    return false;
  }
}
function writeTableTools(on) {
  try {
    localStorage.setItem(TT_KEY, on ? "1" : "0");
  } catch {
  }
  applyTableToolsGate();
  for (const fn of ttListeners) {
    try {
      fn();
    } catch {
    }
  }
}
function applyTableToolsGate() {
  const on = petsEnabled() && ttEnabled();
  document.documentElement.setAttribute("data-dsh-wb-tabletools", on ? "on" : "off");
  if (!on) ttDeactivate();
  else ttSchedule();
}
registerGate(applyTableToolsGate);
function ttSchedule() {
  if (ttTimer !== 0) return;
  ttTimer = setTimeout(() => {
    ttTimer = 0;
    ttScan();
  }, 180);
}
function ttParts(table) {
  const headRow = table.tHead && table.tHead.rows[0] || table.rows[0];
  if (!headRow || headRow.cells.length === 0) return null;
  const dataRows = [];
  for (const tr of table.rows) if (tr !== headRow) dataRows.push(tr);
  if (dataRows.length === 0) return null;
  return {
    headCells: Array.from(headRow.cells),
    rows: dataRows,
    bodyParent: dataRows[0].parentElement
  };
}
function ttRemoveOne(table, rec) {
  if (rec.bar.parentNode !== null) rec.bar.remove();
  for (const row of rec.rows) {
    row.style.display = "";
    if (rec.bodyParent !== null) rec.bodyParent.appendChild(row);
  }
  rec.headCells.forEach((c) => c.classList.remove("dsh-wb-tt-sortable", "dsh-wb-tt-asc", "dsh-wb-tt-desc"));
  table.removeAttribute("data-dsh-wb-tt-owned");
}
function ttDeactivate() {
  for (const [table, rec] of ttMap) ttRemoveOne(table, rec);
  ttMap.clear();
  ttPending.clear();
}
function ttPreserveScroll(mutate) {
  const scrollers = Array.from(document.querySelectorAll("[data-conversation-scroll]"));
  const tops = scrollers.map((el) => el.scrollTop);
  mutate();
  scrollers.forEach((el, i) => {
    if (el.isConnected) el.scrollTop = tops[i];
  });
}
function ttSignature(table) {
  let s = String(table.rows.length);
  for (const row of table.rows) s += "|" + String(row.textContent || "");
  return s;
}
function ttSweepAdjacentBars(table) {
  let prev = table.previousElementSibling;
  while (prev !== null && prev.classList !== void 0 && prev.classList.contains("dsh-wb-tt-bar")) {
    const up = prev.previousElementSibling;
    prev.remove();
    prev = up;
  }
}
function ttSweepOrphans() {
  for (const bar of Array.from(document.querySelectorAll(".dsh-wb-tt-bar"))) {
    const next = bar.nextElementSibling;
    if (next === null || next.tagName !== "TABLE" || next.getAttribute("data-dsh-wb-viz-owned") === "1") bar.remove();
  }
}
function ttScan() {
  if (document.documentElement.getAttribute("data-dsh-wb-tabletools") !== "on") return;
  ttPreserveScroll(() => ttSweepOrphans());
  const live = /* @__PURE__ */ new Set();
  for (const table of document.querySelectorAll("table")) {
    if (!vizInMessage(table)) continue;
    if (table.closest(".dsh-wb-viz") !== null) continue;
    if (table.getAttribute("data-dsh-wb-viz-owned") === "1") continue;
    live.add(table);
    const parts = ttParts(table);
    if (parts === null) continue;
    const sig = ttSignature(table);
    if (ttPending.get(table) !== sig) {
      ttPending.set(table, sig);
      continue;
    }
    ttPending.delete(table);
    const existing = ttMap.get(table);
    if (existing !== void 0 && table.previousElementSibling === existing.bar) continue;
    ttPreserveScroll(() => {
      ttSweepAdjacentBars(table);
      if (existing !== void 0) ttRemoveOne(table, existing);
      ttMap.set(table, ttBuild(table, parts));
    });
  }
  for (const [table, rec] of ttMap) {
    if (live.has(table)) continue;
    ttPending.delete(table);
    ttPreserveScroll(() => ttRemoveOne(table, rec));
    ttMap.delete(table);
  }
  for (const table of ttPending.keys()) if (!live.has(table)) ttPending.delete(table);
  if (ttPending.size > 0) ttSchedule();
}
function ttBuild(table, parts) {
  const rec = {
    bar: null,
    input: null,
    countEl: null,
    headCells: parts.headCells,
    rows: parts.rows.slice(),
    bodyParent: parts.bodyParent,
    sortCol: -1,
    sortDir: 1
  };
  const bar = document.createElement("div");
  bar.className = "dsh-wb-tt-bar";
  const input = document.createElement("input");
  input.className = "dsh-wb-tt-input";
  input.type = "text";
  input.placeholder = "\u7B5B\u9009\u884C\u2026";
  input.spellcheck = false;
  const count = document.createElement("span");
  count.className = "dsh-wb-tt-count";
  count.textContent = rec.rows.length + " \u884C";
  const exportBtn = document.createElement("button");
  exportBtn.type = "button";
  exportBtn.className = "dsh-wb-tt-btn";
  exportBtn.textContent = "\u5BFC\u51FA CSV";
  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "dsh-wb-tt-btn";
  resetBtn.textContent = "\u91CD\u7F6E";
  bar.append(input, count, exportBtn, resetBtn);
  rec.bar = bar;
  rec.input = input;
  rec.countEl = count;
  let filterTimer = 0;
  input.addEventListener("input", () => {
    if (filterTimer !== 0) clearTimeout(filterTimer);
    filterTimer = setTimeout(() => {
      filterTimer = 0;
      ttApplyFilter(rec, input.value);
    }, 120);
  });
  exportBtn.addEventListener("click", () => ttExportCsv(rec));
  resetBtn.addEventListener("click", () => ttReset(rec));
  rec.headCells.forEach((cell, idx) => {
    cell.classList.add("dsh-wb-tt-sortable");
    cell.title = "\u70B9\u51FB\u6392\u5E8F";
    cell.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      ttSort(rec, idx);
    });
  });
  table.setAttribute("data-dsh-wb-tt-owned", "1");
  table.insertAdjacentElement("beforebegin", bar);
  return rec;
}
function ttApplyFilter(rec, query) {
  const q = String(query).trim().toLowerCase();
  let shown = 0;
  for (const row of rec.rows) {
    const hit = q === "" || String(row.textContent || "").toLowerCase().indexOf(q) >= 0;
    row.style.display = hit ? "" : "none";
    if (hit) shown++;
  }
  rec.countEl.textContent = q === "" ? rec.rows.length + " \u884C" : shown + "/" + rec.rows.length + " \u884C";
}
function ttSort(rec, col) {
  if (rec.sortCol === col) rec.sortDir = -rec.sortDir;
  else {
    rec.sortCol = col;
    rec.sortDir = 1;
  }
  const numeric = rec.rows.every((r) => {
    const t = String(r.cells[col]?.textContent ?? "").trim().replace(/[,%]/g, "");
    return t === "" || Number.isFinite(Number(t));
  });
  const cellText = (r) => String(r.cells[col]?.textContent ?? "").trim();
  const sorted = rec.rows.slice().sort((a, b) => {
    const at = cellText(a);
    const bt = cellText(b);
    let cmp;
    if (numeric) cmp = Number(at.replace(/[,%]/g, "")) - Number(bt.replace(/[,%]/g, ""));
    else cmp = at.localeCompare(bt, "zh-CN");
    return rec.sortDir === 1 ? cmp : -cmp;
  });
  if (rec.bodyParent !== null) for (const row of sorted) rec.bodyParent.appendChild(row);
  rec.headCells.forEach((cell, idx) => {
    cell.classList.toggle("dsh-wb-tt-asc", idx === col && rec.sortDir === 1);
    cell.classList.toggle("dsh-wb-tt-desc", idx === col && rec.sortDir === -1);
  });
  if (rec.input !== null) ttApplyFilter(rec, rec.input.value);
}
function ttReset(rec) {
  rec.sortCol = -1;
  rec.sortDir = 1;
  rec.headCells.forEach((c) => c.classList.remove("dsh-wb-tt-asc", "dsh-wb-tt-desc"));
  if (rec.bodyParent !== null) for (const row of rec.rows) rec.bodyParent.appendChild(row);
  if (rec.input !== null) rec.input.value = "";
  ttApplyFilter(rec, "");
}
function ttExportCsv(rec) {
  const esc = (s) => {
    const t = String(s ?? "");
    return /[",\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
  };
  const lines = [rec.headCells.map((c) => esc(c.textContent)).join(",")];
  for (const row of rec.rows) {
    if (row.style.display === "none") continue;
    lines.push(Array.from(row.cells).map((c) => esc(c.textContent)).join(","));
  }
  const csv = "\uFEFF" + lines.join("\r\n");
  try {
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "table-" + Date.now() + ".csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  } catch {
  }
}
function installTableToolsObserver() {
  if (typeof MutationObserver === "function") {
    ttObserver = new MutationObserver(() => ttSchedule());
    ttObserver.observe(document.body, { childList: true, subtree: true });
  }
  ttSchedule();
  return () => {
    if (ttObserver !== null) {
      ttObserver.disconnect();
      ttObserver = null;
    }
    if (ttTimer !== 0) {
      clearTimeout(ttTimer);
      ttTimer = 0;
    }
    ttDeactivate();
  };
}

// src/client/pet-care.ts
var PET_CARE_KEY = "dsh-familiars:pet-care";
var PET_CHAT_KEY = "dsh-familiars:pet-chat";
var PET_DRINK_KEY = "dsh-familiars:pet-drink";
var PET_CARE_API = "/dsh-familiars/care/state";
function petCareEnabled() {
  try {
    return localStorage.getItem(PET_CARE_KEY) !== "0";
  } catch {
    return true;
  }
}
function petChatEnabled() {
  try {
    return localStorage.getItem(PET_CHAT_KEY) === "1";
  } catch {
    return false;
  }
}
function petDrinkEnabled() {
  try {
    return localStorage.getItem(PET_DRINK_KEY) !== "0";
  } catch {
    return true;
  }
}
function pushPetCareSettings() {
  fetch(PET_CARE_API, {
    method: "PUT",
    headers: { "x-dsh-workbuddy": "dsh", "content-type": "application/json" },
    body: JSON.stringify({ settings: { enabled: petCareEnabled(), chat: petChatEnabled(), drink: petDrinkEnabled() } }),
    cache: "no-store"
  }).catch(() => {
  });
}
function writePetCareEnabled(on) {
  try {
    localStorage.setItem(PET_CARE_KEY, on ? "1" : "0");
  } catch {
  }
  pushPetCareSettings();
}
function writePetChatEnabled(on) {
  try {
    localStorage.setItem(PET_CHAT_KEY, on ? "1" : "0");
  } catch {
  }
  pushPetCareSettings();
}
function writePetDrinkEnabled(on) {
  try {
    localStorage.setItem(PET_DRINK_KEY, on ? "1" : "0");
  } catch {
  }
  pushPetCareSettings();
}
function installPetCareSync() {
  pushPetCareSettings();
}

// src/client/balance.ts
var BASE = "/dsh-familiars/balance";
var HEADERS = { "x-dsh-workbuddy": "dsh" };
var KEY = "dsh-familiars:balance-auto";
function balanceAutoEnabled() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}
function writeBalanceAuto(enabled) {
  try {
    localStorage.setItem(KEY, enabled ? "on" : "off");
  } catch {
  }
}
async function refreshBalance() {
  const response = await fetch(`${BASE}/refresh`, { method: "POST", headers: HEADERS, cache: "no-store" });
  const value = await response.json().catch(() => null);
  if (!response.ok) throw new Error(typeof value?.error === "string" ? value.error : "\u5B98\u65B9\u4F59\u989D\u67E5\u8BE2\u5931\u8D25");
  return value;
}
function installBalanceSync() {
  let stopped = false;
  let queued = false;
  let last = "";
  const push = async () => {
    if (queued || stopped) return;
    queued = true;
    try {
      const enabled = balanceAutoEnabled();
      if (last === "" || enabled !== (last === "on")) {
        await fetch(`${BASE}/settings`, {
          method: "PUT",
          headers: { ...HEADERS, "content-type": "application/json" },
          body: JSON.stringify({ enabled }),
          cache: "no-store"
        }).catch(() => {
        });
        last = enabled ? "on" : "off";
      }
    } finally {
      queued = false;
    }
  };
  void push();
  const timer = setInterval(() => {
    void push();
  }, 1500);
  return () => {
    stopped = true;
    clearInterval(timer);
  };
}
function balanceDifference(before, after) {
  for (const next of after) {
    const previous = before.find((item) => item.currency === next.currency);
    if (!previous) continue;
    const amount = (Number(previous.total) - Number(next.total)) * 1e6 / 1e6;
    if (Number.isFinite(amount) && amount > 0) return { currency: next.currency, amount: (Math.round(amount * 1e6) / 1e6).toFixed(6).replace(/0+$/, "").replace(/\.$/, "") };
  }
  return null;
}
function displayBalance(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount.toFixed(2) : value;
}
function balanceLines(state, tokens, cost) {
  const lines = [`\u672C\u8F6E ${tokens.toLocaleString("en-US")} tok`];
  for (const wallet of state.wallets) lines.push(`${wallet.currency} ${displayBalance(wallet.total)}`);
  if (cost !== null) lines.push(`\u672C\u6B21\u6263\u8D39 ${cost.currency} ${cost.amount}`);
  return lines;
}

// src/client/settings.ts
var FAMILIARS_META_API = "/dsh-familiars/meta/state";
var RESTART_ENTRY_API = "/dsh-familiars/restart";
var DSML_GUARD_API = "/dsh-familiars/dsml";
var FAMILIARS_REPO_URL = "https://github.com/elegant01/dsh-workbuddy-theme";
function makeSection(React2) {
  const h = React2.createElement;
  function Row(props) {
    return h(
      "div",
      { className: "dsh-wb-row" },
      h(
        "div",
        { className: "dsh-wb-row-main" },
        h("div", { className: "dsh-wb-row-label" }, props.label),
        props.desc ? h("div", { className: "dsh-wb-row-desc" }, props.desc) : null
      ),
      props.control ?? null
    );
  }
  function Segmented(props) {
    return h(
      "div",
      { className: "dsh-wb-segmented" },
      props.options.map((o) => h("button", {
        key: o.id,
        type: "button",
        "aria-pressed": props.value === o.id ? "true" : "false",
        disabled: o.disabled === true,
        onClick: () => {
          if (o.disabled !== true) props.onChange(o.id);
        }
      }, o.label))
    );
  }
  function findCatalogModel(catalog, value) {
    if (!catalog || !Array.isArray(catalog.providers) || typeof value !== "string") return null;
    const slash = value.indexOf("/");
    if (slash <= 0) return null;
    const providerId = value.slice(0, slash);
    const modelId = value.slice(slash + 1);
    for (const group of catalog.providers) {
      if (group.id !== providerId || !Array.isArray(group.models)) continue;
      for (const model of group.models) {
        if (model.id === modelId) return { providerId, modelId, name: model.name };
      }
    }
    return null;
  }
  function ModelPicker(props) {
    const [open, setOpen] = React2.useState(false);
    const rootRef = React2.useRef(null);
    React2.useEffect(() => {
      if (!open) return void 0;
      const onDocDown = (event) => {
        if (rootRef.current !== null && !rootRef.current.contains(event.target)) setOpen(false);
      };
      document.addEventListener("mousedown", onDocDown);
      return () => document.removeEventListener("mousedown", onDocDown);
    }, [open]);
    const catalog = props.catalog;
    const groups = catalog && Array.isArray(catalog.providers) ? catalog.providers : [];
    let display = findCatalogModel(catalog, props.value);
    if (display === null && props.value === "" && props.emptyLabel === void 0 && catalog && catalog.default) {
      display = findCatalogModel(catalog, catalog.default.provider + "/" + catalog.default.model);
    }
    const triggerName = h("span", {
      className: "dsh-wb-modelpick-name" + (display === null ? " is-empty" : ""),
      ...display === null ? {} : { "data-model-id": display.modelId, "data-provider-id": display.providerId }
    }, display !== null ? display.name : props.value === "" && props.emptyLabel !== void 0 ? props.emptyLabel : "\u8BF7\u9009\u62E9\u6A21\u578B");
    const emptyItem = props.emptyLabel === void 0 ? null : h(
      "button",
      {
        key: "follow-default",
        type: "button",
        role: "menuitemradio",
        "aria-checked": props.value === "" ? "true" : "false",
        className: "dsh-wb-modelpick-item" + (props.value === "" ? " is-on" : ""),
        onClick: () => {
          props.onChange("");
          setOpen(false);
        }
      },
      h("span", null, props.emptyLabel),
      props.value === "" ? h("span", { className: "dsh-wb-modelpick-check", "aria-hidden": "true" }, "\u2713") : null
    );
    return h(
      "div",
      { className: "dsh-wb-modelpick", ref: rootRef },
      h(
        "button",
        {
          type: "button",
          className: "dsh-wb-modelpick-trigger",
          "aria-haspopup": "menu",
          "aria-expanded": open ? "true" : "false",
          disabled: props.disabled === true,
          onClick: () => setOpen((value) => !value)
        },
        triggerName,
        h("span", { className: "dsh-wb-modelpick-caret", "aria-hidden": "true" }, "\u25BE")
      ),
      open ? h(
        "div",
        { className: "dsh-wb-modelpick-menu", role: "menu" },
        groups.length === 0 && emptyItem === null ? h("div", { className: "dsh-wb-modelpick-empty" }, "\u6A21\u578B\u5217\u8868\u4E0D\u53EF\u7528\uFF08\u9700\u91CD\u542F DSH \u540E\u53EF\u7528\uFF09") : [emptyItem, ...groups.map((group) => h(
          "div",
          { key: group.id, className: "dsh-wb-modelpick-group" },
          h("div", { className: "dsh-wb-modelpick-group-title" }, group.name),
          group.models.map((model) => {
            const value = group.id + "/" + model.id;
            const selected = value === props.value;
            return h(
              "button",
              {
                key: value,
                type: "button",
                role: "menuitemradio",
                "aria-checked": selected ? "true" : "false",
                className: "dsh-wb-modelpick-item" + (selected ? " is-on" : ""),
                onClick: () => {
                  props.onChange(value);
                  setOpen(false);
                }
              },
              h("span", { "data-model-id": model.id, "data-provider-id": group.id }, model.name),
              selected ? h("span", { className: "dsh-wb-modelpick-check", "aria-hidden": "true" }, "\u2713") : null
            );
          })
        ))]
      ) : null
    );
  }
  function PetScaleSlider(props) {
    return h(
      "div",
      { className: "dsh-wb-pet-scale" },
      h("input", {
        type: "range",
        min: "75",
        max: "150",
        step: "5",
        value: String(props.value),
        "aria-label": "\u5BA0\u7269\u5927\u5C0F",
        onChange: (event) => props.onChange(Number(event.target.value))
      }),
      h("span", { className: "dsh-wb-pet-scale-num" }, props.value + "%")
    );
  }
  function PlayPetsSection() {
    const [master, setMaster] = React2.useState(petsEnabled);
    const [settingsTab, setSettingsTab] = React2.useState("pets");
    const [turnModel, setTurnModel] = React2.useState(turnModelEnabled);
    const [overview, setOverview] = React2.useState(overviewEnabled);
    const [viz, setViz] = React2.useState(vizEnabled);
    const [vizCopied, setVizCopied] = React2.useState(false);
    const [ttOn, setTtOn] = React2.useState(ttEnabled);
    const [enhanceOn, setEnhanceOn] = React2.useState(enhanceEnabled);
    const [enhanceModel, setEnhanceModelState] = React2.useState(enhanceModelChoice);
    const [enhanceStyle, setEnhanceStyleState] = React2.useState(enhanceStyleChoice);
    const [buddyPanel, setBuddyPanelState] = React2.useState(buddyPanelEnabled);
    const [buddyNotify, setBuddyNotifyState] = React2.useState(buddyNotifyEnabled);
    const [buddySelect, setBuddySelectState] = React2.useState(buddySelectEnabled);
    const [buddyUA, setBuddyUAState] = React2.useState(buddyUserActionEnabled);
    const [catalog, setCatalog] = React2.useState(null);
    const [pets, setPets] = React2.useState([]);
    const [builtinMap, setBuiltinMap] = React2.useState({});
    const [petOn, setPetOn] = React2.useState(petEnabled);
    const [perchAlways, setPerchAlways] = React2.useState(perchAlwaysEnabled);
    const [petWindowOn, setPetWindowOn] = React2.useState(petWindowEnabled);
    const [petThinking, setPetThinking] = React2.useState(petThinkingEnabled);
    const [petCare, setPetCare] = React2.useState(petCareEnabled);
    const [petChat, setPetChat] = React2.useState(petChatEnabled);
    const [petDrink, setPetDrink] = React2.useState(petDrinkEnabled);
    const [balanceAuto, setBalanceAuto] = React2.useState(balanceAutoEnabled);
    const [petWinError, setPetWinError] = React2.useState(petWindowErrorText);
    const [restartEntry, setRestartEntry] = React2.useState("off");
    const [restartEntryBusy, setRestartEntryBusy] = React2.useState(false);
    const [restartEntryStatus, setRestartEntryStatus] = React2.useState("");
    const [dsmlGuard, setDsmlGuard] = React2.useState("on");
    const [dsmlGuardBusy, setDsmlGuardBusy] = React2.useState(false);
    const [dsmlGuardStatus, setDsmlGuardStatus] = React2.useState("");
    const [petWinScale, setPetWinScale] = React2.useState(100);
    const [meta, setMeta] = React2.useState(null);
    const scaleBusy = React2.useRef(0);
    React2.useEffect(() => {
      let live = true;
      jsonOrNull(FAMILIARS_META_API).then((raw) => {
        const info = raw;
        if (!live || info === null || typeof info.version !== "string" || info.version === "") return;
        setMeta(info);
      });
      return () => {
        live = false;
      };
    }, []);
    React2.useEffect(() => {
      let live = true;
      jsonOrNull(RESTART_ENTRY_API).then((raw) => {
        const state = raw;
        if (!live || !state) return;
        if (state.pending) {
          setRestartEntry(state.pending.action === "install" ? "on" : "off");
          setRestartEntryStatus(state.pending.action === "install" ? "\u5DF2\u5B89\u6392\u542F\u7528\uFF0C\u91CD\u542F DSH \u540E\u751F\u6548\u3002" : "\u5DF2\u5B89\u6392\u5173\u95ED\uFF0C\u9000\u51FA\u5E76\u91CD\u542F DSH \u540E\u8FD8\u539F\u3002");
        } else if (state.patched === true || state.patched === false) {
          setRestartEntry(state.patched ? "on" : "off");
        } else if (state.statusError) {
          setRestartEntryStatus("\u72B6\u6001\u8BFB\u53D6\u5931\u8D25\uFF1A" + state.statusError);
        }
      });
      return () => {
        live = false;
      };
    }, []);
    React2.useEffect(() => {
      let live = true;
      enhanceCatalog().then((info) => {
        if (live) setCatalog(info ?? false);
      });
      return () => {
        live = false;
      };
    }, []);
    React2.useEffect(() => {
      let live = true;
      jsonOrNull(DSML_GUARD_API).then((raw) => {
        const state = raw;
        if (!live || !state || typeof state.enabled !== "boolean") return;
        setDsmlGuard(state.enabled ? "on" : "off");
      });
      return () => {
        live = false;
      };
    }, []);
    async function toggleDsmlGuard(id) {
      if (dsmlGuardBusy) return;
      setDsmlGuardBusy(true);
      setDsmlGuardStatus("");
      try {
        const response = await fetch(DSML_GUARD_API, {
          method: "POST",
          headers: { "x-dsh-workbuddy": "dsh", "content-type": "application/json" },
          body: JSON.stringify({ enabled: id === "on" }),
          cache: "no-store"
        });
        const result = await response.json().catch(() => null);
        if (!response.ok || typeof result?.enabled !== "boolean") throw new Error("\u4FDD\u5B58\u5931\u8D25\uFF0C\u5F00\u5173\u72B6\u6001\u672A\u53D8\u3002");
        setDsmlGuard(result.enabled ? "on" : "off");
      } catch (error) {
        setDsmlGuardStatus(error instanceof Error ? error.message : "\u4FDD\u5B58\u5931\u8D25\u3002");
        const state = await jsonOrNull(DSML_GUARD_API);
        if (state && typeof state.enabled === "boolean") setDsmlGuard(state.enabled ? "on" : "off");
      } finally {
        setDsmlGuardBusy(false);
      }
    }
    React2.useEffect(() => {
      let live = true;
      const load = () => {
        petInfo().then((info) => {
          if (live) setPets(info === null ? [] : info.pets);
        });
      };
      load();
      petListeners.add(load);
      return () => {
        live = false;
        petListeners.delete(load);
      };
    }, []);
    React2.useEffect(() => {
      let live = true;
      let timer = null;
      const wasDownloading = /* @__PURE__ */ new Set();
      const pull = () => {
        fetch("/dsh-familiars/pet/builtin", { headers: { "x-dsh-workbuddy": "dsh" }, cache: "no-store" }).then((r) => r.ok ? r.json() : null).then((info) => {
          if (!live || info === null || !Array.isArray(info.pets)) return;
          const map = {};
          let busy = false;
          for (const p of info.pets) {
            map[p.id] = p;
            if (p.state !== null && p.state?.status === "downloading") {
              busy = true;
              wasDownloading.add(p.id);
            } else if (p.downloaded === true && wasDownloading.delete(p.id)) {
              refreshPets();
            }
          }
          setBuiltinMap(map);
          if (live && busy) timer = setTimeout(pull, 2e3);
        }).catch(() => {
          if (live) timer = setTimeout(pull, 8e3);
        });
      };
      pull();
      return () => {
        live = false;
        if (timer !== null) clearTimeout(timer);
      };
    }, []);
    function downloadBuiltinPet(id) {
      const entry = builtinMap[id];
      if (entry?.state?.status === "downloading") return;
      fetch("/dsh-familiars/pet/builtin/download", {
        method: "POST",
        headers: { "x-dsh-workbuddy": "dsh", "content-type": "application/json" },
        body: JSON.stringify({ id })
      }).then(() => {
        setBuiltinMap((m) => ({ ...m, [id]: { ...m[id] ?? { id }, state: { status: "downloading", done: 0, total: 0 } } }));
      }).catch(() => {
      });
    }
    function renderBuiltinRow(item) {
      const entry = builtinMap[item.id];
      const st = entry?.state ?? null;
      const busy = st?.status === "downloading";
      const label = busy ? st.total > 0 ? `\u4E0B\u8F7D\u4E2D ${st.done}/${st.total}` : "\u4E0B\u8F7D\u4E2D\u2026" : st?.status === "error" ? "\u4E0B\u8F7D\u5931\u8D25 \xB7 \u70B9\u51FB\u91CD\u8BD5" : "\u5185\u7F6E \xB7 \u70B9\u51FB\u4E0B\u8F7D";
      return h(
        "div",
        {
          key: item.id,
          className: "dsh-wb-pet-gridrow is-builtin",
          onMouseEnter: hidePetPreview
        },
        h("span", { className: "dsh-wb-pet-thumb is-empty" }),
        h("span", { className: "dsh-wb-pet-name", title: item.name || item.id }, item.name || item.id),
        h("button", {
          type: "button",
          className: "dsh-wb-pet-dlbtn" + (busy ? " is-busy" : ""),
          title: "\u5185\u7F6E\u52A8\u4F5C\u5305\uFF0C\u7EA6 20MB\uFF0C\u70B9\u51FB\u4E0B\u8F7D",
          onClick: () => downloadBuiltinPet(item.id)
        }, label)
      );
    }
    const [petPreview, setPetPreview] = React2.useState(null);
    const petPreviewTimer = React2.useRef(null);
    function showPetPreview(item, event) {
      if (item.builtin === true || typeof item.url !== "string" || item.url === "") return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (petPreviewTimer.current !== null) clearTimeout(petPreviewTimer.current);
      petPreviewTimer.current = setTimeout(() => {
        petPreviewTimer.current = null;
        const width = 164;
        const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 12));
        const pos = rect.top > 240 ? { bottom: window.innerHeight - rect.top + 8 } : { top: rect.bottom + 8 };
        setPetPreview({ pet: item, left, ...pos });
      }, 250);
    }
    function hidePetPreview() {
      if (petPreviewTimer.current !== null) {
        clearTimeout(petPreviewTimer.current);
        petPreviewTimer.current = null;
      }
      setPetPreview(null);
    }
    function PetPreviewCard(props) {
      const p = props.pet;
      const spriteRef = React2.useRef(null);
      const frame = p.frame;
      const idle = p.actions?.idle;
      const isV3 = Number(p.version) >= 3 && frame !== void 0 && idle !== void 0;
      React2.useEffect(() => {
        if (!isV3 || frame === void 0 || idle === void 0) return void 0;
        const el = spriteRef.current;
        if (el === null) return void 0;
        const width = 140;
        const cols = Number(p.cols) || 8;
        const rows = Math.ceil(idle.frames / cols);
        const cellH2 = width * frame.h / frame.w;
        el.style.backgroundImage = 'url("' + p.url + "/" + idle.file + '")';
        el.style.backgroundSize = width * cols + "px " + cellH2 * rows + "px";
        let i = 0;
        const timer = setInterval(() => {
          el.style.backgroundPosition = -(i % cols) * width + "px " + -Math.floor(i / cols) * cellH2 + "px";
          i = (i + 1) % idle.frames;
        }, Math.max(30, Math.round(1e3 / (Number(p.fps) || 12))));
        return () => clearInterval(timer);
      }, [p, isV3, frame, idle]);
      const cellH = isV3 && frame !== void 0 ? 140 * frame.h / frame.w : 140 * 208 / 192;
      const pos = { left: props.left + "px" };
      if (props.top !== void 0) pos.top = props.top + "px";
      else pos.bottom = props.bottom + "px";
      return h(
        "div",
        { className: "dsh-wb-pet-preview", style: pos },
        h("div", {
          className: "dsh-wb-pet-preview-sprite" + (isV3 ? "" : " is-atlas"),
          ref: spriteRef,
          style: isV3 ? { height: cellH.toFixed(2) + "px" } : { ...petFrameStyle(p, 140), height: cellH.toFixed(2) + "px" }
        }),
        h("div", { className: "dsh-wb-pet-preview-name" }, p.name || p.id)
      );
    }
    const pet = selectedPet(pets.length === 0 ? null : { pets });
    const deskPet = deskSelectedPet(pets.length === 0 ? null : { pets });
    function pickPet(id) {
      if (pet !== null && pet.id === id) return;
      try {
        localStorage.setItem(PET_ID_KEY, id);
      } catch {
      }
      refreshPets();
      if (deskPetId() === "") void petWindowRequest("pet", { pet: id });
      eggsOnPetSelect(id);
    }
    function toggleDeskPet(id) {
      if (deskPetId() === id) {
        writeDeskPetId("");
        if (pet !== null) void petWindowRequest("pet", { pet: pet.id });
      } else {
        writeDeskPetId(id);
        void petWindowRequest("pet", { pet: id });
      }
      refreshPets();
    }
    function openPetDir(event) {
      const btn = event.currentTarget;
      fetch("/dsh-familiars/pet/open-dir", { method: "POST", headers: { "x-dsh-workbuddy": "dsh" } }).then((r) => r.json()).then((info) => {
        if (info === null || info.ok !== true) throw new Error(info?.error ?? "\u6253\u5F00\u5931\u8D25");
        btn.textContent = "\u5DF2\u6253\u5F00";
      }).catch(() => {
        btn.textContent = "\u6253\u5F00\u5931\u8D25";
      }).finally(() => {
        setTimeout(() => {
          btn.textContent = "\u6253\u5F00\u5BA0\u7269\u76EE\u5F55";
        }, 1600);
      });
    }
    async function toggleRestartEntry(id) {
      if (restartEntryBusy) return;
      setRestartEntryBusy(true);
      setRestartEntryStatus("");
      try {
        const action = id === "on" ? "install" : "uninstall";
        const response = await fetch(`${RESTART_ENTRY_API}/${action}`, {
          method: "POST",
          headers: { "x-dsh-workbuddy": "dsh" },
          cache: "no-store"
        });
        const result = await response.json();
        if (!response.ok || result?.ok !== true) {
          const messages = {
            "unsupported-platform": "\u5F53\u524D\u5E73\u53F0\u6682\u4E0D\u652F\u6301\u3002",
            "backup-missing": "\u627E\u4E0D\u5230\u539F\u59CB\u5907\u4EFD\uFF0C\u65E0\u6CD5\u5173\u95ED\u3002",
            "spawn-failed": "\u540E\u53F0\u4EFB\u52A1\u542F\u52A8\u5931\u8D25\uFF0C\u672A\u5B89\u6392\u3002"
          };
          const code = typeof result?.code === "string" ? result.code : "";
          throw new Error(messages[code] ?? "\u64CD\u4F5C\u5931\u8D25\uFF0C\u5BBF\u4E3B\u6587\u4EF6\u672A\u4FEE\u6539\u3002");
        }
        setRestartEntry(id);
        if (result.applied) {
          setRestartEntryStatus(id === "on" ? "\u5DF2\u542F\u7528\uFF1A\u4E0B\u6B21\u91CD\u542F DSH \u540E\uFF0C\u5E94\u7528\u83DC\u5355\u548C\u7CFB\u7EDF\u6258\u76D8\u4F1A\u663E\u793A\u91CD\u542F\u9879\u3002" : "\u5DF2\u5173\u95ED\uFF1A\u4E0B\u6B21\u91CD\u542F DSH \u540E\u6062\u590D\u5BBF\u4E3B\u539F\u59CB\u83DC\u5355\u3002");
        } else if (result.already) {
          setRestartEntryStatus(id === "on" ? "\u91CD\u542F\u5165\u53E3\u5DF2\u662F\u542F\u7528\u72B6\u6001\u3002" : "\u91CD\u542F\u5165\u53E3\u5DF2\u662F\u5173\u95ED\u72B6\u6001\u3002");
        } else {
          setRestartEntryStatus(id === "on" ? "\u5BBF\u4E3B\u6587\u4EF6\u6682\u65F6\u88AB\u5360\u7528\uFF0C\u5DF2\u5B89\u6392\u542F\u7528\uFF1A\u5B8C\u5168\u9000\u51FA DSH \u65F6\u81EA\u52A8\u5B8C\u6210\uFF0C\u4E0B\u6B21\u542F\u52A8\u751F\u6548\u3002" : "\u5BBF\u4E3B\u6587\u4EF6\u6682\u65F6\u88AB\u5360\u7528\uFF0C\u5DF2\u5B89\u6392\u5173\u95ED\uFF1A\u5B8C\u5168\u9000\u51FA DSH \u65F6\u81EA\u52A8\u8FD8\u539F\uFF0C\u4E0B\u6B21\u542F\u52A8\u751F\u6548\u3002");
        }
      } catch (error) {
        setRestartEntryStatus(error instanceof Error ? error.message : "\u64CD\u4F5C\u5931\u8D25\u3002");
        const state = await jsonOrNull(RESTART_ENTRY_API);
        if (state) setRestartEntry(state.pending ? state.pending.action === "install" ? "on" : "off" : state.patched ? "on" : "off");
      } finally {
        setRestartEntryBusy(false);
      }
    }
    React2.useEffect(() => {
      const fn = () => {
        setPetWindowOn(petWindowEnabled());
        setPetWinError(petWindowErrorText);
        setPetOn(petEnabled());
        setPerchAlways(perchAlwaysEnabled());
      };
      gateListeners.add(fn);
      return () => {
        gateListeners.delete(fn);
      };
    }, []);
    React2.useEffect(() => {
      if (!petWindowOn) return void 0;
      let live = true;
      const pull = () => {
        fetch(`${PET_WINDOW_API}/state`, { headers: { "x-dsh-workbuddy": "dsh" }, cache: "no-store" }).then((response) => response.ok ? response.json() : null).then((state) => {
          if (!live || state === null || typeof state.scale !== "number") return;
          if (Date.now() < scaleBusy.current) return;
          setPetWinScale(Math.round(state.scale * 100));
        }).catch(() => {
        });
      };
      pull();
      const timer = setInterval(pull, 1500);
      return () => {
        live = false;
        clearInterval(timer);
      };
    }, [petWindowOn]);
    const SETTINGS_TABS = [
      { id: "pets", label: "\u5BA0\u7269" },
      { id: "conversation", label: "\u5BF9\u8BDD" },
      { id: "content", label: "\u5185\u5BB9" },
      { id: "enhance", label: "\u589E\u5F3A" },
      { id: "system", label: "\u7CFB\u7EDF" }
    ];
    function onSettingsTabKeyDown(event, index) {
      let next = -1;
      if (event.key === "ArrowRight") next = (index + 1) % SETTINGS_TABS.length;
      else if (event.key === "ArrowLeft") next = (index + SETTINGS_TABS.length - 1) % SETTINGS_TABS.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = SETTINGS_TABS.length - 1;
      if (next < 0) return;
      event.preventDefault();
      const id = SETTINGS_TABS[next].id;
      setSettingsTab(id);
      document.getElementById("dsh-familiars-settings-tab-" + id)?.focus();
    }
    const settingsPage = (id, ...children) => h("div", {
      key: id,
      id: "dsh-familiars-settings-panel-" + id,
      className: "dsh-wb-settings-page",
      role: "tabpanel",
      "aria-labelledby": "dsh-familiars-settings-tab-" + id,
      hidden: settingsTab !== id
    }, ...children);
    return h(
      "div",
      { className: "dsh-wb-panel" },
      meta !== null ? h(
        "div",
        { className: "dsh-wb-meta-bar" },
        h(
          "div",
          { className: "dsh-wb-footer-meta" },
          h("span", { className: "dsh-wb-footer-name" }, "Buddy \u966A\u4F34\u7CBE\u7075"),
          meta.version !== "" ? h("span", { className: "dsh-wb-footer-version" }, "v" + meta.version) : null
        ),
        h(
          "div",
          { className: "dsh-wb-footer-actions" },
          h(
            "a",
            {
              className: "dsh-wb-github",
              href: meta.repo !== "" ? meta.repo : FAMILIARS_REPO_URL,
              target: "_blank",
              rel: "noreferrer noopener",
              title: "\u6253\u5F00\u9879\u76EE\u5730\u5740"
            },
            h(
              "svg",
              { viewBox: "0 0 16 16", width: 14, height: 14, "aria-hidden": "true", style: { fill: "currentColor" } },
              h("path", { d: "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" })
            ),
            "GitHub"
          )
        )
      ) : null,
      h(Row, {
        label: "\u603B\u5F00\u5173",
        desc: "\u5168\u90E8\u9644\u52A0\u529F\u80FD\uFF08\u6BCF\u8F6E\u6A21\u578B\u6807\u7B7E\u3001\u4F1A\u8BDD\u5185\u641C\u7D22\u3001\u6982\u89C8\u5361\u3001\u589E\u5F3A\u63D0\u793A\u8BCD\u3001\u5BA0\u7269\u7CFB\uFF09\u4E00\u8D77\u505C\u7528\uFF1B\u5404\u529F\u80FD\u7684\u5F00\u5173\u4E0E\u6570\u636E\u4FDD\u7559\uFF0C\u91CD\u5F00\u5373\u6062\u590D\u3002\u6574\u5305\u5378\u8F7D\u8BF7\u5728\u63D2\u4EF6\u9875\u64CD\u4F5C\u3002",
        control: h(Segmented, {
          value: master ? "on" : "off",
          options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
          onChange: (id) => {
            const next = id === "on";
            writePetsEnabled(next);
            setMaster(next);
          }
        })
      }),
      h(
        "div",
        { className: "dsh-wb-settings-tabs", role: "tablist", "aria-label": "\u966A\u4F34\u7CBE\u7075\u8BBE\u7F6E\u5206\u7C7B" },
        SETTINGS_TABS.map((tab, index) => h("button", {
          key: tab.id,
          id: "dsh-familiars-settings-tab-" + tab.id,
          type: "button",
          role: "tab",
          "aria-selected": settingsTab === tab.id ? "true" : "false",
          "aria-controls": "dsh-familiars-settings-panel-" + tab.id,
          tabIndex: settingsTab === tab.id ? 0 : -1,
          onClick: () => setSettingsTab(tab.id),
          onKeyDown: (event) => onSettingsTabKeyDown(event, index)
        }, tab.label))
      ),
      settingsPage(
        "pets",
        /* 统一宠物列表（12-18 批准的合并方案）：行=缩略图+名字+立牌列/桌宠列两个单选圈，
           各列独立单选，同一行两列都勾=两边同一只；悬浮预览保留。
           门控看列表不看选中：全新机器只有内置占位（pet=null）时行也要在，否则永远下载不了。 */
        pet === null && pets.length === 0 ? null : h(
          "div",
          { className: "dsh-wb-row dsh-wb-row-stack" },
          h(
            "div",
            { className: "dsh-wb-row-main" },
            h("div", { className: "dsh-wb-row-label" }, "\u5BA0\u7269\u5217\u8868"),
            h(
              "div",
              { className: "dsh-wb-row-desc" },
              !petOn ? "\u5DF2\u5173\u95ED\uFF1A\u65B0\u4F1A\u8BDD\u4E0D\u663E\u793A\u5BA0\u7269\uFF1B\u4E0B\u9762\u7684\u9009\u62E9\u4FDD\u7559\uFF0C\u91CD\u5F00\u5373\u6062\u590D\u3002" : "\u7ACB\u724C\u5217\u9009\u8F93\u5165\u5361\u53F3\u4E0A\u89D2\u7684\u7ACB\u724C\uFF0C\u684C\u5BA0\u5217\u9009\u684C\u9762\u5BA0\u7269\u7A97\uFF1B\u540C\u4E00\u884C\u52FE\u4E24\u5217=\u4E24\u8FB9\u540C\u4E00\u53EA\u3002\u684C\u5BA0\u5217\u518D\u70B9\u4E00\u6B21\u9009\u4E2D\u7684\u5706\u5708=\u6539\u56DE\u8DDF\u968F\u7ACB\u724C\u3002\u6765\u6E90\uFF1A\u5185\u7F6E\u52A8\u4F5C\u5305\uFF08\u70B9\u5360\u4F4D\u884C\u4E0B\u8F7D\uFF09+ Codex \u5BA0\u7269\uFF08\u81EA\u52A8\u5BFC\u5165\uFF09+ ~/.codex/pets + \u81EA\u5236\u76EE\u5F55\uFF08\u70B9\u300C\u6253\u5F00\u5BA0\u7269\u76EE\u5F55\u300D\u653E\u56FE\u96C6\uFF09\u3002"
            )
          ),
          h(
            "div",
            { className: "dsh-wb-pet-bar" },
            h("button", {
              type: "button",
              className: "dsh-wb-pet-open",
              title: "\u6253\u5F00\u81EA\u5236\u5BA0\u7269\u76EE\u5F55\uFF08\u56FE\u96C6\u653E\u8FD9\u91CC\u4F1A\u88AB\u81EA\u52A8\u53D1\u73B0\uFF09",
              onClick: openPetDir
            }, "\u6253\u5F00\u5BA0\u7269\u76EE\u5F55"),
            h(Segmented, {
              value: petOn ? "on" : "off",
              options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
              onChange: (id) => {
                const next = id === "on";
                writePetEnabled(next);
                setPetOn(next);
              }
            })
          ),
          h(
            "div",
            { className: "dsh-wb-pet-grid", role: "group", "aria-label": "\u5BA0\u7269\u5217\u8868" },
            h(
              "div",
              { className: "dsh-wb-pet-grid-head" },
              h("span", null, ""),
              h("span", null, "\u5BA0\u7269"),
              h("span", { className: "c" }, "\u7ACB\u724C"),
              h("span", { className: "c" }, "\u684C\u5BA0")
            ),
            pets.map((item) => {
              if (item.builtin === true) return renderBuiltinRow(item);
              const perchOn = pet !== null && pet.id === item.id;
              const deskOn = deskPet !== null && deskPet.id === item.id;
              const deskFollow = deskPetId() === "";
              return h(
                "div",
                {
                  key: item.id,
                  className: "dsh-wb-pet-gridrow" + (perchOn || deskOn ? " is-on" : ""),
                  onMouseEnter: (event) => showPetPreview(item, event),
                  onMouseLeave: hidePetPreview
                },
                h("span", { className: "dsh-wb-pet-thumb", style: petFrameStyle(item, 30) }),
                h("span", { className: "dsh-wb-pet-name", title: item.name || item.id }, item.name || item.id),
                h("button", {
                  type: "button",
                  role: "radio",
                  "aria-checked": perchOn ? "true" : "false",
                  className: "dsh-wb-pet-radio" + (perchOn ? " is-on" : ""),
                  title: "\u7ACB\u724C\u7528\u8FD9\u53EA",
                  onClick: () => pickPet(item.id)
                }),
                h("button", {
                  type: "button",
                  role: "radio",
                  "aria-checked": deskOn ? "true" : "false",
                  className: "dsh-wb-pet-radio" + (deskOn ? " is-on" : ""),
                  title: deskOn && !deskFollow ? "\u684C\u5BA0\u7528\u8FD9\u53EA\uFF08\u518D\u70B9\u4E00\u6B21\u6539\u56DE\u8DDF\u968F\u7ACB\u724C\uFF09" : "\u684C\u5BA0\u7528\u8FD9\u53EA",
                  onClick: () => toggleDeskPet(item.id)
                })
              );
            })
          )
        ),
        h(Row, {
          label: "\u684C\u9762\u5BA0\u7269\u7A97",
          desc: "\u5728\u5E94\u7528\u5916\u5F00\u4E00\u53EA\u72EC\u7ACB\u900F\u660E\u7F6E\u9876\u7684\u5BA0\u7269\uFF0C\u53EF\u62D6\u5230\u7A97\u53E3\u5916\u3002\u5355\u51FB\u629A\u6478\u3001\u53CC\u51FB\u5F39\u5F53\u524D\u4F1A\u8BDD\u7528\u91CF\u5361\u3001\u62D6\u52A8\u8DD1\u52A8\uFF08\u677E\u624B\u56DE\u5F39\uFF0C\u7528\u529B\u629B\u4F1A\u751F\u6C14\uFF09\u3001\u53F3\u952E\u83DC\u5355\uFF08\u5582\u98DF / \u548C\u5BA0\u7269\u804A\u804A / \u5BA0\u7269\u8BE6\u60C5 / \u6362\u4E0B\u4E00\u53EA\u5BA0\u7269\uFF09\uFF1B\u6709\u8FDB\u884C\u4E2D\u7684\u4F1A\u8BDD\u65F6\uFF0C\u5BA0\u7269\u5934\u9876\u81EA\u52A8\u5192\u51FA\u7A84\u5361\u6C14\u6CE1\uFF08\u8FDB\u884C\u4E2D\u5728\u6700\u4E0A\uFF0C\u4E2D\u65AD/\u5931\u8D25\u7684\u5F80\u4E0B\u5806\uFF09\uFF0C\u5168\u90E8\u7ED3\u675F\u81EA\u52A8\u6D88\u5931\u3002\u53F3\u952E\u83DC\u5355\u300C\u5173\u95ED\u5BA0\u7269\u7A97\u300D\u540E\uFF0C\u8FD9\u4E2A\u5F00\u5173\u4F1A\u81EA\u52A8\u56DE\u5230\u300C\u5173\u300D\u3002\u9ED8\u8BA4\u5173\u3002",
          control: h(Segmented, {
            value: petWindowOn ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writePetWindowEnabled(next);
              setPetWindowOn(next);
            }
          })
        }),
        petWinError ? h(
          "div",
          { className: "dsh-wb-pet-warn", role: "alert" },
          h("span", { className: "dsh-wb-pet-warn-icon", "aria-hidden": "true" }, "\u26A0"),
          h("span", null, petWinError)
        ) : null,
        h(Row, {
          label: "\u751F\u6210\u72B6\u6001\u63D0\u793A",
          desc: "\u5F53\u524D\u4F1A\u8BDD\u751F\u6210\u65F6\uFF0C\u5728\u684C\u5BA0\u6C14\u6CE1\u5361\u4E0A\u663E\u793A\u201C\u601D\u8003\u4E2D\u201D\uFF1B\u7A7A\u95F2\u65F6\u4FDD\u6301\u73B0\u6709\u5F85\u673A\u72B6\u6001\u3002\u53EA\u8BFB\u53D6\u5BBF\u4E3B\u8FD0\u884C\u6807\u8BB0\uFF0C\u4E0D\u8BFB\u53D6\u5BF9\u8BDD\u5185\u5BB9\u3002\u9ED8\u8BA4\u5173\u3002",
          control: h(Segmented, {
            value: petThinking ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writePetThinkingEnabled(next);
              setPetThinking(next);
            }
          })
        }),
        h(Row, {
          label: "\u5B98\u65B9 / \u8D26\u53F7\u4F59\u989D\u63D0\u9192",
          desc: "\u4EC5\u5F53\u524D\u6A21\u578B\u8D70 DeepSeek \u5B98\u65B9 API \u6216 DSH \u8D26\u53F7\u65F6\u751F\u6548\uFF1A\u542F\u52A8\u540E\u67E5\u8BE2\u4E00\u6B21\uFF0C\u4E4B\u540E\u6BCF 30 \u5206\u949F\u5237\u65B0\uFF1B\u7ACB\u724C\u53EF\u89C1\u65F6\u6BCF\u8F6E\u7ED3\u675F\u663E\u793A\u672C\u8F6E tokens\u3001\u6700\u65B0\u4F59\u989D\u548C\u53EF\u786E\u8BA4\u7684\u6263\u8D39\uFF0C\u4F59\u989D\u8DE8\u4F4E\u6863\u4F4D\u6216\u8017\u5C3D\u65F6\u63D0\u9192\u3002\u63D2\u4EF6\u6269\u5C55\u6A21\u578B\u4E0D\u67E5\u8BE2\u3001\u4E0D\u663E\u793A\u3002\u5B98\u65B9 API \u4F7F\u7528\u5BBF\u4E3B Key\uFF1BDSH \u8D26\u53F7\u76F4\u63A5\u8BFB\u5BBF\u4E3B\u8D26\u53F7\u94B1\u5305\uFF0C\u4E0D\u9700\u8981 Key\u3002\u5173\u95ED\u540E\u505C\u6B62\u81EA\u52A8\u67E5\u8BE2\u4E0E\u63D0\u9192\uFF0C\u684C\u5BA0\u53F3\u952E\u4ECD\u53EF\u624B\u52A8\u67E5\u8BE2\u3002\u9ED8\u8BA4\u5F00\u3002",
          control: h(Segmented, {
            value: balanceAuto ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeBalanceAuto(next);
              setBalanceAuto(next);
            }
          })
        }),
        h(Row, {
          label: "\u5BA0\u7269\u4E92\u52A8\u517B\u6210",
          desc: "\u684C\u5BA0\u4E92\u52A8\uFF1A\u5355\u51FB\u629A\u6478\u52A0\u597D\u611F\uFF083 \u79D2\u51B7\u5374\uFF0C\u5F53\u524D\u4F1A\u8BDD\u4E00\u8F6E\u70E7\u592A\u591A token \u65F6\u5B83\u4F1A\u558A\u7D2F\uFF09\u3001\u53CC\u51FB\u5F39\u51FA\u5F53\u524D\u4F1A\u8BDD\u7684\u7528\u91CF\u5361\uFF08\u672C\u8F6E / \u7D2F\u8BA1 token\u3001\u8F6E\u6570\u3001\u6A21\u578B\uFF09\u3001\u62D6\u62FD\u677E\u624B\u4F1A\u56DE\u5F39\u3001\u7528\u529B\u629B\u5B83\u4F1A\u751F\u6C14\u3001\u4F1A\u8BDD\u8DD1\u5B8C\u5B83\u6B22\u547C\u5E76\u52A0\u597D\u611F\u3001\u95F2\u7F6E 10 \u5206\u949F\u6253\u778C\u7761\uFF1B\u53F3\u952E\u83DC\u5355\u6BCF\u65E5\u7B7E\u5230\uFF08+2 \u597D\u611F +3 \u9972\u6599\uFF0C\u8FDE\u7EED 7 \u5929\u52A0\u9001\uFF09/ \u5582\u98DF\uFF08\u6BCF\u5B8C\u6210\u4E00\u8F6E\u4F1A\u8BDD\u81EA\u52A8\u7ED3\u4E00\u4EFD\u9972\u6599\uFF0C\u5582\u4E00\u6B21\u7CBE\u529B\u56DE\u6EE1\uFF0C\u7CBE\u529B \u226580 \u629A\u6478\u4F1A\u89E3\u9501\u4E13\u5C5E\u8868\u60C5\uFF09/ \u756A\u8304\u4E13\u6CE8\uFF0825 \u5206\u949F\u8BA1\u65F6\uFF0C\u5230\u70B9\u63D0\u9192\uFF09/ \u5BA0\u7269\u8BE6\u60C5 / \u6362\u4E0B\u4E00\u53EA\u5BA0\u7269\uFF1B\u6BCF\u5929\u7B2C\u4E00\u6B21\u9192\u6765\u5F39\u4E00\u6B21\u5F53\u65E5\u6D88\u8017\u7B80\u62A5\u3002\u597D\u611F\u5EA6\u4E0E\u9972\u6599\u53EA\u8BB0\u5728\u672C\u673A\uFF0C\u4E92\u52A8\u672C\u8EAB\u4E0D\u8C03\u7528\u6A21\u578B\u3001\u4E0D\u6D88\u8017 token\u3002\u9ED8\u8BA4\u5F00\u3002",
          control: h(Segmented, {
            value: petCare ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writePetCareEnabled(next);
              setPetCare(next);
            }
          })
        }),
        h(Row, {
          label: "\u559D\u6C34\u63D0\u9192",
          desc: "\u684C\u5BA0\u6BCF 45 \u5206\u949F\u5192\u4E00\u53E5\u300C\u559D\u70B9\u6C34\uFF0C\u8D77\u6765\u8D70\u8D70\u300D\uFF08\u6DF1\u591C 23:00\u201307:00 \u4E0D\u6253\u6270\uFF09\uFF1B\u7EAF\u672C\u673A\u8BA1\u65F6\uFF0C\u4E0D\u8C03\u7528\u6A21\u578B\u3002\u9ED8\u8BA4\u5F00\u3002",
          control: h(Segmented, {
            value: petDrink ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writePetDrinkEnabled(next);
              setPetDrink(next);
            }
          })
        }),
        h(Row, {
          label: "\u5BA0\u7269\u8FF7\u4F60\u804A\u5929",
          desc: "\u53F3\u952E\u83DC\u5355\u300C\u548C\u5BA0\u7269\u804A\u804A / \u73A9\u6E38\u620F\u300D\u5524\u8D77\u8FF7\u4F60\u804A\u5929\u7A97\uFF1A\u7528\u4F60 DSH \u91CC\u914D\u7F6E\u7684\u9ED8\u8BA4\u6A21\u578B\u548C\u5BA0\u7269\u95F2\u804A\uFF08\u72EC\u7ACB\u77ED\u4E0A\u4E0B\u6587\uFF0C\u4E0D\u8FDB\u4F60\u7684\u4EFB\u4F55\u6B63\u5F0F\u4F1A\u8BDD\uFF09\uFF0C\u6BCF\u6761\u56DE\u590D\u4E0B\u65B9\u6807\u6CE8\u6A21\u578B\u4E0E token \u6D88\u8017\uFF1B\u8F93\u5165\u300C\u627E + \u5173\u952E\u8BCD\u300D\u8BA9\u5BA0\u7269\u641C\u5386\u53F2\u4F1A\u8BDD\u3001\u70B9\u5361\u7247\u76F4\u8FBE\uFF08\u641C\u7D22\u662F\u7EAF\u672C\u5730\u63A5\u53E3\uFF0C\u4E0D\u8017 token\uFF09\uFF1B\u7A97\u53E3\u9876\u90E8\u8FD8\u80FD\u73A9\u731C\u6570\u5B57 / \u77F3\u5934\u526A\u5200\u5E03 / \u53CD\u5E94\u6D4B\u8BD5\uFF0C\u8D62\u4E86\u597D\u611F +1\uFF085 \u5206\u949F\u51B7\u5374\uFF0C\u53CD\u5E94\u7834\u7EAA\u5F55\u624D\u52A0\uFF09\u3002\u95F2\u804A\u662F\u517B\u6210\u7CFB\u552F\u4E00\u4F1A\u8C03\u7528\u6A21\u578B\u7684\u529F\u80FD\uFF0C\u9ED8\u8BA4\u5173\uFF1B\u68C0\u7D22\u548C\u5C0F\u6E38\u620F\u4E0D\u8017 token\uFF0C\u4E0D\u53D7\u8FD9\u4E2A\u5F00\u5173\u7BA1\u3002",
          control: h(Segmented, {
            value: petChat ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writePetChatEnabled(next);
              setPetChat(next);
            }
          })
        }),
        petWindowOn ? h(Row, {
          label: "\u5BA0\u7269\u5927\u5C0F",
          desc: "\u62D6\u52A8\u6ED1\u5757\u5B9E\u65F6\u8C03\u6574\u684C\u9762\u5BA0\u7269\u7684\u5927\u5C0F\uFF0875%\uFF5E150%\uFF09\uFF1B\u5728\u5BA0\u7269\u4E0A\u53F3\u952E\u83DC\u5355\u4E5F\u80FD\u8C03\u3002",
          control: h(PetScaleSlider, {
            value: petWinScale,
            onChange: (value) => {
              scaleBusy.current = Date.now() + 700;
              setPetWinScale(value);
              petWindowScaleRequest(value);
            }
          })
        }) : null,
        h(Row, {
          label: "\u7ACB\u724C\u5E38\u9A7B",
          desc: "\u5173\uFF1A\u5BA0\u7269\u7ACB\u724C\u53EA\u5728\u65B0\u4F1A\u8BDD\u7684\u8F93\u5165\u5361\u53F3\u4E0A\u89D2\u663E\u793A\uFF08\u9ED8\u8BA4\uFF09\u3002\u5F00\uFF1A\u7ACB\u724C\u5E38\u9A7B\uFF0C\u6240\u6709\u5BF9\u8BDD\u9875\u7684\u8F93\u5165\u5361\u53F3\u4E0A\u89D2\u90FD\u5728\uFF1B\u4ECD\u53D7\u300C\u5BA0\u7269\u8054\u52A8\u300D\u603B\u63A7\uFF0C\u5BA0\u7269\u5173\u65F6\u4E00\u5E76\u9690\u85CF\u3002",
          control: h(Segmented, {
            value: perchAlways ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writePerchAlways(next);
              setPerchAlways(next);
            }
          })
        }),
        petPreview !== null ? h(PetPreviewCard, {
          key: petPreview.pet.id,
          pet: petPreview.pet,
          left: petPreview.left,
          top: petPreview.top,
          bottom: petPreview.bottom
        }) : null
      ),
      settingsPage(
        "conversation",
        h(Row, {
          label: "\u6BCF\u8F6E\u663E\u793A\u6A21\u578B",
          desc: "\u6BCF\u8F6E\u56DE\u590D\u5E95\u90E8\u7684\u65F6\u95F4\u540E\u9762\u52A0\u4E00\u884C\u300C\u6A21\u578B\u540D \xB7 \u672C\u8F6E token \u6D88\u8017\u300D\uFF0C\u60AC\u505C\u5F39\u51FA\u672C\u8F6E\u7528\u91CF\u5361\u7247\uFF08\u6A21\u578B\u8DEF\u7531\u3001\u7F13\u5B58\u547D\u4E2D\u3001\u8F93\u5165/\u8F93\u51FA/\u7F13\u5B58\u660E\u7EC6\uFF09\uFF1B\u6570\u636E\u53D6\u672C\u8F6E\u5B9E\u9645\u8BA1\u8D39\u8DEF\u7531\uFF0C\u91CD\u8BD5\u6216\u5B50\u4EE3\u7406\u6362\u4E86\u6A21\u578B\u4F1A\u5E76\u5217\u3002\u6700\u65B0\u4E00\u8F6E\u5E38\u9A7B\uFF0C\u66F4\u65E9\u8F6E\u6B21\u968F\u52A8\u4F5C\u884C\u60AC\u505C\u51FA\u73B0\u3002",
          control: h(Segmented, {
            value: turnModel ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeTurnModel(next);
              setTurnModel(next);
            }
          })
        }),
        h(Row, {
          label: "\u65B0\u4F1A\u8BDD\u6982\u89C8",
          desc: "\u65B0\u4F1A\u8BDD\u9875\u5E95\u90E8\u6302\u4E00\u5F20\u6982\u89C8\u5361\uFF1A\u8FD1\u4E00\u5E74\u4F1A\u8BDD / Tokens \u53CC\u89C6\u56FE\u70ED\u529B\u56FE\uFF0C\u60AC\u505C\u770B\u5355\u65E5\u660E\u7EC6\uFF1B\u65E0\u6D3B\u8DC3\u65E5\u7684\u683C\u5B50\u4E0A\u6709\u4E00\u9897\u50CF\u7D20\u82F9\u679C\uFF0C\u70B9\u4E00\u4E0B\u6574\u5361\u53D8\u50CF\u7D20\u8D2A\u5403\u86C7\uFF08\u65B9\u5411\u952E\u6216 WASD \u79FB\u52A8\u3001\u7A7A\u683C\u6682\u505C\u3001Esc \u9000\u51FA\uFF09\uFF0C\u6D3B\u8DC3\u65E5\u683C\u5B50\u662F\u52A0\u5206\u5956\u52B1\u683C\uFF0C\u6700\u9AD8\u5206\u8BB0\u672C\u673A\u3002",
          control: h(Segmented, {
            value: overview ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeOverview(next);
              setOverview(next);
            }
          })
        }),
        h(Row, {
          label: "\u4F1A\u8BDD\u9762\u677F\u5206\u8282",
          desc: "DSH 0.3.0 \u4F1A\u8BDD\u5934\u90E8\u53F3\u4FA7\u7684\u300C\u4F1A\u8BDD\u9762\u677F\u300D\u91CC\u52A0\u4E00\u8282 Buddy\uFF1A\u5BA0\u7269\u3001\u8D2A\u5403\u86C7/\u65B9\u5757\u6700\u9AD8\u5206\u3001\u5F69\u86CB\u6536\u96C6\u3001\u8FDE\u7EED\u6253\u5361\uFF1B\u6807\u9898\u53F3\u4FA7\u663E\u793A\u5F69\u86CB\u8FDB\u5EA6\u3002\u65E7\u7248 DSH \u6CA1\u6709\u8FD9\u4E2A\u9762\u677F\uFF0C\u5F00\u5173\u4FDD\u7559\u4F46\u4E0D\u51FA\u73B0\u3002",
          control: h(Segmented, {
            value: buddyPanel ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeBuddyPanel(next);
              setBuddyPanelState(next);
            }
          })
        }),
        h(Row, {
          label: "\u4F1A\u8BDD\u5B8C\u6210\u63D0\u9192",
          desc: "\u522B\u7684\u4F1A\u8BDD\u8DD1\u5B8C\u6216\u51FA\u9519\u65F6\uFF0C\u8BA9\u684C\u5BA0\u5192\u4E00\u53E5\u6C14\u6CE1\uFF08\u5BA0\u7269\u7A97\u6CA1\u5F00\u5C31\u7528\u5E94\u7528\u5185\u5C0F\u63D0\u793A\uFF09\uFF1B\u6B63\u5728\u770B\u7684\u4F1A\u8BDD\u4E0D\u6253\u6270\uFF0C15 \u79D2\u5185\u6700\u591A\u4E00\u6B21\u3002",
          control: h(Segmented, {
            value: buddyNotify ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeBuddyNotify(next);
              setBuddyNotifyState(next);
            }
          })
        }),
        h(Row, {
          label: "\u5212\u8BCD\u641C\u7D22",
          desc: "\u9009\u4E2D\u5BF9\u8BDD\u6587\u5B57\u65F6\uFF0C\u5212\u8BCD\u6D6E\u6761\u91CC\u300C\u5F15\u7528\u300D\u540E\u9762\u591A\u4E00\u4E2A\u300C\u641C\u8FD9\u6BB5\u300D\uFF0C\u70B9\u4E00\u4E0B\u5E26\u7740\u9009\u533A\u6253\u5F00\u4F1A\u8BDD\u5185\u641C\u7D22\u3002",
          control: h(Segmented, {
            value: buddySelect ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeBuddySelect(next);
              setBuddySelectState(next);
            }
          })
        }),
        h(Row, {
          label: "\u6D88\u606F\u6539\u5199",
          desc: "\u6BCF\u6761\u7528\u6237\u6D88\u606F\u7684\u64CD\u4F5C\u884C\u91CC\u52A0\u300C\u6539\u5199\u300D\uFF1A\u628A\u8FD9\u6761\u539F\u6587\u653E\u56DE\u8F93\u5165\u6846\uFF0C\u518D\u7528\u589E\u5F3A\u63D0\u793A\u8BCD\u540C\u6B3E\u94FE\u8DEF\u6DA6\u8272\u4E00\u904D\uFF08\u6BCF\u6B21\u6D88\u8017\u6240\u9009\u6A21\u578B\u989D\u5EA6\uFF09\u3002",
          control: h(Segmented, {
            value: buddyUA ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeBuddyUserAction(next);
              setBuddyUAState(next);
            }
          })
        })
      ),
      settingsPage(
        "content",
        h(Row, {
          label: "\u5BF9\u8BDD\u5185\u8054\u53EF\u89C6\u5316",
          desc: "\u628A\u56DE\u7B54\u91CC\u7684\u6570\u636E\u76F4\u63A5\u753B\u6210\u56FE\u8868\u5D4C\u5728\u6D88\u606F\u91CC\uFF0C\u4E0D\u7528\u70B9\u5F00\u9644\u4EF6\uFF1A\u8BC6\u522B dsh-viz \u4EE3\u7801\u5757\uFF08JSON\uFF09\u4E0E markdown \u8868\u683C\uFF0C\u652F\u6301\u67F1\u72B6 / \u6298\u7EBF / \u997C\u56FE\u3002\u7EAF\u672C\u673A\u6E32\u67D3\uFF0C\u4E0D\u8054\u7F51\u3001\u4E0D\u989D\u5916\u8C03\u7528\u6A21\u578B\uFF1B\u89E3\u6790\u5931\u8D25\u4FDD\u6301\u539F\u6587\u3002\u9ED8\u8BA4\u5173\u3002",
          control: h(Segmented, {
            value: viz ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeViz(next);
              setViz(next);
            }
          })
        }),
        h(Row, {
          label: "dsh-viz \u63D0\u793A\u8BCD",
          desc: "\u4E00\u952E\u590D\u5236\u7CFB\u7EDF\u63D0\u793A\u8BCD\u89C4\u5219\uFF0C\u7C98\u8FDB DSH \u7684\u7CFB\u7EDF\u63D0\u793A\u8BCD\u540E\uFF0C\u6A21\u578B\u5C31\u4F1A\u5728\u9002\u5408\u65F6\u7528 dsh-viz \u5757\u8F93\u51FA\u6298\u7EBF\u56FE / \u997C\u56FE\u3002\u4E0D\u7C98\u4E5F\u80FD\u7528\u2014\u2014\u8868\u683C\u7167\u6837\u753B\u6210\u67F1\u72B6\u56FE\u3002",
          control: h("button", {
            type: "button",
            className: "dsh-wb-viz-copy",
            onClick: () => {
              copyVizPrompt().then(() => {
                setVizCopied(true);
                setTimeout(() => setVizCopied(false), 1600);
              }).catch(() => {
                setVizCopied(false);
              });
            }
          }, vizCopied ? "\u5DF2\u590D\u5236" : "\u4E00\u952E\u590D\u5236")
        }),
        h(Row, {
          label: "\u8868\u683C\u589E\u5F3A",
          desc: "\u7ED9\u56DE\u7B54\u91CC\u7684 markdown \u8868\u683C\u52A0\u5DE5\u5177\u680F\uFF1A\u70B9\u8868\u5934\u6392\u5E8F\uFF08\u6570\u503C\u5217\u6309\u6570\u503C\u3001\u5176\u4F59\u6309\u62FC\u97F3\uFF0C\u518D\u70B9\u53CD\u5411\uFF09\uFF0C\u8F93\u5165\u5173\u952E\u5B57\u7B5B\u884C\uFF0C\u300C\u5BFC\u51FA CSV\u300D\u628A\u5F53\u524D\u53EF\u89C1\u884C\u4E0B\u8F7D\u6210\u8868\u683C\u3002\u7EAF\u672C\u673A\u5904\u7406\uFF0C\u4E0D\u8054\u7F51\u3002\u4E0E\u300C\u5BF9\u8BDD\u5185\u8054\u53EF\u89C6\u5316\u300D\u4E92\u65A5\u2014\u2014\u540C\u4E00\u5F20\u8868\u82E5\u5DF2\u753B\u6210\u56FE\u8868\uFF0C\u8FD9\u91CC\u5C31\u4E0D\u518D\u52A0\u5DE5\u5177\u680F\u3002\u9ED8\u8BA4\u5173\u3002",
          control: h(Segmented, {
            value: ttOn ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeTableTools(next);
              setTtOn(next);
            }
          })
        })
      ),
      settingsPage(
        "enhance",
        h(Row, {
          label: "\u589E\u5F3A\u63D0\u793A\u8BCD",
          desc: "\u8F93\u5165\u6846\u53D1\u9001\u94AE\u5DE6\u4FA7\u52A0\u9B54\u6CD5\u68D2\uFF1A\u70B9\u4E00\u4E0B\u628A\u8349\u7A3F\u6269\u5199\u6210\u66F4\u5B8C\u6574\u7684\u63D0\u793A\u8BCD\uFF0C\u5B8C\u6210\u540E\u53EF\u64A4\u9500\uFF0C\u624B\u6539\u5373\u5931\u6548\uFF1B\u6BCF\u6B21\u70B9\u51FB\u6D88\u8017\u6240\u9009\u6A21\u578B\u989D\u5EA6\u3002",
          control: h(Segmented, {
            value: enhanceOn ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeEnhance(next);
              setEnhanceOn(next);
            }
          })
        }),
        h(Row, {
          label: "\u589E\u5F3A\u7528\u6A21\u578B",
          desc: catalog === false ? "\u5BBF\u4E3B\u7AEF\u63A5\u53E3\u672A\u5C31\u7EEA\uFF1A\u91CD\u542F DSH \u540E\u53EF\u7528\uFF08client.js \u70ED\u66F4\u4E0D\u6302\u5BBF\u4E3B\u8DEF\u7531\uFF09\u3002" : catalog === null ? "\u6B63\u5728\u8BFB\u53D6 DSH \u6A21\u578B\u5217\u8868\u2026" : "\u9009\u9879\u53D6\u81EA DSH \u6A21\u578B\u5217\u8868\uFF08\u6309 provider \u5206\u7EC4\uFF09\uFF1B\u4E0D\u9009\u65F6\u663E\u793A\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B\u3002",
          control: h(ModelPicker, {
            catalog: catalog || null,
            value: enhanceModel,
            disabled: !enhanceOn,
            onChange: (value) => {
              writeEnhanceModel(value);
              setEnhanceModelState(value);
            }
          })
        }),
        h(Row, {
          label: "\u589E\u5F3A\u98CE\u683C",
          desc: "\u53EA\u6539\u53D8\u589E\u5F3A\u7ED3\u679C\u7684\u5199\u6CD5\uFF0C\u4E0D\u6539\u53D8\u94C1\u5F8B\uFF08\u4E0D\u56DE\u7B54\u8BF7\u6C42\u3001\u8BED\u8A00\u4E00\u81F4\u3001\u53EA\u8F93\u51FA\u63D0\u793A\u8BCD\uFF09\uFF1A\u7CBE\u7B80\u66F4\u77ED\uFF1B\u4E25\u8C28\u89C4\u683C\u6309\u300C\u76EE\u6807 / \u8303\u56F4\u4E0E\u7EA6\u675F / \u9884\u671F\u8F93\u51FA\u300D\u5206\u8282\uFF1B\u5934\u8111\u98CE\u66B4\u5F15\u5BFC\u591A\u65B9\u6848\u63A2\u7D22\u540E\u518D\u6536\u655B\u3002\u8F93\u5165\u6846\u9B54\u68D2\u65C1\u7684\u5C0F\u4E09\u89D2\u4E5F\u80FD\u5FEB\u901F\u5207\u6362\u3002",
          control: h(Segmented, {
            value: enhanceStyle === "" ? "default" : enhanceStyle,
            options: [
              { id: "default", label: "\u9ED8\u8BA4" },
              { id: "concise", label: "\u7CBE\u7B80" },
              { id: "spec", label: "\u4E25\u8C28\u89C4\u683C" },
              { id: "brainstorm", label: "\u5934\u8111\u98CE\u66B4" }
            ],
            onChange: (id) => {
              const next = id === "default" ? "" : id;
              writeEnhanceStyle(next);
              setEnhanceStyleState(next);
            }
          })
        })
      ),
      settingsPage(
        "system",
        h(Row, {
          label: "\u5E94\u7528\u91CD\u542F\u5165\u53E3",
          desc: "\u5728\u5E94\u7528\u83DC\u5355\u548C\u7CFB\u7EDF\u6258\u76D8\u663E\u793A\u201C\u91CD\u542F DeepSeek Harness\u201D\uFF0C\u91CD\u542F\u6CBF\u7528\u5BBF\u4E3B\u4EFB\u52A1\u786E\u8BA4\u3002\u5F00\u5173\u7ACB\u5373\u5199\u5165\u5BBF\u4E3B\uFF0C\u4E0B\u6B21\u91CD\u542F\u751F\u6548\uFF1B\u5173\u95ED\u4F1A\u8FD8\u539F\u539F\u59CB\u5907\u4EFD\u3002",
          control: h(Segmented, {
            value: restartEntry,
            options: [
              { id: "on", label: "\u5F00", disabled: restartEntryBusy },
              { id: "off", label: "\u5173", disabled: restartEntryBusy }
            ],
            onChange: toggleRestartEntry
          })
        }),
        restartEntryStatus ? h("div", { className: "dsh-wb-pet-warn", role: "status" }, restartEntryStatus) : null,
        h(Row, {
          label: "\u7F51\u5173\u6807\u7B7E\u6CC4\u6F0F\u5B88\u536B",
          desc: "\u6709\u4E9B\u7F51\u5173\u8F6C\u53D1 DeepSeek \u5DE5\u5177\u8C03\u7528\u65F6\u89E3\u6790\u5931\u8D25\uFF0C\u4F1A\u628A DSML \u63A7\u5236\u6807\u7B7E\u5F53\u6B63\u6587\u5410\u51FA\u6765\uFF0C\u8FD9\u4E00\u8F6E\u9759\u9ED8\u7ED3\u675F\u3001\u6807\u7B7E\u8FD8\u5199\u8FDB\u5386\u53F2\u3002\u5F00\u542F\u540E\u81EA\u52A8\u5265\u6389\u6807\u7B7E\uFF1A\u6574\u5757\u6807\u7B7E\u76F4\u63A5\u4E22\u5F03\u3001\u6B63\u6587\u540E\u5E26\u6807\u7B7E\u7684\u622A\u65AD\uFF0C\u672C\u8F6E\u4EA4\u7ED9\u5BBF\u4E3B\u81EA\u52A8\u91CD\u8BD5\uFF1B\u6807\u7B7E\u540E\u786E\u6709\u5DE5\u5177\u8C03\u7528\u65F6\u53EA\u5265\u6807\u7B7E\u3001\u5DE5\u5177\u7167\u8DD1\u3002\u9ED8\u8BA4\u5F00\u3002",
          control: h(Segmented, {
            value: dsmlGuard,
            options: [
              { id: "on", label: "\u5F00", disabled: dsmlGuardBusy },
              { id: "off", label: "\u5173", disabled: dsmlGuardBusy }
            ],
            onChange: toggleDsmlGuard
          })
        }),
        dsmlGuardStatus ? h("div", { className: "dsh-wb-pet-warn", role: "status" }, dsmlGuardStatus) : null
      )
    );
  }
  return PlayPetsSection;
}

// src/client/year-report.ts
var YR_DEADLINE = new Date(2027, 0, 1).getTime();
var YR_FETCH = "/dsh-familiars/year-report/summary";
var YR_PROGRESS = "/dsh-familiars/year-report/progress";
var YR_STYLE_ID = "dsh-familiars-yr-css";
var YR_CSS = `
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
/* \u7B2C 1 \u9875 \xB7 \u5C01\u9762 */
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
/* \u7B2C 2 \u9875 \xB7 \u5168\u5E74\u5BF9\u8BDD\uFF08\u7EB8\u5E95\uFF09 */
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
/* \u7B2C 3 \u9875 \xB7 \u6700\u5FD9\u7684\u4E00\u5929 */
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
/* \u7B2C 4 \u9875 \xB7 \u6700\u957F\u8FDE\u7EED\uFF08\u6D45\u7C89\u5E95\uFF09 */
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
/* \u7B2C 5 \u9875 \xB7 \u5BF9\u8BDD\u8282\u594F */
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
/* \u7B2C 6 \u9875 \xB7 \u8D81\u624B\u5DE5\u5177 */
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
/* \u7B2C 7 \u9875 \xB7 \u65B0\u7684\u7586\u571F\uFF08\u84DD+\u7EFF\u5730\uFF09 */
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
/* \u7B2C 8 \u9875 \xB7 DSH \u6781\u7B80\u6536\u5C3E\u9875 */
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
/* \u5E95\u90E8\u56FA\u5B9A\u64CD\u4F5C\u680F */
.dsh-wb-yr-navy .actions{display:flex;gap:10px;padding:0 2px}
.dsh-wb-yr-navy .abtn{flex:1;height:46px;border-radius:999px;font-size:14px;font-weight:700;border:0;cursor:pointer;letter-spacing:.02em}
.dsh-wb-yr-navy .abtn.replay{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.5)}
.dsh-wb-yr-navy .abtn.save{background:#F6C744;color:#121735}
.dsh-wb-yr-navy .abtn.share{background:#F25D95;color:#fff}
.dsh-wb-yr-navy .toast{position:absolute;left:50%;bottom:84px;transform:translateX(-50%);background:rgba(20,22,46,.92);color:#fff;font-size:12.5px;padding:9px 16px;border-radius:999px;opacity:0;transition:opacity .25s;pointer-events:none;z-index:5;white-space:nowrap}
.dsh-wb-yr-navy .toast.on{opacity:1}
/* \u52A0\u8F7D / \u5931\u8D25 */
.dsh-wb-yr-navy .loading{margin:auto;width:100%;max-width:360px;color:#fff;padding:0 10px}
.dsh-wb-yr-navy .load-line{font:13px ui-monospace,Menlo,monospace;margin-bottom:14px}
.dsh-wb-yr-navy .loadbar{height:4px;background:rgba(255,255,255,.18);overflow:hidden;border-radius:2px}
.dsh-wb-yr-navy .loadbar i{display:block;height:100%;width:0;background:#F25D95;transition:width .4s ease}
.dsh-wb-yr-navy .loadbar.ind i{width:35%;transition:none;animation:dshWbYrInd 1.3s ease-in-out infinite}
@keyframes dshWbYrInd{0%{margin-left:-35%}100%{margin-left:100%}}
.dsh-wb-yr-navy .load-note{margin-top:14px;font:11px ui-monospace,Menlo,monospace;color:rgba(255,255,255,.55)}
.dsh-wb-yr-navy .load-err{color:#F6A9C6;font:13px ui-monospace,Menlo,monospace}
.dsh-wb-yr-navy .load-err button{margin-left:12px;padding:5px 12px;border:1px solid rgba(242,93,149,.6);background:transparent;color:#F6A9C6;cursor:pointer;font:12px ui-monospace,Menlo,monospace;border-radius:6px}
/* \u5DE5\u5177\u884C\u5165\u53E3\u6309\u94AE */
.dsh-wb-yr-entry{width:28px;height:28px;display:grid;place-items:center;border-radius:8px;color:inherit;background:none;border:0;cursor:pointer;padding:0}
.dsh-wb-yr-entry:hover{background:rgba(0,0,0,.06)}
.dsh-wb-yr-entry svg{width:16px;height:16px;display:block}
/* \u7ACB\u724C\u65C1\u7684\u5E74\u62A5\u6C14\u6CE1\uFF1A\u951A\u70B9\u4E0E .dsh-wb-perch \u540C\u5BB9\u5668\uFF08.dsh-wb-actions\uFF09\uFF0C
   \u663E\u9690\u8DDF\u7ACB\u724C\u8D70\uFF08\u9ED8\u8BA4\u4EC5\u65B0\u4F1A\u8BDD\u9875 composerHero\uFF09\u3002 */
.dsh-wb-yr-bubble{display:none;position:absolute;right:100px;bottom:calc(100% + 22px);z-index:6;align-items:center;gap:8px;padding:8px 8px 8px 12px;border-radius:6px;background:var(--dsw-alias-bg-layer-1,#fff);border:1px solid rgba(16,16,32,.14);box-shadow:0 4px 12px rgba(16,16,32,.1);cursor:pointer;white-space:nowrap;font:12.5px/1.4 Inter,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif}
.an3WzG_composerHero .dsh-wb-yr-bubble{display:flex}
.dsh-wb-yr-bubble::after{content:"";position:absolute;right:-5.5px;top:50%;width:10px;height:10px;margin-top:-5px;background:inherit;border-top:1px solid rgba(16,16,32,.14);border-right:1px solid rgba(16,16,32,.14);transform:rotate(45deg)}
.dsh-wb-yr-bubble:hover{border-color:rgba(240,80,160,.5)}
.dsh-wb-yr-bubble-text{color:#101020}
.dsh-wb-yr-bubble-cta{color:#f050a0;font-weight:600}
.dsh-wb-yr-bubble-x{display:grid;place-items:center;width:20px;height:20px;border:0;border-radius:4px;background:none;color:#8a8a92;cursor:pointer;font:14px/1 ui-monospace,Menlo,monospace;padding:0}
.dsh-wb-yr-bubble-x:hover{background:rgba(16,16,32,.07);color:#101020}
`;
function installYearReportStyle() {
  document.getElementById(YR_STYLE_ID)?.remove();
  const el = document.createElement("style");
  el.id = YR_STYLE_ID;
  el.textContent = YR_CSS;
  document.head.appendChild(el);
  return () => {
    document.getElementById(YR_STYLE_ID)?.remove();
  };
}
function yrPersonaOf(p) {
  const msgTotal = p.msgTotal || p.hours.reduce((a, b) => a + b, 0);
  const shellNames = /* @__PURE__ */ new Set(["ops_bash", "pwsh", "bash"]);
  const shell = p.tools.reduce((a, [n, c]) => a + (shellNames.has(n) ? c : 0), 0);
  const shellShare = p.toolTotal > 0 ? shell / p.toolTotal : 0;
  const weekendShare = msgTotal > 0 ? (p.dow[0] + p.dow[6]) / msgTotal : 0;
  const workdayShare = msgTotal > 0 ? (p.dow[1] + p.dow[2] + p.dow[3] + p.dow[4] + p.dow[5]) / msgTotal : 0;
  const dayShare = msgTotal > 0 ? p.hours.slice(9, 19).reduce((a, b) => a + b, 0) / msgTotal : 0;
  const pctText = (x) => `${Math.round(x * 100)}%`;
  const tags = [];
  if (p.lateRatio >= 10) tags.push({ id: "night", weight: 10, name: "\u591C\u732B\u5B50", desc: `\u6DF1\u591C\uFF080\u20136 \u70B9\uFF09\u8D21\u732E\u4E86 ${p.lateRatio}% \u7684\u5BF9\u8BDD` });
  if (p.lateRatio <= 1 && msgTotal >= 1e3) tags.push({ id: "early", weight: 4, name: "\u81EA\u5F8B\u4F5C\u606F", desc: `\u6DF1\u591C\u53EA\u5360 ${p.lateRatio}%\uFF0C\u51E0\u4E4E\u4E0D\u71AC\u591C` });
  if (shellShare >= 0.5) tags.push({ id: "shell", weight: 9, name: "\u547D\u4EE4\u884C\u539F\u4F4F\u6C11", desc: `shell \u5360\u4E86\u5168\u90E8\u5DE5\u5177\u8C03\u7528\u7684 ${pctText(shellShare)}` });
  if (p.cacheHit >= 70) tags.push({ id: "cache", weight: 8, name: "\u7F13\u5B58\u7406\u8D22\u5E08", desc: `\u7F13\u5B58\u547D\u4E2D\u7387 ${p.cacheHit}%\uFF0C\u7701\u4E0B\u4E86\u5927\u5934\u5F00\u9500` });
  if (weekendShare >= 0.3) tags.push({ id: "weekend", weight: 9, name: "\u5468\u672B\u6218\u58EB", desc: `\u5468\u672B\u8D21\u732E\u4E86 ${pctText(weekendShare)} \u7684\u5BF9\u8BDD` });
  if (workdayShare >= 0.8 && dayShare >= 0.6) tags.push({ id: "commuter", weight: 9, name: "\u901A\u52E4\u578B", desc: `\u5468\u4E00\u5230\u5468\u4E94\u7684\u767D\u5929\u8D21\u732E\u4E86\u8FD1\u4E5D\u6210\u5BF9\u8BDD` });
  if (p.longestStreak >= 30) tags.push({ id: "streak", weight: 7, name: "\u94C1\u4EBA\u8FDE\u7EED", desc: `\u6700\u957F\u8FDE\u7EED\u4F7F\u7528 ${p.longestStreak} \u5929` });
  else if (p.longestStreak >= 13) tags.push({ id: "streak", weight: 5, name: "\u8FDE\u7EED\u4F5C\u6218", desc: `\u6700\u957F\u8FDE\u7EED\u4F7F\u7528 ${p.longestStreak} \u5929` });
  if (p.peakTurns >= 100) tags.push({ id: "burst", weight: 6, name: "\u5355\u65E5\u7206\u53D1", desc: `\u5355\u65E5\u6700\u9AD8 ${p.peakTurns} \u8F6E\uFF08${p.peakDay}\uFF09` });
  if (p.toolTotal >= 5e4) tags.push({ id: "toolmaster", weight: 8, name: "\u5DE5\u5177\u72C2\u9B54", desc: `\u5168\u5E74 ${p.toolTotal.toLocaleString()} \u6B21\u5DE5\u5177\u8C03\u7528` });
  if (p.completionRate >= 90 && p.ended >= 100) tags.push({ id: "finisher", weight: 5, name: "\u6709\u59CB\u6709\u7EC8", desc: `\u8F6E\u6B21\u5B8C\u6210\u7387 ${p.completionRate}%` });
  const pick = (id) => tags.find((t) => t.id === id);
  let main;
  if (pick("night")) main = { id: "night", title: "\u6DF1\u591C\u9A6F\u517D\u5E08", desc: `\u4E00\u5E74\u91CC ${p.lateRatio}% \u7684\u5BF9\u8BDD\u53D1\u751F\u5728\u51CC\u6668\u3002\u522B\u4EBA\u7761\u89C9\u7684\u65F6\u5019\uFF0C\u4F60\u5728\u548C\u6A21\u578B\u8F83\u52B2\u3002` };
  else if (pick("commuter")) main = { id: "commuter", title: "\u901A\u52E4\u578B\u67B6\u6784\u5E08", desc: `\u5DE5\u4F5C\u65F6\u95F4\u9AD8\u5EA6\u89C4\u5F8B\uFF1A\u767D\u5929\u8D21\u732E\u4E86\u8FD1\u4E5D\u6210\u5BF9\u8BDD\uFF0C\u6DF1\u591C\u5360\u6BD4\u53EA\u6709 ${p.lateRatio}%\u3002\u4E0D\u9760\u71AC\u591C\u5806\u4EA7\u91CF\uFF0C\u9760 ${p.cacheHit}% \u7684\u7F13\u5B58\u547D\u4E2D\u7387\u548C ${p.toolTotal.toLocaleString()} \u6B21\u5DE5\u5177\u8C03\u7528\u7A33\u6B65\u63A8\u8FDB\u3002` };
  else if (pick("weekend")) main = { id: "weekend", title: "\u5468\u672B\u9020\u7269\u4E3B", desc: `\u5468\u672B\u8D21\u732E\u4E86 ${pctText(weekendShare)} \u7684\u5BF9\u8BDD\u3002\u5DE5\u4F5C\u65E5\u5F52\u5DE5\u4F5C\uFF0C\u5468\u672B\u624D\u662F\u4F60\u7684\u5EFA\u9020\u65F6\u95F4\u3002` };
  else if (pick("toolmaster")) main = { id: "toolmaster", title: "\u5DE5\u5177\u72C2\u9B54\u672C\u9B54", desc: `\u5168\u5E74 ${p.toolTotal.toLocaleString()} \u6B21\u5DE5\u5177\u8C03\u7528\uFF0C\u5E73\u5747\u6BCF\u4E2A\u6D3B\u8DC3\u65E5 ${Math.round(p.toolTotal / Math.max(1, p.activeDays))} \u6B21\u3002` };
  else main = { id: "steady", title: "\u7A33\u5B9A\u8F93\u51FA\u578B\u9009\u624B", desc: `${p.activeDays} \u4E2A\u6D3B\u8DC3\u65E5\u3001${p.turns.toLocaleString()} \u8F6E\u5BF9\u8BDD\uFF0C\u6CA1\u6709\u6781\u7AEF\u5CF0\u503C\uFF0C\u4F46\u4E00\u76F4\u5728\u573A\u3002` };
  const subs = tags.filter((t) => t.id !== main.id).sort((a, b) => b.weight - a.weight).slice(0, 2);
  let hash = 0;
  for (const ch of main.title) hash = (hash + (ch.codePointAt(0) ?? 0)) % 97;
  return { ...main, subs, no: hash % 13 + 1, shellShare };
}
var yrFmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
var yrFmtToken = (n) => {
  if (n >= 1e8) return `${Math.round(n / 1e7) / 10} \u4EBF`;
  if (n >= 1e4) return `${Math.round(n / 1e3) / 10} \u4E07`;
  return String(n);
};
var YR_WORKER_LABELS = ["\u642C\u7816\u4EBA", "\u71C3\u6599\u6DFB\u52A0\u8005", "\u725B\u9A6C"];
function yrWorkerLabel(p) {
  return YR_WORKER_LABELS[(p.turns ?? 0) % YR_WORKER_LABELS.length];
}
function yrHeatCells(days, peakDay) {
  const pad2 = (n) => String(n).padStart(2, "0");
  const keyOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const values = Object.values(days);
  const q = (p) => {
    const v = values.filter((n) => n > 0).sort((a, b) => a - b);
    return v.length === 0 ? 0 : v[Math.min(v.length - 1, Math.floor(v.length * p))];
  };
  const th = [q(0.4), q(0.65), q(0.85), q(0.97)];
  const level = (n) => {
    if (!n || n <= 0) return 0;
    let l = 1;
    for (let i = 0; i < th.length; i++) if (n >= th[i] && th[i] > 0) l = i + 2;
    return Math.min(4, l);
  };
  const today = /* @__PURE__ */ new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(today);
  end.setDate(end.getDate() + (6 - end.getDay()));
  const start = new Date(end);
  start.setDate(start.getDate() - 370);
  const cells = [];
  for (let i = 0; i < 371; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = keyOf(d);
    const n = days[key] ?? 0;
    cells.push({ key, n, level: key === peakDay ? "pk" : `l${level(n)}`, future: d > today });
  }
  return cells;
}
function yrPeakMonth(days) {
  const byMonth = /* @__PURE__ */ new Map();
  for (const [k, v] of Object.entries(days)) {
    const m = Number(k.slice(5, 7));
    byMonth.set(m, (byMonth.get(m) ?? 0) + v);
  }
  let best = 0;
  let bestV = 0;
  for (const [m, v] of byMonth) {
    if (v > bestV) {
      best = m;
      bestV = v;
    }
  }
  return best;
}
function yrRenderShareCard(p, persona, heat) {
  const W = 1080;
  const H = 1920;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d");
  if (g === null) throw new Error("Canvas 2D context unavailable");
  const mono = (size, weight = 600) => `${weight} ${size}px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;
  const sans = (size, weight = 700) => `${weight} ${size}px -apple-system,'PingFang SC','Microsoft YaHei',sans-serif`;
  const INK = "#14161A";
  const FG = "#6E7264";
  const PINK = "#EC4899";
  g.fillStyle = "#F7F7F2";
  g.fillRect(0, 0, W, H);
  const M = 80;
  g.fillStyle = INK;
  g.font = sans(40, 800);
  g.fillText("DSH", M, 210);
  g.font = mono(30);
  g.fillStyle = FG;
  g.textAlign = "right";
  g.fillText(`${p.year} \xB7 \u5E74 \u5EA6 \u62A5 \u544A`, W - M, 210);
  g.textAlign = "left";
  g.fillStyle = INK;
  g.font = sans(104, 700);
  g.fillText(`\u6211 \u7684 ${p.year}`, M, 380);
  g.font = mono(34);
  g.fillStyle = FG;
  g.fillText(`${yrWorkerLabel(p)} \xB7 \u4ECE ${p.firstDate ?? "\u2014"} \u76F8\u9047`, M, 458);
  g.fillText(`\u5168 \u5E74 \u4F7F \u7528 \xB7 \u622A \u81F3 ${p.generatedAt.slice(5, 7)} \u6708 ${p.generatedAt.slice(8, 10)} \u65E5`, M, 570);
  g.fillStyle = INK;
  g.font = sans(150, 800);
  g.fillText(yrFmt(p.turns), M - 6, 760);
  const giantW = g.measureText(yrFmt(p.turns)).width;
  g.font = mono(30);
  g.fillStyle = FG;
  g.fillText("\u8F6E \u5BF9 \u8BDD", M + giantW + 16, 760);
  const heatTop = 830;
  const gap = 5;
  const cell = Math.floor((W - M * 2 - gap * 52) / 53);
  const LEVELS = { l0: "#E6E6E1", l1: "#D8D8CF", l2: "#B9B9B0", l3: "#6F6F66", l4: "#2A2A26", pk: PINK };
  heat.forEach((c, i) => {
    const col = Math.floor(i / 7);
    const row = i % 7;
    g.fillStyle = LEVELS[c.future ? "l0" : c.level] ?? LEVELS.l0;
    g.fillRect(M + col * (cell + gap), heatTop + row * (cell + gap), cell, cell);
  });
  g.font = mono(22);
  g.fillStyle = FG;
  g.fillText("\u5C11", M, heatTop + 7 * (cell + gap) + 30);
  g.textAlign = "right";
  g.fillText("\u591A", W - M, heatTop + 7 * (cell + gap) + 30);
  g.textAlign = "left";
  const s4Top = heatTop + 7 * (cell + gap) + 78;
  const s4 = [
    ["\u6700 \u957F \u8FDE \u7EED", `${p.longestStreak} \u5929`],
    ["\u6700 \u6D3B \u8DC3 \u6708 \u4EFD", `${yrPeakMonth(p.days)} \u6708`],
    ["\u6700 \u7231 \u5468 \u51E0", ["\u5468\u65E5", "\u5468\u4E00", "\u5468\u4E8C", "\u5468\u4E09", "\u5468\u56DB", "\u5468\u4E94", "\u5468\u516D"][p.dow.indexOf(Math.max(...p.dow))]],
    ["\u6D3B \u8DC3 \u5929 \u6570", `${p.activeDays} \u5929`]
  ];
  const colW = (W - M * 2 - 3 * 40) / 4;
  s4.forEach(([label, value], i) => {
    const x = M + i * (colW + 40);
    g.fillStyle = INK;
    g.fillRect(x, s4Top, colW, 3);
    g.font = mono(24);
    g.fillStyle = FG;
    g.fillText(label, x, s4Top + 42);
    g.font = sans(46, 700);
    g.fillStyle = INK;
    g.fillText(value, x, s4Top + 100);
  });
  const barTop = s4Top + 168;
  const top = p.models.slice(0, 3);
  const modelTotal = p.models.reduce((a, [, c]) => a + c, 0);
  if (top.length > 0 && modelTotal > 0) {
    g.fillStyle = PINK;
    g.fillRect(M, barTop, W - M * 2, 44);
    g.fillStyle = "#fff";
    g.font = mono(26, 600);
    g.fillText(top[0][0], M + 18, barTop + 31);
    g.textAlign = "right";
    g.fillText(`${Math.round(top[0][1] / modelTotal * 100)}%`, W - M - 18, barTop + 31);
    g.textAlign = "left";
    top.slice(1).forEach(([name, count], i) => {
      const y = barTop + 62 + i * 34;
      g.font = mono(20);
      g.fillStyle = FG;
      g.fillText(`${name} \xB7 ${Math.round(count / modelTotal * 100)}%`, M, y + 8);
      g.fillStyle = INK;
      g.fillRect(M, y + 16, (W - M * 2) * (count / top[0][1]), 12);
    });
  }
  const capY = H - 330;
  g.fillStyle = FG;
  g.font = mono(24);
  g.fillText("\u5E74 \u5EA6 \u79F0 \u53F7", M, capY);
  g.font = mono(26);
  g.fillText(persona.subs[0]?.desc ?? "", M, capY + 42);
  g.fillStyle = PINK;
  g.font = sans(64, 800);
  g.textAlign = "right";
  g.fillText(persona.title, W - M, capY + 52);
  g.textAlign = "left";
  g.strokeStyle = "rgba(20,22,26,.18)";
  g.beginPath();
  g.moveTo(M, H - 132.5);
  g.lineTo(W - M, H - 132.5);
  g.stroke();
  g.font = mono(24);
  g.fillStyle = FG;
  g.fillText("dsh \xB7 \u672C \u673A \u4F1A \u8BDD \u65E5 \u5FD7", M, H - 76);
  g.textAlign = "right";
  g.fillText(`\u53EA \u8BFB \xB7 ${p.generatedAt.slice(0, 10)} \u751F \u6210`, W - M, H - 76);
  g.textAlign = "left";
  return cv;
}
function makeYearReportOverlay(React2) {
  const h = React2.createElement;
  const CLOSE_SVG = h(
    "svg",
    { viewBox: "0 0 16 16", "aria-hidden": true },
    h("path", { d: "m4 4 8 8M12 4l-8 8", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" })
  );
  const DOW_NAMES = ["\u5468\u65E5", "\u5468\u4E00", "\u5468\u4E8C", "\u5468\u4E09", "\u5468\u56DB", "\u5468\u4E94", "\u5468\u516D"];
  const DOW_MON_FIRST = [1, 2, 3, 4, 5, 6, 0];
  const BALL_COLORS = ["#F05B9A", "#F5C84C", "#4FAE6A", "#8A6FE8", "#F28A3C", "#2E6BE6", "#E8443A"];
  const fmtDay = (k) => k ? `${Number(k.slice(5, 7))}\u6708${Number(k.slice(8, 10))}\u65E5` : "\u2014";
  const dowNameOf = (k) => DOW_NAMES[(/* @__PURE__ */ new Date(`${k}T00:00:00`)).getDay()];
  const Cat = ({ style }) => h(
    "div",
    { className: "cat", style },
    h("i", { className: "ear l" }),
    h("i", { className: "ear r" }),
    h("div", { className: "head" }),
    h("i", { className: "eye l" }),
    h("i", { className: "eye r" }),
    h("i", { className: "blush l" }),
    h("i", { className: "blush r" }),
    h("i", { className: "tail" })
  );
  Cat.displayName = "YrCat";
  const TopBar = ({ page, chapter, eggText, onGo }) => h(
    "div",
    null,
    h(
      "div",
      { className: "topbar" },
      h(
        "div",
        { className: "dots" },
        Array.from({ length: 8 }, (_, i) => h("i", {
          key: i,
          className: `c${i + 1}${i + 1 <= page ? " done" : ""}${i + 1 === page ? " cur" : ""}`,
          onClick: () => onGo(i)
        }))
      ),
      h("div", { className: "top-icons" }, "\u2606 \u25B6")
    ),
    h(
      "div",
      { className: "topbar2" },
      h("div", { className: "chapter" }, chapter),
      h("div", null, h("span", { className: "egg" }, eggText))
    )
  );
  TopBar.displayName = "YrTopBar";
  const Capsule = ({ left, mid, right, onNext }) => h(
    "button",
    { type: "button", className: "capsule-cta", onClick: onNext },
    h("b", null, left),
    h("span", null, mid),
    h("span", null, right ?? "\u2191")
  );
  Capsule.displayName = "YrCapsule";
  function YrReport({ payload, onClose }) {
    const persona = React2.useMemo(() => yrPersonaOf(payload), [payload]);
    const heat = React2.useMemo(() => yrHeatCells(payload.days ?? {}, payload.peakDay), [payload]);
    const [slide, setSlide] = React2.useState(0);
    const [notice, setNotice] = React2.useState("");
    const noticeTimer = React2.useRef(0);
    const say = (text) => {
      setNotice(text);
      clearTimeout(noticeTimer.current);
      noticeTimer.current = setTimeout(() => setNotice(""), 3200);
    };
    React2.useEffect(() => () => clearTimeout(noticeTimer.current), []);
    const go = (i) => setSlide(Math.max(0, Math.min(7, i)));
    const next = () => setSlide((s) => Math.min(7, s + 1));
    React2.useEffect(() => {
      const onKey = (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " ") setSlide((s) => Math.min(7, s + 1));
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") setSlide((s) => Math.max(0, s - 1));
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, []);
    const days = payload.days ?? {};
    const monthTotals = Array(12).fill(0);
    for (const [k, v] of Object.entries(days)) monthTotals[Number(k.slice(5, 7)) - 1] += v;
    const monthsActive = monthTotals.filter((v) => v > 0).length;
    const monthMax = Math.max(...monthTotals);
    const peakMonth = yrPeakMonth(days);
    const dowPeakIdx = payload.dow.indexOf(Math.max(...payload.dow));
    const dowPeak = DOW_NAMES[dowPeakIdx];
    const dowMonFirst = DOW_MON_FIRST.map((i) => payload.dow[i] ?? 0);
    const dowMax = Math.max(...dowMonFirst);
    const avg = payload.activeDays > 0 ? Math.round(payload.turns / payload.activeDays) : 0;
    const peakPct = payload.turns > 0 ? Math.max(1, Math.round(payload.peakTurns / payload.turns * 100)) : 0;
    const egg = eggCollectionInfo();
    const eggText = `\u{1F381} \u5F69\u86CB ${egg.litCount}/${egg.total}`;
    const accountLabel = yrWorkerLabel(payload);
    const shellPct = Math.round((persona.shellShare ?? 0) * 100);
    const top3 = payload.tools.slice(0, 3);
    const top1Pct = payload.toolTotal > 0 && top3.length > 0 ? Math.round(top3[0][1] / payload.toolTotal * 100) : 0;
    const topModels = payload.models.slice(0, 5);
    const modelTotal = payload.models.reduce((a, [, c]) => a + c, 0);
    const untilText = `${Number(payload.generatedAt.slice(5, 7))} \u6708 ${Number(payload.generatedAt.slice(8, 10))} \u65E5`;
    const monthLv = (v) => v <= 0 ? "" : v === monthMax ? "lv4" : v >= monthMax * 0.5 ? "lv3" : v >= monthMax * 0.25 ? "lv2" : "lv1";
    const streakTail = payload.longestStreak >= 14 ? "\uFF0C\u5DF2\u7ECF\u8D85\u8FC7\u4E24\u5468" : payload.longestStreak >= 10 ? "\uFF0C\u5FEB\u9876\u6EE1\u4E24\u5468" : payload.longestStreak >= 7 ? "\uFF0C\u5DF2\u7ECF\u9876\u6EE1\u4E00\u6574\u5468" : "\uFF0C\u518D\u52A0\u628A\u52B2\u5C31\u6EE1\u4E00\u5468";
    const saveCard = () => {
      try {
        yrRenderShareCard(payload, persona, heat).toBlob((blob) => {
          if (blob === null) {
            say("\u751F\u6210\u56FE\u7247\u5931\u8D25");
            return;
          }
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = `dsh-${payload.year}-year-report.png`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 5e3);
          say("\u5DF2\u4FDD\u5B58 1080\xD71920 PNG \u5206\u4EAB\u5361");
        }, "image/png");
      } catch {
        say("\u751F\u6210\u56FE\u7247\u5931\u8D25");
      }
    };
    const copyCard = async () => {
      try {
        const blob = await new Promise((resolve) => yrRenderShareCard(payload, persona, heat).toBlob(resolve, "image/png"));
        if (blob === null || typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) throw new Error("no clipboard");
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        say("\u5206\u4EAB\u5361\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F");
      } catch {
        say("\u590D\u5236\u4E0D\u53EF\u7528\uFF0C\u5DF2\u6539\u4E3A\u4FDD\u5B58\u56FE\u7247");
        saveCard();
      }
    };
    const p8heat = heat.slice(-294);
    const slides = [
      /* 01 封面 */
      h(
        "section",
        { key: "p1", className: "dsh-wb-yr-card p1" },
        h(TopBar, { page: 1, chapter: "01 \xB7 \u5C01\u9762", eggText, onGo: go }),
        h(
          "div",
          { className: "logo-row" },
          h("div", { className: "logo-g" }, "D"),
          h("div", { className: "logo-tag" }, `DSH \xB7 ${payload.year} \u5E74\u5EA6\u62A5\u544A`)
        ),
        h("h1", { className: "h1" }, "\u5E38\u9A7B\u7684\u4E00\u5E74"),
        h("p", { className: "sub" }, monthsActive >= 2 ? `\u76F8\u9047\u7684 ${monthsActive} \u4E2A\u6708\u91CC\uFF0C\u6709 ${payload.activeDays} \u5929\u90FD\u6709\u4F60\u7684\u8EAB\u5F71` : `\u4ECE ${payload.firstDate ?? "\u2014"} \u76F8\u9047\uFF0C${payload.activeDays} \u5929\u90FD\u6709\u4F60\u7684\u8EAB\u5F71`),
        h("div", { className: "giant" }, String(payload.year)),
        h(
          "div",
          { className: "scene" },
          h("div", { className: "cloud", style: { left: "10px", top: "24px", width: "86px", height: "26px" } }),
          h("div", { className: "cloud", style: { right: "34px", top: "0", width: "64px", height: "20px" } }),
          h("span", { className: "star", style: { left: "150px", top: "10px" } }, "\u2726"),
          h("span", { className: "star", style: { right: "100px", top: "60px", fontSize: "12px" } }, "\u2726"),
          h("div", { className: "balloon b1" }),
          h("div", { className: "balloon b2" }),
          h("div", { className: "balloon b3" }),
          h(Cat, null)
        ),
        h(Capsule, { left: `${payload.year} \xB7 \u5E74\u5EA6\u62A5\u544A`, mid: "\u4E0B\u4E00\u7AE0 \xB7 \u5168\u5E74\u5BF9\u8BDD", right: `\u4E0A\u6ED1 \xB7 \u5171 8 \u7AE0 \u2191`, onNext: next })
      ),
      /* 02 全年对话 */
      h(
        "section",
        { key: "p2", className: "dsh-wb-yr-card p2" },
        h(TopBar, { page: 2, chapter: "02 \xB7 \u5168\u5E74\u5BF9\u8BDD", eggText, onGo: go }),
        h("div", { className: "eyebrow" }, "YEAR IN CONVERSATION"),
        h("div", { className: "giant" }, yrFmt(payload.turns), h("small", null, "\u8F6E\u5BF9\u8BDD")),
        h("p", { className: "sub", style: { color: "#6D7385" } }, `\u65E5\u5747 ${avg} \u8F6E\uFF0C\u6BCF\u4E00\u8F6E\u90FD\u7B97\u6570`),
        h(
          "div",
          { className: "months" },
          peakMonth > 0 ? h(
            "div",
            { className: "sticker" },
            `${peakMonth}\u6708\u6700\u5FD9`,
            h("small", null, `${fmtDay(payload.peakDay)} \xB7 ${payload.peakTurns}\u8F6E`)
          ) : null,
          monthTotals.map((v, i) => h(
            "div",
            { key: i, className: `m-cell ${monthLv(v)}` },
            v > 0 ? h("b", null, yrFmt(v)) : null,
            h("span", null, `${i + 1}\u6708`)
          ))
        ),
        h(
          "div",
          { className: "p2-foot" },
          h(
            "div",
            { className: "mini-stats" },
            h("div", null, h("small", null, "\u6D3B\u8DC3\u5929\u6570"), h("b", null, String(payload.activeDays))),
            h("div", null, h("small", null, "\u6D3B\u8DC3\u65E5\u5E73\u5747"), h("b", null, String(avg)))
          ),
          h(Cat, null)
        ),
        h(Capsule, { left: "02 \xB7 \u5168\u5E74\u5BF9\u8BDD", mid: "\u4E0B\u4E00\u7AE0 \xB7 \u6700\u5FD9\u7684\u4E00\u5929", onNext: next })
      ),
      /* 03 最忙的一天 */
      h(
        "section",
        { key: "p3", className: "dsh-wb-yr-card p3" },
        h(TopBar, { page: 3, chapter: "03 \xB7 \u6700\u5FD9\u7684\u4E00\u5929", eggText, onGo: go }),
        h("div", { className: "eyebrow" }, "PEAK DAY"),
        h("div", { className: "giant" }, String(payload.peakTurns), h("small", null, "\u8F6E")),
        h("h1", { className: "h1", style: { fontSize: "28px", marginTop: "12px" } }, "\u683C\u5916\u4EAE\u773C\u7684\u4E00\u5929"),
        h(
          "p",
          { className: "sub" },
          `${fmtDay(payload.peakDay)} \xB7 ${dowNameOf(payload.peakDay)}`,
          h("br", null),
          `\u4E00\u5929\u5C31\u62FF\u4E0B\u5168\u5E74 ${peakPct}% \u7684\u5BF9\u8BDD`
        ),
        h("span", { className: "star", style: { right: "140px", top: "180px" } }, "\u2726"),
        h("span", { className: "star", style: { right: "60px", top: "150px", fontSize: "12px" } }, "\u2726"),
        h("div", { className: "tower" }),
        h(Cat, null),
        h("div", { className: "clock" }),
        h(
          "div",
          { className: "week" },
          dowMonFirst.map((v, i) => h(
            "div",
            { key: i, className: `wk${v === dowMax && v > 0 ? " hot" : ""}` },
            h("i", { style: { height: `${Math.max(4, Math.round(v / Math.max(1, dowMax) * 72))}px` } }),
            h("span", null, `\u5468${"\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u65E5"[i]}`)
          ))
        ),
        h(Capsule, { left: "03 \xB7 \u6700\u5FD9\u7684\u4E00\u5929", mid: "\u4E0A\u6ED1\u770B\u4E0B\u4E00\u9875", onNext: next })
      ),
      /* 04 最长连续 */
      h(
        "section",
        { key: "p4", className: "dsh-wb-yr-card p4" },
        h(TopBar, { page: 4, chapter: "04 \xB7 \u6700\u957F\u8FDE\u7EED", eggText, onGo: go }),
        h("div", { className: "eyebrow" }, "LONGEST STREAK"),
        h("div", { className: "giant" }, String(payload.longestStreak), h("small", null, "\u5929 \xB7 \u4E0D\u95F4\u65AD")),
        h(
          "p",
          { className: "sub", style: { color: "#6D7385" } },
          payload.streakFrom !== null && payload.streakFrom !== void 0 ? `\u4ECE ${fmtDay(payload.streakFrom ?? "")} \u5230 ${fmtDay(payload.streakTo ?? "")}` : "\u8FD8\u6CA1\u6709\u8FDE\u6210\u4E32\u7684\u8BB0\u5F55",
          h("br", null),
          `${Math.min(payload.longestStreak, 13)} \u9897\u6BDB\u7403\u8FDE\u6210\u4E00\u4E32${payload.longestStreak > 0 ? streakTail : ""}`
        ),
        h(Cat, null),
        h(
          "div",
          { className: "caterpillar" },
          Array.from({ length: Math.min(Math.max(payload.longestStreak, 0), 13) }, (_, b) => h("i", { key: b, className: "ball", style: { background: BALL_COLORS[b % BALL_COLORS.length] } }))
        ),
        h("div", { className: "worm-note" }, "\u6478\u6478\u6BDB\u866B"),
        h(Capsule, { left: "04 \xB7 \u6700\u957F\u8FDE\u7EED", mid: "\u4E0B\u4E00\u7AE0 \xB7 \u5BF9\u8BDD\u7684\u8282\u594F", onNext: next })
      ),
      /* 05 token 消耗 */
      h(
        "section",
        { key: "p5", className: "dsh-wb-yr-card p5" },
        h(TopBar, { page: 5, chapter: "05 \xB7 token \u6D88\u8017", eggText, onGo: go }),
        h("div", { className: "eyebrow" }, "TOKEN BILL"),
        h("h1", { className: "h1", style: { fontSize: "26px" } }, "\u71C3\u6599\u90FD\u70E7\u5728\u54EA\u4E86"),
        h("div", { className: "giant" }, yrFmtToken(payload.tin + payload.tout + payload.tcache), h("small", null, "token")),
        h("p", { className: "sub" }, `\u8F6E\u6B21\u5B8C\u6210\u7387 ${payload.completionRate}%\uFF0C\u6709\u59CB\u6709\u7EC8`),
        h(
          "div",
          { className: "fuel" },
          h(
            "div",
            {
              className: "donut",
              style: { background: `conic-gradient(#F25D95 ${payload.cacheHit}%, rgba(255,255,255,.18) 0)` }
            },
            h("b", null, `${payload.cacheHit}%`),
            h("small", null, "\u7F13\u5B58\u547D\u4E2D\u7387")
          ),
          h(
            "div",
            { className: "fuel-stats" },
            h("div", null, h("small", null, "\u8F93\u5165"), h("b", null, yrFmtToken(payload.tin))),
            h("div", null, h("small", null, "\u8F93\u51FA"), h("b", null, yrFmtToken(payload.tout))),
            h("div", null, h("small", null, "\u7F13\u5B58\u8BFB"), h("b", null, yrFmtToken(payload.tcache)))
          )
        ),
        h(Cat, null),
        h(Capsule, { left: "05 \xB7 token \u6D88\u8017", mid: "\u4E0B\u4E00\u7AE0 \xB7 \u8D81\u624B\u5DE5\u5177", onNext: next })
      ),
      /* 06 趁手工具 */
      h(
        "section",
        { key: "p6", className: "dsh-wb-yr-card p6" },
        h(TopBar, { page: 6, chapter: "06 \xB7 \u8D81\u624B\u5DE5\u5177", eggText, onGo: go }),
        h("div", { className: "eyebrow" }, "FAVORITE TOOL"),
        h("h1", { className: "h1", style: { fontSize: "26px" } }, shellPct >= 50 ? "\u547D\u4EE4\u884C\u539F\u4F4F\u6C11" : "\u5934\u53F7\u8D81\u624B\u5DE5\u5177"),
        h("div", { className: "giant" }, top3.length > 0 ? top3[0][0] : "\u2014"),
        h(
          "p",
          { className: "sub" },
          `\u5360\u5168\u90E8\u5DE5\u5177\u8C03\u7528\u7684 ${top1Pct}%`,
          h("br", null),
          shellPct >= 50 ? `shell \u4E09\u5144\u5F1F\u5408\u8BA1 ${shellPct}%\uFF0C\u7EC8\u7AEF\u5C31\u662F\u4F60\u7684\u5BB6` : `\u5168\u5E74 ${yrFmt(payload.toolTotal)} \u6B21\u5DE5\u5177\u8C03\u7528`
        ),
        h(
          "div",
          { className: "balloons" },
          top3.length > 0 ? h(
            "div",
            { className: "bl bl1" },
            h("b", null, `${top1Pct}%`),
            h("small", null, top3[0][0])
          ) : null,
          top3.length > 1 ? h(
            "div",
            { className: "bl bl2" },
            h("b", null, `${Math.round(top3[1][1] / payload.toolTotal * 100)}%`),
            h("small", null, top3[1][0])
          ) : null,
          top3.length > 2 ? h(
            "div",
            { className: "bl bl3" },
            h("b", null, `${Math.round(top3[2][1] / payload.toolTotal * 100)}%`),
            h("small", null, top3[2][0])
          ) : null,
          h(
            "div",
            { className: "palette" },
            h("i", { style: { left: "10px", top: "12px", background: "#F05B9A" } }),
            h("i", { style: { left: "26px", top: "8px", background: "#F5C84C" } }),
            h("i", { style: { right: "12px", top: "14px", background: "#4FAE6A" } }),
            h("i", { style: { left: "18px", bottom: "10px", background: "#8A6FE8" } })
          ),
          h(Cat, null)
        ),
        h(Capsule, { left: "06 \xB7 \u8D81\u624B\u5DE5\u5177", mid: "\u4E0B\u4E00\u7AE0 \xB7 \u65B0\u7684\u7586\u571F", onNext: next })
      ),
      /* 07 新的疆土 */
      h(
        "section",
        { key: "p7", className: "dsh-wb-yr-card p7" },
        h(TopBar, { page: 7, chapter: "07 \xB7 \u65B0\u7684\u7586\u571F", eggText, onGo: go }),
        h("div", { className: "eyebrow" }, "NEW TERRITORY"),
        h("div", { className: "giant" }, String(payload.cwds), h("small", null, "\u4E2A\u5DE5\u4F5C\u533A")),
        h("p", { className: "sub" }, `${payload.cwds} \u9897\u79CD\u5B50\u5DF2\u7ECF\u53D1\u82BD`, h("br", null), "\u6BCF\u4E00\u4E2A\u90FD\u662F\u65B0\u7684\u5F00\u59CB"),
        h(
          "div",
          { className: "field" },
          h("span", { className: "maple" }, "\u{1F341}"),
          h(Cat, null),
          h("div", { className: "can" }),
          h("i", { className: "drop", style: { left: "150px", bottom: "118px" } }),
          h("i", { className: "drop", style: { left: "162px", bottom: "106px" } }),
          h("i", { className: "drop", style: { left: "172px", bottom: "96px" } }),
          h(
            "div",
            { className: "sprouts" },
            h("div", { className: "sprout" }, h("i", { className: "flower", style: { background: "#F05B9A" } }), h("i", { className: "stem" })),
            h("div", { className: "sprout" }, h("i", { className: "leaf" }), h("i", { className: "stem", style: { height: "20px" } })),
            h("div", { className: "sprout" }, h("i", { className: "flower", style: { background: "#F5C84C" } }), h("i", { className: "stem", style: { height: "32px" } })),
            h("div", { className: "sprout" }, h("i", { className: "leaf" }), h("i", { className: "stem", style: { height: "18px" } })),
            h("div", { className: "sprout" }, h("i", { className: "flower", style: { background: "#8A6FE8" } }), h("i", { className: "stem" })),
            h("div", { className: "sprout" }, h("i", { className: "flower", style: { background: "#F28A3C" } }), h("i", { className: "stem", style: { height: "24px" } }))
          ),
          h(Capsule, { left: "07 \xB7 \u65B0\u7684\u7586\u571F", mid: "\u6700\u540E\u4E00\u7AE0 \xB7 \u6211\u7684 2026", onNext: next })
        )
      ),
      /* 08 DSH 极简收尾页 */
      h(
        "section",
        { key: "p8", className: "dsh-wb-yr-card p8" },
        h("div", { className: "d-hd" }, h("b", null, "DSH"), h("span", null, `${payload.year} \xB7 \u5E74\u5EA6\u62A5\u544A`)),
        h("div", { className: "d-title" }, `\u6211\u7684 ${payload.year}`),
        h("div", { className: "d-user" }, `${accountLabel} \xB7 \u4ECE ${payload.firstDate ?? "\u2014"} \u76F8\u9047`),
        h("div", { className: "d-range" }, `\u5168\u5E74\u4F7F\u7528 \xB7 \u622A\u81F3 ${untilText}`),
        h("div", { className: "d-giant" }, h("b", null, yrFmt(payload.turns)), h("span", null, "\u8F6E \u5BF9 \u8BDD")),
        h(
          "div",
          { className: "d-heat" },
          p8heat.map((c) => h("i", {
            key: c.key,
            className: c.future ? "" : c.level === "pk" ? "pk" : c.level === "l4" ? "a3" : c.level === "l3" ? "a2" : c.level === "l2" ? "a1" : c.level === "l1" ? "a1" : "",
            title: `${c.key} \xB7 ${c.n} \u8F6E`
          }))
        ),
        h("div", { className: "d-heatnote" }, h("span", null, "\u5C11"), h("span", null, "\u591A")),
        h(
          "div",
          { className: "d-s4" },
          h("div", null, h("small", null, "\u6700\u957F\u8FDE\u7EED"), h("b", null, `${payload.longestStreak} \u5929`)),
          h("div", null, h("small", null, "\u6700\u6D3B\u8DC3\u6708\u4EFD"), h("b", null, `${peakMonth} \u6708`)),
          h("div", null, h("small", null, "\u6700\u7231\u5468\u51E0"), h("b", null, dowPeak)),
          h("div", null, h("small", null, "\u6D3B\u8DC3\u5929\u6570"), h("b", null, `${payload.activeDays} \u5929`))
        ),
        topModels.length > 0 ? h(
          "div",
          { className: "d-bar1" },
          h("span", null, topModels[0][0]),
          h("span", null, `${Math.round(topModels[0][1] / modelTotal * 100)}%`)
        ) : null,
        topModels.slice(1).map(([name, count]) => h(
          "div",
          { className: "d-bar2", key: name },
          h(
            "div",
            { className: "lab" },
            h("em", null, name),
            h("span", null, `${Math.round(count / modelTotal * 100)}%`)
          ),
          h("i", { style: { width: `${Math.max(4, Math.round(count / topModels[0][1] * 100))}%` } })
        )),
        h(
          "div",
          { className: "d-title2" },
          h(
            "div",
            null,
            h("small", null, "\u5E74 \u5EA6 \u79F0 \u53F7"),
            h("p", null, persona.subs[0]?.desc ?? `${payload.activeDays} \u4E2A\u6D3B\u8DC3\u65E5`)
          ),
          h("b", null, persona.title)
        ),
        h(
          "div",
          { className: "d-ft" },
          h("span", null, "dsh \xB7 \u672C\u673A\u4F1A\u8BDD\u65E5\u5FD7"),
          h("span", null, `\u53EA\u8BFB \xB7 ${payload.generatedAt.slice(0, 10)} \u751F\u6210`)
        )
      )
    ];
    return h(
      "div",
      { className: "dsh-wb-yr-navy" },
      h("button", { type: "button", className: "dsh-wb-yr-close", onClick: onClose, "aria-label": "\u5173\u95ED\u5E74\u62A5" }, CLOSE_SVG),
      h(
        "div",
        { className: "dsh-wb-yr-phone" },
        h("div", { className: "dsh-wb-yr-cardwrap", key: slide }, slides[slide]),
        h(
          "div",
          { className: "actions" },
          h("button", { type: "button", className: "abtn replay", onClick: () => go(0) }, "\u91CD\u64AD"),
          h("button", { type: "button", className: "abtn save", onClick: saveCard }, "\u4FDD\u5B58\u8FD9\u4E00\u9875"),
          h("button", { type: "button", className: "abtn share", onClick: () => {
            void copyCard();
          } }, "\u5206\u4EAB\u7ED9\u597D\u53CB")
        ),
        h("div", { className: `toast${notice !== "" ? " on" : ""}` }, notice)
      )
    );
  }
  YrReport.displayName = "YrReport";
  function YrOverlay({ onClose }) {
    const [phase, setPhase] = React2.useState("loading");
    const [payload, setPayload] = React2.useState(null);
    const [prog, setProg] = React2.useState(null);
    const [round, setRound] = React2.useState(0);
    React2.useEffect(() => {
      let cancelled = false;
      fetch(YR_FETCH, { headers: { "x-dsh-workbuddy": "dsh" }, signal: AbortSignal.timeout(18e4) }).then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      }).then((data) => {
        if (cancelled) return;
        setPayload(data);
        setPhase("ready");
      }).catch(() => {
        if (!cancelled) setPhase("error");
      });
      return () => {
        cancelled = true;
      };
    }, [round]);
    React2.useEffect(() => {
      if (phase !== "loading") return void 0;
      let live = true;
      const poll = () => {
        fetch(YR_PROGRESS, { headers: { "x-dsh-workbuddy": "dsh" }, signal: AbortSignal.timeout(8e3) }).then((res) => res.ok ? res.json() : null).then((j) => {
          if (live && j !== null && Number.isSafeInteger(j.total) && j.total > 0) setProg(j);
        }).catch(() => {
        });
      };
      poll();
      const timer = setInterval(poll, 700);
      return () => {
        live = false;
        clearInterval(timer);
      };
    }, [phase, round]);
    React2.useEffect(() => {
      const onKey = (e) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", onKey);
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        window.removeEventListener("keydown", onKey);
        document.body.style.overflow = prevOverflow;
      };
    }, [onClose]);
    return h(
      "div",
      { className: "dsh-wb-yr-layer dsh-wb-yr-open" },
      phase === "ready" && payload !== null ? h(YrReport, { payload, onClose }) : h(
        "div",
        { className: "dsh-wb-yr-navy" },
        h("button", { type: "button", className: "dsh-wb-yr-close", onClick: onClose, "aria-label": "\u5173\u95ED\u5E74\u62A5" }, CLOSE_SVG),
        h(
          "div",
          { className: "dsh-wb-yr-phone" },
          h(
            "div",
            { className: "loading" },
            phase === "loading" ? h(
              "div",
              null,
              h(
                "div",
                { className: "load-line" },
                prog !== null && prog.total > 0 ? `\u5DF2\u626B\u63CF ${prog.done} / ${prog.total} \u4E2A\u4F1A\u8BDD\u6587\u4EF6 \xB7 ${Math.round(prog.done / prog.total * 100)}%` : "\u6B63\u5728\u626B\u63CF\u672C\u673A\u4F1A\u8BDD\u65E5\u5FD7\u2026"
              ),
              h(
                "div",
                { className: `loadbar${prog !== null && prog.total > 0 ? "" : " ind"}` },
                h("i", prog !== null && prog.total > 0 ? { style: { width: `${Math.round(prog.done / prog.total * 100)}%` } } : null)
              ),
              h("div", { className: "load-note" }, "\u9996\u6B21\u5168\u91CF\u626B\u63CF\u7EA6\u9700\u534A\u5206\u949F\uFF0C\u4E4B\u540E\u53EA\u91CD\u626B\u53D8\u52A8\u6587\u4EF6")
            ) : h(
              "div",
              { className: "load-err" },
              "\u5E74\u62A5\u6570\u636E\u52A0\u8F7D\u5931\u8D25\uFF08\u9996\u6B21\u626B\u63CF\u5168\u91CF\u65E5\u5FD7\u53EF\u80FD\u9700\u8981\u4E00\u4E24\u5206\u949F\uFF09",
              h("button", { type: "button", onClick: () => {
                setPhase("loading");
                setRound((x) => x + 1);
              } }, "\u91CD\u8BD5")
            )
          )
        )
      )
    );
  }
  return YrOverlay;
}
function makeYearReportEntry(React2) {
  const h = React2.createElement;
  const YrOverlay = makeYearReportOverlay(React2);
  const YR_ICON = h(
    "svg",
    { viewBox: "0 0 16 16", "aria-hidden": true },
    h("rect", { x: 2.5, y: 3, width: 11, height: 10.5, rx: 1.5, fill: "none", stroke: "currentColor", strokeWidth: 1.2 }),
    h("path", { d: "M2.5 6h11", stroke: "currentColor", strokeWidth: 1.2 }),
    h("path", { d: "M5.2 8.6v3M8 7.6v4M10.8 9.6v2", stroke: "currentColor", strokeWidth: 1.2, strokeLinecap: "round" })
  );
  return function WorkBuddyYearReportEntry() {
    const [open, setOpen] = React2.useState(false);
    const [, force] = React2.useReducer((x) => x + 1, 0);
    React2.useEffect(() => {
      const fn = () => force();
      gateListeners.add(fn);
      return () => {
        gateListeners.delete(fn);
      };
    }, []);
    const inHero = document.querySelector('[class*="composerHero"]') !== null;
    if (!petsEnabled() || Date.now() >= YR_DEADLINE || !inHero) return null;
    return h(
      "div",
      { style: { display: "contents" } },
      h("button", {
        type: "button",
        className: "dsh-wb-yr-entry",
        title: "2026 \u5E74\u5EA6\u4F7F\u7528\u62A5\u544A",
        "aria-label": "\u5E74\u5EA6\u4F7F\u7528\u62A5\u544A",
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        onClick: () => setOpen(true)
      }, YR_ICON),
      open ? h(YrOverlay, { onClose: () => setOpen(false) }) : null
    );
  };
}
var YR_BUBBLE_KEY = "dsh-workbuddy-theme:yr-bubble";
function yrBubbleDismissed() {
  try {
    return localStorage.getItem(YR_BUBBLE_KEY) === "1";
  } catch {
    return false;
  }
}
function makeYearReportBubble(React2) {
  const h = React2.createElement;
  const YrOverlay = makeYearReportOverlay(React2);
  return function WorkBuddyYearReportBubble() {
    const [open, setOpen] = React2.useState(false);
    const [dismissed, setDismissed] = React2.useState(yrBubbleDismissed);
    const [, force] = React2.useReducer((x) => x + 1, 0);
    React2.useEffect(() => {
      const fn = () => force();
      gateListeners.add(fn);
      return () => {
        gateListeners.delete(fn);
      };
    }, []);
    if (!petsEnabled() || Date.now() >= YR_DEADLINE || dismissed) return null;
    const dismiss = (event) => {
      event.stopPropagation();
      try {
        localStorage.setItem(YR_BUBBLE_KEY, "1");
      } catch {
      }
      setDismissed(true);
    };
    return h(
      "div",
      { style: { display: "contents" } },
      h(
        "div",
        {
          className: "dsh-wb-yr-bubble",
          role: "button",
          tabIndex: 0,
          "aria-label": "\u6253\u5F00\u4F60\u7684 2026 \u5E74\u5EA6\u4F7F\u7528\u62A5\u544A",
          onClick: () => setOpen(true),
          onKeyDown: (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            setOpen(true);
          }
        },
        h("span", { className: "dsh-wb-yr-bubble-text" }, "\u4F60\u7684 2026 \u5E74\u62A5\u51FA\u7089\u4E86"),
        h("span", { className: "dsh-wb-yr-bubble-cta" }, "\u70B9\u51FB\u67E5\u770B \u2192"),
        h("button", {
          type: "button",
          className: "dsh-wb-yr-bubble-x",
          "aria-label": "\u5173\u95ED\u5E76\u4E0D\u518D\u63D0\u793A",
          title: "\u5173\u95ED\u5E76\u4E0D\u518D\u63D0\u793A",
          onClick: dismiss
        }, "\xD7")
      ),
      open ? h(YrOverlay, { onClose: () => setOpen(false) }) : null
    );
  };
}

// src/client/perch.ts
function readPerchBest(key) {
  try {
    const n = Number(localStorage.getItem(key));
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}
function makePerch(React2) {
  let lastPet = null;
  const YearReportBubble = makeYearReportBubble(React2);
  return function WorkBuddyPerch() {
    const h = React2.createElement;
    const [pet, setPet] = React2.useState(lastPet);
    const [cardOpen, setCardOpen] = React2.useState(false);
    const [balanceBubble, setBalanceBubble] = React2.useState([]);
    const [, force] = React2.useReducer((x) => x + 1, 0);
    const pressRef = React2.useRef(null);
    const idRef = React2.useRef(null);
    const perchRef = React2.useRef(null);
    React2.useEffect(() => {
      let live = true;
      let initialized = false;
      let signature = "";
      let previousWallets = [];
      let poll = null;
      let hide = null;
      const visible = () => {
        const node = perchRef.current;
        if (node === null || node.getClientRects().length === 0) return false;
        const style = getComputedStyle(node);
        return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0;
      };
      const pull = async () => {
        let info = null;
        try {
          const response = await fetch("/dsh-familiars/activity/focus", { headers: { "x-dsh-workbuddy": "dsh" }, cache: "no-store" });
          if (response.ok) info = await response.json();
        } catch {
        }
        if (!live) return;
        const session = info?.session;
        const supported = info?.model?.provider === "deepseek-official" || info?.model?.provider === "deepseek-account";
        const nextSignature = session === null || session === void 0 ? "" : [session.id, session.turns, session.updatedAt, session.lastTurnTokens, session.status].join(":");
        const balance = info?.balance;
        const nextWallets = supported && Array.isArray(balance?.wallets) ? balance.wallets : [];
        if (!supported) {
          initialized = false;
          signature = "";
          previousWallets = [];
          setBalanceBubble([]);
          if (live) poll = setTimeout(() => {
            void pull();
          }, 1500);
          return;
        }
        const isNewTurn = initialized && nextSignature !== "" && nextSignature !== signature && session?.status !== "running";
        const beforeTurnWallets = previousWallets;
        const tokens = Number(session?.lastTurnTokens);
        signature = nextSignature;
        initialized = true;
        if (nextWallets.length > 0) previousWallets = nextWallets;
        if (isNewTurn && visible() && balanceAutoEnabled() && Number.isFinite(tokens) && tokens > 0) {
          try {
            const state = await refreshBalance();
            if (live && visible() && state.supported && state.updatedAt > 0 && Date.now() - state.updatedAt <= 10 * 6e4) {
              const confirmed = balanceDifference(beforeTurnWallets, state.wallets);
              previousWallets = state.wallets;
              setBalanceBubble(balanceLines(state, tokens, confirmed));
              if (hide !== null) clearTimeout(hide);
              hide = setTimeout(() => {
                if (live) setBalanceBubble([]);
              }, 8e3);
            }
          } catch {
          }
        }
        if (live) poll = setTimeout(() => {
          void pull();
        }, 1500);
      };
      void pull();
      return () => {
        live = false;
        if (poll !== null) clearTimeout(poll);
        if (hide !== null) clearTimeout(hide);
      };
    }, []);
    React2.useEffect(() => {
      let live = true;
      const load = () => {
        petInfo().then((info) => {
          if (!live) return;
          lastPet = selectedPet(info);
          setPet(lastPet);
        });
      };
      load();
      petListeners.add(load);
      gateListeners.add(force);
      return () => {
        live = false;
        petListeners.delete(load);
        gateListeners.delete(force);
        if (pressRef.current !== null && pressRef.current.timer !== null) {
          clearTimeout(pressRef.current.timer);
        }
      };
    }, []);
    React2.useEffect(() => {
      if (!cardOpen) return void 0;
      const onDocDown = (event) => {
        const target = event.target instanceof Element ? event.target : null;
        if (target !== null && target.closest(".dsh-wb-perch") !== null) return;
        if (idRef.current !== null && !idRef.current.contains(event.target)) setCardOpen(false);
      };
      document.addEventListener("mousedown", onDocDown);
      return () => document.removeEventListener("mousedown", onDocDown);
    }, [cardOpen]);
    if (pet === null) return null;
    const onPointerDown = (event) => {
      if (event.button !== 0) return;
      pressRef.current = {
        at: Date.now(),
        moved: false,
        long: false,
        startX: event.clientX,
        startY: event.clientY,
        timer: setTimeout(() => {
          if (pressRef.current === null || pressRef.current.moved) return;
          pressRef.current.long = true;
          pressRef.current.timer = null;
          const text = eggsPerchFortune(pet.name);
          if (text !== null) eggShowPerchNote(text);
        }, 2e3)
      };
    };
    const onPointerMove = (event) => {
      const press = pressRef.current;
      if (press === null || press.moved) return;
      const dx = event.clientX - press.startX;
      const dy = event.clientY - press.startY;
      if (Math.abs(dx) + Math.abs(dy) > 8) {
        press.moved = true;
        if (press.timer !== null) {
          clearTimeout(press.timer);
          press.timer = null;
        }
      }
    };
    const onPointerUp = () => {
      const press = pressRef.current;
      if (press === null) return;
      pressRef.current = null;
      if (press.timer !== null) clearTimeout(press.timer);
      const dt = Date.now() - press.at;
      if (press.long) return;
      if (press.moved) return;
      if (dt < 300) {
        setCardOpen(false);
        openFamiliarsSettings();
        eggsOnPerchClick();
      }
    };
    const onContextMenu = (event) => {
      event.preventDefault();
      setCardOpen((open) => !open);
    };
    const onPointerCancel = () => {
      const press = pressRef.current;
      if (press !== null && press.timer !== null) clearTimeout(press.timer);
      pressRef.current = null;
    };
    const onClick = (event) => {
      if (event.detail === 0) openFamiliarsSettings();
    };
    const idRow = (label, value) => h(
      "div",
      { className: "dsh-wb-perch-idrow" },
      h("span", null, label),
      h("span", null, value)
    );
    const snakeBest = readPerchBest("dsh-workbuddy-theme:snake-best");
    const tetrisBest = readPerchBest("dsh-workbuddy-theme:tetris-best");
    const eggInfo = eggCollectionInfo();
    const streak = eggStreakDays();
    return h(
      "div",
      { className: "dsh-wb-actions" },
      h("button", {
        type: "button",
        className: "dsh-wb-perch",
        ref: perchRef,
        title: pet.name + " \xB7 \u5DE6\u952E\u6253\u5F00\u8BBE\u7F6E \xB7 \u53F3\u952E\u8EAB\u4EFD\u724C",
        "aria-label": "\u6253\u5F00 Familiars \u8BBE\u7F6E",
        style: petFrameStyle(pet, 72),
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel,
        onClick,
        onContextMenu
      }),
      cardOpen ? h(
        "div",
        { className: "dsh-wb-perch-idcard", ref: idRef },
        idRow("\u5BA0\u7269", pet.name),
        idRow("\u8D2A\u5403\u86C7\u6700\u9AD8", snakeBest > 0 ? String(snakeBest) : "\u8FD8\u6CA1\u73A9\u8FC7"),
        idRow("\u65B9\u5757\u6700\u9AD8", tetrisBest > 0 ? String(tetrisBest) : "\u8FD8\u6CA1\u73A9\u8FC7"),
        idRow("\u5F69\u86CB\u6536\u96C6", `${eggInfo.litCount}/${eggInfo.total} \xB7 ${eggInfo.rating}`),
        idRow("\u8FDE\u7EED\u6253\u5361", streak > 0 ? `${streak} \u5929` : "\u4ECA\u5929\u7B2C\u4E00\u5929")
      ) : null,
      balanceBubble.length > 0 ? h(
        "div",
        { className: "dsh-wb-perch-balance", role: "status" },
        balanceBubble.map((line, index) => h("div", { key: index }, line))
      ) : null,
      h(YearReportBubble, null)
    );
  };
}

// src/client/model-defaults.ts
var MODEL_DEFAULTS_API = "/dsh-familiars/model-defaults";
async function loadModelDefaults() {
  const value = await jsonOrNull(MODEL_DEFAULTS_API);
  return value !== null && Array.isArray(value.workspaces) && Array.isArray(value.schedules) ? value : null;
}
async function saveModelDefault(scope, id, selection) {
  const response = await fetch(MODEL_DEFAULTS_API, {
    method: "PUT",
    headers: { "content-type": "application/json", "x-dsh-workbuddy": "dsh" },
    body: JSON.stringify({ scope, id, selection }),
    cache: "no-store"
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result === null || !Array.isArray(result.workspaces) || !Array.isArray(result.schedules)) {
    throw new Error(result?.error?.message ?? "\u4FDD\u5B58\u5931\u8D25\uFF08HTTP " + response.status + "\uFF09");
  }
  return result;
}
function installModelDefaultErrorWatch() {
  let live = true;
  let timer = null;
  let initialized = false;
  const seen = /* @__PURE__ */ new Set();
  const pull = async () => {
    const state = await loadModelDefaults();
    if (!live) return;
    if (state !== null) {
      const current = /* @__PURE__ */ new Set();
      for (const error of state.errors ?? []) {
        const key = error.scope + ":" + error.id + ":" + String(error.time);
        current.add(key);
        if (initialized && !seen.has(key)) {
          try {
            eggShowLocalToast("\u6A21\u578B\u9ED8\u8BA4\u503C\u672A\u751F\u6548\uFF1A" + error.message);
          } catch {
          }
        }
      }
      seen.clear();
      for (const key of current) seen.add(key);
      initialized = true;
    }
    timer = setTimeout(pull, 1e4);
  };
  void pull();
  return () => {
    live = false;
    if (timer !== null) clearTimeout(timer);
  };
}

// src/client/workspace-model-menu.ts
var closeActiveDialog = null;
var WORKSPACE_MODEL_ICON_SRC = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="1"><ellipse cx="7" cy="4" rx="5.5" ry="2" stroke="#6b7280"></ellipse><path d="M1.5 4V12C1.5 13.1 4 14 7 14H8.5M12.5 4V8M1.5 8C1.5 9.1 4 10 7 10H8.5" stroke="#6b7280"></path><path d="M12.8936 10.0361L13.2061 10.5566C13.2296 10.5959 13.2651 10.6562 13.3027 10.707C13.3469 10.7666 13.4148 10.8431 13.5195 10.9023C13.6244 10.9617 13.725 10.9801 13.7988 10.9873C13.8619 10.9934 13.9318 10.9932 13.9775 10.9932H14.6162L14.8896 11.4502L14.5947 11.9443C14.5698 11.9859 14.5312 12.0483 14.5029 12.1084C14.4781 12.1611 14.4514 12.2312 14.4395 12.3164L14.4326 12.4072L14.4395 12.4971C14.4514 12.5825 14.4781 12.6532 14.5029 12.7061C14.5312 12.7661 14.5689 12.8287 14.5938 12.8701L14.8896 13.3633L14.6162 13.8213H13.9775C13.9318 13.8213 13.8619 13.821 13.7988 13.8271C13.7433 13.8326 13.6728 13.8442 13.5967 13.875L13.5195 13.9121C13.4148 13.9714 13.3469 14.0478 13.3027 14.1074C13.265 14.1583 13.2296 14.2186 13.2061 14.2578L12.8936 14.7783H12.3115L11.999 14.2578C11.9755 14.2186 11.9401 14.1583 11.9023 14.1074C11.8693 14.0628 11.823 14.0083 11.7578 13.959L11.6855 13.9121L11.6074 13.875C11.5316 13.8445 11.4615 13.8325 11.4062 13.8271C11.3432 13.821 11.2733 13.8213 11.2275 13.8213H10.5889L10.3135 13.3633L10.6104 12.8701C10.6352 12.8287 10.6739 12.7661 10.7021 12.7061C10.7352 12.6357 10.7724 12.534 10.7725 12.4072C10.7724 12.2804 10.7352 12.1788 10.7021 12.1084C10.6739 12.0483 10.6353 11.9859 10.6104 11.9443L10.3135 11.4502L10.5889 10.9932H11.2275C11.2733 10.9932 11.3432 10.9934 11.4062 10.9873C11.4801 10.9801 11.5808 10.9616 11.6855 10.9023C11.7903 10.843 11.8582 10.7666 11.9023 10.707C11.94 10.6562 11.9755 10.5959 11.999 10.5566L12.3115 10.0361H12.8936Z" stroke="#6b7280" stroke-miterlimit="10"></path></svg>'
);
function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== void 0) node.textContent = text;
  return node;
}
function spriteIcon(id, size) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("data-icon", id);
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", "#" + id);
  svg.appendChild(use);
  return svg;
}
function makeWorkspaceModelIcon(React2) {
  return function WorkspaceModelIcon(props) {
    const size = typeof props.size === "number" ? props.size : 16;
    return React2.createElement("img", {
      src: WORKSPACE_MODEL_ICON_SRC,
      width: size,
      height: size,
      alt: "",
      "data-icon": "dsw-icon-data-outline-regular",
      "aria-hidden": "true"
    });
  };
}
function selectionFromValue(value) {
  const slash = value.indexOf("/");
  if (value === "" || slash <= 0 || slash === value.length - 1) return null;
  return { provider: value.slice(0, slash), model: value.slice(slash + 1) };
}
function selectionValue(selection) {
  return selection === null ? "" : selection.provider + "/" + selection.model;
}
function fuzzyMatch(query, text) {
  const normalized = query.trim().toLocaleLowerCase();
  if (normalized === "") return true;
  const candidate = text.toLocaleLowerCase();
  let at = 0;
  for (const char of normalized) {
    at = candidate.indexOf(char, at);
    if (at < 0) return false;
    at += 1;
  }
  return true;
}
function openModelDefaultDialog(target) {
  closeActiveDialog?.();
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const overlay = element("div", "dsh-wb-model-default-overlay");
  const panel = element("div", "dsh-wb-model-default-dialog");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-labelledby", "dsh-wb-model-default-title");
  const title = element("div", "dsh-wb-model-default-title", "\u9009\u62E9\u9ED8\u8BA4\u6A21\u578B");
  title.id = "dsh-wb-model-default-title";
  const subtitle = element("div", "dsh-wb-model-default-subtitle", target.displayTitle);
  const path = element("div", "dsh-wb-model-default-path", target.path ?? "");
  path.title = target.path ?? "";
  if (target.path === void 0 || target.path === "") path.hidden = true;
  const explanation = element("div", "dsh-wb-model-default-desc", target.scope === "workspace" ? "\u53EA\u7528\u4E8E\u8FD9\u4E2A\u5DE5\u4F5C\u533A\u4EE5\u540E\u65B0\u5EFA\u7684\u4F1A\u8BDD\uFF1B\u5DF2\u6709\u4F1A\u8BDD\u548C DSH \u5168\u5C40\u9ED8\u8BA4\u6A21\u578B\u4E0D\u53D8\u3002" : "\u53EA\u7528\u4E8E\u8FD9\u4E2A\u81EA\u52A8\u5316\u4EFB\u52A1\u4E0B\u4E00\u6B21\u6267\u884C\uFF1B\u7559\u7A7A\u65F6\u8DDF\u968F\u6240\u5C5E\u5DE5\u4F5C\u533A\u6216 DSH \u9ED8\u8BA4\u3002");
  const searchRow = element("div", "dsh-wb-model-default-search-row");
  searchRow.hidden = false;
  const search = element("input", "dsh-wb-model-default-search");
  search.type = "text";
  search.placeholder = "\u641C\u7D22\u6A21\u578B";
  search.setAttribute("aria-label", "\u641C\u7D22\u6A21\u578B");
  search.setAttribute("role", "searchbox");
  const clearSearch = element("button", "dsh-wb-model-default-search-clear");
  clearSearch.type = "button";
  clearSearch.setAttribute("aria-label", "\u6E05\u7A7A\u641C\u7D22");
  clearSearch.hidden = true;
  clearSearch.appendChild(spriteIcon("dsw-icon-close-fill-regular", 14));
  searchRow.append(search, clearSearch);
  const options = element("div", "dsh-wb-model-default-options scrollable");
  options.setAttribute("role", "menu");
  options.setAttribute("aria-label", "\u6A21\u578B");
  const loading = element("div", "dsh-wb-model-default-loading", "\u6B63\u5728\u8BFB\u53D6\u6A21\u578B\u5217\u8868\u2026");
  options.appendChild(loading);
  const error = element("div", "dsh-wb-model-default-error");
  error.setAttribute("role", "alert");
  panel.append(title, subtitle, path, explanation, searchRow, options, error);
  overlay.appendChild(panel);
  document.body.appendChild(overlay);
  let live = true;
  let busy = false;
  let ready = false;
  let value = "";
  let query = "";
  let groups = [];
  const optionButtons = /* @__PURE__ */ new Set();
  const close = () => {
    if (!live) return;
    live = false;
    document.removeEventListener("keydown", onKey, true);
    overlay.remove();
    if (closeActiveDialog === close) closeActiveDialog = null;
    previousFocus?.focus();
  };
  closeActiveDialog = close;
  const syncSelection = () => {
    for (const button of optionButtons) {
      const selected = button.dataset.value === value;
      button.classList.toggle("is-on", selected);
      button.setAttribute("aria-checked", selected ? "true" : "false");
      button.disabled = busy;
    }
  };
  const select = (next) => {
    if (!ready || busy) return;
    if (next === value) {
      close();
      return;
    }
    busy = true;
    error.textContent = "";
    syncSelection();
    saveModelDefault(target.scope, target.id, selectionFromValue(next)).then(() => {
      if (!live) return;
      try {
        eggShowLocalToast(target.scope === "workspace" ? "\u5DF2\u4FDD\u5B58\u300C" + target.displayTitle + "\u300D\u7684\u9ED8\u8BA4\u6A21\u578B\uFF0C\u4EE5\u540E\u65B0\u5EFA\u4F1A\u8BDD\u751F\u6548" : "\u5DF2\u4FDD\u5B58\u81EA\u52A8\u5316\u4EFB\u52A1\u300C" + target.displayTitle + "\u300D\u7684\u9ED8\u8BA4\u6A21\u578B");
      } catch {
      }
      close();
    }).catch((reason) => {
      if (!live) return;
      busy = false;
      error.textContent = reason instanceof Error ? reason.message : "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002";
      syncSelection();
    });
  };
  const addOption = (next, label, parent, provider) => {
    const button = element("button", "dsh-wb-model-default-option");
    button.type = "button";
    button.dataset.value = next;
    button.title = label;
    button.setAttribute("role", "menuitemradio");
    button.setAttribute("aria-checked", "false");
    const copy = element("span", "dsh-wb-model-default-option-copy");
    const name = element("span", "dsh-wb-model-default-option-name", label);
    if (provider !== void 0) {
      name.dataset.providerId = provider;
      name.dataset.modelId = next.slice(next.indexOf("/") + 1);
    }
    copy.appendChild(name);
    const check = element("span", "dsh-wb-model-default-option-check");
    check.appendChild(spriteIcon("dsw-icon-check-outline-regular", 14));
    check.setAttribute("aria-hidden", "true");
    button.append(copy, check);
    button.addEventListener("click", () => select(next));
    optionButtons.add(button);
    parent.appendChild(button);
  };
  const syncStickyHeadings = () => {
    const top = options.getBoundingClientRect().top;
    for (const section of options.querySelectorAll("[data-menu-group]")) {
      const heading = section.querySelector("[data-menu-group-heading]");
      if (heading === null) continue;
      const rect = section.getBoundingClientRect();
      heading.toggleAttribute("data-stuck", rect.top <= top + 1 && rect.bottom > top + 20);
    }
  };
  options.addEventListener("scroll", syncStickyHeadings);
  const renderOptions = (focusSelected = false) => {
    options.replaceChildren();
    optionButtons.clear();
    if (query.trim() === "") addOption("", "\u8DDF\u968F DSH \u9ED8\u8BA4", options);
    let visibleModels = 0;
    for (const group of groups) {
      const models = group.models.filter((model) => fuzzyMatch(query, model.name + " " + model.id));
      if (models.length === 0) continue;
      visibleModels += models.length;
      const section = element("section", "dsh-wb-model-default-group");
      section.setAttribute("role", "group");
      section.dataset.menuGroup = "";
      const start = element("span", "dsh-wb-model-default-group-start");
      start.setAttribute("aria-hidden", "true");
      start.dataset.menuGroupStart = "";
      const heading = element("div", "dsh-wb-model-default-provider", group.name || group.id);
      heading.dataset.menuGroupHeading = "";
      section.append(start, heading);
      for (const model of models) addOption(group.id + "/" + model.id, model.name || model.id, section, group.id);
      options.appendChild(section);
    }
    if (visibleModels === 0 && query.trim() !== "") {
      options.appendChild(element("div", "dsh-wb-model-default-loading", "\u6CA1\u6709\u5339\u914D\u7684\u6A21\u578B"));
    }
    syncSelection();
    syncStickyHeadings();
    if (focusSelected) {
      const selected = [...optionButtons].find((button) => button.dataset.value === value);
      selected?.scrollIntoView({ block: "nearest" });
      (selected ?? search).focus();
    }
  };
  const onKey = (event) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const buttons = [...optionButtons].filter((button) => !button.disabled);
      if (buttons.length > 0) {
        event.preventDefault();
        const current = buttons.findIndex((button) => button === document.activeElement);
        const offset = event.key === "ArrowDown" ? 1 : -1;
        const next = current < 0 ? offset > 0 ? 0 : buttons.length - 1 : (current + offset + buttons.length) % buttons.length;
        buttons[next].focus();
        return;
      }
    }
    if (event.key !== "Tab") return;
    const focusable = [...panel.querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex="0"]')];
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  document.addEventListener("keydown", onKey, true);
  overlay.addEventListener("mousedown", (event) => {
    if (event.target === overlay) close();
  });
  search.addEventListener("input", () => {
    query = search.value;
    clearSearch.hidden = query === "";
    renderOptions();
  });
  clearSearch.addEventListener("click", () => {
    search.value = "";
    query = "";
    clearSearch.hidden = true;
    renderOptions();
    search.focus();
  });
  void Promise.all([loadModelDefaults(), enhanceCatalog()]).then(([defaults, rawCatalog]) => {
    if (!live) return;
    loading.remove();
    const configured = target.scope === "workspace" ? defaults?.workspaces.find((item) => item.id === target.id) : defaults?.schedules.find((item) => item.id === target.id);
    if (defaults === null || configured === void 0) {
      error.textContent = target.scope === "workspace" ? "\u6A21\u578B\u914D\u7F6E\u63A5\u53E3\u672A\u5C31\u7EEA\uFF0C\u8BF7\u6574\u542F DSH \u540E\u518D\u8BD5\u3002" : "\u81EA\u52A8\u5316\u4EFB\u52A1\u5DF2\u4E0D\u5B58\u5728\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002";
      options.appendChild(element("div", "dsh-wb-model-default-loading", target.scope === "workspace" ? "\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u8FD9\u4E2A\u5DE5\u4F5C\u533A\u3002" : "\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u8FD9\u4E2A\u81EA\u52A8\u5316\u4EFB\u52A1\u3002"));
      return;
    }
    value = selectionValue(configured.selection);
    groups = rawCatalog?.providers ?? [];
    const modelCount = groups.reduce((total, group) => total + (Array.isArray(group.models) ? group.models.length : 0), 0);
    if (modelCount === 0) {
      options.appendChild(element("div", "dsh-wb-model-default-loading", "DSH \u6A21\u578B\u5217\u8868\u4E3A\u7A7A\u3002"));
      return;
    }
    ready = true;
    searchRow.style.display = modelCount > 4 ? "block" : "none";
    renderOptions(true);
  }).catch(() => {
    if (!live) return;
    loading.textContent = "\u6A21\u578B\u5217\u8868\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u5173\u95ED\u540E\u91CD\u8BD5\u3002";
  });
}
function installWorkspaceModelMenu(ctx, React2) {
  const contextMenus = ctx.contextMenus ?? ctx.get("contextMenus");
  if (!contextMenus || typeof contextMenus.register !== "function") return () => {
  };
  const disposers = [];
  const slots = ctx.get("slots");
  if (React2 !== null && slots) {
    try {
      disposers.push(slots.inject("contextMenu.icon", function* () {
        yield slots.register({
          name: "contextMenu.icon",
          key: "workspace.familiarsDefaultModel"
        }, makeWorkspaceModelIcon(React2));
      }));
    } catch {
    }
  }
  disposers.push(contextMenus.register({
    id: "workspace.familiarsDefaultModel",
    target: "workspace",
    order: 200,
    resolve: (target) => [{
      id: "familiars-default-model",
      label: "\u9009\u62E9\u9ED8\u8BA4\u6A21\u578B",
      icon: { key: "workspace.familiarsDefaultModel", src: WORKSPACE_MODEL_ICON_SRC },
      run: () => openModelDefaultDialog({ scope: "workspace", id: target.workspaceId, displayTitle: target.displayTitle, path: target.path })
    }]
  }));
  return () => {
    for (const dispose2 of disposers) {
      try {
        dispose2?.();
      } catch {
      }
    }
    closeActiveDialog?.();
  };
}

// src/client/schedule-model-entry.ts
function taskRecord(row) {
  let fiber = null;
  for (const key of Object.getOwnPropertyNames(row)) {
    if (key.startsWith("__reactFiber$")) {
      fiber = row[key];
      break;
    }
  }
  let current = fiber;
  for (let depth = 0; current !== null && depth < 16; depth += 1) {
    const props = current.memoizedProps;
    const record = props !== null && typeof props === "object" ? props.record : null;
    if (record !== null && typeof record === "object") {
      const candidate = record;
      if (typeof candidate.id === "string" && candidate.id !== "") {
        return {
          id: candidate.id,
          ...typeof candidate.name === "string" ? { name: candidate.name } : {},
          ...typeof candidate.prompt === "string" ? { prompt: candidate.prompt } : {}
        };
      }
    }
    current = current.return;
  }
  return null;
}
function addButton(row, record) {
  const item = row.parentElement;
  if (item === null) return;
  let button = item.querySelector(":scope > .dsh-wb-schedule-model-card-button");
  if (button === null) {
    button = document.createElement("button");
    button.type = "button";
    button.className = "dsh-wb-schedule-model-card-button";
    button.innerHTML = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><ellipse cx="7" cy="4" rx="5.5" ry="2"></ellipse><path d="M1.5 4v8c0 1.1 2.5 2 5.5 2h1M12.5 4v4M1.5 8c0 1.1 2.5 2 5.5 2h1"></path></svg>';
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const current = taskRecord(row);
      if (current === null) return;
      openModelDefaultDialog({ scope: "schedule", id: current.id, displayTitle: current.name || "\u81EA\u52A8\u5316\u4EFB\u52A1" });
    });
    item.appendChild(button);
  }
  const label = record.name || "\u81EA\u52A8\u5316\u4EFB\u52A1";
  button.title = "\u8BBE\u7F6E\u300C" + label + "\u300D\u7684\u9ED8\u8BA4\u6A21\u578B";
  button.setAttribute("aria-label", "\u8BBE\u7F6E\u81EA\u52A8\u5316\u4EFB\u52A1\u300C" + label + "\u300D\u7684\u9ED8\u8BA4\u6A21\u578B");
}
function installScheduleModelEntry() {
  let disposed = false;
  let observer = null;
  let frame = 0;
  const pageSelector = 'section[data-testid="task-manager-page"]';
  const rowSelector = "button.olCj9W_row";
  const sync = () => {
    frame = 0;
    if (disposed) return;
    const page = document.querySelector(pageSelector);
    if (page === null) {
      document.querySelectorAll(".dsh-wb-schedule-model-card-button").forEach((button) => button.remove());
      return;
    }
    for (const row of page.querySelectorAll(rowSelector)) {
      const record = taskRecord(row);
      if (record !== null) addButton(row, record);
    }
  };
  const scheduleSync = () => {
    if (frame !== 0 || disposed) return;
    frame = requestAnimationFrame(sync);
  };
  observer = new MutationObserver(scheduleSync);
  observer.observe(document.body, { childList: true, subtree: true });
  sync();
  return () => {
    disposed = true;
    observer?.disconnect();
    if (frame !== 0) cancelAnimationFrame(frame);
    document.querySelectorAll(".dsh-wb-schedule-model-card-button").forEach((button) => button.remove());
  };
}

// src/client/entry.ts
var React = null;
function configureReact(loader) {
  try {
    React = loader("react");
  } catch (error) {
    React = null;
    console.info('[dsh-familiars] require("react") \u5931\u8D25\uFF0C\u69FD\u4F4D\u7EC4\u4EF6\u8DF3\u8FC7\uFF1A', error);
  }
}
configureReact(require);
var inject = ["slots", "contextMenus"];
var WIDGET_STYLE_ID = "dsh-familiars-css";
function installWidgetStyle() {
  const existing = document.getElementById(WIDGET_STYLE_ID);
  if (existing !== null) existing.remove();
  const tag = document.createElement("style");
  tag.id = WIDGET_STYLE_ID;
  tag.textContent = WIDGET_CSS;
  document.head.appendChild(tag);
  return () => {
    const node = document.getElementById(WIDGET_STYLE_ID);
    if (node !== null) node.remove();
  };
}
function registerSurfaces(slots, react, note) {
  const offs = [];
  const attach = (slot, spec, component) => {
    try {
      offs.push(slots.inject(slot, () => slots.register({ ...spec, name: slot }, component)));
      note("\u5DF2\u6302\u5230 " + slot);
    } catch (error) {
      note("\u6302 " + slot + " \u5931\u8D25\uFF1A" + String(error && error.message));
    }
  };
  attach("conversation.chat.turnTail", { id: "workbuddy-turnmodel", order: 10 }, makeTurnModel(react));
  attach("conversation.session.header.utilities", { id: "workbuddy-search", order: 12 }, makeSearchButton(react));
  attach("conversation.input.right", { id: "workbuddy-enhance", order: 10 }, makeEnhanceButton(react));
  attach("conversation.input.right", { id: "workbuddy-overview-entry", order: 9 }, makeOverviewEntry(react));
  attach("conversation.input.right", { id: "workbuddy-year-report", order: 8 }, makeYearReportEntry(react));
  attach("conversation.input.dock", { id: "workbuddy-perch", order: 31 }, makePerch(react));
  attach("conversation.session.panel.section", { id: "buddy", order: 150, label: () => "Buddy" }, makeBuddyPanelSection(react));
  attach("conversation.session.panel.section.actions", { key: "buddy" }, makeBuddySectionTrailing(react));
  attach("conversation.chat.selection-actions", { id: "buddy-search", order: 30 }, makeBuddySelectionAction(react));
  attach("conversation.chat.user-actions", { id: "buddy-rewrite", order: 30 }, makeBuddyUserAction(react));
  attach("settings.section", { id: "familiars", order: 18, label: () => "Buddy \u966A\u4F34\u7CBE\u7075" }, makeSection(react));
  return () => {
    for (const off of offs) {
      try {
        off();
      } catch {
      }
    }
  };
}
function apply(ctx) {
  teardown();
  setHostCtx(ctx);
  track(installWidgetStyle());
  track(installYearReportStyle());
  applyPetsGate();
  applyTurnModelGate();
  applySearchGate();
  applyOverviewGate();
  applyEnhanceGate();
  applyVizGate();
  applyTableToolsGate();
  applyPetGate();
  applyPerchAlwaysGate();
  track(installSearchHooks());
  track(installVizObserver());
  track(installTableToolsObserver());
  track(installPetHooks());
  track(installPetThinkingWatch());
  installPetCareSync();
  track(installBalanceSync());
  track(installEggHooks());
  track(watchPendingSessions());
  installBuddyActivity(ctx);
  installBuddyCompletionWatch(ctx);
  track(installModelDefaultErrorWatch());
  track(installWorkspaceModelMenu(ctx, React));
  track(installScheduleModelEntry());
  void syncPetWindow();
  window.addEventListener("focus", () => {
    focusState.lastFocusAt = Date.now();
  });
  if (document.hasFocus()) focusState.lastFocusAt = Date.now();
  const slots = ctx.get("slots");
  const note = (msg) => console.info("[dsh-familiars] " + msg);
  if (React === null || slots === null || slots === void 0) {
    note("\u5BBF\u4E3B\u672A\u63D0\u4F9B slots/react\uFF0C\u69FD\u4F4D\u4E0E\u8BBE\u7F6E\u9875\u8DF3\u8FC7\uFF08\u95E8\u63A7\u4E0E\u6837\u5F0F\u4ECD\u7136\u751F\u6548\uFF09");
    return teardown;
  }
  track(registerSurfaces(slots, React, note));
  return teardown;
}
    return module.exports
  },
})
