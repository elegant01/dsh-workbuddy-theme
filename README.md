# dsh-workbuddy-theme

把 **腾讯 WorkBuddy 桌面端的视觉**（配色 / 字体排版 / 会话布局）搬到 DSH Web GUI 的主题插件。

![主题概览](docs/screenshots/theme.png)

## 安装

```bash
dsh plugin --profile <你的 profile> add dsh-workbuddy-theme
```

也支持 `github:elegant01/dsh-workbuddy-theme` 与本地目录安装。装完后**重启应用**（刷新页面不一定会重新拉取插件清单）。

## 功能补全：Buddy 陪伴精灵

本包只负责外观皮肤。每轮模型标签、会话内搜索、概览卡、增强提示词、宠物立牌与桌宠窗在独立包 **Buddy 陪伴精灵**（npm `dsh-familiars`，源码见 [dsh-familiars/](https://github.com/elegant01/dsh-workbuddy-theme/tree/main/dsh-familiars)）里，可单独安装、与主题自动协作：

```bash
dsh plugin add dsh-familiars
```

未安装时，主题设置页顶部会显示一张引导卡，点「安装 Buddy 陪伴精灵」由宿主插件管理直接装好（装好自动消失；也可手动 `dsh plugin add dsh-familiars`）。

## 它做了什么

- **配色与字体**：走宿主官方扩展点 `theme.overrideTokens()`，覆盖约 82 个色阶令牌 + 字体栈，明暗自动跟随。
- **结构细节**：一段自带 CSS，把对话栏、侧栏、消息气泡、输入卡、工具卡片的形状对齐 WorkBuddy（v5.0.2 逐项实测）。
- **槽位小部件**：会话头胶囊（搜索入口）、每轮「模型 · token」用量标签、输入区工作区快捷条与增强提示词、侧栏圆点等。
- **外观中心**：账号菜单「外观」入口 + 设置页「WorkBuddy 外观」——五套 WorkBuddy 官方皮肤、交互色 / 字号密度三档、启动动画、代码高亮 / 动效 / 图标等开关。
- **启动动画**：覆盖宿主启动加载页（品牌光场 + 涟漪），可自定义 SVG；下方文案从 8 条池子随机。
- **坤坤运球**：透明底运球小人出现在回复时间后、思考耗时后与流式输出末尾，默认开、可在设置页关闭。
- **新会话概览**：贡献热力图 + 模型 / token 用量统计，宿主端读本机 sessions 生成，不联网。
- **会话内搜索**：Ctrl+F 唤起，命中高亮跟随主题色。
- **宠物联动**：读取 `~/.codex/pets` 的宠物精灵，站在新会话输入卡右上角；也支持应用外独立桌宠窗（透明置顶、可拖出窗口，会话气泡与活动气泡点击直达对应会话），默认关闭。

## 可选字体

HarmonyOS Sans SC 不随 npm 包分发。设置页字体开关默认关闭；本机已装则直接使用，未装时询问后从 AtomGit / jsDelivr / GitHub 依次尝试下载一次到本机 profile 目录，之后离线可用。失败会显示原因并回退开关。字体遵循 HarmonyOS Sans Fonts License Agreement（`assets/LICENSE_Fonts.txt`），插件代码本体 MIT。

## 适配与降级

- 侧栏 / 组件类名探测不到时（DSH 升级改版），结构层自动停用并在会话头与设置页显示「适配失效」告警，配色与字体不受影响。
- 所有槽位注册与注入功能都带独立开关，关掉即回到宿主原样；移除 `<style>` 节点即完全还原。
- 默认不发请求；只针对 DSH Web GUI，TUI / headless 不受影响。

## 更新日志

见 [CHANGELOG.md](CHANGELOG.md)。

## 许可

MIT。WorkBuddy 是腾讯的产品，本项目与其无关联，只是照着它的公开界面做视觉复刻，不含其任何代码或资源。
