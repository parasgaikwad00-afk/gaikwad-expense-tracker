import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type NextOrObserver,
  type Unsubscribe,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyDoIYbWfolMpvDUmFZ4pTQUZFTMGn-I_vQ',
  authDomain: 'gaikwad-expense-tracker.firebaseapp.com',
  projectId: 'gaikwad-expense-tracker',
  storageBucket: 'gaikwad-expense-tracker.firebasestorage.app',
  messagingSenderId: '790693256925',
  appId: '1:790693256925:web:0b55e6d68f287e83f14534',
  measurementId: 'G-E0DH4ZJP6W',
} as const;

export const app: FirebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth: Auth = getAuth(app);

export const db: Firestore = getFirestore(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export async function signInWithGoogle(): Promise<UserCredential> {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutFirebase(): Promise<void> {
  return signOut(auth);
}

export function subscribeToAuthState(callback: NextOrObserver<User>): Unsubscribe {
  return onAuthStateChanged(auth, callback);
}

export function getFirebaseAuthErrorMessage(error: unknown): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';

  switch (code) {
    case 'auth/popup-blocked':
      return 'Pop-up sign-in was blocked by your browser. Allow pop-ups for this site and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google Sign-In window was closed before completing authentication.';
    case 'auth/cancelled-popup-request':
      return 'Sign-in request was replaced by a newer attempt.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet added under Firebase Authentication -> Settings -> Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In provider is not enabled yet in Firebase Console -> Authentication -> Sign-in method.';
    case 'auth/network-request-failed':
      return 'Network request failed while contacting Google Authentication.';
    default:
      return error instanceof Error
        ? error.message
        : 'Unable to complete Google authentication.';
  }
}
