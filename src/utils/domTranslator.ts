/**
 * Layer 2: React & Android APK-Safe Full-Page DOM Translator
 * Uses TreeWalker + WeakMap (originalNodeText) + Debounced MutationObserver (~150ms)
 *  - Zero <script> widget injection (safe for React reconciliation & Android WebViews/APKs)
 *  - Tracks exact original text & last DOM value per node so EN -> MR -> HI -> EN never double-translates
 *  - Skips <script>, <style>, <input>, <textarea>, <code>, <pre>, <svg>, .notranslate, [data-no-dom-translate="true"]
 *  - Checks shared persistent localStorage sentence cache first, sends only misses to /api/translate-batch in chunks of 25
 */

import { Language } from '../types';
import {
  translateOfflineTextQuick,
  clearWordTranslationCache,
  getCachedSentence,
  setCachedSentencesBulk,
  deleteCachedSentence,
  hasMarathiMarkers,
  convertMarathiToPureHindi
} from '../services/translatorService';
import {
  simplifyEnglishBotanicalJargon,
  simplifyDevanagariBotanicalJargon
} from './plainLanguageSimplifier';
import { isStandaloneApkMode } from '../config/offlineMediaConfig';

// Store original untranslated text & last seen DOM value so React updates and language switches never corrupt nodes
const originalNodeText = new WeakMap<Text, string>();
const lastSeenDomValue = new WeakMap<Text, string>();
const lastAppliedTranslation = new WeakMap<Text, string>();

const originalAttrMap = new WeakMap<Element, { placeholder?: string; title?: string }>();
const lastSeenAttrMap = new WeakMap<Element, { placeholder?: string; title?: string }>();
const lastAppliedAttrMap = new WeakMap<Element, { placeholder?: string; title?: string }>();

let currentPageTargetLang: Language | null = null;
let activeObserver: MutationObserver | null = null;
let pendingTimer: number | null = null;
let isApplyingPass = false;
let pendingRescan = false;
let activePassToken = 0;

const DEVANAGARI_RE = /[\u0900-\u097F]/;
const LATIN_WORD_RE = /[A-Za-z]{2,}/;

const SKIPPED_TAG_NAMES = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'OPTION',
  'CODE',
  'PRE',
  'SVG'
]);

const KNOWN_BOTANICAL_GENERA =
  'Abelmoschus|Abrus|Abutilon|Acalypha|Acanthospermum|Achyranthes|Acorus|Acrachne|Adhatoda|Aegle|Aerva|Ageratum|Albizia|Alloteropsis|Aloe|Alstonia|Alternanthera|Alysicarpus|Amaranthus|Andrographis|Andropogon|Anogeissus|Apluda|Argemone|Aristida|Arthraxon|Arundinella|Arundo|Asparagus|Azadirachta|Bacopa|Balanites|Bambusa|Barleria|Bauhinia|Bergenia|Bhidea|Bidens|Blumea|Boerhavia|Bombax|Borassus|Boswellia|Bothriochloa|Brachiaria|Bridelia|Bryophyllum|Buchanania|Butea|Cajanus|Calotropis|Capillipedium|Capparis|Careya|Carissa|Casearia|Cassia|Catunaregam|Celastrus|Celosia|Cenchrus|Centella|Cheilocostus|Chenopodium|Chionachne|Chloris|Chlorophytum|Chloroxylon|Chromolaena|Chrysopogon|Cissus|Cleistanthus|Cleome|Clerodendrum|Clitoria|Cochlospermum|Coix|Commelina|Convolvulus|Corchorus|Cordia|Crateva|Crotalaria|Croton|Curculigo|Curcuma|Cuscuta|Cyanthillium|Cymbopogon|Cynodon|Cyperus|Dactyloctenium|Dalbergia|Danthonidium|Datura|Dendrocalamus|Desmodium|Desmostachya|Dichanthium|Digera|Digitaria|Dimeria|Dinebra|Dioscorea|Diospyros|Dolichandrone|Dolichos|Echinochloa|Eclipta|Eleusine|Eragrostis|Erythrina|Eulalia|Euphorbia|Evolvulus|Fagonia|Ficus|Flacourtia|Fumaria|Gardenia|Garnotia|Garuga|Gloriosa|Glyphochloa|Gmelina|Grewia|Gymnema|Hackelochloa|Haldina|Hardwickia|Helicteres|Hemarthria|Hemidesmus|Heteropogon|Holarrhena|Holoptelea|Hubbardia|Hydrilla|Hygroryza|Hyptis|Imperata|Indigofera|Ipomoea|Ischaemum|Iseilema|Jansenella|Justicia|Kalanchoe|Kydia|Lablab|Lagascea|Lagerstroemia|Lannea|Lantana|Leersia|Leptochloa|Leucaena|Leucas|Limonia|Lophopogon|Macroptilium|Madhuca|Mallotus|Malvastrum|Mangifera|Martynia|Melanocenchris|Melinis|Merremia|Mesosphaerum|Miliusa|Millettia|Mimosa|Mitragyna|Mnesithea|Morinda|Mucuna|Nyctanthes|Ocimum|Ophiuros|Oplismenus|Orobanche|Oryza|Ouret|Panicum|Parthenium|Paspalidium|Paspalum|Pennisetum|Perotis|Phoenix|Phragmites|Phyllanthus|Physalis|Pistia|Plumbago|Pongamia|Pontederia|Portulaca|Prosopis|Pseudanthistiria|Pseudoraphis|Pterocarpus|Pueraria|Radermachera|Rauvolfia|Rhynchosia|Rotheca|Rottboellia|Saccharum|Schizachyrium|Schleichera|Schrebera|Sehima|Semecarpus|Senegalia|Senna|Sesbania|Setaria|Shorea|Sida|Solanum|Sonchus|Sorghum|Soymida|Sphaeranthus|Spodiopogon|Sporobolus|Sterculia|Stereospermum|Striga|Strychnos|Stylosanthes|Swertia|Syzygium|Tamarindus|Tectona|Tephrosia|Tetrapogon|Thelepogon|Themeda|Tinospora|Toona|Tragus|Trema|Trianthema|Tribulus|Tridax|Tripogon|Typha|Urochloa|Vachellia|Vetiveria|Vigna|Vitex|Withania|Woodfordia|Wrightia|Xanthium|Ziziphus|Zornia';

const BINOMIAL_RE = new RegExp(
  `^(?:${KNOWN_BOTANICAL_GENERA})\\s+(?:spp?\\.|[a-z][a-z-]+(?:\\s+(?:var\\.|subsp\\.)\\s+[a-z-]+)?)$`
);

const PRESERVED_EXACT_TOKENS = new Set([
  'Flora and Grassland (Pench)',
  'Flora & Grassland (Pench)',
  'Compiled by Govind Mendhe',
  'Compiled by Govind Mendhe · govind.mendhe@gmail.com',
  'Govind Mendhe',
  'govind.mendhe@gmail.com',
  'Eng ⇄ मराठी',
  'मराठी',
  'हिंदी',
  'हिन्दी',
  'Eng',
  'English',
  'BSI Verified',
  'SOP',
  'PDF',
  'CSV',
  'GPS',
  'APK',
  'CCT',
  'CPT',
  'BSI',
  'RFO',
  'PTR',
  'Poaceae',
  'Fabaceae',
  'Cyperaceae',
  'Asteraceae',
  'Acanthaceae',
  'Anacardiaceae',
  'Apocynaceae',
  'Arecaceae',
  'Bignoniaceae',
  'Burseraceae',
  'Capparaceae',
  'Combretaceae',
  'Dipterocarpaceae',
  'Ebenaceae',
  'Lamiaceae',
  'Lythraceae',
  'Malvaceae',
  'Meliaceae',
  'Moraceae',
  'Myrtaceae',
  'Phyllanthaceae',
  'Rhamnaceae',
  'Rubiaceae',
  'Rutaceae',
  'Sapindaceae',
  'Sapotaceae',
  'Ulmaceae',
  'Menispermaceae',
  'Nyctaginaceae',
  'Amaranthaceae',
  'Zygophyllaceae',
  'Solanaceae',
  'Asphodelaceae',
  'Papaveraceae',
  'Apiaceae',
  'Asparagaceae',
  'Euphorbiaceae',
  'Verbenaceae',
  'Colchicaceae',
  'Convolvulaceae',
  'Portulacaceae',
  'Commelinaceae',
  'Gentianaceae',
  'Zingiberaceae',
  'Acoraceae',
  'Plumbaginaceae',
  'Celastraceae',
  'Saxifragaceae',
  'Panicoideae',
  'Andropogoneae',
  'Chloridoideae',
  'Leguminosae',
  'Wikipedia',
  'Wikimedia',
  'iNaturalist',
  'GBIF',
  'IBP',
  'Kew POWO',
  'iNat',
  'Google',
  'WhatsApp'
]);

const ALLOWED_LATIN_TOKENS = new Set([
  'SOP', 'CCT', 'CPT', 'GPS', 'APK', 'BSI', 'GBIF', 'IBP', 'Kew', 'POWO',
  'iNaturalist', 'Wikimedia', 'Wikipedia', 'WhatsApp', 'PDF', 'CSV', 'RFO', 'PTR',
  'Poaceae', 'Fabaceae', 'Cyperaceae', 'Asteraceae', 'Acanthaceae', 'Anacardiaceae',
  'Arecaceae', 'Bignoniaceae', 'Burseraceae', 'Capparaceae', 'Combretaceae',
  'Dipterocarpaceae', 'Ebenaceae', 'Lythraceae', 'Meliaceae', 'Moraceae', 'Myrtaceae',
  'Rhamnaceae', 'Rubiaceae', 'Rutaceae', 'Sapindaceae', 'Sapotaceae', 'Ulmaceae',
  'Menispermaceae', 'Nyctaginaceae', 'Amaranthaceae', 'Zygophyllaceae', 'Phyllanthaceae',
  'Apocynaceae', 'Solanaceae', 'Asphodelaceae', 'Papaveraceae', 'Apiaceae', 'Asparagaceae',
  'Malvaceae', 'Lamiaceae', 'Euphorbiaceae', 'Verbenaceae', 'Colchicaceae', 'Convolvulaceae',
  'Portulacaceae', 'Commelinaceae', 'Gentianaceae', 'Zingiberaceae', 'Acoraceae',
  'Plumbaginaceae', 'Celastraceae', 'Saxifragaceae', 'Panicoideae', 'Andropogoneae',
  'Chloridoideae', 'Leguminosae', 'iNat', 'Firebase', 'API'
]);

const PRESERVED_STRIP_RE = new RegExp(
  `(?:Flora\\s*&\\s*Grassland\\s*\\(Pench\\)|Pench\\s+Flora\\s*&\\s*Grassland\\s+Field\\s+Atlas|Compiled\\s+by\\s+Govind\\s+Mendhe|Govind\\s+Mendhe|[A-Za-z0-9_.+-]+@[A-Za-z0-9-]+\\.[A-Za-z0-9-.]+|\\b(?:iNaturalist|GBIF|Wikimedia|Wikipedia|Kew\\s+POWO|BSI(?:\\s+Verified)?|Poaceae|Fabaceae|Cyperaceae|Asteraceae|Acanthaceae|Menispermaceae|Nyctaginaceae|Amaranthaceae|Zygophyllaceae|Phyllanthaceae|Apocynaceae|Solanaceae|Asphodelaceae|Papaveraceae|Apiaceae|Asparagaceae|Malvaceae|Lamiaceae|Euphorbiaceae|Verbenaceae|Colchicaceae|Convolvulaceae|Portulacaceae|Commelinaceae|Gentianaceae|Zingiberaceae|Acoraceae|Plumbaginaceae|Celastraceae|Saxifragaceae|Panicoideae|Andropogoneae|Chloridoideae|Leguminosae|SOP|CCT|CPT|GPS|PDF|CSV|IBP|APK|RFO|PTR|OPFS|ZIP|PWA|URL|USB|TDN|NPK|NaCl|WhatsApp|Google|Firebase|API|Vitamin|Omega|Maharashtra|Pench|Tadoba|Melghat|Nagpur|Vidarbha|Marathwada|Konkan|Deccan|Western|Ghats|India|subsp|var|spp|etc|approx|(?:${KNOWN_BOTANICAL_GENERA})(?:\\s+(?:spp?\\.|[a-z][a-z-]+(?:\\s+(?:var\\.|subsp\\.)\\s+[a-z-]+)?))?)\\b)`,
  'g'
);

function isProtectedBotanicalOrAcronym(text: string): boolean {
  const trimmed = text.trim();
  if (PRESERVED_EXACT_TOKENS.has(trimmed)) return true;
  if (BINOMIAL_RE.test(trimmed)) return true;
  if (/^[A-Z]{2,5}$/.test(trimmed)) return true;
  if (/^(Wikipedia|Wikimedia|iNaturalist|GBIF|IBP|Kew POWO)(\s*↗)?$/i.test(trimmed)) return true;
  return false;
}

function shouldSkipText(text: string, targetLang: Language): boolean {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length < 2 || trimmed.length > 2500) return true;
  if (/^[0-9०-९.,:%+\-/()•°#×–—|\s]+$/.test(trimmed)) return true;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^[A-Za-z0-9_.+-]+@[A-Za-z0-9-]+\.[A-Za-z0-9-.]+$/.test(trimmed)) return true;
  if (isProtectedBotanicalOrAcronym(trimmed)) return true;

  const hasDev = DEVANAGARI_RE.test(trimmed);
  const hasLat = LATIN_WORD_RE.test(trimmed);

  if (targetLang === 'en') {
    return !hasDev;
  }

  if (targetLang === 'mr') {
    if (!hasLat) return true;
    // Skip if every Latin token inside the string is already a protected botanical/acronym token
    PRESERVED_STRIP_RE.lastIndex = 0;
    const withoutPreserved = trimmed.replace(PRESERVED_STRIP_RE, ' ');
    return !LATIN_WORD_RE.test(withoutPreserved);
  }

  if (targetLang === 'hi') {
    if (!hasDev && !hasLat) return true;
    // If already pure Devanagari Hindi (no translatable Latin words AND no Marathi grammar/vocabulary), skip!
    if (hasDev) {
      PRESERVED_STRIP_RE.lastIndex = 0;
      const withoutPreserved = trimmed.replace(PRESERVED_STRIP_RE, ' ');
      const hasTranslatableLatin = LATIN_WORD_RE.test(withoutPreserved);
      if (!hasTranslatableLatin && !hasMarathiMarkers(trimmed)) {
        return true;
      }
    }
    return false;
  }

  return true;
}

function cleanTranslatedForTarget(translated: string, targetLang: Language): string {
  let out = translated.trim();
  if (targetLang === 'mr' || targetLang === 'hi') {
    if (DEVANAGARI_RE.test(out)) {
      out = out.replace(/\s*\(([A-Za-z][^()\n]{1,45})\)/g, (full, inside) => {
        const cleanIn = String(inside || '').trim();
        if (BINOMIAL_RE.test(cleanIn) || ALLOWED_LATIN_TOKENS.has(cleanIn)) {
          return full;
        }
        return '';
      });
    }
    if (targetLang === 'mr' || targetLang === 'hi') {
      out = out
        .replace(/\bmm\b/gi, 'मिमी')
        .replace(/\bcm\b/gi, 'सेमी')
        .replace(/\bkg\b/gi, 'किलो');
    }
    if (targetLang === 'hi' && hasMarathiMarkers(out)) {
      out = convertMarathiToPureHindi(out).translated;
    }
    out = simplifyDevanagariBotanicalJargon(out, targetLang);
  } else if (targetLang === 'en') {
    out = out.replace(/\s*\([^)]*[\u0900-\u097F][^)]*\)/g, '');
    out = simplifyEnglishBotanicalJargon(out);
  }
  return out.replace(/\s{2,}/g, ' ').trim();
}

function isAcceptableTranslation(orig: string, translated: string, targetLang: Language): boolean {
  const cleanOrig = orig.trim();
  const cleanTr = translated.trim();
  if (!cleanTr || cleanTr === cleanOrig) return false;
  if (/SCINAME\s*\d+/i.test(cleanTr)) return false;

  if (targetLang === 'en') {
    if (DEVANAGARI_RE.test(cleanTr)) return false;
    return true;
  }

  if (targetLang === 'mr' || targetLang === 'hi') {
    if (!DEVANAGARI_RE.test(cleanOrig) && !DEVANAGARI_RE.test(cleanTr)) {
      return false;
    }
    // Reject mixed Marathi-Hindi output when target is pure Hindi
    if (targetLang === 'hi' && hasMarathiMarkers(cleanTr)) {
      return false;
    }
    PRESERVED_STRIP_RE.lastIndex = 0;
    const stripped = cleanTr.replace(PRESERVED_STRIP_RE, ' ');
    const residualWords = stripped.match(/\b[A-Za-z]{3,}\b/g) || [];
    if (residualWords.length > 0) {
      const residualChars = residualWords.join('').length;
      const devanagariChars = (cleanTr.match(/[\u0900-\u097F]/g) || []).length;
      if (residualChars > 18 || devanagariChars < residualChars * 2) {
        return false;
      }
    }
    return true;
  }

  return true;
}

function collectTranslatableNodes(targetLang: Language): {
  textNodes: { node: Text; orig: string }[];
  attrNodes: { el: Element; attr: 'placeholder' | 'title'; orig: string }[];
} {
  if (typeof document === 'undefined' || !document.body) {
    return { textNodes: [], attrNodes: [] };
  }
  const root = document.getElementById('root') || document.body;

  // 1. Walk DOM Text nodes safely with TreeWalker
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (SKIPPED_TAG_NAMES.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
      if (parent.closest('svg, code, pre, script, style, noscript')) return NodeFilter.FILTER_REJECT;
      if (parent.closest('[data-no-dom-translate="true"]') || parent.closest('.notranslate')) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });

  const textNodes: { node: Text; orig: string }[] = [];
  let n = walker.nextNode() as Text | null;
  while (n) {
    const val = n.nodeValue || '';
    const prevSeen = lastSeenDomValue.get(n);

    // First encounter OR React legitimately changed the node's text value -> record fresh original
    if (!originalNodeText.has(n) || (prevSeen !== undefined && val !== prevSeen)) {
      originalNodeText.set(n, val);
      lastSeenDomValue.set(n, val);
      lastAppliedTranslation.delete(n);
    }

    const orig = (originalNodeText.get(n) || val).trim();
    if (!shouldSkipText(orig, targetLang)) {
      textNodes.push({ node: n, orig });
    } else if ((targetLang === 'mr' || targetLang === 'hi') && DEVANAGARI_RE.test(orig)) {
      // Even already-Marathi/Hindi nodes: automatically replace transliterated jargon like ट्रायफोलिओलेट
      const simplified = simplifyDevanagariBotanicalJargon(orig, targetLang);
      if (simplified && simplified !== orig) {
        applyTranslationToNode(n, simplified);
      }
    }
    n = walker.nextNode() as Text | null;
  }

  // 2. Collect placeholder & title attributes
  const attrNodes: { el: Element; attr: 'placeholder' | 'title'; orig: string }[] = [];
  const elements = root.querySelectorAll('[placeholder], [title]');
  elements.forEach((el) => {
    if (el.closest('[data-no-dom-translate="true"]') || el.closest('.notranslate')) return;
    let origStore = originalAttrMap.get(el);
    if (!origStore) {
      origStore = {};
      originalAttrMap.set(el, origStore);
    }
    let seenStore = lastSeenAttrMap.get(el);
    if (!seenStore) {
      seenStore = {};
      lastSeenAttrMap.set(el, seenStore);
    }
    const lastApplied = lastAppliedAttrMap.get(el);

    for (const attr of ['placeholder', 'title'] as const) {
      const currentVal = el.getAttribute(attr);
      if (currentVal !== null) {
        if (origStore[attr] === undefined || (seenStore[attr] !== undefined && currentVal !== seenStore[attr])) {
          origStore[attr] = currentVal;
          seenStore[attr] = currentVal;
          if (lastApplied) delete lastApplied[attr];
        }
        const orig = (origStore[attr] || currentVal).trim();
        if (!shouldSkipText(orig, targetLang)) {
          attrNodes.push({ el, attr, orig });
        }
      }
    }
  });

  return { textNodes, attrNodes };
}

function applyTranslationToNode(node: Text, translated: string) {
  const fullOrig = originalNodeText.get(node) || node.nodeValue || '';
  const lead = fullOrig.match(/^\s*/)?.[0] || '';
  const trail = fullOrig.match(/\s*$/)?.[0] || '';
  const nextVal = `${lead}${translated}${trail}`;
  if (node.nodeValue !== nextVal) {
    lastAppliedTranslation.set(node, nextVal);
    lastSeenDomValue.set(node, nextVal);
    node.nodeValue = nextVal;
  }
}

function applyTranslationToAttr(el: Element, attr: 'placeholder' | 'title', translated: string) {
  const lastStore = lastAppliedAttrMap.get(el) || {};
  const seenStore = lastSeenAttrMap.get(el) || {};
  if (el.getAttribute(attr) !== translated) {
    lastStore[attr] = translated;
    seenStore[attr] = translated;
    lastAppliedAttrMap.set(el, lastStore);
    lastSeenAttrMap.set(el, seenStore);
    el.setAttribute(attr, translated);
  }
}

function applyCachedOrOfflineToNodes(
  targetLang: Language,
  fallbackSet?: Set<string>
) {
  const live = collectTranslatableNodes(targetLang);

  for (const { node, orig } of live.textNodes) {
    const cached = getCachedSentence(targetLang, orig);
    if (cached && isAcceptableTranslation(orig, cached, targetLang)) {
      applyTranslationToNode(node, cached);
    } else if (fallbackSet && fallbackSet.has(orig)) {
      const quick = translateOfflineTextQuick(orig, targetLang);
      if (quick.hits > 0 && quick.translated && quick.translated !== orig) {
        applyTranslationToNode(node, cleanTranslatedForTarget(quick.translated, targetLang));
      }
    }
  }

  for (const { el, attr, orig } of live.attrNodes) {
    const cached = getCachedSentence(targetLang, orig);
    if (cached && isAcceptableTranslation(orig, cached, targetLang)) {
      applyTranslationToAttr(el, attr, cached);
    } else if (fallbackSet && fallbackSet.has(orig)) {
      const quick = translateOfflineTextQuick(orig, targetLang);
      if (quick.hits > 0 && quick.translated && quick.translated !== orig) {
        applyTranslationToAttr(el, attr, cleanTranslatedForTarget(quick.translated, targetLang));
      }
    }
  }
}

async function runDomTranslationPass(targetLang: Language) {
  if (isApplyingPass) {
    pendingRescan = true;
    return;
  }
  const passToken = ++activePassToken;
  isApplyingPass = true;
  pendingRescan = false;

  try {
    const { textNodes, attrNodes } = collectTranslatableNodes(targetLang);
    const missingSet = new Set<string>();

    const offlineOnly =
      typeof localStorage !== 'undefined' && localStorage.getItem('offline_only_mode') === 'true';
    const isOnline = typeof navigator !== 'undefined' && navigator.onLine && !offlineOnly;

    const useOfflineImmediately = !isOnline || isStandaloneApkMode();

    // 1. Check persistent localStorage sentence cache first (instant zero-latency apply)
    for (const { node, orig } of textNodes) {
      const cached = getCachedSentence(targetLang, orig);
      if (cached && isAcceptableTranslation(orig, cached, targetLang)) {
        applyTranslationToNode(node, cached);
      } else {
        if (cached) deleteCachedSentence(targetLang, orig);
        missingSet.add(orig);
        if (useOfflineImmediately) {
          const quick = translateOfflineTextQuick(orig, targetLang);
          if (quick.hits > 0 && quick.translated && quick.translated !== orig) {
            applyTranslationToNode(node, cleanTranslatedForTarget(quick.translated, targetLang));
          }
        }
      }
    }

    for (const { el, attr, orig } of attrNodes) {
      const cached = getCachedSentence(targetLang, orig);
      if (cached && isAcceptableTranslation(orig, cached, targetLang)) {
        applyTranslationToAttr(el, attr, cached);
      } else {
        if (cached) deleteCachedSentence(targetLang, orig);
        missingSet.add(orig);
        if (useOfflineImmediately) {
          const quick = translateOfflineTextQuick(orig, targetLang);
          if (quick.hits > 0 && quick.translated && quick.translated !== orig) {
            applyTranslationToAttr(el, attr, cleanTranslatedForTarget(quick.translated, targetLang));
          }
        }
      }
    }

    const missing = Array.from(missingSet);

    // 2. When online (web preview only — disabled in standalone APK), send cache misses to /api/translate-batch
    if (missing.length > 0 && isOnline && !isStandaloneApkMode()) {
      const CHUNK_SIZE = 25;
      for (let i = 0; i < missing.length; i += CHUNK_SIZE) {
        if (currentPageTargetLang !== targetLang || passToken !== activePassToken) break;
        const slice = missing.slice(i, i + CHUNK_SIZE);
        const failedSliceSet = new Set<string>();

        try {
          const res = await fetch('/api/translate-batch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              texts: slice,
              sourceLang: 'auto',
              targetLang
            }),
            signal: AbortSignal.timeout(25000)
          });

          if (res.ok) {
            const data = await res.json();
            const map: Record<string, string> = data?.translations || {};
            const validBulk: Record<string, string> = {};

            for (const orig of slice) {
              const rawVal = map[orig];
              if (typeof rawVal === 'string' && rawVal.trim()) {
                const cleaned = cleanTranslatedForTarget(rawVal, targetLang);
                if (isAcceptableTranslation(orig, cleaned, targetLang)) {
                  validBulk[orig] = cleaned;
                } else {
                  failedSliceSet.add(orig);
                }
              } else {
                failedSliceSet.add(orig);
              }
            }

            if (Object.keys(validBulk).length > 0) {
              setCachedSentencesBulk(targetLang, validBulk);
            }
          } else {
            slice.forEach((s) => failedSliceSet.add(s));
          }
        } catch (err) {
          console.warn('DOM batch translate warning:', err);
          slice.forEach((s) => failedSliceSet.add(s));
        }

        // Apply newly cached translations (and Layer 3 offline fallback ONLY for items that failed in this completed slice)
        if (currentPageTargetLang === targetLang && passToken === activePassToken) {
          applyCachedOrOfflineToNodes(targetLang, failedSliceSet);
        }
      }
    }
  } finally {
    isApplyingPass = false;
    if (pendingRescan && currentPageTargetLang === targetLang) {
      pendingRescan = false;
      scheduleObserverPass();
    }
  }
}

export function restoreOriginalDomText() {
  if (typeof document === 'undefined' || !document.body) return;
  const root = document.getElementById('root') || document.body;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n = walker.nextNode() as Text | null;
  while (n) {
    const orig = originalNodeText.get(n);
    const applied = lastAppliedTranslation.get(n);
    // Only restore if this node is still showing a translation we applied (never clobber fresh React text)
    if (orig !== undefined && applied !== undefined && n.nodeValue === applied && n.nodeValue !== orig) {
      n.nodeValue = orig;
      lastSeenDomValue.set(n, orig);
      lastAppliedTranslation.delete(n);
    }
    n = walker.nextNode() as Text | null;
  }

  const elements = root.querySelectorAll('[placeholder], [title]');
  elements.forEach((el) => {
    const origStore = originalAttrMap.get(el);
    const lastStore = lastAppliedAttrMap.get(el);
    const seenStore = lastSeenAttrMap.get(el) || {};
    if (!origStore || !lastStore) return;
    for (const attr of ['placeholder', 'title'] as const) {
      if (
        origStore[attr] !== undefined &&
        lastStore[attr] !== undefined &&
        el.getAttribute(attr) === lastStore[attr] &&
        el.getAttribute(attr) !== origStore[attr]
      ) {
        el.setAttribute(attr, origStore[attr]!);
        seenStore[attr] = origStore[attr]!;
        lastSeenAttrMap.set(el, seenStore);
        delete lastStore[attr];
      }
    }
  });
}

function scheduleObserverPass() {
  if (pendingTimer) window.clearTimeout(pendingTimer);
  pendingTimer = window.setTimeout(() => {
    if (currentPageTargetLang) {
      runDomTranslationPass(currentPageTargetLang);
    }
  }, 150);
}

export async function clearDomTranslationCacheAndRetranslate(targetLang: Language) {
  clearWordTranslationCache();
  await translateAppPageTo(targetLang);
}

export function rescanDomTranslation(targetLang?: Language) {
  const effectiveLang = targetLang || currentPageTargetLang;
  if (!effectiveLang) return;
  currentPageTargetLang = effectiveLang;
  if (pendingTimer) window.clearTimeout(pendingTimer);
  pendingTimer = window.setTimeout(() => {
    if (currentPageTargetLang) {
      runDomTranslationPass(currentPageTargetLang);
    }
  }, 150);
}

export async function translateAppPageTo(targetLang: Language) {
  currentPageTargetLang = targetLang;
  activePassToken++;
  if (pendingTimer) {
    window.clearTimeout(pendingTimer);
    pendingTimer = null;
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = targetLang;
  }

  // Restore any previously applied translations before translating into the new language
  restoreOriginalDomText();

  if (activeObserver) {
    activeObserver.disconnect();
    activeObserver = null;
  }

  if (typeof document !== 'undefined') {
    const root = document.getElementById('root') || document.body;
    activeObserver = new MutationObserver((mutations) => {
      if (isApplyingPass) {
        pendingRescan = true;
        return;
      }
      const hasAddedOrChanged = mutations.some(
        (m) => m.addedNodes.length > 0 || m.type === 'characterData'
      );
      if (hasAddedOrChanged) {
        scheduleObserverPass();
      }
    });
    activeObserver.observe(root, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  // Wait a micro-frame for React commit, then run pass
  await new Promise((r) => setTimeout(r, 40));
  if (currentPageTargetLang === targetLang) {
    await runDomTranslationPass(targetLang);
  }
}
