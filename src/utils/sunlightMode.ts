/**
 * Dark Forest Theme Controller for Flora and Grassland (Pench)
 * Locked to Dark Mode always so the Teak Plus Tree background and translucent glass tiles
 * always stay crisp and harmonious.
 *
 * Keeps all legacy sunlightMode / themeMode exports 100% compatible with existing components.
 */

export type AppThemeMode = 'light' | 'dark';

export const THEME_MODE_STORAGE_KEY = 'pench_theme_mode_v2';
export const SUNLIGHT_MODE_STORAGE_KEY = 'pench_sunlight_mode_v1';
export const SUNLIGHT_MODE_EVENT = 'pench-sunlight-mode-changed';
export const THEME_MODE_EVENT = 'pench-theme-mode-changed';

export function getSavedThemeMode(): AppThemeMode {
  return 'dark';
}

export function applyThemeMode(_mode?: AppThemeMode): AppThemeMode {
  const forcedMode: AppThemeMode = 'dark';
  try {
    localStorage.setItem(THEME_MODE_STORAGE_KEY, forcedMode);
    localStorage.setItem(SUNLIGHT_MODE_STORAGE_KEY, 'false');
  } catch {}

  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-theme', 'dark');
    root.classList.add('dark');
    root.classList.remove('sunlight-mode');

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', '#061810');
    }
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(THEME_MODE_EVENT, { detail: forcedMode }));
    window.dispatchEvent(new CustomEvent(SUNLIGHT_MODE_EVENT, { detail: false }));
  }

  return forcedMode;
}

export function initThemeMode(): AppThemeMode {
  return applyThemeMode('dark');
}

export function getSavedSunlightMode(): boolean {
  return false;
}

export function applySunlightMode(_enabled: boolean): boolean {
  applyThemeMode('dark');
  return false;
}

export function initSunlightMode(): boolean {
  initThemeMode();
  return false;
}
