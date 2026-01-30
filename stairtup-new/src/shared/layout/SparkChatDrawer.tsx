import { useEffect, useRef, useState } from 'react'

interface SparkChatDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export default function SparkChatDrawer({ isOpen, onClose }: SparkChatDrawerProps) {
  const [message, setMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Close on ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [onClose])

  // Scroll to bottom on new messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [])

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim()) return

    // TODO: Implement AI chat
    // Send message implementation pending
    setMessage('')
  }

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-white dark:bg-[#0f1117] shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
              <i className="fas fa-brain text-white"></i>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Spark AI
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Your AI mentor
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <i className="fas fa-times text-gray-500 dark:text-gray-400"></i>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Welcome message */}
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0">
              <i className="fas fa-brain text-white text-xs"></i>
            </div>
            <div className="flex-1">
              <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-tl-sm p-3">
                <p className="text-sm text-gray-900 dark:text-gray-100">
                  👋 Hi! I'm Spark, your AI startup mentor. How can I help you today?
                </p>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 ml-1">
                Just now
              </p>
            </div>
          </div>

          {/* Example user message */}
          <div className="flex gap-3 justify-end">
            <div className="flex-1 flex flex-col items-end">
              <div className="bg-gradient-coral rounded-2xl rounded-tr-sm p-3 max-w-[80%]">
                <p className="text-sm text-white">
                  Help me validate my startup idea
                </p>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 mr-1">
                2 min ago
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
              <i className="fas fa-user text-gray-600 dark:text-gray-400 text-xs"></i>
            </div>
          </div>

          {/* Example AI response */}
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0">
              <i className="fas fa-brain text-white text-xs"></i>
            </div>
            <div className="flex-1">
              <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-tl-sm p-3">
                <p className="text-sm text-gray-900 dark:text-gray-100">
                  Great! Let's start by understanding your idea better. Can you tell me:
                </p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-sm text-gray-700 dark:text-gray-300">
                  <li>What problem are you solving?</li>
                  <li>Who experiences this problem?</li>
                  <li>How are they solving it today?</li>
                </ul>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 ml-1">
                1 min ago
              </p>
            </div>
          </div>

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask Spark anything..."
              className="flex-1 px-4 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-400 dark:focus:ring-emerald-500 transition-shadow text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500"
            />
            <button
              type="submit"
              disabled={!message.trim()}
              className="px-4 py-2.5 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium transition-all duration-200 flex items-center gap-2"
            >
              <i className="fas fa-paper-plane text-sm"></i>
            </button>
          </form>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
            Spark is context-aware and knows about your project
          </p>
        </div>
      </div>
    </>
  )
}
