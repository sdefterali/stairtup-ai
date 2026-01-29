import { useState } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { useProductRoadmapStore } from '../store'
import { suggestFeatures } from '../api'
import type { Feature, FeatureCategory, FeatureSuggestion } from '../types'

interface AIFeatureSuggestionsModalProps {
  onClose: () => void
  onAccept: (feature: Feature) => void
}

export default function AIFeatureSuggestionsModal({ onClose, onAccept }: AIFeatureSuggestionsModalProps) {
  const { activeProject } = useProjectStore()
  const { features } = useProductRoadmapStore()
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<FeatureSuggestion[]>([])
  const [category, setCategory] = useState<FeatureCategory | 'all'>('all')
  const [count, setCount] = useState(5)

  const handleGenerate = async () => {
    if (!activeProject?.id) return

    setLoading(true)
    try {
      const projectDescription = `${activeProject.name}: ${activeProject.description}`

      const existingFeatures = Object.values(features).map((f) => f.title)

      const result = await suggestFeatures(activeProject.id, {
        projectDescription,
        existingFeatures,
        category: category === 'all' ? undefined : category,
        count,
      })

      setSuggestions(result)
    } catch (error) {
      console.error('[AIFeatureSuggestionsModal] Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAcceptSuggestion = (suggestion: FeatureSuggestion) => {
    const feature: Feature = {
      id: `feature-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: suggestion.title,
      description: suggestion.description,
      category: suggestion.category,
      status: 'backlog',
      priority: 'medium',
      rice: {
        reach: suggestion.estimatedReach,
        impact: suggestion.estimatedImpact,
        confidence: 80,
        effort: suggestion.estimatedEffort,
        score:
          (suggestion.estimatedReach * suggestion.estimatedImpact * 0.8) / suggestion.estimatedEffort,
      },
      dependencies: [],
      blockedBy: [],
      tags: ['ai-suggested'],
      userStories: [],
      notes: `AI Rationale: ${suggestion.rationale}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    onAccept(feature)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              <i className="fas fa-sparkles mr-2 text-purple-500"></i>
              AI Feature Suggestions
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <i className="fas fa-times text-xl"></i>
            </button>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as FeatureCategory | 'all')}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
              >
                <option value="all">All Categories</option>
                <option value="core">Core</option>
                <option value="growth">Growth</option>
                <option value="monetization">Monetization</option>
                <option value="retention">Retention</option>
                <option value="delight">Delight</option>
                <option value="technical">Technical</option>
                <option value="compliance">Compliance</option>
              </select>
            </div>

            <div className="flex-1">
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                Number of Suggestions
              </label>
              <select
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
              >
                <option value={3}>3 suggestions</option>
                <option value={5}>5 suggestions</option>
                <option value={10}>10 suggestions</option>
                <option value={20}>20 suggestions</option>
              </select>
            </div>

            <div className="pt-5">
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="px-4 py-2 bg-gradient-coral text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-magic'} mr-2`}></i>
                {loading ? 'Generating...' : 'Generate'}
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {suggestions.length === 0 && !loading && (
            <div className="text-center py-12">
              <i className="fas fa-lightbulb text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                No suggestions yet
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Click "Generate" to get AI-powered feature ideas for your product
              </p>
            </div>
          )}

          {loading && (
            <div className="text-center py-12">
              <i className="fas fa-spinner fa-spin text-4xl text-coral-500 mb-4"></i>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Analyzing your project and generating feature ideas...
              </p>
            </div>
          )}

          {suggestions.length > 0 && (
            <div className="space-y-4">
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="bg-gray-50 dark:bg-[#0f1117] rounded-xl p-4 border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-1">
                        {suggestion.title}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {suggestion.description}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        💡 {suggestion.rationale}
                      </p>
                    </div>

                    <button
                      onClick={() => handleAcceptSuggestion(suggestion)}
                      className="ml-4 px-3 py-1.5 bg-gradient-coral text-white rounded-lg hover:opacity-90 transition-opacity text-sm"
                    >
                      <i className="fas fa-plus mr-1"></i>
                      Add
                    </button>
                  </div>

                  {/* RICE Preview */}
                  <div className="grid grid-cols-5 gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Category</div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                        {suggestion.category}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Reach</div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {suggestion.estimatedReach}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Impact</div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {suggestion.estimatedImpact}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Effort</div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {suggestion.estimatedEffort}mo
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">RICE</div>
                      <div className="text-sm font-bold text-coral-600 dark:text-coral-400">
                        {((suggestion.estimatedReach * suggestion.estimatedImpact * 0.8) /
                          suggestion.estimatedEffort).toFixed(1)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
