import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  auth,
  getFirebaseAuthErrorMessage,
  signInWithGoogle,
  signOutFirebase,
  subscribeToAuthState,
} from '../firebase';
import {
  testFirestoreConnection,
  type FirestoreConnectionCheckResult,
} from '../utils/firestoreErrors';

export interface FirebaseAuthHookState {
  user: User | null;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  firestoreStatus: FirestoreConnectionCheckResult;
  checkingFirestore: boolean;
  signIn: () => Promise<User | null>;
  signOut: () => Promise<void>;
  recheckFirestoreConnection: () => Promise<FirestoreConnectionCheckResult>;
  clearAuthError: () => void;
}

const INITIAL_FIRESTORE_STATUS: FirestoreConnectionCheckResult = {
  ok: false,
  status: 'idle',
  message: 'Checking Cloud Firestore connection...',
};

export function useFirebaseAuth(): FirebaseAuthHookState {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [firestoreStatus, setFirestoreStatus] =
    useState<FirestoreConnectionCheckResult>(INITIAL_FIRESTORE_STATUS);
  const [checkingFirestore, setCheckingFirestore] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const authenticatedUid = user?.uid ?? null;

  const recheckFirestoreConnection = useCallback(async () => {
    setCheckingFirestore(true);
    try {
      const targetUid = auth.currentUser?.uid ?? authenticatedUid;
      const result = await testFirestoreConnection(targetUid);
      setFirestoreStatus(result);
      return result;
    } finally {
      setCheckingFirestore(false);
    }
  }, [authenticatedUid]);

  useEffect(() => {
    if (!authReady) return;
    let active = true;
    setCheckingFirestore(true);
    testFirestoreConnection(authenticatedUid)
      .then((result) => {
        if (active) {
          setFirestoreStatus(result);
        }
      })
      .finally(() => {
        if (active) {
          setCheckingFirestore(false);
        }
      });
    return () => {
      active = false;
    };
  }, [authReady, authenticatedUid]);

  const signIn = useCallback(async (): Promise<User | null> => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const credential = await signInWithGoogle();
      setUser(credential.user);
      return credential.user;
    } catch (error) {
      setAuthError(getFirebaseAuthErrorMessage(error));
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOutFirebase();
      setUser(null);
    } catch (error) {
      setAuthError(getFirebaseAuthErrorMessage(error));
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  return {
    user,
    authReady,
    authLoading,
    authError,
    firestoreStatus,
    checkingFirestore,
    signIn,
    signOut,
    recheckFirestoreConnection,
    clearAuthError,
  };
}
