import * as admin from 'firebase-admin'
import type { AIProvider } from '../types'
import { OpenAIProvider } from './openai'
import { AnthropicProvider } from './anthropic'
import { GeminiProvider } from './gemini'
import { GroqProvider } from './groq'

const db = admin.firestore()

type ProviderFactory = (apiKey: string) => AIProvider

const PROVIDER_MAP: Record<string, ProviderFactory> = {
  openai: (key) => new OpenAIProvider(key),
  anthropic: (key) => new AnthropicProvider(key),
  gemini: (key) => new GeminiProvider(key),
  groq: (key) => new GroqProvider(key),
}

/**
 * Get an initialized AI provider by name.
 * Reads API key from Firestore /config/ai-keys (encrypted storage).
 */
export async function getProvider(providerName: string): Promise<AIProvider> {
  const factory = PROVIDER_MAP[providerName]
  if (!factory) {
    throw new Error(`Unknown AI provider: ${providerName}`)
  }

  // Read API key from secure Firestore config
  const keysSnap = await db.doc('config/ai-keys').get()
  const keys = keysSnap.data() as Record<string, string> | undefined
  const apiKey = keys?.[providerName]

  if (!apiKey) {
    throw new Error(`No API key configured for provider: ${providerName}. Set it in SuperAdmin > AI Brains.`)
  }

  return factory(apiKey)
}

/**
 * Get provider with a fallback if primary fails.
 */
export async function getProviderWithFallback(
  primary: string,
  fallback?: string,
): Promise<AIProvider> {
  try {
    return await getProvider(primary)
  } catch (err) {
    if (fallback && fallback !== primary) {
      console.warn(`Primary provider "${primary}" failed, trying fallback "${fallback}"`)
      return getProvider(fallback)
    }
    throw err
  }
}
