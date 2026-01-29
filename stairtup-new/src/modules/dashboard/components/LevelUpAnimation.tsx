import { useEffect, useState, useRef } from 'react'
import { useProgressStore } from '@/core/store/progressStore'
import { useProjectStore } from '@/core/store/projectStore'
import { getDocument } from '@/core/firebase/firestore'
import { getLevelForXP } from '@/modules/progress/levelSystem'

interface RewardsData {
  totalXP: number
  level: number
  levelName: string
}

export default function LevelUpAnimation() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const { setProgress } = useProgressStore()
  const [xpGain, setXPGain] = useState(0)
  const [showXP, setShowXP] = useState(false)
  const [showCounter, setShowCounter] = useState(false)
  const [counterValue, setCounterValue] = useState(0)
  const [levelUp, setLevelUp] = useState(false)
  const [newLevel, setNewLevel] = useState(0)
  const [newLevelName, setNewLevelName] = useState('')
  const previousXP = useRef<number | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const counterInterval = useRef<NodeJS.Timeout | null>(null)

  // Check if we've shown the level-up for this project's current level
  const getStorageKey = (projectId: string, level: number) =>
    `levelup-shown-${projectId}-${level}`

  const hasShownLevelUp = (projectId: string, level: number) => {
    return localStorage.getItem(getStorageKey(projectId, level)) === 'true'
  }

  const markLevelUpShown = (projectId: string, level: number) => {
    localStorage.setItem(getStorageKey(projectId, level), 'true')
  }

  const closeLevelUp = () => {
    if (activeProject) {
      markLevelUpShown(activeProject.id, newLevel)
    }
    setLevelUp(false)
  }

  const startCounterAnimation = (targetXP: number, onComplete: () => void) => {
    setShowCounter(true)
    setCounterValue(0)

    const duration = 2000 // 2 seconds
    const steps = 100
    const increment = targetXP / steps
    const stepDuration = duration / steps

    let currentStep = 0

    if (counterInterval.current) {
      clearInterval(counterInterval.current)
    }

    counterInterval.current = setInterval(() => {
      currentStep++
      if (currentStep >= steps) {
        setCounterValue(targetXP)
        setShowCounter(false)
        clearInterval(counterInterval.current!)
        counterInterval.current = null
        onComplete()
      } else {
        setCounterValue(Math.round(currentStep * increment))
      }
    }, stepDuration)
  }

  useEffect(() => {
    if (!activeProject) {
      console.log('[LevelUpAnimation] No active project!')
      return
    }

    console.log('[LevelUpAnimation] Active project:', activeProject)

    // Set up real-time listener for rewards changes
    const checkForChanges = async () => {
      try {
        console.log('[LevelUpAnimation] Checking for XP changes, project ID:', activeProject.id)
        const projectDoc = await getDocument('projects', activeProject.id)
        console.log('[LevelUpAnimation] Project doc:', projectDoc)
        const rewardsData = (projectDoc as any)?.rewards
        console.log('[LevelUpAnimation] Rewards data:', rewardsData)
        if (!rewardsData) return

        const rewards = rewardsData as RewardsData
        const currentXP = rewards.totalXP || 0

        // First time loading - show animation if user just earned XP
        if (previousXP.current === null) {
          console.log('[LevelUpAnimation] First load, currentXP:', currentXP)
          previousXP.current = 0 // Start from 0 to show full XP gain

          // If user has XP on first load (just completed onboarding), show animation!
          if (currentXP > 0) {
            console.log('[LevelUpAnimation] Showing initial animation for XP:', currentXP)
            const gain = currentXP
            setXPGain(gain)
            setShowXP(true)

            // Check for level-up from 0
            const oldLevel = getLevelForXP(0)
            const currentLevel = getLevelForXP(currentXP)
            console.log('[LevelUpAnimation] Level check - old:', oldLevel, 'new:', currentLevel)

            if (currentLevel.level > oldLevel.level && !hasShownLevelUp(activeProject.id, currentLevel.level)) {
              console.log('[LevelUpAnimation] LEVEL UP! From', oldLevel.level, 'to', currentLevel.level)
              setNewLevel(currentLevel.level)
              setNewLevelName(currentLevel.name)

              // Start counter animation
              startCounterAnimation(currentXP, () => {
                // After counter completes, update store and show modal
                setProgress({
                  totalXP: currentXP,
                  level: currentLevel.level,
                  levelName: currentLevel.name,
                })

                // Show modal after counter animation
                setTimeout(() => {
                  setLevelUp(true)
                  // Play level-up sound
                  if (audioRef.current) {
                    audioRef.current.play().catch(() => {
                      // Audio play failed - user interaction needed
                    })
                  }
                }, 300) // Small delay after counter
              })
            } else {
              // No level-up, just update store
              setProgress({
                totalXP: currentXP,
                level: rewards.level || 0,
                levelName: rewards.levelName || 'Dreamer',
              })
            }

            // Hide XP gain after 3 seconds
            setTimeout(() => setShowXP(false), 3000)

            // Update previousXP for next check
            previousXP.current = currentXP
          }
          return
        }

        // Check if XP increased
        if (currentXP > (previousXP.current || 0)) {
          const gain = currentXP - previousXP.current
          console.log('[LevelUpAnimation] XP increased! Previous:', previousXP.current, 'Current:', currentXP, 'Gain:', gain)
          setXPGain(gain)
          setShowXP(true)

          // Check for level-up
          const oldLevel = getLevelForXP(previousXP.current)
          const currentLevel = getLevelForXP(currentXP)

          if (currentLevel.level > oldLevel.level && !hasShownLevelUp(activeProject.id, currentLevel.level)) {
            setNewLevel(currentLevel.level)
            setNewLevelName(currentLevel.name)

            // Start counter animation
            startCounterAnimation(gain, () => {
              // After counter completes, update store and show modal
              setProgress({
                totalXP: currentXP,
                level: currentLevel.level,
                levelName: currentLevel.name,
              })

              // Show modal after counter animation
              setTimeout(() => {
                setLevelUp(true)
                // Play level-up sound
                if (audioRef.current) {
                  audioRef.current.play().catch(() => {
                    // Audio play failed - user interaction needed
                  })
                }
              }, 300) // Small delay after counter
            })
          } else {
            // No level-up, just update store
            setProgress({
              totalXP: currentXP,
              level: currentLevel.level,
              levelName: currentLevel.name,
            })
          }

          // Hide XP gain after 3 seconds
          setTimeout(() => setShowXP(false), 3000)

          // Update previousXP for next check
          previousXP.current = currentXP
        }
      } catch (error) {
        console.warn('[LevelUpAnimation] Failed to check rewards:', error)
      }
    }

    // Poll every 2 seconds
    const interval = setInterval(checkForChanges, 2000)
    checkForChanges() // Initial check

    return () => {
      clearInterval(interval)
      if (counterInterval.current) {
        clearInterval(counterInterval.current)
      }
    }
  }, [activeProject, setProgress])

  return (
    <>
      {/* Audio element for level-up sound */}
      <audio
        ref={audioRef}
        src="https://assets.mixkit.co/sfx/preview/mixkit-arcade-game-jump-coin-216.mp3"
        preload="auto"
      />

      {/* XP Counter Animation */}
      {showCounter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm pointer-events-none">
          <div className="text-center">
            <div className="text-8xl font-bold text-white mb-4 animate-pulse">
              {counterValue} XP
            </div>
            <div className="text-2xl text-gray-300">
              Leveling up...
            </div>
          </div>
        </div>
      )}

      {/* Floating XP Gain */}
      {showXP && (
        <div
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
          style={{
            animation: 'floatUp 3s ease-out forwards',
          }}
        >
          <div className="px-8 py-4 rounded-2xl bg-gradient-to-r from-coral-500/90 to-orange-500/90 backdrop-blur-sm shadow-2xl border-2 border-white/20">
            <div className="text-6xl font-bold text-white drop-shadow-lg">
              +{xpGain} XP
            </div>
          </div>
        </div>
      )}

      {/* Level-Up Modal */}
      {levelUp && (
        <div className="fixed inset-0 w-screen h-screen z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div
            className="relative max-w-lg mx-4"
            style={{
              animation: 'scaleIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
            }}
          >
            {/* Celebration particles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-2 h-2 bg-gradient-coral rounded-full"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animation: `particle ${1 + Math.random()}s ease-out infinite`,
                    animationDelay: `${Math.random() * 0.5}s`,
                  }}
                />
              ))}
            </div>

            {/* Level-up card */}
            <div
              className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl p-12 text-center shadow-2xl border-4 border-coral-500"
              style={{
                animation: 'burst 0.6s ease-out',
              }}
            >
              {/* Close button */}
              <button
                onClick={closeLevelUp}
                className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-gray-700/50 hover:bg-gray-700 transition-colors text-gray-300 hover:text-white"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="mb-6">
                <div className="text-8xl mb-4 animate-bounce">🎉</div>
                <h2 className="text-5xl font-bold text-white mb-2">Level Up!</h2>
                <p className="text-2xl text-coral-400">You're now a</p>
              </div>

              <div className="my-8">
                <div
                  className="text-7xl font-bold animate-pulse"
                  style={{
                    background: 'linear-gradient(135deg, #FF6B6B 0%, #FFE66D 50%, #4ECDC4 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {newLevelName}
                </div>
                <div className="text-4xl text-white mt-2">Level {newLevel}</div>
              </div>

              <div className="mt-8 text-lg text-gray-300">
                Keep going! Great things ahead! 🚀
              </div>

              <button
                onClick={closeLevelUp}
                className="mt-6 px-8 py-3 bg-gradient-coral text-white rounded-xl font-semibold hover:opacity-90 transition-opacity"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes floatUp {
          0% {
            transform: translate(-50%, -50%) scale(0.5);
            opacity: 0;
          }
          20% {
            transform: translate(-50%, -50%) scale(1.2);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, -150%) scale(0.8);
            opacity: 0;
          }
        }

        @keyframes particle {
          0% {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translateY(-100px) scale(0);
            opacity: 0;
          }
        }

        @keyframes scaleIn {
          0% {
            transform: scale(0) rotate(-10deg);
            opacity: 0;
          }
          50% {
            transform: scale(1.1) rotate(5deg);
          }
          100% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }

        @keyframes burst {
          0% {
            box-shadow: 0 0 0 0 rgba(255, 107, 107, 0.7);
          }
          50% {
            box-shadow: 0 0 0 40px rgba(255, 107, 107, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(255, 107, 107, 0);
          }
        }
      `}</style>
    </>
  )
}
