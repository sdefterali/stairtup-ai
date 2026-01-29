import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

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
    items: [{ label: 'Overview', path: '/dashboard/overview', icon: 'fa-home' }],
  },
  {
    title: 'BUILD',
    icon: 'fa-hammer',
    items: [
      { label: 'Idea Forge', path: '/build/idea-forge', icon: 'fa-lightbulb', badge: 3 },
      { label: 'Growth Engine', path: '/build/growth-engine', icon: 'fa-rocket', locked: true },
      { label: 'Product Roadmap', path: '/build/product-roadmap', icon: 'fa-map', locked: true },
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
        className="w-full flex items-center gap-2 px-3 py-2 mb-1 text-[10px] font-bold uppercase tracking-widest text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-all duration-200 cursor-pointer"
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
    // Eğer settings veya help sayfasındaysak, localStorage'dan son section'ı al
    if (pathname.startsWith('/settings') || pathname.startsWith('/help')) {
      return localStorage.getItem('lastActiveSection') || 'DASHBOARD'
    }

    for (const section of NAV_SECTIONS) {
      for (const item of section.items) {
        if (pathname.startsWith(item.path)) {
          return section.title
        }
      }
    }
    return 'DASHBOARD' // Default to DASHBOARD if no match
  }

  // State: open section based on current route
  const [openSection, setOpenSection] = useState<string>(getActiveSectionTitle(location.pathname))

  // Update open section when route changes
  useEffect(() => {
    setOpenSection(getActiveSectionTitle(location.pathname))
  }, [location.pathname])

  const handleToggle = (sectionTitle: string) => {
    const newSection = openSection === sectionTitle ? '' : sectionTitle
    setOpenSection(newSection)
    if (newSection) {
      localStorage.setItem('lastActiveSection', newSection)
    }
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

      {/* Search */}
      <div className="px-4 mb-4 flex-shrink-0">
        <div className="relative">
          <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
          <input
            type="text"
            placeholder="Search within project..."
            className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-[#1a1d2e] border border-transparent focus:border-coral-400 dark:focus:border-coral-500 rounded-lg text-sm outline-none transition-all duration-200"
          />
        </div>
      </div>

      {/* Navigation - Scrollable */}
      <nav className="flex-1 px-3 overflow-y-auto">
        {NAV_SECTIONS.map((section) => (
          <CollapsibleSection
            key={section.title}
            section={section}
            isOpen={openSection === section.title}
            onToggle={() => handleToggle(section.title)}
          />
        ))}
      </nav>

      {/* Bottom Actions - Sticky at bottom */}
      <div className="p-3 space-y-1 border-t border-gray-200 dark:border-gray-800 flex-shrink-0">
        {BOTTOM_ITEMS.map((item) => (
          <NavItem key={item.path} item={item} />
        ))}
      </div>
    </aside>
  )
}
