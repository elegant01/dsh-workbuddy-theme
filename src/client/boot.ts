/** 启动动画：默认开。整页 SVG 盖住宿主 boot 屏；主题注入在页面加载前读这个键，
     *  当前会话改了不会立刻出现，下次启动生效。 */
    export const BOOT_SPLASH_KEY = 'dsh-workbuddy-theme:boot-splash'
    export function bootSplashEnabled() {
      try { return localStorage.getItem(BOOT_SPLASH_KEY) !== '0' } catch { return true }
    }
    export function writeBootSplash(on: boolean) {
      try { localStorage.setItem(BOOT_SPLASH_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
    }

    /** 自定义启动 SVG：整段 SVG 源码存本机，启动注入脚本读它替换内置动画。
     *  上限与宿主端一致（300KB 字符）；空值表示用内置动画。 */
    export const BOOT_SVG_KEY = 'dsh-workbuddy-theme:boot-svg'
    export const BOOT_SVG_LIMIT = 300 * 1024
    export function customBootSvg() {
      try { return localStorage.getItem(BOOT_SVG_KEY) || '' } catch { return '' }
    }
    export function writeCustomBootSvg(text: string) {
      try {
        if (text === '') localStorage.removeItem(BOOT_SVG_KEY)
        else localStorage.setItem(BOOT_SVG_KEY, text)
        return true
      } catch { return false }
    }
    export function validateBootSvg(text: string) {
      if (text.trim() === '') return { ok: false, message: '内容为空' }
      if (text.length > BOOT_SVG_LIMIT) return { ok: false, message: '超过 300KB' }
      let doc
      try { doc = new DOMParser().parseFromString(text, 'image/svg+xml') } catch { return { ok: false, message: '不是有效 XML' } }
      if (doc.getElementsByTagName('parsererror').length > 0) return { ok: false, message: '不是有效 SVG' }
      const root = doc.documentElement
      if (!root || String(root.nodeName).toLowerCase() !== 'svg') return { ok: false, message: '根元素必须是 <svg>' }
      return { ok: true, message: '' }
    }

    /** 启动文案池：每次启动随机挑一条；预览也用同一池子。
     *  index.js 的 BOOT_CUSTOM_SCRIPT 里有同一份池子的副本（启动时客户端还没跑），
     *  改文案要两边同步。 */
    export const BOOT_TEXT_POOL = [
      '🚀 小火箭正在加燃料',
      '📡 正在连接信号',
      '🚇 正在穿过隧道',
      '🧺 正在把好东西捞出来',
      '⛽ 燃料加注中，马上出发',
      '🛰️ 正在追踪卫星信号',
      '🌊 正在打捞网上的好东西',
      '✨ 星星都已就位',
    ]
    export function pickBootText() {
      return BOOT_TEXT_POOL[Math.floor(Math.random() * BOOT_TEXT_POOL.length)]
    }
