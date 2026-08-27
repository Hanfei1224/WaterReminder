const { contextBridge, ipcRenderer } = require('electron')

const api = {
  // Window actions
  minimizeWindow: () => ipcRenderer.send('window:minimize'),
  closeWindow: () => ipcRenderer.send('window:close'),

  // Timer actions
  startTimer: () => ipcRenderer.invoke('timer:start'),
  pauseTimer: () => ipcRenderer.invoke('timer:pause'),
  resetTimer: () => ipcRenderer.invoke('timer:reset'),
  getTimerStatus: () => ipcRenderer.invoke('timer:get-status'),

  // Overlay actions
  respondOverlay: (action) => ipcRenderer.invoke('overlay:respond', action),
  triggerTestOverlay: () => ipcRenderer.invoke('overlay:trigger-test'),

  // Store actions
  getState: () => ipcRenderer.invoke('store:get-state'),
  updateSettings: (settings) => ipcRenderer.invoke('store:update-settings', settings),
  addCup: () => ipcRenderer.invoke('store:add-cup'),
  resetTodayCups: () => ipcRenderer.invoke('store:reset-today-cups'),

  // Event Listeners
  onTimerTick: (callback) => {
    const handler = (_event, status) => callback(status)
    ipcRenderer.on('timer:tick', handler)
    return () => ipcRenderer.removeListener('timer:tick', handler)
  },
  onTimerStatus: (callback) => {
    const handler = (_event, status) => callback(status)
    ipcRenderer.on('timer:status', handler)
    return () => ipcRenderer.removeListener('timer:status', handler)
  },
  onStoreChanged: (callback) => {
    const handler = (_event, state) => callback(state)
    ipcRenderer.on('store:changed', handler)
    return () => ipcRenderer.removeListener('store:changed', handler)
  },
  onOverlayTriggered: (callback) => {
    const handler = (_event, data) => callback(data)
    ipcRenderer.on('timer:triggered', handler)
    return () => ipcRenderer.removeListener('timer:triggered', handler)
  },
  onRoundsCompleted: (callback) => {
    const handler = () => callback()
    ipcRenderer.on('timer:rounds-completed', handler)
    return () => ipcRenderer.removeListener('timer:rounds-completed', handler)
  }
}

contextBridge.exposeInMainWorld('electronAPI', api)
