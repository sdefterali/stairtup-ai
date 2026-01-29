export interface AIMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface ChatParams {
  messages: AIMessage[]
  model: string
  temperature?: number
  maxTokens?: number
  responseFormat?: 'text' | 'json'
}

export interface ChatResponse {
  content: string
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
  model: string
  finishReason: string
}

export interface AIProvider {
  id: string
  name: string
  supportsStreaming: boolean
  supportsJSON: boolean
  maxTokens: number

  chat(params: ChatParams): Promise<ChatResponse>
}

export interface ModuleAIConfig {
  provider: string
  model: string
  temperature: number
  maxTokens: number
  systemPrompt: string
  responseFormat: 'text' | 'json'
}

export interface AIRequestData {
  moduleId: string
  action: 'chat' | 'analyze' | 'generate' | 'suggest'
  projectId: string
  conversationId?: string
  messages: AIMessage[]
  userInput?: string
  context?: Record<string, unknown>
}
