import { useBusinessSimulatorStore } from '../store'

export default function ExpenseTrackerPage() {
  const { expenses } = useBusinessSimulatorStore()

  const activeExpenses = Object.values(expenses).filter((e) => e.isActive)
  const totalMonthly = activeExpenses.reduce((sum, e) => sum + e.monthlyAmount, 0)
  const fixedCosts = activeExpenses.filter((e) => e.isFixed).reduce((sum, e) => sum + e.monthlyAmount, 0)
  const variableCosts = totalMonthly - fixedCosts

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  // Group by category
  const byCategory = activeExpenses.reduce((acc, expense) => {
    if (!acc[expense.category]) acc[expense.category] = []
    acc[expense.category].push(expense)
    return acc
  }, {} as Record<string, typeof activeExpenses>)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Expense Tracker
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Track and categorize all business expenses
            </p>
          </div>
          <button className="px-4 py-2 bg-gradient-coral text-white rounded-lg hover:opacity-90 transition-opacity">
            <i className="fas fa-plus mr-2"></i>
            Add Expense
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {formatCurrency(totalMonthly)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Total Monthly</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(fixedCosts)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Fixed Costs</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(variableCosts)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Variable Costs</div>
          </div>
        </div>
      </div>

      {/* Expenses by Category */}
      {activeExpenses.length === 0 ? (
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-12 text-center border border-gray-200 dark:border-gray-800">
          <i className="fas fa-receipt text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            No expenses yet
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Add expenses to track your burn rate and optimize spending
          </p>
          <button className="px-4 py-2 bg-gradient-coral text-white rounded-lg hover:opacity-90 transition-opacity">
            <i className="fas fa-plus mr-2"></i>
            Add Expense
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(byCategory).map(([category, categoryExpenses]) => {
            const categoryTotal = categoryExpenses.reduce((sum, e) => sum + e.monthlyAmount, 0)

            return (
              <div
                key={category}
                className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
                    {category}
                  </h3>
                  <div className="text-lg font-bold text-red-600 dark:text-red-400">
                    {formatCurrency(categoryTotal)}
                  </div>
                </div>

                <div className="space-y-2">
                  {categoryExpenses.map((expense) => (
                    <div
                      key={expense.id}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-[#0f1117] rounded-xl"
                    >
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {expense.name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {expense.isFixed ? 'Fixed' : 'Variable'} • {expense.frequency}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {formatCurrency(expense.monthlyAmount)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">/month</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
