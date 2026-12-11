import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  ArrowUpRight,
  ChevronRight,
  Compass,
  BookOpen,
  Calendar,
  Languages,
  MapPin,
  Star,
  Clock,
  Sprout,
  TreePine,
  HeartPulse,
  Leaf,
  AlertTriangle,
  Sparkles,
  Volume2,
  Square,
  Flower2,
  Loader2,
  CheckCircle2,
  Globe2,
  WifiOff,
  Download,
  Settings,
  Info,
  HelpCircle,
  FolderOpen,
  Microscope
} from 'lucide-react';
import { getSureShotIdProfile } from '../utils/sureShotIdHelper';
import { GrassSpecies, GrassPhoto, Language } from '../types';
import { PlantTypeFilterType } from './SpeciesList';
import { MedicinalSubCategory, classifyMedicinalSubCategory } from '../utils/medicinalSubGroup';
import { isPenchLocalSpecies } from '../data/grasses';
import { getCuratedPhotoForSpecies, getBotanicalPhotoPriorityScore } from '../data/speciesPhotoIndex';
import { generateBotanicalSvg } from '../utils/grassVisuals';
import { toMarathiNumerals } from '../utils/translationEngine';
import { dbService } from '../services/db';
import { CachedImg } from './CachedImg';
import { SeasonalNotificationCard } from './home/SeasonalNotificationCard';
import { LiveBloomingSpotlight } from './home/LiveBloomingSpotlight';
import { WildlifeForageFinder } from './home/WildlifeForageFinder';
import { SpeciesVisualQuizCard } from './home/SpeciesVisualQuizCard';
import { VoiceSearchButton } from './VoiceSearchButton';
import {
  speciesSearchIndex,
  SpeciesSearchHit,
  searchAppFeatures,
  detectScientificSpeciesQuery,
  findExistingSpeciesByScientificName,
  AppFeatureSearchHit,
  AppFeatureAction
} from '../services/speciesSearchIndex';
import { processNewSpeciesOnline, publishCommunitySpecies } from '../services/communitySpecies';
import { aiVoicePlayer, AiVoiceSnapshot } from '../services/aiVoicePlayer';
import { buildDetailedSpeciesVoiceScript } from '../utils/speciesVoiceScript';
import penchGrassesCover from '../assets/images/pench_grasses_cover_1795828999742.jpg';
import vanvrukshaTreesCover from '../assets/images/vanvruksha_trees_cover_1795829001428.jpg';
import vanavshadiMedicinalCover from '../assets/images/vanavshadi_medicinal_cover_1795829001793.jpg';
import forestLegumesCover from '../assets/images/forest_legumes_cover_1795829003168.jpg';
import forestWeedsCover from '../assets/images/forest_weeds_cover_1795829005510.jpg';
import wildVandaCreepersCover from '../assets/images/wild_vanda_creepers_cover_1795896155388.jpg';
import forestFungiAlgaeLichenCover from '../assets/images/forest_fungi_algae_lichen_cover_1795911947884.jpg';

interface HomeHubViewProps {
  species: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  lastViewedSpeciesId?: string | null;
  onOpenCategory: (
    category: PlantTypeFilterType,
    options?: {
      openCalendar?: boolean;
      monthId?: number | null;
      onlyFavs?: boolean;
      medicinalSub?: MedicinalSubCategory | 'all';
    }
  ) => void;
  onSelectSpecies: (species: GrassSpecies) => void;
  onOpenIdentify: (subTab?: 'toughKey' | 'regional' | 'parts' | 'glossary') => void;
  onOpenTranslator: () => void;
  onOpenSettings: () => void;
  onOpenAbout: () => void;
  onOpenOfflineDownload: () => void;
  onNewSpeciesAdded: (species: GrassSpecies) => void;
  onOpenInCategoryList: (species: GrassSpecies) => void;
}

type AutoAddState =
  | { status: 'idle' }
  | { status: 'searching'; query: string }
  | {
      status: 'added';
      species: GrassSpecies;
      sources: string[];
      syncedToCloud: boolean;
      categoryLabel: string;
    }
  | { status: 'existing'; species: GrassSpecies; queriedName: string }
  | { status: 'not_found'; query: string; reason: string }
  | { status: 'offline'; query: string };

function classifyPlantType(sp: GrassSpecies): PlantTypeFilterType {
  if (sp.plantType === 'tree') return 'tree';
  if (sp.plantType === 'medicinal') return 'medicinal';
  if (sp.plantType === 'weed') return 'weed';
  if (sp.plantType === 'climber_parasite') return 'climber_parasite';
  if (sp.plantType === 'fungi_algae_lichen') return 'fungi_algae_lichen';
  if (sp.plantType === 'legume') return 'legume';
  const fam = (sp.family || '').toLowerCase();
  if (fam.includes('fab') || fam.includes('legum')) return 'legume';
  const id = sp.id.toLowerCase();
  const sci = sp.scientificName.toLowerCase();
  const legumeTokens = [
    'stylosanthes', 'clitoria', 'alysicarpus', 'desmodium', 'vigna', 'crotalaria',
    'indigofera', 'rhynchosia', 'sesbania', 'mucuna', 'cajanus', 'teramnus', 'canavalia', 'lablab'
  ];
  if (legumeTokens.some((t) => id.includes(t) || sci.includes(t))) return 'legume';
  return 'grass';
}

function resolveBestSpeciesPhoto(
  sp: GrassSpecies | undefined,
  photosBySpecies: Map<string, GrassPhoto[]>
): string {
  if (!sp) return '';
  const curatedRaw = getCuratedPhotoForSpecies(sp.id, sp.scientificName);
  const curated =
    curatedRaw &&
    !dbService.isBadOrBrokenImageUrl(curatedRaw.photoUrl, sp.id) &&
    !dbService.isBadOrBrokenImageUrl(curatedRaw.thumbnailUrl, sp.id)
      ? curatedRaw
      : null;

  const cleanCached = photosBySpecies.get(sp.id) || [];

  const candidates: Array<{ src: string; score: number }> = cleanCached.map((p) => ({
    src: p.url || p.thumbnailUrl || '',
    score: getBotanicalPhotoPriorityScore(p)
  }));
  if (curated) {
    candidates.push({
      src: curated.photoUrl || curated.thumbnailUrl,
      score: getBotanicalPhotoPriorityScore(curated)
    });
  }
  if (sp.defaultPhotoUrl && !dbService.isBadOrBrokenImageUrl(sp.defaultPhotoUrl, sp.id)) {
    candidates.push({
      src: sp.defaultPhotoUrl,
      score: getBotanicalPhotoPriorityScore({ url: sp.defaultPhotoUrl, attribution: sp.photoAttribution })
    });
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.src || generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName);
}

export const HomeHubView: React.FC<HomeHubViewProps> = ({
  species,
  cachedPhotos,
  currentLang,
  lastViewedSpeciesId,
  onOpenCategory,
  onSelectSpecies,
  onOpenIdentify,
  onOpenTranslator,
  onOpenSettings,
  onOpenAbout,
  onOpenOfflineDownload,
  onNewSpeciesAdded,
  onOpenInCategoryList
}) => {
  const [universalQuery, setUniversalQuery] = useState('');
  const deferredUniversalQuery = useDeferredValue(universalQuery);
  const [voiceSnap, setVoiceSnap] = useState<AiVoiceSnapshot>(() => aiVoicePlayer.getSnapshot());
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine !== false
  );
  const [autoAddState, setAutoAddState] = useState<AutoAddState>({ status: 'idle' });
  const lookupSeqRef = useRef<number>(0);
  const attemptedAutoQueriesRef = useRef<Set<string>>(new Set());
  const quizSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => aiVoicePlayer.subscribe(setVoiceSnap), []);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const photosBySpecies = useMemo(() => {
    const map = new Map<string, GrassPhoto[]>();
    for (const p of cachedPhotos) {
      if (!p.speciesId || !p.url || dbService.isBadOrBrokenImageUrl(p.url, p.speciesId)) continue;
      const list = map.get(p.speciesId);
      if (list) list.push(p);
      else map.set(p.speciesId, [p]);
    }
    return map;
  }, [cachedPhotos]);

  const favorites = useMemo<string[]>(() => {
    try {
      const raw = localStorage.getItem('fav_species_ids');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }, []);

  const currentMonthNum = new Date().getMonth() + 1;

  // Category counts & iconic cover photos pulled from real verified catalog entries
  const categoryStats = useMemo(() => {
    const groups: Record<PlantTypeFilterType, GrassSpecies[]> = {
      grass: [],
      tree: [],
      medicinal: [],
      legume: [],
      weed: [],
      climber_parasite: [],
      fungi_algae_lichen: []
    };
    species.forEach((sp) => {
      groups[classifyPlantType(sp)].push(sp);
    });

    const pickCover = (preferredIds: string[], fallbackList: GrassSpecies[]) => {
      for (const pid of preferredIds) {
        const found = fallbackList.find((s) => s.id === pid);
        if (found) {
          const url = resolveBestSpeciesPhoto(found, photosBySpecies);
          if (url && !url.startsWith('data:image/svg')) return url;
        }
      }
      for (const item of fallbackList.slice(0, 8)) {
        const url = resolveBestSpeciesPhoto(item, photosBySpecies);
        if (url && !url.startsWith('data:image/svg')) return url;
      }
      return '';
    };

    return {
      grass: {
        count: groups.grass.length,
        penchCount: groups.grass.filter(isPenchLocalSpecies).length,
        photo: penchGrassesCover,
        fallbackPhoto: pickCover(['dichanthium_annulatum', 'themeda_triandra', 'chrysopogon_fulvus', 'heteropogon_contortus'], groups.grass)
      },
      tree: {
        count: groups.tree.length,
        penchCount: groups.tree.filter(isPenchLocalSpecies).length,
        photo: vanvrukshaTreesCover,
        fallbackPhoto: pickCover(['butea_monosperma', 'tectona_grandis', 'madhuca_longifolia', 'terminalia_arjuna'], groups.tree)
      },
      medicinal: {
        count: groups.medicinal.length,
        herbCount: groups.medicinal.filter((m) => classifyMedicinalSubCategory(m) === 'herb').length,
        penchCount: groups.medicinal.filter(isPenchLocalSpecies).length,
        photo: vanavshadiMedicinalCover,
        fallbackPhoto: pickCover(['tinospora_cordifolia', 'withania_somnifera', 'ocimum_tenuiflorum', 'andrographis_paniculata'], groups.medicinal)
      },
      legume: {
        count: groups.legume.length,
        penchCount: groups.legume.filter(isPenchLocalSpecies).length,
        photo: forestLegumesCover,
        fallbackPhoto: pickCover(['clitoria_ternatea', 'stylosanthes_hamata', 'crotalaria_juncea', 'desmodium_triflorum'], groups.legume)
      },
      climber_parasite: {
        count: groups.climber_parasite.length,
        penchCount: groups.climber_parasite.filter(isPenchLocalSpecies).length,
        photo: wildVandaCreepersCover,
        fallbackPhoto: pickCover(['dendrophthoe_falcata', 'vanda_tessellata', 'viscum_articulatum', 'cassytha_filiformis'], groups.climber_parasite)
      },
      fungi_algae_lichen: {
        count: groups.fungi_algae_lichen.length,
        penchCount: groups.fungi_algae_lichen.filter(isPenchLocalSpecies).length,
        photo: forestFungiAlgaeLichenCover,
        fallbackPhoto: pickCover(['termitomyces_heimii', 'parmotrema_tinctorum', 'pycnoporus_sanguineus', 'ganoderma_lucidum'], groups.fungi_algae_lichen)
      },
      weed: {
        count: groups.weed.length,
        penchCount: groups.weed.filter(isPenchLocalSpecies).length,
        photo: forestWeedsCover,
        fallbackPhoto: pickCover(['lantana_camara', 'parthenium_hysterophorus', 'chromolaena_odorata', 'eichhornia_crassipes'], groups.weed)
      }
    };
  }, [species, photosBySpecies]);

  // Warm up offline MiniSearch full-text index strictly off the initial render frame
  useEffect(() => {
    const timer = window.setTimeout(() => {
      speciesSearchIndex.syncCatalog(species);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [species]);

  // Real-time offline MiniSearch fuzzy + synonym full-text search across ALL categories
  const universalResults = useMemo<SpeciesSearchHit[]>(() => {
    const q = deferredUniversalQuery.trim();
    if (!q) return [];
    return speciesSearchIndex.search(species, q, 20);
  }, [species, deferredUniversalQuery]);

  // Real-time offline App-Wide Feature, Category, Tool, Month & Action matcher ("any word related to application")
  const appFeatureResults = useMemo<AppFeatureSearchHit[]>(() => {
    const q = deferredUniversalQuery.trim();
    if (!q) return [];
    return searchAppFeatures(q, currentLang, {
      grass: categoryStats.grass.count,
      tree: categoryStats.tree.count,
      medicinal: categoryStats.medicinal.count,
      medicinalHerbs: categoryStats.medicinal.herbCount,
      legume: categoryStats.legume.count,
      weed: categoryStats.weed.count,
      climber_parasite: categoryStats.climber_parasite.count,
      fungi_algae_lichen: categoryStats.fungi_algae_lichen.count,
      favorites: favorites.length
    });
  }, [deferredUniversalQuery, currentLang, categoryStats, favorites.length]);

  const scientificDetection = useMemo(
    () => detectScientificSpeciesQuery(deferredUniversalQuery),
    [deferredUniversalQuery]
  );

  const exactScientificMatch = useMemo(() => {
    if (!scientificDetection.isScientificBinomial) return undefined;
    return findExistingSpeciesByScientificName(species, scientificDetection.normalizedBinomial);
  }, [species, scientificDetection]);

  const getLocalizedCategoryLabel = useCallback(
    (cat: PlantTypeFilterType) => {
      if (cat === 'grass') return currentLang === 'mr' ? 'गवत' : currentLang === 'hi' ? 'घास' : 'Grass';
      if (cat === 'tree') return currentLang === 'mr' ? 'वनवृक्ष' : currentLang === 'hi' ? 'वनवृक्ष' : 'Forest Tree';
      if (cat === 'medicinal') return currentLang === 'mr' ? 'वनौषधी' : currentLang === 'hi' ? 'वनौषधि' : 'Medicinal';
      if (cat === 'legume') return currentLang === 'mr' ? 'शेंगवर्गीय' : currentLang === 'hi' ? 'फलीदार' : 'Legume';
      if (cat === 'climber_parasite') return currentLang === 'mr' ? 'वेल / बांडगुळ' : currentLang === 'hi' ? 'लता / परजीवी' : 'Climber / Vanda';
      if (cat === 'fungi_algae_lichen') return currentLang === 'mr' ? 'बुरशी / शैवाल' : currentLang === 'hi' ? 'कवक / शैवाल' : 'Fungi / Lichen';
      return currentLang === 'mr' ? 'तण' : currentLang === 'hi' ? 'खरपतवार' : 'Weed';
    },
    [currentLang]
  );

  // Automatic Verified Online Lookup & Addition (GBIF + Wikipedia + iNaturalist)
  const runVerifiedAutoAdd = useCallback(
    async (rawTarget: string, treatAsScientific: boolean) => {
      const target = rawTarget.trim();
      if (target.length < 3) return;

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setAutoAddState({ status: 'offline', query: target });
        return;
      }

      // Check local catalog before network call
      const preExisting = findExistingSpeciesByScientificName(species, target);
      if (preExisting) {
        setAutoAddState({ status: 'existing', species: preExisting, queriedName: target });
        return;
      }

      const seq = ++lookupSeqRef.current;
      setAutoAddState({ status: 'searching', query: target });

      try {
        const processed = await processNewSpeciesOnline({
          query: target,
          scientificName: treatAsScientific ? target : undefined,
          preferredCategory: 'auto'
        });

        if (seq !== lookupSeqRef.current) return;

        // Strictly require authentic botanical verification from GBIF / Wikipedia / iNaturalist
        const hasVerifiedBotanicalMatch =
          processed.verificationStatus === 'verified' ||
          (processed.verificationStatus === 'partial' &&
            processed.verificationSources.length > 0 &&
            detectScientificSpeciesQuery(processed.species.scientificName).isScientificBinomial);

        if (!hasVerifiedBotanicalMatch) {
          setAutoAddState({
            status: 'not_found',
            query: target,
            reason:
              currentLang === 'mr'
                ? `"${target}" साठी GBIF किंवा Wikipedia वर प्रमाणित वनस्पती आढळली नाही. कृपया अचूक शास्त्रीय नाव तपासा.`
                : currentLang === 'hi'
                ? `"${target}" के लिए GBIF या Wikipedia पर कोई सत्यापित वनस्पति नहीं मिली। कृपया सही वैज्ञानिक नाम जांचें।`
                : `No verified plant species matched "${target}" on GBIF or Wikipedia. Please check the scientific spelling.`
          });
          return;
        }

        // Handle botanical synonyms: if the resolved canonical scientific name already exists in catalog, open/show it instead of duplicating
        const existingResolved = findExistingSpeciesByScientificName(
          species,
          processed.species.scientificName
        );
        if (existingResolved) {
          setAutoAddState({
            status: 'existing',
            species: existingResolved,
            queriedName: target
          });
          return;
        }

        // Save verified gallery photos into local IndexedDB so the newly added species renders offline immediately
        if (processed.galleryPhotos.length > 0) {
          await Promise.all(
            processed.galleryPhotos.slice(0, 4).map((photo, idx) =>
              dbService
                .savePhoto({
                  id: `${processed.species.id}_verified_${idx}`,
                  speciesId: processed.species.id,
                  url: photo.url,
                  thumbnailUrl: photo.thumbnailUrl || photo.url,
                  attribution: photo.attribution || {
                    photographer: 'Verified Botanical Source',
                    license: 'CC BY-SA 4.0',
                    source: processed.verificationSources.join(' / ') || 'GBIF / Wikipedia'
                  },
                  addedAt: Date.now()
                })
                .catch(() => {})
            )
          );
        }

        // Publish zero-login to IndexedDB + Cloud Firestore so every user gets it in its proper category
        const { speciesId, syncedToCloud } = await publishCommunitySpecies(processed.species);
        const savedSpecies: GrassSpecies = {
          ...processed.species,
          id: speciesId
        };

        if (seq !== lookupSeqRef.current) return;

        onNewSpeciesAdded(savedSpecies);
        const assignedCat = classifyPlantType(savedSpecies);
        setAutoAddState({
          status: 'added',
          species: savedSpecies,
          sources: processed.verificationSources,
          syncedToCloud,
          categoryLabel: getLocalizedCategoryLabel(assignedCat)
        });
      } catch {
        if (seq !== lookupSeqRef.current) return;
        setAutoAddState({
          status: 'not_found',
          query: target,
          reason:
            currentLang === 'mr'
              ? 'ऑनलाइन पडताळणी सध्या उपलब्ध नाही. थोड्या वेळाने पुन्हा प्रयत्न करा.'
              : currentLang === 'hi'
              ? 'ऑनलाइन सत्यापन अभी उपलब्ध नहीं है। कृपया थोड़ी देर बाद प्रयास करें।'
              : 'Online botanical verification could not be reached right now. Please try again shortly.'
        });
      }
    },
    [species, currentLang, onNewSpeciesAdded, getLocalizedCategoryLabel]
  );

  // Automatically verify & add missing scientific species names typed in the main search bar
  useEffect(() => {
    const q = deferredUniversalQuery.trim();
    if (!q) {
      lookupSeqRef.current += 1;
      setAutoAddState({ status: 'idle' });
      return;
    }

    if (!scientificDetection.isScientificBinomial) {
      setAutoAddState((prev) => (prev.status === 'idle' ? prev : { status: 'idle' }));
      return;
    }

    const canonicalKey = scientificDetection.normalizedBinomial.toLowerCase();

    // Already present in catalog — no auto-add needed
    if (exactScientificMatch) {
      setAutoAddState((prev) =>
        prev.status === 'added' && prev.species.id === exactScientificMatch.id
          ? prev
          : { status: 'idle' }
      );
      return;
    }

    if (!isOnline) {
      setAutoAddState({ status: 'offline', query: scientificDetection.normalizedBinomial });
      return;
    }

    if (attemptedAutoQueriesRef.current.has(canonicalKey)) {
      return;
    }

    const timer = window.setTimeout(() => {
      attemptedAutoQueriesRef.current.add(canonicalKey);
      void runVerifiedAutoAdd(scientificDetection.normalizedBinomial, true);
    }, 850);

    return () => window.clearTimeout(timer);
  }, [
    deferredUniversalQuery,
    scientificDetection,
    exactScientificMatch,
    isOnline,
    runVerifiedAutoAdd
  ]);

  const handleRunAppFeatureAction = useCallback(
    (action: AppFeatureAction) => {
      setUniversalQuery('');
      setAutoAddState({ status: 'idle' });
      if (action.type === 'category') {
        onOpenCategory(action.category, {
          medicinalSub: action.medicinalSub,
          onlyFavs: action.onlyFavs,
          openCalendar: action.openCalendar,
          monthId: action.monthId
        });
      } else if (action.type === 'identify') {
        onOpenIdentify(action.subTab);
      } else if (action.type === 'translator') {
        onOpenTranslator();
      } else if (action.type === 'settings') {
        onOpenSettings();
      } else if (action.type === 'about') {
        onOpenAbout();
      } else if (action.type === 'offline_download') {
        onOpenOfflineDownload();
      } else if (action.type === 'quiz') {
        window.setTimeout(() => {
          quizSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
      }
    },
    [onOpenCategory, onOpenIdentify, onOpenTranslator, onOpenSettings, onOpenAbout, onOpenOfflineDownload]
  );

  const renderFeatureIcon = (iconKey: AppFeatureSearchHit['iconKey']) => {
    switch (iconKey) {
      case 'grass': return Sprout;
      case 'tree': return TreePine;
      case 'medicinal': return HeartPulse;
      case 'legume': return Leaf;
      case 'weed': return AlertTriangle;
      case 'climber': return Flower2;
      case 'fungi': return Sparkles;
      case 'identify': return Compass;
      case 'regional': return MapPin;
      case 'parts': return Microscope;
      case 'glossary': return BookOpen;
      case 'calendar': return Calendar;
      case 'translator': return Languages;
      case 'favorites': return Star;
      case 'quiz': return HelpCircle;
      case 'offline': return Download;
      case 'settings': return Settings;
      case 'about': return Info;
      default: return Search;
    }
  };

  // Quick Recall strip: Last viewed + Starred species
  const quickRecallItems = useMemo(() => {
    const list: GrassSpecies[] = [];
    const seen = new Set<string>();
    if (lastViewedSpeciesId) {
      const lastSp = species.find((s) => s.id === lastViewedSpeciesId);
      if (lastSp) {
        list.push(lastSp);
        seen.add(lastSp.id);
      }
    }
    for (const fid of favorites) {
      if (seen.has(fid)) continue;
      const favSp = species.find((s) => s.id === fid);
      if (favSp) {
        list.push(favSp);
        seen.add(favSp.id);
      }
      if (list.length >= 6) break;
    }
    return list;
  }, [species, lastViewedSpeciesId, favorites]);

  // Daily Rotating Species of the Day
  const featuredWonderSpecies = useMemo(() => {
    const signatureIds = [
      'butea_monosperma',
      'heteropogon_contortus',
      'tectona_grandis',
      'madhuca_longifolia',
      'dichanthium_annulatum',
      'tinospora_cordifolia',
      'clitoria_ternatea',
      'phyllanthus_emblica',
      'terminalia_arjuna'
    ];
    const pool = signatureIds
      .map((id) => species.find((s) => s.id === id))
      .filter((s): s is GrassSpecies => Boolean(s));
    if (pool.length === 0) return species[0] || null;
    const dayIdx = new Date().getDate() % pool.length;
    return pool[dayIdx];
  }, [species]);

  const featuredWonderProof = useMemo(
    () => (featuredWonderSpecies ? getSureShotIdProfile(featuredWonderSpecies, cachedPhotos) : null),
    [featuredWonderSpecies, cachedPhotos]
  );

  const isFeaturedAudioPlaying =
    Boolean(featuredWonderSpecies) &&
    voiceSnap.activeSpeciesId === featuredWonderSpecies?.id &&
    (voiceSnap.status === 'playing' || voiceSnap.status === 'connecting');

  const handleToggleFeaturedAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!featuredWonderSpecies) return;
    if (isFeaturedAudioPlaying) {
      aiVoicePlayer.stop();
      return;
    }
    aiVoicePlayer.unlockAudio();
    const vSnap = aiVoicePlayer.getSnapshot();
    const briefing = buildDetailedSpeciesVoiceScript(featuredWonderSpecies, currentLang);
    const isQuick = vSnap.briefingMode === 'quick';
    const text = isQuick ? briefing.quickScript : briefing.fullScript;
    if (text) {
      void aiVoicePlayer.speak({
        speciesId: featuredWonderSpecies.id,
        text,
        lang: currentLang,
        voiceName: vSnap.voicePersona,
        isAutoStart: false,
        isQuickMode: isQuick
      });
    }
  };

  const getCategoryLabel = (type: PlantTypeFilterType) => {
    if (currentLang === 'mr') {
      return type === 'grass'
        ? 'गवत'
        : type === 'tree'
        ? 'वनवृक्ष'
        : type === 'medicinal'
        ? 'वनौषधी'
        : type === 'legume'
        ? 'द्विदल शिंबी'
        : type === 'climber_parasite'
        ? 'रानवांदा, वेली व परजीवी'
        : type === 'fungi_algae_lichen'
        ? 'बुरशी, शैवाल व दगडफूल'
        : 'तणे';
    }
    if (currentLang === 'hi') {
      return type === 'grass'
        ? 'घास'
        : type === 'tree'
        ? 'वन वृक्ष'
        : type === 'medicinal'
        ? 'औषधीय'
        : type === 'legume'
        ? 'दलहनी'
        : type === 'climber_parasite'
        ? 'वांदा, लताएँ व परजीवी'
        : type === 'fungi_algae_lichen'
        ? 'कवक, शैवाल व लाइकेन'
        : 'खरपतवार';
    }
    return type === 'grass'
      ? 'Grass'
      : type === 'tree'
      ? 'Forest Tree'
      : type === 'medicinal'
      ? 'Medicinal'
      : type === 'legume'
      ? 'Legume'
      : type === 'climber_parasite'
      ? 'Vanda, Creepers & Parasites'
      : type === 'fungi_algae_lichen'
      ? 'Fungi, Algae & Lichens'
      : 'Weed';
  };

  const countWord = currentLang === 'mr' ? 'प्रजाती' : currentLang === 'hi' ? 'प्रजातियाँ' : 'species';
  const formatNum = (n: number) => (currentLang === 'en' ? String(n) : toMarathiNumerals(n));

  const categoryCards: Array<{
    key: PlantTypeFilterType;
    titleMr: string;
    titleHi: string;
    titleEn: string;
    subMr: string;
    subHi: string;
    subEn: string;
    count: number;
    photo: string;
    fallbackPhoto: string;
    icon: React.ComponentType<{ className?: string }>;
    featured?: boolean;
  }> = [
    {
      key: 'grass',
      titleMr: 'गवत व कुरण प्रजाती',
      titleHi: 'घास व चरागाह प्रजातियाँ',
      titleEn: 'Grasses & Meadows',
      subMr: 'चिताळ, सांबर व गव्याचे प्रमुख चारा गवत — मारवेल, बोंगडा, कुसळी',
      subHi: 'चीतल, सांभर व गौर की प्रमुख चारा घास — मारवेल, बोंगडा, कुसली',
      subEn: 'Forage for Chital, Sambar & Gaur — Marvel, Kangaroo & Speargrass',
      count: categoryStats.grass.count,
      photo: categoryStats.grass.photo,
      fallbackPhoto: categoryStats.grass.fallbackPhoto,
      icon: Sprout,
      featured: true
    },
    {
      key: 'tree',
      titleMr: 'पेंच वनवृक्ष',
      titleHi: 'पेंच वन वृक्ष',
      titleEn: 'Forest Trees',
      subMr: 'सागवान, मोह, पळस, अर्जुन · औषधी उपयोग',
      subHi: 'सागौन, महुआ, पलाश, अर्जुन · औषधीय उपयोग',
      subEn: 'Teak, Mahua, Palas, Arjuna · Medicinal Uses',
      count: categoryStats.tree.count,
      photo: categoryStats.tree.photo,
      fallbackPhoto: categoryStats.tree.fallbackPhoto,
      icon: TreePine
    },
    {
      key: 'medicinal',
      titleMr: 'वनौषधी व रोपटी',
      titleHi: 'वनौषधि व जड़ी-बूटियाँ',
      titleEn: 'Medicinal Flora & Herbs',
      subMr: `${formatNum(categoryStats.medicinal.herbCount)} रोपटी (भुईनिंब, भुईआवळी) · झुडुपे · वेली`,
      subHi: `${categoryStats.medicinal.herbCount} जड़ी-बूटियाँ (भुईनीम) · झाड़ियाँ · बेलें`,
      subEn: `${categoryStats.medicinal.herbCount} Herbs (Bhuineem) · Shrubs · Vines`,
      count: categoryStats.medicinal.count,
      photo: categoryStats.medicinal.photo,
      fallbackPhoto: categoryStats.medicinal.fallbackPhoto,
      icon: HeartPulse
    },
    {
      key: 'legume',
      titleMr: 'द्विदल शिंबी',
      titleHi: 'दलहनी पौधे',
      titleEn: 'Forest Legumes',
      subMr: 'गोकर्ण, स्टायलो व शेवरा · प्रोटीन चारा',
      subHi: 'अपराजिता, स्टाइलो · प्रोटीन चारा',
      subEn: 'Protein-rich clover, wild beans & pods',
      count: categoryStats.legume.count,
      photo: categoryStats.legume.photo,
      fallbackPhoto: categoryStats.legume.fallbackPhoto,
      icon: Leaf
    },
    {
      key: 'climber_parasite',
      titleMr: 'रानवांदा, वेली व परजीवी',
      titleHi: 'वांदा, लताएँ व परजीवी',
      titleEn: 'Vanda, Creepers & Parasites',
      subMr: 'रानवांदा, बांडगुळ, माहुळ वेल',
      subHi: 'वांदा ऑर्किड, बांदा, माहुल बेल',
      subEn: 'Wild Vanda orchids, Mistletoe & Lianas',
      count: categoryStats.climber_parasite.count,
      photo: categoryStats.climber_parasite.photo,
      fallbackPhoto: categoryStats.climber_parasite.fallbackPhoto,
      icon: Flower2
    },
    {
      key: 'fungi_algae_lichen',
      titleMr: 'बुरशी, शैवाल व दगडफूल',
      titleHi: 'कवक, शैवाल व लाइकेन',
      titleEn: 'Fungi, Algae & Lichens',
      subMr: 'वारूळ अळंबी, रेशी, शेवाळ, दगडफूल',
      subHi: 'जंगली खुंबी, शैवाल, छड़ीला',
      subEn: 'Mushrooms, Stream Algae & Bio-Lichens',
      count: categoryStats.fungi_algae_lichen.count,
      photo: categoryStats.fungi_algae_lichen.photo,
      fallbackPhoto: categoryStats.fungi_algae_lichen.fallbackPhoto,
      icon: Sparkles
    },
    {
      key: 'weed',
      titleMr: 'तणे व आक्रमक',
      titleHi: 'खरपतवार व आक्रामक',
      titleEn: 'Weeds & Invasives',
      subMr: 'घाणेरी, गाजर गवत, रानमोडी · नियंत्रण',
      subHi: 'लैंटाना, गाजर घास · नियंत्रण',
      subEn: 'Lantana, Parthenium & habitat watch',
      count: categoryStats.weed.count,
      photo: categoryStats.weed.photo,
      fallbackPhoto: categoryStats.weed.fallbackPhoto,
      icon: AlertTriangle
    }
  ];

  const fieldTools = [
    {
      id: 'id-key',
      icon: Compass,
      label: currentLang === 'mr' ? 'ओळख की' : currentLang === 'hi' ? 'पहचान की' : 'ID Key',
      onClick: () => onOpenIdentify('toughKey')
    },
    {
      id: 'calendar',
      icon: Calendar,
      label: currentLang === 'mr' ? 'दिनदर्शिका' : currentLang === 'hi' ? 'कैलेंडर' : 'Calendar',
      onClick: () => onOpenCategory('grass', { openCalendar: true, monthId: currentMonthNum })
    },
    {
      id: 'glossary',
      icon: BookOpen,
      label: currentLang === 'mr' ? 'शब्दकोश' : currentLang === 'hi' ? 'शब्दकोश' : 'Glossary',
      onClick: () => onOpenIdentify('glossary')
    },
    {
      id: 'translator',
      icon: Languages,
      label: currentLang === 'mr' ? 'अनुवादक' : currentLang === 'hi' ? 'अनुवादक' : 'Translate',
      onClick: onOpenTranslator
    },
    {
      id: 'regional',
      icon: MapPin,
      label: currentLang === 'mr' ? 'प्रदेशानुसार' : currentLang === 'hi' ? 'क्षेत्रानुसार' : 'By Region',
      onClick: () => onOpenIdentify('regional')
    }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-6 animate-in fade-in duration-200">
      {/* 1. Editorial Header + Pill Hero Search Bar + Quick-Search Chips */}
      <section className="space-y-3 pt-1">
        <div className="flex items-end justify-between gap-2 px-0.5">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-[var(--brand-primary)] truncate">
              {currentLang === 'mr'
                ? 'नागपूर पेंच व्याघ्र प्रकल्प · क्षेत्रीय वनस्पती कोश'
                : currentLang === 'hi'
                ? 'नागपुर पेंच टाइगर रिज़र्व · क्षेत्रीय वनस्पति एटलस'
                : 'Nagpur Pench Tiger Reserve · Botanical Field Guide'}
            </p>
            <h2
              data-no-dom-translate="true"
              className="font-display-atlas text-2xl sm:text-3xl font-bold text-[var(--text-primary)] leading-tight mt-0.5"
            >
              Flora and Grassland (Pench)
            </h2>
          </div>

          <div className="text-xs sm:text-sm font-semibold text-[var(--text-secondary)] tabular-nums shrink-0 text-right">
            <span className="text-[var(--brand-primary)] font-bold">{formatNum(species.length)}</span>{' '}
            <span>{countWord}</span>
          </div>
        </div>

        {/* Pill-Shaped Smart Online + Offline Hero Search Bar & Auto-Add Engine */}
        <div className="space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[var(--brand-primary)] pointer-events-none" />
            <input
              type="text"
              value={universalQuery}
              onChange={(e) => setUniversalQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && universalQuery.trim().length >= 3) {
                  const det = detectScientificSpeciesQuery(universalQuery);
                  if (det.isScientificBinomial && !findExistingSpeciesByScientificName(species, det.normalizedBinomial)) {
                    e.preventDefault();
                    attemptedAutoQueriesRef.current.add(det.normalizedBinomial.toLowerCase());
                    void runVerifiedAutoAdd(det.normalizedBinomial, true);
                  } else if (universalResults.length === 0 && appFeatureResults.length === 0 && isOnline) {
                    e.preventDefault();
                    void runVerifiedAutoAdd(universalQuery.trim(), false);
                  }
                }
              }}
              placeholder={
                currentLang === 'mr'
                  ? 'कोणतीही प्रजाती, शास्त्रीय नाव किंवा अ‍ॅप शब्द शोधा (उदा. मारवेल, Dalbergia sissoo, क्विझ)...'
                  : currentLang === 'hi'
                  ? 'प्रजाति, वैज्ञानिक नाम या ऐप शब्द खोजें (उदा. मारवेल, Dalbergia sissoo, क्विज़)...'
                  : 'Search any plant, scientific name to auto-add, or app tool (e.g. Teak, Dalbergia sissoo, Quiz)...'
              }
              className="w-full pl-11 pr-24 h-12 sm:h-13 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/80 focus:outline-none focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-primary-soft)] text-sm sm:text-base transition-all"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {universalQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setUniversalQuery('');
                    setAutoAddState({ status: 'idle' });
                  }}
                  aria-label="Clear search"
                  className="w-9 h-9 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <VoiceSearchButton
                currentLang={currentLang}
                onTranscript={(spoken) => setUniversalQuery(spoken)}
                compact
              />
            </div>
          </div>

          {/* Single Horizontal Scrollable Quick-Search Chip Row */}
          {!universalQuery.trim() && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => onOpenCategory('medicinal', { medicinalSub: 'herb' })}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full bg-[var(--brand-primary-soft)] hover:opacity-90 border border-[var(--brand-primary)]/25 text-xs font-bold text-[var(--brand-primary)] shrink-0 whitespace-nowrap transition-colors cursor-pointer"
              >
                <HeartPulse className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {currentLang === 'mr'
                    ? `औषधी रोपटी (${formatNum(categoryStats.medicinal.herbCount)})`
                    : currentLang === 'hi'
                    ? `जड़ी-बूटियाँ (${categoryStats.medicinal.herbCount})`
                    : `Medicinal Herbs (${categoryStats.medicinal.herbCount})`}
                </span>
              </button>
              {(currentLang === 'en'
                ? ['Bhuineem', 'Marvel', 'Teak', 'Vanda', 'Termitomyces', 'Giloy']
                : currentLang === 'hi'
                ? ['भुईनीम', 'मारवेल', 'सागौन', 'वांदा', 'अळंबी', 'गुळवेल']
                : ['भुईनिंब', 'मारवेल', 'सागवान', 'रानवांदा', 'वारूळ अळंबी', 'गुळवेल']
              ).map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setUniversalQuery(term)}
                  className="min-h-[34px] px-3 rounded-full bg-[var(--bg-surface-muted)] hover:bg-[var(--brand-primary-soft)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] shrink-0 whitespace-nowrap transition-colors cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live Intelligent Online + Offline Search Results & Auto-Add Panel */}
        {universalQuery.trim().length > 0 && (
          <div className="field-card rounded-2xl overflow-hidden divide-y divide-[var(--border-subtle)]">
            {/* Search Panel Header with Mode Indicator */}
            <div className="px-4 py-2.5 bg-[var(--bg-surface-muted)]/60 flex items-center justify-between gap-2 text-xs sm:text-sm text-[var(--text-primary)]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-bold truncate">
                  {currentLang === 'mr'
                    ? `स्मार्ट शोध निकाल (${formatNum(universalResults.length + appFeatureResults.length)})`
                    : currentLang === 'hi'
                    ? `स्मार्ट खोज परिणाम (${formatNum(universalResults.length + appFeatureResults.length)})`
                    : `Smart Results (${universalResults.length + appFeatureResults.length})`}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    isOnline
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {isOnline ? <Globe2 className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  <span>
                    {isOnline
                      ? currentLang === 'mr'
                        ? 'ऑफलाइन + ऑनलाइन'
                        : currentLang === 'hi'
                        ? 'ऑफ़लाइन + ऑनलाइन'
                        : 'Offline + Online'
                      : currentLang === 'mr'
                      ? 'ऑफलाइन मोड'
                      : currentLang === 'hi'
                      ? 'ऑफ़लाइन मोड'
                      : 'Offline Mode'}
                  </span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUniversalQuery('');
                  setAutoAddState({ status: 'idle' });
                }}
                className="font-bold text-[var(--brand-primary)] hover:underline cursor-pointer shrink-0"
              >
                {currentLang === 'mr' ? 'बंद करा' : currentLang === 'hi' ? 'बंद करें' : 'Close'}
              </button>
            </div>

            {/* Automatic Verified Species Lookup / Addition Banner */}
            {autoAddState.status === 'searching' && (
              <div className="px-4 py-3.5 bg-emerald-950/55 flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-[var(--brand-primary)] animate-spin shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                    {currentLang === 'mr'
                      ? `"${autoAddState.query}" ची GBIF, Wikipedia व iNaturalist वर पडताळणी सुरू आहे...`
                      : currentLang === 'hi'
                      ? `"${autoAddState.query}" का GBIF, Wikipedia व iNaturalist पर सत्यापन हो रहा है...`
                      : `Verifying "${autoAddState.query}" from GBIF, Wikipedia & iNaturalist...`}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {currentLang === 'mr'
                      ? 'प्रमाणित आढळल्यास योग्य विभागामध्ये आपोआप जोडली जाईल.'
                      : currentLang === 'hi'
                      ? 'सत्यापित होने पर सही श्रेणी में अपने आप जोड़ी जाएगी।'
                      : 'If verified, it will be automatically added to its proper category.'}
                  </p>
                </div>
              </div>
            )}

            {autoAddState.status === 'added' && (
              <div className="px-4 py-3.5 bg-emerald-950/65 space-y-2.5">
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-[var(--bg-surface-muted)] shrink-0 border border-emerald-400/40">
                    <CachedImg
                      src={autoAddState.species.defaultPhotoUrl || generateBotanicalSvg(autoAddState.species.inflorescenceLook, autoAddState.species.marathiName, autoAddState.species.scientificName)}
                      speciesId={autoAddState.species.id}
                      fallbackSrcs={[generateBotanicalSvg(autoAddState.species.inflorescenceLook, autoAddState.species.marathiName, autoAddState.species.scientificName)]}
                      alt={autoAddState.species.marathiName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {currentLang === 'mr'
                            ? `सत्यापित करून "${autoAddState.categoryLabel}" विभागात जोडले!`
                            : currentLang === 'hi'
                            ? `सत्यापित कर "${autoAddState.categoryLabel}" श्रेणी में जोड़ा गया!`
                            : `Verified & Added to ${autoAddState.categoryLabel}!`}
                        </span>
                      </span>
                    </div>
                    <p className="text-sm sm:text-base font-bold text-[var(--text-primary)] leading-snug mt-0.5">
                      {currentLang === 'en' ? autoAddState.species.englishName : autoAddState.species.marathiName}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      <span className="italic" data-no-dom-translate="true">{autoAddState.species.scientificName}</span>
                      {autoAddState.species.family && (
                        <>
                          <span className="mx-1.5 opacity-40">·</span>
                          <span>{autoAddState.species.family}</span>
                        </>
                      )}
                    </p>
                    <p className="text-[11px] text-emerald-200/80 mt-1">
                      {currentLang === 'mr'
                        ? `स्रोत: ${autoAddState.sources.join(' · ') || 'GBIF / Wikipedia'} • योग्य क्रमवारीनुसार जतन`
                        : currentLang === 'hi'
                        ? `स्रोत: ${autoAddState.sources.join(' · ') || 'GBIF / Wikipedia'} • सही क्रम में सहेजा गया`
                        : `Sources: ${autoAddState.sources.join(' · ') || 'GBIF / Wikipedia'} · Placed in proper category order`}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onSelectSpecies(autoAddState.species)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--brand-primary)] text-[#04180D] text-xs font-bold cursor-pointer hover:opacity-95"
                  >
                    <span>{currentLang === 'mr' ? 'पूर्ण माहिती पहा' : currentLang === 'hi' ? 'पूरी जानकारी देखें' : 'Open Species'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUniversalQuery('');
                      setAutoAddState({ status: 'idle' });
                      onOpenInCategoryList(autoAddState.species);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--bg-surface-muted)] text-[var(--text-primary)] border border-[var(--border-subtle)] text-xs font-bold cursor-pointer hover:bg-[var(--brand-primary-soft)]"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                    <span>
                      {currentLang === 'mr'
                        ? `${autoAddState.categoryLabel} विभागात पहा`
                        : currentLang === 'hi'
                        ? `${autoAddState.categoryLabel} श्रेणी में देखें`
                        : `View in ${autoAddState.categoryLabel}`}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {autoAddState.status === 'existing' && (
              <button
                type="button"
                onClick={() => onSelectSpecies(autoAddState.species)}
                className="w-full px-4 py-3 bg-emerald-950/45 hover:bg-emerald-950/65 flex items-center gap-3 text-left cursor-pointer transition-colors"
              >
                <CheckCircle2 className="w-5 h-5 text-[var(--brand-primary)] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-emerald-300">
                    {currentLang === 'mr'
                      ? `"${autoAddState.queriedName}" अ‍ॅपमध्ये आधीच उपलब्ध आहे`
                      : currentLang === 'hi'
                      ? `"${autoAddState.queriedName}" ऐप में पहले से उपलब्ध है`
                      : `"${autoAddState.queriedName}" is already in the app catalog`}
                  </p>
                  <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                    {currentLang === 'en' ? autoAddState.species.englishName : autoAddState.species.marathiName}{' '}
                    <span className="italic font-normal text-xs text-[var(--text-secondary)]">
                      ({autoAddState.species.scientificName})
                    </span>
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
              </button>
            )}

            {autoAddState.status === 'not_found' && (
              <div className="px-4 py-3 bg-amber-950/35 text-xs text-amber-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{autoAddState.reason}</span>
              </div>
            )}

            {autoAddState.status === 'offline' && (
              <div className="px-4 py-3 bg-amber-950/35 text-xs text-amber-200 flex items-start gap-2.5">
                <WifiOff className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  {currentLang === 'mr'
                    ? `"${autoAddState.query}" सध्या ऑफलाइन संग्रहात नाही. इंटरनेट सुरू होताच हे शास्त्रीय नाव शोधल्यावर आपोआप प्रमाणित होऊन जोडले जाईल.`
                    : currentLang === 'hi'
                    ? `"${autoAddState.query}" ऑफ़लाइन संग्रह में नहीं है। इंटरनेट चालू होने पर यह वैज्ञानिक नाम अपने आप सत्यापित होकर जुड़ जाएगा।`
                    : `"${autoAddState.query}" is not in the offline catalog yet. Reconnect to the internet to auto-verify & add it from GBIF/Wikipedia.`}
                </span>
              </div>
            )}

            {/* 1. Matching App Tools, Categories, Seasons & Shortcuts (100% Offline) */}
            {appFeatureResults.length > 0 && (
              <div className="divide-y divide-[var(--border-subtle)]/70">
                <div className="px-4 py-1.5 bg-[var(--bg-surface-muted)]/35 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  {currentLang === 'mr'
                    ? 'अ‍ॅप विभाग व साधने'
                    : currentLang === 'hi'
                    ? 'ऐप श्रेणियाँ व उपकरण'
                    : 'App Categories, Tools & Guides'}
                </div>
                {appFeatureResults.map((feat) => {
                  const Icon = renderFeatureIcon(feat.iconKey);
                  return (
                    <button
                      key={feat.id}
                      type="button"
                      onClick={() => handleRunAppFeatureAction(feat.action)}
                      className="w-full px-3.5 py-2.5 flex items-center gap-3 hover:bg-[var(--bg-surface-muted)]/60 transition-colors text-left cursor-pointer"
                    >
                      <span className="w-10 h-10 rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] border border-[var(--brand-primary)]/25 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                            {feat.title}
                          </p>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--bg-surface-muted)] text-[var(--brand-primary)] shrink-0">
                            {feat.badge}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
                          {feat.subtitle}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* 2. Matching Species Catalog Results */}
            {universalResults.length === 0 && appFeatureResults.length === 0 && autoAddState.status === 'idle' ? (
              <div className="px-4 py-5 text-center space-y-2.5">
                <p className="text-sm text-[var(--text-secondary)]">
                  {currentLang === 'mr'
                    ? `"${universalQuery}" साठी ऑफलाइन संग्रहात थेट नोंद सापडली नाही.`
                    : currentLang === 'hi'
                    ? `"${universalQuery}" के लिए ऑफ़लाइन संग्रह में सीधी प्रविष्टि नहीं मिली।`
                    : `No offline catalog entry matched "${universalQuery}".`}
                </p>
                {isOnline ? (
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => void runVerifiedAutoAdd(universalQuery.trim(), scientificDetection.isScientificBinomial)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--brand-primary)] text-[#04180D] text-xs sm:text-sm font-bold cursor-pointer hover:opacity-95 transition-opacity"
                    >
                      <Globe2 className="w-4 h-4" />
                      <span>
                        {currentLang === 'mr'
                          ? 'GBIF / Wikipedia वरून ऑनलाइन शोधा व आपोआप जोडा'
                          : currentLang === 'hi'
                          ? 'GBIF / Wikipedia से ऑनलाइन खोजें व जोड़ें'
                          : 'Verify Online & Auto-Add from GBIF / Wikipedia'}
                      </span>
                    </button>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {currentLang === 'mr'
                        ? 'टिप: नवीन वनस्पतीचे अचूक शास्त्रीय नाव (उदा. Dalbergia sissoo) टाइप केल्यास ती आपोआप योग्य विभागात जोडली जाते.'
                        : currentLang === 'hi'
                        ? 'टिप: किसी भी पौधे का वैज्ञानिक नाम (उदा. Dalbergia sissoo) लिखने पर वह अपने आप सही श्रेणी में जुड़ जाता है।'
                        : 'Tip: Typing any valid scientific name (e.g. Dalbergia sissoo) automatically verifies & adds it to its proper category.'}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-amber-300">
                    {currentLang === 'mr'
                      ? 'ऑफलाइन मोड सुरू आहे — सर्व जतन केलेल्या प्रजाती व साधनांमध्ये शोध पूर्ण झाला.'
                      : currentLang === 'hi'
                      ? 'ऑफ़लाइन मोड सक्रिय है — सभी सहेजी गई प्रजातियों व उपकरणों में खोज पूरी हुई।'
                      : 'Offline mode active — searched all built-in species, synonyms, and app tools.'}
                  </p>
                )}
              </div>
            ) : universalResults.length > 0 ? (
              <div className="divide-y divide-[var(--border-subtle)]/70">
                {appFeatureResults.length > 0 && (
                  <div className="px-4 py-1.5 bg-[var(--bg-surface-muted)]/35 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    {currentLang === 'mr'
                      ? `वनस्पती प्रजाती (${formatNum(universalResults.length)})`
                      : currentLang === 'hi'
                      ? `वनस्पति प्रजातियाँ (${formatNum(universalResults.length)})`
                      : `Species Matches (${universalResults.length})`}
                  </div>
                )}
                {universalResults.map(({ species: sp, matchedFields }) => {
                  const cat = classifyPlantType(sp);
                  const thumb = resolveBestSpeciesPhoto(sp, photosBySpecies);
                  const isPench = isPenchLocalSpecies(sp);
                  const matchHint =
                    matchedFields.includes('medicinalInfo') &&
                    !matchedFields.includes('marathiName') &&
                    !matchedFields.includes('englishName') &&
                    !matchedFields.includes('scientificName')
                      ? currentLang === 'mr'
                        ? 'औषधी उपयोग'
                        : currentLang === 'hi'
                        ? 'औषधीय उपयोग'
                        : 'Medicinal use'
                      : matchedFields.includes('habitatAndRegion') &&
                        !matchedFields.includes('marathiName') &&
                        !matchedFields.includes('englishName') &&
                        !matchedFields.includes('scientificName')
                      ? currentLang === 'mr'
                        ? 'अधिवास / परिसर'
                        : currentLang === 'hi'
                        ? 'आवास / क्षेत्र'
                        : 'Habitat'
                      : matchedFields.includes('taxonomy') &&
                        !matchedFields.includes('marathiName') &&
                        !matchedFields.includes('englishName') &&
                        !matchedFields.includes('scientificName')
                      ? currentLang === 'mr'
                        ? 'कुळ / वर्गीकरण'
                        : currentLang === 'hi'
                        ? 'कुल / वर्गीकरण'
                        : 'Family'
                      : matchedFields.includes('fieldTraits') &&
                        !matchedFields.includes('marathiName') &&
                        !matchedFields.includes('englishName') &&
                        !matchedFields.includes('scientificName')
                      ? currentLang === 'mr'
                        ? 'ओळख लक्षण'
                        : currentLang === 'hi'
                        ? 'पहचान लक्षण'
                        : 'Field trait'
                      : '';

                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => onSelectSpecies(sp)}
                      className="w-full px-3.5 py-2.5 flex items-center gap-3 hover:bg-[var(--bg-surface-muted)]/60 transition-colors text-left cursor-pointer min-h-[60px]"
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-[var(--bg-surface-muted)] shrink-0 border border-[var(--border-subtle)]">
                        <CachedImg
                          src={thumb}
                          speciesId={sp.id}
                          fallbackSrcs={[generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName)]}
                          alt={sp.marathiName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm sm:text-base font-bold text-[var(--text-primary)] leading-snug break-words whitespace-normal">
                          {currentLang === 'en' ? sp.englishName : sp.marathiName}
                        </p>
                        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-snug break-words whitespace-normal mt-0.5">
                          <span className="italic" data-no-dom-translate="true">{sp.scientificName}</span>
                          <span className="mx-1.5 opacity-40" aria-hidden="true">·</span>
                          <span className="text-[var(--brand-primary)] font-semibold">{getCategoryLabel(cat)}</span>
                          {isPench && (
                            <>
                              <span className="mx-1.5 opacity-40" aria-hidden="true">·</span>
                              <span>{currentLang === 'mr' ? 'पेंच' : 'Pench'}</span>
                            </>
                          )}
                          {matchHint && (
                            <>
                              <span className="mx-1.5 opacity-40" aria-hidden="true">·</span>
                              <span className="text-[var(--brand-accent)] font-semibold">{matchHint}</span>
                            </>
                          )}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        )}
      </section>

      {/* 2. Species of the Day Bento Card (96x96 photo + Prominent Play Audio Pill + Local/Scientific Name + 2-Line Description) */}
      {universalQuery.trim().length === 0 && featuredWonderSpecies && featuredWonderProof && (
        <div
          role="button"
          tabIndex={0}
          onClick={() => onSelectSpecies(featuredWonderSpecies)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectSpecies(featuredWonderSpecies);
            }
          }}
          className="field-card field-card-hover rounded-[22px] p-3.5 sm:p-4 cursor-pointer group"
        >
          <div className="flex flex-col sm:flex-row sm:items-stretch gap-3.5">
            {/* Rectangular 16:10 Mobile Photo Banner & Full-Height Desktop Thumbnail */}
            <div className="w-full aspect-[16/10] sm:w-36 sm:aspect-auto sm:min-h-[118px] sm:self-stretch rounded-2xl overflow-hidden bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] shrink-0 relative">
              <CachedImg
                src={featuredWonderProof.partPhotoUrl || resolveBestSpeciesPhoto(featuredWonderSpecies, photosBySpecies)}
                speciesId={featuredWonderSpecies.id}
                fallbackSrcs={[resolveBestSpeciesPhoto(featuredWonderSpecies, photosBySpecies)]}
                alt={featuredWonderSpecies.marathiName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--brand-accent)] inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {currentLang === 'mr'
                      ? 'आजची विशेष वनस्पती नोंद'
                      : currentLang === 'hi'
                      ? 'आज की विशेष वनस्पति नोंद'
                      : 'Species of the Day'}
                  </span>
                </span>

                {/* Prominent Play Audio Pill Button */}
                <button
                  type="button"
                  onClick={handleToggleFeaturedAudio}
                  className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-bold transition-all cursor-pointer shrink-0 active:scale-95 ${
                    isFeaturedAudioPlaying
                      ? 'bg-[var(--brand-accent)] text-white dark:text-[#1A1202]'
                      : 'bg-[var(--brand-primary)] text-white dark:text-[#071A10] hover:opacity-95'
                  }`}
                >
                  {isFeaturedAudioPlaying ? (
                    <Square className="w-3 h-3 fill-current shrink-0" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>
                    {isFeaturedAudioPlaying
                      ? currentLang === 'mr'
                        ? 'थांबवा'
                        : currentLang === 'hi'
                        ? 'रोकें'
                        : 'Stop'
                      : currentLang === 'mr'
                      ? 'ऐका'
                      : currentLang === 'hi'
                      ? 'सुनें'
                      : 'Listen'}
                  </span>
                </button>
              </div>

              <div>
                <h3 className="font-display-atlas text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug break-words whitespace-normal group-hover:text-[var(--brand-primary)] transition-colors">
                  {currentLang === 'en' ? featuredWonderSpecies.englishName : featuredWonderSpecies.marathiName}
                </h3>
                <p className="text-xs sm:text-sm italic text-[var(--text-secondary)] truncate" data-no-dom-translate="true">
                  {featuredWonderSpecies.scientificName}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                {currentLang === 'mr'
                  ? featuredWonderProof.sureShotMr
                  : currentLang === 'hi'
                  ? featuredWonderProof.sureShotHi
                  : featuredWonderProof.sureShotEn}
              </p>
            </div>

            <ArrowUpRight className="w-5 h-5 text-[var(--text-secondary)] group-hover:text-[var(--brand-primary)] shrink-0 hidden sm:block transition-colors" />
          </div>
        </div>
      )}

      {/* 3. Category Bento Grid (पेंच वनस्पती विभाग) — Responsive 1-col small / 2-col / 3-col */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2 px-0.5">
          <h3 className="font-display-atlas text-base sm:text-lg font-bold text-[var(--text-primary)]">
            {currentLang === 'mr'
              ? 'पेंच वनस्पती विभाग'
              : currentLang === 'hi'
              ? 'पेंच वनस्पति विभाग'
              : 'Explore Pench Flora'}
          </h3>
          <span className="text-xs text-[var(--text-secondary)] truncate">
            {currentLang === 'mr'
              ? 'पेंच वन्यजीव प्रजाती प्रथम'
              : currentLang === 'hi'
              ? 'पेंच वन्यजीव प्रजातियाँ प्रथम'
              : 'Pench wildlife flora first'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5" data-photo-overlay="true">
          {categoryCards.map((cat) => {
            const Icon = cat.icon;
            const title =
              currentLang === 'mr' ? cat.titleMr : currentLang === 'hi' ? cat.titleHi : cat.titleEn;
            const subtitle =
              currentLang === 'mr' ? cat.subMr : currentLang === 'hi' ? cat.subHi : cat.subEn;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => onOpenCategory(cat.key)}
                className={`relative h-40 sm:h-48 rounded-[20px] overflow-hidden text-left group cursor-pointer touch-manipulation select-none bg-[#10281B] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-all duration-200 active:scale-[0.99] ${
                  cat.featured ? 'sm:col-span-2 lg:col-span-2' : ''
                }`}
              >
                {cat.photo && (
                  <CachedImg
                    src={cat.photo}
                    fallbackSrcs={cat.fallbackPhoto ? [cat.fallbackPhoto] : []}
                    alt={title}
                    referrerPolicy="no-referrer"
                    className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/32 to-black/10" />

                <div className="pointer-events-none relative h-full p-3.5 sm:p-4 flex flex-col justify-between">
                  {/* Top-Right Species Count Pill */}
                  <div className="flex items-center justify-end">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#061810]/88 px-2.5 py-1 rounded-full border border-white/20 tabular-nums">
                      <Icon className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span>
                        {formatNum(cat.count)} {countWord}
                      </span>
                    </span>
                  </div>

                  {/* Bottom White Title & Subtitle */}
                  <div>
                    <h4 className="font-display-atlas text-lg sm:text-xl font-bold text-white leading-snug drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                      {title}
                    </h4>
                    <p className="text-xs sm:text-sm text-white/90 line-clamp-1 mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]">
                      {subtitle}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. Wildlife-to-Plant Reverse Finder ("Who Eats This?") */}
      {universalQuery.trim().length === 0 && (
        <WildlifeForageFinder
          species={species}
          cachedPhotos={cachedPhotos}
          currentLang={currentLang}
          onSelectSpecies={onSelectSpecies}
        />
      )}

      {/* 6. Live Blooming Now in Pench Spotlight */}
      {universalQuery.trim().length === 0 && (
        <LiveBloomingSpotlight
          species={species}
          cachedPhotos={cachedPhotos}
          currentLang={currentLang}
          onSelectSpecies={onSelectSpecies}
        />
      )}

      {/* 7. 3-Month Seasonal Forecast */}
      {universalQuery.trim().length === 0 && (
        <SeasonalNotificationCard
          species={species}
          cachedPhotos={cachedPhotos}
          currentLang={currentLang}
          onSelectSpecies={onSelectSpecies}
          onOpenCalendarMonth={(cat, monthId) => onOpenCategory(cat, { openCalendar: true, monthId })}
        />
      )}

      {/* 8. Quick Recall Strip (Recent & Favorites) */}
      {quickRecallItems.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h3 className="font-display-atlas text-base sm:text-lg font-bold text-[var(--text-primary)]">
              {currentLang === 'mr'
                ? 'जलद संदर्भ व आवडत्या प्रजाती'
                : currentLang === 'hi'
                ? 'त्वरित संदर्भ व पसंदीदा'
                : 'Recent & Favorites'}
            </h3>
            {favorites.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenCategory('grass', { onlyFavs: true })}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--brand-accent)] bg-[var(--brand-accent-soft)] px-3 py-1.5 rounded-full cursor-pointer shrink-0 transition-opacity hover:opacity-90"
              >
                <Star className="w-3.5 h-3.5 fill-current shrink-0" />
                <span>
                  {currentLang === 'mr'
                    ? `सर्व आवडत्या (${formatNum(favorites.length)})`
                    : currentLang === 'hi'
                    ? `सभी पसंदीदा (${formatNum(favorites.length)})`
                    : `All Bookmarks (${favorites.length})`}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {quickRecallItems.map((sp) => {
              const isLast = sp.id === lastViewedSpeciesId;
              const isFav = favorites.includes(sp.id);
              const photo = resolveBestSpeciesPhoto(sp, photosBySpecies);
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => onSelectSpecies(sp)}
                  className="shrink-0 w-56 sm:w-64 field-card field-card-hover rounded-2xl p-2.5 flex items-center gap-3 text-left cursor-pointer group"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-[var(--bg-surface-muted)] shrink-0 border border-[var(--border-subtle)]">
                    <CachedImg
                      src={photo}
                      fallbackSrcs={[generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName)]}
                      alt={sp.marathiName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)] leading-snug truncate">
                        {currentLang === 'en' ? sp.englishName : sp.marathiName}
                      </p>
                      {isFav ? (
                        <Star className="w-3.5 h-3.5 fill-[var(--brand-accent)] text-[var(--brand-accent)] shrink-0" />
                      ) : isLast ? (
                        <Clock className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0" />
                      ) : null}
                    </div>
                    <p
                      className="text-xs text-[var(--text-secondary)] italic truncate mt-0.5"
                      data-no-dom-translate="true"
                    >
                      {sp.scientificName}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 8. Interactive Visual Mini-Quiz Widget (Identify this Pench species) */}
      {universalQuery.trim().length === 0 && (
        <div ref={quizSectionRef}>
          <SpeciesVisualQuizCard
            species={species}
            cachedPhotos={cachedPhotos}
            currentLang={currentLang}
            onSelectSpecies={onSelectSpecies}
          />
        </div>
      )}

      {/* 9. Compact Field Tools Strip */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2 px-0.5">
          <h3 className="font-display-atlas text-base sm:text-lg font-bold text-[var(--text-primary)]">
            {currentLang === 'mr'
              ? 'क्षेत्रीय साधने'
              : currentLang === 'hi'
              ? 'क्षेत्रीय उपकरण'
              : 'Field Tools'}
          </h3>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
          {fieldTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={tool.onClick}
                className="field-card field-card-hover rounded-2xl px-2 py-3 flex flex-col items-center justify-center gap-2 text-center min-h-[78px] active:scale-[0.97] cursor-pointer group"
              >
                <span className="w-9 h-9 rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] flex items-center justify-center transition-colors">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-xs font-bold text-[var(--text-primary)] leading-tight whitespace-nowrap">
                  {tool.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
