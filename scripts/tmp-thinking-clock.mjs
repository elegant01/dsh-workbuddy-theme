#!/usr/bin/env node
/* 思考计时连续化验证（假时钟+假 DOM，直接执行 src 里的真实代码）：
 *  A 切 tab 5s 回来接着数，不回 1s
 *  B 连发第二条，结构多出上一轮节点 → 从 1s 重新起算
 *  C 行消失 >12s → 按新一轮
 *  D 宿主读数倒退 ≥3s 且同轮 → 用连续钟；读数正常 → 采信宿主
 *  E 开关关闭 → 清掉 --wb-think-line */
import fs from 'node:fs'

const hookSrc = fs.readFileSync('src/95-thinking-hooks.js', 'utf8')
const copySrc = fs.readFileSync('src/90-thinking-copy.js', 'utf8')
const helperLines = copySrc.split('\n')
const startIdx = helperLines.findIndex((l) => l.includes('const THINK_ROTATE_MS'))
const endIdx = helperLines.findIndex((l) => l.includes('return matched ? Math.max(1, Math.round(total)) : null'))
if (startIdx < 0 || endIdx < 0) throw new Error('helper 块定位失败')
const helperSrc = helperLines.slice(startIdx, endIdx + 2).join('\n')

/* 阴性测试用：MUTATE=no-resume 退掉「12s 内沿用同钟」；MUTATE=no-sig 退掉位置签名 */
let src = hookSrc
if (process.env.MUTATE === 'no-resume') src = src.replace('now - lastSeen <= RESUME_GAP_MS', 'false')
if (process.env.MUTATE === 'no-sig') src = src.replace('sig === rowSig &&', '')

const factory = new Function(
  'document', 'isEnabled', 'BOOT_TEXT_POOL', 'setInterval', 'clearInterval', 'Date',
  helperSrc + '\n' + src + '\nreturn installThinkingHooks',
)

const out = []
const ok = (cond, name, detail) => out.push((cond ? 'PASS ' : 'FAIL ') + name + (detail ? '  —— ' + detail : ''))

class Style {
  constructor() { this.props = {} }
  setProperty(k, v) { this.props[k] = v }
  removeProperty(k) { delete this.props[k] }
}
class El {
  constructor(cls) { this.className = cls ?? ''; this.children = []; this.parentElement = null; this.style = new Style(); this.status = null }
  append(el) { el.parentElement = this; this.children.push(el); return el }
  remove(el) { const i = this.children.indexOf(el); if (i >= 0) { this.children.splice(i, 1); el.parentElement = null } }
  querySelector(sel) { return sel === '[role="status"]' ? this.status : null }
}

function makeWorld() {
  const world = {
    docEl: { style: new Style() },
    row: null,
    enabled: true,
    now: 1000000,
    ticks: [],
  }
  world.document = {
    documentElement: world.docEl,
    querySelector: (sel) => (sel === '[data-chat-running]:not([data-holding])' ? world.row : null),
  }
  world.Date = { now: () => world.now }
  world.setInterval = (fn) => { world.tick = fn; return 1 }
  world.clearInterval = () => {}
  world.lineText = () => {
    const raw = world.docEl.style.props['--wb-think-line']
    return raw === undefined ? '' : JSON.parse(raw)
  }
  world.step = (ms) => { world.now += ms; if (world.tick) world.tick() }
  return world
}

function mountRow(world, parentCls, prefixNodes) {
  const parent = new El(parentCls)
  for (let i = 0; i < prefixNodes; i++) parent.append(new El('x'))
  const row = new El('row')
  parent.append(row)
  world.row = row
  world.parent = parent
  return row
}

function run(name, fn) {
  const world = makeWorld()
  const hook = factory(world.document, () => world.enabled, ['甲', '乙', '丙'], world.setInterval, world.clearInterval, world.Date)
  const dispose = hook()
  try { fn(world) } catch (e) { ok(false, name + ' 执行异常', String(e && e.stack || e).slice(0, 200)) }
  dispose()
}

/* A：切 tab 5 秒回来——接着数，而不是 1s */
run('A', (w) => {
  mountRow(w, 'list', 1)
  w.step(0) // t=0 起点
  w.step(1000); w.step(1000); w.step(1000); w.step(1000); w.step(1000) // t=5s
  const before = w.lineText()
  w.row = null // 切走，DOM 卸载，5 秒无节点
  w.step(1000); w.step(1000); w.step(1000); w.step(1000); w.step(1000)
  mountRow(w, 'list', 1) // 切回，DOM 结构不变
  w.step(0) // t=10s 回到原 tab
  const after = w.lineText()
  ok(/· 5s$/.test(before), 'A 切走前显示 5s', before)
  ok(/· 10s$/.test(after), 'A 切回接着数 10s（不回 1s）', after)
})

/* B：连发第二条——行前多出上一轮节点，签名变化 → 从 1s 重新起算 */
run('B', (w) => {
  mountRow(w, 'list', 1)
  w.step(0); w.step(1000); w.step(1000) // 6s 左右? 实际 t=2s→3s
  w.row = null // 上一轮结束，行消失
  w.step(1000); w.step(1000)
  mountRow(w, 'list', 3) // 新一轮：行前多了上一轮的问答节点
  w.step(0)
  const after = w.lineText()
  ok(/· 1s$/.test(after), 'B 第二条从 1s 重新起算', after)
})

/* C：行消失超过 12s——即使结构一样也按新一轮，防跨轮沿用旧钟 */
run('C', (w) => {
  mountRow(w, 'list', 1)
  w.step(0); w.step(1000); w.step(1000)
  w.row = null
  for (let i = 0; i < 13; i++) w.step(1000) // 消失 13s
  mountRow(w, 'list', 1)
  w.step(0)
  const after = w.lineText()
  ok(/· 1s$/.test(after), 'C 消失超 12s 按新一轮从 1s 起算', after)
})

/* D：同轮但宿主读数被拨回（宿主自己从 1s 重新走）→ 用连续钟；读数追平 → 采信宿主 */
run('D', (w) => {
  const row = mountRow(w, 'list', 1)
  row.status = { textContent: '5s' }
  w.step(0) // 锚点 now-5000，显示 5s
  row.status.textContent = '10s'
  w.step(5000) // t=10s，宿主 10s，正常
  const before = w.lineText()
  ok(/· 10s$/.test(before), 'D 拨回前宿主读数正常 10s', before)
  row.status.textContent = '1s' // 重挂载把宿主钟拨回 1s
  w.step(0)
  const regressed = w.lineText()
  ok(/· 10s$/.test(regressed), 'D 宿主读数倒退时沿用连续钟 10s', regressed)
  row.status.textContent = '2s'
  w.step(1000)
  const regressed2 = w.lineText()
  ok(/· 11s$/.test(regressed2), 'D 宿主钟继续走仍落后时用连续钟 11s', regressed2)
  row.status.textContent = '12s' // 宿主钟追平
  w.step(1000)
  const normal = w.lineText()
  ok(/· 12s$/.test(normal), 'D 宿主读数追平后采信宿主 12s', normal)
})

/* E：开关关闭 → 清掉变量 */
run('E', (w) => {
  mountRow(w, 'list', 1)
  w.step(0)
  w.enabled = false
  w.step(1000)
  ok(w.lineText() === '', 'E 开关关闭后清掉 --wb-think-line', JSON.stringify(w.docEl.style.props))
})

console.log(out.join('\n'))
const failed = out.filter((l) => l.startsWith('FAIL'))
if (failed.length > 0) process.exitCode = 1
