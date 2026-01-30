import { useEffect, type ReactNode } from 'react'
import { onAuthChange } from '@/core/firebase/auth'
import { getDocument, setDocument } from '@/core/firebase/firestore'
import { serverTimestamp } from 'firebase/firestore'
import { useAuthStore, type UserProfile } from '@/core/store/authStore'

const DEFAULT_PREFERENCES: UserProfile['preferences'] = {
  theme: 'system',
  language: 'en',
  notifications: {
    email: true,
    push: true,
    mentorNudges: true,
  },
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const { setFirebaseUser, setUserProfile, setLoading, setInitialized } = useAuthStore()

  useEffect(() => {
    const unsubscribe = onAuthChange(async (user) => {
      setLoading(true)

      try {
        if (user) {
          setFirebaseUser(user)

          let profile: UserProfile | null = null
          try {
            // Wait for onCreate trigger to create document (with retry)
            let retries = 0
            const maxRetries = 5
            const retryDelay = 500 // ms

            while (retries < maxRetries) {
              profile = await getDocument<UserProfile>('users', user.uid)
              if (profile) break
              await new Promise((resolve) => setTimeout(resolve, retryDelay))
              retries++
            }

            if (!profile) {
              // onCreate trigger didn't fire - create the document ourselves
              const fallbackProfile: UserProfile = {
                email: user.email || '',
                displayName: user.displayName || user.email?.split('@')[0] || 'User',
                photoURL: user.photoURL || null,
                role: 'user',
                createdAt: null,
                lastLoginAt: null,
                preferences: DEFAULT_PREFERENCES,
                totalProjects: 0,
                activeProjectId: null,
              }

              // Try to create the user document so it exists for next login
              await setDocument('users', user.uid, {
                ...fallbackProfile,
                createdAt: serverTimestamp(),
                lastLoginAt: serverTimestamp(),
              }).catch(() => {})

              profile = fallbackProfile
            } else {
              // Update last login (fire-and-forget)
              setDocument('users', user.uid, {
                ...profile,
                lastLoginAt: serverTimestamp(),
              }).catch(() => {})
            }
          } catch {
            // Firestore unavailable - build a minimal local profile
            profile = {
              email: user.email || '',
              displayName: user.displayName || user.email?.split('@')[0] || 'User',
              photoURL: user.photoURL || null,
              role: 'user',
              createdAt: null,
              lastLoginAt: null,
              preferences: DEFAULT_PREFERENCES,
              totalProjects: 0,
              activeProjectId: null,
            }
          }

          setUserProfile(profile)
        } else {
          setFirebaseUser(null)
          setUserProfile(null)
        }
      } finally {
        setLoading(false)
        setInitialized(true)
      }
    })

    return unsubscribe
  }, [setFirebaseUser, setUserProfile, setLoading, setInitialized])

  return <>{children}</>
}
