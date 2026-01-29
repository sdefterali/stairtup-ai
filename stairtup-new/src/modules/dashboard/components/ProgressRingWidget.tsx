import { Card, ProgressRing } from '@/shared/ui'
import { useProgressStore } from '@/core/store/progressStore'
import { getLevelForXP, getXPToNextLevel, getNextLevel } from '@/modules/progress/levelSystem'

export default function ProgressRingWidget() {
  const { totalXP, overallProgress, isAnimatingLevelUp, animationProgress } = useProgressStore()
  const currentLevel = getLevelForXP(totalXP)
  const nextLevel = getNextLevel(currentLevel.level)
  const { current, needed } = getXPToNextLevel(totalXP)

  // Use animation progress when leveling up, otherwise use overall progress
  const displayProgress = isAnimatingLevelUp ? animationProgress : overallProgress

  return (
    <Card padding="lg" className="flex flex-col items-center text-center">
      <ProgressRing
        value={displayProgress}
        size={160}
        strokeWidth={10}
        label={isAnimatingLevelUp ? "Leveling Up" : "Overall"}
        sublabel={isAnimatingLevelUp ? "" : "Progress"}
      />

      <div className="mt-6 animate-scale-in animation-delay-200">
        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Level {currentLevel.level} — {currentLevel.name}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {totalXP.toLocaleString()} XP
        </p>
      </div>

      {nextLevel && needed > 0 && (
        <div className="mt-4 w-full max-w-[220px]">
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
            <span>{current} XP</span>
            <span>{needed} XP</span>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-coral transition-all duration-[2000ms] ease-out"
              style={{ width: `${Math.round((current / needed) * 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            Next: {nextLevel.name} — {nextLevel.unlocks}
          </p>
        </div>
      )}

      {!nextLevel && (
        <p className="mt-4 text-base text-primary font-medium">Max level reached!</p>
      )}
    </Card>
  )
}
