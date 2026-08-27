import { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, screen } from 'electron'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { store, AppSettings } from './store'
import { waterTimer, TimerStatus } from './timer'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Set AppUserModelId on Windows for taskbar grouping and proper icon display.
// Dev mode: skip it, otherwise Windows prefers the electron.exe icon over the window icon
if (app.isPackaged) {
  app.setAppUserModelId('com.waterreminder.app')
}

// Single instance lock
const gotTheLock = app.requestSingleInstanceLock()
if (!gotTheLock) {
  app.quit()
  process.exit(0)
}

// Disable native window occlusion calculation on Windows to prevent transparent frameless window flickering
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion')

let mainWindow: BrowserWindow | null = null
let overlayWindow: BrowserWindow | null = null
let tray: Tray | null = null

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

const preloadPath = fs.existsSync(path.join(__dirname, '../preload/index.cjs'))
  ? path.join(__dirname, '../preload/index.cjs')
  : path.join(__dirname, '../preload/index.js')

function getIconPath(): string {
  const possiblePaths = [
    path.join(app.getAppPath(), 'build/icon.ico'),
    path.join(app.getAppPath(), 'build/icon.png'),
    path.join(__dirname, '../build/icon.ico'),
    path.join(__dirname, '../build/icon.png'),
    path.join(__dirname, '../../build/icon.ico'),
    path.join(__dirname, '../../build/icon.png'),
    path.join(process.resourcesPath, 'build/icon.ico'),
    path.join(process.resourcesPath, 'build/icon.png')
  ]
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      return p
    }
  }
  return ''
}

function getAppIcon() {
  const iconPath = getIconPath()
  if (iconPath) {
    return nativeImage.createFromPath(iconPath)
  }
  return nativeImage.createEmpty()
}

function createMainWindow() {
  const iconPath = getIconPath()
  const icon = getAppIcon()
  mainWindow = new BrowserWindow({
    width: 440,
    height: 640,
    show: false,
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: false,
    backgroundColor: '#00000000',
    icon: iconPath || icon,
    webPreferences: {
      preload: preloadPath,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    }
  })

  if (iconPath) {
    mainWindow.setIcon(iconPath)
  }

  if (isDev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}?view=main`)
  } else if (isDev) {
    mainWindow.loadURL('http://localhost:5173?view=main')
  } else {
    const htmlPath = path.join(app.getAppPath(), 'dist/index.html')
    mainWindow.loadFile(htmlPath, {
      query: { view: 'main' }
    })
  }

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function createOverlayWindow() {
  const primaryDisplay = screen.getPrimaryDisplay()

  overlayWindow = new BrowserWindow({
    width: primaryDisplay.bounds.width,
    height: primaryDisplay.bounds.height,
    x: primaryDisplay.bounds.x,
    y: primaryDisplay.bounds.y,
    show: false,
    frame: false,
    transparent: true,
    hasShadow: false,
    alwaysOnTop: true,
    fullscreen: true,
    skipTaskbar: true,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: preloadPath,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    }
  })

  // Ensure it stays on top of everything
  overlayWindow.setAlwaysOnTop(true, 'screen-saver')

  if (isDev && process.env['ELECTRON_RENDERER_URL']) {
    overlayWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}?view=overlay`)
  } else if (isDev) {
    overlayWindow.loadURL('http://localhost:5173?view=overlay')
  } else {
    const htmlPath = path.join(app.getAppPath(), 'dist/index.html')
    overlayWindow.loadFile(htmlPath, {
      query: { view: 'overlay' }
    })
  }

  overlayWindow.on('closed', () => {
    overlayWindow = null
  })
}

function showOverlay() {
  if (!overlayWindow) {
    createOverlayWindow()
  }
  overlayWindow?.webContents.send('timer:triggered', {
    cupsToday: store.getTodayCups(),
    status: waterTimer.getStatus()
  })
  overlayWindow?.show()
  overlayWindow?.focus()
}

function hideOverlay() {
  overlayWindow?.hide()
}

function showMainWindow() {
  if (!mainWindow) {
    createMainWindow()
    return
  }
  if (mainWindow.isMinimized()) {
    mainWindow.restore()
  }
  if (!mainWindow.isVisible()) {
    mainWindow.show()
  }
  mainWindow.focus()
}

function setupTray() {
  const icon = getAppIcon()
  tray = new Tray(icon)
  tray.setToolTip('喝一杯水')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '打开主窗口',
      click: () => {
        showMainWindow()
      }
    },
    {
      label: '立即测试全屏提醒',
      click: () => {
        showOverlay()
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        app.quit()
      }
    }
  ])

  tray.setContextMenu(contextMenu)
  tray.on('double-click', () => {
    showMainWindow()
  })
}

function setupIPC() {
  // Window control - Hide to tray instead of OS minimize to prevent DWM transparent window flash/flicker
  ipcMain.on('window:minimize', () => {
    mainWindow?.hide()
  })

  ipcMain.on('window:close', () => {
    mainWindow?.hide()
  })

  // Timer actions
  ipcMain.handle('timer:start', () => {
    waterTimer.start()
    return waterTimer.getStatus()
  })

  ipcMain.handle('timer:pause', () => {
    waterTimer.pause()
    return waterTimer.getStatus()
  })

  ipcMain.handle('timer:reset', () => {
    waterTimer.reset()
    return waterTimer.getStatus()
  })

  ipcMain.handle('timer:get-status', () => {
    return waterTimer.getStatus()
  })

  // Overlay actions
  ipcMain.handle('overlay:respond', (_event, action: 'drink' | 'skip') => {
    hideOverlay()
    waterTimer.nextRound(action)
    // Notify main window to update state
    mainWindow?.webContents.send('store:changed', store.getFullState())
    mainWindow?.webContents.send('timer:status', waterTimer.getStatus())
    return true
  })

  // Manual test trigger
  ipcMain.handle('overlay:trigger-test', () => {
    showOverlay()
    return true
  })

  // Store actions
  ipcMain.handle('store:get-state', () => {
    return store.getFullState()
  })

  ipcMain.handle('store:update-settings', (_event, newSettings: Partial<AppSettings>) => {
    const updated = store.updateSettings(newSettings)
    waterTimer.syncFromSettings()
    mainWindow?.webContents.send('timer:status', waterTimer.getStatus())
    return updated
  })

  ipcMain.handle('store:add-cup', () => {
    const count = store.addCup()
    mainWindow?.webContents.send('store:changed', store.getFullState())
    return count
  })

  ipcMain.handle('store:reset-today-cups', () => {
    const count = store.resetTodayCups()
    mainWindow?.webContents.send('store:changed', store.getFullState())
    return count
  })

  // Timer events bridge
  waterTimer.on('tick', (status: TimerStatus) => {
    mainWindow?.webContents.send('timer:tick', status)
  })

  waterTimer.on('status-change', (status: TimerStatus) => {
    mainWindow?.webContents.send('timer:status', status)
  })

  waterTimer.on('trigger-reminder', () => {
    showOverlay()
  })

  waterTimer.on('rounds-completed', () => {
    mainWindow?.webContents.send('timer:rounds-completed')
  })
}

app.whenReady().then(() => {
  setupIPC()
  createMainWindow()
  createOverlayWindow()
  setupTray()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
