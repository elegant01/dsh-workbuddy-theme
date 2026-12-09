// 桌面宠物窗的 Electron 壳：两个独立窗口。
//  - 宠物窗：固定最大尺寸的透明置顶小窗，宠物本体按缩放比例画在右下角；
//    透明余量走点击穿透，所以窗口尺寸永远不变（缩放不再 resize，避免透明窗残影）。
//  - 气泡窗：展开时才创建，独立窗口按会话内容调整高度；宠物窗全程不 resize。
const { app, BrowserWindow, ipcMain, screen, Menu } = require('electron')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const WIDGET_URL = process.env.DSH_WB_PET_URL || ''
const DATA_DIR = path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'workbuddy-theme')
const STATE_FILE = path.join(DATA_DIR, 'pet-window.json')
// 固定窗口：最大宠物 180×195 + 四边 10px 余量 + 20px 动作余量。
const PET_WINDOW = { width: 220, height: 235 }
const BUBBLE_WIDTH = 356
const BUBBLE_MIN_HEIGHT = 96
const BUBBLE_MAX_HEIGHT = 900
const SCALE_MIN = 0.75
const SCALE_MAX = 1.5
const SCALE_STEPS = [0.75, 1, 1.25, 1.5]
const SCALE_LABELS = { 0.75: '小', 1: '标准', 1.25: '大', 1.5: '特大' }

let petWin = null
let bubbleWin = null
let bubbleOpen = false
let bubblePendingShow = false
let bubbleHeight = 0
let activityWin = null
let activityOpen = false
let activityPendingShow = false
let activityHeight = 0
let petScale = 1
let dragOrigin = null
let saveTimer = null

function clampScale(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return 1
  return Math.max(SCALE_MIN, Math.min(SCALE_MAX, Math.round(n * 100) / 100))
}

function petPixelHeight() {
  return Math.round(130 * petScale)
}

// 窗口形状裁到宠物本体（留 12px 动作余量，跳/挥手/倾斜不被裁）。
// 形状外不绘制、也不收鼠标，透明区天然穿透，不依赖 setIgnoreMouseEvents 的转发。
function updateShape() {
  if (!petWin || petWin.isDestroyed()) return
  const w = Math.round(120 * petScale)
  const h = Math.round(130 * petScale)
  const pad = 12
  const left = Math.max(0, PET_WINDOW.width - 10 - w - pad)
  const top = Math.max(0, PET_WINDOW.height - 10 - h - pad)
  const right = Math.min(PET_WINDOW.width, PET_WINDOW.width - 10 + pad)
  const bottom = Math.min(PET_WINDOW.height, PET_WINDOW.height - 10 + pad)
  petWin.setShape([{ x: left, y: top, width: right - left, height: bottom - top }])
}

function loadState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) } catch { return {} }
}

function saveState() {
  if (!petWin || petWin.isDestroyed()) return
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true })
    fs.writeFileSync(STATE_FILE, JSON.stringify({ bounds: petWin.getBounds(), scale: petScale }), 'utf8')
  } catch { /* 落盘失败下次用默认位置 */ }
}

function scheduleSave() {
  if (saveTimer !== null) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => { saveTimer = null; saveState() }, 400)
}

// 位置夹回「现在还在的屏」：拔屏/改排列后别把唯一入口留在看不见的坐标上。
function placeWithin(x, y, w, h) {
  const areas = screen.getAllDisplays().map((d) => d.workArea)
  if (areas.length === 0) return { x, y }
  const l = Math.min(...areas.map((a) => a.x))
  const t = Math.min(...areas.map((a) => a.y))
  const r = Math.max(...areas.map((a) => a.x + a.width))
  const b = Math.max(...areas.map((a) => a.y + a.height))
  let nx = Math.max(l, Math.min(x, r - w))
  let ny = Math.max(t, Math.min(y, b - h))
  const cx = nx + w / 2
  const cy = ny + h / 2
  const onSome = areas.some((a) => cx >= a.x && cx < a.x + a.width && cy >= a.y && cy < a.y + a.height)
  if (!onSome) {
    const p = screen.getPrimaryDisplay().workArea
    nx = p.x + p.width - w - 24
    ny = p.y + p.height - h - 24
  }
  return { x: Math.round(nx), y: Math.round(ny) }
}

function windowPrefs() {
  return {
    frame: false,
    transparent: true,
    hasShadow: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  }
}

function createPet() {
  const state = loadState()
  petScale = clampScale(state.scale)
  const wa = screen.getPrimaryDisplay().workArea
  const saved = state.bounds
  let pos
  if (saved && saved.x != null && saved.y != null) {
    // 旧版窗口贴着宠物本体；换算成新固定窗的右下角，宠物屏幕位置不变。
    const right = saved.x + saved.width
    const bottom = saved.y + saved.height
    pos = placeWithin(right - PET_WINDOW.width, bottom - PET_WINDOW.height, PET_WINDOW.width, PET_WINDOW.height)
  } else {
    pos = { x: wa.x + wa.width - PET_WINDOW.width - 24, y: wa.y + wa.height - PET_WINDOW.height - 24 }
  }
  petWin = new BrowserWindow({
    width: PET_WINDOW.width,
    height: PET_WINDOW.height,
    x: pos.x,
    y: pos.y,
    ...windowPrefs(),
  })
  petWin.setAlwaysOnTop(true, 'screen-saver')
  updateShape()
  petWin.loadURL(WIDGET_URL)
  petWin.on('move', scheduleSave)
  petWin.on('close', () => { saveState(); if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.close(); if (activityWin && !activityWin.isDestroyed()) activityWin.close() })
  petWin.on('closed', () => { petWin = null })
}

function bubbleUrl() {
  try {
    const url = new URL(WIDGET_URL)
    url.searchParams.set('mode', 'bubble')
    return url.href
  } catch { return WIDGET_URL }
}

function activityUrl() {
  try {
    const url = new URL(WIDGET_URL)
    url.searchParams.set('mode', 'activity')
    return url.href
  } catch { return WIDGET_URL }
}

// 任务活动气泡：宠物头顶一条短卡片，有进行中的会话才出现；独立窗口，宠物窗不 resize。
function createActivityWindow() {
  if (activityWin && !activityWin.isDestroyed()) return
  activityWin = new BrowserWindow({
    width: 224,
    height: 60,
    show: false,
    ...windowPrefs(),
  })
  activityWin.setAlwaysOnTop(true, 'screen-saver')
  activityWin.loadURL(activityUrl())
  activityWin.on('closed', () => { activityWin = null; activityOpen = false })
}

function activityBounds() {
  if (!petWin || petWin.isDestroyed()) return null
  const pb = petWin.getBounds()
  const petH = petPixelHeight()
  const wa = screen.getDisplayMatching(pb).workArea
  const h = Math.max(36, Math.min(140, Math.round(activityHeight) || 52))
  const w = 224
  let x = pb.x + pb.width - w
  // 优先放在宠物头顶；上方放不下就翻到窗口下方。
  let y = pb.y + pb.height - 10 - petH - 12 - h
  if (y < wa.y) y = pb.y + pb.height - 6
  x = Math.max(wa.x, Math.min(x, wa.x + wa.width - w))
  y = Math.max(wa.y, Math.min(y, wa.y + wa.height - h))
  return { x: Math.round(x), y: Math.round(y), width: w, height: h }
}

function positionActivity() {
  if (!activityWin || activityWin.isDestroyed()) return
  const bounds = activityBounds()
  if (!bounds) return
  const current = activityWin.getBounds()
  if (current.x === bounds.x && current.y === bounds.y && current.width === bounds.width && current.height === bounds.height) return
  activityWin.setBounds(bounds)
}

function showActivity() {
  if (!petWin || petWin.isDestroyed()) return
  if (!activityWin || activityWin.isDestroyed()) {
    activityPendingShow = true
    createActivityWindow()
    return
  }
  activityPendingShow = true
  activityWin.webContents.send('wb-pet:cmd', 'refresh')
}

function hideActivity() {
  activityOpen = false
  activityPendingShow = false
  if (activityWin && !activityWin.isDestroyed() && activityWin.isVisible()) activityWin.hide()
}

function createBubble() {
  if (bubbleWin && !bubbleWin.isDestroyed()) return
  bubbleWin = new BrowserWindow({
    width: BUBBLE_WIDTH,
    height: BUBBLE_MIN_HEIGHT,
    show: false,
    ...windowPrefs(),
  })
  bubbleWin.setAlwaysOnTop(true, 'screen-saver')
  bubbleWin.loadURL(bubbleUrl())
  bubbleWin.on('blur', () => { if (bubbleOpen) hideBubble() })
  bubbleWin.on('closed', () => { bubbleWin = null; bubbleOpen = false })
}

function bubbleBounds() {
  if (!petWin || petWin.isDestroyed()) return null
  const pb = petWin.getBounds()
  const petH = petPixelHeight()
  const wa = screen.getDisplayMatching(pb).workArea
  const h = Math.max(BUBBLE_MIN_HEIGHT, Math.min(BUBBLE_MAX_HEIGHT, Math.round(bubbleHeight) || BUBBLE_MIN_HEIGHT, wa.height - 12))
  const w = BUBBLE_WIDTH
  let x = pb.x + pb.width - w
  // 宠物在窗口右下角、距边 10px；气泡底边在宠物头顶上方 14px。
  let y = pb.y + pb.height - 10 - petH - 14 - h
  x = Math.max(wa.x, Math.min(x, wa.x + wa.width - w))
  y = Math.max(wa.y, Math.min(y, wa.y + wa.height - h))
  return { x: Math.round(x), y: Math.round(y), width: w, height: h }
}

function positionBubble() {
  if (!bubbleWin || bubbleWin.isDestroyed()) return
  const bounds = bubbleBounds()
  if (!bounds) return
  const current = bubbleWin.getBounds()
  if (current.x === bounds.x && current.y === bounds.y && current.width === bounds.width && current.height === bounds.height) return
  bubbleWin.setBounds(bounds)
}

function showBubble() {
  if (!petWin || petWin.isDestroyed()) return
  hideActivity()
  if (!bubbleWin || bubbleWin.isDestroyed()) {
    bubblePendingShow = true
    createBubble()
    return
  }
  bubbleOpen = true
  bubblePendingShow = true
  bubbleWin.webContents.send('wb-pet:cmd', 'refresh')
}

function hideBubble() {
  bubbleOpen = false
  bubblePendingShow = false
  if (bubbleWin && !bubbleWin.isDestroyed() && bubbleWin.isVisible()) bubbleWin.hide()
}

function toggleBubble() {
  if (bubbleOpen) hideBubble()
  else showBubble()
}

function closeAll() {
  hideBubble()
  hideActivity()
  if (activityWin && !activityWin.isDestroyed()) activityWin.close()
  if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.close()
  if (petWin && !petWin.isDestroyed()) petWin.close()
}

// 缩放只改宠物本体（CSS 尺寸），窗口尺寸不变，拖动/位置也不动。
function applyScale(value) {
  if (!petWin || petWin.isDestroyed()) return
  const next = clampScale(value)
  if (next === petScale) return
  petScale = next
  updateShape()
  scheduleSave()
  petWin.webContents.send('wb-pet:cmd', 'scaled', petScale)
  if (bubbleOpen) positionBubble()
  if (activityOpen) positionActivity()
}

ipcMain.on('wb-pet:init', (event) => { event.returnValue = { scale: petScale } })
ipcMain.on('wb-pet:scale', (event, value) => { applyScale(value) })
ipcMain.on('wb-pet:toggle-bubble', () => { toggleBubble() })
ipcMain.on('wb-pet:close-bubble', () => { hideBubble() })

// 气泡页量出真实高度再报过来；首次先摆位再显示，避免先显示一个空窗。
ipcMain.on('wb-pet:bubble-size', (event, height) => {
  const h = Math.round(Number(height) || 0)
  if (h > 0) bubbleHeight = h
  if (!bubbleWin || bubbleWin.isDestroyed()) return
  if (bubblePendingShow) {
    bubblePendingShow = false
    bubbleOpen = true
    positionBubble()
    bubbleWin.show()
  } else if (bubbleOpen) {
    positionBubble()
  }
})

ipcMain.on('wb-pet:activity-show', () => { showActivity() })
ipcMain.on('wb-pet:activity-hide', () => { hideActivity() })
ipcMain.on('wb-pet:activity-size', (event, height) => {
  const h = Math.round(Number(height) || 0)
  if (h > 0) activityHeight = h
  if (!activityWin || activityWin.isDestroyed()) return
  if (activityPendingShow) {
    activityPendingShow = false
    activityOpen = true
    positionActivity()
    activityWin.showInactive()
  } else if (activityOpen) {
    positionActivity()
  }
})

ipcMain.on('wb-pet:menu', (event, payload) => {
  if (!petWin || petWin.isDestroyed()) return
  const current = clampScale(payload?.scale ?? petScale)
  const hasSessions = (payload?.sessions | 0) > 0
  const template = [
    hasSessions
      ? { label: bubbleOpen ? '收起会话' : '查看会话', click: () => toggleBubble() }
      : { label: '暂无会话', enabled: false },
    { label: '刷新会话', click: () => { if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.webContents.send('wb-pet:cmd', 'refresh') } },
    { type: 'separator' },
    {
      label: '宠物大小',
      submenu: SCALE_STEPS.map((s) => ({
        label: SCALE_LABELS[s],
        type: 'radio',
        checked: Math.abs(current - s) < 0.001,
        click: () => { applyScale(s) },
      })),
    },
    { type: 'separator' },
    { label: '重新加载', click: () => { if (petWin && !petWin.isDestroyed()) petWin.reload(); if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.webContents.reload() } },
    { label: '关闭宠物窗', click: () => closeAll() },
  ]
  Menu.buildFromTemplate(template).popup({
    window: petWin,
    callback: () => { if (petWin && !petWin.isDestroyed()) petWin.webContents.send('wb-pet:cmd', 'menu-closed') },
  })
})

ipcMain.on('wb-pet:drag-begin', () => {
  if (!petWin || petWin.isDestroyed()) return
  dragOrigin = petWin.getBounds()
  if (bubbleOpen) hideBubble()
  hideActivity()
})
ipcMain.on('wb-pet:drag-by', (event, dx, dy) => {
  if (!petWin || petWin.isDestroyed() || dragOrigin === null) return
  const p = placeWithin(dragOrigin.x + Math.round(dx), dragOrigin.y + Math.round(dy), dragOrigin.width, dragOrigin.height)
  petWin.setPosition(p.x, p.y)
})
ipcMain.on('wb-pet:drag-end', () => { dragOrigin = null })
ipcMain.on('wb-pet:quit', () => { closeAll() })
ipcMain.on('wb-pet:reload', () => { if (petWin && !petWin.isDestroyed()) petWin.reload() })

// 点气泡里的会话后，DSH 主窗可能被别的应用盖住：从宠物进程请求把主窗带到前台。
// Electron 无法直接操作别的进程窗口，用 WScript.Shell.AppActivate（按标题匹配）。
function focusDshWindow() {
  if (process.platform !== 'win32') return
  try {
    const script = path.join(__dirname, 'focus-dsh.ps1')
    if (!fs.existsSync(script)) return
    const child = spawn('powershell', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-File', script], { stdio: 'ignore', windowsHide: true })
    child.on('error', () => { /* 没有 PowerShell 就只切会话 */ })
  } catch { /* 忽略 */ }
}
ipcMain.on('wb-pet:focus-main', () => { focusDshWindow() })

const DEBUG_PORT = Number(process.env.DSH_WB_PET_DEBUG) || 0
if (DEBUG_PORT > 1024 && DEBUG_PORT < 65536) app.commandLine.appendSwitch('remote-debugging-port', String(DEBUG_PORT))

app.whenReady().then(createPet)
app.on('window-all-closed', () => app.quit())
