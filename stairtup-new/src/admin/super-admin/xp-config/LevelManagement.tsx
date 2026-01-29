import { useState } from 'react'
import { Button, Input, Modal, CollapsibleSection } from '@/shared/ui'
import { toast } from 'react-hot-toast'
import type { LevelDefinition } from '@/modules/progress/types'

interface Props {
  levels: LevelDefinition[]
  onChange: (levels: LevelDefinition[]) => void
}

export default function LevelManagement({ levels, onChange }: Props) {
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingLevel, setEditingLevel] = useState<LevelDefinition | null>(null)
  const [formData, setFormData] = useState({
    level: '',
    name: '',
    xpRequired: '',
    unlocks: '',
  })

  function handleAdd() {
    setEditingLevel(null)
    setFormData({
      level: (levels.length).toString(),
      name: '',
      xpRequired: '',
      unlocks: '',
    })
    setShowAddModal(true)
  }

  function handleEdit(level: LevelDefinition) {
    setEditingLevel(level)
    setFormData({
      level: level.level.toString(),
      name: level.name,
      xpRequired: level.xpRequired.toString(),
      unlocks: level.unlocks,
    })
    setShowAddModal(true)
  }

  function handleSave() {
    if (!formData.name.trim() || !formData.xpRequired.trim()) {
      toast.error('Name and XP Required are required')
      return
    }

    const levelNum = parseInt(formData.level)
    const xpRequired = parseInt(formData.xpRequired)

    if (isNaN(levelNum) || isNaN(xpRequired)) {
      toast.error('Invalid level or XP value')
      return
    }

    const newLevel: LevelDefinition = {
      level: levelNum,
      name: formData.name,
      xpRequired,
      unlocks: formData.unlocks,
    }

    if (editingLevel !== null) {
      // Update existing
      const updated = levels.map((l) =>
        l.level === editingLevel.level ? newLevel : l
      )
      onChange(updated)
    } else {
      // Add new
      onChange([...levels, newLevel].sort((a, b) => a.level - b.level))
    }

    setShowAddModal(false)
    toast.success(editingLevel ? 'Level updated' : 'Level added')
  }

  function handleDelete(level: number) {
    if (!confirm(`Delete level ${level}?`)) return

    if (level === 0) {
      toast.error('Cannot delete level 0')
      return
    }

    onChange(levels.filter((l) => l.level !== level))
    toast.success('Level deleted')
  }

  return (
    <>
      <CollapsibleSection
        title="Level System"
        description={`${levels.length} level${levels.length !== 1 ? 's' : ''} configured`}
        defaultOpen={false}
        headerActions={
          <Button
            size="sm"
            variant="primary"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation()
              handleAdd()
            }}
          >
            + Add Level
          </Button>
        }
      >
        <div className="space-y-2">
          {/* Header */}
          <div className="grid grid-cols-[80px_1fr_120px_1fr_80px] gap-3 px-4 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
            <span>Level</span>
            <span>Name</span>
            <span>XP Required</span>
            <span>Unlocks</span>
            <span>Actions</span>
          </div>

          {/* Rows */}
          {levels.map((level) => (
            <div
              key={level.level}
              className="grid grid-cols-[80px_1fr_120px_1fr_80px] gap-3 items-center p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                Level {level.level}
              </span>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {level.name}
              </span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {level.xpRequired.toLocaleString()} XP
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {level.unlocks}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEdit(level)}
                  className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                  title="Edit level"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                  </svg>
                </button>
                {level.level !== 0 && (
                  <button
                    onClick={() => handleDelete(level.level)}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete level"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </CollapsibleSection>

      {/* Add/Edit Modal */}
      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={editingLevel ? 'Edit Level' : 'Add New Level'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Level Number
            </label>
            <Input
              type="number"
              min="0"
              value={formData.level}
              onChange={(e) => setFormData({ ...formData, level: e.target.value })}
              disabled={editingLevel !== null}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Level Name
            </label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Thinker"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              XP Required
            </label>
            <Input
              type="number"
              min="0"
              value={formData.xpRequired}
              onChange={(e) => setFormData({ ...formData, xpRequired: e.target.value })}
              placeholder="e.g., 100"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Total XP needed to reach this level
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Unlocks
            </label>
            <Input
              value={formData.unlocks}
              onChange={(e) => setFormData({ ...formData, unlocks: e.target.value })}
              placeholder="e.g., Spark personality options"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="secondary" onClick={() => setShowAddModal(false)} className="flex-1">
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave} className="flex-1">
              {editingLevel ? 'Update Level' : 'Add Level'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
