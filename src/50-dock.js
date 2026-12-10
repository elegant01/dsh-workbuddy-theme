    /** 输入卡上方的快捷条。
     *  zone.session 拿得到 cwd，据此显示工作区名；点击没有任何副作用。
     *  新会话（composerHero）时在右端追加当前宠物，脚踩输入卡边框（CSS 门控显示）。 */
    function makeDock(React) {
      return function WorkBuddyDock(props) {
        const [pet, setPet] = React.useState(null)
        React.useEffect(() => {
          let live = true
          const load = () => {
            petInfo().then((info) => { if (live) setPet(selectedPet(info)) })
          }
          load()
          petListeners.add(load)
          return () => {
            live = false
            petListeners.delete(load)
          }
        }, [])
        const cwd = props && props.session ? props.session.cwd : undefined
        const hasCwd = typeof cwd === 'string' && cwd !== ''
        // 新会话还没有 session（也就没有 cwd），但宠物要能爬到输入卡上，所以这里不整体返回 null。
        if (!hasCwd && pet === null) return null
        const name = hasCwd ? cwd.replace(/[\\/]+$/, '').split(/[\\/]/).pop() : null
        return React.createElement('div', { className: 'dsh-wb-actions' },
          hasCwd ? React.createElement('span', { className: 'dsh-wb-action', title: cwd }, name) : null,
          pet === null ? null : React.createElement('button', {
            type: 'button',
            className: 'dsh-wb-perch',
            title: pet.name + ' · 打开 WorkBuddy 主题设置',
            'aria-label': '打开 WorkBuddy 主题设置',
            style: petFrameStyle(pet, 72),
            onClick: openWorkBuddySettings,
          }),
        )
      }
    }

    /** 完整的一页设置。
     *  label 必须是函数：宿主的 SettingsPanel 用 resolveSlotLabel 取值，
     *  而且 nav 列表只在 locale / slot 变化时重建。 */
