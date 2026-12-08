/**
 * Grass Field Notebook (गवत क्षेत्रीय नोंदवही) - Main App Entry
 * Maharashtra Forest Department Species Identification & Meadow Development PWA
 * Compiled by Govind Mendhe, Forest Guard, Pench Tiger Reserve
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Home,
  Compass,
  Settings,
  PlusCircle
} from 'lucide-react';
import {
  GrassSpecies,
  GrassPhoto,
  AppSettings,
  Language,
  MonitorHealthState,
  BotanicalCorrection,
  TreeCategory,
  WeedCategory
} from './types';
import { coreGrassSpecies } from './data/grasses';
import { sortPhotosByPriority } from './data/speciesPhotoIndex';
import { dbService } from './services/db';
import { healthMonitor } from './services/healthMonitor';
import {
  offlineCacheService,
  OFFLINE_DISMISSED_FLAG_KEY,
  IncrementalSyncResult
} from './services/offlineCacheService';
import { Navbar } from './components/Navbar';
import { HomeHubView } from './components/HomeHubView';
import { SpeciesList, PlantTypeFilterType, TasteFilterType } from './components/SpeciesList';
import { MedicinalSubCategory } from './utils/medicinalSubGroup';
import { SpeciesDetail } from './components/SpeciesDetail';
import { SpeciesCompareModal } from './components/SpeciesCompareModal';
import { IdentifyView } from './components/IdentifyView';
import { SettingsView } from './components/SettingsView';
import { AddSpeciesView } from './components/AddSpeciesView';
import { AppSplashScreen } from './components/AppSplashScreen';
import { AboutDialogModal } from './components/AboutDialogModal';
import { HealthMonitorModal } from './components/HealthMonitorModal';
import { OfflineDownloadModal } from './components/OfflineDownloadModal';
import { TranslatorModal } from './components/TranslatorModal';
import { purgeSvgPhotosFromCache } from './services/wikimedia';
import {
  subscribeToCommunitySpecies,
  fetchServerCustomSpecies,
  flushPendingCommunitySpecies
} from './services/communitySpecies';
import { aiVoicePlayer } from './services/aiVoicePlayer';
import { buildDetailedSpeciesVoiceScript } from './utils/speciesVoiceScript';
import { offlineImageQueue } from './services/offlineImageQueue';
import { subscribeToCommunityObservations, CommunityObservation } from './services/communityObservations';
import { mapObservationsToSpeciesPhotos } from './utils/speciesResolver';
import { triggerGoogleTranslate, rescanGoogleTranslate } from './utils/googleTranslateHelper';
import { initAndroidAdaptiveBanner, isNativeAndroidPlatform } from './services/admobService';
import { onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  isFirestoreOfflineMode
} from './services/firebase';
import { applyBotanicalCorrections } from './services/aiInspector';
import {
  subscribeToGlobalRectifications,
  flushPendingRectificationsToFirestore
} from './services/rectificationSync';
import { ForestAmbienceBackdrop } from './components/ForestAmbienceBackdrop';
import { forestSoundscape } from './services/forestSoundscape';
import { OfflineIndicator } from './components/OfflineIndicator';
import { initializeAppWorkspace, triggerHaptic } from './services/mobileAppCapabilities';
import { initializeNativeFolders } from './services/nativeStorage';
import { isStandaloneApkMode } from './config/offlineMediaConfig';
import {
  APP_SCROLL_VIEWPORT_ID,
  getAppViewportScrollTop,
  scrollAppViewportTo
} from './utils/appScroll';
import { initFontScaleListener } from './utils/fontScale';
import { initSunlightMode } from './utils/sunlightMode';

type TabType = 'species' | 'identify' | 'add_species' | 'settings';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<TabType>('species');
  const [inspectedSpecies, setInspectedSpecies] = useState<GrassSpecies | null>(null);
  const [comparingPair, setComparingPair] = useState<{ first: GrassSpecies; second?: GrassSpecies } | null>(null);
  const [lastViewedSpeciesId, setLastViewedSpeciesId] = useState<string | null>(null);
  const savedScrollPos = React.useRef<number>(0);

  // Lifted SpeciesList filter & search state (preserved across Back navigation from any tree/weed/species detail)
  const [speciesViewMode, setSpeciesViewMode] = useState<'home' | 'category'>('home');
  const [openCalendarOnCategory, setOpenCalendarOnCategory] = useState<boolean>(false);
  const [speciesSearchTerm, setSpeciesSearchTerm] = useState('');
  const [forageFilter, setForageFilter] = useState<'all' | 'High' | 'Medium' | 'Low'>('all');
  const [plantTypeFilter, setPlantTypeFilter] = useState<PlantTypeFilterType>('grass');
  const [treeSubFilter, setTreeSubFilter] = useState<TreeCategory | 'all'>('all');
  const [weedSubFilter, setWeedSubFilter] = useState<WeedCategory | 'all'>('all');
  const [medicinalSubFilter, setMedicinalSubFilter] = useState<MedicinalSubCategory | 'all'>('all');
  const [tasteFilter, setTasteFilter] = useState<TasteFilterType>('all');
  const [showTastePills, setShowTastePills] = useState<boolean>(false);
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);
  const [selectedMonthId, setSelectedMonthId] = useState<number | null>(null);

  // Global Datasets
  const [allSpecies, setAllSpecies] = useState<GrassSpecies[]>(() =>
    Array.from(new Map(coreGrassSpecies.map((s) => [s.id, s])).values())
  );
  const [cachedPhotos, setCachedPhotos] = useState<GrassPhoto[]>([]);
  const [communityObservations, setCommunityObservations] = useState<CommunityObservation[]>([]);
  const [globalCorrections, setGlobalCorrections] = useState<BotanicalCorrection[]>([]);
  const allSpeciesRef = React.useRef<GrassSpecies[]>(allSpecies);
  const appliedRectIdsRef = React.useRef<Set<string>>(new Set());
  const userSelectedLangThisSessionRef = React.useRef<boolean>(false);

  useEffect(() => {
    allSpeciesRef.current = allSpecies;
  }, [allSpecies]);
  const [settings, setSettings] = useState<AppSettings>({
    language: 'mr',
    geminiApiKey: '',
    sttApiKey: '',
    enableAutonomousMonitor: true,
    autoSyncOnline: true,
    defaultObserverName: 'गोविंद मेंढे (Govind Mendhe)',
    rangePresets: [],
    roundPresets: [],
    beatPresets: []
  });

  // Autonomous Health Monitor & Offline Package State
  const [monitorState, setMonitorState] = useState<MonitorHealthState>(healthMonitor.getHealthState());
  const [showSplash, setShowSplash] = useState(true);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showMonitorModal, setShowMonitorModal] = useState(false);
  const [showOfflineDownloadModal, setShowOfflineDownloadModal] = useState(false);
  const [isFirstTimeOfflinePrompt, setIsFirstTimeOfflinePrompt] = useState(false);
  const [showTranslatorModal, setShowTranslatorModal] = useState(false);
  const [isDownloadingOffline, setIsDownloadingOffline] = useState(false);
  const [offlineProgress, setOfflineProgress] = useState(0);
  const [dataUpdatedAt, setDataUpdatedAt] = useState<number>(() => offlineCacheService.getLastUpdatedAtSync());
  const [isSyncingIncremental, setIsSyncingIncremental] = useState(false);
  const [incrementalSyncNote, setIncrementalSyncNote] = useState('');
  const [identifyInitialSubTab, setIdentifyInitialSubTab] = useState<'toughKey' | 'regional' | 'parts' | 'glossary'>('toughKey');
  const [forestSoundEnabled, setForestSoundEnabled] = useState<boolean>(false);
  const [forestVolume, setForestVolume] = useState<number>(() => forestSoundscape.getVolume());

  // Unlock shared AudioContext on first pointer tap so SpeciesDetail AI Voice Guide auto-plays instantaneously
  useEffect(() => {
    const unlock = () => {
      aiVoicePlayer.unlockAudio();
    };
    window.addEventListener('pointerdown', unlock, { passive: true, capture: true });
    return () => {
      window.removeEventListener('pointerdown', unlock, true);
    };
  }, []);

  // Polite background Pre-fetch Offline Image Queue: caches tiny thumbnails for all species for offline/low-bandwidth use
  useEffect(() => {
    if (allSpecies.length === 0 || isStandaloneApkMode()) return;
    const timer = window.setTimeout(() => {
      void offlineImageQueue.startBackgroundThumbnailQueue(allSpecies, cachedPhotos);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [allSpecies.length, cachedPhotos.length]);

  const handleToggleForestSound = () => {
    if (forestSoundEnabled) {
      forestSoundscape.stop();
      setForestSoundEnabled(false);
    } else {
      const started = forestSoundscape.start();
      setForestSoundEnabled(started);
    }
  };

  const handleChangeForestVolume = (vol: number) => {
    const applied = forestSoundscape.setVolume(vol);
    setForestVolume(applied);
  };

  const pendingDeepLinkSpeciesIdRef = React.useRef<string | null>(null);

  useEffect(() => {
    const cleanupFontScale = initFontScaleListener();
    initSunlightMode();
    return () => {
      cleanupFontScale();
      forestSoundscape.stop();
    };
  }, []);

  // Handle Android Home-Screen App Shortcut & QR Plant-Tag Deep Links (/?species=<id>, /?category=..., /?tab=...)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const shortcutSpeciesId = params.get('species');
      const shortcutCategory = params.get('category');
      const shortcutTab = params.get('tab');

      if (shortcutSpeciesId) {
        const matched = allSpeciesRef.current.find((s) => s.id === shortcutSpeciesId);
        if (matched) {
          setActiveTab('species');
          setLastViewedSpeciesId(matched.id);
          setInspectedSpecies(matched);
        } else {
          pendingDeepLinkSpeciesIdRef.current = shortcutSpeciesId;
        }
      } else if (
        shortcutCategory === 'grass' ||
        shortcutCategory === 'tree' ||
        shortcutCategory === 'weed' ||
        shortcutCategory === 'climber_parasite' ||
        shortcutCategory === 'fungi_algae_lichen' ||
        shortcutCategory === 'herb_medicinal'
      ) {
        setActiveTab('species');
        setPlantTypeFilter(shortcutCategory as PlantTypeFilterType);
        setSpeciesViewMode('category');
      } else if (shortcutTab === 'identify' || shortcutTab === 'settings' || shortcutTab === 'add_species') {
        setActiveTab(shortcutTab);
      }

      if (shortcutSpeciesId || shortcutCategory || shortcutTab) {
        const cleanUrl = window.location.pathname + window.location.hash;
        window.history.replaceState({ penchAtlasRoot: true }, '', cleanUrl);
      }
    } catch {}
  }, []);

  // Resolve deferred ?species=<id> deep link if the species arrives from IndexedDB / community store
  useEffect(() => {
    const pendingId = pendingDeepLinkSpeciesIdRef.current;
    if (!pendingId) return;
    const matched = allSpecies.find((s) => s.id === pendingId);
    if (matched) {
      pendingDeepLinkSpeciesIdRef.current = null;
      setActiveTab('species');
      setLastViewedSpeciesId(matched.id);
      setInspectedSpecies(matched);
    }
  }, [allSpecies]);

  // Android Hardware Back Button Support (navigates back inside app instead of abruptly exiting)
  const navStateRef = React.useRef({
    inspectedSpecies: null as GrassSpecies | null,
    speciesViewMode: 'home' as 'home' | 'category',
    activeTab: 'species' as TabType
  });
  const isHandlingPopStateRef = React.useRef(false);

  useEffect(() => {
    navStateRef.current = { inspectedSpecies, speciesViewMode, activeTab };
    if (isHandlingPopStateRef.current) {
      isHandlingPopStateRef.current = false;
      return;
    }
    const isSubView = Boolean(inspectedSpecies) || speciesViewMode === 'category' || activeTab !== 'species';
    if (isSubView) {
      try {
        window.history.pushState({ penchAtlasNav: true }, '');
      } catch {}
    }
  }, [inspectedSpecies, speciesViewMode, activeTab]);

  useEffect(() => {
    const handlePopState = () => {
      const current = navStateRef.current;
      if (current.inspectedSpecies) {
        isHandlingPopStateRef.current = true;
        setInspectedSpecies(null);
        triggerHaptic(8);
        return;
      }
      if (current.activeTab === 'species' && current.speciesViewMode === 'category') {
        isHandlingPopStateRef.current = true;
        setOpenCalendarOnCategory(false);
        setSpeciesViewMode('home');
        triggerHaptic(8);
        return;
      }
      if (current.activeTab !== 'species') {
        isHandlingPopStateRef.current = true;
        setActiveTab('species');
        setSpeciesViewMode('home');
        triggerHaptic(8);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const isAndroidNative = isNativeAndroidPlatform();

  // Initialize non-intrusive BOTTOM_CENTER AdMob adaptive banner strictly on native Android
  // Wait until startup splash screen closes so ads never display over the launch screen (AdMob policy)
  useEffect(() => {
    if (!isAndroidNative || showSplash) return;
    return initAndroidAdaptiveBanner();
  }, [isAndroidNative, showSplash]);

  // Silently initialize native Android folders, workspace storage, IndexedDB catalog & offline photo index on launch
  useEffect(() => {
    async function initAppData() {
      try {
        const standaloneApk = isStandaloneApkMode();

        // Step 1: Silently initialize native Android GrassFieldNotebook/ folders & persistent workspace storage
        await Promise.all([
          initializeNativeFolders().catch(() => {}),
          initializeAppWorkspace(coreGrassSpecies.length).catch(() => {})
        ]);

        // Step 2: Load Settings & Species Catalog from IndexedDB (skip /api server fetch in standalone APK)
        const [loadedSettings, dynamicSpecies, serverCustomSpecies] = await Promise.all([
          dbService.getSettings(),
          dbService.getAllDynamicSpecies(),
          standaloneApk ? Promise.resolve([] as GrassSpecies[]) : fetchServerCustomSpecies()
        ]);
        // Always open the app in Marathi by default unless the user already tapped another language this session
        setSettings((prev) => {
          const initialLang: Language = userSelectedLangThisSessionRef.current ? prev.language : 'mr';
          try {
            localStorage.setItem('lang', initialLang);
            localStorage.setItem('app_language', initialLang);
          } catch {}
          return { ...loadedSettings, language: initialLang };
        });

        const uniqueSpeciesMap = new Map<string, GrassSpecies>();
        coreGrassSpecies.forEach((s) => uniqueSpeciesMap.set(s.id, s));

        const combinedCustom = [...serverCustomSpecies, ...dynamicSpecies];
        if (combinedCustom.length > 0) {
          combinedCustom.forEach((ds) => {
            const existing = uniqueSpeciesMap.get(ds.id);
            if (existing) {
              const merged = { ...existing, ...ds };
              if (dbService.isBadOrBrokenImageUrl(merged.defaultPhotoUrl, ds.id)) {
                merged.defaultPhotoUrl = existing.defaultPhotoUrl;
                merged.photoAttribution = existing.photoAttribution;
              }
              uniqueSpeciesMap.set(ds.id, merged);
            } else {
              uniqueSpeciesMap.set(ds.id, ds);
            }
          });
        }
        setAllSpecies(Array.from(uniqueSpeciesMap.values()));

        // Step 3: Hydrate offline image index & purge invalid placeholders silently in background
        const [cacheStats, photos] = await Promise.all([
          offlineCacheService.hydrateOfflineCache(),
          purgeSvgPhotosFromCache().then(() => dbService.getAllPhotos())
        ]);
        if (cacheStats.lastUpdatedAt && cacheStats.lastUpdatedAt > 0) {
          setDataUpdatedAt(cacheStats.lastUpdatedAt);
        }
        setCachedPhotos(photos);

        if (cacheStats.isReady && cacheStats.count > 0) {
          healthMonitor.markOfflinePackageReady(
            cacheStats.count,
            cacheStats.totalBytes,
            cacheStats.storageBackend === 'none' ? 'idb' : cacheStats.storageBackend
          );
        }

        // Step 4: Start background autonomous health monitor (and web-only delta sync)
        healthMonitor.startAutonomousLoop();

        if (!standaloneApk && navigator.onLine && localStorage.getItem('offline_only_mode') !== 'true') {
          setIsSyncingIncremental(true);
          offlineCacheService
            .syncIncrementalUpdates((note) => setIncrementalSyncNote(note))
            .then((syncRes) => {
              if (syncRes.updatedAt) {
                setDataUpdatedAt(syncRes.updatedAt);
              }
              if (syncRes.updatedSpecies.length > 0) {
                setAllSpecies((prev) => {
                  const map = new Map(prev.map((s) => [s.id, s]));
                  syncRes.updatedSpecies.forEach((sp) => map.set(sp.id, sp));
                  return Array.from(map.values());
                });
                reloadPhotos();
                healthMonitor.runDiagnosticsAndRepair();
              }
            })
            .catch(() => {})
            .finally(() => {
              setIsSyncingIncremental(false);
              setIncrementalSyncNote('');
            });
        }
      } catch (err) {
        console.error('Initialization error:', err);
      }
    }

    initAppData();

    const unsubRectifications = subscribeToGlobalRectifications((rectifications) => {
      setGlobalCorrections(rectifications);
      const newItems = rectifications.filter((r) => r.id && !appliedRectIdsRef.current.has(r.id));
      if (newItems.length === 0) return;

      newItems.forEach((r) => appliedRectIdsRef.current.add(r.id));

      try {
        const raw = localStorage.getItem('ai_botanical_corrections_log_v3');
        const existing: BotanicalCorrection[] = raw ? JSON.parse(raw) : [];
        const map = new Map<string, BotanicalCorrection>();
        newItems.forEach((c) => map.set(c.id, c));
        existing.forEach((c) => {
          if (!map.has(c.id)) map.set(c.id, c);
        });
        localStorage.setItem('ai_botanical_corrections_log_v3', JSON.stringify(Array.from(map.values()).slice(0, 300)));
      } catch {}

      applyBotanicalCorrections(newItems, allSpeciesRef.current, false)
        .then((updatedList) => {
          setAllSpecies(updatedList);
          if (newItems.some((c) => c.field === 'photo_removed' || c.field === 'photo')) {
            dbService.getAllPhotos().then((photos) => setCachedPhotos(photos)).catch(() => {});
          }
        })
        .catch(() => {});
    });

    const unsubSpecies = subscribeToCommunitySpecies((cloudSpecies) => {
      if (cloudSpecies.length > 0) {
        setAllSpecies((prev) => {
          const map = new Map(prev.map((s) => [s.id, s]));
          cloudSpecies.forEach((cs) => {
            map.set(cs.id, cs);
          });
          return Array.from(map.values());
        });
        // Persist incoming community species to local IndexedDB so all users keep viewing them offline
        cloudSpecies.forEach((cs) => {
          dbService.saveDynamicSpecies(cs).catch(() => {});
        });
      }
    });

    const unsubObservations = subscribeToCommunityObservations((obs) => {
      setCommunityObservations(obs);
    });

    // Flush any species added offline up to Cloud Firestore when online or upon reconnecting
    if (typeof navigator === 'undefined' || navigator.onLine) {
      flushPendingCommunitySpecies().catch(() => {});
    }
    const handleOnlineFlush = () => {
      flushPendingCommunitySpecies().catch(() => {});
      if (auth.currentUser && !isFirestoreOfflineMode()) {
        flushPendingRectificationsToFirestore().catch(() => {});
      }
    };
    window.addEventListener('online', handleOnlineFlush);

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user && !isFirestoreOfflineMode()) {
        flushPendingRectificationsToFirestore().catch(() => {});
      }
      if (!isFirestoreOfflineMode()) {
        flushPendingCommunitySpecies().catch(() => {});
      }
    });

    const unsubscribe = healthMonitor.subscribe((state) => {
      setMonitorState(state);
    });

    return () => {
      window.removeEventListener('online', handleOnlineFlush);
      unsubSpecies();
      unsubObservations();
      unsubRectifications();
      unsubAuth();
      unsubscribe();
      healthMonitor.stopAutonomousLoop();
    };
  }, []);

  const mergedSpeciesPhotos = useMemo(() => {
    const mapByKey = new Map<string, GrassPhoto>();
    // Member photos are intentionally excluded; only curated & verified botanical photos are included
    for (const p of cachedPhotos) {
      if (p.isManualUpload) continue;
      const key = `${p.speciesId}::${p.url}`;
      if (!mapByKey.has(key)) {
        mapByKey.set(key, p);
      }
    }
    return sortPhotosByPriority(Array.from(mapByKey.values()));
  }, [cachedPhotos]);

  const reloadPhotos = async () => {
    const photos = await dbService.getAllPhotos();
    setCachedPhotos(photos);
  };

  // Live species/photo refresh listener
  useEffect(() => {
    const handleSpeciesRectified = async () => {
      const dynamicSpecies = await dbService.getAllDynamicSpecies().catch(() => []);
      if (dynamicSpecies.length > 0) {
        setAllSpecies((prev) => {
          const map = new Map(prev.map((s) => [s.id, s]));
          dynamicSpecies.forEach((ds) => {
            const existing = map.get(ds.id);
            map.set(ds.id, existing ? { ...existing, ...ds } : ds);
          });
          return Array.from(map.values());
        });
      }
      reloadPhotos().catch(() => {});
    };

    window.addEventListener('botanical-species-rectified', handleSpeciesRectified);
    return () => {
      window.removeEventListener('botanical-species-rectified', handleSpeciesRectified);
    };
  }, []);

  const handleManualIncrementalSync = async (): Promise<IncrementalSyncResult> => {
    setIsSyncingIncremental(true);
    try {
      const syncRes = await offlineCacheService.syncIncrementalUpdates((note) =>
        setIncrementalSyncNote(note)
      );
      if (syncRes.updatedAt) {
        setDataUpdatedAt(syncRes.updatedAt);
      }
      if (syncRes.updatedSpecies.length > 0) {
        setAllSpecies((prev) => {
          const map = new Map(prev.map((s) => [s.id, s]));
          syncRes.updatedSpecies.forEach((sp) => map.set(sp.id, sp));
          return Array.from(map.values());
        });
        await reloadPhotos();
        await healthMonitor.runDiagnosticsAndRepair();
      }
      return syncRes;
    } finally {
      setIsSyncingIncremental(false);
      setIncrementalSyncNote('');
    }
  };

  const handleLanguageChange = (lang: Language) => {
    userSelectedLangThisSessionRef.current = true;
    const updated = { ...settings, language: lang };
    setSettings(updated);
    dbService.saveSettings(updated);
    try {
      localStorage.setItem('lang', lang);
      localStorage.setItem('app_language', lang);
    } catch {}
    document.documentElement.lang = lang;
  };

  // Run full-page Layer 2 DOM translation strictly AFTER React commits language changes
  useEffect(() => {
    document.documentElement.lang = settings.language;
    triggerGoogleTranslate(settings.language);
  }, [settings.language]);

  // Rescan newly mounted views/modals cleanly
  useEffect(() => {
    rescanGoogleTranslate(settings.language);
  }, [
    activeTab,
    speciesViewMode,
    inspectedSpecies?.id,
    comparingPair?.first.id,
    comparingPair?.second?.id,
    showMonitorModal,
    showOfflineDownloadModal
  ]);

  return (
    <div className="app-shell relative isolate bg-transparent text-[var(--text-primary)] font-sans selection:bg-emerald-700 selection:text-white">
      {/* Startup Splash Screen (App Icon centered + Go.Men at bottom ONLY) */}
      {showSplash && <AppSplashScreen onFinished={() => setShowSplash(false)} />}

      {/* Offline Connectivity Banner for Deep Forest Field Use */}
      <OfflineIndicator currentLang={settings.language} />

      {/* Pench Teak Plus Tree Woodland Backdrop */}
      <ForestAmbienceBackdrop />

      {/* 1. Fixed Top Header (flex-shrink: 0, safe-area-inset-top) */}
      <Navbar
        currentLang={settings.language}
        onLanguageChange={handleLanguageChange}
        onOpenAbout={() => setShowAboutModal(true)}
        onGoHome={() => {
          setInspectedSpecies(null);
          setActiveTab('species');
          setSpeciesViewMode('home');
          scrollAppViewportTo(0, 'instant');
        }}
      />

      {/* 2. ONLY Scrollable Central Content Viewport (flex: 1, overflow-y: auto) */}
      <main
        id={APP_SCROLL_VIEWPORT_ID}
        className="app-scroll-viewport"
      >
        <div className="w-full max-w-7xl mx-auto px-3 pt-2.5 pb-6 sm:px-5 sm:pt-5 min-w-0">
        {inspectedSpecies ? (() => {
          const liveSpecies = allSpecies.find((s) => s.id === inspectedSpecies.id) || inspectedSpecies;
          return (
            <SpeciesDetail
              species={liveSpecies}
              allSpecies={allSpecies}
              cachedPhotos={mergedSpeciesPhotos}
              currentLang={settings.language}
              communityPhotos={[]}
              onBack={() => {
                aiVoicePlayer.stop();
                setInspectedSpecies(null);
              }}
              onCompareWith={(sp, lookAlike) => setComparingPair({ first: sp, second: lookAlike })}
              onSelectSpecies={(nextSp) => {
                aiVoicePlayer.unlockAudio();
                const vSnap = aiVoicePlayer.getSnapshot();
                if (vSnap.autoPlayEnabled) {
                  const target = allSpecies.find((s) => s.id === nextSp.id) || nextSp;
                  const briefing = buildDetailedSpeciesVoiceScript(target, settings.language);
                  const isQuick = vSnap.briefingMode === 'quick';
                  const spokenText = isQuick ? briefing.quickScript : briefing.fullScript;
                  if (spokenText) {
                    void aiVoicePlayer.speak({
                      speciesId: target.id,
                      text: spokenText,
                      lang: settings.language,
                      voiceName: vSnap.voicePersona,
                      isAutoStart: false,
                      isQuickMode: isQuick
                    });
                  }
                }
                setLastViewedSpeciesId(nextSp.id);
                setInspectedSpecies(nextSp);
                scrollAppViewportTo(0, 'instant');
              }}
              onPhotosUpdated={reloadPhotos}
            />
          );
        })() : (
          <>
            {/* 1. Home Hub & Category Species List */}
            {activeTab === 'species' && (
              speciesViewMode === 'home' ? (
                <HomeHubView
                  species={allSpecies}
                  cachedPhotos={mergedSpeciesPhotos}
                  currentLang={settings.language}
                  lastViewedSpeciesId={lastViewedSpeciesId}
                  onOpenCategory={(category, options) => {
                    setPlantTypeFilter(category);
                    setForageFilter('all');
                    setTreeSubFilter('all');
                    setWeedSubFilter('all');
                    setMedicinalSubFilter(options?.medicinalSub ?? 'all');
                    setTasteFilter('all');
                    setShowTastePills(false);
                    setOnlyFavorites(Boolean(options?.onlyFavs));
                    setSelectedMonthId(options?.monthId ?? null);
                    setOpenCalendarOnCategory(Boolean(options?.openCalendar));
                    setSpeciesSearchTerm('');
                    setSpeciesViewMode('category');
                    scrollAppViewportTo(0, 'instant');
                  }}
                  onSelectSpecies={(sp) => {
                    savedScrollPos.current = getAppViewportScrollTop();
                    aiVoicePlayer.unlockAudio();
                    const vSnap = aiVoicePlayer.getSnapshot();
                    if (vSnap.autoPlayEnabled) {
                      const target = allSpecies.find((s) => s.id === sp.id) || sp;
                      const briefing = buildDetailedSpeciesVoiceScript(target, settings.language);
                      const isQuick = vSnap.briefingMode === 'quick';
                      const spokenText = isQuick ? briefing.quickScript : briefing.fullScript;
                      if (spokenText) {
                        void aiVoicePlayer.speak({
                          speciesId: target.id,
                          text: spokenText,
                          lang: settings.language,
                          voiceName: vSnap.voicePersona,
                          isAutoStart: false,
                          isQuickMode: isQuick
                        });
                      }
                    }
                    setLastViewedSpeciesId(sp.id);
                    setInspectedSpecies(sp);
                    scrollAppViewportTo(0, 'instant');
                  }}
                  onOpenIdentify={(subTab = 'toughKey') => {
                    setIdentifyInitialSubTab(subTab);
                    setInspectedSpecies(null);
                    setActiveTab('identify');
                    scrollAppViewportTo(0, 'instant');
                  }}
                  onOpenAddSpecies={() => {
                    setInspectedSpecies(null);
                    setActiveTab('add_species');
                    scrollAppViewportTo(0, 'instant');
                  }}
                  onOpenTranslator={() => setShowTranslatorModal(true)}
                />
              ) : (
                <SpeciesList
                  species={allSpecies}
                  cachedPhotos={mergedSpeciesPhotos}
                  currentLang={settings.language}
                  lastViewedSpeciesId={lastViewedSpeciesId}
                  initialScrollTop={savedScrollPos.current}
                  initialShowMonthBar={openCalendarOnCategory}
                  onBackToHome={() => {
                    setOpenCalendarOnCategory(false);
                    setSpeciesViewMode('home');
                    scrollAppViewportTo(0, 'instant');
                  }}
                  onOpenAddSpecies={() => {
                    setInspectedSpecies(null);
                    setActiveTab('add_species');
                    scrollAppViewportTo(0, 'instant');
                  }}
                  searchTerm={speciesSearchTerm}
                  onSearchTermChange={setSpeciesSearchTerm}
                  forageFilter={forageFilter}
                  onForageFilterChange={setForageFilter}
                  plantTypeFilter={plantTypeFilter}
                  onPlantTypeFilterChange={setPlantTypeFilter}
                  treeSubFilter={treeSubFilter}
                  onTreeSubFilterChange={setTreeSubFilter}
                  weedSubFilter={weedSubFilter}
                  onWeedSubFilterChange={setWeedSubFilter}
                  medicinalSubFilter={medicinalSubFilter}
                  onMedicinalSubFilterChange={setMedicinalSubFilter}
                  tasteFilter={tasteFilter}
                  onTasteFilterChange={setTasteFilter}
                  showTastePills={showTastePills}
                  onShowTastePillsChange={setShowTastePills}
                  onlyFavorites={onlyFavorites}
                  onOnlyFavoritesChange={setOnlyFavorites}
                  selectedMonthId={selectedMonthId}
                  onSelectedMonthIdChange={setSelectedMonthId}
                  onSelectSpecies={(sp) => {
                    savedScrollPos.current = getAppViewportScrollTop();
                    aiVoicePlayer.unlockAudio();
                    const vSnap = aiVoicePlayer.getSnapshot();
                    if (vSnap.autoPlayEnabled) {
                      const target = allSpecies.find((s) => s.id === sp.id) || sp;
                      const briefing = buildDetailedSpeciesVoiceScript(target, settings.language);
                      const isQuick = vSnap.briefingMode === 'quick';
                      const spokenText = isQuick ? briefing.quickScript : briefing.fullScript;
                      if (spokenText) {
                        void aiVoicePlayer.speak({
                          speciesId: target.id,
                          text: spokenText,
                          lang: settings.language,
                          voiceName: vSnap.voicePersona,
                          isAutoStart: false,
                          isQuickMode: isQuick
                        });
                      }
                    }
                    setLastViewedSpeciesId(sp.id);
                    setInspectedSpecies(sp);
                    scrollAppViewportTo(0, 'instant');
                  }}
                  onCompareSpecies={(sp) => setComparingPair({ first: sp })}
                />
              )
            )}

            {/* 2. Identify Tab (Tough ID Key + Regional Species + Grass Anatomy Parts + Glossary) */}
            {activeTab === 'identify' && (
              <IdentifyView
                key={identifyInitialSubTab}
                initialSubTab={identifyInitialSubTab}
                species={allSpecies}
                cachedPhotos={mergedSpeciesPhotos}
                currentLang={settings.language}
                onSelectSpecies={(sp) => {
                  savedScrollPos.current = getAppViewportScrollTop();
                  aiVoicePlayer.unlockAudio();
                  const vSnap = aiVoicePlayer.getSnapshot();
                  if (vSnap.autoPlayEnabled) {
                    const target = allSpecies.find((s) => s.id === sp.id) || sp;
                    const briefing = buildDetailedSpeciesVoiceScript(target, settings.language);
                    const isQuick = vSnap.briefingMode === 'quick';
                    const spokenText = isQuick ? briefing.quickScript : briefing.fullScript;
                    if (spokenText) {
                      void aiVoicePlayer.speak({
                        speciesId: target.id,
                        text: spokenText,
                        lang: settings.language,
                        voiceName: vSnap.voicePersona,
                        isAutoStart: false,
                        isQuickMode: isQuick
                      });
                    }
                  }
                  setLastViewedSpeciesId(sp.id);
                  setInspectedSpecies(sp);
                  scrollAppViewportTo(0, 'instant');
                }}
              />
            )}

            {/* 3. Add New Species Tab (Bottom Navigation Tab — Zero Login Required) */}
            {activeTab === 'add_species' && (
              <AddSpeciesView
                species={allSpecies}
                cachedPhotos={mergedSpeciesPhotos}
                currentLang={settings.language}
                observerName={settings.defaultObserverName}
                onSelectSpecies={(sp) => {
                  savedScrollPos.current = getAppViewportScrollTop();
                  aiVoicePlayer.unlockAudio();
                  const vSnap = aiVoicePlayer.getSnapshot();
                  if (vSnap.autoPlayEnabled) {
                    const target = allSpecies.find((s) => s.id === sp.id) || sp;
                    const briefing = buildDetailedSpeciesVoiceScript(target, settings.language);
                    const isQuick = vSnap.briefingMode === 'quick';
                    const spokenText = isQuick ? briefing.quickScript : briefing.fullScript;
                    if (spokenText) {
                      void aiVoicePlayer.speak({
                        speciesId: target.id,
                        text: spokenText,
                        lang: settings.language,
                        voiceName: vSnap.voicePersona,
                        isAutoStart: false,
                        isQuickMode: isQuick
                      });
                    }
                  }
                  setLastViewedSpeciesId(sp.id);
                  setInspectedSpecies(sp);
                  scrollAppViewportTo(0, 'instant');
                }}
                onOpenInCategoryList={(sp) => {
                  const targetCat: PlantTypeFilterType =
                    sp.plantType === 'tree' ||
                    sp.plantType === 'medicinal' ||
                    sp.plantType === 'weed' ||
                    sp.plantType === 'climber_parasite' ||
                    sp.plantType === 'fungi_algae_lichen' ||
                    sp.plantType === 'legume'
                      ? sp.plantType
                      : 'grass';
                  setPlantTypeFilter(targetCat);
                  setForageFilter('all');
                  setTreeSubFilter('all');
                  setWeedSubFilter('all');
                  setTasteFilter('all');
                  setOnlyFavorites(false);
                  setSelectedMonthId(null);
                  setSpeciesSearchTerm('');
                  setLastViewedSpeciesId(sp.id);
                  setInspectedSpecies(null);
                  setActiveTab('species');
                  setSpeciesViewMode('category');
                  scrollAppViewportTo(0, 'instant');
                }}
                onNewSpeciesAdded={(newSp) => {
                  setAllSpecies((prev) => [newSp, ...prev.filter((s) => s.id !== newSp.id)]);
                  reloadPhotos();
                }}
                onSpeciesDeleted={(deletedId) => {
                  setAllSpecies((prev) => prev.filter((s) => s.id !== deletedId));
                }}
              />
            )}

            {/* 4. Settings & Offline Data Management Tab */}
            {activeTab === 'settings' && (
              <SettingsView
                settings={settings}
                allSpecies={allSpecies}
                cachedPhotos={mergedSpeciesPhotos}
                currentLang={settings.language}
                monitorState={monitorState}
                globalCorrections={globalCorrections}
                onOfflineDownloadProgress={(pct) => {
                  setOfflineProgress(pct);
                  setIsDownloadingOffline(pct > 0 && pct < 100);
                }}
                onOfflineDownloadComplete={() => {
                  reloadPhotos();
                  setIsDownloadingOffline(false);
                  setOfflineProgress(100);
                  setDataUpdatedAt(offlineCacheService.getLastUpdatedAtSync() || Date.now());
                }}
                onUpdateSettings={(newSettings: AppSettings) => {
                  if (newSettings.language !== settings.language) {
                    handleLanguageChange(newSettings.language);
                  } else {
                    setSettings(newSettings);
                  }
                }}
                onSpeciesUpdated={(updatedList) => setAllSpecies(updatedList)}
                onPhotosUpdated={reloadPhotos}
                onOpenTranslator={() => setShowTranslatorModal(true)}
                onOpenAbout={() => setShowAboutModal(true)}
                onOpenGlossary={() => {
                  setIdentifyInitialSubTab('glossary');
                  setInspectedSpecies(null);
                  setActiveTab('identify');
                  scrollAppViewportTo(0, 'instant');
                }}
                onOpenMonitor={() => setShowMonitorModal(true)}
                dataUpdatedAt={dataUpdatedAt}
                isSyncingIncremental={isSyncingIncremental}
                onCheckIncrementalUpdates={handleManualIncrementalSync}
                forestSoundEnabled={forestSoundEnabled}
                forestVolume={forestVolume}
                onToggleForestSound={handleToggleForestSound}
                onChangeForestVolume={handleChangeForestVolume}
              />
            )}
          </>
        )}
        </div>
      </main>

      {/* Species Comparison Modal */}
      {comparingPair && (
        <SpeciesCompareModal
          firstSpecies={comparingPair.first}
          initialSecondSpecies={comparingPair.second}
          allSpecies={allSpecies}
          cachedPhotos={mergedSpeciesPhotos}
          currentLang={settings.language}
          onClose={() => setComparingPair(null)}
        />
      )}

      {/* About Dialog Modal (includes hidden password-gated Admin Studio) */}
      {showAboutModal && (
        <AboutDialogModal
          allSpecies={allSpecies}
          currentLang={settings.language}
          onClose={() => setShowAboutModal(false)}
          onOpenMonitor={() => setShowMonitorModal(true)}
          onPhotosUpdated={reloadPhotos}
        />
      )}

      {/* Autonomous AI Health Monitor Modal */}
      {showMonitorModal && (
        <HealthMonitorModal
          monitorState={monitorState}
          currentLang={settings.language}
          totalSpeciesCount={allSpecies.length}
          onClose={() => setShowMonitorModal(false)}
          onOpenOfflineDownload={() => {
            setShowMonitorModal(false);
            setInspectedSpecies(null);
            setActiveTab('settings');
            scrollAppViewportTo(0, 'instant');
          }}
        />
      )}

      {/* One-Click Complete Offline Forest Package Modal */}
      {showOfflineDownloadModal && (
        <OfflineDownloadModal
          currentLang={settings.language}
          totalSpeciesCount={allSpecies.length}
          isFirstTimePrompt={isFirstTimeOfflinePrompt}
          onClose={() => {
            setShowOfflineDownloadModal(false);
            setIsFirstTimeOfflinePrompt(false);
          }}
          onDismissPrompt={() => {
            try {
              localStorage.setItem(OFFLINE_DISMISSED_FLAG_KEY, 'true');
            } catch {}
            setShowOfflineDownloadModal(false);
            setIsFirstTimeOfflinePrompt(false);
          }}
          onProgressUpdate={(pct) => {
            setOfflineProgress(pct);
            setIsDownloadingOffline(pct > 0 && pct < 100);
          }}
          onComplete={() => {
            reloadPhotos();
            setIsDownloadingOffline(false);
            setIsFirstTimeOfflinePrompt(false);
            setOfflineProgress(100);
            setDataUpdatedAt(offlineCacheService.getLastUpdatedAtSync() || Date.now());
          }}
        />
      )}

      {/* Bidirectional Google Translate Modal (English <-> Marathi APK Ready) */}
      {showTranslatorModal && (
        <TranslatorModal
          currentLang={settings.language}
          onLanguageChange={handleLanguageChange}
          onClose={() => setShowTranslatorModal(false)}
        />
      )}

      {/* Docked Bottom Chrome: Main Navigation (or Species Action Bar) + Permanent 60px Banner Ad Slot */}
      <div className="app-bottom-dock z-40 print:hidden">
        {!inspectedSpecies && (
          <nav
            aria-label="Main navigation"
            className="app-bottom-nav bg-[#061810]/94 backdrop-blur-xl border-t border-white/12 px-2 py-1 shadow-[0_-8px_24px_rgba(0,0,0,0.42)]"
          >
            <div className="w-full max-w-3xl mx-auto grid grid-cols-4 gap-1">
              {/* Tab 1: Home Hub */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab('species');
                  setSpeciesViewMode('home');
                  setInspectedSpecies(null);
                  scrollAppViewportTo(0, 'instant');
                }}
                className={`relative min-h-[46px] py-1 px-1 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer min-w-0 ${
                  activeTab === 'species'
                    ? 'bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] font-bold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]/60'
                }`}
              >
                {activeTab === 'species' && (
                  <span className="absolute top-0.5 w-6 h-[2.5px] rounded-full bg-[var(--brand-primary)]" />
                )}
                <Home className="w-[19px] h-[19px] shrink-0" />
                <span className="text-[11px] mt-0.5 whitespace-nowrap truncate max-w-full">
                  {settings.language === 'mr' ? 'मुख्यपान' : settings.language === 'hi' ? 'मुख्य' : 'Home'}
                </span>
              </button>

              {/* Tab 2: Identify */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab('identify');
                  setInspectedSpecies(null);
                  scrollAppViewportTo(0, 'instant');
                }}
                className={`relative min-h-[46px] py-1 px-1 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer min-w-0 ${
                  activeTab === 'identify'
                    ? 'bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] font-bold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]/60'
                }`}
              >
                {activeTab === 'identify' && (
                  <span className="absolute top-0.5 w-6 h-[2.5px] rounded-full bg-[var(--brand-primary)]" />
                )}
                <Compass className="w-[19px] h-[19px] shrink-0" />
                <span className="text-[11px] mt-0.5 whitespace-nowrap truncate max-w-full">
                  {settings.language === 'mr' ? 'ओळखा' : settings.language === 'hi' ? 'पहचानें' : 'Identify'}
                </span>
              </button>

              {/* Tab 3: Add Species (Zero Login Required) */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab('add_species');
                  setInspectedSpecies(null);
                  scrollAppViewportTo(0, 'instant');
                }}
                className={`relative min-h-[46px] py-1 px-1 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer min-w-0 ${
                  activeTab === 'add_species'
                    ? 'bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] font-bold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]/60'
                }`}
              >
                {activeTab === 'add_species' && (
                  <span className="absolute top-0.5 w-6 h-[2.5px] rounded-full bg-[var(--brand-primary)]" />
                )}
                <PlusCircle className="w-[19px] h-[19px] shrink-0" />
                <span className="text-[11px] mt-0.5 whitespace-nowrap truncate max-w-full">
                  {settings.language === 'mr' ? 'प्रजाती जोडा' : settings.language === 'hi' ? 'प्रजाति जोड़ें' : 'Add Species'}
                </span>
              </button>

              {/* Tab 4: Settings */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab('settings');
                  setInspectedSpecies(null);
                  scrollAppViewportTo(0, 'instant');
                }}
                className={`relative min-h-[46px] py-1 px-1 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer min-w-0 ${
                  activeTab === 'settings'
                    ? 'bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] font-bold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]/60'
                }`}
              >
                {activeTab === 'settings' && (
                  <span className="absolute top-0.5 w-6 h-[2.5px] rounded-full bg-[var(--brand-primary)]" />
                )}
                <Settings className="w-[19px] h-[19px] shrink-0" />
                <span className="text-[11px] mt-0.5 whitespace-nowrap truncate max-w-full">
                  {settings.language === 'mr' ? 'सेटिंग' : settings.language === 'hi' ? 'सेटिंग' : 'Settings'}
                </span>
              </button>
            </div>
          </nav>
        )}

        {/* Portal target for SpeciesDetail 3-action bottom bar (always mounted so first render mounts immediately) */}
        <div id="app-species-action-bar-slot" className="shrink-0 w-full max-w-full" />

        {/* Dedicated Permanent 60px Bottom Banner Ad Slot (always reserved even before/without an ad) */}
        <div
          id="app-bottom-ad-slot"
          aria-label="Banner advertisement slot"
          className="app-bottom-ad-slot bg-[#04120B] border-t border-white/10 flex items-center justify-center"
        />
      </div>
    </div>
  );
}
