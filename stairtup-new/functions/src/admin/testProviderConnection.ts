import { onCall, HttpsError } from 'firebase-functions/v2/https'

const corsOptions = { cors: true }

interface TestProviderRequest {
  providerId: string
  apiKey: string
  model: string
}

/**
 * Test AI provider connection (server-side for security)
 * NEVER expose API keys to client!
 */
export const testProviderConnection = onCall<TestProviderRequest>(corsOptions, async (request) => {
  const userId = request.auth?.uid
  if (!userId) throw new HttpsError('unauthenticated', 'Must be logged in')

  const { providerId, apiKey, model } = request.data

  if (!providerId || !apiKey || !model) {
    throw new HttpsError('invalid-argument', 'Missing required parameters')
  }

  const testMessage = 'Say "ok" and nothing else.'

  try {
    if (providerId === 'openai' || providerId === 'groq') {
      const url =
        providerId === 'openai'
          ? 'https://api.openai.com/v1/chat/completions'
          : 'https://api.groq.com/openai/v1/chat/completions'

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: testMessage }],
          max_tokens: 5,
        }),
      })

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: { message?: string } }
        throw new Error(err?.error?.message || `HTTP ${res.status}`)
      }

      const data = await res.json()
      return { success: true, response: data }
    } else if (providerId === 'anthropic') {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 5,
          messages: [{ role: 'user', content: testMessage }],
        }),
      })

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: { message?: string } }
        throw new Error(err?.error?.message || `HTTP ${res.status}`)
      }

      const data = await res.json()
      return { success: true, response: data }
    } else if (providerId === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: testMessage }] }],
          generationConfig: { maxOutputTokens: 5 },
        }),
      })

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: { message?: string } }
        throw new Error(err?.error?.message || `HTTP ${res.status}`)
      }

      const data = await res.json()
      return { success: true, response: data }
    } else {
      throw new HttpsError('invalid-argument', `Unknown provider: ${providerId}`)
    }
  } catch (error) {
    console.error('[testProviderConnection] Error:', error)
    throw new HttpsError('internal', error instanceof Error ? error.message : 'Connection test failed')
  }
})
