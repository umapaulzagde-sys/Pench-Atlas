/**
 * Native-Safe File Save & Export Utility (Capacitor Android + Web/PWA)
 *
 * Inside Android WebView, `<a download="file">` on `blob:` or `data:` URLs fails silently.
 * On native Android (Capacitor), this helper writes the file directly into device storage
 * via `@capacitor/filesystem` (`Directory.Documents/PenchFloraAtlas/exports/<filename>`)
 * and optionally opens the native Share sheet when supported. On Web/PWA, it triggers a
 * clean browser download and revokes the ObjectURL to prevent memory leaks.
 */

import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';

export interface NativeFileSaveResult {
  status: 'saved_native' | 'shared' | 'downloaded' | 'failed';
  path?: string;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function blobToBase64(blob: Blob): Promise<string> {
  if (typeof blob.arrayBuffer === 'function') {
    const buf = await blob.arrayBuffer();
    return arrayBufferToBase64(buf);
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(reader.error || new Error('FileReader failed'));
    reader.readAsDataURL(blob);
  });
}

function sanitizeFilename(filename: string): string {
  return (filename || 'export.dat')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .slice(0, 120);
}

/**
 * Saves or downloads a Blob safely on both native Android WebView and desktop/mobile browsers.
 */
export async function saveOrDownloadBlob(
  blob: Blob,
  filename: string,
  options?: { tryNativeShare?: boolean; shareTitle?: string; shareText?: string }
): Promise<NativeFileSaveResult> {
  const safeName = sanitizeFilename(filename);

  // 1. Optional native Share Sheet first when explicitly requested (e.g., backup export)
  if (options?.tryNativeShare && typeof navigator !== 'undefined' && typeof File !== 'undefined') {
    try {
      const file = new File([blob], safeName, { type: blob.type || 'application/octet-stream' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: options.shareTitle || safeName,
          text: options.shareText || 'Flora and Grassland (Pench)',
          files: [file]
        });
        return { status: 'shared' };
      }
    } catch {
      // User cancelled or share unsupported — continue cleanly to filesystem/download
    }
  }

  // 2. Native Capacitor Android: persist via @capacitor/filesystem into Documents/PenchFloraAtlas/exports/
  try {
    if (Capacitor.isNativePlatform()) {
      const base64Data = await blobToBase64(blob);
      const exportPath = `PenchFloraAtlas/exports/${safeName}`;
      try {
        const res = await Filesystem.writeFile({
          path: exportPath,
          data: base64Data,
          directory: Directory.Documents,
          recursive: true
        });
        return { status: 'saved_native', path: res.uri || exportPath };
      } catch {
        // Fallback to app-private Directory.Data if scoped storage restricts Documents
        const fallbackRes = await Filesystem.writeFile({
          path: exportPath,
          data: base64Data,
          directory: Directory.Data,
          recursive: true
        });
        return { status: 'saved_native', path: fallbackRes.uri || exportPath };
      }
    }
  } catch {
    // Fall through cleanly to Web anchor download
  }

  // 3. Web / PWA fallback with guaranteed ObjectURL cleanup
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => {
      try {
        URL.revokeObjectURL(url);
      } catch {}
    }, 2000);
    return { status: 'downloaded' };
  } catch {
    return { status: 'failed' };
  }
}

/**
 * Converts a `data:` URL (e.g. PNG from <canvas>) into a Blob and saves/downloads safely.
 */
export async function saveOrDownloadDataUrl(
  dataUrl: string,
  filename: string,
  options?: { tryNativeShare?: boolean; shareTitle?: string; shareText?: string }
): Promise<NativeFileSaveResult> {
  try {
    const resp = await fetch(dataUrl);
    const blob = await resp.blob();
    return saveOrDownloadBlob(blob, filename, options);
  } catch {
    return { status: 'failed' };
  }
}
