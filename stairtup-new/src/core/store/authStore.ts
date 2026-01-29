import { create } from 'zustand'
import type { User } from 'firebase/auth'

export type UserRole = 'user' | 'admin' | 'superadmin'

export interface UserProfile {
  email: string
  displayName: string
  photoURL: string | null
  role: UserRole
  createdAt: unknown
  lastLoginAt: unknown
  preferences: {
    theme: 'light' | 'dark' | 'system'
    language: string
    notifications: {
      email: boolean
      push: boolean
      mentorNudges: boolean
    }
  }
  totalProjects: number
  activeProjectId: string | null
}

interface AuthState {
  firebaseUser: User | null
  userProfile: UserProfile | null
  loading: boolean
  initialized: boolean

  setFirebaseUser: (user: User | null) => void
  setUserProfile: (profile: UserProfile | null) => void
  setLoading: (loading: boolean) => void
  setInitialized: (initialized: boolean) => void
  reset: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  firebaseUser: null,
  userProfile: null,
  loading: true,
  initialized: false,

  setFirebaseUser: (firebaseUser) => set({ firebaseUser }),
  setUserProfile: (userProfile) => set({ userProfile }),
  setLoading: (loading) => set({ loading }),
  setInitialized: (initialized) => set({ initialized }),
  reset: () =>
    set({
      firebaseUser: null,
      userProfile: null,
      loading: false,
    }),
}))
