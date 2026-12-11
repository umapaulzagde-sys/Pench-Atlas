/**
 * Shared Multi-Source Botanical Photo Fetcher & Quality Filter
 *
 * Works cleanly in BOTH Browser (Admin ZIP Exporter, Direct Offline Sync) and Node.js CLI
 * (GitHub Actions `scripts/build-photo-pack-zip.ts`) with ZERO browser-only dependencies.
 *
 * Source Strategy (Target: >= 5 distinct, clear reference photos per species):
 *  1. Curated verified gallery URLs (if provided by caller)
 *  2. Primary: iNaturalist Research-Grade observations (Plantae / Fungi / Chromista only,
 *     high-resolution >= 420x300, distinct observations & diverse botanical angles)
 *  3. Primary Supplement: iNaturalist Taxon curated photos (exact binomial match)
 *  4. Secondary Fallback: Wikimedia Commons image search (1200px thumbnails, strictly
 *     filtered against maps, SVGs, herbarium barcodes, drawings, and non-plant files)
 *  5. Tertiary Fallback: Wikipedia page images for the scientific name
 */

import { isHerbariumOrDiagramAsset } from '../utils/photoQualityFilter';

export type BotanicalAngleTag =
  | 'full_habit'
  | 'inflorescence'
  | 'leaf_ligule'
  | 'closeup_seed'
  | 'field_detail';

export interface MultiPhotoCandidate {
  url: string;
  thumbnailUrl: string;
  canonicalKey: string;
  source: 'iNaturalist' | 'Wikimedia Commons' | 'Wikipedia' | 'Curated Botanical Archive';
  photographer: string;
  license: string;
  angleTag: BotanicalAngleTag;
  width?: number;
  height?: number;
  observationId?: string;
  caption?: string;
  priority: number;
}

export interface FetchMultiPhotoOptions {
  speciesId: string;
  scientificName: string;
  plantType?: string;
  /** Minimum number of valid distinct photos required (default: 5) */
  minPhotos?: number;
  /** Number of candidate URLs to gather so downloads still reach >= minPhotos even if 1-2 fail (default: 10) */
  desiredCandidates?: number;
  /** Optional curated/seed URLs already known for this species */
  seedUrls?: Array<{
    url: string;
    source?: string;
    photographer?: string;
    license?: string;
    caption?: string;
  }>;
  /** Optional caller filter (e.g. dbService.isBadOrBrokenImageUrl) */
  isBlockedUrl?: (url: string) => boolean;
  /** Optional abort signal */
  signal?: AbortSignal;
  /** Optional custom fetch timeout in ms (default: 12000) */
  timeoutMs?: number;
}

const MIN_PHOTO_WIDTH = 400;
const MIN_PHOTO_HEIGHT = 300;
const MAX_ASPECT_RATIO = 4.2;

const ALLOWED_BOTANICAL_ICONIC_TAXA = new Set([
  'plantae',
  'fungi',
  'chromista',
  'protozoa' // slime molds if any
]);

const NON_PLANT_OR_LOW_QUALITY_TOKENS = [
  '.svg',
  '.pdf',
  '.djvu',
  '.tif',
  '.tiff',
  '.gif',
  '.ogg',
  '.ogv',
  '.webm',
  '.mp4',
  'dist-map',
  'distribution',
  'range_map',
  'rangemap',
  'locator_map',
  'location_map',
  'world_map',
  'india_map',
  'carte',
  'karte',
  'mapa',
  'diagram',
  'schematic',
  'chart',
  'graph',
  'cladogram',
  'phylogeny',
  'icon',
  'logo',
  'emblem',
  'flag_of',
  'coat_of_arms',
  'stamp_of',
  'postage',
  'herbarium',
  'exsiccat',
  'holotype',
  'isotype',
  'lectotype',
  'syntype',
  'specimen_sheet',
  'mnhn-',
  'k000',
  'bm000',
  'ny00',
  'us00',
  'barcode',
  'qr_code',
  'illustration',
  'drawing',
  'sketch',
  'engraving',
  'lithograph',
  'plate_',
  'tafel',
  'flora_von',
  'curtis_botanical',
  'florula_mortolensis',
  'catalogue_of_queensland',
  'wikiped',
  'commons-logo',
  'edit-clear',
  'ambox',
  'question_book',
  'portrait',
  'signboard',
  'plaque',
  'special:filepath',
  '/square.',
  '/thumb.'
];

const INSECT_OR_ANIMAL_TOKENS = [
  'butterfly',
  'caterpillar',
  'beetle',
  'spider',
  'grasshopper',
  'locust',
  'mantis',
  'dragonfly',
  'bee_on',
  'wasp',
  'bird',
  'tiger',
  'deer',
  'snake',
  'lizard',
  'frog',
  'monkey'
];

/**
 * Strips author citations, subspecies punctuation, and extra notes to get clean "Genus species".
 */
export function cleanScientificBinomial(scientificName: string): string {
  const cleaned = String(scientificName || '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b(var\.|subsp\.|ssp\.|f\.|forma|cv\.|syn\.|sensu|agg\.|sp\.|spp\.)\b.*/i, ' ')
    .replace(/[^a-zA-Z\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const parts = cleaned.split(' ').filter((w) => w.length >= 2);
  if (parts.length >= 2) {
    return `${parts[0]} ${parts[1].toLowerCase()}`;
  }
  return parts[0] || '';
}

/**
 * Upgrades iNaturalist thumbnail/medium URLs to crisp `/large.` resolution
 * while preserving original extension.
 */
export function upgradeBotanicalPhotoUrl(rawUrl: string): string {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/inaturalist/i.test(trimmed)) {
    return trimmed
      .replace(/^http:\/\//i, 'https://')
      .replace(/\/(square|thumb|small|medium)\.(jpe?g|png|webp)(\?.*)?$/i, '/large.$2');
  }
  return trimmed.replace(/^http:\/\//i, 'https://');
}

/**
 * Computes a strict deduplication identity key so the exact same image at different
 * resolutions (e.g., iNaturalist medium vs large, or Wikimedia 600px vs 1200px thumb)
 * is NEVER selected twice.
 */
export function getCanonicalPhotoDedupeKey(rawUrl: string): string {
  const url = String(rawUrl || '').trim();
  if (!url) return '';

  // 1. iNaturalist photo ID (handles both static.inaturalist.org and inaturalist-open-data.s3.amazonaws.com)
  const inatMatch = url.match(/\/photos\/(\d+)\//i);
  if (inatMatch) {
    return `inat:${inatMatch[1]}`;
  }

  // 2. Wikimedia Commons filename (strips /thumb/, <N>px- prefix, and URL encoding)
  if (/upload\.wikimedia\.org|commons\.wikimedia\.org/i.test(url)) {
    try {
      const parsed = new URL(url);
      const segments = parsed.pathname.split('/').filter(Boolean);
      // In /wikipedia/commons/thumb/a/ab/File.jpg/1200px-File.jpg -> File.jpg is segments[segments.length - 2]
      let fileSeg = segments[segments.length - 1] || '';
      if (/^\d+px-/i.test(fileSeg) && segments.length >= 2) {
        fileSeg = segments[segments.length - 2];
      }
      const decoded = decodeURIComponent(fileSeg)
        .toLowerCase()
        .replace(/\s+/g, '_')
        .replace(/^file:/, '');
      if (decoded) return `wm:${decoded}`;
    } catch {
      // fall through
    }
  }

  // 3. Generic normalized URL
  return `url:${url
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('?')[0]
    .split('#')[0]
    .replace(/\/+$/, '')}`;
}

/**
 * Checks whether a candidate URL + optional caption/title/dimensions represents
 * a clear, relevant, non-duplicate botanical photograph.
 */
export function isValidBotanicalPhotoUrl(
  rawUrl: string,
  meta?: {
    title?: string;
    caption?: string;
    width?: number;
    height?: number;
    mime?: string;
    speciesScientificName?: string;
  }
): boolean {
  if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) return false;
  const lowerUrl = rawUrl.toLowerCase();
  const combinedText = `${lowerUrl} ${(meta?.title || '').toLowerCase()} ${(meta?.caption || '').toLowerCase()}`;

  if (meta?.mime && !/^image\/(jpeg|jpg|png|webp)$/i.test(meta.mime)) {
    return false;
  }

  if (isHerbariumOrDiagramAsset(rawUrl, `${meta?.title || ''} ${meta?.caption || ''}`)) {
    return false;
  }

  if (NON_PLANT_OR_LOW_QUALITY_TOKENS.some((tok) => combinedText.includes(tok))) {
    return false;
  }

  if (INSECT_OR_ANIMAL_TOKENS.some((tok) => combinedText.includes(tok))) {
    return false;
  }

  if (typeof meta?.width === 'number' && meta.width > 0 && meta.width < MIN_PHOTO_WIDTH) {
    return false;
  }
  if (typeof meta?.height === 'number' && meta.height > 0 && meta.height < MIN_PHOTO_HEIGHT) {
    return false;
  }
  if (
    typeof meta?.width === 'number' &&
    typeof meta?.height === 'number' &&
    meta.width > 0 &&
    meta.height > 0
  ) {
    const ratio = Math.max(meta.width / meta.height, meta.height / meta.width);
    if (ratio > MAX_ASPECT_RATIO) return false;
  }

  return true;
}

/**
 * Infers a botanical angle label from filename, caption, or observation metadata
 * so multi-photo selection naturally spreads across habit, inflorescence, leaf, and close-up views.
 */
export function inferBotanicalAngleTag(text: string, fallbackSlotIndex = 0): BotanicalAngleTag {
  const lower = String(text || '').toLowerCase();
  if (
    /(inflorescence|spikelet|panicle|raceme|floret|flower|blossom|bloom|awn|glume|earhead|spathe|stamen|petal)/i.test(
      lower
    )
  ) {
    return 'inflorescence';
  }
  if (/(leaf|leaves|blade|ligule|sheath|culm|stem|node|bark|trunk|foliage|twig|branch)/i.test(lower)) {
    return 'leaf_ligule';
  }
  if (/(seed|fruit|pod|grain|caryopsis|berry|drupe|nut|macro|close[\s_-]?up|detail)/i.test(lower)) {
    return 'closeup_seed';
  }
  if (/(habit|tuft|clump|whole|meadow|grassland|habitat|field|stand|tree|bush|shrub|canopy)/i.test(lower)) {
    return 'full_habit';
  }
  const cycle: BotanicalAngleTag[] = [
    'full_habit',
    'inflorescence',
    'leaf_ligule',
    'closeup_seed',
    'field_detail'
  ];
  return cycle[fallbackSlotIndex % cycle.length];
}

async function fetchJsonSafe(
  url: string,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<any | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onParentAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      return null;
    }
    signal.addEventListener('abort', onParentAbort, { once: true });
  }
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'FloraGrasslandPench/2.5 (Botanical Field Atlas)'
      }
    });
    if (!resp.ok) return null;
    return await resp.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onParentAbort);
  }
}

function normalizeTaxonNameMatch(candidateName: string, targetBinomial: string): boolean {
  const cand = cleanScientificBinomial(candidateName).toLowerCase();
  const target = targetBinomial.toLowerCase();
  if (!cand || !target) return false;
  if (cand === target) return true;
  const candParts = cand.split(' ');
  const targetParts = target.split(' ');
  // Require exact genus + species epithet match when target has 2 words
  if (targetParts.length >= 2 && candParts.length >= 2) {
    return candParts[0] === targetParts[0] && candParts[1] === targetParts[1];
  }
  return candParts[0] === targetParts[0];
}

/**
 * Primary Source: iNaturalist Research-Grade observations (verified Plantae/Fungi/Chromista)
 */
async function fetchINaturalistResearchGradeCandidates(
  binomial: string,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<MultiPhotoCandidate[]> {
  const results: MultiPhotoCandidate[] = [];
  if (!binomial) return results;

  const query = encodeURIComponent(binomial);
  const url = `https://api.inaturalist.org/v1/observations?taxon_name=${query}&quality_grade=research&photos=true&per_page=30&order_by=votes&order=desc`;
  const data = await fetchJsonSafe(url, timeoutMs, signal);
  const observations = Array.isArray(data?.results) ? data.results : [];

  const firstPass: MultiPhotoCandidate[] = [];
  const secondPass: MultiPhotoCandidate[] = [];

  for (const obs of observations) {
    const taxon = obs?.taxon;
    const iconic = String(taxon?.iconic_taxon_name || '').toLowerCase();
    if (iconic && !ALLOWED_BOTANICAL_ICONIC_TAXA.has(iconic)) {
      continue;
    }
    const obsTaxonName = String(taxon?.name || obs?.species_guess || '');
    if (obsTaxonName && !normalizeTaxonNameMatch(obsTaxonName, binomial)) {
      continue;
    }

    const obsPhotos = Array.isArray(obs?.photos) ? obs.photos : [];
    const obsDesc = `${obs?.description || ''} ${obs?.place_guess || ''}`.trim();
    const photographer =
      String(obs?.user?.name || obs?.user?.login || 'iNaturalist Observer').trim() ||
      'iNaturalist Observer';
    const obsId = String(obs?.id || '');

    let addedFromObs = 0;
    for (let pIdx = 0; pIdx < obsPhotos.length; pIdx++) {
      const ph = obsPhotos[pIdx];
      const rawUrl = String(ph?.url || '').trim();
      if (!rawUrl) continue;

      const dims = ph?.original_dimensions;
      const width = typeof dims?.width === 'number' ? dims.width : undefined;
      const height = typeof dims?.height === 'number' ? dims.height : undefined;

      const largeUrl = upgradeBotanicalPhotoUrl(rawUrl);
      if (
        !isValidBotanicalPhotoUrl(largeUrl, {
          width,
          height,
          caption: obsDesc,
          speciesScientificName: binomial
        })
      ) {
        continue;
      }

      const canonicalKey = getCanonicalPhotoDedupeKey(largeUrl);
      if (!canonicalKey) continue;

      const candidate: MultiPhotoCandidate = {
        url: largeUrl,
        thumbnailUrl: largeUrl.replace(/\/large\./i, '/medium.'),
        canonicalKey,
        source: 'iNaturalist',
        photographer: String(ph?.attribution || photographer).replace(/^\(c\)\s*/i, '').trim() || photographer,
        license: ph?.license_code ? `CC ${String(ph.license_code).toUpperCase()}` : 'iNaturalist Research Grade',
        angleTag: inferBotanicalAngleTag(`${obsDesc} ${pIdx === 0 ? 'habit' : pIdx === 1 ? 'inflorescence' : 'closeup'}`, pIdx),
        width,
        height,
        observationId: obsId,
        caption: obs?.place_guess ? `${binomial} — ${obs.place_guess}` : binomial,
        // Prefer 1st photo from each distinct observation first, then additional angles from multi-photo observations
        priority: addedFromObs === 0 ? 95 : 82
      };

      if (addedFromObs === 0) {
        firstPass.push(candidate);
      } else if (addedFromObs < 3) {
        secondPass.push(candidate);
      }
      addedFromObs += 1;
    }
  }

  return [...firstPass, ...secondPass];
}

/**
 * Primary Supplement: iNaturalist Taxon curated photos (exact scientific match)
 */
async function fetchINaturalistTaxonCandidates(
  binomial: string,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<MultiPhotoCandidate[]> {
  const results: MultiPhotoCandidate[] = [];
  if (!binomial) return results;

  const query = encodeURIComponent(binomial);
  const url = `https://api.inaturalist.org/v1/taxa?q=${query}&per_page=5&is_active=true`;
  const data = await fetchJsonSafe(url, timeoutMs, signal);
  const taxa = Array.isArray(data?.results) ? data.results : [];

  const exactTaxon = taxa.find((t: any) => {
    const iconic = String(t?.iconic_taxon_name || '').toLowerCase();
    if (iconic && !ALLOWED_BOTANICAL_ICONIC_TAXA.has(iconic)) return false;
    return normalizeTaxonNameMatch(String(t?.name || ''), binomial);
  });

  if (!exactTaxon?.id) return results;

  // Fetch full taxon detail which includes `taxon_photos` array (often 6-12 curated angles!)
  const detail = await fetchJsonSafe(
    `https://api.inaturalist.org/v1/taxa/${exactTaxon.id}`,
    timeoutMs,
    signal
  );
  const fullTaxon = Array.isArray(detail?.results) ? detail.results[0] : exactTaxon;
  const taxonPhotos = Array.isArray(fullTaxon?.taxon_photos) ? fullTaxon.taxon_photos : [];

  const rawPhotoObjs: any[] = [];
  if (fullTaxon?.default_photo) rawPhotoObjs.push(fullTaxon.default_photo);
  for (const tp of taxonPhotos) {
    if (tp?.photo) rawPhotoObjs.push(tp.photo);
  }

  for (let i = 0; i < rawPhotoObjs.length; i++) {
    const ph = rawPhotoObjs[i];
    const rawUrl = String(ph?.large_url || ph?.medium_url || ph?.url || '').trim();
    if (!rawUrl) continue;

    const dims = ph?.original_dimensions;
    const width = typeof dims?.width === 'number' ? dims.width : undefined;
    const height = typeof dims?.height === 'number' ? dims.height : undefined;

    const largeUrl = upgradeBotanicalPhotoUrl(rawUrl);
    if (!isValidBotanicalPhotoUrl(largeUrl, { width, height, speciesScientificName: binomial })) {
      continue;
    }

    const canonicalKey = getCanonicalPhotoDedupeKey(largeUrl);
    if (!canonicalKey) continue;

    results.push({
      url: largeUrl,
      thumbnailUrl: String(ph?.medium_url || largeUrl),
      canonicalKey,
      source: 'iNaturalist',
      photographer: String(ph?.attribution || 'iNaturalist Curated').replace(/^\(c\)\s*/i, '').trim(),
      license: ph?.license_code ? `CC ${String(ph.license_code).toUpperCase()}` : 'iNaturalist CC',
      angleTag: inferBotanicalAngleTag(String(ph?.attribution || ''), i),
      width,
      height,
      caption: binomial,
      priority: 90
    });
  }

  return results;
}

/**
 * Secondary Fallback: Wikimedia Commons high-resolution search (1200px JPEG/PNG/WebP)
 */
async function fetchWikimediaCommonsCandidates(
  binomial: string,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<MultiPhotoCandidate[]> {
  const results: MultiPhotoCandidate[] = [];
  if (!binomial) return results;

  const q = encodeURIComponent(`"${binomial}"`);
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
    `&gsrsearch=${q}&gsrnamespace=6&gsrlimit=20&prop=imageinfo` +
    `&iiprop=url|size|mime|extmetadata&iiurlwidth=1200&format=json&origin=*`;

  const data = await fetchJsonSafe(url, timeoutMs, signal);
  const pages = data?.query?.pages ? Object.values(data.query.pages) : [];

  for (let i = 0; i < pages.length; i++) {
    const page: any = pages[i];
    const title = String(page?.title || '');
    const info = Array.isArray(page?.imageinfo) ? page.imageinfo[0] : null;
    if (!info) continue;

    const bestUrl = String(info.thumburl || info.url || '').trim();
    const width = typeof info.width === 'number' ? info.width : undefined;
    const height = typeof info.height === 'number' ? info.height : undefined;
    const mime = String(info.mime || '');

    const extMeta = info.extmetadata || {};
    const desc = String(extMeta?.ImageDescription?.value || '').replace(/<[^>]+>/g, ' ').trim();
    const artist = String(extMeta?.Artist?.value || 'Wikimedia Commons Contributor')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80);
    const license = String(extMeta?.LicenseShortName?.value || 'CC BY-SA')
      .replace(/<[^>]+>/g, ' ')
      .trim();

    if (
      !isValidBotanicalPhotoUrl(bestUrl, {
        title,
        caption: desc,
        width,
        height,
        mime,
        speciesScientificName: binomial
      })
    ) {
      continue;
    }

    const canonicalKey = getCanonicalPhotoDedupeKey(bestUrl);
    if (!canonicalKey) continue;

    // Prioritize files whose title directly mentions the scientific name or genus
    const genus = binomial.split(' ')[0].toLowerCase();
    const titleLower = title.toLowerCase();
    const titleMatchesSpecies = titleLower.includes(binomial.toLowerCase().replace(/\s+/g, '_')) ||
      titleLower.includes(binomial.toLowerCase());
    const titleMatchesGenus = titleLower.includes(genus);

    results.push({
      url: bestUrl,
      thumbnailUrl: bestUrl,
      canonicalKey,
      source: 'Wikimedia Commons',
      photographer: artist || 'Wikimedia Commons',
      license: license || 'CC BY-SA',
      angleTag: inferBotanicalAngleTag(`${title} ${desc}`, i),
      width,
      height,
      caption: desc ? desc.slice(0, 120) : title.replace(/^File:/i, '').replace(/\.[^.]+$/, ''),
      priority: titleMatchesSpecies ? 78 : titleMatchesGenus ? 70 : 60
    });
  }

  return results;
}

/**
 * Tertiary Fallback: English Wikipedia page images for the exact species
 */
async function fetchWikipediaCandidates(
  binomial: string,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<MultiPhotoCandidate[]> {
  const results: MultiPhotoCandidate[] = [];
  if (!binomial) return results;

  const titleParam = encodeURIComponent(binomial);
  const url =
    `https://en.wikipedia.org/w/api.php?action=query&titles=${titleParam}&redirects=1` +
    `&prop=pageimages|images&pithumbsize=1200&imlimit=15&format=json&origin=*`;

  const data = await fetchJsonSafe(url, timeoutMs, signal);
  const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
  const page: any = pages[0];
  if (!page || page.missing !== undefined) return results;

  const fileTitles: string[] = [];
  if (page?.thumbnail?.source) {
    const leadUrl = String(page.thumbnail.source);
    const w = typeof page.thumbnail.width === 'number' ? page.thumbnail.width : undefined;
    const h = typeof page.thumbnail.height === 'number' ? page.thumbnail.height : undefined;
    if (isValidBotanicalPhotoUrl(leadUrl, { width: w, height: h, speciesScientificName: binomial })) {
      const canonicalKey = getCanonicalPhotoDedupeKey(leadUrl);
      if (canonicalKey) {
        results.push({
          url: leadUrl,
          thumbnailUrl: leadUrl,
          canonicalKey,
          source: 'Wikipedia',
          photographer: 'Wikipedia / Wikimedia Commons',
          license: 'CC BY-SA',
          angleTag: 'full_habit',
          width: w,
          height: h,
          caption: binomial,
          priority: 68
        });
      }
    }
  }

  if (Array.isArray(page?.images)) {
    for (const img of page.images) {
      const t = String(img?.title || '');
      if (/\.(jpe?g|png|webp)$/i.test(t) && isValidBotanicalPhotoUrl(`https://commons.wikimedia.org/${t}`, { title: t })) {
        fileTitles.push(t);
      }
    }
  }

  if (fileTitles.length > 0) {
    const titlesJoined = encodeURIComponent(fileTitles.slice(0, 10).join('|'));
    const infoUrl =
      `https://commons.wikimedia.org/w/api.php?action=query&titles=${titlesJoined}` +
      `&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1200&format=json&origin=*`;
    const infoData = await fetchJsonSafe(infoUrl, timeoutMs, signal);
    const infoPages = infoData?.query?.pages ? Object.values(infoData.query.pages) : [];
    for (let i = 0; i < infoPages.length; i++) {
      const ip: any = infoPages[i];
      const info = Array.isArray(ip?.imageinfo) ? ip.imageinfo[0] : null;
      if (!info) continue;
      const bestUrl = String(info.thumburl || info.url || '').trim();
      const width = typeof info.width === 'number' ? info.width : undefined;
      const height = typeof info.height === 'number' ? info.height : undefined;
      const mime = String(info.mime || '');
      const title = String(ip?.title || '');
      if (!isValidBotanicalPhotoUrl(bestUrl, { title, width, height, mime, speciesScientificName: binomial })) {
        continue;
      }
      const canonicalKey = getCanonicalPhotoDedupeKey(bestUrl);
      if (!canonicalKey) continue;
      results.push({
        url: bestUrl,
        thumbnailUrl: bestUrl,
        canonicalKey,
        source: 'Wikipedia',
        photographer: 'Wikipedia / Wikimedia Commons',
        license: String(info.extmetadata?.LicenseShortName?.value || 'CC BY-SA'),
        angleTag: inferBotanicalAngleTag(title, i + 1),
        width,
        height,
        caption: title.replace(/^File:/i, '').replace(/\.[^.]+$/, ''),
        priority: 64
      });
    }
  }

  return results;
}

/**
 * Selects a diverse, angle-balanced, deduplicated list of candidates prioritizing
 * distinct observations and varied botanical angles (habit -> inflorescence -> leaf -> close-up -> field detail).
 */
function getRectangularLandscapeBonus(width?: number, height?: number): number {
  if (!width || !height || width <= 0 || height <= 0) return 0;
  const ratio = width / height;
  // Ideal rectangular landscape framing (4:3, 3:2, 16:10, 16:9)
  if (ratio >= 1.2 && ratio <= 1.85) return 12;
  if (ratio > 1.08 && ratio < 1.2) return 5;
  if (ratio > 1.85 && ratio <= 2.3) return 4;
  // Penalize tall narrow portrait images when rectangular landscape alternatives exist
  if (ratio < 0.85) return -8;
  return 0;
}

function rankAndDiversifyCandidates(
  allCandidates: MultiPhotoCandidate[],
  desiredCount: number
): MultiPhotoCandidate[] {
  const dedupedByKey = new Map<string, MultiPhotoCandidate>();
  for (const cand of allCandidates) {
    const adjustedPriority = cand.priority + getRectangularLandscapeBonus(cand.width, cand.height);
    const scoredCand: MultiPhotoCandidate = { ...cand, priority: adjustedPriority };
    const existing = dedupedByKey.get(cand.canonicalKey);
    if (!existing || scoredCand.priority > existing.priority) {
      dedupedByKey.set(cand.canonicalKey, scoredCand);
    }
  }

  const pool = Array.from(dedupedByKey.values()).sort((a, b) => b.priority - a.priority);
  const selected: MultiPhotoCandidate[] = [];
  const usedKeys = new Set<string>();
  const desiredAngles: BotanicalAngleTag[] = [
    'full_habit',
    'inflorescence',
    'leaf_ligule',
    'closeup_seed',
    'field_detail'
  ];

  // Pass 1: pick 1 top-priority photo per distinct angle bucket where available
  for (const angle of desiredAngles) {
    const match = pool.find((c) => !usedKeys.has(c.canonicalKey) && c.angleTag === angle);
    if (match) {
      selected.push(match);
      usedKeys.add(match.canonicalKey);
      if (selected.length >= desiredCount) return selected;
    }
  }

  // Pass 2: fill remaining slots by highest priority (preferring distinct iNaturalist observations first)
  const usedObs = new Set(selected.map((s) => s.observationId).filter(Boolean));
  for (const cand of pool) {
    if (usedKeys.has(cand.canonicalKey)) continue;
    if (cand.observationId && usedObs.has(cand.observationId)) continue;
    selected.push(cand);
    usedKeys.add(cand.canonicalKey);
    if (cand.observationId) usedObs.add(cand.observationId);
    if (selected.length >= desiredCount) return selected;
  }

  // Pass 3: fill any remaining slots from secondary angles of multi-photo observations
  for (const cand of pool) {
    if (usedKeys.has(cand.canonicalKey)) continue;
    selected.push(cand);
    usedKeys.add(cand.canonicalKey);
    if (selected.length >= desiredCount) return selected;
  }

  return selected;
}

/**
 * Fetches at least `minPhotos` (default 5) distinct, verified, high-resolution candidate photos
 * per species from iNaturalist (research-grade + taxon photos) with automatic fallback to
 * Wikimedia Commons and Wikipedia when iNaturalist returns fewer than required.
 */
export async function fetchMultiSourceCandidatesForSpecies(
  options: FetchMultiPhotoOptions
): Promise<MultiPhotoCandidate[]> {
  const minPhotos = Math.max(1, options.minPhotos ?? 5);
  const desiredCandidates = Math.max(minPhotos + 4, options.desiredCandidates ?? 10);
  const timeoutMs = options.timeoutMs ?? 12_000;
  const binomial = cleanScientificBinomial(options.scientificName);

  const collected: MultiPhotoCandidate[] = [];
  const seenKeys = new Set<string>();

  const addCandidate = (cand: MultiPhotoCandidate) => {
    if (!cand.url || !cand.canonicalKey) return;
    if (options.isBlockedUrl && options.isBlockedUrl(cand.url)) return;
    if (seenKeys.has(cand.canonicalKey)) return;
    seenKeys.add(cand.canonicalKey);
    collected.push(cand);
  };

  // 0. Seed curated URLs (already verified in speciesPhotoIndex)
  if (Array.isArray(options.seedUrls)) {
    for (let i = 0; i < options.seedUrls.length; i++) {
      const s = options.seedUrls[i];
      const upgraded = upgradeBotanicalPhotoUrl(s.url);
      if (!isValidBotanicalPhotoUrl(upgraded, { caption: s.caption, speciesScientificName: binomial })) {
        continue;
      }
      const key = getCanonicalPhotoDedupeKey(upgraded);
      if (!key) continue;
      const isInat = /inaturalist/i.test(upgraded) || /inaturalist/i.test(s.source || '');
      addCandidate({
        url: upgraded,
        thumbnailUrl: upgraded,
        canonicalKey: key,
        source: isInat ? 'iNaturalist' : /wikimedia/i.test(upgraded) ? 'Wikimedia Commons' : 'Curated Botanical Archive',
        photographer: s.photographer || 'Verified Botanical Record',
        license: s.license || 'CC BY-SA 4.0',
        angleTag: inferBotanicalAngleTag(s.caption || upgraded, i),
        caption: s.caption || binomial,
        priority: i === 0 ? 96 : isInat ? 88 : 76
      });
    }
  }

  // 1. Primary: iNaturalist Research-Grade Observations
  if (collected.length < desiredCandidates && binomial) {
    const inatObs = await fetchINaturalistResearchGradeCandidates(binomial, timeoutMs, options.signal);
    for (const c of inatObs) addCandidate(c);
  }

  // 2. Primary Supplement: iNaturalist Taxon Curated Photos
  if (collected.length < desiredCandidates && binomial) {
    const inatTaxa = await fetchINaturalistTaxonCandidates(binomial, timeoutMs, options.signal);
    for (const c of inatTaxa) addCandidate(c);
  }

  // 3. Secondary Fallback: Wikimedia Commons (automatically triggered if < desiredCandidates)
  if (collected.length < desiredCandidates && binomial) {
    const wmCommons = await fetchWikimediaCommonsCandidates(binomial, timeoutMs, options.signal);
    for (const c of wmCommons) addCandidate(c);
  }

  // 4. Tertiary Fallback: Wikipedia page images (if still short of target)
  if (collected.length < minPhotos + 2 && binomial) {
    const wiki = await fetchWikipediaCandidates(binomial, timeoutMs, options.signal);
    for (const c of wiki) addCandidate(c);
  }

  return rankAndDiversifyCandidates(collected, desiredCandidates);
}
