import { create } from 'zustand'

export interface AIDebugLog {
  id: string
  timestamp: Date
  moduleId: string
  subModule?: string // e.g., 'validation', 'core-profile', 'market-intel'
  action: 'chat' | 'analyze' | 'generate' | 'suggest'
  request: {
    prompt: string
    systemPrompt?: string
    context?: Record<string, unknown>
    config?: {
      model?: string
      temperature?: number
      maxTokens?: number
      responseFormat?: string
    }
  }
  response: {
    content: string
    usage?: {
      promptTokens: number
      completionTokens: number
      totalTokens: number
    }
    model?: string
    finishReason?: string
  }
  duration: number // milliseconds
  success: boolean
  error?: string
}

interface AIDebugState {
  logs: AIDebugLog[]
  isEnabled: boolean
  addLog: (log: Omit<AIDebugLog, 'id' | 'timestamp'>) => void
  clearLogs: () => void
  toggleEnabled: () => void
}

export const useAIDebugStore = create<AIDebugState>((set) => ({
  logs: [],
  isEnabled: true, // Default açık (sadece admin'de görünecek zaten)

  addLog: (log) =>
    set((state) => ({
      logs: [
        {
          ...log,
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          timestamp: new Date(),
        },
        ...state.logs,
      ].slice(0, 50), // Son 50 log'u tut
    })),

  clearLogs: () => set({ logs: [] }),

  toggleEnabled: () => set((state) => ({ isEnabled: !state.isEnabled })),
}))
