import React, { useMemo, useState } from 'react';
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
  Mail,
  Sparkles,
  Volume2,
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
import { VoiceSearchButton } from './VoiceSearchButton';
import { speciesSearchIndex, SpeciesSearchHit } from '../services/speciesSearchIndex';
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

  // Daily Rotating Pench Forest Wonder Feature (works 100% offline & opens full Online Encyclopedia on tap)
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

  const fieldTools = [
    {
      id: 'id-key',
      icon: Compass,
      accent: 'text-emerald-300',
      label: currentLang === 'mr' ? 'ओळख की' : currentLang === 'hi' ? 'पहचान की' : 'ID Key',
      onClick: () => onOpenIdentify('toughKey')
    },
    {
      id: 'calendar',
      icon: Calendar,
      accent: 'text-teal-300',
      label: currentLang === 'mr' ? 'दिनदर्शिका' : currentLang === 'hi' ? 'कैलेंडर' : 'Calendar',
      onClick: () => onOpenCategory('grass', { openCalendar: true, monthId: currentMonthNum })
    },
    {
      id: 'glossary',
      icon: BookOpen,
      accent: 'text-lime-300',
      label: currentLang === 'mr' ? 'शब्दकोश' : currentLang === 'hi' ? 'शब्दकोश' : 'Glossary',
      onClick: () => onOpenIdentify('glossary')
    },
    {
      id: 'add',
      icon: PlusCircle,
      accent: 'text-emerald-300',
      label: currentLang === 'mr' ? 'प्रजाती जोडा' : currentLang === 'hi' ? 'प्रजाति जोड़ें' : 'Add Plant',
      onClick: onOpenAddSpecies
    },
    {
      id: 'translator',
      icon: Languages,
      accent: 'text-sky-300',
      label: currentLang === 'mr' ? 'अनुवादक' : currentLang === 'hi' ? 'अनुवादक' : 'Translate',
      onClick: onOpenTranslator
    },
    {
      id: 'regional',
      icon: MapPin,
      accent: 'text-teal-300',
      label: currentLang === 'mr' ? 'प्रदेशानुसार' : currentLang === 'hi' ? 'क्षेत्रानुसार' : 'By Region',
      onClick: () => onOpenIdentify('regional')
    }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-5 pb-6 animate-in fade-in duration-200">
      {/* 1. Frameless Open Hero + Sleek Crystal Search (Lets Pench Meadow Photography Breathe!) */}
      <section className="space-y-2.5 pt-0.5">
        <div className="flex items-end justify-between gap-2 px-0.5">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-medium text-emerald-300/95 tracking-wide truncate">
              {currentLang === 'mr'
                ? 'नागपूर पेंच व्याघ्र प्रकल्प · क्षेत्रीय वनस्पती कोश'
                : currentLang === 'hi'
                ? 'नागपुर पेंच टाइगर रिज़र्व · क्षेत्रीय वनस्पति एटलस'
                : 'Nagpur Pench Tiger Reserve · Botanical Field Guide'}
            </p>
            <h2
              data-no-dom-translate="true"
              className="font-display-atlas text-xl sm:text-2xl font-bold text-white leading-tight mt-0.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
            >
              Flora and Grassland (Pench)
            </h2>
          </div>

          <div className="text-xs sm:text-sm font-medium text-white/90 tabular-nums shrink-0 text-right leading-tight">
            <span className="text-emerald-300 font-bold">{formatNum(species.length)}</span>{' '}
            <span className="text-white/75">{countWord}</span>
          </div>
        </div>

        {/* Sleek Translucent Command + Voice Search Bar */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-300/90 pointer-events-none" />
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
              className="w-full pl-10 pr-20 h-11 sm:h-12 rounded-2xl glass-canopy-input text-white placeholder:text-emerald-100/65 focus:outline-none focus:ring-2 focus:ring-emerald-400/45 text-sm sm:text-base transition-all"
            />
            <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
              {universalQuery && (
                <button
                  type="button"
                  onClick={() => setUniversalQuery('')}
                  aria-label="Clear search"
                  className="min-w-[36px] min-h-[36px] rounded-xl text-emerald-100/80 hover:text-white hover:bg-white/12 flex items-center justify-center transition-colors cursor-pointer"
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

          {/* Fast 1-Tap Field Search & Herbs Shortcuts (shown when query is empty) */}
          {!universalQuery.trim() && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => onOpenCategory('medicinal', { medicinalSub: 'herb' })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-500/22 hover:bg-teal-500/35 border border-teal-300/40 text-[11px] font-bold text-teal-100 hover:text-white shrink-0 whitespace-nowrap transition-colors cursor-pointer"
              >
                <HeartPulse className="w-3 h-3 text-teal-300 shrink-0" />
                <span>
                  {currentLang === 'mr'
                    ? `औषधी रोपटी (${formatNum(categoryStats.medicinal.herbCount)} · भुईनिंब इ.)`
                    : currentLang === 'hi'
                    ? `औषधीय जड़ी-बूटियाँ (${categoryStats.medicinal.herbCount} · भुईनीम)`
                    : `Medicinal Herbs (${categoryStats.medicinal.herbCount} · Bhuineem)`}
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
                  className="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.16] border border-white/12 text-[11px] font-semibold text-emerald-100/90 hover:text-white shrink-0 whitespace-nowrap transition-colors cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live Universal Search Results Dropdown */}
        {universalQuery.trim().length > 0 && (
          <div className="bg-[#071D12]/95 backdrop-blur-xl rounded-2xl border border-white/15 shadow-2xl overflow-hidden divide-y divide-white/10">
            <div className="px-4 py-2.5 bg-black/25 flex items-center justify-between text-xs sm:text-sm text-emerald-100">
              <span className="font-semibold">
                {currentLang === 'mr'
                  ? `शोध निकाल (${formatNum(universalResults.length)})`
                  : currentLang === 'hi'
                  ? `खोज परिणाम (${formatNum(universalResults.length)})`
                  : `Matches (${universalResults.length})`}
              </span>
              <button
                type="button"
                onClick={() => setUniversalQuery('')}
                className="font-semibold text-emerald-300 hover:underline cursor-pointer"
              >
                {currentLang === 'mr' ? 'बंद करा' : 'Close'}
              </button>
            </div>

            {universalResults.length === 0 ? (
              <div className="px-4 py-4 text-center space-y-2">
                <p className="text-sm text-emerald-50">
                  {currentLang === 'mr'
                    ? `"${universalQuery}" साठी कोणतीही प्रजाती सापडली नाही.`
                    : `No species matched "${universalQuery}".`}
                </p>
                <button
                  type="button"
                  onClick={onOpenAddSpecies}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 hover:underline cursor-pointer"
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
                    className="w-full px-3.5 py-2.5 flex items-center gap-3 hover:bg-white/10 transition-colors text-left cursor-pointer min-h-[58px]"
                  >
                    <div className="w-11 h-11 rounded-xl overflow-hidden bg-black/30 shrink-0 border border-white/15">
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
                      <p className="text-sm sm:text-base font-bold text-white leading-snug break-words whitespace-normal">
                        {currentLang === 'en' ? sp.englishName : sp.marathiName}
                      </p>
                      <p className="text-xs sm:text-sm text-emerald-100/80 leading-snug break-words whitespace-normal mt-0.5">
                        <span className="italic" data-no-dom-translate="true">{sp.scientificName}</span>
                        <span className="mx-1.5 text-white/30" aria-hidden="true">·</span>
                        <span className="text-emerald-300 font-medium">{getCategoryLabel(cat)}</span>
                        {isPench && (
                          <>
                            <span className="mx-1.5 text-white/30" aria-hidden="true">·</span>
                            <span className="text-white/85">
                              {currentLang === 'mr' ? 'पेंच' : 'Pench'}
                            </span>
                          </>
                        )}
                        {matchHint && (
                          <>
                            <span className="mx-1.5 text-white/30" aria-hidden="true">·</span>
                            <span className="text-amber-200/90">{matchHint}</span>
                          </>
                        )}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-emerald-200/70 shrink-0" />
                  </button>
                );
              })
            )}
          </div>
        )}

        {/* Above-the-Fold Daily Forest Wonder & Living Encyclopedia Banner */}
        {universalQuery.trim().length === 0 && featuredWonderSpecies && featuredWonderProof && (
          <button
            type="button"
            onClick={() => onSelectSpecies(featuredWonderSpecies)}
            className="w-full text-left rounded-2xl p-3 sm:p-3.5 bg-gradient-to-r from-amber-500/20 via-emerald-900/55 to-teal-900/50 backdrop-blur-md border border-amber-300/35 hover:border-amber-200/60 shadow-[0_10px_28px_-10px_rgba(0,0,0,0.55)] flex items-center gap-3 cursor-pointer group transition-all active:scale-[0.99]"
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-black/40 border border-amber-200/35 shrink-0 relative">
              <CachedImg
                src={featuredWonderProof.partPhotoUrl || resolveBestSpeciesPhoto(featuredWonderSpecies, cachedPhotos)}
                speciesId={featuredWonderSpecies.id}
                fallbackSrcs={[resolveBestSpeciesPhoto(featuredWonderSpecies, cachedPhotos)]}
                alt={featuredWonderSpecies.marathiName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute bottom-1 right-1 w-5 h-5 rounded-md bg-amber-400 text-[#1B1203] flex items-center justify-center shadow">
                <Volume2 className="w-3 h-3" />
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400/25 border border-amber-300/40 text-amber-200 text-[11px] font-extrabold uppercase tracking-wide">
                  <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                  <span>
                    {currentLang === 'mr'
                      ? 'आजची विशेष वनस्पती नोंद'
                      : currentLang === 'hi'
                      ? 'आज की प्रमुख वनस्पति नोंद'
                      : 'Featured Botanical Record'}
                  </span>
                </span>
                <span className="text-[11px] font-bold text-emerald-200/90">
                  {currentLang === 'mr' ? '• ओळख फोटो + आवाज' : currentLang === 'hi' ? '• पहचान फोटो + आवाज़' : '• Field Photos + Audio'}
                </span>
              </div>

              <p className="text-sm sm:text-base font-extrabold text-white break-words whitespace-normal leading-snug">
                {currentLang === 'en' ? featuredWonderSpecies.englishName : featuredWonderSpecies.marathiName}{' '}
                <span className="text-xs font-normal italic text-emerald-200/80" data-no-dom-translate="true">
                  ({featuredWonderSpecies.scientificName})
                </span>
              </p>

              <p className="text-xs sm:text-sm text-emerald-50/90 line-clamp-2 leading-snug">
                {currentLang === 'mr'
                  ? featuredWonderProof.sureShotMr
                  : currentLang === 'hi'
                  ? featuredWonderProof.sureShotHi
                  : featuredWonderProof.sureShotEn}
              </p>
            </div>

            <ArrowUpRight className="w-5 h-5 text-amber-300 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        )}
      </section>

      {/* 2. Immediate Above-the-Fold Pench Flora Photo Grid (Visual, Vibrant, Zero Bulky Inner Boxes!) */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between gap-2 px-0.5">
          <h3 className="text-sm sm:text-base font-bold text-white/95 tracking-tight">
            {currentLang === 'mr'
              ? 'पेंच वनस्पती विभाग'
              : currentLang === 'hi'
              ? 'पेंच वनस्पति संग्रह'
              : 'Explore Pench Flora'}
          </h3>
          <span className="text-xs text-emerald-200/85 truncate">
            {currentLang === 'mr'
              ? 'पेंच वन्यजीव प्रजाती प्रथम'
              : currentLang === 'hi'
              ? 'पेंच वन्यजीव प्रजातियाँ प्रथम'
              : 'Pench wildlife flora first'}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-3.5" data-photo-overlay="true">
          {/* Tile 1: Grasses & Meadows (Featured Full-Width Lead Photo Tile on Mobile, 4-col on Desktop) */}
          <button
            type="button"
            onClick={() => onOpenCategory('grass')}
            className="col-span-2 lg:col-span-4 relative h-36 sm:h-48 lg:h-52 rounded-2xl overflow-hidden text-left group cursor-pointer touch-manipulation select-none bg-[#103824] ring-1 ring-white/20 shadow-[0_10px_26px_-8px_rgba(0,0,0,0.5)] hover:ring-emerald-300/60 transition-all duration-200 active:scale-[0.99]"
          >
            {categoryStats.grass.photo && (
              <CachedImg
                src={categoryStats.grass.photo}
                fallbackSrcs={categoryStats.grass.fallbackPhoto ? [categoryStats.grass.fallbackPhoto] : []}
                alt={currentLang === 'mr' ? 'गवत व कुरण प्रजाती' : 'Grasses and Meadows'}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04140C]/88 via-[#04140C]/30 to-[#04140C]/10" />

            <div className="pointer-events-none relative h-full p-3.5 sm:p-4 flex flex-col justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200 bg-black/45 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/15 tabular-nums">
                  <Sprout className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span>{formatNum(categoryStats.grass.count)} {countWord}</span>
                </span>
              </div>

              <div>
                <h4 className="font-display-atlas text-lg sm:text-xl font-bold text-white leading-snug drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr' ? 'गवत व कुरण प्रजाती' : currentLang === 'hi' ? 'घास व चरागाह प्रजातियाँ' : 'Grasses & Meadows'}
                </h4>
                <p className="text-xs sm:text-sm text-emerald-50/95 truncate mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr'
                    ? 'चिताळ, सांबर व गव्याचे प्रमुख चारा गवत — मारवेल, बोंगडा, कुसळी'
                    : currentLang === 'hi'
                    ? 'चीतल, सांभर व गौर की प्रमुख चारा घास — मारवेल, बोंगडा, कुसली'
                    : 'Forage for Chital, Sambar & Gaur — Marvel, Kangaroo & Speargrass'}
                </p>
              </div>
            </div>
          </button>

          {/* Tile 2: Forest Trees */}
          <button
            type="button"
            onClick={() => onOpenCategory('tree')}
            className="col-span-1 lg:col-span-4 relative h-32 sm:h-48 lg:h-52 rounded-2xl overflow-hidden text-left group cursor-pointer touch-manipulation select-none bg-[#1F3223] ring-1 ring-white/20 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] hover:ring-emerald-300/60 transition-all duration-200 active:scale-[0.99]"
          >
            {categoryStats.tree.photo && (
              <CachedImg
                src={categoryStats.tree.photo}
                fallbackSrcs={categoryStats.tree.fallbackPhoto ? [categoryStats.tree.fallbackPhoto] : []}
                alt={currentLang === 'mr' ? 'पेंच वनवृक्ष' : 'Forest Trees'}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04140C]/88 via-[#04140C]/30 to-[#04140C]/10" />

            <div className="pointer-events-none relative h-full p-3 sm:p-4 flex flex-col justify-between">
              <div className="flex items-center gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-200 bg-black/45 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15 tabular-nums">
                  <TreePine className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span>{formatNum(categoryStats.tree.count)}</span>
                </span>
              </div>

              <div>
                <h4 className="font-display-atlas text-base sm:text-lg font-bold text-white leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr' ? 'पेंच वनवृक्ष' : currentLang === 'hi' ? 'पेंच वन वृक्ष' : 'Forest Trees'}
                </h4>
                <p className="text-xs text-emerald-50/90 truncate mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr' ? 'सागवान, मोह, पळस, अर्जुन · औषधी उपयोग' : currentLang === 'hi' ? 'सागौन, महुआ, पलाश, अर्जुन · औषधीय उपयोग' : 'Teak, Mahua, Palas, Arjuna · Medicinal Uses'}
                </p>
              </div>
            </div>
          </button>

          {/* Tile 3: Medicinal Flora */}
          <button
            type="button"
            onClick={() => onOpenCategory('medicinal')}
            className="col-span-1 lg:col-span-4 relative h-32 sm:h-48 lg:h-52 rounded-2xl overflow-hidden text-left group cursor-pointer touch-manipulation select-none bg-[#0F3B38] ring-1 ring-white/20 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] hover:ring-teal-300/60 transition-all duration-200 active:scale-[0.99]"
          >
            {categoryStats.medicinal.photo && (
              <CachedImg
                src={categoryStats.medicinal.photo}
                fallbackSrcs={categoryStats.medicinal.fallbackPhoto ? [categoryStats.medicinal.fallbackPhoto] : []}
                alt={currentLang === 'mr' ? 'वनौषधी' : 'Medicinal Plants'}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04140C]/88 via-[#04140C]/30 to-[#04140C]/10" />

            <div className="pointer-events-none relative h-full p-3 sm:p-3.5 flex flex-col justify-between">
              <div className="flex items-center gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-200 bg-black/45 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15 tabular-nums">
                  <HeartPulse className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                  <span>{formatNum(categoryStats.medicinal.count)}</span>
                </span>
              </div>

              <div>
                <h4 className="font-display-atlas text-base sm:text-lg font-bold text-white leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr' ? 'वनौषधी व रोपटी' : currentLang === 'hi' ? 'वनौषधि व जड़ी-बूटियाँ' : 'Medicinal Flora & Herbs'}
                </h4>
                <p className="text-xs text-emerald-50/90 truncate mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr'
                    ? `${formatNum(categoryStats.medicinal.herbCount)} रोपटी (भुईनिंब, भुईआवळी) · झुडुपे · वेली`
                    : currentLang === 'hi'
                    ? `${categoryStats.medicinal.herbCount} जड़ी-बूटियाँ (भुईनीम) · झाड़ियाँ · बेलें`
                    : `${categoryStats.medicinal.herbCount} Herbs (Bhuineem) · Shrubs · Vines`}
                </p>
              </div>
            </div>
          </button>

          {/* Tile 4: Forest Legumes */}
          <button
            type="button"
            onClick={() => onOpenCategory('legume')}
            className="col-span-1 lg:col-span-3 relative h-32 sm:h-40 lg:h-44 rounded-2xl overflow-hidden text-left group cursor-pointer touch-manipulation select-none bg-[#253D13] ring-1 ring-white/20 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] hover:ring-lime-300/60 transition-all duration-200 active:scale-[0.99]"
          >
            {categoryStats.legume.photo && (
              <CachedImg
                src={categoryStats.legume.photo}
                fallbackSrcs={categoryStats.legume.fallbackPhoto ? [categoryStats.legume.fallbackPhoto] : []}
                alt={currentLang === 'mr' ? 'द्विदल शिंबी' : 'Forest Legumes'}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04140C]/88 via-[#04140C]/30 to-[#04140C]/10" />

            <div className="pointer-events-none relative h-full p-3 sm:p-3.5 flex flex-col justify-between">
              <div className="flex items-center gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-lime-200 bg-black/45 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15 tabular-nums">
                  <Leaf className="w-3.5 h-3.5 text-lime-300 shrink-0" />
                  <span>{formatNum(categoryStats.legume.count)}</span>
                </span>
              </div>

              <div>
                <h4 className="font-display-atlas text-base sm:text-lg font-bold text-white leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr' ? 'द्विदल शिंबी' : currentLang === 'hi' ? 'दलहनी पौधे' : 'Forest Legumes'}
                </h4>
                <p className="text-xs text-emerald-50/90 truncate mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr' ? 'गोकर्ण, स्टायलो व शेवरा' : currentLang === 'hi' ? 'अपराजिता, स्टाइलो' : 'Protein-rich clover & pods'}
                </p>
              </div>
            </div>
          </button>

          {/* Tile 5: Wild Vanda, Forest Creepers & Parasitic Plants */}
          <button
            type="button"
            onClick={() => onOpenCategory('climber_parasite')}
            className="col-span-1 lg:col-span-3 relative h-32 sm:h-40 lg:h-44 rounded-2xl overflow-hidden text-left group cursor-pointer touch-manipulation select-none bg-[#2D1A3B] ring-1 ring-white/20 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] hover:ring-fuchsia-300/60 transition-all duration-200 active:scale-[0.99]"
          >
            {categoryStats.climber_parasite.photo && (
              <CachedImg
                src={categoryStats.climber_parasite.photo}
                fallbackSrcs={categoryStats.climber_parasite.fallbackPhoto ? [categoryStats.climber_parasite.fallbackPhoto] : []}
                alt={currentLang === 'mr' ? 'रानवांदा, वेली व परजीवी' : 'Wild Vanda, Creepers & Parasites'}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04140C]/88 via-[#04140C]/32 to-[#04140C]/10" />

            <div className="pointer-events-none relative h-full p-3 sm:p-3.5 flex flex-col justify-between">
              <div className="flex items-center gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-fuchsia-200 bg-black/45 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15 tabular-nums">
                  <Flower2 className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
                  <span>{formatNum(categoryStats.climber_parasite.count)}</span>
                </span>
              </div>

              <div>
                <h4 className="font-display-atlas text-base sm:text-lg font-bold text-white leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr' ? 'रानवांदा, वेली व परजीवी' : currentLang === 'hi' ? 'वांदा, लताएँ व परजीवी' : 'Vanda, Creepers & Parasites'}
                </h4>
                <p className="text-xs text-emerald-50/90 truncate mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr' ? 'रानवांदा, बांडगुळ, माहुळ वेल' : currentLang === 'hi' ? 'वांदा ऑर्किड, बांदा, माहुल बेल' : 'Wild Vanda, Mistletoe & Lianas'}
                </p>
              </div>
            </div>
          </button>

          {/* Tile 6: Forest Fungi, Algae & Lichens */}
          <button
            type="button"
            onClick={() => onOpenCategory('fungi_algae_lichen')}
            className="col-span-1 lg:col-span-3 relative h-32 sm:h-40 lg:h-44 rounded-2xl overflow-hidden text-left group cursor-pointer touch-manipulation select-none bg-[#162C34] ring-1 ring-white/20 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] hover:ring-cyan-300/60 transition-all duration-200 active:scale-[0.99]"
          >
            {categoryStats.fungi_algae_lichen.photo && (
              <CachedImg
                src={categoryStats.fungi_algae_lichen.photo}
                fallbackSrcs={categoryStats.fungi_algae_lichen.fallbackPhoto ? [categoryStats.fungi_algae_lichen.fallbackPhoto] : []}
                alt={currentLang === 'mr' ? 'बुरशी, शैवाल व दगडफूल' : 'Forest Fungi, Algae & Lichens'}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04140C]/88 via-[#04140C]/32 to-[#04140C]/10" />

            <div className="pointer-events-none relative h-full p-3 sm:p-3.5 flex flex-col justify-between">
              <div className="flex items-center gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-200 bg-black/45 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15 tabular-nums">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  <span>{formatNum(categoryStats.fungi_algae_lichen.count)}</span>
                </span>
              </div>

              <div>
                <h4 className="font-display-atlas text-base sm:text-lg font-bold text-white leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr' ? 'बुरशी, शैवाल व दगडफूल' : currentLang === 'hi' ? 'कवक, शैवाल व लाइकेन' : 'Fungi, Algae & Lichens'}
                </h4>
                <p className="text-xs text-emerald-50/90 truncate mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr' ? 'वारूळ अळंबी, रेशी, शेवाळ, दगडफूल' : currentLang === 'hi' ? 'जंगली खुंबी, शैवाल, छड़ीला' : 'Mushrooms, Stream Algae & Lichens'}
                </p>
              </div>
            </div>
          </button>

          {/* Tile 7: Weeds & Invasives */}
          <button
            type="button"
            onClick={() => onOpenCategory('weed')}
            className="col-span-1 lg:col-span-3 relative h-32 sm:h-40 lg:h-44 rounded-2xl overflow-hidden text-left group cursor-pointer touch-manipulation select-none bg-[#421520] ring-1 ring-white/20 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] hover:ring-rose-300/60 transition-all duration-200 active:scale-[0.99]"
          >
            {categoryStats.weed.photo && (
              <CachedImg
                src={categoryStats.weed.photo}
                fallbackSrcs={categoryStats.weed.fallbackPhoto ? [categoryStats.weed.fallbackPhoto] : []}
                alt={currentLang === 'mr' ? 'तणे व आक्रमक' : 'Weeds and Invasives'}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04140C]/88 via-[#04140C]/30 to-[#04140C]/10" />

            <div className="pointer-events-none relative h-full p-3 sm:p-3.5 flex flex-col justify-between">
              <div className="flex items-center gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-200 bg-black/45 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15 tabular-nums">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                  <span>{formatNum(categoryStats.weed.count)}</span>
                </span>
              </div>

              <div>
                <h4 className="font-display-atlas text-base sm:text-lg font-bold text-white leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr' ? 'तणे व आक्रमक' : currentLang === 'hi' ? 'खरपतवार व आक्रामक' : 'Weeds & Invasives'}
                </h4>
                <p className="text-xs text-emerald-50/90 truncate mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]">
                  {currentLang === 'mr' ? 'घाणेरी, गाजर गवत, रानमोडी' : currentLang === 'hi' ? 'लैंटाना, गाजर घास' : 'Lantana & habitat watch'}
                </p>
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* 2b. Wildlife-to-Plant Reverse Finder ("Who Eats This?" — 100% Offline Pench Ecology) */}
      {universalQuery.trim().length === 0 && (
        <WildlifeForageFinder
          species={species}
          cachedPhotos={cachedPhotos}
          currentLang={currentLang}
          onSelectSpecies={onSelectSpecies}
        />
      )}

      {/* 3. Live Blooming Now in Pench Spotlight (100% Offline Ready + Live Online Sightings Boost) */}
      {universalQuery.trim().length === 0 && (
        <LiveBloomingSpotlight
          species={species}
          cachedPhotos={cachedPhotos}
          currentLang={currentLang}
          onSelectSpecies={onSelectSpecies}
        />
      )}

      {/* 3b. Streamlined 3-Month Seasonal Forecast & Next-Month Specials */}
      {universalQuery.trim().length === 0 && (
        <SeasonalNotificationCard
          species={species}
          cachedPhotos={cachedPhotos}
          currentLang={currentLang}
          onSelectSpecies={onSelectSpecies}
          onOpenCalendarMonth={(cat, monthId) => onOpenCategory(cat, { openCalendar: true, monthId })}
        />
      )}

      {/* 4. Quick Recall Strip (Compact Dark Crystal Mini-Cards — only when history/favorites exist) */}
      {quickRecallItems.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h3 className="text-sm sm:text-base font-bold text-white/95">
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
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200 bg-amber-400/12 border border-amber-300/30 px-3 py-1.5 rounded-xl cursor-pointer shrink-0 transition-colors"
              >
                <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300 shrink-0" />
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

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
            {quickRecallItems.map((sp) => {
              const isLast = sp.id === lastViewedSpeciesId;
              const isFav = favorites.includes(sp.id);
              const photo = resolveBestSpeciesPhoto(sp, cachedPhotos);
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => onSelectSpecies(sp)}
                  className="shrink-0 w-52 sm:w-60 glass-crystal-dark glass-crystal-dark-hover rounded-xl p-2.5 flex items-start gap-2.5 text-left cursor-pointer group"
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-black/30 shrink-0 border border-white/15 mt-0.5">
                    <CachedImg
                      src={photo}
                      fallbackSrcs={[generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName)]}
                      alt={sp.marathiName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-1">
                      <p className="text-xs sm:text-sm font-bold text-white leading-snug break-words whitespace-normal">
                        {currentLang === 'en' ? sp.englishName : sp.marathiName}
                      </p>
                      {isFav ? (
                        <Star className="w-3 h-3 fill-emerald-400 text-emerald-400 shrink-0 mt-0.5" />
                      ) : isLast ? (
                        <Clock className="w-3 h-3 text-emerald-300/80 shrink-0 mt-0.5" />
                      ) : null}
                    </div>
                    <p className="text-xs text-emerald-100/75 italic leading-snug break-words whitespace-normal mt-0.5" data-no-dom-translate="true">{sp.scientificName}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. Compact 3x2 Mobile Field Tools Strip */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-2 px-0.5">
          <h3 className="text-sm sm:text-base font-bold text-white/95">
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
                className="glass-crystal-dark glass-crystal-dark-hover rounded-2xl px-2 py-3 flex flex-col items-center justify-center gap-2 text-center min-h-[76px] active:scale-[0.97] cursor-pointer group"
              >
                <span className="w-9 h-9 rounded-xl bg-white/8 border border-white/10 flex items-center justify-center group-hover:bg-emerald-500/20 group-hover:border-emerald-400/35 transition-colors">
                  <Icon className={`w-4 h-4 ${tool.accent}`} />
                </span>
                <span className="text-xs sm:text-sm font-semibold text-emerald-50 leading-tight truncate max-w-full">
                  {tool.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. Medicinal Information Disclaimer (Main Page Bottom — Above Author Attribution) */}
      <aside
        aria-label="Medicinal Uses Disclaimer"
        className="rounded-2xl bg-amber-950/25 border border-amber-300/20 px-4 py-3 text-xs text-amber-100/85 leading-relaxed"
      >
        <p>
          <span className="font-bold text-amber-200">
            {currentLang === 'mr'
              ? 'औषधी उपयोग सूचना (Disclaimer): '
              : currentLang === 'hi'
              ? 'औषधीय उपयोग अस्वीकरण (Disclaimer): '
              : 'Medicinal Uses Disclaimer: '}
          </span>
          {currentLang === 'mr'
            ? 'या अ‍ॅपमधील वनौषधी व पारंपरिक उपयोगांची माहिती विविध ऑनलाइन व संदर्भ स्रोतांमधून केवळ शैक्षणिक अभ्यासासाठी संकलित केली आहे. योग्य वैद्यकीय सल्ल्याशिवाय स्वतः वापर करणे आरोग्यास धोकादायक ठरू शकते.'
            : currentLang === 'hi'
            ? 'इस ऐप में दी गई औषधीय एवं पारंपरिक उपयोगों की जानकारी ऑनलाइन व संदर्भ स्रोतों से केवल शैक्षणिक अध्ययन हेतु एकत्र की गई है। योग्य चिकित्सकीय सलाह के बिना इसका उपयोग स्वास्थ्य के लिए जोखिमपूर्ण हो सकता है।'
            : 'Medicinal and traditional plant use information in this app is gathered from online and reference sources for educational study only. Self-use without qualified medical advice may involve health risks.'}
        </p>
      </aside>

      {/* 7. Main Page Author Attribution Footer (End of main page only) */}
      <footer
        data-no-dom-translate="true"
        className="pt-3.5 pb-1 border-t border-white/12 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-center sm:text-left px-1"
      >
        <p className="text-xs font-semibold text-emerald-100/90 leading-snug">
          Compiled and Designed by <span className="text-emerald-300 font-bold">Govind Mendhe</span>, Forest Guard, Pench Tiger Reserve
        </p>
        <span className="text-[11px] text-emerald-100/50 shrink-0">
          Independent educational botanical field guide
        </span>
      </footer>
    </div>
  );
};
