import type { AIProvider, ChatParams, ChatResponse } from '../types'

export class OpenAIProvider implements AIProvider {
  id = 'openai'
  name = 'OpenAI'
  supportsStreaming = true
  supportsJSON = true
  maxTokens = 128000

  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async chat(params: ChatParams): Promise<ChatResponse> {
    const body = {
      model: params.model || 'gpt-4o-mini',
      messages: params.messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: params.temperature ?? 0.7,
      max_tokens: params.maxTokens ?? 2000,
      ...(params.responseFormat === 'json' && {
        response_format: { type: 'json_object' },
      }),
    }

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const err = await res.text()
      throw new Error(`OpenAI API error (${res.status}): ${err}`)
    }

    const data = await res.json()
    const choice = data.choices[0]

    return {
      content: choice.message.content || '',
      usage: {
        promptTokens: data.usage?.prompt_tokens ?? 0,
        completionTokens: data.usage?.completion_tokens ?? 0,
        totalTokens: data.usage?.total_tokens ?? 0,
      },
      model: data.model,
      finishReason: choice.finish_reason,
    }
  }
}
