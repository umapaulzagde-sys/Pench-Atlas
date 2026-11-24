import React, { useState, useEffect } from 'react';
import {
  Download,
  Mic,
  ShieldCheck,
  BookOpen,
  CheckCircle2,
  Database,
  Globe,
  Loader2,
  Trash2,
  Wifi,
  WifiOff,
  HardDrive,
  Languages,
  RefreshCw,
  CalendarCheck,
  Activity,
  Terminal,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  MapPin,
  Trees,
  Sprout,
  Sun,
  Waves,
  Sparkles,
  UserCheck,
  ChevronRight,
  Mail,
  Award
} from 'lucide-react';
import { AppSettings, Language, GrassSpecies, GrassPhoto, MonitorHealthState, BotanicalCorrection } from '../types';
import { batchPrefetchSpeciesPhotos } from '../services/wikimedia';
import { healthMonitor } from '../services/healthMonitor';
import { dbService } from '../services/db';
import {
  offlineCacheService,
  OFFLINE_READY_FLAG_KEY,
  OfflineStorageStats,
  IncrementalSyncResult,
  SwCacheDiagnosticReport
} from '../services/offlineCacheService';
import { syncFirestoreNetworkState } from '../services/firebase';
import { t } from '../utils/strings';
import { toMarathiNumerals } from '../utils/translationEngine';
import { AiInspectorDashboard } from './AiInspectorDashboard';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  settings: AppSettings;
  allSpecies: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  onUpdateSettings: (newSettings: AppSettings) => void;
  onOpenGlossary: () => void;
  onOpenMonitor: () => void;
  monitorState?: MonitorHealthState;
  globalCorrections?: BotanicalCorrection[];
  onOpenDownloadModal?: () => void;
  onSpeciesUpdated?: (updatedList: GrassSpecies[]) => void;
  onPhotosUpdated?: () => void;
  onOpenTranslator?: () => void;
  dataUpdatedAt?: number;
  isSyncingIncremental?: boolean;
  onCheckIncrementalUpdates?: () => Promise<IncrementalSyncResult>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  allSpecies,
  cachedPhotos,
  currentLang,
  onUpdateSettings,
  onOpenGlossary,
  onOpenMonitor,
  monitorState,
  globalCorrections,
  onOpenDownloadModal,
  onSpeciesUpdated,
  onPhotosUpdated,
  onOpenTranslator,
  dataUpdatedAt = 0,
  isSyncingIncremental = false,
  onCheckIncrementalUpdates
}) => {
  const [activeSettingsTab, setActiveSettingsTab] = useState<'general' | 'dashboard'>('general');
  const [userState, setUserState] = useState<string>(settings.userState || 'Maharashtra');
  const [userDistrict, setUserDistrict] = useState<string>(settings.userDistrict || 'नागपूर (पेंच व्याघ्र प्रकल्प)');
  const [offlineOnlyMode, setOfflineOnlyMode] = useState<boolean>(() => {
    return localStorage.getItem('offline_only_mode') === 'true';
  });
  const [confirmClearCache, setConfirmClearCache] = useState(false);
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [clearCacheMessage, setClearCacheMessage] = useState('');

  const toggleOfflineMode = () => {
    const next = !offlineOnlyMode;
    setOfflineOnlyMode(next);
    localStorage.setItem('offline_only_mode', String(next));
    syncFirestoreNetworkState();
    window.dispatchEvent(new Event('offline-only-mode-changed'));
  };

  const [observerName, setObserverName] = useState(settings.defaultObserverName || '');

  // Batch prefetch state
  const [isPrefetching, setIsPrefetching] = useState(false);
  const [prefetchProgress, setPrefetchProgress] = useState<{ completed: number; total: number; currentSpecies: string } | null>(null);
  const [prefetchResult, setPrefetchResult] = useState<string>('');
  const [deltaSyncFeedback, setDeltaSyncFeedback] = useState<string>('');
  const [cacheStats, setCacheStats] = useState<OfflineStorageStats | null>(null);

  const [savedSuccessMsg, setSavedSuccessMsg] = useState(false);
  const [blobStats, setBlobStats] = useState<{ count: number; totalBytes: number }>({ count: 0, totalBytes: 0 });

  // Service Worker Cache Health Check Diagnostic State (hidden behind collapsible Advanced drawer)
  const [showAdvancedDiagnostics, setShowAdvancedDiagnostics] = useState(false);
  const [isCheckingSwCaches, setIsCheckingSwCaches] = useState(false);
  const [swDiagnosticReport, setSwDiagnosticReport] = useState<SwCacheDiagnosticReport | null>(null);
  const [swDiagnosticLogs, setSwDiagnosticLogs] = useState<string[]>([]);
  const [copiedDiagLogs, setCopiedDiagLogs] = useState(false);

  const handleRunSwCacheCheck = async (warmShellFirst = false) => {
    setIsCheckingSwCaches(true);
    try {
      const preLogs: string[] = [];
      if (warmShellFirst) {
        const ts = new Date().toLocaleTimeString('en-GB', { hour12: false });
        const warmRes = await offlineCacheService.ensureAppShellCached();
        preLogs.push(
          `[${ts}] App Shell warm check: ${warmRes.cachedAssets} assets verified (SW active: ${warmRes.swActive})`
        );
      }
      const report = await offlineCacheService.runCacheHealthCheck();
      setSwDiagnosticReport(report);
      setSwDiagnosticLogs((prev) => [...preLogs, ...report.logs, '----------------------------------------', ...prev].slice(0, 120));
    } catch (err: any) {
      const ts = new Date().toLocaleTimeString('en-GB', { hour12: false });
      setSwDiagnosticLogs((prev) => [`[${ts}] Diagnostic check failed: ${err?.message || 'Unknown error'}`, ...prev].slice(0, 120));
    } finally {
      setIsCheckingSwCaches(false);
    }
  };

  const handleCopyDiagLogs = async () => {
    if (swDiagnosticLogs.length === 0) return;
    try {
      await navigator.clipboard.writeText(swDiagnosticLogs.join('\n'));
      setCopiedDiagLogs(true);
      setTimeout(() => setCopiedDiagLogs(false), 2000);
    } catch {}
  };

  useEffect(() => {
    dbService.getOfflineBlobStats().then(setBlobStats).catch(() => {});
    offlineCacheService.getOfflineStats().then(setCacheStats).catch(() => {});
  }, [cachedPhotos.length, activeSettingsTab, dataUpdatedAt]);

  const formattedUpdatedDate = React.useMemo(() => {
    const ts = dataUpdatedAt && dataUpdatedAt > 0 ? dataUpdatedAt : cacheStats?.lastUpdatedAt || Date.now();
    try {
      const locale = currentLang === 'mr' ? 'mr-IN' : currentLang === 'hi' ? 'hi-IN' : 'en-IN';
      return new Date(ts).toLocaleDateString(locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return new Date(ts).toISOString().slice(0, 10);
    }
  }, [dataUpdatedAt, cacheStats?.lastUpdatedAt, currentLang]);

  const effectiveBlobCount = Math.max(blobStats.count, cacheStats?.count || 0);
  const effectiveBlobBytes = Math.max(blobStats.totalBytes, cacheStats?.totalBytes || 0);
  const effectiveMb = (effectiveBlobBytes / (1024 * 1024)).toFixed(1);
  const formatNum = (n: number) => (currentLang === 'en' ? String(n) : toMarathiNumerals(n));
  const isOnlineNow = monitorState ? monitorState.online : navigator.onLine;

  const handleManualDeltaCheck = async () => {
    if (!navigator.onLine) {
      setDeltaSyncFeedback(
        currentLang === 'mr'
          ? 'डेल्टा अपडेट तपासण्यासाठी इंटरनेट जोडणी आवश्यक आहे.'
          : currentLang === 'hi'
          ? 'डेल्टा अपडेट जांचने के लिए इंटरनेट कनेक्शन आवश्यक है।'
          : 'Internet connection is required to check for incremental updates.'
      );
      return;
    }
    if (!onCheckIncrementalUpdates) return;

    setDeltaSyncFeedback('');
    const res = await onCheckIncrementalUpdates();
    const latest = await offlineCacheService.getOfflineStats().catch(() => null);
    if (latest) setCacheStats(latest);

    if (res.error) {
      setDeltaSyncFeedback(
        currentLang === 'mr'
          ? `अपडेट तपासताना त्रुटी: ${res.error}`
          : `Incremental update error: ${res.error}`
      );
    } else if (!res.isInitialSetupDone) {
      setDeltaSyncFeedback(
        currentLang === 'mr'
          ? 'प्रथम सर्व ऑफलाईन फोटो ब्राउझर कॅशमध्ये डाऊनलोड करा; त्यानंतर बदललेला डेटा आपोआप अपडेट होईल.'
          : 'Please download the initial full browser offline cache first; future updates will sync only changed species.'
      );
    } else if (res.updatedCount === 0) {
      setDeltaSyncFeedback(
        currentLang === 'mr'
          ? '✓ सर्व डेटा व फोटो आधीच अद्ययावत आहेत (नवीन बदल नाहीत).'
          : currentLang === 'hi'
          ? '✓ सारा डेटा व फोटो पहले से अपडेट हैं।'
          : '✓ Everything is already up to date (0 changed species).'
      );
    } else {
      setDeltaSyncFeedback(
        currentLang === 'mr'
          ? `✓ फक्त ${toMarathiNumerals(res.updatedCount)} बदललेल्या प्रजाती व ${toMarathiNumerals(res.downloadedImagesCount)} नवीन फोटो थेट ब्राउझर कॅशमध्ये अपडेट झाले!`
          : `✓ Updated ${res.updatedCount} changed species & ${res.downloadedImagesCount} new photos in browser cache!`
      );
    }
  };

  const handleSaveSettings = async () => {
    const updated: AppSettings = {
      ...settings,
      defaultObserverName: observerName.trim(),
      userState,
      userDistrict
    };
    await dbService.saveSettings(updated);
    onUpdateSettings(updated);
    setSavedSuccessMsg(true);
    setTimeout(() => setSavedSuccessMsg(false), 2500);
  };

  const handleClearOfflineCache = async () => {
    setIsClearingCache(true);
    setClearCacheMessage('');
    try {
      await dbService.clearOfflineImageBlobs();
      if (typeof caches !== 'undefined') {
        const names = await caches.keys();
        await Promise.all(
          names
            .filter((n) => n.includes('botanical-images'))
            .map((n) => caches.delete(n))
        );
      }
      try {
        localStorage.removeItem(OFFLINE_READY_FLAG_KEY);
        localStorage.removeItem('offline_ready');
      } catch {}
      setBlobStats({ count: 0, totalBytes: 0 });
      const latest = await offlineCacheService.getOfflineStats().catch(() => null);
      setCacheStats(latest);
      setConfirmClearCache(false);
      setClearCacheMessage(
        currentLang === 'mr'
          ? 'ऑफलाईन फोटो कॅश रिकामा केला आहे. सर्व प्रजाती मजकूर सुरक्षित आहे.'
          : currentLang === 'hi'
          ? 'ऑफ़लाइन फोटो कैश साफ़ किया गया। सभी प्रजाति जानकारी सुरक्षित है।'
          : 'Cached offline photos cleared. All species text remains stored.'
      );
    } catch {
      setClearCacheMessage(
        currentLang === 'mr' ? 'कॅश साफ करताना अडचण आली.' : 'Could not clear cached images.'
      );
    } finally {
      setIsClearingCache(false);
    }
  };

  const handleBatchPrefetch = async () => {
    if (!navigator.onLine) {
      setPrefetchResult(
        currentLang === 'mr'
          ? 'फोटो डाऊनलोड करण्यासाठी इंटरनेट जोडणी आवश्यक आहे.'
          : 'Internet connection is required to download online species photos.'
      );
      return;
    }

    setIsPrefetching(true);
    setPrefetchResult('');

    try {
      const result = await batchPrefetchSpeciesPhotos(
        allSpecies.map((s) => ({ id: s.id, scientificName: s.scientificName })),
        (completed, total, currentSpecies) => {
          setPrefetchProgress({ completed, total, currentSpecies });
        }
      );

      setPrefetchResult(
        currentLang === 'mr'
          ? `यशस्वी! ${toMarathiNumerals(result.success)} प्रजातींचे बहु-वेबसाइट फोटो ऑफलाईन साठवले गेले.`
          : `Success! Multi-source photos cached for ${result.success} species.`
      );
      healthMonitor.runDiagnosticsAndRepair();
    } catch (err: any) {
      setPrefetchResult(`त्रुटी: ${err.message}`);
    } finally {
      setIsPrefetching(false);
      setPrefetchProgress(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4 pb-24 animate-in fade-in duration-150">
      {/* Unified Frosted Glass Header */}
      <div className="glass-card rounded-[28px] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-[#1E563B] uppercase tracking-wider" data-no-dom-translate="true">
            Pench Flora &amp; Grassland Field Atlas
          </p>
          <h2 className="font-display-atlas text-xl sm:text-2xl font-bold text-[#0F2419] tracking-tight">
            {currentLang === 'mr'
              ? 'ऑफलाईन डाऊनलोड्स व सेटिंग्ज'
              : currentLang === 'hi'
              ? 'ऑफ़लाइन डाउनलोड व सेटिंग्स'
              : 'Downloads, Offline & Settings'}
          </h2>
          <p className="text-xs sm:text-sm text-[#465E4F]">
            {currentLang === 'mr'
              ? 'सर्व ऑफलाईन पॅकेज डाऊनलोड, ॲप इन्स्टॉल, कॅश व्यवस्थापन आणि लेखक माहिती एकाच ठिकाणी'
              : currentLang === 'hi'
              ? 'सभी ऑफ़लाइन पैकेज डाउनलोड, ऐप इंस्टॉल, कैश प्रबंधन व लेखक जानकारी एक ही स्थान पर'
              : 'All offline downloads, app installation, storage management, and atlas credits in one place'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          {savedSuccessMsg && (
            <span className="text-xs bg-emerald-100 text-[#14452F] font-extrabold px-3.5 py-2 rounded-xl border border-emerald-300">
              {currentLang === 'mr' ? '✓ जतन झाले' : currentLang === 'hi' ? '✓ सहेजा गया' : '✓ Saved'}
            </span>
          )}
          <span
            className={`px-3 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 border ${
              isOnlineNow && !offlineOnlyMode
                ? 'bg-emerald-50/90 text-[#14452F] border-emerald-200/90'
                : 'bg-amber-50/90 text-amber-950 border-amber-200/90'
            }`}
          >
            {isOnlineNow && !offlineOnlyMode ? (
              <Wifi className="w-3.5 h-3.5 text-[#14452F]" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-amber-700" />
            )}
            <span>
              {offlineOnlyMode
                ? currentLang === 'mr'
                  ? 'ऑफलाईन मोड'
                  : 'Offline Mode'
                : isOnlineNow
                ? currentLang === 'mr'
                  ? 'ऑनलाईन'
                  : 'Online'
                : currentLang === 'mr'
                ? 'ऑफलाईन'
                : 'Offline'}
            </span>
          </span>
        </div>
      </div>

      {/* Modern 4-Tile Modular Glass Status Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-card rounded-[22px] p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100/90 text-[#14452F] flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#465E4F] truncate">
              {currentLang === 'mr' ? 'ऑफलाईन प्रजाती' : 'Stored Species'}
            </p>
            <p className="text-lg font-extrabold text-[#0F2419] tabular-nums leading-tight">
              {formatNum(allSpecies.length)}
            </p>
          </div>
        </div>

        <div className="glass-card rounded-[22px] p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100/90 text-amber-900 flex items-center justify-center shrink-0">
            <HardDrive className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#465E4F] truncate">
              {currentLang === 'mr' ? 'साठवलेले फोटो' : 'Cached Photos'}
            </p>
            <p className="text-lg font-extrabold text-[#0F2419] tabular-nums leading-tight">
              {formatNum(effectiveBlobCount)}{' '}
              <span className="text-xs font-bold text-[#465E4F]">({effectiveMb} MB)</span>
            </p>
          </div>
        </div>

        <div className="glass-card rounded-[22px] p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-teal-100/90 text-teal-900 flex items-center justify-center shrink-0">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#465E4F] truncate">
              {currentLang === 'mr' ? 'डेटा अद्ययावत' : 'Last Synced'}
            </p>
            <p className="text-sm sm:text-base font-extrabold text-[#0F2419] truncate leading-tight">
              {formattedUpdatedDate}
            </p>
          </div>
        </div>

        <div className="glass-card rounded-[22px] p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-100/90 text-sky-900 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#465E4F] truncate">
              {currentLang === 'mr' ? 'कार्यक्षेत्र जिल्हा' : 'Active District'}
            </p>
            <p className="text-xs sm:text-sm font-extrabold text-[#0F2419] truncate leading-tight">
              {userDistrict}
            </p>
          </div>
        </div>
      </div>

      {/* Frosted Glass Segmented Control (Downloads & Settings First, AI Inspector Second) */}
      <div className="glass-segmented grid grid-cols-2 gap-1.5 p-1.5 rounded-[22px]">
        <button
          type="button"
          onClick={() => setActiveSettingsTab('general')}
          className={`min-h-[48px] py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeSettingsTab === 'general'
              ? 'bg-[#14452F] text-white shadow-sm'
              : 'text-[#263C2E] hover:bg-white/75'
          }`}
        >
          <Download className={`w-4 h-4 shrink-0 ${activeSettingsTab === 'general' ? 'text-amber-300' : 'text-[#1E563B]'}`} />
          <span>
            {currentLang === 'mr'
              ? 'ऑफलाईन डाऊनलोड व सेटिंग्ज'
              : currentLang === 'hi'
              ? 'ऑफ़लाइन डाउनलोड व सेटिंग्स'
              : 'Downloads & Settings'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSettingsTab('dashboard')}
          className={`min-h-[48px] py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeSettingsTab === 'dashboard'
              ? 'bg-[#14452F] text-white shadow-sm'
              : 'text-[#263C2E] hover:bg-white/75'
          }`}
        >
          <Sparkles className={`w-4 h-4 shrink-0 ${activeSettingsTab === 'dashboard' ? 'text-amber-300' : 'text-[#1E563B]'}`} />
          <span>
            {currentLang === 'mr'
              ? 'वनस्पती डेटा तपासणी'
              : currentLang === 'hi'
              ? 'वनस्पति डेटा जांच'
              : 'Botanical Inspector'}
          </span>
        </button>
      </div>

      {activeSettingsTab === 'dashboard' ? (
        <div className="space-y-4">
          {/* Unified Quick System Health Bar inside AI Inspector tab */}
          <div className="glass-card rounded-[24px] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100/90 text-[#14452F] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#0F2419] truncate">{t('monitorTitle', currentLang)}</p>
                <p className="text-xs text-[#465E4F] truncate">
                  {currentLang === 'mr'
                    ? 'डेटा अचूकता, इमेज प्रणाली व स्वयंचलित त्रुटी निवारण'
                    : 'Data integrity, smart images & autonomous self-healing'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenMonitor}
              className="min-h-[42px] px-4 rounded-xl bg-[#14452F] hover:bg-[#0F3725] text-white font-extrabold text-xs transition-colors shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>{currentLang === 'mr' ? 'स्थिती पहा' : 'View Health'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <AiInspectorDashboard
            currentLang={currentLang}
            allSpecies={allSpecies}
            cachedPhotos={cachedPhotos}
            monitorState={monitorState}
            globalCorrections={globalCorrections}
            selectedState={userState}
            selectedDistrict={userDistrict}
            onStateChange={(st) => {
              setUserState(st);
              const updated = { ...settings, userState: st };
              dbService.saveSettings(updated);
              onUpdateSettings(updated);
            }}
            onDistrictChange={(dt) => {
              setUserDistrict(dt);
              const updated = { ...settings, userDistrict: dt };
              dbService.saveSettings(updated);
              onUpdateSettings(updated);
            }}
            onSpeciesUpdated={(updatedList) => {
              if (onSpeciesUpdated) {
                onSpeciesUpdated(updatedList);
              }
            }}
            onPhotosUpdated={onPhotosUpdated}
          />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Row 1: 2-Column Modular Glass Grid — Offline Package & Quick Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Tile A (7 cols): Offline Data & Package Management */}
            <div className="lg:col-span-7 glass-card rounded-[28px] p-5 sm:p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-100/90 text-[#14452F] flex items-center justify-center shrink-0">
                      <Download className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#0F2419]">
                        {currentLang === 'mr' ? 'ऑफलाईन डेटा व पॅकेज व्यवस्थापन' : 'Offline Data & Storage'}
                      </h3>
                      <p className="text-xs text-[#465E4F] mt-0.5">
                        {currentLang === 'mr'
                          ? 'जंगलात नेटवर्क नसतानाही सर्व प्रजाती व फोटो वापरण्यासाठी साठा'
                          : 'Access all species & photos without cellular network'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Honest Storage Summary */}
                <div className="p-4 bg-white/80 rounded-2xl border border-white/95 space-y-2">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold text-[#0F2419]">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#1E563B]" />
                      <span className="tabular-nums">
                        {currentLang === 'mr'
                          ? `स्थानिक प्रजाती माहिती: ${formatNum(allSpecies.length)} प्रजाती सज्ज`
                          : currentLang === 'hi'
                          ? `स्थानीय प्रजाति जानकारी: ${formatNum(allSpecies.length)} प्रजातियाँ तैयार`
                          : `Species Field Guides: ${allSpecies.length} taxa stored locally`}
                      </span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#465E4F] pt-0.5">
                    <span className="tabular-nums">
                      {currentLang === 'mr'
                        ? `ऑफलाईन फोटो साठा: ${formatNum(effectiveBlobCount)} फोटो (${effectiveMb} MB)`
                        : currentLang === 'hi'
                        ? `ऑफ़लाइन फोटो भंडार: ${formatNum(effectiveBlobCount)} फोटो (${effectiveMb} MB)`
                        : `Cached Offline Photos: ${effectiveBlobCount} images (${effectiveMb} MB)`}
                    </span>
                    <span className={`font-extrabold ${effectiveBlobCount > 0 ? 'text-[#14452F]' : 'text-amber-700'}`}>
                      {effectiveBlobCount > 0
                        ? currentLang === 'mr'
                          ? 'फोटोसह ऑफलाईन सज्ज'
                          : 'Photos Ready Offline'
                        : currentLang === 'mr'
                        ? 'डाऊनलोड उपलब्ध'
                        : 'Ready to Download'}
                    </span>
                  </div>
                </div>

                {/* Primary Offline Download & Sync Actions (Settings-Only) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {onOpenDownloadModal && (
                    <button
                      type="button"
                      onClick={onOpenDownloadModal}
                      className="min-h-[46px] w-full py-2.5 px-4 rounded-2xl bg-[#14452F] hover:bg-[#0F3725] text-white font-extrabold text-xs sm:text-sm shadow-xs transition-all flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>
                        {currentLang === 'mr'
                          ? 'संपूर्ण ऑफलाईन पॅकेज डाऊनलोड करा'
                          : currentLang === 'hi'
                          ? 'संपूर्ण ऑफ़लाइन पैकेज डाउनलोड करें'
                          : 'Download Full Offline Pack'}
                      </span>
                    </button>
                  )}

                  {onCheckIncrementalUpdates && (
                    <button
                      type="button"
                      onClick={handleManualDeltaCheck}
                      disabled={isSyncingIncremental}
                      className="min-h-[46px] w-full py-2.5 px-4 rounded-2xl bg-white/85 hover:bg-white text-[#14452F] border border-[#14452F]/20 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {isSyncingIncremental ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#14452F] shrink-0" />
                      ) : (
                        <RefreshCw className="w-4 h-4 text-[#14452F] shrink-0" />
                      )}
                      <span>
                        {isSyncingIncremental
                          ? currentLang === 'mr'
                            ? 'बदल तपासत आहे...'
                            : 'Checking Updates...'
                          : currentLang === 'mr'
                          ? 'फक्त नवीन बदल अपडेट करा'
                          : currentLang === 'hi'
                          ? 'केवल नए बदलाव अपडेट करें'
                          : 'Sync Changed Updates'}
                      </span>
                    </button>
                  )}
                </div>

                {/* PWA Home Screen Install + Clear Cached Images Controls */}
                <div className="space-y-2">
                  <PWAInstallButton currentLang={currentLang} />

                  {effectiveBlobCount > 0 && (
                    <div className="pt-1">
                      {!confirmClearCache ? (
                        <button
                          type="button"
                          onClick={() => setConfirmClearCache(true)}
                          className="min-h-[42px] w-full px-3.5 rounded-2xl bg-white/75 hover:bg-rose-50 text-rose-800 border border-rose-200/90 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {currentLang === 'mr'
                              ? 'ऑफलाईन फोटो कॅश रिकामा करा'
                              : currentLang === 'hi'
                              ? 'ऑफ़लाइन फोटो कैश साफ़ करें'
                              : 'Clear Cached Offline Images'}
                          </span>
                        </button>
                      ) : (
                        <div className="p-3 rounded-2xl bg-rose-50/90 border border-rose-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-rose-950">
                            {currentLang === 'mr'
                              ? 'सर्व साठवलेले फोटो काढून टाकायचे का?'
                              : 'Remove cached offline photos?'}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={handleClearOfflineCache}
                              disabled={isClearingCache}
                              className="px-3 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold cursor-pointer disabled:opacity-50"
                            >
                              {isClearingCache
                                ? (currentLang === 'mr' ? 'साफ होत आहे...' : 'Clearing...')
                                : (currentLang === 'mr' ? 'होय, काढा' : 'Confirm')}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmClearCache(false)}
                              className="px-3 py-1.5 rounded-xl bg-white text-stone-700 border border-stone-200 font-bold cursor-pointer"
                            >
                              {currentLang === 'mr' ? 'रद्द करा' : 'Cancel'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {clearCacheMessage && (
                  <p className="text-xs font-bold text-[#14452F] bg-emerald-50/90 p-3 rounded-2xl border border-emerald-200/90">
                    {clearCacheMessage}
                  </p>
                )}

                {deltaSyncFeedback && (
                  <p className="text-xs font-bold text-[#14452F] bg-emerald-50/90 p-3 rounded-2xl border border-emerald-200/90">
                    {deltaSyncFeedback}
                  </p>
                )}

                {prefetchProgress && (
                  <div className="space-y-1.5 bg-white/80 p-3 rounded-2xl border border-white/95 text-xs">
                    <div className="flex justify-between text-[#263C2E]">
                      <span className="font-bold truncate pr-2">
                        {currentLang === 'mr' ? 'डाऊनलोड सुरू: ' : 'Downloading: '}
                        {prefetchProgress.currentSpecies}
                      </span>
                      <span className="shrink-0 font-mono tabular-nums">
                        {prefetchProgress.completed} / {prefetchProgress.total}
                      </span>
                    </div>
                    <div className="w-full bg-[#E4F0E9] h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-[#14452F] h-full transition-all duration-300"
                        style={{ width: `${Math.round((prefetchProgress.completed / prefetchProgress.total) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                {prefetchResult && (
                  <p className="text-xs font-bold text-[#14452F] bg-emerald-50/90 p-3 rounded-2xl border border-emerald-200/90">
                    {prefetchResult}
                  </p>
                )}
              </div>

              {/* Offline-Only Mode Toggle */}
              <div className="pt-3 border-t border-[#14452F]/10 flex items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs sm:text-sm font-extrabold text-[#0F2419]">
                    {currentLang === 'mr' ? 'फक्त ऑफलाईन मोड' : currentLang === 'hi' ? 'केवल ऑफलाइन मोड' : 'Offline Only Mode'}
                  </h4>
                  <p className="text-[11px] text-[#465E4F]">
                    {currentLang === 'mr'
                      ? 'नेटवर्क विनंत्या बंद करून फक्त फोनमधील डेटा वापरा'
                      : 'Disable network calls and use local storage exclusively'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={toggleOfflineMode}
                  role="switch"
                  aria-checked={offlineOnlyMode}
                  className={`w-12 h-7 rounded-full transition-colors relative p-1 shrink-0 cursor-pointer ${
                    offlineOnlyMode ? 'bg-[#14452F]' : 'bg-[#CBD8CF]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                      offlineOnlyMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Tile B (5 cols): Observer Profile & Quick Utilities */}
            <div className="lg:col-span-5 space-y-4 flex flex-col">
              {/* Observer Profile Glass Tile */}
              <div className="glass-card rounded-[28px] p-5 space-y-3.5 flex-1">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100/90 text-amber-900 flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-[#0F2419] text-sm sm:text-base">
                      {currentLang === 'mr'
                        ? 'अधिकारी प्रोफाइल व नोंदी'
                        : currentLang === 'hi'
                        ? 'अधिकारी प्रोफ़ाइल'
                        : 'Observer Profile'}
                    </h3>
                    <p className="text-[11px] text-[#465E4F]">
                      {currentLang === 'mr' ? 'आवाज नोंदी ऑफलाईन सुरक्षित राहतात' : 'Voice & field notes saved locally'}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-[#263C2E] block">
                    {currentLang === 'mr'
                      ? 'अधिकाऱ्याचे डीफॉल्ट नाव'
                      : currentLang === 'hi'
                      ? 'अधिकारी का डिफ़ॉल्ट नाम'
                      : 'Default Observer Name'}
                  </label>
                  <input
                    type="text"
                    value={observerName}
                    onChange={(e) => setObserverName(e.target.value)}
                    placeholder={
                      currentLang === 'mr'
                        ? 'उदा. वनक्षेत्रपाल, पेंच व्याघ्र प्रकल्प'
                        : currentLang === 'hi'
                        ? 'उदा. वन क्षेत्र अधिकारी'
                        : 'e.g. Range Forest Officer (RFO)'
                    }
                    className="w-full min-h-[44px] text-xs font-medium px-3.5 rounded-2xl border border-[#14452F]/15 bg-white/85 text-[#0F2419] focus:outline-none focus:ring-2 focus:ring-[#14452F]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="min-h-[44px] w-full rounded-2xl bg-[#14452F] hover:bg-[#0F3725] text-white font-extrabold text-xs shadow-xs cursor-pointer transition-colors"
                >
                  {currentLang === 'mr' ? 'प्रोफाईल जतन करा' : currentLang === 'hi' ? 'प्रोफ़ाइल सहेजें' : 'Save Profile'}
                </button>

                <div className="p-3 rounded-2xl bg-emerald-50/75 border border-emerald-200/80 text-[11.5px] text-[#1E3326] leading-relaxed flex items-start gap-2">
                  <Mic className="w-4 h-4 text-[#1E563B] shrink-0 mt-0.5" />
                  <span>
                    {currentLang === 'mr'
                      ? 'AI इन्स्पेक्टर व अनुवादक सर्व्हरवरून आपोआप कार्यरत आहेत — वेगळ्या API कीची गरज नाही.'
                      : 'AI Inspector & Translator run automatically — no manual API key setup required.'}
                  </span>
                </div>
              </div>

              {/* Quick Field Shortcuts Glass Tile */}
              <div className="glass-card rounded-[24px] p-4 space-y-2.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#465E4F]">
                  {currentLang === 'mr' ? 'त्वरित क्षेत्रीय साधने' : 'Quick Field Utilities'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {onOpenTranslator && (
                    <button
                      type="button"
                      onClick={onOpenTranslator}
                      className="min-h-[44px] px-3.5 rounded-2xl bg-white/80 hover:bg-white border border-white/95 text-[#0F2419] text-xs font-extrabold flex items-center justify-between gap-2 cursor-pointer transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Languages className="w-4 h-4 text-[#14452F]" />
                        <span>{currentLang === 'mr' ? 'भाषा अनुवादक' : 'Translator'}</span>
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#465E4F]" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onOpenGlossary}
                    className="min-h-[44px] px-3.5 rounded-2xl bg-white/80 hover:bg-white border border-white/95 text-[#0F2419] text-xs font-extrabold flex items-center justify-between gap-2 cursor-pointer transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#14452F]" />
                      <span>{currentLang === 'mr' ? 'शब्दकोश' : 'Glossary'}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#465E4F]" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Maharashtra Ecological Zones Modular 2x2 Glass Grid */}
          <div className="glass-card rounded-[28px] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100/90 text-[#14452F] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-[#0F2419] text-sm sm:text-base">
                  {currentLang === 'mr'
                    ? 'महाराष्ट्रातील वनविभाग व परिसंस्था क्षेत्रे'
                    : currentLang === 'hi'
                    ? 'महाराष्ट्र के वन प्रभाग व पारिस्थितिकी क्षेत्र'
                    : 'Maharashtra Forest Circles & Ecological Zones'}
                </h3>
                <p className="text-xs text-[#465E4F]">
                  {currentLang === 'mr'
                    ? 'प्रत्येक प्रजातीच्या पानावर या प्रमुख वन क्षेत्रांनुसार वैज्ञानिक आढळ दिलेला आहे'
                    : 'Every species profile maps distribution across these four core ecological zones'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {[
                {
                  icon: Trees,
                  tone: 'bg-emerald-100/90 text-[#14452F]',
                  titleMr: 'विदर्भ व व्याघ्र प्रकल्प',
                  titleEn: 'Vidarbha & Tiger Reserves',
                  descMr: 'पेंच, ताडोबा, मेळघाट, नागपूर, चंद्रपूर, गडचिरोली',
                  descEn: 'Pench, Tadoba, Melghat, Nagpur, Chandrapur, Gadchiroli'
                },
                {
                  icon: Sprout,
                  tone: 'bg-amber-100/90 text-amber-900',
                  titleMr: 'पश्चिम महाराष्ट्र व पठार',
                  titleEn: 'Western MH & Deccan Plateau',
                  descMr: 'पुणे, सातारा, सोलापूर, कोल्हापूर, सांगली, अहिल्यानगर',
                  descEn: 'Pune, Satara, Solapur, Kolhapur, Sangli, Ahilyanagar'
                },
                {
                  icon: Sun,
                  tone: 'bg-orange-100/90 text-orange-900',
                  titleMr: 'मराठवाडा व खान्देश',
                  titleEn: 'Marathwada & Khandesh',
                  descMr: 'छत्रपती संभाजीनगर, नांदेड, बीड, लातूर, जळगाव, धुळे',
                  descEn: 'Chhatrapati Sambhajinagar, Nanded, Beed, Latur, Jalgaon'
                },
                {
                  icon: Waves,
                  tone: 'bg-sky-100/90 text-sky-900',
                  titleMr: 'कोकण व पश्चिम घाट',
                  titleEn: 'Konkan & Western Ghats',
                  descMr: 'ठाणे, पालघर, रायगड, रत्नागिरी, सिंधुदुर्ग, सह्याद्री',
                  descEn: 'Thane, Palghar, Raigad, Ratnagiri, Sindhudurg, Sahyadri'
                }
              ].map((zone) => {
                const Icon = zone.icon;
                return (
                  <div
                    key={zone.titleEn}
                    className="bg-white/80 rounded-2xl p-3.5 border border-white/95 space-y-2"
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${zone.tone}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <h4 className="font-extrabold text-[#0F2419]">
                      {currentLang === 'mr' ? zone.titleMr : zone.titleEn}
                    </h4>
                    <p className="text-[11.5px] text-[#465E4F] leading-relaxed">
                      {currentLang === 'mr' ? zone.descMr : zone.descEn}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 3: Collapsible Advanced Technical Diagnostics (Hidden by default) */}
          <div className="glass-card rounded-[24px] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAdvancedDiagnostics(!showAdvancedDiagnostics)}
              className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-white/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#EEF4F0] text-[#14452F] flex items-center justify-center shrink-0">
                  <Activity className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-[#0F2419] truncate">
                    {currentLang === 'mr'
                      ? 'तांत्रिक माहिती व कॅश निदान (Advanced)'
                      : currentLang === 'hi'
                      ? 'तकनीकी जानकारी व कैश जांच (Advanced)'
                      : 'Advanced Cache & Photo Diagnostics'}
                  </h3>
                  <p className="text-xs text-[#465E4F] truncate">
                    {currentLang === 'mr'
                      ? 'सर्व्हिस वर्कर कॅश तपासणी आणि वेब फोटो बॅच सिंक'
                      : 'Service Worker cache verification & multi-source photo sync'}
                  </p>
                </div>
              </div>
              {showAdvancedDiagnostics ? (
                <ChevronUp className="w-4 h-4 text-[#465E4F] shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#465E4F] shrink-0" />
              )}
            </button>

            {showAdvancedDiagnostics && (
              <div className="px-5 pb-5 pt-3 border-t border-[#14452F]/10 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleBatchPrefetch}
                    disabled={isPrefetching}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#0F2419] hover:bg-[#14452F] text-white font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {isPrefetching ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    ) : (
                      <Globe className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    )}
                    <span>
                      {isPrefetching
                        ? currentLang === 'mr'
                          ? 'वेब फोटो साठवत आहे...'
                          : 'Syncing Web Photos...'
                        : currentLang === 'mr'
                        ? `वेब फोटो बॅच सिंक (${formatNum(allSpecies.length)})`
                        : `Multi-Website Photo Sync (${allSpecies.length})`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRunSwCacheCheck(false)}
                    disabled={isCheckingSwCaches}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#14452F] hover:bg-[#0F3725] text-white font-bold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {isCheckingSwCaches ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Activity className="w-3.5 h-3.5" />}
                    <span>{currentLang === 'mr' ? 'कॅश आरोग्य तपासणी' : 'Run Cache Check'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRunSwCacheCheck(true)}
                    disabled={isCheckingSwCaches}
                    className="min-h-[40px] px-3.5 rounded-xl bg-white/85 hover:bg-white text-[#14452F] border border-[#14452F]/20 font-bold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{currentLang === 'mr' ? 'शेल जतन + तपासा' : 'Warm Shell & Check'}</span>
                  </button>
                </div>

                {swDiagnosticReport && (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#465E4F] font-semibold">
                      <span>{swDiagnosticReport.swControlled ? 'SW Active' : 'SW Pending/Dev'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {currentLang === 'mr'
                          ? `SW कॅश: ${formatNum(swDiagnosticReport.totalSwCachedItems)} | IDB: ${formatNum(swDiagnosticReport.idbBlobCount)}`
                          : `SW Items: ${swDiagnosticReport.totalSwCachedItems} | IDB: ${swDiagnosticReport.idbBlobCount}`}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {swDiagnosticReport.buckets.map((bucket) => (
                        <div
                          key={bucket.cacheName}
                          className="p-3 rounded-2xl border border-white/95 bg-white/80"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-[#0F2419] truncate">
                              {bucket.cacheName}
                            </span>
                            <span className="text-xs font-extrabold text-[#14452F] font-mono tabular-nums shrink-0">
                              {bucket.verifiedCount}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-[#465E4F]">
                            {bucket.exists ? `Verified ${bucket.verifiedCount}/${bucket.totalEntries}` : 'Empty'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {swDiagnosticLogs.length > 0 && (
                  <div className="rounded-2xl bg-[#091F15] text-emerald-200 border border-white/10 overflow-hidden">
                    <div className="px-3.5 py-2 bg-[#06160F] border-b border-white/10 flex items-center justify-between text-[11px]">
                      <span className="font-mono font-bold text-emerald-100 flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5 text-amber-300" />
                        <span>Logs ({swDiagnosticLogs.length})</span>
                      </span>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={handleCopyDiagLogs}
                          className="text-emerald-100/80 hover:text-white flex items-center gap-1 cursor-pointer"
                        >
                          {copiedDiagLogs ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedDiagLogs ? 'Copied' : 'Copy'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSwDiagnosticLogs([])}
                          className="text-emerald-200/70 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Clear</span>
                        </button>
                      </div>
                    </div>
                    <div className="p-3 max-h-44 overflow-y-auto font-mono text-[11px] leading-relaxed space-y-1">
                      {swDiagnosticLogs.map((line, i) => (
                        <div key={`${i}-${line.slice(0, 18)}`} className="text-emerald-100/85">
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Row 4: About & Author Attribution Card */}
          <div className="glass-canopy-tile rounded-[28px] p-5 sm:p-6 text-white space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-300/35 text-amber-300 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display-atlas text-lg sm:text-xl font-bold text-white leading-snug" data-no-dom-translate="true">
                    Pench Flora &amp; Grassland Field Atlas
                  </h3>
                  <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
                    {currentLang === 'mr'
                      ? 'नागपूर पेंच व्याघ्र प्रकल्पातील स्थानिक गवत, वनवृक्ष, वनौषधी व वन्यजीव अधिवासाचे सुलभ क्षेत्रीय मार्गदर्शक.'
                      : currentLang === 'hi'
                      ? 'नागपुर पेंच टाइगर रिज़र्व की स्थानीय घास, वन वृक्ष, औषधीय पौधों और वन्यजीव आवास की सरल क्षेत्रीय मार्गदर्शिका।'
                      : 'A field-first botanical atlas of native grasses, forest trees, medicinal flora, and wildlife forage habitats in Nagpur Pench Tiger Reserve.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm" data-no-dom-translate="true">
              <span className="font-bold text-amber-300">Compiled by Govind Mendhe</span>
              <a
                href="mailto:govind.mendhe@gmail.com"
                className="inline-flex items-center gap-1.5 font-semibold text-emerald-100 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-amber-300 shrink-0" />
                <span>govind.mendhe@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
