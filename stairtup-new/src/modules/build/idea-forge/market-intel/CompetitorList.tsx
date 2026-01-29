import { Button } from '@/shared/ui'
import type { Competitor } from '../types'
import CompetitorCard from './CompetitorCard'

interface Props {
  competitors: Competitor[]
  onChange: (competitors: Competitor[]) => void
  onAIResearch: () => void
  isResearching: boolean
}

export default function CompetitorList({ competitors, onChange, onAIResearch, isResearching }: Props) {
  function addCompetitor() {
    onChange([...competitors, { name: '', strength: '', weakness: '' }])
  }

  function removeCompetitor(index: number) {
    onChange(competitors.filter((_, i) => i !== index))
  }

  function editCompetitor(index: number, updated: Competitor) {
    const next = [...competitors]
    next[index] = updated
    onChange(next)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          Competitors ({competitors.length})
        </h3>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onAIResearch} loading={isResearching}>
            AI Research
          </Button>
          <Button variant="ghost" size="sm" onClick={addCompetitor}>
            + Add
          </Button>
        </div>
      </div>

      {competitors.length === 0 ? (
        <div className="text-center py-8 text-sm text-gray-400 dark:text-gray-500">
          No competitors added yet. Use AI Research or add manually.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {competitors.map((comp, i) => (
            <CompetitorCard
              key={i}
              competitor={comp}
              onRemove={() => removeCompetitor(i)}
              onEdit={(updated) => editCompetitor(i, updated)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
