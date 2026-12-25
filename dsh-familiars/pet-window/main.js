"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var import_electron = require("electron");
var import_node_child_process = require("node:child_process");
var fs = __toESM(require("node:fs"), 1);
var os = __toESM(require("node:os"), 1);
var path = __toESM(require("node:path"), 1);
const WIDGET_URL = process.env.DSH_WB_PET_URL || "";
const BOOT_URL = process.env.DSH_WB_PET_BOOT_URL || "";
const DATA_DIR = path.join(process.env.DSH_HOME || path.join(os.homedir(), ".dsh"), "workbuddy-theme");
const STATE_FILE = path.join(DATA_DIR, "pet-window.json");
const PET_WINDOW = { width: 220, height: 235 };
const BUBBLE_WIDTH = 224;
const BUBBLE_MAX_HEIGHT = 900;
const SCALE_MIN = 0.75;
const SCALE_MAX = 1.5;
let petWin = null;
let bubbleWin = null;
let chatWin = null;
let bubbleOpen = false;
let bubblePendingShow = false;
let bubbleHeight = 0;
let bubbleHideTimer = null;
let bubbleDismissedIds = [];
let pomodoroRunning = false;
let bubbleToastUntil = 0;
let petScale = 1;
let dragOrigin = null;
let saveTimer = null;
function clampScale(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 1;
  return Math.max(SCALE_MIN, Math.min(SCALE_MAX, Math.round(n * 100) / 100));
}
function petPixelHeight() {
  return Math.round(130 * petScale);
}
function updateShape() {
  if (!petWin || petWin.isDestroyed()) return;
  const w = Math.round(120 * petScale);
  const h = Math.round(130 * petScale);
  const pad = 12;
  const left = Math.max(0, PET_WINDOW.width - 10 - w - pad);
  const top = Math.max(0, PET_WINDOW.height - 10 - h - pad);
  const right = Math.min(PET_WINDOW.width, PET_WINDOW.width - 10 + pad);
  const bottom = Math.min(PET_WINDOW.height, PET_WINDOW.height - 10 + pad);
  petWin.setShape([{ x: left, y: top, width: right - left, height: bottom - top }]);
}
function loadState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
  } catch {
    return {};
  }
}
function saveState() {
  if (!petWin || petWin.isDestroyed()) return;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STATE_FILE, JSON.stringify({ ...loadState(), bounds: petWin.getBounds(), scale: petScale }), "utf8");
  } catch {
  }
}
function scheduleSave() {
  if (saveTimer !== null) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    saveState();
  }, 400);
}
function placeWithin(x, y) {
  const areas = import_electron.screen.getAllDisplays().map((d) => d.workArea);
  if (areas.length === 0) return { x, y };
  const l = Math.min(...areas.map((a) => a.x));
  const t = Math.min(...areas.map((a) => a.y));
  const r = Math.max(...areas.map((a) => a.x + a.width));
  const b = Math.max(...areas.map((a) => a.y + a.height));
  const petW = Math.round(120 * petScale);
  const petH = Math.round(130 * petScale);
  const offX = PET_WINDOW.width - 10 - petW;
  const offY = PET_WINDOW.height - 10 - petH;
  let nx = Math.max(l - offX, Math.min(x, r - PET_WINDOW.width + 10));
  let ny = Math.max(t - offY, Math.min(y, b - PET_WINDOW.height + 10));
  const cx = nx + offX + petW / 2;
  const cy = ny + offY + petH / 2;
  const onSome = areas.some((a) => cx >= a.x && cx < a.x + a.width && cy >= a.y && cy < a.y + a.height);
  if (!onSome) {
    const p = import_electron.screen.getPrimaryDisplay().workArea;
    nx = p.x + p.width - PET_WINDOW.width - 24;
    ny = p.y + p.height - PET_WINDOW.height - 24;
  }
  return { x: Math.round(nx), y: Math.round(ny) };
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
    backgroundColor: "#00000000",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  };
}
function createPet() {
  const state = loadState();
  petScale = clampScale(state.scale);
  const wa = import_electron.screen.getPrimaryDisplay().workArea;
  const saved = state.bounds;
  let pos;
  if (saved && saved.x != null && saved.y != null) {
    const right = saved.x + saved.width;
    const bottom = saved.y + saved.height;
    pos = placeWithin(right - PET_WINDOW.width, bottom - PET_WINDOW.height);
  } else {
    pos = { x: wa.x + wa.width - PET_WINDOW.width - 24, y: wa.y + wa.height - PET_WINDOW.height - 24 };
  }
  petWin = new import_electron.BrowserWindow({
    width: PET_WINDOW.width,
    height: PET_WINDOW.height,
    x: pos.x,
    y: pos.y,
    ...windowPrefs()
  });
  petWin.setAlwaysOnTop(true, "screen-saver");
  petWin.on("blur", () => {
    if (petWin && !petWin.isDestroyed()) petWin.setAlwaysOnTop(true, "screen-saver");
  });
  updateShape();
  petWin.loadURL(WIDGET_URL);
  petWin.on("move", scheduleSave);
  petWin.on("close", () => {
    saveState();
    if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.close();
    if (chatWin && !chatWin.isDestroyed()) chatWin.close();
  });
  petWin.on("closed", () => {
    petWin = null;
  });
}
const CHAT_WIDTH = 264;
const CHAT_HEIGHT = 380;
let chatWinMode = "chat";
function chatUrl(mode) {
  try {
    const url = new URL(WIDGET_URL);
    url.searchParams.set("mode", mode === "dress" ? "dress" : "chat");
    return url.href;
  } catch {
    return WIDGET_URL;
  }
}
function chatBounds() {
  if (!petWin || petWin.isDestroyed()) return null;
  const pb = petWin.getBounds();
  const wa = import_electron.screen.getDisplayMatching(pb).workArea;
  let x = pb.x - CHAT_WIDTH - 8;
  let y = pb.y + pb.height - 10 - petPixelHeight() - 6 - CHAT_HEIGHT;
  x = Math.max(wa.x, Math.min(x, wa.x + wa.width - CHAT_WIDTH));
  y = Math.max(wa.y, Math.min(y, wa.y + wa.height - CHAT_HEIGHT));
  return { x: Math.round(x), y: Math.round(y), width: CHAT_WIDTH, height: CHAT_HEIGHT };
}
function positionChat() {
  if (!chatWin || chatWin.isDestroyed() || !chatWin.isVisible()) return;
  const bounds = chatBounds();
  if (!bounds) return;
  const current = chatWin.getBounds();
  if (current.x === bounds.x && current.y === bounds.y) return;
  chatWin.setBounds(bounds);
}
function showChat(mode) {
  if (!petWin || petWin.isDestroyed()) return;
  const want = mode === "dress" ? "dress" : "chat";
  if (!chatWin || chatWin.isDestroyed()) {
    chatWinMode = want;
    chatWin = new import_electron.BrowserWindow({
      width: CHAT_WIDTH,
      height: CHAT_HEIGHT,
      show: false,
      ...windowPrefs()
    });
    chatWin.setAlwaysOnTop(true, "screen-saver");
    chatWin.loadURL(chatUrl(want));
    chatWin.once("ready-to-show", () => {
      if (!chatWin || chatWin.isDestroyed()) return;
      positionChat();
      chatWin.showInactive();
    });
    chatWin.on("closed", () => {
      chatWin = null;
    });
    return;
  }
  if (chatWinMode !== want) {
    chatWinMode = want;
    chatWin.loadURL(chatUrl(want));
  }
  positionChat();
  if (!chatWin.isVisible()) chatWin.showInactive();
}
function hideChat() {
  if (chatWin && !chatWin.isDestroyed() && chatWin.isVisible()) chatWin.hide();
}
function bubbleUrl() {
  try {
    const url = new URL(WIDGET_URL);
    url.searchParams.set("mode", "bubble");
    return url.href;
  } catch {
    return WIDGET_URL;
  }
}
function createBubble() {
  if (bubbleWin && !bubbleWin.isDestroyed()) return;
  bubbleWin = new import_electron.BrowserWindow({
    width: BUBBLE_WIDTH,
    height: 60,
    show: false,
    ...windowPrefs()
  });
  bubbleWin.setAlwaysOnTop(true, "screen-saver");
  bubbleWin.loadURL(bubbleUrl());
  bubbleWin.on("closed", () => {
    bubbleWin = null;
    bubbleOpen = false;
  });
}
function bubbleBounds() {
  if (!petWin || petWin.isDestroyed()) return null;
  const pb = petWin.getBounds();
  const petH = petPixelHeight();
  const wa = import_electron.screen.getDisplayMatching(pb).workArea;
  const h = Math.max(36, Math.min(BUBBLE_MAX_HEIGHT, Math.round(bubbleHeight) || 46, wa.height - 12));
  const w = BUBBLE_WIDTH;
  let x = pb.x + pb.width - w;
  let y = pb.y + pb.height - 10 - petH - 6 - h;
  x = Math.max(wa.x, Math.min(x, wa.x + wa.width - w));
  y = Math.max(wa.y, Math.min(y, wa.y + wa.height - h));
  return { x: Math.round(x), y: Math.round(y), width: w, height: h };
}
function positionBubble() {
  if (!bubbleWin || bubbleWin.isDestroyed()) return;
  const bounds = bubbleBounds();
  if (!bounds) return;
  const current = bubbleWin.getBounds();
  if (current.x === bounds.x && current.y === bounds.y && current.width === bounds.width && current.height === bounds.height) return;
  bubbleWin.setBounds(bounds);
}
function showBubble() {
  if (!petWin || petWin.isDestroyed()) return;
  if (bubbleHideTimer !== null) {
    clearTimeout(bubbleHideTimer);
    bubbleHideTimer = null;
  }
  if (!bubbleWin || bubbleWin.isDestroyed()) {
    bubblePendingShow = true;
    createBubble();
    return;
  }
  bubbleOpen = true;
  bubblePendingShow = true;
  bubbleWin.webContents.send("wb-pet:cmd", "refresh", bubbleDismissedIds);
}
function hideBubble() {
  bubbleOpen = false;
  bubblePendingShow = false;
  if (!bubbleWin || bubbleWin.isDestroyed() || !bubbleWin.isVisible()) return;
  if (bubbleHideTimer !== null) return;
  bubbleWin.webContents.send("wb-pet:cmd", "hide");
  bubbleHideTimer = setTimeout(() => {
    bubbleHideTimer = null;
    if (bubbleWin && !bubbleWin.isDestroyed() && bubbleWin.isVisible() && !bubbleOpen) bubbleWin.hide();
  }, 180);
}
function hideActivity() {
  hideBubble();
}
function closeAll() {
  hideBubble();
  if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.close();
  if (chatWin && !chatWin.isDestroyed()) chatWin.close();
  if (petWin && !petWin.isDestroyed()) petWin.close();
}
function applyScale(value) {
  if (!petWin || petWin.isDestroyed()) return;
  const next = clampScale(value);
  if (next === petScale) return;
  petScale = next;
  updateShape();
  scheduleSave();
  petWin.webContents.send("wb-pet:cmd", "scaled", petScale);
  if (bubbleOpen) positionBubble();
}
import_electron.ipcMain.on("wb-pet:init", (event) => {
  event.returnValue = { scale: petScale };
});
import_electron.ipcMain.on("wb-pet:scale", (event, value) => {
  applyScale(value);
});
import_electron.ipcMain.on("wb-pet:toggle-bubble", () => {
  showBubble();
});
import_electron.ipcMain.on("wb-pet:close-bubble", () => {
  hideBubble();
});
let pendingToastText = null;
import_electron.ipcMain.on("wb-pet:toast", (event, text) => {
  if (!petWin || petWin.isDestroyed()) return;
  const value = String(text ?? "").trim().slice(0, 32);
  if (value === "") return;
  pendingToastText = value;
  bubbleToastUntil = Date.now() + 4600;
  if (bubbleWin && !bubbleWin.isDestroyed()) {
    const pending = pendingToastText;
    pendingToastText = null;
    showBubble();
    bubbleWin.webContents.send("wb-pet:cmd", "toast", pending);
    return;
  }
  showBubble();
});
import_electron.ipcMain.on("wb-pet:ready", () => {
  if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.webContents.send("wb-pet:cmd", "dismissed", bubbleDismissedIds);
  if (pendingInfoCard !== null && bubbleWin && !bubbleWin.isDestroyed()) {
    const info = pendingInfoCard;
    pendingInfoCard = null;
    bubbleOpen = true;
    bubbleWin.webContents.send("wb-pet:cmd", "info", info);
  }
  if (pendingToastText === null) return;
  if (!bubbleWin || bubbleWin.isDestroyed()) return;
  const pending = pendingToastText;
  pendingToastText = null;
  bubbleOpen = true;
  bubbleToastUntil = Date.now() + 4600;
  bubbleWin.webContents.send("wb-pet:cmd", "toast", pending);
});
let pendingInfoCard = null;
import_electron.ipcMain.on("wb-pet:info", (event, payload) => {
  if (!petWin || petWin.isDestroyed()) return;
  const title = String(payload?.title ?? "").trim().slice(0, 24);
  const rows = Array.isArray(payload?.rows) ? payload.rows.slice(0, 8).map((row) => [
    String(Array.isArray(row) ? row[0] ?? "" : "").slice(0, 12),
    String(Array.isArray(row) ? row[1] ?? "" : "").slice(0, 48)
  ]) : [];
  const foot = String(payload?.foot ?? "").trim().slice(0, 48);
  if (title === "" || rows.length === 0) return;
  const value = { title, rows, foot };
  bubbleToastUntil = Date.now() + 9800;
  if (bubbleWin && !bubbleWin.isDestroyed()) {
    showBubble();
    bubbleWin.webContents.send("wb-pet:cmd", "info", value);
    return;
  }
  pendingInfoCard = value;
  showBubble();
});
import_electron.ipcMain.on("wb-pet:bubble-size", (event, height) => {
  const h = Math.round(Number(height) || 0);
  if (h > 0) bubbleHeight = h;
  if (!bubbleWin || bubbleWin.isDestroyed()) return;
  if (bubblePendingShow) {
    bubblePendingShow = false;
    bubbleOpen = true;
    positionBubble();
    bubbleWin.showInactive();
  } else if (bubbleOpen) {
    positionBubble();
  }
});
import_electron.ipcMain.on("wb-pet:activity-show", () => {
  showBubble();
});
import_electron.ipcMain.on("wb-pet:activity-hide", () => {
  hideActivity();
});
function visibleSignature(signature) {
  if (signature === "" || bubbleDismissedIds.length === 0) return signature;
  const dismissed = new Set(bubbleDismissedIds);
  return signature.split("|").filter((part) => {
    const cut = part.lastIndexOf(":");
    if (cut <= 0) return true;
    const id = part.slice(0, cut);
    const status = part.slice(cut + 1);
    return !(dismissed.has(id) && status !== "running");
  }).join("|");
}
import_electron.ipcMain.on("wb-pet:activity-visibility", (event, signature) => {
  const sig = visibleSignature(typeof signature === "string" ? signature : "");
  const toastShowing = Date.now() < bubbleToastUntil;
  if (sig === "") {
    if (toastShowing) return;
    hideActivity();
    return;
  }
  if (toastShowing) return;
  showBubble();
});
import_electron.ipcMain.on("wb-pet:dismiss-bubble", (event, ids) => {
  if (!Array.isArray(ids)) return;
  const next = new Set(bubbleDismissedIds);
  for (const id of ids) if (typeof id === "string" && id !== "") next.add(id);
  bubbleDismissedIds = [...next].slice(-32);
});
import_electron.ipcMain.on("wb-pet:menu", (event, payload) => {
  if (!petWin || petWin.isDestroyed()) return;
  const sendPet = (cmd) => {
    if (petWin && !petWin.isDestroyed()) petWin.webContents.send("wb-pet:cmd", cmd);
  };
  const template = [
    { label: "\u6BCF\u65E5\u7B7E\u5230", click: () => sendPet("signin") },
    { label: "\u5582\u98DF", click: () => sendPet("feed") },
    { label: pomodoroRunning ? "\u53D6\u6D88\u756A\u8304\u949F" : "\u756A\u8304\u4E13\u6CE8\uFF0825 \u5206\u949F\uFF09", click: () => sendPet("pomodoro") },
    { label: "\u548C\u5BA0\u7269\u804A\u804A / \u73A9\u6E38\u620F", click: () => showChat("chat") },
    { label: "\u88C5\u626E", click: () => showChat("dress") },
    { label: "\u5BA0\u7269\u8BE6\u60C5", click: () => sendPet("detail") },
    { label: "\u6362\u4E0B\u4E00\u53EA\u5BA0\u7269", click: () => sendPet("next-skin") },
    { type: "separator" },
    { label: "\u5237\u65B0\u4F1A\u8BDD", click: () => {
      if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.webContents.send("wb-pet:cmd", "refresh");
    } },
    { type: "separator" },
    { label: "\u91CD\u65B0\u52A0\u8F7D", click: () => {
      if (petWin && !petWin.isDestroyed()) petWin.reload();
      if (bubbleWin && !bubbleWin.isDestroyed()) bubbleWin.webContents.reload();
    } },
    { label: "\u5173\u95ED\u5BA0\u7269\u7A97", click: () => closeAll() }
  ];
  const payloadRecord = payload !== null && typeof payload === "object" ? payload : {};
  if (payloadRecord.balance === true) {
    template.splice(8, 0, { label: payloadRecord.provider === "deepseek-account" ? "\u67E5\u8BE2\u8D26\u53F7\u4F59\u989D" : "\u67E5\u8BE2\u5B98\u65B9\u4F59\u989D", click: () => sendPet("balance") });
  }
  import_electron.Menu.buildFromTemplate(template).popup({
    window: petWin,
    callback: () => {
      if (petWin && !petWin.isDestroyed()) petWin.webContents.send("wb-pet:cmd", "menu-closed");
    }
  });
});
import_electron.ipcMain.on("wb-pet:drag-begin", () => {
  if (!petWin || petWin.isDestroyed()) return;
  dragOrigin = petWin.getBounds();
  positionBubble();
  positionChat();
});
import_electron.ipcMain.on("wb-pet:drag-by", (event, dx, dy) => {
  if (!petWin || petWin.isDestroyed() || dragOrigin === null) return;
  const p = placeWithin(dragOrigin.x + Math.round(dx), dragOrigin.y + Math.round(dy));
  petWin.setPosition(p.x, p.y);
  positionBubble();
  positionChat();
});
import_electron.ipcMain.on("wb-pet:chat-close", () => {
  hideChat();
});
import_electron.ipcMain.on("wb-pet:dress-changed", () => {
  if (petWin && !petWin.isDestroyed()) petWin.webContents.send("wb-pet:cmd", "dress-changed");
});
import_electron.ipcMain.on("wb-pet:act", (event, name) => {
  if (typeof name !== "string" || !/^[a-z-]{1,24}$/.test(name)) return;
  if (petWin && !petWin.isDestroyed()) petWin.webContents.send("wb-pet:cmd", "play-action", name);
});
import_electron.ipcMain.on("wb-pet:drag-end", () => {
  dragOrigin = null;
  if (petWin && !petWin.isDestroyed()) petWin.setAlwaysOnTop(true, "screen-saver");
});
import_electron.ipcMain.on("wb-pet:pomodoro-state", (event, running) => {
  pomodoroRunning = running === true;
});
import_electron.ipcMain.on("wb-pet:quit", () => {
  closeAll();
});
import_electron.ipcMain.on("wb-pet:reload", () => {
  if (petWin && !petWin.isDestroyed()) petWin.reload();
});
function focusDshWindow() {
  if (process.platform !== "win32") return;
  try {
    const script = path.join(__dirname, "focus-dsh.ps1");
    if (!fs.existsSync(script)) return;
    const child = (0, import_node_child_process.spawn)("powershell", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-File", script], { stdio: "ignore", windowsHide: true });
    child.on("error", () => {
    });
  } catch {
  }
}
import_electron.ipcMain.on("wb-pet:focus-main", () => {
  focusDshWindow();
});
const DEBUG_PORT = Number(process.env.DSH_WB_PET_DEBUG) || 0;
if (DEBUG_PORT > 1024 && DEBUG_PORT < 65536) import_electron.app.commandLine.appendSwitch("remote-debugging-port", String(DEBUG_PORT));
async function mintAuthCookie() {
  if (BOOT_URL === "") return;
  try {
    const response = await import_electron.session.defaultSession.fetch(BOOT_URL, { cache: "no-store" });
    try {
      await response.arrayBuffer();
    } catch {
    }
  } catch {
  }
}
import_electron.app.whenReady().then(async () => {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(path.join(DATA_DIR, "pet-window.pid"), String(process.pid), "utf8");
  } catch {
  }
  let mintSettled = BOOT_URL === "";
  let minting = null;
  if (BOOT_URL !== "") {
    minting = mintAuthCookie().finally(() => {
      mintSettled = true;
    });
    await Promise.race([
      minting,
      new Promise((resolve) => {
        setTimeout(resolve, 6e3);
      })
    ]);
  }
  createPet();
  if (!mintSettled && minting !== null) {
    void minting.then(() => {
      if (petWin !== null && !petWin.isDestroyed()) petWin.reload();
    });
  }
});
import_electron.app.on("window-all-closed", () => import_electron.app.quit());
