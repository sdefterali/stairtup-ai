import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProjectStore } from '@/core/store/projectStore'
import { useAuthStore } from '@/core/store/authStore'
import { useMentorStore } from '../store'
import { getConversations } from '../api'
import { Card, Spinner } from '@/shared/ui'
import type { Conversation } from '../types'

export default function HistoryPage() {
  const navigate = useNavigate()
  const activeProject = useProjectStore((s) => s.activeProject)
  const user = useAuthStore((s) => s.firebaseUser)
  const { setActiveConversation, setMessages } = useMentorStore()
  const [conversations, setConversations] = useState<(Conversation & { id: string })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!activeProject || !user) return

    async function load() {
      setLoading(true)
      const convs = await getConversations(activeProject!.id, user!.uid)
      setConversations(convs)
      setLoading(false)
    }

    load()
  }, [activeProject, user])

  function openConversation(conv: Conversation & { id: string }) {
    setActiveConversation(conv.id)
    setMessages(conv.messages)
    navigate('/mentor')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
        Chat History
      </h1>

      {conversations.length === 0 ? (
        <Card padding="lg" className="text-center">
          <p className="text-gray-500 dark:text-gray-400">
            No conversations yet. Start chatting with Spark!
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {conversations.map((conv) => {
            const lastMsg = conv.messages[conv.messages.length - 1]
            return (
              <Card
                key={conv.id}
                hover
                padding="md"
                onClick={() => openConversation(conv)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                      {conv.title}
                    </p>
                    {lastMsg && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                        {lastMsg.role === 'assistant' ? 'Spark: ' : 'You: '}
                        {lastMsg.content.slice(0, 80)}
                      </p>
                    )}
                  </div>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 flex-shrink-0 ml-2">
                    {conv.messages.length} msgs
                  </span>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
