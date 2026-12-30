import { PLACEHOLDER_POOL, placeholderEnabled } from './gates.js'
import type { ReactNS, AnyProps } from './host.js'

    /* ---------------- P2：槽位组件 ---------------- */

    /** 空输入框引导语（0.3.0 chain slot）。
     *  select 返回非 null 时宿主把结果作为 matched 传进来；这里 6 秒轮播一条。
     *  关掉开关时组件直接不渲染，链路自然回落宿主内置提示。 */
    export function makePlaceholder(React: ReactNS) {
      return function WorkBuddyPlaceholder(props: AnyProps) {
        const [index, setIndex] = React.useState(() => Math.floor(Math.random() * PLACEHOLDER_POOL.length))
        React.useEffect(() => {
          const timer = setInterval(() => {
            setIndex((value: any) => (value + 1) % PLACEHOLDER_POOL.length)
          }, 6000)
          return () => clearInterval(timer)
        }, [])
        if (!props || props.matched === null || props.matched === undefined) return null
        if (!placeholderEnabled()) return null
        return React.createElement('span', { className: 'dsh-wb-placeholder' }, PLACEHOLDER_POOL[index])
      }
    }

    /** 会话行右侧的小圆点。
     *  宿主 ownProps 里给的是 { sessionId }，只用来做 key 的稳定来源。 */
    export function makeTrailing(React: ReactNS) {
      return function WorkBuddyTrailing() {
        return React.createElement('span', { className: 'dsh-wb-dot', 'aria-hidden': 'true' })
      }
    }

