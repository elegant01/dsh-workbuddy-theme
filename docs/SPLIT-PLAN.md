# dsh-workbuddy-theme 拆分方案（定稿）

> **定稿记录（2026-12-10）**：经两轮评审 + 宿主源码摸底，主路定为**方案 D**——真独立双包（monorepo 双构建，互不包含、互不声明依赖），装 theme 后由设置页引导卡片一次点击安装 dsh-familiars；C（npm 依赖附带安装）已判死刑，证据见 §8。
> 目标 1「装 theme 即附带全部功能」由需求方签字放弃，改为「一次引导点击」。v1 的 B 内嵌方案作废。v2 评审 J1–J5 已全部落进本文。

> 目的：把现在的单插件拆成「主题皮肤」+「附加功能」两块，请评审拆分粒度、双发布形态与风险。评审对象可以假设对 DSH 一无所知，本文自足。

## 1. 背景

- **宿主**：DSH（deepseek-harness）桌面应用，Web GUI 由 Electron 渲染，插件体系支持：
  - 宿主官方扩展点：`theme.overrideTokens()`（令牌覆盖）、slot 组件挂载（如 `conversation.input.dock`、`sidebar.session.row.trailing`）、`settings.section`（设置页左列分组）；
  - 自由注入：client.js 在 web 上下文直接跑 React / DOM / CSS（宿主无跨插件隔离，大家共用一个 document）；
  - 宿主**没有插件依赖机制**：不能声明「装 A 自动装 B」，也不能联动卸载。安装/卸载只认整包。
- **本插件现状**：单包 `dsh-workbuddy-theme`（npm @yxzpro/dsh-workbuddy-theme，GitHub elegant01/dsh-workbuddy-theme），约 7700 行 client.js + 1400 行 index.js，内容已经从纯换皮膨胀成「皮肤 + 一堆注入型功能」：
  - 皮肤类：82 个色阶令牌覆盖、26 个 CSS 分区（对话区/输入卡/侧栏/代码块/表单控件/边角浮层/终端块/diff…）、五套官方皮肤、交互色与字号密度三档、图标全量替换（宿主 sprite `<use>` 锚点）、HarmonyOS Sans 字体外挂下载、启动动画（宿主启动页注入，SVG + 8 条文案池）、思考文案动效接管、拖拽分隔线调宽、适配探测与失效告警。
  - 功能类（注入行为）：会话内搜索（Ctrl+F + 高亮注入）、新会话概览卡（读本机 sessions 生成热力图 + token 统计弹层）、贪吃蛇/俄罗斯方块小游戏、每轮「模型 · token」用量标签、增强提示词（本地 daemon lite 模型全链路）、宠物立牌（读 `~/.codex/pets` 精灵图）、桌宠三窗（宿主起原生透明置顶子进程 + loopback）、活动框弹层（当前支线开发中）。
  - 所有功能都带独立 localStorage 开关。

## 2. 目标

1. ~~安装 theme 即附带全部功能~~（**定稿降级**：装 theme 后设置页引导卡片一次点击安装 dsh-familiars，原因见 §8——附带安装在宿主下无任何通路）；
2. 附加功能可以独立成包单独安装（不装 theme 也能用）；
3. 附加功能可以**整包卸载**（dsh-familiars 是独立包，卸载后代码物理移除；master 总开关作为轻量停用手段并存，用于临时关闭、保留数据）；
4. 一条开发线，不维护两份源码。

## 3. 候选方案

### 方案 A：两个独立仓库（已否，理由为工程效率）

- theme 和 dsh-familiars 各自独立仓库、独立构建、独立发布。
- 功能上与方案 D **等价**——两者都是两个独立整包，都无法实现装 theme 自动附带 dsh-familiars（§8 证明任何方案都做不到）。
- 否决理由仅为**工程效率**：目标 4 要求一条开发线、不维护两份源码，A 无法满足；D 用 monorepo 共享源码解决这一点。注意 D 共享的是**源码**而非构建期，两个包各自产出发布物。

### 方案 B：monorepo 双构建 + 内嵌（已作废）

- 构建期内嵌 dsh-familiars 进 theme，装 theme 即功能全在，但 dsh-familiars 物理上是 theme 的一部分，**无法整包卸载**，与定稿目标 3 冲突。作废。

### 方案 C：依赖声明附带安装（已判死）

- theme 的 package.json 把 dsh-familiars 声明为 npm 依赖，期望宿主顺带加载。**已由宿主源码摸底判死**，证据链见 §8。

## 4. 功能归属表（已与作者对齐定稿）

### 归 theme（纯皮肤）

| 功能 | 备注 |
|---|---|
| 令牌覆盖（82 色阶 + 字体栈）+ 全部结构 CSS（26 分区） | 纯样式 |
| 五套官方皮肤 / accent 交互色 / 字号密度 | 外观三档 |
| 代码语法高亮配色、表单控件自绘、边角浮层统一（surface 开关） | 样式 |
| 图标替换三件套（模型品牌 / WB lucide / data-icon 全量） | 视觉 |
| 字体外挂下载（HarmonyOS Sans） | 外观 |
| 启动动画（boot splash + 文案池 + 自定义 SVG） | 走 index.js 整启注入 |
| 思考文案接管（data-chat-running） | CSS 动效 |
| **拖拽分隔线调宽** | 作者裁定：调整布局宽度算外观 |
| 适配探测 + 「适配失效」告警 | 皮肤存活性依赖 |
| 设置页「WorkBuddy 外观」壳 + 账号菜单外观入口 | theme 的设置面 |

### 归 dsh-familiars（注入型功能）

| 功能 | 键 / 备注 |
|---|---|
| 会话内搜索（Ctrl+F 浮层 + 高亮注入） | 搜索入口胶囊挂会话头槽位 |
| 新会话概览卡（热力图 + token 统计 + 弹层） | `overview` |
| 贪吃蛇 / 俄罗斯方块（含最高分存档） | 在概览弹层里 |
| 每轮「模型 · token」用量标签 | `turnmodel` |
| 增强提示词（daemon lite 模型全链路） | `enhance` 三键 |
| 宠物立牌（输入卡右上角）+ 宠物选择 | `pet` / `pet-id` |
| 桌宠三窗（pet-window/ 子进程 + 气泡 + 活动短气泡） | `pet-window` |
| 活动框弹层 | 开发中支线 |

### 混合槽位（两包各挂各的部件、按 order 排序）

| 槽位 | theme 挂 | dsh-familiars 挂 |
|---|---|---|
| 会话行尾部（sidebar.session.row.trailing） | 状态小圆点（纯装饰） | — |
| 会话头（header.utilities） | 「WorkBuddy」胶囊（兼适配失效告警载体） | 搜索入口胶囊 |
| 输入区（input.dock） | cwd 目录名片 | 宠物立牌按钮 |

## 5. 共享基建的处理

`--wb-*` 令牌、适配探测 probe、设置页 UI 组件、regress 验证脚本：theme 留一套，dsh-familiars **复制一份小而全的**，不做跨包依赖。理由：两包独立发版，跨包 import 会让版本矩阵爆炸；复制份数量可控（probe + 少量组件）。

> 已评估并否决的替代：用 `dsh.client.external` 声明 dsh-familiars 依赖 theme 可消除全部复制代码，但 external 要求提供方已激活 = dsh-familiars 强依赖 theme，未装 theme 时 dsh-familiars 无法加载，直接违反目标 2。技术可行、目标冲突，故不采用，记此结论防止重提。

> V3 遗留观察（非阻塞，后置）：dsh-familiars 的 regress 脚本加一条「未覆盖令牌告警」——读 dsh-familiars CSS 里的 `var(--wb-*)` 清单与 `--wb-pets-fallback-*` 定义表比对，缺则报；theme 新增令牌时防止 dsh-familiars 回退层漏同步。

dsh-familiars 将来照 dsh-codearts 形式做独立 `settings.section` 设置分组。

## 6. 已知风险 / 想让评审重点看的

1. **方案 B 的双发布形态**是否还有更优解（比如宿主侧有没有我们不知道的 bundle/dependency 机制）？
2. **混合槽位的 order 协调**：两包各挂部件，theme 未装时 dsh-familiars 部件的位置和样式是否会怪（搜索胶囊默认样式跟 theme 令牌走，theme 不在时回退宿主令牌是否可接受）？
3. **令牌依赖反向**：dsh-familiars 的高亮色等跟 `--wb-control-on` 走，独立安装（无 theme）时需要自带回退令牌——复制基建里已含，但有没有漏的场景？
4. **版本错配**：theme 内嵌 dsh-familiars 模块版本 A，独立 dsh-familiars 版本 B，探测标记只带版本号是否够？
5. **拆分边界**本身有没有更好的切法（比如启动动画其实是 index.js 整启注入，跟「纯皮肤」的定义有点冲突）？

## 7. D 定稿后的落地顺序

1. **全量打标**：dsh-familiars 注入宿主 DOM 的节点加 `data-wb-pets="1"`，dsh-familiars 专属 CSS 分区从 theme 分区中单独拎出（不做这步直接挪会样式断层）；
2. **令牌依赖清点**：列出 dsh-familiars 依赖 theme 的全部令牌与样式类，按第 4 步的三层基线归类；
3. **挪代码**：按归属表迁移（dsh-familiars 八块边界与共享依赖清单已由全文扫描产出），每挪一块跑回归；
4. **样式基线三层**（J2 重写 + V3/B1 升级为全量）：
   - 第一层，颜色跟随：**每一条** `var(--wb-*)` 都必须补第二候选——`var(--wb-x, var(--wb-pets-fallback-x))`。现状 dsh-familiars 侧全是裸 `var(--wb-x)` 零回退，theme 不在或令牌改名时属性直接作废（不是颜色偏移，是样式丢失）；
   - 第二层，深浅两套回退：dsh-familiars 在自己样式表里定义两套回退变量，浅色默认写在 `.wb-pets-root` 自身，深色覆盖用 `body[data-ds-dark-theme] .wb-pets-root`。选择器已静态闭环：现行代码同时用正向（1033 行暗色高亮，生效中）与反向（1506 行起浅色 surface，生效中）选择器，证明属性暗色存在、浅色被移除，裸存在性匹配正确，不用 `[="true"]` 也不用 `prefers-color-scheme`（宿主不靠媒体查询）；
   - 第三层，尺寸与间距：探测到无 theme 标记时给 `document.body` 挂 `.wb-pets-standalone`，所有 gap/padding/控件高度规则写在这个类下，不依赖 theme 容器——独立安装的成败点；
   - **执行纪律（B1）**：先只改 `--wb-control-on` 一条链（覆盖搜索高亮/宠物立牌/桌宠气泡三处），跑 R1/R2/R3 验证后再批量铺开——嵌套 var 写错是静默失效，批量后定位成本高；
   - 配套最小 probe：JS/canvas 取色（概览热力图、宠物窗原生色）用 `getComputedStyle` 读计算值，读到空值/回退值时在 dsh-familiars 设置页「适配状态」一行报出。**不复制 theme 的完整探测逻辑**，只判断「拿到的是不是真值」。
5. **探测标记协议**（J4 + V3/B2）：`documentElement.dataset` 上写 JSON `{ owner, version, proto: 1, ts, inst }`；**先读后写、永不覆盖、后到者无条件让位**；作用域仅限同一 document（写进协议注释）；**teardown 用实例 token 比对清除**（只删自己那条：HMR 的 reconcile 不保证新实例 init 早于旧实例 teardown，无条件 delete 会把新实例刚写的标记清掉导致双份挂载）；**`ts` 不是 HMR 清理手段**——live reload 页面不刷新、ts 不会自然过期，只兜异常残留，写成代码注释防止误用；跨窗口仲裁不引入（桌宠子窗口是自有原生窗、不跑插件 client，单实例已有 PID 锁），将来子窗口需要读主窗口主题状态时再引 registry，现在不预埋。
6. theme 设置页一次性引导卡片（未装 dsh-familiars 时显示 + 复制安装命令）；市场文案分工：theme 详情页注明附加功能请另装 dsh-familiars，dsh-familiars 详情页注明可独立用、与 theme 同装自动协作。
7. 构建脚本产出两份发布物（宿主只加载单文件 client，参照 dsh-codearts 的 tsdown/wrap-client 形态），双包分开投市场；回归按 R1–R10 全跑（R9 分隔线最窄 × 只装 dsh-familiars、R10 冷启动两包同装为新增必测）。

### 回归矩阵（R1–R10）

> **执行进度（2026-12-10）**：批次 1a/1b 已完成——client.js 已机械切分为 `src/` 25 个有序片段（`scripts/build-client.mjs` 拼接，`--check` 逐字节等价验证通过），零行为变化。片段名即功能：01 头部 wrapper、02 结构层 CSS、03 间隙、04 小部件层 CSS、10 装样式、15 设置页入口+makeRow、20 槽位静态组件（trailing/utility/search 混合）、25 turnmodel、30 pet-hooks、35 终端复制、40 enhance 按钮、45 概览+小游戏、50 dock（theme 名片+dsh-familiars 立牌混合）、55 设置页主体、60 registerSurfaces、65 installStructure、70 宠物窗 glue、75 外观 gates、80 dsh-familiars gates、85 分隔线、86 搜索 hooks、87 思考文案、88 enhance gate、89 菜单入口、110 皮肤 apply。
> **下一步（批次 2 起，行为级拆分）**：① ~~搜索单链验证~~ **已落地（12-10）**（详见上一次更新：`--wb-pets-fallback-control-on` 浅/深两层 + 6 处第二候选；桌宠气泡实查不适用；无头 Chrome 三例 PASS）。② ~~按块抽 dsh-familiars（turnmodel 先行）~~ **已落地（12-10）**：`dsh-familiars/` 子目录 = 独立包骨架（package.json name `dsh-play-pets` v0.1.0、cordis.patch.yml、index.js 占位无路由、独立 build-client.mjs）；turnmodel 全链迁入 dsh-familiars/src（01 wrapper+总开关 `dsh-play-pets:enabled`、05 CSS=回退令牌+行组件小样+36 节、10 gate+helpers+组件、20 设置 section「Play Pets」、30 apply/inject=['slots']）；theme 侧摘除干净（src/25 删、20 helpers 删、80 gate 删、60 attach 删、55 设置行/state/导入钩子删、110 两处 gate 调用删、04 §36 CSS 删，grep 零残留）。行为变化两处：turnmodel 门控从 `theme总开关&&turnmodel` 改为 `dsh-familiars总开关&&turnmodel`；组件内 `hasAttribute('data-dsh-wb')`（theme 结构标记）依赖已删。键名沿用 `dsh-workbuddy-theme:turnmodel`（老配置与 theme 导入导出还认）。验证：两端构建+node --check 过；dsh-familiars 无头 Chrome 冒烟 8/8（wrapper/apply/CSS/双门控/teardown）；theme 无 turnmodel 残留。**待真机**：R3 两包同装需把 dsh-familiars 装进 profile + 重启；theme 改动已 cp profile、下次启动生效。**②续（12-10 第二轮）：搜索块已迁**——dsh-familiars/src/15-search.js（gate+SEARCH IIFE+Ctrl+F hooks+会话头按钮，`isEnabled()` 全部改 `petsEnabled()`）；dsh-familiars CSS 追加 §36 搜索节 + `.dsh-wb-stat` 小样；theme 侧摘干净（85 拆剩 divider、90 剪 installSearchHooks、20 删 makeSearchButton、60 attach 删、80 gate 删、110 三处调用删、04 §36 删，grep 零残留）。**搜索口径定案：跟随 dsh-familiars 总开关、不加独立开关行**（忠于原常驻口径，记忆里「拆后要补开关或定口径」已闭环）。theme 无头冒烟 9/9（mock theme/slots/React 跑全 apply 链，槽位剩 6+1、teardown 回收）、dsh-familiars 冒烟 10/10（三槽位 turnTail+header.utilities+settings.section）。**②续二（12-10 第三轮）：概览+小游戏块已迁**——dsh-familiars/src/25-overview.js（gate 块 + 组件整段，OV_FETCH→`/dsh-play-pets/usage/heatmap`、isEnabled→petsEnabled）；**dsh-familiars/index.js 升级为真路由版**：usage 聚合组（sessionFiles/parseSessionFile/持久化缓存/usageHeatmap）从 theme index.js 整组迁入 + `/dsh-play-pets/usage` prefix 路由 + guarded/sendJson 小副本 + 冷扫描预热；解析缓存路径沿用 data/dsh-workbuddy-theme/usage-cache.json（数据零迁移）；theme 侧 index.js usage 组+路由+预热摘净（sessionFiles 留守给 activity 组用）；dsh-familiars CSS 追加 §27 整段；dsh-familiars 设置页加「新会话概览」行；theme src/45 删、80-gates-dsh-familiars.js 整文件删、75 剪 overview gate（gateListeners/notifyGate 留守）、55/110/60/04 清理，grep 零残留。验证：两端构建过；dsh-familiars 冒烟 10/10（4 槽位 + 概览/游戏 CSS）；theme 冒烟 9/9（overview attr 已消失）；dsh-familiars index 路由注册 Node 侧验证 PASS。**②续三（12-10 第四轮，split-dsh-familiars 分支 03bd5cd）：enhance 块已迁**——dsh-familiars/src/26-enhance.js（95 尾 gate 常量 + 100 头 gate 函数 + 40 组件整段，API→`/dsh-play-pets/enhance`，自带 HOST_CTX/jsonOrNull 副本）；dsh-familiars/index.js 增强路由组迁入（models/run + ctx.llm）；dsh-familiars 设置页加增强三行 + ModelPicker/findCatalogModel 副本；CSS 迁 modelpick+enhance 段、6 处裸 --wb-control-on 补回退；theme 侧摘净（95 尾/100 头/40 删/55 三行+picker+findCatalogModel/60/110/04 两段/index.js enhance 组含 stripWrappingQuotes+resolveDefaultRoute 迁走、readJsonBody 留守 activity）。**坑：dsh-familiars 片段按文件名排序，gate/组件类片段必须排在 30-apply（wrapper 收尾）之前**（35-enhance 曾落 factory 外致 petsEnabled 不可见，改名 26 修复）；modelpick 项品牌图标规则属 theme §33，独立安装时降级纯文本。验证：两端构建+node --check；dsh-familiars 冒烟 10/10（5 槽位、4 gate attr）；theme 冒烟 9/9（enhance attr 消失）；dsh-familiars index 双路由 Node 侧 PASS。**②续四（12-10 第五轮）：改名 + 最后一块（宠物立牌+活动框+桌宠 glue）已迁，行为级拆分至此全部完成**。⑤改名 dsh-familiars（终稿）：package.json（name/files=index.js,client.js,pet-window,skills,docs,cordis.patch.yml,README.md,LICENSE）、cordis.patch.yml、wrapper id、总开关 `dsh-familiars:enabled`、五条 API base `/dsh-familiars/{pet,usage,enhance,activity,deskpet}`、settings.section label「Familiars」全量替换，旧名 dsh-play-pets grep 零残留；键名仍沿用 `dsh-workbuddy-theme:*`（老配置不迁移，双包各读各的）。最后一块迁移：dsh-familiars/src/27-pet-core.js（PET_API/selectedPet/petFrameStyle/openFamiliarsSettings/installPetHooks/applyPetGate）、28-pet-window-glue.js（PET_WINDOW_API/ACTIVITY_PENDING_API/watchPendingSessions/syncPetWindow）、29-perch.js（立牌 dock 组件）；pet-window/、skills/hatch-pet/、docs/CODEX-PET-CONTRACT.md git mv 入 dsh-familiars；theme 侧摘净（30-pet-hooks 删、50-dock 拆半只留 cwd 名片、55 设置页 dsh-familiars 行/状态钩子/恢复默认/导入键清空、60 attach 6→5、65 pet 组删、110 dsh-familiars 调用删、04 pet 样式节删、100 只剩 seedMenuEntry）；theme/index.js 摘除 activity/deskpet 函数群+pet 群（petDirs/readManifest/Codex asar 导入/listPets）+pet/deskpet/activity 三条 prefix 路由+install 里 stopPetWindow()（共 681 行）——切割时误删 registerRoutes 自己的闭合块致 SyntaxError:511，按 HEAD 原样补回闭合块（字节忠实）修复；readJsonBody/BASE/CLEAN_ID/五个无用 import 清理，头部注释改为「字体+meta+boot 注入」三项。dsh-familiars/index.js 为五条 prefix 真路由版（teardown 含 stopPetWindow、冷扫描预热 3s）。验证：两端 index.js node --check 过；两端构建过；dsh-familiars 冒烟 10/10（槽位 6 项=turnTail/search/enhance/overview-entry/perch/settings.section familiars）；theme 冒烟 10/10（pet 门控属性已消失、槽位无 turnmodel/search/pet 残留）；dsh-familiars index 五路由注册 Node 轻测 PASS；theme 全仓 grep 残留清零（仅剩宿主 enhance 图标的 4 处 CSS 皮肤规则，属外观归 theme）。README/LICENSE（MIT 副本）/assets/readme/hero-pet.png 已按 dsh-familiars 包引用建好（hero 截图待真实桌面抓取）。**待办**：探测标记 inst-token 协议（§7-5）、theme 引导卡片（§7-6）、双包构建发布物（§7-7）；R3 真机待把 dsh-familiars 装进 profile+重启（等发话）。

| 编号 | 场景 | 判定点 |
|---|---|---|
| R1 | 只装 theme | 皮肤完整，无 dsh-familiars 残留，设置页显示引导卡片 |
| R2 | 只装 dsh-familiars | 搜索/概览/桌宠/turnmodel/增强全部可用；颜色走回退；尺寸走 `.wb-pets-standalone` 不塌不溢出 |
| R3 | 两包同装 | 无槽位重复挂载；探测标记只有一份生效 |
| R4 | 先 theme 后 dsh-familiars | dsh-familiars 识别 theme 标记，正常让位或协作；**热启停用例**：theme 卸载→重装（live reload），dsh-familiars 正确让位/接管，无双份挂载（验证 inst-token 清除写法） |
| R5 | 先 dsh-familiars 后 theme | theme 加载不夺权，dsh-familiars 状态不中断 |
| R6 | 卸 theme 保 dsh-familiars | dsh-familiars 切独立形态，颜色尺寸正确回退，功能不中断 |
| R7 | 卸 dsh-familiars 保 theme | theme 完整，无 JS 报错，无空槽位占位 |
| R8 | master 全停 | dsh-familiars 部件全消失，localStorage 与 `~/.codex/pets` 数据保留，重开恢复 |
| R9 | 分隔线拖最窄 + 只装 dsh-familiars | 宠物立牌不溢出不压叠 |
| R10 | 冷启动 + 两包同装 | 启动动画与桌宠子进程不互卡；**观测点**：index.js 侧两者启动耗时，无顺序竞态 |

## 8. 方案 C 判死证据（2026-12-10 宿主源码摸底）

全部来自宿主安装包 `resources/app.asar` 内源码（`@deepseek-ai/dsh-client-modules`、`@deepseek-ai/dsh-app-boot`、`@deepseek-ai/dsh-client-modules/README.zh.md`）：

1. **插件 factory 的 `require` 不是 Node require**：`makeRequire(ownerId, edges)` 的实现只查三处——平台种子词表（react 等宿主注入）→ 已物化模块缓存 → 已注册 factory。查不到抛 `require("...") missed the module table`。裸 npm 依赖永远解析不到。
2. **`dsh.client.external` 是官方的插件间依赖口子**，但语义是「解析到其指定的动态包 row 或完全匹配的静态表键」，**组合阶段拒绝缺失提供方**——external 的目标必须自己已是图谱里激活的一行，不能是普通 npm 依赖。
3. **激活集合 = profile `package.json` 的 `dsh.profile.bundles` 显式有序列表**（`dsh-app-boot` profile 模块）。没有任何代码路径把 npm 依赖传递性加进 bundles；`dsh plugin add` 只把被装包本身写进 bundles。
4. 旁证：已装插件（dsh-codearts / dsh-codebuddy-cli / dsh-honey-guard）的 external 全部指向宿主自家包（`@deepseek-ai/dsh-client-ui-primitives` 等），无插件→插件先例；它们的 npm dependencies 全为空（单文件打包）。

推论：「依赖声明附带安装」无通路；B（构建期内嵌）与 D（真独立双包）之外不存在第三形态。

## 9. 探针残留说明

C 摸底曾部署过运行时探针（假包 wb-probe-lib + client.js 临时代码），已全部清理还原；探针未在真机上跑出结果（主窗口未带调试口，且静态证据先闭环）。仓库内 `scripts/tmp-asar-*.mjs` 是 asar 排查工具，保留。
