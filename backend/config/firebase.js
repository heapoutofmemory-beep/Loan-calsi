const admin = require('firebase-admin');
const path = require('path');
const serviceAccountPath = path.join(__dirname, '../../serviceAccountKey.json');

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  // Try to load from environment variables first
  let credential;


  if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PROJECT_ID) {
    // Use environment variables with proper newline handling
    console.log("✅ USING SERVICE ACCOUNT FROM ENV");

    credential = admin.credential.cert(serviceAccountPath);
  } else {
    // Fallback: Use default credentials
    credential = admin.credential.applicationDefault();
  }

  admin.initializeApp({
    credential: credential,
    projectId: process.env.FIREBASE_PROJECT_ID,
  });
}

const db = admin.firestore();
const auth = admin.auth();
const storage = admin.storage();

module.exports = { db, auth, storage, admin };
