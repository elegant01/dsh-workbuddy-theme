
    /** Play Pets 设置页（settings.section: play-pets）。
     *  行组件与分段按钮的类名跟 theme 设置页同名（.dsh-wb-row / .dsh-wb-segmented），
     *  样式在本包 WIDGET_CSS 里复制了一份小而全的：theme 不在时也能正常渲染。 */
    function makeSection(React) {
      const h = React.createElement

      function Row(props) {
        return h('div', { className: 'dsh-wb-row' },
          h('div', { className: 'dsh-wb-row-main' },
            h('div', { className: 'dsh-wb-row-label' }, props.label),
            props.desc ? h('div', { className: 'dsh-wb-row-desc' }, props.desc) : null,
          ),
          props.control ?? null,
        )
      }

      function Segmented(props) {
        return h('div', { className: 'dsh-wb-segmented' },
          props.options.map((o) => h('button', {
            key: o.id,
            type: 'button',
            'aria-pressed': props.value === o.id ? 'true' : 'false',
            disabled: o.disabled === true,
            onClick: () => { if (o.disabled !== true) props.onChange(o.id) },
          }, o.label)),
        )
      }

      function PlayPetsSection() {
        const [master, setMaster] = React.useState(petsEnabled)
        const [turnModel, setTurnModel] = React.useState(turnModelEnabled)
        const [overview, setOverview] = React.useState(overviewEnabled)
        return h('div', { className: 'dsh-wb-panel' },
          h(Row, {
            label: '总开关',
            desc: '全部附加功能（每轮模型标签、会话内搜索、概览卡、增强提示词、宠物系）一起停用；各功能的开关与数据保留，重开即恢复。整包卸载请在插件页操作。',
            control: h(Segmented, {
              value: master ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writePetsEnabled(next)
                setMaster(next)
              },
            }),
          }),
          h(Row, {
            label: '每轮显示模型',
            desc: '每轮回复底部的时间后面加一行「模型名 · 本轮 token 消耗」，悬停弹出本轮用量卡片（模型路由、缓存命中、输入/输出/缓存明细）；数据取本轮实际计费路由，重试或子代理换了模型会并列。最新一轮常驻，更早轮次随动作行悬停出现。',
            control: h(Segmented, {
              value: turnModel ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeTurnModel(next)
                setTurnModel(next)
              },
            }),
          }),
          h(Row, {
            label: '新会话概览',
            desc: '新会话页底部挂一张概览卡：近一年会话 / Tokens 双视图热力图，悬停看单日明细；无活跃日的格子上有一颗像素苹果，点一下整卡变像素贪吃蛇（方向键或 WASD 移动、空格暂停、Esc 退出），活跃日格子是加分奖励格，最高分记本机。',
            control: h(Segmented, {
              value: overview ? 'on' : 'off',
              options: [{ id: 'on', label: '开' }, { id: 'off', label: '关' }],
              onChange: (id) => {
                const next = id === 'on'
                writeOverview(next)
                setOverview(next)
              },
            }),
          }),
        )
      }

      return PlayPetsSection
    }
