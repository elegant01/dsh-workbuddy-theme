import { isEnabled } from './runtime.js'
import { BOOT_TEXT_POOL } from './boot.js'

    /** 模型思考文案：宿主思考中状态行（div[data-chat-running]，鲸鱼尾 + shimmer 文字
     *  「深度求索中，用时 Xs」）替换为启动文案池随机一条 + 实时耗时；无开关，主题开着即生效。
     *  渲染走 CSS 接管（WIDGET_CSS 39 节）：宿主的 shimmer 双层文字（底层+流光装饰层，
     *  span[data-shimmer]）整体 font-size:0 藏掉，::after 用 --wb-think-line 变量渲染
     *  我们的文案——React 每秒重渲染只能改它自己的文字节点，碰不到 CSS 变量，
     *  不会出现两份文字互相拉扯的重影/闪烁（12-04 直接写文字节点的方案实测踩坑）。
     *  JS 无状态+确定性：选词按时间窗取模（插件重载攒下多个旧实例也会写出同一个词），
     *  耗时优先读宿主读屏 span（role=status）里的原文字（自带权威计时），
     *  解析失败再兜底自计时。 */
    export const THINK_ROTATE_MS = 6000
    export function formatThinkElapsed(ms: number) {
      return formatThinkSeconds(Math.max(1, Math.floor(ms / 1000)))
    }
    export function formatThinkSeconds(total: number) {
      if (total < 60) return total + 's'
      const m = Math.floor(total / 60)
      const s = total % 60
      if (m < 60) return m + 'm ' + s + 's'
      return Math.floor(m / 60) + 'h ' + (m % 60) + 'm'
    }
    export function parseThinkSeconds(text: string | null) {
      if (!text) return null
      const re = /(\d+(?:\.\d+)?)\s*(ms|s|秒|m|min|分|h|hr|小时|时)?/g
      let total = 0
      let matched = false
      let m
      while ((m = re.exec(text)) !== null) {
        const unit = m[2] || 's'
        const mul = unit === 'ms' ? 0.001
          : unit === 'm' || unit === 'min' || unit === '分' ? 60
          : unit === 'h' || unit === 'hr' || unit === '小时' || unit === '时' ? 3600
          : 1
        total += parseFloat(m[1]) * mul
        matched = true
      }
      return matched ? Math.max(1, Math.round(total)) : null
    }

    /** 本轮只有一个连续的钟：start 锚点不在行消失时清零，切 tab 重挂载后接着数。
     *  「同一轮」靠行的位置签名判断（父容器 className + 行的下标）：新一轮会在
     *  行前面多出上一轮的回答节点，签名必然变化；重挂载 rebuild 的 DOM 结构
     *  不变，签名不变。行消失超过 RESUME_GAP_MS 也按新一轮处理，防跨轮沿用旧钟。
     *  宿主读数明显倒退（重挂载重启了宿主自己的计时）且仍是同一轮时，沿用我们的
     *  连续钟；其余情况一律采信宿主权威读数（含新一轮从 0 起算）。 */
    export function installThinkingHooks() {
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


