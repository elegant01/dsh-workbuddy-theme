# dsh-workbuddy-theme

把 **腾讯 WorkBuddy 桌面端的视觉**（配色 / 字体排版 / 会话布局）搬到 DSH Web GUI 的主题插件。

只做浅色。不改 DOM、不拦事件；默认不发请求（仅开启可选字体时宿主端下载一次字体），移除 `<style>` 节点即完全还原。

> **可选字体**：HarmonyOS Sans SC **不随 npm 包分发**（包体积不变）。
> 设置页「HarmonyOS Sans SC 字体」默认关闭；本机已装则经 `local()` 直接使用，未装时询问后
> 从 [AtomGit 资产仓库](https://atomgit.com/elegant001/dsh-workbuddy-theme-assets)（国内首选，
> 走 GitCode API 直链）→ jsDelivr → GitHub raw 依次尝试下载一次到
> `~/.dsh/profiles/<profile>/data/dsh-workbuddy-theme/fonts/`，之后由
> `/dsh-workbuddy-theme/font/file` 从本机回传，不随插件更新重复下载。
> 取消或下载失败时开关自动回到关闭，并在设置行里显示原因，不会每次启动重复询问。
> 开启后还会用 FontFaceSet 确认页面真的加载到字体；没加载上会回退开关并提示，避免「开关亮着但字体没生效」。
> 字体属于第三方资产，遵循 HarmonyOS Sans Fonts License Agreement（全文在 `assets/LICENSE_Fonts.txt`）；
> 插件代码本体仍为 MIT。

![主题概览](docs/screenshots/theme.png)

## 它复刻了什么

配色、字号、间距不是「看着像」，而是逐项从 WorkBuddy 安装包里量出来的。

**取证基线**：首版量自 **v5.0.2**；**v5.11.3 已重新全量核对**（2026-12-01），结论与差异见下表。

- 设计令牌：v5.0.2 是 `app.asar` → `renderer/assets/src-Dml5RbhE.css`（1985 个 `--wb-*`）；
  v5.11.3 该文件已不存在，CSS 按组件拆成 **212 个文件**，主令牌集中在
  `renderer/assets/src-DIwCVExo.css`（825 KB，明暗各 237 个主题变量）与
  `common-B2YH9b6_.css`（2.1 MB）。全量唯一变量 **2289 个**（`--wb-*` 2233 + `--cr-*` 297）。
- 组件规格来自 `.im-conversation-item`、`.wb-cb-chat.light`、`.assistant-message-tool` 等真实规则
  —— 这三个类名在 v5.11.3 中**依然存在**，数值已复核。

### v5.11.3 复核结果

15 项核心规格中 **13 项完全一致、2 项为深色档差异**：

| 项目 | 本插件 | v5.11.3 实测 | 结论 |
| --- | --- | --- | --- |
| 品牌色（浅） | `#00c29a` | `#00c29a` | ✅ 一致 |
| 品牌色（深） | `#2dd4b0` | `#4cf0ce` | ⚠️ 插件仍是旧值 |
| 正文 字号/行高 | 14px / 22px | 14px / 22px | ✅ 一致 |
| 小字 / 代码 | 12px / 13px | 12px / 13px | ✅ 一致 |
| 对话栏宽 | 848px | 848px | ✅ 一致 |
| 侧栏底（浅） | `#f7f7f7` | `#f7f7f7` | ✅ 一致 |
| 侧栏底（深） | `#2c2c2e` | `#1f1f1f` | ⚠️ 插件仍是旧值 |
| 用户气泡 | `#f2f2f2` | `#f2f2f2` | ✅ 一致 |
| 圆角 lg / xl / 输入框 | 8 / 12 / 24px | 8 / 12 / 24px | ✅ 一致 |
| 开关尺寸 | 36×20 | 36×20 | ✅ 一致 |
| 侧栏条目 min-height / padding | 40px / 8px | 40px / 8px | ✅ 一致 |

两处深色档差异不影响浅色观感（插件主打浅色），如需完全对齐可按上表调整
`BRAND.dark` 与深色侧栏令牌。

| 维度 | WorkBuddy 取值 | 本插件落在 |
| --- | --- | --- |
| 品牌色 | `--wb-palette-brand-8 #00c29a`（薄荷绿） | `--dsw-static-deepseek-500` + `--wb-brand` 1/2/3/7/9/10 阶梯 |
| 灰阶 | `gray-1 #fafafa` → `gray-5 #e6e6e6` | `--wb-gray-1..5` 与 `--dsw-static-neutral-bluish-*` |
| 正文色 | `#000` / `#000000b3` / `#00000080` / `#0000004d` | `--dsw-alias-label-primary/secondary/tertiary/dimmed` |
| 描边 | `color-mix(#000 8%, transparent)` | `--wb-border` + `--dsw-alias-border-l1..l4` |
| 字号刻度 | 12 / 13 / 14 / 16 / 18 | 正文 14px、代码 13px、小字 12px |
| 行高 | 正文 22px | `--wb-lh-body: 22px` |
| 对话栏宽度 | `--cb-chat-max-content-width: 848px`，屏宽 ≥1681px 时 `1008px` | `--dsh-chat-content-width` |
| 侧栏底色 | `--wb-sidebar-bg` = `gray-2 #f7f7f7` | `.wtg9ga_root` |
| 侧栏条目 | 圆角 8px、最小高 40px、左右内边距 8px、14px/22px、选中用灰阶不用品牌色 | `.wtg9ga_panelRow` |
| 用户消息 | 圆角 12px + `#f2f2f2` 浅灰底 | `._bubble_*` + `--dsw-specific-bubble` |
| 助手消息 | **无边框、无底色**，只留白 | 未加任何容器样式 |
| 输入框 | 圆角 24px、单层 `#e6e6e6` 描边、聚焦不变色 | `.GRgSLq_card` |
| 工具卡片 | 圆角 8px、卡头 `12px 16px`、工具名 14px、路径 12px | `.hKdVjq_*` |
| 字体栈 | `PingFang SC, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif` | 同值，追加 `Microsoft YaHei UI` 兜底 |

### 关于字体

WorkBuddy **没有**打包自有中文 UI 字体（asar 里的 `Assistant-*.woff2` 只给 Excalidraw 用），
它「好看」的一半来自 PingFang SC 在 macOS 上的渲染。

Windows 上最接近 PingFang SC 的静默替代是系统自带的 **微软雅黑 UI**（`Microsoft YaHei UI`）——
它和 PingFang 同为「拉丁稍窄 + 中宫较松」的脸，实测 `Em` 宽 1.317em，可以直接顶替，不需要另装字体。
想更进一步，可配 `dsh-fonttune` 换成 HarmonyOS Sans SC 或 MiSans。

## 安装

```bash
# 从 npm（推荐）
dsh plugin --profile <你的 profile> add dsh-workbuddy-theme

# 从 GitHub
dsh plugin --profile <你的 profile> add github:elegant01/dsh-workbuddy-theme

# 从本地目录
dsh plugin --profile <你的 profile> add file:/path/to/dsh-workbuddy-theme
```

装完后**重启应用**（主题是客户端 CSS，刷新页面不一定会重新拉取插件清单）。

## 它做了什么

两件事，各自走宿主提供的正门：

```
index.js          宿主端，只有一个空 apply()，作用是让加载器把插件挂进插件集合
client.js         全部效果所在：令牌叠加 + 一段结构 CSS + 几个槽位上的小部件 + 设置页
cordis.patch.yml  dsh.bundle 清单，声明插件 id 与包名
```

**第一件：配色与字体走 `theme.overrideTokens()`**（约 82 个 `--dsw-static-*` 色阶 +
两个字体令牌，每条都同时给 light / dark 两个值）。

这是 DSH 的官方扩展点，宿主把令牌写成 `<body>` 的内联样式，优先级高于任何 `<style>` 标签。
好处是结构上的：一个令牌同时管明暗，切换配色自动跟随；切走 / 禁用 / 热重载时整层一起回收。
`dsh-theme-native`、`@hmkk/dsh-appearance`、`dsh-fonttune` 三家市场插件都是这么做的。

**第二件：结构与细节靠一段自己的 CSS**（`<style id="dsh-workbuddy-theme-css">`），
因为宿主没有为形状留扩展点。这段 CSS 的值全部引用上面的令牌，所以它随明暗自动切换。
选择器从稳到脆：

1. **改设计令牌**——覆盖 `--dsw-alias-*` / `--dsw-static-*` / `--dsw-font-*`，DSH 升级后基本不会坏
2. **覆盖组件选择器**——**优先用宿主发布的 `data-*` 属性**
   （`[data-composer-card]` / `[data-message-bubble]` / `[data-tool]`），
   只有没有属性的地方才退回带哈希的类名（`.wtg9ga_*` / `.GRgSLq_*` / `.hKdVjq_*`）
3. **不打 DOM 补丁**——不重写结构、不注入元素

侧栏定制带**探测门控**：插件加载时找不到 `.wtg9ga_*`（DSH 升级改了类名）就整段跳过并在控制台告警，
不会把错位的样式硬套上去。配色与字体不受影响。

字体与正文排版也走令牌（`--dsh-font-family-text-default` / `--dsw-font-markdown-base`），
不是锁类名，所以标题、代码、表格的字体栈会一起跟着变。

**第三件：七个宿主槽位上的小部件**（`slots.inject` + `slots.register`，走宿主声明的正门）：

| 槽位 | 内容 |
| --- | --- |
| `settings.section`（order 18） | 设置左侧导航新增一页「WorkBuddy 外观」，含启用开关、**外观皮肤**（系统默认 + 五套 WorkBuddy 皮肤）、**交互色三档**（薄荷绿/靛蓝/琥珀）、**字号密度三档**、**HarmonyOS Sans SC 字体**、**启动动画 / 自定义启动 SVG**、**每轮显示模型**、宠物联动、代码高亮 / 列表动效 / 图标开关、已知取舍、**适配状态**与**控件预览**（复选框/单选/开关/色板/文字层级一页看全） |
| `settings.general.item`（order 9.5） | 「通用」页里紧挨「外观」上面的一行主题开关 |
| `sidebar.session.row.trailing` | 会话行时间戳旁一个 6px 低对比圆点 |
| `conversation.session.header.utilities` | 会话标题栏右上角的 WorkBuddy 小胶囊；宿主升级改了类名时变成琥珀色「适配失效」告警 |
| `conversation.input.dock` | 输入卡上方一条工作区快捷条 |
| `conversation.input.right` | 发送钮左侧的增强提示词魔法棒；增强中可取消，完成后变撤销箭头，手改草稿即失效 |
| `conversation.chat.turnTail` | 每轮底部时间后的「模型 · token」标签，悬停弹出本轮用量卡片（路由 / 步数 / 耗时 / 缓存明细） |

每轮标签的数据取本轮尾部 `turn-tail` 的实际计费路由（`tokenUsage.routes`），
重试或子代理换了模型会并列；卡片缺哪个桶就不显示哪行。最新一轮常驻，
更早轮次随动作行悬停出现；卡片空间不够时向下翻转、贴视口边缘自动收位。

**适配哨兵**：侧栏类名（`.wtg9ga_*`）探测 10 秒不命中即判定宿主漂移——结构层自动停用、
配色不受影响，同时会话头胶囊与设置页「适配状态」行变黄提示更新插件，
把静默失效变成一眼可见。

**切换动效**：主题开关与交互色/密度切换走 `document.startViewTransition`，200ms 交叉淡化；
宿主不支持则即时切换，不报错。

**外观皮肤**：设置页「外观皮肤」做成 2 列预览卡片，默认第一张「系统（默认）」——即上面那套薄荷绿。
另附五套从 WorkBuddy 客户端导出的皮肤（蓝紫 · Clear Sky / 晴空蓝 / 柔和蓝 / 森林绿 / 深海青），
每张卡片用该皮肤真实色值画一座迷你界面（背景/侧栏/气泡/主色），选中态为主色描边 + 勾。
选中后接管背景、侧栏、气泡、边框、文字层级与主色共约 50 个令牌；主色由皮肤提供，
三档交互色随之禁用（悬停提示「已由皮肤提供」）。滚动条（`--dsw-alias-scrollbar-*`）、
弹层/提示/选择项底色（`--dsw-specific-menu|tip|selector`）也按皮肤上色；整套
`--dsw-elevation-*` 弹层阴影换成皮肤的双层阴影，细描边取皮肤 popover 边框色。
皮肤只作用于浅色，深色仍跟随系统。
皮肤色块放在一层 scoped `<style>`（`body:not([data-ds-dark-theme])`）里，
换肤/关主题/切回「系统」时整层回收，不留残留。

**启动动画**：DSH 启动加载页在客户端插件加载之前就渲染，主题走宿主 `webserver/index-inject`
提前注入样式与整页 SVG（品牌光场 + 星芒涟漪）；只在宿主转圈存在时覆盖，加载失败自动让位。
配色跟随皮肤 / 交互色 / 深浅色。设置页「启动动画」开关默认开，关掉回退宿主原始加载页。
「自定义启动动画」可粘贴完整 SVG（≤300KB）整页替换，清空恢复内置；宽高强制铺满，
没写 `viewBox` 时按 `width/height` 或内容包围盒自动适配；启动时清洗
（去掉脚本、`foreignObject`、`on*` 事件与外链资源），支持 `var(--wb-boot-accent)` 等启动页变量。
「启动文案」替换「正在加载… / Loading…」（≤40 字），自定义 SVG 时显示在动画下方。两项都下次启动生效。

**宠物联动**：宿主端直接读 Codex 原生宠物目录 `~/.codex/pets`，把每只宠物的
`pet.json` 与精灵表暴露成 `/dsh-workbuddy-theme/pet/state`、`/asset/<id>`。
目录里有多只时，设置页「宠物联动」会列出全部宠物，点缩略图即切换（选择记在本机）；
只有一只时显示为单个名称。新会话（空输入卡）时选中的宠物站在输入卡右上角。
关掉开关或关掉主题总开关，浮宠一并收起。

皮肤不是手抄的：`scripts/build-skins.mjs`（本地用，不进发布包）读取本机已登录
WorkBuddy 的 CacheStorage 缓存，解出皮肤 ZIP 里的 `skin.css`，把 `--wb-*` / `--cr-*`
变量映射成 DSH 令牌，重写 `client.js` 中 `SKIN_PRESETS` 标记区块。WorkBuddy 新增皮肤后
重跑一次即可跟上。

**本地回归**（不进发布包）：DSH 带 `--remote-debugging-port=9333` 启动后跑 `npm run regress`，
连调试口量真实 DOM——三层样式、复选框尺寸外观、适配哨兵不误报，PASS/FAIL 表 + 退出码。

每个槽位注册都包在 try/catch 里：宿主改版、槽位未声明、条目渲染出错时只跳过该部件，
配色与字体不受影响。设置页与开关只依赖 `theme` 与 `slots` 两个服务，不声明 `store` / `inject`——
宿主对行组件的 `useStore` / `actions` 契约一旦不满足会抛错，行会被错误边界吃掉只剩一个空 div。

## 布局相关

- **对话栏宽度**：覆盖 `.an3WzG_body` 上的 `--dsh-chat-content-width` 兜底值，常规 848px、
  窗口 ≥1681px 时 1008px、≤1080px 时按栏宽 86% 流式收窄。用户拖过的宽度写在
  `--dsh-chat-user-width`，插件不覆盖，拖拽手感不变。
- **输入卡内部分区**：顶部 8px、输入区 `4px 8px 0 14px`、底部工具条 `2px 10px 8px`、间距 10px。
- **工具卡展开态**：展开体最大高度 260px → 320px。

## 更新日志

见 [CHANGELOG.md](CHANGELOG.md)。

## 已知取舍

- DSH 前端类名是 CSS Modules 生成哈希（如 `.wtg9ga_panelRow`）。插件里的选择器**直接写了这些类名**，
  这样最精确、不会误伤；代价是 DSH 大版本升级后如果前缀变了，需要重新对一遍。
  文件里每段都标注了来源（`InputBar_module_css_default`、`SidebarRoot_module_css_default` 等），改起来有据可循。
- DSH 若把 `--dsw-*` 令牌改名，令牌覆盖会失效 —— 页面只是回到原主题，不会坏。
- 深色模式：配色与字体**自动跟随**（同一层同时给了 light / dark 两个值）；
  结构 CSS 的几张卡片（侧栏行高、输入卡圆角、气泡圆角）是形状，不分明暗，两态共用。
- `--dsw-static-neutral-*` 一族共 14 档明暗两值相同 —— WorkBuddy 的灰阶只设计了浅色。
  只用浅色时无影响；若将来认真做深色，这一族需要重新给暗色档位。
- 开关存在 `localStorage`（`dsh-workbuddy-theme:enabled`），默认开启，不用宿主的 configForms ——
  那需要宿主侧声明 schema。字体开关同理（`dsh-workbuddy-theme:bundled-font`，默认关闭）。
- 开关与复选框的勾色由浏览器按填充色亮度自动挑（`accent-color` 只定填充）。填充是品牌薄荷绿，
  中间亮度，勾是黑色。改用 `appearance: none` 自绘白勾试过，但宿主的复选框不止一种 DOM 结构，
  漏掉的那些会变成空框、连勾选态都看不出来，所以宁可保留黑勾。
- 只针对 DSH Web GUI；DSH TUI / headless 不受影响。

## 许可

MIT。WorkBuddy 是腾讯的产品，本项目与其无关联，只是照着它的公开界面做视觉复刻，不含其任何代码或资源。
