import { isEnabled, ON_SWITCH, REAPPLY, notifyGate, writeEnabled } from './runtime.js'
import { DRIFT } from './styles.js'
import { ACCENTS, SKIN_PRESETS } from './tokens.js'
import { FONT, FONT_DESC, FONT_OFF_DESC, bundledFontEnabled, ensureFont, fontFailureText, installFontFace, removeFontFace, verifyFontFace, writeBundledFont } from './font.js'
import { ACCENT_KEY, DENSITY_KEY, SESSION_DENSITY_KEY, SKIN_KEY, accentChoice, applySessionListDensity, clearSkinPreview, densityChoice, endSkinPreview, previewSkin, sessionListDensityChoice, skinChoice, skinPreviewVars, writeAccent, writeDensity, writeSessionListDensity, writeSkin } from './appearance.js'
import { applyAutomationCardsGate, applyCodehlGate, applyHistoryNavGate, applyIconsGate, applyKunGifGate, applyLiveReasoningGate, applyMotionGate, applyNoWorkspaceGate, applySurfaceGate, automationCardsEnabled, codehlEnabled, contextCardEnabled, historyNavEnabled, iconsEnabled, kunGifEnabled, liveReasoningEnabled, modelSwitchEnabled, motionEnabled, noWorkspaceEnabled, placeholderEnabled, surfaceEnabled, writeAutomationCards, writeCodehl, writeContextCard, writeHistoryNav, writeIcons, writeKunGif, writeLiveReasoning, writeModelSwitch, writeMotion, writeNoWorkspace, writePlaceholder, writeSurface } from './gates.js'
import { BOOT_SPLASH_KEY, BOOT_SVG_KEY, BOOT_SVG_LIMIT, bootSplashEnabled, customBootSvg, pickBootText, validateBootSvg, writeBootSplash, writeCustomBootSvg } from './boot.js'
import { menuEntryEnabled, writeMenuEntryEnabled } from './menu-entry.js'
import { NAV_DOCK_KEY, NAV_DOCK_LIGHT_KEY, NAV_DOCK_ORDER_KEY, applyNavDockGate, applyNavDockLightGate, navDockDensity, navDockEnabled, navDockLightEnabled, writeNavDock, writeNavDockDensity, writeNavDockLight } from './nav-dock.js'
import { applyWorkspaceAppearanceGate, workspaceAppearanceEnabled, writeWorkspaceAppearance } from './workspace-appearance.js'
import { REPO_URL, pluginInfo } from './meta.js'
import type { PluginMeta } from './meta.js'
import type { ReactNS } from './host.js'

export function makeSection(React: ReactNS) {
      const h = React.createElement

      function Row(props: any) {
        return h('div', { className: 'dsh-wb-row' },
          h('div', { className: 'dsh-wb-row-main' },
            h('div', { className: 'dsh-wb-row-label' }, props.label),
            props.desc ? h('div', { className: 'dsh-wb-row-desc' }, props.desc) : null,
          ),
          props.control ?? null,
        )
      }

      function Segmented(props: any) {
        return h('div', { className: 'dsh-wb-segmented' },
          props.options.map((o: any) => h('button', {
            key: o.id,
            type: 'button',
            'aria-pressed': props.value === o.id ? 'true' : 'false',
            disabled: o.disabled === true,
            onClick: () => { if (o.disabled !== true) props.onChange(o.id) },
          }, o.label)),
        )
      }

      function PreviewItem(props: any) {
        return h('div', { className: 'dsh-wb-preview-item' },
          h('div', { className: 'dsh-wb-preview-label' }, props.label),
          h('div', { className: 'dsh-wb-preview-row' }, props.children),
        )
      }

      function SwitchReplica(props: any) {
        return h('button', {
          type: 'button',
          role: 'switch',
          'aria-checked': props.on ? 'true' : 'false',
          className: '_switch_1ik0f_5',
          tabIndex: -1,
        }, h('span', { className: '_thumb_1ik0f_33' }))
      }

      function Swatch(props: any) {
        return h('span', { className: 'dsh-wb-swatch', style: { background: props.fill } })
      }

      function SkinCard(props: any) {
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

      /** 未装 Buddy 陪伴精灵时的一次性引导卡。检测用 familiars apply 落的门控属性：
          装了（哪怕总开关关着）属性就在；未装/卸载后完全不存在。 */
      const GUIDE_DISMISS_KEY = 'dsh-workbuddy-theme:familiars-guide'
      function guideDismissed() {
        try { return localStorage.getItem(GUIDE_DISMISS_KEY) === '1' } catch { return false }
      }

      /** 从目录里找 provider/model 对；找不到返回 null。 */
      return function WorkBuddySection() {
        const [on, setOn] = React.useState(isEnabled)
        const [bundledFont, setBundledFont] = React.useState(bundledFontEnabled)
        const [fontStatus, setFontStatus] = React.useState('')
        const [accent, setAccent] = React.useState(accentChoice)
        const [density, setDensity] = React.useState(densityChoice)
        const [sessionDensity, setSessionDensity] = React.useState(sessionListDensityChoice)
        const [skin, setSkin] = React.useState(skinChoice)
        const [drift, setDriftState] = React.useState(DRIFT.active)
        const [codehl, setCodehl] = React.useState(codehlEnabled)
        const [surface, setSurface] = React.useState(surfaceEnabled)
        const [historyNav, setHistoryNav] = React.useState(historyNavEnabled)
        const [liveReasoning, setLiveReasoning] = React.useState(liveReasoningEnabled)
        const [noWorkspace, setNoWorkspace] = React.useState(noWorkspaceEnabled)
        const [contextCard, setContextCard] = React.useState(contextCardEnabled)
        const [modelSwitch, setModelSwitch] = React.useState(modelSwitchEnabled)
        const [automationCards, setAutomationCards] = React.useState(automationCardsEnabled)
        const [navDock, setNavDock] = React.useState(navDockEnabled)
        const [navDensity, setNavDensity] = React.useState(navDockDensity)
        const [navLight, setNavLight] = React.useState(navDockLightEnabled)
        const [workspaceAppearance, setWorkspaceAppearance] = React.useState(workspaceAppearanceEnabled)
        const [placeholder, setPlaceholderState] = React.useState(placeholderEnabled)
        const [menuEntry, setMenuEntry] = React.useState(menuEntryEnabled)
        const [settingsTab, setSettingsTab] = React.useState('appearance')
        const [motion, setMotion] = React.useState(motionEnabled)
        const [icons, setIcons] = React.useState(iconsEnabled)
        const [kunGif, setKunGif] = React.useState(kunGifEnabled)
        const [bootSplash, setBootSplash] = React.useState(bootSplashEnabled)
        const [bootSvg, setBootSvg] = React.useState(customBootSvg)
        const [bootSvgText, setBootSvgText] = React.useState('')
        const [bootSvgOpen, setBootSvgOpen] = React.useState(false)
        const [bootSvgStatus, setBootSvgStatus] = React.useState('')
        const [meta, setMeta] = React.useState<PluginMeta | null>(null)
        React.useEffect(() => {
          let live = true
          pluginInfo().then((info: any) => { if (live) setMeta(info) })
          return () => { live = false }
        }, [])
        const [familiarsPresent, setFamiliarsPresent] = React.useState(() => document.documentElement.hasAttribute('data-dsh-wb-pets'))
        const [guideHidden, setGuideHidden] = React.useState(guideDismissed)
        const [guideInstall, setGuideInstall] = React.useState('')
        const [guideError, setGuideError] = React.useState('')
        function dismissGuide() {
          try { localStorage.setItem(GUIDE_DISMISS_KEY, '1') } catch { /* 隐私模式写不了，忽略 */ }
          setGuideHidden(true)
        }
        /** 一键安装：宿主 pluginManager 负责 pnpm 安装与 profile 接线，
            返回 applied（已热加载）/ restart-required（待重启）/ 错误码。 */
        function installFamiliars() {
          if (guideInstall === 'installing') return
          setGuideInstall('installing')
          setGuideError('')
          fetch('/dsh-workbuddy-theme/familiars/install', {
            method: 'POST',
            headers: { 'x-dsh-workbuddy': 'dsh' },
            cache: 'no-store',
          })
            .then((response) => (response.ok ? response.json() : null))
            .then((info) => {
              if (info === null || info.ok !== true) {
                setGuideInstall('error')
                const code = info && info.error && info.error.code
                setGuideError(code === 'management-required'
                  ? '宿主插件管理不可用：重启 DSH 后再试（本次安装路由需整启生效）。'
                  : code ? '安装失败（错误码 ' + code + '），请重试。' : '安装失败，请重试。')
                return
              }
              setGuideInstall('done')
              if (info.application === 'restart-required') setGuideInstall('restart')
              if (info.application === 'applied') setFamiliarsPresent(true)
            })
            .catch(() => {
              setGuideInstall('error')
              setGuideError('安装失败：宿主接口未就绪（本次安装路由需重启 DSH 后生效）。')
            })
        }
        const [importOpen, setImportOpen] = React.useState(false)
        const [importText, setImportText] = React.useState('')
        const [exportStatus, setExportStatus] = React.useState('')
        React.useEffect(() => {
          let live = true
          return () => { live = false }
        }, [])
        React.useEffect(() => {
          DRIFT.listeners.add(setDriftState)
          return () => { DRIFT.listeners.delete(setDriftState) }
        }, [])
        React.useEffect(() => {
          const fn = (enabled: any, message: any) => {
            setBundledFont(enabled)
            if (typeof message === 'string') setFontStatus(message)
          }
          FONT.listeners.add(fn)
          return () => { FONT.listeners.delete(fn) }
        }, [])
        function pickSkin(id: any) {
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
          const node = source.cloneNode(true) as HTMLElement
          node.removeAttribute('aria-hidden')
          node.style.display = 'block'
          node.style.pointerEvents = 'auto'
          node.style.zIndex = '2147483646'
          if (customRaw !== '') {
            const parsed = new DOMParser().parseFromString(customRaw, 'image/svg+xml')
            const root = parsed.documentElement
            if (parsed.getElementsByTagName('parsererror').length === 0 && String(root.nodeName).toLowerCase() === 'svg') {
              /* 与启动注入脚本同一套清洗：只留图形与样式 */
              const bad: Record<string, number> = { script: 1, foreignobject: 1, iframe: 1, object: 1, embed: 1, audio: 1, video: 1 }
              const walk = (el: any) => {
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
          const onKey = (event: any) => {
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
        const SETTINGS_TABS = [
          { id: 'appearance', label: '外观' },
          { id: 'layout', label: '布局' },
          { id: 'conversation', label: '对话' },
          { id: 'components', label: '组件' },
          { id: 'startup', label: '启动' },
          { id: 'advanced', label: '高级' },
        ]
        function onSettingsTabKeyDown(event: any, index: any) {
          let next = -1
          if (event.key === 'ArrowRight') next = (index + 1) % SETTINGS_TABS.length
          else if (event.key === 'ArrowLeft') next = (index + SETTINGS_TABS.length - 1) % SETTINGS_TABS.length
          else if (event.key === 'Home') next = 0
          else if (event.key === 'End') next = SETTINGS_TABS.length - 1
          if (next < 0) return
          event.preventDefault()
          const id = SETTINGS_TABS[next].id
          setSettingsTab(id)
          document.getElementById('dsh-wb-settings-tab-' + id)?.focus()
        }
        const settingsPage = (id: string, ...children: any[]) => h('div', {
          key: id,
          id: 'dsh-wb-settings-panel-' + id,
          className: 'dsh-wb-settings-page',
          role: 'tabpanel',
          'aria-labelledby': 'dsh-wb-settings-tab-' + id,
          hidden: settingsTab !== id,
        }, ...children)
        return h('div', { className: 'dsh-wb-panel' },
          h('div', { className: 'dsh-wb-panel-title' }, 'WorkBuddy 外观'),
          h('div', { className: 'dsh-wb-panel-hint' }, '复刻自 WorkBuddy 的设计令牌：中性灰底 + 薄荷绿交互色，正文 14/22，对话栏 848px。'),
          h('div', { className: 'dsh-wb-footer dsh-wb-footer--top' },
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
          !familiarsPresent && !guideHidden ? h('div', { className: 'dsh-wb-guide', role: 'note' },
            h('div', { className: 'dsh-wb-guide-main' },
              h('div', { className: 'dsh-wb-guide-title' }, '装上「Buddy 陪伴精灵」，功能才齐全'),
              h('div', { className: 'dsh-wb-guide-desc' }, '主题只负责外观。每轮模型标签、会话内搜索、概览卡、增强提示词、宠物立牌与桌宠窗在独立包 dsh-familiars 里；装好自动协作，装完重启 DSH 生效。'),
              h('div', { className: 'dsh-wb-guide-cmd' },
                h('button', {
                  type: 'button',
                  className: 'dsh-wb-btn',
                  disabled: guideInstall === 'installing' || guideInstall === 'restart' || guideInstall === 'done',
                  onClick: installFamiliars,
                },
                  guideInstall === 'installing' ? '正在安装…'
                    : guideInstall === 'restart' ? '已安装，重启 DSH 生效'
                      : guideInstall === 'done' ? '已安装' : '安装 Buddy 陪伴精灵'),
              ),
              guideError !== '' ? h('div', { className: 'dsh-wb-guide-err' }, guideError) : null,
            ),
            h('button', {
              type: 'button',
              className: 'dsh-wb-guide-close',
              'aria-label': '不再提示',
              title: '不再提示',
              onClick: dismissGuide,
            }, '×'),
          ) : null,
          h(Row, {
            label: '启用 WorkBuddy 主题',
            desc: '关闭后立即回到 DSH 默认配色与字体，开关状态记在本机。',
            control: h(Segmented, {
              value: on ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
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
          h('div', { className: 'dsh-wb-settings-tabs', role: 'tablist', 'aria-label': '主题设置分类' },
            SETTINGS_TABS.map((tab, index) => h('button', {
              key: tab.id,
              id: 'dsh-wb-settings-tab-' + tab.id,
              type: 'button',
              role: 'tab',
              'aria-selected': settingsTab === tab.id ? 'true' : 'false',
              'aria-controls': 'dsh-wb-settings-panel-' + tab.id,
              tabIndex: settingsTab === tab.id ? 0 : -1,
              onClick: () => setSettingsTab(tab.id),
              onKeyDown: (event) => onSettingsTabKeyDown(event, index),
            }, tab.label)),
          ),
          settingsPage('appearance',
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
              onChange: (id: any) => {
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
              onChange: (id: any) => {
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
              onChange: (id: any) => {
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
          ),
          settingsPage('layout',
          h(Row, {
            label: '会话列表密度',
            desc: '只调整侧栏会话行高度、内边距和文字字号，不影响正文密度。',
            control: h(Segmented, {
              value: sessionDensity,
              options: [{ id: 'compact', label: '紧凑' }, { id: 'standard', label: '标准' }, { id: 'roomy', label: '宽松' }],
              onChange: (id: any) => {
                writeSessionListDensity(id)
                setSessionDensity(id)
              },
            }),
          }),
          h(Row, {
            label: '应用导航坞',
            desc: '把宿主全局面板拆成独立左轨，更新操作与账号入口落在左轨底部，右侧保留工作区与会话列表；入口切换和「更多」菜单里的固定操作都沿用宿主。拖动入口排序，聚焦后也可按 Alt+↑/↓ 微调。',
            control: h(Segmented, {
              value: navDock ? 'on' : 'off',
              options: [{ id: 'on', label: '开', disabled: !on }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writeNavDock(next)
                setNavDock(next)
              },
            }),
          }),
          on && navDock && h(Row, {
            label: '导航坞图标密度',
            desc: navDock && on ? '只调整坞内图标行的行高和行距：紧凑 28px、标准 32px、宽松 40px，不影响侧栏会话列表。' : '需先启用主题和应用导航坞。',
            control: h(Segmented, {
              value: navDensity,
              options: [{ id: 'compact', label: '紧凑' }, { id: 'standard', label: '标准' }, { id: 'roomy', label: '宽松' }],
              onChange: (id: any) => {
                writeNavDockDensity(id)
                setNavDensity(id)
              },
            }),
          }),
          on && navDock && h(Row, {
            label: '导航坞沉浸光感',
            desc: navDock && on ? '指针划过入口时留下接近白光的柔光轨迹和细光尘，离开后自然消散；遵循系统减少动态效果设置。' : '需先启用主题和应用导航坞。',
            control: h(Segmented, {
              value: navLight ? 'on' : 'off',
              options: [{ id: 'on', label: '开', disabled: !on || !navDock }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writeNavDockLight(next)
                setNavLight(next)
              },
            }),
          }),
          h(Row, {
            label: '工作区图标与颜色',
            desc: '在工作区的编辑配置里选择项目图标和颜色，保存后同步到左侧列表；关闭后恢复宿主默认文件夹图标。',
            control: h(Segmented, {
              value: workspaceAppearance ? 'on' : 'off',
              options: [{ id: 'on', label: '开', disabled: !on }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writeWorkspaceAppearance(next)
                setWorkspaceAppearance(next)
              },
            }),
          }),
          h(Row, {
            label: '自动化任务卡片',
            desc: '自动化任务改为 WorkBuddy 定时任务的双列卡片：显示任务描述和启用开关；关闭后恢复宿主原样。',
            control: h(Segmented, {
              value: automationCards ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writeAutomationCards(next)
                setAutomationCards(next)
              },
            }),
          }),
          ),
          settingsPage('conversation',
          h(Row, {
            label: '代码块外观',
            desc: '代码块使用圆角、浅灰底和细边框，并切换 WorkBuddy 深浅色语法色板。',
            control: h(Segmented, {
              value: codehl ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writeCodehl(next)
                setCodehl(next)
              },
            }),
          }),
          h(Row, {
            label: '坤坤运球',
            desc: '透明底运球小人（原动图 89 帧抠图，浅深背景都融得进去）出现在三处：每条回复的时间后面（非最新轮悬停才显示）、思考行耗时后面、流式输出的文字末尾。',
            control: h(Segmented, {
              value: kunGif ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writeKunGif(next)
                setKunGif(next)
              },
            }),
          }),
          h(Row, {
            label: '思考过程',
            desc: '模型返回思考内容时自动展开并平滑跟随最新文字，本轮结束后收起；手动展开和收起仍可使用。模型不提供思考内容时不显示。',
            control: h(Segmented, {
              value: liveReasoning ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writeLiveReasoning(next)
                setLiveReasoning(next)
              },
            }),
          }),
          h(Row, {
            label: '会话历史导航',
            desc: '增强宿主左侧自带的轮次导航：那列横线在悬停时向右展开玻璃列表，列出全部用户消息（可滚动），点击平滑跳到该条；原生单轮预览被替换，关掉恢复宿主原样。',
            control: h(Segmented, {
              value: historyNav ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writeHistoryNav(next)
                setHistoryNav(next)
              },
            }),
          }),
          h(Row, {
            label: '无工作区会话',
            desc: '新建会话的工作区选择器增加「无工作区」；选后新建或移出当前空白会话，由宿主归入侧栏「未分组」。关掉后选择器恢复原样。',
            control: h(Segmented, {
              value: noWorkspace ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writeNoWorkspace(next)
                setNoWorkspace(next)
              },
            }),
          }),
          h(Row, {
            label: '上下文卡片',
            desc: '输入区左侧换用 WorkBuddy 风格圆环卡片：常驻显示上下文占用百分比，点击弹出分类明细（系统提示词/工具/对话消息/MCP/技能）；宿主原生圆环隐藏，关掉恢复宿主原样。',
            control: h(Segmented, {
              value: contextCard ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writeContextCard(next)
                setContextCard(next)
              },
            }),
          }),
          h(Row, {
            label: '模型切换提示',
            desc: '对话中途换模型时，会话流末尾插一条「模型已从 A 更换为 B」分隔线，并弹出全局提示（降低性能/积分消耗增加的警示）；空会话换模型不提示。关掉后不插线、不弹窗。',
            control: h(Segmented, {
              value: modelSwitch ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writeModelSwitch(next)
                setModelSwitch(next)
              },
            }),
          }),
          h(Row, {
            label: '输入框占位提示',
            desc: '空输入框里轮播 6 条 WorkBuddy 风格引导语（@ 文件、/ 命令、换行与搜索快捷键等）替代宿主固定提示；关掉回退宿主原样。新会话或刷新后生效。',
            control: h(Segmented, {
              value: placeholder ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writePlaceholder(next)
                setPlaceholderState(next)
              },
            }),
          }),
          ),
          settingsPage('components',
          h(Row, {
            label: '账号菜单外观入口',
            desc: '左下角账号菜单在「设置」下面多一条「外观」，点击弹出独立的外观设置弹窗（皮肤预览卡 + 主题色，悬停试穿、点击即生效，与设置页同款）；关掉后菜单保持宿主原样（下次弹出生效）。',
            control: h(Segmented, {
              value: menuEntry ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writeMenuEntryEnabled(next)
                setMenuEntry(next)
              },
            }),
          }),
          h(Row, {
            label: '列表动效',
            desc: '侧栏会话与工具行悬停 0.15s 缓动淡入、按住再深一档，发送按钮按压变深；量自 WorkBuddy 动效令牌。',
            control: h(Segmented, {
              value: motion ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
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
              onChange: (id: any) => {
                const next = id === 'on'
                writeIcons(next)
                setIcons(next)
              },
            }),
          }),
          h(Row, {
            label: '浮层皮肤',
            desc: '右键菜单、模型下拉、账号菜单、toast、滚动条与会话面板统一成 WorkBuddy 浅色浮层：白卡、圆角 12、软阴影、hover 5% 黑；暗色一律沿用宿主。',
            control: h(Segmented, {
              value: surface ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
                const next = id === 'on'
                writeSurface(next)
                setSurface(next)
              },
            }),
          }),
          ),
          settingsPage('startup',
          h(Row, {
            label: '启动动画',
            desc: 'DSH 启动加载时用整页 SVG 动画（品牌光场 + 星芒涟漪）替代宿主加载页；关掉回退宿主原始加载页。下次启动生效。',
            control: h(Segmented, {
              value: bootSplash ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id: any) => {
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
              onChange: (event: any) => setBootSvgText(event.target.value),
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
          ),
          settingsPage('advanced',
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
                  const config: Record<string, string | null> = {}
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
                  setOn(true)
                  setBundledFont(bundledFontEnabled())
                  setFontStatus('')
                  removeFontFace()
                  setAccent(accentChoice())
                  setDensity(densityChoice())
                  setSessionDensity(sessionListDensityChoice())
                  applySessionListDensity()
                  setSkin(skinChoice())
                  setCodehl(codehlEnabled())
                  setMotion(motionEnabled())
                  setIcons(iconsEnabled())
                  setKunGif(kunGifEnabled())
                  setLiveReasoning(liveReasoningEnabled())
                  setSurface(true)
                  setNoWorkspace(noWorkspaceEnabled())
                  setAutomationCards(automationCardsEnabled())
                  setNavDock(navDockEnabled())
                  setNavDensity(navDockDensity())
                  setNavLight(navDockLightEnabled())
                  setWorkspaceAppearance(workspaceAppearanceEnabled())
                  setBootSplash(bootSplashEnabled())
                  setBootSvg(customBootSvg())
                  setBootSvgOpen(false)
                  setBootSvgText('')
                  setBootSvgStatus('')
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
              onChange: (event: any) => setImportText(event.target.value),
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
                    'enabled', 'bundled-font', 'accent', 'density', 'session-density', 'skin',
                    'codehl', 'motion', 'icons', 'kun-gif', 'surface', 'history-nav', 'live-reasoning', 'no-workspace', 'automation-cards', 'nav-dock', 'nav-dock-order', 'nav-dock-density', 'nav-dock-light', 'nav-dock-join', 'workspace-appearance', 'workspace-appearance-store', 'boot-splash', 'boot-svg',
                  ]
                  let applied = 0
                  try {
                    for (const key of IMPORT_KEYS) {
                      if (!Object.prototype.hasOwnProperty.call(parsed, key)) continue
                      const value = parsed[key]
                      const limit = key === 'boot-svg' ? BOOT_SVG_LIMIT : key === 'workspace-appearance-store' ? 200000 : key === 'nav-dock-order' ? 4000 : 200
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
                  try { applySessionListDensity() } catch { /* 忽略 */ }
                  try {
                    applyCodehlGate()
                    applySurfaceGate()
                    applyMotionGate()
                    applyIconsGate()
                    applyKunGifGate()
                    applyHistoryNavGate()
                    applyLiveReasoningGate()
                    applyNoWorkspaceGate()
                    applyAutomationCardsGate()
                    applyNavDockGate()
                    applyNavDockLightGate()
                    applyWorkspaceAppearanceGate()
                    notifyGate()
                  } catch { /* 单个 gate 失败不影响其余 */ }
                  try {
                    if (bundledFontEnabled()) installFontFace()
                    else removeFontFace()
                  } catch { /* 忽略 */ }
                  setOn(isEnabled())
                  setBundledFont(bundledFontEnabled())
                  setAccent(accentChoice())
                  setDensity(densityChoice())
                  setSessionDensity(sessionListDensityChoice())
                  applySessionListDensity()
                  setSkin(skinChoice())
                  setCodehl(codehlEnabled())
                  setMotion(motionEnabled())
                  setIcons(iconsEnabled())
                  setKunGif(kunGifEnabled())
                  setSurface(surfaceEnabled())
                  setHistoryNav(historyNavEnabled())
                  setLiveReasoning(liveReasoningEnabled())
                  setNoWorkspace(noWorkspaceEnabled())
                  setNavDock(navDockEnabled())
                  setNavDensity(navDockDensity())
                  setNavLight(navDockLightEnabled())
                  setWorkspaceAppearance(workspaceAppearanceEnabled())
                  setBootSplash(bootSplashEnabled())
                  setBootSvg(customBootSvg())
                  setBootSvgOpen(false)
                  setBootSvgText('')
                  setBootSvgStatus('')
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
          ),
        )
      }
    }

    /** 一次性把 P2 的四个槽位挂上。任何一个槽位未声明都不影响其它几项。 */
