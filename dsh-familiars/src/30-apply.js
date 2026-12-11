
    /** ---------------- 插件入口 ---------------- */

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

      attach('conversation.chat.turnTail', { id: 'workbuddy-turnmodel', order: 10 }, makeTurnModel(React))
      attach('conversation.session.header.utilities', { id: 'workbuddy-search', order: 12 }, makeSearchButton(React))
      attach('conversation.input.right', { id: 'workbuddy-enhance', order: 10 }, makeEnhanceButton(React))
      attach('conversation.input.right', { id: 'workbuddy-overview-entry', order: 9 }, makeOverviewEntry(React))
      attach('conversation.input.dock', { id: 'workbuddy-perch', order: 31 }, makePerch(React))

      // 设置分组：order 18 与 theme 的「WorkBuddy 外观」同档；theme 不在时它照样出现
      attach('settings.section', {
        id: 'familiars',
        order: 18,
        label: () => 'Buddy 陪伴精灵',
      }, makeSection(React))

      return () => { for (const off of offs) { try { off() } catch { /* 忽略 */ } } }
    }

    function apply(ctx) {
      teardown()
      HOST_CTX = ctx

      // 常驻小部件层 + 门控：不依赖任何宿主服务，先于槽位注册生效。
      track(installWidgetStyle())
      applyPetsGate()
      applyTurnModelGate()
      applyOverviewGate()
      applyEnhanceGate()
      applyPetGate()
      track(installSearchHooks())
      track(installPetHooks())
      track(installEggHooks())
      track(watchPendingSessions())
      void syncPetWindow()
      window.addEventListener('focus', () => { lastFocusAt = Date.now() })
      if (document.hasFocus()) lastFocusAt = Date.now()

      const slots = ctx.get('slots')
      const note = (msg) => console.info('[dsh-familiars] ' + msg)

      if (React === null || React === undefined || slots === null || slots === undefined) {
        note('宿主未提供 slots/react，槽位与设置页跳过（门控与样式仍然生效）')
        return teardown
      }

      track(registerSurfaces(slots, React, note))
      return teardown
    }

    // slots：槽位挂载（turnTail 标签、设置分组）。没有 theme 依赖。
    exports.inject = ['slots']
    exports.apply = apply
    return module.exports
  },
})
