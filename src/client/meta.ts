export interface PluginMeta {
  name: string
  version: string
  repo: string
  homepage: string
}

export const META_API = '/dsh-workbuddy-theme/meta/state'
    export const REPO_URL = 'https://github.com/elegant01/dsh-workbuddy-theme'
    let metaRequest: Promise<PluginMeta | null> | null = null
    export function jsonOrNull(url: string): Promise<any> {
      return fetch(url, { headers: { 'x-dsh-workbuddy': 'dsh' } })
        .then((response) => (response.ok ? response.json() : null)).catch(() => null)
    }
    export function pluginInfo(): Promise<PluginMeta | null> {
      if (metaRequest === null) {
        metaRequest = jsonOrNull(META_API).then((info) => {
          if (info !== null && typeof info.version === 'string' && info.version !== '') return info
          metaRequest = null // 宿主路由未就绪（只热换了 client）时下次挂载再试
          return null
        })
      }
      return metaRequest
    }
