import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import ProjectSelector from './ProjectSelector'

interface NavItem {
  label: string
  path: string
  icon: string
  badge?: number
  badgeColor?: 'gray' | 'coral'
  locked?: boolean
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
      { label: 'Product Roadmap', path: '/build/product-roadmap', icon: 'fa-map', locked: true },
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
      { label: 'Business Sim', path: '/finance/business-sim', icon: 'fa-chart-pie', locked: true },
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
]

const BOTTOM_ITEMS: NavItem[] = [
  { label: 'Settings', path: '/settings', icon: 'fa-cog' },
  { label: 'Help & Support', path: '/help', icon: 'fa-question-circle' },
]

function NavItem({ item }: { item: NavItem }) {
  if (item.locked) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 dark:text-gray-600 cursor-not-allowed opacity-60">
        <i className={`fas ${item.icon}`}></i>
        <span className="flex-1">{item.label}</span>
        <i className="fas fa-lock text-xs"></i>
      </div>
    )
  }

  return (
    <NavLink
      to={item.path}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
          isActive
            ? 'bg-gradient-coral text-white font-medium'
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#1a1d2e]'
        }`
      }
    >
      <i className={`fas ${item.icon}`}></i>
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
}: {
  section: NavSection
  isOpen: boolean
  onToggle: () => void
}) {
  return (
    <div className="mb-3">
      {/* Section Header - More prominent */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-2 px-3 py-2 mb-1 text-[10px] font-bold uppercase tracking-widest text-gray-900 dark:text-gray-100 hover:text-coral-600 dark:hover:text-coral-400 transition-all duration-200 cursor-pointer"
      >
        <i className={`fas ${section.icon} text-xs`}></i>
        <span className="flex-1 text-left">{section.title}</span>
        <i
          className={`fas fa-chevron-right text-[8px] transition-transform duration-300 ${
            isOpen ? 'rotate-90' : ''
          }`}
        ></i>
      </button>

      {/* Collapsible Content */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="space-y-1 pl-2">
          {section.items.map((item) => (
            <NavItem key={item.path} item={item} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Sidebar() {
  const location = useLocation()

  // Find which section contains the current path
  const getActiveSectionTitle = (pathname: string): string => {
    for (const section of NAV_SECTIONS) {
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
      {/* Logo */}
      <div className="p-6 flex items-center gap-3 flex-shrink-0">
        <div className="w-10 h-10 rounded-xl bg-gradient-coral flex items-center justify-center">
          <i className="fas fa-rocket text-white text-lg"></i>
        </div>
        <span className="text-xl font-bold gradient-text">Stairtup</span>
      </div>

      {/* Navigation - Scrollable */}
      <nav className="flex-1 px-3 overflow-y-auto">
        {NAV_SECTIONS.map((section) => (
          <CollapsibleSection
            key={section.title}
            section={section}
            isOpen={openSections.has(section.title)}
            onToggle={() => handleToggle(section.title)}
          />
        ))}
      </nav>

      {/* Project Selector - Above bottom actions */}
      <div className="px-3 pb-3 flex-shrink-0">
        <ProjectSelector />
      </div>

      {/* Bottom Actions - Sticky at bottom */}
      <div className="p-3 pt-0 space-y-1 border-t border-gray-200 dark:border-gray-800 flex-shrink-0">
        {BOTTOM_ITEMS.map((item) => (
          <NavItem key={item.path} item={item} />
        ))}
      </div>
    </aside>
  )
}
