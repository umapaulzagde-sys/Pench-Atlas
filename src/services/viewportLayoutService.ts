/**
 * Self-Adapting Display & WindowInsets Intelligence Engine
 *
 * Keeps Flora and Grassland (Pench) seamlessly stitched across every Android screen size,
 * punch-hole/notch cutout, orientation, soft keyboard, AdMob adaptive banner height, and
 * 3-button vs. gesture navigation mode with zero overlap, zero blank gaps, and zero tap lag.
 *
 * Dual-Source Insets Pipeline:
 * 1. Native Android `WindowInsetsCompat` Bridge (`window.__updateNativeInsets(...)`):
 *    Injected directly from `MainActivity.java` measuring `Type.systemBars() |
 *    Type.displayCutout() | Type.ime()` in exact dp/CSS pixels.
 * 2. CSS Fallback (`env(safe-area-inset-*)` + Capacitor SystemBars `--safe-area-inset-*`):
 *    Automatically active on Web/PWA or older WebViews before native insets arrive.
 */

export type AndroidNavMode = 'gesture' | 'three-button' | 'system-managed';
export type DisplayInsetOverride = 'auto' | 'gesture' | 'three-button';

export interface NativeWindowInsetsPayload {
  statusBarTop: number;
  navBarBottom: number;
  leftInset: number;
  rightInset: number;
  imeBottom?: number;
  navMode?: AndroidNavMode | '3-button';
}

export interface ViewportLayoutSnapshot {
  viewportWidth: number;
  viewportHeight: number;
  orientation: 'portrait' | 'landscape';
  safeTop: number;
  safeBottom: number;
  safeLeft: number;
  safeRight: number;
  imeBottom: number;
  bannerHeight: number;
  navHeight: number;
  keyboardOpen: boolean;
  detectedNavMode: AndroidNavMode;
  insetOverride: DisplayInsetOverride;
  nativeInsetsActive: boolean;
  lastRecalculatedAt: number;
}

declare global {
  interface Window {
    __updateNativeInsets?: (payload: NativeWindowInsetsPayload) => void;
    __penchPendingNativeInsets?: NativeWindowInsetsPayload;
  }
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

function normalizeNavMode(raw?: string): AndroidNavMode | null {
  if (raw === '3-button' || raw === 'three-button') return 'three-button';
  if (raw === 'gesture') return 'gesture';
  if (raw === 'system-managed') return 'system-managed';
  return null;
}

class ViewportLayoutService {
  private initialized = false;
  private rafId: number | null = null;
  private settleTimerId: number | null = null;
  private probeEl: HTMLDivElement | null = null;
  private styleObserver: MutationObserver | null = null;
  private capAppListenerCleanup: (() => void) | null = null;
  private listeners = new Set<(snap: ViewportLayoutSnapshot) => void>();
  private maxObservedHeight = 0;
  private nativeInsets: NativeWindowInsetsPayload | null = null;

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
    imeBottom: 0,
    bannerHeight: 0,
    navHeight: DEFAULT_APP_NAV_HEIGHT_PX,
    keyboardOpen: false,
    detectedNavMode: 'system-managed',
    insetOverride: readSavedInsetOverride(),
    nativeInsetsActive: false,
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

  private setRootVarIfChanged(name: string, value: string): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (root.style.getPropertyValue(name) !== value) {
      root.style.setProperty(name, value);
    }
  }

  /**
   * Receives exact dp/CSS-px system bar, display cutout, and IME insets directly from
   * Android `MainActivity.java` (`WindowInsetsCompat`) and updates root CSS vars immediately.
   */
  public applyNativeInsets(payload: NativeWindowInsetsPayload): void {
    if (!payload || typeof document === 'undefined') return;

    const top = Math.max(0, Math.round(Number(payload.statusBarTop) || 0));
    const bottom = Math.max(0, Math.round(Number(payload.navBarBottom) || 0));
    const left = Math.max(0, Math.round(Number(payload.leftInset) || 0));
    const right = Math.max(0, Math.round(Number(payload.rightInset) || 0));
    const imeBottom = Math.max(0, Math.round(Number(payload.imeBottom) || 0));

    this.nativeInsets = {
      statusBarTop: top,
      navBarBottom: bottom,
      leftInset: left,
      rightInset: right,
      imeBottom,
      navMode: payload.navMode
    };

    this.setRootVarIfChanged('--native-safe-top', `${top}px`);
    this.setRootVarIfChanged('--native-safe-bottom', `${bottom}px`);
    this.setRootVarIfChanged('--native-safe-left', `${left}px`);
    this.setRootVarIfChanged('--native-safe-right', `${right}px`);
    this.setRootVarIfChanged('--native-ime-bottom', `${imeBottom}px`);

    this.scheduleRecalculate(false);
  }

  /**
   * Lightweight zero-paint probe element to read live resolved CSS safe-area variables
   * in a single batched `getComputedStyle` call without layout thrashing.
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
      'padding-top:var(--safe-top)',
      'padding-bottom:var(--safe-bottom)',
      'padding-left:var(--safe-left)',
      'padding-right:var(--safe-right)'
    ].join(';');
    document.body.appendChild(el);
    this.probeEl = el;
    return el;
  }

  private applyInsetFloorCss(mode: DisplayInsetOverride): void {
    const floorPx = getFloorForOverride(mode);
    this.setRootVarIfChanged('--sab-floor', `${floorPx}px`);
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

    // Android animates orientation & 3-button <-> gesture transitions over ~150-220ms.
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
    const nativeImeBottom = this.nativeInsets?.imeBottom || 0;
    const keyboardOpen = nativeImeBottom > 80 || (isTextInputFocused && heightDrop > 130);

    // Single batched read of computed safe-area insets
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
    const bannerHeight = parsePx(
      rootStyle.getPropertyValue('--ad-height') || rootStyle.getPropertyValue('--banner-height')
    );
    const navHeight =
      parsePx(rootStyle.getPropertyValue('--app-nav-height')) || DEFAULT_APP_NAV_HEIGHT_PX;

    const nativeMode = normalizeNavMode(this.nativeInsets?.navMode);
    const dominantNavInset =
      orientation === 'landscape' ? Math.max(safeBottom, safeLeft, safeRight) : safeBottom;
    let detectedNavMode: AndroidNavMode = nativeMode || 'system-managed';
    if (!nativeMode) {
      if (dominantNavInset >= 38) {
        detectedNavMode = 'three-button';
      } else if (dominantNavInset > 0) {
        detectedNavMode = 'gesture';
      }
    }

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

    if (viewportHeight > 0) {
      this.setRootVarIfChanged('--app-viewport-height', `${viewportHeight}px`);
    }

    const nativeInsetsActive = this.nativeInsets !== null;
    const prev = this.snapshot;
    const changed =
      prev.viewportWidth !== viewportWidth ||
      prev.viewportHeight !== viewportHeight ||
      prev.orientation !== orientation ||
      prev.safeTop !== safeTop ||
      prev.safeBottom !== safeBottom ||
      prev.safeLeft !== safeLeft ||
      prev.safeRight !== safeRight ||
      prev.imeBottom !== nativeImeBottom ||
      prev.bannerHeight !== bannerHeight ||
      prev.navHeight !== navHeight ||
      prev.keyboardOpen !== keyboardOpen ||
      prev.detectedNavMode !== detectedNavMode ||
      prev.nativeInsetsActive !== nativeInsetsActive;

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
        imeBottom: nativeImeBottom,
        bannerHeight,
        navHeight,
        keyboardOpen,
        detectedNavMode,
        nativeInsetsActive,
        lastRecalculatedAt: Date.now()
      };
      this.emit();
    }
  }

  public init(): () => void {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return () => {};
    }

    // Always bind the global native insets receiver immediately so MainActivity.java can push updates
    window.__updateNativeInsets = (payload: NativeWindowInsetsPayload) => {
      this.applyNativeInsets(payload);
    };

    if (window.__penchPendingNativeInsets) {
      const pending = window.__penchPendingNativeInsets;
      delete window.__penchPendingNativeInsets;
      this.applyNativeInsets(pending);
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
    document.addEventListener('resume', onOrientationOrResume);
    document.addEventListener('focusin', onResize);
    document.addEventListener('focusout', onFocusOut);

    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', onResize, { passive: true });
    }

    // Optional Capacitor App plugin resume listener (safe when plugin is absent)
    try {
      const capApp = (window as unknown as {
        Capacitor?: {
          Plugins?: {
            App?: {
              addListener?: (
                event: string,
                cb: () => void
              ) => Promise<{ remove: () => Promise<void> }>;
            };
          };
        };
      }).Capacitor?.Plugins?.App;
      if (typeof capApp?.addListener === 'function') {
        void capApp
          .addListener('resume', onOrientationOrResume)
          .then((handle) => {
            this.capAppListenerCleanup = () => {
              void handle?.remove?.().catch(() => {});
            };
          })
          .catch(() => {});
      }
    } catch {}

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
      if (this.capAppListenerCleanup) {
        this.capAppListenerCleanup();
        this.capAppListenerCleanup = null;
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
