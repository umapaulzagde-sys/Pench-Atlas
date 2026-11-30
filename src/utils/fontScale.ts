/**
 * Global Accessible Font Size Controller (for comfortable mobile reading & eye accessibility)
 * Scales root `html` font-size cleanly so all rem-based typography adjusts smoothly across the entire app.
 */

export const FONT_SCALE_STORAGE_KEY = 'pench_font_scale';

export const FONT_SCALE_STEPS = [
  { value: 0.85, labelEn: 'Compact', labelMr: 'लहान', labelHi: 'छोटा', pct: '85%' },
  { value: 1.0, labelEn: 'Normal', labelMr: 'सामान्य', labelHi: 'सामान्य', pct: '100%' },
  { value: 1.15, labelEn: 'Large', labelMr: 'मोठे', labelHi: 'बड़ा', pct: '115%' },
  { value: 1.3, labelEn: 'Extra Large', labelMr: 'खूप मोठे', labelHi: 'बहुत बड़ा', pct: '130%' },
  { value: 1.45, labelEn: 'Maximum', labelMr: 'कमाल', labelHi: 'अधिकतम', pct: '145%' }
] as const;

export function getSavedFontScale(): number {
  try {
    const raw = localStorage.getItem(FONT_SCALE_STORAGE_KEY);
    const parsed = raw ? parseFloat(raw) : 1;
    if (Number.isFinite(parsed) && parsed >= 0.85 && parsed <= 1.5) {
      return Number(parsed.toFixed(2));
    }
  } catch {}
  return 1;
}

export function applyFontScale(scale: number): number {
  const clamped = Math.max(0.85, Math.min(1.5, Number(scale.toFixed(2))));
  try {
    localStorage.setItem(FONT_SCALE_STORAGE_KEY, String(clamped));
  } catch {}

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const basePx = window.innerWidth >= 640 ? 16.5 : 16;
    document.documentElement.style.fontSize = `${(basePx * clamped).toFixed(2)}px`;
  }
  return clamped;
}

export function initFontScaleListener(): () => void {
  const applyCurrent = () => applyFontScale(getSavedFontScale());
  applyCurrent();
  window.addEventListener('resize', applyCurrent);
  return () => window.removeEventListener('resize', applyCurrent);
}
