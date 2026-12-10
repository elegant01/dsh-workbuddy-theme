    /** 本轮只有一个连续的钟：start 锚点不在行消失时清零，切 tab 重挂载后接着数。
     *  「同一轮」靠行的位置签名判断（父容器 className + 行的下标）：新一轮会在
     *  行前面多出上一轮的回答节点，签名必然变化；重挂载 rebuild 的 DOM 结构
     *  不变，签名不变。行消失超过 RESUME_GAP_MS 也按新一轮处理，防跨轮沿用旧钟。
     *  宿主读数明显倒退（重挂载重启了宿主自己的计时）且仍是同一轮时，沿用我们的
     *  连续钟；其余情况一律采信宿主权威读数（含新一轮从 0 起算）。 */
    function installThinkingHooks() {
      let start = 0
      let lastSeen = 0
      let rowSig = ''
      const RESUME_GAP_MS = 12000
      const timer = setInterval(() => {
        const html = document.documentElement
        const row = document.querySelector('[data-chat-running]:not([data-holding])')
        if (row === null || !isEnabled()) {
          html.style.removeProperty('--wb-think-line')
          return
        }
        const now = Date.now()
        const parent = row.parentElement
        const sig = parent ? String(parent.className) + '#' + Array.prototype.indexOf.call(parent.children, row) : ''
        const sameTurn = start !== 0 && sig === rowSig && now - lastSeen <= RESUME_GAP_MS
        const a11y = row.querySelector('[role="status"]')
        const seconds = parseThinkSeconds(a11y === null ? '' : a11y.textContent)
        let shown
        if (seconds === null) {
          if (!sameTurn) start = now
          shown = formatThinkElapsed(now - start)
        } else {
          const ours = Math.max(1, Math.round((now - start) / 1000))
          if (sameTurn && seconds < ours - 3) {
            shown = formatThinkSeconds(ours)
          } else {
            shown = formatThinkSeconds(seconds)
            start = now - seconds * 1000
          }
        }
        rowSig = sig
        lastSeen = now
        const line = BOOT_TEXT_POOL[Math.floor(now / THINK_ROTATE_MS) % BOOT_TEXT_POOL.length]
        html.style.setProperty('--wb-think-line', JSON.stringify(line + ' · ' + shown))
      }, 1000)
      return () => clearInterval(timer)
    }

