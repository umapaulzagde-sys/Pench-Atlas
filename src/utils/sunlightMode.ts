/**
 * High-Contrast Outdoor Sunlight / Field Mode Controller
 * Toggles `html.sunlight-mode` and persists preference in localStorage so forest guards
 * and village users can read comfortably in harsh afternoon glare without losing the
 * default deep forest glass aesthetic when turned off.
 */

export const SUNLIGHT_MODE_STORAGE_KEY = 'pench_sunlight_mode_v1';
export const SUNLIGHT_MODE_EVENT = 'pench-sunlight-mode-changed';

export function getSavedSunlightMode(): boolean {
  try {
    return localStorage.getItem(SUNLIGHT_MODE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function applySunlightMode(enabled: boolean): boolean {
  try {
    localStorage.setItem(SUNLIGHT_MODE_STORAGE_KEY, String(enabled));
  } catch {}

  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('sunlight-mode', enabled);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SUNLIGHT_MODE_EVENT, { detail: enabled }));
  }
  return enabled;
}

export function initSunlightMode(): boolean {
  const saved = getSavedSunlightMode();
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('sunlight-mode', saved);
  }
  return saved;
}
