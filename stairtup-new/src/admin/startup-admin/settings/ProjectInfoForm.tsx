import { Card, Input, TextArea, Select } from '@/shared/ui'
import type { ProjectSettings } from './SettingsPage'

interface Props {
  settings: ProjectSettings
  onChange: (field: keyof ProjectSettings, value: string) => void
}

const STAGE_OPTIONS = [
  { value: 'idea', label: 'Idea Stage' },
  { value: 'validation', label: 'Validation' },
  { value: 'mvp', label: 'MVP / Building' },
  { value: 'growth', label: 'Growth' },
  { value: 'fundraising', label: 'Fundraising' },
]

const CATEGORY_OPTIONS = [
  { value: '', label: 'Select category...' },
  { value: 'saas', label: 'SaaS' },
  { value: 'marketplace', label: 'Marketplace' },
  { value: 'ecommerce', label: 'E-Commerce' },
  { value: 'fintech', label: 'FinTech' },
  { value: 'healthtech', label: 'HealthTech' },
  { value: 'edtech', label: 'EdTech' },
  { value: 'ai-ml', label: 'AI / ML' },
  { value: 'social', label: 'Social' },
  { value: 'other', label: 'Other' },
]

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'EUR', label: 'EUR' },
  { value: 'GBP', label: 'GBP' },
  { value: 'TRY', label: 'TRY' },
]

const REGION_OPTIONS = [
  { value: 'US', label: 'United States' },
  { value: 'EU', label: 'Europe' },
  { value: 'TR', label: 'Turkey' },
  { value: 'GLOBAL', label: 'Global' },
]

export default function ProjectInfoForm({ settings, onChange }: Props) {
  return (
    <Card padding="lg">
      <div className="space-y-4">
        <Input
          label="Project Name"
          value={settings.name}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="My Startup"
        />

        <TextArea
          label="Description"
          value={settings.description}
          onChange={(e) => onChange('description', e.target.value)}
          placeholder="Brief description of your project..."
          rows={3}
        />

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Category"
            options={CATEGORY_OPTIONS}
            value={settings.category}
            onChange={(e) => onChange('category', e.target.value)}
          />
          <Select
            label="Stage"
            options={STAGE_OPTIONS}
            value={settings.stage}
            onChange={(e) => onChange('stage', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Currency"
            options={CURRENCY_OPTIONS}
            value={settings.currency}
            onChange={(e) => onChange('currency', e.target.value)}
          />
          <Select
            label="Region"
            options={REGION_OPTIONS}
            value={settings.region}
            onChange={(e) => onChange('region', e.target.value)}
          />
        </div>
      </div>
    </Card>
  )
}
