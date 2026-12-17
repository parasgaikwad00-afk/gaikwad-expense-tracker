import { doc, getDocFromServer } from 'firebase/firestore';
import { auth, db } from '../firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export type FirestoreConnectivityStatus =
  | 'idle'
  | 'checking'
  | 'connected'
  | 'auth-required'
  | 'permission-denied'
  | 'unprovisioned'
  | 'offline'
  | 'error';

export interface FirestoreConnectionCheckResult {
  ok: boolean;
  status: FirestoreConnectivityStatus;
  message: string;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(
  uid?: string | null
): Promise<FirestoreConnectionCheckResult> {
  const authenticatedUid = typeof uid === 'string' && uid.trim() ? uid.trim() : null;

  try {
    if (authenticatedUid) {
      await getDocFromServer(doc(db, 'users', authenticatedUid));
      return {
        ok: true,
        status: 'connected',
        message: 'Connected to Cloud Firestore (verified account access).',
      };
    }

    await getDocFromServer(doc(db, 'test', 'connection'));
    return {
      ok: true,
      status: 'connected',
      message: 'Connected to Cloud Firestore server.',
    };
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: unknown }).code ?? '').toLowerCase()
        : '';
    const message = error instanceof Error ? error.message : String(error);
    const lowerMessage = message.toLowerCase();

    if (code === 'permission-denied' || lowerMessage.includes('missing or insufficient permissions')) {
      if (!authenticatedUid) {
        return {
          ok: true,
          status: 'auth-required',
          message:
            'Cloud Firestore endpoint reachable. Sign in with Google to verify account access.',
        };
      }

      return {
        ok: false,
        status: 'permission-denied',
        message:
          'Signed-in account was denied access to its user profile. Verify published Firestore rules and email verification.',
      };
    }

    if (
      code === 'not-found' ||
      lowerMessage.includes('does not exist') ||
      lowerMessage.includes('database (default) not found')
    ) {
      return {
        ok: false,
        status: 'unprovisioned',
        message:
          'Firestore database has not been created yet for project gaikwad-expense-tracker.',
      };
    }

    if (lowerMessage.includes('the client is offline') || code === 'unavailable') {
      return {
        ok: false,
        status: 'offline',
        message:
          'Unable to reach Cloud Firestore (client offline or Firestore service unavailable).',
      };
    }

    return {
      ok: false,
      status: 'error',
      message,
    };
  }
}
