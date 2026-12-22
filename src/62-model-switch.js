    /* ---------------- 模型切换提示 ----------------
     * 输入框右下角 ModelSelect 换模型后：会话流末尾插一条
     * 「模型已从 A 更换为 B」分隔线，并弹一个全局警示 toast。
     * 检测锚点：宿主 ModelSelect 的触发器按钮与菜单项的名字 span 都带
     * data-model-id / data-provider-id（见 CSS 33 节）。点触发器（capture click，
     * 先于菜单打开）快照旧值，点菜单项取新值；两者不同才算一次有效切换。
     * 「对话中途」口径：可见的 [data-chat-flow] 里已有 [data-message-bubble]；
     * 空会话换模型不算中途，分隔线与 toast 都不出。
     * 任务进行中（可见的思考状态行 data-chat-running 或流式内容 data-streaming）
     * 切换模型也不出提示。
     * 分隔线只插在 DOM（不写会话文件）：切走会话或宿主重排列表后不保留；
     * 当前会话发出新消息（消息气泡数增加）时也移除。 */
    function installModelSwitchHooks() {
      let from = null

      const dropOnNewMessage = () => {
        for (const divider of document.querySelectorAll('.dsh-wb-model-switch')) {
          const flow = divider.closest('[data-chat-flow]')
          if (flow === null) continue
          const baseline = Number(divider.dataset.bubbleCount)
          if (!Number.isFinite(baseline)) continue
          if (flow.querySelectorAll('[data-message-bubble]').length > baseline) divider.remove()
        }
      }
      const observer = new MutationObserver(dropOnNewMessage)
      observer.observe(document.body, { childList: true, subtree: true })

      const readModel = (root) => {
        const span = root.querySelector('[data-model-id][data-provider-id]')
        if (span === null) return null
        const label = (span.textContent || '').trim()
        if (label === '') return null
        return {
          id: span.getAttribute('data-provider-id') + '/' + span.getAttribute('data-model-id'),
          label,
        }
      }

      const onClick = (e) => {
        if (!isEnabled() || !modelSwitchEnabled()) return
        const t = e.target
        if (!(t instanceof Element)) return
        const trigger = t.closest('button[aria-haspopup="menu"]')
        if (trigger !== null) {
          const model = readModel(trigger)
          if (model !== null) from = model
          return
        }
        const item = t.closest('[role="menuitemradio"], [role="menuitem"]')
        if (item === null) return
        const to = readModel(item)
        if (to === null || from === null || from.id === to.id) return
        const old = from
        from = to
        // 菜单关闭、宿主应用完选择后再插：下一拍读会话流更稳。
        setTimeout(() => applyModelSwitch(old, to), 50)
      }

      document.addEventListener('click', onClick, true)
      return () => {
        document.removeEventListener('click', onClick, true)
        observer.disconnect()
      }
    }

    function applyModelSwitch(from, to) {
      if (!isEnabled() || !modelSwitchEnabled()) return
      const running = Array.from(document.querySelectorAll('[data-chat-running], [data-streaming]'))
        .some((el) => el.getClientRects().length > 0)
      if (running) return
      const flows = Array.from(document.querySelectorAll('[data-chat-flow]'))
        .filter((el) => el.closest('[hidden], [inert]') === null)
      const flow = flows.find((el) => el.querySelector('[data-message-bubble]') !== null)
      if (flow === undefined) return

      // 只留一条：新切换覆盖旧标记，不逐次累加。
      for (const stale of flow.querySelectorAll('.dsh-wb-model-switch')) stale.remove()

      const divider = document.createElement('div')
      divider.className = 'dsh-wb-model-switch'
      divider.setAttribute('role', 'separator')
      divider.textContent = '模型已从 ' + from.label + ' 更换为 ' + to.label
      divider.dataset.bubbleCount = String(flow.querySelectorAll('[data-message-bubble]').length)

      // 找真正的滚动容器：data-conversation-scroll 可能是外层包装，
      // 往它写 scrollTop 会把整个面板顶上跑（「往上滚」的错觉来源）。
      // 从 flow 向上取第一个 overflowY 可滚且确实溢出的祖先。
      let scroller = flow.parentElement
      while (scroller !== null) {
        const oy = getComputedStyle(scroller).overflowY
        if ((oy === 'auto' || oy === 'scroll') && scroller.scrollHeight > scroller.clientHeight + 4) break
        scroller = scroller.parentElement
      }

      // 插入前量贴底（插完后 scrollHeight 已含分隔线高度，再量会失准）；
      // 贴底才跟滚，同帧直写 scrollTop，不 rAF（rAF 会先画一帧未滚状态）。
      const nearBottom = scroller !== null &&
        (scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight) < 120
      flow.appendChild(divider)
      if (nearBottom && scroller !== null) {
        scroller.scrollTop = scroller.scrollHeight
      }

      showModelSwitchToast('在对话中途更改模型会降低性能，且可能导致积分消耗增加。')
    }

    function showModelSwitchToast(text) {
      const stale = document.querySelector('.dsh-wb-model-switch-toast')
      if (stale !== null) stale.remove()
      const toast = document.createElement('div')
      toast.className = 'dsh-wb-model-switch-toast'
      toast.setAttribute('role', 'alert')
      const icon = document.createElement('span')
      icon.className = 'dsh-wb-model-switch-toast-ico'
      icon.setAttribute('aria-hidden', 'true')
      icon.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>'
      const body = document.createElement('span')
      body.textContent = text
      toast.appendChild(icon)
      toast.appendChild(body)
      document.body.appendChild(toast)
      setTimeout(() => { toast.classList.add('is-hide') }, 3600)
      setTimeout(() => { toast.remove() }, 4000)
    }
