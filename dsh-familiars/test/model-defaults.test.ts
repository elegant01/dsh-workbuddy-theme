import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  applyScheduleDefault,
  applyWorkspaceDefault,
  findPendingScheduleTarget,
  findScheduleTarget,
  installModelDefaults,
  modelDefaultsView,
  parseModelDefaultsStore,
  parseModelPreference,
  readModelDefaultsStore,
  updateModelDefault,
  writeModelDefaultSelection,
} from '../src/server/model-defaults.js'
import type { ModelPreference, ScheduleTargetLikeEntry } from '../src/server/model-defaults.js'

const P1: ModelPreference = { provider: 'p1', model: 'm1' }
const P2: ModelPreference = { provider: 'p2', model: 'm2', reasoningEffort: 'high' }

async function withTemp(run: (filePath: string) => Promise<void>): Promise<void> {
  const dir = await mkdtemp(join(tmpdir(), 'familiars-model-defaults-'))
  try { await run(join(dir, 'model-defaults.json')) } finally { await rm(dir, { recursive: true, force: true }) }
}

function fakeAgent(cwd = 'F:\\work\\a') {
  const selected: ModelPreference[] = []
  return {
    selected,
    session: { header: { cwd } },
    model: { select: (selection: ModelPreference) => { selected.push({ ...selection }) } },
  }
}

function fakeContext(options: {
  workspaceId?: string
  schedules?: ScheduleTargetLikeEntry[]
  internalTasks?: any[]
  failModel?: boolean
} = {}) {
  const resolved: ModelPreference[] = []
  let globalSaves = 0
  const ctx = {
    get(name: string) {
      if (name === 'workspaceRegistry') return {
        list: () => [{ id: options.workspaceId ?? 'w1', title: '工作区 A', path: 'F:\\work\\a' }],
        resolveByPath: async () => ({ id: options.workspaceId ?? 'w1', title: '工作区 A', path: 'F:\\work\\a' }),
      }
      if (name === 'schedule') return {
        catalog: async () => options.schedules ?? [],
        ready: options.internalTasks === undefined ? undefined : Promise.resolve({
          table: () => ({ entries: () => options.internalTasks!.map((task) => [task.record.id, task]) }),
        }),
      }
      if (name === 'llm') return {
        resolveCallConfig: async (selection: ModelPreference) => {
          resolved.push({ ...selection })
          if (options.failModel === true) throw new Error('provider offline')
          return { provider: selection.provider, model: selection.model }
        },
      }
      if (name === 'agentDefaultModel') return { saveSelection: () => { globalSaves += 1 } }
      return undefined
    },
  }
  return { ctx, resolved, globalSaves: () => globalSaves }
}

test('配置校验：保留合法选择，丢弃坏记录与未知版本', () => {
  assert.deepEqual(parseModelPreference(P2), P2)
  assert.equal(parseModelPreference({ provider: '', model: 'm1' }), null)
  assert.equal(parseModelPreference({ provider: 'p1', model: 'm1', reasoningEffort: '' }), null)
  const store = parseModelDefaultsStore({
    version: 1,
    workspaces: { w1: P1, bad: { provider: 'p1' } },
    schedules: { s1: P2 },
  })
  assert.deepEqual(store, { version: 1, workspaces: { w1: P1 }, schedules: { s1: P2 } })
  assert.deepEqual(parseModelDefaultsStore({ version: 2, workspaces: { w1: P1 } }).workspaces, {})
})

test('配置写入与清除：原子落盘，清空恢复空配置', async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, 'workspace', 'w1', P1)
    await writeModelDefaultSelection(filePath, 'schedule', 's1', P2)
    let store = await readModelDefaultsStore(filePath)
    assert.deepEqual(store.workspaces.w1, P1)
    assert.deepEqual(store.schedules.s1, P2)
    assert.equal(JSON.parse(await readFile(filePath, 'utf8')).version, 1)
    await writeModelDefaultSelection(filePath, 'workspace', 'w1', null)
    store = await readModelDefaultsStore(filePath)
    assert.deepEqual(store.workspaces, {})
    assert.deepEqual(store.schedules.s1, P2)
  })
})

test('工作区：cwd 映射到 workspaceId；startup 设置、resume 不动，且不保存全局默认', async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, 'workspace', 'w1', P1)
    const { ctx, resolved, globalSaves } = fakeContext()
    const resumed = fakeAgent()
    assert.equal(await applyWorkspaceDefault(ctx, { agent: resumed, source: 'resume' }, filePath), false)
    assert.equal(resumed.selected.length, 0)
    const created = fakeAgent()
    assert.equal(await applyWorkspaceDefault(ctx, { agent: created, source: 'startup' }, filePath), true)
    assert.deepEqual(created.selected, [P1])
    assert.deepEqual(resolved, [P1])
    assert.equal(globalSaves(), 0)
  })
})

test('工作区：没有对应配置时完全不接触模型服务', async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, 'workspace', 'other', P1)
    const { ctx, resolved } = fakeContext()
    const agent = fakeAgent()
    assert.equal(await applyWorkspaceDefault(ctx, { agent, source: 'startup' }, filePath), false)
    assert.equal(agent.selected.length, 0)
    assert.equal(resolved.length, 0)
  })
})

test('任务映射：session / new_once / new 历史与 pendingDelivery 首轮各有归属', () => {
  const entries: ScheduleTargetLikeEntry[] = [
    { id: 's-fixed', target: { kind: 'session', sessionId: 'a' } },
    { id: 's-once', target: { kind: 'new_once', sessionId: 'b', create: {} } },
    { id: 's-new', target: { kind: 'new', create: {} }, lastDelivery: { targetSessionId: 'old' } },
  ]
  assert.equal(findScheduleTarget(entries, 'a')?.id, 's-fixed')
  assert.equal(findScheduleTarget(entries, 'b')?.id, 's-once')
  assert.equal(findScheduleTarget(entries, 'old')?.id, 's-new')
  assert.equal(findScheduleTarget(entries, 'fresh'), undefined)
  assert.equal(findPendingScheduleTarget([{ ...entries[2], pendingDelivery: { targetSessionId: 'fresh' } }], 'fresh')?.id, 's-new')
})

test('固定会话任务：任务模型覆盖工作区模型，仍不保存全局默认', async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, 'workspace', 'w1', P1)
    await writeModelDefaultSelection(filePath, 'schedule', 's1', P2)
    const schedules: ScheduleTargetLikeEntry[] = [{ id: 's1', title: '日报', target: { kind: 'session', sessionId: 'a' } }]
    const { ctx, resolved, globalSaves } = fakeContext({ schedules })
    const agent = fakeAgent()
    await applyScheduleDefault(ctx, 'a', agent, filePath)
    assert.deepEqual(agent.selected, [P2])
    assert.deepEqual(resolved, [P2])
    assert.equal(globalSaves(), 0)
  })
})

test('任务留空：继承所属工作区默认模型', async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, 'workspace', 'w1', P1)
    const schedules: ScheduleTargetLikeEntry[] = [{ id: 's1', title: '日报', target: { kind: 'session', sessionId: 'a' } }]
    const { ctx } = fakeContext({ schedules })
    const agent = fakeAgent()
    await applyScheduleDefault(ctx, 'a', agent, filePath)
    assert.deepEqual(agent.selected, [P1])
  })
})

test('每次新建会话任务：内部 pendingDelivery 首轮也应用任务模型', async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, 'schedule', 's-new', P2)
    const internalTasks = [{
      record: { id: 's-new', title: '每轮新会话' },
      target: { kind: 'new', create: {} },
      pendingDelivery: { targetSessionId: 'reserved' },
    }]
    const { ctx } = fakeContext({ schedules: [{ id: 's-new', title: '每轮新会话', target: { kind: 'new', create: {} } }], internalTasks })
    const agent = fakeAgent()
    await applyScheduleDefault(ctx, 'reserved', agent, filePath)
    assert.deepEqual(agent.selected, [P2])
  })
})

test('任务模型失效：明确拒绝本次投递，不写到 Agent、不回落其他模型', async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, 'schedule', 's1', P1)
    const schedules: ScheduleTargetLikeEntry[] = [{ id: 's1', title: '日报', target: { kind: 'session', sessionId: 'a' } }]
    const { ctx } = fakeContext({ schedules, failModel: true })
    const agent = fakeAgent()
    await assert.rejects(() => applyScheduleDefault(ctx, 'a', agent, filePath), /本次未投递.*provider offline/)
    assert.equal(agent.selected.length, 0)
  })
})

test('未配置：schedule/resolve-agent 原样调用 next，不读模型服务', async () => {
  await withTemp(async (filePath) => {
    const listeners = new Map<string, (...args: any[]) => any>()
    const agent = fakeAgent()
    let nextCalls = 0
    const ctx = {
      on: (event: string, listener: (...args: any[]) => any) => { listeners.set(event, listener); return () => {} },
      get: () => { throw new Error('未配置不应读取宿主服务') },
    }
    installModelDefaults(ctx, undefined, filePath)
    const resolve = listeners.get('schedule/resolve-agent')!
    assert.equal(await resolve('a', async () => { nextCalls += 1; return agent }), agent)
    assert.equal(nextCalls, 1)
    assert.equal(agent.selected.length, 0)
  })
})

test('保存路由：真实校验模型；清空不调用模型校验', async () => {
  await withTemp(async (filePath) => {
    const { ctx, resolved } = fakeContext({ schedules: [{ id: 's1', title: '日报', target: { kind: 'session', sessionId: 'a' } }] })
    const saved = await updateModelDefault(ctx, { scope: 'schedule', id: 's1', selection: P2 }, filePath)
    assert.equal(saved.status, 200)
    assert.deepEqual(saved.body.schedules[0].selection, P2)
    assert.deepEqual(resolved, [P2])
    const cleared = await updateModelDefault(ctx, { scope: 'schedule', id: 's1', selection: null }, filePath)
    assert.equal(cleared.status, 200)
    assert.equal(cleared.body.schedules[0].selection, null)
    assert.equal(resolved.length, 1)
    const missing = await updateModelDefault(ctx, { scope: 'workspace', id: 'missing', selection: P1 }, filePath)
    assert.equal(missing.status, 404)
  })
})

test('视图目录字段：0.3 读 workspace.path，0.4 读默认环境主目录，异常回退旧字段', async () => {
  await withTemp(async (filePath) => {
    const ctx03 = fakeContext().ctx
    const view03 = await modelDefaultsView(ctx03, filePath)
    assert.equal(view03.workspaces[0].path, 'F:\\work\\a')

    const ctx04 = {
      get(name: string) {
        if (name === 'workspaceRegistry') return {
          list: () => [{ id: 'w1', title: '工作区 A', defaultEnvironmentId: 'env1' }],
          environments: { mainDirectory: (id: string) => id === 'env1' ? 'F:\\work\\env-main' : undefined },
        }
        return undefined
      },
    }
    const view04 = await modelDefaultsView(ctx04, filePath)
    assert.equal(view04.workspaces[0].path, 'F:\\work\\env-main')

    const ctxBroken = {
      get(name: string) {
        if (name === 'workspaceRegistry') return {
          list: () => [{ id: 'w1', title: '工作区 A', path: 'F:\\work\\legacy', defaultEnvironmentId: 'env1' }],
          environments: { mainDirectory: () => { throw new Error('environment missing') } },
        }
        return undefined
      },
    }
    const viewBroken = await modelDefaultsView(ctxBroken, filePath)
    assert.equal(viewBroken.workspaces[0].path, 'F:\\work\\legacy')
  })
})
