import { useLocation } from 'react-router-dom'
import { useAuth } from '@/core/auth/useAuth'
import { useUIStore } from '@/core/store/uiStore'
import { useEffect } from 'react'

const BREADCRUMB_MAP: Record<string, string> = {
  '/dashboard': 'Overview',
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
  const { profile } = useAuth()
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)

  const breadcrumb = BREADCRUMB_MAP[location.pathname] || 'Overview'

  // Dark mode toggle function
  const toggleTheme = () => {
    const html = document.documentElement
    const isDark = html.classList.contains('dark')

    if (isDark) {
      html.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    } else {
      html.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    }
  }

  // Initialize theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [])

  return (
    <header className="bg-white dark:bg-[#0f1117] border-b border-gray-200 dark:border-gray-800 p-4 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-4 flex-1">
        {/* Mobile hamburger */}
        <button
          onClick={toggleSidebar}
          className="lg:hidden"
          aria-label="Toggle menu"
        >
          <i className="fas fa-bars text-xl"></i>
        </button>

        {/* Page Title */}
        <h1 className="text-2xl font-bold">{breadcrumb}</h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-[#1a1d2e] transition-colors"
          title="Toggle theme"
        >
          <i className="fas fa-moon dark:hidden"></i>
          <i className="fas fa-sun hidden dark:inline"></i>
        </button>

        {/* Filter Dropdown */}
        <button className="hidden sm:flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1a1d2e] transition-colors">
          <i className="fas fa-calendar text-sm"></i>
          <span className="text-sm">Last month</span>
          <i className="fas fa-chevron-down text-xs"></i>
        </button>

        {/* Notifications */}
        <button className="relative w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-[#1a1d2e] transition-colors">
          <i className="fas fa-bell"></i>
          <span className="absolute top-2 right-2 w-2 h-2 bg-coral-500 rounded-full"></span>
        </button>

        {/* Profile */}
        <button className="hidden sm:flex items-center gap-2 pl-2 pr-3 py-1.5 hover:bg-gray-100 dark:hover:bg-[#1a1d2e] rounded-lg transition-colors">
          <img
            src={profile?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.displayName || 'User')}&background=ff6b9d&color=fff`}
            className="w-8 h-8 rounded-full"
            alt="Profile"
          />
          <span className="text-sm font-medium">{profile?.displayName || 'User'}</span>
          <i className="fas fa-chevron-down text-xs text-gray-500"></i>
        </button>
      </div>
    </header>
  )
}
