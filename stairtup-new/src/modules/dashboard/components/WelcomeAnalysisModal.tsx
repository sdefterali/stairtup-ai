import { useState, useEffect } from 'react'
import { Modal, Button } from '@/shared/ui'
import { useProjectStore } from '@/core/store/projectStore'
import { getIdeaForgeData } from '@/modules/build/idea-forge/api'
import type { FastInsight } from '@/modules/onboarding/api'

export default function WelcomeAnalysisModal() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const [isOpen, setIsOpen] = useState(false)
  const [insight, setInsight] = useState<FastInsight | null>(null)

  useEffect(() => {
    if (!activeProject) return

    const storageKey = `welcome-modal-shown-${activeProject.id}`
    const hasShown = localStorage.getItem(storageKey)

    if (!hasShown) {
      // Wait 2 seconds for fast insight to complete
      setTimeout(async () => {
        const data = await getIdeaForgeData(activeProject.id)
        if (data?.fastInsight) {
          setInsight(data.fastInsight)
          setIsOpen(true)
        }
      }, 2000)
    }
  }, [activeProject])

  function handleClose() {
    if (activeProject) {
      localStorage.setItem(`welcome-modal-shown-${activeProject.id}`, 'true')
    }
    setIsOpen(false)
  }

  if (!insight) return null

  return (
    <Modal open={isOpen} onClose={handleClose} maxWidth="lg">
      {/* Celebration */}
      <div className="text-center mb-6">
        <div className="text-6xl mb-4 animate-bounce">🎉</div>
        <h2 className="text-2xl font-bold text-gray-100 mb-2">
          Your Idea Score: {insight.score}/100
        </h2>
        <p className="text-gray-400">
          Here's what our AI thinks about your startup
        </p>
      </div>

      {/* Quick observations */}
      <div className="space-y-3 mb-6">
        {insight.observations.map((obs, i) => (
          <div key={i} className="flex items-start gap-3 p-3 bg-gray-800/50 rounded-lg">
            <span className="text-2xl">{i === 0 ? '💪' : '💡'}</span>
            <p className="text-sm text-gray-300">{obs}</p>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="space-y-3">
        <Button onClick={handleClose} variant="primary" className="w-full">
          Start Building!
        </Button>
        <p className="text-xs text-center text-gray-500">
          Run a deep analysis in Idea Forge for detailed insights
        </p>
      </div>
    </Modal>
  )
}
