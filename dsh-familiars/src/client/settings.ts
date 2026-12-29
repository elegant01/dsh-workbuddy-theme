
import { petsEnabled, writePetsEnabled } from './runtime.js'
import { turnModelEnabled, writeTurnModel } from './turn-model.js'
import { gateListeners, overviewEnabled, writeOverview } from './overview.js'
import {
  jsonOrNull,
  enhanceEnabled,
  writeEnhance,
  enhanceModelChoice,
  writeEnhanceModel,
  enhanceStyleChoice,
  writeEnhanceStyle,
  enhanceCatalog,
} from './enhance.js'
import {
  PET_ID_KEY,
  petListeners,
  petInfo,
  refreshPets,
  petEnabled,
  writePetEnabled,
  perchAlwaysEnabled,
  writePerchAlways,
  selectedPet,
  deskPetId,
  writeDeskPetId,
  deskSelectedPet,
  petFrameStyle,
} from './pet-core.js'
import { vizEnabled, writeViz, copyVizPrompt } from './inline-viz.js'
import { ttEnabled, writeTableTools } from './table-tools.js'
import {
  PET_WINDOW_API,
  petWindowErrorText,
  petWindowEnabled,
  writePetWindowEnabled,
  petThinkingEnabled,
  writePetThinkingEnabled,
  petWindowRequest,
  petWindowScaleRequest,
} from './pet-window-glue.js'
import { eggsOnPetSelect } from './eggs.js'
import {
  buddyPanelEnabled,
  writeBuddyPanel,
  buddyNotifyEnabled,
  writeBuddyNotify,
  buddySelectEnabled,
  writeBuddySelect,
  buddyUserActionEnabled,
  writeBuddyUserAction,
} from './buddy-slots.js'
import {
  petCareEnabled,
  writePetCareEnabled,
  petChatEnabled,
  writePetChatEnabled,
  petDrinkEnabled,
  writePetDrinkEnabled,
} from './pet-care.js'
import { balanceAutoEnabled, writeBalanceAuto } from './balance.js'
import type { AnyProps, ReactNS } from './host.js'
import type { Pet, PetInfo } from './pet-core.js'
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, ReactNode } from 'react'

/** 设置页页脚数据：版本号与仓库地址由宿主端读本包 package.json 提供。 */
export const FAMILIARS_META_API = '/dsh-familiars/meta/state'
export const RESTART_ENTRY_API = '/dsh-familiars/restart'
export const DSML_GUARD_API = '/dsh-familiars/dsml'
export const FAMILIARS_REPO_URL = 'https://github.com/elegant01/dsh-workbuddy-theme'

interface RowProps {
  label: string
  desc?: string
  control?: ReactNode
}

interface SegmentOption {
  id: string
  label: string
  disabled?: boolean
}

interface SegmentedProps {
  value: string
  options: SegmentOption[]
  onChange: (id: string) => void
}

interface CatalogModel {
  id: string
  name: string
}

interface CatalogGroup {
  id: string
  name: string
  models: CatalogModel[]
}

interface ModelCatalog {
  providers?: CatalogGroup[]
  default?: { provider: string; model: string }
}

interface CatalogDisplay {
  providerId: string
  modelId: string
  name: string
}

interface ModelPickerProps {
  catalog: ModelCatalog | null
  value: string
  disabled?: boolean
  /** 提供时增加清空项；不传则保持「增强用模型」原有行为。 */
  emptyLabel?: string
  onChange: (value: string) => void
}

interface PetScaleSliderProps {
  value: number
  onChange: (value: number) => void
}

/** 宠物、动作包与接口响应均来自宿主 JSON，字段随素材版本扩展。 */
type PetData = PetInfo['pets'][number]

interface PetPreviewState {
  pet: PetData
  left: number
  top?: number
  bottom?: number
}

interface PetPreviewCardProps {
  pet: PetData
  left: number
  top?: number
  bottom?: number
}

/** Buddy 陪伴精灵设置页（settings.section: familiars）。
 *  行组件与分段按钮的类名跟 theme 设置页同名（.dsh-wb-row / .dsh-wb-segmented），
 *  样式在本包 WIDGET_CSS 里复制了一份小而全的：theme 不在时也能正常渲染。 */
export function makeSection(React: ReactNS) {
  const h = React.createElement

  function Row(props: RowProps) {
    return h('div', { className: 'dsh-wb-row' },
      h('div', { className: 'dsh-wb-row-main' },
        h('div', { className: 'dsh-wb-row-label' }, props.label),
        props.desc ? h('div', { className: 'dsh-wb-row-desc' }, props.desc) : null,
      ),
      props.control ?? null,
    )
  }

  function Segmented(props: SegmentedProps) {
    return h('div', { className: 'dsh-wb-segmented' },
      props.options.map((o) => h('button', {
        key: o.id,
        type: 'button',
        'aria-pressed': props.value === o.id ? 'true' : 'false',
        disabled: o.disabled === true,
        onClick: () => { if (o.disabled !== true) props.onChange(o.id) },
      }, o.label)),
    )
  }

  function findCatalogModel(catalog: ModelCatalog | null, value: unknown): CatalogDisplay | null {
    if (!catalog || !Array.isArray(catalog.providers) || typeof value !== 'string') return null
    const slash = value.indexOf('/')
    if (slash <= 0) return null
    const providerId = value.slice(0, slash)
    const modelId = value.slice(slash + 1)
    for (const group of catalog.providers) {
      if (group.id !== providerId || !Array.isArray(group.models)) continue
      for (const model of group.models) {
        if (model.id === modelId) return { providerId, modelId, name: model.name }
      }
    }
    return null
  }

  /** 增强用模型选择器：对齐 DSH 对话区的模型菜单形态（按 provider 分组、勾选回显）。
   *  独立安装时菜单项不带品牌图标（图标表属 theme 包），名字与勾选不受影响。 */
  function ModelPicker(props: ModelPickerProps) {
    const [open, setOpen] = React.useState(false)
    const rootRef = React.useRef<HTMLDivElement | null>(null)
    React.useEffect(() => {
      if (!open) return undefined
      const onDocDown = (event: MouseEvent) => {
        if (rootRef.current !== null && !rootRef.current.contains(event.target as Node | null)) setOpen(false)
      }
      document.addEventListener('mousedown', onDocDown)
      return () => document.removeEventListener('mousedown', onDocDown)
    }, [open])
    const catalog = props.catalog
    const groups = catalog && Array.isArray(catalog.providers) ? catalog.providers : []
    let display = findCatalogModel(catalog, props.value)
    if (display === null && props.value === '' && props.emptyLabel === undefined && catalog && catalog.default) {
      display = findCatalogModel(catalog, catalog.default.provider + '/' + catalog.default.model)
    }
    const triggerName = h('span', {
      className: 'dsh-wb-modelpick-name' + (display === null ? ' is-empty' : ''),
      ...(display === null ? {} : { 'data-model-id': display.modelId, 'data-provider-id': display.providerId }),
    }, display !== null ? display.name : props.value === '' && props.emptyLabel !== undefined ? props.emptyLabel : '请选择模型')
    const emptyItem = props.emptyLabel === undefined ? null : h('button', {
      key: 'follow-default',
      type: 'button',
      role: 'menuitemradio',
      'aria-checked': props.value === '' ? 'true' : 'false',
      className: 'dsh-wb-modelpick-item' + (props.value === '' ? ' is-on' : ''),
      onClick: () => {
        props.onChange('')
        setOpen(false)
      },
    },
      h('span', null, props.emptyLabel),
      props.value === '' ? h('span', { className: 'dsh-wb-modelpick-check', 'aria-hidden': 'true' }, '✓') : null,
    )
    return h('div', { className: 'dsh-wb-modelpick', ref: rootRef },
      h('button', {
        type: 'button',
        className: 'dsh-wb-modelpick-trigger',
        'aria-haspopup': 'menu',
        'aria-expanded': open ? 'true' : 'false',
        disabled: props.disabled === true,
        onClick: () => setOpen((value) => !value),
      },
        triggerName,
        h('span', { className: 'dsh-wb-modelpick-caret', 'aria-hidden': 'true' }, '▾'),
      ),
      open
        ? h('div', { className: 'dsh-wb-modelpick-menu', role: 'menu' },
          groups.length === 0 && emptyItem === null
            ? h('div', { className: 'dsh-wb-modelpick-empty' }, '模型列表不可用（需重启 DSH 后可用）')
            : [emptyItem, ...groups.map((group) => h('div', { key: group.id, className: 'dsh-wb-modelpick-group' },
              h('div', { className: 'dsh-wb-modelpick-group-title' }, group.name),
              group.models.map((model) => {
                const value = group.id + '/' + model.id
                const selected = value === props.value
                return h('button', {
                  key: value,
                  type: 'button',
                  role: 'menuitemradio',
                  'aria-checked': selected ? 'true' : 'false',
                  className: 'dsh-wb-modelpick-item' + (selected ? ' is-on' : ''),
                  onClick: () => {
                    props.onChange(value)
                    setOpen(false)
                  },
                },
                  h('span', { 'data-model-id': model.id, 'data-provider-id': group.id }, model.name),
                  selected ? h('span', { className: 'dsh-wb-modelpick-check', 'aria-hidden': 'true' }, '✓') : null,
                )
              }),
            ))],
        )
        : null,
    )
  }

  function PetScaleSlider(props: PetScaleSliderProps) {
    return h('div', { className: 'dsh-wb-pet-scale' },
      h('input', {
        type: 'range',
        min: '75',
        max: '150',
        step: '5',
        value: String(props.value),
        'aria-label': '宠物大小',
        onChange: (event) => props.onChange(Number(event.target.value)),
      }),
      h('span', { className: 'dsh-wb-pet-scale-num' }, props.value + '%'),
    )
  }

  function PlayPetsSection() {
    const [master, setMaster] = React.useState(petsEnabled)
    const [settingsTab, setSettingsTab] = React.useState('pets')
    const [turnModel, setTurnModel] = React.useState(turnModelEnabled)
    const [overview, setOverview] = React.useState(overviewEnabled)
    const [viz, setViz] = React.useState(vizEnabled)
    const [vizCopied, setVizCopied] = React.useState(false)
    const [ttOn, setTtOn] = React.useState(ttEnabled)
    const [enhanceOn, setEnhanceOn] = React.useState(enhanceEnabled)
    const [enhanceModel, setEnhanceModelState] = React.useState(enhanceModelChoice)
    const [enhanceStyle, setEnhanceStyleState] = React.useState(enhanceStyleChoice)
    const [buddyPanel, setBuddyPanelState] = React.useState(buddyPanelEnabled)
    const [buddyNotify, setBuddyNotifyState] = React.useState(buddyNotifyEnabled)
    const [buddySelect, setBuddySelectState] = React.useState(buddySelectEnabled)
    const [buddyUA, setBuddyUAState] = React.useState(buddyUserActionEnabled)
    const [catalog, setCatalog] = React.useState<ModelCatalog | null | false>(null)
    const [pets, setPets] = React.useState<PetData[]>([])
    // 内置动作包下载状态：id -> { downloaded, state:{status,done,total,error} | null }
    const [builtinMap, setBuiltinMap] = React.useState<Record<string, PetData>>({})
    const [petOn, setPetOn] = React.useState(petEnabled)
    const [perchAlways, setPerchAlways] = React.useState(perchAlwaysEnabled)
    const [petWindowOn, setPetWindowOn] = React.useState(petWindowEnabled)
    const [petThinking, setPetThinking] = React.useState(petThinkingEnabled)
    const [petCare, setPetCare] = React.useState(petCareEnabled)
    const [petChat, setPetChat] = React.useState(petChatEnabled)
    const [petDrink, setPetDrink] = React.useState(petDrinkEnabled)
    const [balanceAuto, setBalanceAuto] = React.useState(balanceAutoEnabled)
    const [petWinError, setPetWinError] = React.useState(petWindowErrorText)
    const [restartEntry, setRestartEntry] = React.useState('off')
    const [restartEntryBusy, setRestartEntryBusy] = React.useState(false)
    const [restartEntryStatus, setRestartEntryStatus] = React.useState('')
    const [dsmlGuard, setDsmlGuard] = React.useState('on')
    const [dsmlGuardBusy, setDsmlGuardBusy] = React.useState(false)
    const [dsmlGuardStatus, setDsmlGuardStatus] = React.useState('')
    const [petWinScale, setPetWinScale] = React.useState(100)
    const [meta, setMeta] = React.useState<AnyProps | null>(null)
    const scaleBusy = React.useRef(0)
    React.useEffect(() => {
      let live = true
      jsonOrNull(FAMILIARS_META_API).then((raw) => {
        const info = raw as AnyProps | null
        if (!live || info === null || typeof info.version !== 'string' || info.version === '') return
        setMeta(info)
      })
      return () => { live = false }
    }, [])
    React.useEffect(() => {
      let live = true
      jsonOrNull(RESTART_ENTRY_API).then((raw) => {
        const state = raw as AnyProps | null
        if (!live || !state) return
        if (state.pending) {
          setRestartEntry(state.pending.action === 'install' ? 'on' : 'off')
          setRestartEntryStatus(state.pending.action === 'install' ? '已安排启用，重启 DSH 后生效。' : '已安排关闭，退出并重启 DSH 后还原。')
        } else if (state.patched === true || state.patched === false) {
          setRestartEntry(state.patched ? 'on' : 'off')
        } else if (state.statusError) {
          setRestartEntryStatus('状态读取失败：' + state.statusError)
        }
      })
      return () => { live = false }
    }, [])
    React.useEffect(() => {
      let live = true
      enhanceCatalog().then((info) => { if (live) setCatalog((info as ModelCatalog | null) ?? false) })
      return () => { live = false }
    }, [])
    React.useEffect(() => {
      let live = true
      jsonOrNull(DSML_GUARD_API).then((raw) => {
        const state = raw as AnyProps | null
        if (!live || !state || typeof state.enabled !== 'boolean') return
        setDsmlGuard(state.enabled ? 'on' : 'off')
      })
      return () => { live = false }
    }, [])
    async function toggleDsmlGuard(id: string) {
      if (dsmlGuardBusy) return
      setDsmlGuardBusy(true)
      setDsmlGuardStatus('')
      try {
        const response = await fetch(DSML_GUARD_API, {
          method: 'POST',
          headers: { 'x-dsh-workbuddy': 'dsh', 'content-type': 'application/json' },
          body: JSON.stringify({ enabled: id === 'on' }),
          cache: 'no-store',
        })
        const result = await response.json().catch(() => null)
        if (!response.ok || typeof result?.enabled !== 'boolean') throw new Error('保存失败，开关状态未变。')
        setDsmlGuard(result.enabled ? 'on' : 'off')
      } catch (error) {
        setDsmlGuardStatus(error instanceof Error ? error.message : '保存失败。')
        const state = await jsonOrNull(DSML_GUARD_API) as AnyProps | null
        if (state && typeof state.enabled === 'boolean') setDsmlGuard(state.enabled ? 'on' : 'off')
      } finally {
        setDsmlGuardBusy(false)
      }
    }
    React.useEffect(() => {
      let live = true
      const load = () => {
        petInfo().then((info: PetInfo | null) => { if (live) setPets(info === null ? [] : info.pets) })
      }
      load()
      petListeners.add(load)
      return () => {
        live = false
        petListeners.delete(load)
      }
    }, [])
    /* 内置动作包下载状态：挂载拉一次；有下载进行中时 2 秒轮询。
       某只从「下载中」变「已下载」时刷新宠物列表（url 就位后变成可选项）。 */
    React.useEffect(() => {
      let live = true
      let timer: ReturnType<typeof setTimeout> | null = null
      const wasDownloading = new Set<string>()
      const pull = () => {
        fetch('/dsh-familiars/pet/builtin', { headers: { 'x-dsh-workbuddy': 'dsh' }, cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : null))
          .then((info) => {
            if (!live || info === null || !Array.isArray(info.pets)) return
            const map: Record<string, PetData> = {}
            let busy = false
            for (const p of info.pets) {
              map[p.id] = p
              if (p.state !== null && p.state?.status === 'downloading') {
                busy = true
                wasDownloading.add(p.id)
              } else if (p.downloaded === true && wasDownloading.delete(p.id)) {
                refreshPets()
              }
            }
            setBuiltinMap(map)
            if (live && busy) timer = setTimeout(pull, 2000)
          })
          .catch(() => { if (live) timer = setTimeout(pull, 8000) })
      }
      pull()
      return () => { live = false; if (timer !== null) clearTimeout(timer) }
    }, [])
    function downloadBuiltinPet(id: string) {
      const entry = builtinMap[id]
      if (entry?.state?.status === 'downloading') return
      fetch('/dsh-familiars/pet/builtin/download', {
        method: 'POST',
        headers: { 'x-dsh-workbuddy': 'dsh', 'content-type': 'application/json' },
        body: JSON.stringify({ id }),
      }).then(() => {
        // 立刻进入轮询节奏：本地先标下载中，下一次拉取拿到真实进度。
        setBuiltinMap((m) => ({ ...m, [id]: { ...(m[id] ?? { id }), state: { status: 'downloading', done: 0, total: 0 } } }))
      }).catch(() => { /* 下一轮轮询会带上真实状态 */ })
    }
    /** 内置动作包占位行：未下载时不可选，下载按钮横跨两个选择列。 */
    function renderBuiltinRow(item: PetData) {
      const entry = builtinMap[item.id]
      const st = entry?.state ?? null
      const busy = st?.status === 'downloading'
      const label = busy
        ? (st.total > 0 ? `下载中 ${st.done}/${st.total}` : '下载中…')
        : st?.status === 'error'
          ? '下载失败 · 点击重试'
          : '内置 · 点击下载'
      return h('div', {
        key: item.id,
        className: 'dsh-wb-pet-gridrow is-builtin',
        onMouseEnter: hidePetPreview,
      },
        h('span', { className: 'dsh-wb-pet-thumb is-empty' }),
        h('span', { className: 'dsh-wb-pet-name', title: item.name || item.id }, item.name || item.id),
        h('button', {
          type: 'button',
          className: 'dsh-wb-pet-dlbtn' + (busy ? ' is-busy' : ''),
          title: '内置动作包，约 20MB，点击下载',
          onClick: () => downloadBuiltinPet(item.id),
        }, label),
      )
    }

    /* 宠物悬浮预览：悬停 250ms 后在选项上方浮出 idle 循环动画，离开即收。
       v3 动作包 JS 步进 120 帧；Codex 图集走 CSS steps 播它的 6 帧呼吸行。
       卡片 pointer-events:none，不干扰列表 hover 链。 */
    const [petPreview, setPetPreview] = React.useState<PetPreviewState | null>(null)
    const petPreviewTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
    function showPetPreview(item: PetData, event: ReactMouseEvent<HTMLElement>) {
      if (item.builtin === true || typeof item.url !== 'string' || item.url === '') return
      const rect = event.currentTarget.getBoundingClientRect()
      if (petPreviewTimer.current !== null) clearTimeout(petPreviewTimer.current)
      petPreviewTimer.current = setTimeout(() => {
        petPreviewTimer.current = null
        const width = 164
        const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 12))
        // 上方空间不够就翻到选项下面。
        const pos = rect.top > 240
          ? { bottom: window.innerHeight - rect.top + 8 }
          : { top: rect.bottom + 8 }
        setPetPreview({ pet: item, left, ...pos })
      }, 250)
    }
    function hidePetPreview() {
      if (petPreviewTimer.current !== null) {
        clearTimeout(petPreviewTimer.current)
        petPreviewTimer.current = null
      }
      setPetPreview(null)
    }
    /** 悬浮预览卡：v3 步进播放 idle 全帧；图集宠物靠 CSS steps 播 6 帧呼吸行。 */
    function PetPreviewCard(props: PetPreviewCardProps) {
      const p = props.pet
      const spriteRef = React.useRef<HTMLDivElement | null>(null)
      const frame = p.frame
      const idle = p.actions?.idle
      const isV3 = Number(p.version) >= 3 && frame !== undefined && idle !== undefined
      React.useEffect(() => {
        if (!isV3 || frame === undefined || idle === undefined) return undefined
        const el = spriteRef.current
        if (el === null) return undefined
        const width = 140
        const cols = Number(p.cols) || 8
        const rows = Math.ceil(idle.frames / cols)
        const cellH = width * frame.h / frame.w
        el.style.backgroundImage = 'url("' + p.url + '/' + idle.file + '")'
        el.style.backgroundSize = (width * cols) + 'px ' + (cellH * rows) + 'px'
        let i = 0
        const timer = setInterval(() => {
          el.style.backgroundPosition = (-(i % cols) * width) + 'px ' + (-Math.floor(i / cols) * cellH) + 'px'
          i = (i + 1) % idle.frames
        }, Math.max(30, Math.round(1000 / (Number(p.fps) || 12))))
        return () => clearInterval(timer)
      }, [p, isV3, frame, idle])
      const cellH = isV3 && frame !== undefined ? (140 * frame.h / frame.w) : (140 * 208 / 192)
      const pos: CSSProperties = { left: props.left + 'px' }
      if (props.top !== undefined) pos.top = props.top + 'px'
      else pos.bottom = props.bottom + 'px'
      return h('div', { className: 'dsh-wb-pet-preview', style: pos },
        h('div', {
          className: 'dsh-wb-pet-preview-sprite' + (isV3 ? '' : ' is-atlas'),
          ref: spriteRef,
          style: isV3
            ? { height: cellH.toFixed(2) + 'px' }
            : { ...petFrameStyle(p, 140), height: cellH.toFixed(2) + 'px' },
        }),
        h('div', { className: 'dsh-wb-pet-preview-name' }, p.name || p.id),
      )
    }
    const pet: Pet | null = selectedPet(pets.length === 0 ? null : { pets })
    const deskPet: Pet | null = deskSelectedPet(pets.length === 0 ? null : { pets })
    function pickPet(id: string) {
      if (pet !== null && pet.id === id) return
      try { localStorage.setItem(PET_ID_KEY, id) } catch { /* 隐私模式写不了，忽略 */ }
      refreshPets()
      // 桌宠没单独选过形象时跟随立牌；单独选过就不再被这里改掉。
      if (deskPetId() === '') void petWindowRequest('pet', { pet: id })
      // 彩蛋 E10 集邮家：每只宠物选中过一次即触发（触发后清空重新累计）。
      eggsOnPetSelect(id)
    }
    /** 桌宠列单选：点新的一只=单独选；再点当前这只=取消单独选择回到跟随立牌
     *  （/deskpet/pet 不认空串，回跟随时要立刻把立牌那只推给宠物窗）。 */
    function toggleDeskPet(id: string) {
      if (deskPetId() === id) {
        writeDeskPetId('')
        if (pet !== null) void petWindowRequest('pet', { pet: pet.id })
      } else {
        writeDeskPetId(id)
        void petWindowRequest('pet', { pet: id })
      }
      refreshPets()
    }
    function openPetDir(event: ReactMouseEvent<HTMLButtonElement>) {
      const btn = event.currentTarget
      fetch('/dsh-familiars/pet/open-dir', { method: 'POST', headers: { 'x-dsh-workbuddy': 'dsh' } })
        .then((r) => r.json())
        .then((info) => {
          if (info === null || info.ok !== true) throw new Error(info?.error ?? '打开失败')
          btn.textContent = '已打开'
        })
        .catch(() => { btn.textContent = '打开失败' })
        .finally(() => { setTimeout(() => { btn.textContent = '打开宠物目录' }, 1600) })
    }
    async function toggleRestartEntry(id: string) {
      if (restartEntryBusy) return
      setRestartEntryBusy(true)
      setRestartEntryStatus('')
      try {
        const action = id === 'on' ? 'install' : 'uninstall'
        const response = await fetch(`${RESTART_ENTRY_API}/${action}`, {
          method: 'POST',
          headers: { 'x-dsh-workbuddy': 'dsh' },
          cache: 'no-store',
        })
        const result = await response.json()
        if (!response.ok || result?.ok !== true) {
          const messages: Record<string, string> = {
            'unsupported-platform': '当前平台暂不支持。',
            'backup-missing': '找不到原始备份，无法关闭。',
            'spawn-failed': '后台任务启动失败，未安排。',
          }
          const code = typeof result?.code === 'string' ? result.code : ''
          throw new Error(messages[code] ?? '操作失败，宿主文件未修改。')
        }
        setRestartEntry(id)
        if (result.applied) {
          setRestartEntryStatus(id === 'on'
            ? '已启用：下次重启 DSH 后，应用菜单和系统托盘会显示重启项。'
            : '已关闭：下次重启 DSH 后恢复宿主原始菜单。')
        } else if (result.already) {
          setRestartEntryStatus(id === 'on' ? '重启入口已是启用状态。' : '重启入口已是关闭状态。')
        } else {
          setRestartEntryStatus(id === 'on'
            ? '宿主文件暂时被占用，已安排启用：完全退出 DSH 时自动完成，下次启动生效。'
            : '宿主文件暂时被占用，已安排关闭：完全退出 DSH 时自动还原，下次启动生效。')
        }
      } catch (error) {
        setRestartEntryStatus(error instanceof Error ? error.message : '操作失败。')
        const state = await jsonOrNull(RESTART_ENTRY_API) as AnyProps | null
        if (state) setRestartEntry(state.pending ? (state.pending.action === 'install' ? 'on' : 'off') : (state.patched ? 'on' : 'off'))
      } finally {
        setRestartEntryBusy(false)
      }
    }
    // 总开关/宠物窗状态变化时同步（pets 总开关广播 notifyGate，宠物窗 glue 也走同一把）。
    React.useEffect(() => {
      const fn = () => {
        setPetWindowOn(petWindowEnabled())
        setPetWinError(petWindowErrorText)
        setPetOn(petEnabled())
        setPerchAlways(perchAlwaysEnabled())
      }
      gateListeners.add(fn)
      return () => { gateListeners.delete(fn) }
    }, [])
    // 宠物窗开着时从宿主取当前缩放，滑块跟宠物窗保持一致（右键菜单调过也能同步回来）。
    React.useEffect(() => {
      if (!petWindowOn) return undefined
      let live = true
      const pull = () => {
        fetch(`${PET_WINDOW_API}/state`, { headers: { 'x-dsh-workbuddy': 'dsh' }, cache: 'no-store' })
          .then((response) => (response.ok ? response.json() : null))
          .then((state) => {
            if (!live || state === null || typeof state.scale !== 'number') return
            if (Date.now() < scaleBusy.current) return
            setPetWinScale(Math.round(state.scale * 100))
          })
          .catch(() => { /* 下一轮再试 */ })
      }
      pull()
      const timer = setInterval(pull, 1500)
      return () => { live = false; clearInterval(timer) }
    }, [petWindowOn])
    const SETTINGS_TABS = [
      { id: 'pets', label: '宠物' },
      { id: 'conversation', label: '对话' },
      { id: 'content', label: '内容' },
      { id: 'enhance', label: '增强' },
      { id: 'system', label: '系统' },
    ]
    function onSettingsTabKeyDown(event: ReactKeyboardEvent<HTMLElement>, index: number) {
      let next = -1
      if (event.key === 'ArrowRight') next = (index + 1) % SETTINGS_TABS.length
      else if (event.key === 'ArrowLeft') next = (index + SETTINGS_TABS.length - 1) % SETTINGS_TABS.length
      else if (event.key === 'Home') next = 0
      else if (event.key === 'End') next = SETTINGS_TABS.length - 1
      if (next < 0) return
      event.preventDefault()
      const id = SETTINGS_TABS[next].id
      setSettingsTab(id)
      document.getElementById('dsh-familiars-settings-tab-' + id)?.focus()
    }
    const settingsPage = (id: string, ...children: ReactNode[]) => h('div', {
      key: id,
      id: 'dsh-familiars-settings-panel-' + id,
      className: 'dsh-wb-settings-page',
      role: 'tabpanel',
      'aria-labelledby': 'dsh-familiars-settings-tab-' + id,
      hidden: settingsTab !== id,
    }, ...children)
    return h('div', { className: 'dsh-wb-panel' },
      meta !== null ? h('div', { className: 'dsh-wb-meta-bar' },
        h('div', { className: 'dsh-wb-footer-meta' },
          h('span', { className: 'dsh-wb-footer-name' }, 'Buddy 陪伴精灵'),
          meta.version !== ''
            ? h('span', { className: 'dsh-wb-footer-version' }, 'v' + meta.version)
            : null,
        ),
        h('div', { className: 'dsh-wb-footer-actions' },
          h('a', {
            className: 'dsh-wb-github',
            href: meta.repo !== '' ? meta.repo : FAMILIARS_REPO_URL,
            target: '_blank',
            rel: 'noreferrer noopener',
            title: '打开项目地址',
          },
            h('svg', { viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': 'true', style: { fill: 'currentColor' } },
              h('path', { d: 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z' }),
            ),
            'GitHub',
          ),
        ),
      ) : null,
      h(Row, {
        label: '总开关',
        desc: '全部附加功能（每轮模型标签、会话内搜索、概览卡、增强提示词、宠物系）一起停用；各功能的开关与数据保留，重开即恢复。整包卸载请在插件页操作。',
        control: h(Segmented, {
          value: master ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writePetsEnabled(next)
            setMaster(next)
          },
        }),
      }),
      h('div', { className: 'dsh-wb-settings-tabs', role: 'tablist', 'aria-label': '陪伴精灵设置分类' },
        SETTINGS_TABS.map((tab, index) => h('button', {
          key: tab.id,
          id: 'dsh-familiars-settings-tab-' + tab.id,
          type: 'button',
          role: 'tab',
          'aria-selected': settingsTab === tab.id ? 'true' : 'false',
          'aria-controls': 'dsh-familiars-settings-panel-' + tab.id,
          tabIndex: settingsTab === tab.id ? 0 : -1,
          onClick: () => setSettingsTab(tab.id),
          onKeyDown: (event) => onSettingsTabKeyDown(event, index),
        }, tab.label)),
      ),
      settingsPage('pets',
      /* 统一宠物列表（12-18 批准的合并方案）：行=缩略图+名字+立牌列/桌宠列两个单选圈，
         各列独立单选，同一行两列都勾=两边同一只；悬浮预览保留。
         门控看列表不看选中：全新机器只有内置占位（pet=null）时行也要在，否则永远下载不了。 */
      pet === null && pets.length === 0 ? null : h('div', { className: 'dsh-wb-row dsh-wb-row-stack' },
        h('div', { className: 'dsh-wb-row-main' },
          h('div', { className: 'dsh-wb-row-label' }, '宠物列表'),
          h('div', { className: 'dsh-wb-row-desc' },
            !petOn
              ? '已关闭：新会话不显示宠物；下面的选择保留，重开即恢复。'
              : '立牌列选输入卡右上角的立牌，桌宠列选桌面宠物窗；同一行勾两列=两边同一只。桌宠列再点一次选中的圆圈=改回跟随立牌。来源：内置动作包（点占位行下载）+ Codex 宠物（自动导入）+ ~/.codex/pets + 自制目录（点「打开宠物目录」放图集）。',
          ),
        ),
        h('div', { className: 'dsh-wb-pet-bar' },
          h('button', {
            type: 'button',
            className: 'dsh-wb-pet-open',
            title: '打开自制宠物目录（图集放这里会被自动发现）',
            onClick: openPetDir,
          }, '打开宠物目录'),
          h(Segmented, {
            value: petOn ? 'on' : 'off',
            options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
            onChange: (id) => {
              const next = id === 'on'
              writePetEnabled(next)
              setPetOn(next)
            },
          }),
        ),
        h('div', { className: 'dsh-wb-pet-grid', role: 'group', 'aria-label': '宠物列表' },
          h('div', { className: 'dsh-wb-pet-grid-head' },
            h('span', null, ''),
            h('span', null, '宠物'),
            h('span', { className: 'c' }, '立牌'),
            h('span', { className: 'c' }, '桌宠'),
          ),
          pets.map((item) => {
            if (item.builtin === true) return renderBuiltinRow(item)
            const perchOn = pet !== null && pet.id === item.id
            const deskOn = deskPet !== null && deskPet.id === item.id
            const deskFollow = deskPetId() === ''
            return h('div', {
              key: item.id,
              className: 'dsh-wb-pet-gridrow' + (perchOn || deskOn ? ' is-on' : ''),
              onMouseEnter: (event) => showPetPreview(item, event),
              onMouseLeave: hidePetPreview,
            },
              h('span', { className: 'dsh-wb-pet-thumb', style: petFrameStyle(item, 30) }),
              h('span', { className: 'dsh-wb-pet-name', title: item.name || item.id }, item.name || item.id),
              h('button', {
                type: 'button',
                role: 'radio',
                'aria-checked': perchOn ? 'true' : 'false',
                className: 'dsh-wb-pet-radio' + (perchOn ? ' is-on' : ''),
                title: '立牌用这只',
                onClick: () => pickPet(item.id),
              }),
              h('button', {
                type: 'button',
                role: 'radio',
                'aria-checked': deskOn ? 'true' : 'false',
                className: 'dsh-wb-pet-radio' + (deskOn ? ' is-on' : ''),
                title: deskOn && !deskFollow ? '桌宠用这只（再点一次改回跟随立牌）' : '桌宠用这只',
                onClick: () => toggleDeskPet(item.id),
              }),
            )
          }),
        ),
      ),
      h(Row, {
        label: '桌面宠物窗',
        desc: '在应用外开一只独立透明置顶的宠物，可拖到窗口外。单击抚摸、双击弹当前会话用量卡、拖动跑动（松手回弹，用力抛会生气）、右键菜单（喂食 / 和宠物聊聊 / 宠物详情 / 换下一只宠物）；有进行中的会话时，宠物头顶自动冒出窄卡气泡（进行中在最上，中断/失败的往下堆），全部结束自动消失。右键菜单「关闭宠物窗」后，这个开关会自动回到「关」。默认关。',
        control: h(Segmented, {
          value: petWindowOn ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writePetWindowEnabled(next)
            setPetWindowOn(next)
          },
        }),
      }),
      petWinError ? h('div', { className: 'dsh-wb-pet-warn', role: 'alert' },
        h('span', { className: 'dsh-wb-pet-warn-icon', 'aria-hidden': 'true' }, '⚠'),
        h('span', null, petWinError),
      ) : null,
      h(Row, {
        label: '生成状态提示',
        desc: '当前会话生成时，在桌宠气泡卡上显示“思考中”；空闲时保持现有待机状态。只读取宿主运行标记，不读取对话内容。默认关。',
        control: h(Segmented, {
          value: petThinking ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writePetThinkingEnabled(next)
            setPetThinking(next)
          },
        }),
      }),
      h(Row, {
        label: '官方 / 账号余额提醒',
        desc: '仅当前模型走 DeepSeek 官方 API 或 DSH 账号时生效：启动后查询一次，之后每 30 分钟刷新；立牌可见时每轮结束显示本轮 tokens、最新余额和可确认的扣费，余额跨低档位或耗尽时提醒。插件扩展模型不查询、不显示。官方 API 使用宿主 Key；DSH 账号直接读宿主账号钱包，不需要 Key。关闭后停止自动查询与提醒，桌宠右键仍可手动查询。默认开。',
        control: h(Segmented, {
          value: balanceAuto ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writeBalanceAuto(next)
            setBalanceAuto(next)
          },
        }),
      }),
      h(Row, {
        label: '宠物互动养成',
        desc: '桌宠互动：单击抚摸加好感（3 秒冷却，当前会话一轮烧太多 token 时它会喊累）、双击弹出当前会话的用量卡（本轮 / 累计 token、轮数、模型）、拖拽松手会回弹、用力抛它会生气、会话跑完它欢呼并加好感、闲置 10 分钟打瞌睡；右键菜单每日签到（+2 好感 +3 饲料，连续 7 天加送）/ 喂食（每完成一轮会话自动结一份饲料，喂一次精力回满，精力 ≥80 抚摸会解锁专属表情）/ 番茄专注（25 分钟计时，到点提醒）/ 宠物详情 / 换下一只宠物；每天第一次醒来弹一次当日消耗简报。好感度与饲料只记在本机，互动本身不调用模型、不消耗 token。默认开。',
        control: h(Segmented, {
          value: petCare ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writePetCareEnabled(next)
            setPetCare(next)
          },
        }),
      }),
      h(Row, {
        label: '喝水提醒',
        desc: '桌宠每 45 分钟冒一句「喝点水，起来走走」（深夜 23:00–07:00 不打扰）；纯本机计时，不调用模型。默认开。',
        control: h(Segmented, {
          value: petDrink ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writePetDrinkEnabled(next)
            setPetDrink(next)
          },
        }),
      }),
      h(Row, {
        label: '宠物迷你聊天',
        desc: '右键菜单「和宠物聊聊 / 玩游戏」唤起迷你聊天窗：用你 DSH 里配置的默认模型和宠物闲聊（独立短上下文，不进你的任何正式会话），每条回复下方标注模型与 token 消耗；输入「找 + 关键词」让宠物搜历史会话、点卡片直达（搜索是纯本地接口，不耗 token）；窗口顶部还能玩猜数字 / 石头剪刀布 / 反应测试，赢了好感 +1（5 分钟冷却，反应破纪录才加）。闲聊是养成系唯一会调用模型的功能，默认关；检索和小游戏不耗 token，不受这个开关管。',
        control: h(Segmented, {
          value: petChat ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writePetChatEnabled(next)
            setPetChat(next)
          },
        }),
      }),
      petWindowOn ? h(Row, {
        label: '宠物大小',
        desc: '拖动滑块实时调整桌面宠物的大小（75%～150%）；在宠物上右键菜单也能调。',
        control: h(PetScaleSlider, {
          value: petWinScale,
          onChange: (value) => {
            scaleBusy.current = Date.now() + 700
            setPetWinScale(value)
            petWindowScaleRequest(value)
          },
        }),
      }) : null,
      h(Row, {
        label: '立牌常驻',
        desc: '关：宠物立牌只在新会话的输入卡右上角显示（默认）。开：立牌常驻，所有对话页的输入卡右上角都在；仍受「宠物联动」总控，宠物关时一并隐藏。',
        control: h(Segmented, {
          value: perchAlways ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writePerchAlways(next)
            setPerchAlways(next)
          },
        }),
      }),
      petPreview !== null ? h(PetPreviewCard, {
        key: petPreview.pet.id,
        pet: petPreview.pet,
        left: petPreview.left,
        top: petPreview.top,
        bottom: petPreview.bottom,
      }) : null,
      ),
      settingsPage('conversation',
      h(Row, {
        label: '每轮显示模型',
        desc: '每轮回复底部的时间后面加一行「模型名 · 本轮 token 消耗」，悬停弹出本轮用量卡片（模型路由、缓存命中、输入/输出/缓存明细）；数据取本轮实际计费路由，重试或子代理换了模型会并列。最新一轮常驻，更早轮次随动作行悬停出现。',
        control: h(Segmented, {
          value: turnModel ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writeTurnModel(next)
            setTurnModel(next)
          },
        }),
      }),
      h(Row, {
        label: '新会话概览',
        desc: '新会话页底部挂一张概览卡：近一年会话 / Tokens 双视图热力图，悬停看单日明细；无活跃日的格子上有一颗像素苹果，点一下整卡变像素贪吃蛇（方向键或 WASD 移动、空格暂停、Esc 退出），活跃日格子是加分奖励格，最高分记本机。',
        control: h(Segmented, {
          value: overview ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writeOverview(next)
            setOverview(next)
          },
        }),
      }),
      h(Row, {
        label: '会话面板分节',
        desc: 'DSH 0.3.0 会话头部右侧的「会话面板」里加一节 Buddy：宠物、贪吃蛇/方块最高分、彩蛋收集、连续打卡；标题右侧显示彩蛋进度。旧版 DSH 没有这个面板，开关保留但不出现。',
        control: h(Segmented, {
          value: buddyPanel ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writeBuddyPanel(next)
            setBuddyPanelState(next)
          },
        }),
      }),
      h(Row, {
        label: '会话完成提醒',
        desc: '别的会话跑完或出错时，让桌宠冒一句气泡（宠物窗没开就用应用内小提示）；正在看的会话不打扰，15 秒内最多一次。',
        control: h(Segmented, {
          value: buddyNotify ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writeBuddyNotify(next)
            setBuddyNotifyState(next)
          },
        }),
      }),
      h(Row, {
        label: '划词搜索',
        desc: '选中对话文字时，划词浮条里「引用」后面多一个「搜这段」，点一下带着选区打开会话内搜索。',
        control: h(Segmented, {
          value: buddySelect ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writeBuddySelect(next)
            setBuddySelectState(next)
          },
        }),
      }),
      h(Row, {
        label: '消息改写',
        desc: '每条用户消息的操作行里加「改写」：把这条原文放回输入框，再用增强提示词同款链路润色一遍（每次消耗所选模型额度）。',
        control: h(Segmented, {
          value: buddyUA ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writeBuddyUserAction(next)
            setBuddyUAState(next)
          },
        }),
      }),
      ),
      settingsPage('content',
      h(Row, {
        label: '对话内联可视化',
        desc: '把回答里的数据直接画成图表嵌在消息里，不用点开附件：识别 dsh-viz 代码块（JSON）与 markdown 表格，支持柱状 / 折线 / 饼图。纯本机渲染，不联网、不额外调用模型；解析失败保持原文。默认关。',
        control: h(Segmented, {
          value: viz ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writeViz(next)
            setViz(next)
          },
        }),
      }),
      h(Row, {
        label: 'dsh-viz 提示词',
        desc: '一键复制系统提示词规则，粘进 DSH 的系统提示词后，模型就会在适合时用 dsh-viz 块输出折线图 / 饼图。不粘也能用——表格照样画成柱状图。',
        control: h('button', {
          type: 'button',
          className: 'dsh-wb-viz-copy',
          onClick: () => {
            copyVizPrompt().then(() => {
              setVizCopied(true)
              setTimeout(() => setVizCopied(false), 1600)
            }).catch(() => { setVizCopied(false) })
          },
        }, vizCopied ? '已复制' : '一键复制'),
      }),
      h(Row, {
        label: '表格增强',
        desc: '给回答里的 markdown 表格加工具栏：点表头排序（数值列按数值、其余按拼音，再点反向），输入关键字筛行，「导出 CSV」把当前可见行下载成表格。纯本机处理，不联网。与「对话内联可视化」互斥——同一张表若已画成图表，这里就不再加工具栏。默认关。',
        control: h(Segmented, {
          value: ttOn ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writeTableTools(next)
            setTtOn(next)
          },
        }),
      }),
      ),
      settingsPage('enhance',
      h(Row, {
        label: '增强提示词',
        desc: '输入框发送钮左侧加魔法棒：点一下把草稿扩写成更完整的提示词，完成后可撤销，手改即失效；每次点击消耗所选模型额度。',
        control: h(Segmented, {
          value: enhanceOn ? 'on' : 'off',
          options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
          onChange: (id) => {
            const next = id === 'on'
            writeEnhance(next)
            setEnhanceOn(next)
          },
        }),
      }),
      h(Row, {
        label: '增强用模型',
        desc: catalog === false
          ? '宿主端接口未就绪：重启 DSH 后可用（client.js 热更不挂宿主路由）。'
          : catalog === null
            ? '正在读取 DSH 模型列表…'
            : '选项取自 DSH 模型列表（按 provider 分组）；不选时显示当前默认模型。',
        control: h(ModelPicker, {
          catalog: catalog || null,
          value: enhanceModel,
          disabled: !enhanceOn,
          onChange: (value) => {
            writeEnhanceModel(value)
            setEnhanceModelState(value)
          },
        }),
      }),
      h(Row, {
        label: '增强风格',
        desc: '只改变增强结果的写法，不改变铁律（不回答请求、语言一致、只输出提示词）：精简更短；严谨规格按「目标 / 范围与约束 / 预期输出」分节；头脑风暴引导多方案探索后再收敛。输入框魔棒旁的小三角也能快速切换。',
        control: h(Segmented, {
          value: enhanceStyle === '' ? 'default' : enhanceStyle,
          options: [
            { id: 'default', label: '默认' },
            { id: 'concise', label: '精简' },
            { id: 'spec', label: '严谨规格' },
            { id: 'brainstorm', label: '头脑风暴' },
          ],
          onChange: (id) => {
            const next: '' | 'concise' | 'spec' | 'brainstorm' = id === 'default' ? '' : id as 'concise' | 'spec' | 'brainstorm'
            writeEnhanceStyle(next)
            setEnhanceStyleState(next)
          },
        }),
      }),
      ),
      settingsPage('system',
      h(Row, {
        label: '应用重启入口',
        desc: '在应用菜单和系统托盘显示“重启 DeepSeek Harness”，重启沿用宿主任务确认。开关立即写入宿主，下次重启生效；关闭会还原原始备份。',
        control: h(Segmented, {
          value: restartEntry,
          options: [
            { id: 'on', label: '开', disabled: restartEntryBusy },
            { id: 'off', label: '关', disabled: restartEntryBusy },
          ],
          onChange: toggleRestartEntry,
        }),
      }),
      restartEntryStatus ? h('div', { className: 'dsh-wb-pet-warn', role: 'status' }, restartEntryStatus) : null,
      h(Row, {
        label: '网关标签泄漏守卫',
        desc: '有些网关转发 DeepSeek 工具调用时解析失败，会把 DSML 控制标签当正文吐出来，这一轮静默结束、标签还写进历史。开启后自动剥掉标签：整块标签直接丢弃、正文后带标签的截断，本轮交给宿主自动重试；标签后确有工具调用时只剥标签、工具照跑。默认开。',
        control: h(Segmented, {
          value: dsmlGuard,
          options: [
            { id: 'on', label: '开', disabled: dsmlGuardBusy },
            { id: 'off', label: '关', disabled: dsmlGuardBusy },
          ],
          onChange: toggleDsmlGuard,
        }),
      }),
      dsmlGuardStatus ? h('div', { className: 'dsh-wb-pet-warn', role: 'status' }, dsmlGuardStatus) : null,
      ),
    )
  }

  return PlayPetsSection
}
