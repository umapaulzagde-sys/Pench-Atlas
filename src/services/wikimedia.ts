/**
 * Multi-Website Botanical Photo Service
 * Aggregates authentic botanical photographs from:
 *   1. iNaturalist (research-grade field observations & taxon photos)
 *   2. GBIF (Kew Gardens, BSI, India Biodiversity Portal, CSIRO herbarium & field records)
 *   3. Wikipedia REST API (species primary imagery)
 *   4. Wikimedia Commons API (open CC/PD botanical archives)
 * Automatically caches verified photos in IndexedDB for offline field use.
 */

import { GrassPhoto } from '../types';
import { dbService } from './db';
import { isINaturalistPhotoUrl, sortPhotosByPriority } from '../data/speciesPhotoIndex';
import { isHerbariumOrDiagramAsset } from '../utils/photoQualityFilter';

const VALID_LICENSES = ['cc0', 'public domain', 'cc by', 'cc by-sa', 'cc-by', 'cc-by-sa', 'cc by-nc', 'pd'];

export interface WikimediaFetchResult {
  photos: GrassPhoto[];
  error?: string;
}

const NON_BOTANICAL_KEYWORDS = [
  'map', 'dist-map', 'distribution', 'carte', 'karte', 'locator',
  'chart', 'diagram', 'graph', 'baltimore', 'nactu', 'microscope',
  'quarantine', 'flag', 'stamp', 'envelope', 'herbarium_box', '.pdf',
  '.djvu', '.tif', '.tiff', 'fungicoll', 'bsmfungicoll',
  'catalogue_of_queensland', 'florula_mortolensis', 'special:filepath',
  'iseilema_vaginiflorum_habit', 'iseilema_membranaceum', 'iseilema_macratherum'
];

/**
 * Purges placeholder SVG illustrations, broken HTTP-only URLs, PDFs, DJVUs, TIFFs, maps, or wrong placeholders from photo cache
 */
export async function purgeSvgPhotosFromCache(): Promise<void> {
  try {
    const all = await dbService.getAllPhotos();
    for (const p of all) {
      const urlLower = (p.url || '').toLowerCase();
      const capLower = (p.attribution?.caption || '').toLowerCase();
      const metaText = `${p.attribution?.caption || ''} ${p.attribution?.photographer || ''} ${p.attribution?.source || ''}`;
      const isMapOrBad =
        isHerbariumOrDiagramAsset(p.url, metaText) ||
        NON_BOTANICAL_KEYWORDS.some(k => urlLower.includes(k) || capLower.includes(k));
      const isInsecureHttp = urlLower.startsWith('http://');
      const isWrongCrysopogonCopy = p.speciesId !== 'chrysopogon_fulvus' && urlLower.includes('crysopogan_fulvus');

      if (
        !p.url ||
        isInsecureHttp ||
        isWrongCrysopogonCopy ||
        p.url.startsWith('data:image/svg+xml') ||
        isMapOrBad ||
        (p.url.includes('/commons/thumb/') && !p.url.includes('?') && p.url.includes('1024px-')) ||
        (p.url.includes('/commons/thumb/') && !p.url.includes('?') && p.url.includes('400px-'))
      ) {
        await dbService.deletePhoto(p.id);
      }
    }
  } catch (e) {
    console.warn('Error purging broken/SVG/PDF/map photos from cache:', e);
  }
}

function cleanHtml(raw: string): string {
  if (!raw) return '';
  return raw.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
}

function isCleanPhotoUrl(url: string, contextText = '', speciesId = ''): boolean {
  if (!url) return false;
  if (!url.startsWith('https://') && !url.startsWith('data:image/jpeg') && !url.startsWith('data:image/png') && !url.startsWith('data:image/webp') && !url.startsWith('blob:')) {
    return false;
  }
  if (dbService.isImageUrlBlocked(url)) return false;
  const lower = url.toLowerCase();
  const ctxLower = contextText.toLowerCase();
  if (lower.startsWith('data:image/svg+xml') || lower.includes('.svg') || lower.includes('.pdf')) {
    return false;
  }
  if (speciesId && speciesId !== 'chrysopogon_fulvus' && lower.includes('crysopogan_fulvus')) {
    return false;
  }
  if (isHerbariumOrDiagramAsset(url, contextText)) {
    return false;
  }
  return !NON_BOTANICAL_KEYWORDS.some(k => lower.includes(k) || ctxLower.includes(k));
}

/**
 * Direct client-side fallback querying iNaturalist + Wikimedia Commons directly
 * in case the backend aggregator route is offline or unreachable.
 */
async function fetchClientDirectMultiSource(
  speciesId: string,
  scientificName: string
): Promise<GrassPhoto[]> {
  const results: GrassPhoto[] = [];
  const seen = new Set<string>();
  const queryTerm = scientificName.trim();

  const pushUnique = (photo: GrassPhoto) => {
    if (!photo.url || !isCleanPhotoUrl(photo.url, photo.attribution?.caption, speciesId)) return;
    if (seen.has(photo.url)) return;
    seen.add(photo.url);
    results.push(photo);
  };

  // A. iNaturalist API (CORS-enabled Plantae research-grade biodiversity photo archive)
  try {
    const tRes = await fetch(
      `https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(queryTerm)}&rank=species,subspecies,variety&per_page=3`
    );
    let taxonIdParam = `taxon_name=${encodeURIComponent(queryTerm)}`;
    let matchedPlantTaxon: any = null;
    if (tRes.ok) {
      const tData = await tRes.json();
      matchedPlantTaxon = (tData?.results || []).find(
        (t: any) => (t.iconic_taxon_name || '') === 'Plantae'
      );
      if (matchedPlantTaxon?.id) taxonIdParam = `taxon_id=${matchedPlantTaxon.id}`;
    }
    const appendINatObservations = async (qualityParam: string) => {
      const inatRes = await fetch(
        `https://api.inaturalist.org/v1/observations?${taxonIdParam}&photos=true${qualityParam}&per_page=5&order_by=votes`
      );
      if (!inatRes.ok) return;
      const inatData = await inatRes.json();
      for (const obs of inatData?.results || []) {
        const ph = obs?.photos?.[0];
        if (!ph?.url) continue;
        const largeUrl = ph.url.replace('square.', 'large.');
        const medUrl = ph.url.replace('square.', 'medium.');
        pushUnique({
          id: `inat_${obs.id}_${ph.id || Math.random().toString(36).substring(2, 6)}`,
          speciesId,
          url: largeUrl,
          thumbnailUrl: medUrl,
          attribution: {
            photographer: obs.user?.name || obs.user?.login || 'iNaturalist Observer',
            license: (ph.license_code || 'CC BY-NC').toUpperCase(),
            source: 'iNaturalist',
            url: `https://www.inaturalist.org/observations/${obs.id}`,
            caption: `${queryTerm} (${obs.place_guess || 'Field Observation'})`
          },
          isManualUpload: false,
          addedAt: Date.now()
        });
      }
    };
    await appendINatObservations('&quality_grade=research');
    if (results.length < 2 && matchedPlantTaxon?.id) {
      await appendINatObservations('');
    }
    if (results.length === 0 && matchedPlantTaxon?.default_photo?.medium_url) {
      const defPh = matchedPlantTaxon.default_photo;
      pushUnique({
        id: `inat_taxon_${matchedPlantTaxon.id}`,
        speciesId,
        url: defPh.large_url || defPh.medium_url.replace('/medium.', '/large.'),
        thumbnailUrl: defPh.medium_url,
        attribution: {
          photographer: defPh.attribution || 'iNaturalist Observer',
          license: (defPh.license_code || 'CC BY-NC').toUpperCase(),
          source: 'iNaturalist',
          url: `https://www.inaturalist.org/taxa/${matchedPlantTaxon.id}`,
          caption: `${queryTerm} — Field Taxon Observation`
        },
        isManualUpload: false,
        addedAt: Date.now()
      });
    }
  } catch {}

  // B. Wikimedia Commons API (origin=*)
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      queryTerm
    )}&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=1200&format=json&origin=*`;
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      const pages = Object.values(data?.query?.pages || {}) as any[];
      for (const page of pages) {
        const info = page?.imageinfo?.[0];
        if (!info) continue;
        const mime = info.mime || '';
        if (!mime.startsWith('image/') || mime.includes('svg')) continue;
        const metadata = info.extmetadata || {};
        const titleLower = (page.title || '').toLowerCase();
        const descLower = (metadata.ImageDescription?.value || '').toLowerCase();
        const imageUrl = info.thumburl || info.url;
        if (!isCleanPhotoUrl(imageUrl, `${titleLower} ${descLower}`)) continue;

        const licenseShort = (metadata.LicenseShortName?.value || metadata.License?.value || '').toLowerCase();
        const isAcceptableLicense = VALID_LICENSES.some(lic => licenseShort.includes(lic));
        if (!isAcceptableLicense && licenseShort !== '') continue;

        pushUnique({
          id: `wiki_${page.pageid || Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          speciesId,
          url: imageUrl,
          thumbnailUrl: info.thumburl || imageUrl,
          attribution: {
            photographer: cleanHtml(metadata.Artist?.value || metadata.Credit?.value || 'Botanical Contributor') || 'Botanical Contributor',
            license: (metadata.LicenseShortName?.value || metadata.License?.value || 'CC BY-SA 4.0').trim(),
            source: 'Wikimedia Commons',
            url: info.descriptionurl || imageUrl,
            caption: cleanHtml(metadata.ImageDescription?.value || queryTerm)
          },
          isManualUpload: false,
          addedAt: Date.now()
        });
      }
    }
  } catch {}

  return results;
}

/**
 * Fetch authentic botanical field photographs across multiple websites:
 * iNaturalist, GBIF (Kew/BSI/IBP/CSIRO), Wikipedia, and Wikimedia Commons.
 */
export async function fetchMultiSourceSpeciesPhotos(
  speciesId: string,
  scientificName: string,
  options: { forceRefresh?: boolean; minCachedCount?: number } = {}
): Promise<GrassPhoto[]> {
  const { forceRefresh = false, minCachedCount = 4 } = options;

  try {
    // 1. Check cached photos in IndexedDB (exclude photo_offline_ when counting web enrichment coverage)
    const cached = await dbService.getPhotosBySpecies(speciesId);
    const realCached = sortPhotosByPriority(
      (cached || []).filter(p => p.url && isCleanPhotoUrl(p.url, p.attribution?.caption, speciesId))
    );
    const webOrManualCount = realCached.filter(p => !p.id.startsWith('photo_offline_')).length;
    const hasINatCached = realCached.some(p => isINaturalistPhotoUrl(p.url, p.attribution?.source));

    if (!forceRefresh && webOrManualCount >= minCachedCount && hasINatCached) {
      return realCached;
    }

    const offlineOnly = typeof localStorage !== 'undefined' && localStorage.getItem('offline_only_mode') === 'true';
    if (!navigator.onLine || offlineOnly) {
      return realCached;
    }

    let fetchedPhotos: GrassPhoto[] = [];

    // 2. Call multi-website backend aggregator (iNaturalist + GBIF + Wikipedia + Wikimedia Commons)
    try {
      const apiRes = await fetch(
        `/api/botany/fetch-species-images?scientificName=${encodeURIComponent(scientificName.trim())}&speciesId=${encodeURIComponent(speciesId)}`
      );
      if (apiRes.ok) {
        const data = await apiRes.json();
        if (Array.isArray(data?.photos)) {
          fetchedPhotos = (data.photos as GrassPhoto[]).filter(p =>
            p.url && isCleanPhotoUrl(p.url, p.attribution?.caption)
          );
        }
      }
    } catch (backendErr) {
      console.warn('Backend multi-source image endpoint unavailable, trying direct APIs:', backendErr);
    }

    // 3. Direct client fallback if backend returned fewer than 2 photos
    if (fetchedPhotos.length < 2) {
      const directPhotos = await fetchClientDirectMultiSource(speciesId, scientificName);
      const existingUrls = new Set(fetchedPhotos.map(p => p.url));
      for (const dp of directPhotos) {
        if (!existingUrls.has(dp.url)) {
          fetchedPhotos.push(dp);
          existingUrls.add(dp.url);
        }
      }
    }

    // 4. Persist new authentic photos in IndexedDB
    const mergedMap = new Map<string, GrassPhoto>();
    for (const p of realCached) {
      mergedMap.set(p.url, p);
    }
    for (const p of fetchedPhotos) {
      if (!mergedMap.has(p.url)) {
        const normalized: GrassPhoto = {
          ...p,
          speciesId,
          isManualUpload: false,
          addedAt: p.addedAt || Date.now()
        };
        await dbService.savePhoto(normalized);
        mergedMap.set(normalized.url, normalized);
      }
    }

    return sortPhotosByPriority(Array.from(mergedMap.values()));
  } catch (error) {
    console.error(`Error fetching multi-source photos for ${scientificName}:`, error);
    const cached = await dbService.getPhotosBySpecies(speciesId).catch(() => []);
    return cached;
  }
}

export const fetchWikimediaSpeciesPhotos = fetchMultiSourceSpeciesPhotos;

/**
 * Batch Prefetcher for offline field usage across all species
 */
export async function prefetchSpeciesPhotos(
  speciesList: { id: string; scientificName: string }[],
  onProgress?: (completed: number, total: number, currentSpecies: string) => void
): Promise<{ success: number; failed: number; total: number }> {
  let success = 0;
  let failed = 0;
  for (let i = 0; i < speciesList.length; i++) {
    const sp = speciesList[i];
    try {
      const photos = await fetchMultiSourceSpeciesPhotos(sp.id, sp.scientificName, { minCachedCount: 2 });
      if (photos.length > 0) {
        success++;
      } else {
        failed++;
      }
    } catch (e) {
      failed++;
      console.warn(`Could not prefetch photos for ${sp.scientificName}:`, e);
    }
    if (onProgress) {
      onProgress(i + 1, speciesList.length, sp.scientificName);
    }
  }
  return { success, failed, total: speciesList.length };
}

export const batchPrefetchSpeciesPhotos = prefetchSpeciesPhotos;
