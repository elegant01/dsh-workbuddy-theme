// test/year-report.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";

// src/server/year-report.ts
var YEAR_REPORT_YEAR = 2026;
var YEAR_REPORT_DEADLINE = new Date(YEAR_REPORT_YEAR + 1, 0, 1).getTime();
function yearRangeMs(year) {
  return [new Date(year, 0, 1).getTime(), new Date(year + 1, 0, 1).getTime()];
}
function emptyAgg() {
  return {
    first: Infinity,
    // 首个 session 的 createdAt
    sessions: /* @__PURE__ */ new Set(),
    // 会话 id
    cwds: /* @__PURE__ */ new Set(),
    // 工作区目录
    turns: 0,
    // 用户轮次（turn/start）
    chars: 0,
    // 用户输入字符（剔除定时注入）
    userMsgs: 0,
    // 计入字数的用户消息条数
    hours: Array(24).fill(0),
    // assistant 消息按小时分布
    dow: Array(7).fill(0),
    // assistant 消息按星期分布（0=周日）
    days: /* @__PURE__ */ new Map(),
    // dayKey -> 轮次
    tools: /* @__PURE__ */ new Map(),
    // 工具名 -> 次数
    models: /* @__PURE__ */ new Map(),
    // provider/model -> 次数
    tin: 0,
    // 输入 token（不含缓存读）
    tout: 0,
    // 输出 token
    tcache: 0,
    // 缓存读 token
    completed: 0,
    // 正常完成的轮次
    ended: 0,
    // 有 turn/end 的轮次
    latest: 0
    // 最后一条 assistant 消息时间
  };
}
var pad2 = (n) => String(n).padStart(2, "0");
function dayKeyOf(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
var AUTO_PREFIX = "[SCHEDULE REMINDER]";
function absorbEvent(agg, j, sid, range) {
  const t = typeof j.time === "number" ? j.time : typeof j.createdAt === "number" ? j.createdAt : null;
  if (t === null || t < range[0] || t >= range[1]) return;
  switch (j.type) {
    case "session": {
      agg.sessions.add(typeof j.id === "string" && j.id !== "" ? j.id : sid);
      if (typeof j.createdAt === "number" && j.createdAt < agg.first) agg.first = j.createdAt;
      if (typeof j.cwd === "string" && j.cwd !== "") agg.cwds.add(j.cwd);
      return;
    }
    case "turn/start": {
      agg.turns += 1;
      const key = dayKeyOf(t);
      agg.days.set(key, (agg.days.get(key) ?? 0) + 1);
      return;
    }
    case "user/message": {
      const content = Array.isArray(j.data?.content) ? j.data.content : [];
      let n = 0;
      let auto = false;
      for (const c of content) {
        if (c?.type !== "text" || typeof c.text !== "string") continue;
        if (c.text.startsWith(AUTO_PREFIX)) auto = true;
        n += c.text.length;
      }
      if (!auto && n > 0) {
        agg.chars += n;
        agg.userMsgs += 1;
      }
      return;
    }
    case "assistant/message": {
      const u = j.data?.usage;
      if (u !== null && typeof u === "object") {
        agg.tin += Number.isFinite(u.inputTokens) ? u.inputTokens : 0;
        agg.tout += Number.isFinite(u.outputTokens) ? u.outputTokens : 0;
        agg.tcache += Number.isFinite(u.cacheReadTokens) ? u.cacheReadTokens : 0;
      }
      const d = new Date(t);
      agg.hours[d.getHours()] += 1;
      agg.dow[d.getDay()] += 1;
      if (t > agg.latest) agg.latest = t;
      return;
    }
    case "tool/call": {
      const name = j.data?.name;
      if (typeof name === "string" && name !== "") agg.tools.set(name, (agg.tools.get(name) ?? 0) + 1);
      return;
    }
    case "request/context": {
      const model = j.data?.model;
      if (typeof model === "string" && model !== "") {
        const key = `${typeof j.data?.provider === "string" ? j.data.provider : "?"}/${model}`;
        agg.models.set(key, (agg.models.get(key) ?? 0) + 1);
      }
      return;
    }
    case "turn/end": {
      agg.ended += 1;
      if (j.data?.reason?.kind === "completed") agg.completed += 1;
      return;
    }
    default:
  }
}
function parseSessionText(text, sid, agg, range) {
  for (const line of text.split("\n")) {
    if (line === "") continue;
    let j;
    try {
      j = JSON.parse(line);
    } catch {
      continue;
    }
    if (j === null || typeof j !== "object") continue;
    absorbEvent(agg, j, sid, range);
  }
  return agg;
}
function mergeAggInto(dst, src) {
  if (src.first < dst.first) dst.first = src.first;
  if (src.latest > dst.latest) dst.latest = src.latest;
  for (const s of src.sessions) dst.sessions.add(s);
  for (const c of src.cwds) dst.cwds.add(c);
  dst.turns += src.turns;
  dst.chars += src.chars;
  dst.userMsgs += src.userMsgs;
  for (let i = 0; i < 24; i++) dst.hours[i] += src.hours[i];
  for (let i = 0; i < 7; i++) dst.dow[i] += src.dow[i];
  for (const [k, v] of src.days) dst.days.set(k, (dst.days.get(k) ?? 0) + v);
  for (const [k, v] of src.tools) dst.tools.set(k, (dst.tools.get(k) ?? 0) + v);
  for (const [k, v] of src.models) dst.models.set(k, (dst.models.get(k) ?? 0) + v);
  dst.tin += src.tin;
  dst.tout += src.tout;
  dst.tcache += src.tcache;
  dst.completed += src.completed;
  dst.ended += src.ended;
  return dst;
}
function serializeAgg(agg) {
  return {
    first: agg.first === Infinity ? null : agg.first,
    latest: agg.latest,
    sessions: [...agg.sessions],
    cwds: [...agg.cwds],
    turns: agg.turns,
    chars: agg.chars,
    userMsgs: agg.userMsgs,
    hours: agg.hours,
    dow: agg.dow,
    days: Object.fromEntries(agg.days),
    tools: Object.fromEntries(agg.tools),
    models: Object.fromEntries(agg.models),
    tin: agg.tin,
    tout: agg.tout,
    tcache: agg.tcache,
    completed: agg.completed,
    ended: agg.ended
  };
}
function reviveAgg(raw) {
  const agg = emptyAgg();
  if (raw === null || typeof raw !== "object") return agg;
  agg.first = Number.isFinite(raw.first) ? raw.first : Infinity;
  agg.latest = Number.isFinite(raw.latest) ? raw.latest : 0;
  if (Array.isArray(raw.sessions)) {
    for (const s of raw.sessions) if (typeof s === "string") agg.sessions.add(s);
  }
  if (Array.isArray(raw.cwds)) {
    for (const c of raw.cwds) if (typeof c === "string") agg.cwds.add(c);
  }
  const int = (v) => typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  agg.turns = int(raw.turns);
  agg.chars = int(raw.chars);
  agg.userMsgs = int(raw.userMsgs);
  if (Array.isArray(raw.hours)) for (let i = 0; i < 24; i++) agg.hours[i] = int(raw.hours[i]);
  if (Array.isArray(raw.dow)) for (let i = 0; i < 7; i++) agg.dow[i] = int(raw.dow[i]);
  const mapOf = (obj) => {
    const out = /* @__PURE__ */ new Map();
    if (obj !== null && typeof obj === "object") {
      for (const [k, v] of Object.entries(obj)) {
        const n = int(v);
        if (n > 0) out.set(k, n);
      }
    }
    return out;
  };
  agg.days = mapOf(raw.days);
  agg.tools = mapOf(raw.tools);
  agg.models = mapOf(raw.models);
  agg.tin = int(raw.tin);
  agg.tout = int(raw.tout);
  agg.tcache = int(raw.tcache);
  agg.completed = int(raw.completed);
  agg.ended = int(raw.ended);
  return agg;
}
var topEntries = (map, limit) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
var pct1 = (part, whole) => whole > 0 ? Math.round(part / whole * 1e3) / 10 : 0;
function summarize(agg) {
  const dayList = [...agg.days.keys()].sort();
  let streak = 0;
  let best = 0;
  let prev = null;
  let bestFrom = "";
  let bestTo = "";
  let runFrom = "";
  for (const k of dayList) {
    const cur = (/* @__PURE__ */ new Date(`${k}T00:00:00`)).getTime() / 864e5;
    if (prev !== null && cur - prev === 1) {
      streak += 1;
    } else {
      streak = 1;
      runFrom = k;
    }
    if (streak > best) {
      best = streak;
      bestFrom = runFrom;
      bestTo = k;
    }
    prev = cur;
  }
  let peakDay = "";
  let peakTurns = 0;
  for (const [k, v] of agg.days) {
    if (v > peakTurns) {
      peakDay = k;
      peakTurns = v;
    }
  }
  const msgTotal = agg.hours.reduce((a, b) => a + b, 0);
  const lateNight = agg.hours.slice(0, 6).reduce((a, b) => a + b, 0);
  const now = Date.now();
  return {
    year: YEAR_REPORT_YEAR,
    generatedAt: new Date(now).toISOString(),
    deadline: YEAR_REPORT_DEADLINE,
    firstDate: agg.first === Infinity ? null : dayKeyOf(agg.first),
    daysSince: agg.first === Infinity ? 0 : Math.floor((now - agg.first) / 864e5),
    sessions: agg.sessions.size,
    cwds: agg.cwds.size,
    turns: agg.turns,
    chars: agg.chars,
    userMsgs: agg.userMsgs,
    activeDays: dayList.length,
    longestStreak: best,
    streakFrom: bestFrom || null,
    streakTo: bestTo || null,
    peakDay,
    peakTurns,
    hours: agg.hours,
    dow: agg.dow,
    days: Object.fromEntries([...agg.days.entries()].sort()),
    msgTotal,
    lateNight,
    lateRatio: pct1(lateNight, msgTotal),
    tools: topEntries(agg.tools, 10),
    toolTotal: [...agg.tools.values()].reduce((a, b) => a + b, 0),
    models: topEntries(agg.models, 8),
    tin: agg.tin,
    tout: agg.tout,
    tcache: agg.tcache,
    cacheHit: pct1(agg.tcache, agg.tin + agg.tcache),
    completed: agg.completed,
    ended: agg.ended,
    completionRate: pct1(agg.completed, agg.ended)
  };
}

// test/year-report.test.ts
var RANGE = yearRangeMs(YEAR_REPORT_YEAR);
var T = (m, d, h = 12, min = 0) => new Date(YEAR_REPORT_YEAR, m - 1, d, h, min).getTime();
var ev = (type, time, data = {}) => ({ type, time, data });
test("\u7A7A\u805A\u5408\u6210\u6458\u8981\uFF1A\u5168\u96F6\u4E0D\u62A5\u9519", () => {
  const s = summarize(emptyAgg());
  assert.equal(s.turns, 0);
  assert.equal(s.sessions, 0);
  assert.equal(s.firstDate, null);
  assert.equal(s.cacheHit, 0);
  assert.equal(s.completionRate, 0);
  assert.equal(s.longestStreak, 0);
});
test("\u8DE8\u5E74\u4E8B\u4EF6\u88AB\u8FC7\u6EE4\uFF1A2025 \u4E0E 2027 \u7684\u4E8B\u4EF6\u4E0D\u8BA1\u5165", () => {
  const agg = emptyAgg();
  const text = [
    JSON.stringify(ev("turn/start", new Date(2025, 11, 31, 23, 59).getTime())),
    JSON.stringify(ev("turn/start", new Date(2027, 0, 1, 0, 1).getTime())),
    JSON.stringify(ev("turn/start", T(6, 15)))
  ].join("\n");
  parseSessionText(text, "sid-x", agg, RANGE);
  assert.equal(agg.turns, 1);
});
test("\u7528\u6237\u5B57\u6570\uFF1A\u5254\u9664\u5B9A\u65F6\u6CE8\u5165\u3001\u53EA\u7B97\u6587\u672C", () => {
  const agg = emptyAgg();
  const text = [
    JSON.stringify(ev("user/message", T(6, 15, 10), {
      content: [{ type: "text", text: "[SCHEDULE REMINDER]\n\u81EA\u52A8\u4EFB\u52A1" }]
    })),
    JSON.stringify(ev("user/message", T(6, 15, 11), {
      content: [{ type: "text", text: "\u4F60\u597D\u4E16\u754C" }, { type: "image", url: "x" }]
    })),
    JSON.stringify(ev("user/message", T(6, 15, 12), { content: [] }))
  ].join("\n");
  parseSessionText(text, "sid-x", agg, RANGE);
  assert.equal(agg.chars, 4);
  assert.equal(agg.userMsgs, 1);
});
test("session/turn/tool/model/token/\u5B8C\u6210\u7387\u5168\u94FE\u8DEF", () => {
  const agg = emptyAgg();
  const lines = [
    // 会话 A（6-15 周一）：2 轮，1 完成 1 中断
    JSON.stringify({ type: "session", id: "A", createdAt: T(6, 15, 9), cwd: "F:\\work\\a" }),
    JSON.stringify(ev("turn/start", T(6, 15, 9, 1))),
    JSON.stringify(ev("user/message", T(6, 15, 9, 1), { content: [{ type: "text", text: "\u5E72\u6D3B" }] })),
    JSON.stringify(ev("request/context", T(6, 15, 9, 2), { provider: "p1", model: "m1" })),
    JSON.stringify(ev("assistant/message", T(6, 15, 10, 0), { usage: { inputTokens: 100, outputTokens: 20, cacheReadTokens: 300 } })),
    JSON.stringify(ev("tool/call", T(6, 15, 10, 1), { name: "bash" })),
    JSON.stringify(ev("turn/end", T(6, 15, 10, 2), { reason: { kind: "completed" } })),
    JSON.stringify(ev("turn/start", T(6, 15, 11, 0))),
    JSON.stringify(ev("assistant/message", T(6, 15, 23, 30), { usage: { inputTokens: 50, outputTokens: 10 } })),
    JSON.stringify(ev("turn/end", T(6, 15, 23, 35), { reason: { kind: "aborted" } })),
    // 会话 B（6-16 周二）：1 轮，无 cwd/id 时用目录 sid 兜底
    JSON.stringify({ type: "session", createdAt: T(6, 16, 9), cwd: "F:\\work\\b" }),
    JSON.stringify(ev("turn/start", T(6, 16, 9, 30))),
    JSON.stringify(ev("request/context", T(6, 16, 9, 31), { provider: "p1", model: "m1" })),
    JSON.stringify(ev("turn/end", T(6, 16, 9, 40), { reason: { kind: "completed" } })),
    // 坏行不影响解析
    "{broken",
    ""
  ].join("\n");
  parseSessionText(lines, "sid-B", agg, RANGE);
  const s = summarize(agg);
  assert.equal(s.sessions, 2);
  assert.equal(s.cwds, 2);
  assert.equal(s.turns, 3);
  assert.equal(s.chars, 2);
  assert.equal(s.firstDate, `${YEAR_REPORT_YEAR}-06-15`);
  assert.equal(s.activeDays, 2);
  assert.equal(s.longestStreak, 2);
  assert.equal(s.peakDay, `${YEAR_REPORT_YEAR}-06-15`);
  assert.equal(s.peakTurns, 2);
  assert.equal(s.toolTotal, 1);
  assert.deepEqual(s.tools, [["bash", 1]]);
  assert.deepEqual(s.models, [["p1/m1", 2]]);
  assert.equal(s.tin, 150);
  assert.equal(s.tout, 30);
  assert.equal(s.tcache, 300);
  assert.equal(s.cacheHit, Math.round(300 / 450 * 1e3) / 10);
  assert.equal(s.ended, 3);
  assert.equal(s.completed, 2);
  assert.equal(s.completionRate, Math.round(2 / 3 * 1e3) / 10);
  assert.equal(s.hours[10], 1);
  assert.equal(s.hours[23], 1);
  assert.equal(s.msgTotal, 2);
  assert.equal(s.lateNight, 0);
  assert.equal(s.dow[1], 2);
  assert.equal(s.dow[2], 0);
});
test("\u5408\u5E76 + \u5E8F\u5217\u5316\u5F80\u8FD4\uFF1A\u6570\u503C\u4E0E\u96C6\u5408\u4FDD\u6301\u4E00\u81F4", () => {
  const a = emptyAgg();
  parseSessionText([
    JSON.stringify({ type: "session", id: "A", createdAt: T(3, 1), cwd: "x" }),
    JSON.stringify(ev("turn/start", T(3, 1, 9))),
    JSON.stringify(ev("tool/call", T(3, 1, 10), { name: "read" }))
  ].join("\n"), "A", a, RANGE);
  const b = emptyAgg();
  parseSessionText([
    JSON.stringify({ type: "session", id: "B", createdAt: T(3, 2), cwd: "y" }),
    JSON.stringify(ev("turn/start", T(3, 2, 9))),
    JSON.stringify(ev("turn/start", T(3, 3, 9))),
    JSON.stringify(ev("tool/call", T(3, 2, 10), { name: "read" })),
    JSON.stringify(ev("tool/call", T(3, 2, 11), { name: "bash" }))
  ].join("\n"), "B", b, RANGE);
  const revivedA = reviveAgg(serializeAgg(a));
  const revivedB = reviveAgg(serializeAgg(b));
  const merged = mergeAggInto(revivedA, revivedB);
  const s = summarize(merged);
  assert.equal(s.sessions, 2);
  assert.equal(s.cwds, 2);
  assert.equal(s.turns, 3);
  assert.equal(s.longestStreak, 3);
  assert.equal(s.streakFrom, `${YEAR_REPORT_YEAR}-03-01`);
  assert.equal(s.streakTo, `${YEAR_REPORT_YEAR}-03-03`);
  assert.equal(s.toolTotal, 3);
  assert.deepEqual(s.tools[0], ["read", 2]);
  assert.equal(s.firstDate, `${YEAR_REPORT_YEAR}-03-01`);
});
test("reviveAgg \u5BF9\u574F\u6570\u636E\u5BBD\u5BB9", () => {
  const agg = reviveAgg(null);
  assert.equal(agg.turns, 0);
  const agg2 = reviveAgg({ hours: "bad", days: { x: -3, y: 2 }, tools: { a: 1.9 } });
  assert.deepEqual([...agg2.days.entries()], [["y", 2]]);
  assert.deepEqual([...agg2.tools.entries()], [["a", 1]]);
});
test("\u622A\u6B62\u65F6\u523B\u662F 2027-01-01 \u672C\u5730\u96F6\u70B9", () => {
  assert.equal(YEAR_REPORT_DEADLINE, new Date(2027, 0, 1).getTime());
  assert.ok(new Date(2026, 11, 31, 23, 59).getTime() < YEAR_REPORT_DEADLINE);
  assert.ok(new Date(2027, 0, 1, 0, 1).getTime() > YEAR_REPORT_DEADLINE);
});
