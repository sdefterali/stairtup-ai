#!/usr/bin/env node

/**
 * Seed Firebase Emulator with demo data
 * Run: node scripts/seed-emulator.js
 */

// Load environment variables from .env file
require('dotenv').config({ path: '../.env' });

const admin = require('firebase-admin');

// Connect to emulators
process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';

admin.initializeApp({ projectId: 'stairtup-staging' });

const auth = admin.auth();
const db = admin.firestore();

// Demo users
const DEMO_USERS = [
  {
    email: 'admin@stairtup.com',
    password: 'admin123',
    displayName: 'Admin User',
    role: 'superadmin',
  },
  {
    email: 'founder@startup.com',
    password: 'founder123',
    displayName: 'Sarah Founder',
    role: 'user',
  },
  {
    email: 'john@techco.com',
    password: 'john123',
    displayName: 'John Tech',
    role: 'user',
  },
];

// Demo projects
const DEMO_PROJECTS = [
  {
    name: 'AI Tutoring Platform',
    description: 'Students struggle to find affordable tutoring that fits their busy schedules',
    stage: 'idea',
    category: 'Edtech',
    coreProfile: {
      problem: 'Students struggle to find affordable tutoring that fits their busy schedules. Traditional tutors charge $50-100/hour and aren\'t available 24/7.',
      solution: 'AI-powered tutoring platform that provides personalized learning assistance anytime, anywhere. Uses adaptive learning algorithms to understand student\'s knowledge gaps.',
      targetAudience: 'High school students (14-18) preparing for SAT/ACT exams, particularly from middle-income families who can\'t afford traditional tutoring.',
      valueProp: 'Affordable AI tutor available 24/7 for 1/10th the cost of human tutors. Personalized learning path based on student\'s strengths and weaknesses.',
      category: 'Edtech',
    },
  },
  {
    name: 'TaskFlow',
    description: 'Project management tool for small creative agencies',
    stage: 'building',
    category: 'SaaS',
    coreProfile: {
      problem: 'Small creative agencies (5-20 people) struggle with project coordination across multiple client projects, leading to missed deadlines and communication gaps.',
      solution: 'Simple, intuitive project management tool designed specifically for creative workflows. Visual boards, client collaboration, and automated status updates.',
      targetAudience: 'Small-to-medium creative agencies, digital marketing firms, and boutique consultancies with 5-20 team members.',
      valueProp: 'Built by creatives, for creatives. Unlike generic tools, we understand agency workflows. 10-minute setup, not 10 days of training.',
      category: 'SaaS',
    },
  },
  {
    name: 'HealthTrack',
    description: 'AI-powered chronic disease management platform',
    stage: 'validation',
    category: 'Healthtech',
    coreProfile: {
      problem: 'Patients with chronic diseases (diabetes, hypertension) struggle to track symptoms, medications, and lifestyle factors. Healthcare providers lack real-time visibility into patient compliance and health trends between visits.',
      solution: 'Mobile-first health tracking app that uses AI to detect patterns, predict flare-ups, and provide personalized recommendations. Integrates with wearables and shares insights with healthcare providers.',
      targetAudience: 'Adults 40-65 with chronic conditions (diabetes, heart disease, arthritis) who are tech-comfortable and want to actively manage their health.',
      valueProp: 'Catch health issues before they become emergencies. Our AI learns your unique patterns and alerts you and your doctor to concerning trends 2-3 weeks earlier than traditional monitoring.',
      category: 'Healthtech',
    },
  },
  {
    name: 'GreenCommute',
    description: 'Carbon-neutral employee commute platform',
    stage: 'idea',
    category: 'Marketplace',
    coreProfile: {
      problem: 'Companies struggle to reduce carbon footprint from employee commutes. Employees want sustainable options but find carpooling and public transit coordination too complicated.',
      solution: 'B2B platform that gamifies sustainable commuting. Employees earn points for carpooling, biking, or using public transit. Companies get ESG reports and can offer rewards. Includes route matching and trip verification.',
      targetAudience: 'Mid-to-large companies (500+ employees) with sustainability goals and concentrated office locations. Initially targeting tech companies in urban areas.',
      valueProp: 'Turn commute reduction from a compliance burden into an engaging employee benefit. Measurable carbon savings, happier employees, and instant ESG reporting.',
      category: 'Marketplace',
    },
  },
  {
    name: 'MentorMatch',
    description: 'AI-powered professional mentorship marketplace',
    stage: 'growth',
    category: 'E-commerce',
    coreProfile: {
      problem: 'Young professionals (25-35) want career mentorship but don\'t have access to senior leaders in their field. Traditional mentorship programs are expensive ($500+/month) or require company sponsorship.',
      solution: 'Marketplace connecting mentees with experienced professionals for 1-on-1 video sessions. AI matches based on goals, industry, and personality. Flexible pricing ($50-150/session) and scheduling.',
      targetAudience: 'Early-to-mid career professionals in tech, marketing, and finance who are career-focused and willing to invest $200-400/month in professional development.',
      valueProp: 'Get personalized career guidance from people who\'ve been there, for 1/3 the cost of traditional coaching. Our AI ensures great mentor-mentee fit on first try.',
      category: 'E-commerce',
    },
  },
  {
    name: 'LocalFresh',
    description: 'Farm-to-table subscription delivery service',
    stage: 'building',
    category: 'E-commerce',
    coreProfile: {
      problem: 'Urban families want fresh, locally-sourced produce but farmers markets are inconvenient (limited hours, weekend-only). Existing delivery services source from warehouses, not local farms.',
      solution: 'Weekly subscription boxes delivered from regional farms within 50 miles. Customers choose box size and dietary preferences. Farmers get guaranteed orders and better margins than wholesale.',
      targetAudience: 'Health-conscious urban families (30-45, household income $80k+) who value sustainability and are willing to pay 20-30% premium for fresh, local food.',
      valueProp: 'Farm-fresh produce delivered Tuesday mornings - harvested Monday, on your doorstep in 24 hours. Support local farms while getting the freshest food your family has ever tasted.',
      category: 'E-commerce',
    },
  },
];

// AI Configuration
const AI_CONFIG = {
  providers: [
    {
      id: 'openai',
      enabled: true,
      defaultModel: 'gpt-4o-mini',
      models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo'],
    },
    {
      id: 'anthropic',
      enabled: false,
      defaultModel: 'claude-sonnet-4-20250514',
      models: ['claude-sonnet-4-20250514', 'claude-3.5-haiku'],
    },
    {
      id: 'gemini',
      enabled: false,
      defaultModel: 'gemini-2.0-flash',
      models: ['gemini-2.0-flash', 'gemini-2.5-pro'],
    },
    {
      id: 'groq',
      enabled: false,
      defaultModel: 'llama-3.3-70b',
      models: ['llama-3.3-70b', 'mixtral-8x7b'],
    },
  ],
  assignments: [
    { moduleId: 'mentor', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.7 },
    { moduleId: 'fast-insight', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.5 },
    { moduleId: 'idea-forge', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.5 },
    { moduleId: 'market-intel', provider: 'openai', model: 'gpt-4o', temperature: 0.6 },
    { moduleId: 'validation', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.5 },
    { moduleId: 'pivot-lab', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.6 },
  ],
  sparkPersona: {
    name: 'Spark',
    personality: 'Friendly, encouraging, and insightful startup mentor with deep knowledge of lean methodology.',
    greeting: "Hey! I'm Spark, your AI startup mentor. What are you working on today?",
    systemPrompt: 'You are Spark, an AI startup mentor. Be encouraging but honest. Guide founders through lean startup methodology.',
  },
};

// AI Keys (use your actual keys or dummy for testing)
const AI_KEYS = {
  openai: process.env.OPENAI_API_KEY || 'sk-dummy-key-for-testing',
  anthropic: process.env.ANTHROPIC_API_KEY || '',
  gemini: process.env.GEMINI_API_KEY || '',
  groq: process.env.GROQ_API_KEY || '',
};

async function seedData() {
  console.log('🌱 Seeding Firebase Emulator...\n');

  try {
    // 1. Create users
    console.log('👥 Creating users...');
    const userIds = [];

    for (const user of DEMO_USERS) {
      try {
        const userRecord = await auth.createUser({
          email: user.email,
          password: user.password,
          displayName: user.displayName,
        });

        // Create Firestore profile
        await db.doc(`users/${userRecord.uid}`).set({
          email: user.email,
          displayName: user.displayName,
          role: user.role,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        userIds.push({ uid: userRecord.uid, email: user.email, role: user.role });
        console.log(`  ✓ ${user.email} (${user.role})`);
      } catch (err) {
        if (err.code === 'auth/email-already-exists') {
          // User exists, fetch their UID
          const existingUser = await auth.getUserByEmail(user.email);
          userIds.push({ uid: existingUser.uid, email: user.email, role: user.role });
          console.log(`  ⚠ ${user.email} already exists (using existing)`);
        } else {
          throw err;
        }
      }
    }

    // 2. Create projects for non-admin users
    console.log('\n📁 Creating projects...');
    const founderUser = userIds.find((u) => u.email === 'founder@startup.com');
    const johnUser = userIds.find((u) => u.email === 'john@techco.com');

    if (founderUser) {
      const project1 = DEMO_PROJECTS[0];
      const projectRef = db.collection('projects').doc();
      await projectRef.set({
        name: project1.name,
        description: project1.description,
        stage: project1.stage,
        category: project1.category,
        userId: founderUser.uid,
        members: [founderUser.uid],
        logoURL: null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        progress: { overall: 1, modules: { 'idea-forge': 5 } },
        rewards: {
          totalXP: 100,
          level: 1,
          levelName: 'Thinker',
          badges: ['onboarding-complete'],
          currentStreak: 0,
          longestStreak: 0,
          lastActiveDate: new Date().toISOString().split('T')[0],
        },
        activeModules: ['dashboard', 'idea-forge', 'mentor'],
        settings: { currency: 'USD', industry: 'Edtech', targetRegion: 'US' },
      });

      // Add core profile to idea-forge module
      await projectRef.collection('modules').doc('idea-forge').set({
        coreProfile: project1.coreProfile,
        status: 'in-progress',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Mark onboarding as completed
      await projectRef.collection('meta').doc('onboarding').set({
        completedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      console.log(`  ✓ ${project1.name} (${founderUser.email})`);
    }

    if (johnUser) {
      const project2 = DEMO_PROJECTS[1];
      const projectRef = db.collection('projects').doc();
      await projectRef.set({
        name: project2.name,
        description: project2.description,
        stage: project2.stage,
        category: project2.category,
        userId: johnUser.uid,
        members: [johnUser.uid],
        logoURL: null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        progress: { overall: 25, modules: { 'idea-forge': 45, 'market-intel': 15 } },
        rewards: {
          totalXP: 450,
          level: 2,
          levelName: 'Planner',
          badges: ['onboarding-complete', 'first-analysis'],
          currentStreak: 0,
          longestStreak: 0,
          lastActiveDate: new Date().toISOString().split('T')[0],
        },
        activeModules: ['dashboard', 'idea-forge', 'market-intel', 'mentor'],
        settings: { currency: 'USD', industry: 'SaaS', targetRegion: 'Global' },
      });

      // Add core profile to idea-forge module
      await projectRef.collection('modules').doc('idea-forge').set({
        coreProfile: project2.coreProfile,
        status: 'completed',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Mark onboarding as completed
      await projectRef.collection('meta').doc('onboarding').set({
        completedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      console.log(`  ✓ ${project2.name} (${johnUser.email})`);
    }

    // Create 3 projects for admin user
    const adminUser = userIds.find((u) => u.email === 'admin@stairtup.com');
    if (adminUser) {
      // Project 3: HealthTrack (Healthtech)
      const project3 = DEMO_PROJECTS[2];
      const projectRef3 = db.collection('projects').doc();
      await projectRef3.set({
        name: project3.name,
        description: project3.description,
        stage: project3.stage,
        category: project3.category,
        userId: adminUser.uid,
        members: [adminUser.uid],
        logoURL: null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        progress: { overall: 15, modules: { 'idea-forge': 30, 'validation': 10 } },
        rewards: {
          totalXP: 250,
          level: 1,
          levelName: 'Thinker',
          badges: ['onboarding-complete', 'first-interview'],
          currentStreak: 0,
          longestStreak: 0,
          lastActiveDate: new Date().toISOString().split('T')[0],
        },
        activeModules: ['dashboard', 'idea-forge', 'mentor'],
        settings: { currency: 'USD', industry: 'Healthtech', targetRegion: 'US' },
      });
      await projectRef3.collection('modules').doc('idea-forge').set({
        coreProfile: project3.coreProfile,
        status: 'in-progress',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      // Mark onboarding as completed
      await projectRef3.collection('meta').doc('onboarding').set({
        completedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      console.log(`  ✓ ${project3.name} (${adminUser.email})`);

      // Project 4: GreenCommute (Marketplace)
      const project4 = DEMO_PROJECTS[3];
      const projectRef4 = db.collection('projects').doc();
      await projectRef4.set({
        name: project4.name,
        description: project4.description,
        stage: project4.stage,
        category: project4.category,
        userId: adminUser.uid,
        members: [adminUser.uid],
        logoURL: null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        progress: { overall: 5, modules: { 'idea-forge': 10 } },
        rewards: {
          totalXP: 100,
          level: 1,
          levelName: 'Thinker',
          badges: ['onboarding-complete'],
          currentStreak: 0,
          longestStreak: 0,
          lastActiveDate: new Date().toISOString().split('T')[0],
        },
        activeModules: ['dashboard', 'idea-forge', 'mentor'],
        settings: { currency: 'USD', industry: 'Marketplace', targetRegion: 'EU' },
      });
      await projectRef4.collection('modules').doc('idea-forge').set({
        coreProfile: project4.coreProfile,
        status: 'in-progress',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      // Mark onboarding as completed
      await projectRef4.collection('meta').doc('onboarding').set({
        completedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      console.log(`  ✓ ${project4.name} (${adminUser.email})`);

      // Project 5: MentorMatch (E-commerce)
      const project5 = DEMO_PROJECTS[4];
      const projectRef5 = db.collection('projects').doc();
      await projectRef5.set({
        name: project5.name,
        description: project5.description,
        stage: project5.stage,
        category: project5.category,
        userId: adminUser.uid,
        members: [adminUser.uid],
        logoURL: null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        progress: { overall: 35, modules: { 'idea-forge': 60, 'growth': 20 } },
        rewards: {
          totalXP: 650,
          level: 3,
          levelName: 'Builder',
          badges: ['onboarding-complete', 'first-analysis', 'growth-started'],
          currentStreak: 0,
          longestStreak: 0,
          lastActiveDate: new Date().toISOString().split('T')[0],
        },
        activeModules: ['dashboard', 'idea-forge', 'growth', 'mentor'],
        settings: { currency: 'USD', industry: 'E-commerce', targetRegion: 'Global' },
      });
      await projectRef5.collection('modules').doc('idea-forge').set({
        coreProfile: project5.coreProfile,
        status: 'completed',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      // Mark onboarding as completed
      await projectRef5.collection('meta').doc('onboarding').set({
        completedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      console.log(`  ✓ ${project5.name} (${adminUser.email})`);
    }

    // 3. Create AI config
    console.log('\n🤖 Creating AI configuration...');
    await db.doc('config/ai').set({
      ...AI_CONFIG,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log('  ✓ AI providers configured');

    // 4. Create AI keys
    await db.doc('config/ai-keys').set({
      ...AI_KEYS,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log('  ✓ AI keys stored');

    // 5. Create XP system configuration
    console.log('\n⭐ Creating XP configuration...');
    await db.doc('config/xp-system').set({
      xpTable: {
        complete_onboarding: 100,
        complete_field: 10,
        complete_submodule: 50,
        complete_module: 200,
        run_ai_analysis: 15,
        log_interview: 25,
        add_competitor: 15,
        start_conversation: 5,
        daily_login: 10,
        streak_7: 50,
        streak_30: 200,
        export_document: 10,
      },
      streakMultipliers: {
        3: 1.1,
        7: 1.2,
        14: 1.3,
        30: 1.5,
      },
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log('  ✓ XP system configured');

    // 6. Create XP action labels
    await db.doc('config/xp-action-labels').set({
      complete_onboarding: 'Complete onboarding',
      complete_field: 'Complete a form field',
      complete_submodule: 'Complete a sub-module',
      complete_module: 'Complete a full module',
      run_ai_analysis: 'Run AI analysis',
      log_interview: 'Log an interview',
      add_competitor: 'Add a competitor',
      start_conversation: 'Start a Spark conversation',
      daily_login: 'Daily login',
      streak_7: 'Streak bonus (7 days)',
      streak_30: 'Streak bonus (30 days)',
      export_document: 'Export a document',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log('  ✓ XP action labels configured');

    // 7. Create level system
    await db.doc('config/level-system').set({
      levels: [
        { level: 0, name: 'Dreamer', xpRequired: 0, unlocks: 'Basic access' },
        { level: 1, name: 'Thinker', xpRequired: 100, unlocks: 'Spark personality options' },
        { level: 2, name: 'Planner', xpRequired: 250, unlocks: 'Export features' },
        { level: 3, name: 'Builder', xpRequired: 500, unlocks: 'Advanced AI analysis' },
        { level: 4, name: 'Launcher', xpRequired: 1000, unlocks: 'Pitch tools access' },
        { level: 5, name: 'Scaler', xpRequired: 2500, unlocks: 'All premium features' },
      ],
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log('  ✓ Level system configured');

    console.log('\n✅ Seeding complete!\n');
    console.log('📋 Demo Accounts:');
    console.log('  Admin:   admin@stairtup.com / admin123');
    console.log('  Founder: founder@startup.com / founder123');
    console.log('  User:    john@techco.com / john123');
    console.log('\n🚀 Ready to use!\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedData();
