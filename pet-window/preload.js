const { contextBridge, ipcRenderer } = require('electron')

const init = ipcRenderer.sendSync('wb-pet:init') || {}

contextBridge.exposeInMainWorld('wbPet', {
  initialScale: Number(init.scale) || 1,
  toggleBubble: () => ipcRenderer.send('wb-pet:toggle-bubble'),
  closeBubble: () => ipcRenderer.send('wb-pet:close-bubble'),
  bubbleSize: (height) => ipcRenderer.send('wb-pet:bubble-size', height),
  activityShow: () => ipcRenderer.send('wb-pet:activity-show'),
  activityHide: () => ipcRenderer.send('wb-pet:activity-hide'),
  activitySize: (height) => ipcRenderer.send('wb-pet:activity-size', height),
  focusMain: () => ipcRenderer.send('wb-pet:focus-main'),
  setScale: (scale) => ipcRenderer.send('wb-pet:scale', scale),
  menu: (state) => ipcRenderer.send('wb-pet:menu', state),
  dragBegin: () => ipcRenderer.send('wb-pet:drag-begin'),
  dragBy: (dx, dy) => ipcRenderer.send('wb-pet:drag-by', dx, dy),
  dragEnd: () => ipcRenderer.send('wb-pet:drag-end'),
  reload: () => ipcRenderer.send('wb-pet:reload'),
  quit: () => ipcRenderer.send('wb-pet:quit'),
  onCommand: (callback) => {
    ipcRenderer.on('wb-pet:cmd', (event, action, value) => { callback(action, value) })
  },
})
