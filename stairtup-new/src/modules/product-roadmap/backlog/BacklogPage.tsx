import { useState } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { useProductRoadmapStore } from '../store'
import { saveFeature } from '../api'
import type { Feature, FeatureCategory, FeatureStatus } from '../types'
import FeatureCard from './FeatureCard'
import CreateFeatureModal from './CreateFeatureModal'
import AIFeatureSuggestionsModal from './AIFeatureSuggestionsModal'

type ViewMode = 'list' | 'kanban' | 'rice'

const STATUS_COLUMNS: { status: FeatureStatus; label: string; color: string }[] = [
  { status: 'backlog', label: 'Backlog', color: 'gray' },
  { status: 'planned', label: 'Planned', color: 'blue' },
  { status: 'in-progress', label: 'In Progress', color: 'yellow' },
  { status: 'completed', label: 'Completed', color: 'green' },
]

export default function BacklogPage() {
  const { activeProject } = useProjectStore()
  const { features, addFeature, updateFeature } = useProductRoadmapStore()
  const [viewMode, setViewMode] = useState<ViewMode>('rice')
  const [filterCategory, setFilterCategory] = useState<FeatureCategory | 'all'>('all')
  const [filterStatus, setFilterStatus] = useState<FeatureStatus | 'all'>('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showAISuggestionsModal, setShowAISuggestionsModal] = useState(false)

  const featureList = Object.values(features)

  // Filter features
  const filteredFeatures = featureList.filter((feature) => {
    if (filterCategory !== 'all' && feature.category !== filterCategory) return false
    if (filterStatus !== 'all' && feature.status !== filterStatus) return false
    return true
  })

  // Sort by RICE score (descending)
  const sortedByRICE = [...filteredFeatures].sort((a, b) => b.rice.score - a.rice.score)

  const handleCreateFeature = async (feature: Feature) => {
    addFeature(feature)
    if (activeProject?.id) {
      await saveFeature(activeProject.id, feature)
    }
    setShowCreateModal(false)
  }

  const handleUpdateFeature = async (id: string, updates: Partial<Feature>) => {
    updateFeature(id, updates)
    if (activeProject?.id) {
      const updated = { ...features[id], ...updates }
      await saveFeature(activeProject.id, updated)
    }
  }

  return (
    <div>
      {/* Controls */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            {/* View Mode Toggle */}
            <div className="flex bg-gray-100 dark:bg-[#0f1117] rounded-lg p-1">
              <button
                onClick={() => setViewMode('rice')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'rice'
                    ? 'bg-white dark:bg-[#1a1d2e] text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                <i className="fas fa-star mr-2"></i>
                RICE Priority
              </button>
              <button
                onClick={() => setViewMode('kanban')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'kanban'
                    ? 'bg-white dark:bg-[#1a1d2e] text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                <i className="fas fa-columns mr-2"></i>
                Kanban
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-[#1a1d2e] text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                <i className="fas fa-list mr-2"></i>
                List
              </button>
            </div>

            {/* Filters */}
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as FeatureCategory | 'all')}
              className="px-3 py-1.5 bg-gray-100 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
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

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as FeatureStatus | 'all')}
              className="px-3 py-1.5 bg-gray-100 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="backlog">Backlog</option>
              <option value="planned">Planned</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setShowAISuggestionsModal(true)}
              className="px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors text-sm font-medium"
            >
              <i className="fas fa-sparkles mr-2"></i>
              AI Suggestions
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-gradient-coral text-white rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
            >
              <i className="fas fa-plus mr-2"></i>
              Add Feature
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {featureList.filter((f) => f.status === 'backlog').length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Backlog</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {featureList.filter((f) => f.status === 'planned').length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Planned</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {featureList.filter((f) => f.status === 'in-progress').length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">In Progress</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {featureList.filter((f) => f.status === 'completed').length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Completed</div>
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'rice' && (
        <div className="space-y-3">
          {sortedByRICE.length === 0 ? (
            <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-12 text-center">
              <i className="fas fa-inbox text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                No features yet
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Create your first feature or get AI suggestions to get started
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-gradient-coral text-white rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
              >
                <i className="fas fa-plus mr-2"></i>
                Add Feature
              </button>
            </div>
          ) : (
            sortedByRICE.map((feature) => (
              <FeatureCard
                key={feature.id}
                feature={feature}
                onUpdate={(updates) => handleUpdateFeature(feature.id, updates)}
              />
            ))
          )}
        </div>
      )}

      {viewMode === 'kanban' && (
        <div className="grid grid-cols-4 gap-4">
          {STATUS_COLUMNS.map((column) => {
            const columnFeatures = filteredFeatures.filter((f) => f.status === column.status)
            return (
              <div key={column.status} className="bg-gray-100 dark:bg-[#0f1117] rounded-xl p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">{column.label}</h3>
                  <span className="px-2 py-0.5 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full text-xs">
                    {columnFeatures.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {columnFeatures.map((feature) => (
                    <FeatureCard
                      key={feature.id}
                      feature={feature}
                      onUpdate={(updates) => handleUpdateFeature(feature.id, updates)}
                      compact
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {viewMode === 'list' && (
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-[#0f1117] border-b border-gray-200 dark:border-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Feature
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  RICE Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Priority
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {sortedByRICE.map((feature) => (
                <tr key={feature.id} className="hover:bg-gray-50 dark:hover:bg-[#0f1117]">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900 dark:text-white">{feature.title}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">
                      {feature.description}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm capitalize">{feature.category}</td>
                  <td className="px-6 py-4">
                    <span className="text-lg font-bold text-coral-600 dark:text-coral-400">
                      {feature.rice.score.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs capitalize">
                      {feature.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 capitalize text-sm">{feature.priority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <CreateFeatureModal onClose={() => setShowCreateModal(false)} onCreate={handleCreateFeature} />
      )}

      {showAISuggestionsModal && (
        <AIFeatureSuggestionsModal
          onClose={() => setShowAISuggestionsModal(false)}
          onAccept={handleCreateFeature}
        />
      )}
    </div>
  )
}
