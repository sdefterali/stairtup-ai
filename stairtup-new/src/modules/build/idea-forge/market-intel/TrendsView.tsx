import { Card, Button } from '@/shared/ui'

interface Props {
  trends: string[]
  onChange: (trends: string[]) => void
  onAIDiscover: () => void
  isDiscovering: boolean
}

export default function TrendsView({ trends, onChange, onAIDiscover, isDiscovering }: Props) {
  function removeTrend(index: number) {
    onChange(trends.filter((_, i) => i !== index))
  }

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Market Trends</h3>
        <Button variant="secondary" size="sm" onClick={onAIDiscover} loading={isDiscovering}>
          AI Discover
        </Button>
      </div>

      {trends.length === 0 ? (
        <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">
          No trends identified yet. Use AI Discover to find market trends.
        </p>
      ) : (
        <ul className="space-y-2">
          {trends.map((trend, i) => (
            <li
              key={i}
              className="flex items-start justify-between gap-2 p-2 rounded-lg bg-gray-50 dark:bg-gray-800/50"
            >
              <div className="flex items-start gap-2">
                <span className="text-primary mt-0.5 text-sm">📈</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">{trend}</span>
              </div>
              <button
                onClick={() => removeTrend(i)}
                className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
