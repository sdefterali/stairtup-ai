import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  type User,
} from 'firebase/auth'
import { auth } from './config'

export const signUp = (email: string, password: string) =>
  createUserWithEmailAndPassword(auth, email, password)

export const signIn = async (email: string, password: string, rememberMe = true) => {
  // Set persistence based on remember me preference
  // LOCAL = persist across browser sessions (default)
  // SESSION = only for current browser session
  await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence)
  return signInWithEmailAndPassword(auth, email, password)
}

export const signOut = () => firebaseSignOut(auth)

export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email)

const googleProvider = new GoogleAuthProvider()
export const signInWithGoogle = async (rememberMe = true) => {
  // Set persistence for Google sign-in as well
  await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence)
  return signInWithPopup(auth, googleProvider)
}

export const onAuthChange = (callback: (user: User | null) => void) =>
  onAuthStateChanged(auth, callback)
