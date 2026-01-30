import { useState } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { useGrowthEngineStore } from '../store'
import { saveSocialPost, generateSocialPost } from '../api'
import { Card, Button } from '@/shared/ui'
import type { SocialPost, Platform } from '../types'

const PLATFORMS: { value: Platform; label: string; icon: string; color: string }[] = [
  { value: 'twitter', label: 'Twitter', icon: '𝕏', color: 'bg-black' },
  { value: 'linkedin', label: 'LinkedIn', icon: '💼', color: 'bg-blue-700' },
  { value: 'facebook', label: 'Facebook', icon: '📘', color: 'bg-blue-600' },
  { value: 'instagram', label: 'Instagram', icon: '📷', color: 'bg-gradient-to-r from-purple-500 to-pink-500' },
  { value: 'tiktok', label: 'TikTok', icon: '🎵', color: 'bg-black' },
  { value: 'youtube', label: 'YouTube', icon: '▶️', color: 'bg-red-600' },
]

const BEST_TIMES = {
  twitter: ['10:00 AM', '2:00 PM', '7:00 PM'],
  linkedin: ['9:00 AM', '12:00 PM', '5:00 PM'],
  facebook: ['1:00 PM', '3:00 PM', '8:00 PM'],
  instagram: ['11:00 AM', '2:00 PM', '7:00 PM'],
}

export default function SocialMediaPage() {
  const { socialPosts } = useGrowthEngineStore()
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('twitter')
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [showAIModal, setShowAIModal] = useState(false)

  const groupedPosts = {
    today: socialPosts.filter((p) => {
      if (!p.scheduledDate) return false
      const today = new Date()
      const scheduled = new Date(p.scheduledDate)
      return scheduled.toDateString() === today.toDateString()
    }),
    upcoming: socialPosts.filter((p) => {
      if (!p.scheduledDate) return false
      const today = new Date()
      const scheduled = new Date(p.scheduledDate)
      return scheduled > today && scheduled.toDateString() !== today.toDateString()
    }),
    draft: socialPosts.filter((p) => p.status === 'draft'),
    published: socialPosts.filter((p) => p.status === 'published'),
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Social Media Calendar
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Schedule and manage social media posts across platforms
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowAIModal(true)} variant="outline">
            <span className="mr-2">🤖</span>
            AI Generate
          </Button>
          <Button onClick={() => setShowScheduleModal(true)}>
            <span className="mr-2">+</span>
            Schedule Post
          </Button>
        </div>
      </div>

      {/* Platform Selector */}
      <div className="flex gap-2 overflow-x-auto">
        {PLATFORMS.map((platform) => (
          <button
            key={platform.value}
            onClick={() => setSelectedPlatform(platform.value)}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
              selectedPlatform === platform.value
                ? 'bg-gradient-coral text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <span className="mr-2">{platform.icon}</span>
            {platform.label}
          </button>
        ))}
      </div>

      {/* Best Times to Post */}
      <Card className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-purple-200 dark:border-purple-800">
        <div className="flex items-center gap-3">
          <span className="text-2xl">⏰</span>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">
              Best Times to Post on {PLATFORMS.find((p) => p.value === selectedPlatform)?.label}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {selectedPlatform in BEST_TIMES
                ? BEST_TIMES[selectedPlatform as keyof typeof BEST_TIMES].join(' • ')
                : 'Times vary by platform'}
            </p>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Today</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {groupedPosts.today.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Upcoming</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {groupedPosts.upcoming.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Drafts</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {groupedPosts.draft.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Published</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
            {groupedPosts.published.length}
          </p>
        </Card>
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {groupedPosts.today.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase mb-3">
              Today ({groupedPosts.today.length})
            </h3>
            <div className="space-y-2">
              {groupedPosts.today.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        )}

        {groupedPosts.upcoming.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase mb-3">
              Upcoming ({groupedPosts.upcoming.length})
            </h3>
            <div className="space-y-2">
              {groupedPosts.upcoming.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        )}

        {socialPosts.length === 0 && (
          <Card className="p-12 text-center">
            <div className="text-6xl mb-4">📱</div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No posts scheduled
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Start scheduling social media posts to grow your audience
            </p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => setShowAIModal(true)} variant="outline">
                <span className="mr-2">🤖</span>
                AI Generate
              </Button>
              <Button onClick={() => setShowScheduleModal(true)}>Schedule Post</Button>
            </div>
          </Card>
        )}
      </div>

      {/* Schedule Post Modal */}
      {showScheduleModal && (
        <SchedulePostModal
          onClose={() => setShowScheduleModal(false)}
          defaultPlatform={selectedPlatform}
        />
      )}

      {/* AI Generate Modal */}
      {showAIModal && (
        <AIGenerateModal
          onClose={() => setShowAIModal(false)}
          defaultPlatform={selectedPlatform}
        />
      )}
    </div>
  )
}

function PostCard({ post }: { post: SocialPost }) {
  const platform = PLATFORMS.find((p) => p.value === post.platform)

  const statusColors = {
    draft: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    published: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    failed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  }

  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 flex-1">
          <div className={`w-10 h-10 rounded-lg ${platform?.color} flex items-center justify-center text-white text-xl`}>
            {platform?.icon}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <span
                className={`px-2 py-1 text-xs font-medium rounded ${statusColors[post.status]}`}
              >
                {post.status}
              </span>
              {post.aiGenerated && (
                <span className="px-2 py-1 text-xs font-medium rounded bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                  AI
                </span>
              )}
            </div>

            <p className="text-gray-900 dark:text-white mb-2">{post.content}</p>

            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              {post.scheduledDate && (
                <span>
                  {new Date(post.scheduledDate).toLocaleString()}
                </span>
              )}
              {post.hashtags.length > 0 && (
                <>
                  <span>•</span>
                  <span className="flex gap-1">
                    {post.hashtags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-primary">
                        #{tag}
                      </span>
                    ))}
                  </span>
                </>
              )}
              {post.performance && (
                <>
                  <span>•</span>
                  <span>
                    👁 {post.performance.impressions} |
                    ❤ {post.performance.engagements} |
                    🔗 {post.performance.clicks}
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

function SchedulePostModal({
  onClose,
  defaultPlatform,
}: {
  onClose: () => void
  defaultPlatform: Platform
}) {
  const activeProject = useProjectStore((s) => s.activeProject)
  const { addSocialPost } = useGrowthEngineStore()
  const [formData, setFormData] = useState({
    platform: defaultPlatform,
    content: '',
    hashtags: '',
    scheduledDate: '',
    scheduledTime: '',
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!activeProject) return

    const scheduledDateTime = formData.scheduledDate && formData.scheduledTime
      ? new Date(`${formData.scheduledDate}T${formData.scheduledTime}`)
      : null

    const newPost: SocialPost = {
      id: `post-${Date.now()}`,
      platform: formData.platform,
      content: formData.content,
      media: [],
      scheduledDate: scheduledDateTime,
      publishedDate: null,
      status: scheduledDateTime ? 'scheduled' : 'draft',
      hashtags: formData.hashtags.split(',').map((h) => h.trim().replace('#', '')).filter(Boolean),
      mentions: [],
      aiGenerated: false,
    }

    try {
      await saveSocialPost(activeProject.id, newPost)
      addSocialPost(newPost)
      onClose()
    } catch (error) {
      console.error('Failed to save post:', error)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-lg p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              Schedule Post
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
              Platform *
            </label>
            <select
              value={formData.platform}
              onChange={(e) => setFormData({ ...formData, platform: e.target.value as Platform })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              {PLATFORMS.map((platform) => (
                <option key={platform.value} value={platform.value}>
                  {platform.icon} {platform.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Content *
            </label>
            <textarea
              required
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={4}
              maxLength={formData.platform === 'twitter' ? 280 : 3000}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {formData.content.length} / {formData.platform === 'twitter' ? 280 : 3000}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Hashtags (comma-separated)
            </label>
            <input
              type="text"
              value={formData.hashtags}
              onChange={(e) => setFormData({ ...formData, hashtags: e.target.value })}
              placeholder="#startup, #marketing, #growth"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Date
              </label>
              <input
                type="date"
                value={formData.scheduledDate}
                onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Time
              </label>
              <input
                type="time"
                value={formData.scheduledTime}
                onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Schedule</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

function AIGenerateModal({
  onClose,
  defaultPlatform,
}: {
  onClose: () => void
  defaultPlatform: Platform
}) {
  const activeProject = useProjectStore((s) => s.activeProject)
  const [generating, setGenerating] = useState(false)
  const [generatedPost, setGeneratedPost] = useState('')
  const [formData, setFormData] = useState<{
    platform: Platform
    topic: string
    tone: 'professional' | 'casual' | 'friendly' | 'formal'
    includeHashtags: boolean
    includeEmojis: boolean
  }>({
    platform: defaultPlatform,
    topic: '',
    tone: 'professional',
    includeHashtags: true,
    includeEmojis: true,
  })

  async function handleGenerate() {
    if (!activeProject || !formData.topic) return

    setGenerating(true)
    try {
      const post = await generateSocialPost(activeProject.id, {
        platform: formData.platform,
        topic: formData.topic,
        tone: formData.tone,
        includeHashtags: formData.includeHashtags,
        includeEmojis: formData.includeEmojis,
      })
      setGeneratedPost(post)
    } catch (error) {
      console.error('Failed to generate post:', error)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            AI Generate Post
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Platform
            </label>
            <select
              value={formData.platform}
              onChange={(e) => setFormData({ ...formData, platform: e.target.value as Platform })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              {PLATFORMS.map((platform) => (
                <option key={platform.value} value={platform.value}>
                  {platform.icon} {platform.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Topic *
            </label>
            <input
              type="text"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              placeholder="e.g., product launch, feature update, industry news"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Tone
            </label>
            <select
              value={formData.tone}
              onChange={(e) => setFormData({ ...formData, tone: e.target.value as 'professional' | 'casual' | 'friendly' | 'formal' })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              <option value="professional">Professional</option>
              <option value="casual">Casual</option>
              <option value="friendly">Friendly</option>
              <option value="formal">Formal</option>
            </select>
          </div>

          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={formData.includeHashtags}
                onChange={(e) => setFormData({ ...formData, includeHashtags: e.target.checked })}
                className="rounded"
              />
              Include Hashtags
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={formData.includeEmojis}
                onChange={(e) => setFormData({ ...formData, includeEmojis: e.target.checked })}
                className="rounded"
              />
              Include Emojis
            </label>
          </div>

          {generatedPost ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Generated Post
              </label>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-gray-900 dark:text-white whitespace-pre-wrap">{generatedPost}</p>
              </div>
            </div>
          ) : (
            <Button
              onClick={handleGenerate}
              loading={generating}
              disabled={!formData.topic}
              className="w-full"
            >
              Generate Post
            </Button>
          )}

          {generatedPost && (
            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => setGeneratedPost('')}>
                Regenerate
              </Button>
              <Button onClick={onClose}>Use This Post</Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
