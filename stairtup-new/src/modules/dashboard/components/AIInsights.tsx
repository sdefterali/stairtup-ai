import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Button, Spinner } from '@/shared/ui'
import { useProjectStore } from '@/core/store/projectStore'
import { getIdeaForgeData } from '@/modules/build/idea-forge/api'
import type { FastInsight } from '@/modules/onboarding/api'

export default function AIInsights() {
  const navigate = useNavigate()
  const activeProject = useProjectStore((s) => s.activeProject)
  const [fastInsight, setFastInsight] = useState<FastInsight | null>(null)
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)

  useEffect(() => {
    if (!activeProject) return

    let unsubscribe: (() => void) | undefined

    async function loadInsight() {
      try {
        // Try loading from Firestore
        const data = await getIdeaForgeData(activeProject!.id)

        if (data?.fastInsight) {
          setFastInsight(data.fastInsight)
          setAnalyzing(false)
        } else {
          // No insight yet - show analyzing state
          setAnalyzing(true)

          // Set up polling (every 2s for 30s max)
          let attempts = 0
          const pollInterval = setInterval(async () => {
            attempts++
            const freshData = await getIdeaForgeData(activeProject!.id)
            if (freshData?.fastInsight) {
              setFastInsight(freshData.fastInsight)
              setAnalyzing(false)
              clearInterval(pollInterval)
            }
            if (attempts >= 15) {
              // Timeout after 30s
              setAnalyzing(false)
              clearInterval(pollInterval)
            }
          }, 2000)

          unsubscribe = () => clearInterval(pollInterval)
        }
      } catch (error) {
        console.error('[AIInsights] Load error:', error)
      } finally {
        setLoading(false)
      }
    }

    loadInsight()
    return () => unsubscribe?.()
  }, [activeProject])

  if (loading) {
    return (
      <Card padding="lg">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-800 rounded w-24"></div>
          <div className="h-8 bg-gray-800 rounded"></div>
        </div>
      </Card>
    )
  }

  if (analyzing) {
    return (
      <Card padding="lg" className="relative overflow-hidden">
        {/* Animated gradient background */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-primary-light/10 to-primary/10 animate-pulse"></div>

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Spinner size="sm" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                AI is Analyzing...
              </h3>
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Our AI is reviewing your startup idea. This takes about 5 seconds.
          </p>

          {/* Fast insight placeholder */}
          <div className="space-y-3">
            <div className="h-4 bg-gray-800/50 rounded w-full animate-pulse"></div>
            <div className="h-4 bg-gray-800/50 rounded w-3/4 animate-pulse"></div>
          </div>
        </div>
      </Card>
    )
  }

  if (!fastInsight) {
    return (
      <Card padding="lg">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            AI Insights
          </h3>
          <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-smooth">
            <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 16 16">
              <circle cx="8" cy="3" r="1.5"/>
              <circle cx="8" cy="8" r="1.5"/>
              <circle cx="8" cy="13" r="1.5"/>
            </svg>
          </button>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          No analysis yet. Run a deep analysis in Idea Forge.
        </p>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => navigate('/build/idea-forge')}
        >
          Analyze Idea
        </Button>
      </Card>
    )
  }

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <span className="text-xl">🤖</span>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            AI Insights
          </h3>
        </div>
        <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 16 16">
            <circle cx="8" cy="3" r="1.5"/>
            <circle cx="8" cy="8" r="1.5"/>
            <circle cx="8" cy="13" r="1.5"/>
          </svg>
        </button>
      </div>

      {/* Score badge */}
      <div className="flex items-center justify-center mb-6">
        <div className="relative animate-scale-in">
          <svg className="w-24 h-24 transform -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="44"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-gray-700"
            />
            <circle
              cx="48"
              cy="48"
              r="44"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 44}`}
              strokeDashoffset={`${2 * Math.PI * 44 * (1 - fastInsight.score / 100)}`}
              className="text-primary transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold text-gray-100 animate-scale-in animation-delay-200">
              {fastInsight.score}
            </span>
          </div>
        </div>
      </div>

      {/* Quick observations */}
      <div className="space-y-3 mb-6 animate-fade-in-up animation-delay-200">
        {fastInsight.observations.map((obs, i) => (
          <div key={i} className="flex items-start gap-2">
            <span className="text-primary mt-0.5 text-base">•</span>
            <p className="text-sm text-gray-300 flex-1">{obs}</p>
          </div>
        ))}
      </div>

      {/* CTA */}
      <Button
        size="sm"
        variant="primary"
        onClick={() => navigate('/build/idea-forge')}
        className="w-full"
      >
        Deep Analyze
      </Button>
    </Card>
  )
}
