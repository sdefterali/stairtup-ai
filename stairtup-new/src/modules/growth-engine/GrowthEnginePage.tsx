import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useProjectStore } from '@/core/store/projectStore'
import { useGrowthEngineStore } from './store'
import { getGrowthEngineData } from './api'

const TABS = [
  { id: 'overview', label: 'Overview', path: '/growth', icon: '📊' },
  { id: 'channels', label: 'Channels', path: '/growth/channels', icon: '🎯' },
  { id: 'content', label: 'Content', path: '/growth/content', icon: '✍️' },
  { id: 'seo', label: 'SEO', path: '/growth/seo', icon: '🔍' },
  { id: 'social', label: 'Social', path: '/growth/social', icon: '📱' },
  { id: 'analytics', label: 'Analytics', path: '/growth/analytics', icon: '📈' },
]

export default function GrowthEnginePage() {
  const location = useLocation()
  const activeProject = useProjectStore((s) => s.activeProject)
  const { setData, setLoading, setError } = useGrowthEngineStore()
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    if (!activeProject || initialized) return

    async function loadData() {
      setLoading(true)
      try {
        const data = await getGrowthEngineData(activeProject!.id)
        if (data) {
          setData(data)
        }
        setInitialized(true)
      } catch (error) {
        setError('Failed to load Growth Engine data')
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [activeProject, initialized])

  if (!activeProject) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">No active project selected</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--color-light-bg)] dark:bg-[var(--color-dark-bg)]">
      {/* Header */}
      <div className="bg-white dark:bg-[var(--color-dark-card)] border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Growth Engine
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Marketing & customer acquisition strategies
              </p>
            </div>
            <button className="px-4 py-2 bg-gradient-coral text-white rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2">
              <span>🤖</span>
              <span>AI Insights</span>
            </button>
          </div>

          {/* Tabs */}
          <div className="mt-6 flex gap-2 overflow-x-auto">
            {TABS.map((tab) => {
              const isActive = location.pathname === tab.path
              return (
                <NavLink
                  key={tab.id}
                  to={tab.path}
                  className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-gradient-coral text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </NavLink>
              )
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </div>
    </div>
  )
}
