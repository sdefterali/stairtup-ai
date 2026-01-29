import { Card, ProgressRing } from '@/shared/ui'
import { useProgressStore } from '@/core/store/progressStore'
import { getXPDisplay } from '@/modules/progress/levelSystem'

export default function ProgressRingWidget() {
  const { totalXP, overallProgress, isAnimatingLevelUp, animatedXP } = useProgressStore()

  // Use animated XP during level-up animation, otherwise use actual XP
  const displayXP = isAnimatingLevelUp ? animatedXP : totalXP

  // Get all XP display info from engine
  const { currentXP, neededXP, percentage, currentLevel, nextLevel } = getXPDisplay(displayXP)

  return (
    <Card padding="lg" className="flex flex-col items-center text-center">
      <ProgressRing
        value={overallProgress}
        size={160}
        strokeWidth={10}
        label="Overall"
        sublabel="Progress"
      />

      <div className="mt-6 animate-scale-in animation-delay-200">
        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 transition-all duration-500">
          Level {currentLevel.level} — {currentLevel.name}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 transition-all duration-500">
          {displayXP.toLocaleString()} XP
        </p>
      </div>

      {nextLevel && neededXP > 0 && (
        <div className="mt-4 w-full max-w-[220px]">
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
            <span>{currentXP} XP</span>
            <span>{neededXP} XP</span>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-coral transition-all duration-[2000ms] ease-out"
              style={{ width: `${percentage}%` }}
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
