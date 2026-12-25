/* 「应用重启入口」的兜底守候：正常路径在宿主运行中原地更新 asar；
   仅临时写入失败时登记意图，由本脚本等待宿主退出后重试并写结果。
   用法：node restart-watch.js --action install|uninstall --generation <id>
     --pids 1,2 --pending <path> --result <path> --log <path> [--asar <path>] */
import { appendFile, readFile, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { installRestartMenu, restartMenuStatus, uninstallRestartMenu } from './restart-patch.js'

const args = process.argv.slice(2)
const arg = (name: string): string | null => {
  const index = args.indexOf('--' + name)
  return index >= 0 ? args[index + 1] : null
}
const action = arg('action')
const generation = arg('generation')
const pids = (arg('pids') ?? '').split(',').map((value) => parseInt(value, 10)).filter((value) => Number.isFinite(value) && value > 0)
const pendingPath = arg('pending')
const resultPath = arg('result')
const logPath = arg('log')

const log = async (line: string): Promise<void> => {
  if (!logPath) return
  try { await appendFile(logPath, new Date().toISOString() + ' ' + line + '\n') } catch { /* 日志失败不影响主流程 */ }
}

// 未显式给 asar 时按运行时自身路径反推：<resources>/runtime/primary-runtime/dependencies/node/bin/node.exe
const derivedAsar = ((): string | null => {
  try {
    const resources = resolve(dirname(process.execPath), '..', '..', '..', '..', '..')
    const candidate = join(resources, 'app.asar')
    return existsSync(candidate) ? candidate : null
  } catch { return null }
})()
const asarPath = arg('asar') ?? derivedAsar

// Windows 上 process.kill(pid, 0) 会真的杀进程，探活只能用 tasklist；探活失败按活着处理
const pidAlive = (pid: number): boolean => {
  const probe = spawnSync('tasklist', ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'], { encoding: 'utf8', windowsHide: true, timeout: 5000 })
  if (probe.status !== 0) return true
  return probe.stdout.includes(String(pid))
}

const superseded = async (): Promise<boolean> => {
  try {
    const pending = JSON.parse(await readFile(pendingPath!, 'utf8')) as { generation?: unknown }
    return pending.generation !== generation
  } catch { return true } // 登记文件消失=意图已撤销
}

const sleep = (ms: number): Promise<void> => new Promise((resolveFn) => { setTimeout(resolveFn, ms) })

type WatchResult = {
  ok: boolean
  code?: string
  detail?: string
  changed?: boolean
  converged?: boolean
  patched?: boolean
  action?: string | null
  generation?: string | null
  at?: string
}

async function main(): Promise<void> {
  // --probe：只做状态探测并把 JSON 打印到 stdout（供宿主内探测失败时的外部兜底）
  if (args.includes('--probe')) {
    const status = await restartMenuStatus(asarPath ?? undefined)
    process.stdout.write(JSON.stringify(status))
    return
  }
  if ((action !== 'install' && action !== 'uninstall') || !generation || !pendingPath || !resultPath) {
    await log(`exit: bad args action=${action}`)
    return
  }
  if (!asarPath) {
    await writeFile(resultPath, JSON.stringify({ ok: false, code: 'asar-not-found', action, generation, at: new Date().toISOString() }))
    await log('exit: asar path unresolved')
    return
  }
  const waitDeadline = Date.now() + 30 * 60 * 1000
  while (Date.now() < waitDeadline) {
    if (await superseded()) {
      await log(`exit: superseded generation=${generation}`)
      return
    }
    if (!pids.some(pidAlive)) break
    await sleep(1500)
  }
  // 宿主退出后锁释放有几秒延迟；快速重开导致持续占用时限期重试
  const applyDeadline = Date.now() + 120 * 1000
  let result: WatchResult | null = null
  for (;;) {
    try {
      result = action === 'uninstall' ? await uninstallRestartMenu(asarPath) : await installRestartMenu(asarPath)
    } catch (error) {
      const failure = error as { code?: unknown; message?: unknown } | null | undefined
      result = { ok: false, code: 'apply-failed', detail: String(failure?.code ?? failure?.message ?? error) }
    }
    if (result.ok) break
    if (Date.now() > applyDeadline) break
    // 宿主又抢回去开着：若目标态已达到（比如用户又手动打过补丁）视为成功
    try {
      const status = await restartMenuStatus(asarPath)
      if (status.ok && ((action === 'install' && status.patched) || (action === 'uninstall' && !status.patched))) {
        result = { ok: true, changed: false, converged: true }
        break
      }
    } catch { /* 继续重试 */ }
    await sleep(2000)
  }
  result!.action = action
  result!.generation = generation
  result!.at = new Date().toISOString()
  try { await writeFile(resultPath, JSON.stringify(result)) } catch { /* 结果写不进只能丢 */ }
  await log(`done: ${JSON.stringify(result)}`)
  if (result.ok && !(await superseded())) await rm(pendingPath!, { force: true }).catch(() => {})
}

main().catch(async (error) => {
  const failure = error as { stack?: unknown; message?: unknown } | null | undefined
  await log(`fatal: ${String(failure?.stack ?? error)}`)
  try {
    await writeFile(resultPath!, JSON.stringify({ ok: false, code: 'watcher-failed', detail: String(failure?.message ?? error), action, generation, at: new Date().toISOString() }))
  } catch { /* 忽略 */ }
})
