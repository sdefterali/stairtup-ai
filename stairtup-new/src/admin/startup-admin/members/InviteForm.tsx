import { useState } from 'react'
import { Card, Input, Button } from '@/shared/ui'

interface Props {
  onInvite: (email: string) => void
  onCancel: () => void
}

export default function InviteForm({ onInvite, onCancel }: Props) {
  const [email, setEmail] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || !trimmed.includes('@')) return
    onInvite(trimmed)
    setEmail('')
  }

  return (
    <Card padding="md">
      <form onSubmit={handleSubmit} className="flex items-end gap-3">
        <div className="flex-1">
          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="colleague@example.com"
          />
        </div>
        <Button type="submit">Send Invite</Button>
        <Button type="button" onClick={onCancel} className="!bg-gray-100 !text-gray-700 hover:!bg-gray-200 dark:!bg-gray-800 dark:!text-gray-300">
          Cancel
        </Button>
      </form>
    </Card>
  )
}
