#!/usr/bin/env node

/**
 * Seed Firebase Production (stairtup-dev) with demo data
 * Run: node seed-production.cjs
 */

require('dotenv').config({ path: '../.env' });

const admin = require('firebase-admin');
const serviceAccount = require('./service-account-key.json');

// Connect to production Firebase with service account
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'stairtup-dev'
});

const auth = admin.auth();
const db = admin.firestore();

// Demo users
const DEMO_USERS = [
  { email: 'admin@stairtup.com', password: 'admin123', displayName: 'Admin User', role: 'superadmin' },
  { email: 'founder@startup.com', password: 'founder123', displayName: 'Sarah Founder', role: 'user' },
  { email: 'john@techco.com', password: 'john123', displayName: 'John Tech', role: 'user' },
];

const AI_CONFIG = {
  providers: [
    { id: 'openai', enabled: true, defaultModel: 'gpt-4o-mini', models: ['gpt-4o', 'gpt-4o-mini'] },
    { id: 'anthropic', enabled: false, defaultModel: 'claude-sonnet-4-20250514' },
    { id: 'gemini', enabled: true, defaultModel: 'gemini-2.0-flash', models: ['gemini-2.0-flash'] },
    { id: 'groq', enabled: true, defaultModel: 'llama-3.3-70b', models: ['llama-3.3-70b'] },
  ],
  assignments: [
    { moduleId: 'mentor', provider: 'groq', model: 'llama-3.3-70b', temperature: 0.7 },
    { moduleId: 'idea-forge', provider: 'groq', model: 'llama-3.3-70b', temperature: 0.5 },
  ],
};

async function seedData() {
  console.log('🌱 Seeding Firebase Production (stairtup-dev)...\n');

  try {
    // 1. Create users
    console.log('👥 Creating users...');
    for (const user of DEMO_USERS) {
      try {
        const userRecord = await auth.createUser({
          email: user.email,
          password: user.password,
          displayName: user.displayName,
        });

        await db.doc(`users/${userRecord.uid}`).set({
          email: user.email,
          displayName: user.displayName,
          photoURL: null,
          role: user.role,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          preferences: { theme: 'system', language: 'en', notifications: { email: true, push: true } },
          totalProjects: 0,
          activeProjectId: null,
        });

        console.log(`  ✓ ${user.email} (${user.role})`);
      } catch (err) {
        if (err.code === 'auth/email-already-exists') {
          console.log(`  ⚠ ${user.email} already exists`);
        } else {
          throw err;
        }
      }
    }

    // 2. Create AI config
    console.log('\n🤖 Creating AI configuration...');
    await db.doc('config/ai').set({
      ...AI_CONFIG,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log('  ✓ AI config created');

    // 3. Create XP system
    console.log('\n⭐ Creating XP configuration...');
    await db.doc('config/xp-system').set({
      xpTable: {
        complete_onboarding: 100,
        complete_field: 10,
        complete_module: 200,
        run_ai_analysis: 15,
        daily_login: 10,
      },
      streakMultipliers: { 3: 1.1, 7: 1.2, 30: 1.5 },
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    await db.doc('config/level-system').set({
      levels: [
        { level: 0, name: 'Dreamer', xpRequired: 0 },
        { level: 1, name: 'Thinker', xpRequired: 100 },
        { level: 2, name: 'Planner', xpRequired: 250 },
        { level: 3, name: 'Builder', xpRequired: 500 },
      ],
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log('  ✓ XP system configured');

    console.log('\n✅ Seeding complete!\n');
    console.log('📋 Demo Accounts:');
    console.log('  Admin:   admin@stairtup.com / admin123');
    console.log('  Founder: founder@startup.com / founder123');
    console.log('  User:    john@techco.com / john123');
    console.log('\n🔗 Site: https://stairtup-dev.web.app\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedData();
