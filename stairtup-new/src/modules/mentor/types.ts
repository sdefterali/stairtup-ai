import type { Timestamp } from 'firebase/firestore'

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Timestamp | Date
  metadata?: {
    moduleAction?: string
    sources?: string[]
  }
}

export interface Conversation {
  userId: string
  projectId: string
  title: string
  type: 'mentor' | 'module-assist'
  moduleContext?: string
  messages: ChatMessage[]
  createdAt: Timestamp
  updatedAt: Timestamp
  messageCount: number
}

export interface ConversationSummary {
  id: string
  title: string
  type: 'mentor' | 'module-assist'
  messageCount: number
  updatedAt: Timestamp
  lastMessage?: string
}
