    /** 发送消息时让浮宠蹦一下：点击委托到发送钮（GRgSLq_primary），
     *  给输入卡右上角的 .dsh-wb-perch 加 is-hop 类播第 5 行跳跃帧，
     *  animationend 自摘；新会话首屏之后 perch 会随 hero 卸载，届时空转。 */
    function installPetHooks() {
      const onClick = (event) => {
        const target = event.target instanceof Element ? event.target : null
        if (target === null || target.closest('[class*="GRgSLq_primary"]') === null) return
        if (!petEnabled()) return
        const perch = document.querySelector('.dsh-wb-perch')
        if (perch === null) return
        perch.classList.remove('is-hop')
        void perch.offsetWidth
        perch.classList.add('is-hop')
        const done = () => {
          perch.classList.remove('is-hop')
          perch.removeEventListener('animationend', done)
        }
        perch.addEventListener('animationend', done)
      }
      document.addEventListener('click', onClick, true)
      return () => document.removeEventListener('click', onClick, true)
    }

    /** 终端/命令输出块的复制钮：宿主是纯文字按钮（复制 → 已复制）。
     *  皮肤把它做成 24px 图标钮，复制成功后挂 .dsh-wb-copied 短暂恢复
     *  「已复制」文字反馈，1.6s 后回到图标。类在 setTimeout(0) 里补挂——
     *  宿主点击后会重渲染按钮并重置 className，同步挂会被抹掉。 */
