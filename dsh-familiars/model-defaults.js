import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
const MODEL_DEFAULTS_BASE = "/dsh-familiars/model-defaults";
const errors = /* @__PURE__ */ new Map();
let mutationQueue = Promise.resolve();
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
export {
  MODEL_DEFAULTS_BASE,
  applyScheduleDefault,
  applyWorkspaceDefault,
  findPendingScheduleTarget,
  findScheduleTarget,
  installModelDefaults,
  modelDefaultsPath,
  modelDefaultsView,
  parseModelDefaultsStore,
  parseModelPreference,
  readModelDefaultsStore,
  updateModelDefault,
  writeModelDefaultSelection
};
