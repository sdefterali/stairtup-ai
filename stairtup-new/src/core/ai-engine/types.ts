export interface AIMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface AIRequestParams {
  moduleId: string
  subModule?: string // e.g., 'validation', 'core-profile', 'market-intel'
  action: 'chat' | 'analyze' | 'generate' | 'suggest'
  projectId: string
  conversationId?: string
  messages: AIMessage[]
  userInput?: string
  context?: Record<string, unknown>
}

export interface AIResponse {
  content: string
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
  model: string
  finishReason: string
}

export interface ModuleAIConfig {
  moduleId: string
  provider: string
  model: string
  temperature: number
  maxTokens: number
  systemPrompt: string
  responseFormat: 'text' | 'json'
}

export interface ProviderConfig {
  enabled: boolean
  model: string
  temperature: number
}

export interface PlatformAIConfig {
  openai: ProviderConfig
  anthropic: ProviderConfig
  gemini: ProviderConfig
  groq: ProviderConfig
  defaultProvider: string
  moduleAssignments?: Record<string, ModuleAIConfig>
}
