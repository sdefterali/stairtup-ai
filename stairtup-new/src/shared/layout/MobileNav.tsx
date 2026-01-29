import { NavLink } from 'react-router-dom'

const MOBILE_TABS = [
  { label: 'Overview', icon: '🏠', path: '/dashboard' },
  { label: 'Build', icon: '🏗️', path: '/build/idea-forge' },
  { label: 'Finance', icon: '💰', path: '/finance' },
  { label: 'Tools', icon: '🛠️', path: '/tools' },
  { label: 'Mentor', icon: '🧠', path: '/mentor' },
]

export default function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-[var(--color-dark-card)] border-t border-gray-200 dark:border-gray-800 flex items-center justify-around h-14">
      {MOBILE_TABS.map((tab) => (
        <NavLink
          key={tab.path}
          to={tab.path}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 px-2 text-[10px] ${
              isActive
                ? 'text-primary font-medium'
                : 'text-gray-400 dark:text-gray-500'
            }`
          }
        >
          <span className="text-lg">{tab.icon}</span>
          <span>{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
