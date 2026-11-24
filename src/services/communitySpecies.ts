/**
 * Community Species Service
 * Allows users to add newly detected species from their area not present in the app's list.
 * The species is processed online via Gemini, saved to Firestore collection 'community_species',
 * and synchronized in real-time across all users of the app.
 */

import {
  collection,
  doc,
  setDoc,
  query
} from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from './firebase';
import { subscribeWithRecovery } from './firestoreSync';
import { GrassSpecies } from '../types';
import { dbService } from './db';

const COLLECTION_NAME = 'community_species';

export interface AddNewSpeciesParams {
  localName: string;
  scientificName?: string;
  location?: string;
  notes?: string;
  photoUrl?: string;
}

export interface CommunitySpeciesRecord extends GrassSpecies {
  addedByUserId: string;
  addedByUserName: string;
  createdAt: string;
}

/**
 * 1. Process new species online via Gemini AI (auto-classifies category + Vision-verified photo lookup)
 */
export async function processNewSpeciesOnline(params: AddNewSpeciesParams): Promise<GrassSpecies> {
  const response = await fetch('/api/gemini/process-new-species', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(params)
  });

  if (!response.ok) {
    throw new Error(`Failed to process species online (status: ${response.status})`);
  }

  const data = await response.json();
  if (!data.success || !data.species) {
    throw new Error(data.error || 'Failed to extract botanical profile');
  }

  return data.species;
}

function stripUndefinedFields<T extends Record<string, any>>(obj: T): T {
  const clean: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    if (Array.isArray(v)) {
      clean[k] = v.filter((item) => item !== undefined);
    } else if (v && typeof v === 'object') {
      clean[k] = stripUndefinedFields(v);
    } else {
      clean[k] = v;
    }
  }
  return clean as T;
}

/**
 * 2. Save new species locally + publish to Firestore when signed in so all users receive it
 */
export async function publishCommunitySpecies(speciesData: GrassSpecies): Promise<string> {
  const speciesId =
    speciesData.id || `sp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const normalizedSpecies: GrassSpecies = {
    ...speciesData,
    id: speciesId,
    isDynamicallyLoaded: true
  };

  // Always save locally in IndexedDB first so offline/non-signed-in field additions also display immediately
  try {
    await dbService.saveDynamicSpecies(normalizedSpecies);
  } catch (e) {
    console.warn('Could not save new species to local IndexedDB:', e);
  }

  const currentUser = auth.currentUser;
  if (!currentUser) {
    return speciesId;
  }

  const docRef = doc(db, COLLECTION_NAME, speciesId);
  const payload = stripUndefinedFields<CommunitySpeciesRecord>({
    ...normalizedSpecies,
    id: speciesId,
    addedByUserId: currentUser.uid,
    addedByUserName: currentUser.displayName || 'वनस्पती अभ्यासक',
    createdAt: new Date().toISOString()
  });

  try {
    await setDoc(docRef, payload);
    return speciesId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTION_NAME);
    throw error;
  }
}

/**
 * 3. Subscribe to real-time Community Species across all users
 */
export function subscribeToCommunitySpecies(
  onUpdate: (speciesList: CommunitySpeciesRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  return subscribeWithRecovery(
    () => query(collection(db, COLLECTION_NAME)),
    COLLECTION_NAME,
    (snapshot) => {
      const items: CommunitySpeciesRecord[] = [];
      snapshot.forEach((docSnap) => {
        items.push(docSnap.data() as CommunitySpeciesRecord);
      });
      onUpdate(items);
    },
    {
      skipWhenOffline: true,
      onFatalError: onError
    }
  );
}
