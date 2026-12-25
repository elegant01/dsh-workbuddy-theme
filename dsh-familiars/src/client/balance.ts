/** DeepSeek 官方 API / DSH 账号余额的浏览器侧只读投影与自动开关。 */
const BASE = '/dsh-familiars/balance'
const HEADERS = { 'x-dsh-workbuddy': 'dsh' }
const KEY = 'dsh-familiars:balance-auto'

export interface BalanceWallet { currency: string; total: string; granted: string; toppedUp: string }
export interface BalanceState {
  provider: string
  supported: boolean
  enabled: boolean
  status: string
  wallets: BalanceWallet[]
  updatedAt: number
  error: string
}
export function balanceAutoEnabled(): boolean {
  try { return localStorage.getItem(KEY) !== 'off' } catch { return true }
}
export function writeBalanceAuto(enabled: boolean): void {
  try { localStorage.setItem(KEY, enabled ? 'on' : 'off') } catch { /* 宿主仍保存 */ }
}
export async function getBalance(): Promise<BalanceState | null> {
  try {
    const response = await fetch(BASE, { headers: HEADERS, cache: 'no-store' })
    if (!response.ok) return null
    const value = await response.json()
    return value !== null && typeof value === 'object' ? value as BalanceState : null
  } catch { return null }
}
export async function refreshBalance(): Promise<BalanceState> {
  const response = await fetch(`${BASE}/refresh`, { method: 'POST', headers: HEADERS, cache: 'no-store' })
  const value = await response.json().catch(() => null)
  if (!response.ok) throw new Error(typeof value?.error === 'string' ? value.error : '官方余额查询失败')
  return value as BalanceState
}
export function installBalanceSync(): () => void {
  let stopped = false
  let queued = false
  let last = ''
  const push = async (): Promise<void> => {
    if (queued || stopped) return
    queued = true
    try {
      const enabled = balanceAutoEnabled()
      if (last === '' || enabled !== (last === 'on')) {
        await fetch(`${BASE}/settings`, {
          method: 'PUT', headers: { ...HEADERS, 'content-type': 'application/json' },
          body: JSON.stringify({ enabled }), cache: 'no-store',
        }).catch(() => { /* 独立桌宠使用宿主持久值 */ })
        last = enabled ? 'on' : 'off'
      }
    } finally { queued = false }
  }
  void push()
  const timer = setInterval(() => { void push() }, 1500)
  return () => { stopped = true; clearInterval(timer) }
}
export function balanceDifference(before: BalanceWallet[], after: BalanceWallet[]): { currency: string; amount: string } | null {
  for (const next of after) {
    const previous = before.find((item) => item.currency === next.currency)
    if (!previous) continue
    const amount = (Number(previous.total) - Number(next.total)) * 1_000_000 / 1_000_000
    if (Number.isFinite(amount) && amount > 0) return { currency: next.currency, amount: (Math.round(amount * 1_000_000) / 1_000_000).toFixed(6).replace(/0+$/, '').replace(/\.$/, '') }
  }
  return null
}
export function displayBalance(value: string): string {
  const amount = Number(value)
  return Number.isFinite(amount) ? amount.toFixed(2) : value
}
export function balanceLines(state: BalanceState, tokens: number, cost: { currency: string; amount: string } | null): string[] {
  const lines = [`本轮 ${tokens.toLocaleString('en-US')} tok`]
  for (const wallet of state.wallets) lines.push(`${wallet.currency} ${displayBalance(wallet.total)}`)
  if (cost !== null) lines.push(`本次扣费 ${cost.currency} ${cost.amount}`)
  return lines
}
