export const STYLE_ID = 'dsh-workbuddy-theme-css'
export const WIDGET_STYLE_ID = 'dsh-workbuddy-theme-widget-css'

    export const CSS = `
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
  --wb-nav-rail: 60px;
  --wb-nav-dock-top: 60px;
  --wb-nav-card-radius: 18px;
  /* 坞行高与行距跟会话列表同节拍（标准 32+2），密度档独立配置（默认标准）。 */
  --wb-nav-row-h: 32px;
  --wb-nav-row-gap: 2px;
  /* 悬浮托盘：面用宿主最亮的一档 --dsw-alias-bg-layer-1（五套浅色皮肤都是纯白），
     底下的侧栏是带品牌色的 --dsw-specific-sidebar-fill —— 一白一色，卡片才真的像
     「叠在侧栏上面」，而不是把侧栏涂了一块。
     浮起靠四层：1px 外描边定边界、内高光定厚度、0-2px 接触影贴地、
     5-34px 环境影交代悬空高度。模糊半径压在 34px 以内，投影才铺得进侧栏留白里。 */
  --wb-nav-card-bg: linear-gradient(
    180deg,
    var(--dsw-alias-bg-layer-1, #fff) 0%,
    color-mix(in srgb, var(--dsw-alias-bg-layer-1, #fff) 92%, var(--dsw-alias-bg-base, #fff)) 100%
  );
  --wb-nav-card-border: color-mix(in srgb, #0f172a 9%, transparent);
  --wb-nav-card-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.95),
    inset 0 -1px 0 rgba(15, 23, 42, 0.04),
    0 0 0 1px var(--wb-nav-card-border),
    0 2px 4px -1px rgba(15, 23, 42, 0.1),
    0 7px 14px -3px rgba(15, 23, 42, 0.15),
    0 16px 26px -8px rgba(15, 23, 42, 0.19),
    0 28px 44px -18px rgba(15, 23, 42, 0.24);
  --wb-nav-card-shadow-hover:
    inset 0 1px 0 rgba(255, 255, 255, 0.95),
    inset 0 -1px 0 rgba(15, 23, 42, 0.04),
    0 0 0 1px var(--wb-nav-card-border),
    0 2px 4px -1px rgba(15, 23, 42, 0.1),
    0 9px 18px -3px rgba(15, 23, 42, 0.18),
    0 20px 32px -8px rgba(15, 23, 42, 0.22),
    0 34px 52px -20px rgba(15, 23, 42, 0.28);
  /* inset 保持原卡片宽度；shift 只整体平移，避免用缩宽的方式减小工作区间距。 */
  --wb-nav-card-inset: 8px;
  --wb-nav-card-shift: 6px;
  --wb-nav-content-shift: -4px;
}
html[data-dsh-wb-nav="on"]:has(body[data-ds-dark-theme]) {
  /* 暗色同样只改光照，面继续取宿主自己「比底色亮一级」的 layer-1。 */
  --wb-nav-card-bg: linear-gradient(
    180deg,
    color-mix(in srgb, var(--dsw-alias-bg-layer-1, #2b2b2e) 96%, #fff) 0%,
    var(--dsw-alias-bg-layer-1, #2b2b2e) 100%
  );
  --wb-nav-card-border: rgba(255, 255, 255, 0.1);
  --wb-nav-card-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.09),
    inset 0 -1px 0 rgba(0, 0, 0, 0.45),
    0 0 0 1px var(--wb-nav-card-border),
    0 2px 4px -1px rgba(0, 0, 0, 0.52),
    0 7px 14px -3px rgba(0, 0, 0, 0.58),
    0 16px 26px -8px rgba(0, 0, 0, 0.64),
    0 28px 44px -18px rgba(0, 0, 0, 0.7);
  --wb-nav-card-shadow-hover:
    inset 0 1px 0 rgba(255, 255, 255, 0.11),
    inset 0 -1px 0 rgba(0, 0, 0, 0.45),
    0 0 0 1px var(--wb-nav-card-border),
    0 2px 4px -1px rgba(0, 0, 0, 0.52),
    0 9px 18px -3px rgba(0, 0, 0, 0.62),
    0 20px 32px -8px rgba(0, 0, 0, 0.68),
    0 34px 52px -20px rgba(0, 0, 0, 0.74);
}
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-density="compact"] { --wb-nav-row-h: 28px; }
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-density="roomy"] { --wb-nav-row-h: 40px; }
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) {
  position: relative;
  box-sizing: border-box;
  width: calc(var(--wb-nav-panel-w, 232px) + var(--wb-nav-rail)) !important;
  padding-left: calc(var(--wb-nav-rail) + var(--dsh-sidebar-inline-padding) + var(--wb-nav-content-shift));
}
/* 收起态：宿主把这列压成 0，坞自己撑起一条窄轨，卡片仍然悬在这一列里。 */
html[data-dsh-wb-nav="on"] .wtg9ga_root.wtg9ga_collapsed:not([role="dialog"]) {
  --wb-nav-rail: 60px;
  width: var(--wb-nav-rail) !important;
  padding: 0 !important;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_scrollRegion {
  position: static;
  container-type: normal;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList {
  position: absolute;
  inset: var(--wb-nav-dock-top) auto auto calc(var(--wb-nav-card-inset) + var(--wb-nav-card-shift));
  z-index: 2;
  display: flex;
  box-sizing: border-box;
  width: calc(var(--wb-nav-rail) - var(--wb-nav-card-inset) * 2);
  max-height: calc(100% - var(--wb-nav-dock-top) - 168px);
  margin: 0;
  padding: 4px;
  flex-direction: column;
  gap: var(--wb-nav-row-gap);
  overflow-x: hidden;
  overflow-y: auto;
  border: 0;
  border-radius: var(--wb-nav-card-radius);
  background: var(--wb-nav-card-bg);
  box-shadow: var(--wb-nav-card-shadow);
  scrollbar-width: none;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList::-webkit-scrollbar {
  display: none;
}
/* 两张卡片都是悬在侧栏上方的托盘：悬停时投影跟着「抬高」，位置不动。 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  transition: box-shadow 0.24s var(--ds-ease-in-out, ease);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList:hover,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea:hover {
  box-shadow: var(--wb-nav-card-shadow-hover);
}
/* 切档 / 开坞 / 收起侧栏时 nav-dock.ts 会在根节点挂 340ms 的 .dsh-wb-nav-anim。
   只有这几百毫秒里才开几何过渡；平时不挂，拖侧栏宽度时不会被过渡拖出尾巴。 */
html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root {
  transition:
    width 0.28s var(--ds-ease-in-out, ease),
    padding-left 0.28s var(--ds-ease-in-out, ease),
    padding-right 0.28s var(--ds-ease-in-out, ease);
}
html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList,
html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  transition:
    box-shadow 0.24s var(--ds-ease-in-out, ease),
    width 0.28s var(--ds-ease-in-out, ease);
}
/* 首列宽度由 JS 写在 frame 的内联样式上，切档时单独补一条过渡。 */
html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .mP3x-q_frame {
  transition: grid-template-columns 0.28s var(--ds-ease-in-out, ease);
}
/* 开坞的入场：卡片从侧栏里抬一下再落定。属性一出现就播一次，切档不会重播。 */
html[data-dsh-wb-motion="on"][data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList,
html[data-dsh-wb-motion="on"][data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  animation: dsh-wb-nav-lift 0.32s cubic-bezier(0.22, 0.9, 0.24, 1) backwards;
}
@keyframes dsh-wb-nav-lift {
  from { opacity: 0; transform: translateY(6px) scale(0.98); }
  to { opacity: 1; transform: none; }
}
/* 关坞的退场：属性还没撤、宿主样式还没接管之前，卡片先沉下去消失。
   这条必须写在 dsh-wb-nav-lift 之后 —— 两条特异性相同，靠顺序覆盖入场动画。 */
html[data-dsh-wb-motion="on"].dsh-wb-nav-leaving .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList,
html[data-dsh-wb-motion="on"].dsh-wb-nav-leaving .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea,
html[data-dsh-wb-motion="on"].dsh-wb-nav-leaving .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join {
  /* 入场动画的严格逆放：时长、位移、缩放一致，缓动曲线取 (1-x2,1-y2,1-x1,1-y1)。 */
  animation: dsh-wb-nav-sink 0.32s cubic-bezier(0.76, 0, 0.78, 0.1) both;
}
@keyframes dsh-wb-nav-sink {
  from { opacity: 1; transform: none; }
  to { opacity: 0; transform: translateY(6px) scale(0.98); }
}
@media (prefers-reduced-motion: reduce) {
  html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root,
  html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .mP3x-q_frame,
  html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList,
  html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea,
  html[data-dsh-wb-motion="on"][data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList,
  html[data-dsh-wb-motion="on"][data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
    transition: none;
    animation: none;
  }
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  position: absolute;
  left: calc(var(--wb-nav-card-inset) + var(--wb-nav-card-shift));
  bottom: 8px;
  z-index: 3;
  /* 宿主在收起态把 footArea 直接 display:none，这里改回可见；区域列表仍隐藏。 */
  display: flex;
  box-sizing: border-box;
  width: calc(var(--wb-nav-rail) - var(--wb-nav-card-inset) * 2);
  padding: 4px;
  border: 0;
  border-radius: var(--wb-nav-card-radius);
  background: var(--wb-nav-card-bg);
  box-shadow: var(--wb-nav-card-shadow);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea > .wtg9ga_footerActions {
  align-items: center;
  justify-content: center;
  min-height: 0;
}
/* sidebar.footer.action 槽位即使没有任何插件贡献，宿主也照样渲染这个容器。
   之前给它留了 36px 的 min-height，卡片顶部就多出一条空带；空槽位直接不参与布局，
   等真有插件注入时才按内容撑高。 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea > .wtg9ga_footerActions:empty {
  display: none;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea > .wtg9ga_footerActions {
  flex-direction: column;
}
/* 「新版本」按钮：宿主把它渲染在设置区那一行（紧挨头像），是「14px 图标 + 版本/进度文字」的胶囊。
   迷你轨里把这一行改成竖排倒序 —— 下载图标在上、头像在下，两个都收成 36px 图标位；
   文字仍在 DOM 里，用 aria-label 和 tooltip 承载，无障碍不降级。 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .AnXs9G_triggerRow {
  flex-direction: column-reverse;
  align-items: center;
  gap: 2px;
  height: auto;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .VUhOWa_indicator {
  display: inline-flex;
  justify-content: center;
  grid-template-columns: none;
  column-gap: 0;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .VUhOWa_indicator > span + span {
  display: none;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .VUhOWa_indicator .VUhOWa_icon {
  width: 18px;
  height: 18px;
}
@media (hover: hover) {
  html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .VUhOWa_indicator:hover {
    background-color: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea {
  display: flex;
  justify-content: center;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea ._5Qcc8a_root,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea ._5Qcc8a_anchor,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .AnXs9G_triggerRow {
  flex: none;
  width: 36px;
  margin: 0;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea ._5Qcc8a_trigger,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .AnXs9G_trigger {
  flex: none;
  justify-content: center;
  gap: 0;
  width: 36px;
  height: 36px;
  padding: 0;
  border-inline: 0;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea ._5Qcc8a_label,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .AnXs9G_triggerLabel {
  display: none;
}
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-join="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  top: var(--wb-nav-foot-top, auto);
  bottom: auto;
}
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-join="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList {
  border-radius: var(--wb-nav-card-radius) var(--wb-nav-card-radius) 0 0;
}
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-join="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  border-radius: 0 0 var(--wb-nav-card-radius) var(--wb-nav-card-radius);
}
html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  transition:
    box-shadow 0.24s var(--ds-ease-in-out, ease),
    width 0.28s var(--ds-ease-in-out, ease),
    top 0.28s var(--ds-ease-in-out, ease);
}
/* 上下卡片之间的连接：分离态是竖虚线 + 中间图标，合并态同一坞内以横线分隔。
   节点由 nav-dock.ts 挂在 .wtg9ga_root 上，整行都可点击切换。 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join {
  position: absolute;
  left: calc(var(--wb-nav-card-inset) + var(--wb-nav-card-shift) + (var(--wb-nav-rail) - var(--wb-nav-card-inset) * 2) / 2);
  width: calc(var(--wb-nav-rail) - var(--wb-nav-card-inset) * 2);
  z-index: 4;
  transform: translateX(-50%);
  cursor: pointer;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 1.5px;
  color: color-mix(in srgb, #334155 28%, transparent);
  background: repeating-linear-gradient(to bottom, currentColor 0 4px, transparent 4px 12px);
  pointer-events: none;
  transition: color 0.18s ease;
}
html[data-dsh-wb-nav="on"]:has(body[data-ds-dark-theme]) .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join::before {
  color: rgba(255, 255, 255, 0.26);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join:hover::before {
  color: color-mix(in srgb, var(--wb-control-on, #0e9b6e) 42%, transparent);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined::before {
  display: none;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 20px;
  height: 1px;
  transform: translateX(-50%);
  background: color-mix(in srgb, #334155 28%, transparent);
  pointer-events: none;
  transition: background-color 0.18s ease;
}
html[data-dsh-wb-nav="on"]:has(body[data-ds-dark-theme]) .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined::after {
  background: rgba(255, 255, 255, 0.26);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined:hover::after {
  background: color-mix(in srgb, var(--wb-control-on, #0e9b6e) 42%, transparent);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined:hover {
  cursor: ew-resize;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join > .dsh-wb-nav-join-btn {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: color-mix(in srgb, var(--wb-nav-card-bg, #fff) 92%, transparent);
  border-radius: 4px;
  color: color-mix(in srgb, #334155 78%, transparent);
  opacity: 0;
  cursor: pointer;
  transition: opacity 0.16s ease, transform 0.18s ease;
}
html[data-dsh-wb-nav="on"]:has(body[data-ds-dark-theme]) .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join > .dsh-wb-nav-join-btn {
  color: rgba(255, 255, 255, 0.82);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join:hover .dsh-wb-nav-join-btn {
  background: color-mix(in srgb, var(--wb-control-on, #0e9b6e) 14%, var(--wb-nav-card-bg, #fff));
  color: var(--wb-control-on, #0e9b6e);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join:hover .dsh-wb-nav-join-btn,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join > .dsh-wb-nav-join-btn:focus-visible {
  opacity: 1;
}
@media (hover: none) {
  html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join > .dsh-wb-nav-join-btn {
    opacity: 1;
  }
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join > .dsh-wb-nav-join-btn:hover {
  transform: translate(-50%, -50%) scale(1.12);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join > .dsh-wb-nav-join-btn svg {
  width: 12px;
  height: 12px;
  fill: currentColor;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined > .dsh-wb-nav-join-btn {
  display: none;
  width: 28px;
  height: 16px;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined > .dsh-wb-nav-join-btn svg {
  width: 12px;
  height: 12px;
  padding: 0;
  background: transparent;
}

@media (prefers-reduced-motion: reduce) {
  html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
    transition: none;
  }
}
html[data-windows-titlebar][data-dsh-wb-nav="on"] {
  --wb-nav-dock-top: 48px;
}
/* Windows 迷你坞与标题栏同一套对齐：图标中线对齐 12+28/2=26px 的收起按钮；
   卡片顶边对齐标志中线（logoRow 40px 半高 20 + brandIdentity 下移 1）。
   右侧区域再左移 4px，坞卡右缘到 logo/新会话/工作区统一留 6px。 */
html[data-windows-titlebar][data-dsh-wb-nav="on"] {
  --wb-nav-dock-top: 21px;
  --wb-nav-card-shift: -4px;
  --wb-nav-content-shift: -14px;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntry {
  flex: none;
  border-inline: 0;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntryWide > :first-child {
  flex: none;
  min-width: 0;
}
/* 收起侧栏时宿主把 wide 置为 false，.wtg9ga_panelEntryWide 这个 class 随之消失，
   普通行会回落到宿主的 .wtg9ga_collapsed .wtg9ga_panelRow（36×36），而「更多」那一行
   仍在下面这条行高规则里 —— 收起后行高不一致，图标看着忽大忽小。
   把收起态的普通行也并进同一条规则，两种状态统一走 --wb-nav-row-h。 */
html[data-dsh-wb-nav="on"] .wtg9ga_root.wtg9ga_collapsed:not([role="dialog"]) .wtg9ga_panelRow,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntryWide .wtg9ga_panelRow,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_moreAnchor .wtg9ga_panelRow {
  justify-content: center;
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  height: var(--wb-nav-row-h);
  min-height: var(--wb-nav-row-h);
  margin: 0;
  padding: 0;
  border-inline: 0;
  /* 宿主给面板行留了 6px 的标签间距。标题收成 0 宽后这半格间距仍然生效，
     图标被顶得左偏约 3px；收起侧栏时宿主根本不渲染标题，所以那侧反而居中。
     这里清掉间距，图标保持居中。 */
  gap: 0;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelTrailing,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelUnpin {
  display: none;
}
/* 宿主渲染面板图标用的是 size: wide ? 16 : 18，而 wide 在侧栏收起时会变 false，
   图标于是从 16px 跳到 18px。尺寸落在 svg 的 width/height 属性上，普通声明即可覆盖。
   钉成 16px，收起/展开保持同一大小。 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelGlyph svg {
  width: 16px;
  height: 16px;
  flex: none;
}
/* 标题不再用 display:none 硬切 —— 收成 0 宽 + 透明，只留 DOM 供无障碍与提示使用。 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelTitle {
  display: block;
  max-width: 0;
  opacity: 0;
  overflow: hidden;
  white-space: nowrap;
  margin-left: 0;
  transition:
    max-width 0.28s var(--ds-ease-in-out, ease),
    opacity 0.2s var(--ds-ease-in-out, ease),
    margin-left 0.28s var(--ds-ease-in-out, ease);
}
/* 悬停：整行抬起 1px + 图标弹性放大，像从托盘上被捏起来。 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelRow {
  transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.16s ease, box-shadow 0.18s ease;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelRow:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 8px -4px rgba(15, 23, 42, 0.3);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelRow svg {
  transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelRow:hover svg {
  transform: scale(1.1);
}
/* 激活态：改成卡片内的品牌色胶囊。原竖条 left:-6px 落在 overflow:hidden 外，实际被裁掉。 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntryActive .wtg9ga_panelRow,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntry .wtg9ga_panelRow[aria-expanded="true"] {
  background-color: color-mix(in srgb, var(--wb-control-on) 14%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--wb-control-on) 26%, transparent);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntry[draggable="true"] {
  cursor: grab;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntry.is-drag-over {
  background: var(--dsw-alias-interactive-bg-active);
}
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) .dsh-wb-nav-light-layer {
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
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) .dsh-wb-nav-light-layer::after {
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
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntry,
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_moreAnchor {
  position: relative;
  z-index: 1;
}
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelRow svg {
  filter: drop-shadow(0 0 4px rgba(202, 216, 244, var(--wb-nav-icon-light, 0)));
}
/* 下半卡片（footArea）的光感层：层以 inset:0 铺满整张卡片，内容元素要抬到层上方，
   否则图标和设置区会被半透明层压住、也收不到 pointer 事件。 */
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea > .wtg9ga_footerActions,
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea > .wtg9ga_settingsArea {
  position: relative;
  z-index: 1;
}
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea svg {
  filter: drop-shadow(0 0 4px rgba(202, 216, 244, var(--wb-nav-icon-light, 0)));
}
/* ============ 4c. 工作区图标与颜色 ============ */
html[data-dsh-wb-ws-appearance="on"] [data-dsh-wb-ws-native-icon] {
  display: none;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-row-icon {
  width: 16px;
  height: 16px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-row-icon > svg {
  width: 16px;
  height: 16px;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-editor-label {
  margin: 16px 0 6px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-icon-grid,
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-color-grid {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-icon-choice {
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-icon-choice:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-icon-choice.is-on {
  border-color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-bg-layer-1);
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-icon-choice > svg {
  width: 16px;
  height: 16px;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-color-choice {
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  background: var(--dsw-alias-bg-layer-2);
  cursor: pointer;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-color-choice::before {
  content: "";
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--dsh-wb-ws-color);
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-color-choice:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-color-choice.is-on {
  border-color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-bg-layer-1);
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-icon-choice:focus-visible,
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-color-choice:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 2px;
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

    export const WIDGET_CSS = `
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

html[data-dsh-wb-live-reasoning="on"] [data-variant="think"][data-expanded] [data-open] > div[class*="_thinkBody"] {
  max-height: 224px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  transform-origin: top;
  animation: dsh-wb-live-reasoning-in 220ms cubic-bezier(.22,1,.36,1);
}
html[data-dsh-wb-live-reasoning="on"] [data-variant="think"][data-wb-reasoning-closing] {
  overflow: hidden;
  pointer-events: none;
}
html[data-dsh-wb-live-reasoning="on"] [data-variant="think"][data-wb-reasoning-closing] [data-open] > div[class*="_thinkBody"] {
  opacity: 0;
  transform: translateY(-4px);
  transition: opacity 240ms ease, transform 280ms cubic-bezier(.4,0,.2,1);
}
@keyframes dsh-wb-live-reasoning-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
@media (prefers-reduced-motion: reduce) {
  html[data-dsh-wb-live-reasoning="on"] [data-variant="think"][data-expanded] [data-open] > div[class*="_thinkBody"] {
    animation: none;
    scroll-behavior: auto;
  }
  html[data-dsh-wb-live-reasoning="on"] [data-variant="think"][data-wb-reasoning-closing] [data-open] > div[class*="_thinkBody"] {
    transition: none;
  }
}

`

    export function installWidgetStyle() {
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

    export function installStyle() {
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
    export const DRIFT = { active: false, listeners: new Set<(active: boolean) => void>() }

    export function setDrift(active: boolean) {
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
    export function probe() {
      const root = document.documentElement
      let observer: MutationObserver | null = null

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
