import { useGrowthEngineStore } from './store'
import { Card } from '@/shared/ui'

export default function GrowthOverview() {
  const { channels, contentCalendar, seoKeywords, socialPosts, analytics: _analytics, progress } =
    useGrowthEngineStore()

  const activeChannels = Object.values(channels).filter((c) => c.status === 'active')
  const publishedContent = contentCalendar.filter((c) => c.status === 'published')
  const rankingKeywords = seoKeywords.filter((k) => k.status === 'ranking')
  const scheduledPosts = socialPosts.filter((p) => p.status === 'scheduled')

  const stats = [
    {
      label: 'Active Channels',
      value: activeChannels.length,
      total: Object.keys(channels).length,
      icon: '🎯',
      color: 'coral',
    },
    {
      label: 'Published Content',
      value: publishedContent.length,
      total: contentCalendar.length,
      icon: '✍️',
      color: 'blue',
    },
    {
      label: 'Ranking Keywords',
      value: rankingKeywords.length,
      total: seoKeywords.length,
      icon: '🔍',
      color: 'green',
    },
    {
      label: 'Scheduled Posts',
      value: scheduledPosts.length,
      total: socialPosts.length,
      icon: '📱',
      color: 'purple',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                  {stat.total > 0 && (
                    <span className="text-base text-gray-400 ml-1">/ {stat.total}</span>
                  )}
                </p>
              </div>
              <div className="text-4xl">{stat.icon}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Progress Overview */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Module Progress
        </h3>
        <div className="space-y-4">
          <ProgressBar label="Overall" value={progress.overall} />
          <ProgressBar label="Channels Setup" value={progress.channelsSetup} />
          <ProgressBar label="Content Created" value={progress.contentCreated} />
          <ProgressBar label="SEO Optimized" value={progress.seoOptimized} />
          <ProgressBar label="Social Active" value={progress.socialActive} />
          <ProgressBar label="Analytics Connected" value={progress.analyticsConnected} />
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <ActionCard
          title="Add Channel"
          description="Set up a new customer acquisition channel"
          icon="🎯"
          link="/growth/channels"
        />
        <ActionCard
          title="Create Content"
          description="Plan and schedule new marketing content"
          icon="✍️"
          link="/growth/content/new"
        />
        <ActionCard
          title="Research Keywords"
          description="Find high-value SEO keywords with AI"
          icon="🔍"
          link="/growth/seo/keywords"
        />
        <ActionCard
          title="Schedule Post"
          description="Schedule social media posts across platforms"
          icon="📱"
          link="/growth/social/schedule"
        />
        <ActionCard
          title="View Analytics"
          description="Track marketing performance and ROI"
          icon="📈"
          link="/growth/analytics"
        />
        <ActionCard
          title="AI Insights"
          description="Get AI-powered growth recommendations"
          icon="🤖"
          link="/growth/insights"
        />
      </div>

      {/* Recent Activity */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Recent Activity
        </h3>
        {contentCalendar.length === 0 &&
        seoKeywords.length === 0 &&
        socialPosts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">No activity yet</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
              Start by setting up your first channel or creating content
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {[...contentCalendar, ...socialPosts]
              .sort(
                (a, b) =>
                  (b.publishedDate?.getTime() || 0) - (a.publishedDate?.getTime() || 0)
              )
              .slice(0, 5)
              .map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">
                      {'type' in item
                        ? item.type === 'blog'
                          ? '📝'
                          : '✍️'
                        : '📱'}
                    </span>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {'title' in item ? item.title : item.content.substring(0, 50)}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {item.status}
                      </p>
                    </div>
                  </div>
                  <button className="text-primary hover:underline text-sm">View</button>
                </div>
              ))}
          </div>
        )}
      </Card>
    </div>
  )
}

function ProgressBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>
        <span className="text-sm font-medium text-gray-900 dark:text-white">{value}%</span>
      </div>
      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-coral transition-all duration-300"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}

function ActionCard({
  title,
  description,
  icon,
  link,
}: {
  title: string
  description: string
  icon: string
  link: string
}) {
  return (
    <a
      href={link}
      className="block p-6 bg-white dark:bg-[var(--color-dark-card)] rounded-2xl border border-gray-200 dark:border-gray-800 hover:border-primary dark:hover:border-primary transition-colors"
    >
      <div className="flex items-start gap-4">
        <div className="text-3xl">{icon}</div>
        <div>
          <h4 className="font-semibold text-gray-900 dark:text-white">{title}</h4>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>
        </div>
      </div>
    </a>
  )
}
