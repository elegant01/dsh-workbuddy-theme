import {
  openFamiliarsSettings,
  petFrameStyle,
  petInfo,
  petListeners,
  selectedPet,
} from './pet-core.js'
import type { Pet } from './pet-core.js'
import { eggCollectionInfo, eggsOnPerchClick, eggsPerchFortune, eggShowPerchNote, eggStreakDays } from './eggs.js'
import { gateListeners } from './overview.js'
import { makeYearReportBubble } from './year-report.js'
import { balanceAutoEnabled, balanceDifference, balanceLines, refreshBalance } from './balance.js'
import type { BalanceWallet } from './balance.js'
import type { ReactNS } from './host.js'

/** 宠物立牌：挂 conversation.input.dock（与 theme 的 cwd 名片同槽位各挂各的）。
 *  CSS §32 把它 absolute 摆到新会话输入卡右上角（hero 门控显示），
 *  对话页 hero 卸载时随槽位一起消失。
 *  指针口径（彩蛋 E01/E02 共用）：
 *  - click：按下至抬起 <300ms 且未移动 → 打开设置 + 记一次连点；
 *  - longpress：持续按下 ≥2000ms → 今日运势（不打开设置），清空连点计数；
 *  - 300ms～2000ms 的抬起视为无效交互，不进任何计数。 */
/** 立牌身份牌：把散在各模块的数据收拢到宠物身上——宠物名、两个游戏的
 *  最高分、彩蛋收集进度、连续打卡天数。纯展示，点开即看，不参与养成。
 *  最高分 key 与概览卡共用（25-overview 的 BEST_KEY/TETRIS_BEST_KEY）。 */
export function readPerchBest(key: string): number {
  try {
    const n = Number(localStorage.getItem(key))
    return Number.isSafeInteger(n) && n > 0 ? n : 0
  } catch { return 0 }
}

interface PerchPress {
  at: number
  moved: boolean
  long: boolean
  startX: number
  startY: number
  timer: ReturnType<typeof setTimeout> | null
}

export function makePerch(React: ReactNS) {
  /* pet 模块级缓存：dock 槽位若随宿主重渲染整个重挂载，useState(null)
     会先渲染一拍 null 再等异步 petInfo 回来——立牌凭空消失又出现，
     同样是「闪一下」（2026-12-15 修复）。缓存让重挂载立即出图。 */
  let lastPet: Pet | null = null
  // 年报气泡组件类型在 makePerch 层级建一次：放渲染里每次新建类型会整树重挂载。
  const YearReportBubble = makeYearReportBubble(React)
  return function WorkBuddyPerch() {
    const h = React.createElement
    const [pet, setPet] = React.useState<Pet | null>(lastPet)
    const [cardOpen, setCardOpen] = React.useState(false)
    const [balanceBubble, setBalanceBubble] = React.useState<string[]>([])
    const [, force] = React.useReducer((x: number) => x + 1, 0)
    const pressRef = React.useRef<PerchPress | null>(null)
    const idRef = React.useRef<HTMLDivElement | null>(null)
    const perchRef = React.useRef<HTMLButtonElement | null>(null)
    React.useEffect(() => {
      let live = true
      let initialized = false
      let signature = ''
      let previousWallets: BalanceWallet[] = []
      let poll: ReturnType<typeof setTimeout> | null = null
      let hide: ReturnType<typeof setTimeout> | null = null
      const visible = () => {
        const node = perchRef.current
        if (node === null || node.getClientRects().length === 0) return false
        const style = getComputedStyle(node)
        return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0
      }
      const pull = async () => {
        let info: any = null
        try {
          const response = await fetch('/dsh-familiars/activity/focus', { headers: { 'x-dsh-workbuddy': 'dsh' }, cache: 'no-store' })
          if (response.ok) info = await response.json()
        } catch { /* 下一轮再试 */ }
        if (!live) return
        const session = info?.session
        const supported = info?.model?.provider === 'deepseek-official' || info?.model?.provider === 'deepseek-account'
        const nextSignature = session === null || session === undefined ? '' : [session.id, session.turns, session.updatedAt, session.lastTurnTokens, session.status].join(':')
        const balance = info?.balance
        const nextWallets: BalanceWallet[] = supported && Array.isArray(balance?.wallets) ? balance.wallets : []
        if (!supported) {
          initialized = false
          signature = ''
          previousWallets = []
          setBalanceBubble([])
          if (live) poll = setTimeout(() => { void pull() }, 1500)
          return
        }
        const isNewTurn = initialized && nextSignature !== '' && nextSignature !== signature && session?.status !== 'running'
        const beforeTurnWallets = previousWallets
        const tokens = Number(session?.lastTurnTokens)
        signature = nextSignature
        initialized = true
        if (nextWallets.length > 0) previousWallets = nextWallets
        if (isNewTurn && visible() && balanceAutoEnabled() && Number.isFinite(tokens) && tokens > 0) {
          try {
            const state = await refreshBalance()
            if (live && visible() && state.supported && state.updatedAt > 0 && Date.now() - state.updatedAt <= 10 * 60_000) {
              const confirmed = balanceDifference(beforeTurnWallets, state.wallets)
              previousWallets = state.wallets
              setBalanceBubble(balanceLines(state, tokens, confirmed))
              if (hide !== null) clearTimeout(hide)
              hide = setTimeout(() => { if (live) setBalanceBubble([]) }, 8000)
            }
          } catch { /* 轮后自动失败不弹错误 */ }
        }
        if (live) poll = setTimeout(() => { void pull() }, 1500)
      }
      void pull()
      return () => {
        live = false
        if (poll !== null) clearTimeout(poll)
        if (hide !== null) clearTimeout(hide)
      }
    }, [])
    React.useEffect(() => {
      let live = true
      const load = () => {
        petInfo().then((info) => {
          if (!live) return
          lastPet = selectedPet(info)
          setPet(lastPet)
        })
      }
      load()
      petListeners.add(load)
      // 彩蛋进度/连续天数变化走 gateListeners 广播，身份牌跟着刷新。
      gateListeners.add(force)
      return () => {
        live = false
        petListeners.delete(load)
        gateListeners.delete(force)
        if (pressRef.current !== null && pressRef.current.timer !== null) {
          clearTimeout(pressRef.current.timer)
        }
      }
    }, [])
    React.useEffect(() => {
      if (!cardOpen) return undefined
      const onDocDown = (event: MouseEvent) => {
        const target = event.target instanceof Element ? event.target : null
        // 右键立牌本身不参与「点外部关闭」：mousedown 先于 contextmenu，
        // 否则右键关卡的开关会被这里先关掉再被 contextmenu 拨回来，永远关不上。
        if (target !== null && target.closest('.dsh-wb-perch') !== null) return
        if (idRef.current !== null && !idRef.current.contains(event.target as Node | null)) setCardOpen(false)
      }
      document.addEventListener('mousedown', onDocDown)
      return () => document.removeEventListener('mousedown', onDocDown)
    }, [cardOpen])
    if (pet === null) return null
    /* 立牌是 absolute 定位，锚点是 .dsh-wb-actions（position:relative）；
       拆分后与 theme 的 cwd 名片各挂各的容器，这层包装必须自己带。 */
    const onPointerDown = (event: import('react').PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return
      pressRef.current = {
        at: Date.now(),
        moved: false,
        long: false,
        startX: event.clientX,
        startY: event.clientY,
        timer: setTimeout(() => {
          if (pressRef.current === null || pressRef.current.moved) return
          pressRef.current.long = true
          pressRef.current.timer = null
          const text = eggsPerchFortune(pet.name)
          if (text !== null) eggShowPerchNote(text)
        }, 2000),
      }
    }
    const onPointerMove = (event: import('react').PointerEvent<HTMLButtonElement>) => {
      const press = pressRef.current
      if (press === null || press.moved) return
      const dx = event.clientX - press.startX
      const dy = event.clientY - press.startY
      if (Math.abs(dx) + Math.abs(dy) > 8) {
        press.moved = true
        if (press.timer !== null) { clearTimeout(press.timer); press.timer = null }
      }
    }
    const onPointerUp = () => {
      const press = pressRef.current
      if (press === null) return
      pressRef.current = null
      if (press.timer !== null) clearTimeout(press.timer)
      const dt = Date.now() - press.at
      // 长按已触发：运势已出、连点已清，抬起不做事。
      if (press.long) return
      // 移动过的手势是拖动意图，什么也不算。
      if (press.moved) return
      // click：打开设置 + 连点计数；300ms～2000ms 是无效交互，两边都不进。
      if (dt < 300) {
        setCardOpen(false)
        openFamiliarsSettings()
        eggsOnPerchClick()
      }
    }
    // 身份牌挂在立牌上：右键立牌开合，屏蔽原生右键菜单。
    const onContextMenu = (event: import('react').MouseEvent<HTMLButtonElement>) => {
      event.preventDefault()
      setCardOpen((open) => !open)
    }
    const onPointerCancel = () => {
      const press = pressRef.current
      if (press !== null && press.timer !== null) clearTimeout(press.timer)
      pressRef.current = null
    }
    // 键盘激活（Enter/空格）兜底：鼠标走 pointer 链路，detail=0 的 click 只在键盘时补开设置。
    const onClick = (event: import('react').MouseEvent<HTMLButtonElement>) => {
      if (event.detail === 0) openFamiliarsSettings()
    }
    const idRow = (label: string, value: string) => h('div', { className: 'dsh-wb-perch-idrow' },
      h('span', null, label),
      h('span', null, value))
    // 最高分 key 与概览卡同源（25-overview 内的局部常量，这里按约定字面量取用）。
    const snakeBest = readPerchBest('dsh-workbuddy-theme:snake-best')
    const tetrisBest = readPerchBest('dsh-workbuddy-theme:tetris-best')
    const eggInfo = eggCollectionInfo()
    const streak = eggStreakDays()
    return h('div', { className: 'dsh-wb-actions' },
      h('button', {
        type: 'button',
        className: 'dsh-wb-perch',
        ref: perchRef,
        title: pet.name + ' · 左键打开设置 · 右键身份牌',
        'aria-label': '打开 Familiars 设置',
        style: petFrameStyle(pet, 72),
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel,
        onClick,
        onContextMenu,
      }),
      cardOpen ? h('div', { className: 'dsh-wb-perch-idcard', ref: idRef },
        idRow('宠物', pet.name),
        idRow('贪吃蛇最高', snakeBest > 0 ? String(snakeBest) : '还没玩过'),
        idRow('方块最高', tetrisBest > 0 ? String(tetrisBest) : '还没玩过'),
        idRow('彩蛋收集', `${eggInfo.litCount}/${eggInfo.total} · ${eggInfo.rating}`),
        idRow('连续打卡', streak > 0 ? `${streak} 天` : '今天第一天'),
      ) : null,
      balanceBubble.length > 0 ? h('div', { className: 'dsh-wb-perch-balance', role: 'status' },
        balanceBubble.map((line, index) => h('div', { key: index }, line)),
      ) : null,
      h(YearReportBubble, null),
    )
  }
}
