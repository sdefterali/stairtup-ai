import { Badge, Avatar } from '@/shared/ui'
import type { UserWithId } from './UsersPage'
import type { UserRole } from '@/core/store/authStore'

interface Props {
  users: UserWithId[]
  selectedId: string | null
  onSelect: (user: UserWithId) => void
}

const ROLE_VARIANT: Record<UserRole, 'default' | 'primary' | 'warning'> = {
  user: 'default',
  admin: 'primary',
  superadmin: 'warning',
}

export default function UserTable({ users, selectedId, onSelect }: Props) {
  if (users.length === 0) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400 py-8 text-center">No users found.</p>
    )
  }

  return (
    <div className="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 dark:bg-[var(--color-dark-card)] border-b border-gray-200 dark:border-gray-800">
            <th className="text-left px-4 py-2.5 font-medium text-gray-500 dark:text-gray-400">User</th>
            <th className="text-left px-4 py-2.5 font-medium text-gray-500 dark:text-gray-400">Role</th>
            <th className="text-left px-4 py-2.5 font-medium text-gray-500 dark:text-gray-400">Projects</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr
              key={user.id}
              onClick={() => onSelect(user)}
              className={`border-b border-gray-100 dark:border-gray-800/50 cursor-pointer transition-colors ${
                selectedId === user.id
                  ? 'bg-primary/5 dark:bg-primary/10'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
              }`}
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Avatar name={user.displayName} size="sm" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">{user.displayName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <Badge variant={ROLE_VARIANT[user.role]}>{user.role}</Badge>
              </td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                {user.totalProjects}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
