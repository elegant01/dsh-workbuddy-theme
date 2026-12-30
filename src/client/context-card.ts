import { isEnabled, gateListeners } from './runtime.js'
import { contextCardEnabled } from './gates.js'
import { hostRemote } from './host.js'
import type { ReactNS, HostAny, AnyProps } from './host.js'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'

    /* ---------------- Composer dock 上下文卡片（WorkBuddy B2 形态） ----------------
     * 镜像 WorkBuddy 5.13.1 的「上下文用量」卡片：32×32 圆环触发器 + 280px 弹层
     * （大数字百分比 + 分段条 + 图例行），挂在 conversation.composer.dock（order 3），
     * 原生 ContextMeter 由 CSS 在 html[data-dsh-wb-context-card="on"] 下隐藏。
     * 数据用 DSH 实有口径：
     *  - useProjection('contextPressure') → 百分比 / 已用 / 窗口（provider 锚定）
     *  - useProjection('contextBreakdown') → 系统 / 工具（含 MCP）/ 对话 三段（启发式，标 ~）
     *  - MCP 与 Skills 没有独立 token 数，改成计数行
     *    （HOST_CTX.remote.mcpManager.watch / remote.skills.list，弹层开着才拉）。
     * 占用未知（还没跑过请求）或开关关掉时不渲染，与原生显隐口径一致。 */
    /** token 数的紧凑写法：<1000 原样、<1M 一位小数 K、其余 M。 */
    function wbCompact(n: number): string {
      if (n < 1000) return String(n)
      if (n < 1000000) return (n / 1000).toFixed(1) + 'K'
      return (n / 1000000).toFixed(1) + 'M'
    }

    /** contextPressure 投影 → {used, window, percent}；窗口或已用缺失（还没跑过请求）返回 null。 */
    function wbContextOccupancy(pressure: HostAny): { used: number; window: number; percent: number } | null {
      if (pressure === null || pressure === undefined) return null
      const projected = typeof pressure.projectedTokens === 'number' ? pressure.projectedTokens : 0
      const used = projected > 0 ? projected
        : (typeof pressure.pressureTokens === 'number' ? pressure.pressureTokens : null)
      const win = typeof pressure.contextWindow === 'number' ? pressure.contextWindow : null
      if (used === null || win === null || win <= 0) return null
      return { used, window: win, percent: Math.min(100, Math.max(0, Math.round(used / win * 100))) }
    }

    export function makeContextCard(React: ReactNS) {
      const CIRC = 2 * Math.PI * 7

      // 渲染期崩溃边界：rc.2 起条目崩一次即被宿主终身剔除（abdication），
      // 兜住只损失本卡片一次渲染，不丢整格。
      class CtxCardBoundary extends React.Component<AnyProps, { err: string | null }> {
        constructor(p: AnyProps) { super(p); this.state = { err: null } }
        static getDerivedStateFromError(err: HostAny) { return { err: String(err && err.message || err) } }
        override componentDidCatch(err: HostAny) { try { console.error('[dsh-workbuddy-theme] 上下文卡片渲染失败', err) } catch { /* 忽略 */ } }
        override render() { return this.state.err === null ? this.props.children : null }
      }

      function ringSvg(percent: number) {
        return React.createElement('svg', { width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': 'true' },
          React.createElement('circle', { cx: 8, cy: 8, r: 7, fill: 'none', className: 'dsh-wb-ctxcard-track', strokeWidth: 2 }),
          React.createElement('circle', {
            cx: 8, cy: 8, r: 7, fill: 'none', className: 'dsh-wb-ctxcard-progress', strokeWidth: 2,
            strokeLinecap: 'round',
            strokeDasharray: (CIRC * percent / 100).toFixed(2) + ' ' + CIRC.toFixed(2),
            transform: 'rotate(-90 8 8)',
          }),
        )
      }

      function WorkBuddyContextCardInner(props: AnyProps) {
        const useProjection = props && props.useProjection
        const sessionId = props && props.sessionId
        const useDocumentPortal = props && props.useDocumentPortal
        const remote = hostRemote()

        const pressure = typeof useProjection === 'function' ? useProjection('contextPressure') : undefined
        const breakdown = typeof useProjection === 'function' ? useProjection('contextBreakdown') : undefined
        const occ = wbContextOccupancy(pressure)
        // useDocumentPortal 必须和 useState/useEffect 一样无条件调用：
        // gate/occ 会随开关与投影更新变化，放在提前 return 之后会在
        // 重渲染时多出 hook，直接炸掉整个槽位入口。
        const Portal = typeof useDocumentPortal === 'function' ? useDocumentPortal() : null

        const [gate, setGate] = React.useState(() => isEnabled() && contextCardEnabled())
        const [open, setOpen] = React.useState(false)
        const [pos, setPos] = React.useState<{ left: number; bottom: number } | null>(null)
        const [mcpRows, setMcpRows] = React.useState<HostAny[] | null>(null)
        const [skillList, setSkillList] = React.useState<HostAny[] | null>(null)
        const triggerRef = React.useRef<HTMLDivElement | null>(null)
        const panelRef = React.useRef<HTMLDivElement | null>(null)

        // 开关走 gateListeners 广播（writeContextCard → notifyGate），即刻显隐。
        React.useEffect(() => {
          const fn = () => setGate(isEnabled() && contextCardEnabled())
          gateListeners.add(fn)
          return () => { gateListeners.delete(fn) }
        }, [])

        // 打开期间：定位（触发器正上方、右对齐）、外点关闭、Esc 关闭、拉 MCP/Skills。
        React.useEffect(() => {
          if (!open) return undefined
          const update = () => {
            const el = triggerRef.current
            if (el === null) return
            const rect = el.getBoundingClientRect()
            setPos({
              left: Math.max(12, Math.min(rect.right - 280, window.innerWidth - 292)),
              bottom: Math.max(8, window.innerHeight - rect.top + 8),
            })
          }
          const onPointer = (e: PointerEvent) => {
            const t = e.target as Node | null
            if (panelRef.current !== null && panelRef.current.contains(t)) return
            if (triggerRef.current !== null && triggerRef.current.contains(t)) return
            setOpen(false)
          }
          const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
          update()
          window.addEventListener('resize', update)
          document.addEventListener('pointerdown', onPointer, true)
          document.addEventListener('keydown', onKey)

          const ac = new AbortController()
          let disposed = false
          let stream: HostAny = null
          if (remote !== null) {
            ;(async () => {
              try {
                const res = await remote.skills.list({ sessionId }, ac.signal)
                if (disposed || !res) return
                if (res.ok) setSkillList(res.value && Array.isArray(res.value.skills) ? res.value.skills : [])
                else setSkillList([])
              } catch { if (!disposed) setSkillList([]) }
            })()
            ;(async () => {
              try {
                stream = remote.$stream({
                  name: 'WorkBuddyContextCard MCP',
                  open: (signal: AbortSignal) => remote.mcpManager.watch(signal),
                  ended: () => new Error('MCP watch stream ended'),
                })
                for await (const item of stream) {
                  if (disposed) break
                  if (item && item.value) {
                    setMcpRows(Array.isArray(item.value) ? item.value : [])
                    if (item.accept) item.accept()
                  }
                }
              } catch { /* 流失败即停，保留最后一次快照 */ }
            })()
          }

          return () => {
            disposed = true
            window.removeEventListener('resize', update)
            document.removeEventListener('pointerdown', onPointer, true)
            document.removeEventListener('keydown', onKey)
            try { if (stream && stream.dispose) stream.dispose() } catch { /* 忽略 */ }
            try { ac.abort() } catch { /* 忽略 */ }
          }
        }, [open, remote, sessionId])

        if (!gate || occ === null || Portal === null) return null

        const sys = breakdown && typeof breakdown.systemTokens === 'number' ? breakdown.systemTokens : null
        const tools = breakdown && typeof breakdown.toolsTokens === 'number' ? breakdown.toolsTokens : null
        const msg = breakdown && typeof breakdown.messageTokens === 'number' ? breakdown.messageTokens : null
        const rows = [
          { key: 'sp', label: '系统提示词', val: sys },
          { key: 'tools', label: '工具及子智能体（含 MCP）', val: tools },
          { key: 'conv', label: '对话消息', val: msg },
        ]
        const total = rows.reduce((a, r) => a + (r.val !== null && r.val > 0 ? r.val : 0), 0)
        const segs = total > 0
          ? rows.filter((r) => r.val !== null && r.val > 0).map((r) => ({ key: r.key, pct: r.val! / total * 100 }))
          : [{ key: 'rest', pct: 100 }]

        return React.createElement(React.Fragment, null,
          React.createElement('div', {
            ref: triggerRef,
            className: 'dsh-wb-ctxcard-trigger' + (open ? ' is-open' : ''),
            role: 'button',
            tabIndex: 0,
            'aria-expanded': open ? 'true' : 'false',
            'aria-label': '上下文已用 ' + occ.percent + '%',
            title: occ.percent + '% · ' + wbCompact(occ.used) + ' / ' + wbCompact(occ.window) + ' 上下文已用',
            onClick: () => setOpen(!open),
            onKeyDown: (e: ReactKeyboardEvent<HTMLDivElement>) => {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(!open) }
            },
          }, ringSvg(occ.percent),
            React.createElement('span', { className: 'dsh-wb-ctxcard-reading' }, occ.percent + '%'),
          ),
          open && pos !== null && React.createElement(Portal, null,
            React.createElement('div', {
              ref: panelRef,
              className: 'dsh-wb-ctxcard-pop',
              role: 'dialog',
              'aria-label': '上下文用量',
              style: { left: pos.left + 'px', bottom: pos.bottom + 'px' },
            },
              React.createElement('div', { className: 'dsh-wb-ctxcard-head' },
                React.createElement('span', { className: 'dsh-wb-ctxcard-title' }, '上下文用量'),
                React.createElement('button', {
                  type: 'button', className: 'dsh-wb-ctxcard-close', 'aria-label': '关闭',
                  onClick: () => setOpen(false),
                },
                  React.createElement('svg', { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' },
                    React.createElement('line', { x1: 4, y1: 4, x2: 12, y2: 12 }),
                    React.createElement('line', { x1: 12, y1: 4, x2: 4, y2: 12 }),
                  ),
                ),
              ),
              React.createElement('div', { className: 'dsh-wb-ctxcard-stats' },
                React.createElement('span', { className: 'dsh-wb-ctxcard-pc' }, occ.percent + '%'),
                React.createElement('span', { className: 'dsh-wb-ctxcard-used' },
                  React.createElement('span', null, '已使用'),
                  React.createElement('span', null, wbCompact(occ.used) + ' / ' + wbCompact(occ.window)),
                ),
              ),
              React.createElement('div', { className: 'dsh-wb-ctxcard-bartrack' },
                React.createElement('div', { className: 'dsh-wb-ctxcard-barfill', style: { width: occ.percent + '%' } },
                  segs.map((s) => React.createElement('i', { key: s.key, className: 'seg-' + s.key, style: { width: s.pct.toFixed(2) + '%' } })),
                ),
              ),
              React.createElement('div', { className: 'dsh-wb-ctxcard-legend' },
                rows.map((r) => React.createElement('div', { key: r.key, className: 'dsh-wb-ctxcard-lrow' },
                  React.createElement('span', { className: 'dsh-wb-ctxcard-dot seg-' + r.key, 'aria-hidden': 'true' }),
                  React.createElement('span', { className: 'dsh-wb-ctxcard-lname' }, r.label),
                  React.createElement('span', { className: 'dsh-wb-ctxcard-lval' }, r.val !== null ? '~' + wbCompact(r.val) + ' 个 token' : '—'),
                )),
                mcpRows !== null && React.createElement('div', { className: 'dsh-wb-ctxcard-lrow' },
                  React.createElement('span', { className: 'dsh-wb-ctxcard-ico', 'aria-hidden': 'true' },
                    React.createElement('svg', { width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' },
                      React.createElement('path', { d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' }),
                      React.createElement('path', { d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' }),
                    ),
                  ),
                  React.createElement('span', { className: 'dsh-wb-ctxcard-lname' }, '连接器及MCP'),
                  React.createElement('span', { className: 'dsh-wb-ctxcard-lval' },
                    mcpRows.length === 0 ? '未配置' : (() => {
                      const connected = mcpRows.filter((r) => r && r.status && r.status.state === 'connected')
                      const toolsCount = connected.reduce((a, r) => a + (r.status && typeof r.status.toolCount === 'number' ? r.status.toolCount : 0), 0)
                      return connected.length + '/' + mcpRows.length + ' 已连接 · ' + toolsCount + ' 工具'
                    })(),
                  ),
                ),
                skillList !== null && React.createElement('div', { className: 'dsh-wb-ctxcard-lrow' },
                  React.createElement('span', { className: 'dsh-wb-ctxcard-ico', 'aria-hidden': 'true' },
                    React.createElement('svg', { width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' },
                      React.createElement('path', { d: 'm12 3 9 5-9 5-9-5 9-5Z' }),
                      React.createElement('path', { d: 'm3 13 9 5 9-5' }),
                    ),
                  ),
                  React.createElement('span', { className: 'dsh-wb-ctxcard-lname' }, '技能'),
                  React.createElement('span', { className: 'dsh-wb-ctxcard-lval' },
                    skillList.length === 0
                      ? '无'
                      : skillList.length + ' 个（模型可调用 ' + skillList.filter((s) => s && s.modelInvocable).length + '）',
                  ),
                ),
              ),
            ),
          ),
        )
      }

      return function WorkBuddyContextCard(props: AnyProps) {
        return React.createElement(CtxCardBoundary, null, React.createElement(WorkBuddyContextCardInner, props))
      }
    }
