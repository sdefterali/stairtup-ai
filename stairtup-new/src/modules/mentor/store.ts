import { create } from 'zustand'
import type { ChatMessage, ConversationSummary } from './types'

interface MentorState {
  conversations: ConversationSummary[]
  activeConversationId: string | null
  messages: ChatMessage[]
  isLoading: boolean
  isSending: boolean
  widgetOpen: boolean

  setConversations: (conversations: ConversationSummary[]) => void
  setActiveConversation: (id: string | null) => void
  setMessages: (messages: ChatMessage[]) => void
  addMessage: (message: ChatMessage) => void
  setLoading: (loading: boolean) => void
  setSending: (sending: boolean) => void
  toggleWidget: () => void
  setWidgetOpen: (open: boolean) => void
  reset: () => void
}

export const useMentorStore = create<MentorState>((set) => ({
  conversations: [],
  activeConversationId: null,
  messages: [],
  isLoading: false,
  isSending: false,
  widgetOpen: false,

  setConversations: (conversations) => set({ conversations }),
  setActiveConversation: (activeConversationId) => set({ activeConversationId }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((s) => ({ messages: [...s.messages, message] })),
  setLoading: (isLoading) => set({ isLoading }),
  setSending: (isSending) => set({ isSending }),
  toggleWidget: () => set((s) => ({ widgetOpen: !s.widgetOpen })),
  setWidgetOpen: (widgetOpen) => set({ widgetOpen }),
  reset: () =>
    set({
      conversations: [],
      activeConversationId: null,
      messages: [],
      isLoading: false,
      isSending: false,
      widgetOpen: false,
    }),
}))
