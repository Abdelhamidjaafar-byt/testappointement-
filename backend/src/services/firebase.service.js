const admin = require('firebase-admin');

let initialized = false;

const initFirebase = () => {
  if (initialized) return;

  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;

  if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
    console.warn('⚠️  Firebase Admin SDK not configured — social login will be unavailable.');
    return;
  }

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: FIREBASE_PROJECT_ID,
      clientEmail: FIREBASE_CLIENT_EMAIL,
      // Private key is stored as a string with literal \n — convert them
      privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  });

  initialized = true;
  console.log('✅ Firebase Admin SDK initialized');
};

/**
 * Verify a Firebase ID token and return the decoded claims.
 * Returns null if verification fails or Firebase is not configured.
 */
const verifyFirebaseToken = async (idToken) => {
  if (!initialized) return null;
  try {
    return await admin.auth().verifyIdToken(idToken);
  } catch {
    return null;
  }
};

module.exports = { initFirebase, verifyFirebaseToken };
