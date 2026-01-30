import { useState, useEffect } from 'react'
import Card from '@/shared/ui/Card'
import Button from '@/shared/ui/Button'
import { useAuthStore } from '@/core/store/authStore'
import { getDocument, updateDocument } from '@/core/firebase/firestore'
import { toast } from 'react-hot-toast'

interface MenuSection {
  id: string
  title: string
  icon: string
  enabled: boolean
  order: number
}

const defaultSections: MenuSection[] = [
  { id: 'dashboard', title: 'DASHBOARD', icon: 'fa-chart-line', enabled: true, order: 1 },
  { id: 'build', title: 'BUILD', icon: 'fa-hammer', enabled: true, order: 2 },
  { id: 'grow', title: 'GROW', icon: 'fa-chart-line', enabled: true, order: 3 },
  { id: 'finance', title: 'FINANCE', icon: 'fa-dollar-sign', enabled: true, order: 4 },
  { id: 'fundraise', title: 'FUNDRAISE', icon: 'fa-handshake', enabled: true, order: 5 },
  { id: 'company', title: 'COMPANY', icon: 'fa-building', enabled: true, order: 6 },
  { id: 'mentor', title: 'MENTOR', icon: 'fa-user-graduate', enabled: true, order: 7 },
  { id: 'settings', title: 'SETTINGS', icon: 'fa-cog', enabled: true, order: 8 },
]

// Sections that cannot be disabled or reordered
const LOCKED_SECTIONS = ['dashboard', 'settings']

export default function MenuSettings() {
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const [sections, setSections] = useState<MenuSection[]>(defaultSections)
  const [sidebarPosition, setSidebarPosition] = useState<'left' | 'right'>('left')
  const [collapsible, setCollapsible] = useState(true)
  const [showIcons, setShowIcons] = useState(true)
  const [compactMode, setCompactMode] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [autoSaving, setAutoSaving] = useState(false)

  // Auto-save function (called on every change)
  const autoSave = async (updates: Partial<{
    sections: MenuSection[]
    sidebarPosition: 'left' | 'right'
    collapsible: boolean
    showIcons: boolean
    compactMode: boolean
  }>) => {
    if (!firebaseUser) return

    setAutoSaving(true)

    try {
      await updateDocument(
        `users/${firebaseUser.uid}/preferences`,
        'menu',
        {
          ...updates,
          updatedAt: new Date().toISOString(),
        }
      )
    } catch (error) {
      console.error('Failed to auto-save menu settings:', error)
      toast.error('Failed to save changes')
    } finally {
      setAutoSaving(false)
    }
  }

  // Load menu settings from Firestore (TEMPORARILY DISABLED)
  useEffect(() => {
    // Skip loading for now to avoid Firestore rules errors
    setLoading(false)
    return

    // async function loadSettings() {
    //   if (!firebaseUser) return

    //   try {
    //     const menuSettings = await getDocument(`users/${firebaseUser.uid}/preferences`, 'menu')

    //     if (menuSettings) {
    //       if (menuSettings.sections) setSections(menuSettings.sections)
    //       if (menuSettings.sidebarPosition) setSidebarPosition(menuSettings.sidebarPosition)
    //       if (menuSettings.collapsible !== undefined) setCollapsible(menuSettings.collapsible)
    //       if (menuSettings.showIcons !== undefined) setShowIcons(menuSettings.showIcons)
    //       if (menuSettings.compactMode !== undefined) setCompactMode(menuSettings.compactMode)
    //     }
    //   } catch (error) {
    //     console.warn('Failed to load menu settings:', error)
    //   } finally {
    //     setLoading(false)
    //   }
    // }

    // loadSettings()
  }, [firebaseUser])

  const toggleSection = (id: string) => {
    // Don't allow toggling locked sections
    if (LOCKED_SECTIONS.includes(id)) return

    const newSections = sections.map(section =>
      section.id === id ? { ...section, enabled: !section.enabled } : section
    )
    setSections(newSections)
    autoSave({ sections: newSections })
  }

  const moveSection = (id: string, direction: 'up' | 'down') => {
    // Don't allow moving locked sections
    if (LOCKED_SECTIONS.includes(id)) return

    const index = sections.findIndex(s => s.id === id)
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === sections.length - 1)) {
      return
    }

    // Don't swap with locked sections
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (LOCKED_SECTIONS.includes(sections[targetIndex].id)) {
      return
    }

    const newSections = [...sections]
    ;[newSections[index], newSections[targetIndex]] = [newSections[targetIndex], newSections[index]]

    // Update order
    newSections.forEach((section, idx) => {
      section.order = idx + 1
    })

    setSections(newSections)
    autoSave({ sections: newSections })
  }

  const _handleSave = async () => {
    if (!firebaseUser) {
      toast.error('User not authenticated')
      return
    }

    setSaving(true)

    try {
      await updateDocument(
        `users/${firebaseUser.uid}/preferences`,
        'menu',
        {
          sections,
          sidebarPosition,
          collapsible,
          showIcons,
          compactMode,
          updatedAt: new Date().toISOString(),
        }
      )

      toast.success('Menu settings saved successfully!')

      // Trigger a page reload to apply changes to sidebar
      setTimeout(() => {
        window.location.reload()
      }, 500)
    } catch (error) {
      console.error('Failed to save menu settings:', error)
      toast.error('Failed to save menu settings')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    if (!firebaseUser) {
      toast.error('User not authenticated')
      return
    }

    if (!confirm('Are you sure you want to reset all menu settings to default?')) {
      return
    }

    setSaving(true)

    try {
      // Reset local state
      setSections(defaultSections)
      setSidebarPosition('left')
      setCollapsible(true)
      setShowIcons(true)
      setCompactMode(false)

      // Save default values to Firestore
      await updateDocument(
        `users/${firebaseUser.uid}/preferences`,
        'menu',
        {
          sections: defaultSections,
          sidebarPosition: 'left',
          collapsible: true,
          showIcons: true,
          compactMode: false,
          updatedAt: new Date().toISOString(),
        }
      )

      toast.success('Menu settings reset to default! Refresh the page to see changes.')
    } catch (error) {
      console.error('Failed to reset menu settings:', error)
      toast.error('Failed to reset menu settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-coral-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading menu settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Menu Settings</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Customize your sidebar navigation menu, section order, and visibility
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Menu Sections */}
        <div className="lg:col-span-2">
          <Card padding="lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                Menu Sections
              </h2>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleReset}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2"></div>
                    Resetting...
                  </>
                ) : (
                  <>
                    <i className="fas fa-undo mr-2"></i>
                    Reset to Default
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-3">
              {sections.map((section, index) => {
                const isLocked = LOCKED_SECTIONS.includes(section.id)
                return (
                  <div
                  key={section.id}
                  className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                    isLocked
                      ? 'border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800/30 opacity-50'
                      : section.enabled
                      ? 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50'
                      : 'border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/30 opacity-60'
                  }`}
                >
                  {/* Order Number */}
                  <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-gray-600 dark:text-gray-400">
                      {section.order}
                    </span>
                  </div>

                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    section.enabled
                      ? 'bg-gradient-coral text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-400'
                  }`}>
                    <i className={`fas ${section.icon}`}></i>
                  </div>

                  {/* Title */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                        {section.title}
                      </h3>
                      {isLocked && (
                        <i className="fas fa-lock text-xs text-gray-400" title="Cannot be disabled or reordered"></i>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {isLocked
                        ? 'Required section - always visible'
                        : section.enabled
                        ? 'Visible in sidebar'
                        : 'Hidden from sidebar'}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {/* Move Up */}
                    <button
                      onClick={() => moveSection(section.id, 'up')}
                      disabled={isLocked || index === 0}
                      className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title={isLocked ? 'Locked section' : 'Move up'}
                    >
                      <i className="fas fa-chevron-up text-xs text-gray-600 dark:text-gray-400"></i>
                    </button>

                    {/* Move Down */}
                    <button
                      onClick={() => moveSection(section.id, 'down')}
                      disabled={isLocked || index === sections.length - 1}
                      className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title={isLocked ? 'Locked section' : 'Move down'}
                    >
                      <i className="fas fa-chevron-down text-xs text-gray-600 dark:text-gray-400"></i>
                    </button>

                    {/* Toggle Visibility */}
                    <button
                      onClick={() => toggleSection(section.id)}
                      disabled={isLocked}
                      className={`w-12 h-6 rounded-full transition-colors relative disabled:cursor-not-allowed ${
                        section.enabled
                          ? 'bg-gradient-coral'
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                      title={isLocked ? 'Locked section' : section.enabled ? 'Hide section' : 'Show section'}
                    >
                      <div
                        className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                          section.enabled ? 'right-1' : 'left-1'
                        }`}
                      ></div>
                    </button>
                  </div>
                </div>
                )
              })}
            </div>

            {/* Auto-save indicator */}
            {autoSaving && (
              <div className="mt-6 flex items-center justify-end gap-2 text-sm text-gray-500 dark:text-gray-400">
                <div className="w-4 h-4 border-2 border-coral-500 border-t-transparent rounded-full animate-spin"></div>
                <span>Saving...</span>
              </div>
            )}
          </Card>
        </div>

        {/* Menu Preferences */}
        <div className="space-y-6">
          {/* Sidebar Position */}
          <Card padding="lg">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">
              Sidebar Position
            </h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="position"
                  value="left"
                  checked={sidebarPosition === 'left'}
                  onChange={(e) => {
                    const value = e.target.value as 'left' | 'right'
                    setSidebarPosition(value)
                    autoSave({ sidebarPosition: value })
                  }}
                  className="w-4 h-4 text-primary"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900 dark:text-gray-100">Left</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Default position</div>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="position"
                  value="right"
                  checked={sidebarPosition === 'right'}
                  onChange={(e) => {
                    const value = e.target.value as 'left' | 'right'
                    setSidebarPosition(value)
                    autoSave({ sidebarPosition: value })
                  }}
                  className="w-4 h-4 text-primary"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900 dark:text-gray-100">Right</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Alternative layout</div>
                </div>
              </label>
            </div>
          </Card>

          {/* Display Options */}
          <Card padding="lg">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">
              Display Options
            </h3>
            <div className="space-y-4">
              {/* Collapsible Sections */}
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    Collapsible Sections
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Allow sections to expand/collapse
                  </div>
                </div>
                <button
                  onClick={() => {
                    const newValue = !collapsible
                    setCollapsible(newValue)
                    autoSave({ collapsible: newValue })
                  }}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    collapsible
                      ? 'bg-gradient-coral'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      collapsible ? 'right-1' : 'left-1'
                    }`}
                  ></div>
                </button>
              </label>

              {/* Show Icons */}
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    Show Icons
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Display icons in menu items
                  </div>
                </div>
                <button
                  onClick={() => {
                    const newValue = !showIcons
                    setShowIcons(newValue)
                    autoSave({ showIcons: newValue })
                  }}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    showIcons
                      ? 'bg-gradient-coral'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      showIcons ? 'right-1' : 'left-1'
                    }`}
                  ></div>
                </button>
              </label>

              {/* Compact Mode */}
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    Compact Mode
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Reduce spacing and padding
                  </div>
                </div>
                <button
                  onClick={() => {
                    const newValue = !compactMode
                    setCompactMode(newValue)
                    autoSave({ compactMode: newValue })
                  }}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    compactMode
                      ? 'bg-gradient-coral'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      compactMode ? 'right-1' : 'left-1'
                    }`}
                  ></div>
                </button>
              </label>
            </div>
          </Card>

          {/* Info Card */}
          <Card padding="lg" className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
            <div className="flex gap-3">
              <i className="fas fa-check-circle text-green-600 dark:text-green-400 mt-1"></i>
              <div>
                <h4 className="font-semibold text-green-900 dark:text-green-100 mb-1">
                  Auto-Save Enabled
                </h4>
                <p className="text-sm text-green-700 dark:text-green-300">
                  All changes are saved automatically. Refresh the page to see changes applied to the sidebar.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
