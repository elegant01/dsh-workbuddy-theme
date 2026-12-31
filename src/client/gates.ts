import { isEnabled, notifyGate } from './runtime.js'
import { KUN_GIF_SRC } from './kun-gif.js'

    export function applyCodehlGate() {
      document.documentElement.setAttribute('data-dsh-wb-codehl', isEnabled() && codehlEnabled() ? 'on' : 'off')
    }

    /** 边角浮层统一：滚动条 / 菜单 / toast 的 WorkBuddy 浅色化，默认开；
     *  暗色一律不碰（沿用宿主）。主题总开关关闭时一并撤掉。 */
    export const SURFACE_KEY = 'dsh-workbuddy-theme:surface'
    export function surfaceEnabled() {
      try { return localStorage.getItem(SURFACE_KEY) !== '0' } catch { return true }
    }
    export function writeSurface(on: boolean) {
      try { localStorage.setItem(SURFACE_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applySurfaceGate()
    }
    export function applySurfaceGate() {
      document.documentElement.setAttribute('data-dsh-wb-surface', isEnabled() && surfaceEnabled() ? 'on' : 'off')
    }
    /** 列表/按钮动效：默认开；主题总开关关闭时一并撤掉（量自 WorkBuddy --wb-motion-*）。 */
    export const MOTION_KEY = 'dsh-workbuddy-theme:motion'
    export function motionEnabled() {
      try { return localStorage.getItem(MOTION_KEY) !== '0' } catch { return true }
    }
    export function writeMotion(on: boolean) {
      try { localStorage.setItem(MOTION_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyMotionGate()
    }
    export function applyMotionGate() {
      document.documentElement.setAttribute('data-dsh-wb-motion', isEnabled() && motionEnabled() ? 'on' : 'off')
    }
    /** WorkBuddy lucide 图标（工具行/发送/新建会话）：默认开；主题总开关关闭时一并撤掉。 */
    export const ICONS_KEY = 'dsh-workbuddy-theme:icons'
    export function iconsEnabled() {
      try { return localStorage.getItem(ICONS_KEY) !== '0' } catch { return true }
    }
    export function writeIcons(on: boolean) {
      try { localStorage.setItem(ICONS_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyIconsGate()
    }
    export function applyIconsGate() {
      document.documentElement.setAttribute('data-dsh-wb-icons', isEnabled() && iconsEnabled() ? 'on' : 'off')
    }

    /** 回复时间后的坤坤运球（抠图版）：默认开；键名避开 text-dance 的旧 kun 键迁移。 */
    export const KUNGIF_KEY = 'dsh-workbuddy-theme:kun-gif'
    export function kunGifEnabled() {
      try { return localStorage.getItem(KUNGIF_KEY) !== '0' } catch { return true }
    }
    export function writeKunGif(on: boolean) {
      try { localStorage.setItem(KUNGIF_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyKunGifGate()
    }
    export function applyKunGifGate() {
      const on = isEnabled() && kunGifEnabled()
      document.documentElement.setAttribute('data-dsh-wb-kun-gif', on ? 'on' : 'off')
      // 素材走内联变量：写进 CSS 规则的话单条 data URI 会被解析上限/截断问题整条丢弃，
      // 开关随之失效。内联属性可被 CSSOM 完整接受，关闭时移除即回到无背景。
      if (on) document.documentElement.style.setProperty('--wb-kun-gif', 'url("' + KUN_GIF_SRC + '")')
      else document.documentElement.style.removeProperty('--wb-kun-gif')
    }

    /** 会话历史导航增强（WorkBuddy 式）：默认关，需在设置里显式打开。
     *  该功能依赖宿主轮次轨的悬停态，宿主重排时容易把整个 GUI 拖卡，
     *  先做成 opt-in，等稳定性验证过再考虑默认开。 */
    export const HISTORY_NAV_KEY = 'dsh-workbuddy-theme:history-nav'
    export function historyNavEnabled() {
      try { return localStorage.getItem(HISTORY_NAV_KEY) === '1' } catch { return false }
    }
    export function writeHistoryNav(on: boolean) {
      try { localStorage.setItem(HISTORY_NAV_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyHistoryNavGate()
    }
    export function applyHistoryNavGate() {
      document.documentElement.setAttribute('data-dsh-wb-history-nav', isEnabled() && historyNavEnabled() ? 'on' : 'off')
      notifyGate()
    }

    export const LIVE_REASONING_KEY = 'dsh-workbuddy-theme:live-reasoning'
    export function liveReasoningEnabled() {
      try { return localStorage.getItem(LIVE_REASONING_KEY) === '1' } catch { return false }
    }
    export function writeLiveReasoning(on: boolean) {
      try { localStorage.setItem(LIVE_REASONING_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyLiveReasoningGate()
    }
    export function applyLiveReasoningGate() {
      document.documentElement.setAttribute('data-dsh-wb-live-reasoning', isEnabled() && liveReasoningEnabled() ? 'on' : 'off')
      notifyGate()
    }

    /** 新建会话时允许选择无工作区；会话由宿主归入未分组。 */
    export const NO_WORKSPACE_KEY = 'dsh-workbuddy-theme:no-workspace'
    export function noWorkspaceEnabled() {
      try { return localStorage.getItem(NO_WORKSPACE_KEY) !== '0' } catch { return true }
    }
    export function writeNoWorkspace(on: boolean) {
      try { localStorage.setItem(NO_WORKSPACE_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyNoWorkspaceGate()
    }
    export function applyNoWorkspaceGate() {
      document.documentElement.setAttribute('data-dsh-wb-no-workspace', isEnabled() && noWorkspaceEnabled() ? 'on' : 'off')
      notifyGate()
    }

    /** 上下文卡片（WorkBuddy 风，替换宿主 ContextMeter）：默认开。
     *  圆环+百分比常驻，点开弹出分类明细；宿主原生圆环用 CSS 藏掉。 */
    export const CONTEXT_CARD_KEY = 'dsh-workbuddy-theme:context-card'
    export function contextCardEnabled() {
      try { return localStorage.getItem(CONTEXT_CARD_KEY) !== '0' } catch { return true }
    }
    export function writeContextCard(on: boolean) {
      try {
        if (on) localStorage.removeItem(CONTEXT_CARD_KEY)
        else localStorage.setItem(CONTEXT_CARD_KEY, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
      applyContextCardGate()
    }
    export function applyContextCardGate() {
      document.documentElement.setAttribute('data-dsh-wb-context-card', isEnabled() && contextCardEnabled() ? 'on' : 'off')
      notifyGate()
    }

    /** 模型切换提示：会话中途换模型时插分隔线 + 全局警示 toast；默认开。 */
    export const MODEL_SWITCH_KEY = 'dsh-workbuddy-theme:model-switch'
    export function modelSwitchEnabled() {
      try { return localStorage.getItem(MODEL_SWITCH_KEY) !== '0' } catch { return true }
    }
    export function writeModelSwitch(on: boolean) {
      try {
        if (on) localStorage.removeItem(MODEL_SWITCH_KEY)
        else localStorage.setItem(MODEL_SWITCH_KEY, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
      applyModelSwitchGate()
    }
    export function applyModelSwitchGate() {
      document.documentElement.setAttribute('data-dsh-wb-model-switch', isEnabled() && modelSwitchEnabled() ? 'on' : 'off')
    }

    /** 自动化任务卡片（WorkBuddy 网格/描述/启用开关）：默认开。 */
    export const AUTOMATION_CARDS_KEY = 'dsh-workbuddy-theme:automation-cards'
    export function automationCardsEnabled() {
      try { return localStorage.getItem(AUTOMATION_CARDS_KEY) !== '0' } catch { return true }
    }
    export function writeAutomationCards(on: boolean) {
      try {
        if (on) localStorage.removeItem(AUTOMATION_CARDS_KEY)
        else localStorage.setItem(AUTOMATION_CARDS_KEY, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
      applyAutomationCardsGate()
    }
    export function applyAutomationCardsGate() {
      document.documentElement.setAttribute('data-dsh-wb-automation-cards', isEnabled() && automationCardsEnabled() ? 'on' : 'off')
      notifyGate()
    }

    /** 输入框占位提示（0.3.0 的 conversation.input.placeholder chain）：
     *  空输入框里轮播 WorkBuddy 风格的引导语，替代宿主固定英文提示。
     *  关掉后 selector 返回 null，回退宿主内置提示。默认开。 */
    export const PLACEHOLDER_KEY = 'dsh-workbuddy-theme:placeholder'
    export function placeholderEnabled() {
      try { return localStorage.getItem(PLACEHOLDER_KEY) !== '0' } catch { return true }
    }
    export function writePlaceholder(on: boolean) {
      try {
        if (on) localStorage.removeItem(PLACEHOLDER_KEY)
        else localStorage.setItem(PLACEHOLDER_KEY, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
    }

    export const PLACEHOLDER_POOL = [
      '说说你想完成什么，Enter 发送',
      '可以 @ 文件，/ 调用命令',
      'Shift+Enter 换行，Ctrl+F 搜索会话',
      '把想法丢过来，我来整理成任务',
      '需要我先看看项目结构吗',
      '描述得越具体，结果越接近预期',
    ]
    export function pickPlaceholder() {
      return PLACEHOLDER_POOL[Math.floor(Math.random() * PLACEHOLDER_POOL.length)]
    }
    export function applyDividerGate() {
      document.documentElement.setAttribute('data-dsh-wb-divider', isEnabled() ? 'on' : 'off')
    }

/** 全局快捷键：Ctrl+F / Cmd+F 唤起（capture 拦截，避免宿主与浏览器内置查找抢占）。 */

    /** 代码语法高亮：默认开；主题总开关关闭时一并撤掉（量自 WorkBuddy --wb-code-syntax-*）。 */
    export const CODEHL_KEY = 'dsh-workbuddy-theme:codehl'
    export function codehlEnabled() {
      try { return localStorage.getItem(CODEHL_KEY) !== '0' } catch { return true }
    }
    export function writeCodehl(on: boolean) {
      try { localStorage.setItem(CODEHL_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyCodehlGate()
    }
