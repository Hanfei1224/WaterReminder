import React, { useState, useEffect } from 'react'
import { Play, Pause, RotateCcw, Minus, X, Clock, Repeat, CheckCircle2, Edit3, Calendar } from 'lucide-react'
import WaterStats from './WaterStats'
import WaterCalendar, { WaterLog } from './WaterCalendar'

interface ElectronWindow extends Window {
  electronAPI?: any
}

declare const window: ElectronWindow

export default function MainWindow() {
  const [currentView, setCurrentView] = useState<'timer' | 'calendar'>('timer')
  const [isRunning, setIsRunning] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState(45 * 60)
  const [totalSeconds, setTotalSeconds] = useState(45 * 60)
  const [intervalMinutes, setIntervalMinutes] = useState(45)
  const [isEditingInterval, setIsEditingInterval] = useState(false)
  const [intervalInput, setIntervalInput] = useState('45')

  const [roundsMode, setRoundsMode] = useState<'infinite' | 'fixed'>('infinite')
  const [fixedRounds, setFixedRounds] = useState(5)
  const [roundsInput, setRoundsInput] = useState('5')

  const [currentRound, setCurrentRound] = useState(1)
  const [todayCups, setTodayCups] = useState(0)
  const [targetCups, setTargetCups] = useState(8)
  const [todayLog, setTodayLog] = useState<WaterLog>({ date: '', count: 0 })
  const [history, setHistory] = useState<WaterLog[]>([])
  const [roundsFinishedToast, setRoundsFinishedToast] = useState(false)

  useEffect(() => {
    if (!window.electronAPI) return

    // Initial state fetch
    window.electronAPI.getState().then((state: any) => {
      const mins = state.settings.intervalMinutes || 45
      const rounds = state.settings.fixedRounds || 5
      setIntervalMinutes(mins)
      setIntervalInput(String(mins))
      setRoundsMode(state.settings.roundsMode)
      setFixedRounds(rounds)
      setRoundsInput(String(rounds))
      setTargetCups(state.settings.targetDailyCups || 8)
      setTodayCups(state.todayLog.count)
      setTodayLog(state.todayLog)
      setHistory(state.history || [])
    })

    window.electronAPI.getTimerStatus().then((status: any) => {
      setIsRunning(status.isRunning)
      setRemainingSeconds(status.remainingSeconds)
      setTotalSeconds(status.totalSeconds)
      setCurrentRound(status.currentRound)
    })

    // Listeners
    const unsubTick = window.electronAPI.onTimerTick((status: any) => {
      setIsRunning(status.isRunning)
      setRemainingSeconds(status.remainingSeconds)
      setTotalSeconds(status.totalSeconds)
      setCurrentRound(status.currentRound)
    })

    const unsubStatus = window.electronAPI.onTimerStatus((status: any) => {
      setIsRunning(status.isRunning)
      setRemainingSeconds(status.remainingSeconds)
      setTotalSeconds(status.totalSeconds)
      setCurrentRound(status.currentRound)
    })

    const unsubStore = window.electronAPI.onStoreChanged((state: any) => {
      setTodayCups(state.todayLog.count)
      setTodayLog(state.todayLog)
      setHistory(state.history || [])
    })

    const unsubCompleted = window.electronAPI.onRoundsCompleted(() => {
      setRoundsFinishedToast(true)
      setTimeout(() => setRoundsFinishedToast(false), 5000)
    })

    return () => {
      unsubTick?.()
      unsubStatus?.()
      unsubStore?.()
      unsubCompleted?.()
    }
  }, [])

  const handleStart = () => {
    window.electronAPI?.startTimer()
  }

  const handlePause = () => {
    window.electronAPI?.pauseTimer()
  }

  const handleReset = () => {
    window.electronAPI?.resetTimer()
  }

  const handleIntervalSubmit = () => {
    const num = parseInt(intervalInput, 10)
    if (!isNaN(num)) {
      const val = Math.max(1, Math.min(120, num))
      setIntervalMinutes(val)
      setIntervalInput(String(val))
      window.electronAPI?.updateSettings({ intervalMinutes: val })
    } else {
      setIntervalInput(String(intervalMinutes))
    }
    setIsEditingInterval(false)
  }

  const handleIntervalKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleIntervalSubmit()
    } else if (e.key === 'Escape') {
      setIntervalInput(String(intervalMinutes))
      setIsEditingInterval(false)
    }
  }

  const handleRoundsModeChange = (mode: 'infinite' | 'fixed') => {
    setRoundsMode(mode)
    window.electronAPI?.updateSettings({ roundsMode: mode })
  }

  const handleFixedRoundsSubmit = (valStr: string) => {
    const num = parseInt(valStr, 10)
    if (!isNaN(num)) {
      const val = Math.max(1, Math.min(50, num))
      setFixedRounds(val)
      setRoundsInput(String(val))
      window.electronAPI?.updateSettings({ fixedRounds: val })
    } else {
      setRoundsInput(String(fixedRounds))
    }
  }

  const handleTargetCupsUpdate = (cups: number) => {
    const val = Math.max(1, Math.min(50, cups))
    setTargetCups(val)
    window.electronAPI?.updateSettings({ targetDailyCups: val })
  }

  const handleAddCup = () => {
    window.electronAPI?.addCup()
  }

  const handleResetCups = () => {
    window.electronAPI?.resetTodayCups()
  }

  const handleTestOverlay = () => {
    window.electronAPI?.triggerTestOverlay()
  }

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const progressPercent = totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0

  return (
    <div className="w-full h-screen p-3 select-none flex flex-col justify-between overflow-hidden bg-transparent">
      {/* Pure Translucent Acrylic Container */}
      <div className="w-full h-full glass-panel-pure rounded-[28px] p-5 flex flex-col justify-between relative shadow-2xl overflow-hidden text-white">
        
        {/* Header / Top Drag Region covering the entire area above divider */}
        <div className="app-drag-region cursor-move flex items-center justify-between pb-2.5 border-b border-white/15 -mx-1 px-1 flex-1-none">
          <div className="app-drag-region flex items-center gap-2 pointer-events-none">
            <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
            <span className="text-sm font-semibold tracking-wide text-white/90 drop-shadow-sm">
              喝一杯水
            </span>
          </div>

          <div className="app-no-drag flex items-center gap-1.5 cursor-default">
            {/* Calendar Icon Button to the left of minimize button */}
            <button
              onClick={() => setCurrentView(currentView === 'timer' ? 'calendar' : 'timer')}
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                currentView === 'calendar'
                  ? 'bg-cyan-500/80 text-white shadow-sm border border-cyan-300/40'
                  : 'bg-white/10 hover:bg-white/20 text-white/80'
              }`}
              title={currentView === 'calendar' ? '返回计时主界面' : '查看饮水日历'}
            >
              <Calendar className="w-3.5 h-3.5" />
            </button>

            {/* Minimize Button */}
            <button
              onClick={() => window.electronAPI?.minimizeWindow()}
              className="w-7 h-7 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white/80 transition-colors cursor-pointer"
              title="最小化到托盘"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            {/* Close Button */}
            <button
              onClick={() => window.electronAPI?.closeWindow()}
              className="w-7 h-7 rounded-full flex items-center justify-center bg-white/10 hover:bg-red-500/80 text-white/80 hover:text-white transition-colors cursor-pointer"
              title="关闭"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* View Switch: Calendar View vs Main Timer View */}
        {currentView === 'calendar' ? (
          <WaterCalendar
            history={history}
            todayLog={todayLog}
            targetCups={targetCups}
            onBack={() => setCurrentView('timer')}
          />
        ) : (
          <>
            {/* Finished Toast */}
            {roundsFinishedToast && (
              <div className="absolute top-14 left-5 right-5 bg-emerald-500/90 text-white text-xs py-2 px-3 rounded-xl backdrop-blur-md flex items-center gap-2 shadow-lg transition-all animate-bounce z-20 border border-emerald-300/30">
                <CheckCircle2 className="w-4 h-4" />
                <span>所有预定轮数已执行完毕，提醒已暂停！</span>
              </div>
            )}

            {/* Center Timer Display & Progress Circle */}
            <div className="my-1 flex flex-col items-center justify-center relative">
              <div className="relative w-44 h-44 flex items-center justify-center">
                {/* SVG Progress Circle */}
                <svg className="w-full h-full -rotate-90">
                  <defs>
                    <linearGradient id="timerRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#22d3ee" />
                      <stop offset="100%" stopColor="#0284c7" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="88"
                    cy="88"
                    r="76"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-white/10 fill-none"
                  />
                  <circle
                    cx="88"
                    cy="88"
                    r="76"
                    stroke="url(#timerRingGradient)"
                    strokeWidth="8"
                    strokeDasharray={477.5}
                    strokeDashoffset={477.5 - (477.5 * progressPercent) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-linear fill-none"
                  />
                </svg>

                {/* Time Text */}
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-3xl font-extrabold tracking-tight text-white font-mono drop-shadow-[0_2px_8px_rgba(0,0,0,0.3)]">
                    {formatTime(remainingSeconds)}
                  </span>
                  {roundsMode === 'fixed' && (
                    <span className="text-[11px] font-medium text-white/70 mt-0.5">
                      {`第 ${currentRound} / ${fixedRounds} 轮`}
                    </span>
                  )}
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center gap-3 mt-3">
                {!isRunning ? (
                  <button
                    onClick={handleStart}
                    className="app-no-drag px-6 py-2 rounded-2xl bg-cyan-500/80 hover:bg-cyan-400 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/30 border border-cyan-300/40 active:scale-95 transition-all cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>开始</span>
                  </button>
                ) : (
                  <button
                    onClick={handlePause}
                    className="app-no-drag px-6 py-2 rounded-2xl bg-amber-500/80 hover:bg-amber-400 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-amber-500/30 border border-amber-300/40 active:scale-95 transition-all cursor-pointer"
                  >
                    <Pause className="w-4 h-4 fill-current" />
                    <span>暂停</span>
                  </button>
                )}

                <button
                  onClick={handleReset}
                  className="app-no-drag p-2 rounded-2xl glass-button-pure text-white/90 active:scale-95 transition-all cursor-pointer"
                  title="重置"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Setting Controls */}
            <div className="space-y-2.5 my-1 glass-card-pure rounded-2xl p-3.5 shadow-sm">
              {/* 1. Interval Setting with Editable Input Box */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-white/80 font-medium">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>提醒间隔</span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="1"
                    max="120"
                    value={intervalMinutes}
                    disabled={isRunning}
                    onChange={(e) => {
                      const val = Number(e.target.value)
                      setIntervalMinutes(val)
                      setIntervalInput(String(val))
                      window.electronAPI?.updateSettings({ intervalMinutes: val })
                    }}
                    className="w-20 accent-cyan-400 cursor-pointer disabled:opacity-50"
                  />

                  {isEditingInterval && !isRunning ? (
                    <div className="inline-flex items-center gap-1">
                      <input
                        type="number"
                        min="1"
                        max="120"
                        autoFocus
                        value={intervalInput}
                        onChange={(e) => setIntervalInput(e.target.value)}
                        onBlur={handleIntervalSubmit}
                        onKeyDown={handleIntervalKeyDown}
                        className="w-12 h-6 bg-white/20 border border-cyan-400/60 rounded px-1 text-xs font-bold text-center text-cyan-300 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                      />
                      <span className="text-xs text-white/70">分</span>
                    </div>
                  ) : (
                    <button
                      disabled={isRunning}
                      onClick={() => {
                        if (!isRunning) {
                          setIntervalInput(String(intervalMinutes))
                          setIsEditingInterval(true)
                        }
                      }}
                      className="group inline-flex items-center gap-1 text-xs font-semibold text-white px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 transition-all cursor-pointer disabled:opacity-50"
                      title="点击直接输入 1~120 分钟"
                    >
                      <span className="font-mono">{intervalMinutes} 分钟</span>
                      <Edit3 className="w-2.5 h-2.5 opacity-40 group-hover:opacity-100 text-cyan-300" />
                    </button>
                  )}
                </div>
              </div>

              {/* 2. Rounds Setting with Input Box placed on the LEFT of "无限制" */}
              <div className="flex items-center justify-between pt-1.5 border-t border-white/10">
                <div className="flex items-center gap-1.5 text-xs text-white/80 font-medium">
                  <Repeat className="w-3.5 h-3.5 text-cyan-400" />
                  <span>提醒轮数</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {roundsMode === 'fixed' && (
                    <div className="flex items-center gap-1 mr-1">
                      <input
                        type="number"
                        min="1"
                        max="50"
                        disabled={isRunning}
                        value={roundsInput}
                        onChange={(e) => {
                          setRoundsInput(e.target.value)
                          handleFixedRoundsSubmit(e.target.value)
                        }}
                        onBlur={() => handleFixedRoundsSubmit(roundsInput)}
                        className="w-12 h-6 bg-white/20 border border-cyan-400/60 rounded px-1 text-xs font-bold text-center text-cyan-300 focus:outline-none focus:ring-1 focus:ring-cyan-400 disabled:opacity-50"
                        title="输入指定的提醒轮数 (1~50)"
                      />
                      <span className="text-xs text-white/70">轮</span>
                    </div>
                  )}

                  <button
                    disabled={isRunning}
                    onClick={() => handleRoundsModeChange('infinite')}
                    className={`px-2.5 py-1 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      roundsMode === 'infinite'
                        ? 'bg-cyan-500/80 text-white shadow-sm border border-cyan-300/40'
                        : 'bg-white/10 text-white/60 hover:text-white'
                    }`}
                  >
                    无限制
                  </button>

                  <button
                    disabled={isRunning}
                    onClick={() => handleRoundsModeChange('fixed')}
                    className={`px-2.5 py-1 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      roundsMode === 'fixed'
                        ? 'bg-cyan-500/80 text-white shadow-sm border border-cyan-300/40'
                        : 'bg-white/10 text-white/60 hover:text-white'
                    }`}
                  >
                    指定轮数
                  </button>
                </div>
              </div>
            </div>

            {/* 3 & 4. Today Stats Card with editable Target Cups & no ml display */}
            <WaterStats
              todayCups={todayCups}
              targetCups={targetCups}
              onAddCup={handleAddCup}
              onResetCups={handleResetCups}
              onUpdateTargetCups={handleTargetCupsUpdate}
            />
          </>
        )}
      </div>
    </div>
  )
}
