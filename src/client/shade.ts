/** 输入区上方渐变蒙层。
     *
     *  已改为纯 CSS 实现：见 02-css-structure.js 第 30 节。
     *  宿主自己把 composerSeat 放在 position:sticky / bottom:0 / z-index:9，
     *  满宽且始终贴着输入卡；回到底部按钮是否出现则由宿主 root 上的
     *  data-chat-following-tail 精确表达。于是渐变层直接挂在 composerSeat 的
     *  ::before 上，靠 :has() 读这个属性切换显隐即可 —— 不需要 scroll 监听、
     *  MutationObserver、ResizeObserver、getBoundingClientRect 或 rAF。
     *
     *  这里只留一个动作：清掉旧版遗留在 body 上的 fixed 节点。旧版包曾把
     *  .dsh-wb-shade 挂到 body，热重载后不会自动消失，会与新 CSS 叠成两层。
     *
     *  不再做跨窗口立牌淡化：用户已经确认红框不是独立窗口造成，而是遮罩
     *  与输入卡之间的缝隙；那个 bridge 只增加常驻 observer/轮询/fetch，
     *  没有解决实际问题，已从热路径移除。 */
    export function installScrollShade() {
      const clear = () => {
        for (const stray of document.querySelectorAll('.dsh-wb-shade')) stray.remove()
      }
      clear()
      return clear
    }

