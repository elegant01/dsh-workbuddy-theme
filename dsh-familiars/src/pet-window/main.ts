// 桌面宠物窗的 Electron 壳：两个独立窗口。
//  - 宠物窗：固定最大尺寸的透明置顶小窗，宠物本体按缩放比例画在右下角；
//    透明余量走点击穿透，所以窗口尺寸永远不变（缩放不再 resize，避免透明窗残影）。
//  - 气泡窗：唯一一个气泡窗口，窄卡堆叠形态——进行中的会话排最上、
//    其余进行中/中断/失败的往下堆，全部结束自动消失；宠物窗全程不 resize。
import { app, BrowserWindow, ipcMain, screen, Menu, session } from 'electron'
import type { Rectangle } from 'electron'
import { spawn } from 'node:child_process'
import * as fs from 'node:fs'
import * as os from 'node:os'
import * as path from 'node:path'

const WIDGET_URL = process.env.DSH_WB_PET_URL || ''
// 0.3.0 宿主的启动令牌从 Connection 挪到了 Token 服务：入口根地址带 ?token=，
// 先用它换一张签名 Cookie 存进本窗口的 session，页面和之后的接口请求才过得了准入。
const BOOT_URL = process.env.DSH_WB_PET_BOOT_URL || ''
const DATA_DIR = path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'workbuddy-theme')
const STATE_FILE = path.join(DATA_DIR, 'pet-window.json')
// 固定窗口：最大宠物 180×195 + 四边 10px 余量 + 20px 动作余量。
const PET_WINDOW = { width: 220, height: 235 }
const BUBBLE_WIDTH = 224
const BUBBLE_MAX_HEIGHT = 900
const SCALE_MIN = 0.75
const SCALE_MAX = 1.5

type PetWindowState = {
  scale?: unknown
  bounds?: Rectangle
}

type InfoCard = {
  title: string
  rows: string[][]
  foot: string
}

type InfoCardPayload = {
  title?: unknown
  rows?: unknown
  foot?: unknown
}

let petWin: BrowserWindow | null = null
let bubbleWin: BrowserWindow | null = null
let chatWin: BrowserWindow | null = null
let bubbleOpen = false
let bubblePendingShow = false
let bubbleHeight = 0
let bubbleHideTimer: ReturnType<typeof setTimeout> | null = null
// 用户点 × 关掉过的会话 id 列表：这些卡片不再出现，直到同一会话重新开跑。
let bubbleDismissedIds: string[] = []
// 番茄钟状态由宠物页维护，菜单只按它换文案并转发 toggle。
let pomodoroRunning = false
// 文字气泡（彩蛋/完成提醒）展示期间，活动同步不要把它收掉。
let bubbleToastUntil = 0
let petScale = 1
let dragOrigin: Rectangle | null = null
let saveTimer: ReturnType<typeof setTimeout> | null = null

function clampScale(value: unknown): number {
  const n = Number(value)
  if (!Number.isFinite(n)) return 1
  return Math.max(SCALE_MIN, Math.min(SCALE_MAX, Math.round(n * 100) / 100))
}

function petPixelHeight(): number {
  return Math.round(130 * petScale)
}

// 窗口形状裁到宠物本体（留 12px 动作余量，跳/挥手/倾斜不被裁）。
// 形状外不绘制、也不收鼠标，透明区天然穿透，不依赖 setIgnoreMouseEvents 的转发。
function updateShape(): void {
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

function loadState(): PetWindowState {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) as PetWindowState } catch { return {} }
}

function saveState(): void {
  if (!petWin || petWin.isDestroyed()) return
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true })
    fs.writeFileSync(STATE_FILE, JSON.stringify({ ...loadState(), bounds: petWin.getBounds(), scale: petScale }), 'utf8')
  } catch { /* 落盘失败下次用默认位置 */ }
}

function scheduleSave(): void {
  if (saveTimer !== null) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => { saveTimer = null; saveState() }, 400)
}

// 位置夹回「现在还在的屏」：拔屏/改排列后别把唯一入口留在看不见的坐标上。
// 按宠物本体而不是整窗算——窗口上部是透明余量，允许探出屏幕顶，
// 否则本体永远差一截够不到屏幕顶边。
function placeWithin(x: number, y: number): { x: number; y: number } {
  const areas = screen.getAllDisplays().map((d) => d.workArea)
  if (areas.length === 0) return { x, y }
  const l = Math.min(...areas.map((a) => a.x))
  const t = Math.min(...areas.map((a) => a.y))
  const r = Math.max(...areas.map((a) => a.x + a.width))
  const b = Math.max(...areas.map((a) => a.y + a.height))
  const petW = Math.round(120 * petScale)
  const petH = Math.round(130 * petScale)
  const offX = PET_WINDOW.width - 10 - petW
  const offY = PET_WINDOW.height - 10 - petH
  let nx = Math.max(l - offX, Math.min(x, r - PET_WINDOW.width + 10))
  let ny = Math.max(t - offY, Math.min(y, b - PET_WINDOW.height + 10))
  const cx = nx + offX + petW / 2
  const cy = ny + offY + petH / 2
  const onSome = areas.some((a) => cx >= a.x && cx < a.x + a.width && cy >= a.y && cy < a.y + a.height)
  if (!onSome) {
    const p = screen.getPrimaryDisplay().workArea
    nx = p.x + p.width - PET_WINDOW.width - 24
    ny = p.y + p.height - PET_WINDOW.height - 24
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

function createPet(): void {
  const state = loadState()
  petScale = clampScale(state.scale)
  const wa = screen.getPrimaryDisplay().workArea
  const saved = state.bounds
  let pos
  if (saved && saved.x != null && saved.y != null) {
    // 旧版窗口贴着宠物本体；换算成新固定窗的右下角，宠物屏幕位置不变。
    const right = saved.x + saved.width
    const bottom = saved.y + saved.height
    pos = placeWithin(right - PET_WINDOW.width, bottom - PET_WINDOW.height)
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
  // Windows 透明异形窗拖动/交互后可能丢置顶；宠物没有任务栏入口，被盖住就等于丢了。
  // 失焦时补挂一次（setAlwaysOnTop 不抢焦点），拖动结束另有补偿。
  petWin.on('blur', () => {
    if (petWin && !petWin.isDestroyed()) petWin.setAlwaysOnTop(true, 'screen-saver')
  })
  updateShape()
  petWin.loadURL(WIDGET_URL)
  petWin.on('move', scheduleSave)
  petWin.on('close', () => {
    saveState()
    if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.close()
    if (chatWin && !chatWin.isDestroyed()) chatWin.close()
  })
  petWin.on('closed', () => { petWin = null })
}

/* ---- 迷你聊天窗：独立小窗，贴宠物左侧；与气泡互不干扰（活动同步管不到它）。 ---- */
const CHAT_WIDTH = 264
const CHAT_HEIGHT = 380

let chatWinMode = 'chat'
function chatUrl(mode: string): string {
  try {
    const url = new URL(WIDGET_URL)
    url.searchParams.set('mode', mode === 'dress' ? 'dress' : 'chat')
    return url.href
  } catch { return WIDGET_URL }
}

function chatBounds(): Rectangle | null {
  if (!petWin || petWin.isDestroyed()) return null
  const pb = petWin.getBounds()
  const wa = screen.getDisplayMatching(pb).workArea
  let x = pb.x - CHAT_WIDTH - 8
  let y = pb.y + pb.height - 10 - petPixelHeight() - 6 - CHAT_HEIGHT
  x = Math.max(wa.x, Math.min(x, wa.x + wa.width - CHAT_WIDTH))
  y = Math.max(wa.y, Math.min(y, wa.y + wa.height - CHAT_HEIGHT))
  return { x: Math.round(x), y: Math.round(y), width: CHAT_WIDTH, height: CHAT_HEIGHT }
}

function positionChat(): void {
  if (!chatWin || chatWin.isDestroyed() || !chatWin.isVisible()) return
  const bounds = chatBounds()
  if (!bounds) return
  const current = chatWin.getBounds()
  if (current.x === bounds.x && current.y === bounds.y) return
  chatWin.setBounds(bounds)
}

function showChat(mode: string): void {
  if (!petWin || petWin.isDestroyed()) return
  const want = mode === 'dress' ? 'dress' : 'chat'
  if (!chatWin || chatWin.isDestroyed()) {
    chatWinMode = want
    chatWin = new BrowserWindow({
      width: CHAT_WIDTH,
      height: CHAT_HEIGHT,
      show: false,
      ...windowPrefs(),
    })
    chatWin.setAlwaysOnTop(true, 'screen-saver')
    chatWin.loadURL(chatUrl(want))
    chatWin.once('ready-to-show', () => {
      if (!chatWin || chatWin.isDestroyed()) return
      positionChat()
      chatWin.showInactive()
    })
    chatWin.on('closed', () => { chatWin = null })
    return
  }
  // 同一个外壳复用：模式不同就整页换载（聊天 ↔ 装扮）。
  if (chatWinMode !== want) {
    chatWinMode = want
    chatWin.loadURL(chatUrl(want))
  }
  positionChat()
  if (!chatWin.isVisible()) chatWin.showInactive()
}

function hideChat(): void {
  if (chatWin && !chatWin.isDestroyed() && chatWin.isVisible()) chatWin.hide()
}

function bubbleUrl(): string {
  try {
    const url = new URL(WIDGET_URL)
    url.searchParams.set('mode', 'bubble')
    return url.href
  } catch { return WIDGET_URL }
}

// 气泡只有一个窗口一种形态：窄卡堆叠（进行中在最上），有进行中的会话才出现。
function createBubble(): void {
  if (bubbleWin && !bubbleWin.isDestroyed()) return
  bubbleWin = new BrowserWindow({
    width: BUBBLE_WIDTH,
    height: 60,
    show: false,
    ...windowPrefs(),
  })
  bubbleWin.setAlwaysOnTop(true, 'screen-saver')
  bubbleWin.loadURL(bubbleUrl())
  bubbleWin.on('closed', () => { bubbleWin = null; bubbleOpen = false })
}

function bubbleBounds(): Rectangle | null {
  if (!petWin || petWin.isDestroyed()) return null
  const pb = petWin.getBounds()
  const petH = petPixelHeight()
  const wa = screen.getDisplayMatching(pb).workArea
  const h = Math.max(36, Math.min(BUBBLE_MAX_HEIGHT, Math.round(bubbleHeight) || 46, wa.height - 12))
  const w = BUBBLE_WIDTH
  let x = pb.x + pb.width - w
  // 宠物在窗口右下角、距边 10px；气泡底边钉在宠物头顶上方 6px（气泡内还有 12px 阴影淡出余量）。
  let y = pb.y + pb.height - 10 - petH - 6 - h
  x = Math.max(wa.x, Math.min(x, wa.x + wa.width - w))
  y = Math.max(wa.y, Math.min(y, wa.y + wa.height - h))
  return { x: Math.round(x), y: Math.round(y), width: w, height: h }
}

function positionBubble(): void {
  if (!bubbleWin || bubbleWin.isDestroyed()) return
  const bounds = bubbleBounds()
  if (!bounds) return
  const current = bubbleWin.getBounds()
  if (current.x === bounds.x && current.y === bounds.y && current.width === bounds.width && current.height === bounds.height) return
  bubbleWin.setBounds(bounds)
}

function showBubble(): void {
  if (!petWin || petWin.isDestroyed()) return
  // 收起动画还没播完就要再弹：掐掉隐藏定时器，让窗口原地回显。
  if (bubbleHideTimer !== null) {
    clearTimeout(bubbleHideTimer)
    bubbleHideTimer = null
  }
  if (!bubbleWin || bubbleWin.isDestroyed()) {
    bubblePendingShow = true
    createBubble()
    return
  }
  bubbleOpen = true
  bubblePendingShow = true
  bubbleWin.webContents.send('wb-pet:cmd', 'refresh', bubbleDismissedIds)
}

function hideBubble(): void {
  bubbleOpen = false
  bubblePendingShow = false
  if (!bubbleWin || bubbleWin.isDestroyed() || !bubbleWin.isVisible()) return
  if (bubbleHideTimer !== null) return
  // 先让渲染页播 160ms 淡出（向宠物方向收），播完再真正隐藏窗口。
  bubbleWin.webContents.send('wb-pet:cmd', 'hide')
  bubbleHideTimer = setTimeout(() => {
    bubbleHideTimer = null
    if (bubbleWin && !bubbleWin.isDestroyed() && bubbleWin.isVisible() && !bubbleOpen) bubbleWin.hide()
  }, 180)
}

// 宠物窗报「没有进行中的会话」时收泡；气泡是纯自动的，没有手动展开态要保护。
function hideActivity(): void {
  hideBubble()
}

function closeAll(): void {
  hideBubble()
  if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.close()
  if (chatWin && !chatWin.isDestroyed()) chatWin.close()
  if (petWin && !petWin.isDestroyed()) petWin.close()
}

// 缩放只改宠物本体（CSS 尺寸），窗口尺寸不变，拖动/位置也不动。
function applyScale(value: unknown): void {
  if (!petWin || petWin.isDestroyed()) return
  const next = clampScale(value)
  if (next === petScale) return
  petScale = next
  updateShape()
  scheduleSave()
  petWin.webContents.send('wb-pet:cmd', 'scaled', petScale)
  if (bubbleOpen) positionBubble()
}

ipcMain.on('wb-pet:init', (event) => { event.returnValue = { scale: petScale } })
ipcMain.on('wb-pet:scale', (event, value: unknown) => { applyScale(value) })
ipcMain.on('wb-pet:toggle-bubble', () => { showBubble() })
ipcMain.on('wb-pet:close-bubble', () => { hideBubble() })

/* 彩蛋文字气泡：复用气泡窗口，渲染页收到 'toast' 命令后画纯文本卡并 4 秒自收。
   气泡窗还没创建时先记下内容，等渲染页 wb-pet:ready 报到后补发，避免命令丢失。 */
let pendingToastText: string | null = null
ipcMain.on('wb-pet:toast', (event, text: unknown) => {
  if (!petWin || petWin.isDestroyed()) return
  const value = String(text ?? '').trim().slice(0, 32)
  if (value === '') return
  pendingToastText = value
  // 气泡页 3.8s 后自收，这里留出淡出余量，期间活动同步不要抢先收窗。
  bubbleToastUntil = Date.now() + 4600
  if (bubbleWin && !bubbleWin.isDestroyed()) {
    const pending = pendingToastText
    pendingToastText = null
    showBubble()
    bubbleWin.webContents.send('wb-pet:cmd', 'toast', pending)
    return
  }
  showBubble()
})
ipcMain.on('wb-pet:ready', () => {
  // 气泡页每次加载先同步「哪些会话被用户关过」，避免旧卡片短暂闪回。
  if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.webContents.send('wb-pet:cmd', 'dismissed', bubbleDismissedIds)
  if (pendingInfoCard !== null && bubbleWin && !bubbleWin.isDestroyed()) {
    const info = pendingInfoCard
    pendingInfoCard = null
    bubbleOpen = true
    bubbleWin.webContents.send('wb-pet:cmd', 'info', info)
  }
  if (pendingToastText === null) return
  if (!bubbleWin || bubbleWin.isDestroyed()) return
  const pending = pendingToastText
  pendingToastText = null
  bubbleOpen = true
  bubbleToastUntil = Date.now() + 4600
  bubbleWin.webContents.send('wb-pet:cmd', 'toast', pending)
})

/* 信息卡（双击会话卡 / 宠物详情）：复用气泡窗画一张多行卡片，渲染页 9 秒自收。
   与文字气泡同一条「防被活动同步收掉」通道，只是内容更宽。 */
let pendingInfoCard: InfoCard | null = null
ipcMain.on('wb-pet:info', (event, payload: InfoCardPayload) => {
  if (!petWin || petWin.isDestroyed()) return
  const title = String(payload?.title ?? '').trim().slice(0, 24)
  const rows = Array.isArray(payload?.rows)
    ? payload.rows.slice(0, 8).map((row) => [
      String(Array.isArray(row) ? row[0] ?? '' : '').slice(0, 12),
      String(Array.isArray(row) ? row[1] ?? '' : '').slice(0, 48),
    ])
    : []
  const foot = String(payload?.foot ?? '').trim().slice(0, 48)
  if (title === '' || rows.length === 0) return
  const value = { title, rows, foot }
  // 信息卡 9 秒后自收，期间活动同步不要抢先收窗。
  bubbleToastUntil = Date.now() + 9800
  if (bubbleWin && !bubbleWin.isDestroyed()) {
    showBubble()
    bubbleWin.webContents.send('wb-pet:cmd', 'info', value)
    return
  }
  pendingInfoCard = value
  showBubble()
})

// 气泡页量出真实高度再报过来；首次先摆位再显示，避免先显示一个空窗。
// 气泡不抢焦点（showInactive），失焦也不收——它是贴着宠物的常驻提示。
ipcMain.on('wb-pet:bubble-size', (event, height: unknown) => {
  const h = Math.round(Number(height) || 0)
  if (h > 0) bubbleHeight = h
  if (!bubbleWin || bubbleWin.isDestroyed()) return
  if (bubblePendingShow) {
    bubblePendingShow = false
    bubbleOpen = true
    positionBubble()
    bubbleWin.showInactive()
  } else if (bubbleOpen) {
    positionBubble()
  }
})

ipcMain.on('wb-pet:activity-show', () => { showBubble() })
ipcMain.on('wb-pet:activity-hide', () => { hideActivity() })

// 用户点 × 关掉的会话 id 记在这里：这些卡片不再把气泡顶出来；
// 同一会话重新开跑（status 回到 running）时算新进展，照常显示。
function visibleSignature(signature: string): string {
  if (signature === '' || bubbleDismissedIds.length === 0) return signature
  const dismissed = new Set(bubbleDismissedIds)
  return signature.split('|').filter((part) => {
    const cut = part.lastIndexOf(':')
    if (cut <= 0) return true
    const id = part.slice(0, cut)
    const status = part.slice(cut + 1)
    return !(dismissed.has(id) && status !== 'running')
  }).join('|')
}

// 宠物页每轮把「当前该显示的会话签名」报上来，由主进程统一裁决：
//  - 过滤掉用户关过的卡片后为空：没有值得弹的内容，收泡；
//  - 还有内容（新会话开跑 / 关过的会话重新开跑）：显示气泡。
ipcMain.on('wb-pet:activity-visibility', (event, signature: unknown) => {
  const sig = visibleSignature(typeof signature === 'string' ? signature : '')
  const toastShowing = Date.now() < bubbleToastUntil
  if (sig === '') {
    if (toastShowing) return
    hideActivity()
    return
  }
  if (toastShowing) return
  showBubble()
})

// 气泡页单条 ×：把这张卡的会话 id 并进关闭列表（之前关过的继续记住），直到它重新开跑。
// 窗口先不收：页面会立刻重绘剩下的卡；全关光时页面自己会收泡。
ipcMain.on('wb-pet:dismiss-bubble', (event, ids: unknown) => {
  if (!Array.isArray(ids)) return
  const next = new Set(bubbleDismissedIds)
  for (const id of ids) if (typeof id === 'string' && id !== '') next.add(id)
  bubbleDismissedIds = [...next].slice(-32)
})

ipcMain.on('wb-pet:menu', (event, payload) => {
  if (!petWin || petWin.isDestroyed()) return
  const sendPet = (cmd: string): void => { if (petWin && !petWin.isDestroyed()) petWin.webContents.send('wb-pet:cmd', cmd) }
  const template = [
    { label: '每日签到', click: () => sendPet('signin') },
    { label: '喂食', click: () => sendPet('feed') },
    { label: pomodoroRunning ? '取消番茄钟' : '番茄专注（25 分钟）', click: () => sendPet('pomodoro') },
    { label: '和宠物聊聊 / 玩游戏', click: () => showChat('chat') },
    { label: '装扮', click: () => showChat('dress') },
    { label: '宠物详情', click: () => sendPet('detail') },
    { label: '换下一只宠物', click: () => sendPet('next-skin') },
    { type: 'separator' },
    { label: '刷新会话', click: () => { if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.webContents.send('wb-pet:cmd', 'refresh') } },
    { type: 'separator' },
    { label: '重新加载', click: () => { if (petWin && !petWin.isDestroyed()) petWin.reload(); if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.webContents.reload() } },
    { label: '关闭宠物窗', click: () => closeAll() },
  ]
  const payloadRecord = payload !== null && typeof payload === 'object' ? payload as { balance?: unknown; provider?: unknown } : {}
  if (payloadRecord.balance === true) {
    template.splice(8, 0, { label: payloadRecord.provider === 'deepseek-account' ? '查询账号余额' : '查询官方余额', click: () => sendPet('balance') })
  }
  Menu.buildFromTemplate(template).popup({
    window: petWin,
    callback: () => { if (petWin && !petWin.isDestroyed()) petWin.webContents.send('wb-pet:cmd', 'menu-closed') },
  })
})

ipcMain.on('wb-pet:drag-begin', () => {
  if (!petWin || petWin.isDestroyed()) return
  dragOrigin = petWin.getBounds()
  positionBubble()
  positionChat()
})
ipcMain.on('wb-pet:drag-by', (event, dx: number, dy: number) => {
  if (!petWin || petWin.isDestroyed() || dragOrigin === null) return
  const p = placeWithin(dragOrigin.x + Math.round(dx), dragOrigin.y + Math.round(dy))
  petWin.setPosition(p.x, p.y)
  positionBubble()
  positionChat()
})
ipcMain.on('wb-pet:chat-close', () => { hideChat() })
// 装扮面板换完装：宠物页重新拉养成状态并刷新配饰层。
ipcMain.on('wb-pet:dress-changed', () => { if (petWin && !petWin.isDestroyed()) petWin.webContents.send('wb-pet:cmd', 'dress-changed') })
// 聊天窗点播动作：动作名只放行动作名格式，具体有没有这档由宠物页按当前宠物裁决。
ipcMain.on('wb-pet:act', (event, name: unknown) => {
  if (typeof name !== 'string' || !/^[a-z-]{1,24}$/.test(name)) return
  if (petWin && !petWin.isDestroyed()) petWin.webContents.send('wb-pet:cmd', 'play-action', name)
})
ipcMain.on('wb-pet:drag-end', () => {
  dragOrigin = null
  // 拖动是置顶丢失的高发路径，拖完立刻补回。
  if (petWin && !petWin.isDestroyed()) petWin.setAlwaysOnTop(true, 'screen-saver')
})
ipcMain.on('wb-pet:pomodoro-state', (event, running: unknown) => { pomodoroRunning = running === true })
ipcMain.on('wb-pet:quit', () => { closeAll() })
ipcMain.on('wb-pet:reload', () => { if (petWin && !petWin.isDestroyed()) petWin.reload() })

// 点气泡里的会话后，DSH 主窗可能被别的应用盖住：从宠物进程请求把主窗带到前台。
// Electron 无法直接操作别的进程窗口，用 WScript.Shell.AppActivate（按标题匹配）。
function focusDshWindow(): void {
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

// 宿主重启后靠这份 PID 锁找到滞留的旧宠物进程并清掉（见 index.js killStalePetWindow）。
/* 入口地址带一次性启动令牌：GET 根地址会 303 到干净地址并下发签名 Cookie。
   session.fetch 与窗口共用同一份 Cookie 存储，取完直接丢掉响应体。超时兜底，
   令牌失效/旧宿主没有这个地址时也照常拉起窗口（页面自己会显示未授权）。 */
async function mintAuthCookie(): Promise<void> {
  if (BOOT_URL === '') return
  try {
    const response = await session.defaultSession.fetch(BOOT_URL, { cache: 'no-store' })
    try { await response.arrayBuffer() } catch { /* 响应体读不出来也不影响 Cookie 落盘 */ }
  } catch { /* 换不到 Cookie 时退回裸页面 */ }
}

app.whenReady().then(async () => {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true })
    fs.writeFileSync(path.join(DATA_DIR, 'pet-window.pid'), String(process.pid), 'utf8')
  } catch { /* 写不了锁文件就退回旧行为 */ }
  let mintSettled = BOOT_URL === ''
  let minting: Promise<void> | null = null
  if (BOOT_URL !== '') {
    minting = mintAuthCookie().finally(() => { mintSettled = true })
    await Promise.race([
      minting,
      new Promise<void>((resolve) => { setTimeout(resolve, 6000) }),
    ])
  }
  createPet()
  // 换 Cookie 拖过了兜底超时：窗口先起来但页面还是 401，换好后再刷一次。
  if (!mintSettled && minting !== null) {
    void minting.then(() => {
      if (petWin !== null && !petWin.isDestroyed()) petWin.reload()
    })
  }
})
app.on('window-all-closed', () => app.quit())
