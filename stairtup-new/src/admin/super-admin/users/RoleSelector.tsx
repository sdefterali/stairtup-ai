import type { UserRole } from '@/core/store/authStore'

interface Props {
  currentRole: UserRole
  onChange: (role: UserRole) => void
  disabled?: boolean
}

const ROLES: { value: UserRole; label: string; desc: string }[] = [
  { value: 'user', label: 'User', desc: 'Standard user' },
  { value: 'admin', label: 'Admin', desc: 'Project admin' },
  { value: 'superadmin', label: 'Super Admin', desc: 'Full platform access' },
]

export default function RoleSelector({ currentRole, onChange, disabled }: Props) {
  return (
    <div className="space-y-1.5">
      {ROLES.map((role) => (
        <button
          key={role.value}
          onClick={() => onChange(role.value)}
          disabled={disabled || role.value === currentRole}
          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
            role.value === currentRole
              ? 'bg-primary/10 text-primary border border-primary/30'
              : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-transparent'
          } disabled:opacity-50`}
        >
          <span className="font-medium">{role.label}</span>
          <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">{role.desc}</span>
        </button>
      ))}
    </div>
  )
}
