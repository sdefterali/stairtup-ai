import { Card, Select } from '@/shared/ui'
import type { ProviderConfig, ModuleAIAssignment } from './AIBrainsPage'

interface Props {
  assignments: ModuleAIAssignment[]
  providers: ProviderConfig[]
  onChange: (moduleId: string, updates: Partial<ModuleAIAssignment>) => void
}

const TEMP_OPTIONS = [
  { value: '0.1', label: '0.1 - Very precise' },
  { value: '0.3', label: '0.3 - Precise' },
  { value: '0.5', label: '0.5 - Balanced' },
  { value: '0.7', label: '0.7 - Creative' },
  { value: '0.9', label: '0.9 - Very creative' },
]

export default function ModuleAssignments({ assignments, providers, onChange }: Props) {
  const providerOptions = providers.map((p) => ({ value: p.id, label: p.name }))

  function getModelsForProvider(providerId: string) {
    const provider = providers.find((p) => p.id === providerId)
    return provider ? provider.models.map((m) => ({ value: m, label: m })) : []
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Module AI Assignments</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">Configure which AI provider and model each module uses.</p>

      {providers.length === 0 ? (
        <Card padding="md">
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
            Enable at least one AI provider above to configure assignments.
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {/* Header */}
          <div className="hidden sm:grid sm:grid-cols-4 gap-3 px-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
            <span>Module</span>
            <span>Provider</span>
            <span>Model</span>
            <span>Temperature</span>
          </div>

          {assignments.map((assignment) => (
            <Card key={assignment.moduleId} padding="sm">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {assignment.label}
                </span>
                <Select
                  options={providerOptions}
                  value={assignment.provider}
                  onChange={(e) => {
                    const newProvider = providers.find((p) => p.id === e.target.value)
                    onChange(assignment.moduleId, {
                      provider: e.target.value,
                      model: newProvider?.defaultModel || '',
                    })
                  }}
                />
                <Select
                  options={getModelsForProvider(assignment.provider)}
                  value={assignment.model}
                  onChange={(e) => onChange(assignment.moduleId, { model: e.target.value })}
                />
                <Select
                  options={TEMP_OPTIONS}
                  value={String(assignment.temperature)}
                  onChange={(e) => onChange(assignment.moduleId, { temperature: parseFloat(e.target.value) })}
                />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
