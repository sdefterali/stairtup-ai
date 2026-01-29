import { useEffect, useState } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { getIdeaForgeData } from '../api'
import { suggest } from '@/core/ai-engine/engine'
import { toast, Card, Button, Badge } from '@/shared/ui'

interface PivotSuggestion {
  type: 'customer' | 'problem' | 'solution' | 'channel' | 'revenue'
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
}

const PIVOT_LABELS: Record<string, string> = {
  customer: 'Customer Pivot',
  problem: 'Problem Pivot',
  solution: 'Solution Pivot',
  channel: 'Channel Pivot',
  revenue: 'Revenue Pivot',
}

const IMPACT_VARIANT: Record<string, 'success' | 'warning' | 'danger'> = {
  high: 'success',
  medium: 'warning',
  low: 'danger',
}

export default function PivotLabPage() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const [suggestions, setSuggestions] = useState<PivotSuggestion[]>([])
  const [summary, setSummary] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [hasData, setHasData] = useState(false)

  useEffect(() => {
    if (!activeProject) return
    async function load() {
      const data = await getIdeaForgeData(activeProject!.id)
      if (data?.coreProfile && data.coreProfile.status === 'completed') {
        setHasData(true)
        const cp = data.coreProfile
        const mi = data.marketIntel
        setSummary(
          `Problem: ${cp.problem}\nSolution: ${cp.solution}\nAudience: ${cp.targetAudience}\nCategory: ${cp.category}` +
          (mi?.competitors?.length ? `\nCompetitors: ${mi.competitors.map((c) => c.name).join(', ')}` : '') +
          (data.validation?.interviews?.length ? `\nInterviews: ${data.validation.interviews.length}` : ''),
        )
      }
    }
    load()
  }, [activeProject])

  async function getPivotSuggestions() {
    if (!activeProject) return
    setIsLoading(true)
    try {
      const res = await suggest(
        activeProject.id,
        'idea-forge',
        `Based on this startup data, suggest 3-4 potential pivots. Return JSON array: [{"type": "customer|problem|solution|channel|revenue", "title": "...", "description": "...", "impact": "high|medium|low"}]\n\n${summary}`,
        { responseFormat: 'json' },
        'pivot-lab', // subModule identifier
      )
      const parsed = JSON.parse(res.content)
      if (Array.isArray(parsed)) {
        setSuggestions(parsed)
        toast.success('Pivot suggestions generated!')
      }
    } catch {
      toast.error('Could not generate suggestions.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!hasData) {
    return (
      <div className="text-center py-20">
        <p className="text-5xl mb-4">🔄</p>
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Pivot Lab</h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Complete your Core Profile first to unlock pivot analysis.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Pivot Lab</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Explore strategic pivots based on your data.
          </p>
        </div>
        <Button onClick={getPivotSuggestions} loading={isLoading}>
          {suggestions.length > 0 ? 'Refresh' : 'Get Suggestions'}
        </Button>
      </div>

      {suggestions.length === 0 && !isLoading ? (
        <Card padding="lg" className="text-center">
          <p className="text-sm text-gray-400 dark:text-gray-500 py-8">
            Click "Get Suggestions" to have AI analyze potential pivots for your startup.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {suggestions.map((s, i) => (
            <Card key={i} padding="lg">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                      {PIVOT_LABELS[s.type] || s.type}
                    </span>
                    <Badge variant={IMPACT_VARIANT[s.impact]} size="sm">
                      {s.impact} impact
                    </Badge>
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {s.title}
                  </h3>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{s.description}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
