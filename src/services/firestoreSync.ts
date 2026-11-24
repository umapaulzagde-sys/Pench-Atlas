/**
 * Resilient Firestore Real-Time Subscription Helper
 * Prevents Target ID collisions during offline/online transitions and
 * automatically recovers from transient Watch stream errors without crashing.
 */
import {
  Query,
  QuerySnapshot,
  DocumentData,
  onSnapshot
} from 'firebase/firestore';
import {
  OperationType,
  handleFirestoreError,
  isFirestoreOfflineMode,
  waitForFirestoreReady
} from './firebase';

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
