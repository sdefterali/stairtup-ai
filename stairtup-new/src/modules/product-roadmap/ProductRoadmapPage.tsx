import { useEffect } from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { useProjectStore } from '@/core/store/projectStore'
import { useProductRoadmapStore } from './store'
import { loadProductRoadmap } from './api'

const TABS = [
  { label: 'Feature Backlog', path: '/build/product-roadmap', icon: 'fa-list-check', exact: true },
  { label: 'Roadmap Timeline', path: '/build/product-roadmap/timeline', icon: 'fa-calendar-days' },
  { label: 'User Story Map', path: '/build/product-roadmap/story-map', icon: 'fa-sitemap' },
]

export default function ProductRoadmapPage() {
  const { activeProject } = useProjectStore()
  const { setAllData } = useProductRoadmapStore()
  const location = useLocation()

  // Load data on mount
  useEffect(() => {
    if (!activeProject?.id) return

    loadProductRoadmap(activeProject.id)
      .then((data) => {
        if (data) {
          setAllData(data)
        }
      })
      .catch((error) => {
        console.error('[ProductRoadmapPage] Load error:', error)
      })
  }, [activeProject?.id, setAllData])

  if (!activeProject) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-500 dark:text-gray-400">No project selected</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f1117]">
      {/* Header */}
      <div className="bg-white dark:bg-[#1a1d2e] border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                <i className="fas fa-map mr-3 text-coral-500"></i>
                Product Roadmap
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Plan features, prioritize with RICE, and map your product journey
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2">
            {TABS.map((tab) => {
              const isActive = tab.exact
                ? location.pathname === tab.path
                : location.pathname.startsWith(tab.path)

              return (
                <NavLink
                  key={tab.path}
                  to={tab.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-coral text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#0f1117]'
                  }`}
                >
                  <i className={`fas ${tab.icon}`}></i>
                  <span>{tab.label}</span>
                </NavLink>
              )
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <Outlet />
      </div>
    </div>
  )
}
