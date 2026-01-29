import { useEffect, useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { loadOnboardingQuestions, saveOnboardingQuestions } from '@/modules/onboarding/api'
import { Button, toast, CollapsibleSection } from '@/shared/ui'
import type { OnboardingQuestion } from '@/modules/onboarding/types'
import SortableQuestionRow from './SortableQuestionRow'
import QuestionEditor from './QuestionEditor'

export default function OnboardingQuestionsPage() {
  const [questions, setQuestions] = useState<OnboardingQuestion[]>([])
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState<OnboardingQuestion | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  useEffect(() => {
    loadOnboardingQuestions().then((qs) => {
      setQuestions(qs)
      setLoaded(true)
    })
  }, [])

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    setQuestions((prev) => {
      const oldIndex = prev.findIndex((q) => q.id === active.id)
      const newIndex = prev.findIndex((q) => q.id === over.id)
      const reordered = arrayMove(prev, oldIndex, newIndex)
      return reordered.map((q, i) => ({ ...q, order: i }))
    })
  }

  function handleAdd() {
    setEditingQuestion(null)
    setEditorOpen(true)
  }

  function handleEdit(q: OnboardingQuestion) {
    setEditingQuestion(q)
    setEditorOpen(true)
  }

  function handleDelete(id: string) {
    setQuestions((prev) =>
      prev.filter((q) => q.id !== id).map((q, i) => ({ ...q, order: i }))
    )
    setDeleteConfirm(null)
  }

  function handleEditorSave(q: OnboardingQuestion) {
    setQuestions((prev) => {
      const existing = prev.findIndex((x) => x.id === q.id)
      if (existing >= 0) {
        const updated = [...prev]
        updated[existing] = { ...q, order: existing }
        return updated
      }
      return [...prev, { ...q, order: prev.length }]
    })
    setEditorOpen(false)
    setEditingQuestion(null)
  }

  async function handleSaveConfig() {
    setSaving(true)
    try {
      await saveOnboardingQuestions(questions)
      toast.success('Onboarding questions saved!')
    } catch {
      toast.error('Failed to save configuration.')
    } finally {
      setSaving(false)
    }
  }

  if (!loaded) return null

  const TYPE_COLORS: Record<string, 'default' | 'success' | 'warning' | 'danger'> = {
    text: 'default',
    textarea: 'success',
    'single-select': 'warning',
    'multi-select': 'danger',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Onboarding Configuration
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Configure the wizard questions new users see when creating a project
          </p>
        </div>
        <Button onClick={handleSaveConfig} loading={saving}>
          Save Configuration
        </Button>
      </div>

      {/* Question list */}
      <CollapsibleSection
        title="Onboarding Questions"
        description={`${questions.length} question${questions.length !== 1 ? 's' : ''} configured`}
        defaultOpen={false}
        headerActions={
          <Button
            size="sm"
            variant="secondary"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation()
              handleAdd()
            }}
          >
            + Add Question
          </Button>
        }
      >
        <div className="bg-white dark:bg-[var(--color-dark-card)] rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-[40px_1fr_100px_80px_120px_80px] gap-2 px-4 py-2.5 bg-gray-50 dark:bg-[var(--color-dark-card)]/50 border-b border-gray-200 dark:border-gray-800 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            <span>#</span>
            <span>Title</span>
            <span>Type</span>
            <span>Required</span>
            <span>Maps To</span>
            <span>Actions</span>
          </div>

          {/* Sortable rows */}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={questions.map((q) => q.id)} strategy={verticalListSortingStrategy}>
              {questions.map((q, i) => (
                <SortableQuestionRow
                  key={q.id}
                  question={q}
                  index={i}
                  typeColor={TYPE_COLORS[q.type] ?? 'default'}
                  deleteConfirm={deleteConfirm}
                  onEdit={() => handleEdit(q)}
                  onDeleteRequest={() => setDeleteConfirm(q.id)}
                  onDeleteConfirm={() => handleDelete(q.id)}
                  onDeleteCancel={() => setDeleteConfirm(null)}
                />
              ))}
            </SortableContext>
          </DndContext>

          {questions.length === 0 && (
            <div className="text-center py-12 text-gray-400 dark:text-gray-500">
              No questions configured. Click "Add Question" to get started.
            </div>
          )}
        </div>
      </CollapsibleSection>

      {/* Editor modal */}
      <QuestionEditor
        open={editorOpen}
        onClose={() => { setEditorOpen(false); setEditingQuestion(null) }}
        onSave={handleEditorSave}
        question={editingQuestion}
        existingIds={questions.map((q) => q.id)}
      />
    </div>
  )
}
