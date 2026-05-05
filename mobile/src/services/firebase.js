// Firebase Web SDK config — used for client-side auth if needed.
// All values come from Expo public env vars (safe to bundle).
export const firebaseConfig = {
  apiKey:    process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  appId:     process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// We rely on @react-native-google-signin for native Google auth,
// which returns an idToken that the backend verifies with Firebase Admin SDK.
// No Firebase Web SDK initialization is needed for this flow.
