import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

/** 工作区 / 自动化任务的模型偏好。只写目标 Agent，不调用会保存全局默认的 Session 命令。 */
export const MODEL_DEFAULTS_BASE = '/dsh-familiars/model-defaults'

export interface ModelPreference {
  provider: string
  model: string
  reasoningEffort?: string
}

export interface ModelDefaultsStore {
  version: 1
  workspaces: Record<string, ModelPreference>
  schedules: Record<string, ModelPreference>
}

export interface ModelDefaultError {
  scope: 'workspace' | 'schedule'
  id: string
  time: number
  message: string
}

interface ScheduleTargetLike {
  kind: 'session' | 'new_once' | 'new'
  sessionId?: string
  create?: { cwd?: string }
}

export interface ScheduleTargetLikeEntry {
  id: string
  title?: string
  target: ScheduleTargetLike
  lastDelivery?: { targetSessionId?: string }
  pendingDelivery?: { targetSessionId?: string }
}

interface UpdatePayload {
  scope?: unknown
  id?: unknown
  selection?: unknown
}

type HostAny = any // 宿主服务与 Agent 没有随插件发布的公开类型包。
type HostContext = HostAny

const errors = new Map<string, ModelDefaultError>()
let mutationQueue: Promise<unknown> = Promise.resolve()

export function modelDefaultsPath(): string {
  const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
  return join(home, 'workbuddy-theme', 'model-defaults.json')
}

function emptyStore(): ModelDefaultsStore {
  return { version: 1, workspaces: {}, schedules: {} }
}

export function parseModelPreference(value: unknown): ModelPreference | null {
  if (value === null || typeof value !== 'object') return null
  const candidate = value as Record<string, unknown>
  if (typeof candidate.provider !== 'string' || candidate.provider.trim() === '' || candidate.provider.length > 200) return null
  if (typeof candidate.model !== 'string' || candidate.model.trim() === '' || candidate.model.length > 200) return null
  if (candidate.reasoningEffort !== undefined
    && (typeof candidate.reasoningEffort !== 'string' || candidate.reasoningEffort.trim() === '' || candidate.reasoningEffort.length > 40)) return null
  return {
    provider: candidate.provider,
    model: candidate.model,
    ...(typeof candidate.reasoningEffort === 'string' ? { reasoningEffort: candidate.reasoningEffort } : {}),
  }
}

function preferenceRecord(value: unknown): Record<string, ModelPreference> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return {}
  const entries: Array<[string, ModelPreference]> = []
  for (const [id, raw] of Object.entries(value)) {
    if (id === '' || id.length > 200) continue
    const selection = parseModelPreference(raw)
    if (selection !== null) entries.push([id, selection])
  }
  return Object.fromEntries(entries)
}

export function parseModelDefaultsStore(value: unknown): ModelDefaultsStore {
  if (value === null || typeof value !== 'object' || (value as { version?: unknown }).version !== 1) return emptyStore()
  const candidate = value as { workspaces?: unknown; schedules?: unknown }
  return {
    version: 1,
    workspaces: preferenceRecord(candidate.workspaces),
    schedules: preferenceRecord(candidate.schedules),
  }
}

export async function readModelDefaultsStore(filePath = modelDefaultsPath()): Promise<ModelDefaultsStore> {
  try {
    return parseModelDefaultsStore(JSON.parse(await readFile(filePath, 'utf8')))
  } catch {
    // 首次使用没有文件；损坏或暂时不可读时保持宿主原行为，不让辅助功能挡住会话。
    return emptyStore()
  }
}

async function writeStore(filePath: string, store: ModelDefaultsStore): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true })
  const temporary = `${filePath}.${process.pid}.${Date.now()}.tmp`
  try {
    await writeFile(temporary, JSON.stringify(store, null, 2) + '\n', 'utf8')
    await rename(temporary, filePath)
  } finally {
    await rm(temporary, { force: true }).catch(() => {})
  }
}

function mutateStore<T>(operation: () => Promise<T>): Promise<T> {
  const run = mutationQueue.then(operation, operation)
  mutationQueue = run.then(() => undefined, () => undefined)
  return run
}

export async function writeModelDefaultSelection(
  filePath: string,
  scope: 'workspace' | 'schedule',
  id: string,
  selection: ModelPreference | null,
): Promise<ModelDefaultsStore> {
  return mutateStore(async () => {
    const store = await readModelDefaultsStore(filePath)
    const group = scope === 'workspace' ? store.workspaces : store.schedules
    if (selection === null) delete group[id]
    else group[id] = selection
    await writeStore(filePath, store)
    return store
  })
}

function configured(store: ModelDefaultsStore): boolean {
  return Object.keys(store.workspaces).length > 0 || Object.keys(store.schedules).length > 0
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function noteError(scope: 'workspace' | 'schedule', id: string, error: unknown): ModelDefaultError {
  const entry = { scope, id, time: Date.now(), message: errorText(error) }
  errors.set(`${scope}:${id}`, entry)
  return entry
}

function clearError(scope: 'workspace' | 'schedule', id: string): void {
  errors.delete(`${scope}:${id}`)
}

async function workspaceForCwd(ctx: HostContext, cwd: string): Promise<HostAny | undefined> {
  const registry = ctx.get?.('workspaceRegistry')
  if (!registry || typeof registry.resolveByPath !== 'function') return undefined
  return registry.resolveByPath(cwd)
}

function agentCwd(agent: HostAny): string {
  const cwd = agent?.session?.header?.cwd
  return typeof cwd === 'string' && cwd !== '' ? cwd : ''
}

async function selectAgentModel(ctx: HostContext, agent: HostAny, selection: ModelPreference): Promise<void> {
  const llm = ctx.get?.('llm')
  if (!llm || typeof llm.resolveCallConfig !== 'function') throw new Error('DSH 模型服务不可用')
  await llm.resolveCallConfig(selection)
  if (!agent?.model || typeof agent.model.select !== 'function') throw new Error('目标会话不接受模型设置')
  agent.model.select(selection)
}

/** 只处理新建 Session；resume / clear / compact 完全不改用户已有选择。 */
export async function applyWorkspaceDefault(
  ctx: HostContext,
  payload: { agent: HostAny; source?: string },
  filePath = modelDefaultsPath(),
): Promise<boolean> {
  if (payload.source !== 'startup') return false
  const store = await readModelDefaultsStore(filePath)
  if (Object.keys(store.workspaces).length === 0) return false
  const cwd = agentCwd(payload.agent)
  if (cwd === '') return false
  const workspace = await workspaceForCwd(ctx, cwd)
  const id = typeof workspace?.id === 'string' ? workspace.id : ''
  if (id === '') return false
  const selection = store.workspaces[id]
  if (selection === undefined) return false
  try {
    await selectAgentModel(ctx, payload.agent, selection)
    clearError('workspace', id)
    return true
  } catch (error) {
    noteError('workspace', id, new Error(`工作区「${workspace.title ?? id}」的默认模型无法使用：${errorText(error)}`))
    return false
  }
}

/** 公开 catalog 可映射固定 Session、new_once，以及 new 已完成投递的旧 Session。 */
export function findScheduleTarget(entries: ScheduleTargetLikeEntry[], sessionId: string): ScheduleTargetLikeEntry | undefined {
  return entries.find((entry) => {
    if (entry.target.kind === 'new') return entry.lastDelivery?.targetSessionId === sessionId
    return entry.target.sessionId === sessionId
  })
}

/** new 首轮公开 catalog 不含 pendingDelivery；只读内部 domain 补齐预留 Session 映射。 */
export function findPendingScheduleTarget(entries: ScheduleTargetLikeEntry[], sessionId: string): ScheduleTargetLikeEntry | undefined {
  return entries.find((entry) => entry.target.kind === 'new' && entry.pendingDelivery?.targetSessionId === sessionId)
}

async function scheduleForSession(ctx: HostContext, sessionId: string): Promise<ScheduleTargetLikeEntry | undefined> {
  const schedule = ctx.get?.('schedule')
  if (!schedule || typeof schedule.catalog !== 'function') return undefined
  const entries = await schedule.catalog() as ScheduleTargetLikeEntry[]
  const visible = findScheduleTarget(entries, sessionId)
  if (visible !== undefined) return visible
  // 仅 <0.5.0 宿主的内部形状；所有访问都有守卫，结构不符时安全降级。
  const ready = schedule.ready
  if (!ready || typeof ready.then !== 'function') return undefined
  const domain = await ready
  if (!domain || typeof domain.table !== 'function') return undefined
  const table = domain.table('tasks')
  if (!table || typeof table.entries !== 'function') return undefined
  const tasks = [...table.entries()].map((pair: [string, HostAny]) => {
    const task = pair[1]
    return { ...task.record, id: task.record?.id ?? pair[0], target: task.target, lastDelivery: task.lastDelivery, pendingDelivery: task.pendingDelivery }
  }) as ScheduleTargetLikeEntry[]
  return findPendingScheduleTarget(tasks, sessionId)
}

async function schedulePreference(
  ctx: HostContext,
  store: ModelDefaultsStore,
  entry: ScheduleTargetLikeEntry,
  agent: HostAny,
): Promise<{ selection: ModelPreference; scope: 'workspace' | 'schedule'; id: string; title: string } | null> {
  const own = store.schedules[entry.id]
  const title = typeof entry.title === 'string' && entry.title !== '' ? entry.title : entry.id
  if (own !== undefined) return { selection: own, scope: 'schedule', id: entry.id, title }
  if (Object.keys(store.workspaces).length === 0) return null
  const cwd = typeof entry.target.create?.cwd === 'string' && entry.target.create.cwd !== '' ? entry.target.create.cwd : agentCwd(agent)
  if (cwd === '') return null
  const workspace = await workspaceForCwd(ctx, cwd)
  const id = typeof workspace?.id === 'string' ? workspace.id : ''
  if (id === '') return null
  const selection = store.workspaces[id]
  if (selection === undefined) return null
  return { selection, scope: 'workspace', id, title: `${title}（所属工作区）` }
}

/** 在 schedule/resolve-agent 的 next() 之后、消息投递之前应用，失败直接阻断本次投递。 */
export async function applyScheduleDefault(
  ctx: HostContext,
  sessionId: string,
  agent: HostAny,
  filePath = modelDefaultsPath(),
): Promise<void> {
  const store = await readModelDefaultsStore(filePath)
  if (!configured(store)) return
  const entry = await scheduleForSession(ctx, sessionId)
  if (entry === undefined) return
  const resolved = await schedulePreference(ctx, store, entry, agent)
  if (resolved === null) return
  try {
    await selectAgentModel(ctx, agent, resolved.selection)
    clearError(resolved.scope, resolved.id)
  } catch (error) {
    const wrapped = new Error(`自动化任务「${resolved.title}」的指定模型无法使用，本次未投递：${errorText(error)}`)
    noteError(resolved.scope, resolved.id, wrapped)
    throw wrapped
  }
}

export function installModelDefaults(ctx: HostContext, logger?: HostAny, filePath = modelDefaultsPath()): () => void {
  const disposers: Array<(() => void) | undefined> = []
  const warn = (error: unknown): void => {
    try { logger?.warn?.(`[model-defaults] ${errorText(error)}`) } catch { /* 日志不能影响会话 */ }
  }
  try {
    disposers.push(ctx.on('agent/created', async (payload: { agent: HostAny; source?: string }) => {
      try { await applyWorkspaceDefault(ctx, payload, filePath) } catch (error) { warn(error) }
    }))
    disposers.push(ctx.on('schedule/resolve-agent', async (sessionId: string, next: () => Promise<HostAny>) => {
      const agent = await next()
      await applyScheduleDefault(ctx, sessionId, agent, filePath)
      return agent
    }))
  } catch (error) {
    warn(error)
  }
  return () => {
    for (const dispose of disposers) {
      try { dispose?.() } catch { /* 已注销 */ }
    }
  }
}

/* 0.4 起 Workspace.path 被移除，目录改读默认环境的主目录；0.3 没有 environments 服务，回退旧字段 */
function workspaceDirectory(registry: HostAny, workspace: HostAny): string | undefined {
  const environments = registry?.environments
  if (environments && typeof environments.mainDirectory === 'function' && workspace?.defaultEnvironmentId) {
    try {
      const directory = environments.mainDirectory(workspace.defaultEnvironmentId)
      if (typeof directory === 'string' && directory) return directory
    } catch { /* 环境记录缺失时回退旧字段 */ }
  }
  return workspace?.path
}

export async function modelDefaultsView(ctx: HostContext, filePath = modelDefaultsPath()): Promise<HostAny> {
  const store = await readModelDefaultsStore(filePath)
  const registry = ctx.get?.('workspaceRegistry')
  const workspaces = registry && typeof registry.list === 'function' ? registry.list() as HostAny[] : []
  const schedule = ctx.get?.('schedule')
  const schedules = schedule && typeof schedule.catalog === 'function' ? await schedule.catalog() as HostAny[] : []
  return {
    workspaces: workspaces.map((workspace) => ({
      id: workspace.id,
      title: workspace.title,
      path: workspaceDirectory(registry, workspace),
      selection: store.workspaces[workspace.id] ?? null,
    })),
    schedules: schedules.map((entry) => ({
      id: entry.id,
      title: entry.title,
      status: entry.status,
      targetKind: entry.target?.kind ?? 'session',
      selection: store.schedules[entry.id] ?? null,
    })),
    errors: [...errors.values()],
  }
}

export async function updateModelDefault(ctx: HostContext, payload: UpdatePayload, filePath = modelDefaultsPath()): Promise<{ status: number; body: HostAny }> {
  const scope = payload.scope === 'workspace' || payload.scope === 'schedule' ? payload.scope : null
  const id = typeof payload.id === 'string' ? payload.id : ''
  if (scope === null || id === '') return { status: 400, body: { error: { code: 'bad_target', message: '缺少有效的工作区或任务 id' } } }
  const selection = payload.selection === null ? null : parseModelPreference(payload.selection)
  if (payload.selection !== null && selection === null) {
    return { status: 400, body: { error: { code: 'bad_model', message: '模型选择格式无效' } } }
  }
  const registry = ctx.get?.('workspaceRegistry')
  const schedule = ctx.get?.('schedule')
  if (scope === 'workspace') {
    const workspaces = registry && typeof registry.list === 'function' ? registry.list() as HostAny[] : []
    if (!workspaces.some((item) => item.id === id)) return { status: 404, body: { error: { code: 'workspace_not_found', message: '工作区已不存在，请刷新设置' } } }
  } else {
    const schedules = schedule && typeof schedule.catalog === 'function' ? await schedule.catalog() as HostAny[] : []
    if (!schedules.some((item) => item.id === id)) return { status: 404, body: { error: { code: 'schedule_not_found', message: '自动化任务已不存在，请刷新设置' } } }
  }
  if (selection !== null) {
    try {
      const llm = ctx.get?.('llm')
      if (!llm || typeof llm.resolveCallConfig !== 'function') throw new Error('DSH 模型服务不可用')
      await llm.resolveCallConfig(selection)
    } catch (error) {
      return { status: 409, body: { error: { code: 'model_unavailable', message: `模型当前不可用，未保存：${errorText(error)}` } } }
    }
  }
  await writeModelDefaultSelection(filePath, scope, id, selection)
  clearError(scope, id)
  return { status: 200, body: await modelDefaultsView(ctx, filePath) }
}
