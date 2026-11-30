/**
 * Custom & Community Species Service
 * Allows ANY user (zero login required — Web, PWA, and Standalone Android APK) to add
 * a new species in ANY category (Grass, Legume, Forest Tree, Medicinal, Weed, Climber/Vanda,
 * Fungi/Algae/Lichens) and automatically syncs it to Cloud Firestore (`community_species`)
 * so it is immediately visible to ALL users in real time.
 */

import {
  collection,
  doc,
  setDoc,
  query
} from 'firebase/firestore';
import { db, auth, isFirestoreOfflineMode, OperationType, handleFirestoreError } from './firebase';
import { subscribeWithRecovery } from './firestoreSync';
import { GrassSpecies, PhotoAttribution } from '../types';
import { dbService } from './db';
import { isStandaloneApkMode } from '../config/offlineMediaConfig';

const COLLECTION_NAME = 'community_species';
const PENDING_SPECIES_QUEUE_KEY = 'pench_pending_community_species_v1';

const VALID_PLANT_TYPES = new Set([
  'grass',
  'legume',
  'tree',
  'medicinal',
  'weed',
  'climber_parasite',
  'fungi_algae_lichen'
]);

const VALID_PALATABILITY = new Set(['High', 'Medium', 'Low', 'Unpalatable']);

export interface AddNewSpeciesParams {
  query?: string;
  localName?: string;
  scientificName?: string;
  preferredCategory?: 'auto' | 'grass' | 'legume' | 'tree' | 'medicinal' | 'weed' | 'climber_parasite' | 'fungi_algae_lichen';
  location?: string;
  notes?: string;
  photoUrl?: string;
}

export interface ProcessedSpeciesResult {
  species: GrassSpecies;
  galleryPhotos: Array<{
    url: string;
    thumbnailUrl?: string;
    attribution?: PhotoAttribution;
  }>;
  isAiEnriched?: boolean;
  photoVerified?: boolean;
}

export interface CommunitySpeciesRecord extends GrassSpecies {
  addedByUserId: string;
  addedByUserName: string;
  createdAt: string;
}

function capStr(val: unknown, maxLen: number): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  if (!trimmed) return undefined;
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

function sanitizeSpeciesId(rawId: string | undefined, scientificName: string, marathiName: string): string {
  const base = (rawId || scientificName || marathiName || `species_${Date.now()}`)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 96);
  const safeBase = base.length >= 2 ? base : `sp_${Date.now()}`;
  return safeBase.slice(0, 128);
}

function normalizePlantType(
  rawType: string | undefined,
  preferred?: AddNewSpeciesParams['preferredCategory']
): GrassSpecies['plantType'] {
  if (rawType && VALID_PLANT_TYPES.has(rawType)) {
    return rawType as GrassSpecies['plantType'];
  }
  if (preferred && preferred !== 'auto' && VALID_PLANT_TYPES.has(preferred)) {
    return preferred;
  }
  return 'grass';
}

function defaultFamilyForCategory(plantType: GrassSpecies['plantType']): string {
  switch (plantType) {
    case 'grass':
      return 'Poaceae';
    case 'legume':
      return 'Fabaceae';
    case 'tree':
      return 'Forest Tree Flora';
    case 'medicinal':
      return 'Medicinal Flora';
    case 'climber_parasite':
      return 'Climber / Parasitic Flora';
    case 'fungi_algae_lichen':
      return 'Fungi / Algae / Lichen';
    case 'weed':
      return 'Regional Weed Flora';
    default:
      return 'Botanical Flora';
  }
}

/**
 * Fetches verified public botanical photo & taxonomy directly from iNaturalist public REST API
 * (zero API keys, safe inside Standalone Android APK when online).
 */
async function fetchPublicInatTaxon(searchQuery: string): Promise<{
  scientificName?: string;
  englishName?: string;
  photoUrl?: string;
  attribution?: PhotoAttribution;
} | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const res = await fetch(
      `https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(searchQuery)}&per_page=3`,
      { signal: AbortSignal.timeout(7000) }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const first = Array.isArray(data?.results) ? data.results[0] : null;
    if (!first) return null;
    const photoUrl = first.default_photo?.medium_url || first.default_photo?.url || '';
    return {
      scientificName: typeof first.name === 'string' ? first.name : undefined,
      englishName: typeof first.preferred_common_name === 'string' ? first.preferred_common_name : undefined,
      photoUrl: typeof photoUrl === 'string' && photoUrl.startsWith('https://') ? photoUrl : undefined,
      attribution: photoUrl
        ? {
            photographer: String(first.default_photo?.attribution || 'iNaturalist Observer').slice(0, 120),
            license: String(first.default_photo?.license_code || 'CC BY-NC').toUpperCase(),
            source: 'iNaturalist'
          }
        : undefined
    };
  } catch {
    return null;
  }
}

/**
 * Builds a complete, schema-safe species record directly on-device (for Standalone APK or offline mode)
 * with optional public iNaturalist photo enrichment when online (ZERO Gemini API keys).
 */
async function buildDirectSpeciesProfile(params: AddNewSpeciesParams): Promise<ProcessedSpeciesResult> {
  const queryText = (params.query || params.scientificName || params.localName || '').trim();
  const plantType = normalizePlantType(undefined, params.preferredCategory);
  const inatHit = await fetchPublicInatTaxon(queryText);

  const scientificName =
    params.scientificName?.trim() ||
    inatHit?.scientificName ||
    queryText;
  const marathiName =
    params.localName?.trim() ||
    queryText;
  const englishName =
    inatHit?.englishName ||
    params.localName?.trim() ||
    queryText;
  const family = defaultFamilyForCategory(plantType);
  const id = sanitizeSpeciesId(
    `community_${scientificName}_${Date.now().toString(36)}`,
    scientificName,
    marathiName
  );

  const localNames = Array.from(
    new Set([marathiName, englishName, queryText].map((s) => s.trim()).filter(Boolean))
  ).slice(0, 10);

  const region = (params.location || 'पेंच / नागपूर, विदर्भ').trim();
  const userNotes = (params.notes || '').trim();

  const species: GrassSpecies = {
    id,
    scientificName,
    marathiName,
    englishName,
    localNames,
    family,
    subfamily: '',
    tribe: '',
    habit:
      plantType === 'tree'
        ? 'स्थानिक वनवृक्ष (Forest Tree)'
        : plantType === 'climber_parasite'
        ? 'वेल / परजीवी वनस्पती (Climber / Parasite)'
        : plantType === 'fungi_algae_lichen'
        ? 'बुरशी / शैवाल / दगडफूल (Fungi / Algae / Lichen)'
        : plantType === 'medicinal'
        ? 'औषधी वनस्पती / रोपटे (Medicinal Herb/Plant)'
        : plantType === 'legume'
        ? 'द्विदल शिंबी वनस्पती (Legume)'
        : plantType === 'weed'
        ? 'क्षेत्रीय तण प्रजाती (Weed)'
        : 'स्थानिक गवत प्रजाती (Grass)',
    heightRange: plantType === 'tree' ? '6–18 m' : '0.3–1.5 m',
    palatability: plantType === 'weed' ? 'Low' : 'Medium',
    nutritiveValue: userNotes || 'क्षेत्रीय निरीक्षकांनी जोडलेली नवीन नोंद.',
    ecologicalRole: `पेंच व विदर्भ परिसरातील (${region}) स्थानिक जैवविविधतेचा घटक.`,
    habitat: region,
    distributionInMH: `${region}, महाराष्ट्र`,
    floweringSeason: 'पावसाळा ते हिवाळा (Jul–Dec)',
    keyDiagnosticFeatures: userNotes || `${marathiName} (${scientificName}) — क्षेत्रीय निरीक्षण नोंद.`,
    ligule: plantType === 'grass' ? 'मेम्ब्रेनस / केसाळ (तपासणी सुरू)' : 'लागू नाही',
    auricle: plantType === 'grass' ? 'लहान किंवा अनुपस्थित' : 'लागू नाही',
    collar: plantType === 'grass' ? 'स्पष्ट व मऊ' : 'लागू नाही',
    leafBladeFeel: 'smooth',
    inflorescenceLook: 'panicle_open',
    seedAppearance: 'स्थानिक वनस्पती बी / फळ नोंद.',
    seedCharacteristics: userNotes || 'क्षेत्रीय निरीक्षण नोंद.',
    plantType,
    customRegion: region,
    defaultPhotoUrl: params.photoUrl || inatHit?.photoUrl || '',
    photoAttribution: inatHit?.attribution || {
      photographer: 'Field Contributor',
      license: 'CC BY-NC',
      source: 'Community Field Contribution'
    },
    isDynamicallyLoaded: true,
    isLocalMaharashtra: true,
    createdAt: new Date().toISOString()
  };

  return {
    species,
    galleryPhotos: inatHit?.photoUrl
      ? [{ url: inatHit.photoUrl, thumbnailUrl: inatHit.photoUrl, attribution: inatHit.attribution }]
      : [],
    isAiEnriched: false,
    photoVerified: Boolean(inatHit?.photoUrl)
  };
}

/**
 * 1. Auto-fill & classify new species:
 *    - In desktop/web preview when online: uses `/api/gemini/process-new-species`, with seamless fallback.
 *    - In standalone Android APK or offline: builds directly on-device (plus public iNaturalist lookup when online, zero Gemini API keys).
 */
export async function processNewSpeciesOnline(
  params: AddNewSpeciesParams
): Promise<ProcessedSpeciesResult> {
  if (!isStandaloneApkMode() && typeof navigator !== 'undefined' && navigator.onLine) {
    try {
      const response = await fetch('/api/gemini/process-new-species', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(params)
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data?.success && data?.species) {
        const sp = data.species as GrassSpecies;
        // Respect explicit user category choice if user did not pick 'auto'
        if (params.preferredCategory && params.preferredCategory !== 'auto') {
          sp.plantType = params.preferredCategory;
        }
        return {
          species: sp,
          galleryPhotos: Array.isArray(data.galleryPhotos) ? data.galleryPhotos : [],
          isAiEnriched: Boolean(data.isAiEnriched),
          photoVerified: Boolean(data.photoVerified)
        };
      }
    } catch {
      // Fall through cleanly to direct builder
    }
  }

  return buildDirectSpeciesProfile(params);
}

/**
 * Fetch all zero-login user-added species persisted on the preview server (web preview only)
 */
export async function fetchServerCustomSpecies(): Promise<GrassSpecies[]> {
  if (isStandaloneApkMode()) return [];
  try {
    const res = await fetch('/api/custom-species', { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.species) ? data.species : [];
  } catch {
    return [];
  }
}

/**
 * Persist a user-added species to the preview server shared catalog (web preview only)
 */
export async function saveServerCustomSpecies(speciesData: GrassSpecies): Promise<boolean> {
  if (isStandaloneApkMode()) return false;
  try {
    const res = await fetch('/api/custom-species', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ species: speciesData })
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Strictly builds a Firestore-validated CommunitySpecies payload matching every field,
 * type, enum, and maxLength boundary in `firestore.rules` -> `isValidCommunitySpecies(data)`.
 */
function buildValidatedFirestorePayload(
  speciesData: GrassSpecies,
  observerName?: string
): CommunitySpeciesRecord {
  const currentUser = auth.currentUser;
  const scientificName = capStr(speciesData.scientificName, 200) || capStr(speciesData.marathiName, 200) || 'Unknown species';
  const marathiName = capStr(speciesData.marathiName, 200) || scientificName;
  const speciesId = sanitizeSpeciesId(speciesData.id, scientificName, marathiName);
  const plantType = normalizePlantType(speciesData.plantType);
  const palatability = VALID_PALATABILITY.has(String(speciesData.palatability || ''))
    ? (speciesData.palatability as GrassSpecies['palatability'])
    : 'Medium';
  const family = capStr(speciesData.family, 120) || defaultFamilyForCategory(plantType);
  const createdAt = capStr(speciesData.createdAt, 64) || new Date().toISOString();
  const addedByUserId = currentUser?.uid ? currentUser.uid.slice(0, 128) : 'community_guest';
  const addedByUserName =
    capStr(currentUser?.displayName || observerName || speciesData.addedByUserName, 150) ||
    'वनस्पती अभ्यासक (Field Observer)';

  const rawLocalNames = Array.isArray(speciesData.localNames)
    ? speciesData.localNames
        .filter((n): n is string => typeof n === 'string' && n.trim().length > 0)
        .map((n) => n.trim().slice(0, 80))
        .slice(0, 20)
    : [];

  const record: Record<string, unknown> = {
    id: speciesId,
    scientificName,
    marathiName,
    family,
    palatability,
    plantType,
    isDynamicallyLoaded: true,
    isLocalMaharashtra: true,
    addedByUserId,
    addedByUserName,
    createdAt
  };

  const assignOpt = (key: string, value: unknown, maxLen: number) => {
    const capped = capStr(value, maxLen);
    if (capped !== undefined) record[key] = capped;
  };

  assignOpt('englishName', speciesData.englishName, 200);
  if (rawLocalNames.length > 0) record.localNames = rawLocalNames;
  assignOpt('subfamily', speciesData.subfamily, 120);
  assignOpt('tribe', speciesData.tribe, 120);
  assignOpt('habit', speciesData.habit, 300);
  assignOpt('heightRange', speciesData.heightRange, 120);
  assignOpt('nutritiveValue', speciesData.nutritiveValue, 1000);
  assignOpt('ecologicalRole', speciesData.ecologicalRole, 1000);
  assignOpt('habitat', speciesData.habitat, 500);
  assignOpt('distributionInMH', speciesData.distributionInMH, 500);
  assignOpt('floweringSeason', speciesData.floweringSeason, 200);
  assignOpt('keyDiagnosticFeatures', speciesData.keyDiagnosticFeatures, 2000);
  assignOpt('ligule', speciesData.ligule, 500);
  assignOpt('auricle', speciesData.auricle, 500);
  assignOpt('collar', speciesData.collar, 500);
  assignOpt('leafBladeFeel', speciesData.leafBladeFeel, 80);
  assignOpt('inflorescenceLook', speciesData.inflorescenceLook, 80);
  assignOpt('seedAppearance', speciesData.seedAppearance, 2000);
  assignOpt('seedCharacteristics', speciesData.seedCharacteristics, 2000);
  assignOpt('medicinalUses', speciesData.medicinalUses, 2000);
  assignOpt('medicinalUsesMr', speciesData.medicinalUsesMr, 2000);
  assignOpt('treeCategory', speciesData.treeCategory, 60);
  assignOpt('weedCategory', speciesData.weedCategory, 60);
  assignOpt('customRegion', speciesData.customRegion, 200);

  // Only persist compact HTTPS photo URLs in Firestore (never huge data URIs)
  if (
    typeof speciesData.defaultPhotoUrl === 'string' &&
    /^https?:\/\//i.test(speciesData.defaultPhotoUrl.trim()) &&
    speciesData.defaultPhotoUrl.trim().length <= 2000
  ) {
    record.defaultPhotoUrl = speciesData.defaultPhotoUrl.trim();
  }

  return record as unknown as CommunitySpeciesRecord;
}

function enqueuePendingSpecies(payload: CommunitySpeciesRecord): void {
  try {
    const raw = localStorage.getItem(PENDING_SPECIES_QUEUE_KEY);
    const list: CommunitySpeciesRecord[] = raw ? JSON.parse(raw) : [];
    const deduped = list.filter((item) => item.id !== payload.id);
    deduped.push(payload);
    localStorage.setItem(PENDING_SPECIES_QUEUE_KEY, JSON.stringify(deduped.slice(-50)));
  } catch {}
}

/**
 * Automatically flushes any species added while offline up to Cloud Firestore
 * as soon as the device reconnects, so every user receives them.
 */
export async function flushPendingCommunitySpecies(): Promise<number> {
  if (isFirestoreOfflineMode()) return 0;
  let list: CommunitySpeciesRecord[] = [];
  try {
    const raw = localStorage.getItem(PENDING_SPECIES_QUEUE_KEY);
    list = raw ? JSON.parse(raw) : [];
  } catch {
    return 0;
  }
  if (!Array.isArray(list) || list.length === 0) return 0;

  const remaining: CommunitySpeciesRecord[] = [];
  let flushed = 0;

  for (const item of list) {
    try {
      const payload = buildValidatedFirestorePayload(item, item.addedByUserName);
      const docRef = doc(db, COLLECTION_NAME, payload.id);
      await setDoc(docRef, payload);
      flushed += 1;
    } catch {
      remaining.push(item);
    }
  }

  try {
    if (remaining.length === 0) {
      localStorage.removeItem(PENDING_SPECIES_QUEUE_KEY);
    } else {
      localStorage.setItem(PENDING_SPECIES_QUEUE_KEY, JSON.stringify(remaining));
    }
  } catch {}

  return flushed;
}

/**
 * 2. Save new species locally AND publish globally to Cloud Firestore (`community_species`)
 *    so EVERY user across Web, PWA, and Standalone Android APK sees it immediately in its category!
 */
export async function publishCommunitySpecies(
  speciesData: GrassSpecies,
  observerName?: string
): Promise<{ speciesId: string; syncedToCloud: boolean }> {
  const payload = buildValidatedFirestorePayload(speciesData, observerName);
  const normalizedSpecies: GrassSpecies = {
    ...speciesData,
    ...payload
  };

  // 1. Always save locally in IndexedDB immediately so the contributor sees it right away
  try {
    await dbService.saveDynamicSpecies(normalizedSpecies);
  } catch (e) {
    console.warn('Could not save new species to local IndexedDB:', e);
  }

  // 2. Mirror to preview server catalog when running in web preview mode
  await saveServerCustomSpecies(normalizedSpecies).catch(() => false);

  // 3. Publish globally to Cloud Firestore for ALL users (works with OR without login!)
  if (isFirestoreOfflineMode()) {
    enqueuePendingSpecies(payload);
    return { speciesId: payload.id, syncedToCloud: false };
  }

  const docRef = doc(db, COLLECTION_NAME, payload.id);
  try {
    await setDoc(docRef, payload);
    return { speciesId: payload.id, syncedToCloud: true };
  } catch (error) {
    // Queue for automatic retry when connection/rules succeed, and log structured error
    enqueuePendingSpecies(payload);
    try {
      handleFirestoreError(error, OperationType.CREATE, `${COLLECTION_NAME}/${payload.id}`);
    } catch {
      // Non-fatal to local UX — species is already saved locally & queued for retry
    }
    return { speciesId: payload.id, syncedToCloud: false };
  }
}

/**
 * 3. Subscribe to real-time Community Species across ALL users in every category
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
        const data = docSnap.data() as CommunitySpeciesRecord;
        if (data && data.id && data.scientificName) {
          items.push({
            ...data,
            plantType: normalizePlantType(data.plantType),
            isDynamicallyLoaded: true
          });
        }
      });
      onUpdate(items);
    },
    {
      skipWhenOffline: true,
      onFatalError: onError
    }
  );
}
