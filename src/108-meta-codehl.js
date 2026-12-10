    /** 插件元信息：版本号与仓库地址由宿主读 package.json 提供，设置页页脚展示。 */
    const META_API = '/dsh-workbuddy-theme/meta/state'
    const REPO_URL = 'https://github.com/elegant01/dsh-workbuddy-theme'
    let metaRequest = null
    function jsonOrNull(url) {
      return fetch(url, { headers: { 'x-dsh-workbuddy': 'dsh' } })
        .then((response) => (response.ok ? response.json() : null)).catch(() => null)
    }
    function pluginInfo() {
      if (metaRequest === null) {
        metaRequest = jsonOrNull(META_API).then((info) => {
          if (info !== null && typeof info.version === 'string' && info.version !== '') return info
          metaRequest = null // 宿主路由未就绪（只热换了 client）时下次挂载再试
          return null
        })
      }
      return metaRequest
    }

    /** 代码语法高亮：默认开；主题总开关关闭时一并撤掉（量自 WorkBuddy --wb-code-syntax-*）。 */
    const CODEHL_KEY = 'dsh-workbuddy-theme:codehl'
    function codehlEnabled() {
      try { return localStorage.getItem(CODEHL_KEY) !== '0' } catch { return true }
    }
    function writeCodehl(on) {
      try { localStorage.setItem(CODEHL_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyCodehlGate()
    }
