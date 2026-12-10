#!/usr/bin/env node
/* 「一键安装 Buddy 陪伴」宿主路由单测：mock webServer/pluginManager，
 * 覆盖成功、manager 缺失、未带头、安装失败、抛异常五种返回。 */
import { apply } from '../index.js'

const out = []
const ok = (cond, name, detail) => out.push((cond ? 'PASS ' : 'FAIL ') + name + (detail ? '  —— ' + detail : ''))

const routes = []
const calls = []
const webServer = { register: (route) => { routes.push(route); return () => {} } }
const manager = {
  installBundle: async (spec, options) => {
    calls.push({ spec, options })
    return { application: 'restart-required', target: 'dsh-familiars' }
  },
}

function makeCtx(hasManager) {
  return {
    get: (name) => {
      if (name === 'webServer') return webServer
      if (name === 'pluginManager') return hasManager ? manager : undefined
      return undefined
    },
    on: () => () => {},
  }
}

function invoke(route, req) {
  return new Promise((resolve) => {
    const res = {
      headersSent: false,
      writeHead(status) { this.status = status; this.headersSent = true },
      end(body) { resolve({ status: this.status, body: body ? JSON.parse(body) : null }) },
    }
    route.handler(req, res)
  })
}

const dispose = apply(makeCtx(true))
const route = routes.find((r) => r.path === '/dsh-workbuddy-theme/familiars')
ok(route !== undefined, '安装路由已注册')

const req = (method, url, headers) => ({ method, url, headers: headers ?? {} })

await (async () => {
  const r1 = await invoke(route, req('POST', '/dsh-workbuddy-theme/familiars/install', { 'x-dsh-workbuddy': 'dsh' }))
  ok(r1.status === 200 && r1.body.ok === true && r1.body.application === 'restart-required', '成功路径返回 200/ok/restart-required', JSON.stringify(r1.body))
  ok(calls.length === 1 && calls[0].spec === 'dsh-familiars' && calls[0].options.enabled === true && calls[0].options.registry === 'https://registry.npmjs.org/', 'installBundle 入参正确', JSON.stringify(calls[0]))

  const r2 = await invoke(route, req('POST', '/dsh-workbuddy-theme/familiars/install'))
  ok(r2.status === 403, '缺自定义头返回 403', String(r2.status))

  const r3 = await invoke(route, req('GET', '/dsh-workbuddy-theme/familiars/install', { 'x-dsh-workbuddy': 'dsh' }))
  ok(r3.status === 404, 'GET 不命中返回 404', String(r3.status))
})()
dispose()

routes.length = 0
calls.length = 0
const dispose2 = apply(makeCtx(false))
const route2 = routes.find((r) => r.path === '/dsh-workbuddy-theme/familiars')
const r4 = await invoke(route2, req('POST', '/dsh-workbuddy-theme/familiars/install', { 'x-dsh-workbuddy': 'dsh' }))
ok(r4.status === 503 && r4.body.error?.code === 'management-required', '宿主无插件管理返回 503/management-required', JSON.stringify(r4.body))
dispose2()

manager.installBundle = async () => ({ application: 'failed', error: { code: 'network' } })
routes.length = 0
calls.length = 0
const dispose3 = apply(makeCtx(true))
const r5 = await invoke(routes.find((r) => r.path === '/dsh-workbuddy-theme/familiars'), req('POST', '/dsh-workbuddy-theme/familiars/install', { 'x-dsh-workbuddy': 'dsh' }))
ok(r5.status === 200 && r5.body.ok === false && r5.body.error?.code === 'network', '安装失败透传错误码', JSON.stringify(r5.body))
dispose3()

manager.installBundle = async () => { throw new Error('boom') }
routes.length = 0
const dispose4 = apply(makeCtx(true))
const r6 = await invoke(routes.find((r) => r.path === '/dsh-workbuddy-theme/familiars'), req('POST', '/dsh-workbuddy-theme/familiars/install', { 'x-dsh-workbuddy': 'dsh' }))
ok(r6.status === 500 && r6.body.error?.code === 'operation-error', 'installBundle 抛异常返回 500', JSON.stringify(r6.body))
dispose4()

console.log(out.join('\n'))
if (out.some((l) => l.startsWith('FAIL'))) process.exitCode = 1
