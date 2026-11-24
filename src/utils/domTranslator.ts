/**
 * APK & Web Safe Full-Page DOM Text-Node & Attribute Translator
 * Powered by Dedicated Server Translator (/api/gemini/translate-batch) + Instant Offline Botanical Pre-Pass
 *  - Eliminates English/Marathi mix across UI text nodes, placeholders, and tooltips
 *  - Bumps cache to v4 and purges broken v1-v3 cached strings
 *  - Validates outputs so untranslated/broken mixed responses are never cached
 *  - Preserves React DOM structure & scientific Latin binomials cleanly
 */

import { Language } from '../types';
import { translateOfflineTextQuick, clearWordTranslationCache } from '../services/translatorService';

// Bumped to v8 to purge any stale/incomplete translations and use unified batch + Gemini fallback
const CACHE_KEY = 'apk_dom_translate_cache_v8';

try {
  if (typeof localStorage !== 'undefined') {
    ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7'].forEach(v => {
      localStorage.removeItem(`apk_dom_translate_cache_${v}`);
    });
  }
} catch {}

type CacheStore = {
  mr: Record<string, string>;
  en: Record<string, string>;
  hi: Record<string, string>;
};

let translationCache: CacheStore = (() => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        mr: parsed.mr || {},
        en: parsed.en || {},
        hi: parsed.hi || {}
      };
    }
  } catch {}
  return { mr: {}, en: {}, hi: {} };
})();

function persistCache() {
  try {
    (['mr', 'en', 'hi'] as const).forEach((k) => {
      const entries = Object.entries(translationCache[k]);
      if (entries.length > 3200) {
        translationCache[k] = Object.fromEntries(entries.slice(-2600));
      }
    });
    localStorage.setItem(CACHE_KEY, JSON.stringify(translationCache));
  } catch {}
}

// Store original untranslated text for Text nodes and attributes so switching languages never double-translates
const originalNodeText = new WeakMap<Text, string>();
const lastAppliedTranslation = new WeakMap<Text, string>();

const originalAttrMap = new WeakMap<Element, { placeholder?: string; title?: string }>();
const lastAppliedAttrMap = new WeakMap<Element, { placeholder?: string; title?: string }>();

let currentPageTargetLang: Language | null = null;
let activeObserver: MutationObserver | null = null;
let pendingTimer: number | null = null;
let isApplyingPass = false;
let pendingRescan = false;

const DEVANAGARI_RE = /[\u0900-\u097F]/;
const LATIN_WORD_RE = /[A-Za-z]{2,}/;

const KNOWN_BOTANICAL_GENERA =
  'Abelmoschus|Abrus|Abutilon|Acalypha|Acanthospermum|Achyranthes|Acorus|Acrachne|Adhatoda|Aegle|Aerva|Ageratum|Albizia|Alloteropsis|Aloe|Alstonia|Alternanthera|Alysicarpus|Amaranthus|Andrographis|Andropogon|Anogeissus|Apluda|Argemone|Aristida|Arthraxon|Arundinella|Arundo|Asparagus|Azadirachta|Bacopa|Balanites|Bambusa|Barleria|Bauhinia|Bergenia|Bhidea|Bidens|Blumea|Boerhavia|Bombax|Borassus|Boswellia|Bothriochloa|Brachiaria|Bridelia|Bryophyllum|Buchanania|Butea|Cajanus|Calotropis|Capillipedium|Capparis|Careya|Carissa|Casearia|Cassia|Catunaregam|Celastrus|Celosia|Cenchrus|Centella|Cheilocostus|Chenopodium|Chionachne|Chloris|Chlorophytum|Chloroxylon|Chromolaena|Chrysopogon|Cissus|Cleistanthus|Cleome|Clerodendrum|Clitoria|Cochlospermum|Coix|Commelina|Convolvulus|Corchorus|Cordia|Crateva|Crotalaria|Croton|Curculigo|Curcuma|Cuscuta|Cyanthillium|Cymbopogon|Cynodon|Cyperus|Dactyloctenium|Dalbergia|Danthonidium|Datura|Dendrocalamus|Desmodium|Desmostachya|Dichanthium|Digera|Digitaria|Dimeria|Dinebra|Dioscorea|Diospyros|Dolichandrone|Dolichos|Echinochloa|Eclipta|Eleusine|Eragrostis|Erythrina|Eulalia|Euphorbia|Evolvulus|Fagonia|Ficus|Flacourtia|Fumaria|Gardenia|Garnotia|Garuga|Gloriosa|Glyphochloa|Gmelina|Grewia|Gymnema|Hackelochloa|Haldina|Hardwickia|Helicteres|Hemarthria|Hemidesmus|Heteropogon|Holarrhena|Holoptelea|Hubbardia|Hydrilla|Hygroryza|Hyptis|Imperata|Indigofera|Ipomoea|Ischaemum|Iseilema|Jansenella|Justicia|Kalanchoe|Kydia|Lablab|Lagascea|Lagerstroemia|Lannea|Lantana|Leersia|Leptochloa|Leucaena|Leucas|Limonia|Lophopogon|Macroptilium|Madhuca|Mallotus|Malvastrum|Mangifera|Martynia|Melanocenchris|Melinis|Merremia|Mesosphaerum|Miliusa|Millettia|Mimosa|Mitragyna|Mnesithea|Morinda|Mucuna|Nyctanthes|Ocimum|Ophiuros|Oplismenus|Orobanche|Oryza|Ouret|Panicum|Parthenium|Paspalidium|Paspalum|Pennisetum|Perotis|Phoenix|Phragmites|Phyllanthus|Physalis|Pistia|Plumbago|Pongamia|Pontederia|Portulaca|Prosopis|Pseudanthistiria|Pseudoraphis|Pterocarpus|Pueraria|Radermachera|Rauvolfia|Rhynchosia|Rotheca|Rottboellia|Saccharum|Schizachyrium|Schleichera|Schrebera|Sehima|Semecarpus|Senegalia|Senna|Sesbania|Setaria|Shorea|Sida|Solanum|Sonchus|Sorghum|Soymida|Sphaeranthus|Spodiopogon|Sporobolus|Sterculia|Stereospermum|Striga|Strychnos|Stylosanthes|Swertia|Syzygium|Tamarindus|Tectona|Tephrosia|Tetrapogon|Thelepogon|Themeda|Tinospora|Toona|Tragus|Trema|Trianthema|Tribulus|Tridax|Tripogon|Typha|Urochloa|Vachellia|Vetiveria|Vigna|Vitex|Withania|Woodfordia|Wrightia|Xanthium|Ziziphus|Zornia';

// Exact genus-anchored botanical binomial regex (never matches generic 2-word English phrases like "Open grasslands" or "Seed harvest")
const BINOMIAL_RE = new RegExp(
  `^(?:${KNOWN_BOTANICAL_GENERA})\\s+[a-z][a-z-]+(?:\\s+(?:var\\.|subsp\\.)\\s+[a-z-]+)?$`
);

const PRESERVED_EXACT_TOKENS = new Set([
  'Eng ⇄ मराठी',
  'मराठी',
  'हिंदी',
  'Eng',
  'BSI Verified',
  'Gemini 4 Hydrogen',
  'SOP',
  'PDF',
  'CSV',
  'GPS',
  'APK',
  'CCT',
  'CPT',
  'AI',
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
  'iNaturalist', 'Wikimedia', 'Wikipedia', 'WhatsApp', 'PDF', 'CSV', 'AI', 'RFO', 'PTR',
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

function isProtectedBotanicalOrAcronym(text: string): boolean {
  const trimmed = text.trim();
  if (PRESERVED_EXACT_TOKENS.has(trimmed)) return true;
  if (BINOMIAL_RE.test(trimmed)) return true;
  if (/^[A-Z]{2,5}$/.test(trimmed)) return true;
  if (/^(Wikipedia|Wikimedia|iNaturalist|GBIF|IBP|Kew POWO)(\s*↗)?$/i.test(trimmed)) return true;
  return false;
}

// Skip pure scientific binomials / URLs / emails / pure numerals so taxonomy stays intact while ALL English & mixed prose translates
function shouldSkipText(text: string, targetLang: Language): boolean {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length < 2 || trimmed.length > 2500) return true;
  if (/^[0-9०-९.,:%+\-/()•°#\s]+$/.test(trimmed)) return true;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^[A-Za-z0-9_.+-]+@[A-Za-z0-9-]+\.[A-Za-z0-9-.]+$/.test(trimmed)) return true;
  if (isProtectedBotanicalOrAcronym(trimmed)) return true;

  const hasDev = DEVANAGARI_RE.test(trimmed);
  const hasLat = LATIN_WORD_RE.test(trimmed);

  if (targetLang === 'en') {
    // Translate only nodes containing Devanagari script
    return !hasDev;
  }

  if (targetLang === 'mr') {
    // Translate BOTH pure-English AND mixed Devanagari+English nodes! Only skip if there are zero Latin words.
    if (!hasLat) return true;
    return false;
  }

  if (targetLang === 'hi') {
    return !hasDev && !hasLat;
  }

  return true;
}

function cleanTranslatedForTarget(translated: string, targetLang: Language): string {
  let out = translated.trim();
  if (targetLang === 'mr' || targetLang === 'hi') {
    // Strip redundant English parenthetical glosses (even after another Marathi parenthetical) while preserving scientific binomials/acronyms
    if (DEVANAGARI_RE.test(out)) {
      out = out.replace(/\s*\(([A-Za-z][^()\n]{1,45})\)/g, (full, inside) => {
        const cleanIn = String(inside || '').trim();
        if (BINOMIAL_RE.test(cleanIn) || ALLOWED_LATIN_TOKENS.has(cleanIn)) {
          return full;
        }
        return '';
      });
    }
    // Replace common unit words that slip through
    if (targetLang === 'mr') {
      out = out
        .replace(/\bmm\b/gi, 'मिमी')
        .replace(/\bcm\b/gi, 'सेमी')
        .replace(/\bkg\b/gi, 'किलो');
    }
  } else if (targetLang === 'en') {
    // Strip accidental leftover Devanagari parentheticals inside English output
    out = out.replace(/\s*\([^)]*[\u0900-\u097F][^)]*\)/g, '').replace(/\s{2,}/g, ' ').trim();
  }
  return out.replace(/\s{2,}/g, ' ').trim();
}

const PRESERVED_STRIP_RE = new RegExp(
  `\\b(?:iNaturalist|GBIF|Wikimedia|Wikipedia|Kew POWO|Gemini(?:\\s+4\\s+Hydrogen)?|BSI(?:\\s+Verified)?|Poaceae|Fabaceae|Cyperaceae|Asteraceae|Acanthaceae|Menispermaceae|Nyctaginaceae|Amaranthaceae|Zygophyllaceae|Phyllanthaceae|Apocynaceae|Solanaceae|Asphodelaceae|Papaveraceae|Apiaceae|Asparagaceae|Malvaceae|Lamiaceae|Euphorbiaceae|Verbenaceae|Colchicaceae|Convolvulaceae|Portulacaceae|Commelinaceae|Gentianaceae|Zingiberaceae|Acoraceae|Plumbaginaceae|Celastraceae|Saxifragaceae|Panicoideae|Andropogoneae|Chloridoideae|Leguminosae|SOP|CCT|CPT|GPS|PDF|CSV|IBP|APK|AI|RFO|PTR|OPFS|ZIP|PWA|URL|USB|TDN|NPK|NaCl|WhatsApp|Google|Firebase|API|Vitamin|Omega|Maharashtra|Pench|Tadoba|Melghat|Nagpur|Vidarbha|Marathwada|Konkan|Deccan|Western|Ghats|India|subsp|var|spp|etc|approx|(?:${KNOWN_BOTANICAL_GENERA})(?:\\s+[a-z][a-z-]+(?:\\s+(?:var\\.|subsp\\.)\\s+[a-z-]+)?)?)\\b`,
  'g'
);

function isAcceptableTranslation(orig: string, translated: string, targetLang: Language): boolean {
  const cleanOrig = orig.trim();
  const cleanTr = translated.trim();
  if (!cleanTr || cleanTr === cleanOrig) return false;

  if (targetLang === 'en') {
    // Reject if Devanagari script remains in English mode
    if (DEVANAGARI_RE.test(cleanTr)) return false;
    return true;
  }

  if (targetLang === 'mr' || targetLang === 'hi') {
    // If source had no Devanagari, output MUST contain Devanagari
    if (!DEVANAGARI_RE.test(cleanOrig) && !DEVANAGARI_RE.test(cleanTr)) {
      return false;
    }
    // Reject mostly-untranslated English outputs, but allow occasional preserved botanical/proper terms inside Devanagari prose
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

  // 1. Collect Text nodes
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      const tag = parent.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'TEXTAREA' || tag === 'INPUT') {
        return NodeFilter.FILTER_REJECT;
      }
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
    const lastSet = lastAppliedTranslation.get(n);
    if (!originalNodeText.has(n) || (lastSet !== undefined && val !== lastSet)) {
      originalNodeText.set(n, val);
    }
    const orig = (originalNodeText.get(n) || val).trim();
    if (!shouldSkipText(orig, targetLang)) {
      textNodes.push({ node: n, orig });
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
    const lastStore = lastAppliedAttrMap.get(el) || {};

    for (const attr of ['placeholder', 'title'] as const) {
      const currentVal = el.getAttribute(attr);
      if (currentVal !== null) {
        if (origStore[attr] === undefined || (lastStore[attr] !== undefined && currentVal !== lastStore[attr])) {
          origStore[attr] = currentVal;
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
    node.nodeValue = nextVal;
  }
}

function applyTranslationToAttr(el: Element, attr: 'placeholder' | 'title', translated: string) {
  const lastStore = lastAppliedAttrMap.get(el) || {};
  if (el.getAttribute(attr) !== translated) {
    lastStore[attr] = translated;
    lastAppliedAttrMap.set(el, lastStore);
    el.setAttribute(attr, translated);
  }
}

async function runDomTranslationPass(targetLang: Language) {
  if (isApplyingPass) {
    pendingRescan = true;
    return;
  }
  isApplyingPass = true;
  pendingRescan = false;
  try {
    const { textNodes, attrNodes } = collectTranslatableNodes(targetLang);
    const cacheMap = translationCache[targetLang];
    const missingSet = new Set<string>();

    const offlineOnly = typeof localStorage !== 'undefined' && localStorage.getItem('offline_only_mode') === 'true';
    const isOnline = typeof navigator !== 'undefined' && navigator.onLine && !offlineOnly;

    // 1. Apply cached whole-sentence translations; only run offline partial dictionary when offline
    for (const { node, orig } of textNodes) {
      const cached = cacheMap[orig];
      if (cached && isAcceptableTranslation(orig, cached, targetLang)) {
        applyTranslationToNode(node, cached);
      } else {
        if (cached) delete cacheMap[orig];
        missingSet.add(orig);
        if (!isOnline) {
          const quick = translateOfflineTextQuick(orig, targetLang);
          if (quick.hits > 0 && quick.translated && quick.translated !== orig) {
            applyTranslationToNode(node, cleanTranslatedForTarget(quick.translated, targetLang));
          }
        }
      }
    }

    for (const { el, attr, orig } of attrNodes) {
      const cached = cacheMap[orig];
      if (cached && isAcceptableTranslation(orig, cached, targetLang)) {
        applyTranslationToAttr(el, attr, cached);
      } else {
        if (cached) delete cacheMap[orig];
        missingSet.add(orig);
        if (!isOnline) {
          const quick = translateOfflineTextQuick(orig, targetLang);
          if (quick.hits > 0 && quick.translated && quick.translated !== orig) {
            applyTranslationToAttr(el, attr, cleanTranslatedForTarget(quick.translated, targetLang));
          }
        }
      }
    }

    const missing = Array.from(missingSet);

    // 2. When online, use Whole-Sentence Engine (/api/gemini/translate-batch) in chunks of 30
    if (missing.length > 0 && isOnline) {
      const CHUNK = 30;
      for (let i = 0; i < missing.length; i += CHUNK) {
        if (currentPageTargetLang !== targetLang) break;
        const slice = missing.slice(i, i + CHUNK);
        try {
          const res = await fetch('/api/gemini/translate-batch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              texts: slice,
              sourceLang: 'auto',
              targetLang
            }),
            signal: AbortSignal.timeout(28000)
          });
          if (res.ok) {
            const data = await res.json();
            const map: Record<string, string> = data?.translations || {};
            let updatedCount = 0;
            Object.entries(map).forEach(([k, v]) => {
              if (typeof v === 'string' && v.trim()) {
                const cleaned = cleanTranslatedForTarget(v, targetLang);
                if (isAcceptableTranslation(k, cleaned, targetLang)) {
                  cacheMap[k] = cleaned;
                  updatedCount++;
                }
              }
            });
            if (updatedCount > 0) persistCache();
          }

          // Re-scan current live nodes and apply newly validated strings;
          // if any string was still not returned online, immediately fall back to offline quick botanical translation
          if (currentPageTargetLang === targetLang) {
            const live = collectTranslatableNodes(targetLang);
            for (const { node, orig } of live.textNodes) {
              if (cacheMap[orig]) {
                applyTranslationToNode(node, cacheMap[orig]);
              } else {
                const quick = translateOfflineTextQuick(orig, targetLang);
                if (quick.hits > 0 && quick.translated && quick.translated !== orig) {
                  applyTranslationToNode(node, cleanTranslatedForTarget(quick.translated, targetLang));
                }
              }
            }
            for (const { el, attr, orig } of live.attrNodes) {
              if (cacheMap[orig]) {
                applyTranslationToAttr(el, attr, cacheMap[orig]);
              } else {
                const quick = translateOfflineTextQuick(orig, targetLang);
                if (quick.hits > 0 && quick.translated && quick.translated !== orig) {
                  applyTranslationToAttr(el, attr, cleanTranslatedForTarget(quick.translated, targetLang));
                }
              }
            }
          }
        } catch (err) {
          console.warn('DOM batch translate warning:', err);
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
    if (orig !== undefined && lastAppliedTranslation.get(n) === n.nodeValue && n.nodeValue !== orig) {
      n.nodeValue = orig;
      lastAppliedTranslation.delete(n);
    }
    n = walker.nextNode() as Text | null;
  }

  const elements = root.querySelectorAll('[placeholder], [title]');
  elements.forEach((el) => {
    const origStore = originalAttrMap.get(el);
    const lastStore = lastAppliedAttrMap.get(el);
    if (!origStore || !lastStore) return;
    for (const attr of ['placeholder', 'title'] as const) {
      if (origStore[attr] !== undefined && lastStore[attr] === el.getAttribute(attr) && el.getAttribute(attr) !== origStore[attr]) {
        el.setAttribute(attr, origStore[attr]!);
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
  translationCache = { mr: {}, en: {}, hi: {} };
  try {
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem('apk_dom_translate_cache_v5');
    localStorage.removeItem('apk_dom_translate_cache_v4');
    localStorage.removeItem('apk_dom_translate_cache_v3');
    localStorage.removeItem('apk_dom_translate_cache_v2');
    clearWordTranslationCache();
  } catch {}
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
  }, 60);
}

export async function translateAppPageTo(targetLang: Language) {
  currentPageTargetLang = targetLang;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = targetLang;
  }

  // Restore untranslated source first before translating into the new language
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

  // Run immediately after React settles its state commit
  await new Promise((r) => setTimeout(r, 50));
  await runDomTranslationPass(targetLang);
}
