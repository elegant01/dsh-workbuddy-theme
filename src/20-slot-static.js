    /* ---------------- P2：槽位组件 ---------------- */

    /** 会话行右侧的小圆点。
     *  宿主 ownProps 里给的是 { sessionId }，只用来做 key 的稳定来源。 */
    /** 空输入框引导语（0.3.0 chain slot）。
     *  select 返回非 null 时宿主把结果作为 matched 传进来；这里 6 秒轮播一条。
     *  关掉开关时组件直接不渲染，链路自然回落宿主内置提示。 */
    function makePlaceholder(React) {
      return function WorkBuddyPlaceholder(props) {
        const [index, setIndex] = React.useState(() => Math.floor(Math.random() * PLACEHOLDER_POOL.length))
        React.useEffect(() => {
          const timer = setInterval(() => {
            setIndex((value) => (value + 1) % PLACEHOLDER_POOL.length)
          }, 6000)
          return () => clearInterval(timer)
        }, [])
        if (!props || props.matched === null || props.matched === undefined) return null
        if (!placeholderEnabled()) return null
        return React.createElement('span', { className: 'dsh-wb-placeholder' }, PLACEHOLDER_POOL[index])
      }
    }

    function makeTrailing(React) {
      return function WorkBuddyTrailing() {
        return React.createElement('span', { className: 'dsh-wb-dot', 'aria-hidden': 'true' })
      }
    }

    /** 会话头右侧的统计胶囊。
     *  宿主 ownProps 给的是 sessionId；attachedMessages 之类的计数拿不到稳定契约，
     *  所以这里只显示「当前会话」这个无害信息，不猜数字。
     *  适配漂移（probe 超时）时变成琥珀色告警：主题结构层已被停用，提示更新插件。 */
    function makeUtility(React) {
      return function WorkBuddyUtility() {
        const [drift, setDriftState] = React.useState(DRIFT.active)
        React.useEffect(() => {
          DRIFT.listeners.add(setDriftState)
          return () => DRIFT.listeners.delete(setDriftState)
        }, [])
        return React.createElement('span', {
          className: 'dsh-wb-stat' + (drift ? ' dsh-wb-stat-warn' : ''),
          title: drift
            ? 'DSH 升级改了类名，主题结构层已停用（配色不受影响）。请更新 dsh-workbuddy-theme。'
            : 'WorkBuddy 主题已启用（设置 → 通用 可关闭）',
        },
          React.createElement('span', { className: 'dsh-wb-stat-value' }, drift ? 'WorkBuddy · 适配失效' : 'WorkBuddy'),
        )
      }
    }




