
    /** 设置页页脚数据：版本号与仓库地址由宿主端读本包 package.json 提供。 */
    const FAMILIARS_META_API = '/dsh-familiars/meta/state'
    const RESTART_ENTRY_API = '/dsh-familiars/restart'
    const FAMILIARS_REPO_URL = 'https://github.com/elegant01/dsh-workbuddy-theme'

    /** Buddy 陪伴精灵设置页（settings.section: familiars）。
     *  行组件与分段按钮的类名跟 theme 设置页同名（.dsh-wb-row / .dsh-wb-segmented），
     *  样式在本包 WIDGET_CSS 里复制了一份小而全的：theme 不在时也能正常渲染。 */
    function makeSection(React) {
      const h = React.createElement

      function Row(props) {
        return h('div', { className: 'dsh-wb-row' },
          h('div', { className: 'dsh-wb-row-main' },
            h('div', { className: 'dsh-wb-row-label' }, props.label),
            props.desc ? h('div', { className: 'dsh-wb-row-desc' }, props.desc) : null,
          ),
          props.control ?? null,
        )
      }

      function Segmented(props) {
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

      function findCatalogModel(catalog, value) {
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
      function ModelPicker(props) {
        const [open, setOpen] = React.useState(false)
        const rootRef = React.useRef(null)
        React.useEffect(() => {
          if (!open) return undefined
          const onDocDown = (event) => {
            if (rootRef.current !== null && !rootRef.current.contains(event.target)) setOpen(false)
          }
          document.addEventListener('mousedown', onDocDown)
          return () => document.removeEventListener('mousedown', onDocDown)
        }, [open])
        const catalog = props.catalog
        const groups = catalog && Array.isArray(catalog.providers) ? catalog.providers : []
        let display = findCatalogModel(catalog, props.value)
        if (display === null && props.value === '' && catalog && catalog.default) {
          display = findCatalogModel(catalog, catalog.default.provider + '/' + catalog.default.model)
        }
        const triggerName = h('span', {
          className: 'dsh-wb-modelpick-name' + (display === null ? ' is-empty' : ''),
          ...(display === null ? {} : { 'data-model-id': display.modelId, 'data-provider-id': display.providerId }),
        }, display !== null ? display.name : '请选择模型')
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
              groups.length === 0
                ? h('div', { className: 'dsh-wb-modelpick-empty' }, '模型列表不可用（需重启 DSH 后可用）')
                : groups.map((group) => h('div', { key: group.id, className: 'dsh-wb-modelpick-group' },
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
                )),
            )
            : null,
        )
      }

      function PetScaleSlider(props) {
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
        const [catalog, setCatalog] = React.useState(null)
        const [pets, setPets] = React.useState([])
        const [petOn, setPetOn] = React.useState(petEnabled)
        const [perchAlways, setPerchAlways] = React.useState(perchAlwaysEnabled)
        const [petWindowOn, setPetWindowOn] = React.useState(petWindowEnabled)
        const [petThinking, setPetThinking] = React.useState(petThinkingEnabled)
        const [petWinError, setPetWinError] = React.useState(petWindowErrorText)
        const [restartEntry, setRestartEntry] = React.useState('off')
        const [restartEntryBusy, setRestartEntryBusy] = React.useState(false)
        const [restartEntryStatus, setRestartEntryStatus] = React.useState('')
        const [petWinScale, setPetWinScale] = React.useState(100)
        const [meta, setMeta] = React.useState(null)
        const scaleBusy = React.useRef(0)
        React.useEffect(() => {
          let live = true
          jsonOrNull(FAMILIARS_META_API).then((info) => {
            if (!live || info === null || typeof info.version !== 'string' || info.version === '') return
            setMeta(info)
          })
          return () => { live = false }
        }, [])
        React.useEffect(() => {
          let live = true
          jsonOrNull(RESTART_ENTRY_API).then((state) => {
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
          enhanceCatalog().then((info) => { if (live) setCatalog(info ?? false) })
          return () => { live = false }
        }, [])
        React.useEffect(() => {
          let live = true
          const load = () => {
            petInfo().then((info) => { if (live) setPets(info === null ? [] : info.pets) })
          }
          load()
          petListeners.add(load)
          return () => {
            live = false
            petListeners.delete(load)
          }
        }, [])
        const pet = selectedPet(pets.length === 0 ? null : { pets })
        const deskPet = deskSelectedPet(pets.length === 0 ? null : { pets })
        function pickPet(id) {
          if (pet !== null && pet.id === id) return
          try { localStorage.setItem(PET_ID_KEY, id) } catch { /* 隐私模式写不了，忽略 */ }
          refreshPets()
          // 桌宠没单独选过形象时跟随立牌；单独选过就不再被这里改掉。
          if (deskPetId() === '') void petWindowRequest('pet', { pet: id })
          // 彩蛋 E10 集邮家：每只宠物选中过一次即触发（触发后清空重新累计）。
          eggsOnPetSelect(id)
        }
        /** 桌宠单独换形象：只影响桌面宠物窗，立牌不动。 */
        function pickDeskPet(id) {
          if (deskPetId() === id) return
          writeDeskPetId(id)
          void petWindowRequest('pet', { pet: id })
          refreshPets()
        }
        function openPetDir(event) {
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
        async function toggleRestartEntry(id) {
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
              const messages = {
                'unsupported-platform': '当前平台暂不支持。',
                'backup-missing': '找不到原始备份，无法关闭。',
                'spawn-failed': '后台任务启动失败，未安排。',
              }
              throw new Error(messages[result?.code] ?? '操作失败，宿主文件未修改。')
            }
            setRestartEntry(id)
            if (result.already) {
              setRestartEntryStatus(id === 'on' ? '重启入口已是启用状态。' : '重启入口已是关闭状态。')
            } else {
              setRestartEntryStatus(id === 'on'
                ? '已安排启用：退出并重启 DSH 后，应用菜单和系统托盘会显示重启项。'
                : '已安排关闭：退出 DSH 时自动还原原始 app.asar，重启后生效。')
            }
          } catch (error) {
            setRestartEntryStatus(error instanceof Error ? error.message : '操作失败。')
            const state = await jsonOrNull(RESTART_ENTRY_API)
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
          petWindowOn && pets.length > 1 ? h('div', { className: 'dsh-wb-row dsh-wb-row-stack' },
            h('div', { className: 'dsh-wb-row-main' },
              h('div', { className: 'dsh-wb-row-label' }, '桌宠形象'),
              h('div', { className: 'dsh-wb-row-desc' }, '只换桌面宠物窗这一只；立牌仍用下面「宠物联动」里选的那只。没单独选过时跟随立牌。'),
            ),
            h('div', { className: 'dsh-wb-pet-bar' },
              h('div', { className: 'dsh-wb-pet-list', role: 'radiogroup', 'aria-label': '选择桌宠' },
                pets.map((item) => {
                  const on = deskPet !== null && deskPet.id === item.id
                  return h('button', {
                    key: 'desk-' + item.id,
                    type: 'button',
                    role: 'radio',
                    'aria-checked': on ? 'true' : 'false',
                    className: 'dsh-wb-pet-option' + (on ? ' is-on' : ''),
                    title: item.name || item.id,
                    onClick: () => pickDeskPet(item.id),
                  },
                    h('span', { className: 'dsh-wb-pet-thumb', style: petFrameStyle(item, 30) }),
                    h('span', { className: 'dsh-wb-pet-name' }, item.name || item.id),
                  )
                }),
              ),
            ),
          ) : null,
          pet === null ? null : h('div', { className: 'dsh-wb-row dsh-wb-row-stack' },
            h('div', { className: 'dsh-wb-row-main' },
              h('div', { className: 'dsh-wb-row-label' }, '宠物联动'),
              h('div', { className: 'dsh-wb-row-desc' },
                !petOn
                  ? '已关闭：新会话不显示宠物。'
                  : '来源：内置 Codex 宠物（自动导入）+ ~/.codex/pets + 自制目录。做新宠物：在 DSH 对话里说「帮我做一只宠物」，或点「打开宠物目录」手工放图集（1536×2288，规范见插件 docs/CODEX-PET-CONTRACT.md）。',
              ),
            ),
            h('div', { className: 'dsh-wb-pet-bar' },
              h('button', {
                type: 'button',
                className: 'dsh-wb-pet-open',
                title: '打开自制宠物目录（图集放这里会被自动发现）',
                onClick: openPetDir,
              }, '打开宠物目录'),
              pets.length > 1
                ? h('div', { className: 'dsh-wb-pet-list', role: 'radiogroup', 'aria-label': '选择宠物' },
                  pets.map((item) => {
                    const on = pet.id === item.id
                    return h('button', {
                      key: item.id,
                      type: 'button',
                      role: 'radio',
                      'aria-checked': on ? 'true' : 'false',
                      className: 'dsh-wb-pet-option' + (on ? ' is-on' : ''),
                      title: item.name || item.id,
                      onClick: () => pickPet(item.id),
                    },
                      h('span', { className: 'dsh-wb-pet-thumb', style: petFrameStyle(item, 30) }),
                      h('span', { className: 'dsh-wb-pet-name' }, item.name || item.id),
                    )
                  }),
                )
                : h('span', { className: 'dsh-wb-pet-chip' },
                  h('span', { className: 'dsh-wb-pet-thumb', style: petFrameStyle(pet, 30) }),
                  h('span', { className: 'dsh-wb-pet-name' }, pet.name),
                ),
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
          ),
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
          h(Row, {
            label: '应用重启入口',
            desc: '在应用菜单和系统托盘显示“重启 DeepSeek Harness”，重启沿用宿主任务确认。DSH 运行中改不了 app.asar，开/关都在退出并重启 DSH 后生效；关闭会自动还原原始备份。',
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
            label: '桌面宠物窗',
            desc: '在应用外开一只独立透明置顶的宠物，可拖到窗口外。单击挥手、双击跳跃、拖动跑动、右键菜单；有进行中的会话时，宠物头顶自动冒出窄卡气泡（进行中在最上，中断/失败的往下堆），全部结束自动消失。右键菜单「关闭宠物窗」后，这个开关会自动回到「关」。默认关。',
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
                const next = id === 'default' ? '' : id
                writeEnhanceStyle(next)
                setEnhanceStyleState(next)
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
        )
      }

      return PlayPetsSection
    }
