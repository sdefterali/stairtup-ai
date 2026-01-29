import { useNavigate } from 'react-router-dom'
import { Card } from '@/shared/ui'
import { useProgressStore } from '@/core/store/progressStore'

interface Suggestion {
  title: string
  description: string
  path: string
  icon: string
  priority: number
}

function getSuggestions(moduleProgress: Record<string, number>): Suggestion[] {
  const suggestions: Suggestion[] = []

  const ideaForge = moduleProgress['idea-forge'] ?? 0
  if (ideaForge === 0) {
    suggestions.push({
      title: 'Start Your Idea',
      description: 'Define your startup idea in the Core Profile to begin your journey.',
      path: '/build/idea-forge',
      icon: '💡',
      priority: 1,
    })
  } else if (ideaForge < 50) {
    suggestions.push({
      title: 'Continue Idea Forge',
      description: 'You\'re making progress! Keep building your startup foundation.',
      path: '/build/idea-forge',
      icon: '🔥',
      priority: 2,
    })
  } else if (ideaForge < 100) {
    suggestions.push({
      title: 'Validate Your Idea',
      description: 'Run validation tests and interview potential customers.',
      path: '/build/idea-forge',
      icon: '🧪',
      priority: 3,
    })
  }

  const growth = moduleProgress['growth-engine'] ?? 0
  if (ideaForge >= 50 && growth === 0) {
    suggestions.push({
      title: 'Plan Your Growth',
      description: 'Set up growth strategies and user acquisition plans.',
      path: '/build/growth-engine',
      icon: '📈',
      priority: 4,
    })
  }

  if (suggestions.length === 0) {
    suggestions.push({
      title: 'Talk to Spark',
      description: 'Chat with your AI mentor for personalized guidance.',
      path: '/mentor',
      icon: '💬',
      priority: 10,
    })
  }

  return suggestions.sort((a, b) => a.priority - b.priority).slice(0, 3)
}

export default function WhatsNext() {
  const navigate = useNavigate()
  const { moduleProgress } = useProgressStore()
  const suggestions = getSuggestions(moduleProgress)

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <span className="text-xl">✨</span>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            What's Next
          </h3>
        </div>
        <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-smooth">
          <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 16 16">
            <circle cx="8" cy="3" r="1.5"/>
            <circle cx="8" cy="8" r="1.5"/>
            <circle cx="8" cy="13" r="1.5"/>
          </svg>
        </button>
      </div>
      <div className="space-y-4">
        {suggestions.map((s) => (
          <div
            key={s.path}
            className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 hover-lift transition-smooth cursor-pointer"
            onClick={() => navigate(s.path)}
          >
            <span className="text-2xl flex-shrink-0">{s.icon}</span>
            <div className="flex-1 min-w-0">
              <p className="text-base font-medium text-gray-900 dark:text-gray-100">
                {s.title}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {s.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
