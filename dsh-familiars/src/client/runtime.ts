// dsh-familiars — 浏览器侧共享运行时。
// 承载原单文件闭包里被各功能片段共享的状态：总开关、effect 回收、宿主上下文。
// 各功能模块通过 registerGate 注册自己的门控刷新函数，总开关切换时按注册顺序统一调用。

/** 覆盖层来源标识（同名再调用即整层替换并置顶）。 */
export const SOURCE = 'dsh-familiars'

/** pets 总开关：轻量停用手段（保留 localStorage 与 ~/.codex/pets 数据），
 *  整包卸载走宿主。默认开。 */
const PETS_KEY = 'dsh-familiars:enabled'

export function petsEnabled(): boolean {
  try { return localStorage.getItem(PETS_KEY) !== '0' } catch { return true }
}

const petsListeners = new Set<() => void>()

/** 订阅总开关变化（设置页重渲染等）。返回退订函数。 */
export function onPetsToggle(fn: () => void): () => void {
  petsListeners.add(fn)
  return () => { petsListeners.delete(fn) }
}

/** 门控刷新函数注册表：各模块在加载时注册，writePetsEnabled 按注册顺序调用。
 *  注册顺序 = entry.ts 的 import 顺序，与原单文件闭包里的调用顺序一致。 */
const gates: Array<() => void> = []
export function registerGate(fn: () => void): void {
  gates.push(fn)
}

export function writePetsEnabled(on: boolean): void {
  try { localStorage.setItem(PETS_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
  for (const fn of gates) {
    try { fn() } catch (error) { console.warn('[dsh-familiars] gate failed', error) }
  }
  for (const fn of petsListeners) {
    try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
  }
}

export function applyPetsGate(): void {
  document.documentElement.setAttribute('data-dsh-wb-pets', petsEnabled() ? 'on' : 'off')
}

/* ---------------- 应用与回收 ---------------- */

/** 各 effect 的清理函数。模块级，热重载时先清上一轮，避免叠加。 */
let dispose: Array<() => void> = []

export function track(fn: unknown): void {
  if (typeof fn === 'function') dispose.push(fn as () => void)
}

export function teardown(): void {
  for (const fn of dispose.reverse()) {
    try { fn() } catch (error) { console.warn('[dsh-familiars] cleanup failed', error) }
  }
  dispose = []
}

/* ---------------- 宿主上下文与焦点时间 ---------------- */

/** 宿主 apply(ctx) 传入的插件上下文；具体契约见 host.ts。 */
export let HOST_CTX: import('./host').HostCtx | null = null
export function setHostCtx(ctx: import('./host').HostCtx | null): void {
  HOST_CTX = ctx
}

/** 最近一次窗口获得焦点的时间戳（apply 时挂 focus 监听刷新）。 */
export const focusState = { lastFocusAt: 0 }
