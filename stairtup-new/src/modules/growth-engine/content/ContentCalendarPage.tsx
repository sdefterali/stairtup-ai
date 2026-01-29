import { useState } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { useGrowthEngineStore } from '../store'
import { saveContent, generateContentIdeas } from '../api'
import { Card, Button } from '@/shared/ui'
import type { ContentItem, ContentType, Platform } from '../types'

const CONTENT_TYPES: { value: ContentType; label: string; icon: string }[] = [
  { value: 'blog', label: 'Blog Post', icon: '📝' },
  { value: 'social', label: 'Social Media', icon: '📱' },
  { value: 'email', label: 'Email', icon: '📧' },
  { value: 'video', label: 'Video', icon: '🎥' },
  { value: 'podcast', label: 'Podcast', icon: '🎙️' },
  { value: 'infographic', label: 'Infographic', icon: '📊' },
  { value: 'case_study', label: 'Case Study', icon: '📄' },
]

const PLATFORMS: { value: Platform; label: string }[] = [
  { value: 'website', label: 'Website' },
  { value: 'twitter', label: 'Twitter' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'reddit', label: 'Reddit' },
]

export default function ContentCalendarPage() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const { contentCalendar, addContent } = useGrowthEngineStore()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showAIModal, setShowAIModal] = useState(false)
  const [view, setView] = useState<'calendar' | 'list'>('list')

  const groupedContent = {
    draft: contentCalendar.filter((c) => c.status === 'draft'),
    review: contentCalendar.filter((c) => c.status === 'review'),
    scheduled: contentCalendar.filter((c) => c.status === 'scheduled'),
    published: contentCalendar.filter((c) => c.status === 'published'),
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Content Calendar
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Plan, create, and schedule marketing content
          </p>
        </div>
        <div className="flex gap-3">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setView('list')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                view === 'list'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              List
            </button>
            <button
              onClick={() => setView('calendar')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                view === 'calendar'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Calendar
            </button>
          </div>
          <Button onClick={() => setShowAIModal(true)} variant="outline">
            <span className="mr-2">🤖</span>
            AI Ideas
          </Button>
          <Button onClick={() => setShowCreateModal(true)}>
            <span className="mr-2">+</span>
            Create Content
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {Object.entries(groupedContent).map(([status, items]) => (
          <Card key={status} className="p-4">
            <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{status}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {items.length}
            </p>
          </Card>
        ))}
      </div>

      {/* Content List */}
      {view === 'list' && (
        <div className="space-y-4">
          {Object.entries(groupedContent).map(([status, items]) =>
            items.length > 0 ? (
              <div key={status}>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase mb-3">
                  {status} ({items.length})
                </h3>
                <div className="space-y-2">
                  {items.map((item) => (
                    <ContentCard key={item.id} content={item} />
                  ))}
                </div>
              </div>
            ) : null
          )}

          {contentCalendar.length === 0 && (
            <Card className="p-12 text-center">
              <div className="text-6xl mb-4">✍️</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No content yet
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                Start planning your content marketing strategy
              </p>
              <div className="flex gap-3 justify-center">
                <Button onClick={() => setShowAIModal(true)} variant="outline">
                  <span className="mr-2">🤖</span>
                  Get AI Ideas
                </Button>
                <Button onClick={() => setShowCreateModal(true)}>Create Content</Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Calendar View */}
      {view === 'calendar' && (
        <Card className="p-6">
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            Calendar view coming soon
          </div>
        </Card>
      )}

      {/* Create Content Modal */}
      {showCreateModal && (
        <CreateContentModal
          onClose={() => setShowCreateModal(false)}
          onSave={(content) => {
            addContent(content)
            setShowCreateModal(false)
          }}
        />
      )}

      {/* AI Ideas Modal */}
      {showAIModal && (
        <AIIdeasModal onClose={() => setShowAIModal(false)} />
      )}
    </div>
  )
}

function ContentCard({ content }: { content: ContentItem }) {
  const typeInfo = CONTENT_TYPES.find((t) => t.value === content.type)

  const statusColors = {
    draft: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    review: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    scheduled: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    published: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  }

  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4 flex-1">
          <div className="text-3xl">{typeInfo?.icon}</div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="font-semibold text-gray-900 dark:text-white">{content.title}</h3>
              <span
                className={`px-2 py-1 text-xs font-medium rounded ${statusColors[content.status]}`}
              >
                {content.status}
              </span>
              {content.aiGenerated && (
                <span className="px-2 py-1 text-xs font-medium rounded bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                  AI
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <span>{typeInfo?.label}</span>
              {content.platform.length > 0 && (
                <>
                  <span>•</span>
                  <span>{content.platform.join(', ')}</span>
                </>
              )}
              {content.scheduledDate && (
                <>
                  <span>•</span>
                  <span>
                    {new Date(content.scheduledDate).toLocaleDateString()}
                  </span>
                </>
              )}
              {content.keywords.length > 0 && (
                <>
                  <span>•</span>
                  <span className="flex gap-1">
                    {content.keywords.slice(0, 3).map((kw) => (
                      <span key={kw} className="text-primary">
                        #{kw}
                      </span>
                    ))}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button className="px-3 py-1 text-sm text-primary hover:underline">Edit</button>
          <button className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            Delete
          </button>
        </div>
      </div>
    </Card>
  )
}

function CreateContentModal({
  onClose,
  onSave,
}: {
  onClose: () => void
  onSave: (content: ContentItem) => void
}) {
  const activeProject = useProjectStore((s) => s.activeProject)
  const [formData, setFormData] = useState({
    title: '',
    type: 'blog' as ContentType,
    platform: [] as Platform[],
    content: '',
    keywords: '',
    scheduledDate: '',
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!activeProject) return

    const newContent: ContentItem = {
      id: `content-${Date.now()}`,
      title: formData.title,
      type: formData.type,
      platform: formData.platform,
      scheduledDate: formData.scheduledDate ? new Date(formData.scheduledDate) : null,
      publishedDate: null,
      status: 'draft',
      content: formData.content,
      keywords: formData.keywords.split(',').map((k) => k.trim()).filter(Boolean),
      seoOptimized: false,
      aiGenerated: false,
      author: activeProject.userId,
      tags: [],
    }

    try {
      await saveContent(activeProject.id, newContent)
      onSave(newContent)
    } catch (error) {
      console.error('Failed to save content:', error)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              Create Content
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              ✕
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Content Type *
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as ContentType })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              {CONTENT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Platforms
            </label>
            <div className="grid grid-cols-4 gap-2">
              {PLATFORMS.map((platform) => (
                <label
                  key={platform.value}
                  className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  <input
                    type="checkbox"
                    checked={formData.platform.includes(platform.value)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({
                          ...formData,
                          platform: [...formData.platform, platform.value],
                        })
                      } else {
                        setFormData({
                          ...formData,
                          platform: formData.platform.filter((p) => p !== platform.value),
                        })
                      }
                    }}
                    className="rounded"
                  />
                  {platform.label}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Content
            </label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={6}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={formData.keywords}
                onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                placeholder="growth, marketing, seo"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Scheduled Date
              </label>
              <input
                type="date"
                value={formData.scheduledDate}
                onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

function AIIdeasModal({ onClose }: { onClose: () => void }) {
  const activeProject = useProjectStore((s) => s.activeProject)
  const [generating, setGenerating] = useState(false)
  const [ideas, setIdeas] = useState<any[]>([])

  async function handleGenerate() {
    if (!activeProject) return

    setGenerating(true)
    try {
      const result = await generateContentIdeas(activeProject.id, {
        audience: 'startup founders',
        industry: 'technology',
        painPoints: ['customer acquisition', 'product market fit', 'fundraising'],
        contentType: 'blog',
        count: 5,
      })
      setIdeas(result)
    } catch (error) {
      console.error('Failed to generate ideas:', error)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            AI Content Ideas
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            ✕
          </button>
        </div>

        {ideas.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🤖</div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Generate Content Ideas with AI
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Get AI-powered content suggestions tailored to your audience
            </p>
            <Button onClick={handleGenerate} loading={generating}>
              Generate Ideas
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {ideas.map((idea, index) => (
              <div
                key={index}
                className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
              >
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  {idea.title}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  {idea.description}
                </p>
                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                  <span>Keywords: {idea.keywords.join(', ')}</span>
                  <span>•</span>
                  <span>Difficulty: {idea.difficulty}</span>
                  <span>•</span>
                  <span>{idea.estimatedTime}</span>
                </div>
              </div>
            ))}

            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={handleGenerate} loading={generating}>
                Generate More
              </Button>
              <Button onClick={onClose}>Done</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
