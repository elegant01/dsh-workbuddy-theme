import type { Dispose } from './host.js'

export const ENABLED_KEY = 'dsh-workbuddy-theme:enabled'

export function isEnabled(): boolean {
  try { return localStorage.getItem(ENABLED_KEY) !== '0' } catch { return true }
}

export function writeEnabled(next: boolean): void {
  try {
    if (next) localStorage.removeItem(ENABLED_KEY)
    else localStorage.setItem(ENABLED_KEY, '0')
  } catch { /* 隐私模式写不了，忽略 */ }
}

let dispose: Dispose[] = []

export function track(fn: unknown): void {
  if (typeof fn === 'function') dispose.push(fn as Dispose)
}

export function teardown(): void {
  for (const fn of dispose.reverse()) {
    try { fn() } catch (error) { console.warn('[dsh-workbuddy-theme] cleanup failed', error) }
  }
  dispose = []
}

export const ON_SWITCH: { call: (next: boolean) => void } = { call: () => {} }
export const REAPPLY: { call: (opts?: { fade?: boolean }) => void } = { call: () => {} }

export const gateListeners = new Set<() => void>()
export function notifyGate(): void {
  for (const fn of gateListeners) {
    try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
  }
}
