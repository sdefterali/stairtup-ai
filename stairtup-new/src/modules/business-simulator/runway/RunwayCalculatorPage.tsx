import { useBusinessSimulatorStore } from '../store'

export default function RunwayCalculatorPage() {
  const { metrics } = useBusinessSimulatorStore()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const getRunwayStatus = (runway: number) => {
    if (runway >= 18) return { label: 'Healthy', color: 'green' }
    if (runway >= 12) return { label: 'Caution', color: 'yellow' }
    if (runway >= 6) return { label: 'Critical', color: 'orange' }
    return { label: 'Emergency', color: 'red' }
  }

  const status = getRunwayStatus(metrics.runway)
  const zeroCashDate = new Date()
  zeroCashDate.setMonth(zeroCashDate.getMonth() + Math.floor(metrics.runway))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          Runway Calculator
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Calculate how long your cash will last and plan for fundraising
        </p>
      </div>

      {/* Current Runway */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-8 border border-gray-200 dark:border-gray-800 text-center">
        <div className="mb-4">
          <div className={`text-6xl font-bold mb-2 ${status.color === 'green' ? 'text-green-600 dark:text-green-400' : status.color === 'yellow' ? 'text-yellow-600 dark:text-yellow-400' : status.color === 'orange' ? 'text-orange-600 dark:text-orange-400' : 'text-red-600 dark:text-red-400'}`}>
            {metrics.runway >= 999 ? '∞' : Math.floor(metrics.runway)}
          </div>
          <div className="text-lg text-gray-500 dark:text-gray-400">Months of Runway</div>
        </div>

        <div className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${status.color === 'green' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : status.color === 'yellow' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' : status.color === 'orange' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'}`}>
          {status.label}
        </div>

        {metrics.runway < 999 && (
          <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
            <i className="fas fa-calendar mr-2"></i>
            Zero cash date: {zeroCashDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </div>
        )}
      </div>

      {/* Calculation Breakdown */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Calculation Breakdown
        </h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl">
            <div>
              <div className="font-medium text-gray-900 dark:text-white">Cash Balance</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Current available cash</div>
            </div>
            <div className="text-xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(metrics.cashBalance)}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl">
            <div>
              <div className="font-medium text-gray-900 dark:text-white">Monthly Revenue</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Recurring + one-time</div>
            </div>
            <div className="text-xl font-bold text-green-600 dark:text-green-400">
              +{formatCurrency(metrics.mrr)}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl">
            <div>
              <div className="font-medium text-gray-900 dark:text-white">Monthly Burn Rate</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Total expenses</div>
            </div>
            <div className="text-xl font-bold text-red-600 dark:text-red-400">
              -{formatCurrency(metrics.burnRate)}
            </div>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-800 pt-4">
            <div className="flex items-center justify-between">
              <div className="font-semibold text-gray-900 dark:text-white">Runway Formula</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Cash Balance ÷ Burn Rate
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fundraising Scenarios */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Fundraising Scenarios
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Model how fundraising affects your runway
        </p>

        <div className="space-y-3">
          {[500000, 1000000, 2000000].map((amount) => {
            const newRunway = (metrics.cashBalance + amount) / metrics.burnRate

            return (
              <div
                key={amount}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl"
              >
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    Raise {formatCurrency(amount)}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    New runway: {Math.floor(newRunway)} months
                  </div>
                </div>
                <div className="text-sm font-medium text-green-600 dark:text-green-400">
                  +{Math.floor(newRunway - metrics.runway)} months
                </div>
              </div>
            )
          })}
        </div>

        <button className="w-full mt-4 px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors">
          <i className="fas fa-robot mr-2"></i>
          Get AI Fundraising Recommendation
        </button>
      </div>
    </div>
  )
}
