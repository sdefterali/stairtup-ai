import { useEffect, useState } from 'react'
import { getDocument, setDocument } from '@/core/firebase/firestore'
import { toast, Button, CollapsibleSection } from '@/shared/ui'
import ProviderCard from './ProviderCard'
import ModuleAssignments from './ModuleAssignments'
import SparkPersonaEditor from './SparkPersonaEditor'

export interface ProviderConfig {
  id: string
  name: string
  enabled: boolean
  apiKey: string
  models: string[]
  defaultModel: string
}

export interface ModuleAIAssignment {
  moduleId: string
  label: string
  provider: string
  model: string
  temperature: number
}

export interface SparkPersona {
  name: string
  personality: string
  greeting: string
  systemPrompt: string
}

interface AIConfig {
  providers: ProviderConfig[]
  assignments: ModuleAIAssignment[]
  sparkPersona: SparkPersona
}

const DEFAULT_PROVIDERS: ProviderConfig[] = [
  { id: 'openai', name: 'OpenAI', enabled: false, apiKey: '', models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo'], defaultModel: 'gpt-4o-mini' },
  { id: 'anthropic', name: 'Anthropic', enabled: false, apiKey: '', models: ['claude-sonnet-4-20250514', 'claude-haiku-4-20250414'], defaultModel: 'claude-sonnet-4-20250514' },
  { id: 'gemini', name: 'Google Gemini', enabled: false, apiKey: '', models: ['gemini-2.0-flash', 'gemini-2.0-pro'], defaultModel: 'gemini-2.0-flash' },
  { id: 'groq', name: 'Groq', enabled: false, apiKey: '', models: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768'], defaultModel: 'llama-3.3-70b-versatile' },
]

const DEFAULT_ASSIGNMENTS: ModuleAIAssignment[] = [
  { moduleId: 'mentor', label: 'Spark Mentor', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.7 },
  { moduleId: 'fast-insight', label: 'Fast Insight (Onboarding)', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.5 },
  { moduleId: 'idea-forge', label: 'Idea Forge (Deep Analysis)', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.5 },
  { moduleId: 'market-intel', label: 'Market Intel', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.3 },
  { moduleId: 'validation', label: 'Validation', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.5 },
  { moduleId: 'pivot-lab', label: 'Pivot Lab', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.6 },
  { moduleId: 'growth-engine', label: 'Growth Engine', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.6 },
  { moduleId: 'product-roadmap', label: 'Product Roadmap', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.5 },
  { moduleId: 'business-simulator', label: 'Business Simulator', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.3 },
]

const DEFAULT_PERSONA: SparkPersona = {
  name: 'Spark',
  personality: 'Friendly, encouraging, and insightful startup mentor with deep knowledge of lean methodology.',
  greeting: 'Hey! I\'m Spark, your AI startup mentor. What are you working on today?',
  systemPrompt: 'You are Spark, an AI startup mentor. Be encouraging but honest. Guide founders through lean startup methodology.',
}

export default function AIBrainsPage() {
  const [providers, setProviders] = useState<ProviderConfig[]>(DEFAULT_PROVIDERS)
  const [assignments, setAssignments] = useState<ModuleAIAssignment[]>(DEFAULT_ASSIGNMENTS)
  const [sparkPersona, setSparkPersona] = useState<SparkPersona>(DEFAULT_PERSONA)
  const [saving, setSaving] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const config = await getDocument<AIConfig>('config', 'ai')
        if (config) {
          if (config.providers?.length) {
            // Merge saved state with defaults so new providers/models aren't lost
            const merged = DEFAULT_PROVIDERS.map((dp) => {
              const saved = config.providers.find((s) => s.id === dp.id)
              return saved ? { ...dp, ...saved, models: dp.models } : dp
            })
            setProviders(merged)
          }
          if (config.assignments?.length) {
            // Merge saved assignments with defaults to include new modules
            const savedModuleIds = config.assignments.map((a) => a.moduleId)
            const newModules = DEFAULT_ASSIGNMENTS.filter((da) => !savedModuleIds.includes(da.moduleId))
            setAssignments([...config.assignments, ...newModules])
          }
          if (config.sparkPersona) setSparkPersona(config.sparkPersona)
        }

        // Also load API keys from separate doc
        const keys = await getDocument<Record<string, string>>('config', 'ai-keys')
        if (keys) {
          setProviders((prev) =>
            prev.map((p) => (keys[p.id] ? { ...p, apiKey: keys[p.id] } : p)),
          )
        }
      } catch (err) {
        console.warn('[ai-brains] Failed to load config:', err)
      } finally {
        setLoaded(true)
      }
    }
    load()
  }, [])

  function updateProvider(id: string, updates: Partial<ProviderConfig>) {
    setProviders((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)))
  }

  function updateAssignment(moduleId: string, updates: Partial<ModuleAIAssignment>) {
    setAssignments((prev) => prev.map((a) => (a.moduleId === moduleId ? { ...a, ...updates } : a)))
  }

  async function save() {
    setSaving(true)
    try {
      // Strip API keys from main config (stored separately)
      const sanitizedProviders = providers.map(({ apiKey: _key, ...rest }: ProviderConfig) => rest)
      await setDocument('config', 'ai', {
        providers: sanitizedProviders,
        assignments,
        sparkPersona,
      })
      // Save API keys separately for security
      const keys: Record<string, string> = {}
      for (const p of providers) {
        if (p.apiKey) keys[p.id] = p.apiKey
      }
      await setDocument('config', 'ai-keys', keys)
      toast.success('AI configuration saved!')
    } catch (err) {
      console.error('[ai-brains] Save failed:', err)
      toast.error('Failed to save configuration.')
    } finally {
      setSaving(false)
    }
  }

  if (!loaded) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            AI Brains
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Configure AI providers and module assignments
          </p>
        </div>
        <Button onClick={save} loading={saving}>
          Save Configuration
        </Button>
      </div>

      {/* AI Providers */}
      <CollapsibleSection
        title="AI Providers"
        description="Configure API keys and enable AI providers"
        defaultOpen={false}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {providers.map((provider) => (
            <ProviderCard
              key={provider.id}
              provider={provider}
              onChange={(updates) => updateProvider(provider.id, updates)}
            />
          ))}
        </div>
      </CollapsibleSection>

      {/* Module Assignments */}
      <ModuleAssignments
        assignments={assignments}
        providers={providers.filter((p) => p.enabled)}
        onChange={updateAssignment}
      />

      {/* Spark Persona */}
      <SparkPersonaEditor
        persona={sparkPersona}
        onChange={setSparkPersona}
      />
    </div>
  )
}
