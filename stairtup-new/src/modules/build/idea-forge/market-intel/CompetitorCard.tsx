import { Card } from '@/shared/ui'
import type { Competitor } from '../types'

interface Props {
  competitor: Competitor
  onRemove: () => void
  onEdit: (updated: Competitor) => void
}

export default function CompetitorCard({ competitor, onRemove, onEdit }: Props) {
  return (
    <Card padding="md">
      <div className="flex items-start justify-between mb-2">
        <input
          value={competitor.name}
          onChange={(e) => onEdit({ ...competitor, name: e.target.value })}
          className="text-sm font-semibold text-gray-900 dark:text-gray-100 bg-transparent border-none focus:outline-none focus:ring-0 p-0 w-full"
          placeholder="Competitor name"
        />
        <button
          onClick={onRemove}
          className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0 ml-2"
          title="Remove"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="space-y-2">
        <div>
          <label className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 uppercase">Strength</label>
          <input
            value={competitor.strength}
            onChange={(e) => onEdit({ ...competitor, strength: e.target.value })}
            className="w-full text-xs text-gray-600 dark:text-gray-400 bg-transparent border-none focus:outline-none p-0 mt-0.5"
            placeholder="Their key strength..."
          />
        </div>
        <div>
          <label className="text-[10px] font-medium text-red-600 dark:text-red-400 uppercase">Weakness</label>
          <input
            value={competitor.weakness}
            onChange={(e) => onEdit({ ...competitor, weakness: e.target.value })}
            className="w-full text-xs text-gray-600 dark:text-gray-400 bg-transparent border-none focus:outline-none p-0 mt-0.5"
            placeholder="Their key weakness..."
          />
        </div>
      </div>
    </Card>
  )
}
