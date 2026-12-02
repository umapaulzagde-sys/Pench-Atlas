/**
 * Pure Browser-Cache + IndexedDB Offline Field Data Modal (Zero ZIP / Zero OPFS)
 *
 * Preloads & verifies:
 * 1. Complete App Shell (HTML, JS/CSS bundles, Service Worker, Icons, Fonts) in Browser CacheStorage
 * 2. All species JSON (Grasses, Legumes, Vidarbha Medicinals & Forest Trees) + SOPs + Glossary
 * 3. All license-verified photographs (Hero, Gallery, Seeds & ALL 7 Forest Tree Season/Part Images)
 *    saved cleanly into IndexedDB (`offline_image_blobs`) + Browser CacheStorage for zero-internet field beats.
 */

import React, { useEffect, useState } from 'react';
import {
  Download,
  CheckCircle2,
  X,
  HardDrive,
  Loader2,
  AlertTriangle,
  Database,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { Language } from '../types';
import { healthMonitor } from '../services/healthMonitor';
import { coreGrassSpecies } from '../data/grasses';
import {
  offlineCacheService,
  OfflineStorageStats,
  OFFLINE_DISMISSED_FLAG_KEY
} from '../services/offlineCacheService';
import { PWAInstallButton } from './PWAInstallButton';

interface OfflineDownloadModalProps {
  currentLang: Language;
  totalSpeciesCount?: number;
  onClose: () => void;
  onComplete?: () => void;
  onProgressUpdate?: (progress: number) => void;
  isFirstTimePrompt?: boolean;
  onDismissPrompt?: () => void;
}

export const OfflineDownloadModal: React.FC<OfflineDownloadModalProps> = ({
  currentLang,
  totalSpeciesCount,
  onClose,
  onComplete,
  onProgressUpdate,
  isFirstTimePrompt = false,
  onDismissPrompt
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const [localStats, setLocalStats] = useState<OfflineStorageStats | null>(null);

  const totalCount = totalSpeciesCount || coreGrassSpecies.length;

  useEffect(() => {
    offlineCacheService.getOfflineStats().then(setLocalStats).catch(() => {});
  }, [isComplete]);

  const handleStartBrowserCacheDownload = async () => {
    if (isDownloading || isClearing) return;
    setIsDownloading(true);
    setDownloadFailed(false);
    setIsComplete(false);
    setConfirmClear(false);
    setProgress(2);
    if (onProgressUpdate) onProgressUpdate(2);
    setStatusMessage(
      currentLang === 'mr'
        ? 'सर्व प्रजाती नोंदी, ओळख की व प्रमाणित छायाचित्रे ब्राउझर कॅशमध्ये जतन होत आहेत...'
        : currentLang === 'hi'
        ? 'सभी प्रजाति विवरण, पहचान कुंजी व प्रमाणित फोटो ब्राउज़र कैश में सहेजे जा रहे हैं...'
        : 'Caching species monographs, identification keys & verified photographs...'
    );

    const success = await healthMonitor.downloadFullOfflinePackage((pct, text) => {
      setProgress(pct);
      if (onProgressUpdate) onProgressUpdate(pct);
      setStatusMessage(text);
    });

    const latestStats = await offlineCacheService.getOfflineStats().catch(() => null);
    if (latestStats) setLocalStats(latestStats);
    setIsDownloading(false);

    if (success) {
      setIsComplete(true);
      if (onProgressUpdate) onProgressUpdate(100);
      if (onComplete) onComplete();
    } else {
      setDownloadFailed(true);
    }
  };

  const handleClearCache = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setIsClearing(true);
    setConfirmClear(false);
    try {
      await offlineCacheService.clearOfflineCache();
      const latestStats = await offlineCacheService.getOfflineStats().catch(() => null);
      setLocalStats(latestStats);
      setIsComplete(false);
      setProgress(0);
      setStatusMessage('');
    } finally {
      setIsClearing(false);
    }
  };

  const handleLaterClick = () => {
    try {
      localStorage.setItem(OFFLINE_DISMISSED_FLAG_KEY, 'true');
    } catch {}
    if (onDismissPrompt) {
      onDismissPrompt();
    } else {
      onClose();
    }
  };

  const savedMb = localStats ? (localStats.totalBytes / (1024 * 1024)).toFixed(1) : '0.0';
  const hasCachedPhotos = Boolean(localStats && localStats.count > 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-emerald-800/20 space-y-4 animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 shrink-0">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-stone-900">
                {isFirstTimePrompt
                  ? currentLang === 'mr'
                    ? 'जंगलात ऑफलाईन वापरण्यासाठी संपूर्ण डेटा ब्राउझरमध्ये जतन करा'
                    : currentLang === 'hi'
                    ? 'जंगल में ऑफ़लाइन उपयोग के लिए सारा डेटा ब्राउज़र कैश में सहेजें'
                    : 'Save Full App & All Photos to Browser Cache'
                  : currentLang === 'mr'
                  ? 'संपूर्ण ऑफलाईन डेटा व फोटो कॅश (Browser Cache)'
                  : currentLang === 'hi'
                  ? 'संपूर्ण ऑफ़लाइन डेटा व फोटो कैश (Browser Cache)'
                  : 'Complete Offline Browser Cache & Storage'}
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                {currentLang === 'mr'
                  ? 'सर्व प्रजाती, झाडांचे तिन्ही ऋतूंचे फोटो व संपूर्ण वेबसाइट थेट ब्राउझर कॅशमध्ये जतन होतात'
                  : currentLang === 'hi'
                  ? 'सभी प्रजातियाँ, पेड़ों की तीनों ऋतुओं के फोटो और ऐप सीधे ब्राउज़र कैश में सेव होते हैं'
                  : 'Caches the full app shell, species catalog, and all photographs directly in your browser'}
              </p>
            </div>
          </div>

          <button
            onClick={handleLaterClick}
            disabled={isDownloading || isClearing}
            className="p-1.5 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-600 transition-colors disabled:opacity-40 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Coverage Summary Card */}
        <div className="bg-emerald-50/75 rounded-2xl p-4 border border-emerald-200 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-emerald-950 flex items-center space-x-1.5">
              <HardDrive className="w-4 h-4 text-emerald-700" />
              <span>
                {currentLang === 'mr'
                  ? `ऑफलाईन साठवणूक (${totalCount} प्रजाती)`
                  : `Offline Browser Storage (${totalCount} species)`}
              </span>
            </span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-200/80 text-emerald-950">
              {hasCachedPhotos ? `${localStats?.count} Photos • ${savedMb} MB` : 'Cache + IDB'}
            </span>
          </div>

          <ul className="space-y-1 text-stone-700 ml-5 list-disc leading-relaxed">
            <li>
              <strong>
                {currentLang === 'mr'
                  ? 'सर्व गवत, द्विदल, वनौषधी, तणे व जंगल वृक्ष:'
                  : 'All Grass, Legume, Medicinal, Weed & Forest Tree Photos:'}
              </strong>{' '}
              {currentLang === 'mr'
                ? 'मुख्य फोटो, बियाणे व जंगल झाडांचे तिन्ही ऋतू (पावसाळा/हिवाळा/उन्हाळा) + खोड/पाने/फुले/फळे सर्व फोटो साठवले जातात.'
                : 'Downloads hero, seed, gallery images plus all 3 seasonal & 4 anatomical tree photos.'}
            </li>
            <li>
              <strong>
                {currentLang === 'mr' ? 'पूर्ण ऑफलाईन वनस्पती कोश:' : 'Complete Offline Botanical Atlas:'}
              </strong>{' '}
              {currentLang === 'mr'
                ? 'ॲप प्रणाली, सर्व प्रजाती नोंदी व ओळख की थेट ब्राउझर कॅश व IndexedDB मध्ये जतन होतात — शून्य नेटवर्क क्षेत्रातही पूर्ण कार्यरत.'
                : 'Application shell, taxonomic monographs & identification keys load directly from Service Worker CacheStorage & IndexedDB.'}
            </li>
          </ul>

          {hasCachedPhotos && !isDownloading && (
            <div className="mt-2 pt-2 border-t border-emerald-200 text-xs font-bold text-emerald-900 flex items-center justify-between">
              <span>
                {currentLang === 'mr'
                  ? `सध्या ब्राउझरमध्ये जतन: ${localStats?.count} फोटो (${savedMb} MB)`
                  : `Currently cached in browser: ${localStats?.count} photos (${savedMb} MB)`}
              </span>
              {localStats?.isReady && <span className="text-emerald-700">✓ Offline Ready</span>}
            </div>
          )}
        </div>

        {/* Progress Display */}
        {isDownloading && (
          <div className="space-y-2 py-2 bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
            <div className="flex items-center justify-between text-xs font-bold text-stone-700 gap-2">
              <span className="flex items-center space-x-1.5 text-emerald-800 min-w-0">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-700 shrink-0" />
                <span className="truncate">{statusMessage}</span>
              </span>
              <span className="font-mono text-emerald-900 shrink-0 tabular-nums">{progress}%</span>
            </div>
            <div className="w-full bg-stone-200 rounded-full h-3.5 overflow-hidden">
              <div
                className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-stone-500">
              {currentLang === 'mr'
                ? 'कृपया डाऊनलोड पूर्ण होईपर्यंत पेज बंद करू नका. बंद पडल्यास पुन्हा क्लिक करताच उरलेले फोटो तिथून पुढे सेव्ह होतील.'
                : 'Please keep this screen open until caching finishes. Interrupted downloads resume automatically from cached photos.'}
            </p>
          </div>
        )}

        {/* Failure Warning */}
        {downloadFailed && (
          <div className="bg-red-50 rounded-2xl p-3.5 border border-red-300 text-xs text-red-900 flex items-start space-x-2">
            <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <span>
              {statusMessage ||
                (currentLang === 'mr'
                  ? 'ऑफलाईन डेटा डाऊनलोड होऊ शकला नाही. इंटरनेट तपासून पुन्हा प्रयत्न करा.'
                  : 'Offline cache download failed. Please check internet connection and try again.')}
            </span>
          </div>
        )}

        {/* Completed State + PWA Install */}
        {isComplete && (
          <div className="bg-emerald-100/90 rounded-2xl p-4 border border-emerald-400 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-800 mx-auto" />
            <h4 className="text-sm font-black text-emerald-950">
              {currentLang === 'mr'
                ? 'सर्व वनस्पती नोंदी व छायाचित्रे ऑफलाईन वापरासाठी सज्ज आहेत'
                : currentLang === 'hi'
                ? 'सभी प्रजाति विवरण एवं छायाचित्र ऑफ़लाइन उपयोग हेतु तैयार हैं'
                : 'Complete Botanical Atlas & Photographs Cached Offline'}
            </h4>
            <p className="text-xs text-emerald-900 font-medium">
              {currentLang === 'mr'
                ? `${localStats?.count || 0} प्रमाणित छायाचित्रे (${savedMb} MB) आणि ${totalCount} प्रजाती नोंदी ब्राउझर साठवणुकीत जतन झाल्या आहेत.`
                : `Stored ${localStats?.count || 0} verified photographs (${savedMb} MB) and ${totalCount} species monographs in local browser storage.`}
            </p>
            <div className="pt-1">
              <PWAInstallButton currentLang={currentLang} />
            </div>
          </div>
        )}

        {!isComplete && !isDownloading && (
          <div className="pt-0.5">
            <PWAInstallButton currentLang={currentLang} />
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
          {!isComplete ? (
            <button
              onClick={handleStartBrowserCacheDownload}
              disabled={isDownloading || isClearing}
              className="flex-1 py-3 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-md transition-all disabled:opacity-60 min-h-[44px] cursor-pointer"
            >
              {hasCachedPhotos ? (
                <RefreshCw className="w-4 h-4 shrink-0" />
              ) : (
                <Download className="w-4 h-4 shrink-0" />
              )}
              <span>
                {isDownloading
                  ? currentLang === 'mr'
                    ? `ब्राउझरमध्ये जतन सुरू (${progress}%)...`
                    : `Caching (${progress}%)...`
                  : hasCachedPhotos
                  ? currentLang === 'mr'
                    ? 'उरलेले / नवीन फोटो अद्यतन करा (Browser Cache)'
                    : 'Update & Verify Missing Offline Photos'
                  : currentLang === 'mr'
                  ? 'सर्व डेटा व फोटो ब्राउझरमध्ये डाऊनलोड करा'
                  : currentLang === 'hi'
                  ? 'सारा डेटा व सभी फोटो ब्राउज़र कैश में डाउनलोड करें'
                  : 'Download All Data & Photos to Browser Cache'}
              </span>
            </button>
          ) : (
            <button
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-lg transition-all active:scale-95 cursor-pointer min-h-[44px]"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>
                {currentLang === 'mr'
                  ? 'ॲपमध्ये प्रवेश करा (ऑफलाईन सज्ज) ➔'
                  : 'Enter App (Offline Ready) ➔'}
              </span>
            </button>
          )}

          {!isComplete && (
            <button
              onClick={handleLaterClick}
              disabled={isDownloading || isClearing}
              className="px-4 py-3 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50 text-xs font-bold transition-colors disabled:opacity-50 min-h-[44px] cursor-pointer"
            >
              {isFirstTimePrompt
                ? currentLang === 'mr'
                  ? 'नंतर करा'
                  : 'Later'
                : currentLang === 'mr'
                ? 'बंद करा'
                : 'Close'}
            </button>
          )}
        </div>

        {/* Optional Cache Clear Footer */}
        {hasCachedPhotos && !isDownloading && (
          <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
            <span>
              {confirmClear
                ? currentLang === 'mr'
                  ? 'खात्री आहे का? सर्व जतन केलेले फोटो पुसले जातील.'
                  : 'Tap again to confirm clearing cached offline photos.'
                : currentLang === 'mr'
                ? 'ब्राउझर कॅश रिकामा करायचा असल्यास:'
                : 'Need to free space or re-download cleanly?'}
            </span>
            <button
              type="button"
              onClick={handleClearCache}
              disabled={isClearing}
              className={`inline-flex items-center space-x-1 font-bold px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                confirmClear
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'text-red-700 hover:bg-red-50'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>
                {confirmClear
                  ? currentLang === 'mr'
                    ? 'हो, कॅश पुसा'
                    : 'Confirm Clear'
                  : currentLang === 'mr'
                  ? 'कॅश साफ करा'
                  : 'Clear Cache'}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
