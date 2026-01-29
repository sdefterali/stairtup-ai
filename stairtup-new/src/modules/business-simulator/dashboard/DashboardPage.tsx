import { useBusinessSimulatorStore } from '../store'

export default function DashboardPage() {
  const { metrics, revenueStreams, expenses } = useBusinessSimulatorStore()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num)
  }

  const getRunwayColor = (runway: number) => {
    if (runway >= 18) return 'text-green-600 dark:text-green-400'
    if (runway >= 12) return 'text-yellow-600 dark:text-yellow-400'
    return 'text-red-600 dark:text-red-400'
  }

  const getLtvCacColor = (ratio: number) => {
    if (ratio >= 3) return 'text-green-600 dark:text-green-400'
    if (ratio >= 2) return 'text-yellow-600 dark:text-yellow-400'
    return 'text-red-600 dark:text-red-400'
  }

  const activeRevenue = Object.values(revenueStreams).filter((s) => s.isActive)
  const activeExpenses = Object.values(expenses).filter((e) => e.isActive)

  return (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* MRR */}
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-500 dark:text-gray-400">MRR</div>
            <i className="fas fa-dollar-sign text-green-500"></i>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(metrics.mrr)}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            ARR: {formatCurrency(metrics.arr)}
          </div>
        </div>

        {/* Burn Rate */}
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-500 dark:text-gray-400">Burn Rate</div>
            <i className="fas fa-fire text-orange-500"></i>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(metrics.burnRate)}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">per month</div>
        </div>

        {/* Runway */}
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-500 dark:text-gray-400">Runway</div>
            <i className="fas fa-plane-departure text-blue-500"></i>
          </div>
          <div className={`text-2xl font-bold ${getRunwayColor(metrics.runway)}`}>
            {metrics.runway >= 999 ? '∞' : Math.floor(metrics.runway)} mo
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {metrics.runway >= 18 ? 'Healthy' : metrics.runway >= 12 ? 'Caution' : 'Critical'}
          </div>
        </div>

        {/* Cash Balance */}
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-500 dark:text-gray-400">Cash Balance</div>
            <i className="fas fa-wallet text-purple-500"></i>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(metrics.cashBalance)}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Available now</div>
        </div>
      </div>

      {/* Unit Economics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Customers */}
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-500 dark:text-gray-400">Customers</div>
            <i className="fas fa-users text-blue-500"></i>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {formatNumber(metrics.customerCount)}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Active</div>
        </div>

        {/* Churn Rate */}
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-500 dark:text-gray-400">Churn Rate</div>
            <i className="fas fa-chart-line-down text-red-500"></i>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {metrics.churnRate.toFixed(1)}%
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Monthly</div>
        </div>

        {/* CAC */}
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-500 dark:text-gray-400">CAC</div>
            <i className="fas fa-user-plus text-yellow-500"></i>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(metrics.cac)}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Per customer
          </div>
        </div>

        {/* LTV */}
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm text-gray-500 dark:text-gray-400">LTV</div>
            <i className="fas fa-gem text-green-500"></i>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(metrics.ltv)}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Ratio: <span className={getLtvCacColor(metrics.ltvCacRatio)}>
              {metrics.ltvCacRatio.toFixed(1)}:1
            </span>
          </div>
        </div>
      </div>

      {/* Revenue & Expenses Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Streams */}
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            <i className="fas fa-dollar-sign mr-2 text-green-500"></i>
            Revenue Streams ({activeRevenue.length})
          </h3>
          {activeRevenue.length === 0 ? (
            <div className="text-center py-8 text-gray-400 dark:text-gray-600">
              <i className="fas fa-inbox text-3xl mb-2"></i>
              <p className="text-sm">No revenue streams yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeRevenue.slice(0, 5).map((stream) => (
                <div
                  key={stream.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#0f1117] rounded-xl"
                >
                  <div className="flex-1">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {stream.name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                      {stream.type}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-green-600 dark:text-green-400">
                      {formatCurrency(stream.monthlyRevenue)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">per month</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expenses */}
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            <i className="fas fa-receipt mr-2 text-red-500"></i>
            Expenses ({activeExpenses.length})
          </h3>
          {activeExpenses.length === 0 ? (
            <div className="text-center py-8 text-gray-400 dark:text-gray-600">
              <i className="fas fa-inbox text-3xl mb-2"></i>
              <p className="text-sm">No expenses yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeExpenses.slice(0, 5).map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#0f1117] rounded-xl"
                >
                  <div className="flex-1">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {expense.name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                      {expense.category} • {expense.isFixed ? 'Fixed' : 'Variable'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-red-600 dark:text-red-400">
                      {formatCurrency(expense.monthlyAmount)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">per month</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl hover:bg-gray-100 dark:hover:bg-[#1a1d2e] transition-colors text-center">
            <i className="fas fa-plus text-2xl text-green-500 mb-2"></i>
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              Add Revenue
            </div>
          </button>
          <button className="p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl hover:bg-gray-100 dark:hover:bg-[#1a1d2e] transition-colors text-center">
            <i className="fas fa-plus text-2xl text-red-500 mb-2"></i>
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              Add Expense
            </div>
          </button>
          <button className="p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl hover:bg-gray-100 dark:hover:bg-[#1a1d2e] transition-colors text-center">
            <i className="fas fa-flask text-2xl text-purple-500 mb-2"></i>
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              Run Scenario
            </div>
          </button>
          <button className="p-4 bg-gray-50 dark:bg-[#0f1117] rounded-xl hover:bg-gray-100 dark:hover:bg-[#1a1d2e] transition-colors text-center">
            <i className="fas fa-robot text-2xl text-blue-500 mb-2"></i>
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              AI Insights
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
