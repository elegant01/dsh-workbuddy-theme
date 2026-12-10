
    /** 宠物立牌：挂 conversation.input.dock（与 theme 的 cwd 名片同槽位各挂各的）。
     *  CSS §32 把它 absolute 摆到新会话输入卡右上角（hero 门控显示），
     *  点击打开 Familiars 设置分区；对话页 hero 卸载时随槽位一起消失。 */
    function makePerch(React) {
      return function WorkBuddyPerch() {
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
        if (pet === null) return null
        /* 立牌是 absolute 定位，锚点是 .dsh-wb-actions（position:relative）；
           拆分后与 theme 的 cwd 名片各挂各的容器，这层包装必须自己带。 */
        return React.createElement('div', { className: 'dsh-wb-actions' },
          React.createElement('button', {
            type: 'button',
            className: 'dsh-wb-perch',
            title: pet.name + ' · 打开 Familiars 设置',
            'aria-label': '打开 Familiars 设置',
            style: petFrameStyle(pet, 72),
            onClick: openFamiliarsSettings,
          }),
        )
      }
    }
