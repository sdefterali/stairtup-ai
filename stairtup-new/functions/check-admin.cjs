const admin = require('firebase-admin');

admin.initializeApp({ projectId: 'demo-test' });
process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';

const auth = admin.auth();
const db = admin.firestore();

async function check() {
  try {
    console.log('\n🔍 Checking Admin User...\n');

    // Get admin user from Auth
    const adminUser = await auth.getUserByEmail('admin@stairtup.com');
    console.log(`👤 Admin User:`);
    console.log(`   UID: ${adminUser.uid}`);
    console.log(`   Email: ${adminUser.email}\n`);

    // Get admin's Firestore user doc
    const userDoc = await db.collection('users').doc(adminUser.uid).get();
    if (userDoc.exists) {
      console.log(`📄 Firestore User Doc:`);
      console.log(`   Role: ${userDoc.data().role}`);
      console.log(`   Active Project: ${userDoc.data().activeProjectId || 'none'}\n`);
    } else {
      console.log(`❌ No Firestore user doc found!\n`);
    }

    // Get all projects
    const allProjects = await db.collection('projects').get();
    console.log(`📁 Total Projects: ${allProjects.size}\n`);

    // Filter admin's projects
    const adminProjects = allProjects.docs.filter(doc => doc.data().userId === adminUser.uid);
    console.log(`👨‍💼 Admin's Projects: ${adminProjects.length}`);

    adminProjects.forEach(doc => {
      const data = doc.data();
      console.log(`   - ${data.name} (${data.stage})`);
      console.log(`     ID: ${doc.id}`);
      console.log(`     UserID: ${data.userId}`);
    });

    console.log('\n');
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
  process.exit(0);
}

check();
