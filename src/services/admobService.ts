/**
 * Native Android AdMob Banner Service (@capacitor-community/admob)
 *
 * Shows a non-intrusive sticky BOTTOM_CENTER adaptive banner ad ONLY when running
 * inside the native Android app. Completely no-op on Web/PWA and iOS.
 * - Runs Google UMP consent check (GDPR/EEA/UK) cleanly before requesting ads.
 * - Dynamically updates `--ad-height` (and `--android-ad-offset`) via
 *   BannerAdPluginEvents.SizeChanged registered BEFORE showBanner().
 * - Exposes hideAndroidBanner() / resumeAndroidBanner() / removeAndroidBanner()
 *   so fullscreen overlays (splash screen, fullscreen photo lightbox) never overlap ads,
 *   and resets `--ad-height` back to 0px whenever hidden or removed.
 */

import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  AdmobConsentStatus,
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

export function setDocumentAdHeight(heightPx: number): void {
  if (typeof document === 'undefined') return;
  try {
    const safeHeight = Math.max(0, Math.ceil(heightPx));
    document.documentElement.style.setProperty('--ad-height', `${safeHeight}px`);
    document.documentElement.style.setProperty('--android-ad-offset', `${safeHeight}px`);
  } catch {}
}

let sdkInitialized = false;
let consentChecked = false;
let bannerMounted = false;
let bannerHiddenCount = 0;

/**
 * Checks Google UMP consent status on native Android before showing ads.
 * Non-EEA users (e.g. India) receive NOT_REQUIRED with zero popup shown.
 */
async function ensureGoogleUmpConsent(): Promise<void> {
  if (consentChecked || !isNativeAndroidPlatform()) return;
  consentChecked = true;
  try {
    const consentInfo = await AdMob.requestConsentInfo({});
    if (
      consentInfo?.isConsentFormAvailable &&
      consentInfo.status === AdmobConsentStatus.REQUIRED
    ) {
      await AdMob.showConsentForm();
    }
  } catch {
    // Offline or UMP not configured for region — allow AdMob SDK to handle gracefully
  }
}

/**
 * Temporarily hides the native AdMob banner (e.g. during fullscreen photo lightbox)
 * and immediately resets `--ad-height` to 0px to prevent UI overlap or accidental clicks.
 */
export async function hideAndroidBanner(): Promise<void> {
  bannerHiddenCount += 1;
  setDocumentAdHeight(0);
  if (!isNativeAndroidPlatform() || !bannerMounted) return;
  try {
    await AdMob.hideBanner();
  } catch {
    // ignore if banner is not currently shown
  }
}

/**
 * Resumes the native AdMob banner after fullscreen overlays close.
 * Native SizeChanged event restores `--ad-height` automatically.
 */
export async function resumeAndroidBanner(): Promise<void> {
  bannerHiddenCount = Math.max(0, bannerHiddenCount - 1);
  if (bannerHiddenCount > 0) return;
  if (!isNativeAndroidPlatform() || !bannerMounted) return;
  try {
    await AdMob.resumeBanner();
  } catch {
    // ignore if banner is not currently mounted
  }
}

/**
 * Removes the native AdMob banner and immediately resets `--ad-height` to 0px.
 */
export async function removeAndroidBanner(): Promise<void> {
  bannerMounted = false;
  bannerHiddenCount = 0;
  setDocumentAdHeight(0);
  if (!isNativeAndroidPlatform()) return;
  try {
    await AdMob.removeBanner();
  } catch {
    // ignore if banner is not currently mounted
  }
}

/**
 * Initializes Google Mobile Ads SDK, verifies UMP consent, and mounts a sticky
 * BOTTOM_CENTER adaptive banner on native Android only. Registers SizeChanged
 * listener BEFORE showBanner() so `--ad-height` tracks the exact Adaptive Banner
 * height on every device/Android version. Returns a cleanup function that removes
 * listeners and resets `--ad-height` to 0px.
 */
export function initAndroidAdaptiveBanner(
  onHeightChange?: (heightPx: number) => void
): () => void {
  if (!isNativeAndroidPlatform()) {
    setDocumentAdHeight(0);
    return () => {};
  }

  let disposed = false;
  let lastKnownBannerHeight = 0;
  let bannerActive = false;
  let showInFlight = false;
  const listenerHandles: Array<{ remove: () => Promise<void> }> = [];

  const applyAdHeight = (px: number) => {
    const safePx = bannerHiddenCount > 0 ? 0 : Math.max(0, Math.ceil(px));
    setDocumentAdHeight(safePx);
    if (!disposed) {
      onHeightChange?.(safePx);
    }
  };

  const showAdaptiveBanner = async () => {
    if (disposed || showInFlight || bannerActive) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      applyAdHeight(0);
      return;
    }

    showInFlight = true;
    try {
      if (!sdkInitialized) {
        await AdMob.initialize({
          initializeForTesting: false
        });
        sdkInitialized = true;
      }

      if (disposed) return;

      await ensureGoogleUmpConsent();

      if (disposed) return;

      await AdMob.showBanner({
        adId: resolveAdMobBannerId(),
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: false
      });
      bannerActive = true;
      bannerMounted = true;
      if (bannerHiddenCount > 0) {
        await AdMob.hideBanner().catch(() => {});
        applyAdHeight(0);
      } else if (lastKnownBannerHeight > 0) {
        applyAdHeight(lastKnownBannerHeight);
      }
    } catch {
      bannerActive = false;
      bannerMounted = false;
      applyAdHeight(0);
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
      applyAdHeight(0);
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
  }

  (async () => {
    try {
      // Register SizeChanged listener BEFORE calling AdMob.showBanner()
      const sizeHandle = await AdMob.addListener(
        BannerAdPluginEvents.SizeChanged,
        (size: AdMobBannerSize) => {
          if (disposed) return;
          const nextHeight = size && typeof size.height === 'number' && size.height > 0
            ? Math.ceil(size.height)
            : 0;
          lastKnownBannerHeight = nextHeight;
          applyAdHeight(nextHeight);
        }
      );
      listenerHandles.push(sizeHandle);

      const loadedHandle = await AdMob.addListener(BannerAdPluginEvents.Loaded, () => {
        if (disposed) return;
        bannerActive = true;
        bannerMounted = true;
        if (bannerHiddenCount > 0) {
          void AdMob.hideBanner().catch(() => {});
          applyAdHeight(0);
        } else if (lastKnownBannerHeight > 0) {
          applyAdHeight(lastKnownBannerHeight);
        }
      });
      listenerHandles.push(loadedHandle);

      const failedHandle = await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => {
        if (disposed) return;
        bannerActive = false;
        bannerMounted = false;
        lastKnownBannerHeight = 0;
        applyAdHeight(0);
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
    void removeAndroidBanner();
  };
}
