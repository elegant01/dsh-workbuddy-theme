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

      function PreviewItem(props) {
        return h('div', { className: 'dsh-wb-preview-item' },
          h('div', { className: 'dsh-wb-preview-label' }, props.label),
          h('div', { className: 'dsh-wb-preview-row' }, props.children),
        )
      }

      function SwitchReplica(props) {
        return h('button', {
          type: 'button',
          role: 'switch',
          'aria-checked': props.on ? 'true' : 'false',
          className: '_switch_1ik0f_5',
          tabIndex: -1,
        }, h('span', { className: '_thumb_1ik0f_33' }))
      }

      function Swatch(props) {
        return h('span', { className: 'dsh-wb-swatch', style: { background: props.fill } })
      }

      function SkinCard(props) {
        return h('button', {
          type: 'button',
          role: 'radio',
          className: 'dsh-wb-skin-card' + (props.selected ? ' is-on' : ''),
          'aria-checked': props.selected ? 'true' : 'false',
          style: props.vars,
          onClick: props.onSelect,
          onMouseEnter: props.onHover,
          onMouseLeave: props.onLeave,
        },
          h('div', { className: 'dsh-wb-skin-thumb' },
            h('div', { className: 'dsh-wb-skin-win' },
              h('div', { className: 'dsh-wb-skin-bar' }, h('i'), h('i'), h('i')),
              h('div', { className: 'dsh-wb-skin-body' },
                h('div', { className: 'dsh-wb-skin-side' },
                  h('span', { className: 'dsh-wb-skin-ava' }),
                  h('i'), h('i'), h('i'),
                ),
                h('div', { className: 'dsh-wb-skin-main' },
                  h('div', { className: 'dsh-wb-skin-bub' }),
                  h('i', { className: 'l1' }),
                  h('i', { className: 'l2' }),
                  h('div', { className: 'dsh-wb-skin-composer' }, h('span')),
                ),
              ),
            ),
          ),
          h('div', { className: 'dsh-wb-skin-cap' },
            h('span', { className: 'dsh-wb-skin-name' }, props.name),
            props.sub ? h('span', { className: 'dsh-wb-skin-sub' }, props.sub) : null,
          ),
          props.selected ? h('span', { className: 'dsh-wb-skin-check' }, '✓') : null,
        )
      }

      /** 从目录里找 provider/model 对；找不到返回 null。 */
      function findCatalogModel(catalog, value) {
        if (!catalog || typeof value !== 'string') return null
        const slash = value.indexOf('/')
        if (slash <= 0) return null
        const providerId = value.slice(0, slash)
        const modelId = value.slice(slash + 1)
        const group = catalog.providers.find((item) => item.id === providerId)
        if (group === undefined) return null
        const model = group.models.find((item) => item.id === modelId)
        if (model === undefined) return null
        return { providerId, modelId, name: model.name, providerName: group.name }
      }

      /** 增强用模型选择器：触发器 = 品牌图标 + 具体模型名（空/失效显示「请选择模型」），
       *  菜单按 provider 分组。data-model-id/data-provider-id 交给第 33 段品牌图标规则。 */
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

      return function WorkBuddySection() {
        const [on, setOn] = React.useState(isEnabled)
        const [bundledFont, setBundledFont] = React.useState(bundledFontEnabled)
        const [fontStatus, setFontStatus] = React.useState('')
        const [accent, setAccent] = React.useState(accentChoice)
        const [density, setDensity] = React.useState(densityChoice)
        const [skin, setSkin] = React.useState(skinChoice)
        const [drift, setDriftState] = React.useState(DRIFT.active)
        const [pets, setPets] = React.useState([])
        const [petOn, setPetOn] = React.useState(petEnabled)
        const [codehl, setCodehl] = React.useState(codehlEnabled)
        const [surface, setSurface] = React.useState(surfaceEnabled)
        const [menuEntry, setMenuEntry] = React.useState(menuEntryEnabled)
        const [advanced, setAdvanced] = React.useState(advancedOpen)
        const [motion, setMotion] = React.useState(motionEnabled)
        const [icons, setIcons] = React.useState(iconsEnabled)
        const [bootSplash, setBootSplash] = React.useState(bootSplashEnabled)
        const [bootSvg, setBootSvg] = React.useState(customBootSvg)
        const [bootSvgText, setBootSvgText] = React.useState('')
        const [bootSvgOpen, setBootSvgOpen] = React.useState(false)
        const [bootSvgStatus, setBootSvgStatus] = React.useState('')
        const [petWindowOn, setPetWindowOn] = React.useState(petWindowEnabled)
        const [petWinError, setPetWinError] = React.useState(petWindowErrorText)
        const [petWinScale, setPetWinScale] = React.useState(100)
        const scaleBusy = React.useRef(0)
        const [meta, setMeta] = React.useState(null)
        React.useEffect(() => {
          let live = true
          pluginInfo().then((info) => { if (live) setMeta(info) })
          return () => { live = false }
        }, [])
        // 卡片右上角 × 关闭时走同一把 gate：设置行的分段控件要跟着跳到「关」。
        React.useEffect(() => {
          gateListeners.add(fn)
          return () => { gateListeners.delete(fn) }
        }, [])
        React.useEffect(() => {
          const fn = () => {
            setPetWindowOn(petWindowEnabled())
            setPetWinError(petWindowErrorText)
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
        const [enhanceOn, setEnhanceOn] = React.useState(enhanceEnabled)
        const [enhanceModel, setEnhanceModelState] = React.useState(enhanceModelChoice)
        const [enhanceStyle, setEnhanceStyleState] = React.useState(enhanceStyleChoice)
        const [importOpen, setImportOpen] = React.useState(false)
        const [importText, setImportText] = React.useState('')
        const [catalog, setCatalog] = React.useState(null)
        const [exportStatus, setExportStatus] = React.useState('')
        React.useEffect(() => {
          let live = true
          enhanceCatalog().then((info) => { if (live) setCatalog(info ?? false) })
          return () => { live = false }
        }, [])
        React.useEffect(() => {
          DRIFT.listeners.add(setDriftState)
          return () => DRIFT.listeners.delete(setDriftState)
        }, [])
        React.useEffect(() => {
          const fn = (enabled, message) => {
            setBundledFont(enabled)
            if (typeof message === 'string') setFontStatus(message)
          }
          FONT.listeners.add(fn)
          return () => { FONT.listeners.delete(fn) }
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
        function pickPet(id) {
          if (pet !== null && pet.id === id) return
          try { localStorage.setItem(PET_ID_KEY, id) } catch { /* 隐私模式写不了，忽略 */ }
          refreshPets()
          void petWindowRequest('pet', { pet: id })
        }
        function openPetDir(event) {
          const btn = event.currentTarget
          fetch('/dsh-workbuddy-theme/pet/open-dir', { method: 'POST', headers: { 'x-dsh-workbuddy': 'dsh' } })
            .then((r) => r.json())
            .then((info) => {
              if (info === null || info.ok !== true) throw new Error(info?.error ?? '打开失败')
              btn.textContent = '已打开'
            })
            .catch(() => { btn.textContent = '打开失败' })
            .finally(() => { setTimeout(() => { btn.textContent = '打开宠物目录' }, 1600) })
        }
        function pickSkin(id) {
          clearSkinPreview()
          writeSkin(id)
          try {
            REAPPLY.call()
          } catch (error) {
            console.warn('[dsh-workbuddy-theme] 切换皮肤失败：', error)
          }
          setSkin(id)
        }
        /** 启动屏预览：克隆注入的 .wb-boot-splash 整屏显示——它的 CSS 与启动令牌
         *  常驻在当前页面（html[data-dsh-wb-boot] 属性全程挂着），克隆出来跟真启动
         *  的配色/皮肤/深浅/动画完全一致。编辑器打开且合法的草稿 SVG 优先于已保存
         *  的自定义 SVG，都空就预览内置动画；文案从固定池随机挑（与启动一致）。
         *  预览节点独立挂在 body，点击任意处/Esc 关闭，不影响页面本身。 */
        function previewBootSplash() {
          const source = document.querySelector('.wb-boot-splash')
          if (!source) { setBootSvgStatus('预览失败：启动屏还没注入（index.js 改动需重启 DSH 后生效）'); return }
          const draft = bootSvgOpen ? bootSvgText.trim() : ''
          const customRaw = draft !== '' ? draft : bootSvg
          if (draft !== '') {
            const check = validateBootSvg(draft)
            if (!check.ok) { setBootSvgStatus('预览失败：' + check.message); return }
          }
          const node = source.cloneNode(true)
          node.removeAttribute('aria-hidden')
          node.style.display = 'block'
          node.style.pointerEvents = 'auto'
          node.style.zIndex = '2147483646'
          if (customRaw !== '') {
            const parsed = new DOMParser().parseFromString(customRaw, 'image/svg+xml')
            const root = parsed.documentElement
            if (parsed.getElementsByTagName('parsererror').length === 0 && String(root.nodeName).toLowerCase() === 'svg') {
              /* 与启动注入脚本同一套清洗：只留图形与样式 */
              const bad = { script: 1, foreignobject: 1, iframe: 1, object: 1, embed: 1, audio: 1, video: 1 }
              const walk = (el) => {
                if (bad[String(el.nodeName).toLowerCase()]) {
                  if (el.parentNode) el.parentNode.removeChild(el)
                  return
                }
                for (const attr of [...(el.attributes || [])]) {
                  const name = String(attr.name).toLowerCase()
                  const val = String(attr.value || '')
                  if (name.slice(0, 2) === 'on') el.removeAttribute(attr.name)
                  else if (name === 'href' || name === 'xlink:href' || name === 'src') {
                    const v = val.trim().toLowerCase()
                    if (v.charAt(0) !== '#' && v.slice(0, 5) !== 'data:') el.removeAttribute(attr.name)
                  }
                }
                for (const child of [...el.children]) walk(child)
              }
              walk(root)
              const num = /^\s*([0-9.]+)(px)?\s*$/i
              const mw = num.exec(root.getAttribute('width') || '')
              const mh = num.exec(root.getAttribute('height') || '')
              root.setAttribute('width', '100%')
              root.setAttribute('height', '100%')
              if (!root.getAttribute('viewBox') && mw && mh && parseFloat(mw[1]) > 0 && parseFloat(mh[1]) > 0) {
                root.setAttribute('viewBox', '0 0 ' + parseFloat(mw[1]) + ' ' + parseFloat(mh[1]))
              }
              const art = node.querySelector('.wb-boot-splash-art')
              if (art) {
                art.textContent = ''
                art.appendChild(document.importNode(root, true))
                node.classList.add('wb-boot-splash-custom')
              }
            }
          }
          const hintText = pickBootText()
          const hint = node.querySelector('.wb-boot-hint')
          if (hint) hint.textContent = hintText
          for (const el of node.querySelectorAll('.ws-hint')) el.textContent = hintText
          const tip = document.createElement('div')
          tip.textContent = '预览 · 点击任意处或按 Esc 退出'
          tip.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#000000a6;color:#fff;font-size:12px;line-height:18px;padding:6px 12px;border-radius:999px'
          node.appendChild(tip)
          const onKey = (event) => {
            if (event.key !== 'Escape') return
            event.preventDefault()
            event.stopPropagation()
            node.remove()
            document.removeEventListener('keydown', onKey, true)
          }
          node.addEventListener('click', () => {
            node.remove()
            document.removeEventListener('keydown', onKey, true)
          }, { once: true })
          document.addEventListener('keydown', onKey, true)
          document.body.appendChild(node)
        }
        const groupTitle = (text) => h('div', { className: 'dsh-wb-group-title' }, text)
        return h('div', { className: 'dsh-wb-panel' },
          h('div', { className: 'dsh-wb-panel-title' }, 'WorkBuddy 外观'),
          h('div', { className: 'dsh-wb-panel-hint' }, '复刻自 WorkBuddy 的设计令牌：中性灰底 + 薄荷绿交互色，正文 14/22，对话栏 848px。'),
          h(Row, {
            label: '启用 WorkBuddy 主题',
            desc: '关闭后立即回到 DSH 默认配色与字体，开关状态记在本机。',
            control: h(Segmented, {
              value: on ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                try {
                  ON_SWITCH.call(next)
                } catch (error) {
                  console.warn('[dsh-workbuddy-theme] 切换主题失败：', error)
                }
                setOn(next)
              },
            }),
          }),
          groupTitle('视觉'),
          h(Row, {
            label: 'HarmonyOS Sans SC 字体',
            desc: fontStatus !== ''
              ? fontStatus
              : on
                ? FONT_DESC
                : '需先启用 WorkBuddy 主题。' + FONT_OFF_DESC,
            control: h(Segmented, {
              value: bundledFont ? 'on' : 'off',
              options: [
                { id: 'on', label: '开', disabled: !on },
                { id: 'off', label: '关' },
              ],
              onChange: (id) => {
                const next = id === 'on'
                if (!next) {
                  writeBundledFont(false)
                  setFontStatus('')
                  removeFontFace()
                  REAPPLY.call()
                  return
                }
                writeBundledFont(true)
                setFontStatus('正在检查本机字体…')
                ensureFont().then((result) => {
                  // 期间用户可能又关掉了；以落盘状态为准，别把样式装回来。
                  if (!bundledFontEnabled()) { setFontStatus(''); return }
                  if (!result.ok) {
                    writeBundledFont(false)
                    setFontStatus(fontFailureText(result.reason))
                    REAPPLY.call()
                    return
                  }
                  installFontFace()
                  REAPPLY.call()
                  verifyFontFace().then((check) => {
                    if (!bundledFontEnabled()) return
                    if (!check.ok) {
                      console.info('[dsh-workbuddy-theme] 字体加载失败：', check.reason, document.fonts?.status)
                      writeBundledFont(false)
                      setFontStatus(fontFailureText(check.reason))
                      removeFontFace()
                      REAPPLY.call()
                      return
                    }
                    setFontStatus('字体已生效')
                  })
                })
              },
            }),
          }),
          h('div', { className: 'dsh-wb-row dsh-wb-row-stack' },
            h('div', { className: 'dsh-wb-row-main' },
              h('div', { className: 'dsh-wb-row-label' }, '外观皮肤'),
              h('div', { className: 'dsh-wb-row-desc' }, '默认系统外观（WorkBuddy 薄荷绿）；选中皮肤后接管背景、侧栏、气泡、边框与主色，交互色三档随之禁用，仅作用于浅色主题。'),
            ),
            h('div', { className: 'dsh-wb-skins', role: 'radiogroup', 'aria-label': '外观皮肤' },
              h(SkinCard, {
                key: 'system',
                name: '系统（默认）',
                sub: '薄荷绿',
                selected: skin === '',
                vars: {
                  '--bk-bg': 'var(--dsw-alias-bg-base)',
                  '--bk-side': 'var(--dsw-specific-sidebar-fill)',
                  '--bk-card': 'var(--dsw-alias-bg-layer-1)',
                  '--bk-bubble': 'var(--wb-bubble-fill)',
                  '--bk-line': 'var(--wb-border)',
                  '--bk-accent': (ACCENTS[accent] ?? ACCENTS.mint)['--wb-control-on'].light,
                },
                onSelect: () => pickSkin(''),
                onHover: () => previewSkin(''),
                onLeave: () => endSkinPreview(),
              }),
              SKIN_PRESETS.map((preset) => h(SkinCard, {
                key: preset.id,
                name: preset.name,
                sub: '',
                selected: skin === preset.id,
                vars: skinPreviewVars(preset),
                onSelect: () => pickSkin(preset.id),
                onHover: () => previewSkin(preset.id),
                onLeave: () => endSkinPreview(),
              })),
            ),
          ),
          h(Row, {
            label: '交互色',
            desc: skin === ''
              ? '按钮、开关、复选框、发送键、光标与选中色共用；切换时 200ms 淡入。'
              : '已由皮肤提供，切回「系统」后可手动选择。',
            control: h(Segmented, {
              value: accent,
              options: [
                { id: 'mint', label: '薄荷绿', disabled: skin !== '' },
                { id: 'indigo', label: '靛蓝', disabled: skin !== '' },
                { id: 'amber', label: '琥珀', disabled: skin !== '' },
              ],
              onChange: (id) => {
                writeAccent(id)
                try {
                  REAPPLY.call()
                } catch (error) {
                  console.warn('[dsh-workbuddy-theme] 切换交互色失败：', error)
                }
                setAccent(id)
              },
            }),
          }),
          h(Row, {
            label: '字号密度',
            desc: '紧凑 13px / 宽松 15px；标准档跟随宿主设置里的字号调节。',
            control: h(Segmented, {
              value: density,
              options: [{ id: 'compact', label: '紧凑' }, { id: 'standard', label: '标准' }, { id: 'roomy', label: '宽松' }],
              onChange: (id) => {
                writeDensity(id)
                try {
                  REAPPLY.call()
                } catch (error) {
                  console.warn('[dsh-workbuddy-theme] 切换字号密度失败：', error)
                }
                setDensity(id)
              },
            }),
          }),
          h(Row, {
            label: '代码高亮',
            desc: '代码块语法色换成 WorkBuddy/GitHub 浅色系：关键字深蓝、字符串藏青、数字橙棕、注释灰色斜体。',
            control: h(Segmented, {
              value: codehl ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeCodehl(next)
                setCodehl(next)
              },
            }),
          }),
          h(Row, {
            label: '列表动效',
            desc: '侧栏会话与工具行悬停 0.15s 缓动淡入、按住再深一档，发送按钮按压变深；量自 WorkBuddy 动效令牌。',
            control: h(Segmented, {
              value: motion ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeMotion(next)
                setMotion(next)
              },
            }),
          }),
          h(Row, {
            label: '图标',
            desc: '工具行 7 类、发送钮（纸飞机）、新建会话钮（方框笔）换成 WorkBuddy 的 lucide 图标；关掉回退 DSH 自绘图标。',
            control: h(Segmented, {
              value: icons ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeIcons(next)
                setIcons(next)
              },
            }),
          }),
          h(Row, {
            label: '浮层皮肤',
            desc: '右键菜单、模型下拉、账号菜单、toast 与滚动条统一成 WorkBuddy 浅色浮层：白卡、圆角 12、软阴影、hover 5% 黑；暗色一律沿用宿主。',
            control: h(Segmented, {
              value: surface ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeSurface(next)
                setSurface(next)
              },
            }),
          }),
          h(Row, {
            label: '账号菜单外观入口',
            desc: '左下角账号菜单在「设置」下面多一条「外观」，点击弹出独立的外观设置弹窗（皮肤预览卡 + 主题色，悬停试穿、点击即生效，与设置页同款）；关掉后菜单保持宿主原样（下次弹出生效）。',
            control: h(Segmented, {
              value: menuEntry ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeMenuEntryEnabled(next)
                setMenuEntry(next)
              },
            }),
          }),
          groupTitle('启动'),
          h(Row, {
            label: '启动动画',
            desc: 'DSH 启动加载时用整页 SVG 动画（品牌光场 + 星芒涟漪）替代宿主加载页；关掉回退宿主原始加载页。下次启动生效。',
            control: h(Segmented, {
              value: bootSplash ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeBootSplash(next)
                setBootSplash(next)
              },
            }),
          }),
          h(Row, {
            label: '自定义启动动画',
            desc: bootSvgOpen
              ? '粘贴一个完整 SVG（≤300KB）整页覆盖内置动画。宽高会强制铺满，没写 viewBox 时按 width/height 或内容自动适配。只保留图形与样式：脚本、事件属性、外链资源会被剔除。'
              : bootSvgStatus !== ''
                ? bootSvgStatus
                : bootSvg !== ''
                  ? '已使用自定义 SVG（约 ' + Math.max(1, Math.round(bootSvg.length / 1024)) + 'KB），内置的加载提示会一并被替换。下次启动生效。'
                  : '粘贴自己的 SVG 整页覆盖内置动画；留空则用内置的光场星芒。可用 var(--wb-boot-accent)、var(--wb-boot-canvas) 等启动页变量跟随皮肤与深浅色。下次启动生效。',
            control: bootSvgOpen
              ? h('div', { className: 'dsh-wb-reset-actions' },
                h('button', {
                  type: 'button',
                  className: 'dsh-wb-btn',
                  onClick: () => { setBootSvgOpen(false); setBootSvgStatus('') },
                }, '收起'),
              )
              : h('div', { className: 'dsh-wb-reset-actions' },
                h('button', {
                  type: 'button',
                  className: 'dsh-wb-btn',
                  onClick: () => {
                    setBootSvgText(bootSvg)
                    setBootSvgOpen(true)
                    setBootSvgStatus('')
                  },
                }, bootSvg !== '' ? '更换 SVG' : '自定义 SVG'),
                h('button', {
                  type: 'button',
                  className: 'dsh-wb-btn',
                  onClick: () => previewBootSplash(),
                }, '预览'),
                bootSvg !== ''
                  ? h('button', {
                    type: 'button',
                    className: 'dsh-wb-btn',
                    onClick: () => {
                      writeCustomBootSvg('')
                      setBootSvg('')
                      setBootSvgStatus('已恢复内置动画，下次启动生效')
                    },
                  }, '恢复内置')
                  : null,
              ),
          }),
          bootSvgOpen ? h('div', { className: 'dsh-wb-row dsh-wb-row-stack' },
            h('div', { className: 'dsh-wb-row-main' },
              h('div', { className: 'dsh-wb-row-label' }, 'SVG 源码'),
              h('div', { className: 'dsh-wb-row-desc' }, bootSvgStatus !== ''
                ? bootSvgStatus
                : '粘贴完整 <svg>…</svg>' + (bootSvgText !== '' ? '；当前 ' + bootSvgText.length + ' 字符（上限 300KB）' : '。')),
            ),
            h('textarea', {
              className: 'dsh-wb-import-box',
              rows: 8,
              spellCheck: false,
              placeholder: '<svg viewBox="0 0 1440 900" xmlns="http://www.w3.org/2000/svg">…</svg>',
              value: bootSvgText,
              onChange: (event) => setBootSvgText(event.target.value),
            }),
            h('div', { className: 'dsh-wb-reset-actions' },
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => {
                  const raw = bootSvgText.trim()
                  const check = validateBootSvg(raw)
                  if (!check.ok) { setBootSvgStatus('保存失败：' + check.message); return }
                  if (!writeCustomBootSvg(raw)) { setBootSvgStatus('保存失败：本机存储不可写'); return }
                  setBootSvg(raw)
                  setBootSvgOpen(false)
                  setBootSvgStatus('已保存，下次启动生效')
                },
              }, '保存'),
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => previewBootSplash(),
              }, '预览'),
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => {
                  setBootSvgOpen(false)
                  setBootSvgText(bootSvg)
                  setBootSvgStatus('')
                },
              }, '取消'),
            ),
          ) : null,
          groupTitle('会话'),
          h(Row, {
            label: '桌面宠物窗',
            desc: '在应用外开一只独立透明置顶的宠物，可拖到窗口外。单击挥手、双击跳跃、拖动跑动、右键菜单；有进行中的会话时，宠物头顶自动冒出窄卡气泡（进行中在最上，中断/失败的往下堆），全部结束自动消失。右键菜单「关闭宠物窗」后，这个开关会自动回到「关」。默认关。'
              + (petWinError ? ' ⚠ ' + petWinError : ''),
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
            desc: '只改变增强结果的写法，不改变铁律（不回答请求、语言一致、只输出提示词）：精简更短；严谨规格按「目标 / 范围与约束 / 预期输出」分节；头脑风暴引导多方案探索后再收敛。',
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
          h('button', {
            type: 'button',
            className: 'dsh-wb-adv-toggle' + (advanced ? ' is-open' : ''),
            'aria-expanded': advanced ? 'true' : 'false',
            onClick: () => {
              const next = !advanced
              writeAdvancedOpen(next)
              setAdvanced(next)
            },
          },
            h('span', { className: 'dsh-wb-adv-arrow', 'aria-hidden': 'true' }, '▸'),
            '高级（配置导入导出、适配状态、控件预览）',
          ),
          h('div', { className: 'dsh-wb-advanced' + (advanced ? ' is-open' : '') },
          h(Row, {
            label: '恢复默认 / 导出',
            desc: exportStatus !== ''
              ? exportStatus
              : '恢复默认清空本机全部 WorkBuddy 设置并回退宿主原生（立即生效）；导出把当前设置复制成 JSON。',
            control: h('div', { className: 'dsh-wb-reset-actions' },
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => {
                  const config = {}
                  try {
                    for (const key of Object.keys(localStorage)) {
                      if (key.startsWith('dsh-workbuddy-theme:')) config[key.slice('dsh-workbuddy-theme:'.length)] = localStorage.getItem(key)
                    }
                    navigator.clipboard.writeText(JSON.stringify(config, null, 2))
                      .then(() => setExportStatus('已导出并复制到剪贴板'))
                      .catch(() => setExportStatus('复制失败：浏览器拒绝了剪贴板权限'))
                  } catch {
                    setExportStatus('导出失败：本机存储不可读')
                  }
                },
              }, '导出配置'),
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => {
                  setImportOpen(!importOpen)
                  setExportStatus('')
                },
              }, importOpen ? '收起导入' : '导入配置'),
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn is-danger',
                onClick: () => {
                  try {
                    for (const key of Object.keys(localStorage)) {
                      if (key.startsWith('dsh-workbuddy-theme:')) localStorage.removeItem(key)
                    }
                  } catch { /* 隐私模式写不了，忽略 */ }
                  try { ON_SWITCH.call(true) } catch { /* 宿主拒绝时保持现状 */ }
                  void syncPetWindow()
                  setOn(true)
                  setBundledFont(bundledFontEnabled())
                  setFontStatus('')
                  removeFontFace()
                  setAccent(accentChoice())
                  setDensity(densityChoice())
                  setSkin(skinChoice())
                  setPetOn(petEnabled())
                  setCodehl(codehlEnabled())
                  setMotion(motionEnabled())
                  setIcons(iconsEnabled())
                  setSurface(true)
                  setBootSplash(bootSplashEnabled())
                  setBootSvg(customBootSvg())
                  setBootSvgOpen(false)
                  setBootSvgText('')
                  setBootSvgStatus('')
                  setPetWindowOn(petWindowEnabled())
                  setPetWinError(petWindowErrorText)
                  setEnhanceOn(enhanceEnabled())
                  setEnhanceModelState(enhanceModelChoice())
                  setEnhanceStyleState(enhanceStyleChoice())
                  setImportOpen(false)
                  setImportText('')
                  setExportStatus('已恢复默认设置')
                },
              }, '恢复默认'),
            ),
          }),
          importOpen ? h('div', { className: 'dsh-wb-row dsh-wb-row-stack' },
            h('div', { className: 'dsh-wb-row-main' },
              h('div', { className: 'dsh-wb-row-label' }, '导入配置'),
              h('div', { className: 'dsh-wb-row-desc' }, '粘贴「导出配置」复制出的 JSON；只恢复白名单键（主题开关、字体、交互色、密度、皮肤、宠物、各功能开关、自定义启动 SVG、增强模型与风格），未知或非法值忽略。'),
            ),
            h('textarea', {
              className: 'dsh-wb-import-box',
              rows: 5,
              spellCheck: false,
              placeholder: '{"accent": "indigo", "density": "compact", ...}',
              value: importText,
              onChange: (event) => setImportText(event.target.value),
            }),
            h('div', { className: 'dsh-wb-reset-actions' },
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => {
                  const raw = importText.trim()
                  if (raw === '') { setExportStatus('导入失败：内容为空'); return }
                  let parsed
                  try { parsed = JSON.parse(raw) } catch { setExportStatus('导入失败：不是有效 JSON'); return }
                  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
                    setExportStatus('导入失败：应为键值对象（导出文件的格式）')
                    return
                  }
                  const IMPORT_KEYS = [
                    'enabled', 'bundled-font', 'accent', 'density', 'skin', 'pet', 'pet-id',
                    'codehl', 'motion', 'icons', 'surface', 'boot-splash', 'boot-svg', 'enhance', 'enhance-model', 'enhance-style', 'overview', 'pet-window',
                  ]
                  let applied = 0
                  try {
                    for (const key of IMPORT_KEYS) {
                      if (!Object.prototype.hasOwnProperty.call(parsed, key)) continue
                      const value = parsed[key]
                      const limit = key === 'boot-svg' ? BOOT_SVG_LIMIT : 200
                      if (typeof value !== 'string' || value.length > limit) continue
                      if (key === 'boot-svg' && (value === '' || !validateBootSvg(value).ok)) continue
                      localStorage.setItem('dsh-workbuddy-theme:' + key, value)
                      applied += 1
                    }
                  } catch { setExportStatus('导入失败：本机存储不可写'); return }
                  if (applied === 0) { setExportStatus('导入失败：没有可识别的白名单键'); return }
                  // 即时生效：令牌/密度/皮肤走 REAPPLY，其余开关走各自 gate。
                  try { ON_SWITCH.call(isEnabled()) } catch { /* 忽略 */ }
                  try { REAPPLY.call() } catch { /* 忽略 */ }
                  try {
                    applyPetGate()
                    applyCodehlGate()
                    applySurfaceGate()
                    applyMotionGate()
                    applyIconsGate()
                    applyEnhanceGate()
                    notifyGate()
                  } catch { /* 单个 gate 失败不影响其余 */ }
                  void syncPetWindow()
                  try {
                    if (bundledFontEnabled()) installFontFace()
                    else removeFontFace()
                  } catch { /* 忽略 */ }
                  setOn(isEnabled())
                  setBundledFont(bundledFontEnabled())
                  setAccent(accentChoice())
                  setDensity(densityChoice())
                  setSkin(skinChoice())
                  setPetOn(petEnabled())
                  setCodehl(codehlEnabled())
                  setMotion(motionEnabled())
                  setIcons(iconsEnabled())
                  setSurface(surfaceEnabled())
                  setBootSplash(bootSplashEnabled())
                  setBootSvg(customBootSvg())
                  setBootSvgOpen(false)
                  setBootSvgText('')
                  setBootSvgStatus('')
                  setPetWindowOn(petWindowEnabled())
                  setPetWinError(petWindowErrorText)
                  setEnhanceOn(enhanceEnabled())
                  setEnhanceModelState(enhanceModelChoice())
                  setEnhanceStyleState(enhanceStyleChoice())
                  setImportOpen(false)
                  setImportText('')
                  setExportStatus('已导入 ' + applied + ' 项配置')
                },
              }, '应用导入'),
              h('button', {
                type: 'button',
                className: 'dsh-wb-btn',
                onClick: () => { setImportOpen(false); setImportText(''); setExportStatus('') },
              }, '取消'),
            ),
          ) : null,
          h(Row, { label: '配色', desc: '由 --dsw-static-* 静态色阶整体重排，明暗两态各自成对。', control: h('span', { className: 'dsh-wb-row-label' }, '浅色 / 跟随系统') }),
          h(Row, { label: '对话栏宽度', desc: '默认 848px；窗口宽于 1681px 时 1008px；仍可用宽度手柄拖拽覆盖。' }),
          h(Row, { label: '已知取舍', desc: '中性 14 档明暗同值；深色是「跟随」而非逐档复刻。' }),
          h(Row, {
            label: '适配状态',
            desc: '宿主升级改了类名时，结构层自动停用并在这里与会话头胶囊提示；配色不受影响。',
            control: h('span', {
              className: 'dsh-wb-row-label',
              style: drift ? { color: '#d97706' } : undefined,
            }, drift ? '适配失效 · 请更新插件' : '正常'),
          }),
          h('div', { className: 'dsh-wb-panel-title', style: { marginTop: 14 } }, '控件预览'),
          h('div', { className: 'dsh-wb-panel-hint' }, '主题当前实际生效的效果；哪一项看着不对，就是那一处坏了。'),
          h('div', { className: 'dsh-wb-preview' },
            h(PreviewItem, { label: '复选框' },
              h('input', { type: 'checkbox', defaultChecked: true }),
              h('input', { type: 'checkbox' }),
            ),
            h(PreviewItem, { label: '单选框' },
              h('input', { type: 'radio', defaultChecked: true }),
              h('input', { type: 'radio' }),
            ),
            h(PreviewItem, { label: '开关' },
              h(SwitchReplica, { on: true }),
              h(SwitchReplica, { on: false }),
            ),
            h(PreviewItem, { label: '交互色' }, h(Swatch, { fill: 'var(--wb-control-on)' })),
            h(PreviewItem, { label: '用户气泡' }, h(Swatch, { fill: 'var(--wb-bubble-fill)' })),
            h(PreviewItem, { label: '文字层级' },
              h('span', { style: { color: 'var(--dsw-alias-label-primary)' } }, '一'),
              h('span', { style: { color: 'var(--dsw-alias-label-secondary)' } }, '二'),
              h('span', { style: { color: 'var(--dsw-alias-label-tertiary)' } }, '三'),
            ),
          ),
          h('div', { className: 'dsh-wb-footer' },
            h('div', { className: 'dsh-wb-footer-meta' },
              h('span', { className: 'dsh-wb-footer-name' }, 'WorkBuddy 主题'),
              meta !== null && meta.version !== ''
                ? h('span', { className: 'dsh-wb-footer-version' }, 'v' + meta.version)
                : null,
            ),
            h('div', { className: 'dsh-wb-footer-actions' },
              h('a', {
                className: 'dsh-wb-github',
                href: meta !== null && meta.repo !== '' ? meta.repo : REPO_URL,
                target: '_blank',
                rel: 'noreferrer noopener',
                title: '打开 GitHub 仓库，点个 Star 支持一下',
              },
                h('svg', { viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': 'true', style: { fill: 'currentColor' } },
                  h('path', { d: 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z' }),
                ),
                'GitHub',
                h('span', { className: 'dsh-wb-github-sep', 'aria-hidden': 'true' }, '·'),
                h('svg', { className: 'dsh-wb-github-star', viewBox: '0 0 24 24', width: 14, height: 14, 'aria-hidden': 'true', style: { fill: 'currentColor' } },
                  h('path', { d: 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z' }),
                ),
                'Star',
              ),
            ),
          ),
          ),
        )
      }
    }

    /** 一次性把 P2 的四个槽位挂上。任何一个槽位未声明都不影响其它几项。 */
