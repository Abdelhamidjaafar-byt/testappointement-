import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';

/**
 * Call once at app startup (done in AppNavigator useEffect).
 */
export const configureGoogleSignIn = () => {
  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    offlineAccess: true,
    // scopes: ['profile', 'email'],  // defaults are fine
  });
};

/**
 * Trigger the native Google Sign-In sheet.
 * Returns { firebaseUid, email, fullName, provider, idToken }
 */
export const signInWithGoogle = async () => {
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const userInfo = await GoogleSignin.signIn();

    const idToken = userInfo.data?.idToken;
    const user    = userInfo.data?.user;

    if (!idToken) throw new Error('Token Google introuvable.');

    return {
      firebaseUid: user.id,
      email:       user.email,
      fullName:    user.name || `${user.givenName || ''} ${user.familyName || ''}`.trim(),
      provider:    'google',
      idToken,
    };
  } catch (error) {
    if (error.code === statusCodes.SIGN_IN_CANCELLED) {
      throw new Error('Connexion annulée.');
    } else if (error.code === statusCodes.IN_PROGRESS) {
      throw new Error('Connexion déjà en cours.');
    } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      throw new Error('Google Play Services non disponible.');
    } else {
      throw new Error(error.message || 'Erreur de connexion Google.');
    }
  }
};

export const signOutFromGoogle = async () => {
  try { await GoogleSignin.signOut(); } catch { /* ignore */ }
};
