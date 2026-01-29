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

async function createUserDocument(uid: string, email: string, displayName: string) {
  const profile: UserProfile = {
    email,
    displayName: displayName || email.split('@')[0],
    photoURL: null,
    role: 'user',
    createdAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
    preferences: DEFAULT_PREFERENCES,
    totalProjects: 0,
    activeProjectId: null,
  }
  await setDocument('users', uid, profile)
  return profile
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const { setFirebaseUser, setUserProfile, setLoading, setInitialized } = useAuthStore()

  useEffect(() => {
    const unsubscribe = onAuthChange(async (user) => {
      setLoading(true)

      try {
        if (user) {
          setFirebaseUser(user)

          // Fetch or create user profile in Firestore
          let profile: UserProfile | null = null
          try {
            profile = await getDocument<UserProfile>('users', user.uid)

            if (!profile) {
              profile = await createUserDocument(
                user.uid,
                user.email || '',
                user.displayName || '',
              )
            } else {
              // Update last login (fire-and-forget)
              setDocument('users', user.uid, {
                ...profile,
                lastLoginAt: serverTimestamp(),
              }).catch(() => {})
            }
          } catch {
            // Firestore unavailable — build a minimal local profile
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
