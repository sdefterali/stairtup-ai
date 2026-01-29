import { useState } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { useProductRoadmapStore } from '../store'
import { generateUserStories } from '../api'
import type { UserStory, StoryPriority } from '../types'

export default function StoryMapPage() {
  const { activeProject } = useProjectStore()
  const { features, userStories, addUserStory } = useProductRoadmapStore()
  const [selectedFeatureId, setSelectedFeatureId] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const featureList = Object.values(features).filter((f) => f.status !== 'archived')
  const selectedFeature = selectedFeatureId ? features[selectedFeatureId] : null

  const featureStories = selectedFeatureId
    ? Object.values(userStories).filter((s) => s.featureId === selectedFeatureId)
    : []

  const groupedStories: Record<StoryPriority, UserStory[]> = {
    'must-have': featureStories.filter((s) => s.priority === 'must-have'),
    'should-have': featureStories.filter((s) => s.priority === 'should-have'),
    'nice-to-have': featureStories.filter((s) => s.priority === 'nice-to-have'),
  }

  const handleGenerateStories = async () => {
    if (!activeProject?.id || !selectedFeature) return

    setLoading(true)
    try {
      const userTypes = ['Founder', 'Team Member', 'Admin', 'Investor']
      const generated = await generateUserStories(activeProject.id, {
        featureTitle: selectedFeature.title,
        featureDescription: selectedFeature.description,
        userTypes,
      })

      generated.forEach((gen) => {
        const story: UserStory = {
          id: `story-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          featureId: selectedFeature.id,
          userType: gen.userType,
          action: gen.action,
          benefit: gen.benefit,
          acceptanceCriteria: gen.acceptanceCriteria,
          priority: gen.priority,
          storyPoints: gen.storyPoints,
          status: 'draft',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        addUserStory(story)
      })
    } catch (error) {
      console.error('[StoryMapPage] Generate stories error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Feature Selector */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Feature to Map User Stories
            </label>
            <select
              value={selectedFeatureId}
              onChange={(e) => setSelectedFeatureId(e.target.value)}
              className="w-full max-w-md px-4 py-2 bg-gray-50 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-coral-500"
            >
              <option value="">Choose a feature...</option>
              {featureList.map((feature) => (
                <option key={feature.id} value={feature.id}>
                  {feature.title}
                </option>
              ))}
            </select>
          </div>

          {selectedFeature && (
            <button
              onClick={handleGenerateStories}
              disabled={loading}
              className="px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-sparkles'} mr-2`}></i>
              {loading ? 'Generating...' : 'Generate User Stories'}
            </button>
          )}
        </div>

        {selectedFeature && (
          <div className="mt-4 p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">
              {selectedFeature.title}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">{selectedFeature.description}</p>
            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="capitalize">
                <i className="fas fa-tag mr-1"></i>
                {selectedFeature.category}
              </span>
              <span>
                <i className="fas fa-star mr-1 text-coral-500"></i>
                RICE: {selectedFeature.rice.score.toFixed(1)}
              </span>
              <span>
                <i className="fas fa-clock mr-1"></i>
                {selectedFeature.rice.effort}mo effort
              </span>
            </div>
          </div>
        )}
      </div>

      {/* User Stories */}
      {selectedFeature ? (
        <div>
          {featureStories.length === 0 ? (
            <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-12 text-center">
              <i className="fas fa-book-open text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                No user stories yet
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Click "Generate User Stories" to get AI-powered stories for this feature
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Must Have */}
              {groupedStories['must-have'].length > 0 && (
                <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      Must Have ({groupedStories['must-have'].length})
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {groupedStories['must-have'].map((story) => (
                      <StoryCard key={story.id} story={story} />
                    ))}
                  </div>
                </div>
              )}

              {/* Should Have */}
              {groupedStories['should-have'].length > 0 && (
                <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      Should Have ({groupedStories['should-have'].length})
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {groupedStories['should-have'].map((story) => (
                      <StoryCard key={story.id} story={story} />
                    ))}
                  </div>
                </div>
              )}

              {/* Nice to Have */}
              {groupedStories['nice-to-have'].length > 0 && (
                <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      Nice to Have ({groupedStories['nice-to-have'].length})
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {groupedStories['nice-to-have'].map((story) => (
                      <StoryCard key={story.id} story={story} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-12 text-center">
          <i className="fas fa-hand-pointer text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Select a feature to get started
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Choose a feature from the dropdown to map user stories
          </p>
        </div>
      )}
    </div>
  )
}

function StoryCard({ story }: { story: UserStory }) {
  const [isExpanded, setIsExpanded] = useState(false)

  const priorityColors: Record<StoryPriority, string> = {
    'must-have': 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
    'should-have': 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
    'nice-to-have': 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  }

  return (
    <div className="bg-gray-50 dark:bg-[#0f1117] rounded-xl p-4 border border-gray-200 dark:border-gray-700">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
            As a <span className="text-coral-600 dark:text-coral-400">{story.userType}</span>, I want to{' '}
            <span className="text-coral-600 dark:text-coral-400">{story.action}</span>, so that{' '}
            <span className="text-coral-600 dark:text-coral-400">{story.benefit}</span>
          </p>
        </div>
        <div className="ml-4 flex items-center gap-2">
          {story.storyPoints && (
            <span className="px-2 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs font-medium">
              {story.storyPoints} pts
            </span>
          )}
          <span className={`px-2 py-1 rounded text-xs font-medium ${priorityColors[story.priority]}`}>
            {story.priority}
          </span>
        </div>
      </div>

      {/* Acceptance Criteria */}
      {story.acceptanceCriteria.length > 0 && (
        <div className="mt-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs text-gray-600 dark:text-gray-400 hover:text-coral-600 dark:hover:text-coral-400 transition-colors"
          >
            {isExpanded ? (
              <>
                <i className="fas fa-chevron-up mr-1"></i>
                Hide Acceptance Criteria
              </>
            ) : (
              <>
                <i className="fas fa-chevron-down mr-1"></i>
                Show Acceptance Criteria ({story.acceptanceCriteria.length})
              </>
            )}
          </button>

          {isExpanded && (
            <ul className="mt-2 space-y-1">
              {story.acceptanceCriteria.map((criteria, index) => (
                <li key={index} className="text-xs text-gray-600 dark:text-gray-400 flex items-start">
                  <i className="fas fa-check-circle text-green-500 mr-2 mt-0.5"></i>
                  <span>{criteria}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
