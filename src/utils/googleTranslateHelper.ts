/**
 * Bidirectional Google Translate Integration Helper (English <-> Marathi <-> Hindi)
 * Uses our APK-safe DOM translator backed by Google Translate GTX + Gemini 4 Hydrogen
 * so full-app translation works reliably in Android APKs, WebViews, and browsers
 * without React DOM corruption or one-way cookie lock-in.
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
