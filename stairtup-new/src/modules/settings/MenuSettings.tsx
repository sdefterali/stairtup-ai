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

export default function MenuSettings() {
  const firebaseUser = useAuthStore((s) => s.firebaseUser)
  const [sections, setSections] = useState<MenuSection[]>(defaultSections)
  const [sidebarPosition, setSidebarPosition] = useState<'left' | 'right'>('left')
  const [collapsible, setCollapsible] = useState(true)
  const [showIcons, setShowIcons] = useState(true)
  const [compactMode, setCompactMode] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Load menu settings from Firestore
  useEffect(() => {
    async function loadSettings() {
      if (!firebaseUser) return

      try {
        const menuSettings = await getDocument(`users/${firebaseUser.uid}/preferences`, 'menu')

        if (menuSettings) {
          if (menuSettings.sections) setSections(menuSettings.sections)
          if (menuSettings.sidebarPosition) setSidebarPosition(menuSettings.sidebarPosition)
          if (menuSettings.collapsible !== undefined) setCollapsible(menuSettings.collapsible)
          if (menuSettings.showIcons !== undefined) setShowIcons(menuSettings.showIcons)
          if (menuSettings.compactMode !== undefined) setCompactMode(menuSettings.compactMode)
        }
      } catch (error) {
        console.warn('Failed to load menu settings:', error)
      } finally {
        setLoading(false)
      }
    }

    loadSettings()
  }, [firebaseUser])

  const toggleSection = (id: string) => {
    setSections(sections.map(section =>
      section.id === id ? { ...section, enabled: !section.enabled } : section
    ))
  }

  const moveSection = (id: string, direction: 'up' | 'down') => {
    const index = sections.findIndex(s => s.id === id)
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === sections.length - 1)) {
      return
    }

    const newSections = [...sections]
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    ;[newSections[index], newSections[targetIndex]] = [newSections[targetIndex], newSections[index]]

    // Update order
    newSections.forEach((section, idx) => {
      section.order = idx + 1
    })

    setSections(newSections)
  }

  const handleSave = async () => {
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

    setSaving(true)

    try {
      // Reset local state
      setSections(defaultSections)
      setSidebarPosition('left')
      setCollapsible(true)
      setShowIcons(true)
      setCompactMode(false)

      // Delete from Firestore (or save default values)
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

      toast.success('Menu settings reset to default!')

      // Trigger a page reload to apply changes to sidebar
      setTimeout(() => {
        window.location.reload()
      }, 500)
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
              {sections.map((section, index) => (
                <div
                  key={section.id}
                  className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                    section.enabled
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
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                      {section.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {section.enabled ? 'Visible in sidebar' : 'Hidden from sidebar'}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {/* Move Up */}
                    <button
                      onClick={() => moveSection(section.id, 'up')}
                      disabled={index === 0}
                      className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title="Move up"
                    >
                      <i className="fas fa-chevron-up text-xs text-gray-600 dark:text-gray-400"></i>
                    </button>

                    {/* Move Down */}
                    <button
                      onClick={() => moveSection(section.id, 'down')}
                      disabled={index === sections.length - 1}
                      className="w-8 h-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title="Move down"
                    >
                      <i className="fas fa-chevron-down text-xs text-gray-600 dark:text-gray-400"></i>
                    </button>

                    {/* Toggle Visibility */}
                    <button
                      onClick={() => toggleSection(section.id)}
                      className={`w-12 h-6 rounded-full transition-colors relative ${
                        section.enabled
                          ? 'bg-gradient-coral'
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                      title={section.enabled ? 'Hide section' : 'Show section'}
                    >
                      <div
                        className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                          section.enabled ? 'right-1' : 'left-1'
                        }`}
                      ></div>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <Button onClick={handleSave} disabled={saving}>
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <i className="fas fa-save mr-2"></i>
                    Save All Settings
                  </>
                )}
              </Button>
            </div>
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
                  onChange={(e) => setSidebarPosition(e.target.value as 'left' | 'right')}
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
                  onChange={(e) => setSidebarPosition(e.target.value as 'left' | 'right')}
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
                  onClick={() => setCollapsible(!collapsible)}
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
                  onClick={() => setShowIcons(!showIcons)}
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
                  onClick={() => setCompactMode(!compactMode)}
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
          <Card padding="lg" className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <div className="flex gap-3">
              <i className="fas fa-info-circle text-blue-600 dark:text-blue-400 mt-1"></i>
              <div>
                <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                  Preview Changes
                </h4>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Changes will be applied after saving. You can reset to default settings anytime.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
