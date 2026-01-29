import { Card, Button } from '@/shared/ui'

interface Props {
  tam: number | null
  sam: number | null
  som: number | null
  onChange: (field: 'tam' | 'sam' | 'som', value: number | null) => void
  onAIEstimate: () => void
  isEstimating: boolean
}

function formatCurrency(val: number | null): string {
  if (val === null) return ''
  if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(1)}B`
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(0)}M`
  if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}K`
  return `$${val}`
}

function parseInput(val: string): number | null {
  const clean = val.replace(/[^0-9]/g, '')
  return clean ? parseInt(clean, 10) : null
}

export default function MarketSizer({ tam, sam, som, onChange, onAIEstimate, isEstimating }: Props) {
  const sizes = [
    { key: 'tam' as const, label: 'TAM', sublabel: 'Total Addressable Market', value: tam, color: 'bg-[var(--color-chart-mint)]' },
    { key: 'sam' as const, label: 'SAM', sublabel: 'Serviceable Addressable Market', value: sam, color: 'bg-[var(--color-chart-yellow)]' },
    { key: 'som' as const, label: 'SOM', sublabel: 'Serviceable Obtainable Market', value: som, color: 'bg-[var(--color-chart-coral)]' },
  ]

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Market Size</h3>
        <Button variant="secondary" size="sm" onClick={onAIEstimate} loading={isEstimating}>
          AI Estimate
        </Button>
      </div>

      {/* Visual bars */}
      <div className="space-y-3 mb-6">
        {sizes.map((s) => {
          const maxVal = tam || 1
          const pct = s.value ? Math.min((s.value / maxVal) * 100, 100) : 0
          return (
            <div key={s.key}>
              <div className="flex items-center justify-between mb-1">
                <div>
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{s.label}</span>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 ml-1">{s.sublabel}</span>
                </div>
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  {formatCurrency(s.value)}
                </span>
              </div>
              <div className="h-3 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${s.color} transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-3 gap-3">
        {sizes.map((s) => (
          <div key={s.key}>
            <label className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase">
              {s.label} ($)
            </label>
            <input
              type="text"
              value={s.value?.toLocaleString() ?? ''}
              onChange={(e) => onChange(s.key, parseInput(e.target.value))}
              placeholder="0"
              className="mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        ))}
      </div>
    </Card>
  )
}
