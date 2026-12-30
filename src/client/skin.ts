import { STATIC_TOKENS, FONT_TOKENS, SEMANTIC_TOKENS, ACCENTS, UI_FONT } from './tokens.js'
import type { TokenMap } from './tokens.js'
import { accentChoice, currentSkin } from './appearance.js'
import { bundledFontEnabled, FONT_FAMILY } from './font.js'

export const SKIN_STYLE_ID = 'dsh-workbuddy-skin-css'
    export function installSkinStyle() {
      const existing = document.getElementById(SKIN_STYLE_ID)
      if (existing !== null) existing.remove()
      const skin = currentSkin()
      if (skin === null) return () => {}
      const body = Object.entries(skin.surface)
        .map(([name, value]) => `  ${name}: ${value};`)
        .join('\n')
      let css = `body:not([data-ds-dark-theme]) {\n${body}\n}\n`
      if (skin.shadow) {
        // 宿主的 --dsw-elevation-* 定义在 body 与每个元素上，必须同时覆盖元素级变量。
        const elev = ['--dsw-elevation-panel', '--dsw-elevation-prominent', '--dsw-elevation-soft']
          .map((name) => `  ${name}: var(--dsw-elevation-stroke), ${skin.shadow!.popover};`)
          .join('\n')
        const stroke = skin.shadow.stroke ? `  --dsw-elevation-stroke-color: ${skin.shadow.stroke};\n` : ''
        css += `body:not([data-ds-dark-theme]),\nbody:not([data-ds-dark-theme]) * {\n${stroke}${elev}\n}\n`
      }
      const tag = document.createElement('style')
      tag.id = SKIN_STYLE_ID
      tag.textContent = css
      document.head.appendChild(tag)
      return () => {
        const node = document.getElementById(SKIN_STYLE_ID)
        if (node !== null) node.remove()
      }
    }

    /** 令牌负载：WorkBuddy 静态色阶 + 字体栈 + 插件自用的语义色，全部明暗成对。
     *  交互色按当前档位覆盖 STATIC_TOKENS 里的薄荷绿字面量；
     *  选了皮肤时再用皮肤自带的主色与气泡色覆盖（皮肤优先于交互色档位）。 */
    export function buildTokens() {
      const tokens: TokenMap = {}
      for (const [name, pair] of Object.entries(STATIC_TOKENS)) tokens[name] = { light: pair.light, dark: pair.dark }
      for (const [name, pair] of Object.entries(FONT_TOKENS)) tokens[name] = { light: pair.light, dark: pair.dark }
      for (const [name, pair] of Object.entries(SEMANTIC_TOKENS)) tokens[name] = { light: pair.light, dark: pair.dark }
      for (const [name, pair] of Object.entries(ACCENTS[accentChoice()])) tokens[name] = { light: pair.light, dark: pair.dark }
      const skin = currentSkin()
      if (skin !== null) {
        for (const [name, pair] of Object.entries(skin.accent)) tokens[name] = { light: pair.light, dark: pair.dark }
        tokens['--wb-bubble-fill'] = { light: skin.bubble.light, dark: skin.bubble.dark }
        tokens['--wb-border'] = { light: skin.border.light, dark: skin.border.dark }
      }
      /* 必须放在 SEMANTIC_TOKENS 之后：那里有一份 --dsw-font-family 兜底，
         先写字体栈会被它覆盖回 UI_FONT，开关亮着也不生效。 */
      if (bundledFontEnabled()) {
        const stack = '"' + FONT_FAMILY + '", ' + UI_FONT
        tokens['--dsw-font-family'] = { light: stack, dark: stack }
      }
      return tokens
    }
