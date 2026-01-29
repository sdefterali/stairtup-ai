import { useState } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { estimateRICE } from '../api'
import type { Feature, FeatureCategory, FeaturePriority, RICEScore } from '../types'

interface CreateFeatureModalProps {
  onClose: () => void
  onCreate: (feature: Feature) => void
}

export default function CreateFeatureModal({ onClose, onCreate }: CreateFeatureModalProps) {
  const { activeProject } = useProjectStore()
  const [step, setStep] = useState<'details' | 'rice'>('details')
  const [loading, setLoading] = useState(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<FeatureCategory>('core')
  const [priority, setPriority] = useState<FeaturePriority>('medium')

  const [rice, setRice] = useState<RICEScore>({
    reach: 0,
    impact: 1,
    confidence: 80,
    effort: 1,
    score: 0,
  })

  const calculateRICEScore = (values: { reach: number; impact: number; confidence: number; effort: number }) => {
    return (values.reach * values.impact * (values.confidence / 100)) / values.effort
  }

  const handleAIEstimate = async () => {
    if (!activeProject?.id || !title || !description) return

    setLoading(true)
    try {
      const projectContext = `Project: ${activeProject.name}\n${activeProject.description}`

      const estimation = await estimateRICE(activeProject.id, {
        featureTitle: title,
        featureDescription: description,
        projectContext,
      })

      setRice({
        reach: estimation.reach,
        impact: estimation.impact,
        confidence: estimation.confidence,
        effort: estimation.effort,
        score: calculateRICEScore({
          reach: estimation.reach,
          impact: estimation.impact,
          confidence: estimation.confidence,
          effort: estimation.effort,
        }),
      })
    } catch (error) {
      console.error('[CreateFeatureModal] AI estimation error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = () => {
    const feature: Feature = {
      id: `feature-${Date.now()}`,
      title,
      description,
      category,
      status: 'backlog',
      priority,
      rice: {
        ...rice,
        score: calculateRICEScore(rice),
      },
      dependencies: [],
      blockedBy: [],
      tags: [],
      userStories: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    onCreate(feature)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              <i className="fas fa-plus-circle mr-2 text-coral-500"></i>
              Create Feature
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <i className="fas fa-times text-xl"></i>
            </button>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center gap-2 mt-4">
            <div
              className={`flex-1 h-1 rounded-full ${
                step === 'details' ? 'bg-gradient-coral' : 'bg-gray-200 dark:bg-gray-700'
              }`}
            ></div>
            <div
              className={`flex-1 h-1 rounded-full ${
                step === 'rice' ? 'bg-gradient-coral' : 'bg-gray-200 dark:bg-gray-700'
              }`}
            ></div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 'details' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Feature Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., User authentication system"
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description *
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What does this feature do? Why is it important?"
                  rows={4}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FeatureCategory)}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                  >
                    <option value="core">Core</option>
                    <option value="growth">Growth</option>
                    <option value="monetization">Monetization</option>
                    <option value="retention">Retention</option>
                    <option value="delight">Delight</option>
                    <option value="technical">Technical</option>
                    <option value="compliance">Compliance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as FeaturePriority)}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                  >
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setStep('rice')}
                  disabled={!title || !description}
                  className="px-4 py-2 bg-gradient-coral text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next: RICE Score
                  <i className="fas fa-arrow-right ml-2"></i>
                </button>
              </div>
            </div>
          )}

          {step === 'rice' && (
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
                <h4 className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-2">
                  <i className="fas fa-info-circle mr-2"></i>
                  RICE Prioritization Framework
                </h4>
                <p className="text-xs text-blue-700 dark:text-blue-400">
                  RICE = (Reach × Impact × Confidence) / Effort. Higher scores indicate higher priority features.
                </p>
              </div>

              {/* AI Estimate Button */}
              <button
                onClick={handleAIEstimate}
                disabled={loading}
                className="w-full px-4 py-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-sparkles'} mr-2`}></i>
                {loading ? 'Estimating...' : 'Get AI Estimation'}
              </button>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Reach (users/quarter)
                </label>
                <input
                  type="number"
                  value={rice.reach}
                  onChange={(e) => setRice({ ...rice, reach: parseInt(e.target.value) || 0 })}
                  placeholder="e.g., 1000"
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  How many users will be affected per quarter?
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Impact
                </label>
                <select
                  value={rice.impact}
                  onChange={(e) => setRice({ ...rice, impact: parseFloat(e.target.value) })}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                >
                  <option value={0.25}>0.25 - Minimal</option>
                  <option value={0.5}>0.5 - Low</option>
                  <option value={1}>1 - Medium</option>
                  <option value={2}>2 - High</option>
                  <option value={3}>3 - Massive</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Confidence (%)
                </label>
                <select
                  value={rice.confidence}
                  onChange={(e) => setRice({ ...rice, confidence: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                >
                  <option value={50}>50% - Low confidence</option>
                  <option value={80}>80% - Medium confidence</option>
                  <option value={100}>100% - High confidence</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Effort (person-months)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={rice.effort}
                  onChange={(e) => setRice({ ...rice, effort: parseFloat(e.target.value) || 1 })}
                  placeholder="e.g., 2"
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  How many person-months will this take?
                </p>
              </div>

              {/* RICE Score Preview */}
              <div className="bg-gradient-coral rounded-lg p-4 text-white text-center">
                <div className="text-sm mb-1">RICE Score</div>
                <div className="text-4xl font-bold">{calculateRICEScore(rice).toFixed(1)}</div>
                <div className="text-xs mt-1 opacity-80">
                  ({rice.reach} × {rice.impact} × {rice.confidence}%) / {rice.effort}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setStep('details')}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <i className="fas fa-arrow-left mr-2"></i>
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={rice.reach === 0}
                  className="px-4 py-2 bg-gradient-coral text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Feature
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
