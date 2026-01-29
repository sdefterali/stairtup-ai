import { Card, ProgressBar } from '@/shared/ui'
import { useProgressStore } from '@/core/store/progressStore'
import { MODULE_WEIGHTS } from '@/modules/progress/constants'

const MODULE_LABELS: Record<string, { name: string; icon: string }> = {
  'idea-forge': { name: 'Idea Forge', icon: '💡' },
  'growth-engine': { name: 'Growth Engine', icon: '📈' },
  'business-sim': { name: 'Business Sim', icon: '🧮' },
  'pitch-deck': { name: 'Pitch Deck', icon: '🎤' },
}

export default function ModuleProgressList() {
  const { moduleProgress } = useProgressStore()

  const modules = Object.keys(MODULE_WEIGHTS).map((id) => ({
    id,
    label: MODULE_LABELS[id]?.name ?? id,
    icon: MODULE_LABELS[id]?.icon ?? '📦',
    progress: moduleProgress[id] ?? 0,
    weight: MODULE_WEIGHTS[id],
  }))

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Module Progress
        </h3>
        <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-smooth">
          <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 16 16">
            <circle cx="8" cy="3" r="1.5"/>
            <circle cx="8" cy="8" r="1.5"/>
            <circle cx="8" cy="13" r="1.5"/>
          </svg>
        </button>
      </div>
      <div className="space-y-5">
        {modules.map((m) => (
          <div key={m.id}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-base text-gray-700 dark:text-gray-300">
                {m.icon} {m.label}
              </span>
              <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                {m.progress}%
              </span>
            </div>
            <ProgressBar
              value={m.progress}
              size="sm"
              variant={m.progress >= 100 ? 'success' : 'primary'}
            />
          </div>
        ))}
      </div>
    </Card>
  )
}
