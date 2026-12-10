/**
 * Dynamic Viewport, Safe-Area Insets & Android Navigation Mode Safeguard
 *
 * Keeps Flora and Grassland (Pench) aligned across all Android phone sizes,
 * notches/cutouts, orientations, soft keyboards, banner ad heights, and
 * 3-button vs. gesture navigation modes without layout thrashing or tap lag.
 *
 * - Reads live CSS safe-area insets from both Capacitor SystemBars
 *   (`--safe-area-inset-*`) and browser `env(safe-area-inset-*)`.
 * - Coalesces all recalculations into a single requestAnimationFrame pass on
 *   `resize`, `orientationchange`, `visualViewport.resize`, `visibilitychange`,
 *   `resume`, `pageshow`, and Capacitor SystemBars style mutations.
 * - Supports an optional user display inset safeguard (`auto` | `gesture` | `three-button`)
 *   for OEM Android ROMs that under-report bottom insets in edge-to-edge mode.
 */

export type AndroidNavMode = 'gesture' | 'three-button' | 'system-managed';
export type DisplayInsetOverride = 'auto' | 'gesture' | 'three-button';

export interface ViewportLayoutSnapshot {
  viewportWidth: number;
  viewportHeight: number;
  orientation: 'portrait' | 'landscape';
  safeTop: number;
  safeBottom: number;
  safeLeft: number;
  safeRight: number;
  bannerHeight: number;
  navHeight: number;
  keyboardOpen: boolean;
  detectedNavMode: AndroidNavMode;
  insetOverride: DisplayInsetOverride;
  lastRecalculatedAt: number;
}

const INSET_OVERRIDE_STORAGE_KEY = 'pench_display_inset_override_v1';
export const DEFAULT_APP_NAV_HEIGHT_PX = 60;

function readSavedInsetOverride(): DisplayInsetOverride {
  try {
    const raw = localStorage.getItem(INSET_OVERRIDE_STORAGE_KEY);
    if (raw === 'gesture' || raw === 'three-button' || raw === 'auto') {
      return raw;
    }
  } catch {}
  return 'auto';
}

function getFloorForOverride(mode: DisplayInsetOverride): number {
  if (mode === 'three-button') return 48;
  if (mode === 'gesture') return 20;
  return 0;
}

function parsePx(value: string | null | undefined): number {
  if (!value) return 0;
  const n = parseFloat(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

class ViewportLayoutService {
  private initialized = false;
  private rafId: number | null = null;
  private settleTimerId: number | null = null;
  private probeEl: HTMLDivElement | null = null;
  private styleObserver: MutationObserver | null = null;
  private listeners = new Set<(snap: ViewportLayoutSnapshot) => void>();
  private maxObservedHeight = 0;

  private snapshot: ViewportLayoutSnapshot = {
    viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 390,
    viewportHeight: typeof window !== 'undefined' ? window.innerHeight : 844,
    orientation:
      typeof window !== 'undefined' && window.innerWidth > window.innerHeight
        ? 'landscape'
        : 'portrait',
    safeTop: 0,
    safeBottom: 0,
    safeLeft: 0,
    safeRight: 0,
    bannerHeight: 0,
    navHeight: DEFAULT_APP_NAV_HEIGHT_PX,
    keyboardOpen: false,
    detectedNavMode: 'system-managed',
    insetOverride: readSavedInsetOverride(),
    lastRecalculatedAt: Date.now()
  };

  public getSnapshot(): ViewportLayoutSnapshot {
    return this.snapshot;
  }

  public subscribe(listener: (snap: ViewportLayoutSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const current = this.snapshot;
    this.listeners.forEach((fn) => {
      try {
        fn(current);
      } catch {}
    });
  }

  /**
   * Creates a lightweight zero-paint probe element once to accurately measure
   * computed CSS `env(safe-area-inset-*)` + Capacitor `--safe-area-inset-*` values.
   */
  private ensureProbeElement(): HTMLDivElement | null {
    if (typeof document === 'undefined' || !document.body) return null;
    if (this.probeEl && this.probeEl.isConnected) return this.probeEl;

    const el = document.createElement('div');
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'width:0',
      'height:0',
      'visibility:hidden',
      'pointer-events:none',
      'contain:strict',
      'padding-top:var(--sat)',
      'padding-bottom:var(--sab)',
      'padding-left:var(--sal)',
      'padding-right:var(--sar)'
    ].join(';');
    document.body.appendChild(el);
    this.probeEl = el;
    return el;
  }

  private applyInsetFloorCss(mode: DisplayInsetOverride): void {
    if (typeof document === 'undefined') return;
    const floorPx = getFloorForOverride(mode);
    const root = document.documentElement;
    const currentVal = root.style.getPropertyValue('--sab-floor');
    const nextVal = `${floorPx}px`;
    if (currentVal !== nextVal) {
      root.style.setProperty('--sab-floor', nextVal);
    }
  }

  public setInsetOverride(mode: DisplayInsetOverride): void {
    try {
      localStorage.setItem(INSET_OVERRIDE_STORAGE_KEY, mode);
    } catch {}
    if (this.snapshot.insetOverride !== mode) {
      this.snapshot = { ...this.snapshot, insetOverride: mode };
    }
    this.applyInsetFloorCss(mode);
    this.scheduleRecalculate(false);
  }

  public notifyBannerHeightChanged(heightPx: number): void {
    const cleanHeight = Math.max(0, Math.ceil(heightPx));
    if (this.snapshot.bannerHeight !== cleanHeight) {
      this.snapshot = {
        ...this.snapshot,
        bannerHeight: cleanHeight,
        lastRecalculatedAt: Date.now()
      };
      this.emit();
    }
    this.scheduleRecalculate(false);
  }

  public forceRecalculate(): void {
    this.scheduleRecalculate(true);
  }

  public scheduleRecalculate(withSettlePass: boolean = false): void {
    if (typeof window === 'undefined') return;

    if (this.rafId === null) {
      this.rafId = window.requestAnimationFrame(() => {
        this.rafId = null;
        this.measureAndApply();
      });
    }

    // Android animates orientation & 3-button <-> gesture bar transitions over ~150-220ms.
    // Run one clean follow-up frame after settling without polling.
    if (withSettlePass) {
      if (this.settleTimerId !== null) {
        window.clearTimeout(this.settleTimerId);
      }
      this.settleTimerId = window.setTimeout(() => {
        this.settleTimerId = null;
        if (this.rafId === null) {
          this.rafId = window.requestAnimationFrame(() => {
            this.rafId = null;
            this.measureAndApply();
          });
        }
      }, 200);
    }
  }

  private measureAndApply(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const root = document.documentElement;
    this.applyInsetFloorCss(this.snapshot.insetOverride);

    const vv = window.visualViewport;
    const viewportWidth = Math.round(vv?.width || window.innerWidth || 0);
    const viewportHeight = Math.round(vv?.height || window.innerHeight || 0);
    const layoutHeight = Math.round(window.innerHeight || viewportHeight);
    const orientation: 'portrait' | 'landscape' =
      viewportWidth > viewportHeight ? 'landscape' : 'portrait';

    // Track full-height baseline per orientation to accurately detect Android soft keyboard
    if (orientation === this.snapshot.orientation) {
      if (layoutHeight > this.maxObservedHeight) {
        this.maxObservedHeight = layoutHeight;
      }
    } else {
      this.maxObservedHeight = layoutHeight;
    }

    const activeEl = document.activeElement;
    const isTextInputFocused = Boolean(
      activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          (activeEl as HTMLElement).isContentEditable)
    );
    const heightDrop = Math.max(
      layoutHeight - viewportHeight,
      this.maxObservedHeight - viewportHeight
    );
    const keyboardOpen = isTextInputFocused && heightDrop > 130;

    // Measure computed CSS safe-area insets in a single batched read
    const probe = this.ensureProbeElement();
    let safeTop = 0;
    let safeBottom = 0;
    let safeLeft = 0;
    let safeRight = 0;
    if (probe) {
      const cs = window.getComputedStyle(probe);
      safeTop = parsePx(cs.paddingTop);
      safeBottom = parsePx(cs.paddingBottom);
      safeLeft = parsePx(cs.paddingLeft);
      safeRight = parsePx(cs.paddingRight);
    }

    const rootStyle = window.getComputedStyle(root);
    const bannerHeight = parsePx(rootStyle.getPropertyValue('--banner-height'));
    const navHeight =
      parsePx(rootStyle.getPropertyValue('--app-nav-height')) || DEFAULT_APP_NAV_HEIGHT_PX;

    // Infer Android navigation bar mode from real system insets:
    // - 3-button nav bar is typically 42-56dp at bottom (portrait) or side (landscape)
    // - Gesture nav pill is typically 14-34dp at bottom
    // - 0px means OS/WebView already reserves system bars outside the viewport
    const dominantNavInset =
      orientation === 'landscape' ? Math.max(safeBottom, safeLeft, safeRight) : safeBottom;
    let detectedNavMode: AndroidNavMode = 'system-managed';
    if (dominantNavInset >= 38) {
      detectedNavMode = 'three-button';
    } else if (dominantNavInset > 0) {
      detectedNavMode = 'gesture';
    }

    // Only touch DOM attributes/CSS vars when values actually changed (prevents style recalculation thrash)
    const nextKeyboardAttr = keyboardOpen ? 'true' : 'false';
    if (root.getAttribute('data-keyboard-open') !== nextKeyboardAttr) {
      root.setAttribute('data-keyboard-open', nextKeyboardAttr);
    }

    if (root.getAttribute('data-nav-mode') !== detectedNavMode) {
      root.setAttribute('data-nav-mode', detectedNavMode);
    }

    const nextBannerAttr = bannerHeight > 0 ? 'true' : 'false';
    if (root.getAttribute('data-banner-active') !== nextBannerAttr) {
      root.setAttribute('data-banner-active', nextBannerAttr);
    }

    // Keep --app-viewport-height synced for WebViews that lag behind visualViewport changes
    if (viewportHeight > 0) {
      const nextVh = `${viewportHeight}px`;
      if (root.style.getPropertyValue('--app-viewport-height') !== nextVh) {
        root.style.setProperty('--app-viewport-height', nextVh);
      }
    }

    const prev = this.snapshot;
    const changed =
      prev.viewportWidth !== viewportWidth ||
      prev.viewportHeight !== viewportHeight ||
      prev.orientation !== orientation ||
      prev.safeTop !== safeTop ||
      prev.safeBottom !== safeBottom ||
      prev.safeLeft !== safeLeft ||
      prev.safeRight !== safeRight ||
      prev.bannerHeight !== bannerHeight ||
      prev.navHeight !== navHeight ||
      prev.keyboardOpen !== keyboardOpen ||
      prev.detectedNavMode !== detectedNavMode;

    if (changed) {
      this.snapshot = {
        ...prev,
        viewportWidth,
        viewportHeight,
        orientation,
        safeTop,
        safeBottom,
        safeLeft,
        safeRight,
        bannerHeight,
        navHeight,
        keyboardOpen,
        detectedNavMode,
        lastRecalculatedAt: Date.now()
      };
      this.emit();
    }
  }

  public init(): () => void {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return () => {};
    }
    if (this.initialized) {
      this.scheduleRecalculate(false);
      return () => {};
    }
    this.initialized = true;

    this.applyInsetFloorCss(this.snapshot.insetOverride);
    this.measureAndApply();

    const onResize = () => this.scheduleRecalculate(false);
    const onOrientationOrResume = () => this.scheduleRecalculate(true);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        this.scheduleRecalculate(true);
      }
    };
    const onFocusOut = () => this.scheduleRecalculate(false);

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onOrientationOrResume, { passive: true });
    window.addEventListener('pageshow', onOrientationOrResume, { passive: true });
    window.addEventListener('focus', onOrientationOrResume, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    // Capacitor / Cordova native Android resume event (fires when returning from System Settings)
    document.addEventListener('resume', onOrientationOrResume);
    document.addEventListener('focusin', onResize);
    document.addEventListener('focusout', onFocusOut);

    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', onResize, { passive: true });
    }

    // Watch Capacitor SystemBars CSS custom property updates (`--safe-area-inset-*`) on <html>
    if (typeof MutationObserver !== 'undefined') {
      this.styleObserver = new MutationObserver(() => {
        this.scheduleRecalculate(false);
      });
      this.styleObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['style']
      });
    }

    return () => {
      this.initialized = false;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrientationOrResume);
      window.removeEventListener('pageshow', onOrientationOrResume);
      window.removeEventListener('focus', onOrientationOrResume);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('resume', onOrientationOrResume);
      document.removeEventListener('focusin', onResize);
      document.removeEventListener('focusout', onFocusOut);
      if (vv) {
        vv.removeEventListener('resize', onResize);
      }
      if (this.styleObserver) {
        this.styleObserver.disconnect();
        this.styleObserver = null;
      }
      if (this.rafId !== null) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.settleTimerId !== null) {
        window.clearTimeout(this.settleTimerId);
        this.settleTimerId = null;
      }
      if (this.probeEl && this.probeEl.parentNode) {
        this.probeEl.parentNode.removeChild(this.probeEl);
        this.probeEl = null;
      }
    };
  }
}

export const viewportLayoutService = new ViewportLayoutService();
