import { Capacitor } from '@capacitor/core';
import { Language } from '../types';

export const DEFAULT_AUDIO_PACK_ZIP_URL =
  'https://github.com/umapaulzagde-sys/Pench-Atlas/releases/download/audio-v1/grass-ai-audio-pack.zip';

export const DEFAULT_AUDIO_MR_PACK_ZIP_URL =
  'https://github.com/umapaulzagde-sys/Pench-Atlas/releases/download/audio-mr-v1/grass-ai-audio-mr-pack.zip';

export const DEFAULT_AUDIO_HI_PACK_ZIP_URL =
  'https://github.com/umapaulzagde-sys/Pench-Atlas/releases/download/audio-hi-v1/grass-ai-audio-hi-pack.zip';

export const DEFAULT_AUDIO_EN_PACK_ZIP_URL =
  'https://github.com/umapaulzagde-sys/Pench-Atlas/releases/download/audio-en-v1/grass-ai-audio-en-pack.zip';

export const DEFAULT_PHOTO_PACK_ZIP_URL =
  'https://github.com/umapaulzagde-sys/Pench-Atlas/releases/download/photos-v1/grass-hd-photos-pack.zip';

export const DEFAULT_AUDIO_UPDATE_ZIP_URL =
  'https://github.com/umapaulzagde-sys/Pench-Atlas/releases/download/audio-update-v1/grass-ai-audio-update.zip';

export const DEFAULT_PHOTO_UPDATE_ZIP_URL =
  'https://github.com/umapaulzagde-sys/Pench-Atlas/releases/download/photos-update-v1/grass-hd-photos-update.zip';

const LEGACY_PLACEHOLDER_REPOS = [
  'github.com/govindmendhe/grass-field-notebook',
  'github.com/umapaulzagade-sys/Pench-Atlas'
];
const AUDIO_PACK_URL_STORAGE_KEY = 'pench_offline_audio_pack_zip_url_v1';
const PHOTO_PACK_URL_STORAGE_KEY = 'pench_offline_photo_pack_zip_url_v1';
const AUDIO_UPDATE_URL_STORAGE_KEY = 'pench_offline_audio_update_zip_url_v1';
const PHOTO_UPDATE_URL_STORAGE_KEY = 'pench_offline_photo_update_zip_url_v1';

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

function readUrl(key: string, fallback: string): string {
  try {
    const saved = localStorage.getItem(key)?.trim();
    const isStale = LEGACY_PLACEHOLDER_REPOS.some((bad) => saved?.includes(bad));
    if (saved && /^https?:\/\//i.test(saved) && !isStale) {
      return saved;
    }
  } catch {}
  return fallback;
}

function writeUrl(key: string, url: string, fallback: string): string {
  const cleaned = url.trim() || fallback;
  try {
    if (cleaned === fallback) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, cleaned);
    }
  } catch {}
  return cleaned;
}

export function getAudioPackZipUrl(): string {
  return readUrl(AUDIO_PACK_URL_STORAGE_KEY, DEFAULT_AUDIO_PACK_ZIP_URL);
}

export function getAudioPackZipUrlForLanguage(lang: Language): string {
  const customBase = getAudioPackZipUrl();
  // If admin configured a custom GitHub repo URL, derive the per-language release URL from the same repo
  const repoMatch = customBase.match(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/releases\/download\//i);
  const repoPath = repoMatch ? repoMatch[1] : 'umapaulzagde-sys/Pench-Atlas';
  if (lang === 'mr') {
    return `https://github.com/${repoPath}/releases/download/audio-mr-v1/grass-ai-audio-mr-pack.zip`;
  }
  if (lang === 'hi') {
    return `https://github.com/${repoPath}/releases/download/audio-hi-v1/grass-ai-audio-hi-pack.zip`;
  }
  return `https://github.com/${repoPath}/releases/download/audio-en-v1/grass-ai-audio-en-pack.zip`;
}

/**
 * Ordered audio pack URLs for a chosen language:
 * 1. Dedicated per-language GitHub Release (`audio-mr-v1` / `audio-hi-v1` / `audio-en-v1`)
 * 2. Combined All-in-One GitHub Release (`audio-v1/grass-ai-audio-pack.zip`) fallback
 */
export function getAudioPackCandidateUrls(lang: Language): string[] {
  return Array.from(
    new Set([getAudioPackZipUrlForLanguage(lang), getAudioPackZipUrl(), getAudioUpdateZipUrl()])
  );
}

export function setAudioPackZipUrl(url: string): string {
  return writeUrl(AUDIO_PACK_URL_STORAGE_KEY, url, DEFAULT_AUDIO_PACK_ZIP_URL);
}

export function getPhotoPackZipUrl(): string {
  return readUrl(PHOTO_PACK_URL_STORAGE_KEY, DEFAULT_PHOTO_PACK_ZIP_URL);
}

export function setPhotoPackZipUrl(url: string): string {
  return writeUrl(PHOTO_PACK_URL_STORAGE_KEY, url, DEFAULT_PHOTO_PACK_ZIP_URL);
}

export function getAudioUpdateZipUrl(): string {
  return readUrl(AUDIO_UPDATE_URL_STORAGE_KEY, DEFAULT_AUDIO_UPDATE_ZIP_URL);
}

export function setAudioUpdateZipUrl(url: string): string {
  return writeUrl(AUDIO_UPDATE_URL_STORAGE_KEY, url, DEFAULT_AUDIO_UPDATE_ZIP_URL);
}

export function getPhotoUpdateZipUrl(): string {
  return readUrl(PHOTO_UPDATE_URL_STORAGE_KEY, DEFAULT_PHOTO_UPDATE_ZIP_URL);
}

export function setPhotoUpdateZipUrl(url: string): string {
  return writeUrl(PHOTO_UPDATE_URL_STORAGE_KEY, url, DEFAULT_PHOTO_UPDATE_ZIP_URL);
}

export function resetPackZipUrls(): void {
  try {
    localStorage.removeItem(AUDIO_PACK_URL_STORAGE_KEY);
    localStorage.removeItem(PHOTO_PACK_URL_STORAGE_KEY);
    localStorage.removeItem(AUDIO_UPDATE_URL_STORAGE_KEY);
    localStorage.removeItem(PHOTO_UPDATE_URL_STORAGE_KEY);
  } catch {}
}
