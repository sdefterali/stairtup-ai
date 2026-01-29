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
  const [levelUp, setLevelUp] = useState(false)
  const [newLevel, setNewLevel] = useState(0)
  const [newLevelName, setNewLevelName] = useState('')
  const previousXP = useRef<number | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const hasShownInitialAnimation = useRef(false)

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
          if (currentXP > 0 && !hasShownInitialAnimation.current) {
            console.log('[LevelUpAnimation] Showing initial animation for XP:', currentXP)
            hasShownInitialAnimation.current = true
            const gain = currentXP
            setXPGain(gain)
            setShowXP(true)

            // Check for level-up from 0
            const oldLevel = getLevelForXP(0)
            const currentLevel = getLevelForXP(currentXP)
            console.log('[LevelUpAnimation] Level check - old:', oldLevel, 'new:', currentLevel)

            if (currentLevel.level > oldLevel.level) {
              console.log('[LevelUpAnimation] LEVEL UP! From', oldLevel.level, 'to', currentLevel.level)
              setLevelUp(true)
              setNewLevel(currentLevel.level)
              setNewLevelName(currentLevel.name)

              // Play level-up sound
              if (audioRef.current) {
                audioRef.current.play().catch(() => {
                  // Audio play failed - user interaction needed
                })
              }

              // Hide level-up animation after 5 seconds
              setTimeout(() => setLevelUp(false), 5000)
            }

            // Hide XP gain after 3 seconds
            setTimeout(() => setShowXP(false), 3000)

            // Update previousXP for next check
            previousXP.current = currentXP
          }

          setProgress({
            totalXP: currentXP,
            level: rewards.level || 0,
            levelName: rewards.levelName || 'Dreamer',
          })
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

          if (currentLevel.level > oldLevel.level) {
            setLevelUp(true)
            setNewLevel(currentLevel.level)
            setNewLevelName(currentLevel.name)

            // Play level-up sound
            if (audioRef.current) {
              audioRef.current.play().catch(() => {
                // Audio play failed - user interaction needed
              })
            }

            // Hide level-up animation after 5 seconds
            setTimeout(() => setLevelUp(false), 5000)
          }

          // Update store
          setProgress({
            totalXP: currentXP,
            level: currentLevel.level,
            levelName: currentLevel.name,
          })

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

    return () => clearInterval(interval)
  }, [activeProject, setProgress])

  return (
    <>
      {/* Audio element for level-up sound */}
      <audio
        ref={audioRef}
        src="https://assets.mixkit.co/sfx/preview/mixkit-arcade-game-jump-coin-216.mp3"
        preload="auto"
      />

      {/* Floating XP Gain */}
      {showXP && (
        <div
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
          style={{
            animation: 'floatUp 3s ease-out forwards',
          }}
        >
          <div className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 drop-shadow-lg">
            +{xpGain} XP
          </div>
        </div>
      )}

      {/* Level-Up Modal */}
      {levelUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div
            className="relative"
            style={{
              animation: 'scaleIn 0.5s ease-out forwards',
            }}
          >
            {/* Celebration particles */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-2 h-2 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full"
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
            <div className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 rounded-2xl p-12 text-center shadow-2xl border-4 border-yellow-400">
              <div className="mb-6">
                <div className="text-8xl mb-4 animate-bounce">🎉</div>
                <h2 className="text-5xl font-bold text-white mb-2">Level Up!</h2>
                <p className="text-2xl text-yellow-300">You're now a</p>
              </div>

              <div className="my-8">
                <div className="text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-orange-500 animate-pulse">
                  {newLevelName}
                </div>
                <div className="text-4xl text-white mt-2">Level {newLevel}</div>
              </div>

              <div className="mt-8 text-lg text-gray-300">
                Keep going! Great things ahead! 🚀
              </div>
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
      `}</style>
    </>
  )
}
