#!/usr/bin/env node
/* pets client 冒烟（无头 Chrome）：mock __ModuleLoader__/React/slots，
 * 验证 wrapper、apply、双槽位注册、门控、CSS、teardown。 */
import fs from 'node:fs'

const client = fs.readFileSync('dsh-familiars/client.js', 'utf8')
const html = `<!doctype html><html><head><meta charset="utf-8"><body><pre id="out"></pre><script>
window.__ModuleLoader__ = { load(def) { window.__WB_DEF = def } }
</script><script>${client}</script><script>
const out = []
const ok = (cond, name) => out.push((cond ? 'PASS ' : 'FAIL ') + name)
try {
  const def = window.__WB_DEF
  ok(def && def.id === 'dsh-familiars', 'wrapper 装载 id=dsh-familiars')
  const React = {
    createElement: (tag, props) => ({ tag, props }),
    useRef: (v) => ({ current: v }),
    useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
    useEffect: (f) => { effects.push(f) },
    useReducer: (fn, init) => [typeof init === 'function' ? init() : init, () => {}],
    useMemo: (fn) => fn(),
  }
  const effects = []
  const registered = []
  const components = {}
  const slots = {
    inject: (slot, cb) => { cb(); return () => {} },
    register: (spec, component) => { registered.push(spec.id); components[spec.id] = component },
  }
  const exports = def.factory(() => React)
  ok(Array.isArray(exports.inject) && exports.inject[0] === 'slots', 'exports.inject=[slots]')
  const dispose = exports.apply({ get: () => slots })
  ok(JSON.stringify(registered.sort()) === JSON.stringify(['familiars', 'workbuddy-enhance', 'workbuddy-overview-entry', 'workbuddy-perch', 'workbuddy-search', 'workbuddy-turnmodel']), '槽位注册 6 项', registered.join(','))
  for (const id of registered) {
    const comp = components[id]
    try {
      ok(typeof comp === 'function', '槽位 ' + id + ' 组件可调用')
      effects.length = 0
      comp({})
      for (const f of effects) f()
    } catch (e) {
      ok(false, '槽位 ' + id + ' 渲染/effect 执行', String(e && e.stack || e).replace(/\\n/g, ' | ').slice(0, 160))
    }
  }
  ok(document.getElementById('dsh-familiars-css') !== null, '常驻 CSS 已装')
  ok(document.documentElement.getAttribute('data-dsh-wb-pets') === 'on', 'pets 总开关门控=on')
  ok(document.documentElement.getAttribute('data-dsh-wb-turnmodel') === 'on', 'turnmodel 门控=on')
  const css = document.getElementById('dsh-familiars-css').textContent
  ok(css.includes('.dsh-wb-turnmodel') && css.includes('wb-pets-fallback-control-on') && css.includes('.dsh-wb-segmented'), 'CSS 含 turnmodel/回退令牌/行组件')
  ok(css.includes('.dsh-wb-footer') && css.includes('.dsh-wb-github') && css.includes('.dsh-wb-footer-url'), 'CSS 含设置页页脚/版本/仓库链接')
  ok(css.includes('mark.dsh-wb-hit') && css.includes('.dsh-wb-search') && css.includes('.dsh-wb-stat') && css.includes('.dsh-wb-ov-entry') && css.includes('.dsh-wb-ov.game') && css.includes('.dsh-wb-enhance') && css.includes('.dsh-wb-modelpick-menu'), 'CSS 含搜索/概览+游戏/增强+模型选择器')
  ok(typeof dispose === 'function', 'apply 返回 teardown')
  dispose()
  ok(document.getElementById('dsh-familiars-css') === null, 'teardown 回收 CSS')
} catch (e) {
  out.push('FAIL 异常: ' + (e && e.stack || e))
}
document.getElementById('out').textContent = out.join('\\n')
</script></body></html>`

fs.writeFileSync('.tmp-pets-smoke.html', html)
console.log('written .tmp-pets-smoke.html')
