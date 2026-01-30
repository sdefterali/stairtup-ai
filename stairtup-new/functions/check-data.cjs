const admin = require('firebase-admin');

admin.initializeApp({
  projectId: 'demo-test',
});

process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';

const db = admin.firestore();

async function checkData() {
  console.log('🔍 Checking Firestore data...\n');

  // Check users
  const usersSnapshot = await db.collection('users').get();
  console.log(`👥 Users: ${usersSnapshot.size}`);
  usersSnapshot.forEach(doc => {
    const data = doc.data();
    console.log(`  - ${data.email} (${data.role})`);
  });

  // Check projects
  const projectsSnapshot = await db.collection('projects').get();
  console.log(`\n📁 Projects: ${projectsSnapshot.size}`);
  
  for (const doc of projectsSnapshot.docs) {
    const data = doc.data();
    console.log(`  - ${data.name} (${data.stage}) - User: ${data.userId}`);
    
    // Check onboarding completion
    const onboardingDoc = await doc.ref.collection('meta').doc('onboarding').get();
    if (onboardingDoc.exists) {
      console.log(`    ✅ Onboarding completed`);
    } else {
      console.log(`    ❌ Onboarding NOT completed`);
    }
  }
  
  process.exit(0);
}

checkData().catch(console.error);
