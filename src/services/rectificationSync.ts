/**
 * Global Species Rectification Sync Service
 * Synchronizes verified AI Botanical Inspector data & image rectifications
 * across ALL app users via Firestore ('species_rectifications') + Server Shared Cache ('/api/rectifications').
 */

import {
  collection,
  doc,
  setDoc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import {
  db,
  auth,
  OperationType,
  handleFirestoreError
} from './firebase';
import { subscribeWithRecovery } from './firestoreSync';
import { BotanicalCorrection } from '../types';
import { isStandaloneApkMode } from '../config/offlineMediaConfig';

const COLLECTION_NAME = 'species_rectifications';
const PENDING_QUEUE_KEY = 'pending_global_rectifications_v1';

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  if (cleaned.length >= 3) return cleaned;
  return `${fallbackPrefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function clampStr(val: unknown, maxLen: number): string {
  const s = String(val ?? '').trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function toFirestorePayload(corr: BotanicalCorrection, uid: string, displayName: string) {
  const docId = sanitizeId(corr.id, 'rect');
  const speciesId = sanitizeId(corr.speciesId, 'sp');
  const confidence =
    typeof corr.confidence === 'number' && !Number.isNaN(corr.confidence)
      ? Math.max(0, Math.min(100, Math.round(corr.confidence)))
      : 95;

  const payload: Record<string, any> = {
    id: docId,
    speciesId,
    speciesName: clampStr(corr.speciesName || speciesId, 250) || speciesId,
    field: clampStr(corr.field || 'keyDiagnosticFeatures', 64) || 'keyDiagnosticFeatures',
    action: clampStr(corr.action || 'AI Botanical Rectification', 300) || 'AI Rectification',
    oldValue: clampStr(corr.oldValue || 'N/A', 3000),
    newValue: clampStr(corr.newValue || 'Verified', 5000) || 'Verified',
    sourceOrReason: clampStr(corr.sourceOrReason || 'AI Botanical Inspector verification', 3000) || 'AI Verified',
    confidence,
    submittedByUid: uid,
    submittedByName: clampStr(displayName || 'वन विभाग अभ्यासक', 150) || 'Forest User',
    createdAt: serverTimestamp()
  };

  if (corr.removedImageUrl) {
    payload.removedImageUrl = clampStr(corr.removedImageUrl, 2000);
  }
  if (corr.newImageUrl) {
    payload.newImageUrl = clampStr(corr.newImageUrl, 2000);
  }
  if (corr.newPhotoAttributionSource) {
    payload.newPhotoAttributionSource = clampStr(corr.newPhotoAttributionSource, 200);
  }
  if (corr.newPhotoAttributionCaption) {
    payload.newPhotoAttributionCaption = clampStr(corr.newPhotoAttributionCaption, 500);
  }
  if (corr.userTaskPrompt) {
    payload.userTaskPrompt = clampStr(corr.userTaskPrompt, 1000);
  }

  return { docId, payload };
}

function enqueuePending(items: BotanicalCorrection[]) {
  try {
    const raw = localStorage.getItem(PENDING_QUEUE_KEY);
    const existing: BotanicalCorrection[] = raw ? JSON.parse(raw) : [];
    const map = new Map<string, BotanicalCorrection>();
    existing.forEach((c) => map.set(c.id, c));
    items.forEach((c) => map.set(c.id, c));
    localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(Array.from(map.values()).slice(-100)));
  } catch {}
}

/**
 * Publishes AI-verified rectifications to Firestore so EVERY user of the app sees them.
 * If the user is not currently signed in, queues them for sync upon login (while server cache also persists them).
 */
export async function publishRectificationsGlobally(
  corrections: BotanicalCorrection[]
): Promise<{ publishedCount: number; queuedForLogin: number }> {
  if (!Array.isArray(corrections) || corrections.length === 0) {
    return { publishedCount: 0, queuedForLogin: 0 };
  }

  const user = auth?.currentUser;
  if (!user || !db) {
    enqueuePending(corrections);
    return { publishedCount: 0, queuedForLogin: corrections.length };
  }

  let publishedCount = 0;
  for (const corr of corrections) {
    const { docId, payload } = toFirestorePayload(
      corr,
      user.uid,
      user.displayName || corr.submittedByName || 'वन विभाग अभ्यासक'
    );
    try {
      await setDoc(doc(db, COLLECTION_NAME, docId), payload);
      publishedCount++;
    } catch (error) {
      enqueuePending([corr]);
      try {
        handleFirestoreError(error, OperationType.CREATE, `${COLLECTION_NAME}/${docId}`);
      } catch {
        // Logged via handleFirestoreError; continue remaining items without crashing UI
      }
    }
  }

  return { publishedCount, queuedForLogin: Math.max(0, corrections.length - publishedCount) };
}

/**
 * Flushes any pending rectifications saved before the user signed in.
 */
export async function flushPendingRectificationsToFirestore(): Promise<number> {
  const user = auth?.currentUser;
  if (!user || !db) return 0;

  try {
    const raw = localStorage.getItem(PENDING_QUEUE_KEY);
    if (!raw) return 0;
    const pending: BotanicalCorrection[] = JSON.parse(raw);
    if (!Array.isArray(pending) || pending.length === 0) return 0;

    localStorage.removeItem(PENDING_QUEUE_KEY);
    const { publishedCount } = await publishRectificationsGlobally(pending);
    return publishedCount;
  } catch {
    return 0;
  }
}

export async function fetchServerSharedRectifications(): Promise<BotanicalCorrection[]> {
  if (isStandaloneApkMode()) return [];
  try {
    const offlineOnly = typeof localStorage !== 'undefined' && localStorage.getItem('offline_only_mode') === 'true';
    if (!navigator.onLine || offlineOnly) return [];
    const res = await fetch('/api/rectifications', { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.rectifications) ? data.rectifications : [];
  } catch {
    return [];
  }
}

function docToBotanicalCorrection(data: Record<string, any>): BotanicalCorrection {
  let ts = Date.now();
  if (data.createdAt instanceof Timestamp) {
    ts = data.createdAt.toMillis();
  } else if (typeof data.createdAt === 'number') {
    ts = data.createdAt;
  } else if (typeof data.createdAt === 'string') {
    const parsed = Date.parse(data.createdAt);
    if (!Number.isNaN(parsed)) ts = parsed;
  }

  return {
    id: String(data.id || ''),
    speciesId: String(data.speciesId || ''),
    speciesName: String(data.speciesName || ''),
    field: data.field as BotanicalCorrection['field'],
    action: String(data.action || ''),
    oldValue: String(data.oldValue || ''),
    newValue: String(data.newValue || ''),
    sourceOrReason: String(data.sourceOrReason || ''),
    timestamp: ts,
    applied: true,
    confidence: typeof data.confidence === 'number' ? data.confidence : 95,
    removedImageUrl: data.removedImageUrl ? String(data.removedImageUrl) : undefined,
    newImageUrl: data.newImageUrl ? String(data.newImageUrl) : undefined,
    newPhotoAttributionSource: data.newPhotoAttributionSource ? String(data.newPhotoAttributionSource) : undefined,
    newPhotoAttributionCaption: data.newPhotoAttributionCaption ? String(data.newPhotoAttributionCaption) : undefined,
    userTaskPrompt: data.userTaskPrompt ? String(data.userTaskPrompt) : undefined,
    submittedByName: data.submittedByName ? String(data.submittedByName) : undefined
  };
}

/**
 * Subscribes to global rectifications from BOTH server shared cache and real-time Firestore
 * so every user of the app immediately sees verified data & image updates.
 */
export function subscribeToGlobalRectifications(
  onUpdate: (rectifications: BotanicalCorrection[]) => void
): () => void {
  const mergedMap = new Map<string, BotanicalCorrection>();

  const emitMerged = () => {
    const list = Array.from(mergedMap.values()).sort((a, b) => a.timestamp - b.timestamp);
    onUpdate(list);
  };

  // 1. Fetch server-shared rectifications right away (works without login too)
  fetchServerSharedRectifications().then((serverItems) => {
    if (serverItems.length > 0) {
      serverItems.forEach((item) => {
        if (item.id && item.speciesId) mergedMap.set(item.id, item);
      });
      emitMerged();
    }
  });

  // 2. Real-time Firestore listener across all users (auto-recovers from transient stream desyncs)
  return subscribeWithRecovery(
    () => query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'asc')),
    COLLECTION_NAME,
    (snapshot) => {
      snapshot.forEach((docSnap) => {
        const item = docToBotanicalCorrection(docSnap.data());
        if (item.id && item.speciesId) {
          mergedMap.set(item.id, item);
        }
      });
      emitMerged();
    },
    { skipWhenOffline: true }
  );
}
