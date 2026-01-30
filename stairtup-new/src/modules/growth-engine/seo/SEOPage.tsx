import { useState } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { useGrowthEngineStore } from '../store'
import { saveKeyword, researchKeywords } from '../api'
import { Card, Button } from '@/shared/ui'
import type { SEOKeyword } from '../types'

const SEO_CHECKLIST = [
  { id: 'title', label: 'Title tags optimized', category: 'on-page' },
  { id: 'meta', label: 'Meta descriptions added', category: 'on-page' },
  { id: 'headers', label: 'Header structure (H1, H2, H3)', category: 'on-page' },
  { id: 'internal', label: 'Internal linking', category: 'on-page' },
  { id: 'images', label: 'Image alt text', category: 'on-page' },
  { id: 'urls', label: 'Clean URL structure', category: 'on-page' },
  { id: 'schema', label: 'Schema markup', category: 'technical' },
  { id: 'speed', label: 'Page speed optimization', category: 'technical' },
  { id: 'mobile', label: 'Mobile responsiveness', category: 'technical' },
  { id: 'sitemap', label: 'XML sitemap', category: 'technical' },
  { id: 'robots', label: 'Robots.txt', category: 'technical' },
  { id: 'vitals', label: 'Core Web Vitals', category: 'technical' },
]

export default function SEOPage() {
  const { seoKeywords } = useGrowthEngineStore()
  const [showResearchModal, setShowResearchModal] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set())

  const sortedKeywords = [...seoKeywords].sort((a, b) => b.priority - a.priority)

  const getPriorityStars = (priority: number) => '⭐'.repeat(priority)

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty < 30) return 'text-green-600'
    if (difficulty < 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">SEO Strategy</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Optimize content for search engines and track keyword rankings
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowResearchModal(true)}>
            <span className="mr-2">🤖</span>
            AI Keyword Research
          </Button>
          <Button onClick={() => setShowAddModal(true)} variant="outline">
            <span className="mr-2">+</span>
            Add Keyword
          </Button>
        </div>
      </div>

      {/* Target Keywords */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Target Keywords ({seoKeywords.length})
        </h3>

        {seoKeywords.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No keywords yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Start by researching keywords with AI or add them manually
            </p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => setShowResearchModal(true)}>
                <span className="mr-2">🤖</span>
                AI Research
              </Button>
              <Button onClick={() => setShowAddModal(true)} variant="outline">
                Add Manually
              </Button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                  <th className="pb-3 font-medium">Keyword</th>
                  <th className="pb-3 font-medium text-center">Volume</th>
                  <th className="pb-3 font-medium text-center">Difficulty</th>
                  <th className="pb-3 font-medium text-center">Priority</th>
                  <th className="pb-3 font-medium">Intent</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Target URL</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedKeywords.map((keyword) => (
                  <tr
                    key={keyword.id}
                    className="border-b border-gray-100 dark:border-gray-800 last:border-0"
                  >
                    <td className="py-3 font-medium text-gray-900 dark:text-white">
                      {keyword.keyword}
                    </td>
                    <td className="py-3 text-center text-gray-600 dark:text-gray-400">
                      {keyword.volume.toLocaleString()}
                    </td>
                    <td className="py-3 text-center">
                      <span className={`font-semibold ${getDifficultyColor(keyword.difficulty)}`}>
                        {keyword.difficulty}
                      </span>
                    </td>
                    <td className="py-3 text-center">{getPriorityStars(keyword.priority)}</td>
                    <td className="py-3 text-sm text-gray-600 dark:text-gray-400 capitalize">
                      {keyword.intent}
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-1 text-xs rounded ${
                          keyword.status === 'ranking'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : keyword.status === 'targeting'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                        }`}
                      >
                        {keyword.status}
                      </span>
                    </td>
                    <td className="py-3 text-sm text-gray-600 dark:text-gray-400 truncate max-w-xs">
                      {keyword.targetURL || '-'}
                    </td>
                    <td className="py-3 text-right">
                      <button className="text-primary hover:underline text-sm">Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* SEO Checklist */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          On-Page SEO Checklist
        </h3>

        <div className="space-y-3">
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              On-Page Optimization
            </h4>
            {SEO_CHECKLIST.filter((item) => item.category === 'on-page').map((item) => (
              <label
                key={item.id}
                className="flex items-center gap-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded px-2"
              >
                <input
                  type="checkbox"
                  checked={checkedItems.has(item.id)}
                  onChange={(e) => {
                    const newChecked = new Set(checkedItems)
                    if (e.target.checked) {
                      newChecked.add(item.id)
                    } else {
                      newChecked.delete(item.id)
                    }
                    setCheckedItems(newChecked)
                  }}
                  className="w-5 h-5 rounded"
                />
                <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
              </label>
            ))}
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 mt-4">
              Technical SEO
            </h4>
            {SEO_CHECKLIST.filter((item) => item.category === 'technical').map((item) => (
              <label
                key={item.id}
                className="flex items-center gap-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded px-2"
              >
                <input
                  type="checkbox"
                  checked={checkedItems.has(item.id)}
                  onChange={(e) => {
                    const newChecked = new Set(checkedItems)
                    if (e.target.checked) {
                      newChecked.add(item.id)
                    } else {
                      newChecked.delete(item.id)
                    }
                    setCheckedItems(newChecked)
                  }}
                  className="w-5 h-5 rounded"
                />
                <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {checkedItems.size} of {SEO_CHECKLIST.length} items completed
            </span>
            <Button variant="outline" size="sm">
              Run SEO Audit
            </Button>
          </div>
        </div>
      </Card>

      {/* AI Keyword Research Modal */}
      {showResearchModal && (
        <KeywordResearchModal onClose={() => setShowResearchModal(false)} />
      )}

      {/* Add Keyword Modal */}
      {showAddModal && <AddKeywordModal onClose={() => setShowAddModal(false)} />}
    </div>
  )
}

function KeywordResearchModal({ onClose }: { onClose: () => void }) {
  const activeProject = useProjectStore((s) => s.activeProject)
  const { addKeyword } = useGrowthEngineStore()
  const [researching, setResearching] = useState(false)
  const [results, setResults] = useState<SEOKeyword[]>([])
  const [formData, setFormData] = useState({
    topic: '',
    industry: '',
    count: 20,
  })

  async function handleResearch() {
    if (!activeProject || !formData.topic) return

    setResearching(true)
    try {
      const keywords = await researchKeywords(activeProject.id, {
        topic: formData.topic,
        industry: formData.industry,
        count: formData.count,
      })
      setResults(keywords)
    } catch (error) {
      console.error('Keyword research failed:', error)
    } finally {
      setResearching(false)
    }
  }

  async function handleAddKeyword(keyword: SEOKeyword) {
    if (!activeProject) return
    try {
      await saveKeyword(activeProject.id, keyword)
      addKeyword(keyword)
    } catch (error) {
      console.error('Failed to save keyword:', error)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            AI Keyword Research
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            ✕
          </button>
        </div>

        {results.length === 0 ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Topic *
              </label>
              <input
                type="text"
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                placeholder="e.g., startup marketing"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Industry
              </label>
              <input
                type="text"
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                placeholder="e.g., technology, SaaS"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Number of Keywords
              </label>
              <input
                type="number"
                value={formData.count}
                onChange={(e) => setFormData({ ...formData, count: parseInt(e.target.value) })}
                min={5}
                max={50}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>

            <Button
              onClick={handleResearch}
              loading={researching}
              disabled={!formData.topic}
              className="w-full"
            >
              Research Keywords
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Found {results.length} keywords
              </p>
              <Button variant="outline" onClick={() => setResults([])}>
                New Research
              </Button>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {results.map((keyword) => (
                <div
                  key={keyword.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {keyword.keyword}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mt-1">
                      <span>Vol: {keyword.volume.toLocaleString()}</span>
                      <span>•</span>
                      <span>Diff: {keyword.difficulty}</span>
                      <span>•</span>
                      <span className="capitalize">{keyword.intent}</span>
                    </div>
                  </div>
                  <Button size="sm" onClick={() => handleAddKeyword(keyword)}>
                    Add
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}

function AddKeywordModal({ onClose }: { onClose: () => void }) {
  const activeProject = useProjectStore((s) => s.activeProject)
  const { addKeyword } = useGrowthEngineStore()
  const [formData, setFormData] = useState<{
    keyword: string
    volume: number
    difficulty: number
    priority: number
    intent: 'informational' | 'navigational' | 'commercial' | 'transactional'
    targetURL: string
  }>({
    keyword: '',
    volume: 0,
    difficulty: 50,
    priority: 3,
    intent: 'informational',
    targetURL: '',
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!activeProject) return

    const newKeyword: SEOKeyword = {
      id: `kw-${Date.now()}`,
      ...formData,
      status: 'tracking',
    }

    try {
      await saveKeyword(activeProject.id, newKeyword)
      addKeyword(newKeyword)
      onClose()
    } catch (error) {
      console.error('Failed to add keyword:', error)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Add Keyword</h3>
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
              Keyword *
            </label>
            <input
              type="text"
              required
              value={formData.keyword}
              onChange={(e) => setFormData({ ...formData, keyword: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Monthly Volume
              </label>
              <input
                type="number"
                value={formData.volume}
                onChange={(e) => setFormData({ ...formData, volume: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Difficulty (0-100)
              </label>
              <input
                type="number"
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: parseInt(e.target.value) })}
                min={0}
                max={100}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Priority (1-5)
              </label>
              <input
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                min={1}
                max={5}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Intent
              </label>
              <select
                value={formData.intent}
                onChange={(e) =>
                  setFormData({ ...formData, intent: e.target.value as 'informational' | 'navigational' | 'commercial' | 'transactional' })
                }
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                <option value="informational">Informational</option>
                <option value="navigational">Navigational</option>
                <option value="commercial">Commercial</option>
                <option value="transactional">Transactional</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Target URL
            </label>
            <input
              type="url"
              value={formData.targetURL}
              onChange={(e) => setFormData({ ...formData, targetURL: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add Keyword</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
