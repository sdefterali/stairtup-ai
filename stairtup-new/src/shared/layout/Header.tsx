import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/core/auth/useAuth'
import { useUIStore } from '@/core/store/uiStore'
import SparkChatDrawer from './SparkChatDrawer'

const BREADCRUMB_MAP: Record<string, string> = {
  '/projects': 'Projects',
  '/dashboard': 'Overview',
  '/dashboard/overview': 'Overview',
  '/build/idea-forge': 'Idea Forge',
  '/build/idea-forge/core-profile': 'Core Profile',
  '/build/idea-forge/market-intel': 'Market Intel',
  '/build/idea-forge/validation': 'Validation',
  '/build/idea-forge/pivot-lab': 'Pivot Lab',
  '/mentor': 'AI Chat',
  '/mentor/history': 'Chat History',
  '/mentor/persona': 'Persona Settings',
  '/settings': 'Settings',
  '/settings/members': 'Team Members',
  '/admin': 'AI Brains',
  '/admin/ai-brains': 'AI Brains',
  '/admin/users': 'User Management',
  '/admin/onboarding': 'Onboarding Questions',
}

export default function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const { profile, signOut, isSuperAdmin } = useAuth()
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  const [isDark, setIsDark] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [showSparkDrawer, setShowSparkDrawer] = useState(false)
  const profileMenuRef = useRef<HTMLDivElement>(null)

  // Don't show breadcrumb on these pages (they show their own header)
  const hidesBreadcrumb = location.pathname === '/dashboard/overview' ||
                          location.pathname === '/dashboard' ||
                          location.pathname === '/projects'
  const breadcrumb = hidesBreadcrumb ? null : (BREADCRUMB_MAP[location.pathname] || 'Overview')

  // Dark mode toggle function
  const toggleTheme = () => {
    const html = document.documentElement
    const currentlyDark = html.classList.contains('dark')

    if (currentlyDark) {
      html.classList.remove('dark')
      localStorage.setItem('theme', 'light')
      setIsDark(false)
    } else {
      html.classList.add('dark')
      localStorage.setItem('theme', 'dark')
      setIsDark(true)
    }
  }

  // Initialize theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      document.documentElement.classList.add('dark')
      setIsDark(true)
    } else {
      document.documentElement.classList.remove('dark')
      setIsDark(false)
    }
  }, [])

  // Close profile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    setShowProfileMenu(false)
    await signOut()
  }

  return (
    <>
    <header className="bg-white dark:bg-[#0f1117] border-b border-gray-200 dark:border-gray-800 p-4 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-4 flex-1">
        {/* Mobile hamburger */}
        <button
          onClick={toggleSidebar}
          className="lg:hidden text-gray-600 dark:text-gray-400"
          aria-label="Toggle menu"
        >
          <i className="fas fa-bars text-xl"></i>
        </button>

        {/* Page title (only on non-dashboard pages) */}
        {breadcrumb && (
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 hidden sm:block">
            {breadcrumb}
          </h1>
        )}

        {/* Search */}
        <div className="flex-1 max-w-3xl">
          <div className="relative">
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
            <input
              type="search"
              placeholder="Search within project..."
              className="w-full pl-11 pr-4 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-coral-400 dark:focus:ring-coral-500 transition-shadow text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-500"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-[#1a1d2e] transition-colors"
          title="Toggle theme"
        >
          {isDark ? (
            <i className="fas fa-sun text-gray-400"></i>
          ) : (
            <i className="fas fa-moon text-gray-600"></i>
          )}
        </button>

        {/* Notifications */}
        <button className="relative w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-[#1a1d2e] transition-colors">
          <i className="fas fa-bell text-gray-600 dark:text-gray-400"></i>
          <span className="absolute top-2 right-2 w-2 h-2 bg-coral-500 rounded-full"></span>
        </button>

        {/* Profile */}
        <div className="relative" ref={profileMenuRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="hidden sm:flex items-center gap-2 pl-2 pr-3 py-1.5 hover:bg-gray-100 dark:hover:bg-[#1a1d2e] rounded-lg transition-colors"
          >
            <img
              src={profile?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.displayName || 'User')}&background=ff6b9d&color=fff`}
              className="w-8 h-8 rounded-full"
              alt="Profile"
            />
            <span className="text-sm font-medium">{profile?.displayName || 'User'}</span>
            <i className={`fas fa-chevron-down text-xs text-gray-500 transition-transform duration-200 ${showProfileMenu ? 'rotate-180' : ''}`}></i>
          </button>

          {/* Profile Dropdown Menu */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1a1d2e] rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
              {isSuperAdmin && (
                <>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false)
                      navigate('/admin')
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#0f1117] transition-colors"
                  >
                    <i className="fas fa-crown w-4 text-yellow-500"></i>
                    <span>Super Admin</span>
                  </button>
                  <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                </>
              )}
              <button
                onClick={() => {
                  setShowProfileMenu(false)
                  navigate('/settings')
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#0f1117] transition-colors"
              >
                <i className="fas fa-user-cog w-4"></i>
                <span>Profil Ayarları</span>
              </button>
              <button
                onClick={() => {
                  setShowProfileMenu(false)
                  navigate('/help')
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#0f1117] transition-colors"
              >
                <i className="fas fa-question-circle w-4"></i>
                <span>Yardım</span>
              </button>
              <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <i className="fas fa-sign-out-alt w-4"></i>
                <span>Çıkış Yap</span>
              </button>
            </div>
          )}
        </div>

        {/* Spark AI */}
        <button
          onClick={() => setShowSparkDrawer(true)}
          className="relative w-10 h-10 flex items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 shadow-lg hover:shadow-xl"
          title="Spark AI"
        >
          <i className="fas fa-brain text-white"></i>
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white dark:border-[#0f1117] animate-pulse"></span>
        </button>
      </div>
    </header>

    {/* Spark Chat Drawer */}
    <SparkChatDrawer isOpen={showSparkDrawer} onClose={() => setShowSparkDrawer(false)} />
  </>
  )
}
