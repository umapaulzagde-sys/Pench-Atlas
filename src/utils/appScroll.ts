export const APP_SCROLL_VIEWPORT_ID = 'app-scroll-viewport';

export function getAppScrollViewport(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  return document.getElementById(APP_SCROLL_VIEWPORT_ID);
}

export function getAppViewportScrollTop(): number {
  const el = getAppScrollViewport();
  if (el) return el.scrollTop;
  return typeof window !== 'undefined' ? window.scrollY : 0;
}

export function scrollAppViewportTo(top: number, behavior: ScrollBehavior = 'instant'): void {
  const el = getAppScrollViewport();
  if (el) {
    try {
      el.scrollTo({ top, behavior });
    } catch {
      el.scrollTop = top;
    }
    return;
  }
  if (typeof window !== 'undefined') {
    window.scrollTo({ top, behavior });
  }
}
