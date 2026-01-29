import { useEffect } from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { useProjectStore } from '@/core/store/projectStore'
import { useBusinessSimulatorStore } from './store'
import { loadBusinessSimulator } from './api'

const TABS = [
  { label: 'Dashboard', path: '/finance/business-sim', icon: 'fa-chart-line', exact: true },
  { label: 'Revenue', path: '/finance/business-sim/revenue', icon: 'fa-dollar-sign' },
  { label: 'Expenses', path: '/finance/business-sim/expenses', icon: 'fa-receipt' },
  { label: 'Runway', path: '/finance/business-sim/runway', icon: 'fa-plane-departure' },
  { label: 'Scenarios', path: '/finance/business-sim/scenarios', icon: 'fa-flask' },
  { label: 'Analytics', path: '/finance/business-sim/analytics', icon: 'fa-chart-pie' },
]

export default function BusinessSimulatorPage() {
  const { activeProject } = useProjectStore()
  const { setAllData } = useBusinessSimulatorStore()
  const location = useLocation()

  // Load data on mount
  useEffect(() => {
    if (!activeProject?.id) return

    loadBusinessSimulator(activeProject.id)
      .then((data) => {
        if (data) {
          setAllData(data)
        }
      })
      .catch((error) => {
        console.error('[BusinessSimulatorPage] Load error:', error)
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
                <i className="fas fa-chart-pie mr-3 text-coral-500"></i>
                Business Simulator
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Model your startup's financial future with AI-powered insights
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 overflow-x-auto">
            {TABS.map((tab) => {
              const isActive = tab.exact
                ? location.pathname === tab.path
                : location.pathname.startsWith(tab.path)

              return (
                <NavLink
                  key={tab.path}
                  to={tab.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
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
