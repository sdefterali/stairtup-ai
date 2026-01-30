/**
 * TASK-025: Firebase Auth onCreate Trigger
 *
 * Automatically creates Firestore user document when a new user signs up.
 * This ensures consistent user data initialization and prevents client-side manipulation.
 */

import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'
import { Timestamp } from 'firebase-admin/firestore'

interface UserProfile {
  email: string
  displayName: string
  photoURL: string | null
  role: 'user' | 'admin' | 'superadmin'
  createdAt: admin.firestore.FieldValue
  lastLoginAt: admin.firestore.FieldValue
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

/**
 * onCreate Trigger - Create user document when new user signs up
 *
 * Triggered by: Firebase Authentication user creation
 * Creates: /users/{userId} document with default values
 */
export const onUserCreated = functions.auth.user().onCreate(async (user) => {
  const { uid, email, displayName, photoURL } = user

  if (!email) {
    console.error('User created without email:', uid)
    return
  }

  const db = admin.firestore()
  const userRef = db.collection('users').doc(uid)

  // Check if document already exists (shouldn't happen, but safe check)
  const existingDoc = await userRef.get()
  if (existingDoc.exists) {
    console.log('User document already exists:', uid)
    return
  }

  // Create user profile with defaults
  const profile: UserProfile = {
    email,
    displayName: displayName || email.split('@')[0],
    photoURL: photoURL || null,
    role: 'user', // Default role - only superadmin can change this
    createdAt: Timestamp.now() as any,
    lastLoginAt: Timestamp.now() as any,
    preferences: {
      theme: 'system',
      language: 'en',
      notifications: {
        email: true,
        push: true,
        mentorNudges: true,
      },
    },
    totalProjects: 0,
    activeProjectId: null,
  }

  try {
    await userRef.set(profile)
    console.log('✅ User document created:', uid, email)
  } catch (error) {
    console.error('❌ Failed to create user document:', uid, error)
    throw error // Rethrow to trigger Cloud Functions retry
  }
})
