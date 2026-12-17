    /** 宿主客户端 ctx：错误通知要借 conversation.input.for(actx).notify()，
     *  和 /commands 的提示走同一条通道（输入卡旁浮出，不依赖 hover）。 */
    let HOST_CTX = null
    let lastFocusAt = 0
    let lastPendingOpen = { id: '', at: 0 }
    function jsonOrNull(url) {
      return fetch(url, { headers: { 'x-dsh-workbuddy': 'dsh' } })
        .then((response) => (response.ok ? response.json() : null)).catch(() => null)
    }

    /** 增强提示词：默认开。按钮挂 conversation.input.right（发送钮左侧），
     *  调用宿主 /dsh-familiars/enhance 路由（ctx.llm 副调用）；
     *  「增强用模型」取自 DSH 模型目录，存 provider/model 对，空 = 跟随默认模型。 */
    const ENHANCE_KEY = 'dsh-workbuddy-theme:enhance'
    const ENHANCE_MODEL_KEY = 'dsh-workbuddy-theme:enhance-model'
    const ENHANCE_STYLE_KEY = 'dsh-workbuddy-theme:enhance-style'
    const ENHANCE_API = '/dsh-familiars/enhance'
    const enhanceListeners = new Set()
    function enhanceEnabled() {
      try { return localStorage.getItem(ENHANCE_KEY) !== '0' } catch { return true }
    }
    function writeEnhance(on) {
      try { localStorage.setItem(ENHANCE_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyEnhanceGate()
      for (const fn of enhanceListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
    function applyEnhanceGate() {
      document.documentElement.setAttribute('data-dsh-wb-enhance', petsEnabled() && enhanceEnabled() ? 'on' : 'off')
    }
    function enhanceModelChoice() {
      try { return localStorage.getItem(ENHANCE_MODEL_KEY) ?? '' } catch { return '' }
    }
    function writeEnhanceModel(value) {
      try {
        if (value === '') localStorage.removeItem(ENHANCE_MODEL_KEY)
        else localStorage.setItem(ENHANCE_MODEL_KEY, value)
      } catch { /* 隐私模式写不了，忽略 */ }
    }
    /** 增强风格档：'' 默认；可选精简 / 严谨规格 / 头脑风暴。 */
    const ENHANCE_STYLES = [
      { id: '', label: '默认' },
      { id: 'concise', label: '精简' },
      { id: 'spec', label: '严谨规格' },
      { id: 'brainstorm', label: '头脑风暴' },
    ]
    function enhanceStyleChoice() {
      try {
        const v = localStorage.getItem(ENHANCE_STYLE_KEY)
        return v === 'concise' || v === 'spec' || v === 'brainstorm' ? v : ''
      } catch { return '' }
    }
    function writeEnhanceStyle(value) {
      try {
        if (value !== 'concise' && value !== 'spec' && value !== 'brainstorm') localStorage.removeItem(ENHANCE_STYLE_KEY)
        else localStorage.setItem(ENHANCE_STYLE_KEY, value)
      } catch { /* 隐私模式写不了，忽略 */ }
    }
    function enhanceRoute() {
      const value = enhanceModelChoice()
      const slash = value.indexOf('/')
      if (slash <= 0 || slash === value.length - 1) return {}
      return { provider: value.slice(0, slash), model: value.slice(slash + 1) }
    }
    /** 宿主客户端 ctx：错误通知要借 conversation.input.for(actx).notify()，
     *  和 /commands 的提示走同一条通道（输入卡旁浮出，不依赖 hover）。 */
    function notifyEnhanceError(sessionId, message) {
      try {
        const sessions = HOST_CTX?.get?.('sessions')
        if (sessions === null || sessions === undefined || typeof sessions.scope !== 'function') return
        if (typeof sessionId !== 'string' || sessionId === '') return
        const actx = sessions.scope(sessionId)
        if (actx === undefined) return
        const conversation = actx.get('conversation')
        conversation?.input?.for?.(actx)?.notify?.('error', message)
      } catch { /* 提示通道不可用时静默，按钮 title 仍保留错误 */ }
    }
    let enhanceCatalogRequest = null
    function enhanceCatalog() {
      if (enhanceCatalogRequest === null) {
        enhanceCatalogRequest = jsonOrNull(ENHANCE_API + '/models').then((info) => {
          if (info !== null && Array.isArray(info.providers) && info.providers.length > 0) return info
          // 宿主端路由可能还没挂上（index.js 改动需整启），失败不缓存。
          enhanceCatalogRequest = null
          return null
        })
      }
      return enhanceCatalogRequest
    }
    function makeEnhanceButton(React) {
      const WAND_SVG = React.createElement('svg', {
        xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 15.5597 14.8428',
        width: 16, height: 16, fill: 'none', 'aria-hidden': 'true',
      }, React.createElement('path', {
        fill: 'currentColor',
        fillRule: 'evenodd',
        transform: 'matrix(1 0 0 1 0.280101 0.0764168)',
        d: 'M6.184 2.2189C6.6024 1.309 7.8631 1.2263 8.1049 2.093L8.8402 4.7326C8.9921 5.2777 9.3894 5.6894 9.929 5.8596L12.5424 6.6828C13.401 6.9534 13.276 8.2113 12.352 8.5988L9.9975 9.5852L9.8362 9.6584C9.0366 10.04 8.3723 10.7087 8.0023 11.5139L6.9379 13.8342L6.849 13.9943C6.3972 14.7005 5.3899 14.7664 5.0736 14.1106L5.016 13.9602L4.2816 11.3205C4.1487 10.8436 3.8278 10.468 3.3881 10.2678L3.1918 10.1936L0.5785 9.3703C-0.2801 9.0997 -0.1551 7.8417 0.7689 7.4543L3.1234 6.468C3.9404 6.1254 4.6321 5.4847 5.0404 4.6984L5.1185 4.5392L6.184 2.2189ZM6.3168 4.9162C5.7518 6.1462 4.7086 7.1556 3.4603 7.6789L1.9027 8.3312L3.7748 8.9221C4.6647 9.2024 5.3214 9.8816 5.5717 10.7805L6.099 12.6711L6.8041 11.1369C7.369 9.907 8.4123 8.8985 9.6606 8.3752L11.2172 7.7219L9.3461 7.132C8.4563 6.8517 7.7995 6.1723 7.5492 5.2736L7.0219 3.382L6.3168 4.9162ZM12.7065 0.2141C12.8287 -0.0521 13.1972 -0.0764 13.2679 0.1769L13.6194 1.4396C13.6418 1.5191 13.7 1.5788 13.7787 1.6037L15.0287 1.9973C15.2797 2.0764 15.2431 2.4445 14.9731 2.5578L13.6283 3.1213C13.5434 3.1569 13.4724 3.2261 13.434 3.3098L12.8246 4.634C12.7023 4.9002 12.3337 4.9247 12.2631 4.6711L11.9124 3.4094C11.8903 3.3296 11.8313 3.2692 11.7523 3.2443L10.5033 2.8508C10.2523 2.7717 10.2888 2.4035 10.559 2.2902L11.9037 1.7267C11.9885 1.6911 12.0596 1.6228 12.0981 1.5392L12.7065 0.2141Z',
      }))
      const REVERT_SVG = React.createElement('svg', {
        xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 17 16',
        width: 17, height: 16, fill: 'none', 'aria-hidden': 'true',
      },
        React.createElement('path', {
          d: 'M6.26558 9.33268L2.93225 5.99935L6.26558 2.66602',
          stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
        React.createElement('path', {
          d: 'M2.93225 6H9.93225C10.4138 6 10.8906 6.09484 11.3354 6.27911C11.7803 6.46338 12.1845 6.73346 12.525 7.07394C12.8655 7.41442 13.1355 7.81863 13.3198 8.26349C13.5041 8.70835 13.5989 9.18515 13.5989 9.66667C13.5989 10.1482 13.5041 10.625 13.3198 11.0698C13.1355 11.5147 12.8655 11.9189 12.525 12.2594C12.1845 12.5999 11.7803 12.87 11.3354 13.0542C10.8906 13.2385 10.4138 13.3333 9.93225 13.3333H7.59892',
          stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
      )
      const CARET_SVG = React.createElement('svg', {
        xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24',
        width: 10, height: 10, fill: 'none', 'aria-hidden': 'true',
        stroke: 'currentColor', strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round',
      }, React.createElement('path', { d: 'm6 9 6 6 6-6' }))
      return function WorkBuddyEnhance(props) {
        const [tick, setTick] = React.useState(0)
        const [enhancing, setEnhancing] = React.useState(false)
        const [error, setError] = React.useState(null)
        const [menuOpen, setMenuOpen] = React.useState(false)
        const backupRef = React.useRef(null)
        const abortRef = React.useRef(null)
        const wrapRef = React.useRef(null)
        const useInput = props.useInput
        const draft = typeof useInput === 'function' ? useInput((state) => state.draft) : ''
        const phase = typeof useInput === 'function' ? useInput((state) => state.phase) : 'plain'
        React.useEffect(() => {
          const fn = () => setTick((value) => value + 1)
          enhanceListeners.add(fn)
          return () => { enhanceListeners.delete(fn) }
        }, [])
        // 换会话：旧备份与在飞的请求都作废
        React.useEffect(() => {
          backupRef.current = null
          const controller = abortRef.current
          abortRef.current = null
          if (controller !== null) controller.abort()
          setEnhancing(false)
          setError(null)
          setMenuOpen(false)
          setTick((value) => value + 1)
        }, [props.sessionId])
        // 风格菜单：点外面或 Esc 收起
        React.useEffect(() => {
          if (!menuOpen) return undefined
          const onDown = (event) => {
            if (wrapRef.current !== null && event.target instanceof Node && wrapRef.current.contains(event.target)) return
            setMenuOpen(false)
          }
          const onKey = (event) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              setMenuOpen(false)
            }
          }
          document.addEventListener('mousedown', onDown, true)
          document.addEventListener('keydown', onKey, true)
          return () => {
            document.removeEventListener('mousedown', onDown, true)
            document.removeEventListener('keydown', onKey, true)
          }
        }, [menuOpen])
        // 手改草稿：与增强结果不再一致时撤销钮退掉
        React.useEffect(() => {
          const backup = backupRef.current
          if (backup !== null && draft !== backup.after) {
            backupRef.current = null
            setTick((value) => value + 1)
          }
        }, [draft])
        if (!petsEnabled() || !enhanceEnabled()) return null
        const actions = props.inputActions
        if (actions === null || actions === undefined || typeof actions.setDraft !== 'function') return null
        const hasText = typeof draft === 'string' && draft.trim().length > 0
        const showRevert = backupRef.current !== null
        const disabled = !enhancing && (!hasText || phase !== 'plain')
        const onClick = () => {
          if (enhancing) {
            abortRef.current?.abort()
            abortRef.current = null
            return
          }
          if (backupRef.current !== null) {
            const before = backupRef.current.before
            backupRef.current = null
            try { actions.setDraft(before) } catch { /* 宿主拒绝时保持现状 */ }
            setError(null)
            setTick((value) => value + 1)
            return
          }
          const text = typeof draft === 'string' ? draft : ''
          if (text.trim() === '') return
          const controller = new AbortController()
          abortRef.current = controller
          setEnhancing(true)
          setError(null)
          buddyEnhanceBegin(props.sessionId, '增强提示词中…')
          fetch(ENHANCE_API + '/run', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-dsh-workbuddy': 'dsh' },
            body: JSON.stringify({ text, style: enhanceStyleChoice(), ...enhanceRoute() }),
            signal: controller.signal,
          })
            .then((response) => response.json().catch(() => null).then((json) => ({ response, json })))
            .then(({ response, json }) => {
              if (controller.signal.aborted) return
              if (!response.ok || json === null || typeof json.text !== 'string') {
                const unreachable = response.status === 404 || response.status === 405
                const message = unreachable
                  ? '增强暂不可用：需要重启 DSH 后生效'
                  : (json?.error?.message ?? '增强失败（HTTP ' + response.status + '）')
                setError(message)
                notifyEnhanceError(props.sessionId, message)
                return
              }
              backupRef.current = { before: text, after: json.text }
              try { actions.setDraft(json.text) } catch { /* 忽略 */ }
              try { actions.focus?.() } catch { /* 忽略 */ }
              setTick((value) => value + 1)
            })
            .catch((err) => {
              if (controller.signal.aborted || err?.name === 'AbortError') return
              const message = String(err?.message ?? err)
              setError(message)
              notifyEnhanceError(props.sessionId, '增强失败：' + message)
            })
            .finally(() => {
              buddyEnhanceEnd(props.sessionId)
              if (abortRef.current === controller) abortRef.current = null
              setEnhancing(false)
            })
        }
        const title = error !== null
          ? '增强失败：' + error
          : enhancing
            ? '增强中…（点击取消）'
            : showRevert
              ? '撤销增强'
              : '增强提示词'
        const style = enhanceStyleChoice()
        const styleOpt = ENHANCE_STYLES.find((item) => item.id === style) ?? ENHANCE_STYLES[0]
        const mainBtn = React.createElement('button', {
          type: 'button',
          className: 'dsh-wb-enhance' + (showRevert ? ' is-revert' : '') + (error !== null ? ' is-error' : ''),
          title,
          'aria-label': title,
          disabled,
          onClick,
        }, enhancing
          ? React.createElement('span', { className: 'dsh-wb-enhance-spin', 'aria-hidden': 'true' })
          : showRevert ? REVERT_SVG : WAND_SVG)
        // 风格小菜单：fixed 定位贴着按钮上沿，避免被输入卡祖先的 overflow 裁掉
        let menuStyle
        if (menuOpen && wrapRef.current !== null) {
          const rect = wrapRef.current.getBoundingClientRect()
          menuStyle = {
            right: Math.max(8, window.innerWidth - rect.right) + 'px',
            bottom: (window.innerHeight - rect.top + 6) + 'px',
          }
        }
        const caret = React.createElement('button', {
          type: 'button',
          className: 'dsh-wb-enhance-caret',
          title: '增强风格：' + styleOpt.label,
          'aria-label': '选择增强风格（当前：' + styleOpt.label + '）',
          'aria-haspopup': 'menu',
          'aria-expanded': menuOpen ? 'true' : 'false',
          onClick: () => setMenuOpen((open) => !open),
        }, CARET_SVG)
        const menu = menuOpen
          ? React.createElement('div', {
              className: 'dsh-wb-enhance-menu',
              role: 'menu',
              'aria-label': '增强风格',
              style: menuStyle,
            }, ENHANCE_STYLES.map((item) => React.createElement('button', {
              key: item.id === '' ? 'default' : item.id,
              type: 'button',
              className: 'dsh-wb-enhance-menu-item' + (item.id === style ? ' is-on' : ''),
              role: 'menuitemradio',
              'aria-checked': item.id === style ? 'true' : 'false',
              onClick: () => {
                writeEnhanceStyle(item.id)
                setMenuOpen(false)
                setTick((value) => value + 1)
              },
            },
              React.createElement('span', null, item.label),
              React.createElement('span', { className: 'dsh-wb-enhance-menu-check', 'aria-hidden': 'true' }, '✓'),
            )))
          : null
        return React.createElement('span', { className: 'dsh-wb-enhance-wrap', ref: wrapRef }, mainBtn, caret, menu)
      }
    }
