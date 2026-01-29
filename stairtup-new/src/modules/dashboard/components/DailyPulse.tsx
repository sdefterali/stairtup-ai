import { Card } from '@/shared/ui'
import { useProgressStore } from '@/core/store/progressStore'
import { getStreakMultiplier } from '@/modules/progress/xpCalculator'

export default function DailyPulse() {
  const { currentStreak, longestStreak, lastActiveDate } = useProgressStore()
  const multiplier = getStreakMultiplier(currentStreak)

  const today = new Date().toISOString().split('T')[0]
  const isActiveToday = lastActiveDate === today

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Daily Pulse
        </h3>
        <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-smooth">
          <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 16 16">
            <circle cx="8" cy="3" r="1.5"/>
            <circle cx="8" cy="8" r="1.5"/>
            <circle cx="8" cy="13" r="1.5"/>
          </svg>
        </button>
      </div>
      <div className="space-y-4">
        {/* Streak */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{currentStreak >= 7 ? '🔥' : '📅'}</span>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 animate-scale-in">
                {currentStreak}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                day streak
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                Best: {longestStreak} days
              </p>
            </div>
          </div>
          {multiplier > 1 && (
            <span className="text-sm font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
              {multiplier}x XP
            </span>
          )}
        </div>

        {/* Today status */}
        <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
          <span className={`w-3 h-3 rounded-full flex-shrink-0 ${isActiveToday ? 'bg-success' : 'bg-gray-300 dark:bg-gray-700'}`} />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {isActiveToday
              ? 'You\'ve been active today!'
              : 'Complete an action to keep your streak going.'}
          </p>
        </div>
      </div>
    </Card>
  )
}
