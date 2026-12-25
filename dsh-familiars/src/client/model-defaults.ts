import { jsonOrNull } from './enhance.js'
import { eggShowLocalToast } from './eggs.js'
import type { HostAny } from './host.js'

export const MODEL_DEFAULTS_API = '/dsh-familiars/model-defaults'

export interface ModelDefaultSelection {
  provider: string
  model: string
  reasoningEffort?: string
}

export interface WorkspaceModelDefault {
  id: string
  title: string
  path: string
  selection: ModelDefaultSelection | null
}

export interface ScheduleModelDefault {
  id: string
  title: string
  status?: string
  targetKind: 'session' | 'new_once' | 'new'
  selection: ModelDefaultSelection | null
}

export interface ModelDefaultsView {
  workspaces: WorkspaceModelDefault[]
  schedules: ScheduleModelDefault[]
  errors: Array<{ scope: string; id: string; time: number; message: string }>
}

export function modelSelectionValue(selection: ModelDefaultSelection | null): string {
  return selection === null ? '' : selection.provider + '/' + selection.model
}

export async function loadModelDefaults(): Promise<ModelDefaultsView | null> {
  const value = await jsonOrNull(MODEL_DEFAULTS_API) as HostAny
  return value !== null && Array.isArray(value.workspaces) && Array.isArray(value.schedules)
    ? value as ModelDefaultsView
    : null
}

export async function saveModelDefault(
  scope: 'workspace' | 'schedule',
  id: string,
  selection: ModelDefaultSelection | null,
): Promise<ModelDefaultsView> {
  const response = await fetch(MODEL_DEFAULTS_API, {
    method: 'PUT',
    headers: { 'content-type': 'application/json', 'x-dsh-workbuddy': 'dsh' },
    body: JSON.stringify({ scope, id, selection }),
    cache: 'no-store',
  })
  const result = await response.json().catch(() => null) as HostAny
  if (!response.ok || result === null || !Array.isArray(result.workspaces) || !Array.isArray(result.schedules)) {
    throw new Error(result?.error?.message ?? ('保存失败（HTTP ' + response.status + '）'))
  }
  return result as ModelDefaultsView
}

/** 后台任务不会打开设置页：运行期模型失效通过应用内 toast 主动露出。 */
export function installModelDefaultErrorWatch(): () => void {
  let live = true
  let timer: ReturnType<typeof setTimeout> | null = null
  let initialized = false
  const seen = new Set<string>()
  const pull = async () => {
    const state = await loadModelDefaults()
    if (!live) return
    if (state !== null) {
      const current = new Set<string>()
      for (const error of state.errors ?? []) {
        const key = error.scope + ':' + error.id + ':' + String(error.time)
        current.add(key)
        if (initialized && !seen.has(key)) {
          try { eggShowLocalToast('模型默认值未生效：' + error.message) } catch { /* 通知通道不可用时设置页仍有错误 */ }
        }
      }
      seen.clear()
      for (const key of current) seen.add(key)
      initialized = true
    }
    timer = setTimeout(pull, 10000)
  }
  void pull()
  return () => {
    live = false
    if (timer !== null) clearTimeout(timer)
  }
}
