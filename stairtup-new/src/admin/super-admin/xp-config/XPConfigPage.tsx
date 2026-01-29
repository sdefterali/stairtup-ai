import { useState, useEffect } from 'react'
import { Card, Button, Input, Spinner } from '@/shared/ui'
import { getDocument, setDocument } from '@/core/firebase/firestore'
import { toast } from 'react-hot-toast'
import type { XPAction } from '@/modules/progress/types'

interface XPConfig {
  xpTable: Record<XPAction, number>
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

const XP_ACTION_LABELS: Record<XPAction, string> = {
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

export default function XPConfigPage() {
  const [config, setConfig] = useState<XPConfig>(DEFAULT_XP_CONFIG)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadConfig()
  }, [])

  async function loadConfig() {
    try {
      const doc = await getDocument('config', 'xp-system')
      if (doc) {
        setConfig(doc as XPConfig)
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
      toast.success('XP configuration saved!')
    } catch (error) {
      console.error('[XPConfig] Save failed:', error)
      toast.error('Failed to save configuration')
    } finally {
      setSaving(false)
    }
  }

  function handleXPChange(action: XPAction, value: string) {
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
    if (confirm('Reset to default XP values?')) {
      setConfig(DEFAULT_XP_CONFIG)
      toast.success('Reset to defaults')
    }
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
            XP Configuration
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Configure how much XP users earn for different actions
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

      {/* XP Table */}
      <Card padding="lg">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          XP Rewards per Action
        </h2>
        <div className="space-y-3">
          {(Object.keys(config.xpTable) as XPAction[]).map((action) => (
            <div key={action} className="flex items-center justify-between gap-4">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex-1">
                {XP_ACTION_LABELS[action]}
              </label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min="0"
                  value={config.xpTable[action]}
                  onChange={(e) => handleXPChange(action, e.target.value)}
                  className="w-24"
                />
                <span className="text-sm text-gray-500 dark:text-gray-400">XP</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Streak Multipliers */}
      <Card padding="lg">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Streak Multipliers
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Multiply XP rewards based on user's current streak
        </p>
        <div className="space-y-3">
          {(Object.keys(config.streakMultipliers) as unknown as Array<keyof XPConfig['streakMultipliers']>).map(
            (streak) => (
              <div key={streak} className="flex items-center justify-between gap-4">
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
      </Card>

      {/* Preview */}
      <Card padding="lg" className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
          Example Calculations
        </h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Complete field (no streak):</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {config.xpTable.complete_field} XP
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Complete field (7-day streak):</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {Math.round(config.xpTable.complete_field * config.streakMultipliers[7])} XP
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Complete module (30-day streak):</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {Math.round(config.xpTable.complete_module * config.streakMultipliers[30])} XP
            </span>
          </div>
        </div>
      </Card>
    </div>
  )
}
