import { Input, TextArea, CollapsibleSection } from '@/shared/ui'
import type { SparkPersona } from './AIBrainsPage'

interface Props {
  persona: SparkPersona
  onChange: (persona: SparkPersona) => void
}

export default function SparkPersonaEditor({ persona, onChange }: Props) {
  function update(field: keyof SparkPersona, value: string) {
    onChange({ ...persona, [field]: value })
  }

  return (
    <CollapsibleSection
      title="Spark Persona"
      description="Customize the AI mentor's personality and behavior"
      defaultOpen={false}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Name"
            value={persona.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder="Spark"
          />
          <Input
            label="Greeting"
            value={persona.greeting}
            onChange={(e) => update('greeting', e.target.value)}
            placeholder="Hey! I'm Spark..."
          />
        </div>

        <TextArea
          label="Personality"
          value={persona.personality}
          onChange={(e) => update('personality', e.target.value)}
          placeholder="Describe the mentor's personality..."
          rows={3}
        />

        <TextArea
          label="System Prompt"
          value={persona.systemPrompt}
          onChange={(e) => update('systemPrompt', e.target.value)}
          placeholder="The base system prompt for the mentor..."
          rows={5}
        />

        {/* Preview */}
        <div className="border-t border-gray-200 dark:border-gray-800 pt-4">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-2">Preview</p>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">{persona.name || 'Spark'}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">{persona.greeting || 'No greeting set.'}</p>
          </div>
        </div>
      </div>
    </CollapsibleSection>
  )
}
