import { useBusinessSimulatorStore } from '../store'

export default function RevenueModelPage() {
  const { revenueStreams } = useBusinessSimulatorStore()

  const activeStreams = Object.values(revenueStreams).filter((s) => s.isActive)
  const totalMRR = activeStreams.reduce((sum, s) => sum + s.monthlyRevenue, 0)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Revenue Model
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Define and track your revenue streams
            </p>
          </div>
          <button className="px-4 py-2 bg-gradient-coral text-white rounded-lg hover:opacity-90 transition-opacity">
            <i className="fas fa-plus mr-2"></i>
            Add Revenue Stream
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {activeStreams.length}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Active Streams</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(totalMRR)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Total MRR</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(totalMRR * 12)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Projected ARR</div>
          </div>
        </div>
      </div>

      {/* Revenue Streams List */}
      {activeStreams.length === 0 ? (
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-12 text-center border border-gray-200 dark:border-gray-800">
          <i className="fas fa-dollar-sign text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            No revenue streams yet
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Add your first revenue stream to start modeling your financial future
          </p>
          <button className="px-4 py-2 bg-gradient-coral text-white rounded-lg hover:opacity-90 transition-opacity">
            <i className="fas fa-plus mr-2"></i>
            Add Revenue Stream
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {activeStreams.map((stream) => (
            <div
              key={stream.id}
              className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:border-coral-500 dark:hover:border-coral-500 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {stream.name}
                    </h4>
                    <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded text-xs capitalize">
                      {stream.type}
                    </span>
                  </div>
                  {stream.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {stream.description}
                    </p>
                  )}
                  <div className="flex items-center gap-6 text-sm">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Growth: </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {stream.growthRate}% /mo
                      </span>
                    </div>
                    {stream.subscribers && (
                      <div>
                        <span className="text-gray-500 dark:text-gray-400">Subscribers: </span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {stream.subscribers}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-right ml-6">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {formatCurrency(stream.monthlyRevenue)}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">per month</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
