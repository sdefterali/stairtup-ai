import { httpsCallable } from 'firebase/functions'
import { functions } from '@/core/firebase/config'
import type { AIRequestParams, AIResponse } from './types'
import { useAIDebugStore } from './debugStore'

const aiChatFn = httpsCallable<AIRequestParams, AIResponse>(functions, 'aiChat')
const aiAnalyzeFn = httpsCallable<AIRequestParams, AIResponse>(functions, 'aiAnalyze')
const aiGenerateFn = httpsCallable<AIRequestParams, AIResponse>(functions, 'aiGenerate')
const aiSuggestFn = httpsCallable<AIRequestParams, AIResponse>(functions, 'aiSuggest')

const ACTION_MAP = {
  chat: aiChatFn,
  analyze: aiAnalyzeFn,
  generate: aiGenerateFn,
  suggest: aiSuggestFn,
} as const

/**
 * Send an AI request through the Cloud Functions backend.
 * The backend handles provider routing, context assembly, and API calls.
 */
export async function callAI(params: AIRequestParams): Promise<AIResponse> {
  const startTime = Date.now()
  const fn = ACTION_MAP[params.action]

  console.log('[callAI] Starting AI request:', {
    action: params.action,
    moduleId: params.moduleId,
    projectId: params.projectId,
    messagesCount: params.messages.length,
    context: params.context,
  })

  try {
    const result = await fn(params)
    console.log('[callAI] AI request successful:', {
      action: params.action,
      moduleId: params.moduleId,
      duration: Date.now() - startTime,
      contentLength: result.data.content.length,
    })
    const duration = Date.now() - startTime

    // Debug logging (admin only, checked in UI)
    if (useAIDebugStore.getState().isEnabled) {
      useAIDebugStore.getState().addLog({
        moduleId: params.moduleId,
        action: params.action,
        request: {
          prompt: params.messages[params.messages.length - 1]?.content || '',
          systemPrompt: params.messages[0]?.role === 'system' ? params.messages[0].content : undefined,
          context: params.context,
          config: {
            model: result.data.model,
            maxTokens: params.context?.maxTokens as number,
            temperature: params.context?.temperature as number,
            responseFormat: params.context?.responseFormat as string,
          },
        },
        response: {
          content: result.data.content,
          usage: result.data.usage,
          model: result.data.model,
          finishReason: result.data.finishReason,
        },
        duration,
        success: true,
      })
    }

    return result.data
  } catch (error) {
    const duration = Date.now() - startTime

    console.error('[callAI] AI request failed:', {
      action: params.action,
      moduleId: params.moduleId,
      projectId: params.projectId,
      duration,
      error: error instanceof Error ? error.message : String(error),
      errorDetails: error,
    })

    // Log error
    if (useAIDebugStore.getState().isEnabled) {
      useAIDebugStore.getState().addLog({
        moduleId: params.moduleId,
        action: params.action,
        request: {
          prompt: params.messages[params.messages.length - 1]?.content || '',
          context: params.context,
        },
        response: {
          content: '',
        },
        duration,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }

    throw error
  }
}

/**
 * Chat with Spark mentor or module assistant.
 */
export async function chat(
  projectId: string,
  moduleId: string,
  messages: AIRequestParams['messages'],
  conversationId?: string,
): Promise<AIResponse> {
  return callAI({
    moduleId,
    action: 'chat',
    projectId,
    conversationId,
    messages,
  })
}

/**
 * Run a structured AI analysis (e.g., idea scoring, market research).
 */
export async function analyze(
  projectId: string,
  moduleId: string,
  userInput: string,
  context?: Record<string, unknown>,
): Promise<AIResponse> {
  return callAI({
    moduleId,
    action: 'analyze',
    projectId,
    messages: [{ role: 'user', content: userInput }],
    context,
  })
}

/**
 * Generate content (e.g., interview scripts, copy).
 */
export async function generate(
  projectId: string,
  moduleId: string,
  userInput: string,
  context?: Record<string, unknown>,
): Promise<AIResponse> {
  return callAI({
    moduleId,
    action: 'generate',
    projectId,
    messages: [{ role: 'user', content: userInput }],
    context,
  })
}

/**
 * Get quick suggestions (e.g., next steps, improvements).
 */
export async function suggest(
  projectId: string,
  moduleId: string,
  userInput: string,
  context?: Record<string, unknown>,
): Promise<AIResponse> {
  return callAI({
    moduleId,
    action: 'suggest',
    projectId,
    messages: [{ role: 'user', content: userInput }],
    context,
  })
}
