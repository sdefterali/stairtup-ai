import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  signUp as firebaseSignUp,
  signIn as firebaseSignIn,
  signOut as firebaseSignOut,
  signInWithGoogle as firebaseGoogleSignIn,
  resetPassword as firebaseResetPassword,
} from '@/core/firebase/auth'
import { useAuthStore } from '@/core/store/authStore'
import { toast } from '@/shared/ui'

export function useAuth() {
  const { firebaseUser, userProfile, loading } = useAuthStore()
  const navigate = useNavigate()

  const signUp = useCallback(
    async (email: string, password: string) => {
      try {
        await firebaseSignUp(email, password)
        navigate('/projects')
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Signup failed'
        toast.error(message)
        throw err
      }
    },
    [navigate],
  )

  const signIn = useCallback(
    async (email: string, password: string, rememberMe = true) => {
      try {
        await firebaseSignIn(email, password, rememberMe)
        navigate('/projects')
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Login failed'
        toast.error(message)
        throw err
      }
    },
    [navigate],
  )

  const signInWithGoogle = useCallback(async (rememberMe = true) => {
    try {
      await firebaseGoogleSignIn(rememberMe)
      navigate('/projects')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Google sign-in failed'
      toast.error(message)
      throw err
    }
  }, [navigate])

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut()
      navigate('/login')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Logout failed'
      toast.error(message)
      throw err
    }
  }, [navigate])

  const resetPassword = useCallback(async (email: string) => {
    try {
      await firebaseResetPassword(email)
      toast.success('Password reset email sent')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Password reset failed'
      toast.error(message)
      throw err
    }
  }, [])

  return {
    user: firebaseUser,
    profile: userProfile,
    loading,
    isAuthenticated: !!firebaseUser,
    isSuperAdmin: userProfile?.role === 'superadmin',
    isAdmin: userProfile?.role === 'admin' || userProfile?.role === 'superadmin',
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    resetPassword,
  }
}
