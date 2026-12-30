export function installTerminalCopyHooks() {
      const timers = new WeakMap()
      const onClick = (event: any) => {
        const target = event.target instanceof Element ? event.target : null
        const btn = target?.closest('[class*="_copyButton_15hvo"], [data-terminal] [data-terminal-banner] [class*="_copyButton"]')
        if (!btn) return
        setTimeout(() => {
          btn.classList.add('dsh-wb-copied')
          const prev = timers.get(btn)
          if (prev) clearTimeout(prev)
          timers.set(btn, setTimeout(() => {
            btn.classList.remove('dsh-wb-copied')
            timers.delete(btn)
          }, 1600))
        }, 0)
      }
      document.addEventListener('click', onClick, true)
      return () => document.removeEventListener('click', onClick, true)
    }

