import { Card, ProgressRing } from '@/shared/ui'

interface Props {
  score: number
  interviewCount: number
}

export default function ValidationScore({ score, interviewCount }: Props) {
  return (
    <Card padding="lg" className="flex items-center gap-6">
      <ProgressRing
        value={score}
        size={100}
        strokeWidth={8}
        label="Validation"
      />
      <div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
          {score >= 80 ? 'Strong Validation' : score >= 50 ? 'Getting There' : 'Early Stage'}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {interviewCount} interview{interviewCount !== 1 ? 's' : ''} logged
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          Target: 5+ interviews for meaningful validation
        </p>
      </div>
    </Card>
  )
}
