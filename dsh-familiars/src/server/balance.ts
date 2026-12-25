/**
 * DeepSeek 官方 API 余额：Key 只在宿主进程内解析和使用，响应不含凭据。
 * 其他 provider 不查、不显示、也不把不支持伪装成余额 0。
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'

export const OFFICIAL_PROVIDER = 'deepseek-official'
export const ACCOUNT_PROVIDER = 'deepseek-account'
const ENDPOINT = 'https://api.deepseek.com/user/balance'
const PERIOD_MS = 30 * 60_000

export interface BalanceWallet {
  currency: string
  total: string
  granted: string
  toppedUp: string
}
export interface BalanceNotice { at: number; text: string }
export interface BalanceSnapshot {
  provider: string
  supported: boolean
  enabled: boolean
  status: 'idle' | 'loading' | 'ready' | 'error'
  wallets: BalanceWallet[]
  updatedAt: number
  error: string
  notice: BalanceNotice | null
}
export interface ModelRoute { provider: string; model: string }
interface CredentialResult { value?: unknown }
interface CredentialsService { resolve?: (ref: string) => Promise<CredentialResult | null | undefined> }
export interface AccountBalanceSnapshot {
  status?: unknown
  value?: unknown
  bonusWallets?: unknown
}
interface AccountService {
  getBalance?: (metadata: { version: string; locale: string; timezoneOffsetSeconds: number }) => Promise<AccountBalanceSnapshot | null | undefined>
}
export interface BalanceContext {
  get: (name: string, optional?: boolean) => unknown
}
export interface BalanceOptions {
  route: () => ModelRoute | null
  fetchImpl?: typeof fetch
  now?: () => number
  stateFile?: string
  onSettings?: (enabled: boolean) => void
  accountVersion?: () => Promise<string>
}

function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}
function requiredString(value: unknown, name: string): string {
  if (typeof value !== 'string' || value === '') throw new Error('余额响应缺少 ' + name)
  return value
}
function amount(value: string): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}
function money(value: string): string {
  if (!Number.isFinite(Number(value))) throw new Error('余额金额非法')
  return value
}
function preciseDifference(value: number): string {
  return (Math.round(value * 1_000_000) / 1_000_000).toFixed(6).replace(/0+$/, '').replace(/\.$/, '')
}

/** 解析官方多币种账户；金额取官方 total，不用赠送+充值重算。 */
export function parseOfficialBalance(body: unknown): BalanceWallet[] {
  const infos = object(body).balance_infos
  if (!Array.isArray(infos) || infos.length === 0) throw new Error('余额响应缺少 balance_infos')
  return infos.map((entry) => {
    const item = object(entry)
    return {
      currency: requiredString(item.currency, 'currency'),
      total: money(requiredString(item.total_balance, 'total_balance')),
      granted: money(requiredString(item.granted_balance, 'granted_balance')),
      toppedUp: money(requiredString(item.topped_up_balance, 'topped_up_balance')),
    }
  })
}

export function isBalanceProvider(provider: string): boolean {
  return provider === OFFICIAL_PROVIDER || provider === ACCOUNT_PROVIDER
}

/** 账号服务的充值与赠送钱包按币种合并；精度保留给扣费差额使用。 */
export function parseAccountBalance(snapshot: AccountBalanceSnapshot | null | undefined): BalanceWallet[] {
  if (!snapshot) throw new Error('DSH 账号未登录')
  if (snapshot.status !== 'ready') throw new Error('DSH 账号余额查询失败')
  if (!Array.isArray(snapshot.value) || snapshot.value.length === 0) throw new Error('DSH 账号没有充值钱包余额')
  const toppedUp = new Map<string, number>()
  for (const raw of snapshot.value) {
    const wallet = object(raw)
    const currency = typeof wallet.currency === 'string' && wallet.currency !== '' ? wallet.currency : 'CNY'
    const balance = Number(requiredString(wallet.balance, 'balance'))
    if (!Number.isFinite(balance)) throw new Error('账号余额金额非法')
    toppedUp.set(currency, (toppedUp.get(currency) ?? 0) + balance)
  }
  const granted = new Map<string, number>()
  for (const raw of Array.isArray(snapshot.bonusWallets) ? snapshot.bonusWallets : []) {
    const wallet = object(raw)
    if (typeof wallet.currency !== 'string' || wallet.currency === '') continue
    const balance = Number(requiredString(wallet.balance, 'bonus balance'))
    if (!Number.isFinite(balance)) throw new Error('账号赠送余额非法')
    granted.set(wallet.currency, (granted.get(wallet.currency) ?? 0) + balance)
  }
  for (const currency of granted.keys()) if (!toppedUp.has(currency)) toppedUp.set(currency, 0)
  return [...toppedUp.entries()].map(([currency, top]) => ({
    currency,
    total: preciseDifference(top + (granted.get(currency) ?? 0)),
    granted: preciseDifference(granted.get(currency) ?? 0),
    toppedUp: preciseDifference(top),
  }))
}

/** 只有同币种、旧余额大于新余额才能称为扣费；充值/余额回升不是负扣费。 */
export function balanceCost(before: BalanceWallet[], after: BalanceWallet[]): { currency: string; amount: string } | null {
  for (const next of after) {
    const prev = before.find((item) => item.currency === next.currency)
    if (!prev) continue
    const cost = (amount(prev.total) - amount(next.total)) * 1_000_000 / 1_000_000
    if (cost > 0) return { currency: next.currency, amount: preciseDifference(cost) }
  }
  return null
}

/** CNY 5 / USD 1.25 作为低余额线；未知币种不猜比例，只识别耗尽。 */
export function balanceLevel(wallets: BalanceWallet[]): 'normal' | 'low' | 'empty' {
  let low = false
  for (const wallet of wallets) {
    const total = amount(wallet.total)
    if (total <= 0) return 'empty'
    if ((wallet.currency === 'CNY' && total < 5) || (wallet.currency === 'USD' && total < 1.25)) low = true
  }
  return low ? 'low' : 'normal'
}

function safeError(error: unknown): string {
  const text = error instanceof Error ? error.message : String(error)
  // 不把上游响应体或请求头带进界面；只暴露本次生成的短错误。
  return text.slice(0, 160)
}

export function createBalanceService(ctx: BalanceContext, options: BalanceOptions) {
  const fetcher = options.fetchImpl ?? fetch
  const now = options.now ?? Date.now
  let enabled = true
  let wallets: BalanceWallet[] = []
  let updatedAt = 0
  let error = ''
  let inflight: Promise<BalanceSnapshot> | null = null
  let provider = ''
  let notice: BalanceNotice | null = null
  let lastLevel: 'normal' | 'low' | 'empty' | null = null
  let timer: ReturnType<typeof setInterval> | null = null
  let stopped = false

  function currentProvider(): string { return options.route()?.provider ?? '' }
  function syncProvider(): void {
    const next = currentProvider()
    if (next === provider) return
    provider = next
    wallets = []
    updatedAt = 0
    error = ''
    notice = null
    lastLevel = null
  }
  function snapshot(): BalanceSnapshot {
    syncProvider()
    return {
      provider,
      supported: isBalanceProvider(provider),
      enabled,
      status: !isBalanceProvider(provider) ? 'idle' : inflight !== null ? 'loading' : error !== '' ? 'error' : updatedAt > 0 ? 'ready' : 'idle',
      wallets: wallets.map((wallet) => ({ ...wallet })),
      updatedAt,
      error,
      notice: notice === null ? null : { ...notice },
    }
  }
  async function officialKey(): Promise<string> {
    const credentials = ctx.get('credentials') as CredentialsService | null | undefined
    if (typeof credentials?.resolve !== 'function') throw new Error('宿主凭据服务未就绪')
    const resolved = await credentials.resolve('DEEPSEEK_API_KEY')
    return typeof resolved?.value === 'string' ? resolved.value.trim() : ''
  }
  async function accountWallets(): Promise<BalanceWallet[]> {
    const account = ctx.get('deepseekAccount', false) as AccountService | null | undefined
    if (typeof account?.getBalance !== 'function') throw new Error('宿主账号服务未就绪')
    const version = options.accountVersion ? await options.accountVersion() : '0.0.0'
    return parseAccountBalance(await account.getBalance({
      version: version || '0.0.0',
      locale: 'zh-CN',
      timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
    }))
  }
  async function query(): Promise<BalanceSnapshot> {
    syncProvider()
    if (!isBalanceProvider(provider)) return snapshot()
    if (inflight !== null) return inflight
    const route = provider
    const task = (async () => {
      try {
        let next: BalanceWallet[]
        if (route === ACCOUNT_PROVIDER) {
          next = await accountWallets()
        } else {
          const key = await officialKey()
          if (key === '') throw new Error('未配置 DeepSeek 官方 API Key')
          const response = await fetcher(ENDPOINT, {
            headers: { Authorization: 'Bearer ' + key, 'User-Agent': 'dsh-familiars-balance' },
            signal: AbortSignal.timeout(20_000),
            cache: 'no-store',
          })
          if (!response.ok) throw new Error('官方余额接口 HTTP ' + response.status)
          next = parseOfficialBalance(await response.json())
        }
        if (stopped || currentProvider() !== route) return snapshot()
        wallets = next
        updatedAt = now()
        error = ''
        const level = balanceLevel(next)
        if (enabled && level !== 'normal' && level !== lastLevel) {
          const trigger = next.find((wallet) => {
            const total = amount(wallet.total)
            return total <= 0 || (wallet.currency === 'CNY' && total < 5) || (wallet.currency === 'USD' && total < 1.25)
          }) ?? next[0]
          notice = {
            at: updatedAt,
            text: level === 'empty'
              ? (route === ACCOUNT_PROVIDER ? 'DSH 账号余额已耗尽' : '官方 API 余额已耗尽')
              : (route === ACCOUNT_PROVIDER ? 'DSH 账号余额偏低：' : '官方 API 余额偏低：') + (trigger ? trigger.currency + ' ' + amount(trigger.total).toFixed(2) : '请充值'),
          }
        }
        lastLevel = level
        return snapshot()
      } catch (cause) {
        if (!stopped && currentProvider() === route) error = safeError(cause)
        throw new Error(error || '官方余额查询失败')
      } finally {
        inflight = null
      }
    })()
    inflight = task
    return task
  }
  async function autoQuery(): Promise<void> {
    const route = currentProvider()
    if (!enabled || stopped || !isBalanceProvider(route)) return
    try {
      if (route === OFFICIAL_PROVIDER) {
        const key = await officialKey()
        if (key === '') return
      }
      await query()
    } catch { /* 自动失败只留在状态里，不反复弹通知 */ }
  }
  async function setEnabled(next: boolean): Promise<void> {
    enabled = next
    notice = null
    if (!next && timer !== null) { clearInterval(timer); timer = null }
    options.onSettings?.(next)
    if (options.stateFile) {
      try {
        let state: Record<string, unknown> = {}
        try { state = object(JSON.parse(await readFile(options.stateFile, 'utf8'))) } catch { /* 首次写入 */ }
        await mkdir(dirname(options.stateFile), { recursive: true })
        await writeFile(options.stateFile, JSON.stringify({ ...state, balanceAuto: next }), 'utf8')
      } catch { /* 设置保存失败不污染余额查询 */ }
    }
    if (next) {
      armTimer()
      void autoQuery()
    }
  }
  function armTimer(): void {
    if (timer !== null || stopped || !enabled) return
    timer = setInterval(() => { void autoQuery() }, PERIOD_MS)
    timer.unref?.()
  }
  function start(): void {
    if (options.stateFile) {
      void readFile(options.stateFile, 'utf8').then((raw) => {
        const value = object(JSON.parse(raw)).balanceAuto
        if (typeof value === 'boolean') enabled = value
      }).catch(() => { /* 首次使用默认开 */ }).finally(() => {
        if (stopped || !enabled) return
        void autoQuery()
        armTimer()
      })
      return
    }
    void autoQuery()
    armTimer()
  }
  function stop(): void {
    stopped = true
    if (timer !== null) clearInterval(timer)
    timer = null
  }
  return { snapshot, query, autoQuery, setEnabled, start, stop }
}
