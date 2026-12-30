import { SKIN_PRESETS } from './tokens.js'
import type { SkinPreset } from './tokens.js'
import { REAPPLY } from './runtime.js'

    /** 交互色档位：读 localStorage，脏值一律回落薄荷绿。 */
    export const ACCENT_KEY = 'dsh-workbuddy-theme:accent'

    export function accentChoice() {
      try {
        const v = localStorage.getItem(ACCENT_KEY)
        return v === 'indigo' || v === 'amber' ? v : 'mint'
      } catch { return 'mint' }
    }

    export function writeAccent(id: string) {
      try {
        if (id === 'mint') localStorage.removeItem(ACCENT_KEY)
        else localStorage.setItem(ACCENT_KEY, id)
      } catch { /* 隐私模式写不了，忽略 */ }
    }

    /** 字号密度档：compact/roomy 写属性到 <html>，结构 CSS 里按属性切换字号变量；
     *  标准档不写，跟随宿主自己的字号设置。 */
    export const DENSITY_KEY = 'dsh-workbuddy-theme:density'

    export function densityChoice() {
      try {
        const v = localStorage.getItem(DENSITY_KEY)
        return v === 'compact' || v === 'roomy' ? v : 'standard'
      } catch { return 'standard' }
    }

    export function writeDensity(id: string) {
      try {
        if (id === 'standard') localStorage.removeItem(DENSITY_KEY)
        else localStorage.setItem(DENSITY_KEY, id)
      } catch { /* 隐私模式写不了，忽略 */ }
    }
    export const SESSION_DENSITY_KEY = 'dsh-workbuddy-theme:session-density'

    export function sessionListDensityChoice() {
      try {
        const value = localStorage.getItem(SESSION_DENSITY_KEY)
        return value === 'compact' || value === 'roomy' ? value : 'standard'
      } catch { return 'standard' }
    }

    export function writeSessionListDensity(id: string) {
      try {
        if (id === 'standard') localStorage.removeItem(SESSION_DENSITY_KEY)
        else localStorage.setItem(SESSION_DENSITY_KEY, id)
      } catch { /* 隐私模式写不了，忽略 */ }
      applySessionListDensity()
    }

    export function applySessionListDensity() {
      const value = sessionListDensityChoice()
      if (value === 'standard') document.documentElement.removeAttribute('data-dsh-wb-session-density')
      else document.documentElement.setAttribute('data-dsh-wb-session-density', value)
    }

    /** 外观皮肤：空字符串 = 系统（插件默认的 WorkBuddy 外观）。 */
    export const SKIN_KEY = 'dsh-workbuddy-theme:skin'

    export function skinChoice() {
      try {
        const v = localStorage.getItem(SKIN_KEY)
        if (v === null || v === '') return ''
        return SKIN_PRESETS.some((p) => p.id === v) ? v : ''
      } catch { return '' }
    }

    /** 悬停试穿：只改渲染（走 REAPPLY 重铺令牌与皮肤层），不写 localStorage。
     *  null=未试穿；''＝试穿「系统」；其它=对应皮肤 id。鼠标移开时回落。
     *  不走 withFade：View Transition 会把真实 DOM 藏进快照层，悬停态丢失，
     *  mouseleave/mouseenter 互相触发形成无限闪烁循环，必须同步换。 */
    export let skinPreviewId: string | null = null
    let skinPreviewTimer: ReturnType<typeof setTimeout> | 0 = 0
    /** 点击生效/弹窗关闭时立即放弃试穿并清掉待回落定时器。 */
    export function clearSkinPreview() {
      if (skinPreviewTimer !== 0) { clearTimeout(skinPreviewTimer); skinPreviewTimer = 0 }
      skinPreviewId = null
    }
    export function previewSkin(id: string) {
      if (skinPreviewTimer !== 0) { clearTimeout(skinPreviewTimer); skinPreviewTimer = 0 }
      if (skinPreviewId === id) return
      skinPreviewId = id
      try { REAPPLY.call({ fade: false }) } catch { /* 主题未启用时保持现状 */ }
    }
    /** 卡间有 12px 空隙：A→B 快速掠过时先 mouseleave 再 mouseenter，
     *  立即回落会让已应用皮肤闪一下。延后 150ms，enter 下一张卡即取消。 */
    export function endSkinPreview() {
      if (skinPreviewId === null || skinPreviewTimer !== 0) return
      skinPreviewTimer = setTimeout(() => {
        skinPreviewTimer = 0
        if (skinPreviewId === null) return
        skinPreviewId = null
        try { REAPPLY.call({ fade: false }) } catch { /* 忽略 */ }
      }, 150)
    }

    export function currentSkin() {
      const id = skinPreviewId !== null ? skinPreviewId : skinChoice()
      return id === '' ? null : SKIN_PRESETS.find((p) => p.id === id) ?? null
    }

    export function writeSkin(id: string | null | undefined) {
      try {
        if (id === '' || id === null || id === undefined) localStorage.removeItem(SKIN_KEY)
        else localStorage.setItem(SKIN_KEY, id)
      } catch { /* 隐私模式写不了，忽略 */ }
    }

    /** 皮肤预览卡的配色变量（设置页与账号菜单「外观」弹窗共用）。 */
    export function skinPreviewVars(preset: SkinPreset) {
      const surface = preset.surface ?? {}
      return {
        '--bk-bg': surface['--dsw-alias-bg-base'] ?? '#ffffff',
        '--bk-side': surface['--dsw-specific-sidebar-fill'] ?? '#f7f7f7',
        '--bk-card': surface['--dsw-alias-bg-layer-1'] ?? '#ffffff',
        '--bk-bubble': preset.bubble?.light ?? '#f2f2f2',
        '--bk-line': preset.border?.light ?? '#e6e6e6',
        '--bk-accent': preset.accent?.['--wb-control-on']?.light ?? '#00c29a',
      }
    }

