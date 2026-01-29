import { useBusinessSimulatorStore } from '../store'

export default function BreakEvenPage() {
  const { metrics } = useBusinessSimulatorStore()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const getLtvCacHealth = (ratio: number) => {
    if (ratio >= 3) return { label: 'Excellent', color: 'green' }
    if (ratio >= 2) return { label: 'Good', color: 'yellow' }
    if (ratio >= 1) return { label: 'Fair', color: 'orange' }
    return { label: 'Poor', color: 'red' }
  }

  const health = getLtvCacHealth(metrics.ltvCacRatio)
  const paybackPeriod = metrics.cac > 0 && metrics.mrr > 0 ? metrics.cac / (metrics.mrr / metrics.customerCount) : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          Analytics & Break-Even
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Understand unit economics and path to profitability
        </p>
      </div>

      {/* LTV:CAC Ratio */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-8 border border-gray-200 dark:border-gray-800 text-center">
        <div className="mb-4">
          <div className={`text-6xl font-bold mb-2 ${health.color === 'green' ? 'text-green-600 dark:text-green-400' : health.color === 'yellow' ? 'text-yellow-600 dark:text-yellow-400' : health.color === 'orange' ? 'text-orange-600 dark:text-orange-400' : 'text-red-600 dark:text-red-400'}`}>
            {metrics.ltvCacRatio.toFixed(1)}:1
          </div>
          <div className="text-lg text-gray-500 dark:text-gray-400">LTV:CAC Ratio</div>
        </div>

        <div className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${health.color === 'green' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : health.color === 'yellow' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' : health.color === 'orange' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'}`}>
          {health.label}
        </div>

        <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
          Target: 3:1 or higher for sustainable growth
        </div>
      </div>

      {/* Unit Economics */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Unit Economics
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* CAC */}
          <div className="p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Customer Acquisition Cost (CAC)
              </div>
              <i className="fas fa-user-plus text-yellow-500"></i>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(metrics.cac)}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              Cost to acquire one customer
            </div>
          </div>

          {/* LTV */}
          <div className="p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Lifetime Value (LTV)
              </div>
              <i className="fas fa-gem text-green-500"></i>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(metrics.ltv)}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              Average revenue per customer
            </div>
          </div>

          {/* Payback Period */}
          <div className="p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                CAC Payback Period
              </div>
              <i className="fas fa-clock text-blue-500"></i>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {paybackPeriod > 0 ? Math.floor(paybackPeriod) : 'N/A'}
              {paybackPeriod > 0 && ' mo'}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              {paybackPeriod <= 12 ? 'Good (<12 months)' : paybackPeriod > 0 ? 'Needs improvement' : 'Add revenue data'}
            </div>
          </div>

          {/* Gross Margin */}
          <div className="p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Gross Margin
              </div>
              <i className="fas fa-percent text-purple-500"></i>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {metrics.grossMargin.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              {metrics.grossMargin >= 70 ? 'Excellent (70%+)' : metrics.grossMargin >= 50 ? 'Good' : 'Needs improvement'}
            </div>
          </div>
        </div>
      </div>

      {/* Break-Even Analysis */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Break-Even Analysis
        </h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl">
            <div>
              <div className="font-medium text-gray-900 dark:text-white">
                Current Monthly Revenue
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Total MRR + one-time revenue
              </div>
            </div>
            <div className="text-xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(metrics.mrr)}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl">
            <div>
              <div className="font-medium text-gray-900 dark:text-white">
                Current Monthly Expenses
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Fixed + variable costs
              </div>
            </div>
            <div className="text-xl font-bold text-red-600 dark:text-red-400">
              {formatCurrency(metrics.burnRate + metrics.mrr)}
            </div>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-800 pt-4">
            <div className="flex items-center justify-between p-4 bg-gradient-coral text-white rounded-xl">
              <div>
                <div className="font-semibold">
                  Monthly Revenue Needed to Break Even
                </div>
                <div className="text-sm opacity-80">
                  Revenue = Expenses (zero burn)
                </div>
              </div>
              <div className="text-2xl font-bold">
                {formatCurrency(metrics.burnRate + metrics.mrr)}
              </div>
            </div>
          </div>

          {metrics.mrr > 0 && (
            <div className="text-center text-sm text-gray-600 dark:text-gray-400">
              {metrics.burnRate > 0 ? (
                <>
                  You need <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(metrics.burnRate)}</span> more monthly revenue to break even
                </>
              ) : (
                <span className="text-green-600 dark:text-green-400 font-medium">
                  🎉 Congratulations! You're profitable!
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* AI Insights */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <button className="w-full px-4 py-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors">
          <i className="fas fa-robot mr-2"></i>
          Analyze Unit Economics with AI
        </button>
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
          Get AI-powered recommendations to improve CAC, LTV, and reach break-even faster
        </p>
      </div>
    </div>
  )
}
