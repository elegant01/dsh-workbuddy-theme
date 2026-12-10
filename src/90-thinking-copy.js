    /** 模型思考文案：宿主思考中状态行（div[data-chat-running]，鲸鱼尾 + shimmer 文字
     *  「深度求索中，用时 Xs」）替换为启动文案池随机一条 + 实时耗时；无开关，主题开着即生效。
     *  渲染走 CSS 接管（WIDGET_CSS 39 节）：宿主的 shimmer 双层文字（底层+流光装饰层，
     *  span[data-shimmer]）整体 font-size:0 藏掉，::after 用 --wb-think-line 变量渲染
     *  我们的文案——React 每秒重渲染只能改它自己的文字节点，碰不到 CSS 变量，
     *  不会出现两份文字互相拉扯的重影/闪烁（12-04 直接写文字节点的方案实测踩坑）。
     *  JS 无状态+确定性：选词按时间窗取模（插件重载攒下多个旧实例也会写出同一个词），
     *  耗时优先读宿主读屏 span（role=status）里的原文字（自带权威计时），
     *  解析失败再兜底自计时。 */
    const THINK_ROTATE_MS = 6000
    function formatThinkElapsed(ms) {
      return formatThinkSeconds(Math.max(1, Math.floor(ms / 1000)))
    }
    function formatThinkSeconds(total) {
      if (total < 60) return total + 's'
      const m = Math.floor(total / 60)
      const s = total % 60
      if (m < 60) return m + 'm ' + s + 's'
      return Math.floor(m / 60) + 'h ' + (m % 60) + 'm'
    }
    function parseThinkSeconds(text) {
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
