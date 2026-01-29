import { useBusinessSimulatorStore } from '../store'

export default function ScenariosPlanningPage() {
  const { scenarios } = useBusinessSimulatorStore()

  const scenarioList = Object.values(scenarios)

  const getScenarioColor = (type: string) => {
    switch (type) {
      case 'best':
        return 'green'
      case 'worst':
        return 'red'
      case 'realistic':
        return 'blue'
      default:
        return 'gray'
    }
  }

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
              Scenario Planning
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Model best, worst, and realistic case futures
            </p>
          </div>
          <button className="px-4 py-2 bg-gradient-coral text-white rounded-lg hover:opacity-90 transition-opacity">
            <i className="fas fa-plus mr-2"></i>
            Create Scenario
          </button>
        </div>
      </div>

      {/* Quick Scenarios */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {['best', 'realistic', 'worst'].map((type) => (
          <button
            key={type}
            className={`p-6 bg-white dark:bg-[#1a1d2e] rounded-2xl border-2 hover:border-coral-500 dark:hover:border-coral-500 transition-colors text-left ${getScenarioColor(type) === 'green' ? 'border-green-200 dark:border-green-800' : getScenarioColor(type) === 'blue' ? 'border-blue-200 dark:border-blue-800' : 'border-red-200 dark:border-red-800'}`}
          >
            <div className={`text-sm font-medium mb-2 capitalize ${getScenarioColor(type) === 'green' ? 'text-green-600 dark:text-green-400' : getScenarioColor(type) === 'blue' ? 'text-blue-600 dark:text-blue-400' : 'text-red-600 dark:text-red-400'}`}>
              {type} Case
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              <i className="fas fa-robot"></i>
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Generate AI-powered {type} case scenario
            </div>
          </button>
        ))}
      </div>

      {/* Saved Scenarios */}
      {scenarioList.length === 0 ? (
        <div className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-12 text-center border border-gray-200 dark:border-gray-800">
          <i className="fas fa-flask text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            No scenarios yet
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Create scenarios to model different futures and plan accordingly
          </p>
          <button className="px-4 py-2 bg-gradient-coral text-white rounded-lg hover:opacity-90 transition-opacity">
            <i className="fas fa-robot mr-2"></i>
            Generate Scenarios
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {scenarioList.map((scenario) => {
            const color = getScenarioColor(scenario.type)

            return (
              <div
                key={scenario.id}
                className="bg-white dark:bg-[#1a1d2e] rounded-2xl p-6 border border-gray-200 dark:border-gray-800 hover:border-coral-500 dark:hover:border-coral-500 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {scenario.name}
                      </h4>
                      <span className={`px-2 py-0.5 rounded text-xs capitalize ${color === 'green' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : color === 'blue' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' : color === 'red' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>
                        {scenario.type}
                      </span>
                    </div>
                    {scenario.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        {scenario.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      Final MRR
                    </div>
                    <div className="text-lg font-bold text-gray-900 dark:text-white">
                      {formatCurrency(scenario.finalMRR)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      Final Runway
                    </div>
                    <div className="text-lg font-bold text-gray-900 dark:text-white">
                      {Math.floor(scenario.finalRunway)} mo
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      Revenue Growth
                    </div>
                    <div className="text-lg font-bold text-green-600 dark:text-green-400">
                      {scenario.revenueGrowthRate}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      Break-even
                    </div>
                    <div className="text-lg font-bold text-gray-900 dark:text-white">
                      {scenario.breakEvenMonth ? `Month ${scenario.breakEvenMonth}` : 'N/A'}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
