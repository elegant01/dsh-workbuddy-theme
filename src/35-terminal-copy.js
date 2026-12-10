    function installTerminalCopyHooks() {
      const timers = new WeakMap()
      const onClick = (event) => {
        const target = event.target instanceof Element ? event.target : null
        const btn = target?.closest('[class*="_copyButton_15hvo"]')
        if (!btn) return
        setTimeout(() => {
          btn.classList.add('dsh-wb-copied')
          const prev = timers.get(btn)
          if (prev) clearTimeout(prev)
          timers.set(btn, setTimeout(() => {
            btn.classList.remove('dsh-wb-copied')
            timers.delete(btn)
          }, 1600))
        }, 0)
      }
      document.addEventListener('click', onClick, true)
      return () => document.removeEventListener('click', onClick, true)
    }

    /** 输入卡工具栏的增强提示词钮（挂 conversation.input.right，发送钮左侧）。
     *  会话标准 props 提供 useInput（读草稿/阶段）与 inputActions.setDraft（整段替换）。
     *  流程照 WorkBuddy：增强中可点取消；成功后备份 {before, after}，
     *  手改草稿或换会话后撤销钮自动消失。调用宿主 /enhance 路由（ctx.llm 副调用）。 */
