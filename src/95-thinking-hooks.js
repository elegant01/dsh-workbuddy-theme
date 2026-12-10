    function installThinkingHooks() {
      let start = 0
      const timer = setInterval(() => {
        const html = document.documentElement
        const row = document.querySelector('[data-chat-running]:not([data-holding])')
        if (row === null || !isEnabled()) {
          start = 0
          html.style.removeProperty('--wb-think-line')
          return
        }
        const now = Date.now()
        const a11y = row.querySelector('[role="status"]')
        const seconds = parseThinkSeconds(a11y === null ? '' : a11y.textContent)
        let shown
        if (seconds === null) {
          if (start === 0) start = now
          shown = formatThinkElapsed(now - start)
        } else {
          start = 0
          shown = formatThinkSeconds(seconds)
        }
        const line = BOOT_TEXT_POOL[Math.floor(now / THINK_ROTATE_MS) % BOOT_TEXT_POOL.length]
        html.style.setProperty('--wb-think-line', JSON.stringify(line + ' · ' + shown))
      }, 1000)
      return () => clearInterval(timer)
    }

    /** 增强提示词：默认开。按钮挂 conversation.input.right（发送钮左侧），
     *  调用宿主 /dsh-workbuddy-theme/enhance 路由（ctx.llm 副调用）；
     *  「增强用模型」取自 DSH 模型目录，存 provider/model 对，空 = 跟随默认模型。 */
    const ENHANCE_KEY = 'dsh-workbuddy-theme:enhance'
    const ENHANCE_MODEL_KEY = 'dsh-workbuddy-theme:enhance-model'
    const ENHANCE_STYLE_KEY = 'dsh-workbuddy-theme:enhance-style'
    const ENHANCE_API = '/dsh-workbuddy-theme/enhance'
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
