import { useEffect, useState } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { getDocument, setDocument } from '@/core/firebase/firestore'
import { serverTimestamp } from 'firebase/firestore'
import { toast, Card, Badge, Button, Avatar } from '@/shared/ui'
import InviteForm from './InviteForm'

interface Member {
  uid: string
  email: string
  displayName: string
  role: 'owner' | 'editor' | 'viewer'
  joinedAt: unknown
}

interface ProjectMembers {
  members: Member[]
  pendingInvites: string[]
}

export default function MembersPage() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const [members, setMembers] = useState<Member[]>([])
  const [pendingInvites, setPendingInvites] = useState<string[]>([])
  const [showInvite, setShowInvite] = useState(false)

  useEffect(() => {
    if (!activeProject) return
    async function load() {
      const data = await getDocument<ProjectMembers>(`projects/${activeProject!.id}/meta`, 'members')
      if (data) {
        setMembers(data.members || [])
        setPendingInvites(data.pendingInvites || [])
      }
    }
    load()
  }, [activeProject])

  async function inviteMember(email: string) {
    if (!activeProject) return
    if (pendingInvites.includes(email) || members.some((m) => m.email === email)) {
      toast.error('This person is already a member or has a pending invite.')
      return
    }

    const updated = [...pendingInvites, email]
    setPendingInvites(updated)
    setShowInvite(false)

    try {
      await setDocument(`projects/${activeProject.id}/meta`, 'members', {
        members,
        pendingInvites: updated,
        updatedAt: serverTimestamp(),
      })
      toast.success(`Invite sent to ${email}`)
    } catch {
      toast.error('Failed to send invite.')
      setPendingInvites(pendingInvites)
    }
  }

  async function removeMember(uid: string) {
    if (!activeProject) return
    const updated = members.filter((m) => m.uid !== uid)
    setMembers(updated)
    try {
      await setDocument(`projects/${activeProject.id}/meta`, 'members', {
        members: updated,
        pendingInvites,
        updatedAt: serverTimestamp(),
      })
      toast.success('Member removed.')
    } catch {
      toast.error('Failed to remove member.')
    }
  }

  async function cancelInvite(email: string) {
    if (!activeProject) return
    const updated = pendingInvites.filter((e) => e !== email)
    setPendingInvites(updated)
    try {
      await setDocument(`projects/${activeProject.id}/meta`, 'members', {
        members,
        pendingInvites: updated,
        updatedAt: serverTimestamp(),
      })
      toast.success('Invite cancelled.')
    } catch {
      toast.error('Failed to cancel invite.')
    }
  }

  const ROLE_VARIANT = {
    owner: 'warning' as const,
    editor: 'primary' as const,
    viewer: 'default' as const,
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Team Members</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage who has access to this project.
          </p>
        </div>
        <Button onClick={() => setShowInvite(true)}>Invite Member</Button>
      </div>

      {showInvite && (
        <InviteForm
          onInvite={inviteMember}
          onCancel={() => setShowInvite(false)}
        />
      )}

      {/* Members */}
      <div className="space-y-2">
        {members.length === 0 && pendingInvites.length === 0 && (
          <Card padding="md">
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
              No team members yet. Invite someone to collaborate.
            </p>
          </Card>
        )}

        {members.map((member) => (
          <Card key={member.uid} padding="sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={member.displayName} size="sm" />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{member.displayName}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{member.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={ROLE_VARIANT[member.role]}>{member.role}</Badge>
                {member.role !== 'owner' && (
                  <button
                    onClick={() => removeMember(member.uid)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                    title="Remove"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </Card>
        ))}

        {/* Pending invites */}
        {pendingInvites.map((email) => (
          <Card key={email} padding="sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{email}</p>
                  <p className="text-xs text-amber-600 dark:text-amber-400">Pending invite</p>
                </div>
              </div>
              <button
                onClick={() => cancelInvite(email)}
                className="text-xs text-gray-400 hover:text-red-500 transition-colors"
              >
                Cancel
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
