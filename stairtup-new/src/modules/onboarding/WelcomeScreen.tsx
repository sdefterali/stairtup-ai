import { Button } from '@/shared/ui'
import { useOnboardingStore } from './store'

export default function WelcomeScreen() {
  const { setPhase, hasDraft } = useOnboardingStore()
  // Draft is already loaded by the parent OnboardingWizard, we just need to switch phase

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      {/* Spark avatar */}
      <div className="w-20 h-20 rounded-full bg-gradient-coral flex items-center justify-center mb-8 shadow-lg shadow-primary/25">
        <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
        </svg>
      </div>

      {/* Title */}
      <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3 text-center">
        Welcome to Stairtup
      </h1>
      <p className="text-gray-400 text-center max-w-md mb-10 text-base sm:text-lg">
        Let's get to know your startup idea. We'll ask you a few quick questions to personalize your journey.
      </p>

      {/* CTA */}
      <div className="flex flex-col items-center gap-3">
        <Button onClick={() => setPhase('questions')} size="lg" className="px-10">
          Let's Begin
        </Button>

        {hasDraft && (
          <button
            onClick={() => setPhase('questions')}
            className="text-sm text-primary hover:text-primary-light transition-colors"
          >
            Continue where you left off
          </button>
        )}
      </div>

      {/* Decorative dots */}
      <div className="mt-16 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-primary" />
        <div className="w-2 h-2 rounded-full bg-gray-800" />
        <div className="w-2 h-2 rounded-full bg-gray-800" />
      </div>
    </div>
  )
}
