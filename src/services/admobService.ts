/**
 * Native Android AdMob Banner Service (@capacitor-community/admob)
 *
 * Shows a non-intrusive sticky BOTTOM_CENTER adaptive banner ad ONLY when running
 * inside the native Android app. Completely no-op on Web/PWA and iOS.
 * Handles offline forest mode and ad-load failures gracefully without leaving
 * dead empty space or overlapping bottom navigation buttons.
 */

import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
  type AdMobBannerSize
} from '@capacitor-community/admob';

export const DEFAULT_ANDROID_BANNER_HEIGHT_PX = 60;
const FALLBACK_ADMOB_BANNER_ID = 'ca-app-pub-1956942894913079/6255553514';

export function isNativeAndroidPlatform(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

function resolveAdMobBannerId(): string {
  try {
    const envVal = (import.meta.env?.VITE_ADMOB_BANNER_ID || '').trim();
    if (envVal) return envVal;
  } catch {}
  return FALLBACK_ADMOB_BANNER_ID;
}

function setDocumentBannerOffset(heightPx: number): void {
  if (typeof document === 'undefined') return;
  try {
    const safeHeight = Math.max(0, Math.round(heightPx));
    document.documentElement.style.setProperty('--android-ad-offset', `${safeHeight}px`);
  } catch {}
}

let sdkInitialized = false;

/**
 * Initializes Google Mobile Ads SDK and mounts a sticky BOTTOM_CENTER adaptive banner
 * on native Android only. Returns a cleanup function.
 */
export function initAndroidAdaptiveBanner(
  onHeightChange?: (heightPx: number) => void
): () => void {
  if (!isNativeAndroidPlatform()) {
    setDocumentBannerOffset(0);
    return () => {};
  }

  let disposed = false;
  let lastKnownBannerHeight = DEFAULT_ANDROID_BANNER_HEIGHT_PX;
  let bannerActive = false;
  let showInFlight = false;
  const listenerHandles: Array<{ remove: () => Promise<void> }> = [];

  const applyOffset = (px: number) => {
    if (disposed) return;
    setDocumentBannerOffset(px);
    onHeightChange?.(px);
  };

  const showAdaptiveBanner = async () => {
    if (disposed || showInFlight || bannerActive) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      applyOffset(0);
      return;
    }

    showInFlight = true;
    try {
      // Reserve bottom clearance immediately while online so the nav bar never overlaps the ad slot
      applyOffset(lastKnownBannerHeight);

      if (!sdkInitialized) {
        await AdMob.initialize({
          initializeForTesting: false
        });
        sdkInitialized = true;
      }

      if (disposed) return;

      await AdMob.showBanner({
        adId: resolveAdMobBannerId(),
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: false
      });
      bannerActive = true;
    } catch {
      // Collapse reserved strip cleanly if ads cannot initialize or device has no network
      bannerActive = false;
      applyOffset(0);
    } finally {
      showInFlight = false;
    }
  };

  const handleOnline = () => {
    if (!disposed && !bannerActive) {
      void showAdaptiveBanner();
    }
  };

  const handleOffline = () => {
    if (!disposed && !bannerActive) {
      applyOffset(0);
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
  }

  (async () => {
    try {
      const sizeHandle = await AdMob.addListener(
        BannerAdPluginEvents.SizeChanged,
        (size: AdMobBannerSize) => {
          if (disposed) return;
          if (size && typeof size.height === 'number' && size.height > 0) {
            lastKnownBannerHeight = Math.max(DEFAULT_ANDROID_BANNER_HEIGHT_PX, Math.ceil(size.height));
            applyOffset(lastKnownBannerHeight);
          }
        }
      );
      listenerHandles.push(sizeHandle);

      const loadedHandle = await AdMob.addListener(BannerAdPluginEvents.Loaded, () => {
        if (disposed) return;
        bannerActive = true;
        applyOffset(lastKnownBannerHeight);
      });
      listenerHandles.push(loadedHandle);

      const failedHandle = await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => {
        if (disposed) return;
        bannerActive = false;
        applyOffset(0);
      });
      listenerHandles.push(failedHandle);
    } catch {
      // Proceed gracefully even if listener registration is unavailable
    }

    await showAdaptiveBanner();
  })();

  return () => {
    disposed = true;
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    }
    for (const handle of listenerHandles) {
      void handle.remove().catch(() => {});
    }
    listenerHandles.length = 0;
  };
}
