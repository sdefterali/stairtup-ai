import { Switch } from '@headlessui/react'

interface ToggleProps {
  enabled: boolean
  onChange: (enabled: boolean) => void
  label?: string
  disabled?: boolean
}

export default function Toggle({ enabled, onChange, label, disabled = false }: ToggleProps) {
  return (
    <Switch.Group>
      <div className="flex items-center gap-3">
        <Switch
          checked={enabled}
          onChange={onChange}
          disabled={disabled}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed ${enabled ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'}`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transform transition duration-200 ease-in-out ${enabled ? 'translate-x-5' : 'translate-x-0'}`}
          />
        </Switch>
        {label && (
          <Switch.Label className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
            {label}
          </Switch.Label>
        )}
      </div>
    </Switch.Group>
  )
}
