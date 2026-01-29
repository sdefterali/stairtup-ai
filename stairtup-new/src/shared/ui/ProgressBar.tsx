type ProgressBarVariant = 'primary' | 'success' | 'warning' | 'danger'
type ProgressBarSize = 'sm' | 'md' | 'lg'

interface ProgressBarProps {
  value: number
  max?: number
  variant?: ProgressBarVariant
  size?: ProgressBarSize
  showLabel?: boolean
  className?: string
}

const variantStyles: Record<ProgressBarVariant, string> = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
}

const sizeStyles: Record<ProgressBarSize, string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
}

export default function ProgressBar({
  value,
  max = 100,
  variant = 'primary',
  size = 'md',
  showLabel = false,
  className = '',
}: ProgressBarProps) {
  const percent = Math.min(Math.max((value / max) * 100, 0), 100)

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between mb-1">
          <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Progress</span>
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
            {Math.round(percent)}%
          </span>
        </div>
      )}
      <div className={`w-full rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden ${sizeStyles[size]}`}>
        <div
          className={`h-full rounded-full animate-progress-fill transition-all duration-500 ease-out ${variantStyles[variant]}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
