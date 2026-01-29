import { Card, Button, ProgressRing, ProgressBar, Spinner } from '@/shared/ui'
import type { IdeaAnalysis } from '../types'

interface Props {
  analysis: IdeaAnalysis | null
  isLoading: boolean
  onRerun: () => void
  onEdit: () => void
}

const SCORE_LABELS: Record<string, string> = {
  problemClarity: 'Problem Clarity',
  solutionViability: 'Solution Viability',
  marketPotential: 'Market Potential',
  uniqueValue: 'Unique Value',
  feasibility: 'Feasibility',
}

function getScoreVariant(score: number) {
  if (score >= 80) return 'success' as const
  if (score >= 60) return 'primary' as const
  if (score >= 40) return 'warning' as const
  return 'danger' as const
}

export default function AnalysisView({ analysis, isLoading, onRerun, onEdit }: Props) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Spinner size="lg" />
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Spark is analyzing your idea...
        </p>
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 dark:text-gray-400">No analysis available yet.</p>
        <Button className="mt-4" onClick={onRerun}>
          Run Analysis
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          Idea Analysis
        </h2>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={onEdit}>
            Edit Answers
          </Button>
          <Button variant="secondary" size="sm" onClick={onRerun}>
            Re-analyze
          </Button>
        </div>
      </div>

      {/* Overall Score */}
      <Card padding="lg" className="flex items-center gap-6">
        <ProgressRing
          value={analysis.overallScore}
          size={120}
          strokeWidth={8}
          label="Score"
        />
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            {analysis.overallScore >= 80
              ? 'Strong Idea!'
              : analysis.overallScore >= 60
                ? 'Promising Idea'
                : analysis.overallScore >= 40
                  ? 'Needs Work'
                  : 'Early Stage'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Your idea scored {analysis.overallScore}/100 across 5 dimensions.
          </p>
        </div>
      </Card>

      {/* Dimension Scores */}
      <Card padding="lg">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Score Breakdown
        </h3>
        <div className="space-y-3">
          {Object.entries(analysis.scores).map(([key, score]) => (
            <div key={key}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {SCORE_LABELS[key] || key}
                </span>
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  {score}/100
                </span>
              </div>
              <ProgressBar value={score} size="sm" variant={getScoreVariant(score)} />
            </div>
          ))}
        </div>
      </Card>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card padding="lg">
          <h3 className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 mb-3">
            Strengths
          </h3>
          <ul className="space-y-2">
            {analysis.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                <span className="text-emerald-500 mt-0.5">+</span>
                {s}
              </li>
            ))}
          </ul>
        </Card>

        <Card padding="lg">
          <h3 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-3">
            Weaknesses
          </h3>
          <ul className="space-y-2">
            {analysis.weaknesses.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                <span className="text-red-500 mt-0.5">-</span>
                {w}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Suggestions */}
      <Card padding="lg">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
          Suggestions
        </h3>
        <ul className="space-y-2">
          {analysis.suggestions.map((s, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
              <span className="text-primary mt-0.5">→</span>
              {s}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
