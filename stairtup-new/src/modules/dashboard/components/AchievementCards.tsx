import { Card } from '@/shared/ui'
import { useProgressStore } from '@/core/store/progressStore'
import { BADGE_DEFINITIONS } from '@/modules/progress/constants'

const RARITY_STYLES: Record<string, string> = {
  common: 'border-gray-300 dark:border-gray-700',
  uncommon: 'border-emerald-400 dark:border-emerald-600',
  rare: 'border-blue-400 dark:border-blue-600',
  epic: 'border-primary dark:border-primary',
}

const RARITY_GLOW: Record<string, string> = {
  common: '',
  uncommon: 'shadow-emerald-100 dark:shadow-emerald-900/20',
  rare: 'shadow-blue-100 dark:shadow-blue-900/20',
  epic: 'shadow-primary/10 dark:shadow-primary/20',
}

export default function AchievementCards() {
  const { badges } = useProgressStore()
  const earnedIds = new Set(badges.map((b) => b.id))

  const earned = BADGE_DEFINITIONS.filter((b) => earnedIds.has(b.id))
  const locked = BADGE_DEFINITIONS.filter((b) => !earnedIds.has(b.id)).slice(0, 4)

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Achievements
        </h3>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 dark:text-gray-400 animate-scale-in">
            {earned.length}/{BADGE_DEFINITIONS.length}
          </span>
          <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-smooth">
            <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 16 16">
              <circle cx="8" cy="3" r="1.5"/>
              <circle cx="8" cy="8" r="1.5"/>
              <circle cx="8" cy="13" r="1.5"/>
            </svg>
          </button>
        </div>
      </div>

      {earned.length > 0 && (
        <div className="grid grid-cols-4 gap-3 mb-4">
          {earned.map((badge) => (
            <div
              key={badge.id}
              className={`flex flex-col items-center p-3 rounded-lg border-2 ${RARITY_STYLES[badge.rarity]} ${RARITY_GLOW[badge.rarity]} shadow-sm hover-lift transition-smooth cursor-pointer`}
              title={`${badge.name}: ${badge.description}`}
            >
              <span className="text-3xl">{badge.icon}</span>
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300 mt-2 text-center leading-tight">
                {badge.name}
              </span>
            </div>
          ))}
        </div>
      )}

      {earned.length === 0 && (
        <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">
          No badges earned yet. Start building to unlock achievements!
        </p>
      )}

      {locked.length > 0 && (
        <>
          <p className="text-xs uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">
            Next to unlock
          </p>
          <div className="grid grid-cols-4 gap-3">
            {locked.map((badge) => (
              <div
                key={badge.id}
                className="flex flex-col items-center p-3 rounded-lg border border-dashed border-gray-300 dark:border-gray-700 opacity-50"
                title={`${badge.name}: ${badge.description}`}
              >
                <span className="text-3xl grayscale">{badge.icon}</span>
                <span className="text-xs text-gray-400 dark:text-gray-500 mt-2 text-center leading-tight">
                  {badge.name}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </Card>
  )
}
