import { EventEmitter } from 'node:events'
import { store, AppSettings } from './store'

export interface TimerStatus {
  isRunning: boolean
  remainingSeconds: number
  totalSeconds: number
  currentRound: number
  totalRounds: number // 0 = infinite
  isInfinite: boolean
}

export class WaterTimer extends EventEmitter {
  private timer: NodeJS.Timeout | null = null
  private isRunning: boolean = false
  private remainingSeconds: number = 0
  private totalSeconds: number = 0
  private currentRound: number = 1
  private totalRounds: number = 0 // 0 = infinite
  private isInfinite: boolean = true

  constructor() {
    super()
    this.syncFromSettings()
  }

  public syncFromSettings(): void {
    const settings = store.getSettings()
    this.totalSeconds = Math.max(1, settings.intervalMinutes * 60)
    this.isInfinite = settings.roundsMode === 'infinite'
    this.totalRounds = this.isInfinite ? 0 : settings.fixedRounds
    if (!this.isRunning) {
      this.remainingSeconds = this.totalSeconds
      this.currentRound = 1
    }
  }

  public start(): void {
    if (this.isRunning) return
    this.syncFromSettings()
    this.isRunning = true
    this.emit('status-change', this.getStatus())

    this.timer = setInterval(() => {
      if (this.remainingSeconds > 0) {
        this.remainingSeconds -= 1
        this.emit('tick', this.getStatus())
      }

      if (this.remainingSeconds <= 0) {
        this.onIntervalReached()
      }
    }, 1000)
  }

  public pause(): void {
    if (!this.isRunning) return
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
    this.isRunning = false
    this.emit('status-change', this.getStatus())
  }

  public reset(): void {
    this.pause()
    this.syncFromSettings()
    this.remainingSeconds = this.totalSeconds
    this.currentRound = 1
    this.emit('status-change', this.getStatus())
  }

  private onIntervalReached(): void {
    // Pause timer while overlay is shown
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }

    this.emit('trigger-reminder', {
      currentRound: this.currentRound,
      totalRounds: this.totalRounds,
      isInfinite: this.isInfinite,
      cupsToday: store.getTodayCups()
    })
  }

  public nextRound(action: 'drink' | 'skip'): void {
    if (action === 'drink') {
      store.addCup()
    }

    if (!this.isInfinite && this.currentRound >= this.totalRounds) {
      // Completed all rounds
      this.isRunning = false
      this.currentRound = 1
      this.remainingSeconds = this.totalSeconds
      this.emit('rounds-completed')
      this.emit('status-change', this.getStatus())
      return
    }

    if (!this.isInfinite) {
      this.currentRound += 1
    }

    this.remainingSeconds = this.totalSeconds
    this.isRunning = true
    this.emit('status-change', this.getStatus())

    if (this.timer) clearInterval(this.timer)
    this.timer = setInterval(() => {
      if (this.remainingSeconds > 0) {
        this.remainingSeconds -= 1
        this.emit('tick', this.getStatus())
      }

      if (this.remainingSeconds <= 0) {
        this.onIntervalReached()
      }
    }, 1000)
  }

  public getStatus(): TimerStatus {
    return {
      isRunning: this.isRunning,
      remainingSeconds: this.remainingSeconds,
      totalSeconds: this.totalSeconds,
      currentRound: this.currentRound,
      totalRounds: this.totalRounds,
      isInfinite: this.isInfinite
    }
  }
}

export const waterTimer = new WaterTimer()
