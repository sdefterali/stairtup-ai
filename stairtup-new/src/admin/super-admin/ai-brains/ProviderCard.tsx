import { useState } from 'react'
import { Card, Toggle, Input, Badge, Button, toast } from '@/shared/ui'
import type { ProviderConfig } from './AIBrainsPage'

interface Props {
  provider: ProviderConfig
  onChange: (updates: Partial<ProviderConfig>) => void
}

const PROVIDER_COLORS: Record<string, string> = {
  openai: 'text-green-600 dark:text-green-400',
  anthropic: 'text-orange-600 dark:text-orange-400',
  gemini: 'text-blue-600 dark:text-blue-400',
  groq: 'text-primary dark:text-primary',
}

async function testProviderConnection(providerId: string, apiKey: string, model: string): Promise<void> {
  const testMessage = 'Say "ok" and nothing else.'

  if (providerId === 'openai' || providerId === 'groq') {
    const url = providerId === 'openai'
      ? 'https://api.openai.com/v1/chat/completions'
      : 'https://api.groq.com/openai/v1/chat/completions'
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: testMessage }], max_tokens: 5 }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err?.error?.message || `HTTP ${res.status}`)
    }
  } else if (providerId === 'anthropic') {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({ model, max_tokens: 5, messages: [{ role: 'user', content: testMessage }] }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err?.error?.message || `HTTP ${res.status}`)
    }
  } else if (providerId === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: testMessage }] }], generationConfig: { maxOutputTokens: 5 } }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err?.error?.message || `HTTP ${res.status}`)
    }
  } else {
    throw new Error(`Unknown provider: ${providerId}`)
  }
}

export default function ProviderCard({ provider, onChange }: Props) {
  const [showKey, setShowKey] = useState(false)
  const [testing, setTesting] = useState(false)

  async function handleTestConnection() {
    if (!provider.apiKey) {
      toast.error('Please enter an API key first.')
      return
    }
    setTesting(true)
    try {
      await testProviderConnection(provider.id, provider.apiKey, provider.defaultModel)
      toast.success(`${provider.name} connection successful!`)
    } catch (err) {
      toast.error(`${provider.name} test failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setTesting(false)
    }
  }

  return (
    <Card padding="md">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-semibold ${PROVIDER_COLORS[provider.id] || 'text-gray-700 dark:text-gray-300'}`}>
            {provider.name}
          </span>
          <Badge variant={provider.enabled ? 'success' : 'default'} size="sm">
            {provider.enabled ? 'Active' : 'Off'}
          </Badge>
        </div>
        <Toggle enabled={provider.enabled} onChange={(enabled) => onChange({ enabled })} />
      </div>

      {provider.enabled && (
        <div className="space-y-3">
          <div className="relative">
            <Input
              label="API Key"
              type={showKey ? 'text' : 'password'}
              value={provider.apiKey}
              onChange={(e) => onChange({ apiKey: e.target.value })}
              placeholder={`Enter ${provider.name} API key...`}
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2 top-7 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              {showKey ? 'Hide' : 'Show'}
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Default Model
            </label>
            <select
              value={provider.defaultModel}
              onChange={(e) => onChange({ defaultModel: e.target.value })}
              className="w-full h-10 px-3 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {provider.models.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-1">
            {provider.models.map((m) => (
              <Badge key={m} size="sm" variant={m === provider.defaultModel ? 'primary' : 'default'}>
                {m}
              </Badge>
            ))}
          </div>

          <Button
            onClick={handleTestConnection}
            loading={testing}
            className="!h-8 !text-xs"
          >
            Test Connection
          </Button>
        </div>
      )}
    </Card>
  )
}
