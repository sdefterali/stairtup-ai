/**
 * Seed script: creates demo users in Firebase Auth + Firestore emulators.
 *
 * Usage:
 *   npx tsx scripts/seed-demo-user.ts
 *
 * Prerequisites:
 *   - Firebase emulators running (firebase emulators:start)
 */

import { initializeApp } from 'firebase/app'
import { getAuth, connectAuthEmulator, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirestore, connectFirestoreEmulator, doc, setDoc, serverTimestamp } from 'firebase/firestore'

const app = initializeApp({
  apiKey: 'fake-api-key',
  authDomain: 'localhost',
  projectId: 'stairtup-staging',
})

const auth = getAuth(app)
connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true })

const db = getFirestore(app)
connectFirestoreEmulator(db, 'localhost', 8080)

interface DemoUser {
  email: string
  password: string
  displayName: string
  role: 'user' | 'admin' | 'superadmin'
}

const DEMO_USERS: DemoUser[] = [
  {
    email: 'demo@stairtup.com',
    password: 'demo123456',
    displayName: 'Demo User',
    role: 'user',
  },
  {
    email: 'admin@stairtup.com',
    password: 'admin123456',
    displayName: 'Super Admin',
    role: 'superadmin',
  },
]

async function seedUser(user: DemoUser) {
  let uid: string

  try {
    const cred = await createUserWithEmailAndPassword(auth, user.email, user.password)
    uid = cred.user.uid
    console.log(`  Created auth user: ${user.email} (uid: ${uid})`)
  } catch (err: unknown) {
    const error = err as { code?: string }
    if (error.code === 'auth/email-already-in-use') {
      const cred = await signInWithEmailAndPassword(auth, user.email, user.password)
      uid = cred.user.uid
      console.log(`  User already exists: ${user.email} (uid: ${uid})`)
    } else {
      throw err
    }
  }

  // Write Firestore user doc (authenticated as this user, so rules pass)
  await setDoc(doc(db, 'users', uid), {
    email: user.email,
    displayName: user.displayName,
    photoURL: null,
    role: user.role,
    createdAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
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
  })
  console.log(`  Created Firestore doc: users/${uid}`)
}

async function main() {
  console.log('Seeding demo users...\n')

  for (const user of DEMO_USERS) {
    console.log(`Processing: ${user.displayName} (${user.email})`)
    await seedUser(user)
    console.log('')
  }

  console.log('Done! Demo credentials:')
  console.log('  User:       demo@stairtup.com / demo123456')
  console.log('  SuperAdmin: admin@stairtup.com / admin123456')
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
