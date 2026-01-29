import { useEffect, useState } from 'react'
import { queryCollection } from '@/core/firebase/firestore'
import { orderBy } from 'firebase/firestore'
import { Input, CollapsibleSection } from '@/shared/ui'
import type { UserProfile } from '@/core/store/authStore'
import UserTable from './UserTable'
import UserDetailPanel from './UserDetailPanel'

export type UserWithId = UserProfile & { id: string }

export default function UsersPage() {
  const [users, setUsers] = useState<UserWithId[]>([])
  const [search, setSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState<UserWithId | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const data = await queryCollection<UserProfile>('users', orderBy('createdAt', 'desc'))
        setUsers(data)
      } catch {
        // empty
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = users.filter((u) => {
    const q = search.toLowerCase()
    return (
      u.email.toLowerCase().includes(q) ||
      u.displayName.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    )
  })

  function handleUserUpdated(updated: UserWithId) {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
    setSelectedUser(updated)
  }

  if (loading) {
    return <p className="text-sm text-gray-500 dark:text-gray-400 py-8 text-center">Loading users...</p>
  }

  return (
    <div className="space-y-6">
      {/* Header with Search */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            User Management
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage user accounts and permissions ({users.length} total)
          </p>
        </div>
        <div className="w-64">
          <Input
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* User Table */}
      <CollapsibleSection
        title="Users"
        description={`${filtered.length} user${filtered.length !== 1 ? 's' : ''} ${search ? 'matching search' : ''}`}
        defaultOpen={false}
      >
        <div className="flex gap-6">
          <div className={selectedUser ? 'flex-1 min-w-0' : 'w-full'}>
            <UserTable
              users={filtered}
              selectedId={selectedUser?.id || null}
              onSelect={setSelectedUser}
            />
          </div>

          {selectedUser && (
            <div className="w-80 flex-shrink-0">
              <UserDetailPanel
                user={selectedUser}
                onClose={() => setSelectedUser(null)}
                onUpdated={handleUserUpdated}
              />
            </div>
          )}
        </div>
      </CollapsibleSection>
    </div>
  )
}
