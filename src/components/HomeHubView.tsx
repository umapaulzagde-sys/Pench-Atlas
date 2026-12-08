import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  ArrowUpRight,
  ChevronRight,
  Compass,
  BookOpen,
  Calendar,
  PlusCircle,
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
  Flower2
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
import { speciesSearchIndex, SpeciesSearchHit } from '../services/speciesSearchIndex';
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
  onOpenAddSpecies: () => void;
  onOpenTranslator: () => void;
}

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

function resolveBestSpeciesPhoto(sp: GrassSpecies | undefined, cachedPhotos: GrassPhoto[]): string {
  if (!sp) return '';
  const curatedRaw = getCuratedPhotoForSpecies(sp.id, sp.scientificName);
  const curated =
    curatedRaw &&
    !dbService.isBadOrBrokenImageUrl(curatedRaw.photoUrl, sp.id) &&
    !dbService.isBadOrBrokenImageUrl(curatedRaw.thumbnailUrl, sp.id)
      ? curatedRaw
      : null;

  const cleanCached = cachedPhotos.filter(
    (p) =>
      p.speciesId === sp.id &&
      p.url &&
      !dbService.isBadOrBrokenImageUrl(p.url, sp.id)
  );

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
  onOpenAddSpecies,
  onOpenTranslator
}) => {
  const [universalQuery, setUniversalQuery] = useState('');
  const [voiceSnap, setVoiceSnap] = useState<AiVoiceSnapshot>(() => aiVoicePlayer.getSnapshot());

  useEffect(() => aiVoicePlayer.subscribe(setVoiceSnap), []);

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
          const url = resolveBestSpeciesPhoto(found, cachedPhotos);
          if (url && !url.startsWith('data:image/svg')) return url;
        }
      }
      for (const item of fallbackList.slice(0, 8)) {
        const url = resolveBestSpeciesPhoto(item, cachedPhotos);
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
  }, [species, cachedPhotos]);

  // Warm up offline MiniSearch full-text index once catalog loads
  useMemo(() => {
    speciesSearchIndex.syncCatalog(species);
  }, [species]);

  // Real-time offline MiniSearch fuzzy full-text search across ALL categories
  const universalResults = useMemo<SpeciesSearchHit[]>(() => {
    const q = universalQuery.trim();
    if (!q) return [];
    return speciesSearchIndex.search(species, q, 16);
  }, [species, universalQuery]);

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
      id: 'add',
      icon: PlusCircle,
      label: currentLang === 'mr' ? 'प्रजाती जोडा' : currentLang === 'hi' ? 'प्रजाति जोड़ें' : 'Add Plant',
      onClick: onOpenAddSpecies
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

        {/* Pill-Shaped Hero Search Bar with Integrated Voice Search */}
        <div className="space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[var(--brand-primary)] pointer-events-none" />
            <input
              type="text"
              value={universalQuery}
              onChange={(e) => setUniversalQuery(e.target.value)}
              placeholder={
                currentLang === 'mr'
                  ? 'शोधा किंवा बोला — मारवेल, सागवान, गुळवेल, अळंबी...'
                  : currentLang === 'hi'
                  ? 'खोजें या बोलें — मारवेल, सागौन, गिलोय, Dichanthium...'
                  : 'Search or speak — Marvel, Teak, Vanda, Lantana...'
              }
              className="w-full pl-11 pr-24 h-12 sm:h-13 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/80 focus:outline-none focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-primary-soft)] text-sm sm:text-base transition-all"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {universalQuery && (
                <button
                  type="button"
                  onClick={() => setUniversalQuery('')}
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

        {/* Live Universal Search Results Dropdown */}
        {universalQuery.trim().length > 0 && (
          <div className="field-card rounded-2xl overflow-hidden divide-y divide-[var(--border-subtle)]">
            <div className="px-4 py-2.5 bg-[var(--bg-surface-muted)]/60 flex items-center justify-between text-xs sm:text-sm text-[var(--text-primary)]">
              <span className="font-bold">
                {currentLang === 'mr'
                  ? `शोध निकाल (${formatNum(universalResults.length)})`
                  : currentLang === 'hi'
                  ? `खोज परिणाम (${formatNum(universalResults.length)})`
                  : `Matches (${universalResults.length})`}
              </span>
              <button
                type="button"
                onClick={() => setUniversalQuery('')}
                className="font-bold text-[var(--brand-primary)] hover:underline cursor-pointer"
              >
                {currentLang === 'mr' ? 'बंद करा' : 'Close'}
              </button>
            </div>

            {universalResults.length === 0 ? (
              <div className="px-4 py-5 text-center space-y-2">
                <p className="text-sm text-[var(--text-secondary)]">
                  {currentLang === 'mr'
                    ? `"${universalQuery}" साठी कोणतीही प्रजाती सापडली नाही.`
                    : `No species matched "${universalQuery}".`}
                </p>
                <button
                  type="button"
                  onClick={onOpenAddSpecies}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--brand-primary)] hover:underline cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{currentLang === 'mr' ? 'ही नवीन प्रजाती जोडा' : 'Add this new species'}</span>
                </button>
              </div>
            ) : (
              universalResults.map(({ species: sp, matchedFields }) => {
                const cat = classifyPlantType(sp);
                const thumb = resolveBestSpeciesPhoto(sp, cachedPhotos);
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
              })
            )}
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
          <div className="flex items-start gap-3.5">
            {/* 96x96px Rounded Photo */}
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] shrink-0 relative">
              <CachedImg
                src={featuredWonderProof.partPhotoUrl || resolveBestSpeciesPhoto(featuredWonderSpecies, cachedPhotos)}
                speciesId={featuredWonderSpecies.id}
                fallbackSrcs={[resolveBestSpeciesPhoto(featuredWonderSpecies, cachedPhotos)]}
                alt={featuredWonderSpecies.marathiName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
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

      {/* 3. Interactive Visual Mini-Quiz Widget */}
      {universalQuery.trim().length === 0 && (
        <SpeciesVisualQuizCard
          species={species}
          cachedPhotos={cachedPhotos}
          currentLang={currentLang}
          onSelectSpecies={onSelectSpecies}
        />
      )}

      {/* 4. Category Bento Grid (पेंच वनस्पती विभाग) — Responsive 1-col small / 2-col / 3-col */}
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
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-black/55 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20 tabular-nums">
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
              const photo = resolveBestSpeciesPhoto(sp, cachedPhotos);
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

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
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
