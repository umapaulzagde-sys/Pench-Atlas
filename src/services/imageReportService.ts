/**
 * Image Report & AI Botanical Rectification Service
 * Handles user reports on wrong/suspect species images, calls Gemini 3.8 Flash,
 * rectifies the botanical photograph online, and logs the change to IndexedDB & Firestore.
 */

import { GrassSpecies, GrassPhoto, BotanicalCorrection } from '../types';
import { dbService } from './db';
import { collection, doc, setDoc } from 'firebase/firestore';
import { db, auth } from './firebase';
import { publishRectificationsGlobally } from './rectificationSync';
import { isStandaloneApkMode } from '../config/offlineMediaConfig';

export type ImageSlotType =
  | 'hero'
  | 'gallery'
  | 'seed'
  | 'tree_monsoon_photo'
  | 'tree_winter_photo'
  | 'tree_summer_photo'
  | 'tree_trunk_photo'
  | 'tree_leaves_photo'
  | 'tree_flowers_photo'
  | 'tree_fruit_photo';

export interface ImageReportRequest {
  speciesId: string;
  scientificName: string;
  marathiName: string;
  family?: string;
  plantType?: string;
  reportedImageUrl: string;
  userReason: string;
  imageType?: ImageSlotType;
  district?: string;
  state?: string;
}

export interface ImageReportResult {
  speciesId: string;
  imageType?: ImageSlotType;
  isRectified: boolean;
  aiVerdict: string;
  aiVerdictEnglish?: string;
  rectifiedImageUrl: string;
  thumbnailUrl: string;
  attribution: {
    photographer: string;
    license: string;
    source: string;
    caption: string;
  };
  confidence: number;
  groundingSources: string[];
  timestamp: number;
}

const TREE_SLOT_FIELD_MAP: Record<
  string,
  { group: 'treeSeasons' | 'treeParts'; key: string; labelMr: string }
> = {
  tree_monsoon_photo: { group: 'treeSeasons', key: 'monsoon', labelMr: 'पावसाळा वृक्ष फोटो' },
  tree_winter_photo: { group: 'treeSeasons', key: 'winter', labelMr: 'हिवाळा वृक्ष फोटो' },
  tree_summer_photo: { group: 'treeSeasons', key: 'summer', labelMr: 'उन्हाळा वृक्ष फोटो' },
  tree_trunk_photo: { group: 'treeParts', key: 'trunk', labelMr: 'खोड व साल फोटो' },
  tree_leaves_photo: { group: 'treeParts', key: 'leaves', labelMr: 'पाने फोटो' },
  tree_flowers_photo: { group: 'treeParts', key: 'flowers', labelMr: 'फुले फोटो' },
  tree_fruit_photo: { group: 'treeParts', key: 'fruit', labelMr: 'फळ / शेंग फोटो' }
};

/**
 * Report a suspicious or incorrect species/part image to the AI Botanical Inspector.
 * The AI Inspector investigates online via Vision + botanical web search, removes suspect URLs,
 * attaches ONLY Vision-verified replacements (never wrong images), and syncs IndexedDB + Firestore.
 */
export async function reportAndRectifySpeciesImage(
  req: ImageReportRequest,
  currentSpeciesObj?: GrassSpecies
): Promise<ImageReportResult> {
  if (isStandaloneApkMode()) {
    throw new Error('Online AI image verification is disabled in standalone offline APK mode.');
  }
  const response = await fetch('/api/gemini/verify-and-rectify-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(req)
  });

  if (!response.ok) {
    throw new Error(`Failed to verify image with AI Inspector: ${response.statusText}`);
  }

  const result: ImageReportResult = await response.json();
  const slotType = req.imageType || 'hero';
  const isSeed = slotType === 'seed';
  const treeSlotInfo = TREE_SLOT_FIELD_MAP[slotType];

  // 1. Remove & permanently block the reported wrong image URL so it never renders again
  if (req.reportedImageUrl) {
    try {
      await dbService.removeSpeciesImageByUrl(req.speciesId, req.reportedImageUrl);
    } catch (e) {
      console.warn('Failed removing reported photo from IndexedDB:', e);
    }
  }

  // 2. Save the Vision-verified replacement photo (or clear wrong slot if none passed Vision)
  if (isSeed) {
    if (result.rectifiedImageUrl) {
      try {
        localStorage.setItem(
          `rectified_seed_photo_${req.speciesId}`,
          JSON.stringify({
            photoUrl: result.rectifiedImageUrl,
            thumbnailUrl: result.thumbnailUrl || result.rectifiedImageUrl,
            attribution: result.attribution,
            updatedAt: Date.now()
          })
        );
      } catch {}
    } else {
      try {
        localStorage.removeItem(`rectified_seed_photo_${req.speciesId}`);
      } catch {}
    }
  } else if (treeSlotInfo) {
    try {
      const existingDyn = (await dbService.getAllDynamicSpecies()).find((s) => s.id === req.speciesId);
      const baseSpecies = existingDyn || currentSpeciesObj;
      if (baseSpecies) {
        const updatedSp: any = { ...baseSpecies };
        const existingGroup = { ...(updatedSp[treeSlotInfo.group] || {}) };
        const existingSlot = { ...(existingGroup[treeSlotInfo.key] || {}) };
        existingGroup[treeSlotInfo.key] = {
          ...existingSlot,
          url: result.rectifiedImageUrl || '',
          thumbnailUrl: result.thumbnailUrl || result.rectifiedImageUrl || '',
          photographer: result.attribution?.photographer || existingSlot.photographer || 'AI Verified',
          license: result.attribution?.license || existingSlot.license || 'CC BY-SA 4.0',
          source: result.attribution?.source || 'AI Botanical Inspector'
        };
        updatedSp[treeSlotInfo.group] = existingGroup;
        await dbService.saveDynamicSpecies(updatedSp);
      }
    } catch (e) {
      console.warn('Failed updating tree slot photo in IndexedDB:', e);
    }
  } else if (result.rectifiedImageUrl) {
    const photoRecord: GrassPhoto = {
      id: `rectified_photo_${req.speciesId}_${Date.now()}`,
      speciesId: req.speciesId,
      url: result.rectifiedImageUrl,
      thumbnailUrl: result.thumbnailUrl || result.rectifiedImageUrl,
      attribution: {
        photographer: result.attribution.photographer,
        license: result.attribution.license,
        source: result.attribution.source,
        caption: result.attribution.caption
      },
      isManualUpload: false,
      addedAt: Date.now()
    };

    try {
      await dbService.savePhoto(photoRecord);
    } catch (e) {
      console.warn('Failed to save rectified photo to IndexedDB:', e);
    }
  }

  // Notify open views (SpeciesDetail / App) to refresh species state immediately
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('botanical-species-rectified', {
        detail: {
          speciesId: req.speciesId,
          imageType: slotType,
          rectifiedImageUrl: result.rectifiedImageUrl || '',
          thumbnailUrl: result.thumbnailUrl || '',
          removedImageUrl: req.reportedImageUrl
        }
      })
    );
  }

  // 3. Log the correction to the AI Inspector Dashboard in localStorage
  const fieldName: BotanicalCorrection['field'] = isSeed
    ? 'seed_photo'
    : treeSlotInfo
    ? (slotType as BotanicalCorrection['field'])
    : 'photo_removed';

  const slotLabelMr = isSeed
    ? 'बियाणे फोटो'
    : treeSlotInfo
    ? treeSlotInfo.labelMr
    : 'प्रजाती फोटो';

  const correctionEntry: BotanicalCorrection = {
    id: `corr_img_${req.speciesId}_${Date.now()}`,
    speciesId: req.speciesId,
    speciesName: `${req.marathiName} (${req.scientificName})`,
    field: fieldName,
    action: result.rectifiedImageUrl
      ? `✅ चुकीचा ${slotLabelMr} काढला व अस्सल फोटो लागू केला`
      : `🚫 चुकीचा ${slotLabelMr} काढून टाकला (अस्सल फोटो न मिळाल्यास चुकीचा फोटो लावला नाही)`,
    oldValue: `काढलेला फोटो: ${req.reportedImageUrl || 'N/A'} (${req.userReason})`,
    newValue: result.rectifiedImageUrl
      ? `नवीन प्रमाणित छायाचित्र: ${result.attribution.caption} [${result.attribution.source}]`
      : 'चुकीचा फोटो पूर्णपणे काढला गेला.',
    sourceOrReason: result.aiVerdict,
    timestamp: Date.now(),
    applied: true,
    confidence: result.confidence,
    removedImageUrl: req.reportedImageUrl,
    newImageUrl: result.rectifiedImageUrl,
    newPhotoAttributionSource: result.attribution?.source,
    newPhotoAttributionCaption: result.attribution?.caption,
    userTaskPrompt: req.userReason
  };

  try {
    const existingRaw = localStorage.getItem('ai_botanical_corrections_log_v3');
    const existing: BotanicalCorrection[] = existingRaw ? JSON.parse(existingRaw) : [];
    const updated = [correctionEntry, ...existing];
    localStorage.setItem('ai_botanical_corrections_log_v3', JSON.stringify(updated));
  } catch {}

  // Publish globally to Firestore species_rectifications so all users see the fixed photo
  publishRectificationsGlobally([correctionEntry]).catch(() => {});

  // 3. Persist report to Firestore if user is authenticated / online
  try {
    if (db && auth && auth.currentUser) {
      const reportId = `report_${req.speciesId}_${Date.now()}`;
      await setDoc(doc(collection(db, 'image_reports'), reportId), {
        id: reportId,
        speciesId: req.speciesId,
        speciesName: req.marathiName,
        scientificName: req.scientificName,
        reportedImageUrl: req.reportedImageUrl,
        userReason: req.userReason,
        status: 'rectified',
        aiVerdict: result.aiVerdict,
        rectifiedImageUrl: result.rectifiedImageUrl,
        rectifiedThumbnailUrl: result.thumbnailUrl,
        reportedByUserId: auth.currentUser.uid,
        reportedByUserName: auth.currentUser.displayName || 'Field Study Contributor',
        createdAt: new Date().toISOString()
      });
    }
  } catch (err) {
    console.warn('Firestore image_report sync skipped or offline:', err);
  }

  return result;
}
