import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Droplets, Check, X, Sparkles, Clock, CupSoda } from 'lucide-react'

interface ElectronWindow extends Window {
  electronAPI?: any
}

declare const window: ElectronWindow

export default function ReminderOverlay() {
  const [timeStr, setTimeStr] = useState('')
  const [todayCups, setTodayCups] = useState(0)
  const [roundInfo, setRoundInfo] = useState<string>('')

  useEffect(() => {
    const updateClock = () => {
      const now = new Date()
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      const seconds = String(now.getSeconds()).padStart(2, '0')
      setTimeStr(`${hours}:${minutes}:${seconds}`)
    }

    updateClock()
    const timer = setInterval(updateClock, 1000)

    if (window.electronAPI) {
      window.electronAPI.getState().then((state: any) => {
        setTodayCups(state.todayLog.count)
      })

      const unsub = window.electronAPI.onOverlayTriggered((data: any) => {
        setTodayCups(data.cupsToday)
        if (!data.status.isInfinite) {
          setRoundInfo(`第 ${data.status.currentRound} / ${data.status.totalRounds} 轮`)
        } else {
          setRoundInfo('')
        }
      })

      return () => {
        clearInterval(timer)
        unsub?.()
      }
    }

    return () => clearInterval(timer)
  }, [])

  const handleDrink = () => {
    window.electronAPI?.respondOverlay('drink')
  }

  const handleSkip = () => {
    window.electronAPI?.respondOverlay('skip')
  }

  return (
    <div className="w-screen h-screen overlay-acrylic flex flex-col items-center justify-between p-12 text-white select-none overflow-hidden relative">
      
      {/* Top Header info */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="flex items-center gap-3 px-5 py-2 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 shadow-xl"
      >
        <Clock className="w-4 h-4 text-cyan-300" />
        <span className="text-sm font-medium tracking-wide text-white/90">当前时间 {timeStr}</span>
        {roundInfo && (
          <>
            <span className="text-white/30">•</span>
            <span className="text-sm text-cyan-200">{roundInfo}</span>
          </>
        )}
      </motion.div>

      {/* Center Animation & Message */}
      <div className="flex flex-col items-center justify-center relative my-auto">
        
        {/* Ripple / Pulsing Rings behind the icon */}
        <div className="relative flex items-center justify-center mb-8">
          <div className="absolute w-64 h-64 rounded-full bg-cyan-500/20 animate-ping opacity-60 pointer-events-none" style={{ animationDuration: '3s' }} />
          <div className="absolute w-80 h-80 rounded-full bg-blue-500/15 animate-pulse opacity-80 pointer-events-none" style={{ animationDuration: '4s' }} />
          <div className="absolute w-44 h-44 rounded-full bg-cyan-400/30 blur-2xl pointer-events-none" />

          {/* Main Breathing Water Droplet Card */}
          <motion.div
            animate={{
              scale: [1, 1.06, 1],
              rotate: [0, 1.5, -1.5, 0],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="relative w-36 h-36 rounded-full bg-gradient-to-tr from-blue-600/80 to-cyan-400/80 backdrop-blur-2xl p-0.5 shadow-2xl shadow-cyan-500/30 border border-white/40 flex items-center justify-center"
          >
            <Droplets className="w-16 h-16 text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.3)]" />
          </motion.div>
        </div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-4xl md:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white to-white/80 drop-shadow-sm mb-3 text-center"
        >
          该喝杯水休息一下啦
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-base md:text-lg text-white/70 text-center max-w-md font-normal mb-6"
        >
          站起身动一动，活动肩膀，补充水分保持好状态 💧
        </motion.p>

        {/* Today's Cups Pill */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl"
        >
          <CupSoda className="w-5 h-5 text-cyan-300" />
          <span className="text-sm font-medium text-white/80">今天已喝：</span>
          <span className="text-xl font-extrabold text-cyan-300">{todayCups}</span>
          <span className="text-sm text-white/80">杯水</span>
        </motion.div>
      </div>

      {/* Bottom Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.4 }}
        className="flex items-center justify-center gap-6 w-full max-w-md mb-4"
      >
        {/* Drink Button */}
        <button
          onClick={handleDrink}
          className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 active:scale-95 transition-all text-white font-semibold text-base flex items-center justify-center gap-2.5 shadow-xl shadow-cyan-500/30 border border-white/30 backdrop-blur-xl group cursor-pointer"
        >
          <Check className="w-5 h-5 transition-transform group-hover:scale-110" />
          <span>喝了一杯</span>
        </button>

        {/* Skip Button */}
        <button
          onClick={handleSkip}
          className="flex-1 py-4 px-6 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white/80 hover:text-white font-semibold text-base flex items-center justify-center gap-2.5 shadow-lg border border-white/15 backdrop-blur-xl group cursor-pointer"
        >
          <X className="w-5 h-5 transition-transform group-hover:scale-110 text-white/60 group-hover:text-white" />
          <span>本次跳过</span>
        </button>
      </motion.div>
    </div>
  )
}
