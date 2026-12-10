    /** 输入卡上方的快捷条。
     *  zone.session 拿得到 cwd，据此显示工作区名；点击没有任何副作用。
     *  新会话（composerHero）时在右端追加当前宠物，脚踩输入卡边框（CSS 门控显示）。 */
    function makeDock(React) {
      return function WorkBuddyDock(props) {
        const cwd = props && props.session ? props.session.cwd : undefined
        if (typeof cwd !== 'string' || cwd === '') return null
        const name = cwd.replace(/[\\/]+$/, '').split(/[\\/]/).pop()
        return React.createElement('div', { className: 'dsh-wb-actions' },
          React.createElement('span', { className: 'dsh-wb-action', title: cwd }, name),
        )
      }
    }

    /** 完整的一页设置。
     *  label 必须是函数：宿主的 SettingsPanel 用 resolveSlotLabel 取值，
     *  而且 nav 列表只在 locale / slot 变化时重建。 */
