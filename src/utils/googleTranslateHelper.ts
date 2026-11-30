/**
 * Bidirectional Full-Page Translation Helper (English <-> Marathi <-> Hindi)
 * Backed by Layer 1 (/api/translate-batch), Layer 2 (TreeWalker + WeakMap + MutationObserver),
 * and Layer 3 (Persistent Sentence Cache + Longest-First Offline Phrase Matcher).
 */

import { Language } from '../types';
import { translateAppPageTo, restoreOriginalDomText, rescanDomTranslation } from './domTranslator';

export function triggerGoogleTranslate(targetLang: Language, _sourceLang: 'auto' | 'en' | 'mr' = 'auto') {
  translateAppPageTo(targetLang).catch((err) => {
    console.warn('Page translation warning:', err);
  });
}

export function rescanGoogleTranslate(targetLang?: Language) {
  rescanDomTranslation(targetLang);
}

export function resetGoogleTranslate() {
  restoreOriginalDomText();
}
