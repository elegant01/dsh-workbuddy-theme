
    function installWidgetStyle() {
      const existing = document.getElementById(WIDGET_STYLE_ID)
      if (existing !== null) existing.remove()
      const tag = document.createElement('style')
      tag.id = WIDGET_STYLE_ID
      tag.textContent = WIDGET_CSS
      document.head.appendChild(tag)
      return () => {
        const node = document.getElementById(WIDGET_STYLE_ID)
        if (node !== null) node.remove()
      }
    }

    function installStyle() {
      const existing = document.getElementById(STYLE_ID)
      if (existing !== null) existing.remove()
      const tag = document.createElement('style')
      tag.id = STYLE_ID
      tag.textContent = CSS
      document.head.appendChild(tag)
      return () => {
        const node = document.getElementById(STYLE_ID)
        if (node !== null) node.remove()
      }
    }

    /** 适配漂移信号：宿主升级改了类名时 probe() 把它置真，
     *  会话头胶囊与设置页「适配状态」行订阅它变黄——把静默失效变成一眼可见。 */
    const DRIFT = { active: false, listeners: new Set() }

    function setDrift(active) {
      if (DRIFT.active === active) return
      DRIFT.active = active
      for (const fn of DRIFT.listeners) {
        try { fn(active) } catch { /* 忽略 */ }
      }
    }

    /**
     * 侧栏探测：.wtg9ga_* 命中才给 <html> 挂 data-dsh-wb，否则整个结构层不生效。
     * 这样 DSH 升级改名时，最坏结果是「只剩配色和字体」，而不是留下半套错位样式。
     */
    function probe() {
      const root = document.documentElement
      /** @type {MutationObserver | null} */
      let observer = null

      const stop = () => {
        if (observer !== null) {
          observer.disconnect()
          observer = null
        }
      }

      const check = () => {
        if (document.querySelector('.wtg9ga_panelRow, .wtg9ga_root') === null) return false
        root.setAttribute('data-dsh-wb', '')
        setDrift(false)
        stop()
        return true
      }

      if (check()) return stop

      if (typeof MutationObserver === 'function') {
        const current = new MutationObserver(() => { check() })
        observer = current
        current.observe(root, { childList: true, subtree: true })
        // 侧栏 10 秒内没出现就不再等：视为宿主类名漂移，告警置位
        setTimeout(() => {
          stop()
          if (root.hasAttribute('data-dsh-wb')) return
          setDrift(true)
          console.warn(
            '[dsh-workbuddy-theme] 侧栏节点 10 秒未出现：宿主类名疑似漂移，结构层已停用，' +
            '配色与字体不受影响。请更新 dsh-workbuddy-theme 到最新版。',
          )
        }, 10000)
      }

      console.info(
        '[dsh-workbuddy-theme] 尚未找到 DSH 侧栏节点（.wtg9ga_*）。' +
        '配色与字体会立即生效，侧栏与输入卡的结构细节等侧栏挂载后再启用；' +
        '若长时间无效，说明 DSH 已升级，请查看插件是否有新版本。',
      )

      return stop
    }

