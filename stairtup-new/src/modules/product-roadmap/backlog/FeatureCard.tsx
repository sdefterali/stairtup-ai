import { useState } from 'react'
import type { Feature, FeatureStatus, FeaturePriority } from '../types'

interface FeatureCardProps {
  feature: Feature
  onUpdate: (updates: Partial<Feature>) => void
  compact?: boolean
}

export default function FeatureCard({ feature, compact = false }: FeatureCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const statusColors: Record<FeatureStatus, string> = {
    backlog: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300',
    planned: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    'in-progress': 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
    completed: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
    archived: 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400',
  }

  const priorityColors: Record<FeaturePriority, string> = {
    critical: 'text-red-600 dark:text-red-400',
    high: 'text-orange-600 dark:text-orange-400',
    medium: 'text-yellow-600 dark:text-yellow-400',
    low: 'text-gray-600 dark:text-gray-400',
  }

  const getRICEColor = (score: number) => {
    if (score >= 100) return 'text-green-600 dark:text-green-400'
    if (score >= 50) return 'text-yellow-600 dark:text-yellow-400'
    return 'text-gray-600 dark:text-gray-400'
  }

  if (compact) {
    return (
      <div className="bg-white dark:bg-[#1a1d2e] rounded-xl p-3 border border-gray-200 dark:border-gray-700 hover:border-coral-500 dark:hover:border-coral-500 transition-colors cursor-pointer">
        <div className="flex items-start justify-between mb-2">
          <h4 className="font-medium text-sm text-gray-900 dark:text-white line-clamp-2">
            {feature.title}
          </h4>
          <span className={`text-xs font-bold ${getRICEColor(feature.rice.score)}`}>
            {feature.rice.score.toFixed(0)}
          </span>
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
          {feature.description}
        </p>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded text-xs capitalize">
            {feature.category}
          </span>
          <span className={`px-2 py-0.5 rounded text-xs capitalize ${statusColors[feature.status]}`}>
            {feature.status}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:border-coral-500 dark:hover:border-coral-500 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{feature.title}</h3>
            <span className={`px-2 py-0.5 rounded text-xs capitalize ${statusColors[feature.status]}`}>
              {feature.status}
            </span>
            <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded text-xs capitalize">
              {feature.category}
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">{feature.description}</p>
        </div>

        <div className="text-right ml-4">
          <div className={`text-3xl font-bold ${getRICEColor(feature.rice.score)}`}>
            {feature.rice.score.toFixed(1)}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">RICE Score</div>
        </div>
      </div>

      {/* RICE Breakdown */}
      <div className="grid grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl">
        <div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Reach</div>
          <div className="text-lg font-semibold text-gray-900 dark:text-white">
            {feature.rice.reach}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">users/quarter</div>
        </div>
        <div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Impact</div>
          <div className="text-lg font-semibold text-gray-900 dark:text-white">
            {feature.rice.impact}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {feature.rice.impact >= 2 ? 'High' : feature.rice.impact >= 1 ? 'Medium' : 'Low'}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Confidence</div>
          <div className="text-lg font-semibold text-gray-900 dark:text-white">
            {feature.rice.confidence}%
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {feature.rice.confidence >= 80 ? 'High' : feature.rice.confidence >= 50 ? 'Medium' : 'Low'}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Effort</div>
          <div className="text-lg font-semibold text-gray-900 dark:text-white">
            {feature.rice.effort}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">person-months</div>
        </div>
      </div>

      {/* Metadata */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
          <div className={`font-medium capitalize ${priorityColors[feature.priority]}`}>
            <i className="fas fa-flag mr-1"></i>
            {feature.priority} priority
          </div>
          {feature.dependencies.length > 0 && (
            <div>
              <i className="fas fa-link mr-1"></i>
              {feature.dependencies.length} {feature.dependencies.length === 1 ? 'dependency' : 'dependencies'}
            </div>
          )}
          {feature.userStories.length > 0 && (
            <div>
              <i className="fas fa-book mr-1"></i>
              {feature.userStories.length} {feature.userStories.length === 1 ? 'story' : 'stories'}
            </div>
          )}
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="px-3 py-1.5 text-xs text-gray-600 dark:text-gray-400 hover:text-coral-600 dark:hover:text-coral-400 transition-colors"
        >
          {isExpanded ? (
            <>
              <i className="fas fa-chevron-up mr-1"></i>
              Less
            </>
          ) : (
            <>
              <i className="fas fa-chevron-down mr-1"></i>
              More
            </>
          )}
        </button>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800 space-y-3">
          {feature.notes && (
            <div>
              <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Notes</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{feature.notes}</p>
            </div>
          )}
          {feature.targetDate && (
            <div>
              <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Target Date</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {new Date(feature.targetDate).toLocaleDateString()}
              </p>
            </div>
          )}
          {feature.tags.length > 0 && (
            <div>
              <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Tags</div>
              <div className="flex flex-wrap gap-2">
                {feature.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
