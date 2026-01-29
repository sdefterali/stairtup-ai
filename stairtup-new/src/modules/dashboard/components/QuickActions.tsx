import { useNavigate } from 'react-router-dom'
import { Card } from '@/shared/ui'

const ACTIONS = [
  { label: 'Idea Forge', icon: '💡', path: '/build/idea-forge', color: 'bg-primary/5 dark:bg-primary/10' },
  { label: 'Chat with Spark', icon: '💬', path: '/mentor', color: 'bg-primary/5 dark:bg-primary/10' },
  { label: 'Growth Engine', icon: '📈', path: '/build/growth-engine', color: 'bg-emerald-50 dark:bg-emerald-900/20' },
  { label: 'Pitch Deck', icon: '🎤', path: '/build/pitch-deck', color: 'bg-amber-50 dark:bg-amber-900/20' },
]

export default function QuickActions() {
  const navigate = useNavigate()

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Quick Actions
        </h3>
        <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-smooth">
          <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 16 16">
            <circle cx="8" cy="3" r="1.5"/>
            <circle cx="8" cy="8" r="1.5"/>
            <circle cx="8" cy="13" r="1.5"/>
          </svg>
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {ACTIONS.map((a) => (
          <button
            key={a.path}
            onClick={() => navigate(a.path)}
            className={`flex flex-col items-center gap-3 p-4 rounded-lg ${a.color} hover-lift transition-smooth text-center`}
          >
            <span className="text-3xl">{a.icon}</span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
              {a.label}
            </span>
          </button>
        ))}
      </div>
    </Card>
  )
}
