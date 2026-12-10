    function applyDividerGate() {
      document.documentElement.setAttribute('data-dsh-wb-divider', isEnabled() ? 'on' : 'off')
    }

/** 全局快捷键：Ctrl+F / Cmd+F 唤起（capture 拦截，避免宿主与浏览器内置查找抢占）。 */
