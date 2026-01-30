const admin = require('firebase-admin');

process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';

admin.initializeApp({ projectId: 'demo-test' });
const db = admin.firestore();

async function test() {
  console.log('Testing Firestore connection...');
  
  // Try to write a test document
  await db.collection('test').doc('test-doc').set({
    message: 'Hello from test',
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });
  
  console.log('✓ Write successful');
  
  // Try to read it back
  const doc = await db.collection('test').doc('test-doc').get();
  console.log('✓ Read successful:', doc.data());
  
  // List all collections
  const collections = await db.listCollections();
  console.log('Collections:', collections.map(c => c.id));
  
  process.exit(0);
}

test().catch(err => {
  console.error('✗ Error:', err);
  process.exit(1);
});
