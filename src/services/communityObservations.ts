import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  query
} from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from './firebase';
import { subscribeWithRecovery } from './firestoreSync';

export interface CommunityObservation {
  id: string;
  speciesId?: string;
  localName: string;
  scientificName?: string;
  imageUrl: string;
  location?: string;
  notes?: string;
  userId: string;
  userName: string;
  userEmail?: string;
  userPhoto?: string;
  createdAt: string;
}

const COLLECTION_NAME = 'observations';

export async function addCommunityObservation(data: Omit<CommunityObservation, 'id' | 'createdAt' | 'userId' | 'userName' | 'userEmail' | 'userPhoto'>): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('User must be logged in with Google to upload photos and receive contributor credit.');
  }

  const observationId = `obs_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  const docRef = doc(db, COLLECTION_NAME, observationId);

  const payload: CommunityObservation = {
    id: observationId,
    speciesId: data.speciesId || '',
    localName: data.localName.trim(),
    scientificName: data.scientificName?.trim() || '',
    imageUrl: data.imageUrl,
    location: data.location?.trim() || '',
    notes: data.notes?.trim() || '',
    userId: currentUser.uid,
    userName: currentUser.displayName || 'वनस्पती अभ्यासक',
    userPhoto: currentUser.photoURL || '',
    createdAt: new Date().toISOString()
  };

  try {
    await setDoc(docRef, payload);
    return observationId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTION_NAME);
    throw error;
  }
}

export function subscribeToCommunityObservations(
  onUpdate: (observations: CommunityObservation[]) => void,
  onError?: (err: Error) => void
): () => void {
  return subscribeWithRecovery(
    () => query(collection(db, COLLECTION_NAME)),
    COLLECTION_NAME,
    (snapshot) => {
      const items: CommunityObservation[] = [];
      snapshot.forEach((docSnap) => {
        items.push(docSnap.data() as CommunityObservation);
      });
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onUpdate(items);
    },
    {
      skipWhenOffline: true,
      onOfflineSkipped: () => onUpdate([]),
      onFatalError: onError
    }
  );
}

export async function deleteCommunityObservation(observationId: string): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('User must be logged in to delete their observation.');
  }

  const docRef = doc(db, COLLECTION_NAME, observationId);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${observationId}`);
    throw error;
  }
}
