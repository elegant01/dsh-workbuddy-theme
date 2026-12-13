    function registerSurfaces(slots, React, note) {
      const offs = []
      const attach = (slot, spec, component) => {
        try {
          offs.push(slots.inject(slot, () => slots.register({ ...spec, name: slot }, component)))
          note('已挂到 ' + slot)
        } catch (error) {
          note('挂 ' + slot + ' 失败：' + String(error && error.message))
        }
      }

      if (React !== null && React !== undefined) {
        attach('sidebar.session.row.trailing', { id: 'workbuddy-dot', order: 10 }, makeTrailing(React))
        attach('conversation.session.header.utilities', { id: 'workbuddy-stat', order: 10 }, makeUtility(React))
        attach('conversation.input.dock', { id: 'workbuddy-actions', order: 30 }, makeDock(React))
        // 回复时间后的抠图运球小人：order 100 排到 copy / branch / endInfo 之后。
        attach('conversation.chat.assistant-actions', { id: 'workbuddy-kun', order: 100 }, makeKunAction(React))
        // 0.3.0 的空输入框引导语：chain 只此一条，开关关掉时 select 返回 null 回落宿主。
        attach('conversation.input.placeholder', {
          select: () => (placeholderEnabled() && isEnabled() ? 'workbuddy-guidance' : null),
        }, makePlaceholder(React))
      }

      // 整页设置：order 18 排在 agent-presets(20) 之前、plugins(15) 之后
      attach('settings.section', {
        id: 'workbuddy',
        order: 18,
        label: () => 'WorkBuddy 外观',
      }, makeSection(React))

      return () => { for (const off of offs) { try { off() } catch { /* 忽略 */ } } }
    }

    /** 结构层：装 CSS + 探测侧栏。返回清理函数。 */
