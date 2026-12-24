"use strict";
var import_electron = require("electron");
const init = import_electron.ipcRenderer.sendSync("wb-pet:init") || {};
import_electron.contextBridge.exposeInMainWorld("wbPet", {
  initialScale: Number(init.scale) || 1,
  toggleBubble: () => import_electron.ipcRenderer.send("wb-pet:toggle-bubble"),
  closeBubble: () => import_electron.ipcRenderer.send("wb-pet:close-bubble"),
  bubbleSize: (height) => import_electron.ipcRenderer.send("wb-pet:bubble-size", height),
  activityShow: () => import_electron.ipcRenderer.send("wb-pet:activity-show"),
  activityHide: () => import_electron.ipcRenderer.send("wb-pet:activity-hide"),
  // 带签名上报活动可见性：主进程据此判断「用户是否刚关掉这一组内容」。
  activityVisibility: (signature) => import_electron.ipcRenderer.send("wb-pet:activity-visibility", signature),
  // 气泡页单条卡片的 ×：把这几个会话 id 交给主进程记住，这些卡不再顶出气泡。
  dismissBubble: (ids) => import_electron.ipcRenderer.send("wb-pet:dismiss-bubble", ids),
  focusMain: () => import_electron.ipcRenderer.send("wb-pet:focus-main"),
  setScale: (scale) => import_electron.ipcRenderer.send("wb-pet:scale", scale),
  menu: (state) => import_electron.ipcRenderer.send("wb-pet:menu", state),
  dragBegin: () => import_electron.ipcRenderer.send("wb-pet:drag-begin"),
  dragBy: (dx, dy) => import_electron.ipcRenderer.send("wb-pet:drag-by", dx, dy),
  dragEnd: () => import_electron.ipcRenderer.send("wb-pet:drag-end"),
  reload: () => import_electron.ipcRenderer.send("wb-pet:reload"),
  quit: () => import_electron.ipcRenderer.send("wb-pet:quit"),
  // 彩蛋文字气泡：宠物页轮询宿主 state 拿到 toast 后转发给主进程弹气泡窗。
  toast: (text) => import_electron.ipcRenderer.send("wb-pet:toast", text),
  // 信息卡（双击会话卡 / 宠物详情）：多行键值卡，气泡窗里 9 秒自收。
  infoCard: (payload) => import_electron.ipcRenderer.send("wb-pet:info", payload),
  // 迷你聊天窗的 ×：只收聊天窗，不动气泡。
  chatClose: () => import_electron.ipcRenderer.send("wb-pet:chat-close"),
  // 聊天点播动作：聊天窗点名，主进程转发给宠物窗播放。
  act: (name) => import_electron.ipcRenderer.send("wb-pet:act", name),
  // 番茄钟运行状态：主进程据此把菜单项换成「取消番茄钟」。
  pomodoroState: (running) => import_electron.ipcRenderer.send("wb-pet:pomodoro-state", running),
  // 装扮面板保存后通知宠物窗刷新配饰层。
  dressChanged: () => import_electron.ipcRenderer.send("wb-pet:dress-changed"),
  // 气泡页加载完成后报到：主进程据此补发「创建前就到了」的 toast 命令。
  ready: () => import_electron.ipcRenderer.send("wb-pet:ready"),
  onCommand: (callback) => {
    import_electron.ipcRenderer.on("wb-pet:cmd", (event, action, value) => {
      callback(action, value);
    });
  }
});
