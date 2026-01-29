import { Card } from '@/shared/ui'

export default function PersonaPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
        Spark Persona
      </h1>

      <Card padding="lg">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-3xl">
            ✨
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Spark</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">AI Startup Mentor</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Personality</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Encouraging but honest. Concise and action-oriented. Challenges assumptions constructively.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Capabilities</h3>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Answer startup questions with project context</li>
              <li>• Suggest next steps based on your progress</li>
              <li>• Analyze and improve module outputs</li>
              <li>• Provide industry insights</li>
              <li>• Challenge assumptions constructively</li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Context Awareness</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Spark automatically knows your project name, stage, progress, and current module data.
              No need to repeat yourself — just ask.
            </p>
          </div>
        </div>
      </Card>

      <Card padding="md" className="bg-primary/5 border-primary/20">
        <p className="text-xs text-gray-600 dark:text-gray-400">
          <span className="font-medium">Note:</span> Spark's personality and system prompt can be customized by SuperAdmins in the AI Brains configuration panel.
        </p>
      </Card>
    </div>
  )
}
