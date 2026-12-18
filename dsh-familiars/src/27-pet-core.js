
    /** 宠物联动：素材来自 Codex 原生目录 ~/.codex/pets，宿主端负责列目录、
     *  客户端按名字展示并按本机记录选中。
     *  贴图是 8 列 × 9/11 行的精灵表，静态预览取第 0 帧（idle 第一格）。 */
    const PET_API = '/dsh-familiars/pet/state'
    const PET_SWITCH_KEY = 'dsh-workbuddy-theme:pet'
    const PET_ID_KEY = 'dsh-workbuddy-theme:pet-id'
    // 立牌常驻：关=只在新会话 hero 显示（现状），开=所有对话页输入卡右上角都显示。
    const PERCH_ALWAYS_KEY = 'dsh-familiars:perch-always'
    // 桌面宠物窗的独立形象；没单独选过时留空，跟随「宠物联动」那只。
    const DESKPET_ID_KEY = 'dsh-workbuddy-theme:deskpet-pet-id'
    let petRequest = null
    const petListeners = new Set()
    function petInfo() {
      if (petRequest === null) {
        petRequest = jsonOrNull(PET_API).then((info) => {
          if (info !== null && Array.isArray(info.pets) && info.pets.length > 0) return info
          // 宿主刚启动时接口可能还没挂上，失败不缓存，下次挂载再试一次。
          petRequest = null
          return null
        })
      }
      return petRequest
    }
    /** 换宠物或目录变动后清缓存并通知所有已挂载的浮宠与设置行重新取值。 */
    function refreshPets() {
      petRequest = null
      for (const fn of petListeners) {
        try { fn() } catch { /* 单个订阅方出错不影响其他 */ }
      }
    }
    function petEnabled() {
      try { return localStorage.getItem(PET_SWITCH_KEY) !== '0' } catch { return true }
    }
    function writePetEnabled(on) {
      try { localStorage.setItem(PET_SWITCH_KEY, on ? '1' : '0') } catch { /* 隐私模式写不了，忽略 */ }
      applyPetGate()
    }
    function applyPetGate() {
      document.documentElement.setAttribute('data-dsh-wb-pet', petsEnabled() && petEnabled() ? 'on' : 'off')
    }
    /** 立牌常驻开关：默认关（只在新会话显示）；开时按属性放宽 CSS 门控。 */
    function perchAlwaysEnabled() {
      try { return localStorage.getItem(PERCH_ALWAYS_KEY) === '1' } catch { return false }
    }
    function writePerchAlways(on) {
      try {
        if (on) localStorage.setItem(PERCH_ALWAYS_KEY, '1')
        else localStorage.removeItem(PERCH_ALWAYS_KEY)
      } catch { /* 隐私模式写不了，忽略 */ }
      applyPerchAlwaysGate()
    }
    function applyPerchAlwaysGate() {
      document.documentElement.setAttribute('data-dsh-wb-perch-always', perchAlwaysEnabled() ? 'on' : 'off')
    }

    function petById(info, id) {
      if (!info || !Array.isArray(info.pets)) return null
      const pet = typeof id === 'string' ? info.pets.find((item) => item.id === id) : null
      if (!pet || typeof pet.url !== 'string' || pet.url === '') return null
      const out = {
        id: pet.id,
        name: pet.name || pet.id,
        url: pet.url,
        version: Number(pet.version) || 1,
      }
      // v3 动作包：帧规格与动作表一并透传给立牌/桌宠窗渲染层。
      if (out.version >= 3 && pet.frame && typeof pet.actions === 'object' && pet.actions !== null) {
        out.frame = pet.frame
        out.cols = Number(pet.cols) || 8
        out.fps = Number(pet.fps) || 12
        out.actions = pet.actions
      }
      return out
    }
    function selectedPet(info) {
      if (!info || !Array.isArray(info.pets) || info.pets.length === 0) return null
      let id = null
      try { id = localStorage.getItem(PET_ID_KEY) } catch { id = null }
      return petById(info, id) || petById(info, info.pets[0].id)
    }
    /** 桌宠专用形象：单独记一个 id；没单独选过就跟随「宠物联动」那只。 */
    function deskPetId() {
      try { return localStorage.getItem(DESKPET_ID_KEY) || '' } catch { return '' }
    }
    function writeDeskPetId(id) {
      try { localStorage.setItem(DESKPET_ID_KEY, id) } catch { /* 隐私模式写不了，忽略 */ }
    }
    function deskSelectedPet(info) {
      const id = deskPetId()
      if (id !== '') {
        const pet = petById(info, id)
        if (pet !== null) return pet
      }
      return selectedPet(info)
    }
    /** v3 动作文件的完整地址；动作缺失时回退 idle，再缺退回 null（调用方判空）。 */
    function petActionUrl(pet, name) {
      if (!pet || pet.version < 3 || !pet.actions) return null
      const action = pet.actions[name] || pet.actions.idle
      if (!action || typeof action.file !== 'string') return null
      return pet.url + '/' + action.file
    }
    function petFrameStyle(pet, width) {
      // v3 动作包：静态预览取 idle 表首帧，帧是横格，高宽比按清单帧规格算。
      // 高度必须一起改：容器（立牌 78px / 缩略图 33px）是按 Codex 192:208 写死的，
      // 帧高宽比不同又不盖高度时，底部会露出下一行帧的顶部（角色上身）。
      if (pet && pet.version >= 3 && pet.frame && pet.actions && pet.actions.idle) {
        const idle = petActionUrl(pet, 'idle')
        if (idle === null) return {}
        const cols = pet.cols || 8
        const idleRows = Math.ceil((pet.actions.idle.frames || cols) / cols)
        const cell = width * pet.frame.h / pet.frame.w
        return {
          height: cell.toFixed(2) + 'px',
          backgroundImage: 'url("' + idle + '")',
          backgroundSize: (width * cols) + 'px ' + (cell * idleRows) + 'px',
          backgroundPosition: '0 0',
        }
      }
      const rows = pet.version >= 2 ? 11 : 9
      const cell = width * 208 / 192
      return {
        backgroundImage: 'url("' + pet.url + '")',
        backgroundSize: (width * 8) + 'px ' + (cell * rows) + 'px',
        backgroundPosition: '0 0',
      }
    }

    /** v3 立牌跳跃：hop 表跨多行，CSS 单行 steps 走不了，用 83ms 间隔步进
     *  36 帧（3 秒）后还原 idle 首帧。播放中重进直接忽略，避免叠定时器。 */
    function hopV3Perch(perch, pet) {
      if (!pet || pet.version < 3 || !pet.frame || !pet.actions) return false
      const hop = pet.actions.hop
      if (!hop) return false
      if (perch.dataset.v3hop === '1') return true
      perch.dataset.v3hop = '1'
      const width = 72
      const cols = pet.cols || 8
      const cellH = width * pet.frame.h / pet.frame.w
      const frames = Math.min(hop.frames, 36)
      const idleUrl = petActionUrl(pet, 'idle')
      const idleRows = Math.ceil(pet.actions.idle.frames / cols)
      perch.style.backgroundImage = 'url("' + petActionUrl(pet, 'hop') + '")'
      perch.style.backgroundSize = (width * cols) + 'px ' + (cellH * Math.ceil(hop.frames / cols)) + 'px'
      let i = 0
      const timer = setInterval(() => {
        if (i >= frames || !document.contains(perch)) {
          clearInterval(timer)
          if (document.contains(perch)) {
            delete perch.dataset.v3hop
            perch.style.backgroundImage = 'url("' + idleUrl + '")'
            perch.style.backgroundSize = (width * cols) + 'px ' + (cellH * idleRows) + 'px'
            perch.style.backgroundPosition = '0 0'
          }
          return
        }
        perch.style.backgroundPosition = (-(i % cols) * width) + 'px ' + (-Math.floor(i / cols) * cellH) + 'px'
        i += 1
      }, 83)
      return true
    }

    /** 宠物点击：打开设置弹窗并切到「Buddy 陪伴精灵」分区。
     *  宿主没有把设置开关暴露成服务（只有 settings.launcher 的 owner prop），
     *  所以走用户同款路径：侧栏底部账号菜单 →「设置」→ 本插件导航行。
     *  没装账号入口时，设置壳会自己渲染一个 aria-haspopup="dialog" 的按钮。
     *  弹窗已打开时只切分区，不再重复点入口。 */
    const FAMILIARS_SECTION_LABELS = ['Buddy 陪伴精灵', 'Familiars']
    const SETTINGS_MENU_LABELS = ['设置', 'Settings', '設定', 'Configuración', 'Paramètres', 'Einstellungen', 'Настройки', 'Configurações']

    function findSettingsPanel() {
      return document.querySelector('[data-shortcut-modal="settings"]')
    }

    function selectFamiliarsSection(panel) {
      for (const row of panel.querySelectorAll('nav button')) {
        const raw = row.textContent + ' ' + (row.getAttribute('aria-label') || '') + ' ' + (row.getAttribute('title') || '')
        const text = raw.replace(/\s+/g, ' ').trim()
        /* 设置分组的注册名已经改成「Buddy 陪伴精灵」，旧版判断还写死 Familiars，
           点立牌打开设置后会停在默认分组，找不到自己那一页。两个名字都认。 */
        if (!FAMILIARS_SECTION_LABELS.some((label) => text.includes(label)) && !text.includes('陪伴精灵')) continue
        row.scrollIntoView({ block: 'nearest' })
        row.click()
        return true
      }
      return false
    }

    /** 账号菜单里的「设置」项；菜单项可能带快捷键后缀，按前缀匹配各语言文案。 */
    function findSettingsMenuEntry(scope) {
      for (const item of (scope ?? document).querySelectorAll('[role="menuitem"]')) {
        const text = item.textContent.trim()
        if (SETTINGS_MENU_LABELS.some((label) => text.startsWith(label))) return item
      }
      return null
    }

    function findSettingsTrigger() {
      const sidebar = document.querySelector('.wtg9ga_root')
      const scope = sidebar ?? document
      let dialog = null
      for (const button of scope.querySelectorAll('button[aria-haspopup="dialog"][aria-expanded="false"]')) {
        dialog = button
      }
      if (dialog !== null) return { mode: 'dialog', element: dialog }
      // 默认组成是账号菜单：设置入口在侧栏 foot 最末，取最后一个菜单触发器。
      let menu = null
      for (const button of scope.querySelectorAll('button[aria-haspopup="menu"][aria-expanded]')) {
        menu = button
      }
      return menu === null ? null : { mode: 'menu', element: menu }
    }

    /** 等设置弹窗挂出后切到本分区；React 提交发生在点击后，轮询若干帧。
     *  弹窗壳先挂出、右侧导航按钮晚一帧时也要继续等，不能看到壳就停。 */
    function waitForSettingsPanel() {
      let tries = 0
      const tick = () => {
        const panel = findSettingsPanel()
        if (panel !== null && selectFamiliarsSection(panel)) return
        if (++tries < 30) setTimeout(tick, 16)
      }
      setTimeout(tick, 16)
    }

    function openFamiliarsSettings() {
      const open = findSettingsPanel()
      if (open !== null) {
        if (selectFamiliarsSection(open)) return
        waitForSettingsPanel()
        return
      }
      const trigger = findSettingsTrigger()
      if (trigger === null) return
      trigger.element.click()
      if (trigger.mode === 'dialog') {
        waitForSettingsPanel()
        return
      }
      let tries = 0
      const clickSettingsEntry = () => {
        const entry = findSettingsMenuEntry()
        if (entry !== null) {
          entry.click()
          waitForSettingsPanel()
          return
        }
        if (++tries < 30) setTimeout(clickSettingsEntry, 16)
      }
      setTimeout(clickSettingsEntry, 16)
    }

    /** 发送消息时让浮宠蹦一下：点击委托到发送钮（GRgSLq_primary），
     *  图集宠物给 .dsh-wb-perch 加 is-hop 类播第 5 行跳跃帧（animationend 自摘）；
     *  v3 动作包走 hopV3Perch 的 JS 步进。新会话首屏之后 perch 会随 hero 卸载，届时空转。 */
    function installPetHooks() {
      const onClick = (event) => {
        const target = event.target instanceof Element ? event.target : null
        if (target === null || target.closest('[class*="GRgSLq_primary"]') === null) return
        if (!petEnabled()) return
        const perch = document.querySelector('.dsh-wb-perch')
        if (perch === null) return
        // v3 动作包走 JS 步进；图集宠物维持 CSS is-hop。
        petInfo().then((info) => {
          const pet = selectedPet(info)
          if (pet !== null && pet.version >= 3 && hopV3Perch(perch, pet)) return
          cssHop(perch)
        }).catch(() => cssHop(perch))
      }
      const cssHop = (perch) => {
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
