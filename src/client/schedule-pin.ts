import { isEnabled, gateListeners } from './runtime.js'
import { hostRemote } from './host.js'
import type { Dispose, HostAny } from './host.js'

    /* ---------------- 定时任务会话置顶 ----------------
     * 定时任务以「新建会话」方式运行时，每个产物会话自动加入宿主置顶集合
     * （remote.workspace.pinSession），因此在工作区会话列表里排在最上面。
     * 来源两路：宿主 schedule/catalog + schedule/history 的 targetSessionId
     * （覆盖被折叠/隐藏或改名的会话）；可见行标题形如「任务名 · YYYY-MM-DD HH:MM」兜底
     * （任务已删除或远程接口不可用时仍能识别当前显示的会话）。
     * 本机记住已处理的会话 id：用户手动取消置顶后不会再被自动钉回。 */
    export function installScheduleSessionPins(): Dispose {
      const STORE_KEY = 'dsh-workbuddy-theme:schedule-pinned-ids'
      const TITLE_RE = / · \d{4}-\d{2}-\d{2} \d{2}:\d{2}$/
      const ROW_SELECTOR = '[data-row-key^="session:"]'
      const POLL_MS = 8000
      let disposed = false
      let busy = false
      let pollTimer: ReturnType<typeof setInterval> | null = null
      let scanTimer: ReturnType<typeof setTimeout> | null = null
      let handled = new Set<string>()
      try {
        const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]')
        if (Array.isArray(raw)) handled = new Set(raw.filter(id => typeof id === 'string' && id !== ''))
      } catch { /* 存储读不了就按空集处理 */ }
      const pending = new Set<string>()
      const retryIds = new Set<string>()
      const failedLogged = new Set<string>()
      const fullScanned = new Set<string>()
      const lastSeen = new Map<string, string>()

      const gateOn = () => isEnabled()

      const persist = () => {
        try {
          const ids = Array.from(handled)
          if (ids.length > 800) for (const id of ids.slice(0, ids.length - 800)) handled.delete(id)
          localStorage.setItem(STORE_KEY, JSON.stringify(Array.from(handled)))
        } catch { /* 隐私模式写不了，忽略 */ }
      }

      const workspaceApi = () => {
        const remote = hostRemote()
        if (remote === null || remote === undefined) return null
        try {
          const workspace = remote.workspace
          return workspace !== null && workspace !== undefined && typeof workspace.pinSession === 'function' ? workspace : null
        } catch { return null }
      }

      const scheduleApi = () => {
        const remote = hostRemote()
        if (remote === null || remote === undefined) return null
        try {
          const schedule = remote.schedule
          return schedule !== null && schedule !== undefined && typeof schedule.catalog === 'function' && typeof schedule.history === 'function' ? schedule : null
        } catch { return null }
      }

      const pinSession = async (id: string): Promise<void> => {
        if (typeof id !== 'string' || id === '' || handled.has(id) || pending.has(id)) return
        const workspace = workspaceApi()
        if (workspace === null) return
        pending.add(id)
        try {
          await workspace.pinSession({ sessionId: id })
          handled.add(id)
          retryIds.delete(id)
          persist()
        } catch (error: HostAny) {
          const text = String((error && error.message) || error || '')
          if (/archiv|not.?found|unknown.?session/i.test(text)) {
            handled.add(id)
            retryIds.delete(id)
            persist()
          } else {
            retryIds.add(id)
            if (!failedLogged.has(id)) {
              failedLogged.add(id)
              console.info('[dsh-workbuddy-theme] 定时任务会话置顶失败：', id, text)
            }
          }
        } finally {
          pending.delete(id)
        }
      }

      const syncSchedule = async () => {
        if (workspaceApi() === null) return
        const schedule = scheduleApi()
        if (schedule === null) return
        const entries = await schedule.catalog()
        if (!Array.isArray(entries)) return
        for (const entry of entries) {
          if (entry === null || typeof entry !== 'object' || typeof entry.id !== 'string') continue
          const kind = entry.target === null || entry.target === undefined ? '' : entry.target.kind
          if (kind !== 'new' && kind !== 'new_once') continue
          const lastId = entry.lastDelivery && typeof entry.lastDelivery.messageId === 'string' ? entry.lastDelivery.messageId : ''
          const seen = lastSeen.get(entry.id)
          const firstTime = !fullScanned.has(entry.id)
          if (!firstTime && seen === lastId) continue
          // 首次全量翻页找回历史产物；之后只拉最新一页。
          const maxPages = firstTime ? 20 : 1
          let before: string | undefined
          for (let page = 0; page < maxPages; page += 1) {
            const request: { id: string; limit: number; before?: string } = { id: entry.id, limit: 100 }
            if (before !== undefined) request.before = before
            const result = await schedule.history(request)
            if (result === null || typeof result !== 'object' || !Array.isArray(result.records)) break
            for (const record of result.records) {
              if (record !== null && typeof record === 'object' && typeof record.targetSessionId === 'string') {
                await pinSession(record.targetSessionId)
              }
            }
            if (!firstTime) break
            if (typeof result.nextBefore !== 'string' || result.records.length === 0) break
            before = result.nextBefore
          }
          fullScanned.add(entry.id)
          lastSeen.set(entry.id, lastId)
        }
      }

      const readRowNode = (row: HostAny): HostAny => {
        let fiber: HostAny = null
        for (const key of Object.getOwnPropertyNames(row)) {
          if (key.startsWith('__reactFiber$')) { fiber = row[key]; break }
        }
        let node = fiber
        for (let depth = 0; node !== null && node !== undefined && depth < 16; depth += 1) {
          const props = node.memoizedProps
          const data = props !== null && typeof props === 'object' ? props.node : null
          if (data !== null && data !== undefined && typeof data === 'object'
            && typeof data.id === 'string' && typeof data.title === 'string' && typeof data.pinned === 'boolean') return data
          node = node.return
        }
        return null
      }

      const scanRows = () => {
        for (const row of document.querySelectorAll(ROW_SELECTOR)) {
          const data = readRowNode(row)
          if (data === null || data.pinned || data.blank || data.archived) continue
          if (TITLE_RE.test(data.title)) void pinSession(data.id)
        }
      }

      const tick = () => {
        if (disposed || !gateOn() || busy) return
        busy = true
        try { scanRows() } catch { /* 单行读取失败不影响置顶流程 */ }
        for (const id of Array.from(retryIds)) void pinSession(id)
        syncSchedule()
          .catch((error: HostAny) => {
            if (!failedLogged.has('__schedule__')) {
              failedLogged.add('__schedule__')
              console.info('[dsh-workbuddy-theme] 读取定时任务失败：', String((error && error.message) || error))
            }
          })
          .finally(() => { busy = false })
      }

      const onGateChange = () => { if (gateOn()) tick() }
      const observer = new MutationObserver(() => {
        if (disposed || !gateOn() || scanTimer !== null) return
        scanTimer = setTimeout(() => { scanTimer = null; tick() }, 250)
      })
      observer.observe(document.body, { childList: true, subtree: true })
      gateListeners.add(onGateChange)
      pollTimer = setInterval(tick, POLL_MS)
      tick()

      return () => {
        disposed = true
        observer.disconnect()
        if (pollTimer !== null) { clearInterval(pollTimer); pollTimer = null }
        if (scanTimer !== null) { clearTimeout(scanTimer); scanTimer = null }
        gateListeners.delete(onGateChange)
      }
    }
