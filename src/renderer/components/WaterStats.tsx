import React, { useState } from 'react'
import { Droplet, Flame, Edit3, RotateCcw } from 'lucide-react'

interface WaterStatsProps {
  todayCups: number
  targetCups: number
  onAddCup: () => void
  onResetCups: () => void
  onUpdateTargetCups: (cups: number) => void
}

export default function WaterStats({
  todayCups,
  targetCups,
  onAddCup,
  onResetCups,
  onUpdateTargetCups
}: WaterStatsProps) {
  const [isEditingTarget, setIsEditingTarget] = useState(false)
  const [targetInput, setTargetInput] = useState(String(targetCups))

  const percentage = Math.min(100, Math.round((todayCups / Math.max(1, targetCups)) * 100))

  const handleTargetSubmit = () => {
    const num = parseInt(targetInput, 10)
    if (!isNaN(num) && num > 0) {
      onUpdateTargetCups(num)
    } else {
      setTargetInput(String(targetCups))
    }
    setIsEditingTarget(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTargetSubmit()
    } else if (e.key === 'Escape') {
      setTargetInput(String(targetCups))
      setIsEditingTarget(false)
    }
  }

  return (
    <div className="glass-card-pure rounded-2xl p-4 shadow-lg text-white">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
            <Droplet className="w-4 h-4 fill-current" />
          </div>
          <div>
            <h3 className="text-[11px] font-semibold text-white/70 uppercase tracking-wider">今日饮水</h3>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-white tracking-tight drop-shadow-sm">{todayCups}</span>
              <span className="text-xs text-white/60">/</span>
              
              {isEditingTarget ? (
                <div className="inline-flex items-center gap-1">
                  <input
                    type="number"
                    min="1"
                    max="50"
                    autoFocus
                    value={targetInput}
                    onChange={(e) => setTargetInput(e.target.value)}
                    onBlur={handleTargetSubmit}
                    onKeyDown={handleKeyDown}
                    className="w-12 h-6 bg-white/20 border border-cyan-400/60 rounded px-1 text-xs font-bold text-center text-cyan-300 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                  />
                  <span className="text-xs text-white/60">杯</span>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setTargetInput(String(targetCups))
                    setIsEditingTarget(true)
                  }}
                  className="group inline-flex items-center gap-1 text-xs text-white/80 hover:text-cyan-300 transition-colors cursor-pointer"
                  title="点击修改今日目标杯数"
                >
                  <span className="font-semibold underline decoration-dotted decoration-white/40 group-hover:decoration-cyan-300">
                    {targetCups} 杯
                  </span>
                  <Edit3 className="w-2.5 h-2.5 opacity-40 group-hover:opacity-100" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons: Add 1 cup & Reset */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onAddCup}
            className="app-no-drag px-3 py-1.5 rounded-xl bg-cyan-500/30 hover:bg-cyan-500/50 text-cyan-200 hover:text-white text-xs font-semibold transition-all border border-cyan-400/40 shadow-sm active:scale-95 flex items-center gap-1 cursor-pointer"
          >
            <span>+ 记1杯</span>
          </button>

          <button
            onClick={onResetCups}
            className="app-no-drag p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white/60 hover:text-white text-xs transition-all border border-white/15 shadow-sm active:scale-95 flex items-center justify-center cursor-pointer"
            title="重置今日饮水杯数"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden border border-white/10">
        <div
          className="bg-gradient-to-r from-cyan-400 to-blue-500 h-full rounded-full transition-all duration-500 ease-out shadow-[0_0_12px_rgba(6,182,212,0.6)]"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex items-center justify-between mt-2.5 text-[11px] text-white/75 font-medium">
        <span className="flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          已达成 {percentage}%
        </span>
      </div>
    </div>
  )
}
