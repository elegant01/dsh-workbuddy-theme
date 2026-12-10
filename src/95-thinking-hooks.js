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

