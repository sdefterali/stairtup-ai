import { useState } from 'react'
import { setDocument } from '@/core/firebase/firestore'
import { serverTimestamp } from 'firebase/firestore'
import { Card, Badge, Button, Avatar, toast } from '@/shared/ui'
import type { UserRole } from '@/core/store/authStore'
import type { UserWithId } from './UsersPage'
import RoleSelector from './RoleSelector'

interface Props {
  user: UserWithId
  onClose: () => void
  onUpdated: (user: UserWithId) => void
}

export default function UserDetailPanel({ user, onClose, onUpdated }: Props) {
  const [saving, setSaving] = useState(false)

  async function changeRole(newRole: UserRole) {
    setSaving(true)
    try {
      const updated = { ...user, role: newRole }
      await setDocument('users', user.id, { ...updated, updatedAt: serverTimestamp() })
      onUpdated(updated)
      toast.success(`Role changed to ${newRole}`)
    } catch {
      toast.error('Failed to update role.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">User Detail</p>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex flex-col items-center text-center mb-6">
        <Avatar name={user.displayName} size="lg" />
        <p className="mt-3 font-semibold text-gray-900 dark:text-gray-100">{user.displayName}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
        <Badge variant={user.role === 'superadmin' ? 'warning' : user.role === 'admin' ? 'primary' : 'default'} className="mt-2">
          {user.role}
        </Badge>
      </div>

      <div className="space-y-4 border-t border-gray-200 dark:border-gray-800 pt-4">
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-2">Role Management</p>
          <RoleSelector
            currentRole={user.role}
            onChange={changeRole}
            disabled={saving}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{user.totalProjects}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Projects</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {user.preferences?.theme || 'system'}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Theme</p>
          </div>
        </div>

        <Button
          onClick={() => {
            if (confirm(`Disable account for ${user.displayName}?`)) {
              toast.info('Account disable requires Cloud Function (not yet implemented).')
            }
          }}
          className="w-full !bg-red-50 !text-red-600 hover:!bg-red-100 dark:!bg-red-900/20 dark:!text-red-400"
        >
          Disable Account
        </Button>
      </div>
    </Card>
  )
}
