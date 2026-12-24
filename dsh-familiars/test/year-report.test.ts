import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  YEAR_REPORT_YEAR,
  YEAR_REPORT_DEADLINE,
  yearRangeMs,
  emptyAgg,
  parseSessionText,
  mergeAggInto,
  serializeAgg,
  reviveAgg,
  summarize,
} from '../src/server/year-report.js'

const RANGE = yearRangeMs(YEAR_REPORT_YEAR)
// 2026-06-15 是周一；用本地中午避开时区边界。
const T = (m: number, d: number, h = 12, min = 0) => new Date(YEAR_REPORT_YEAR, m - 1, d, h, min).getTime()

const ev = (type: string, time: number, data: Record<string, unknown> = {}) => ({ type, time, data })

test('空聚合成摘要：全零不报错', () => {
  const s = summarize(emptyAgg())
  assert.equal(s.turns, 0)
  assert.equal(s.sessions, 0)
  assert.equal(s.firstDate, null)
  assert.equal(s.cacheHit, 0)
  assert.equal(s.completionRate, 0)
  assert.equal(s.longestStreak, 0)
})

test('跨年事件被过滤：2025 与 2027 的事件不计入', () => {
  const agg = emptyAgg()
  const text = [
    JSON.stringify(ev('turn/start', new Date(2025, 11, 31, 23, 59).getTime())),
    JSON.stringify(ev('turn/start', new Date(2027, 0, 1, 0, 1).getTime())),
    JSON.stringify(ev('turn/start', T(6, 15))),
  ].join('\n')
  parseSessionText(text, 'sid-x', agg, RANGE)
  assert.equal(agg.turns, 1)
})

test('用户字数：剔除定时注入、只算文本', () => {
  const agg = emptyAgg()
  const text = [
    JSON.stringify(ev('user/message', T(6, 15, 10), {
      content: [{ type: 'text', text: '[SCHEDULE REMINDER]\n自动任务' }],
    })),
    JSON.stringify(ev('user/message', T(6, 15, 11), {
      content: [{ type: 'text', text: '你好世界' }, { type: 'image', url: 'x' }],
    })),
    JSON.stringify(ev('user/message', T(6, 15, 12), { content: [] })),
  ].join('\n')
  parseSessionText(text, 'sid-x', agg, RANGE)
  assert.equal(agg.chars, 4)
  assert.equal(agg.userMsgs, 1)
})

test('session/turn/tool/model/token/完成率全链路', () => {
  const agg = emptyAgg()
  const lines = [
    // 会话 A（6-15 周一）：2 轮，1 完成 1 中断
    JSON.stringify({ type: 'session', id: 'A', createdAt: T(6, 15, 9), cwd: 'F:\\work\\a' }),
    JSON.stringify(ev('turn/start', T(6, 15, 9, 1))),
    JSON.stringify(ev('user/message', T(6, 15, 9, 1), { content: [{ type: 'text', text: '干活' }] })),
    JSON.stringify(ev('request/context', T(6, 15, 9, 2), { provider: 'p1', model: 'm1' })),
    JSON.stringify(ev('assistant/message', T(6, 15, 10, 0), { usage: { inputTokens: 100, outputTokens: 20, cacheReadTokens: 300 } })),
    JSON.stringify(ev('tool/call', T(6, 15, 10, 1), { name: 'bash' })),
    JSON.stringify(ev('turn/end', T(6, 15, 10, 2), { reason: { kind: 'completed' } })),
    JSON.stringify(ev('turn/start', T(6, 15, 11, 0))),
    JSON.stringify(ev('assistant/message', T(6, 15, 23, 30), { usage: { inputTokens: 50, outputTokens: 10 } })),
    JSON.stringify(ev('turn/end', T(6, 15, 23, 35), { reason: { kind: 'aborted' } })),
    // 会话 B（6-16 周二）：1 轮，无 cwd/id 时用目录 sid 兜底
    JSON.stringify({ type: 'session', createdAt: T(6, 16, 9), cwd: 'F:\\work\\b' }),
    JSON.stringify(ev('turn/start', T(6, 16, 9, 30))),
    JSON.stringify(ev('request/context', T(6, 16, 9, 31), { provider: 'p1', model: 'm1' })),
    JSON.stringify(ev('turn/end', T(6, 16, 9, 40), { reason: { kind: 'completed' } })),
    // 坏行不影响解析
    '{broken',
    '',
  ].join('\n')
  parseSessionText(lines, 'sid-B', agg, RANGE)
  const s = summarize(agg)
  assert.equal(s.sessions, 2)
  assert.equal(s.cwds, 2)
  assert.equal(s.turns, 3)
  assert.equal(s.chars, 2)
  assert.equal(s.firstDate, `${YEAR_REPORT_YEAR}-06-15`)
  assert.equal(s.activeDays, 2)
  assert.equal(s.longestStreak, 2)
  assert.equal(s.peakDay, `${YEAR_REPORT_YEAR}-06-15`)
  assert.equal(s.peakTurns, 2)
  assert.equal(s.toolTotal, 1)
  assert.deepEqual(s.tools, [['bash', 1]])
  assert.deepEqual(s.models, [['p1/m1', 2]])
  assert.equal(s.tin, 150)
  assert.equal(s.tout, 30)
  assert.equal(s.tcache, 300)
  assert.equal(s.cacheHit, Math.round((300 / 450) * 1000) / 10)
  assert.equal(s.ended, 3)
  assert.equal(s.completed, 2)
  assert.equal(s.completionRate, Math.round((2 / 3) * 1000) / 10)
  // 小时分布：两条 assistant 消息，10 点与 23 点
  assert.equal(s.hours[10], 1)
  assert.equal(s.hours[23], 1)
  assert.equal(s.msgTotal, 2)
  assert.equal(s.lateNight, 0)
  // 星期分布：两条 assistant 消息都在周一（6-15），B 没有 assistant 消息
  assert.equal(s.dow[1], 2)
  assert.equal(s.dow[2], 0)
})

test('合并 + 序列化往返：数值与集合保持一致', () => {
  const a = emptyAgg()
  parseSessionText([
    JSON.stringify({ type: 'session', id: 'A', createdAt: T(3, 1), cwd: 'x' }),
    JSON.stringify(ev('turn/start', T(3, 1, 9))),
    JSON.stringify(ev('tool/call', T(3, 1, 10), { name: 'read' })),
  ].join('\n'), 'A', a, RANGE)
  const b = emptyAgg()
  parseSessionText([
    JSON.stringify({ type: 'session', id: 'B', createdAt: T(3, 2), cwd: 'y' }),
    JSON.stringify(ev('turn/start', T(3, 2, 9))),
    JSON.stringify(ev('turn/start', T(3, 3, 9))),
    JSON.stringify(ev('tool/call', T(3, 2, 10), { name: 'read' })),
    JSON.stringify(ev('tool/call', T(3, 2, 11), { name: 'bash' })),
  ].join('\n'), 'B', b, RANGE)

  const revivedA = reviveAgg(serializeAgg(a))
  const revivedB = reviveAgg(serializeAgg(b))
  const merged = mergeAggInto(revivedA, revivedB)
  const s = summarize(merged)
  assert.equal(s.sessions, 2)
  assert.equal(s.cwds, 2)
  assert.equal(s.turns, 3)
  assert.equal(s.longestStreak, 3)
  assert.equal(s.streakFrom, `${YEAR_REPORT_YEAR}-03-01`)
  assert.equal(s.streakTo, `${YEAR_REPORT_YEAR}-03-03`)
  assert.equal(s.toolTotal, 3)
  assert.deepEqual(s.tools[0], ['read', 2])
  assert.equal(s.firstDate, `${YEAR_REPORT_YEAR}-03-01`)
})

test('reviveAgg 对坏数据宽容', () => {
  const agg = reviveAgg(null)
  assert.equal(agg.turns, 0)
  const agg2 = reviveAgg({ hours: 'bad', days: { x: -3, y: 2 }, tools: { a: 1.9 } })
  assert.deepEqual([...agg2.days.entries()], [['y', 2]])
  assert.deepEqual([...agg2.tools.entries()], [['a', 1]])
})

test('截止时刻是 2027-01-01 本地零点', () => {
  assert.equal(YEAR_REPORT_DEADLINE, new Date(2027, 0, 1).getTime())
  assert.ok(new Date(2026, 11, 31, 23, 59).getTime() < YEAR_REPORT_DEADLINE)
  assert.ok(new Date(2027, 0, 1, 0, 1).getTime() > YEAR_REPORT_DEADLINE)
})
