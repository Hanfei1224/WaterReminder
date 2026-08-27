import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Droplet, ArrowLeft, ChevronDown, Check } from 'lucide-react'

export interface WaterLog {
  date: string // YYYY-MM-DD
  count: number
  timestamps?: string[]
}

interface WaterCalendarProps {
  history: WaterLog[]
  todayLog: WaterLog
  targetCups: number
  onBack: () => void
}

export default function WaterCalendar({
  history,
  todayLog,
  targetCups,
  onBack
}: WaterCalendarProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Map of all logs for quick lookup by YYYY-MM-DD
  const logsMap = new Map<string, number>()
  history.forEach((h) => {
    if (h.date) logsMap.set(h.date, h.count)
  })
  if (todayLog?.date) {
    logsMap.set(todayLog.date, todayLog.count)
  }

  // Collect all months that have drinking records (count > 0), plus current month
  const now = new Date()
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  const validMonthKeysSet = new Set<string>()
  validMonthKeysSet.add(currentMonthKey)

  logsMap.forEach((count, dateStr) => {
    if (count > 0 && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      const monthKey = dateStr.slice(0, 7)
      validMonthKeysSet.add(monthKey)
    }
  })

  // Sort months descending (latest first)
  const sortedMonthKeys = Array.from(validMonthKeysSet).sort((a, b) => b.localeCompare(a))

  const monthOptions = sortedMonthKeys.map((key) => {
    const [yStr, mStr] = key.split('-')
    const y = parseInt(yStr, 10)
    const m = parseInt(mStr, 10) - 1
    return {
      key,
      year: y,
      month: m,
      label: `${y}年${m + 1}月`
    }
  })

  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(currentMonthKey)
  const [hoveredDayData, setHoveredDayData] = useState<{
    dateStr: string
    cups: number
    target: number
  } | null>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isDropdownOpen])

  const currentMonthInfo =
    monthOptions.find((m) => m.key === selectedMonthKey) || monthOptions[0] || {
      key: currentMonthKey,
      year: now.getFullYear(),
      month: now.getMonth(),
      label: `${now.getFullYear()}年${now.getMonth() + 1}月`
    }

  // Build calendar grid for selected month
  const year = currentMonthInfo.year
  const month = currentMonthInfo.month

  // Days in current month
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  // First day of week (Monday as 0: 0=Mon, ..., 6=Sun)
  const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7

  const calendarCells: Array<{ day: number; dateStr: string } | null> = []
  // Empty leading cells
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarCells.push(null)
  }
  // Month day cells
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    calendarCells.push({ day: d, dateStr })
  }

  const weekLabels = ['一', '二', '三', '四', '五', '六', '日']
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

  return (
    <div className="flex-1 flex flex-col justify-between overflow-hidden relative select-none">
      {/* Top Header: Back Button & Translucent Frosted Glass Styled Month Dropdown */}
      <div className="flex items-center justify-between mt-1 mb-2 bg-white/5 rounded-2xl px-2.5 py-1.5 border border-white/10 relative z-30">
        <button
          onClick={onBack}
          className="app-no-drag p-1.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-colors flex items-center gap-1 text-xs cursor-pointer"
          title="返回主界面"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>返回</span>
        </button>

        {/* Dropdown Menu with Matching Rounded-xl, Blue-border, Frosted Glass Texture */}
        <div ref={dropdownRef} className="app-no-drag relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 border border-cyan-400/60 text-cyan-300 text-xs font-bold py-1 px-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-cyan-400 cursor-pointer backdrop-blur-md shadow-sm transition-all"
          >
            <span>{currentMonthInfo.label}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-cyan-300 transition-transform duration-200 ${
                isDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-1.5 z-50 rounded-xl bg-slate-900/90 backdrop-blur-xl border border-cyan-400/60 shadow-xl overflow-hidden py-1 min-w-[110px]"
              >
                {monthOptions.map((m) => {
                  const isSelected = m.key === selectedMonthKey
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => {
                        setSelectedMonthKey(m.key)
                        setIsDropdownOpen(false)
                      }}
                      className={`w-full px-3 py-1.5 text-xs font-bold transition-colors flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-500/30 text-cyan-300'
                          : 'text-white/80 hover:bg-white/15 hover:text-cyan-300'
                      }`}
                    >
                      <span>{m.label}</span>
                      {isSelected && <Check className="w-3 h-3 text-cyan-300" />}
                    </button>
                  )
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Calendar Grid Container */}
      <div
        className="glass-card-pure rounded-2xl p-3 shadow-inner flex-1 flex flex-col justify-around relative"
        onMouseLeave={() => setHoveredDayData(null)}
      >
        {/* Weekday Header */}
        <div className="grid grid-cols-7 gap-1 text-center mb-1 border-b border-white/10 pb-1">
          {weekLabels.map((w, idx) => (
            <span
              key={w}
              className={`text-[11px] font-semibold ${
                idx >= 5 ? 'text-cyan-300/70' : 'text-white/60'
              }`}
            >
              {w}
            </span>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1 flex-1 items-center">
          {calendarCells.map((cell, idx) => {
            if (!cell) {
              return <div key={`empty-${idx}`} className="h-8" />
            }

            const cups = logsMap.get(cell.dateStr) || 0
            const isToday = cell.dateStr === todayStr
            const isReached = cups >= targetCups && targetCups > 0
            const hasRecord = cups > 0

            return (
              <div
                key={cell.dateStr}
                onMouseEnter={() => {
                  setHoveredDayData({
                    dateStr: cell.dateStr,
                    cups,
                    target: targetCups
                  })
                }}
                className={`relative h-8 rounded-xl flex flex-col items-center justify-center transition-colors cursor-pointer ${
                  isToday
                    ? 'border border-cyan-400/80 bg-cyan-500/20'
                    : hasRecord
                    ? 'bg-white/10 hover:bg-white/20'
                    : 'hover:bg-white/5'
                }`}
              >
                <span
                  className={`text-xs font-medium ${
                    isToday
                      ? 'text-cyan-300 font-bold'
                      : hasRecord
                      ? 'text-white'
                      : 'text-white/40'
                  }`}
                >
                  {cell.day}
                </span>

                {/* Indicator Dot */}
                {hasRecord && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                      isReached ? 'bg-emerald-400' : 'bg-cyan-400'
                    }`}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-5 mt-2 text-xs text-white/80">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
          达标
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.6)]" />
          已喝水
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full border border-cyan-400" />
          今日
        </span>
      </div>

      {/* Centered Tooltip */}
      <div className="absolute inset-x-0 top-[132px] flex justify-center items-center pointer-events-none z-50">
        <AnimatePresence>
          {hoveredDayData && (
            <motion.div
              key="calendar-tooltip"
              initial={{ opacity: 0, scale: 0.94, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -6 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="bg-slate-950/95 backdrop-blur-2xl border border-cyan-400/60 rounded-2xl px-4 py-2.5 shadow-2xl text-white min-w-[170px] whitespace-nowrap pointer-events-none"
            >
              <div className="text-[11px] font-bold text-cyan-300 border-b border-white/15 pb-1 mb-1.5 flex items-center justify-center gap-1">
                <Droplet className="w-3 h-3 text-cyan-400 fill-current" />
                <span>{hoveredDayData.dateStr}</span>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex justify-between items-center gap-4">
                  <span className="text-white/70">当日喝水:</span>
                  <span className="font-bold text-white font-mono">
                    {hoveredDayData.cups} 杯
                  </span>
                </div>
                <div className="flex justify-between items-center gap-4">
                  <span className="text-white/70">设定任务:</span>
                  <span className="font-bold text-cyan-200 font-mono">
                    {hoveredDayData.target} 杯
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
