// test/model-defaults.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile as readFile2, rm as rm2 } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join as join2 } from "node:path";

// src/server/model-defaults.ts
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
var errors = /* @__PURE__ */ new Map();
var mutationQueue = Promise.resolve();
function modelDefaultsPath() {
  const home = process.env.DSH_HOME ?? join(homedir(), ".dsh");
  return join(home, "workbuddy-theme", "model-defaults.json");
}
function emptyStore() {
  return { version: 1, workspaces: {}, schedules: {} };
}
function parseModelPreference(value) {
  if (value === null || typeof value !== "object") return null;
  const candidate = value;
  if (typeof candidate.provider !== "string" || candidate.provider.trim() === "" || candidate.provider.length > 200) return null;
  if (typeof candidate.model !== "string" || candidate.model.trim() === "" || candidate.model.length > 200) return null;
  if (candidate.reasoningEffort !== void 0 && (typeof candidate.reasoningEffort !== "string" || candidate.reasoningEffort.trim() === "" || candidate.reasoningEffort.length > 40)) return null;
  return {
    provider: candidate.provider,
    model: candidate.model,
    ...typeof candidate.reasoningEffort === "string" ? { reasoningEffort: candidate.reasoningEffort } : {}
  };
}
function preferenceRecord(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return {};
  const entries = [];
  for (const [id, raw] of Object.entries(value)) {
    if (id === "" || id.length > 200) continue;
    const selection = parseModelPreference(raw);
    if (selection !== null) entries.push([id, selection]);
  }
  return Object.fromEntries(entries);
}
function parseModelDefaultsStore(value) {
  if (value === null || typeof value !== "object" || value.version !== 1) return emptyStore();
  const candidate = value;
  return {
    version: 1,
    workspaces: preferenceRecord(candidate.workspaces),
    schedules: preferenceRecord(candidate.schedules)
  };
}
async function readModelDefaultsStore(filePath = modelDefaultsPath()) {
  try {
    return parseModelDefaultsStore(JSON.parse(await readFile(filePath, "utf8")));
  } catch {
    return emptyStore();
  }
}
async function writeStore(filePath, store) {
  await mkdir(dirname(filePath), { recursive: true });
  const temporary = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  try {
    await writeFile(temporary, JSON.stringify(store, null, 2) + "\n", "utf8");
    await rename(temporary, filePath);
  } finally {
    await rm(temporary, { force: true }).catch(() => {
    });
  }
}
function mutateStore(operation) {
  const run = mutationQueue.then(operation, operation);
  mutationQueue = run.then(() => void 0, () => void 0);
  return run;
}
async function writeModelDefaultSelection(filePath, scope, id, selection) {
  return mutateStore(async () => {
    const store = await readModelDefaultsStore(filePath);
    const group = scope === "workspace" ? store.workspaces : store.schedules;
    if (selection === null) delete group[id];
    else group[id] = selection;
    await writeStore(filePath, store);
    return store;
  });
}
function configured(store) {
  return Object.keys(store.workspaces).length > 0 || Object.keys(store.schedules).length > 0;
}
function errorText(error) {
  return error instanceof Error ? error.message : String(error);
}
function noteError(scope, id, error) {
  const entry = { scope, id, time: Date.now(), message: errorText(error) };
  errors.set(`${scope}:${id}`, entry);
  return entry;
}
function clearError(scope, id) {
  errors.delete(`${scope}:${id}`);
}
async function workspaceForCwd(ctx, cwd) {
  const registry = ctx.get?.("workspaceRegistry");
  if (!registry || typeof registry.resolveByPath !== "function") return void 0;
  return registry.resolveByPath(cwd);
}
function agentCwd(agent) {
  const cwd = agent?.session?.header?.cwd;
  return typeof cwd === "string" && cwd !== "" ? cwd : "";
}
async function selectAgentModel(ctx, agent, selection) {
  const llm = ctx.get?.("llm");
  if (!llm || typeof llm.resolveCallConfig !== "function") throw new Error("DSH \u6A21\u578B\u670D\u52A1\u4E0D\u53EF\u7528");
  await llm.resolveCallConfig(selection);
  if (!agent?.model || typeof agent.model.select !== "function") throw new Error("\u76EE\u6807\u4F1A\u8BDD\u4E0D\u63A5\u53D7\u6A21\u578B\u8BBE\u7F6E");
  agent.model.select(selection);
}
async function applyWorkspaceDefault(ctx, payload, filePath = modelDefaultsPath()) {
  if (payload.source !== "startup") return false;
  const store = await readModelDefaultsStore(filePath);
  if (Object.keys(store.workspaces).length === 0) return false;
  const cwd = agentCwd(payload.agent);
  if (cwd === "") return false;
  const workspace = await workspaceForCwd(ctx, cwd);
  const id = typeof workspace?.id === "string" ? workspace.id : "";
  if (id === "") return false;
  const selection = store.workspaces[id];
  if (selection === void 0) return false;
  try {
    await selectAgentModel(ctx, payload.agent, selection);
    clearError("workspace", id);
    return true;
  } catch (error) {
    noteError("workspace", id, new Error(`\u5DE5\u4F5C\u533A\u300C${workspace.title ?? id}\u300D\u7684\u9ED8\u8BA4\u6A21\u578B\u65E0\u6CD5\u4F7F\u7528\uFF1A${errorText(error)}`));
    return false;
  }
}
function findScheduleTarget(entries, sessionId) {
  return entries.find((entry) => {
    if (entry.target.kind === "new") return entry.lastDelivery?.targetSessionId === sessionId;
    return entry.target.sessionId === sessionId;
  });
}
function findPendingScheduleTarget(entries, sessionId) {
  return entries.find((entry) => entry.target.kind === "new" && entry.pendingDelivery?.targetSessionId === sessionId);
}
async function scheduleForSession(ctx, sessionId) {
  const schedule = ctx.get?.("schedule");
  if (!schedule || typeof schedule.catalog !== "function") return void 0;
  const entries = await schedule.catalog();
  const visible = findScheduleTarget(entries, sessionId);
  if (visible !== void 0) return visible;
  const ready = schedule.ready;
  if (!ready || typeof ready.then !== "function") return void 0;
  const domain = await ready;
  if (!domain || typeof domain.table !== "function") return void 0;
  const table = domain.table("tasks");
  if (!table || typeof table.entries !== "function") return void 0;
  const tasks = [...table.entries()].map((pair) => {
    const task = pair[1];
    return { ...task.record, id: task.record?.id ?? pair[0], target: task.target, lastDelivery: task.lastDelivery, pendingDelivery: task.pendingDelivery };
  });
  return findPendingScheduleTarget(tasks, sessionId);
}
async function schedulePreference(ctx, store, entry, agent) {
  const own = store.schedules[entry.id];
  const title = typeof entry.title === "string" && entry.title !== "" ? entry.title : entry.id;
  if (own !== void 0) return { selection: own, scope: "schedule", id: entry.id, title };
  if (Object.keys(store.workspaces).length === 0) return null;
  const cwd = typeof entry.target.create?.cwd === "string" && entry.target.create.cwd !== "" ? entry.target.create.cwd : agentCwd(agent);
  if (cwd === "") return null;
  const workspace = await workspaceForCwd(ctx, cwd);
  const id = typeof workspace?.id === "string" ? workspace.id : "";
  if (id === "") return null;
  const selection = store.workspaces[id];
  if (selection === void 0) return null;
  return { selection, scope: "workspace", id, title: `${title}\uFF08\u6240\u5C5E\u5DE5\u4F5C\u533A\uFF09` };
}
async function applyScheduleDefault(ctx, sessionId, agent, filePath = modelDefaultsPath()) {
  const store = await readModelDefaultsStore(filePath);
  if (!configured(store)) return;
  const entry = await scheduleForSession(ctx, sessionId);
  if (entry === void 0) return;
  const resolved = await schedulePreference(ctx, store, entry, agent);
  if (resolved === null) return;
  try {
    await selectAgentModel(ctx, agent, resolved.selection);
    clearError(resolved.scope, resolved.id);
  } catch (error) {
    const wrapped = new Error(`\u81EA\u52A8\u5316\u4EFB\u52A1\u300C${resolved.title}\u300D\u7684\u6307\u5B9A\u6A21\u578B\u65E0\u6CD5\u4F7F\u7528\uFF0C\u672C\u6B21\u672A\u6295\u9012\uFF1A${errorText(error)}`);
    noteError(resolved.scope, resolved.id, wrapped);
    throw wrapped;
  }
}
function installModelDefaults(ctx, logger, filePath = modelDefaultsPath()) {
  const disposers = [];
  const warn = (error) => {
    try {
      logger?.warn?.(`[model-defaults] ${errorText(error)}`);
    } catch {
    }
  };
  try {
    disposers.push(ctx.on("agent/created", async (payload) => {
      try {
        await applyWorkspaceDefault(ctx, payload, filePath);
      } catch (error) {
        warn(error);
      }
    }));
    disposers.push(ctx.on("schedule/resolve-agent", async (sessionId, next) => {
      const agent = await next();
      await applyScheduleDefault(ctx, sessionId, agent, filePath);
      return agent;
    }));
  } catch (error) {
    warn(error);
  }
  return () => {
    for (const dispose of disposers) {
      try {
        dispose?.();
      } catch {
      }
    }
  };
}
function workspaceDirectory(registry, workspace) {
  const environments = registry?.environments;
  if (environments && typeof environments.mainDirectory === "function" && workspace?.defaultEnvironmentId) {
    try {
      const directory = environments.mainDirectory(workspace.defaultEnvironmentId);
      if (typeof directory === "string" && directory) return directory;
    } catch {
    }
  }
  return workspace?.path;
}
async function modelDefaultsView(ctx, filePath = modelDefaultsPath()) {
  const store = await readModelDefaultsStore(filePath);
  const registry = ctx.get?.("workspaceRegistry");
  const workspaces = registry && typeof registry.list === "function" ? registry.list() : [];
  const schedule = ctx.get?.("schedule");
  const schedules = schedule && typeof schedule.catalog === "function" ? await schedule.catalog() : [];
  return {
    workspaces: workspaces.map((workspace) => ({
      id: workspace.id,
      title: workspace.title,
      path: workspaceDirectory(registry, workspace),
      selection: store.workspaces[workspace.id] ?? null
    })),
    schedules: schedules.map((entry) => ({
      id: entry.id,
      title: entry.title,
      status: entry.status,
      targetKind: entry.target?.kind ?? "session",
      selection: store.schedules[entry.id] ?? null
    })),
    errors: [...errors.values()]
  };
}
async function updateModelDefault(ctx, payload, filePath = modelDefaultsPath()) {
  const scope = payload.scope === "workspace" || payload.scope === "schedule" ? payload.scope : null;
  const id = typeof payload.id === "string" ? payload.id : "";
  if (scope === null || id === "") return { status: 400, body: { error: { code: "bad_target", message: "\u7F3A\u5C11\u6709\u6548\u7684\u5DE5\u4F5C\u533A\u6216\u4EFB\u52A1 id" } } };
  const selection = payload.selection === null ? null : parseModelPreference(payload.selection);
  if (payload.selection !== null && selection === null) {
    return { status: 400, body: { error: { code: "bad_model", message: "\u6A21\u578B\u9009\u62E9\u683C\u5F0F\u65E0\u6548" } } };
  }
  const registry = ctx.get?.("workspaceRegistry");
  const schedule = ctx.get?.("schedule");
  if (scope === "workspace") {
    const workspaces = registry && typeof registry.list === "function" ? registry.list() : [];
    if (!workspaces.some((item) => item.id === id)) return { status: 404, body: { error: { code: "workspace_not_found", message: "\u5DE5\u4F5C\u533A\u5DF2\u4E0D\u5B58\u5728\uFF0C\u8BF7\u5237\u65B0\u8BBE\u7F6E" } } };
  } else {
    const schedules = schedule && typeof schedule.catalog === "function" ? await schedule.catalog() : [];
    if (!schedules.some((item) => item.id === id)) return { status: 404, body: { error: { code: "schedule_not_found", message: "\u81EA\u52A8\u5316\u4EFB\u52A1\u5DF2\u4E0D\u5B58\u5728\uFF0C\u8BF7\u5237\u65B0\u8BBE\u7F6E" } } };
  }
  if (selection !== null) {
    try {
      const llm = ctx.get?.("llm");
      if (!llm || typeof llm.resolveCallConfig !== "function") throw new Error("DSH \u6A21\u578B\u670D\u52A1\u4E0D\u53EF\u7528");
      await llm.resolveCallConfig(selection);
    } catch (error) {
      return { status: 409, body: { error: { code: "model_unavailable", message: `\u6A21\u578B\u5F53\u524D\u4E0D\u53EF\u7528\uFF0C\u672A\u4FDD\u5B58\uFF1A${errorText(error)}` } } };
    }
  }
  await writeModelDefaultSelection(filePath, scope, id, selection);
  clearError(scope, id);
  return { status: 200, body: await modelDefaultsView(ctx, filePath) };
}

// test/model-defaults.test.ts
var P1 = { provider: "p1", model: "m1" };
var P2 = { provider: "p2", model: "m2", reasoningEffort: "high" };
async function withTemp(run) {
  const dir = await mkdtemp(join2(tmpdir(), "familiars-model-defaults-"));
  try {
    await run(join2(dir, "model-defaults.json"));
  } finally {
    await rm2(dir, { recursive: true, force: true });
  }
}
function fakeAgent(cwd = "F:\\work\\a") {
  const selected = [];
  return {
    selected,
    session: { header: { cwd } },
    model: { select: (selection) => {
      selected.push({ ...selection });
    } }
  };
}
function fakeContext(options = {}) {
  const resolved = [];
  let globalSaves = 0;
  const ctx = {
    get(name) {
      if (name === "workspaceRegistry") return {
        list: () => [{ id: options.workspaceId ?? "w1", title: "\u5DE5\u4F5C\u533A A", path: "F:\\work\\a" }],
        resolveByPath: async () => ({ id: options.workspaceId ?? "w1", title: "\u5DE5\u4F5C\u533A A", path: "F:\\work\\a" })
      };
      if (name === "schedule") return {
        catalog: async () => options.schedules ?? [],
        ready: options.internalTasks === void 0 ? void 0 : Promise.resolve({
          table: () => ({ entries: () => options.internalTasks.map((task) => [task.record.id, task]) })
        })
      };
      if (name === "llm") return {
        resolveCallConfig: async (selection) => {
          resolved.push({ ...selection });
          if (options.failModel === true) throw new Error("provider offline");
          return { provider: selection.provider, model: selection.model };
        }
      };
      if (name === "agentDefaultModel") return { saveSelection: () => {
        globalSaves += 1;
      } };
      return void 0;
    }
  };
  return { ctx, resolved, globalSaves: () => globalSaves };
}
test("\u914D\u7F6E\u6821\u9A8C\uFF1A\u4FDD\u7559\u5408\u6CD5\u9009\u62E9\uFF0C\u4E22\u5F03\u574F\u8BB0\u5F55\u4E0E\u672A\u77E5\u7248\u672C", () => {
  assert.deepEqual(parseModelPreference(P2), P2);
  assert.equal(parseModelPreference({ provider: "", model: "m1" }), null);
  assert.equal(parseModelPreference({ provider: "p1", model: "m1", reasoningEffort: "" }), null);
  const store = parseModelDefaultsStore({
    version: 1,
    workspaces: { w1: P1, bad: { provider: "p1" } },
    schedules: { s1: P2 }
  });
  assert.deepEqual(store, { version: 1, workspaces: { w1: P1 }, schedules: { s1: P2 } });
  assert.deepEqual(parseModelDefaultsStore({ version: 2, workspaces: { w1: P1 } }).workspaces, {});
});
test("\u914D\u7F6E\u5199\u5165\u4E0E\u6E05\u9664\uFF1A\u539F\u5B50\u843D\u76D8\uFF0C\u6E05\u7A7A\u6062\u590D\u7A7A\u914D\u7F6E", async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, "workspace", "w1", P1);
    await writeModelDefaultSelection(filePath, "schedule", "s1", P2);
    let store = await readModelDefaultsStore(filePath);
    assert.deepEqual(store.workspaces.w1, P1);
    assert.deepEqual(store.schedules.s1, P2);
    assert.equal(JSON.parse(await readFile2(filePath, "utf8")).version, 1);
    await writeModelDefaultSelection(filePath, "workspace", "w1", null);
    store = await readModelDefaultsStore(filePath);
    assert.deepEqual(store.workspaces, {});
    assert.deepEqual(store.schedules.s1, P2);
  });
});
test("\u5DE5\u4F5C\u533A\uFF1Acwd \u6620\u5C04\u5230 workspaceId\uFF1Bstartup \u8BBE\u7F6E\u3001resume \u4E0D\u52A8\uFF0C\u4E14\u4E0D\u4FDD\u5B58\u5168\u5C40\u9ED8\u8BA4", async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, "workspace", "w1", P1);
    const { ctx, resolved, globalSaves } = fakeContext();
    const resumed = fakeAgent();
    assert.equal(await applyWorkspaceDefault(ctx, { agent: resumed, source: "resume" }, filePath), false);
    assert.equal(resumed.selected.length, 0);
    const created = fakeAgent();
    assert.equal(await applyWorkspaceDefault(ctx, { agent: created, source: "startup" }, filePath), true);
    assert.deepEqual(created.selected, [P1]);
    assert.deepEqual(resolved, [P1]);
    assert.equal(globalSaves(), 0);
  });
});
test("\u5DE5\u4F5C\u533A\uFF1A\u6CA1\u6709\u5BF9\u5E94\u914D\u7F6E\u65F6\u5B8C\u5168\u4E0D\u63A5\u89E6\u6A21\u578B\u670D\u52A1", async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, "workspace", "other", P1);
    const { ctx, resolved } = fakeContext();
    const agent = fakeAgent();
    assert.equal(await applyWorkspaceDefault(ctx, { agent, source: "startup" }, filePath), false);
    assert.equal(agent.selected.length, 0);
    assert.equal(resolved.length, 0);
  });
});
test("\u4EFB\u52A1\u6620\u5C04\uFF1Asession / new_once / new \u5386\u53F2\u4E0E pendingDelivery \u9996\u8F6E\u5404\u6709\u5F52\u5C5E", () => {
  const entries = [
    { id: "s-fixed", target: { kind: "session", sessionId: "a" } },
    { id: "s-once", target: { kind: "new_once", sessionId: "b", create: {} } },
    { id: "s-new", target: { kind: "new", create: {} }, lastDelivery: { targetSessionId: "old" } }
  ];
  assert.equal(findScheduleTarget(entries, "a")?.id, "s-fixed");
  assert.equal(findScheduleTarget(entries, "b")?.id, "s-once");
  assert.equal(findScheduleTarget(entries, "old")?.id, "s-new");
  assert.equal(findScheduleTarget(entries, "fresh"), void 0);
  assert.equal(findPendingScheduleTarget([{ ...entries[2], pendingDelivery: { targetSessionId: "fresh" } }], "fresh")?.id, "s-new");
});
test("\u56FA\u5B9A\u4F1A\u8BDD\u4EFB\u52A1\uFF1A\u4EFB\u52A1\u6A21\u578B\u8986\u76D6\u5DE5\u4F5C\u533A\u6A21\u578B\uFF0C\u4ECD\u4E0D\u4FDD\u5B58\u5168\u5C40\u9ED8\u8BA4", async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, "workspace", "w1", P1);
    await writeModelDefaultSelection(filePath, "schedule", "s1", P2);
    const schedules = [{ id: "s1", title: "\u65E5\u62A5", target: { kind: "session", sessionId: "a" } }];
    const { ctx, resolved, globalSaves } = fakeContext({ schedules });
    const agent = fakeAgent();
    await applyScheduleDefault(ctx, "a", agent, filePath);
    assert.deepEqual(agent.selected, [P2]);
    assert.deepEqual(resolved, [P2]);
    assert.equal(globalSaves(), 0);
  });
});
test("\u4EFB\u52A1\u7559\u7A7A\uFF1A\u7EE7\u627F\u6240\u5C5E\u5DE5\u4F5C\u533A\u9ED8\u8BA4\u6A21\u578B", async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, "workspace", "w1", P1);
    const schedules = [{ id: "s1", title: "\u65E5\u62A5", target: { kind: "session", sessionId: "a" } }];
    const { ctx } = fakeContext({ schedules });
    const agent = fakeAgent();
    await applyScheduleDefault(ctx, "a", agent, filePath);
    assert.deepEqual(agent.selected, [P1]);
  });
});
test("\u6BCF\u6B21\u65B0\u5EFA\u4F1A\u8BDD\u4EFB\u52A1\uFF1A\u5185\u90E8 pendingDelivery \u9996\u8F6E\u4E5F\u5E94\u7528\u4EFB\u52A1\u6A21\u578B", async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, "schedule", "s-new", P2);
    const internalTasks = [{
      record: { id: "s-new", title: "\u6BCF\u8F6E\u65B0\u4F1A\u8BDD" },
      target: { kind: "new", create: {} },
      pendingDelivery: { targetSessionId: "reserved" }
    }];
    const { ctx } = fakeContext({ schedules: [{ id: "s-new", title: "\u6BCF\u8F6E\u65B0\u4F1A\u8BDD", target: { kind: "new", create: {} } }], internalTasks });
    const agent = fakeAgent();
    await applyScheduleDefault(ctx, "reserved", agent, filePath);
    assert.deepEqual(agent.selected, [P2]);
  });
});
test("\u4EFB\u52A1\u6A21\u578B\u5931\u6548\uFF1A\u660E\u786E\u62D2\u7EDD\u672C\u6B21\u6295\u9012\uFF0C\u4E0D\u5199\u5230 Agent\u3001\u4E0D\u56DE\u843D\u5176\u4ED6\u6A21\u578B", async () => {
  await withTemp(async (filePath) => {
    await writeModelDefaultSelection(filePath, "schedule", "s1", P1);
    const schedules = [{ id: "s1", title: "\u65E5\u62A5", target: { kind: "session", sessionId: "a" } }];
    const { ctx } = fakeContext({ schedules, failModel: true });
    const agent = fakeAgent();
    await assert.rejects(() => applyScheduleDefault(ctx, "a", agent, filePath), /本次未投递.*provider offline/);
    assert.equal(agent.selected.length, 0);
  });
});
test("\u672A\u914D\u7F6E\uFF1Aschedule/resolve-agent \u539F\u6837\u8C03\u7528 next\uFF0C\u4E0D\u8BFB\u6A21\u578B\u670D\u52A1", async () => {
  await withTemp(async (filePath) => {
    const listeners = /* @__PURE__ */ new Map();
    const agent = fakeAgent();
    let nextCalls = 0;
    const ctx = {
      on: (event, listener) => {
        listeners.set(event, listener);
        return () => {
        };
      },
      get: () => {
        throw new Error("\u672A\u914D\u7F6E\u4E0D\u5E94\u8BFB\u53D6\u5BBF\u4E3B\u670D\u52A1");
      }
    };
    installModelDefaults(ctx, void 0, filePath);
    const resolve = listeners.get("schedule/resolve-agent");
    assert.equal(await resolve("a", async () => {
      nextCalls += 1;
      return agent;
    }), agent);
    assert.equal(nextCalls, 1);
    assert.equal(agent.selected.length, 0);
  });
});
test("\u4FDD\u5B58\u8DEF\u7531\uFF1A\u771F\u5B9E\u6821\u9A8C\u6A21\u578B\uFF1B\u6E05\u7A7A\u4E0D\u8C03\u7528\u6A21\u578B\u6821\u9A8C", async () => {
  await withTemp(async (filePath) => {
    const { ctx, resolved } = fakeContext({ schedules: [{ id: "s1", title: "\u65E5\u62A5", target: { kind: "session", sessionId: "a" } }] });
    const saved = await updateModelDefault(ctx, { scope: "schedule", id: "s1", selection: P2 }, filePath);
    assert.equal(saved.status, 200);
    assert.deepEqual(saved.body.schedules[0].selection, P2);
    assert.deepEqual(resolved, [P2]);
    const cleared = await updateModelDefault(ctx, { scope: "schedule", id: "s1", selection: null }, filePath);
    assert.equal(cleared.status, 200);
    assert.equal(cleared.body.schedules[0].selection, null);
    assert.equal(resolved.length, 1);
    const missing = await updateModelDefault(ctx, { scope: "workspace", id: "missing", selection: P1 }, filePath);
    assert.equal(missing.status, 404);
  });
});
test("\u89C6\u56FE\u76EE\u5F55\u5B57\u6BB5\uFF1A0.3 \u8BFB workspace.path\uFF0C0.4 \u8BFB\u9ED8\u8BA4\u73AF\u5883\u4E3B\u76EE\u5F55\uFF0C\u5F02\u5E38\u56DE\u9000\u65E7\u5B57\u6BB5", async () => {
  await withTemp(async (filePath) => {
    const ctx03 = fakeContext().ctx;
    const view03 = await modelDefaultsView(ctx03, filePath);
    assert.equal(view03.workspaces[0].path, "F:\\work\\a");
    const ctx04 = {
      get(name) {
        if (name === "workspaceRegistry") return {
          list: () => [{ id: "w1", title: "\u5DE5\u4F5C\u533A A", defaultEnvironmentId: "env1" }],
          environments: { mainDirectory: (id) => id === "env1" ? "F:\\work\\env-main" : void 0 }
        };
        return void 0;
      }
    };
    const view04 = await modelDefaultsView(ctx04, filePath);
    assert.equal(view04.workspaces[0].path, "F:\\work\\env-main");
    const ctxBroken = {
      get(name) {
        if (name === "workspaceRegistry") return {
          list: () => [{ id: "w1", title: "\u5DE5\u4F5C\u533A A", path: "F:\\work\\legacy", defaultEnvironmentId: "env1" }],
          environments: { mainDirectory: () => {
            throw new Error("environment missing");
          } }
        };
        return void 0;
      }
    };
    const viewBroken = await modelDefaultsView(ctxBroken, filePath);
    assert.equal(viewBroken.workspaces[0].path, "F:\\work\\legacy");
  });
});
