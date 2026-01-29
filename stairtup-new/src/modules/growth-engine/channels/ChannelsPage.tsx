import { useState } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { useGrowthEngineStore } from '../store'
import { saveChannel } from '../api'
import { Card, Button } from '@/shared/ui'
import type { Channel, ChannelType } from '../types'

const CHANNEL_TEMPLATES: Record<
  ChannelType,
  { name: string; icon: string; defaultScores: Channel['scores'] }
> = {
  organic_search: {
    name: 'Organic Search (SEO)',
    icon: '🔍',
    defaultScores: { impact: 8, effort: 7, scalability: 9, difficulty: 6, competition: 7 },
  },
  paid_search: {
    name: 'Paid Search (SEM/PPC)',
    icon: '💰',
    defaultScores: { impact: 7, effort: 5, scalability: 8, difficulty: 5, competition: 8 },
  },
  social_organic: {
    name: 'Social Media (Organic)',
    icon: '📱',
    defaultScores: { impact: 6, effort: 6, scalability: 7, difficulty: 4, competition: 9 },
  },
  social_paid: {
    name: 'Social Media (Paid Ads)',
    icon: '📊',
    defaultScores: { impact: 7, effort: 4, scalability: 8, difficulty: 4, competition: 8 },
  },
  content_marketing: {
    name: 'Content Marketing',
    icon: '✍️',
    defaultScores: { impact: 8, effort: 7, scalability: 9, difficulty: 6, competition: 7 },
  },
  email_marketing: {
    name: 'Email Marketing',
    icon: '📧',
    defaultScores: { impact: 7, effort: 5, scalability: 8, difficulty: 3, competition: 5 },
  },
  referral: {
    name: 'Referral Programs',
    icon: '🎁',
    defaultScores: { impact: 8, effort: 6, scalability: 9, difficulty: 5, competition: 4 },
  },
  partnerships: {
    name: 'Partnerships',
    icon: '🤝',
    defaultScores: { impact: 7, effort: 8, scalability: 6, difficulty: 7, competition: 5 },
  },
  pr_media: {
    name: 'PR & Media',
    icon: '📰',
    defaultScores: { impact: 6, effort: 8, scalability: 5, difficulty: 8, competition: 7 },
  },
  events: {
    name: 'Events & Conferences',
    icon: '🎤',
    defaultScores: { impact: 5, effort: 9, scalability: 4, difficulty: 6, competition: 6 },
  },
  direct_sales: {
    name: 'Direct Sales',
    icon: '💼',
    defaultScores: { impact: 6, effort: 9, scalability: 3, difficulty: 7, competition: 6 },
  },
}

export default function ChannelsPage() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const { channels, addChannel } = useGrowthEngineStore()
  const [showAddModal, setShowAddModal] = useState(false)

  const channelList = Object.values(channels)

  async function handleAddChannel(type: ChannelType) {
    if (!activeProject) return

    const template = CHANNEL_TEMPLATES[type]
    const newChannel: Channel = {
      id: `channel-${Date.now()}`,
      name: template.name,
      type,
      status: 'planned',
      priority: 1,
      metrics: {
        cpa: 0,
        ltv: 0,
        roi: 0,
        conversions: 0,
        spend: 0,
      },
      scores: template.defaultScores,
      notes: '',
    }

    try {
      await saveChannel(activeProject.id, newChannel)
      addChannel(newChannel)
      setShowAddModal(false)
    } catch (error) {
      console.error('Failed to add channel:', error)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Customer Acquisition Channels
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Identify and prioritize channels for reaching your target customers
          </p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <span className="mr-2">+</span>
          Add Channel
        </Button>
      </div>

      {/* Impact vs Effort Matrix */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Impact vs Effort Matrix
        </h3>
        <div className="relative h-96 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
          {/* Grid Lines */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-px h-full bg-gray-300 dark:bg-gray-700" />
            <div className="absolute w-full h-px bg-gray-300 dark:bg-gray-700" />
          </div>

          {/* Labels */}
          <div className="absolute top-2 left-4 text-xs font-medium text-gray-500 dark:text-gray-400">
            High Impact
          </div>
          <div className="absolute bottom-2 left-4 text-xs font-medium text-gray-500 dark:text-gray-400">
            Low Impact
          </div>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs font-medium text-gray-500 dark:text-gray-400">
            Low Effort → High Effort
          </div>

          {/* Channels */}
          {channelList.map((channel) => {
            const x = (channel.scores.effort / 10) * 100
            const y = ((10 - channel.scores.impact) / 10) * 100

            return (
              <div
                key={channel.id}
                className="absolute px-3 py-2 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 cursor-pointer hover:shadow-lg transition-shadow"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <span className="text-lg">{CHANNEL_TEMPLATES[channel.type].icon}</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {channel.name}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Channel List */}
      <div className="space-y-4">
        {channelList.map((channel) => (
          <ChannelCard key={channel.id} channel={channel} />
        ))}

        {channelList.length === 0 && (
          <Card className="p-12 text-center">
            <div className="text-6xl mb-4">🎯</div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No channels yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Add your first customer acquisition channel to get started
            </p>
            <Button onClick={() => setShowAddModal(true)}>Add Channel</Button>
          </Card>
        )}
      </div>

      {/* Add Channel Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Add Channel
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
              {Object.entries(CHANNEL_TEMPLATES).map(([type, template]) => (
                <button
                  key={type}
                  onClick={() => handleAddChannel(type as ChannelType)}
                  className="p-4 text-left bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{template.icon}</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {template.name}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}

function ChannelCard({ channel }: { channel: Channel }) {
  const template = CHANNEL_TEMPLATES[channel.type]

  const statusColors = {
    active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    planned: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    paused: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    archived: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  }

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4 flex-1">
          <div className="text-4xl">{template.icon}</div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {channel.name}
              </h3>
              <span
                className={`px-2 py-1 text-xs font-medium rounded ${statusColors[channel.status]}`}
              >
                {channel.status}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-4">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">CPA</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  ${channel.metrics.cpa}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">LTV</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  ${channel.metrics.ltv}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">ROI</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {channel.metrics.roi}x
                </p>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2 mt-4">
              <ScoreBadge label="Impact" value={channel.scores.impact} />
              <ScoreBadge label="Effort" value={channel.scores.effort} />
              <ScoreBadge label="Scale" value={channel.scores.scalability} />
              <ScoreBadge label="Difficulty" value={channel.scores.difficulty} />
              <ScoreBadge label="Competition" value={channel.scores.competition} />
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button className="px-3 py-1 text-sm text-primary hover:underline">Edit</button>
          <button className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            {channel.status === 'active' ? 'Pause' : 'Activate'}
          </button>
        </div>
      </div>
    </Card>
  )
}

function ScoreBadge({ label, value }: { label: string; value: number }) {
  const color = value >= 7 ? 'text-green-600' : value >= 4 ? 'text-yellow-600' : 'text-red-600'

  return (
    <div className="text-center">
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p className={`text-sm font-semibold ${color}`}>{value}/10</p>
    </div>
  )
}
