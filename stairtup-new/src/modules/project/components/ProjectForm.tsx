import { useState, type FormEvent } from 'react'
import { Button, Input, TextArea, Select } from '@/shared/ui'
import { STAGES, CATEGORIES, type ProjectFormData } from '../types'

interface ProjectFormProps {
  onSubmit: (data: ProjectFormData) => Promise<void>
  initial?: Partial<ProjectFormData>
  submitLabel?: string
}

export default function ProjectForm({
  onSubmit,
  initial,
  submitLabel = 'Create Project',
}: ProjectFormProps) {
  const [name, setName] = useState(initial?.name || '')
  const [description, setDescription] = useState(initial?.description || '')
  const [stage, setStage] = useState(initial?.stage || 'idea')
  const [category, setCategory] = useState(initial?.category || '')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await onSubmit({ name, description, stage, category })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Project Name"
        placeholder="My Startup"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <TextArea
        label="Description"
        placeholder="Briefly describe what your startup does..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={3}
      />
      <Select
        label="Stage"
        options={STAGES}
        value={stage}
        onChange={(e) => setStage(e.target.value as ProjectFormData['stage'])}
      />
      <Select
        label="Category"
        options={CATEGORIES.map((c) => ({ value: c, label: c }))}
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        placeholder="Select a category"
      />
      <Button type="submit" className="w-full" loading={submitting}>
        {submitLabel}
      </Button>
    </form>
  )
}
