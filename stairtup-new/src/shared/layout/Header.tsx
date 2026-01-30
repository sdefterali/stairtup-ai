import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/core/auth/useAuth'
import { useUIStore } from '@/core/store/uiStore'
import SparkChatDrawer from './SparkChatDrawer'

interface SearchResult {
  id: string
  label: string
  icon: string
  path?: string
  action?: () => void
  description?: string
}

interface SearchCategory {
  id: string
  title: string
  results: SearchResult[]
}

export default function Header() {
  const navigate = useNavigate()
  const { profile, signOut, isSuperAdmin } = useAuth()
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  const [isDark, setIsDark] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [showSparkDrawer, setShowSparkDrawer] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const profileMenuRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // No breadcrumb needed - removed per user request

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

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false)
      }
    }

    if (showSearchResults) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showSearchResults])

  // Generate search categories with all available items (memoized)
  const getSearchCategories = useCallback((): SearchCategory[] => {
    const categories: SearchCategory[] = []

    // Applications category - menu items
    const applications: SearchResult[] = [
      { id: 'overview', label: 'Overview', icon: 'fa-home', path: '/dashboard/overview', description: 'View your startup dashboard' },
      { id: 'idea-forge', label: 'Idea Forge', icon: 'fa-lightbulb', path: '/build/idea-forge', description: 'Refine your startup idea' },
      { id: 'product-roadmap', label: 'Product Roadmap', icon: 'fa-map', path: '/build/product-roadmap', description: 'Plan your product development' },
      { id: 'growth-engine', label: 'Growth Engine', icon: 'fa-rocket', path: '/growth', description: 'Grow your startup' },
      { id: 'business-sim', label: 'Business Simulator', icon: 'fa-chart-pie', path: '/finance/business-sim', description: 'Financial modeling & planning' },
      { id: 'mentor', label: 'AI Chat', icon: 'fa-comments', path: '/mentor', description: 'Chat with Spark AI mentor' },
      { id: 'settings', label: 'Settings', icon: 'fa-cog', path: '/settings', description: 'Configure your workspace' },
    ]

    if (isSuperAdmin) {
      applications.push({ id: 'admin', label: 'Super Admin', icon: 'fa-crown', path: '/admin', description: 'Platform administration' })
    }

    categories.push({ id: 'applications', title: 'Applications', results: applications })

    // Knowledgebase category
    categories.push({
      id: 'knowledgebase',
      title: 'Knowledgebase',
      results: [
        { id: 'kb-lean', label: 'Lean Startup Methodology', icon: 'fa-book', description: 'Learn the basics of lean startup' },
        { id: 'kb-validation', label: 'Customer Validation Guide', icon: 'fa-users', description: 'How to validate your idea' },
        { id: 'kb-metrics', label: 'Key Startup Metrics', icon: 'fa-chart-bar', description: 'Track what matters' },
      ]
    })

    // Recent category
    categories.push({
      id: 'recent',
      title: 'Recent',
      results: [
        { id: 'rec-1', label: 'Core Profile - Problem Definition', icon: 'fa-file-alt', path: '/build/idea-forge/core-profile', description: 'Opened 2 hours ago' },
        { id: 'rec-2', label: 'Market Intelligence Report', icon: 'fa-file-alt', path: '/build/idea-forge/market-intel', description: 'Opened yesterday' },
      ]
    })

    // Quick Actions category
    categories.push({
      id: 'actions',
      title: 'Quick Actions',
      results: [
        { id: 'act-project', label: 'Create New Project', icon: 'fa-plus-circle', path: '/projects/new', description: 'Start a new startup project' },
        { id: 'act-spark', label: 'Ask Spark AI', icon: 'fa-brain', action: () => setShowSparkDrawer(true), description: 'Open AI chat' },
        { id: 'act-theme', label: `Switch to ${isDark ? 'Light' : 'Dark'} Mode`, icon: isDark ? 'fa-sun' : 'fa-moon', action: toggleTheme, description: 'Toggle theme' },
      ]
    })

    // Help & Support category
    categories.push({
      id: 'help',
      title: 'Help & Support',
      results: [
        { id: 'help-guide', label: 'Getting Started Guide', icon: 'fa-graduation-cap', description: 'Learn how to use Stairtup' },
        { id: 'help-docs', label: 'Documentation', icon: 'fa-file-alt', description: 'View all documentation' },
        { id: 'help-support', label: 'Contact Support', icon: 'fa-headset', description: 'Get help from our team' },
      ]
    })

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      return categories
        .map(cat => ({
          ...cat,
          results: cat.results.filter(result =>
            result.label.toLowerCase().includes(query) ||
            result.description?.toLowerCase().includes(query)
          )
        }))
        .filter(cat => cat.results.length > 0)
    }

    return categories
  }, [searchQuery, isDark, isSuperAdmin])

  // Keyboard navigation for search results
  useEffect(() => {
    if (!showSearchResults) return

    const handleKeyDown = (e: KeyboardEvent) => {
      const allResults = getSearchCategories().flatMap(cat => cat.results)

      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(prev => Math.min(prev + 1, allResults.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(prev => Math.max(prev - 1, 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        handleSelectResult(allResults[selectedIndex])
      } else if (e.key === 'Escape') {
        e.preventDefault()
        setShowSearchResults(false)
        searchInputRef.current?.blur()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [showSearchResults, selectedIndex, getSearchCategories])

  const handleSelectResult = useCallback((result: SearchResult | undefined) => {
    if (!result) return

    setShowSearchResults(false)
    setSearchQuery('')
    searchInputRef.current?.blur()

    if (result.action) {
      result.action()
    } else if (result.path) {
      navigate(result.path)
    }
  }, [navigate])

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

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-[#1a1d2e] transition-colors text-gray-600 dark:text-gray-400"
          title="Geri Git"
        >
          <i className="fas fa-arrow-left"></i>
        </button>

        {/* Spotlight Search */}
        <div className="flex-1 max-w-3xl" ref={searchRef}>
          <div className="relative">
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm z-10"></i>
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setShowSearchResults(true)
                setSelectedIndex(0)
              }}
              onFocus={() => setShowSearchResults(true)}
              placeholder="Search everything... (Applications, Knowledgebase, Quick Actions)"
              className="w-full pl-11 pr-4 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-coral-400 dark:focus:ring-coral-500 transition-shadow text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-500"
            />

            {/* Spotlight Results Dropdown */}
            {showSearchResults && (
              <div className="absolute top-full mt-2 left-0 right-0 bg-white dark:bg-[#1a1d2e] rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 max-h-[500px] overflow-y-auto z-50">
                {getSearchCategories().length > 0 ? (
                  <div className="py-2">
                    {getSearchCategories().map((category, catIndex) => {
                      const prevResultsCount = getSearchCategories()
                        .slice(0, catIndex)
                        .reduce((sum, cat) => sum + cat.results.length, 0)

                      return (
                        <div key={category.id} className="mb-3 last:mb-0">
                          {/* Category Header */}
                          <div className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                            {category.title}
                          </div>

                          {/* Category Results */}
                          <div className="space-y-0.5">
                            {category.results.map((result, resultIndex) => {
                              const globalIndex = prevResultsCount + resultIndex
                              const isSelected = globalIndex === selectedIndex

                              return (
                                <button
                                  key={result.id}
                                  onClick={() => handleSelectResult(result)}
                                  onMouseEnter={() => setSelectedIndex(globalIndex)}
                                  className={`w-full px-4 py-3 text-left transition-colors flex items-center gap-3 ${
                                    isSelected
                                      ? 'bg-gradient-coral text-white'
                                      : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                                  }`}
                                >
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                    isSelected
                                      ? 'bg-white/20'
                                      : 'bg-gray-100 dark:bg-gray-800'
                                  }`}>
                                    <i className={`fas ${result.icon} text-sm ${
                                      isSelected ? 'text-white' : 'text-gray-600 dark:text-gray-400'
                                    }`}></i>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className={`font-medium text-sm truncate ${
                                      isSelected ? 'text-white' : 'text-gray-900 dark:text-gray-100'
                                    }`}>
                                      {result.label}
                                    </div>
                                    {result.description && (
                                      <div className={`text-xs truncate mt-0.5 ${
                                        isSelected ? 'text-white/80' : 'text-gray-500 dark:text-gray-400'
                                      }`}>
                                        {result.description}
                                      </div>
                                    )}
                                  </div>
                                  {isSelected && (
                                    <i className="fas fa-arrow-right text-white text-xs flex-shrink-0"></i>
                                  )}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })}

                    {/* Footer hint */}
                    <div className="border-t border-gray-200 dark:border-gray-700 mt-2 pt-2 px-4 pb-2">
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-[10px] font-mono">↑↓</kbd>
                            Navigate
                          </span>
                          <span className="flex items-center gap-1">
                            <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-[10px] font-mono">↵</kbd>
                            Select
                          </span>
                          <span className="flex items-center gap-1">
                            <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-[10px] font-mono">Esc</kbd>
                            Close
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    <i className="fas fa-search text-2xl mb-2 opacity-50"></i>
                    <p className="text-sm">No results found for "{searchQuery}"</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 ml-6">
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
