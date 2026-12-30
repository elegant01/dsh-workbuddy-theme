export type ReactNS = typeof import('react')
export type HostAny = any
export type AnyProps = Record<string, any>
export type Dispose = () => void

export interface SlotsService {
  inject(slot: string, register: () => unknown): Dispose
  register(spec: Record<string, unknown>, component: unknown): unknown
}

export interface ThemeService {
  overrideTokens(source: string, tokens: Record<string, { light: string; dark: string }>): Dispose
}

export interface HostCtx {
  get(name: 'theme'): ThemeService | null | undefined
  get(name: 'slots'): SlotsService | null | undefined
  get(name: string): any
  remote?: any
  [key: string]: any
}

let HOST_CTX: HostCtx | null = null

export function setHostContext(ctx: HostCtx | null): void {
  HOST_CTX = ctx
}

export function hostRemote(): any {
  try {
    return HOST_CTX !== null && HOST_CTX.remote ? HOST_CTX.remote : null
  } catch { return null }
}
