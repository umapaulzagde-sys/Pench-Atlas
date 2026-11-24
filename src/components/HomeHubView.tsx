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
  Mail
} from 'lucide-react';
import { GrassSpecies, GrassPhoto, Language } from '../types';
import { PlantTypeFilterType } from './SpeciesList';
import { isPenchLocalSpecies } from '../data/grasses';
import { getCuratedPhotoForSpecies, getBotanicalPhotoPriorityScore } from '../data/speciesPhotoIndex';
import { generateBotanicalSvg } from '../utils/grassVisuals';
import { toMarathiNumerals } from '../utils/translationEngine';
import { dbService } from '../services/db';
import { CachedImg } from './CachedImg';
import { SeasonalNotificationCard } from './home/SeasonalNotificationCard';

interface HomeHubViewProps {
  species: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  lastViewedSpeciesId?: string | null;
  onOpenCategory: (category: PlantTypeFilterType, options?: { openCalendar?: boolean; monthId?: number | null; onlyFavs?: boolean }) => void;
  onSelectSpecies: (species: GrassSpecies) => void;
  onOpenIdentify: (subTab?: 'toughKey' | 'regional' | 'parts' | 'glossary') => void;
  onOpenAddSpecies: () => void;
  onOpenTranslator: () => void;
}

function classifyPlantType(sp: GrassSpecies): PlantTypeFilterType {
  if (sp.plantType === 'tree') return 'tree';
  if (sp.plantType === 'medicinal') return 'medicinal';
  if (sp.plantType === 'weed') return 'weed';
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

  const penchLocalCount = useMemo(
    () => species.filter((sp) => isPenchLocalSpecies(sp)).length,
    [species]
  );

  // Category counts & iconic cover photos pulled from real verified catalog entries
  const categoryStats = useMemo(() => {
    const groups: Record<PlantTypeFilterType, GrassSpecies[]> = {
      grass: [],
      tree: [],
      medicinal: [],
      legume: [],
      weed: []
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
        photo: pickCover(['dichanthium_annulatum', 'themeda_triandra', 'chrysopogon_fulvus', 'heteropogon_contortus'], groups.grass)
      },
      tree: {
        count: groups.tree.length,
        penchCount: groups.tree.filter(isPenchLocalSpecies).length,
        photo: pickCover(['butea_monosperma', 'tectona_grandis', 'madhuca_longifolia', 'terminalia_arjuna'], groups.tree)
      },
      medicinal: {
        count: groups.medicinal.length,
        penchCount: groups.medicinal.filter(isPenchLocalSpecies).length,
        photo: pickCover(['tinospora_cordifolia', 'withania_somnifera', 'ocimum_tenuiflorum', 'andrographis_paniculata'], groups.medicinal)
      },
      legume: {
        count: groups.legume.length,
        penchCount: groups.legume.filter(isPenchLocalSpecies).length,
        photo: pickCover(['clitoria_ternatea', 'stylosanthes_hamata', 'crotalaria_juncea', 'desmodium_triflorum'], groups.legume)
      },
      weed: {
        count: groups.weed.length,
        penchCount: groups.weed.filter(isPenchLocalSpecies).length,
        photo: pickCover(['lantana_camara', 'parthenium_hysterophorus', 'chromolaena_odorata', 'eichhornia_crassipes'], groups.weed)
      }
    };
  }, [species, cachedPhotos]);

  // Universal Search across ALL categories
  const universalResults = useMemo(() => {
    const q = universalQuery.trim().toLowerCase();
    if (!q) return [];
    return species
      .filter((sp) => {
        return (
          sp.marathiName.toLowerCase().includes(q) ||
          sp.englishName.toLowerCase().includes(q) ||
          sp.scientificName.toLowerCase().includes(q) ||
          (sp.family && sp.family.toLowerCase().includes(q)) ||
          (sp.tribe && sp.tribe.toLowerCase().includes(q)) ||
          sp.localNames.some((l) => l.toLowerCase().includes(q))
        );
      })
      .slice(0, 14);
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

  const getCategoryLabel = (type: PlantTypeFilterType) => {
    if (currentLang === 'mr') {
      return type === 'grass' ? 'गवत' : type === 'tree' ? 'वनवृक्ष' : type === 'medicinal' ? 'वनौषधी' : type === 'legume' ? 'द्विदल शिंबी' : 'तणे';
    }
    if (currentLang === 'hi') {
      return type === 'grass' ? 'घास' : type === 'tree' ? 'वन वृक्ष' : type === 'medicinal' ? 'औषधीय' : type === 'legume' ? 'दलहनी' : 'खरपतवार';
    }
    return type === 'grass' ? 'Grass' : type === 'tree' ? 'Forest Tree' : type === 'medicinal' ? 'Medicinal' : type === 'legume' ? 'Legume' : 'Weed';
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
            <p className="text-[10.5px] sm:text-xs font-medium text-emerald-300/95 tracking-wide truncate">
              {currentLang === 'mr'
                ? 'नागपूर पेंच व्याघ्र प्रकल्प · क्षेत्रीय वनस्पती कोश'
                : currentLang === 'hi'
                ? 'नागपुर पेंच टाइगर रिज़र्व · क्षेत्रीय वनस्पति एटलस'
                : 'Nagpur Pench Tiger Reserve · Botanical Field Guide'}
            </p>
            <h2
              data-no-dom-translate="true"
              className="font-display-atlas text-[18px] sm:text-[23px] font-semibold text-white leading-tight mt-0.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
            >
              Pench Flora &amp; Grassland Field Atlas
            </h2>
          </div>

          <div className="text-[10.5px] sm:text-xs font-medium text-white/80 tabular-nums shrink-0 text-right leading-tight">
            <span className="text-emerald-300 font-semibold">{formatNum(penchLocalCount)}</span>
            <span className="text-white/50 mx-1">/</span>
            <span>{formatNum(species.length)}</span>
          </div>
        </div>

        {/* Sleek Translucent Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-300/90 pointer-events-none" />
          <input
            type="text"
            value={universalQuery}
            onChange={(e) => setUniversalQuery(e.target.value)}
            placeholder={
              currentLang === 'mr'
                ? 'शोधा — मारवेल, सागवान, गुळवेल, गाजर गवत, Dichanthium...'
                : currentLang === 'hi'
                ? 'खोजें — मारवेल, सागौन, गिलोय, Dichanthium...'
                : 'Search plants — Marvel, Teak, Tectona, Lantana...'
            }
            className="w-full pl-10 pr-9 h-10 sm:h-11 rounded-2xl glass-canopy-input text-white placeholder:text-emerald-100/60 focus:outline-none focus:ring-2 focus:ring-emerald-400/45 text-[12.5px] sm:text-[13.5px] transition-all"
          />
          {universalQuery && (
            <button
              type="button"
              onClick={() => setUniversalQuery('')}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] rounded-xl text-emerald-100/80 hover:text-white hover:bg-white/12 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Live Universal Search Results Dropdown */}
        {universalQuery.trim().length > 0 && (
          <div className="bg-[#071D12]/95 backdrop-blur-xl rounded-2xl border border-white/15 shadow-2xl overflow-hidden divide-y divide-white/10">
            <div className="px-3.5 py-2 bg-black/25 flex items-center justify-between text-[11px] text-emerald-100">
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
              <div className="px-3.5 py-4 text-center space-y-2">
                <p className="text-xs text-emerald-50">
                  {currentLang === 'mr'
                    ? `"${universalQuery}" साठी कोणतीही प्रजाती सापडली नाही.`
                    : `No species matched "${universalQuery}".`}
                </p>
                <button
                  type="button"
                  onClick={onOpenAddSpecies}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 hover:underline cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>{currentLang === 'mr' ? 'ही नवीन प्रजाती जोडा' : 'Add this new species'}</span>
                </button>
              </div>
            ) : (
              universalResults.map((sp) => {
                const cat = classifyPlantType(sp);
                const thumb = resolveBestSpeciesPhoto(sp, cachedPhotos);
                const isPench = isPenchLocalSpecies(sp);
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => onSelectSpecies(sp)}
                    className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-white/10 transition-colors text-left cursor-pointer min-h-[52px]"
                  >
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-black/30 shrink-0 border border-white/15">
                      <CachedImg
                        src={thumb}
                        alt={sp.marathiName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-semibold text-white truncate">
                        {currentLang === 'en' ? sp.englishName : sp.marathiName}
                      </p>
                      <p className="text-[11px] text-emerald-100/75 truncate">
                        <span className="italic">{sp.scientificName}</span>
                        <span className="mx-1.5 text-white/30" aria-hidden="true">·</span>
                        <span className="text-emerald-300 font-medium">{getCategoryLabel(cat)}</span>
                        {isPench && (
                          <>
                            <span className="mx-1.5 text-white/30" aria-hidden="true">·</span>
                            <span className="text-white/80">
                              {currentLang === 'mr' ? 'पेंच' : 'Pench'}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-emerald-200/60 shrink-0" />
                  </button>
                );
              })
            )}
          </div>
        )}
      </section>

      {/* 2. Immediate Above-the-Fold Pench Flora Photo Grid (Visual, Vibrant, Zero Bulky Inner Boxes!) */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between gap-2 px-0.5">
          <h3 className="text-[12.5px] sm:text-sm font-semibold text-white/95 tracking-tight">
            {currentLang === 'mr'
              ? 'पेंच वनस्पती विभाग'
              : currentLang === 'hi'
              ? 'पेंच वनस्पति संग्रह'
              : 'Explore Pench Flora'}
          </h3>
          <span className="text-[10.5px] text-emerald-200/80 truncate">
            {currentLang === 'mr'
              ? 'पेंच वन्यजीव प्रजाती प्रथम'
              : currentLang === 'hi'
              ? 'पेंच वन्यजीव प्रजातियाँ प्रथम'
              : 'Pench wildlife flora first'}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3.5">
          {/* Tile 1: Grasses & Meadows (Featured Full-Width Lead Photo Tile) */}
          <button
            type="button"
            onClick={() => onOpenCategory('grass')}
            className="col-span-2 lg:col-span-7 relative h-32 sm:h-44 lg:h-52 rounded-2xl overflow-hidden text-left group cursor-pointer bg-[#103824] ring-1 ring-white/20 shadow-[0_10px_26px_-8px_rgba(0,0,0,0.5)] hover:ring-emerald-300/60 transition-all duration-200 active:scale-[0.99]"
          >
            {categoryStats.grass.photo && (
              <CachedImg
                src={categoryStats.grass.photo}
                alt={currentLang === 'mr' ? 'गवत प्रजाती' : 'Grasses'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#04140C]/90 via-[#04140C]/32 to-[#04140C]/15" />

            <div className="relative h-full p-3 sm:p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-emerald-200 bg-black/35 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15 tabular-nums">
                  <Sprout className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span>{formatNum(categoryStats.grass.count)} {countWord}</span>
                </span>
                <span className="w-7 h-7 rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-white/90 flex items-center justify-center group-hover:bg-[#10B981] group-hover:border-[#10B981] transition-colors">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div>
                <h4 className="font-display-atlas text-[15px] sm:text-[18px] font-semibold text-white leading-snug">
                  {currentLang === 'mr' ? 'गवत व कुरण प्रजाती' : currentLang === 'hi' ? 'घास व चरागाह प्रजातियाँ' : 'Grasses & Meadows'}
                </h4>
                <p className="text-[10.5px] sm:text-xs text-emerald-100/85 truncate mt-0.5">
                  {currentLang === 'mr'
                    ? 'चिताळ, सांबर व गव्याचे प्रमुख चारा गवत — मारवेल, भारंगी, कुसळी'
                    : currentLang === 'hi'
                    ? 'चीतल, सांभर व गौर की प्रमुख चारा घास — मारवेल, भारंगी, कुसली'
                    : 'Forage for Chital, Sambar & Gaur — Marvel, Kangaroo & Speargrass'}
                </p>
              </div>
            </div>
          </button>

          {/* Tile 2: Forest Trees */}
          <button
            type="button"
            onClick={() => onOpenCategory('tree')}
            className="col-span-1 lg:col-span-5 relative h-28 sm:h-44 lg:h-52 rounded-2xl overflow-hidden text-left group cursor-pointer bg-[#1F3223] ring-1 ring-white/20 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] hover:ring-emerald-300/60 transition-all duration-200 active:scale-[0.99]"
          >
            {categoryStats.tree.photo && (
              <CachedImg
                src={categoryStats.tree.photo}
                alt={currentLang === 'mr' ? 'वनवृक्ष' : 'Forest Trees'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#04140C]/90 via-[#04140C]/32 to-[#04140C]/15" />

            <div className="relative h-full p-2.5 sm:p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-200 bg-black/35 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15 tabular-nums">
                  <TreePine className="w-3 h-3 text-emerald-300 shrink-0" />
                  <span>{formatNum(categoryStats.tree.count)}</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-white/75 group-hover:text-emerald-300 transition-colors" />
              </div>

              <div>
                <h4 className="font-display-atlas text-[13px] sm:text-[16px] font-semibold text-white leading-tight">
                  {currentLang === 'mr' ? 'पेंच वनवृक्ष' : currentLang === 'hi' ? 'पेंच वन वृक्ष' : 'Forest Trees'}
                </h4>
                <p className="text-[10px] sm:text-[11px] text-emerald-100/80 truncate mt-0.5">
                  {currentLang === 'mr' ? 'सागवान, मोह, पळस, ऐन' : currentLang === 'hi' ? 'सागौन, महुआ, पलाश, साजा' : 'Teak, Mahua, Palas & Saj'}
                </p>
              </div>
            </div>
          </button>

          {/* Tile 3: Medicinal Flora */}
          <button
            type="button"
            onClick={() => onOpenCategory('medicinal')}
            className="col-span-1 lg:col-span-4 relative h-28 sm:h-38 lg:h-42 rounded-2xl overflow-hidden text-left group cursor-pointer bg-[#0F3B38] ring-1 ring-white/20 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] hover:ring-teal-300/60 transition-all duration-200 active:scale-[0.99]"
          >
            {categoryStats.medicinal.photo && (
              <CachedImg
                src={categoryStats.medicinal.photo}
                alt={currentLang === 'mr' ? 'वनौषधी' : 'Medicinal Plants'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#04140C]/90 via-[#04140C]/32 to-[#04140C]/15" />

            <div className="relative h-full p-2.5 sm:p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-200 bg-black/35 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15 tabular-nums">
                  <HeartPulse className="w-3 h-3 text-teal-300 shrink-0" />
                  <span>{formatNum(categoryStats.medicinal.count)}</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-white/75 group-hover:text-teal-300 transition-colors" />
              </div>

              <div>
                <h4 className="font-display-atlas text-[13px] sm:text-[15px] font-semibold text-white leading-tight">
                  {currentLang === 'mr' ? 'वनौषधी' : currentLang === 'hi' ? 'औषधीय पौधे' : 'Medicinal Flora'}
                </h4>
                <p className="text-[10px] sm:text-[11px] text-emerald-100/80 truncate mt-0.5">
                  {currentLang === 'mr' ? 'गुळवेल, काळमेघ, मुसळी' : currentLang === 'hi' ? 'गिलोय, कालमेघ, मूसली' : 'Giloy, Kalmegh & Musli'}
                </p>
              </div>
            </div>
          </button>

          {/* Tile 4: Forest Legumes */}
          <button
            type="button"
            onClick={() => onOpenCategory('legume')}
            className="col-span-1 lg:col-span-4 relative h-28 sm:h-38 lg:h-42 rounded-2xl overflow-hidden text-left group cursor-pointer bg-[#253D13] ring-1 ring-white/20 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] hover:ring-lime-300/60 transition-all duration-200 active:scale-[0.99]"
          >
            {categoryStats.legume.photo && (
              <CachedImg
                src={categoryStats.legume.photo}
                alt={currentLang === 'mr' ? 'द्विदल शिंबी' : 'Legumes'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#04140C]/90 via-[#04140C]/32 to-[#04140C]/15" />

            <div className="relative h-full p-2.5 sm:p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-lime-200 bg-black/35 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15 tabular-nums">
                  <Leaf className="w-3 h-3 text-lime-300 shrink-0" />
                  <span>{formatNum(categoryStats.legume.count)}</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-white/75 group-hover:text-lime-300 transition-colors" />
              </div>

              <div>
                <h4 className="font-display-atlas text-[13px] sm:text-[15px] font-semibold text-white leading-tight">
                  {currentLang === 'mr' ? 'द्विदल शिंबी' : currentLang === 'hi' ? 'दलहनी पौधे' : 'Forest Legumes'}
                </h4>
                <p className="text-[10px] sm:text-[11px] text-emerald-100/80 truncate mt-0.5">
                  {currentLang === 'mr' ? 'गोकर्ण, स्टायलो व शेवरा' : currentLang === 'hi' ? 'अपराजिता, स्टाइलो' : 'Protein-rich clover & pods'}
                </p>
              </div>
            </div>
          </button>

          {/* Tile 5: Weeds & Invasives */}
          <button
            type="button"
            onClick={() => onOpenCategory('weed')}
            className="col-span-1 lg:col-span-4 relative h-28 sm:h-38 lg:h-42 rounded-2xl overflow-hidden text-left group cursor-pointer bg-[#421520] ring-1 ring-white/20 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.45)] hover:ring-rose-300/60 transition-all duration-200 active:scale-[0.99]"
          >
            {categoryStats.weed.photo && (
              <CachedImg
                src={categoryStats.weed.photo}
                alt={currentLang === 'mr' ? 'तणे' : 'Weeds'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#04140C]/90 via-[#04140C]/32 to-[#04140C]/15" />

            <div className="relative h-full p-2.5 sm:p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-rose-200 bg-black/35 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/15 tabular-nums">
                  <AlertTriangle className="w-3 h-3 text-rose-300 shrink-0" />
                  <span>{formatNum(categoryStats.weed.count)}</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-white/75 group-hover:text-rose-300 transition-colors" />
              </div>

              <div>
                <h4 className="font-display-atlas text-[13px] sm:text-[15px] font-semibold text-white leading-tight">
                  {currentLang === 'mr' ? 'तणे व आक्रमक' : currentLang === 'hi' ? 'खरपतवार व आक्रामक' : 'Weeds & Invasives'}
                </h4>
                <p className="text-[10px] sm:text-[11px] text-emerald-100/80 truncate mt-0.5">
                  {currentLang === 'mr' ? 'घाणेरी, गाजर गवत, रानमोडी' : currentLang === 'hi' ? 'लैंटाना, गाजर घास' : 'Lantana & habitat watch'}
                </p>
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* 3. Streamlined 3-Month Seasonal Forecast & Next-Month Specials */}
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
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h3 className="text-[12.5px] sm:text-sm font-semibold text-white/95">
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
                className="text-[11px] font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer shrink-0"
              >
                {currentLang === 'mr' ? `सर्व (${formatNum(favorites.length)})` : `All (${favorites.length})`}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {quickRecallItems.map((sp) => {
              const isLast = sp.id === lastViewedSpeciesId;
              const isFav = favorites.includes(sp.id);
              const photo = resolveBestSpeciesPhoto(sp, cachedPhotos);
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => onSelectSpecies(sp)}
                  className="shrink-0 w-40 sm:w-48 glass-crystal-dark glass-crystal-dark-hover rounded-xl p-2 flex items-center gap-2 text-left cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-lg overflow-hidden bg-black/30 shrink-0 border border-white/15">
                    <CachedImg
                      src={photo}
                      alt={sp.marathiName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <p className="text-[11.5px] font-semibold text-white truncate">
                        {currentLang === 'en' ? sp.englishName : sp.marathiName}
                      </p>
                      {isFav ? (
                        <Star className="w-2.5 h-2.5 fill-emerald-400 text-emerald-400 shrink-0" />
                      ) : isLast ? (
                        <Clock className="w-2.5 h-2.5 text-emerald-300/80 shrink-0" />
                      ) : null}
                    </div>
                    <p className="text-[10px] text-emerald-100/70 italic truncate">{sp.scientificName}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. Compact 3x2 Mobile Field Tools Strip (Zero Bulky White Boxes!) */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between gap-2 px-0.5">
          <h3 className="text-[12.5px] sm:text-sm font-semibold text-white/95">
            {currentLang === 'mr'
              ? 'क्षेत्रीय साधने'
              : currentLang === 'hi'
              ? 'क्षेत्रीय उपकरण'
              : 'Field Tools'}
          </h3>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {fieldTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={tool.onClick}
                className="glass-crystal-dark glass-crystal-dark-hover rounded-2xl px-2 py-2.5 flex flex-col items-center justify-center gap-1.5 text-center min-h-[68px] active:scale-[0.97] cursor-pointer group"
              >
                <span className="w-8 h-8 rounded-xl bg-white/8 border border-white/10 flex items-center justify-center group-hover:bg-emerald-500/20 group-hover:border-emerald-400/35 transition-colors">
                  <Icon className={`w-4 h-4 ${tool.accent}`} />
                </span>
                <span className="text-[10.5px] sm:text-[11px] font-medium text-emerald-50 leading-tight truncate max-w-full">
                  {tool.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. Quiet Frameless Attribution Footer */}
      <footer
        data-no-dom-translate="true"
        className="pt-3 border-t border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] text-emerald-100/75 px-0.5"
      >
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className="font-display-atlas font-semibold text-white/95">
            Pench Flora &amp; Grassland Field Atlas
          </span>
          <span className="text-white/30" aria-hidden="true">·</span>
          <span>
            Compiled by <span className="text-white font-medium">Govind Mendhe</span>
          </span>
        </div>

        <a
          href="mailto:govind.mendhe@gmail.com"
          className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 transition-colors self-start sm:self-auto"
        >
          <Mail className="w-3 h-3 shrink-0" />
          <span>govind.mendhe@gmail.com</span>
        </a>
      </footer>
    </div>
  );
};
