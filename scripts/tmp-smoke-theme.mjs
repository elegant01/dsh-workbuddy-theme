#!/usr/bin/env node
/* theme client 冒烟（无头 Chrome）：mock 模块加载器/React/theme/slots，
 * 跑完整 apply 链，验证 pets 块摘除后无引用缺失、teardown 正常。 */
import fs from 'node:fs'

const client = fs.readFileSync('client.js', 'utf8')
const html = `<!doctype html><html><head><meta charset="utf-8"><body><pre id="out"></pre><script>
window.__ModuleLoader__ = { load(def) { window.__WB_DEF = def } }
</script><script>${client}</script><script>
const out = []
const ok = (cond, name, detail) => out.push((cond ? 'PASS ' : 'FAIL ') + name + (detail ? '  —— ' + detail : ''))
try {
  const def = window.__WB_DEF
  ok(def && def.id === 'dsh-workbuddy-theme', 'wrapper 装载 id=dsh-workbuddy-theme')
  const React = {
    Component: class Component { constructor(props) { this.props = props; this.state = {} } },
    createElement: (tag, props, ...children) => ({ tag, props: { ...(props ?? {}), children } }),
    useRef: (v) => ({ current: v }),
    useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
    useEffect: (f) => { effects.push(f) },
    useReducer: (r, init) => [init, () => {}],
  }
  const effects = []
  const registered = []
  const slots = {
    inject: (slot, cb) => { cb(); return () => {} },
    register: (spec, component) => { registered.push(spec.id); components[spec.id] = component },
  }
  const components = {}
  const themeSvc = { overrideTokens: () => () => {} }
  const exports = def.factory((name) => { if (name === 'react') return React; throw new Error('no module ' + name) })
  const dispose = exports.apply({ get: (svc) => svc === 'theme' ? themeSvc : slots })
  ok(document.getElementById('dsh-workbuddy-theme-css') !== null, '结构层 CSS 已装')
  ok(document.getElementById('dsh-workbuddy-theme-widget-css') !== null, '小部件层 CSS 已装')
  ok(document.documentElement.hasAttribute('data-dsh-wb') === false, '侧栏探测空页未命中（不误挂）')
  ok(!registered.includes('workbuddy-turnmodel') && !registered.includes('workbuddy-search'), '槽位已无 turnmodel/搜索', registered.join(','))
  ok(registered.includes('workbuddy-dot') && registered.includes('workbuddy-actions') && registered.includes('workbuddy'), 'theme 槽位仍在', registered.join(','))
  ok(document.documentElement.getAttribute('data-dsh-wb-pet') === null, 'pet 门控已迁走（theme 不再落属性）')
  {
    const wcss = document.getElementById('dsh-workbuddy-theme-widget-css').textContent
    ok(['.dsh-wb-skins', '.dsh-wb-skin-card', '.dsh-wb-row-stack', '.dsh-wb-footer', '.dsh-wb-dot', '.dsh-wb-actions', '.dsh-wb-preview', '.dsh-wb-guide'].every((c) => wcss.includes(c)), '设置页/弹窗/槽位/引导卡样式无缺失', wcss.length + ' chars')
  }
  // 真执行：把每个注册槽位组件的函数体跑一遍，再把收集到的 useEffect 回调
  // 也真执行（mock React 不执行渲染体/effect，抓不住摘行残留导致的
  // ReferenceError——12-10 设置弹窗白屏即此类伤，炸点在 effect 里）。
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
  {
    // 引导卡（R1）：未装 familiars 时设置页必须出现安装卡；装了则隐藏。
    const findClass = (node, cls) => {
      if (node === null || typeof node !== 'object') return false
      if (node.props && node.props.className === cls) return true
      const kids = node.props ? node.props.children : null
      if (Array.isArray(kids)) return kids.some((k) => findClass(k, cls))
      return kids !== null && kids !== undefined && typeof kids === 'object' ? findClass(kids, cls) : false
    }
    const mount = () => {
      effects.length = 0
      const tree = components['workbuddy']({})
      for (const f of effects) f()
      return tree
    }
    try {
      ok(findClass(mount(), 'dsh-wb-guide'), '未装 familiars 时设置页出现引导卡')
      document.documentElement.setAttribute('data-dsh-wb-pets', 'off')
      ok(!findClass(mount(), 'dsh-wb-guide'), '已装 familiars（总开关关着）时引导卡不出现')
    } catch (e) {
      ok(false, '引导卡渲染', String(e && e.stack || e).replace(/\\n/g, ' | ').slice(0, 160))
    } finally {
      document.documentElement.removeAttribute('data-dsh-wb-pets')
    }
  }
  ok(typeof dispose === 'function', 'apply 返回 teardown')
  dispose()
  ok(document.getElementById('dsh-workbuddy-theme-css') === null && document.getElementById('dsh-workbuddy-theme-widget-css') === null, 'teardown 回收两层 CSS')
} catch (e) {
  out.push('FAIL 异常: ' + (e && e.stack || e))
}
document.getElementById('out').textContent = out.join('\\n')
</script></body></html>`

fs.writeFileSync('.tmp-theme-smoke.html', html)
console.log('written .tmp-theme-smoke.html')
