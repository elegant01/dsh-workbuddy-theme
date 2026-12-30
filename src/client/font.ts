import { track } from './runtime.js'
import type { Dispose } from './host.js'

export type FontResult = { ok: true } | { ok: false; reason: string }

    /* ---- 按需字体：本机有 HarmonyOS Sans SC 就直接用；没有则经用户确认后
       从仓库/CDN 下载到 profile 私有目录，由宿主 /dsh-workbuddy-theme/font/file 路由提供。 ---- */
    export const FONT_KEY = 'dsh-workbuddy-theme:bundled-font'
    export const FONT_FAMILY = 'WorkBuddy Sans'
    export const FONT_STYLE_ID = 'dsh-workbuddy-theme-font-face'
    export const FONT_BASE = '/dsh-workbuddy-theme/font'
    export const FONT_DESC = '开启后界面中文整站换成 HarmonyOS Sans SC：本机已装直接用；未装时询问后下载（约 3 MB，仅一次），不随插件更新重复下载。代码仍用等宽栈，遵循 HarmonyOS Sans 字体许可协议。'
    export const FONT_OFF_DESC = '关闭时界面用系统中文栈（PingFang SC → 微软雅黑），代码用等宽栈。'
    export const FONT = { listeners: new Set<(next: boolean, message?: string) => void>() }

    export function bundledFontEnabled() {
      try { return localStorage.getItem(FONT_KEY) === '1' } catch { return false }
    }

    /** 写开关并广播。message 有值时由设置页那行显示 —— 失败原因不能只进 console。 */
    export function writeBundledFont(next: boolean, message?: string) {
      try {
        if (next) localStorage.setItem(FONT_KEY, '1')
        else localStorage.removeItem(FONT_KEY)
      } catch { /* 隐私模式写不了，忽略 */ }
      for (const fn of FONT.listeners) {
        try { fn(next, message) } catch { /* 单个订阅者失败不影响别的 */ }
      }
    }

    export function fontFailureText(reason: string) {
      if (reason === 'declined') return '已取消，字体未下载'
      if (reason === 'unavailable') return '字体服务不可用，重启 DSH 后再试'
      if (reason === 'download_failed') return '字体下载失败，请检查网络后重试'
      if (reason === 'not_loaded') return '字体已下载但页面加载失败，已回退默认字体'
      return '字体下载失败，请稍后重试'
    }

    /** 系统是否已装 HarmonyOS Sans SC。measureText 是静默的，不触发权限弹窗。 */
    export function hasSystemFont() {
      try {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        if (ctx === null) return false
        const probe = 'WorkBuddy 字体检测 FontCheck 1234'
        ctx.font = '64px "HarmonyOS Sans SC", monospace'
        const withFont = ctx.measureText(probe).width
        ctx.font = '64px monospace'
        const fallback = ctx.measureText(probe).width
        return Math.abs(withFont - fallback) > 0.5
      } catch {
        return false
      }
    }

    /** 注入 @font-face：local() 优先，本机有就不发请求；否则走宿主路由。
     *  只装一份，清理函数走 track，插件卸载时一并撤掉。 */
    let fontFaceDisposer: Dispose | null = null
    export function installFontFace() {
      if (fontFaceDisposer !== null) return
      let el = document.getElementById(FONT_STYLE_ID)
      if (el === null) {
        el = document.createElement('style')
        el.id = FONT_STYLE_ID
        document.head.appendChild(el)
      }
      el.textContent = '@font-face{font-family:"' + FONT_FAMILY
        + '";src:local("HarmonyOS Sans SC"),url("' + FONT_BASE + '/file") format("woff2");'
        + 'font-style:normal;font-weight:400 900;font-display:swap}'
      const disposer = () => {
        el.remove()
        if (fontFaceDisposer === disposer) fontFaceDisposer = null
      }
      fontFaceDisposer = disposer
      track(disposer)
    }

    export function removeFontFace() {
      if (fontFaceDisposer !== null) fontFaceDisposer()
      else document.getElementById(FONT_STYLE_ID)?.remove()
    }

    /** 确认并下载。返回 { ok: true } 或 { ok: false, reason }。 */
    export async function ensureFont(): Promise<FontResult> {
      if (hasSystemFont()) return { ok: true }
      let state
      try {
        // 宿主路由若一直不响应，不能把开关挂在「检查中」——超时按服务不可用处理。
        state = await fetch(FONT_BASE + '/state', { headers: { 'x-dsh-workbuddy': 'dsh' }, signal: AbortSignal.timeout(8000) }).then((r) => r.json())
      } catch {
        return { ok: false, reason: 'unavailable' }
      }
      if (typeof state?.present !== 'boolean') return { ok: false, reason: 'unavailable' }
      if (state.present === false) {
        const ok = window.confirm(
          'WorkBuddy 主题需要 HarmonyOS Sans SC（约 3 MB），本机未检测到。\n将从网络下载到本机（仅一次），确认吗？'
        )
        if (!ok) return { ok: false, reason: 'declined' }
        let result
        try {
          result = await fetch(FONT_BASE + '/download', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-dsh-workbuddy': 'dsh' },
            body: '{}',
            signal: AbortSignal.timeout(30_000),
          }).then((r) => r.json())
        } catch {
          return { ok: false, reason: 'unavailable' }
        }
        if (result?.ok !== true) return { ok: false, reason: result?.error?.code ?? 'copy_failed' }
      }
      return { ok: true }
    }

    /** 等浏览器真正把 @font-face 加载完：文件下载成功不等于页面能用。
     *  8 秒超时后仍 check 不到就按失败处理，避免开关亮着而字体静默回退。 */
    export async function verifyFontFace(): Promise<FontResult> {
      if (typeof document.fonts?.load !== 'function' || typeof document.fonts?.check !== 'function') {
        return { ok: true }
      }
      try {
        await Promise.race([
          document.fonts.load('16px "' + FONT_FAMILY + '"'),
          new Promise((resolve) => setTimeout(resolve, 8000)),
        ])
        return document.fonts.check('16px "' + FONT_FAMILY + '"')
          ? { ok: true }
          : { ok: false, reason: 'not_loaded' }
      } catch {
        return { ok: false, reason: 'not_loaded' }
      }
    }
