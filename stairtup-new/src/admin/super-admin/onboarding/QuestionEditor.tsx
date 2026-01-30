import { useEffect, useState } from 'react'
import { Modal, Button, Input, TextArea, Select } from '@/shared/ui'
import type {
  OnboardingQuestion,
  QuestionType,
  MapsToTarget,
  OnboardingOption,
  ConditionalField,
} from '@/modules/onboarding/types'

interface Props {
  open: boolean
  onClose: () => void
  onSave: (question: OnboardingQuestion) => void
  question: OnboardingQuestion | null
  existingIds: string[]
}

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'textarea', label: 'Textarea' },
  { value: 'single-select', label: 'Single Select' },
  { value: 'multi-select', label: 'Multi Select' },
]

const MAPS_TO_TARGETS: { value: MapsToTarget; label: string }[] = [
  { value: 'project', label: 'Project' },
  { value: 'coreProfile', label: 'Core Profile' },
  { value: 'onboardingMeta', label: 'Onboarding Meta' },
]

function emptyOption(): OnboardingOption {
  return { value: '', label: '', emoji: null }
}

function emptyQuestion(): Omit<OnboardingQuestion, 'order'> {
  return {
    id: '',
    title: '',
    subtitle: '',
    type: 'text',
    options: [],
    sparkTip: null,
    required: true,
    conditionalField: null,
    mapsTo: { target: 'onboardingMeta', field: '' },
  }
}

export default function QuestionEditor({ open, onClose, onSave, question, existingIds }: Props) {
  const [form, setForm] = useState<Omit<OnboardingQuestion, 'order'>>(emptyQuestion())
  const [errors, setErrors] = useState<Record<string, string>>({})

  const isEditing = !!question

  useEffect(() => {
    if (open) {
      if (question) {
        setForm({ ...question })
      } else {
        setForm(emptyQuestion())
      }
      setErrors({})
    }
  }, [question, open])

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: '' }))
  }

  const isSelect = form.type === 'single-select' || form.type === 'multi-select'

  // Options management
  function addOption() {
    update('options', [...form.options, emptyOption()])
  }

  function removeOption(index: number) {
    update('options', form.options.filter((_, i) => i !== index))
  }

  function updateOption(index: number, field: keyof OnboardingOption, value: string | null) {
    const updated = [...form.options]
    updated[index] = { ...updated[index], [field]: value }
    update('options', updated)
  }

  // Conditional field
  function toggleConditional(enabled: boolean) {
    update(
      'conditionalField',
      enabled
        ? { triggerOptionValue: '', field: { type: 'text' as const, label: '', placeholder: '' } }
        : null
    )
  }

  function updateConditional(updates: Partial<ConditionalField>) {
    if (!form.conditionalField) return
    update('conditionalField', { ...form.conditionalField, ...updates })
  }

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (!form.id.trim()) errs.id = 'ID is required'
    else if (!isEditing && existingIds.includes(form.id)) errs.id = 'ID already exists'
    if (!form.title.trim()) errs.title = 'Title is required'
    if (!form.mapsTo.field.trim()) errs.mapsToField = 'Maps to field is required'
    if (isSelect && form.options.length < 2) errs.options = 'At least 2 options required'
    if (isSelect) {
      for (const opt of form.options) {
        if (!opt.value.trim() || !opt.label.trim()) {
          errs.options = 'All options need value and label'
          break
        }
      }
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function handleSave() {
    if (!validate()) return
    onSave({ ...form, order: question?.order ?? 0 })
  }

  return (
    <Modal open={open} onClose={onClose} title={isEditing ? 'Edit Question' : 'Add Question'} maxWidth="lg">
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        {/* ID */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Question ID
          </label>
          <Input
            value={form.id}
            onChange={(e) => update('id', e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))}
            placeholder="e.g. problem, stage"
            disabled={isEditing}
          />
          {errors.id && <p className="text-xs text-red-500 mt-1">{errors.id}</p>}
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Title
          </label>
          <Input
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="What problem are you solving?"
          />
          {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
        </div>

        {/* Subtitle */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Subtitle
          </label>
          <Input
            value={form.subtitle}
            onChange={(e) => update('subtitle', e.target.value)}
            placeholder="Describe the pain point..."
          />
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Type
          </label>
          <Select
            value={form.type}
            onChange={(e) => update('type', e.target.value as QuestionType)}
            options={QUESTION_TYPES}
          />
        </div>

        {/* Options (if select type) */}
        {isSelect && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Options
              </label>
              <Button variant="ghost" size="sm" onClick={addOption}>
                + Add
              </Button>
            </div>
            {errors.options && <p className="text-xs text-red-500 mb-2">{errors.options}</p>}
            <div className="space-y-2">
              {form.options.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input
                    value={opt.emoji ?? ''}
                    onChange={(e) => updateOption(i, 'emoji', e.target.value || null)}
                    placeholder="Emoji"
                    className="w-16"
                  />
                  <Input
                    value={opt.value}
                    onChange={(e) => updateOption(i, 'value', e.target.value)}
                    placeholder="Value"
                    className="flex-1"
                  />
                  <Input
                    value={opt.label}
                    onChange={(e) => updateOption(i, 'label', e.target.value)}
                    placeholder="Label"
                    className="flex-1"
                  />
                  <button
                    onClick={() => removeOption(i)}
                    className="text-gray-400 hover:text-red-500 shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Spark Tip */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Spark Tip (optional)
          </label>
          <TextArea
            value={form.sparkTip ?? ''}
            onChange={(e) => update('sparkTip', e.target.value || null)}
            placeholder="A helpful tip from Spark..."
            rows={2}
          />
        </div>

        {/* Required */}
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
          <input
            type="checkbox"
            checked={form.required}
            onChange={(e) => update('required', e.target.checked)}
            className="rounded border-gray-300 dark:border-gray-700 text-primary focus:ring-primary"
          />
          Required
        </label>

        {/* Conditional field */}
        {isSelect && (
          <div>
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 mb-2">
              <input
                type="checkbox"
                checked={!!form.conditionalField}
                onChange={(e) => toggleConditional(e.target.checked)}
                className="rounded border-gray-300 dark:border-gray-700 text-primary focus:ring-primary"
              />
              Conditional follow-up field
            </label>
            {form.conditionalField && (
              <div className="pl-6 space-y-2 border-l-2 border-primary/20 ml-2">
                <Input
                  value={form.conditionalField.triggerOptionValue}
                  onChange={(e) => updateConditional({ triggerOptionValue: e.target.value })}
                  placeholder="Trigger option value (e.g. 'other')"
                />
                <Input
                  value={form.conditionalField.field.label}
                  onChange={(e) =>
                    updateConditional({
                      field: { ...form.conditionalField!.field, label: e.target.value },
                    })
                  }
                  placeholder="Field label"
                />
                <Input
                  value={form.conditionalField.field.placeholder}
                  onChange={(e) =>
                    updateConditional({
                      field: { ...form.conditionalField!.field, placeholder: e.target.value },
                    })
                  }
                  placeholder="Field placeholder"
                />
              </div>
            )}
          </div>
        )}

        {/* Maps To */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Maps To (target)
            </label>
            <Select
              value={form.mapsTo.target}
              onChange={(e) =>
                update('mapsTo', { ...form.mapsTo, target: e.target.value as MapsToTarget })
              }
              options={MAPS_TO_TARGETS}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Maps To (field)
            </label>
            <Input
              value={form.mapsTo.field}
              onChange={(e) => update('mapsTo', { ...form.mapsTo, field: e.target.value })}
              placeholder="e.g. problem, stage"
            />
            {errors.mapsToField && <p className="text-xs text-red-500 mt-1">{errors.mapsToField}</p>}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-800">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSave}>
          {isEditing ? 'Update' : 'Add'} Question
        </Button>
      </div>
    </Modal>
  )
}
