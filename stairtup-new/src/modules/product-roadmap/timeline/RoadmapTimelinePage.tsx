import { useState } from 'react'
import { useProductRoadmapStore } from '../store'
import type { Timeframe, TimeframeType } from '../types'

type ViewMode = 'timeline' | 'gantt' | 'list'

export default function RoadmapTimelinePage() {
  const { features, settings } = useProductRoadmapStore()
  const [viewMode, setViewMode] = useState<ViewMode>('timeline')
  const [timeframeType, setTimeframeType] = useState<TimeframeType>(settings.defaultTimeframeType)

  const featureList = Object.values(features).filter((f) => f.status !== 'archived')

  // Generate timeframes based on selected type
  const generateTimeframes = (): Timeframe[] => {
    const now = new Date()
    const currentYear = now.getFullYear()

    if (timeframeType === 'quarter') {
      return [
        {
          id: 'q1',
          type: 'quarter',
          label: `Q1 ${currentYear}`,
          startDate: `${currentYear}-01-01`,
          endDate: `${currentYear}-03-31`,
          features: featureList
            .filter((f) => f.targetDate && f.targetDate >= `${currentYear}-01-01` && f.targetDate <= `${currentYear}-03-31`)
            .map((f) => f.id),
        },
        {
          id: 'q2',
          type: 'quarter',
          label: `Q2 ${currentYear}`,
          startDate: `${currentYear}-04-01`,
          endDate: `${currentYear}-06-30`,
          features: featureList
            .filter((f) => f.targetDate && f.targetDate >= `${currentYear}-04-01` && f.targetDate <= `${currentYear}-06-30`)
            .map((f) => f.id),
        },
        {
          id: 'q3',
          type: 'quarter',
          label: `Q3 ${currentYear}`,
          startDate: `${currentYear}-07-01`,
          endDate: `${currentYear}-09-30`,
          features: featureList
            .filter((f) => f.targetDate && f.targetDate >= `${currentYear}-07-01` && f.targetDate <= `${currentYear}-09-30`)
            .map((f) => f.id),
        },
        {
          id: 'q4',
          type: 'quarter',
          label: `Q4 ${currentYear}`,
          startDate: `${currentYear}-10-01`,
          endDate: `${currentYear}-12-31`,
          features: featureList
            .filter((f) => f.targetDate && f.targetDate >= `${currentYear}-10-01` && f.targetDate <= `${currentYear}-12-31`)
            .map((f) => f.id),
        },
      ]
    }

    // Default to quarters
    return []
  }

  const timeframeList = generateTimeframes()
  const unscheduledFeatures = featureList.filter((f) => !f.targetDate || f.status === 'backlog')

  return (
    <div>
      {/* Controls */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* View Mode */}
            <div className="flex bg-gray-100 dark:bg-[#0f1117] rounded-lg p-1">
              <button
                onClick={() => setViewMode('timeline')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'timeline'
                    ? 'bg-white dark:bg-[#1a1d2e] text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                <i className="fas fa-calendar-days mr-2"></i>
                Timeline
              </button>
              <button
                onClick={() => setViewMode('gantt')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'gantt'
                    ? 'bg-white dark:bg-[#1a1d2e] text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                <i className="fas fa-chart-gantt mr-2"></i>
                Gantt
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

            {/* Timeframe Type */}
            <select
              value={timeframeType}
              onChange={(e) => setTimeframeType(e.target.value as TimeframeType)}
              className="px-3 py-1.5 bg-gray-100 dark:bg-[#0f1117] border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
            >
              <option value="quarter">Quarterly</option>
              <option value="month">Monthly</option>
              <option value="sprint">Sprint</option>
            </select>
          </div>

          <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
            <div>
              <i className="fas fa-clock mr-2"></i>
              {featureList.filter((f) => f.status === 'planned').length} Planned
            </div>
            <div>
              <i className="fas fa-spinner mr-2"></i>
              {featureList.filter((f) => f.status === 'in-progress').length} In Progress
            </div>
            <div>
              <i className="fas fa-check-circle mr-2 text-green-500"></i>
              {featureList.filter((f) => f.status === 'completed').length} Completed
            </div>
          </div>
        </div>
      </div>

      {/* Timeline View */}
      {viewMode === 'timeline' && (
        <div className="space-y-6">
          {timeframeList.map((timeframe) => {
            const timeframeFeatures = timeframe.features.map((fId) => features[fId]).filter(Boolean)

            return (
              <div
                key={timeframe.id}
                className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      {timeframe.label}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(timeframe.startDate).toLocaleDateString()} -{' '}
                      {new Date(timeframe.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {timeframeFeatures.length}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Features</div>
                  </div>
                </div>

                {timeframeFeatures.length === 0 ? (
                  <div className="text-center py-8 text-gray-400 dark:text-gray-600">
                    <i className="fas fa-calendar-xmark text-2xl mb-2"></i>
                    <p className="text-sm">No features scheduled for this period</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {timeframeFeatures.map((feature) => (
                      <div
                        key={feature.id}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#0f1117] rounded-xl hover:bg-gray-100 dark:hover:bg-[#1a1d2e] transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-900 dark:text-white">
                              {feature.title}
                            </span>
                            <span className="px-2 py-0.5 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded text-xs capitalize">
                              {feature.status}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                            {feature.description}
                          </p>
                        </div>
                        <div className="ml-4 text-right">
                          <div className="text-lg font-bold text-coral-600 dark:text-coral-400">
                            {feature.rice.score.toFixed(1)}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">RICE</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}

          {/* Unscheduled */}
          {unscheduledFeatures.length > 0 && (
            <div className="bg-gray-50 dark:bg-[#0f1117] rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                <i className="fas fa-inbox mr-2 text-gray-400"></i>
                Unscheduled ({unscheduledFeatures.length})
              </h3>
              <div className="space-y-2">
                {unscheduledFeatures.map((feature) => (
                  <div
                    key={feature.id}
                    className="flex items-center justify-between p-3 bg-white dark:bg-[#1a1d2e] rounded-xl"
                  >
                    <div className="flex-1">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {feature.title}
                      </span>
                      <span className="ml-2 px-2 py-0.5 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded text-xs capitalize">
                        {feature.category}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-coral-600 dark:text-coral-400">
                      {feature.rice.score.toFixed(1)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Gantt View */}
      {viewMode === 'gantt' && (
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6">
          <div className="text-center py-12">
            <i className="fas fa-chart-gantt text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Gantt View Coming Soon
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Visual timeline with dependencies and progress bars
            </p>
          </div>
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-[#0f1117] border-b border-gray-200 dark:border-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Feature
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Target Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Effort
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  RICE
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {featureList
                .sort((a, b) => (a.targetDate || '9999').localeCompare(b.targetDate || '9999'))
                .map((feature) => (
                  <tr key={feature.id} className="hover:bg-gray-50 dark:hover:bg-[#0f1117]">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900 dark:text-white">{feature.title}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                        {feature.category}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {feature.targetDate
                        ? new Date(feature.targetDate).toLocaleDateString()
                        : 'Not scheduled'}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs capitalize">
                        {feature.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">{feature.rice.effort}mo</td>
                    <td className="px-6 py-4">
                      <span className="text-lg font-bold text-coral-600 dark:text-coral-400">
                        {feature.rice.score.toFixed(1)}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
