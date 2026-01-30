import { useState, useEffect } from 'react'
import { Button } from '@/shared/ui'
import { useOnboardingStore } from './store'
import type { OnboardingQuestion } from './types'

interface QuestionStepProps {
  question: OnboardingQuestion
}

export default function QuestionStep({ question }: QuestionStepProps) {
  const { answers, conditionalAnswers, setAnswer, setConditionalAnswer, nextStep, prevStep } =
    useOnboardingStore()

  const currentAnswer = answers[question.id] ?? (question.type === 'multi-select' ? [] : '')
  const [localValue, setLocalValue] = useState<string | string[]>(currentAnswer)
  const [condValue, setCondValue] = useState(
    conditionalAnswers[question.id]?.[question.conditionalField?.triggerOptionValue ?? ''] ?? ''
  )

  // Sync local value when question changes
  useEffect(() => {
    const ans = answers[question.id]
    setLocalValue(ans ?? (question.type === 'multi-select' ? [] : ''))
    setCondValue(
      conditionalAnswers[question.id]?.[question.conditionalField?.triggerOptionValue ?? ''] ?? ''
    )
  }, [question.id, answers, conditionalAnswers, question.type, question.conditionalField?.triggerOptionValue])

  const isEmpty = Array.isArray(localValue)
    ? localValue.length === 0
    : typeof localValue === 'string'
      ? localValue.trim() === ''
      : !localValue

  const canContinue = !question.required || !isEmpty

  function handleContinue() {
    setAnswer(question.id, localValue)
    if (question.conditionalField && condValue) {
      setConditionalAnswer(question.id, question.conditionalField.triggerOptionValue, condValue)
    }
    nextStep()
  }

  function handleBack() {
    // Save current before going back
    setAnswer(question.id, localValue)
    prevStep()
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey && canContinue && question.type !== 'textarea') {
      e.preventDefault()
      handleContinue()
    }
  }

  // Check if conditional field should show
  const showConditional =
    question.conditionalField &&
    ((typeof localValue === 'string' && localValue === question.conditionalField.triggerOptionValue) ||
      (Array.isArray(localValue) && localValue.includes(question.conditionalField.triggerOptionValue)))

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] w-full max-w-2xl mx-auto px-4">
      {/* Title with Back Icon */}
      <div className="text-center mb-8 w-full">
        <div className="flex items-center justify-center gap-4 mb-2">
          <button
            onClick={handleBack}
            className="text-gray-400 hover:text-white transition-colors"
            title="Previous question"
          >
            <i className="fas fa-arrow-left text-xl"></i>
          </button>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            {question.title}
          </h2>
        </div>
        {question.subtitle && (
          <p className="text-gray-400 text-sm sm:text-base">{question.subtitle}</p>
        )}
      </div>

      {/* Spark Tip */}
      {question.sparkTip && (
        <div className="w-full mb-6 flex items-start gap-3 bg-primary/10 border border-primary/20 rounded-xl p-4">
          <span className="text-lg shrink-0">✨</span>
          <p className="text-sm text-primary-light">{question.sparkTip}</p>
        </div>
      )}

      {/* Input Area */}
      <div className="w-full mb-8" onKeyDown={handleKeyDown}>
        {question.type === 'text' && (
          <input
            type="text"
            value={localValue as string}
            onChange={(e) => setLocalValue(e.target.value)}
            placeholder="Type your answer..."
            className="w-full bg-gray-800/50 border border-gray-800 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-lg"
            autoFocus
          />
        )}

        {question.type === 'textarea' && (
          <textarea
            value={localValue as string}
            onChange={(e) => setLocalValue(e.target.value)}
            placeholder="Type your answer..."
            rows={4}
            className="w-full bg-gray-800/50 border border-gray-800 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-lg resize-none"
            autoFocus
          />
        )}

        {question.type === 'single-select' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options.map((opt) => {
              const selected = localValue === opt.value
              return (
                <button
                  key={opt.value}
                  onClick={() => setLocalValue(opt.value)}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border text-left transition-all ${
                    selected
                      ? 'border-primary bg-primary/15 text-white ring-1 ring-primary'
                      : 'border-gray-800 bg-gray-800/50 text-gray-300 hover:border-gray-700 hover:bg-gray-800'
                  }`}
                >
                  {opt.emoji && <span className="text-xl">{opt.emoji}</span>}
                  <span className="font-medium">{opt.label}</span>
                </button>
              )
            })}
          </div>
        )}

        {question.type === 'multi-select' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options.map((opt) => {
              const selected = (localValue as string[]).includes(opt.value)
              return (
                <button
                  key={opt.value}
                  onClick={() => {
                    const arr = localValue as string[]
                    setLocalValue(
                      selected ? arr.filter((v) => v !== opt.value) : [...arr, opt.value]
                    )
                  }}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border text-left transition-all ${
                    selected
                      ? 'border-primary bg-primary/15 text-white ring-1 ring-primary'
                      : 'border-gray-800 bg-gray-800/50 text-gray-300 hover:border-gray-700 hover:bg-gray-800'
                  }`}
                >
                  <span className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${
                    selected ? 'border-primary bg-primary' : 'border-gray-700'
                  }`}>
                    {selected && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </span>
                  {opt.emoji && <span className="text-xl">{opt.emoji}</span>}
                  <span className="font-medium">{opt.label}</span>
                </button>
              )
            })}
          </div>
        )}

        {/* Conditional field */}
        {showConditional && question.conditionalField && (
          <div className="mt-4">
            <label className="block text-sm text-gray-400 mb-1.5">
              {question.conditionalField.field.label}
            </label>
            {question.conditionalField.field.type === 'textarea' ? (
              <textarea
                value={condValue}
                onChange={(e) => setCondValue(e.target.value)}
                placeholder={question.conditionalField.field.placeholder}
                rows={3}
                className="w-full bg-gray-800/50 border border-gray-800 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
              />
            ) : (
              <input
                type="text"
                value={condValue}
                onChange={(e) => setCondValue(e.target.value)}
                placeholder={question.conditionalField.field.placeholder}
                className="w-full bg-gray-800/50 border border-gray-800 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-center w-full">
        <Button onClick={handleContinue} disabled={!canContinue} size="lg">
          Continue
        </Button>
      </div>
    </div>
  )
}
