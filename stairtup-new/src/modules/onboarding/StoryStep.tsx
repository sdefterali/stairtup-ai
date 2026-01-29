import { useState } from 'react'
import { Button } from '@/shared/ui'
import { useOnboardingStore } from './store'

export default function StoryStep() {
  const { storyAnswer, setStoryAnswer, setStorySkipped, setPhase, answers } = useOnboardingStore()
  const [localValue, setLocalValue] = useState(storyAnswer)

  const startupName = (answers.name as string) || 'your startup'

  function handleContinue() {
    setStoryAnswer(localValue)
    setStorySkipped(false)
    setPhase('complete')
  }

  function handleSkip() {
    setStorySkipped(true)
    setPhase('complete')
  }

  function handleBack() {
    setStoryAnswer(localValue)
    setPhase('questions')
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] w-full max-w-2xl mx-auto px-4">
      {/* Spark avatar */}
      <div className="w-14 h-14 rounded-full bg-gradient-coral flex items-center justify-center mb-6 shadow-lg shadow-primary/25">
        <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
        </svg>
      </div>

      {/* Title */}
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
          One more thing...
        </h2>
        <p className="text-gray-400 text-sm sm:text-base">
          What inspired you to start {startupName}? Tell us your story.
        </p>
      </div>

      {/* Textarea */}
      <textarea
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder="I started thinking about this when..."
        rows={5}
        className="w-full bg-gray-800/50 border border-gray-800 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-lg resize-none mb-8"
        autoFocus
      />

      {/* Navigation */}
      <div className="flex items-center gap-4 w-full">
        <Button variant="ghost" onClick={handleBack} className="text-gray-400 hover:text-white">
          Back
        </Button>
        <div className="flex-1" />
        <button
          onClick={handleSkip}
          className="text-sm text-gray-500 hover:text-gray-300 transition-colors mr-2"
        >
          Skip
        </button>
        <Button
          onClick={handleContinue}
          disabled={!localValue.trim()}
          size="lg"
        >
          Continue
        </Button>
      </div>
    </div>
  )
}
