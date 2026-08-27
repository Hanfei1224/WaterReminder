import fs from 'node:fs'
import path from 'node:path'
import { app } from 'electron'

export interface AppSettings {
  intervalMinutes: number
  roundsMode: 'infinite' | 'fixed'
  fixedRounds: number
  soundEnabled: boolean
  targetDailyCups: number
}

export interface WaterLog {
  date: string // YYYY-MM-DD
  count: number
  timestamps: string[]
}

export interface AppStateData {
  settings: AppSettings
  todayLog: WaterLog
  history: WaterLog[]
}

const DEFAULT_SETTINGS: AppSettings = {
  intervalMinutes: 45,
  roundsMode: 'infinite',
  fixedRounds: 5,
  soundEnabled: true,
  targetDailyCups: 8,
}

function getTodayString(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export class AppStore {
  private filePath: string
  private data: AppStateData

  constructor() {
    // Store configuration and data in the installation directory, NOT in C:\Users\...\AppData
    let baseDir = process.cwd()
    if (app && app.isPackaged) {
      // In production, process.execPath is <InstallDir>\喝一杯水.exe
      baseDir = path.dirname(process.execPath)
    }
    const dataDir = path.join(baseDir, 'data')
    if (!fs.existsSync(dataDir)) {
      try {
        fs.mkdirSync(dataDir, { recursive: true })
      } catch (e) {
        console.error('Failed to create data dir in install path:', e)
      }
    }
    this.filePath = path.join(dataDir, 'water_reminder_data.json')
    this.data = this.loadData()
  }

  private loadData(): AppStateData {
    const today = getTodayString()
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8')
        const parsed = JSON.parse(raw)
        // Check date rollover
        if (parsed.todayLog?.date !== today) {
          if (parsed.todayLog) {
            parsed.history = [...(parsed.history || []), parsed.todayLog]
          }
          parsed.todayLog = { date: today, count: 0, timestamps: [] }
        }
        return {
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
          todayLog: parsed.todayLog || { date: today, count: 0, timestamps: [] },
          history: parsed.history || []
        }
      }
    } catch (e) {
      console.error('Failed to load store data:', e)
    }

    return {
      settings: { ...DEFAULT_SETTINGS },
      todayLog: { date: today, count: 0, timestamps: [] },
      history: []
    }
  }

  public save(): void {
    try {
      const dir = path.dirname(this.filePath)
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf-8')
    } catch (e) {
      console.error('Failed to save store data:', e)
    }
  }

  public getSettings(): AppSettings {
    return { ...this.data.settings }
  }

  public updateSettings(newSettings: Partial<AppSettings>): AppSettings {
    this.data.settings = { ...this.data.settings, ...newSettings }
    this.save()
    return this.getSettings()
  }

  public getTodayCups(): number {
    const today = getTodayString()
    if (this.data.todayLog.date !== today) {
      this.data.todayLog = { date: today, count: 0, timestamps: [] }
      this.save()
    }
    return this.data.todayLog.count
  }

  public addCup(): number {
    const today = getTodayString()
    if (this.data.todayLog.date !== today) {
      this.data.todayLog = { date: today, count: 0, timestamps: [] }
    }
    this.data.todayLog.count += 1
    this.data.todayLog.timestamps.push(new Date().toISOString())
    this.save()
    return this.data.todayLog.count
  }

  public resetTodayCups(): number {
    const today = getTodayString()
    this.data.todayLog = { date: today, count: 0, timestamps: [] }
    this.save()
    return 0
  }

  public getFullState(): AppStateData {
    // Ensure date sync
    this.getTodayCups()
    return {
      settings: this.getSettings(),
      todayLog: { ...this.data.todayLog },
      history: [...this.data.history]
    }
  }
}

export const store = new AppStore()
