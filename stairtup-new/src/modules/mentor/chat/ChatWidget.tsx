import { useEffect, useRef } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { useAuthStore } from '@/core/store/authStore'
import { useMentorStore } from '../store'
import { sendMessage, createConversation } from '../api'
import { toast } from '@/shared/ui'
import MessageBubble from './MessageBubble'
import ChatInput from './ChatInput'
import type { ChatMessage } from '../types'
import { Timestamp } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'

const SPARK_GREETING: ChatMessage = {
  role: 'assistant',
  content: "Hey! I'm Spark. Quick question or deep dive — I'm here for both. What's on your mind?",
  timestamp: new Date(),
}

export default function ChatWidget() {
  const navigate = useNavigate()
  const activeProject = useProjectStore((s) => s.activeProject)
  const user = useAuthStore((s) => s.firebaseUser)
  const {
    widgetOpen,
    toggleWidget,
    messages,
    activeConversationId,
    isSending,
    setMessages,
    setActiveConversation,
    addMessage,
    setSending,
  } = useMentorStore()

  const scrollRef = useRef<HTMLDivElement>(null)

  // Init messages when widget opens
  useEffect(() => {
    if (widgetOpen && messages.length === 0) {
      setMessages([SPARK_GREETING])
    }
  }, [widgetOpen, messages.length, setMessages])

  // Auto-scroll
  useEffect(() => {
    if (widgetOpen) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
    }
  }, [messages, widgetOpen])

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
        try {
          convId = await createConversation(activeProject.id, user.uid, text.slice(0, 50))
        } catch {
          // Firestore unavailable — use a local conversation ID
          convId = crypto.randomUUID()
        }
        setActiveConversation(convId)
      }

      const reply = await sendMessage(activeProject.id, convId, text, messages)

      addMessage({
        role: 'assistant',
        content: reply,
        timestamp: Timestamp.now(),
      })
    } catch {
      toast.error('Spark is temporarily unavailable.')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      {/* Floating button */}
      {!widgetOpen && (
        <button
          onClick={toggleWidget}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center text-white text-2xl"
          title="Chat with Spark"
        >
          ✨
        </button>
      )}

      {/* Chat window */}
      {widgetOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] h-[500px] rounded-2xl bg-white dark:bg-[var(--color-dark-card)] shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-primary text-white">
            <div className="flex items-center gap-2">
              <span className="text-lg">✨</span>
              <div>
                <p className="text-sm font-semibold">Spark</p>
                <p className="text-[10px] opacity-80">AI Mentor</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => navigate('/mentor')}
                className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                title="Open full page"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
              </button>
              <button
                onClick={toggleWidget}
                className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                title="Close"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.map((msg, i) => (
              <MessageBubble key={i} message={msg} />
            ))}
            {isSending && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <ChatInput onSend={handleSend} disabled={isSending} placeholder="Ask Spark..." />
        </div>
      )}
    </>
  )
}
