import { useState, useEffect, useRef } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useProjectStore } from '@/core/store/projectStore'
import { useAuthStore } from '@/core/store/authStore'
import { useAuth } from '@/core/auth/useAuth'
import { updateDocument, getDocument } from '@/core/firebase/firestore'

interface NavItem {
  label: string
  path: string
  icon: string
  badge?: number
  badgeColor?: 'gray' | 'coral'
  locked?: boolean
  adminOnly?: boolean
}

interface NavSection {
  title: string
  icon: string
  items: NavItem[]
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: 'DASHBOARD',
    icon: 'fa-chart-line',
    items: [
      { label: 'Overview', path: '/dashboard/overview', icon: 'fa-home' },
      { label: 'Classic View', path: '/dashboard/classic', icon: 'fa-th-large' },
    ],
  },
  {
    title: 'BUILD',
    icon: 'fa-hammer',
    items: [
      { label: 'Idea Forge', path: '/build/idea-forge', icon: 'fa-lightbulb', badge: 3 },
      { label: 'Product Roadmap', path: '/build/product-roadmap', icon: 'fa-map' },
    ],
  },
  {
    title: 'GROW',
    icon: 'fa-chart-line',
    items: [
      { label: 'Growth Engine', path: '/growth', icon: 'fa-rocket' },
    ],
  },
  {
    title: 'FINANCE',
    icon: 'fa-dollar-sign',
    items: [
      { label: 'Business Sim', path: '/finance/business-sim', icon: 'fa-chart-pie' },
      { label: 'Cap Table', path: '/finance/cap-table', icon: 'fa-table', locked: true },
    ],
  },
  {
    title: 'FUNDRAISE',
    icon: 'fa-handshake',
    items: [
      { label: 'Pitch Deck', path: '/fundraise/pitch-deck', icon: 'fa-presentation', locked: true },
      { label: 'Investor Hub', path: '/fundraise/investor-hub', icon: 'fa-briefcase', locked: true },
    ],
  },
  {
    title: 'COMPANY',
    icon: 'fa-building',
    items: [
      { label: 'Legal', path: '/company/legal', icon: 'fa-gavel', locked: true },
      { label: 'Team', path: '/company/team', icon: 'fa-users', badge: 2, badgeColor: 'coral', locked: true },
    ],
  },
  {
    title: 'MENTOR',
    icon: 'fa-user-graduate',
    items: [
      { label: 'AI Chat', path: '/mentor', icon: 'fa-comments' },
      { label: 'Chat History', path: '/mentor/history', icon: 'fa-history' },
    ],
  },
  {
    title: 'SETTINGS',
    icon: 'fa-cog',
    items: [
      { label: 'Super Admin', path: '/admin', icon: 'fa-crown', adminOnly: true, badgeColor: 'coral' },
      { label: 'Configuration', path: '/settings', icon: 'fa-cog' },
      { label: 'Menu', path: '/settings/menu', icon: 'fa-bars' },
      { label: 'Profile', path: '/settings/profile', icon: 'fa-user' },
      { label: 'Notifications', path: '/settings/notifications', icon: 'fa-bell' },
      { label: 'Integrations', path: '/settings/integrations', icon: 'fa-plug' },
      { label: 'Help', path: '/help', icon: 'fa-question-circle' },
    ],
  },
]

// Project Name Display Component
function ProjectNameDisplay() {
  const activeProject = useProjectStore((s) => s.activeProject)
  if (!activeProject) return null

  return (
    <span className="text-xs text-gray-500 dark:text-gray-400 truncate block">
      {activeProject.name}
    </span>
  )
}

// Project Selector Dropdown Component
function ProjectSelectorDropdown({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const { projects, activeProject, setActiveProject } = useProjectStore()

  // Debug
  console.log('[ProjectSelectorDropdown] Projects:', projects.length, projects)

  async function handleProjectSelect(project: typeof activeProject) {
    if (!project || !firebaseUser) return

    onClose()
    setActiveProject(project)

    // Update user's active project
    await updateDocument('users', firebaseUser.uid, { activeProjectId: project.id }).catch(() => {})

    // Check if onboarding is complete
    try {
      const onboardingMeta = await getDocument(`projects/${project.id}/meta`, 'onboarding')
      if (!onboardingMeta?.completedAt) {
        navigate('/onboarding')
        return
      }
    } catch {
      navigate('/onboarding')
      return
    }

    navigate('/dashboard/overview')
  }

  function handleCreateNew() {
    onClose()
    navigate('/projects/new')
  }

  function handleManageProjects() {
    onClose()
    navigate('/projects')
  }

  const displayProjects = projects.slice(0, 5)
  const showAllProjectsLink = projects.length > 1

  return (
    <div className="bg-white dark:bg-[#1a1d2e] border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl">
      {/* Projects list */}
      <div className="py-2">
        {displayProjects.length > 0 ? (
          displayProjects.map((project) => (
            <button
              key={project.id}
              onClick={() => handleProjectSelect(project)}
              className={`w-full px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                activeProject?.id === project.id ? 'bg-primary/10' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-coral flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-rocket text-white text-xs"></i>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                    {project.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {project.stage.charAt(0).toUpperCase() + project.stage.slice(1)} stage
                  </p>
                </div>
                {activeProject?.id === project.id && (
                  <i className="fas fa-check text-primary flex-shrink-0"></i>
                )}
              </div>
            </button>
          ))
        ) : (
          <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
            No projects yet
          </div>
        )}
      </div>

      {/* All projects link */}
      {showAllProjectsLink && (
        <>
          <div className="border-t border-gray-200 dark:border-gray-700" />
          <button
            onClick={handleManageProjects}
            className="w-full px-4 py-2.5 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center gap-2"
          >
            <i className="fas fa-folder-open w-4"></i>
            <span>All Projects ({projects.length})</span>
          </button>
        </>
      )}

      <div className="border-t border-gray-200 dark:border-gray-700" />

      {/* New project button */}
      <button
        onClick={handleCreateNew}
        className="w-full px-4 py-2.5 text-left text-sm font-medium text-primary hover:bg-primary/5 dark:hover:bg-primary/10 transition-colors flex items-center gap-2"
      >
        <i className="fas fa-plus w-4"></i>
        <span>New Project</span>
      </button>
    </div>
  )
}

function NavItem({
  item,
  showIcons = true,
  compactMode = false
}: {
  item: NavItem
  showIcons?: boolean
  compactMode?: boolean
}) {
  const navRef = useRef<HTMLAnchorElement>(null)
  const location = useLocation()
  const { isSuperAdmin } = useAuth()

  // Scroll to active item when route changes
  useEffect(() => {
    if (navRef.current && location.pathname === item.path) {
      navRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }
  }, [location.pathname, item.path])

  // Hide admin-only items from non-admins
  if (item.adminOnly && !isSuperAdmin) {
    return null
  }

  const paddingClass = compactMode ? 'px-3 py-2' : 'px-4 py-3'

  if (item.locked) {
    return (
      <div className={`flex items-center gap-3 ${paddingClass} rounded-xl text-gray-400 dark:text-gray-600 cursor-not-allowed opacity-60`}>
        {showIcons && <i className={`fas ${item.icon}`}></i>}
        <span className="flex-1">{item.label}</span>
        <i className="fas fa-lock text-xs"></i>
      </div>
    )
  }

  return (
    <NavLink
      ref={navRef}
      to={item.path}
      className={({ isActive }) =>
        `flex items-center gap-3 ${paddingClass} rounded-xl transition-all duration-200 ${
          isActive
            ? 'bg-gradient-coral text-white font-medium'
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#1a1d2e]'
        }`
      }
    >
      {showIcons && <i className={`fas ${item.icon} ${item.adminOnly ? 'text-yellow-500' : ''}`}></i>}
      <span className="flex-1">{item.label}</span>
      {item.badge && (
        <span
          className={`px-2 py-0.5 text-xs rounded-full ${
            item.badgeColor === 'coral'
              ? 'bg-coral-100 dark:bg-coral-900/30 text-coral-600 dark:text-coral-400'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
          }`}
        >
          {item.badge}
        </span>
      )}
    </NavLink>
  )
}

function CollapsibleSection({
  section,
  isOpen,
  onToggle,
  showIcons = true,
  compactMode = false,
  collapsible = true,
}: {
  section: NavSection
  isOpen: boolean
  onToggle: () => void
  showIcons?: boolean
  compactMode?: boolean
  collapsible?: boolean
}) {
  return (
    <div className={compactMode ? 'mb-2' : 'mb-3'}>
      {/* Section Header - More prominent */}
      <button
        onClick={onToggle}
        className={`w-full flex items-center gap-2 px-3 mb-1 text-[10px] font-bold uppercase tracking-widest text-gray-900 dark:text-gray-100 hover:text-coral-600 dark:hover:text-coral-400 transition-all duration-200 ${
          collapsible ? 'cursor-pointer' : 'cursor-default'
        } ${compactMode ? 'py-1' : 'py-2'}`}
      >
        {showIcons && <i className={`fas ${section.icon} text-xs`}></i>}
        <span className="flex-1 text-left">{section.title}</span>
        {collapsible && (
          <i
            className={`fas fa-chevron-right text-[8px] transition-transform duration-300 ${
              isOpen ? 'rotate-90' : ''
            }`}
          ></i>
        )}
      </button>

      {/* Collapsible Content */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className={`pl-2 ${compactMode ? 'space-y-0.5' : 'space-y-1'}`}>
          {section.items.map((item) => (
            <NavItem key={item.path} item={item} showIcons={showIcons} compactMode={compactMode} />
          ))}
        </div>
      </div>
    </div>
  )
}

interface MenuPreferences {
  sections?: Array<{ id: string; enabled: boolean; order: number }>
  sidebarPosition?: 'left' | 'right'
  collapsible?: boolean
  showIcons?: boolean
  compactMode?: boolean
}

export default function Sidebar() {
  const location = useLocation()
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const [showProjectSelector, setShowProjectSelector] = useState(false)
  const projectSelectorRef = useRef<HTMLDivElement>(null)

  // Menu preferences (hardcoded for now - Firestore integration disabled)
  const menuPrefs: MenuPreferences = {
    collapsible: true,
    showIcons: true,
    compactMode: false,
  }

  // Load menu preferences from Firestore (TEMPORARILY DISABLED)
  useEffect(() => {
    // Skip loading preferences for now to avoid Firestore rules errors
    // TODO: Re-enable after fixing Firestore rules
    return

    // async function loadMenuPrefs() {
    //   if (!firebaseUser) return

    //   try {
    //     const prefs = await getDocument(`users/${firebaseUser.uid}/preferences`, 'menu')
    //     if (prefs) {
    //       setMenuPrefs(prefs)
    //     }
    //   } catch (error) {
    //     console.warn('Failed to load menu preferences:', error)
    //   }
    // }

    // loadMenuPrefs()
  }, [firebaseUser])

  // Close project selector dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (projectSelectorRef.current && !projectSelectorRef.current.contains(event.target as Node)) {
        setShowProjectSelector(false)
      }
    }

    if (showProjectSelector) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showProjectSelector])

  // Apply user menu preferences (filter and sort sections)
  const getFilteredSections = (): NavSection[] => {
    if (!menuPrefs.sections) return NAV_SECTIONS

    // Create a map of section preferences
    const sectionMap = new Map(
      menuPrefs.sections.map(s => [s.id, s])
    )

    // Filter out disabled sections and sort by order
    return NAV_SECTIONS
      .map(section => {
        const pref = sectionMap.get(section.title.toLowerCase())
        return {
          section,
          enabled: pref?.enabled !== false,
          order: pref?.order ?? 999,
        }
      })
      .filter(item => item.enabled)
      .sort((a, b) => a.order - b.order)
      .map(item => item.section)
  }

  const filteredSections = getFilteredSections()

  // Find which section contains the current path
  const getActiveSectionTitle = (pathname: string): string => {
    for (const section of filteredSections) {
      for (const item of section.items) {
        if (pathname.startsWith(item.path)) {
          return section.title
        }
      }
    }
    return 'DASHBOARD' // Default to DASHBOARD if no match
  }

  // State: multiple sections can be open at the same time
  const [openSections, setOpenSections] = useState<Set<string>>(() => {
    // Initialize with the active section
    const activeSection = getActiveSectionTitle(location.pathname)
    return new Set([activeSection])
  })

  // Update open sections when route changes (add active section if not already open)
  useEffect(() => {
    const activeSection = getActiveSectionTitle(location.pathname)
    setOpenSections((prev) => new Set(prev).add(activeSection))
  }, [location.pathname])

  const handleToggle = (sectionTitle: string) => {
    setOpenSections((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(sectionTitle)) {
        newSet.delete(sectionTitle)
      } else {
        newSet.add(sectionTitle)
      }
      return newSet
    })
  }

  return (
    <aside className="w-64 h-screen bg-white dark:bg-[#0f1117] border-r border-gray-200 dark:border-gray-800 flex flex-col">
      {/* Logo & Project Selector */}
      <div className="p-6 flex-shrink-0" ref={projectSelectorRef}>
        <button
          onClick={() => setShowProjectSelector(!showProjectSelector)}
          className="w-full flex items-center gap-3 group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-coral flex items-center justify-center flex-shrink-0">
            <i className="fas fa-rocket text-white text-lg"></i>
          </div>
          <div className="flex-1 min-w-0 text-left">
            <span className="text-xl font-bold gradient-text block">Stairtup</span>
            <ProjectNameDisplay />
          </div>
          <i className={`fas fa-chevron-down text-xs text-gray-400 transition-transform ${showProjectSelector ? 'rotate-180' : ''}`}></i>
        </button>

        {/* Project Selector Dropdown */}
        {showProjectSelector && (
          <div className="mt-2">
            <ProjectSelectorDropdown onClose={() => setShowProjectSelector(false)} />
          </div>
        )}
      </div>

      {/* Navigation - Scrollable */}
      <nav className={`flex-1 px-3 overflow-y-auto ${menuPrefs.compactMode ? 'space-y-1' : ''}`}>
        {filteredSections.map((section) => (
          <CollapsibleSection
            key={section.title}
            section={section}
            isOpen={menuPrefs.collapsible !== false ? openSections.has(section.title) : true}
            onToggle={() => menuPrefs.collapsible !== false && handleToggle(section.title)}
            showIcons={menuPrefs.showIcons !== false}
            compactMode={menuPrefs.compactMode === true}
            collapsible={menuPrefs.collapsible !== false}
          />
        ))}
      </nav>
    </aside>
  )
}
