import React, { useEffect, useState } from 'react';
import { dbService } from '../services/db';
import { offlineCacheService } from '../services/offlineCacheService';

interface CachedImgProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  fallback?: React.ReactNode;
}

/**
 * Browser-Cache & IndexedDB Offline-First Image Component:
 * 1. Synchronously uses hydrated in-memory ObjectURL if available (0ms load, zero network).
 * 2. On mount for http(s) URLs, ALWAYS checks IndexedDB (`offline_image_blobs`) + Browser CacheStorage
 *    FIRST using canonical URL/photo-ID matching; only hits the network if not yet cached locally.
 * 3. When offline / Offline Only mode is active and the image isn't cached, triggers onError cleanly
 *    for SVG fallback without hanging requests.
 */
export const CachedImg: React.FC<CachedImgProps> = ({
  src,
  fallback = null,
  onError,
  alt = '',
  referrerPolicy = 'no-referrer',
  ...rest
}) => {
  const [resolvedSrc, setResolvedSrc] = useState<string>(() => {
    if (!src) return '';
    const syncHit = offlineCacheService.getCachedUrlSync(src) || dbService.getCachedObjectUrlSync(src);
    if (syncHit) return syncHit;
    return src.startsWith('http') ? '' : src;
  });
  const [failedCompletely, setFailedCompletely] = useState(false);
  const [proxyAttempted, setProxyAttempted] = useState(false);

  useEffect(() => {
    let active = true;
    setFailedCompletely(false);
    setProxyAttempted(false);

    if (!src) {
      setResolvedSrc('');
      return;
    }

    const syncHit = offlineCacheService.getCachedUrlSync(src) || dbService.getCachedObjectUrlSync(src);
    if (syncHit) {
      setResolvedSrc(syncHit);
      return;
    }

    if (!src.startsWith('http')) {
      setResolvedSrc(src);
      return;
    }

    // Check IndexedDB & Browser CacheStorage FIRST before touching the network
    setResolvedSrc('');

    offlineCacheService.readImageObjectUrl(src).then((localObjUrl) => {
      if (!active) return;
      if (localObjUrl) {
        setResolvedSrc(localObjUrl);
      } else {
        setResolvedSrc(src);
      }
    });

    return () => {
      active = false;
    };
  }, [src]);

  const handleImgError = async (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (src && !resolvedSrc.startsWith('blob:') && src.startsWith('http')) {
      const localObjUrl = await offlineCacheService.readImageObjectUrl(src);
      if (localObjUrl) {
        setResolvedSrc(localObjUrl);
        return;
      }

      const isOnline =
        typeof navigator !== 'undefined' &&
        navigator.onLine &&
        (typeof localStorage === 'undefined' || localStorage.getItem('offline_only_mode') !== 'true');

      if (isOnline && !proxyAttempted && src.startsWith('https://')) {
        try {
          const host = new URL(src).hostname.toLowerCase();
          const proxyHosts = [
            'inaturalist-open-data.s3.amazonaws.com',
            'static.inaturalist.org',
            'upload.wikimedia.org',
            'thumb.wikimedia.org',
            'object.jacq.org',
            's3.amazonaws.com',
            'indiabiodiversity.org'
          ];
          if (proxyHosts.some((h) => host === h || host.endsWith(`.${h}`))) {
            setProxyAttempted(true);
            setResolvedSrc(`/api/offline-image-proxy?url=${encodeURIComponent(src)}`);
            return;
          }
        } catch {}
      }
    }
    setFailedCompletely(true);
    if (onError) {
      onError(e);
    }
  };

  if (!src || (failedCompletely && fallback)) {
    return <>{fallback}</>;
  }

  if (failedCompletely) {
    return null;
  }

  return (
    <img
      src={resolvedSrc || undefined}
      alt={alt}
      referrerPolicy={referrerPolicy}
      onError={handleImgError}
      {...rest}
    />
  );
};
