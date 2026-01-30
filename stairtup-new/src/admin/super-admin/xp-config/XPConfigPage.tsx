import { useState, useEffect } from 'react'
import { Button, Input, Spinner, Modal, CollapsibleSection } from '@/shared/ui'
import { getDocument, setDocument } from '@/core/firebase/firestore'
import { toast } from 'react-hot-toast'
import type { LevelDefinition } from '@/modules/progress/types'
import LevelManagement from './LevelManagement'

interface XPConfig {
  xpTable: Record<string, number>
  streakMultipliers: {
    3: number
    7: number
    14: number
    30: number
  }
}

const DEFAULT_XP_CONFIG: XPConfig = {
  xpTable: {
    complete_field: 10,
    complete_submodule: 50,
    complete_module: 200,
    run_ai_analysis: 15,
    log_interview: 25,
    add_competitor: 15,
    start_conversation: 5,
    daily_login: 10,
    streak_7: 50,
    streak_30: 200,
    export_document: 10,
  },
  streakMultipliers: {
    3: 1.1,
    7: 1.2,
    14: 1.3,
    30: 1.5,
  },
}

const DEFAULT_XP_ACTION_LABELS: Record<string, string> = {
  complete_field: 'Complete a form field',
  complete_submodule: 'Complete a sub-module',
  complete_module: 'Complete a full module',
  run_ai_analysis: 'Run AI analysis',
  log_interview: 'Log an interview',
  add_competitor: 'Add a competitor',
  start_conversation: 'Start a Spark conversation',
  daily_login: 'Daily login',
  streak_7: 'Streak bonus (7 days)',
  streak_30: 'Streak bonus (30 days)',
  export_document: 'Export a document',
}

const DEFAULT_LEVELS: LevelDefinition[] = [
  { level: 0, name: 'Dreamer', xpRequired: 0, unlocks: 'Basic access' },
  { level: 1, name: 'Thinker', xpRequired: 100, unlocks: 'Spark personality options' },
  { level: 2, name: 'Planner', xpRequired: 250, unlocks: 'Export features' },
  { level: 3, name: 'Builder', xpRequired: 500, unlocks: 'Advanced AI analysis' },
  { level: 4, name: 'Launcher', xpRequired: 1000, unlocks: 'Pitch tools access' },
  { level: 5, name: 'Scaler', xpRequired: 2500, unlocks: 'All premium features' },
]

export default function XPConfigPage() {
  const [config, setConfig] = useState<XPConfig>(DEFAULT_XP_CONFIG)
  const [actionLabels, setActionLabels] = useState<Record<string, string>>(DEFAULT_XP_ACTION_LABELS)
  const [levels, setLevels] = useState<LevelDefinition[]>(DEFAULT_LEVELS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [newActionId, setNewActionId] = useState('')
  const [newActionLabel, setNewActionLabel] = useState('')
  const [newActionXP, setNewActionXP] = useState('10')

  useEffect(() => {
    loadConfig()
  }, [])

  async function loadConfig() {
    try {
      const xpDoc = await getDocument('config', 'xp-system')
      const labelsDoc = await getDocument('config', 'xp-action-labels')
      const levelsDoc = await getDocument('config', 'level-system')

      if (xpDoc) {
        setConfig(xpDoc as XPConfig)
      }
      if (labelsDoc) {
        setActionLabels(labelsDoc as Record<string, string>)
      }
      if (levelsDoc && 'levels' in levelsDoc && Array.isArray(levelsDoc.levels)) {
        setLevels(levelsDoc.levels as LevelDefinition[])
      }
    } catch (error) {
      console.warn('[XPConfig] Failed to load config, using defaults:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    setSaving(true)
    try {
      await setDocument('config', 'xp-system', config)
      await setDocument('config', 'xp-action-labels', actionLabels)
      await setDocument('config', 'level-system', { levels })
      toast.success('Configuration saved!')
    } catch (error) {
      console.error('[XPConfig] Save failed:', error)
      toast.error('Failed to save configuration')
    } finally {
      setSaving(false)
    }
  }

  function handleXPChange(action: string, value: string) {
    const numValue = parseInt(value) || 0
    setConfig((prev) => ({
      ...prev,
      xpTable: {
        ...prev.xpTable,
        [action]: numValue,
      },
    }))
  }

  function handleMultiplierChange(streak: keyof XPConfig['streakMultipliers'], value: string) {
    const numValue = parseFloat(value) || 1.0
    setConfig((prev) => ({
      ...prev,
      streakMultipliers: {
        ...prev.streakMultipliers,
        [streak]: numValue,
      },
    }))
  }

  function handleReset() {
    if (confirm('Reset to default values?')) {
      setConfig(DEFAULT_XP_CONFIG)
      setActionLabels(DEFAULT_XP_ACTION_LABELS)
      setLevels(DEFAULT_LEVELS)
      toast.success('Reset to defaults')
    }
  }

  function handleAddAction() {
    if (!newActionId.trim() || !newActionLabel.trim()) {
      toast.error('Action ID and label are required')
      return
    }

    if (config.xpTable[newActionId]) {
      toast.error('Action ID already exists')
      return
    }

    setConfig((prev) => ({
      ...prev,
      xpTable: {
        ...prev.xpTable,
        [newActionId]: parseInt(newActionXP) || 10,
      },
    }))

    setActionLabels((prev) => ({
      ...prev,
      [newActionId]: newActionLabel,
    }))

    setNewActionId('')
    setNewActionLabel('')
    setNewActionXP('10')
    setShowAddModal(false)
    toast.success('Action added!')
  }

  function handleDeleteAction(actionId: string) {
    if (!confirm(`Delete action "${actionLabels[actionId]}"?`)) return

    const newXpTable = { ...config.xpTable }
    delete newXpTable[actionId]

    const newLabels = { ...actionLabels }
    delete newLabels[actionId]

    setConfig((prev) => ({
      ...prev,
      xpTable: newXpTable,
    }))

    setActionLabels(newLabels)
    toast.success('Action deleted')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            XP & Level Configuration
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Configure XP rewards, streak bonuses, and level progression
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={handleReset}>
            Reset to Defaults
          </Button>
          <Button variant="primary" onClick={handleSave} loading={saving}>
            Save Changes
          </Button>
        </div>
      </div>

      {/* Level Management */}
      <LevelManagement levels={levels} onChange={setLevels} />

      {/* XP Actions Table */}
      <CollapsibleSection
        title="XP Rewards per Action"
        description="Configure how much XP users earn for completing different actions"
        defaultOpen={false}
        headerActions={
          <Button
            size="sm"
            variant="primary"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation()
              setShowAddModal(true)
            }}
          >
            + Add Action
          </Button>
        }
      >
        <div className="space-y-3">
          {Object.keys(config.xpTable).map((action) => (
            <div key={action} className="flex items-center justify-between gap-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <div className="flex-1">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block">
                  {actionLabels[action] || action}
                </label>
                <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                  {action}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  min="0"
                  value={config.xpTable[action]}
                  onChange={(e) => handleXPChange(action, e.target.value)}
                  className="w-24"
                />
                <span className="text-sm text-gray-500 dark:text-gray-400 w-8">XP</span>
                {!DEFAULT_XP_ACTION_LABELS[action] && (
                  <button
                    onClick={() => handleDeleteAction(action)}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete action"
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

      {/* Streak Multipliers */}
      <CollapsibleSection
        title="Streak Multipliers"
        description="Multiply XP rewards based on user's current streak"
        defaultOpen={false}
      >
        <div className="space-y-3">
          {(Object.keys(config.streakMultipliers) as unknown as Array<keyof XPConfig['streakMultipliers']>).map(
            (streak) => (
              <div key={streak} className="flex items-center justify-between gap-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {streak} day streak
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="1"
                    max="3"
                    step="0.1"
                    value={config.streakMultipliers[streak]}
                    onChange={(e) => handleMultiplierChange(streak, e.target.value)}
                    className="w-24"
                  />
                  <span className="text-sm text-gray-500 dark:text-gray-400">×</span>
                </div>
              </div>
            )
          )}
        </div>
      </CollapsibleSection>

      {/* Preview */}
      <CollapsibleSection
        title="Example Calculations"
        description="See how XP is calculated with streak bonuses"
        defaultOpen={false}
        className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20"
      >
        <div className="space-y-2 text-sm">
          <div className="flex justify-between p-2 rounded bg-white/50 dark:bg-black/20">
            <span className="text-gray-600 dark:text-gray-400">Complete field (no streak):</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {config.xpTable.complete_field} XP
            </span>
          </div>
          <div className="flex justify-between p-2 rounded bg-white/50 dark:bg-black/20">
            <span className="text-gray-600 dark:text-gray-400">Complete field (7-day streak):</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {Math.round(config.xpTable.complete_field * config.streakMultipliers[7])} XP
            </span>
          </div>
          <div className="flex justify-between p-2 rounded bg-white/50 dark:bg-black/20">
            <span className="text-gray-600 dark:text-gray-400">Complete module (30-day streak):</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {Math.round(config.xpTable.complete_module * config.streakMultipliers[30])} XP
            </span>
          </div>
        </div>
      </CollapsibleSection>

      {/* Add Action Modal */}
      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New XP Action"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Action ID
            </label>
            <Input
              value={newActionId}
              onChange={(e) => setNewActionId(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'))}
              placeholder="e.g., complete_survey"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Use lowercase letters, numbers, and underscores only
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Display Label
            </label>
            <Input
              value={newActionLabel}
              onChange={(e) => setNewActionLabel(e.target.value)}
              placeholder="e.g., Complete a survey"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              XP Reward
            </label>
            <Input
              type="number"
              min="0"
              value={newActionXP}
              onChange={(e) => setNewActionXP(e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="secondary" onClick={() => setShowAddModal(false)} className="flex-1">
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAddAction} className="flex-1">
              Add Action
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
