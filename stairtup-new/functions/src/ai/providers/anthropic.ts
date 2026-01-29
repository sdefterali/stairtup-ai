import type { AIProvider, ChatParams, ChatResponse } from '../types'

export class AnthropicProvider implements AIProvider {
  id = 'anthropic'
  name = 'Anthropic'
  supportsStreaming = true
  supportsJSON = true
  maxTokens = 200000

  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async chat(params: ChatParams): Promise<ChatResponse> {
    // Extract system messages and convert to Anthropic format
    const systemMessages = params.messages
      .filter((m) => m.role === 'system')
      .map((m) => m.content)
      .join('\n\n')

    const userMessages = params.messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }))

    const body: Record<string, unknown> = {
      model: params.model || 'claude-sonnet-4-20250514',
      max_tokens: params.maxTokens ?? 2000,
      messages: userMessages,
      ...(systemMessages && { system: systemMessages }),
      ...(params.temperature !== undefined && { temperature: params.temperature }),
    }

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const err = await res.text()
      throw new Error(`Anthropic API error (${res.status}): ${err}`)
    }

    const data = await res.json()
    const content = data.content
      .filter((block: { type: string }) => block.type === 'text')
      .map((block: { text: string }) => block.text)
      .join('')

    return {
      content,
      usage: {
        promptTokens: data.usage?.input_tokens ?? 0,
        completionTokens: data.usage?.output_tokens ?? 0,
        totalTokens: (data.usage?.input_tokens ?? 0) + (data.usage?.output_tokens ?? 0),
      },
      model: data.model,
      finishReason: data.stop_reason || 'end_turn',
    }
  }
}
