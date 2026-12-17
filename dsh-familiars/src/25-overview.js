    /** 用量概览（热力图 + 游戏）：默认开；pets 总开关关闭时一并撤掉。
     *  入口挂在输入框工具行，开关与总开关变化通过 gateListeners 通知组件重判。 */
    const OV_KEY = 'dsh-workbuddy-theme:overview'
    const gateListeners = new Set()
    function notifyGate() {
      for (const fn of gateListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
    function overviewEnabled() {
      try { return localStorage.getItem(OV_KEY) !== '0' } catch { return true }
    }
    function writeOverview(on) {
      try { localStorage.setItem(OV_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyOverviewGate()
      notifyGate()
    }
    function applyOverviewGate() {
      document.documentElement.setAttribute('data-dsh-wb-overview', petsEnabled() && overviewEnabled() ? 'on' : 'off')
    }

    function makeOverviewEntry(React) {
      const h = React.createElement
      const COLS = 53
      const ROWS = 7
      const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      const MONTH = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
      const OV_FETCH = '/dsh-familiars/usage/heatmap'
      const WEEK_FETCH = '/dsh-familiars/usage/weekly'
      const BEST_KEY = 'dsh-workbuddy-theme:snake-best'
      const TETRIS_BEST_KEY = 'dsh-workbuddy-theme:tetris-best'
      // 横向俄罗斯方块：方块从左往右落，整列（7 格）填满即消列。
      const TET_SHAPES = [
        [[0, 0], [0, 1], [0, 2], [0, 3]], // I
        [[0, 0], [0, 1], [1, 0], [1, 1]], // O
        [[0, 1], [1, 0], [1, 1], [1, 2]], // T
        [[0, 0], [1, 0], [1, 1], [1, 2]], // J
        [[0, 2], [1, 0], [1, 1], [1, 2]], // L
        [[0, 1], [0, 2], [1, 0], [1, 1]], // S
        [[0, 0], [0, 1], [1, 1], [1, 2]], // Z
      ]
      const tetSigOf = (cells) => {
        const mr = Math.min(...cells.map((p) => p[0]))
        const mc = Math.min(...cells.map((p) => p[1]))
        return JSON.stringify(cells.map(([r, c]) => [r - mr, c - mc]).sort((a, b) => a[0] - b[0] || a[1] - b[1]))
      }
      const TET_ROTATIONS = TET_SHAPES.map((base) => {
        const rots = [base]
        for (let k = 1; k < 4; k++) {
          const prev = rots[k - 1]
          const maxR = Math.max(...prev.map((p) => p[0]))
          const next = prev.map(([r, c]) => [c, maxR - r])
          if (rots.some((x) => tetSigOf(x) === tetSigOf(next))) break
          rots.push(next)
        }
        return rots
      })
      const APPLE_SVG = '<svg viewBox="0 0 9 9" aria-hidden="true">'
        + '<rect x="3.9" y="0" width="1" height="2.2" fill="#7a5340"/>'
        + '<rect x="4.9" y="1" width="2.2" height="1.1" rx=".4" fill="#31a354"/>'
        + '<rect x="2" y="2.4" width="5" height="5.6" rx="1.3" fill="#e5484d"/>'
        + '<rect x="2.4" y="3" width="1.2" height="1.2" rx=".5" fill="#fff" opacity=".38"/>'
        + '<rect x="6.1" y="4" width="1" height="2.4" rx=".5" fill="#b4232a" opacity=".45"/>'
        + '</svg>'
      const BACK_SVG = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', { d: 'm9.5 3.5-4.5 4.5 4.5 4.5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }))
      const SOUND_ON = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', { d: 'M3 6.2v3.6h2.2L8.6 12V4L5.2 6.2H3Z', fill: 'currentColor' }),
        h('path', { d: 'M10.4 5.6a3.4 3.4 0 0 1 0 4.8M11.9 4.2a5.2 5.2 0 0 1 0 7.6', fill: 'none', stroke: 'currentColor', strokeWidth: 1.1, strokeLinecap: 'round' }))
      const SOUND_OFF = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', { d: 'M3 6.2v3.6h2.2L8.6 12V4L5.2 6.2H3Z', fill: 'currentColor' }),
        h('path', { d: 'm10.4 6.4 3 3.2M13.4 6.4l-3 3.2', stroke: 'currentColor', strokeWidth: 1.1, strokeLinecap: 'round' }))
      const CLOSE_SVG = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', { d: 'm4 4 8 8M12 4l-8 8', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }))

      /* 彩蛋收集册：已触发点亮（名称 + 首次时间），未触发只给问号不暴露条件；
         底部总开关与二次确认的重置；数据由 31-eggs 引擎提供，触发后
         notifyGate 广播让本组件重渲染。 */
      function EggCollectionView() {
        const [confirmReset, setConfirmReset] = React.useState(false)
        const info = eggCollectionInfo()
        const fmt = (ts) => {
          const d = new Date(ts)
          return `${d.getMonth() + 1}-${d.getDate()}`
        }
        return h('div', { className: 'dsh-wb-ov-eggs' },
          h('div', { className: 'dsh-wb-ov-eggs-head' },
            h('span', { className: 'dsh-wb-ov-eggs-count' }, `已收集 ${info.litCount}/${info.total}`),
            h('span', { className: 'dsh-wb-ov-eggs-rating' }, info.rating),
            h('div', { className: 'dsh-wb-ov-eggs-bar' },
              h('span', { style: { width: `${Math.round((info.litCount / info.total) * 100)}%` } }))),
          h('div', { className: 'dsh-wb-ov-eggs-grid' },
            info.cells.map((cell) => h('div', {
              key: cell.id,
              className: 'dsh-wb-ov-egg' + (cell.lit ? ' lit' : '') + (cell.id === 'E12' ? ' e12' : ''),
            },
              h('span', { className: 'dsh-wb-ov-egg-name' }, cell.lit ? cell.name : '？'),
              cell.lit && cell.firstAt > 0 ? h('span', { className: 'dsh-wb-ov-egg-date' }, fmt(cell.firstAt)) : null,
              cell.sub !== '' ? h('span', { className: 'dsh-wb-ov-egg-sub' }, cell.sub) : null,
              cell.badge ? h('span', { className: 'dsh-wb-ov-egg-badge' }, '30 天徽章') : null))),
          h('div', { className: 'dsh-wb-ov-eggs-foot' },
            h('button', {
              type: 'button',
              className: 'dsh-wb-ov-eggs-reset' + (confirmReset ? ' confirm' : ''),
              onClick: () => {
                if (confirmReset) {
                  eggResetProgress()
                  setConfirmReset(false)
                } else {
                  setConfirmReset(true)
                }
              },
            }, confirmReset ? '确认重置？' : '重置收集')))
      }

      const pad2 = (n) => String(n).padStart(2, '0')
      const dateKeyOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
      const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
      /* 单位口径：宿主对话末尾用量卡同款 K/M 短单位，按他要求加 B 档；
         不展示千分位原值（太长，2026-12-04）。 */
      const fmtNum = (n) => {
        const scaled = (c) => (c >= 100 ? String(Math.round(c)) : String(Math.round(c * 10) / 10))
        if (n < 1000) return String(n)
        if (n < 1e6) return scaled(n / 1e3) + 'K'
        if (n < 1e9) return scaled(n / 1e6) + 'M'
        return scaled(n / 1e9) + 'B'
      }
      function quantiles(values, ps) {
        const v = values.filter((n) => n > 0).sort((a, b) => a - b)
        if (v.length === 0) return ps.map(() => 0)
        return ps.map((p) => v[Math.min(v.length - 1, Math.floor(v.length * p))])
      }
      function buildCells(payload) {
        const byDate = new Map((payload?.days ?? []).map((d) => [d.d, d]))
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const end = new Date(today)
        end.setDate(end.getDate() + (6 - end.getDay()))
        const start = new Date(end)
        start.setDate(start.getDate() - 370)
        const cells = []
        for (let i = 0; i < 371; i++) {
          const date = new Date(start)
          date.setDate(start.getDate() + i)
          const key = dateKeyOf(date)
          cells.push({ date, key, rec: byDate.get(key), future: date > today, row: i % ROWS, col: Math.floor(i / ROWS) })
        }
        return cells
      }
      const tokenLevelOf = (t, th) => {
        if (!t) return 0
        let l = 1
        for (let i = 0; i < th.length; i++) if (t >= th[i]) l = i + 2
        return Math.min(5, l)
      }
      const sessionLevelOf = (s) => (s > 0 ? Math.min(5, s) : 0)
      const readBest = (key) => {
        try {
          const n = Number(localStorage.getItem(key))
          return Number.isSafeInteger(n) && n >= 0 ? n : 0
        } catch { return 0 }
      }
      const writeBest = (key, n) => {
        try { localStorage.setItem(key, String(n)) } catch { /* 隐私模式写不了，忽略 */ }
      }

      function WbOverviewInner(props) {
        const [, force] = React.useReducer((x) => x + 1, 0)
        const [phase, setPhase] = React.useState('loading')
        const [payload, setPayload] = React.useState(null)
        const [weekly, setWeekly] = React.useState(null)
        const [view, setView] = React.useState('tokens')
        const [tip, setTip] = React.useState(null)
        const [inv, setInv] = React.useState(null)
        const [eggHints, setEggHints] = React.useState([])
        const cardRef = React.useRef(null)
        const bodyRef = React.useRef(null)
        const audioRef = React.useRef(null)
        const game = React.useRef({
          active: false, paused: false, over: false, type: 'snake',
          snake: [], dir: { r: 0, c: -1 }, nextDir: null,
          food: null, score: 0, best: 0,
          timer: 0, speed: 150, bonusEaten: new Set(), sound: false,
          tset: null, piece: null,
          // 彩蛋口径：单局单次消列最大值（E04）、开局历史最高分（E06）。
          maxClear: 0, priorBest: 0,
        }).current

        React.useEffect(() => {
          const fn = () => force()
          gateListeners.add(fn)
          return () => {
            gateListeners.delete(fn)
            clearTimeout(game.timer)
          }
        }, [game])

        const open = props.open === true
        React.useEffect(() => {
          if (!open) return
          let cancelled = false
          setPhase('loading')
          fetch(OV_FETCH, { headers: { 'x-dsh-workbuddy': 'dsh' }, signal: AbortSignal.timeout(60000) })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
            .then((json) => { if (!cancelled) { setPayload(json); setPhase('ready') } })
            .catch(() => { if (!cancelled) setPhase('error') })
          // 自然周对比独立取数：失败只藏那一节，不拖垮热力图
          setWeekly(null)
          fetch(WEEK_FETCH, { headers: { 'x-dsh-workbuddy': 'dsh' }, signal: AbortSignal.timeout(60000) })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
            .then((json) => { if (!cancelled) setWeekly(json) })
            .catch(() => { if (!cancelled) setWeekly('err') })
          return () => { cancelled = true }
        }, [open])

        // 弹层收起时游戏跟着停：外面点一下不该让蛇在看不见的地方继续跑。
        React.useEffect(() => {
          if (open) return
          stopTimer()
          if (game.active) {
            Object.assign(game, { active: false, paused: false, over: false, food: null, piece: null })
            force()
          }
        }, [open])

        const cells = React.useMemo(() => buildCells(payload), [payload])
        const tokTh = React.useMemo(() => quantiles(cells.map((c) => (c.future ? 0 : (c.rec ? c.rec.f : 0))), [.18, .36, .55, .75, .9]), [cells])
        const appleIndex = React.useMemo(() => {
          // 苹果放在热力图的空白处：挑 8 邻域空白最多的格子，而不是最近的空格
          // （最近空格总在右上角边缘，挤成一团）；并列取更靠后的一天。
          const blank = (i) => {
            const c = cells[i]
            return !c.future && !(c.rec && c.rec.t > 0)
          }
          let best = -1
          let bestScore = -1
          for (let i = 0; i < cells.length; i++) {
            if (!blank(i)) continue
            const col = Math.floor(i / ROWS)
            const row = i % ROWS
            let score = 0
            for (let dc = -1; dc <= 1; dc++) {
              for (let dr = -1; dr <= 1; dr++) {
                if (dc === 0 && dr === 0) continue
                const nc = col + dc
                const nr = row + dr
                if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue
                if (blank(nc * ROWS + nr)) score += 1
              }
            }
            if (score > bestScore || (score === bestScore && best >= 0 && i > best)) {
              best = i
              bestScore = score
            }
          }
          return best
        }, [cells])

        const levelOf = (c) => {
          if (c.future || !c.rec) return 0
          return view === 'sessions' ? sessionLevelOf(c.rec.s) : tokenLevelOf(c.rec.t, tokTh)
        }

        const popupPos = (i) => {
          const body = bodyRef.current
          const cellEl = body === null ? null : body.querySelector(`[data-i="${i}"]`)
          if (body === null || cellEl === null) return null
          const br = body.getBoundingClientRect()
          const cr = cellEl.getBoundingClientRect()
          return { i, x: cr.left - br.left + cr.width / 2, y: cr.top - br.top - 8 }
        }
        const showTip = (i) => {
          const pos = popupPos(i)
          if (pos !== null) setTip(pos)
          setInv(null)
        }
        const showInv = () => {
          const pos = appleIndex < 0 ? null : popupPos(appleIndex)
          if (pos !== null) setInv(pos)
          setTip(null)
        }
        const hidePopups = () => { setTip(null); setInv(null) }
        const clampX = (x, halfWidth) => {
          const bw = bodyRef.current === null ? 720 : bodyRef.current.clientWidth
          return Math.max(halfWidth, Math.min(bw - halfWidth, x))
        }

        const stopTimer = () => { clearTimeout(game.timer); game.timer = 0 }
        const beep = (freq) => {
          if (!game.sound) return
          try {
            audioRef.current = audioRef.current ?? new (window.AudioContext || window.webkitAudioContext)()
            const ctx = audioRef.current
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.type = 'sine'
            osc.frequency.value = freq
            gain.gain.value = 0.03
            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.start()
            osc.stop(ctx.currentTime + 0.09)
          } catch { /* 忽略 */ }
        }
        const placeFood = () => {
          for (let tries = 0; tries < 371; tries++) {
            const r = Math.floor(Math.random() * ROWS)
            const c = Math.floor(Math.random() * COLS)
            if (!game.snake.some((s) => s.r === r && s.c === c)) {
              game.food = { r, c }
              return
            }
          }
        }
        const endGame = (cause) => {
          stopTimer()
          game.over = true
          if (game.score > game.best) {
            game.best = game.score
            writeBest(game.type === 'tetris' ? TETRIS_BEST_KEY : BEST_KEY, game.best)
          }
          beep(220)
          // 彩蛋判定：cause 为 self/wall/stack；提示文案挂到结束浮层。
          setEggHints(eggsOnGameEnd({
            type: game.type, score: game.score, cause: cause ?? 'over',
            maxClear: game.maxClear ?? 0, priorBest: game.priorBest ?? 0,
          }))
          force()
        }
        const bestKeyOf = () => (game.type === 'tetris' ? TETRIS_BEST_KEY : BEST_KEY)
        const tetBlocked = (shape, r0, c0) => shape.some(([dr, dc]) => {
          const rr = r0 + dr
          const cc = c0 + dc
          // 右边界必须挡住（cc >= COLS）：漏了的话方块会一路右移出热力图，
          // 既渲染不到也永不落定，游戏假死（2026-12-15 修复）。
          return rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS || game.tset.has(cc * ROWS + rr)
        })
        const tetSpawn = () => {
          const rots = TET_ROTATIONS[Math.floor(Math.random() * TET_ROTATIONS.length)]
          const rot = Math.floor(Math.random() * rots.length)
          const shape = rots[rot]
          const h = Math.max(...shape.map((p) => p[0])) + 1
          const r0 = Math.max(0, Math.min(ROWS - h, Math.floor((ROWS - h) / 2)))
          const c0 = 0
          if (tetBlocked(shape, r0, c0)) { endGame('stack'); return }
          game.piece = { rots, rot, r: r0, c: c0 }
        }
        const tetLock = () => {
          const { rots, rot, r, c } = game.piece
          for (const [dr, dc] of rots[rot]) game.tset.add((c + dc) * ROWS + (r + dr))
          game.piece = null
          // 满列先一次性判定、再统一清除并做右落重力：老实现逐列边清边移，
          // 相邻两列同时满时，左列会被移进刚清掉的位置而不再复查，整列漏消
          // 永久卡在棋盘上（2026-12-15 修复）。
          const fullCols = []
          for (let col = 0; col < COLS; col++) {
            let full = true
            for (let row = 0; row < ROWS; row++) {
              if (!game.tset.has(col * ROWS + row)) { full = false; break }
            }
            if (full) fullCols.push(col)
          }
          if (fullCols.length === 0) return
          const clearedSet = new Set(fullCols)
          const next = new Set()
          const nextHeat = new Map()
          for (const idx of game.tset) {
            const col = Math.floor(idx / ROWS)
            const row = idx % ROWS
            if (clearedSet.has(col)) {
              // 热度方块加分：每局每块只记一次，按开局日期格（origin）记账，
              // 方块被重力移位后不重置。
              const origin = game.hset.get(idx)
              if (origin !== undefined && !game.bonusEaten.has(origin)) {
                const rec = cells[origin].rec
                if (rec !== undefined && rec.r > 0) {
                  game.bonusEaten.add(origin)
                  game.score += 2 + Math.min(5, rec.s || 1)
                }
              }
              continue
            }
            // 右落重力：每格右移的量 = 它右侧被清掉的列数。
            let shift = 0
            for (const cc of fullCols) if (cc > col) shift++
            const to = (col + shift) * ROWS + row
            next.add(to)
            if (game.hset.has(idx)) nextHeat.set(to, game.hset.get(idx))
          }
          game.tset = next
          game.hset = nextHeat
          const cleared = fullCols.length
          game.maxClear = Math.max(game.maxClear ?? 0, cleared)
          game.score += cleared * 10
          game.speed = Math.max(85, game.speed - 2 * cleared)
          beep(660)
        }
        const tetTick = () => {
          if (!game.active || game.paused || game.over || game.type !== 'tetris') return
          const p = game.piece
          if (p !== null && !tetBlocked(p.rots[p.rot], p.r, p.c + 1)) p.c += 1
          else tetLock()
          if (!game.over && game.piece === null) tetSpawn()
          if (!game.over) game.timer = setTimeout(tetTick, game.speed)
          force()
        }
        const tetMoveRow = (dr) => {
          const p = game.piece
          if (p !== null && !tetBlocked(p.rots[p.rot], p.r + dr, p.c)) { p.r += dr; force() }
        }
        const tetRotate = () => {
          const p = game.piece
          if (p === null) return
          const rot = (p.rot + 1) % p.rots.length
          for (const kick of [0, -1, 1]) {
            if (!tetBlocked(p.rots[rot], p.r, p.c + kick)) {
              p.rot = rot
              p.c += kick
              force()
              return
            }
          }
        }
        const tetSoftDrop = () => {
          const p = game.piece
          if (p !== null && !tetBlocked(p.rots[p.rot], p.r, p.c + 1)) { p.c += 1; force() }
        }
        const tick = () => {
          if (!game.active || game.paused || game.over) return
          const dir = game.nextDir || game.dir
          game.dir = dir
          game.nextDir = null
          const head = game.snake[0]
          const nr = head.r + dir.r
          const nc = head.c + dir.c
          const hitsWall = nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS
          const hitsSelf = game.snake.some((s, i) => i < game.snake.length - 1 && s.r === nr && s.c === nc)
          if (hitsWall || hitsSelf) { endGame(hitsSelf ? 'self' : 'wall'); return }
          const ate = game.food !== null && nr === game.food.r && nc === game.food.c
          game.snake.unshift({ r: nr, c: nc })
          if (!ate) game.snake.pop()
          const idx = nc * ROWS + nr
          const rec = cells[idx].rec
          if (rec !== undefined && rec.r > 0 && !game.bonusEaten.has(idx)) {
            game.bonusEaten.add(idx)
            game.score += 2 + Math.min(5, rec.s || 1)
          }
          if (ate) {
            game.score += 10
            placeFood()
            game.speed = Math.max(85, game.speed - 3)
            beep(660)
          }
          game.timer = setTimeout(tick, game.speed)
          force()
        }
        const startGame = (type) => {
          if (type !== 'tetris') type = 'snake'
          stopTimer()
          Object.assign(game, {
            active: true, paused: false, over: false, type,
            snake: [], dir: { r: 0, c: -1 }, nextDir: null, food: null,
            score: 0, speed: type === 'snake' ? 150 : 220, bonusEaten: new Set(),
            tset: type === 'tetris' ? new Set() : null, piece: null,
            hset: type === 'tetris' ? new Map() : null,
            maxClear: 0,
          })
          game.best = readBest(bestKeyOf())
          // 历史最高分快照：E06「新纪录」只认开局前就存在的纪录。
          game.priorBest = game.best
          setEggHints([])
          if (type === 'snake') {
            game.snake = [{ r: 3, c: 48 }, { r: 3, c: 49 }, { r: 3, c: 50 }]
            placeFood()
          } else {
            // 热度格即方块：最近 21 天（右端 3 列）当日活跃的格子开局预填成
            // 实体方块，消掉所在列吃热度分。不设窗口的话活跃用户棋盘开局
            // 就是六成满、出生点直接被卡死，所以只取最近三周（12-15 定案）。
            // 更早的热度格不进 tetris——虚格高亮被方块穿过等于没有。
            for (let i = cells.length - 1; i >= 0; i--) {
              const c = cells[i]
              if (c.col < COLS - 3) break
              if (c.future || c.rec === undefined || !(c.rec.r > 0)) continue
              const idx = c.col * ROWS + c.row
              game.tset.add(idx)
              game.hset.set(idx, idx)
            }
            tetSpawn()
          }
          if (!game.over) game.timer = setTimeout(type === 'snake' ? tick : tetTick, game.speed)
          hidePopups()
          force()
          if (cardRef.current !== null) cardRef.current.focus()
        }
        const exitGame = () => {
          stopTimer()
          Object.assign(game, { active: false, paused: false, over: false, food: null })
          force()
        }
        const togglePause = () => {
          if (!game.active || game.over) return
          game.paused = !game.paused
          if (game.paused) stopTimer()
          else game.timer = setTimeout(game.type === 'tetris' ? tetTick : tick, game.speed)
          force()
        }
        /* 弹层右上角 × 只负责关弹层（他 12-04 点名：既然是弹出的，× 不该写总开关）。 */
        const closeOverview = () => {
          stopTimer()
          props.onClose?.()
        }

        React.useEffect(() => {
          const DIRS = {
            ArrowUp: { r: -1, c: 0 }, ArrowDown: { r: 1, c: 0 },
            ArrowLeft: { r: 0, c: -1 }, ArrowRight: { r: 0, c: 1 },
            w: { r: -1, c: 0 }, s: { r: 1, c: 0 }, a: { r: 0, c: -1 }, d: { r: 0, c: 1 },
          }
          const onKey = (e) => {
            const tag = (e.target.tagName || '').toLowerCase()
            if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return
            if (e.key === 'Escape' && !game.active) { e.preventDefault(); props.onClose?.(); return }
            if (game.active) {
              if (e.key === 'Escape') { exitGame(); return }
              if (e.key === ' ') { e.preventDefault(); togglePause(); return }
              if (game.paused || game.over) {
                if (e.key === 'Enter') { e.preventDefault(); startGame(game.type) }
                return
              }
              if (game.type === 'tetris') {
                const k = e.key === 'ArrowUp' || e.key === 'w' ? 'up'
                  : e.key === 'ArrowDown' || e.key === 's' ? 'down'
                  : e.key === 'ArrowLeft' || e.key === 'a' ? 'rot'
                  : e.key === 'ArrowRight' || e.key === 'd' ? 'soft' : null
                if (k === 'up') { e.preventDefault(); tetMoveRow(-1) }
                else if (k === 'down') { e.preventDefault(); tetMoveRow(1) }
                else if (k === 'rot') { e.preventDefault(); tetRotate() }
                else if (k === 'soft') { e.preventDefault(); tetSoftDrop() }
                return
              }
              const k = DIRS[e.key] || DIRS[String(e.key).toLowerCase()]
              if (k !== undefined) {
                e.preventDefault()
                const opposite = game.dir.r + k.r === 0 && game.dir.c + k.c === 0
                if (!opposite) game.nextDir = k
              }
              return
            }
            if (e.key === 'Enter' && inv !== null) {
              e.preventDefault()
              startGame('snake')
            }
          }
          if (!props.open) return undefined
          window.addEventListener('keydown', onKey)
          return () => window.removeEventListener('keydown', onKey)
        }, [inv, props.open])

        if (!petsEnabled() || !overviewEnabled()) return null

        const todayDate = new Date()
        todayDate.setHours(0, 0, 0, 0)

        const metaText = payload === null
          ? (phase === 'error' ? '用量数据不可用' : '读取用量…')
          : ''

        /* 概览数据行：K/V 两行式（键在上、值在下），值全部走 K/M/B 短单位，
           不展示千分位原值——原值太长，他嫌丑（2026-12-04）。
           内容跟 tab 走（他 12-04 定案：顶部的内容装进 tab）：Tokens 页给
           消耗/缓存命中，会话页给活跃天数/连续。 */
        const kv = (k, v) => h('div', { className: 'dsh-wb-ov-kv' },
          h('span', { className: 'dsh-wb-ov-kv-l' }, k),
          h('span', { className: 'dsh-wb-ov-kv-v' }, v))
        const statsBlock = payload === null
          ? h('div', { className: 'dsh-wb-ov-stats' }, h('span', { className: 'dsh-wb-ov-kv-l' }, metaText))
          : view === 'tokens'
            ? h('div', { className: 'dsh-wb-ov-stats' },
              kv('近一年 Tokens', h('span', null, fmtNum(payload.fresh), h('small', null, 'tok'))),
              kv('缓存命中', h('span', null, fmtNum(Math.max(0, payload.total - payload.fresh)), h('small', null, 'tok'))),
              kv('彩蛋', `${eggCollectionInfo().litCount}/${eggCollectionInfo().total} · ${eggCollectionInfo().rating}`))
            : h('div', { className: 'dsh-wb-ov-stats' },
              kv('活跃天数', `${payload.activeDays} 天`),
              kv('连续', `${payload.streak} 天`))

        /* 自然周对比：本周一至今 vs 上周同时段，按会话日志实际记录；
           Tokens 页比 token、会话页比会话数（按当天活跃会话去重），同一位置切换不跳版；
           上周同时段一条记录都没有就只说实话，不画假趋势。 */
        const WEEKDAYS_CN = ['一', '二', '三', '四', '五', '六', '日']
        const weeklyBlock = (view === 'tokens' || view === 'sessions') && weekly !== null && weekly !== 'err' && typeof weekly === 'object'
          ? (() => {
              const cur = weekly.current
              const prev = weekly.previous
              const isTokens = view === 'tokens'
              const metric = isTokens ? 't' : 's'
              const unit = isTokens ? 'tok' : '个会话'
              const fmt = isTokens ? fmtNum : (v) => String(v)
              const maxV = Math.max(1, ...cur.days.map((d) => d[metric]), ...prev.days.map((d) => d[metric]))
              const curSum = cur[metric] ?? 0
              const prevSum = prev[metric] ?? 0
              const prevHas = prevSum > 0
              const delta = prevHas ? Math.round(((curSum - prevSum) / prevSum) * 100) : null
              return h('div', { className: 'dsh-wb-ov-week' },
                h('div', { className: 'dsh-wb-ov-week-head' },
                  h('span', { className: 'dsh-wb-ov-week-title' }, '本周（周一至今）'),
                  h('span', { className: 'dsh-wb-ov-week-val' }, fmt(curSum), h('small', null, unit)),
                  delta !== null
                    ? h('span', { className: 'dsh-wb-ov-week-delta ' + (delta >= 0 ? 'up' : 'down') }, (delta >= 0 ? '↑ ' : '↓ ') + String(Math.abs(delta)) + '%')
                    : null),
                h('div', { className: 'dsh-wb-ov-week-sub' }, prevHas ? `上周同时段 ${fmt(prevSum)} ${unit}` : '上周同时段无记录'),
                h('div', { className: 'dsh-wb-ov-week-bars' },
                  cur.days.map((d, i) => {
                    const pd = prev.days[i]
                    const curH = Math.round(((d[metric] ?? 0) / maxV) * 26)
                    const prevH = pd === undefined ? 0 : Math.round(((pd[metric] ?? 0) / maxV) * 26)
                    return h('div', {
                      key: d.d,
                      className: 'dsh-wb-ov-week-col',
                      title: `${d.d} 本周 ${fmt(d[metric] ?? 0)} ${unit} · 上周同期 ${fmt(pd === undefined ? 0 : (pd[metric] ?? 0))} ${unit}`,
                    },
                      h('div', { className: 'dsh-wb-ov-week-pair' },
                        prevHas ? h('span', { className: 'dsh-wb-ov-week-bar prev', style: { height: prevH + 'px' } }) : null,
                        h('span', { className: 'dsh-wb-ov-week-bar cur', style: { height: curH + 'px' } })),
                      h('span', { className: 'dsh-wb-ov-week-day' }, WEEKDAYS_CN[i]))
                  })))
            })()
          : null

        const months = []
        let lastMonth = -1
        const year = todayDate.getFullYear()
        /* 按天扫：月份标在当月第一天所在列（列首格可能还是上月，比如 12 月
           落在 11-29 开头的那列——按列首扫会漏掉 12 月）。 */
        for (let i = 0; i < cells.length; i++) {
          const d = cells[i].date
          if (d.getFullYear() !== year) continue
          if (d.getMonth() !== lastMonth) {
            lastMonth = d.getMonth()
            months.push({ col: Math.floor(i / ROWS), m: d.getMonth() })
          }
        }

        const cellClass = (i) => {
          const c = cells[i]
          const base = 'dsh-wb-ov-cell'
          if (game.active) {
            if (game.type === 'tetris') {
              const idx = c.col * ROWS + c.row
              const p = game.piece
              if (p !== null && p.rots[p.rot].some(([dr, dc]) => p.r + dr === c.row && p.c + dc === c.col)) return base + ' tactive'
              if (game.tset !== null && game.tset.has(idx)) {
                // 热度格=实体方块：方块色打底（seg），亮边标记它带着热度分。
                // tetris 里没有虚格热度高亮——穿过去等于没有（12-15 定案）。
                return base + (game.hset !== null && game.hset.has(idx) ? ' seg bseg' : ' seg')
              }
              return base
            }
            const seg = game.snake.findIndex((s) => s.r === c.row && s.c === c.col)
            if (seg === 0) return base + ' head'
            if (seg === game.snake.length - 1 && seg > 0) return base + ' tail'
            if (seg > 0) return base + ' seg'
            if (game.food !== null && game.food.r === c.row && game.food.c === c.col) return base + ' food'
            if (!c.future && c.rec !== undefined && c.rec.r > 0) return base + (game.bonusEaten.has(i) ? ' eaten' : ' bonus')
            return base
          }
          const lv = levelOf(c)
          return base + (lv ? ' lvl' + lv : '') + (c.future ? ' future' : '') + (sameDay(c.date, todayDate) ? ' today' : '')
        }

        const tipRec = tip !== null ? (cells[tip.i].rec ?? { t: 0, f: 0, r: 0, s: 0 }) : null
        const tipDate = tip !== null ? cells[tip.i].date : null

        return h('div', {
          ref: (el) => { cardRef.current = el; if (props.popRef) props.popRef.current = el },
          className: 'dsh-wb-ov' + (game.active ? ' game' : '') + (view === 'eggs' ? ' eggs' : '')
            + (weekly !== null && weekly !== 'err' && typeof weekly === 'object' ? ' has-week' : ''),
          tabIndex: 0,
          'aria-label': '新会话概览：Tokens 热力图与像素小游戏',
          onClick: (e) => e.stopPropagation(),
          onPointerDown: (e) => e.stopPropagation(),
          onMouseDown: (e) => e.stopPropagation(),
        },
          game.active ? h('div', { className: 'dsh-wb-ov-gameframe', 'aria-hidden': true }) : null,
          h('div', { className: 'dsh-wb-ov-gamehead' },
            h('button', { type: 'button', className: 'dsh-wb-ov-gameback', onClick: exitGame }, BACK_SVG, '返回热力图'),
            h('div', { className: 'dsh-wb-ov-gswitch', role: 'group', 'aria-label': '切换小游戏' },
              h('button', { type: 'button', className: 'dsh-wb-ov-gopt' + (game.type !== 'tetris' ? ' on' : ''), onClick: () => { if (game.type === 'tetris') startGame('snake') } }, '贪吃蛇'),
              h('button', { type: 'button', className: 'dsh-wb-ov-gopt' + (game.type === 'tetris' ? ' on' : ''), onClick: () => { if (game.type !== 'tetris') startGame('tetris') } }, '俄罗斯方块')),
            h('div', { className: 'dsh-wb-ov-gamefill' }),
            h('span', { className: 'dsh-wb-ov-score' }, '得分 ', h('b', null, String(game.score))),
            h('span', { className: 'dsh-wb-ov-score' }, '最高 ', h('b', null, String(Math.max(game.best, game.score)))),
            h('button', {
              type: 'button',
              className: 'dsh-wb-ov-sound',
              'aria-label': game.sound ? '关闭游戏声音' : '打开游戏声音',
              onClick: () => { game.sound = !game.sound; force() },
            }, game.sound ? SOUND_ON : SOUND_OFF),
            h('button', { type: 'button', className: 'dsh-wb-ov-close', 'aria-label': '关闭概览', onClick: closeOverview }, CLOSE_SVG)),
          h('div', { className: 'dsh-wb-ov-head' },
            h('div', { className: 'dsh-wb-ov-tabs', role: 'group', 'aria-label': '切换会话与 Tokens 热力图' },
              h('button', { type: 'button', className: 'dsh-wb-ov-tab' + (view === 'sessions' ? ' on' : ''), onClick: () => { setView('sessions'); hidePopups() } }, '会话'),
              h('button', { type: 'button', className: 'dsh-wb-ov-tab' + (view === 'tokens' ? ' on' : ''), onClick: () => { setView('tokens'); hidePopups() } }, 'Tokens'),
              h('button', { type: 'button', className: 'dsh-wb-ov-tab' + (view === 'eggs' ? ' on' : ''), onClick: () => { setView('eggs'); hidePopups() } }, '彩蛋')),
            h('button', { type: 'button', className: 'dsh-wb-ov-close', 'aria-label': '关闭概览', onClick: closeOverview }, CLOSE_SVG)),
          statsBlock,
          game.active ? null : weeklyBlock,
          h('div', { className: 'dsh-wb-ov-body', ref: bodyRef },
            h('div', { className: 'dsh-wb-ov-hm', onMouseLeave: hidePopups },
              cells.map((c, i) => {
                const isApple = i === appleIndex && !game.active
                const isFood = game.active && game.food !== null && game.food.r === c.row && game.food.c === c.col
                return h('div', {
                  key: i,
                  className: cellClass(i) + (isApple && inv !== null ? ' apple-hover' : ''),
                  'data-i': i,
                  onMouseEnter: () => {
                    if (game.active || c.future) return
                    if (isApple) showInv()
                    else showTip(i)
                  },
                  onClick: (e) => {
                    e.stopPropagation()
                    if (!game.active && isApple) startGame()
                  },
                }, isApple || isFood
                  ? h('span', { className: 'dsh-wb-ov-apple', dangerouslySetInnerHTML: { __html: APPLE_SVG } })
                  : null)
              })),
            view === 'eggs' && !game.active ? h(EggCollectionView) : null,
            game.active ? null : h('div', { className: 'dsh-wb-ov-months' }, months.map((m) => h('span', { key: m.col, style: { gridColumnStart: m.col + 1 } }, MONTH[m.m]))),
            h('div', { className: 'dsh-wb-ov-hint' }, game.type === 'tetris'
              ? '↑↓ 移动 · ← 旋转 · → 加速 · 空格暂停 · Esc 退出 · 亮边块=近三周活跃，消列吃分'
              : '方向键 / WASD 移动 · 空格暂停 · Esc 退出'),
            tip !== null && !game.active && tipRec !== null && tipDate !== null
              ? h('div', {
                className: 'dsh-wb-ov-tip' + (tip.y < 78 ? ' below' : ''),
                style: { left: clampX(tip.x, 120), top: tip.y, display: 'block' },
              },
                h('div', { className: 'dsh-wb-ov-tip-title' }, `${tipDate.getMonth() + 1}月${tipDate.getDate()}日 ${WEEK[tipDate.getDay()]}`),
                h('div', { className: 'dsh-wb-ov-tip-sub' }, view === 'tokens'
                  ? `缓存命中 ${fmtNum(Math.max(0, tipRec.t - tipRec.f))} tok · ${tipRec.s} 个会话`
                  : `单日活跃会话 · ${tipRec.r} 轮对话`),
                h('div', { className: 'dsh-wb-ov-tip-val' }, view === 'tokens' ? fmtNum(tipRec.f) : String(tipRec.s), h('small', null, view === 'tokens' ? 'tok' : '个会话')))
              : null,
            inv !== null && !game.active
              ? h('div', {
                className: 'dsh-wb-ov-invite' + (inv.y < 60 ? ' below' : ''),
                style: { left: clampX(inv.x, 90), top: inv.y, display: 'block' },
              },
                h('div', { className: 'dsh-wb-ov-invite-hand' }, 'Juuuuuuust Relax'),
                h('div', { className: 'dsh-wb-ov-invite-go' }, '点击或按 Enter 开始'))
              : null,
          ),
          game.paused ? h('div', { className: 'dsh-wb-ov-paused' }, '已暂停 · 空格继续') : null,
          h('div', { className: 'dsh-wb-ov-over' + (game.over ? ' show' : '') },
            h('div', null,
              h('div', { className: 'dsh-wb-ov-go-title' }, '游戏结束'),
              h('div', { className: 'dsh-wb-ov-go-score' }, `得分 ${game.score} · 最高 ${game.best}`),
              eggHints.length > 0
                ? h('div', { className: 'dsh-wb-ov-go-eggs' }, eggHints.map((t, i) => h('div', { key: i, className: 'dsh-wb-ov-go-egg' }, t)))
                : null,
              h('div', { className: 'dsh-wb-ov-go-actions' },
                h('button', { type: 'button', className: 'dsh-wb-ov-go-btn primary', onClick: () => startGame(game.type) }, '再来一局'),
                h('button', { type: 'button', className: 'dsh-wb-ov-go-btn', onClick: exitGame }, '返回热力图')))),
        )
      }

      /* 用量概览入口：挂 conversation.input.right（「优化提示词」左侧），
         CSS :has(composerHero) 门控——只有新会话页显示，对话里隐藏。
         弹层按输入卡实测矩形定位（左右对齐、同宽、悬在其上方），遮罩全屏，
         点击/Esc 关闭；弹层常挂（visibility 藏），180ms 淡入上浮过渡，
         游戏状态保留。不用 portal（宿主 require('react-dom') 不保证可用），
         全靠 position:fixed 出层。 */
      const OV_ICON = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('rect', { x: '2.5', y: '8.2', width: '2.6', height: '5.3', rx: '1', fill: 'currentColor' }),
        h('rect', { x: '6.7', y: '4.8', width: '2.6', height: '8.7', rx: '1', fill: 'currentColor' }),
        h('rect', { x: '10.9', y: '2.2', width: '2.6', height: '11.3', rx: '1', fill: 'currentColor' }))
      return function WorkBuddyOverviewEntry() {
        const [open, setOpen] = React.useState(false)
        const [found, setFound] = React.useState(false)
        const popRef = React.useRef(null)
        const [, force] = React.useReducer((x) => x + 1, 0)
        React.useEffect(() => {
          const fn = () => force()
          gateListeners.add(fn)
          return () => { gateListeners.delete(fn) }
        }, [])
        const measure = () => {
          /* 新会话页 DOM 里可能同时存在隐藏的聊天输入卡，querySelector 取第一个
             不一定是可见的那张——遍历所有候选锚点挑第一个真可见的。 */
          const visibleRect = (sel) => {
            for (const el of document.querySelectorAll(sel)) {
              if (el.getClientRects().length > 0) return el.getBoundingClientRect()
            }
            return null
          }
          const r = visibleRect('[data-composer-card]') ?? visibleRect('[data-composer-input]')
          if (r === null) return false
          const pop = popRef.current
          if (pop !== null) {
            /* 宽度固定 768（跟输入卡同宽在宽窗口下太散，他否了）：
               水平以输入卡中心对齐、钳制在视口内，垂直悬在输入卡上方。 */
            const w = Math.min(768, window.innerWidth - 24)
            const left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2))
            pop.style.left = `${left}px`
            pop.style.width = `${w}px`
            pop.style.bottom = `${window.innerHeight - r.top + 12}px`
          }
          return true
        }
        React.useEffect(() => {
          let raf = 0
          let tries = 0
          const step = () => {
            if (measure()) { setFound(true); return }
            tries += 1
            if (tries < 120) raf = requestAnimationFrame(step)
          }
          raf = requestAnimationFrame(step)
          const onWin = () => { measure() }
          window.addEventListener('resize', onWin)
          return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener('resize', onWin)
          }
        }, [])
        React.useEffect(() => {
          if (open) measure()
        }, [open])
        /* found 翻 true 后入口/弹层这轮才挂上：补一轮把坐标写到真实节点上。 */
        React.useEffect(() => {
          if (found) measure()
        }, [found])
        /* 只在新会话页（composerHero 布局）渲染整层：聊天页输入卡祖先带
           transform/contain 会把 position:fixed 困成局部绝对定位、往布局里溢
           （文档被撑高 91px），而弹层在聊天页本来就没有入口可开——直接不挂。
           也不把节点搬去 body：搬出去会脱离 React 根容器，事件委托全灭。 */
        const inHero = document.querySelector('[class*="composerHero"]') !== null
        if (!petsEnabled() || !overviewEnabled() || !found || !inHero) return null
        return h('div', { style: { display: 'contents' } },
          h('button', {
            type: 'button',
            className: 'dsh-wb-ov-entry',
            'data-has-data': '1',
            title: '会话用量概览',
            'aria-label': '会话用量概览',
            'aria-haspopup': 'dialog',
            'aria-expanded': open,
            onClick: () => {
              const next = !open
              setOpen(next)
              // 打开概览算一次「打开事件」：时段彩蛋（E07/E08）与连续打卡（E09）在这里判定。
              if (next) eggsOnOverviewOpen()
            },
          }, OV_ICON),
          h('div', { className: 'dsh-wb-ov-layer' + (open ? ' dsh-wb-ov-open' : '') },
            h('div', { className: 'dsh-wb-ov-scrim', onClick: () => { setOpen(false) } }),
            h(WbOverviewInner, {
              open,
              onClose: () => { setOpen(false) },
              popRef,
            })))
      }
    }
