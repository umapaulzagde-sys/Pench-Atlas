import { Capacitor } from '@capacitor/core';

export const DEFAULT_AUDIO_PACK_ZIP_URL =
  'https://github.com/umapaulzagade-sys/Pench-Atlas/releases/download/audio-v1/grass-ai-audio-pack.zip';

export const DEFAULT_PHOTO_PACK_ZIP_URL =
  'https://github.com/umapaulzagade-sys/Pench-Atlas/releases/download/photos-v1/grass-hd-photos-pack.zip';

const LEGACY_PLACEHOLDER_REPO = 'github.com/govindmendhe/grass-field-notebook';
const AUDIO_PACK_URL_STORAGE_KEY = 'pench_offline_audio_pack_zip_url_v1';
const PHOTO_PACK_URL_STORAGE_KEY = 'pench_offline_photo_pack_zip_url_v1';

/**
 * Returns true whenever the app is running inside a standalone Android/iOS APK
 * (Capacitor native runtime, file://, capacitor://, or ionic:// scheme).
 * In standalone APK mode, all live Gemini API calls and `/api/...` routes are strictly disabled
 * so the public APK uses zero API keys and zero cloud tokens.
 */
export function isStandaloneApkMode(): boolean {
  try {
    if (Capacitor.isNativePlatform()) {
      return true;
    }
  } catch {}
  if (typeof window !== 'undefined' && window.location?.protocol) {
    const proto = window.location.protocol.toLowerCase();
    if (proto === 'file:' || proto === 'capacitor:' || proto === 'ionic:' || proto === 'app:') {
      return true;
    }
  }
  return false;
}

/**
 * Admin batch ZIP exporters (AI Audio Pack & HD Species Photo Pack) are visible ONLY
 * in desktop / AI Studio web preview mode, and completely hidden in the standalone APK.
 */
export function isAdminWebPreviewMode(): boolean {
  return !isStandaloneApkMode();
}

export function getAudioPackZipUrl(): string {
  try {
    const saved = localStorage.getItem(AUDIO_PACK_URL_STORAGE_KEY)?.trim();
    if (saved && /^https?:\/\//i.test(saved) && !saved.includes(LEGACY_PLACEHOLDER_REPO)) {
      return saved;
    }
  } catch {}
  return DEFAULT_AUDIO_PACK_ZIP_URL;
}

export function setAudioPackZipUrl(url: string): string {
  const cleaned = url.trim() || DEFAULT_AUDIO_PACK_ZIP_URL;
  try {
    if (cleaned === DEFAULT_AUDIO_PACK_ZIP_URL) {
      localStorage.removeItem(AUDIO_PACK_URL_STORAGE_KEY);
    } else {
      localStorage.setItem(AUDIO_PACK_URL_STORAGE_KEY, cleaned);
    }
  } catch {}
  return cleaned;
}

export function getPhotoPackZipUrl(): string {
  try {
    const saved = localStorage.getItem(PHOTO_PACK_URL_STORAGE_KEY)?.trim();
    if (saved && /^https?:\/\//i.test(saved) && !saved.includes(LEGACY_PLACEHOLDER_REPO)) {
      return saved;
    }
  } catch {}
  return DEFAULT_PHOTO_PACK_ZIP_URL;
}

export function setPhotoPackZipUrl(url: string): string {
  const cleaned = url.trim() || DEFAULT_PHOTO_PACK_ZIP_URL;
  try {
    if (cleaned === DEFAULT_PHOTO_PACK_ZIP_URL) {
      localStorage.removeItem(PHOTO_PACK_URL_STORAGE_KEY);
    } else {
      localStorage.setItem(PHOTO_PACK_URL_STORAGE_KEY, cleaned);
    }
  } catch {}
  return cleaned;
}

export function resetPackZipUrls(): void {
  try {
    localStorage.removeItem(AUDIO_PACK_URL_STORAGE_KEY);
    localStorage.removeItem(PHOTO_PACK_URL_STORAGE_KEY);
  } catch {}
}
