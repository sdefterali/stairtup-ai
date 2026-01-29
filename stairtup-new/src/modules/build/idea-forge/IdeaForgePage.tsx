import { useNavigate } from 'react-router-dom'
import { Card, Badge, ProgressBar } from '@/shared/ui'

const SUB_MODULES = [
  {
    id: 'core-profile',
    name: 'Core Profile',
    description: 'Define your problem, solution, audience, and value proposition.',
    icon: '🧠',
    path: '/build/idea-forge/core-profile',
    ready: true,
  },
  {
    id: 'market-intel',
    name: 'Market Intel',
    description: 'TAM/SAM/SOM analysis, competitor landscape, market trends.',
    icon: '🌍',
    path: '/build/idea-forge/market-intel',
    ready: true,
  },
  {
    id: 'validation',
    name: 'Validation',
    description: 'Interview scripts, notes capture, validation scorecard.',
    icon: '🧪',
    path: '/build/idea-forge/validation',
    ready: true,
  },
  {
    id: 'pivot-lab',
    name: 'Pivot Lab',
    description: 'Strategy analysis, pivot suggestions, before/after comparison.',
    icon: '🔄',
    path: '/build/idea-forge/pivot-lab',
    ready: true,
  },
]

export default function IdeaForgePage() {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Idea Forge</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Build, validate, and refine your startup idea step by step.
        </p>
      </div>

      {/* Overall progress */}
      <Card padding="md">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Module Progress
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">0%</span>
        </div>
        <ProgressBar value={0} size="sm" />
      </Card>

      {/* Sub-modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SUB_MODULES.map((mod) => (
          <Card
            key={mod.id}
            hover={mod.ready}
            padding="lg"
            className={mod.ready ? '' : 'opacity-60'}
            onClick={mod.ready ? () => navigate(mod.path) : undefined}
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl">{mod.icon}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {mod.name}
                  </h3>
                  {!mod.ready && (
                    <Badge variant="default" size="sm">Coming Soon</Badge>
                  )}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {mod.description}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
