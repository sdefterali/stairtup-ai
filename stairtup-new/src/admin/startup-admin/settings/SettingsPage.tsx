import { useEffect, useState } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { getDocument, setDocument } from '@/core/firebase/firestore'
import { serverTimestamp } from 'firebase/firestore'
import { toast, Button } from '@/shared/ui'
import ProjectInfoForm from './ProjectInfoForm'
import LogoUpload from './LogoUpload'

export interface ProjectSettings {
  name: string
  description: string
  category: string
  stage: string
  currency: string
  region: string
  logoURL: string | null
}

const INITIAL: ProjectSettings = {
  name: '',
  description: '',
  category: '',
  stage: 'idea',
  currency: 'USD',
  region: 'US',
  logoURL: null,
}

export default function SettingsPage() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const [settings, setSettings] = useState<ProjectSettings>(INITIAL)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!activeProject) return
    async function load() {
      const data = await getDocument<ProjectSettings>(`projects`, activeProject!.id)
      if (data) {
        setSettings({
          name: data.name || activeProject!.id,
          description: data.description || '',
          category: data.category || '',
          stage: data.stage || 'idea',
          currency: data.currency || 'USD',
          region: data.region || 'US',
          logoURL: data.logoURL || null,
        })
      }
    }
    load()
  }, [activeProject])

  function update(field: keyof ProjectSettings, value: string | null) {
    setSettings((s) => ({ ...s, [field]: value }))
  }

  async function save() {
    if (!activeProject) return
    setSaving(true)
    try {
      await setDocument('projects', activeProject.id, {
        ...settings,
        updatedAt: serverTimestamp(),
      })
      toast.success('Project settings saved!')
    } catch {
      toast.error('Failed to save settings.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!activeProject) return
    const confirmed = confirm(
      `Are you sure you want to delete "${settings.name}"? This action cannot be undone.`,
    )
    if (!confirmed) return
    toast.info('Project deletion requires Cloud Function (not yet implemented).')
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Project Settings</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage your project configuration.
          </p>
        </div>
        <Button onClick={save} loading={saving}>Save</Button>
      </div>

      <LogoUpload
        logoURL={settings.logoURL}
        projectId={activeProject?.id || ''}
        onUploaded={(url) => update('logoURL', url)}
      />

      <ProjectInfoForm settings={settings} onChange={update} />

      <div className="border-t border-gray-200 dark:border-gray-800 pt-6">
        <h3 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-2">Danger Zone</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
          Permanently delete this project and all its data.
        </p>
        <Button
          onClick={handleDelete}
          className="!bg-red-50 !text-red-600 hover:!bg-red-100 dark:!bg-red-900/20 dark:!text-red-400"
        >
          Delete Project
        </Button>
      </div>
    </div>
  )
}
