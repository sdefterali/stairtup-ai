import { Card } from '@/shared/ui'
import { useProgressStore } from '@/core/store/progressStore'
import { BADGE_DEFINITIONS } from '@/modules/progress/constants'

interface FeedItem {
  id: string
  icon: string
  text: string
  time: string
}

function buildFeed(badges: { id: string; earnedAt: string }[]): FeedItem[] {
  const items: FeedItem[] = []

  for (const earned of badges) {
    const def = BADGE_DEFINITIONS.find((b) => b.id === earned.id)
    if (def) {
      items.push({
        id: earned.id,
        icon: def.icon,
        text: `Earned badge: ${def.name}`,
        time: formatRelative(earned.earnedAt),
      })
    }
  }

  if (items.length === 0) {
    items.push({
      id: 'welcome',
      icon: '👋',
      text: 'Welcome to Stairtup! Start building your startup.',
      time: 'Just now',
    })
  }

  return items.slice(0, 5)
}

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export default function NotificationFeed() {
  const { badges } = useProgressStore()
  const feed = buildFeed(badges)

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Recent Activity
        </h3>
        <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-smooth">
          <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 16 16">
            <circle cx="8" cy="3" r="1.5"/>
            <circle cx="8" cy="8" r="1.5"/>
            <circle cx="8" cy="13" r="1.5"/>
          </svg>
        </button>
      </div>
      <div className="space-y-3">
        {feed.map((item) => (
          <div
            key={item.id}
            className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 hover-lift transition-smooth cursor-pointer"
          >
            <span className="text-xl flex-shrink-0">{item.icon}</span>
            <div className="flex-1 min-w-0">
              <p className="text-base text-gray-700 dark:text-gray-300">{item.text}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{item.time}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
