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
