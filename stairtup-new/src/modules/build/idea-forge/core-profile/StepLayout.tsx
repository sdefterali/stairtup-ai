import { type ReactNode } from 'react'
import { Button } from '@/shared/ui'

interface Props {
  stepNumber: number
  totalSteps: number
  title: string
  description: string
  sparkTip: string
  children: ReactNode
  onNext: () => void
  onBack?: () => void
  canProceed: boolean
  nextLabel?: string
}

export default function StepLayout({
  stepNumber,
  totalSteps,
  title,
  description,
  sparkTip,
  children,
  onNext,
  onBack,
  canProceed,
  nextLabel = 'Continue',
}: Props) {
  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress */}
      <div className="flex items-center gap-2 mb-6">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < stepNumber ? 'bg-primary' : i === stepNumber ? 'bg-primary/50' : 'bg-gray-200 dark:bg-gray-800'
            }`}
          />
        ))}
      </div>

      {/* Step header */}
      <div className="mb-6">
        <p className="text-xs text-primary font-medium mb-1">
          Step {stepNumber + 1} of {totalSteps}
        </p>
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{title}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{description}</p>
      </div>

      {/* Spark tip */}
      <div className="mb-6 flex items-start gap-2 p-3 rounded-lg bg-primary/5 border border-primary/10">
        <span className="text-base flex-shrink-0">✨</span>
        <p className="text-xs text-gray-600 dark:text-gray-400">{sparkTip}</p>
      </div>

      {/* Content */}
      <div className="mb-8">{children}</div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        {onBack ? (
          <Button variant="ghost" onClick={onBack}>
            Back
          </Button>
        ) : (
          <div />
        )}
        <Button onClick={onNext} disabled={!canProceed}>
          {nextLabel}
        </Button>
      </div>
    </div>
  )
}
