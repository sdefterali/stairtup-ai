import type { AIProvider, ChatParams, ChatResponse } from '../types'

export class GeminiProvider implements AIProvider {
  id = 'gemini'
  name = 'Google Gemini'
  supportsStreaming = true
  supportsJSON = true
  maxTokens = 1000000

  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async chat(params: ChatParams): Promise<ChatResponse> {
    const model = params.model || 'gemini-2.0-flash'

    // Convert messages to Gemini format
    const systemInstruction = params.messages
      .filter((m) => m.role === 'system')
      .map((m) => m.content)
      .join('\n\n')

    const contents = params.messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }))

    const body: Record<string, unknown> = {
      contents,
      generationConfig: {
        temperature: params.temperature ?? 0.7,
        maxOutputTokens: params.maxTokens ?? 2000,
        ...(params.responseFormat === 'json' && {
          responseMimeType: 'application/json',
        }),
      },
      ...(systemInstruction && {
        systemInstruction: { parts: [{ text: systemInstruction }] },
      }),
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.apiKey}`

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const err = await res.text()
      throw new Error(`Gemini API error (${res.status}): ${err}`)
    }

    const data = await res.json()
    const candidate = data.candidates?.[0]
    const content = candidate?.content?.parts?.map((p: { text: string }) => p.text).join('') || ''

    return {
      content,
      usage: {
        promptTokens: data.usageMetadata?.promptTokenCount ?? 0,
        completionTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
        totalTokens: data.usageMetadata?.totalTokenCount ?? 0,
      },
      model,
      finishReason: candidate?.finishReason || 'STOP',
    }
  }
}
