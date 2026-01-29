import { Card, Button } from '@/shared/ui'

interface Props {
  script: string
  onGenerate: () => void
  isGenerating: boolean
}

export default function InterviewKit({ script, onGenerate, isGenerating }: Props) {
  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Interview Script</h3>
        <Button variant="secondary" size="sm" onClick={onGenerate} loading={isGenerating}>
          {script ? 'Regenerate' : 'Generate Script'}
        </Button>
      </div>

      {script ? (
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap max-h-80 overflow-y-auto">
          {script}
        </div>
      ) : (
        <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6">
          Generate an AI-powered interview script based on your Core Profile.
        </p>
      )}
    </Card>
  )
}
