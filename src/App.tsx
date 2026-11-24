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
  MessageSquare,
  ArrowLeft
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
import { SpeciesDetail } from './components/SpeciesDetail';
import { SpeciesCompareModal } from './components/SpeciesCompareModal';
import { IdentifyView } from './components/IdentifyView';
import { SettingsView } from './components/SettingsView';
import { AddSpeciesView } from './components/AddSpeciesView';
import { CommunityChatView } from './components/CommunityChatView';
import { HealthMonitorModal } from './components/HealthMonitorModal';
import { OfflineDownloadModal } from './components/OfflineDownloadModal';
import { ReportSpeciesImageModal } from './components/ReportSpeciesImageModal';
import { ImageSlotType } from './services/imageReportService';
import { TranslatorModal } from './components/TranslatorModal';
import { purgeSvgPhotosFromCache } from './services/wikimedia';
import { subscribeToCommunitySpecies } from './services/communitySpecies';
import { subscribeToCommunityObservations, CommunityObservation } from './services/communityObservations';
import { resolveSpeciesByName, mapObservationsToSpeciesPhotos } from './utils/speciesResolver';
import { triggerGoogleTranslate, rescanGoogleTranslate } from './utils/googleTranslateHelper';
import { onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  isFirestoreOfflineMode
} from './services/firebase';
import { applyBotanicalCorrections, runTwiceDailyAutonomousInspection } from './services/aiInspector';
import {
  subscribeToGlobalRectifications,
  flushPendingRectificationsToFirestore
} from './services/rectificationSync';
import { ForestAmbienceBackdrop } from './components/ForestAmbienceBackdrop';
import { forestSoundscape } from './services/forestSoundscape';

type TabType = 'species' | 'identify' | 'add_species' | 'chat' | 'settings';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<TabType>('species');
  const [inspectedSpecies, setInspectedSpecies] = useState<GrassSpecies | null>(null);
  const [comparingPair, setComparingPair] = useState<{ first: GrassSpecies; second?: GrassSpecies } | null>(null);
  const [lastViewedSpeciesId, setLastViewedSpeciesId] = useState<string | null>(null);
  const [reportingSpecies, setReportingSpecies] = useState<{
    species: GrassSpecies;
    imageUrl: string;
    imageType?: ImageSlotType;
  } | null>(null);
  const savedScrollPos = React.useRef<number>(0);

  // Lifted SpeciesList filter & search state (preserved across Back navigation from any tree/weed/species detail)
  const [speciesViewMode, setSpeciesViewMode] = useState<'home' | 'category'>('home');
  const [openCalendarOnCategory, setOpenCalendarOnCategory] = useState<boolean>(false);
  const [speciesSearchTerm, setSpeciesSearchTerm] = useState('');
  const [forageFilter, setForageFilter] = useState<'all' | 'High' | 'Medium' | 'Low'>('all');
  const [plantTypeFilter, setPlantTypeFilter] = useState<PlantTypeFilterType>('grass');
  const [treeSubFilter, setTreeSubFilter] = useState<TreeCategory | 'all'>('all');
  const [weedSubFilter, setWeedSubFilter] = useState<WeedCategory | 'all'>('all');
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

  useEffect(() => {
    allSpeciesRef.current = allSpecies;
  }, [allSpecies]);
  const [settings, setSettings] = useState<AppSettings>({
    language: 'mr',
    geminiApiKey: '',
    sttApiKey: '',
    enableAutonomousMonitor: true,
    autoSyncOnline: true,
    defaultObserverName: 'गोविंद मेंढे, वनरक्षक, पेंच व्याघ्र प्रकल्प (Govind Mendhe, Forest Guard, Pench Tiger Reserve)',
    rangePresets: [],
    roundPresets: [],
    beatPresets: []
  });

  // Autonomous Health Monitor & Offline Package State
  const [monitorState, setMonitorState] = useState<MonitorHealthState>(healthMonitor.getHealthState());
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

  useEffect(() => {
    return () => {
      forestSoundscape.stop();
    };
  }, []);

  // Initialize and load local data from IndexedDB
  useEffect(() => {
    async function initAppData() {
      try {
        // Hydrate Browser Cache + IndexedDB offline image index & check first-time setup prompt
        const cacheStats = await offlineCacheService.hydrateOfflineCache();
        if (cacheStats.lastUpdatedAt && cacheStats.lastUpdatedAt > 0) {
          setDataUpdatedAt(cacheStats.lastUpdatedAt);
        }

        const loadedSettings = await dbService.getSettings();
        setSettings(loadedSettings);
        if (loadedSettings.language) {
          triggerGoogleTranslate(loadedSettings.language);
        }

        // Purge any accidental placeholder SVG drawings from cache so authentic photos load
        await purgeSvgPhotosFromCache();

        const photos = await dbService.getAllPhotos();
        setCachedPhotos(photos);

        const dynamicSpecies = await dbService.getAllDynamicSpecies();
        const uniqueSpeciesMap = new Map<string, GrassSpecies>();
        coreGrassSpecies.forEach((s) => uniqueSpeciesMap.set(s.id, s));

        if (dynamicSpecies.length > 0) {
          dynamicSpecies.forEach((ds) => {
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

        // Sync offline stats silently (all download & offline actions are initiated strictly from Settings)
        if (cacheStats.isReady && cacheStats.count > 0) {
          healthMonitor.markOfflinePackageReady(
            cacheStats.count,
            cacheStats.totalBytes,
            cacheStats.storageBackend === 'none' ? 'idb' : cacheStats.storageBackend
          );
        }

        healthMonitor.startAutonomousLoop();

        // Incremental startup check: fetch version manifest, diff species hashes, download only changed species into browser cache
        if (navigator.onLine && localStorage.getItem('offline_only_mode') !== 'true') {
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
      }
    });

    const unsubObservations = subscribeToCommunityObservations((obs) => {
      setCommunityObservations(obs);
    });

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user && !isFirestoreOfflineMode()) {
        flushPendingRectificationsToFirestore().catch(() => {});
      }
    });

    const unsubscribe = healthMonitor.subscribe((state) => {
      setMonitorState(state);
    });

    return () => {
      unsubSpecies();
      unsubObservations();
      unsubRectifications();
      unsubAuth();
      unsubscribe();
      healthMonitor.stopAutonomousLoop();
    };
  }, []);

  const mergedSpeciesPhotos = useMemo(() => {
    const communityMapped = mapObservationsToSpeciesPhotos(communityObservations, allSpecies);
    const mapByKey = new Map<string, GrassPhoto>();
    // Community user-uploaded photos first, then local IndexedDB photos
    for (const p of communityMapped) {
      mapByKey.set(`${p.speciesId}::${p.url}`, p);
    }
    for (const p of cachedPhotos) {
      const key = `${p.speciesId}::${p.url}`;
      if (!mapByKey.has(key)) {
        mapByKey.set(key, p);
      }
    }
    return sortPhotosByPriority(Array.from(mapByKey.values()));
  }, [communityObservations, allSpecies, cachedPhotos]);

  const reloadPhotos = async () => {
    const photos = await dbService.getAllPhotos();
    setCachedPhotos(photos);
  };

  // Twice-Daily Autonomous AI Botanical Audit Scheduler (every 12h when online) + live image rectification listener
  useEffect(() => {
    const runAutonomousCycleIfDue = async () => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      if (localStorage.getItem('offline_only_mode') === 'true') return;
      const latestPhotos = await dbService.getAllPhotos().catch(() => cachedPhotos);
      const res = await runTwiceDailyAutonomousInspection(allSpeciesRef.current, latestPhotos, false).catch(() => null);
      if (res?.ran && res.updatedSpecies) {
        setAllSpecies(res.updatedSpecies);
        reloadPhotos().catch(() => {});
      }
    };

    const bootTimer = setTimeout(runAutonomousCycleIfDue, 8000);
    const intervalId = setInterval(runAutonomousCycleIfDue, 30 * 60 * 1000);
    window.addEventListener('online', runAutonomousCycleIfDue);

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
      clearTimeout(bootTimer);
      clearInterval(intervalId);
      window.removeEventListener('online', runAutonomousCycleIfDue);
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
    const updated = { ...settings, language: lang };
    setSettings(updated);
    dbService.saveSettings(updated);
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    triggerGoogleTranslate(lang);
  };

  useEffect(() => {
    rescanGoogleTranslate(settings.language);
  }, [
    activeTab,
    inspectedSpecies?.id,
    comparingPair?.first.id,
    comparingPair?.second?.id,
    showMonitorModal,
    showOfflineDownloadModal,
    Boolean(reportingSpecies),
    settings.language
  ]);

  return (
    <div className="relative isolate min-h-screen forest-mist-canvas flex flex-col font-sans text-[#14261C] selection:bg-emerald-200">
      {/* Calm Sunlit Morning Botanical Mist Backdrop */}
      <ForestAmbienceBackdrop />

      {/* Top Header Navbar */}
      <Navbar
        currentLang={settings.language}
        onLanguageChange={handleLanguageChange}
        monitorState={monitorState}
        onOpenMonitor={() => setShowMonitorModal(true)}
        onOpenOfflineDownload={() => setShowOfflineDownloadModal(true)}
        onGoHome={() => {
          setInspectedSpecies(null);
          setActiveTab('species');
          setSpeciesViewMode('home');
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onOpenCommunityChat={() => {
          setInspectedSpecies(null);
          setActiveTab('chat');
        }}
        onOpenTranslator={() => setShowTranslatorModal(true)}
        isDownloading={isDownloadingOffline}
        downloadProgress={offlineProgress}
        isOfflineReady={monitorState.scientificAudit?.offlinePackageDownloaded}
        dataUpdatedAt={dataUpdatedAt}
        isSyncingIncremental={isSyncingIncremental}
        incrementalSyncNote={incrementalSyncNote}
        forestSoundEnabled={forestSoundEnabled}
        forestVolume={forestVolume}
        onToggleForestSound={handleToggleForestSound}
        onChangeForestVolume={handleChangeForestVolume}
      />

      {/* Main Content Viewport (Compact Mobile-First Padding) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 pt-2.5 pb-20 sm:p-5 sm:pb-20">
        {inspectedSpecies ? (() => {
          const liveSpecies = allSpecies.find((s) => s.id === inspectedSpecies.id) || inspectedSpecies;
          return (
            <SpeciesDetail
              species={liveSpecies}
              allSpecies={allSpecies}
              cachedPhotos={mergedSpeciesPhotos}
              currentLang={settings.language}
              communityPhotos={mergedSpeciesPhotos.filter((p) => p.speciesId === liveSpecies.id && p.isManualUpload)}
              onBack={() => setInspectedSpecies(null)}
              onCompareWith={(sp, lookAlike) => setComparingPair({ first: sp, second: lookAlike })}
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
                    setTasteFilter('all');
                    setShowTastePills(false);
                    setOnlyFavorites(Boolean(options?.onlyFavs));
                    setSelectedMonthId(options?.monthId ?? null);
                    setOpenCalendarOnCategory(Boolean(options?.openCalendar));
                    setSpeciesSearchTerm('');
                    setSpeciesViewMode('category');
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  onSelectSpecies={(sp) => {
                    savedScrollPos.current = window.scrollY;
                    setLastViewedSpeciesId(sp.id);
                    setInspectedSpecies(sp);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  onOpenIdentify={(subTab = 'toughKey') => {
                    setIdentifyInitialSubTab(subTab);
                    setInspectedSpecies(null);
                    setActiveTab('identify');
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  onOpenAddSpecies={() => {
                    setInspectedSpecies(null);
                    setActiveTab('add_species');
                    window.scrollTo({ top: 0, behavior: 'instant' });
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
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  onOpenAddSpecies={() => {
                    setInspectedSpecies(null);
                    setActiveTab('add_species');
                    window.scrollTo({ top: 0, behavior: 'instant' });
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
                  tasteFilter={tasteFilter}
                  onTasteFilterChange={setTasteFilter}
                  showTastePills={showTastePills}
                  onShowTastePillsChange={setShowTastePills}
                  onlyFavorites={onlyFavorites}
                  onOnlyFavoritesChange={setOnlyFavorites}
                  selectedMonthId={selectedMonthId}
                  onSelectedMonthIdChange={setSelectedMonthId}
                  onSelectSpecies={(sp) => {
                    savedScrollPos.current = window.scrollY;
                    setLastViewedSpeciesId(sp.id);
                    setInspectedSpecies(sp);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  onCompareSpecies={(sp) => setComparingPair({ first: sp })}
                  onReportSpeciesImage={(sp, imgUrl) => setReportingSpecies({ species: sp, imageUrl: imgUrl, imageType: 'hero' })}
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
                  savedScrollPos.current = window.scrollY;
                  setLastViewedSpeciesId(sp.id);
                  setInspectedSpecies(sp);
                  window.scrollTo({ top: 0, behavior: 'instant' });
                }}
              />
            )}

            {/* 3. Add New Species View (Opened from Home Hub or Species List + Back to Home) */}
            {activeTab === 'add_species' && (
              <div className="space-y-3">
                <div className="max-w-4xl mx-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('species');
                      setSpeciesViewMode('home');
                      window.scrollTo({ top: 0, behavior: 'instant' });
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-2xl glass-card glass-card-hover text-[#14452F] text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    <span>{settings.language === 'mr' ? 'मुख्यपान' : settings.language === 'hi' ? 'मुख्य पृष्ठ' : 'Back to Home'}</span>
                  </button>
                </div>
                <AddSpeciesView
                  species={allSpecies}
                  cachedPhotos={mergedSpeciesPhotos}
                  currentLang={settings.language}
                  onSelectSpecies={(sp) => {
                    savedScrollPos.current = window.scrollY;
                    setLastViewedSpeciesId(sp.id);
                    setInspectedSpecies(sp);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  onNewSpeciesAdded={(newSp) => {
                    setAllSpecies((prev) => [newSp, ...prev.filter((s) => s.id !== newSp.id)]);
                    reloadPhotos();
                  }}
                />
              </div>
            )}



            {/* 5. Community Social Chat & Questions (Real-time Firestore chat with compulsory login) */}
            {activeTab === 'chat' && (
              <CommunityChatView
                currentLang={settings.language}
                allSpecies={allSpecies}
                onSelectSpeciesByName={(name) => {
                  const match = resolveSpeciesByName(name, allSpecies);
                  if (match) {
                    savedScrollPos.current = window.scrollY;
                    setLastViewedSpeciesId(match.id);
                    setInspectedSpecies(match);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }
                }}
              />
            )}

            {/* 6. Settings & Offline Data Management Tab */}
            {activeTab === 'settings' && (
              <SettingsView
                settings={settings}
                allSpecies={allSpecies}
                cachedPhotos={mergedSpeciesPhotos}
                currentLang={settings.language}
                monitorState={monitorState}
                globalCorrections={globalCorrections}
                onOpenDownloadModal={() => setShowOfflineDownloadModal(true)}
                onUpdateSettings={(newSettings: AppSettings) => setSettings(newSettings)}
                onSpeciesUpdated={(updatedList) => setAllSpecies(updatedList)}
                onPhotosUpdated={reloadPhotos}
                onOpenTranslator={() => setShowTranslatorModal(true)}
                onOpenGlossary={() => {
                  setIdentifyInitialSubTab('glossary');
                  setInspectedSpecies(null);
                  setActiveTab('identify');
                  window.scrollTo({ top: 0, behavior: 'instant' });
                }}
                onOpenMonitor={() => setShowMonitorModal(true)}
                dataUpdatedAt={dataUpdatedAt}
                isSyncingIncremental={isSyncingIncremental}
                onCheckIncrementalUpdates={handleManualIncrementalSync}
              />
            )}
          </>
        )}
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

      {/* Autonomous AI Health Monitor Modal */}
      {showMonitorModal && (
        <HealthMonitorModal
          monitorState={monitorState}
          currentLang={settings.language}
          onClose={() => setShowMonitorModal(false)}
          onOpenOfflineDownload={() => {
            setShowMonitorModal(false);
            setShowOfflineDownloadModal(true);
          }}
        />
      )}

      {/* One-Click Complete Offline Forest Package Modal */}
      {showOfflineDownloadModal && (
        <OfflineDownloadModal
          currentLang={settings.language}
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

      {/* Report Wrong Image & AI Inspector Instant Rectification Modal */}
      {reportingSpecies && (
        <ReportSpeciesImageModal
          species={reportingSpecies.species}
          currentImageUrl={reportingSpecies.imageUrl}
          imageType={reportingSpecies.imageType}
          currentLang={settings.language}
          onClose={() => setReportingSpecies(null)}
          onImageRectified={() => {
            reloadPhotos();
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

      {/* Sleek Mobile-First 4-Tab Bottom Navigation Bar (Vibrant Emerald-Mint Active Indicator) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#061810]/94 backdrop-blur-xl border-t border-white/12 px-2 pt-1 pb-[calc(0.35rem+env(safe-area-inset-bottom))] grid grid-cols-4 gap-1 shadow-[0_-8px_24px_rgba(0,0,0,0.35)]">
        {/* Tab 1: Home Hub */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('species');
            setSpeciesViewMode('home');
            setInspectedSpecies(null);
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
          className={`relative min-h-[44px] py-1 px-1 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer ${
            (activeTab === 'species' || activeTab === 'add_species') && !inspectedSpecies
              ? 'bg-emerald-500/18 text-[#34D399] font-semibold'
              : 'text-emerald-100/65 hover:text-white hover:bg-white/6'
          }`}
        >
          {(activeTab === 'species' || activeTab === 'add_species') && !inspectedSpecies && (
            <span className="absolute top-0.5 w-6 h-[2.5px] rounded-full bg-[#34D399] shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
          )}
          <Home className={`w-[18px] h-[18px] ${(activeTab === 'species' || activeTab === 'add_species') && !inspectedSpecies ? 'text-[#34D399]' : 'text-emerald-100/65'}`} />
          <span className="text-[10px] mt-0.5 whitespace-nowrap">
            {settings.language === 'mr' ? 'मुख्यपान' : settings.language === 'hi' ? 'मुख्य' : 'Home'}
          </span>
        </button>

        {/* Tab 2: Identify */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('identify');
            setInspectedSpecies(null);
          }}
          className={`relative min-h-[44px] py-1 px-1 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer ${
            activeTab === 'identify'
              ? 'bg-emerald-500/18 text-[#34D399] font-semibold'
              : 'text-emerald-100/65 hover:text-white hover:bg-white/6'
          }`}
        >
          {activeTab === 'identify' && (
            <span className="absolute top-0.5 w-6 h-[2.5px] rounded-full bg-[#34D399] shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
          )}
          <Compass className={`w-[18px] h-[18px] ${activeTab === 'identify' ? 'text-[#34D399]' : 'text-emerald-100/65'}`} />
          <span className="text-[10px] mt-0.5 whitespace-nowrap">
            {settings.language === 'mr' ? 'ओळखा' : settings.language === 'hi' ? 'पहचानें' : 'Identify'}
          </span>
        </button>

        {/* Tab 3: Community Chat */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('chat');
            setInspectedSpecies(null);
          }}
          className={`relative min-h-[44px] py-1 px-1 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer ${
            activeTab === 'chat'
              ? 'bg-emerald-500/18 text-[#34D399] font-semibold'
              : 'text-emerald-100/65 hover:text-white hover:bg-white/6'
          }`}
        >
          {activeTab === 'chat' && (
            <span className="absolute top-0.5 w-6 h-[2.5px] rounded-full bg-[#34D399] shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
          )}
          <MessageSquare className={`w-[18px] h-[18px] ${activeTab === 'chat' ? 'text-[#34D399]' : 'text-emerald-100/65'}`} />
          <span className="text-[10px] mt-0.5 whitespace-nowrap">
            {settings.language === 'mr' ? 'चर्चा' : settings.language === 'hi' ? 'चर्चा' : 'Chat'}
          </span>
        </button>

        {/* Tab 4: Settings */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('settings');
            setInspectedSpecies(null);
          }}
          className={`relative min-h-[44px] py-1 px-1 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-emerald-500/18 text-[#34D399] font-semibold'
              : 'text-emerald-100/65 hover:text-white hover:bg-white/6'
          }`}
        >
          {activeTab === 'settings' && (
            <span className="absolute top-0.5 w-6 h-[2.5px] rounded-full bg-[#34D399] shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
          )}
          <Settings className={`w-[18px] h-[18px] ${activeTab === 'settings' ? 'text-[#34D399]' : 'text-emerald-100/65'}`} />
          <span className="text-[10px] mt-0.5 whitespace-nowrap">
            {settings.language === 'mr' ? 'सेटिंग' : settings.language === 'hi' ? 'सेटिंग' : 'Settings'}
          </span>
        </button>
      </nav>
    </div>
  );
}
