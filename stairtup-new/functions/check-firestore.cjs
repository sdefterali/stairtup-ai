const admin = require('firebase-admin');

admin.initializeApp({ projectId: 'demo-test' });
process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';

const db = admin.firestore();

async function check() {
  try {
    console.log('\n🔍 Checking Firestore Emulator Data...\n');

    // Users
    const users = await db.collection('users').get();
    console.log(`👥 Users: ${users.size}`);
    users.forEach(doc => {
      console.log(`   - ${doc.data().email}`);
    });

    // Projects
    const projects = await db.collection('projects').get();
    console.log(`\n📁 Projects: ${projects.size}`);

    for (const doc of projects.docs) {
      const data = doc.data();
      console.log(`   - ${data.name} (userId: ${data.userId.substring(0, 8)}...)`);

      // Check meta/onboarding
      const meta = await doc.ref.collection('meta').doc('onboarding').get();
      console.log(`     ${meta.exists ? '✅' : '❌'} Onboarding completed`);
    }

    console.log('\n');
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
  process.exit(0);
}

check();
