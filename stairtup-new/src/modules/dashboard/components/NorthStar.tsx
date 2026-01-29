import { Card } from '@/shared/ui'
import { useProjectStore } from '@/core/store/projectStore'
import { useProgressStore } from '@/core/store/progressStore'

export default function NorthStar() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const { totalXP, badges } = useProgressStore()

  const metrics = [
    {
      label: 'Stage',
      value: activeProject?.stage
        ? activeProject.stage.charAt(0).toUpperCase() + activeProject.stage.slice(1)
        : 'Idea',
      icon: '🚀',
    },
    {
      label: 'Total XP',
      value: totalXP.toLocaleString(),
      icon: '⚡',
    },
    {
      label: 'Badges',
      value: badges.length.toString(),
      icon: '🏅',
    },
    {
      label: 'Modules',
      value: activeProject?.activeModules?.length?.toString() ?? '0',
      icon: '📦',
    },
  ]

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          North Star
        </h3>
        <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-smooth">
          <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 16 16">
            <circle cx="8" cy="3" r="1.5"/>
            <circle cx="8" cy="8" r="1.5"/>
            <circle cx="8" cy="13" r="1.5"/>
          </svg>
        </button>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 hover-lift transition-smooth"
          >
            <span className="text-2xl">{m.icon}</span>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 leading-none animate-scale-in">
                {m.value}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{m.label}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
