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

admin.initializeApp({ projectId: 'demo-test' });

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
          photoURL: null,
          role: user.role,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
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
        });

        userIds.push({ uid: userRecord.uid, email: user.email, role: user.role });
        console.log(`  ✓ ${user.email} (${user.role})`);
      } catch (err) {
        if (err.code === 'auth/email-already-exists') {
          // User exists, fetch their UID and UPDATE Firestore with correct role
          const existingUser = await auth.getUserByEmail(user.email);

          // Update Firestore profile with correct role
          await db.doc(`users/${existingUser.uid}`).set({
            email: user.email,
            displayName: user.displayName,
            photoURL: null,
            role: user.role,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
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
          }, { merge: true });

          userIds.push({ uid: existingUser.uid, email: user.email, role: user.role });
          console.log(`  ⚠ ${user.email} already exists (role updated to ${user.role})`);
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

      // Add idea-forge module with full data
      await projectRef.collection('modules').doc('idea-forge').set({
        moduleType: 'idea-forge',
        status: 'in-progress',
        coreProfile: {
          ...project1.coreProfile,
          completedFields: ['problem', 'solution', 'targetAudience', 'valueProp'],
        },
        marketIntel: {
          tam: 5200000000, // $5.2B
          sam: 450000000,  // $450M
          som: 22500000,   // $22.5M
          competitors: [
            {
              name: 'Khan Academy',
              description: 'Free online learning platform with video lessons',
              strengths: ['Free', 'Comprehensive content', 'Brand recognition'],
              weaknesses: ['Not personalized', 'No live help', 'Generic pacing'],
            },
            {
              name: 'Chegg',
              description: 'Homework help and textbook solutions',
              strengths: ['24/7 expert help', 'Large student base', 'Textbook solutions'],
              weaknesses: ['Expensive ($20/mo)', 'Not adaptive', 'Limited subjects'],
            },
          ],
          trends: [
            'AI-powered education growing 43% annually',
            'Online tutoring market expected to reach $10B by 2027',
            'Personalized learning becomes standard expectation',
          ],
          completedSections: ['tam-sam-som', 'competitors', 'trends'],
        },
        validation: {
          interviews: [
            {
              name: 'Sarah Johnson',
              date: '2026-01-15',
              role: 'High school junior',
              notes: 'Struggles with math, parents can\'t afford $80/hr tutor. Would pay $10-15/mo for AI tutor.',
              keyInsights: ['Price sensitivity high', 'Math is #1 pain point', 'Needs immediate help'],
            },
            {
              name: 'Michael Chen',
              date: '2026-01-18',
              role: 'Parent of 2 HS students',
              notes: 'Tried Chegg but too expensive. Kids need help at 11pm when studying. Would subscribe if <$20/mo.',
              keyInsights: ['24/7 availability critical', 'Price ceiling is $20/mo', 'Multi-child discount wanted'],
            },
          ],
          surveyQuestions: [
            'How often do you need help with homework?',
            'What subjects do you struggle with most?',
            'How much would you pay per month for 24/7 AI tutoring?',
          ],
          surveyResponses: 47,
          validationScore: 78,
          completedSections: ['interviews', 'surveys'],
        },
        aiAnalysis: {
          ideaScore: 82,
          marketScore: 76,
          validationScore: 78,
          overallReadiness: 79,
          insights: [
            'Strong problem-solution fit based on interview data',
            'Large addressable market with clear growth trends',
            'Competitive pricing strategy validated by customer interviews',
          ],
          lastAnalyzed: admin.firestore.FieldValue.serverTimestamp(),
        },
        progress: 65,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Add growth-engine module
      await projectRef.collection('modules').doc('growth-engine').set({
        moduleType: 'growth-engine',
        status: 'not-started',
        sprintBoard: {
          activeSprint: 'Launch Sprint',
          tasks: [
            { title: 'Build landing page', status: 'in-progress', assignee: founderUser.uid },
            { title: 'Set up Google Ads', status: 'todo', assignee: null },
            { title: 'Launch Product Hunt campaign', status: 'todo', assignee: null },
          ],
        },
        experiments: [],
        channels: [
          { name: 'Instagram', status: 'active', followers: 124, engagement: 0.032 },
          { name: 'TikTok', status: 'testing', followers: 89, engagement: 0.045 },
        ],
        userCRM: {
          waitlistCount: 47,
          signups: 12,
          activeUsers: 3,
        },
        progress: 10,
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

      // Add idea-forge module with complete data
      await projectRef.collection('modules').doc('idea-forge').set({
        moduleType: 'idea-forge',
        status: 'completed',
        coreProfile: {
          ...project2.coreProfile,
          completedFields: ['problem', 'solution', 'targetAudience', 'valueProp'],
        },
        marketIntel: {
          tam: 8500000000, // $8.5B (Project management software market)
          sam: 950000000,  // $950M
          som: 47500000,   // $47.5M
          competitors: [
            {
              name: 'Asana',
              description: 'Work management platform for teams',
              strengths: ['Feature-rich', 'Great integrations', 'Enterprise-ready'],
              weaknesses: ['Complex UI', 'Expensive', 'Not designed for creatives'],
            },
            {
              name: 'Monday.com',
              description: 'Visual project management tool',
              strengths: ['Beautiful UI', 'Customizable', 'Good marketing'],
              weaknesses: ['Generic', 'Pricey for small teams', 'Steep learning curve'],
            },
            {
              name: 'Basecamp',
              description: 'Simple project collaboration tool',
              strengths: ['Simple', 'Flat pricing', 'Good for small teams'],
              weaknesses: ['Dated UI', 'Limited features', 'No automation'],
            },
          ],
          trends: [
            'Remote work driving 31% annual growth in PM tools',
            'Creative agencies want visual, not spreadsheet-based tools',
            'Integration with creative tools (Figma, Adobe) becoming essential',
          ],
          completedSections: ['tam-sam-som', 'competitors', 'trends'],
        },
        validation: {
          interviews: [
            {
              name: 'Lisa Martinez',
              date: '2026-01-10',
              role: 'Creative Director at 12-person agency',
              notes: 'Using Asana but team hates it. Too complex, not visual enough. Would switch for $20/user/mo.',
              keyInsights: ['Visual tools critical', 'Price ceiling $25/user', 'Ease of use > features'],
            },
            {
              name: 'David Kim',
              date: '2026-01-12',
              role: 'Founder of boutique design studio',
              notes: 'Tried Monday but onboarding took 2 weeks. Need something they can learn in 10 mins.',
              keyInsights: ['Quick onboarding essential', 'Client collaboration needed', 'Mobile app important'],
            },
            {
              name: 'Emma Thompson',
              date: '2026-01-14',
              role: 'Agency operations manager',
              notes: 'Spreadsheets everywhere. Need better client visibility without giving them full access.',
              keyInsights: ['Client portal wanted', 'Status transparency key', 'Timeline views critical'],
            },
          ],
          surveyQuestions: [
            'What project management tool do you currently use?',
            'What frustrates you most about it?',
            'Would you switch to a tool built specifically for creative workflows?',
          ],
          surveyResponses: 134,
          validationScore: 86,
          completedSections: ['interviews', 'surveys'],
        },
        pivotLab: {
          pivots: [
            {
              type: 'customer',
              description: 'Narrowed from "all small businesses" to "creative agencies 5-20 people"',
              date: '2025-12-20',
              accepted: true,
              reason: 'Interview data showed creative agencies have unique workflow needs',
            },
          ],
          currentStrategy: 'Focus on creative agencies with visual-first project management',
          completedSections: ['pivot-history'],
        },
        aiAnalysis: {
          ideaScore: 88,
          marketScore: 82,
          validationScore: 86,
          overallReadiness: 85,
          insights: [
            'Excellent product-market fit validation from 134 survey responses',
            'Clear differentiation from generic PM tools by focusing on creative workflows',
            'Strong pricing validation at $20-25/user/month range',
          ],
          lastAnalyzed: admin.firestore.FieldValue.serverTimestamp(),
        },
        progress: 100,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Add growth-engine module with active campaigns
      await projectRef.collection('modules').doc('growth-engine').set({
        moduleType: 'growth-engine',
        status: 'in-progress',
        sprintBoard: {
          activeSprint: 'Beta Launch Sprint',
          tasks: [
            { title: 'Launch Product Hunt', status: 'completed', assignee: johnUser.uid },
            { title: 'Email 50 agencies for beta', status: 'in-progress', assignee: johnUser.uid },
            { title: 'Create demo video', status: 'in-progress', assignee: johnUser.uid },
            { title: 'Set up referral program', status: 'todo', assignee: null },
          ],
        },
        experiments: [
          {
            name: 'Landing page headline test',
            hypothesis: 'Mentioning "10-minute setup" will increase signups by 20%',
            variant: 'A vs B',
            status: 'running',
            results: { variantA: 47, variantB: 63 },
          },
        ],
        channels: [
          { name: 'LinkedIn', status: 'active', followers: 487, engagement: 0.065 },
          { name: 'Twitter', status: 'active', followers: 312, engagement: 0.042 },
          { name: 'Product Hunt', status: 'active', followers: 89, engagement: 0.12 },
        ],
        userCRM: {
          waitlistCount: 234,
          signups: 47,
          activeUsers: 18,
          conversionRate: 0.2,
        },
        progress: 45,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Add product-roadmap module
      await projectRef.collection('modules').doc('product-roadmap').set({
        moduleType: 'product-roadmap',
        status: 'in-progress',
        featureMap: [
          { name: 'Client portal', priority: 'high', votes: 23, status: 'planned' },
          { name: 'Timeline view', priority: 'high', votes: 19, status: 'in-dev' },
          { name: 'Figma integration', priority: 'medium', votes: 15, status: 'backlog' },
          { name: 'Mobile app', priority: 'medium', votes: 12, status: 'backlog' },
        ],
        userFeedback: [
          { feature: 'Client portal', user: 'Agency X', feedback: 'Would pay 2x for this feature', date: '2026-01-20' },
          { feature: 'Timeline view', user: 'Studio Y', feedback: 'Essential for our workflow', date: '2026-01-18' },
        ],
        progress: 30,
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
      // HealthTrack - Full module data
      await projectRef3.collection('modules').doc('idea-forge').set({
        moduleType: 'idea-forge',
        status: 'completed',
        coreProfile: {
          ...project3.coreProfile,
          completedFields: ['problem', 'solution', 'targetAudience', 'valueProp'],
        },
        marketIntel: {
          tam: 96000000000, // $96B (Digital health market)
          sam: 14400000000, // $14.4B
          som: 720000000,   // $720M
          competitors: [
            { name: 'MyFitnessPal', description: 'Food & fitness tracking app', strengths: ['Huge database', 'Free tier', 'Strong brand'], weaknesses: ['Not medical-grade', 'No predictive alerts', 'Generic insights'] },
            { name: 'Livongo', description: 'Chronic disease management platform', strengths: ['Medical-grade', 'Insurance partnerships', 'Clinical validation'], weaknesses: ['Enterprise-only', 'Expensive', 'Complex onboarding'] },
          ],
          trends: ['Remote patient monitoring growing 38% annually', 'AI health predictions becoming FDA-approved', 'Wearable integration now table stakes'],
          completedSections: ['tam-sam-som', 'competitors', 'trends'],
        },
        validation: {
          interviews: [
            { name: 'Robert Davis', date: '2026-01-08', role: 'Type 2 diabetic patient', notes: 'Currently uses glucose monitor but data is overwhelming. Would love AI to spot patterns.', keyInsights: ['Pattern detection crucial', 'Data overload real problem', 'Want doctor collaboration'] },
            { name: 'Dr. Susan Lee', date: '2026-01-11', role: 'Primary care physician', notes: 'Patients bring in months of data but I can\'t analyze it all. Need summary insights.', keyInsights: ['Physician buy-in critical', 'Summary views needed', 'HIPAA compliance non-negotiable'] },
          ],
          surveyQuestions: ['Do you track your chronic condition data?', 'How often do you share data with your doctor?', 'Would you pay $15/mo for AI health monitoring?'],
          surveyResponses: 89,
          validationScore: 81,
          completedSections: ['interviews', 'surveys'],
        },
        aiAnalysis: { ideaScore: 84, marketScore: 88, validationScore: 81, overallReadiness: 84, insights: ['Strong clinical validation potential', 'Clear B2B2C model with physician integration'], lastAnalyzed: admin.firestore.FieldValue.serverTimestamp() },
        progress: 100,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      await projectRef3.collection('modules').doc('growth-engine').set({
        moduleType: 'growth-engine',
        status: 'in-progress',
        sprintBoard: {
          activeSprint: 'Clinical Pilot',
          tasks: [
            { title: 'Partner with 3 clinics for pilot', status: 'in-progress', assignee: adminUser.uid },
            { title: 'FDA compliance review', status: 'in-progress', assignee: adminUser.uid },
            { title: 'Build physician dashboard', status: 'todo', assignee: null },
          ],
        },
        experiments: [{ name: 'Physician referral program', hypothesis: 'Doctors will refer if we give them free analytics', variant: 'A vs Control', status: 'running', results: { control: 12, variantA: 28 } }],
        channels: [
          { name: 'Medical conferences', status: 'active', leads: 45, conversionRate: 0.18 },
          { name: 'Physician LinkedIn', status: 'testing', leads: 23, conversionRate: 0.13 },
        ],
        userCRM: { waitlistCount: 156, signups: 34, activeUsers: 12 },
        progress: 40,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      await projectRef3.collection('modules').doc('business-sim').set({
        moduleType: 'business-sim',
        status: 'in-progress',
        pricingLab: {
          testPrices: [
            { price: 9.99, demand: 450, revenue: 4495.50 },
            { price: 14.99, demand: 320, revenue: 4796.80 },
            { price: 19.99, demand: 180, revenue: 3598.20 },
          ],
          recommendedPrice: 14.99,
        },
        unitEconomics: { cac: 45, ltv: 280, ratio: 6.2, paybackMonths: 3.2 },
        burnRunway: { monthlyBurn: 18500, runway: 14, cashOnHand: 259000 },
        progress: 55,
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
      // GreenCommute - Early stage with basic data
      await projectRef4.collection('modules').doc('idea-forge').set({
        moduleType: 'idea-forge',
        status: 'in-progress',
        coreProfile: {
          ...project4.coreProfile,
          completedFields: ['problem', 'solution', 'targetAudience', 'valueProp'],
        },
        marketIntel: {
          tam: 12000000000, // $12B (Corporate sustainability market)
          sam: 1800000000,  // $1.8B
          som: 90000000,    // $90M
          competitors: [
            { name: 'Scoop', description: 'Carpool coordination for companies', strengths: ['Established', 'Good matching algo'], weaknesses: ['US only', 'No gamification', 'Limited reporting'] },
            { name: 'RideAmigos', description: 'Commute management platform', strengths: ['Enterprise features', 'Good analytics'], weaknesses: ['Dated UI', 'Expensive', 'Complex setup'] },
          ],
          trends: ['ESG reporting mandates driving 52% annual growth', 'Remote work reduced but hybrid commute pain increasing', 'Carbon credits for commuters becoming common'],
          completedSections: ['tam-sam-som', 'competitors'],
        },
        validation: {
          interviews: [
            { name: 'Jennifer Scott', date: '2026-01-22', role: 'VP Sustainability at tech company', notes: 'Need ESG metrics but current tools don\'t track commute carbon. Would pilot with 200 employees.', keyInsights: ['ESG reporting is key driver', 'Pilot-ready companies exist', 'Integration with HR systems needed'] },
          ],
          surveyQuestions: ['Does your company track commute carbon?', 'Would you participate in a company carpool program?'],
          surveyResponses: 23,
          validationScore: 62,
          completedSections: ['interviews'],
        },
        aiAnalysis: { ideaScore: 71, marketScore: 74, validationScore: 62, overallReadiness: 69, insights: ['B2B angle stronger than B2C', 'ESG compliance is growth catalyst'], lastAnalyzed: admin.firestore.FieldValue.serverTimestamp() },
        progress: 45,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      await projectRef4.collection('modules').doc('growth-engine').set({
        moduleType: 'growth-engine',
        status: 'not-started',
        sprintBoard: { activeSprint: 'Pre-launch', tasks: [{ title: 'Build MVP', status: 'in-progress', assignee: adminUser.uid }] },
        experiments: [],
        channels: [],
        userCRM: { waitlistCount: 8, signups: 2, activeUsers: 0 },
        progress: 5,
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
      // MentorMatch - Advanced stage with all modules populated
      await projectRef5.collection('modules').doc('idea-forge').set({
        moduleType: 'idea-forge',
        status: 'completed',
        coreProfile: {
          ...project5.coreProfile,
          completedFields: ['problem', 'solution', 'targetAudience', 'valueProp'],
        },
        marketIntel: {
          tam: 15000000000, // $15B (Professional development market)
          sam: 2250000000,  // $2.25B
          som: 112500000,   // $112.5M
          competitors: [
            { name: 'BetterUp', description: 'Executive coaching platform', strengths: ['Enterprise deals', 'High-quality coaches', 'Proven ROI'], weaknesses: ['Enterprise-only', 'Very expensive ($500/mo)', 'Limited availability'] },
            { name: 'GrowthMentor', description: 'Startup mentor marketplace', strengths: ['Good mentor pool', 'Startup-focused'], weaknesses: ['No matching', 'Manual booking', 'Inconsistent quality'] },
            { name: 'MentorCruise', description: 'Long-term mentorship matching', strengths: ['Affordable', 'Tech-focused'], weaknesses: ['No AI matching', 'Limited session flexibility', 'Small mentor pool'] },
          ],
          trends: ['Professional development spending up 28% YoY', 'AI-powered matching increases success rate 3x', 'Micro-mentorship (single sessions) growing faster than long-term'],
          completedSections: ['tam-sam-som', 'competitors', 'trends'],
        },
        validation: {
          interviews: [
            { name: 'Alex Rivera', date: '2025-12-15', role: 'Product Manager, 4 YOE', notes: 'Tried BetterUp but too expensive. Want advice on transitioning to senior PM role. Would pay $100-150/session.', keyInsights: ['Career transitions biggest need', 'Price ceiling $150/session', 'Quality matching critical'] },
            { name: 'Samantha Lee', date: '2025-12-18', role: 'Marketing Manager, 6 YOE', notes: 'Company won\'t pay for coaching. Need affordable option for 1-2 sessions/month. AI matching sounds valuable.', keyInsights: ['Self-funded professionals exist', 'Flexibility > commitment', 'AI matching is differentiator'] },
            { name: 'David Park', date: '2025-12-22', role: 'Senior Engineer considering management', notes: 'Want to talk to people who made IC to manager switch. Would pay $75-100/session if guaranteed good match.', keyInsights: ['Niche matching needed', 'Guarantees reduce risk', 'Micro-mentorship preferred'] },
          ],
          surveyQuestions: ['Have you ever paid for career coaching or mentorship?', 'What would you pay per session?', 'How important is AI-powered mentor matching?'],
          surveyResponses: 312,
          validationScore: 91,
          completedSections: ['interviews', 'surveys', 'analysis'],
        },
        pivotLab: {
          pivots: [
            { type: 'customer', description: 'Narrowed from "all professionals" to "early-to-mid career in tech/marketing/finance"', date: '2025-11-10', accepted: true, reason: 'These segments have highest willingness to pay and clearest needs' },
            { type: 'solution', description: 'Changed from subscription model to pay-per-session', date: '2025-12-01', accepted: true, reason: 'Survey data showed 78% prefer flexibility over commitment' },
          ],
          currentStrategy: 'Pay-per-session marketplace with AI matching for early/mid-career professionals',
          completedSections: ['pivot-history', 'current-strategy'],
        },
        aiAnalysis: { ideaScore: 92, marketScore: 87, validationScore: 91, overallReadiness: 90, insights: ['Exceptional validation metrics from 312 survey responses', 'AI matching is strong competitive moat', 'Pay-per-session model validated'], lastAnalyzed: admin.firestore.FieldValue.serverTimestamp() },
        progress: 100,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      await projectRef5.collection('modules').doc('growth-engine').set({
        moduleType: 'growth-engine',
        status: 'in-progress',
        sprintBoard: {
          activeSprint: 'Scale to 1000 mentees',
          tasks: [
            { title: 'Launch LinkedIn ad campaign', status: 'completed', assignee: adminUser.uid },
            { title: 'Recruit 50 new mentors', status: 'in-progress', assignee: adminUser.uid },
            { title: 'Build referral program', status: 'in-progress', assignee: adminUser.uid },
            { title: 'Partner with bootcamps', status: 'todo', assignee: null },
          ],
        },
        experiments: [
          { name: 'Referral bonus test', hypothesis: '$25 credit > $15 credit for referrals', variant: '$15 vs $25', status: 'completed', results: { variant15: 34, variant25: 67 }, winner: '$25' },
          { name: 'Mentor pricing test', hypothesis: 'Allowing mentors to set own price increases applications', variant: 'Fixed vs Dynamic', status: 'running', results: { fixed: 12, dynamic: 23 } },
        ],
        channels: [
          { name: 'LinkedIn Ads', status: 'active', spend: 2400, leads: 187, cpa: 12.83 },
          { name: 'Product Hunt', status: 'completed', leads: 234, conversionRate: 0.28 },
          { name: 'Reddit r/careerguidance', status: 'active', leads: 89, conversionRate: 0.19 },
          { name: 'Bootcamp partnerships', status: 'testing', leads: 45, conversionRate: 0.42 },
        ],
        userCRM: { waitlistCount: 892, signups: 487, activeUsers: 156, paying: 89, churnRate: 0.08 },
        progress: 70,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      await projectRef5.collection('modules').doc('product-roadmap').set({
        moduleType: 'product-roadmap',
        status: 'in-progress',
        featureMap: [
          { name: 'Group mentorship sessions', priority: 'high', votes: 67, status: 'planned', requestedBy: 34 },
          { name: 'Mentor certification program', priority: 'high', votes: 54, status: 'in-dev', requestedBy: 28 },
          { name: 'Mobile app', priority: 'medium', votes: 89, status: 'backlog', requestedBy: 45 },
          { name: 'Slack integration', priority: 'medium', votes: 43, status: 'backlog', requestedBy: 19 },
          { name: 'Corporate packages', priority: 'high', votes: 38, status: 'planned', requestedBy: 12 },
        ],
        userFeedback: [
          { feature: 'Group sessions', user: 'Alex R.', feedback: 'Would be 1/3 the cost and still valuable for broad topics', date: '2026-01-15', upvotes: 23 },
          { feature: 'Corporate packages', user: 'HR Manager at TechCorp', feedback: 'Would buy 20 seats if you had team pricing', date: '2026-01-18', upvotes: 12 },
        ],
        progress: 60,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      await projectRef5.collection('modules').doc('business-sim').set({
        moduleType: 'business-sim',
        status: 'in-progress',
        pricingLab: {
          testPrices: [
            { price: 75, demand: 234, revenue: 17550, margin: 0.68 },
            { price: 100, demand: 187, revenue: 18700, margin: 0.72 },
            { price: 125, demand: 134, revenue: 16750, margin: 0.76 },
            { price: 150, demand: 89, revenue: 13350, margin: 0.79 },
          ],
          recommendedPrice: 100,
          optimalRange: { min: 90, max: 110 },
        },
        unitEconomics: { cac: 38, ltv: 420, ratio: 11.05, paybackMonths: 1.2, monthlyChurn: 0.08 },
        burnRunway: { monthlyBurn: 12500, monthlyRevenue: 8900, runway: 22, cashOnHand: 275000, projectedBreakeven: '2026-05-15' },
        progress: 85,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      await projectRef5.collection('modules').doc('pitch-deck').set({
        moduleType: 'pitch-deck',
        status: 'in-progress',
        slides: [
          { number: 1, title: 'Problem', content: 'Young professionals lack access to quality career mentorship. Traditional coaching costs $500+/month.', aiGenerated: true },
          { number: 2, title: 'Solution', content: 'AI-powered marketplace matching mentees with experienced professionals. $50-150/session, flexible scheduling.', aiGenerated: true },
          { number: 3, title: 'Market Size', content: 'TAM: $15B professional development market. SAM: $2.25B. SOM: $112.5M.', aiGenerated: false },
          { number: 4, title: 'Traction', content: '487 signups, 156 active users, 89 paying customers. $8.9k MRR growing 15% monthly.', aiGenerated: false },
          { number: 5, title: 'Business Model', content: 'Marketplace take rate: 28%. Mentors set prices $50-150. Average session: $100.', aiGenerated: false },
          { number: 6, title: 'Ask', content: 'Raising $500k seed to scale mentor recruitment and build mobile app.', aiGenerated: false },
        ],
        scriptNotes: {
          slide1: 'Personal story: struggled to find mentor when transitioning from IC to manager',
          slide4: 'Highlight 91% validation score from 312 survey responses',
          slide6: 'Use for: 2 engineers, 1 growth marketer, runway extends to 18 months',
        },
        progress: 75,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Mark onboarding as completed
      await projectRef5.collection('meta').doc('onboarding').set({
        completedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      console.log(`  ✓ ${project5.name} (${adminUser.email})`);

      // Project 6: LocalFresh (E-commerce) - ONBOARDING NOT COMPLETED (for testing guard)
      const project6 = DEMO_PROJECTS[5];
      const projectRef6 = db.collection('projects').doc();
      await projectRef6.set({
        name: project6.name,
        description: project6.description,
        stage: project6.stage,
        category: project6.category,
        userId: adminUser.uid,
        members: [adminUser.uid],
        logoURL: null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        progress: { overall: 0, modules: {} },
        rewards: {
          totalXP: 0,
          level: 0,
          levelName: 'Dreamer',
          badges: [],
          currentStreak: 0,
          longestStreak: 0,
          lastActiveDate: '',
        },
        activeModules: ['dashboard', 'idea-forge', 'mentor'],
        settings: { currency: 'USD', industry: 'E-commerce', targetRegion: 'US' },
      });
      // NOTE: No meta/onboarding document - this project has NOT completed onboarding
      console.log(`  ✓ ${project6.name} (${adminUser.email}) [onboarding incomplete]`);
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
