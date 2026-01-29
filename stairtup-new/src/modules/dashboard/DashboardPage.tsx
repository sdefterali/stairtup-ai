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
          Overview
        </h1>
        {activeProject && (
          <p className="text-base text-gray-500 dark:text-gray-400 mt-2">
            {activeProject.name} — {activeProject.stage.charAt(0).toUpperCase() + activeProject.stage.slice(1)} stage
          </p>
        )}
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
