import { contextBridge, ipcRenderer } from 'electron'

export interface TimerStatus {
  isRunning: boolean
  remainingSeconds: number
  totalSeconds: number
  currentRound: number
  totalRounds: number
  isInfinite: boolean
}

export interface AppSettings {
  intervalMinutes: number
  roundsMode: 'infinite' | 'fixed'
  fixedRounds: number
  soundEnabled: boolean
  targetDailyCups: number
}

export interface WaterLog {
  date: string
  count: number
  timestamps: string[]
}

export interface AppStateData {
  settings: AppSettings
  todayLog: WaterLog
  history: WaterLog[]
}

const api = {
  // Window actions
  minimizeWindow: () => ipcRenderer.send('window:minimize'),
  closeWindow: () => ipcRenderer.send('window:close'),

  // Timer actions
  startTimer: (): Promise<TimerStatus> => ipcRenderer.invoke('timer:start'),
  pauseTimer: (): Promise<TimerStatus> => ipcRenderer.invoke('timer:pause'),
  resetTimer: (): Promise<TimerStatus> => ipcRenderer.invoke('timer:reset'),
  getTimerStatus: (): Promise<TimerStatus> => ipcRenderer.invoke('timer:get-status'),

  // Overlay actions
  respondOverlay: (action: 'drink' | 'skip'): Promise<boolean> =>
    ipcRenderer.invoke('overlay:respond', action),
  triggerTestOverlay: (): Promise<boolean> =>
    ipcRenderer.invoke('overlay:trigger-test'),

  // Store actions
  getState: (): Promise<AppStateData> => ipcRenderer.invoke('store:get-state'),
  updateSettings: (settings: Partial<AppSettings>): Promise<AppSettings> =>
    ipcRenderer.invoke('store:update-settings', settings),
  addCup: (): Promise<number> => ipcRenderer.invoke('store:add-cup'),

  // Event Listeners
  onTimerTick: (callback: (status: TimerStatus) => void) => {
    const handler = (_event: any, status: TimerStatus) => callback(status)
    ipcRenderer.on('timer:tick', handler)
    return () => ipcRenderer.removeListener('timer:tick', handler)
  },
  onTimerStatus: (callback: (status: TimerStatus) => void) => {
    const handler = (_event: any, status: TimerStatus) => callback(status)
    ipcRenderer.on('timer:status', handler)
    return () => ipcRenderer.removeListener('timer:status', handler)
  },
  onStoreChanged: (callback: (state: AppStateData) => void) => {
    const handler = (_event: any, state: AppStateData) => callback(state)
    ipcRenderer.on('store:changed', handler)
    return () => ipcRenderer.removeListener('store:changed', handler)
  },
  onOverlayTriggered: (callback: (data: { cupsToday: number; status: TimerStatus }) => void) => {
    const handler = (_event: any, data: any) => callback(data)
    ipcRenderer.on('timer:triggered', handler)
    return () => ipcRenderer.removeListener('timer:triggered', handler)
  },
  onRoundsCompleted: (callback: () => void) => {
    const handler = () => callback()
    ipcRenderer.on('timer:rounds-completed', handler)
    return () => ipcRenderer.removeListener('timer:rounds-completed', handler)
  }
}

contextBridge.exposeInMainWorld('electronAPI', api)

export type ElectronAPI = typeof api
