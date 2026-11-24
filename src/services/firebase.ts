import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Firestore,
  Query,
  QuerySnapshot,
  DocumentData,
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  memoryLocalCache,
  disableNetwork,
  enableNetwork,
  doc,
  getDocFromServer,
  onSnapshot
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
        localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    try {
      return initializeFirestore(
        app,
        {
          experimentalAutoDetectLongPolling: true,
          localCache: memoryLocalCache()
        },
        firebaseConfig.firestoreDatabaseId
      );
    } catch {
      /* CRITICAL: Fallback still binds explicitly to configured firestoreDatabaseId */
      return getFirestore(app, firebaseConfig.firestoreDatabaseId);
    }
  }
}

/* CRITICAL: The app will break without binding to firebaseConfig.firestoreDatabaseId */
export const db = createFirestoreInstance();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Firestore starts with network enabled by default when initialized
let lastNetworkEnabled: boolean = true;
let networkSyncQueue: Promise<void> = Promise.resolve();
let backendTemporarilyUnreachable = false;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let connectivityDebounceTimer: ReturnType<typeof setTimeout> | null = null;

export function isFirestoreOfflineMode(): boolean {
  const navigatorOffline = typeof navigator !== 'undefined' && !navigator.onLine;
  let userOfflineOnly = false;
  try {
    userOfflineOnly = typeof localStorage !== 'undefined' && localStorage.getItem('offline_only_mode') === 'true';
  } catch {}
  return navigatorOffline || userOfflineOnly;
}

export function isFirestoreNetworkPaused(): boolean {
  return isFirestoreOfflineMode() || backendTemporarilyUnreachable;
}

export function isTransientFirestoreError(error: unknown): boolean {
  const code = String((error as any)?.code || '').toLowerCase();
  const msg = error instanceof Error ? error.message : String(error || '');
  const msgLower = msg.toLowerCase();
  return (
    code === 'unavailable' ||
    code === 'already-exists' ||
    code === 'aborted' ||
    code === 'cancelled' ||
    code === 'deadline-exceeded' ||
    msgLower.includes('target id already exists') ||
    msgLower.includes('the client is offline') ||
    msgLower.includes('could not reach cloud firestore') ||
    msgLower.includes('transport errored')
  );
}

export function syncFirestoreNetworkState(forceEnable = false): Promise<void> {
  if (forceEnable) {
    backendTemporarilyUnreachable = false;
  }
  const shouldOffline = isFirestoreOfflineMode() || (!forceEnable && backendTemporarilyUnreachable);
  const targetEnabled = !shouldOffline;

  networkSyncQueue = networkSyncQueue
    .catch(() => {})
    .then(async () => {
      // Re-evaluate latest desired state when queued tasks drain
      const latestShouldOffline = isFirestoreOfflineMode() || (!forceEnable && backendTemporarilyUnreachable);
      const latestTargetEnabled = !latestShouldOffline;
      if (lastNetworkEnabled === latestTargetEnabled) {
        return;
      }
      try {
        if (latestTargetEnabled) {
          if (lastNetworkEnabled !== true) {
            await enableNetwork(db);
            lastNetworkEnabled = true;
          }
        } else {
          if (lastNetworkEnabled !== false) {
            await disableNetwork(db);
            lastNetworkEnabled = false;
          }
        }
      } catch {
        // Ignore transient network toggle errors in restricted iframes
      }
    });

  return networkSyncQueue;
}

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

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function scheduleReachabilityRetry() {
  if (retryTimer || typeof window === 'undefined') return;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    if (!isFirestoreOfflineMode()) {
      void testConnection(true);
    }
  }, 60000);
}

// Test Connection on startup (only when genuinely online and not in Offline Only Mode).
// Uses a 6s watchdog so unreachable networks switch cleanly to local cache before
// Firestore's 10s OnlineStateTracker timeout triggers console errors.
export async function testConnection(forceRetry = false): Promise<boolean> {
  if (isFirestoreOfflineMode()) {
    await syncFirestoreNetworkState();
    return false;
  }

  if (forceRetry) {
    backendTemporarilyUnreachable = false;
  }

  await syncFirestoreNetworkState(forceRetry);

  let settled = false;
  let watchdog: ReturnType<typeof setTimeout> | null = null;

  const probe = (async (): Promise<boolean> => {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      backendTemporarilyUnreachable = false;
      return true;
    } catch (error: any) {
      const code = String(error?.code || '');
      const msg = error instanceof Error ? error.message : String(error || '');
      // permission-denied / not-found means backend DID respond cleanly
      if (code === 'permission-denied' || code === 'not-found' || code === 'unauthenticated') {
        backendTemporarilyUnreachable = false;
        return true;
      }
      if (
        code === 'unavailable' ||
        msg.includes('the client is offline') ||
        msg.includes('Could not reach Cloud Firestore') ||
        msg.includes('unavailable')
      ) {
        backendTemporarilyUnreachable = true;
        await syncFirestoreNetworkState();
        scheduleReachabilityRetry();
        return false;
      }
      return false;
    } finally {
      settled = true;
      if (watchdog) {
        clearTimeout(watchdog);
        watchdog = null;
      }
    }
  })();

  const timeoutPromise = new Promise<boolean>((resolve) => {
    watchdog = setTimeout(async () => {
      if (settled) return;
      backendTemporarilyUnreachable = true;
      await syncFirestoreNetworkState();
      scheduleReachabilityRetry();
      resolve(false);
    }, 6000);
  });

  return Promise.race([probe, timeoutPromise]);
}

const initialReadyPromise: Promise<void> = (async () => {
  try {
    await auth.authStateReady();
  } catch {}
  await syncFirestoreNetworkState();
  if (!isFirestoreOfflineMode()) {
    await testConnection();
  }
})();

export function waitForFirestoreReady(): Promise<void> {
  return initialReadyPromise;
}

/**
 * Attaches an onSnapshot listener that waits for Firestore readiness,
 * avoids target collisions during offline/online transitions, and
 * silently recovers from transient stream errors (including "Target ID already exists").
 */
export function subscribeWithRecovery<T = DocumentData>(
  createQuery: () => Query<T>,
  collectionPath: string,
  onNext: (snapshot: QuerySnapshot<T>) => void,
  options?: {
    onFatalError?: (err: Error) => void;
    onOfflineSkipped?: () => void;
    skipWhenOffline?: boolean;
  }
): () => void {
  let cancelled = false;
  let activeUnsub: (() => void) | null = null;
  let retryTimeout: ReturnType<typeof setTimeout> | null = null;
  let attempt = 0;

  const cleanupActive = () => {
    if (retryTimeout) {
      clearTimeout(retryTimeout);
      retryTimeout = null;
    }
    if (activeUnsub) {
      try {
        activeUnsub();
      } catch {}
      activeUnsub = null;
    }
  };

  const attach = () => {
    if (cancelled || activeUnsub) return;

    if (options?.skipWhenOffline && isFirestoreOfflineMode()) {
      options?.onOfflineSkipped?.();
      return;
    }

    try {
      const q = createQuery();
      activeUnsub = onSnapshot(
        q,
        (snapshot) => {
          attempt = 0;
          if (!cancelled) {
            onNext(snapshot);
          }
        },
        (error) => {
          if (cancelled) return;

          if (isTransientFirestoreError(error)) {
            // Transient Watch stream / target ID collision or offline error:
            // tear down cleanly and auto-recover with jittered backoff instead of throwing.
            if (activeUnsub) {
              try {
                activeUnsub();
              } catch {}
              activeUnsub = null;
            }
            if (isFirestoreOfflineMode()) {
              options?.onOfflineSkipped?.();
              return;
            }
            if (attempt < 5) {
              const delayMs = 1200 * Math.pow(2, attempt) + Math.round(Math.random() * 600);
              attempt++;
              retryTimeout = setTimeout(() => {
                retryTimeout = null;
                if (!cancelled && !activeUnsub) {
                  attach();
                }
              }, delayMs);
            }
            return;
          }

          try {
            handleFirestoreError(error, OperationType.LIST, collectionPath);
          } catch (e) {
            if (options?.onFatalError && e instanceof Error) {
              options.onFatalError(e);
            }
          }
        }
      );
    } catch (err) {
      if (options?.onFatalError && err instanceof Error) {
        options.onFatalError(err);
      }
    }
  };

  const handleOnlineResume = () => {
    if (cancelled || activeUnsub || isFirestoreOfflineMode()) return;
    if (retryTimeout) {
      clearTimeout(retryTimeout);
      retryTimeout = null;
    }
    // Wait past the 250ms network sync debounce + slight stagger so enableNetwork completes first
    const staggerMs = 350 + Math.round(Math.random() * 250);
    retryTimeout = setTimeout(() => {
      retryTimeout = null;
      if (!cancelled && !activeUnsub && !isFirestoreOfflineMode()) {
        attach();
      }
    }, staggerMs);
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('online', handleOnlineResume);
    window.addEventListener('offline-only-mode-changed', handleOnlineResume);
  }

  waitForFirestoreReady()
    .then(() => {
      if (!cancelled) {
        attach();
      }
    })
    .catch((err) => {
      if (options?.onFatalError && err instanceof Error) {
        options.onFatalError(err);
      }
    });

  return () => {
    cancelled = true;
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', handleOnlineResume);
      window.removeEventListener('offline-only-mode-changed', handleOnlineResume);
    }
    cleanupActive();
  };
}

if (typeof window !== 'undefined') {
  const scheduleConnectivitySync = (shouldTestOnline: boolean) => {
    if (connectivityDebounceTimer) {
      clearTimeout(connectivityDebounceTimer);
    }
    connectivityDebounceTimer = setTimeout(() => {
      connectivityDebounceTimer = null;
      if (shouldTestOnline && !isFirestoreOfflineMode()) {
        void testConnection(true);
      } else {
        void syncFirestoreNetworkState(!isFirestoreOfflineMode());
      }
    }, 250);
  };

  window.addEventListener('online', () => {
    scheduleConnectivitySync(true);
  });
  window.addEventListener('offline', () => {
    scheduleConnectivitySync(false);
  });
  window.addEventListener('offline-only-mode-changed', () => {
    scheduleConnectivitySync(!isFirestoreOfflineMode());
  });
}

export async function loginWithGoogle(): Promise<User | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (err) {
    console.error('Google Sign In failed:', err);
    throw err;
  }
}

export async function logoutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (err) {
    console.error('Sign out failed:', err);
    throw err;
  }
}
