import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Badge } from '@/shared/ui'
import type { OnboardingQuestion } from '@/modules/onboarding/types'

interface Props {
  question: OnboardingQuestion
  index: number
  typeColor: 'default' | 'success' | 'warning' | 'danger'
  deleteConfirm: string | null
  onEdit: () => void
  onDeleteRequest: () => void
  onDeleteConfirm: () => void
  onDeleteCancel: () => void
}

export default function SortableQuestionRow({
  question,
  index,
  typeColor,
  deleteConfirm,
  onEdit,
  onDeleteRequest,
  onDeleteConfirm,
  onDeleteCancel,
}: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: question.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="grid grid-cols-[40px_1fr_100px_80px_120px_80px] gap-2 px-4 py-3 border-b border-gray-100 dark:border-gray-800/50 items-center text-sm hover:bg-gray-50 dark:hover:bg-gray-800/30"
    >
      {/* Drag handle + order */}
      <div className="flex items-center gap-1">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
          title="Drag to reorder"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>
        <span className="text-gray-400 dark:text-gray-500">{index + 1}</span>
      </div>

      {/* Title */}
      <div className="truncate">
        <span className="text-gray-900 dark:text-gray-100 font-medium">{question.title}</span>
        <span className="ml-2 text-xs text-gray-400 dark:text-gray-500">({question.id})</span>
      </div>

      {/* Type badge */}
      <Badge variant={typeColor}>{question.type}</Badge>

      {/* Required */}
      <span className={question.required ? 'text-emerald-500' : 'text-gray-400 dark:text-gray-500'}>
        {question.required ? 'Yes' : 'No'}
      </span>

      {/* Maps to */}
      <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
        {question.mapsTo.target}.{question.mapsTo.field}
      </span>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={onEdit}
          className="p-1 text-gray-400 hover:text-primary dark:text-gray-500 dark:hover:text-primary"
          title="Edit"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
          </svg>
        </button>

        {deleteConfirm === question.id ? (
          <div className="flex items-center gap-1">
            <button
              onClick={onDeleteConfirm}
              className="text-xs text-red-500 hover:text-red-400 font-medium"
            >
              Yes
            </button>
            <button
              onClick={onDeleteCancel}
              className="text-xs text-gray-400 hover:text-gray-300"
            >
              No
            </button>
          </div>
        ) : (
          <button
            onClick={onDeleteRequest}
            className="p-1 text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400"
            title="Delete"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
