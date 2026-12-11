# dsh-familiars

> Buddy 陪伴精灵 —— 给 DSH 加一屋子会干活的小东西。
> Interface enhancements for DSH: in-conversation search, session overview, token usage, pet companion.

[![npm](https://img.shields.io/npm/v/dsh-familiars)](https://www.npmjs.com/package/dsh-familiars)
[![license](https://img.shields.io/badge/license-MIT-blue)](https://github.com/elegant01/dsh-workbuddy-theme/blob/main/LICENSE)

![桌宠三窗与宠物立牌](./assets/readme/hero-pet.png)

## 这是什么

`dsh-familiars` 是一组注入到 DSH 界面里的附加功能。它不换皮肤、不改配色——那是 [dsh-workbuddy-theme](https://github.com/elegant01/dsh-workbuddy-theme) 干的事；它负责的是皮肤之外的活物：搜索、概览、用量、桌宠。

不装主题也能单独用。两者装在一起时自动协作，不冲突。

## 功能

| 模块 | 做什么 |
|---|---|
| 会话内搜索 | `Ctrl+F` 唤出浮层，命中的内容直接在对话里高亮 |
| 概览卡 | 打开新会话时，根据本机 sessions 汇总热力图和 token 统计 |
| 用量标签 | 每一轮回复旁边显示「模型 · token」，不点开也能看到开销 |
| 宠物立牌 | 输入卡右上角的小立牌，读 `~/.codex/pets` 里的精灵图；下方身份牌看最高分、彩蛋与打卡 |
| 桌宠三窗 | 独立透明置顶窗口，会在屏幕上活动，带气泡和短句 |
| 彩蛋 | 12 条隐藏触发规则与收集册，触发后走桌宠气泡 / 动作，进度持久化 |
| 增强提示词 | 用本机 daemon 的轻量模型把你的原话润色成完整提示词 |
| 小游戏 | 贪吃蛇、俄罗斯方块，藏在概览弹层里，带最高分存档 |

每个模块都有独立开关，在设置页「Buddy 陪伴精灵」分组里能逐项关掉。

## 安装

```bash
dsh plugin add dsh-familiars
```

装完重启 DSH，在设置页找到「Buddy 陪伴精灵」分组。

## 和主题的关系

- **只装本包**：全部功能可用，用宿主默认外观，尺寸和配色自动降级适配。
- **同时装主题**：颜色、字号、间距跟随主题令牌，深浅模式自动切。
- **想全部关掉**：设置页一键 master 关闭，数据保留，随时能开回来。

## 和其他 DSH 插件的区别

- 本包是**界面增强**，不涉及长期记忆、人格设定或 agent 编排。
- 如果你在找跨会话记忆，另一个同名方向的插件才是；本包不读写任何对话历史之外的持久数据（除了本地开关和游戏最高分）。

## 卸载

```bash
dsh plugin remove dsh-familiars
```

整包移除。主题不受影响。

## 许可

MIT
