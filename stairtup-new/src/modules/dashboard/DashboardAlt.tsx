import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjectStore } from '@/core/store/projectStore'
import { useAuthStore } from '@/core/store/authStore'
import { useProgressStore } from '@/core/store/progressStore'
import { getUserProjects } from '@/modules/project/api'
import { getXPDisplayAsync } from '@/modules/progress/levelSystemDynamic'
import type { LevelDefinition } from '@/modules/progress/types'
import Card from '@/shared/ui/Card'
import Button from '@/shared/ui/Button'
import ProgressBar from '@/shared/ui/ProgressBar'

export default function DashboardAlt() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const setProjects = useProjectStore((s) => s.setProjects)
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const { totalXP, isAnimatingLevelUp, animatedXP } = useProgressStore()
  const navigate = useNavigate()

  const [xpDisplay, setXpDisplay] = useState<{
    currentXP: number
    neededXP: number
    percentage: number
    currentLevel: LevelDefinition
    nextLevel: LevelDefinition | null
  } | null>(null)

  // Use animated XP during level-up animation, otherwise use actual XP
  const displayXP = isAnimatingLevelUp ? animatedXP : totalXP

  // Load all user projects on mount
  useEffect(() => {
    async function loadProjects() {
      if (firebaseUser) {
        try {
          const projects = await getUserProjects(firebaseUser.uid)
          setProjects(projects)
        } catch (error) {
          console.warn('[DashboardAlt] Failed to load projects:', error)
        }
      }
    }
    loadProjects()
  }, [firebaseUser, setProjects])

  // Load XP display info
  useEffect(() => {
    async function loadXPDisplay() {
      const display = await getXPDisplayAsync(displayXP)
      setXpDisplay(display)
    }
    loadXPDisplay()
  }, [displayXP])

  useEffect(() => {
    if (!activeProject) {
      navigate('/projects', { replace: true })
    }
  }, [activeProject, navigate])

  if (!activeProject) return null

  return (
    <div className="space-y-6">
      {/* Top Header with Project Info & Overall Progress */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
        <div className="space-y-6">
          {/* Top Row: Project Name, Progress Ring, Stage, XP Bar */}
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div>
                {/* Project Name */}
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                  {activeProject.name}
                </h1>

                {/* Level and Stage Badge */}
                <div className="flex items-center gap-3">
                  {!xpDisplay ? (
                    <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  ) : (
                    <p className="text-base font-semibold text-gray-700 dark:text-gray-300">
                      Level {xpDisplay.currentLevel.level} — {xpDisplay.currentLevel.name}
                    </p>
                  )}

                  {/* Stage Badge */}
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-900/30">
                    <i className="fas fa-rocket text-indigo-600 dark:text-indigo-400 text-xs"></i>
                    <span className="text-indigo-700 dark:text-indigo-300 font-medium text-sm">
                      {activeProject.stage.charAt(0).toUpperCase() + activeProject.stage.slice(1)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Small Progress Ring */}
              <div className="relative w-16 h-16 mt-1">
                <svg className="transform -rotate-90 w-16 h-16">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                    className="text-gray-200 dark:text-gray-700"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 28}`}
                    strokeDashoffset={`${2 * Math.PI * 28 * (1 - (activeProject.progress?.overall || 0) / 100)}`}
                    className="text-indigo-600 dark:text-indigo-400 transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-bold text-gray-900 dark:text-gray-100">
                    {activeProject.progress?.overall || 0}%
                  </span>
                </div>
              </div>
            </div>

            {/* XP Bar - Only Progress Bar */}
            <div className="flex flex-col items-end min-w-[280px]">
              {!xpDisplay ? (
                <div className="animate-pulse space-y-2 w-full">
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32 ml-auto"></div>
                </div>
              ) : (
                <>
                  {xpDisplay.nextLevel && (
                    <div className="w-full">
                      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
                        <span>{displayXP.toLocaleString()} XP</span>
                        <span>{xpDisplay.nextLevel.xpRequired.toLocaleString()} XP</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-coral transition-all duration-[2000ms] ease-out"
                          style={{ width: `${xpDisplay.percentage}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 text-right">
                        Next: {xpDisplay.nextLevel.name} — {xpDisplay.nextLevel.unlocks}
                      </p>
                    </div>
                  )}
                  {!xpDisplay.nextLevel && (
                    <p className="text-base text-indigo-600 dark:text-indigo-400 font-medium">
                      Max level reached! 🎉
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Startup Journey Timeline (5 stages) */}
          <div className="relative">
            <div className="flex items-center justify-between">
              {[
                { stage: 'Idea', icon: 'lightbulb', completed: true },
                { stage: 'Validate', icon: 'check-circle', completed: true },
                { stage: 'Build', icon: 'hammer', completed: false, current: true },
                { stage: 'Launch', icon: 'rocket', completed: false },
                { stage: 'Scale', icon: 'chart-line', completed: false },
              ].map((item, index) => (
                <div key={item.stage} className="flex flex-col items-center gap-2 flex-1">
                  {/* Timeline Node */}
                  <div className="relative flex items-center w-full">
                    {/* Line before (except first) */}
                    {index > 0 && (
                      <div className={`flex-1 h-1 ${
                        item.completed ? 'bg-indigo-600 dark:bg-indigo-400' : 'bg-gray-200 dark:bg-gray-700'
                      }`}></div>
                    )}

                    {/* Node Circle */}
                    <div className={`relative z-10 flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                      item.current
                        ? 'border-indigo-600 dark:border-indigo-400 bg-indigo-600 dark:bg-indigo-400 shadow-lg shadow-indigo-500/50'
                        : item.completed
                        ? 'border-indigo-600 dark:border-indigo-400 bg-indigo-600 dark:bg-indigo-400'
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                    }`}>
                      <i className={`fas fa-${item.icon} text-sm ${
                        item.completed || item.current
                          ? 'text-white'
                          : 'text-gray-400 dark:text-gray-500'
                      }`}></i>
                      {item.current && (
                        <div className="absolute -inset-1 rounded-full border-2 border-indigo-400 animate-ping"></div>
                      )}
                    </div>

                    {/* Line after (except last) */}
                    {index < 4 && (
                      <div className={`flex-1 h-1 ${
                        item.completed ? 'bg-indigo-600 dark:bg-indigo-400' : 'bg-gray-200 dark:bg-gray-700'
                      }`}></div>
                    )}
                  </div>

                  {/* Label */}
                  <span className={`text-xs font-medium whitespace-nowrap ${
                    item.current
                      ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                      : item.completed
                      ? 'text-gray-700 dark:text-gray-300'
                      : 'text-gray-400 dark:text-gray-500'
                  }`}>
                    {item.stage}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          {/* Next Steps Card - Dark Purple Hero */}
          <Card className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 border-0 shadow-xl">
            <div className="p-8 text-white">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Next Step to Progress</h2>
                  <p className="text-indigo-100 text-sm">
                    Complete these actions to advance your startup journey
                  </p>
                </div>
                <div className="bg-white/20 backdrop-blur-sm rounded-full p-3">
                  <i className="fas fa-rocket text-2xl"></i>
                </div>
              </div>

              <div className="space-y-4">
                {/* Next Action Item */}
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20">
                  <div className="flex items-center gap-4">
                    <div className="bg-white/20 rounded-lg p-3">
                      <i className="fas fa-lightbulb text-2xl"></i>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">
                        Complete Core Profile
                      </h3>
                      <p className="text-indigo-100 text-sm">
                        Define your problem, solution, and value proposition
                      </p>
                      <div className="mt-3">
                        <ProgressBar value={30} size="sm" className="bg-white/20" />
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="bg-white text-indigo-600 hover:bg-indigo-50"
                    >
                      Continue
                      <i className="fas fa-arrow-right ml-2"></i>
                    </Button>
                  </div>
                </div>

                {/* Secondary Actions */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
                    <div className="flex items-center gap-3">
                      <i className="fas fa-users text-xl opacity-80"></i>
                      <div>
                        <div className="font-medium text-sm">Talk to Spark</div>
                        <div className="text-xs text-indigo-100">AI Mentor available</div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
                    <div className="flex items-center gap-3">
                      <i className="fas fa-chart-line text-xl opacity-80"></i>
                      <div>
                        <div className="font-medium text-sm">Run Analysis</div>
                        <div className="text-xs text-indigo-100">+15 XP reward</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Module Progress Statistics */}
          <Card padding="lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                Module Progress
              </h3>
              <div className="flex gap-2">
                <button className="px-3 py-1 text-xs font-medium rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300">
                  This Week
                </button>
                <button className="px-3 py-1 text-xs font-medium rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                  This Month
                </button>
              </div>
            </div>

            {/* Module Progress Bars */}
            <div className="space-y-5">
              {[
                { name: 'Idea Forge', progress: 45, color: 'indigo', xp: 180 },
                { name: 'Market Intel', progress: 20, color: 'purple', xp: 80 },
                { name: 'Validation', progress: 10, color: 'pink', xp: 40 },
                { name: 'Pivot Lab', progress: 5, color: 'orange', xp: 20 },
              ].map((module) => (
                <div key={module.name}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full bg-${module.color}-500`}></div>
                      <span className="font-medium text-sm text-gray-700 dark:text-gray-300">
                        {module.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        +{module.xp} XP
                      </span>
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-100 w-12 text-right">
                        {module.progress}%
                      </span>
                    </div>
                  </div>
                  <ProgressBar
                    value={module.progress}
                    size="sm"
                    className={`bg-${module.color}-500`}
                  />
                </div>
              ))}
            </div>
          </Card>

          {/* Weekly Activity Chart */}
          <Card padding="lg">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-6">
              Activity This Week
            </h3>
            <div className="h-64 flex items-end justify-between gap-2">
              {[
                { day: 'Mon', value: 45, color: 'indigo' },
                { day: 'Tue', value: 65, color: 'purple' },
                { day: 'Wed', value: 30, color: 'indigo' },
                { day: 'Thu', value: 80, color: 'pink' },
                { day: 'Fri', value: 55, color: 'purple' },
                { day: 'Sat', value: 20, color: 'indigo' },
                { day: 'Sun', value: 40, color: 'purple' },
              ].map((item) => (
                <div key={item.day} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className={`w-full bg-gradient-to-t from-${item.color}-500 to-${item.color}-400 rounded-t-lg transition-all hover:opacity-80`}
                    style={{ height: `${item.value}%` }}
                  ></div>
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    {item.day}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column - 1/3 width */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card padding="lg">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">
              Quick Actions
            </h3>
            <div className="space-y-3">
              <button className="w-full flex items-center gap-3 p-3 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors text-left">
                <div className="bg-indigo-600 text-white rounded-lg p-2">
                  <i className="fas fa-comments text-sm"></i>
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm text-gray-900 dark:text-gray-100">
                    Chat with Spark
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Get AI guidance
                  </div>
                </div>
                <i className="fas fa-chevron-right text-gray-400 text-xs"></i>
              </button>

              <button className="w-full flex items-center gap-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors text-left">
                <div className="bg-purple-600 text-white rounded-lg p-2">
                  <i className="fas fa-brain text-sm"></i>
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm text-gray-900 dark:text-gray-100">
                    Run AI Analysis
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Deep dive insights
                  </div>
                </div>
                <i className="fas fa-chevron-right text-gray-400 text-xs"></i>
              </button>

              <button className="w-full flex items-center gap-3 p-3 rounded-lg bg-pink-50 dark:bg-pink-900/20 hover:bg-pink-100 dark:hover:bg-pink-900/30 transition-colors text-left">
                <div className="bg-pink-600 text-white rounded-lg p-2">
                  <i className="fas fa-users text-sm"></i>
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm text-gray-900 dark:text-gray-100">
                    Log Interview
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Customer feedback
                  </div>
                </div>
                <i className="fas fa-chevron-right text-gray-400 text-xs"></i>
              </button>
            </div>
          </Card>

          {/* Milestone Tracker */}
          <Card padding="lg">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">
              Current Milestone
            </h3>

            {/* Circular Progress */}
            <div className="flex flex-col items-center mb-6">
              <div className="relative w-40 h-40">
                <svg className="transform -rotate-90 w-40 h-40">
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    className="text-gray-200 dark:text-gray-700"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="url(#gradient)"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 70}`}
                    strokeDashoffset={`${2 * Math.PI * 70 * (1 - 0.45)}`}
                    className="transition-all duration-1000"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#8B5CF6" />
                      <stop offset="100%" stopColor="#EC4899" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className="text-3xl font-bold text-gray-900 dark:text-gray-100">45%</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">Complete</span>
                </div>
              </div>
              <div className="text-center mt-4">
                <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                  Validate Your Idea
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  3 of 5 tasks completed
                </p>
              </div>
            </div>

            {/* Tasks */}
            <div className="space-y-2">
              {[
                { text: 'Complete Core Profile', done: true },
                { text: 'Run Market Analysis', done: true },
                { text: 'Interview 3 customers', done: true },
                { text: 'Define unique value prop', done: false },
                { text: 'Test assumptions', done: false },
              ].map((task, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                    task.done
                      ? 'bg-emerald-500 text-white'
                      : 'bg-gray-200 dark:bg-gray-700'
                  }`}>
                    {task.done && <i className="fas fa-check text-xs"></i>}
                  </div>
                  <span className={`text-sm flex-1 ${
                    task.done
                      ? 'text-gray-500 dark:text-gray-400 line-through'
                      : 'text-gray-900 dark:text-gray-100'
                  }`}>
                    {task.text}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Achievements */}
          <Card padding="lg">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">
              Recent Achievements
            </h3>
            <div className="space-y-3">
              {[
                {
                  icon: '🎉',
                  title: 'First Analysis',
                  desc: 'Completed your first AI analysis',
                  xp: '+15 XP',
                  time: '2h ago'
                },
                {
                  icon: '💡',
                  title: 'Idea Born',
                  desc: 'Created your core profile',
                  xp: '+50 XP',
                  time: '1d ago'
                },
                {
                  icon: '🚀',
                  title: 'Journey Started',
                  desc: 'Completed onboarding',
                  xp: '+100 XP',
                  time: '2d ago'
                },
              ].map((achievement, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50"
                >
                  <div className="text-2xl">{achievement.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900 dark:text-gray-100">
                      {achievement.title}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {achievement.desc}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                        {achievement.xp}
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-400">
                        {achievement.time}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
