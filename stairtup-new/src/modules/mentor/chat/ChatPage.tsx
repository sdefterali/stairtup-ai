import { useEffect, useRef } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { useAuthStore } from '@/core/store/authStore'
import { useMentorStore } from '../store'
import { sendMessage, getConversation, createConversation } from '../api'
import { toast } from '@/shared/ui'
import MessageBubble from './MessageBubble'
import ChatInput from './ChatInput'
import type { ChatMessage } from '../types'
import { Timestamp } from 'firebase/firestore'

const SPARK_GREETING: ChatMessage = {
  role: 'assistant',
  content:
    "Hey! I'm Spark, your AI startup mentor. I'm here to help you build, validate, and grow your idea. What would you like to work on today?",
  timestamp: new Date(),
}

export default function ChatPage() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const user = useAuthStore((s) => s.firebaseUser)
  const {
    activeConversationId,
    messages,
    isSending,
    setActiveConversation,
    setMessages,
    addMessage,
    setSending,
  } = useMentorStore()

  const scrollRef = useRef<HTMLDivElement>(null)

  // Load or create conversation
  useEffect(() => {
    if (!activeProject || !user) return

    async function init() {
      if (activeConversationId) {
        const conv = await getConversation(activeProject!.id, activeConversationId)
        if (conv) {
          setMessages(conv.messages.length > 0 ? conv.messages : [SPARK_GREETING])
          return
        }
      }
      // No active conversation — start with greeting
      setMessages([SPARK_GREETING])
    }

    init()
  }, [activeProject, user, activeConversationId, setMessages])

  // Auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  async function handleSend(text: string) {
    if (!activeProject || !user) return

    const userMsg: ChatMessage = {
      role: 'user',
      content: text,
      timestamp: Timestamp.now(),
    }
    addMessage(userMsg)
    setSending(true)

    try {
      let convId = activeConversationId
      if (!convId) {
        convId = await createConversation(
          activeProject.id,
          user.uid,
          text.slice(0, 50),
        )
        setActiveConversation(convId)
      }

      const reply = await sendMessage(
        activeProject.id,
        convId,
        text,
        messages,
      )

      addMessage({
        role: 'assistant',
        content: reply,
        timestamp: Timestamp.now(),
      })
    } catch {
      toast.error('Spark is temporarily unavailable. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-800">
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-lg">
          ✨
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            Spark Mentor
          </h2>
          <p className="text-[10px] text-gray-500 dark:text-gray-400">
            {activeProject ? `Context: ${activeProject.name}` : 'No project selected'}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}
        {isSending && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} disabled={isSending} />
    </div>
  )
}
