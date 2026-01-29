/**
 * Firebase Emulator Seed Script
 * Creates demo users, projects, and progress data.
 *
 * Usage: node scripts/seed.mjs
 * Requires: Firebase emulators running on default ports
 */

import { initializeApp } from 'firebase/app'
import {
  getAuth,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth'
import {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  setDoc,
  Timestamp,
} from 'firebase/firestore'

// ── Firebase init (emulator) ──────────────────────────────────────
const app = initializeApp({
  apiKey: 'dev-api-key',
  authDomain: 'stairtup-staging.firebaseapp.com',
  projectId: 'stairtup-staging',
})

const auth = getAuth(app)
const db = getFirestore(app)

connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
connectFirestoreEmulator(db, '127.0.0.1', 8080)

// ── Demo Data ─────────────────────────────────────────────────────

const DEMO_USER = {
  email: 'demo@stairtup.com',
  password: 'demo123456',
  displayName: 'Demo Founder',
}

const SUPERADMIN_USER = {
  email: 'admin@stairtup.com',
  password: 'admin123456',
  displayName: 'Super Admin',
}

const now = Timestamp.now()
const today = new Date().toISOString().split('T')[0]

// ── Seed Functions ────────────────────────────────────────────────

async function createAndSignIn(userData) {
  console.log(`  Creating user: ${userData.email}`)
  const cred = await createUserWithEmailAndPassword(auth, userData.email, userData.password)
  await updateProfile(cred.user, { displayName: userData.displayName })
  // Already signed in after create
  return cred.user.uid
}

async function signIn(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password)
  return cred.user.uid
}

async function seedUserProfile(uid, userData, role, totalProjects = 0) {
  const profile = {
    email: userData.email,
    displayName: userData.displayName,
    photoURL: null,
    role,
    createdAt: now,
    lastLoginAt: now,
    preferences: {
      theme: 'system',
      language: 'en',
      notifications: { email: true, push: true, mentorNudges: true },
    },
    totalProjects,
    activeProjectId: null,
  }
  await setDoc(doc(db, 'users', uid), profile)
}

async function createDemoProjects(userId) {
  // ── Project 1: Active startup with progress ──
  const project1Id = 'demo-project-1'
  console.log(`  Creating project: AI Tutor Platform`)
  await setDoc(doc(db, 'projects', project1Id), {
    userId,
    members: [],
    name: 'AI Tutor Platform',
    description:
      "An AI-powered personalized tutoring platform that adapts to each student's learning pace and style.",
    stage: 'validation',
    category: 'Edtech',
    logoURL: null,
    createdAt: now,
    updatedAt: now,
    progress: {
      overall: 35,
      modules: {
        'idea-forge': 65,
        'growth-engine': 10,
        'business-sim': 0,
        'pitch-deck': 0,
      },
    },
    rewards: {
      totalXP: 420,
      level: 2,
      levelName: 'Planner',
      badges: [
        { id: 'first-spark', name: 'First Spark', description: 'Complete first form field', icon: '💡', earnedAt: now },
        { id: 'idea-born', name: 'Idea Born', description: 'Complete Core Profile', icon: '🧠', earnedAt: now },
        { id: 'consistent', name: 'Consistent', description: '3-day streak', icon: '📅', earnedAt: now },
        { id: 'ai-curious', name: 'AI Curious', description: 'First Spark conversation', icon: '💬', earnedAt: now },
      ],
      currentStreak: 5,
      longestStreak: 5,
      lastActiveDate: today,
    },
    activeModules: ['dashboard', 'idea-forge', 'mentor', 'growth-engine'],
    settings: {
      currency: 'USD',
      industry: 'Edtech',
      targetRegion: 'North America',
    },
  })

  // ── Project 2: Early idea ──
  const project2Id = 'demo-project-2'
  console.log(`  Creating project: GreenCommute`)
  await setDoc(doc(db, 'projects', project2Id), {
    userId,
    members: [],
    name: 'GreenCommute',
    description:
      'A carbon-neutral carpooling app that gamifies eco-friendly commuting for corporate employees.',
    stage: 'idea',
    category: 'Social',
    logoURL: null,
    createdAt: now,
    updatedAt: now,
    progress: {
      overall: 8,
      modules: {
        'idea-forge': 15,
        'growth-engine': 0,
        'business-sim': 0,
        'pitch-deck': 0,
      },
    },
    rewards: {
      totalXP: 45,
      level: 0,
      levelName: 'Dreamer',
      badges: [
        { id: 'first-spark', name: 'First Spark', description: 'Complete first form field', icon: '💡', earnedAt: now },
      ],
      currentStreak: 0,
      longestStreak: 2,
      lastActiveDate: '',
    },
    activeModules: ['dashboard', 'idea-forge', 'mentor'],
    settings: {
      currency: 'USD',
      industry: 'Social',
      targetRegion: '',
    },
  })

  // ── Idea Forge data for Project 1 ──
  console.log(`  Creating Idea Forge data for AI Tutor Platform`)
  await setDoc(doc(db, 'projects', project1Id, 'modules', 'idea-forge'), {
    coreProfile: {
      status: 'completed',
      problem:
        'Students struggle with one-size-fits-all education. Traditional tutoring is expensive ($40-80/hr) and hard to schedule, leaving most students without personalized academic support.',
      solution:
        'An AI tutor that adapts in real-time to learning styles, identifies knowledge gaps, and creates personalized lesson plans — at 1/10th the cost of human tutoring.',
      targetAudience:
        'High school and college students (16-24) in the US, particularly those preparing for standardized tests (SAT, ACT, GRE).',
      valueProp:
        'Personalized, always-available tutoring that adapts to your learning style — for the price of a Netflix subscription.',
      category: 'Edtech',
      ideaScore: 78,
      completedAt: now,
    },
    marketIntel: {
      status: 'in-progress',
      tam: 150000000000,
      sam: 12000000000,
      som: 120000000,
      competitors: [
        { name: 'Khan Academy', strength: 'Free, massive content library', weakness: 'Not personalized, no AI tutor' },
        { name: 'Chegg', strength: 'Large user base, homework help', weakness: 'Expensive, not adaptive' },
        { name: 'Duolingo', strength: 'Great gamification, free tier', weakness: 'Only languages, not general tutoring' },
      ],
      completedFields: ['tam', 'sam', 'som', 'competitors'],
    },
    validation: {
      status: 'not-started',
      interviews: [],
      surveyResponses: 0,
      validationScore: 0,
    },
    pivotLab: {
      status: 'locked',
      pivots: [],
    },
    updatedAt: now,
  })

  // ── Mentor conversation for Project 1 ──
  console.log(`  Creating Spark mentor conversation`)
  await setDoc(doc(db, 'projects', project1Id, 'conversations', 'conv-1'), {
    userId,
    projectId: project1Id,
    title: 'Getting started with AI Tutor Platform',
    messages: [
      {
        role: 'assistant',
        content:
          "Welcome to Stairtup! I'm Spark, your AI mentor. I can see you're working on an AI Tutor Platform — that's an exciting space! Let's start by refining your core idea. What specific problem are you trying to solve?",
        timestamp: now,
      },
      {
        role: 'user',
        content:
          "Students can't afford good tutoring. I want to make AI-powered tutoring accessible to everyone.",
        timestamp: now,
      },
      {
        role: 'assistant',
        content:
          "Great insight! The affordability gap in education is a massive problem. Let me ask a few follow-up questions:\n\n1. **Who specifically?** Are you targeting K-12, college, or test prep students?\n2. **What subjects?** Starting broad or focused on specific areas like STEM?\n3. **How does it differ?** What makes your AI tutor better than free resources like Khan Academy?\n\nThink about these and we'll sharpen your value proposition.",
        timestamp: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  })

  // Set active project for demo user
  await setDoc(doc(db, 'users', userId), { activeProjectId: project1Id, totalProjects: 2 }, { merge: true })

  return project1Id
}

// ── Main ──────────────────────────────────────────────────────────

async function main() {
  console.log('\n🌱 Stairtup Firebase Seed\n')
  console.log('═══════════════════════════════════════')

  try {
    // 1. Create & sign in as demo user → seed their data
    console.log('\n👤 Demo User:')
    const demoUid = await createAndSignIn(DEMO_USER)
    await seedUserProfile(demoUid, DEMO_USER, 'user', 2)

    console.log('\n📁 Projects & Data:')
    await createDemoProjects(demoUid)

    // 2. Create superadmin user (sign in as admin to create their profile)
    console.log('\n👤 Admin User:')
    // Sign out demo, create admin
    await auth.signOut()
    const adminUid = await createAndSignIn(SUPERADMIN_USER)
    await seedUserProfile(adminUid, SUPERADMIN_USER, 'superadmin', 0)

    // 3. Platform config — need superadmin to write to config collection
    // Config collection is not restricted by current rules, writing directly
    console.log('\n⚙️  Platform Config:')
    console.log('  Creating AI provider configs')
    await setDoc(doc(db, 'config', 'ai-providers'), {
      openai: { enabled: true, model: 'gpt-4o', temperature: 0.7 },
      anthropic: { enabled: false, model: 'claude-sonnet-4-20250514', temperature: 0.7 },
      gemini: { enabled: false, model: 'gemini-2.0-flash', temperature: 0.7 },
      groq: { enabled: false, model: 'llama-3.1-70b-versatile', temperature: 0.7 },
      defaultProvider: 'openai',
      updatedAt: now,
      updatedBy: adminUid,
    })

    await setDoc(doc(db, 'config', 'spark-persona'), {
      name: 'Spark',
      personality: 'friendly-expert',
      greeting: "Hey! I'm Spark, your startup mentor. What are we building today?",
      systemPrompt:
        'You are Spark, a friendly and knowledgeable startup mentor. You help founders refine ideas, validate markets, and build their startups step by step.',
      updatedAt: now,
    })

    console.log('\n═══════════════════════════════════════')
    console.log('\n✅ Seed complete!\n')
    console.log('┌─────────────────────────────────────────┐')
    console.log('│  Demo User                              │')
    console.log('│  Email:    demo@stairtup.com            │')
    console.log('│  Password: demo123456                   │')
    console.log('│  Role:     user                         │')
    console.log('├─────────────────────────────────────────┤')
    console.log('│  Admin User                             │')
    console.log('│  Email:    admin@stairtup.com           │')
    console.log('│  Password: admin123456                  │')
    console.log('│  Role:     superadmin                   │')
    console.log('├─────────────────────────────────────────┤')
    console.log('│  Projects: 2 (AI Tutor, GreenCommute)  │')
    console.log('│  Active:   AI Tutor Platform            │')
    console.log('│  XP: 420 | Level: 2 (Planner)          │')
    console.log('│  Badges: 4 earned                       │')
    console.log('│  Streak: 5 days                         │')
    console.log('└─────────────────────────────────────────┘')
    console.log('\n🌐 App:       http://localhost:5173/login')
    console.log('🔥 Emulator:  http://localhost:4000\n')
  } catch (err) {
    console.error('\n❌ Seed failed:', err.message)
    process.exit(1)
  }

  process.exit(0)
}

main()
