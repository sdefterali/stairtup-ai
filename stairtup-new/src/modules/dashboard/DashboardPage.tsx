import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjectStore } from '@/core/store/projectStore'
import { useAuthStore } from '@/core/store/authStore'
import { getUserProjects } from '@/modules/project/api'
import ProgressRingWidget from './components/ProgressRingWidget'
import ModuleProgressList from './components/ModuleProgressList'
import WhatsNext from './components/WhatsNext'
import AchievementCards from './components/AchievementCards'
import JourneyMap from './components/JourneyMap'
import QuickActions from './components/QuickActions'
import DailyPulse from './components/DailyPulse'
import NorthStar from './components/NorthStar'
import NotificationFeed from './components/NotificationFeed'
import AIInsights from './components/AIInsights'
import WelcomeAnalysisModal from './components/WelcomeAnalysisModal'
import LevelUpAnimation from './components/LevelUpAnimation'

export default function DashboardPage() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const setProjects = useProjectStore((s) => s.setProjects)
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const navigate = useNavigate()

  // Load all user projects on mount
  useEffect(() => {
    async function loadProjects() {
      if (firebaseUser) {
        try {
          const projects = await getUserProjects(firebaseUser.uid)
          setProjects(projects)
        } catch (error) {
          console.warn('[Overview] Failed to load projects:', error)
        }
      }
    }
    loadProjects()
  }, [firebaseUser, setProjects])

  useEffect(() => {
    if (!activeProject) {
      navigate('/projects', { replace: true })
    }
  }, [activeProject, navigate])

  if (!activeProject) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          {activeProject.name}
        </h1>
        <div className="flex items-center gap-4 mt-3 flex-wrap">
          <span className="text-base text-gray-600 dark:text-gray-400 font-medium">
            Overview
          </span>

          {/* Status badges */}
          <div className="flex items-center gap-3 text-sm">
            {/* Stage */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gray-100 dark:bg-gray-800">
              <i className="fas fa-rocket text-coral-500 text-xs"></i>
              <span className="text-gray-700 dark:text-gray-300 font-medium">
                {activeProject.stage.charAt(0).toUpperCase() + activeProject.stage.slice(1)}
              </span>
            </div>

            {/* Progress (mock - you can replace with real data) */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gray-100 dark:bg-gray-800">
              <i className="fas fa-chart-line text-emerald-500 text-xs"></i>
              <span className="text-gray-700 dark:text-gray-300 font-medium">
                Active
              </span>
            </div>

            {/* Team size (mock) */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gray-100 dark:bg-gray-800">
              <i className="fas fa-users text-blue-500 text-xs"></i>
              <span className="text-gray-700 dark:text-gray-300 font-medium">
                1 member
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Journey Map */}
      <div className="animate-fade-in-up">
        <JourneyMap />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="space-y-6 animate-fade-in-up animation-delay-100">
          <ProgressRingWidget />
          <AIInsights />
          <DailyPulse />
        </div>

        {/* Center column */}
        <div className="space-y-6 animate-fade-in-up animation-delay-200">
          <WhatsNext />
          <ModuleProgressList />
        </div>

        {/* Right column */}
        <div className="space-y-6 animate-fade-in-up animation-delay-300">
          <NorthStar />
          <QuickActions />
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in-up animation-delay-400">
        <AchievementCards />
        <NotificationFeed />
      </div>

      {/* Welcome modal */}
      <WelcomeAnalysisModal />

      {/* Level-up & XP animations */}
      <LevelUpAnimation />
    </div>
  )
}
