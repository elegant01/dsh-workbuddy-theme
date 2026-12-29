    /* ---------------- 应用导航坞 ----------------
     * 宿主已有全局面板、固定入口与页面切换；这里只把面板列重排成左轨，
     * 并补充入口排序。不要在导航项上另写页面或 fiber 操作回调。 */
    const NAV_DOCK_KEY = 'dsh-workbuddy-theme:nav-dock'
    const NAV_DOCK_MODE_KEY = 'dsh-workbuddy-theme:nav-dock-mode'
    const NAV_DOCK_ORDER_KEY = 'dsh-workbuddy-theme:nav-dock-order'
    const NAV_DOCK_LIGHT_KEY = 'dsh-workbuddy-theme:nav-dock-light'

    function navDockEnabled() {
      try { return localStorage.getItem(NAV_DOCK_KEY) !== '0' } catch { return true }
    }

    function navDockMode() {
      try { return localStorage.getItem(NAV_DOCK_MODE_KEY) === 'full' ? 'full' : 'mini' } catch { return 'mini' }
    }

    function writeNavDock(on) {
      try {
        if (on) localStorage.removeItem(NAV_DOCK_KEY)
        else localStorage.setItem(NAV_DOCK_KEY, '0')
      } catch { /* 隐私模式写不了，忽略 */ }
      applyNavDockGate()
    }

    function writeNavDockMode(mode) {
      try {
        if (mode === 'full') localStorage.setItem(NAV_DOCK_MODE_KEY, 'full')
        else localStorage.removeItem(NAV_DOCK_MODE_KEY)
      } catch { /* 隐私模式写不了，忽略 */ }
      applyNavDockGate()
    }

    function navDockLightEnabled() {
      try { return localStorage.getItem(NAV_DOCK_LIGHT_KEY) === '1' } catch { return false }
    }

    function writeNavDockLight(on) {
      try {
        if (on) localStorage.setItem(NAV_DOCK_LIGHT_KEY, '1')
        else localStorage.removeItem(NAV_DOCK_LIGHT_KEY)
      } catch { /* 隐私模式写不了，忽略 */ }
      applyNavDockLightGate()
    }

    function applyNavDockGate() {
      const on = isEnabled() && navDockEnabled()
      document.documentElement.setAttribute('data-dsh-wb-nav', on ? 'on' : 'off')
      document.documentElement.setAttribute('data-dsh-wb-nav-mode', navDockMode())
      document.documentElement.setAttribute('data-dsh-wb-nav-light', on && navDockLightEnabled() ? 'on' : 'off')
      notifyGate()
    }

    function applyNavDockLightGate() {
      const on = isEnabled() && navDockEnabled() && navDockLightEnabled()
      document.documentElement.setAttribute('data-dsh-wb-nav-light', on ? 'on' : 'off')
      notifyGate()
    }

    function readNavDockOrder() {
      try {
        const value = JSON.parse(localStorage.getItem(NAV_DOCK_ORDER_KEY) || '[]')
        if (!Array.isArray(value)) return []
        return value.filter((id, index) => typeof id === 'string' && /^[\w.-]{1,80}$/.test(id) && value.indexOf(id) === index).slice(0, 40)
      } catch { return [] }
    }

    function writeNavDockOrder(ids) {
      try {
        if (ids.length === 0) localStorage.removeItem(NAV_DOCK_ORDER_KEY)
        else localStorage.setItem(NAV_DOCK_ORDER_KEY, JSON.stringify(ids))
      } catch { /* 隐私模式写不了，忽略 */ }
    }

    function navDockPanelId(entry) {
      let fiber = null
      for (const key of Object.getOwnPropertyNames(entry)) {
        if (key.startsWith('__reactFiber$')) { fiber = entry[key]; break }
      }
      let node = fiber
      for (let depth = 0; node !== null && depth < 6; depth += 1) {
        const props = node.memoizedProps
        if (props !== null && typeof props === 'object' && typeof props.id === 'string'
          && typeof props.selectPanel === 'function') return props.id
        node = node.return
      }
      return ''
    }

    function installNavDock() {
      let draggedId = ''
      let observer = null
      let resizeObserver = null
      let tip = null
      let tipRow = null
      let pendingTipRow = null
      let tipTimer = null
      const frameLayouts = new Map()

      function entriesOf(list) {
        return [...list.querySelectorAll(':scope > .wtg9ga_panelEntry')]
          .map((element) => ({ element, id: navDockPanelId(element) }))
          .filter((entry) => entry.id !== '')
      }

      function orderedIds(list) {
        return entriesOf(list).sort((a, b) => {
          const delta = Number(getComputedStyle(a.element).order) - Number(getComputedStyle(b.element).order)
          return delta
        }).map((entry) => entry.id)
      }

      function navDockTipLabel(row) {
        const root = row.closest('.wtg9ga_root')
        if (!isEnabled() || !navDockEnabled() || navDockMode() !== 'mini' || root === null
          || root.classList.contains('wtg9ga_collapsed') || root.getAttribute('role') === 'dialog') return ''
        return row.getAttribute('aria-label') || ''
      }

      function hideTip() {
        if (tipTimer !== null) clearTimeout(tipTimer)
        tipTimer = null
        pendingTipRow = null
        tipRow = null
        tip?.remove()
        tip = null
      }

      function showTip(row) {
        tipTimer = null
        pendingTipRow = null
        const label = navDockTipLabel(row)
        if (label === '' || !row.isConnected) return
        hideTip()
        tipRow = row
        // 复用宿主 Tooltip 泡泡，黑底白字与原生菜单提示一致。
        tip = document.createElement('div')
        tip.className = 'eHXGia_bubble'
        tip.setAttribute('data-portal', '')
        tip.setAttribute('role', 'tooltip')
        tip.textContent = label
        document.body.appendChild(tip)
        const anchor = row.getBoundingClientRect()
        const width = tip.offsetWidth
        const height = tip.offsetHeight
        const left = Math.max(12, Math.min(anchor.right + 8, window.innerWidth - width - 12))
        const top = Math.max(12, Math.min(anchor.top + (anchor.height - height) / 2, window.innerHeight - height - 12))
        tip.style.left = Math.round(left) + 'px'
        tip.style.top = Math.round(top) + 'px'
      }

      function scheduleTip(row) {
        if (navDockTipLabel(row) === '') return
        hideTip()
        pendingTipRow = row
        tipTimer = setTimeout(() => showTip(row), 500)
      }

      function onTipOver(event) {
        const row = event.target.closest('.wtg9ga_panelRow')
        if (row === null || (event.relatedTarget instanceof Node && row.contains(event.relatedTarget))) return
        scheduleTip(row)
      }

      function onTipOut(event) {
        const row = event.target.closest('.wtg9ga_panelRow')
        if (row === null || (event.relatedTarget instanceof Node && row.contains(event.relatedTarget))) return
        if (row === tipRow || row === pendingTipRow) hideTip()
      }

      function syncFrameLayout(root, split) {
        const frame = root.closest('.mP3x-q_frame')
        if (frame === null) return false
        const current = frame.style.gridTemplateColumns
        const previous = frameLayouts.get(frame)
        const source = previous !== undefined && current === previous.applied ? previous.source : current
        const match = source.match(/^(\d+(?:\.\d+)?)px\s+(.+)$/)
        const handle = frame.querySelector(':scope > .mP3x-q_handle[data-side="sidebar"]')
        if (!split || match === null) {
          if (previous !== undefined && current === previous.applied) frame.style.gridTemplateColumns = previous.source
          frameLayouts.delete(frame)
          handle?.style.removeProperty('transform')
          return false
        }
        const rail = navDockMode() === 'full' ? 136 : 52
        const applied = (Number(match[1]) + rail) + 'px ' + match[2]
        frameLayouts.set(frame, { source, applied })
        if (current !== applied) frame.style.gridTemplateColumns = applied
        if (handle !== null && handle.style.transform !== 'translateX(var(--wb-nav-rail))') {
          handle.style.transform = 'translateX(var(--wb-nav-rail))'
        }
        return true
      }

      function syncRootWidth(root, split) {
        if (!split) {
          root.style.removeProperty('--wb-nav-panel-w')
          resizeObserver?.unobserve(root)
          return
        }
        const hostWidth = root.style.width
        if (/^\d+(?:\.\d+)?px$/.test(hostWidth) && root.style.getPropertyValue('--wb-nav-panel-w') !== hostWidth) {
          root.style.setProperty('--wb-nav-panel-w', hostWidth)
        }
        resizeObserver?.observe(root)
      }

      function sync() {
        const on = isEnabled() && navDockEnabled()
        const saved = readNavDockOrder()
        if ((!on || navDockMode() !== 'mini') || (tipRow !== null && !tipRow.isConnected)) hideTip()
        for (const root of document.querySelectorAll('.wtg9ga_root')) {
          const eligible = on && !root.classList.contains('wtg9ga_collapsed') && root.getAttribute('role') !== 'dialog'
          const split = syncFrameLayout(root, eligible)
          syncRootWidth(root, split)
          for (const list of root.querySelectorAll(':scope .wtg9ga_panelList')) {
            list.removeAttribute('title')
            const entries = entriesOf(list)
            for (let index = 0; index < entries.length; index += 1) {
              const { element, id } = entries[index]
              element.draggable = split
              element.dataset.dshWbPanelId = split ? id : ''
              if (split && saved.includes(id)) element.style.order = String(saved.indexOf(id) + 1)
              else element.style.removeProperty('order')
              element.querySelector('.wtg9ga_panelRow')?.removeAttribute('title')
            }
            const more = list.querySelector(':scope > .wtg9ga_moreAnchor')
            if (more !== null) {
              if (split) more.style.order = '10000'
              else more.style.removeProperty('order')
              more.querySelector('.wtg9ga_panelRow')?.removeAttribute('title')
            }
          }
        }
      }

      function move(list, id, targetId) {
        const ids = orderedIds(list)
        const from = ids.indexOf(id)
        const to = ids.indexOf(targetId)
        if (from < 0 || to < 0 || from === to) return
        const [moved] = ids.splice(from, 1)
        ids.splice(to, 0, moved)
        writeNavDockOrder(ids)
        sync()
      }

      function onDragStart(event) {
        hideTip()
        const entry = event.target.closest('.wtg9ga_panelEntry[draggable="true"]')
        if (entry === null) return
        draggedId = navDockPanelId(entry)
        if (draggedId === '') return
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', draggedId)
      }

      function onDragOver(event) {
        const entry = event.target.closest('.wtg9ga_panelEntry[draggable="true"]')
        if (entry === null || draggedId === '') return
        event.preventDefault()
        entry.classList.add('is-drag-over')
      }

      function onDragLeave(event) {
        event.target.closest('.wtg9ga_panelEntry')?.classList.remove('is-drag-over')
      }

      function onDrop(event) {
        const entry = event.target.closest('.wtg9ga_panelEntry[draggable="true"]')
        if (entry === null || draggedId === '') return
        event.preventDefault()
        const list = entry.closest('.wtg9ga_panelList')
        move(list, draggedId, navDockPanelId(entry))
        draggedId = ''
        for (const el of document.querySelectorAll('.wtg9ga_panelEntry.is-drag-over')) el.classList.remove('is-drag-over')
      }

      function onKeyDown(event) {
        if (!event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return
        const button = event.target.closest('.wtg9ga_panelRow')
        const entry = button?.closest('.wtg9ga_panelEntry[draggable="true"]')
        if (entry === null || entry === undefined) return
        const list = entry.closest('.wtg9ga_panelList')
        const ids = orderedIds(list)
        const id = navDockPanelId(entry)
        const index = ids.indexOf(id)
        const target = event.key === 'ArrowUp' ? index - 1 : index + 1
        if (index < 0 || target < 0 || target >= ids.length) return
        event.preventDefault()
        move(list, id, ids[target])
        list.querySelector('[data-dsh-wb-panel-id="' + id + '"] .wtg9ga_panelRow')?.focus()
      }

      resizeObserver = new ResizeObserver((records) => {
        for (const record of records) {
          const root = record.target
          const eligible = isEnabled() && navDockEnabled() && !root.classList.contains('wtg9ga_collapsed') && root.getAttribute('role') !== 'dialog'
          const split = syncFrameLayout(root, eligible)
          syncRootWidth(root, split)
        }
      })
      observer = new MutationObserver((records) => {
        const relevant = records.some((record) => {
          if (record.attributeName === 'style') {
            return record.target instanceof Element && record.target.matches('.mP3x-q_frame, .mP3x-q_handle[data-side="sidebar"], .wtg9ga_root')
          }
          if (record.target instanceof Element && record.target.closest('.wtg9ga_root') !== null) return true
          return [...record.addedNodes].some((node) => node instanceof Element
            && (node.matches('.wtg9ga_root') || node.querySelector('.wtg9ga_root') !== null))
        })
        if (relevant) sync()
      })
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'role', 'aria-label', 'style'] })
      gateListeners.add(sync)
      document.addEventListener('dragstart', onDragStart)
      document.addEventListener('dragover', onDragOver)
      document.addEventListener('dragleave', onDragLeave)
      document.addEventListener('drop', onDrop)
      document.addEventListener('keydown', onKeyDown)
      document.addEventListener('pointerover', onTipOver)
      document.addEventListener('pointerout', onTipOut)
      document.addEventListener('focusin', onTipOver)
      document.addEventListener('focusout', onTipOut)
      document.addEventListener('pointerdown', hideTip)
      document.addEventListener('scroll', hideTip, true)
      window.addEventListener('resize', hideTip)
      window.addEventListener('blur', hideTip)
      sync()

      return () => {
        observer.disconnect()
        resizeObserver.disconnect()
        hideTip()
        document.documentElement.removeAttribute('data-dsh-wb-nav')
        document.documentElement.removeAttribute('data-dsh-wb-nav-mode')
        gateListeners.delete(sync)
        document.removeEventListener('dragstart', onDragStart)
        document.removeEventListener('dragover', onDragOver)
        document.removeEventListener('dragleave', onDragLeave)
        document.removeEventListener('drop', onDrop)
        document.removeEventListener('keydown', onKeyDown)
        document.removeEventListener('pointerover', onTipOver)
        document.removeEventListener('pointerout', onTipOut)
        document.removeEventListener('focusin', onTipOver)
        document.removeEventListener('focusout', onTipOut)
        document.removeEventListener('pointerdown', hideTip)
        document.removeEventListener('scroll', hideTip, true)
        window.removeEventListener('resize', hideTip)
        window.removeEventListener('blur', hideTip)
        for (const [frame, layout] of frameLayouts) {
          if (frame.style.gridTemplateColumns === layout.applied) frame.style.gridTemplateColumns = layout.source
          frame.querySelector(':scope > .mP3x-q_handle[data-side="sidebar"]')?.style.removeProperty('transform')
        }
        frameLayouts.clear()
        for (const root of document.querySelectorAll('.wtg9ga_root')) {
          root.style.removeProperty('--wb-nav-panel-w')
          for (const entry of root.querySelectorAll('.wtg9ga_panelEntry')) {
            entry.draggable = false
            entry.style.removeProperty('order')
            delete entry.dataset.dshWbPanelId
            entry.querySelector('.wtg9ga_panelRow')?.removeAttribute('title')
          }
          for (const list of root.querySelectorAll('.wtg9ga_panelList')) list.removeAttribute('title')
          for (const more of root.querySelectorAll('.wtg9ga_moreAnchor')) {
            more.style.removeProperty('order')
            more.querySelector('.wtg9ga_panelRow')?.removeAttribute('title')
          }
        }
      }
    }

    function installNavDockLight() {
      const surfaces = new Map()
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      const lightColors = ['214,234,255', '232,224,255', '220,245,237', '255,255,255']
      const resizeObserver = new ResizeObserver((records) => {
        for (const record of records) surfaces.get(record.target)?.resize()
      })

      function createSurface(list) {
        const layer = document.createElement('div')
        layer.className = 'dsh-wb-nav-light-layer'
        layer.setAttribute('aria-hidden', 'true')
        const canvas = document.createElement('canvas')
        canvas.className = 'dsh-wb-nav-light-canvas'
        layer.appendChild(canvas)
        list.prepend(layer)
        const context = canvas.getContext('2d')
        const particles = []
        const points = []
        const glow = { x: 0, y: 0, targetX: 0, targetY: 0, life: 0 }
        let frame = 0
        let width = 0
        let height = 0
        let lastTime = 0
        let inside = false

        function clear() {
          inside = false
          particles.length = 0
          points.length = 0
          glow.life = 0
          if (frame) cancelAnimationFrame(frame)
          frame = 0
          context.clearRect(0, 0, width, height)
          layer.style.setProperty('--wb-nav-light-alpha', '0')
          for (const row of list.querySelectorAll('.wtg9ga_panelRow')) row.style.setProperty('--wb-nav-icon-light', '0')
        }

        function resize() {
          const rect = list.getBoundingClientRect()
          const ratio = Math.min(window.devicePixelRatio || 1, 2)
          width = rect.width
          height = rect.height
          canvas.width = Math.max(1, Math.round(width * ratio))
          canvas.height = Math.max(1, Math.round(height * ratio))
          context.setTransform(ratio, 0, 0, ratio, 0, 0)
          clear()
        }

        function requestFrame() {
          if (!frame && !reducedMotion.matches && surfaces.get(list) !== undefined) frame = requestAnimationFrame(draw)
        }

        function spawnDust(x, y, dx, dy, amount) {
          for (let index = 0; index < amount; index += 1) {
            particles.push({
              x: x + (Math.random() - .5) * 6 - dx * .12,
              y: y + (Math.random() - .5) * 9 - dy * .12,
              vx: -dx * .035 + (Math.random() - .5) * .42,
              vy: -dy * .035 + (Math.random() - .5) * .42,
              life: .65 + Math.random() * .35,
              size: .35 + Math.random() * .85,
              color: lightColors[Math.floor(Math.random() * lightColors.length)],
              glint: Math.random() > .82,
            })
          }
          if (particles.length > 140) particles.splice(0, particles.length - 140)
        }

        function addPoint(x, y, amount) {
          if (reducedMotion.matches || width <= 0) return
          const time = performance.now()
          const previous = points[points.length - 1]
          const dx = previous ? x - previous.x : 0
          const dy = previous ? y - previous.y : 0
          const distance = Math.hypot(dx, dy)
          if (previous && distance < .7 && amount === 0) {
            glow.targetX = x
            glow.targetY = y
            return
          }
          if (glow.life === 0) {
            glow.x = x
            glow.y = y
          }
          points.push({ x, y, born: time, speed: distance, hue: 205 + Math.sin(time / 530) * 65 })
          if (points.length > 44) points.splice(0, points.length - 44)
          glow.targetX = x
          glow.targetY = y
          glow.life = 1
          if (amount > 0) spawnDust(x, y, dx, dy, amount)
          requestFrame()
        }

        function syncSurface() {
          const alpha = Math.min(1, glow.life)
          layer.style.setProperty('--wb-nav-light-x', glow.x + 'px')
          layer.style.setProperty('--wb-nav-light-y', glow.y + 'px')
          layer.style.setProperty('--wb-nav-light-alpha', String(alpha))
          const listRect = list.getBoundingClientRect()
          for (const row of list.querySelectorAll('.wtg9ga_panelRow')) {
            const rect = row.getBoundingClientRect()
            const x = rect.left - listRect.left + rect.width / 2
            const y = rect.top - listRect.top + rect.height / 2
            const intensity = Math.max(0, 1 - Math.hypot(x - glow.x, y - glow.y) / 64) * alpha
            row.style.setProperty('--wb-nav-icon-light', (intensity * .8).toFixed(3))
          }
        }

        function drawGlow(delta) {
          glow.x += (glow.targetX - glow.x) * Math.min(1, .22 * delta)
          glow.y += (glow.targetY - glow.y) * Math.min(1, .22 * delta)
          if (!inside) glow.life = Math.max(0, glow.life - .018 * delta)
          if (glow.life > 0) {
            const alpha = Math.min(1, glow.life)
            const radius = Math.max(38, width * .95)
            const gradient = context.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, radius)
            gradient.addColorStop(0, `rgba(255,255,255,${alpha * .46})`)
            gradient.addColorStop(.2, `rgba(214,234,255,${alpha * .17})`)
            gradient.addColorStop(.5, `rgba(232,224,255,${alpha * .09})`)
            gradient.addColorStop(.78, `rgba(220,245,237,${alpha * .04})`)
            gradient.addColorStop(1, 'rgba(220,245,237,0)')
            context.fillStyle = gradient
            context.fillRect(0, 0, width, height)
            const floorAlpha = Math.max(0, 1 - Math.abs(glow.y - height) / 90) * alpha
            if (floorAlpha > 0) {
              context.save()
              context.translate(glow.x, height - 2)
              context.scale(1, .24)
              const floor = context.createRadialGradient(0, 0, 0, 0, 0, 42)
              floor.addColorStop(0, `rgba(232,240,255,${floorAlpha * .28})`)
              floor.addColorStop(.48, `rgba(237,231,255,${floorAlpha * .1})`)
              floor.addColorStop(1, 'rgba(220,245,237,0)')
              context.fillStyle = floor
              context.fillRect(-42, -42, 84, 84)
              context.restore()
            }
          }
          syncSurface()
        }

        function drawTrail(time) {
          for (let index = points.length - 1; index >= 0; index -= 1) {
            if (time - points[index].born > 760) points.splice(index, 1)
          }
          if (points.length < 2) return
          const passes = [{ width: 22, alpha: .05, blur: 18 }, { width: 8, alpha: .13, blur: 10 }, { width: 1.6, alpha: .68, blur: 5 }]
          context.lineCap = 'round'
          context.lineJoin = 'round'
          for (const pass of passes) {
            for (let index = 1; index < points.length; index += 1) {
              const point = points[index]
              const previous = points[index - 1]
              const age = Math.max(0, (time - point.born) / 760)
              const alpha = Math.pow(1 - age, 2)
              if (alpha <= 0) continue
              context.beginPath()
              context.strokeStyle = `hsla(${point.hue},52%,91%,${alpha * pass.alpha})`
              context.lineWidth = pass.width * (.82 + Math.min(1, point.speed / 24) * .18)
              context.shadowColor = `hsla(${point.hue},58%,87%,${alpha * .25})`
              context.shadowBlur = pass.blur
              context.moveTo(previous.x, previous.y)
              context.lineTo(point.x, point.y)
              context.stroke()
            }
          }
          context.shadowBlur = 0
        }

        function drawDust(delta) {
          for (let index = particles.length - 1; index >= 0; index -= 1) {
            const particle = particles[index]
            const drag = Math.pow(.965, delta)
            particle.vx *= drag
            particle.vy *= drag
            particle.x += particle.vx * delta
            particle.y += particle.vy * delta
            particle.life -= .015 * delta
            if (particle.life <= 0) {
              particles.splice(index, 1)
              continue
            }
            const alpha = Math.min(1, particle.life) * .58
            context.beginPath()
            context.fillStyle = `rgba(${particle.color},${alpha})`
            context.shadowColor = `rgba(${particle.color},${alpha * .45})`
            context.shadowBlur = 6
            context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
            context.fill()
            if (particle.glint) {
              context.strokeStyle = `rgba(${particle.color},${alpha * .38})`
              context.lineWidth = .55
              context.beginPath()
              context.moveTo(particle.x - 2.5, particle.y)
              context.lineTo(particle.x + 2.5, particle.y)
              context.moveTo(particle.x, particle.y - 2.5)
              context.lineTo(particle.x, particle.y + 2.5)
              context.stroke()
            }
          }
          context.shadowBlur = 0
        }

        function draw(time) {
          const delta = Math.min(2, (time - lastTime) / 16.67 || 1)
          lastTime = time
          context.clearRect(0, 0, width, height)
          drawGlow(delta)
          drawTrail(time)
          drawDust(delta)
          if (particles.length || points.length || glow.life > .01) frame = requestAnimationFrame(draw)
          else {
            frame = 0
            context.clearRect(0, 0, width, height)
            clear()
          }
        }

        function pointFromEvent(event, amount) {
          inside = true
          const rect = list.getBoundingClientRect()
          addPoint(event.clientX - rect.left, event.clientY - rect.top, amount)
        }

        function onEnter(event) { pointFromEvent(event, 8) }
        function onMove(event) { pointFromEvent(event, 3) }
        function onDown(event) { pointFromEvent(event, 14) }
        function onLeave() {
          inside = false
          for (const point of points.slice(-10)) spawnDust(point.x, point.y, 0, 0, 2)
          glow.life = Math.min(glow.life, .8)
          requestFrame()
        }
        function onScroll() { layer.style.transform = `translateY(${list.scrollTop}px)` }

        list.addEventListener('pointerenter', onEnter)
        list.addEventListener('pointermove', onMove)
        list.addEventListener('pointerdown', onDown)
        list.addEventListener('pointerleave', onLeave)
        list.addEventListener('scroll', onScroll, { passive: true })
        resizeObserver.observe(list)
        resize()

        return {
          resize,
          clear,
          destroy() {
            clear()
            resizeObserver.unobserve(list)
            list.removeEventListener('pointerenter', onEnter)
            list.removeEventListener('pointermove', onMove)
            list.removeEventListener('pointerdown', onDown)
            list.removeEventListener('pointerleave', onLeave)
            list.removeEventListener('scroll', onScroll)
            layer.remove()
            for (const row of list.querySelectorAll('.wtg9ga_panelRow')) row.style.removeProperty('--wb-nav-icon-light')
          },
        }
      }

      function eligible(list) {
        const root = list.closest('.wtg9ga_root')
        return isEnabled() && navDockEnabled() && navDockLightEnabled() && root !== null
          && !root.classList.contains('wtg9ga_collapsed') && root.getAttribute('role') !== 'dialog'
      }

      function sync() {
        const current = new Set()
        for (const list of document.querySelectorAll('.wtg9ga_root .wtg9ga_panelList')) {
          if (!eligible(list)) continue
          current.add(list)
          if (!surfaces.has(list)) surfaces.set(list, createSurface(list))
        }
        for (const [list, surface] of surfaces) {
          if (current.has(list) && list.isConnected) continue
          surface.destroy()
          surfaces.delete(list)
        }
      }

      function onMotionChange() {
        for (const surface of surfaces.values()) surface.clear()
      }

      const observer = new MutationObserver((records) => {
        const relevant = records.some((record) => {
          if (record.target instanceof Element && record.target.closest('.wtg9ga_root') !== null) return true
          return [...record.addedNodes, ...record.removedNodes].some((node) => node instanceof Element
            && (node.matches('.wtg9ga_root, .wtg9ga_panelList') || node.querySelector('.wtg9ga_root, .wtg9ga_panelList') !== null))
        })
        if (relevant) sync()
      })
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'role'] })
      gateListeners.add(sync)
      reducedMotion.addEventListener('change', onMotionChange)
      sync()

      return () => {
        observer.disconnect()
        resizeObserver.disconnect()
        gateListeners.delete(sync)
        reducedMotion.removeEventListener('change', onMotionChange)
        for (const surface of surfaces.values()) surface.destroy()
        surfaces.clear()
        document.documentElement.removeAttribute('data-dsh-wb-nav-light')
      }
    }
