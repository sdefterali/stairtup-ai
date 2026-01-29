import * as admin from 'firebase-admin'
import type { AIMessage, AIRequestData, ChatResponse, ModuleAIConfig } from './types'

import { getProviderWithFallback } from './providers'

const db = admin.firestore()

// ── Config ────────────────────────────────────────────────────────

const DEFAULT_CONFIG: ModuleAIConfig = {
  provider: 'openai',
  model: 'gpt-4o-mini',
  temperature: 0.7,
  maxTokens: 2000,
  systemPrompt: '',
  responseFormat: 'text',
}

export async function getModuleAIConfig(moduleId: string): Promise<ModuleAIConfig> {
  const snap = await db.doc('config/ai').get()
  if (!snap.exists) return DEFAULT_CONFIG

  const data = snap.data()

  // SuperAdmin stores assignments as an array: [{moduleId, provider, model, temperature}, ...]
  const assignments = data?.assignments as Array<{
    moduleId: string
    provider: string
    model: string
    temperature: number
  }> | undefined

  if (assignments) {
    const match = assignments.find((a) => a.moduleId === moduleId)
    if (match) {
      return {
        ...DEFAULT_CONFIG,
        provider: match.provider,
        model: match.model,
        temperature: match.temperature ?? DEFAULT_CONFIG.temperature,
      }
    }
  }

  // Fallback: use first enabled provider from providers array
  const providers = data?.providers as Array<{
    id: string
    enabled: boolean
    defaultModel: string
  }> | undefined

  if (providers) {
    const enabled = providers.find((p) => p.enabled)
    if (enabled) {
      return {
        ...DEFAULT_CONFIG,
        provider: enabled.id,
        model: enabled.defaultModel || DEFAULT_CONFIG.model,
      }
    }
  }

  return DEFAULT_CONFIG
}

// ── Context Assembly ──────────────────────────────────────────────

export async function buildContext(
  userId: string,
  projectId: string,
  moduleId: string,
): Promise<AIMessage[]> {
  const messages: AIMessage[] = []

  // Fetch project data
  const projectSnap = await db.doc(`projects/${projectId}`).get()
  if (projectSnap.exists) {
    const project = projectSnap.data()!
    messages.push({
      role: 'system',
      content: `## Project Context
- Name: ${project.name}
- Description: ${project.description}
- Stage: ${project.stage}
- Category: ${project.category || 'N/A'}
- Progress: ${project.progress?.overall ?? 0}%`,
    })
  }

  // Fetch module-specific data if available
  if (moduleId !== 'mentor') {
    const moduleSnap = await db.doc(`projects/${projectId}/modules/${moduleId}`).get()
    if (moduleSnap.exists) {
      messages.push({
        role: 'system',
        content: `## Module Data (${moduleId})\n${JSON.stringify(moduleSnap.data(), null, 2)}`,
      })
    }
  }

  return messages
}

// ── Main Engine ───────────────────────────────────────────────────

export async function processAIRequest(
  data: AIRequestData,
  userId: string,
): Promise<ChatResponse> {
  const config = await getModuleAIConfig(data.moduleId)

  // Build system context
  const contextMessages = await buildContext(userId, data.projectId, data.moduleId)

  // Add module system prompt if configured
  if (config.systemPrompt) {
    contextMessages.unshift({
      role: 'system',
      content: config.systemPrompt,
    })
  }

  // Combine: system context + user messages
  const allMessages = [...contextMessages, ...data.messages]

  // Merge context overrides with config (context takes priority)
  const temperature = (data.context?.temperature as number) ?? config.temperature
  const maxTokens = (data.context?.maxTokens as number) ?? config.maxTokens
  const responseFormat = (data.context?.responseFormat as 'text' | 'json') ?? config.responseFormat

  // Call AI provider (with optional fallback)
  const provider = await getProviderWithFallback(config.provider, 'groq')
  const response = await provider.chat({
    messages: allMessages,
    model: config.model,
    temperature,
    maxTokens,
    responseFormat,
  })

  // Store conversation if chat action with conversationId
  if (data.action === 'chat' && data.conversationId) {
    await storeMessage(data.projectId, data.conversationId, data.messages, response)
  }

  return response
}

// ── Conversation Storage ──────────────────────────────────────────

async function storeMessage(
  projectId: string,
  conversationId: string,
  userMessages: AIMessage[],
  response: ChatResponse,
): Promise<void> {
  const convRef = db.doc(`projects/${projectId}/conversations/${conversationId}`)
  const now = admin.firestore.FieldValue.serverTimestamp()

  const lastUserMsg = userMessages[userMessages.length - 1]

  await convRef.set(
    {
      updatedAt: now,
      messages: admin.firestore.FieldValue.arrayUnion(
        {
          role: lastUserMsg.role,
          content: lastUserMsg.content,
          timestamp: now,
        },
        {
          role: 'assistant',
          content: response.content,
          timestamp: now,
        },
      ),
    },
    { merge: true },
  )
}
