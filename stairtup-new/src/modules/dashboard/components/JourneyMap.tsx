import { Card } from '@/shared/ui'
import { useProjectStore } from '@/core/store/projectStore'
import type { ProjectStage } from '@/modules/project/types'

const PHASES: { id: ProjectStage; label: string; icon: string }[] = [
  { id: 'idea', label: 'Idea', icon: '💡' },
  { id: 'validation', label: 'Validation', icon: '🧪' },
  { id: 'building', label: 'Building', icon: '🏗️' },
  { id: 'growth', label: 'Growth', icon: '📈' },
  { id: 'fundraising', label: 'Fundraising', icon: '💰' },
]

function getPhaseIndex(stage: ProjectStage): number {
  return PHASES.findIndex((p) => p.id === stage)
}

export default function JourneyMap() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const currentIndex = activeProject ? getPhaseIndex(activeProject.stage) : 0

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Startup Journey
        </h3>
        <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-smooth">
          <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 16 16">
            <circle cx="8" cy="3" r="1.5"/>
            <circle cx="8" cy="8" r="1.5"/>
            <circle cx="8" cy="13" r="1.5"/>
          </svg>
        </button>
      </div>
      <div className="flex items-center">
        {PHASES.map((phase, i) => {
          const isCompleted = i < currentIndex
          const isCurrent = i === currentIndex
          const isFuture = i > currentIndex

          return (
            <div key={phase.id} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center animate-scale-in" style={{ animationDelay: `${i * 100}ms` }}>
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-xl border-2 transition-all ${
                    isCompleted
                      ? 'bg-primary/10 border-primary'
                      : isCurrent
                        ? 'bg-primary border-primary ring-4 ring-primary/20'
                        : 'bg-gray-100 border-gray-300 dark:bg-gray-800 dark:border-gray-700'
                  }`}
                >
                  {isCompleted ? (
                    <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span className={isFuture ? 'grayscale opacity-50' : ''}>{phase.icon}</span>
                  )}
                </div>
                <span
                  className={`text-xs mt-2 font-medium ${
                    isCurrent
                      ? 'text-primary'
                      : isCompleted
                        ? 'text-gray-700 dark:text-gray-300'
                        : 'text-gray-400 dark:text-gray-500'
                  }`}
                >
                  {phase.label}
                </span>
              </div>
              {i < PHASES.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 mt-[-20px] ${
                    i < currentIndex
                      ? 'bg-primary'
                      : 'bg-gray-200 dark:bg-gray-800'
                  }`}
                />
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
