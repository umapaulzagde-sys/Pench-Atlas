import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ChevronRight,
  X,
  GitCompare,
  Star,
  Flag,
  ArrowLeft,
  Calendar,
  PlusCircle,
  TreePine,
  HeartPulse,
  AlertTriangle,
  Sprout,
  Leaf,
  Flower2,
  Droplets,
  Camera
} from 'lucide-react';
import { GrassSpecies, GrassPhoto, Language, TreeCategory, WeedCategory } from '../types';
import { calculateBotanicalImportance, isPenchLocalSpecies, isPenchKeystoneSpecies } from '../data/grasses';
import { tr, getForageBadgeClass, toMarathiNumerals } from '../utils/translationEngine';
import { translateOfflineTextQuick } from '../services/translatorService';
import { palatabilityTranslations, localizeSeason } from '../utils/localization';
import { formatBotanicalHeight } from '../utils/botanicalFormatter';
import { getCuratedPhotoForSpecies, getBotanicalPhotoPriorityScore } from '../data/speciesPhotoIndex';
import { getSpeciesTasteProfile } from '../utils/grassTasteHelper';
import { getSeedHarvestMonths } from '../utils/seedHarvestHelper';
import { generateBotanicalSvg } from '../utils/grassVisuals';
import { dbService } from '../services/db';
import { CachedImg } from './CachedImg';
import { getConciseSnippet } from '../utils/readableBullets';
import { MONTHS_DATA, matchesSpeciesMonth } from '../utils/seasonalMonthFilter';

export type TasteFilterType = 'all' | 'sweet' | 'succulent' | 'aromatic' | 'protein_rich' | 'starchy' | 'astringent';
export type PlantTypeFilterType = 'grass' | 'legume' | 'medicinal' | 'tree' | 'weed';

interface SpeciesListProps {
  species: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  onSelectSpecies: (species: GrassSpecies) => void;
  onCompareSpecies?: (species: GrassSpecies) => void;
  onReportSpeciesImage?: (species: GrassSpecies, imageUrl: string) => void;
  onBackToHome?: () => void;
  onOpenAddSpecies?: () => void;
  lastViewedSpeciesId?: string | null;
  initialScrollTop?: number;
  initialShowMonthBar?: boolean;
  searchTerm?: string;
  onSearchTermChange?: (val: string) => void;
  forageFilter?: 'all' | 'High' | 'Medium' | 'Low';
  onForageFilterChange?: (val: 'all' | 'High' | 'Medium' | 'Low') => void;
  plantTypeFilter?: PlantTypeFilterType;
  onPlantTypeFilterChange?: (val: PlantTypeFilterType) => void;
  treeSubFilter?: TreeCategory | 'all';
  onTreeSubFilterChange?: (val: TreeCategory | 'all') => void;
  weedSubFilter?: WeedCategory | 'all';
  onWeedSubFilterChange?: (val: WeedCategory | 'all') => void;
  tasteFilter?: TasteFilterType;
  onTasteFilterChange?: (val: TasteFilterType) => void;
  showTastePills?: boolean;
  onShowTastePillsChange?: (val: boolean) => void;
  onlyFavorites?: boolean;
  onOnlyFavoritesChange?: (val: boolean) => void;
  selectedMonthId?: number | null;
  onSelectedMonthIdChange?: (val: number | null) => void;
}



function getTactileFeelText(feel: string, lang: Language): string {
  switch (feel) {
    case 'smooth':
      return lang === 'mr' ? 'गुळगुळीत (मऊ)' : lang === 'hi' ? 'चिकना व मुलायम' : 'Smooth';
    case 'scabrid':
      return lang === 'mr' ? 'खरखरीत (खरबडीत)' : lang === 'hi' ? 'खुरदुरा' : 'Rough / Scabrid';
    case 'hairy':
      return lang === 'mr' ? 'केसाळ (रेशमी लव)' : lang === 'hi' ? 'रोएंदार' : 'Hairy / Villous';
    case 'rigid_prickly':
      return lang === 'mr' ? 'काटेरी कुसळांचे' : lang === 'hi' ? 'कटीला व सख्त' : 'Rigid / Prickly';
    default:
      return lang === 'mr' ? 'गुळगुळीत' : 'Smooth';
  }
}

export function getTasteNoteLabel(note: string, lang: Language): string {
  switch (note) {
    case 'sweet':
      return lang === 'mr' ? 'गोडसर' : lang === 'hi' ? 'मीठा' : 'Sweet';
    case 'succulent':
      return lang === 'mr' ? 'रसाळ' : lang === 'hi' ? 'रसीला' : 'Succulent';
    case 'aromatic':
      return lang === 'mr' ? 'सुगंधी' : lang === 'hi' ? 'सुगंधित' : 'Aromatic';
    case 'protein_rich':
      return lang === 'mr' ? 'प्रोटीनयुक्त' : lang === 'hi' ? 'प्रोटीनयुक्त' : 'Protein-rich';
    case 'starchy':
      return lang === 'mr' ? 'पिठाळ / दाणेदार' : lang === 'hi' ? 'दानेदार' : 'Starchy';
    case 'astringent':
      return lang === 'mr' ? 'तुरट / तंतुमय' : lang === 'hi' ? 'कसैला / रेशेदार' : 'Astringent';
    default:
      return lang === 'mr' ? 'सौम्य चव' : 'Mild';
  }
}

// Check if species is a local Maharashtra species from Govind Mendhe's grass booklet
function isLocalMaharashtraGrass(sp: GrassSpecies): boolean {
  if (sp.isLocalMaharashtra) return true;
  const mhLocs = ['vidarbha', 'nagpur', 'pune', 'satara', 'solapur', 'ahmednagar', 'aurangabad', 'nashik', 'amravati', 'melghat', 'tadoba', 'chandrapur'];
  const dist = (sp.distributionInMH || '').toLowerCase();
  const hab = (sp.habitat || '').toLowerCase();
  if (mhLocs.some((loc) => dist.includes(loc))) return true;
  if (hab.includes('kuran') || hab.includes('black cotton') || hab.includes('deciduous')) return true;
  return false;
}

// Calculate botanical and pastoral importance score:
// Top tier: Prime Climax Grasses (Marvel, Pawana, Dongari, Anjan, Kusal, Durva) & Top Forest Legumes (Stylo, Clitoria, Shevra, Desmodium, Vigna)
// Next tier: High palatability forage
// Next tier: Medium palatability
// Lowest tier: Unpalatable / aquatic weeds / pioneer species
function getSpeciesImportanceScore(sp: GrassSpecies, isFavorite: boolean): number {
  if (isFavorite) return 100000;
  return calculateBotanicalImportance(sp);
}

export const SpeciesList: React.FC<SpeciesListProps> = ({
  species,
  cachedPhotos,
  currentLang,
  onSelectSpecies,
  onCompareSpecies,
  onReportSpeciesImage,
  onBackToHome,
  onOpenAddSpecies,
  lastViewedSpeciesId,
  initialScrollTop,
  initialShowMonthBar = false,
  searchTerm: controlledSearchTerm,
  onSearchTermChange,
  forageFilter: controlledForageFilter,
  onForageFilterChange,
  plantTypeFilter: controlledPlantTypeFilter,
  onPlantTypeFilterChange,
  treeSubFilter: controlledTreeSubFilter,
  onTreeSubFilterChange,
  weedSubFilter: controlledWeedSubFilter,
  onWeedSubFilterChange,
  tasteFilter: controlledTasteFilter,
  onTasteFilterChange,
  showTastePills: controlledShowTastePills,
  onShowTastePillsChange,
  onlyFavorites: controlledOnlyFavorites,
  onOnlyFavoritesChange,
  selectedMonthId: controlledSelectedMonthId,
  onSelectedMonthIdChange
}) => {
  const [localSearchTerm, setLocalSearchTerm] = useState('');
  const [localForageFilter, setLocalForageFilter] = useState<'all' | 'High' | 'Medium' | 'Low'>('all');
  const [localPlantTypeFilter, setLocalPlantTypeFilter] = useState<PlantTypeFilterType>('grass');
  const [localTreeSubFilter, setLocalTreeSubFilter] = useState<TreeCategory | 'all'>('all');
  const [localWeedSubFilter, setLocalWeedSubFilter] = useState<WeedCategory | 'all'>('all');
  const [localTasteFilter, setLocalTasteFilter] = useState<TasteFilterType>('all');
  const [localShowTastePills, setLocalShowTastePills] = useState<boolean>(false);
  const [localOnlyFavorites, setLocalOnlyFavorites] = useState<boolean>(false);
  const [localSelectedMonthId, setLocalSelectedMonthId] = useState<number | null>(null);
  const [showMonthBar, setShowMonthBar] = useState<boolean>(
    initialShowMonthBar || (controlledSelectedMonthId !== undefined && controlledSelectedMonthId !== null)
  );

  useEffect(() => {
    if (initialShowMonthBar || (controlledSelectedMonthId !== undefined && controlledSelectedMonthId !== null)) {
      setShowMonthBar(true);
    }
  }, [initialShowMonthBar, controlledSelectedMonthId]);

  const searchTerm = controlledSearchTerm !== undefined ? controlledSearchTerm : localSearchTerm;
  const setSearchTerm = (v: string) => {
    setLocalSearchTerm(v);
    onSearchTermChange?.(v);
  };

  const forageFilter = controlledForageFilter !== undefined ? controlledForageFilter : localForageFilter;
  const setForageFilter = (v: 'all' | 'High' | 'Medium' | 'Low') => {
    setLocalForageFilter(v);
    onForageFilterChange?.(v);
  };

  const plantTypeFilter = controlledPlantTypeFilter !== undefined ? controlledPlantTypeFilter : localPlantTypeFilter;
  const setPlantTypeFilter = (v: PlantTypeFilterType) => {
    setLocalPlantTypeFilter(v);
    onPlantTypeFilterChange?.(v);
  };

  const treeSubFilter = controlledTreeSubFilter !== undefined ? controlledTreeSubFilter : localTreeSubFilter;
  const setTreeSubFilter = (v: TreeCategory | 'all') => {
    setLocalTreeSubFilter(v);
    onTreeSubFilterChange?.(v);
  };

  const weedSubFilter = controlledWeedSubFilter !== undefined ? controlledWeedSubFilter : localWeedSubFilter;
  const setWeedSubFilter = (v: WeedCategory | 'all') => {
    setLocalWeedSubFilter(v);
    onWeedSubFilterChange?.(v);
  };

  const tasteFilter = controlledTasteFilter !== undefined ? controlledTasteFilter : localTasteFilter;
  const setTasteFilter = (v: TasteFilterType) => {
    setLocalTasteFilter(v);
    onTasteFilterChange?.(v);
  };

  const showTastePills = controlledShowTastePills !== undefined ? controlledShowTastePills : localShowTastePills;
  const setShowTastePills = (v: boolean) => {
    setLocalShowTastePills(v);
    onShowTastePillsChange?.(v);
  };

  const onlyFavorites = controlledOnlyFavorites !== undefined ? controlledOnlyFavorites : localOnlyFavorites;
  const setOnlyFavorites = (v: boolean) => {
    setLocalOnlyFavorites(v);
    onOnlyFavoritesChange?.(v);
  };

  const selectedMonthId = controlledSelectedMonthId !== undefined ? controlledSelectedMonthId : localSelectedMonthId;
  const setSelectedMonthId = (v: number | null) => {
    setLocalSelectedMonthId(v);
    onSelectedMonthIdChange?.(v);
  };

  // Favorites state persisted in localStorage
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('fav_species_ids');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const toggleFavorite = (speciesId: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setFavorites((prev) => {
      const updated = prev.includes(speciesId)
        ? prev.filter((id) => id !== speciesId)
        : [...prev, speciesId];
      try {
        localStorage.setItem('fav_species_ids', JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
  };

  // Restore scroll position when returning back from SpeciesDetail
  React.useEffect(() => {
    if (lastViewedSpeciesId) {
      const el = document.getElementById(`species-card-${lastViewedSpeciesId}`);
      if (el) {
        const timer = setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-4', 'ring-[#2E7D32]/50');
          setTimeout(() => {
            el.classList.remove('ring-4', 'ring-[#2E7D32]/50');
          }, 2500);
        }, 80);
        return () => clearTimeout(timer);
      } else if (initialScrollTop && initialScrollTop > 0) {
        window.scrollTo({ top: initialScrollTop, behavior: 'instant' });
      }
    }
  }, [lastViewedSpeciesId, initialScrollTop]);

  // Strict helpers: Is this species Weed, Forest Tree, Medicinal, Legume (Fabaceae), or Grass (Poaceae)?
  const isTreeSpecies = (sp: GrassSpecies): boolean => sp.plantType === 'tree';
  const isMedicinalSpecies = (sp: GrassSpecies): boolean => sp.plantType === 'medicinal';
  const isWeedSpecies = (sp: GrassSpecies): boolean => sp.plantType === 'weed';

  const isLegumeSpecies = (sp: GrassSpecies): boolean => {
    if (isMedicinalSpecies(sp) || isTreeSpecies(sp) || isWeedSpecies(sp)) return false;
    if (sp.plantType === 'legume') return true;
    const fam = (sp.family || '').toLowerCase();
    if (fam.includes('fab') || fam.includes('legum')) return true;
    const id = sp.id.toLowerCase();
    const sci = sp.scientificName.toLowerCase();
    return (
      id.includes('stylosanthes') || sci.includes('stylosanthes') ||
      id.includes('clitoria') || sci.includes('clitoria') ||
      id.includes('alysicarpus') || sci.includes('alysicarpus') ||
      id.includes('desmodium') || sci.includes('desmodium') ||
      id.includes('vigna') || sci.includes('vigna') ||
      id.includes('crotalaria') || sci.includes('crotalaria') ||
      id.includes('indigofera') || sci.includes('indigofera') ||
      id.includes('rhynchosia') || sci.includes('rhynchosia') ||
      id.includes('sesbania') || sci.includes('sesbania') ||
      id.includes('mucuna') || sci.includes('mucuna') ||
      id.includes('cajanus') || sci.includes('cajanus') ||
      id.includes('teramnus') || sci.includes('teramnus') ||
      id.includes('canavalia') || sci.includes('canavalia') ||
      id.includes('lablab') || sci.includes('lablab')
    );
  };

  const matchesActiveCategory = (sp: GrassSpecies): boolean => {
    const isTree = isTreeSpecies(sp);
    const isMed = isMedicinalSpecies(sp);
    const isWeed = isWeedSpecies(sp);
    const isLeg = isLegumeSpecies(sp);
    if (plantTypeFilter === 'tree') return isTree;
    if (plantTypeFilter === 'medicinal') return isMed;
    if (plantTypeFilter === 'weed') return isWeed;
    if (plantTypeFilter === 'legume') return isLeg;
    return !isTree && !isMed && !isWeed && !isLeg;
  };

  // Filter logic (strictly separated by category, search across Marathi, English, scientific name & local names)
  const filteredSpecies = useMemo(() => {
    return species.filter((sp) => {
      if (!matchesActiveCategory(sp)) return false;

      // Favorites only filter within active separate category
      if (onlyFavorites && !favorites.includes(sp.id)) return false;

      // Forest tree sub-category filter (Fruiting, Timber, Flowering/Nectar, Medicinal/Gum, Ficus Keystone)
      if (plantTypeFilter === 'tree' && treeSubFilter !== 'all') {
        if (sp.treeCategory !== treeSubFilter) return false;
      }

      // Weed habitat/type subfilter
      if (plantTypeFilter === 'weed' && weedSubFilter !== 'all') {
        if (sp.weedCategory !== weedSubFilter) return false;
      }

      // Forage filters apply strictly to fodder grasses/legumes; Taste filter strictly applies ONLY to grasses
      if (plantTypeFilter === 'grass' || plantTypeFilter === 'legume') {
        if (forageFilter === 'High' && sp.palatability !== 'High') return false;
        if (forageFilter === 'Medium' && sp.palatability !== 'Medium') return false;
        if (forageFilter === 'Low' && (sp.palatability === 'High' || sp.palatability === 'Medium')) return false;

        if (plantTypeFilter === 'grass' && tasteFilter !== 'all') {
          const taste = getSpeciesTasteProfile(sp);
          if (tasteFilter === 'sweet') {
            if (taste.dominantNote !== 'sweet' && taste.dominantNote !== 'succulent') return false;
          } else if (tasteFilter === 'succulent') {
            if (taste.dominantNote !== 'succulent' && taste.dominantNote !== 'sweet') return false;
          } else if (taste.dominantNote !== tasteFilter) {
            return false;
          }
        }
      }

      // Month filter (shared with Home Seasonal Notifications)
      if (selectedMonthId !== null) {
        if (!matchesSpeciesMonth(sp, selectedMonthId)) return false;
      }

      // Search match
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();
      return (
        sp.marathiName.toLowerCase().includes(term) ||
        sp.englishName.toLowerCase().includes(term) ||
        sp.scientificName.toLowerCase().includes(term) ||
        (sp.tribe && sp.tribe.toLowerCase().includes(term)) ||
        (sp.family && sp.family.toLowerCase().includes(term)) ||
        sp.localNames.some((l) => l.toLowerCase().includes(term))
      );
    });
  }, [species, searchTerm, forageFilter, plantTypeFilter, treeSubFilter, weedSubFilter, tasteFilter, onlyFavorites, favorites, selectedMonthId]);

  // Priority Sorting (Most Important to Less Important):
  // 1. Favorited species ALWAYS appear FIRST to user
  // 2. High importance climax restoration grasses & forest legumes (Marvel, Pawana, Dongari, Anjan, Kusal, Stylo, Clitoria, etc.)
  // 3. High palatability forage
  // 4. Moderate palatability
  // 5. Coarse/pioneer grasses & aquatic weeds at the bottom
  const sortedSpecies = useMemo(() => {
    return [...filteredSpecies].sort((a, b) => {
      const aFav = favorites.includes(a.id);
      const bFav = favorites.includes(b.id);
      const scoreA = getSpeciesImportanceScore(a, aFav);
      const scoreB = getSpeciesImportanceScore(b, bFav);
      if (scoreA !== scoreB) {
        return scoreB - scoreA;
      }
      return a.marathiName.localeCompare(b.marathiName);
    });
  }, [filteredSpecies, favorites]);

  // Selected month preview species within the active separate category
  const selectedMonthPreviewGrasses = useMemo(() => {
    if (selectedMonthId === null) return [];
    return species
      .filter((sp) => matchesActiveCategory(sp) && matchesSpeciesMonth(sp, selectedMonthId))
      .slice(0, 8);
  }, [species, selectedMonthId, plantTypeFilter]);

  const activeMonth = selectedMonthId !== null ? MONTHS_DATA.find((m) => m.id === selectedMonthId) : null;

  return (
    <div className="space-y-4 max-w-6xl mx-auto pb-24 animate-in fade-in duration-150">
      {/* Top Breadcrumb Row: Glassmorphic Back to Home + Month + Add */}
      {onBackToHome && (
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-2xl glass-card glass-card-hover text-[#14452F] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{currentLang === 'mr' ? 'मुख्यपान' : currentLang === 'hi' ? 'मुख्य पृष्ठ' : 'Home'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMonthBar(!showMonthBar)}
              className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                showMonthBar || selectedMonthId !== null
                  ? 'bg-[#14452F] text-white shadow-sm'
                  : 'glass-card glass-card-hover text-[#263C2E]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>
                {activeMonth
                  ? (currentLang === 'mr' ? activeMonth.shortMr : currentLang === 'hi' ? activeMonth.shortHi : activeMonth.shortEn)
                  : (currentLang === 'mr' ? 'महिना' : currentLang === 'hi' ? 'माह' : 'Month')}
              </span>
            </button>

            {onOpenAddSpecies && (
              <button
                type="button"
                onClick={onOpenAddSpecies}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-2xl glass-card glass-card-hover text-[#14452F] text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{currentLang === 'mr' ? 'जोडा' : currentLang === 'hi' ? 'जोड़ें' : 'Add'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compact Frosted Glass Sticky Search + Primary Plant Type Switcher */}
      <div className="sticky top-[56px] sm:top-[64px] z-30 glass-sticky-bar -mx-2 px-2 sm:mx-0 sm:px-3 pt-2 pb-2.5 space-y-2.5 rounded-b-3xl border-b border-white/75 shadow-[0_8px_24px_-12px_rgba(16,56,38,0.14)]">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#3B5745] pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={
              currentLang === 'mr'
                ? 'प्रजाती शोधा (उदा. मारवेल, सागवान, गुळवेल, Dichanthium)...'
                : currentLang === 'hi'
                ? 'प्रजाति खोजें (उदा. मारवेल, सागौन, गिलोय, Dichanthium)...'
                : 'Search species (e.g. Marvel, Teak, Dichanthium)...'
            }
            className="w-full pl-11 pr-10 h-11 sm:h-12 rounded-2xl bg-white/85 backdrop-blur-md text-[#14261C] placeholder:text-[#6B7E71] border border-white/95 shadow-[inset_0_1px_2px_rgba(16,56,38,0.05)] focus:outline-none focus:ring-2 focus:ring-[#14452F]/30 focus:bg-white text-sm transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-xl text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors cursor-pointer"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Single-row scrollable Separate Primary Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            onClick={() => {
              setPlantTypeFilter('grass');
              setForageFilter('all');
            }}
            className={`px-3.5 min-h-[38px] rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              plantTypeFilter === 'grass'
                ? 'bg-[#14452F] text-white shadow-sm'
                : 'bg-white/75 text-[#23392B] border border-white/90 hover:bg-white'
            }`}
          >
            <Sprout className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? 'गवत' : currentLang === 'hi' ? 'घास' : 'Grasses'}</span>
            <span className="text-[10.5px] opacity-85 font-mono tabular-nums">({toMarathiNumerals(species.filter(s => !isLegumeSpecies(s) && !isMedicinalSpecies(s) && !isTreeSpecies(s) && !isWeedSpecies(s)).length)})</span>
          </button>

          <button
            onClick={() => {
              setPlantTypeFilter('legume');
              setForageFilter('all');
              setTasteFilter('all');
              setShowTastePills(false);
            }}
            className={`px-3.5 min-h-[38px] rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              plantTypeFilter === 'legume'
                ? 'bg-[#14452F] text-white shadow-sm'
                : 'bg-white/75 text-[#23392B] border border-white/90 hover:bg-white'
            }`}
          >
            <Leaf className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? 'द्विदल शिंबी' : currentLang === 'hi' ? 'दलहनी' : 'Legumes'}</span>
            <span className="text-[10.5px] opacity-85 font-mono tabular-nums">({toMarathiNumerals(species.filter(s => isLegumeSpecies(s)).length)})</span>
          </button>

          <button
            onClick={() => {
              setPlantTypeFilter('medicinal');
              setForageFilter('all');
              setTasteFilter('all');
              setShowTastePills(false);
            }}
            className={`px-3.5 min-h-[38px] rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              plantTypeFilter === 'medicinal'
                ? 'bg-teal-800 text-white shadow-sm'
                : 'bg-white/75 text-teal-950 border border-white/90 hover:bg-white'
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? 'वनौषधी' : currentLang === 'hi' ? 'औषधीय' : 'Medicinal'}</span>
            <span className="text-[10.5px] opacity-85 font-mono tabular-nums">({toMarathiNumerals(species.filter(s => isMedicinalSpecies(s)).length)})</span>
          </button>

          <button
            onClick={() => {
              setPlantTypeFilter('tree');
              setForageFilter('all');
              setTasteFilter('all');
              setShowTastePills(false);
            }}
            className={`px-3.5 min-h-[38px] rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              plantTypeFilter === 'tree'
                ? 'bg-amber-900 text-white shadow-sm'
                : 'bg-white/75 text-amber-950 border border-white/90 hover:bg-white'
            }`}
          >
            <TreePine className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? 'वनवृक्ष' : currentLang === 'hi' ? 'वन वृक्ष' : 'Forest Trees'}</span>
            <span className="text-[10.5px] opacity-85 font-mono tabular-nums">({toMarathiNumerals(species.filter(s => isTreeSpecies(s)).length)})</span>
          </button>

          <button
            onClick={() => {
              setPlantTypeFilter('weed');
              setForageFilter('all');
              setTasteFilter('all');
              setShowTastePills(false);
            }}
            className={`px-3.5 min-h-[38px] rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              plantTypeFilter === 'weed'
                ? 'bg-rose-800 text-white shadow-sm'
                : 'bg-white/75 text-rose-950 border border-white/90 hover:bg-white'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? 'तणे' : currentLang === 'hi' ? 'खरपतवार' : 'Weeds'}</span>
            <span className="text-[10.5px] opacity-85 font-mono tabular-nums">({toMarathiNumerals(species.filter(s => isWeedSpecies(s)).length)})</span>
          </button>

          <button
            onClick={() => setOnlyFavorites(!onlyFavorites)}
            className={`px-3 min-h-[36px] rounded-xl text-[11.5px] font-semibold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              onlyFavorites
                ? 'bg-[#10B981] text-white shadow-sm ring-1 ring-emerald-500'
                : 'bg-white/90 text-[#23392B] border border-emerald-900/12 hover:bg-white'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-white text-white' : favorites.length > 0 ? 'fill-emerald-500 text-emerald-500' : ''}`} />
            <span>{currentLang === 'mr' ? 'आवडते' : 'Fav'} ({toMarathiNumerals(favorites.length)})</span>
          </button>

          {plantTypeFilter === 'grass' && (
            <button
              onClick={() => setShowTastePills(!showTastePills)}
              className={`px-3.5 min-h-[38px] rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
                tasteFilter !== 'all' || showTastePills
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white/75 text-amber-950 border border-white/90 hover:bg-white'
              }`}
              title={currentLang === 'mr' ? 'गवत चव वर्गीकरण' : currentLang === 'hi' ? 'स्वाद के अनुसार वर्गीकरण' : 'Filter by Taste Profile'}
            >
              <Droplets className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'चव' : currentLang === 'hi' ? 'स्वाद' : 'Taste'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Secondary Filter Strip: Glassmorphic Context Panel per Category */}
      <div className="space-y-2.5">
        {plantTypeFilter === 'medicinal' ? (
          <div className="glass-card p-3.5 rounded-[22px] flex flex-wrap items-center justify-between gap-2 text-xs text-teal-950">
            <div className="flex items-center space-x-2">
              <HeartPulse className="w-4 h-4 text-teal-700 shrink-0" />
              <span className="font-bold">
                {currentLang === 'mr'
                  ? `महाराष्ट्रातील ${toMarathiNumerals(species.filter(isMedicinalSpecies).length)} प्रमुख वनौषधी प्रजाती — प्रत्येक नोंदीत स्वतंत्र औषधी उपयोग व खबरदारी विभाग.`
                  : `${species.filter(isMedicinalSpecies).length} Medicinal Flora Taxa — Dedicated ethnobotanical uses, preparation & safety monographs.`}
              </span>
            </div>
          </div>
        ) : plantTypeFilter === 'tree' ? (
          (() => {
            const allTrees = species.filter(isTreeSpecies);
            const treeCategories: Array<{
              id: TreeCategory | 'all';
              labelMr: string;
              labelHi: string;
              labelEn: string;
              count: number;
            }> = [
              { id: 'all', labelMr: 'सर्व वनवृक्ष', labelHi: 'सभी वृक्ष', labelEn: 'All Trees', count: allTrees.length },
              { id: 'fruiting', labelMr: 'फळवृक्ष', labelHi: 'फलदार वृक्ष', labelEn: 'Fruiting Trees', count: allTrees.filter(t => t.treeCategory === 'fruiting').length },
              { id: 'timber', labelMr: 'इमारती व लाकूड', labelHi: 'इमारती लकड़ी', labelEn: 'Timber & Hardwoods', count: allTrees.filter(t => t.treeCategory === 'timber').length },
              { id: 'flowering_nectar', labelMr: 'फुलझाडे व मध', labelHi: 'फूल व मधु', labelEn: 'Flowering & Nectar', count: allTrees.filter(t => t.treeCategory === 'flowering_nectar').length },
              { id: 'medicinal_gum', labelMr: 'औषधी व डिंक', labelHi: 'औषधीय व गोंद', labelEn: 'Medicinal & Gum', count: allTrees.filter(t => t.treeCategory === 'medicinal_gum').length },
              { id: 'ficus_keystone', labelMr: 'वड-पिंपळ-उंबर', labelHi: 'बरगद-पीपल', labelEn: 'Ficus Keystone', count: allTrees.filter(t => t.treeCategory === 'ficus_keystone').length },
            ];
            return (
              <div className="glass-card p-3 sm:p-3.5 rounded-[22px] space-y-2 text-xs text-amber-950">
                <div className="flex items-center space-x-2">
                  <TreePine className="w-4 h-4 text-emerald-800 shrink-0" />
                  <span className="font-bold">
                    {currentLang === 'mr'
                      ? `${toMarathiNumerals(allTrees.length)} प्रमुख वनवृक्ष — ३ ऋतुचक्र स्वरूप, साल, पर्ण, पुष्प, फळ व वन्यजीव संबंध.`
                      : `${allTrees.length} Forest Tree Monographs — 3-season phenology, bark, foliage, floral & wildlife associations.`}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {treeCategories.map((tc) => (
                    <button
                      key={tc.id}
                      onClick={() => setTreeSubFilter(tc.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center space-x-1 ${
                        treeSubFilter === tc.id
                          ? 'bg-amber-900 text-white shadow-xs'
                          : 'bg-white text-amber-950 border border-amber-300/80 hover:bg-amber-100/60'
                      }`}
                    >
                      <span>{currentLang === 'mr' ? tc.labelMr : currentLang === 'hi' ? tc.labelHi : tc.labelEn}</span>
                      <span className="text-[10px] opacity-85 font-mono">({toMarathiNumerals(tc.count)})</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()
        ) : plantTypeFilter === 'weed' ? (
          (() => {
            const allWeeds = species.filter(isWeedSpecies);
            const weedCategories: Array<{
              id: WeedCategory | 'all';
              labelMr: string;
              labelHi: string;
              labelEn: string;
              count: number;
            }> = [
              { id: 'all', labelMr: 'सर्व तणे', labelHi: 'सभी खरपतवार', labelEn: 'All Weeds', count: allWeeds.length },
              { id: 'invasive_forest', labelMr: 'जंगल व कुरण', labelHi: 'जंगल व चरागाह', labelEn: 'Forest & Meadow', count: allWeeds.filter(w => w.weedCategory === 'invasive_forest').length },
              { id: 'kharif_crop', labelMr: 'खरीप तण', labelHi: 'खरीफ खरपतवार', labelEn: 'Kharif Crop', count: allWeeds.filter(w => w.weedCategory === 'kharif_crop').length },
              { id: 'rabi_crop', labelMr: 'रब्बी व फळबाग', labelHi: 'रबी व बागवानी', labelEn: 'Rabi & Orchard', count: allWeeds.filter(w => w.weedCategory === 'rabi_crop').length },
              { id: 'fallow_wasteland', labelMr: 'पडीक जमीन', labelHi: 'परती भूमि', labelEn: 'Wasteland', count: allWeeds.filter(w => w.weedCategory === 'fallow_wasteland').length },
              { id: 'parasitic', labelMr: 'परजीवी तण', labelHi: 'परजीवी', labelEn: 'Parasitic', count: allWeeds.filter(w => w.weedCategory === 'parasitic').length },
              { id: 'aquatic', labelMr: 'पाणतण', labelHi: 'जलीय', labelEn: 'Aquatic', count: allWeeds.filter(w => w.weedCategory === 'aquatic').length },
            ];
            return (
              <div className="glass-card p-3 sm:p-3.5 rounded-[22px] space-y-2 text-xs text-rose-950">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
                  <span className="font-bold">
                    {currentLang === 'mr'
                      ? `${toMarathiNumerals(allWeeds.length)} प्रमुख आक्रमक व क्षेत्रीय तण प्रजाती — निदान लक्षणे, परिसंस्था परिणाम व एकात्मिक नियंत्रण.`
                      : `${allWeeds.length} Invasive & Weed Taxa — Forest invasives, crop, parasitic & aquatic weeds with impact and management.`}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {weedCategories.map((wc) => (
                    <button
                      key={wc.id}
                      onClick={() => setWeedSubFilter(wc.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center space-x-1 ${
                        weedSubFilter === wc.id
                          ? 'bg-rose-800 text-white shadow-xs'
                          : 'bg-white text-rose-950 border border-rose-200 hover:bg-rose-100/60'
                      }`}
                    >
                      <span>{currentLang === 'mr' ? wc.labelMr : currentLang === 'hi' ? wc.labelHi : wc.labelEn}</span>
                      <span className="text-[10px] opacity-85 font-mono">({toMarathiNumerals(wc.count)})</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()
        ) : (() => {
          const baseForType = species.filter(s => {
            if (plantTypeFilter === 'grass') return !isLegumeSpecies(s) && !isMedicinalSpecies(s) && !isTreeSpecies(s) && !isWeedSpecies(s);
            return isLegumeSpecies(s);
          });

          const highCount = baseForType.filter(s => s.palatability === 'High').length;
          const medCount = baseForType.filter(s => s.palatability === 'Medium').length;
          const lowCount = baseForType.filter(s => s.palatability !== 'High' && s.palatability !== 'Medium').length;

          const scopeLabel = plantTypeFilter === 'grass'
            ? (currentLang === 'mr' ? 'गवत चारा प्रत' : 'Grass Forage Grade')
            : (currentLang === 'mr' ? 'द्विदल चारा प्रत' : 'Legume Forage Grade');

          return (
            <div className="glass-card p-2.5 sm:p-3 rounded-[22px] flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-[#1B5E20] px-1 shrink-0 flex items-center space-x-1">
                {plantTypeFilter === 'grass' ? <Sprout className="w-3.5 h-3.5" /> : <Leaf className="w-3.5 h-3.5" />}
                <span>{scopeLabel}:</span>
              </span>

              <button
                onClick={() => setForageFilter('all')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  forageFilter === 'all'
                    ? 'bg-[#2E7D32] text-white shadow-xs'
                    : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-50'
                }`}
              >
                {currentLang === 'mr' ? 'सर्व प्रत' : 'All Grades'} ({toMarathiNumerals(baseForType.length)})
              </button>

              <button
                onClick={() => setForageFilter(forageFilter === 'High' ? 'all' : 'High')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1 ${
                  forageFilter === 'High'
                    ? 'bg-[#2E7D32] text-white shadow-xs ring-1 ring-[#1B5E20]'
                    : 'bg-white text-emerald-900 border border-emerald-300 hover:bg-emerald-50'
                }`}
              >
                <span>{currentLang === 'mr' ? 'उच्च प्रतीचा चारा' : 'High Palatability'}</span>
                <span className="text-[10px] opacity-90 font-mono">({toMarathiNumerals(highCount)})</span>
              </button>

              <button
                onClick={() => setForageFilter(forageFilter === 'Medium' ? 'all' : 'Medium')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1 ${
                  forageFilter === 'Medium'
                    ? 'bg-[#F9A825] text-stone-950 shadow-xs ring-1 ring-amber-500'
                    : 'bg-white text-amber-900 border border-amber-300 hover:bg-amber-50'
                }`}
              >
                <span>{currentLang === 'mr' ? 'मध्यम चारा' : 'Moderate Forage'}</span>
                <span className="text-[10px] opacity-90 font-mono">({toMarathiNumerals(medCount)})</span>
              </button>

              <button
                onClick={() => setForageFilter(forageFilter === 'Low' ? 'all' : 'Low')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1 ${
                  forageFilter === 'Low'
                    ? 'bg-stone-700 text-white shadow-xs ring-1 ring-stone-900'
                    : 'bg-white text-stone-700 border border-stone-300 hover:bg-stone-50'
                }`}
              >
                <span>{currentLang === 'mr' ? 'कमी / अखाद्य' : 'Low / Non-palatable'}</span>
                <span className="text-[10px] opacity-90 font-mono">({toMarathiNumerals(lowCount)})</span>
              </button>
            </div>
          );
        })()}

        {/* Expandable/Sticky Taste Sub-Pills Bar (Strictly Grasses Only) */}
        {plantTypeFilter === 'grass' && (showTastePills || tasteFilter !== 'all') && (
          <div className="flex flex-wrap items-center gap-1.5 p-2.5 glass-card rounded-[22px] animate-in fade-in duration-150">
            <span className="text-[11px] font-bold text-amber-900 px-1 flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'चव प्रोफाईल:' : 'Organoleptic Note:'}</span>
            </span>
            {[
              { id: 'all', labelMr: 'सर्व चवी', labelEn: 'All Notes' },
              { id: 'sweet', labelMr: 'गोडसर', labelEn: 'Sweet' },
              { id: 'succulent', labelMr: 'रसाळ', labelEn: 'Succulent' },
              { id: 'aromatic', labelMr: 'सुगंधी', labelEn: 'Aromatic' },
              { id: 'protein_rich', labelMr: 'प्रोटीनयुक्त', labelEn: 'Protein-rich' },
              { id: 'starchy', labelMr: 'पिठाळ / दाणेदार', labelEn: 'Starchy' },
              { id: 'astringent', labelMr: 'तुरट / तंतुमय', labelEn: 'Astringent' },
            ].map((t) => {
              const isSelected = tasteFilter === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTasteFilter(t.id as any)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-700 text-white shadow-xs'
                      : 'bg-white text-stone-700 border border-amber-200 hover:bg-amber-100/50'
                  }`}
                >
                  {currentLang === 'mr' ? t.labelMr : t.labelEn}
                </button>
              );
            })}
            {tasteFilter !== 'all' && (
              <button
                onClick={() => setTasteFilter('all')}
                className="text-[10px] text-amber-900 underline font-bold px-1.5 ml-auto"
              >
                {currentLang === 'mr' ? 'रीसेट' : 'Reset'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Collapsible Monthly Phenology Bar (Opened via Month toggle or Home Calendar tile) */}
      {showMonthBar && (
      <div className="glass-card rounded-[28px] p-4 sm:p-5 space-y-3 animate-in fade-in duration-150">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-8 h-8 rounded-xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800">
              <Calendar className="w-4 h-4" />
            </span>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-stone-900 flex items-center space-x-1.5">
                <span>
                  {currentLang === 'mr'
                    ? 'मासिक फुलोरा व बीज धारणा दिनदर्शिका'
                    : currentLang === 'hi'
                    ? 'मासिक पुष्पन एवं बीज धारण कैलेंडर'
                    : 'Monthly Phenology & Seed Calendar'}
                </span>
              </h4>
              <p className="text-[11px] text-stone-500">
                {currentLang === 'mr'
                  ? 'महिना निवडून संबंधित काळात फुलोऱ्यात व बीजपक्वतेत असणाऱ्या प्रजाती पहा'
                  : 'Select a month to inspect taxa currently in flowering or seed-set phase'}
              </p>
            </div>
          </div>

          {selectedMonthId !== null && (
            <button
              onClick={() => setSelectedMonthId(null)}
              className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200"
            >
              {currentLang === 'mr' ? 'सर्व महिने' : 'Show All'}
            </button>
          )}
        </div>

        {/* 12-Month Horizontal Scrollable Selector Strip */}
        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar pb-1">
          {MONTHS_DATA.map((m) => {
            const isSelected = selectedMonthId === m.id;
            const shortName = currentLang === 'mr' ? m.shortMr : currentLang === 'hi' ? m.shortHi : m.shortEn;
            const phaseLabel =
              m.status === 'flower_and_seed'
                ? (currentLang === 'mr' ? 'फूल·बीज' : 'Fl·Sd')
                : m.status === 'flower'
                ? (currentLang === 'mr' ? 'फुलोरा' : 'Bloom')
                : m.status === 'seed'
                ? (currentLang === 'mr' ? 'बियाणे' : 'Seed')
                : (currentLang === 'mr' ? 'पालवी' : 'Leaf');

            return (
              <button
                key={m.id}
                onClick={() => setSelectedMonthId(isSelected ? null : m.id)}
                className={`flex flex-col items-center justify-center min-w-[58px] py-1.5 px-2 rounded-2xl border text-xs transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#1B5E20] text-white border-[#1B5E20] shadow-md scale-105'
                    : 'bg-[#FAF8F0] hover:bg-stone-100 text-stone-700 border-[#E0E8DD]'
                }`}
                title={currentLang === 'mr' ? m.nameMr : m.nameEn}
              >
                <span className="font-bold text-[11px] tracking-tight">{shortName}</span>
                <span className={`text-[9px] font-semibold ${isSelected ? 'text-amber-200' : 'text-[#4C6B59]'}`}>
                  {phaseLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Month Preview Gallery (Flower & Seed Pictures Bar) */}
        {activeMonth && (
          <div className="bg-[#FAF8F0] rounded-2xl p-3 border border-emerald-300/60 space-y-2.5 animate-in fade-in duration-150">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#1B5E20] flex items-center space-x-1.5">
                <Flower2 className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>
                  {currentLang === 'mr' ? activeMonth.nameMr : activeMonth.nameEn}: {currentLang === 'mr' ? activeMonth.seasonContextMr : activeMonth.seasonContextEn}
                </span>
              </span>
              <span className="text-[11px] text-stone-500 font-medium">
                {toMarathiNumerals(selectedMonthPreviewGrasses.length)} {currentLang === 'mr' ? 'प्रजाती सक्रिय' : 'active species'}
              </span>
            </div>

            {/* Horizontal Scroll of Botanical Photos for This Month */}
            <div className="flex items-center space-x-2.5 overflow-x-auto no-scrollbar py-1">
              {selectedMonthPreviewGrasses.map((sp) => {
                const curatedRaw = getCuratedPhotoForSpecies(sp.id, sp.scientificName);
                const curated =
                  curatedRaw &&
                  !dbService.isBadOrBrokenImageUrl(curatedRaw.photoUrl, sp.id) &&
                  !dbService.isBadOrBrokenImageUrl(curatedRaw.thumbnailUrl, sp.id)
                    ? curatedRaw
                    : null;
                const cleanCachedForMonth = cachedPhotos.filter(
                  (p) =>
                    p.speciesId === sp.id &&
                    p.url &&
                    !dbService.isBadOrBrokenImageUrl(p.url, sp.id) &&
                    !(p.thumbnailUrl && dbService.isBadOrBrokenImageUrl(p.thumbnailUrl, sp.id))
                );
                const realMonthDefault =
                  sp.defaultPhotoUrl && !dbService.isBadOrBrokenImageUrl(sp.defaultPhotoUrl, sp.id)
                    ? sp.defaultPhotoUrl
                    : '';
                const monthSvg = generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName);
                const monthCandidates: Array<{ src: string; score: number }> = cleanCachedForMonth.map((p) => ({
                  src: p.thumbnailUrl || p.url,
                  score: getBotanicalPhotoPriorityScore(p)
                }));
                if (curated) {
                  monthCandidates.push({
                    src: curated.thumbnailUrl || curated.photoUrl,
                    score: getBotanicalPhotoPriorityScore(curated)
                  });
                }
                if (realMonthDefault) {
                  monthCandidates.push({
                    src: realMonthDefault,
                    score: getBotanicalPhotoPriorityScore({ url: realMonthDefault, attribution: sp.photoAttribution })
                  });
                }
                monthCandidates.sort((a, b) => b.score - a.score);
                const photoSrc = monthCandidates[0]?.src || monthSvg;

                return (
                  <div
                    key={sp.id}
                    onClick={() => onSelectSpecies(sp)}
                    className="shrink-0 w-28 bg-white rounded-xl border border-stone-200 overflow-hidden shadow-2xs hover:border-[#14452F] cursor-pointer group transition-all"
                  >
                    <div className="h-18 bg-stone-100 overflow-hidden relative">
                      <CachedImg
                        src={photoSrc}
                        alt={sp.marathiName}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.currentTarget;
                          const fallbackCurated = curated ? (curated.thumbnailUrl || curated.photoUrl) : '';
                          if (fallbackCurated && target.src !== fallbackCurated && !dbService.isBadOrBrokenImageUrl(fallbackCurated, sp.id)) {
                            target.src = fallbackCurated;
                          } else if (target.src !== monthSvg) {
                            target.onerror = null;
                            target.src = monthSvg;
                          }
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                      <span className="absolute bottom-1 right-1 bg-black/70 text-white w-5 h-5 rounded-md flex items-center justify-center">
                        {isTreeSpecies(sp) ? <TreePine className="w-3 h-3" /> : isMedicinalSpecies(sp) ? <HeartPulse className="w-3 h-3" /> : isWeedSpecies(sp) ? <AlertTriangle className="w-3 h-3" /> : <Sprout className="w-3 h-3" />}
                      </span>
                    </div>
                    <div className="p-1.5">
                      <p className="font-bold text-[11px] text-stone-800 truncate">
                        {currentLang === 'en' ? sp.englishName : sp.marathiName}
                      </p>
                      <p className="text-[9.5px] text-stone-500 italic truncate">
                        {sp.scientificName}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      )}

      {/* Results Count & Pench-First Ordering Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#465E4F] px-1 font-semibold">
        <span>
          {currentLang === 'mr'
            ? `एकूण प्रजाती: ${toMarathiNumerals(sortedSpecies.length)} उपलब्ध · पेंच स्थानिक प्रथम`
            : currentLang === 'hi'
            ? `कुल प्रजातियाँ: ${toMarathiNumerals(sortedSpecies.length)} · पेंच स्थानीय प्रथम`
            : `Showing ${sortedSpecies.length} species · Pench local first`}
        </span>
        {selectedMonthId !== null && activeMonth && (
          <span className="text-[#14452F] font-bold inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? activeMonth.nameMr : activeMonth.nameEn} {currentLang === 'mr' ? 'ऋतुचक्र' : 'Phenology'}</span>
          </span>
        )}
      </div>

      {/* Responsive 2-Column Glassmorphic Species Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {sortedSpecies.map((sp) => {
          const isTree = isTreeSpecies(sp);
          const isMed = isMedicinalSpecies(sp);
          const isWeed = isWeedSpecies(sp);
          const isLegume = isLegumeSpecies(sp);
          const forageBadgeClass = getForageBadgeClass(sp.palatability);
          const localizedPalatability =
            palatabilityTranslations[sp.palatability]?.[currentLang] || sp.palatability;
          const localizedSeasonStr = localizeSeason(sp.floweringSeason, currentLang);
          const tactileFeelStr = getTactileFeelText(sp.leafBladeFeel, currentLang);
          const isPenchLocal = isPenchLocalSpecies(sp);
          const isLocal = isLocalMaharashtraGrass(sp);
          const tasteProfile = getSpeciesTasteProfile(sp);

          const curatedRaw = getCuratedPhotoForSpecies(sp.id, sp.scientificName);
          const curated =
            curatedRaw &&
            !dbService.isBadOrBrokenImageUrl(curatedRaw.photoUrl, sp.id) &&
            !dbService.isBadOrBrokenImageUrl(curatedRaw.thumbnailUrl, sp.id)
              ? curatedRaw
              : null;
          const cleanCachedList = cachedPhotos.filter(
            (p) =>
              p.speciesId === sp.id &&
              p.url &&
              !dbService.isBadOrBrokenImageUrl(p.url, sp.id) &&
              !(p.thumbnailUrl && dbService.isBadOrBrokenImageUrl(p.thumbnailUrl, sp.id))
          );
          const realDefaultPhoto =
            sp.defaultPhotoUrl && !dbService.isBadOrBrokenImageUrl(sp.defaultPhotoUrl, sp.id)
              ? sp.defaultPhotoUrl
              : '';
          const svgFallback = generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName);
          const cardCandidates: Array<{ src: string; score: number; isManual?: boolean }> = cleanCachedList.map((p) => ({
            src: p.isManualUpload ? p.url : (p.thumbnailUrl || p.url),
            score: getBotanicalPhotoPriorityScore(p),
            isManual: p.isManualUpload
          }));
          if (curated) {
            cardCandidates.push({
              src: curated.thumbnailUrl || curated.photoUrl,
              score: getBotanicalPhotoPriorityScore(curated)
            });
          }
          if (realDefaultPhoto) {
            cardCandidates.push({
              src: realDefaultPhoto,
              score: getBotanicalPhotoPriorityScore({ url: realDefaultPhoto, attribution: sp.photoAttribution })
            });
          }
          cardCandidates.sort((a, b) => b.score - a.score);
          const topCandidate = cardCandidates[0];
          const cardPhotoUrl = topCandidate?.src || svgFallback;

          return (
            <div
              key={sp.id}
              id={`species-card-${sp.id}`}
              onClick={() => onSelectSpecies(sp)}
              className="glass-card glass-card-hover rounded-[24px] cursor-pointer overflow-hidden flex select-none group p-2.5 sm:p-3 gap-3"
            >
              {/* Rounded Inset Botanical Photo Thumbnail */}
              <div className="w-24 sm:w-28 min-h-[116px] self-stretch shrink-0 rounded-2xl bg-stone-100 overflow-hidden relative border border-white/80 shadow-xs">
                <CachedImg
                  src={cardPhotoUrl}
                  alt={sp.marathiName}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (
                      curated?.thumbnailUrl &&
                      img.src !== curated.thumbnailUrl &&
                      !dbService.isBadOrBrokenImageUrl(curated.thumbnailUrl, sp.id)
                    ) {
                      img.src = curated.thumbnailUrl;
                    } else if (
                      curated?.photoUrl &&
                      img.src !== curated.photoUrl &&
                      !dbService.isBadOrBrokenImageUrl(curated.photoUrl, sp.id)
                    ) {
                      img.src = curated.photoUrl;
                    } else if (img.src !== svgFallback) {
                      img.onerror = null;
                      img.src = svgFallback;
                    }
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Report Wrong Image Button directly on Thumbnail */}
                {onReportSpeciesImage && cardPhotoUrl !== svgFallback && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onReportSpeciesImage(sp, cardPhotoUrl);
                    }}
                    className="absolute top-1.5 left-1.5 w-7 h-7 rounded-xl glass-dark-panel hover:bg-red-700 text-amber-300 hover:text-white flex items-center justify-center transition-all z-20 cursor-pointer opacity-90 hover:opacity-100"
                    title={currentLang === 'mr' ? 'चुकीचा फोटो? AI इन्स्पेक्टरकडे नोंदवा' : 'Report wrong image to AI Inspector'}
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                )}

                {topCandidate?.isManual ? (
                  <span className="absolute bottom-1.5 inset-x-1.5 px-1.5 py-0.5 rounded-lg bg-[#10B981]/95 text-white text-[9px] font-semibold text-center truncate shadow-xs inline-flex items-center justify-center gap-1">
                    <Camera className="w-2.5 h-2.5 shrink-0" />
                    <span>{currentLang === 'mr' ? 'सदस्य फोटो' : currentLang === 'hi' ? 'सदस्य फोटो' : 'Member Photo'}</span>
                  </span>
                ) : (
                  <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-lg glass-dark-panel flex items-center justify-center text-white">
                    {isTree ? <TreePine className="w-3.5 h-3.5" /> : isMed ? <HeartPulse className="w-3.5 h-3.5" /> : isWeed ? <AlertTriangle className="w-3.5 h-3.5" /> : <Sprout className="w-3.5 h-3.5" />}
                  </span>
                )}
              </div>

              {/* Card Body */}
              <div className="flex-1 flex flex-col justify-between space-y-1.5 min-w-0 py-0.5">
                {/* Header Row: Name + Unboxed Locality & Taxonomy Metadata + Action Buttons */}
                <div className="flex items-start justify-between gap-1.5">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-[13.5px] sm:text-[15px] text-[#0F2419] truncate group-hover:text-[#14452F] transition-colors leading-snug">
                      {currentLang === 'en' ? sp.englishName : sp.marathiName}
                    </h3>

                    <p className="text-[11.5px] sm:text-xs text-[#4C6254] truncate mt-0.5">
                      <span className="italic font-medium">{sp.scientificName}</span>
                      <span className="mx-1 text-stone-400" aria-hidden="true">·</span>
                      <span className="text-[#5B7062]">
                        {isTree || isMed || isWeed ? sp.family : isLegume ? 'Fabaceae' : (sp.tribe || 'Poaceae')}
                      </span>
                    </p>

                    <p className="text-[11px] font-semibold text-[#1E563B] truncate mt-0.5">
                      {isPenchKeystoneSpecies(sp) ? (
                        <span className="text-amber-800 font-bold">
                          {currentLang === 'mr'
                            ? 'पेंच प्रमुख प्रजाती'
                            : currentLang === 'hi'
                            ? 'पेंच प्रमुख प्रजाति'
                            : 'Pench Keystone'}
                        </span>
                      ) : isPenchLocal ? (
                        currentLang === 'mr' ? 'पेंच स्थानिक' : currentLang === 'hi' ? 'पेंच स्थानीय' : 'Pench Native'
                      ) : isLocal ? (
                        currentLang === 'mr' ? 'महाराष्ट्र स्थानिक' : currentLang === 'hi' ? 'महाराष्ट्र स्थानीय' : 'Maharashtra Native'
                      ) : (
                        currentLang === 'mr' ? 'अभ्यास नोंद' : 'Reference'
                      )}
                      {isTree && (
                        <>
                          <span className="mx-1 text-emerald-700/40" aria-hidden="true">·</span>
                          <span className="text-amber-900">
                            {currentLang === 'mr' ? 'वनवृक्ष' : currentLang === 'hi' ? 'वन वृक्ष' : 'Forest Tree'}
                          </span>
                        </>
                      )}
                      {isMed && (
                        <>
                          <span className="mx-1 text-emerald-700/40" aria-hidden="true">·</span>
                          <span className="text-teal-800">
                            {currentLang === 'mr' ? 'वनौषधी' : currentLang === 'hi' ? 'औषधीय' : 'Medicinal'}
                          </span>
                        </>
                      )}
                      {isWeed && (
                        <>
                          <span className="mx-1 text-emerald-700/40" aria-hidden="true">·</span>
                          <span className="text-rose-800">
                            {currentLang === 'mr' ? 'तण प्रजाती' : currentLang === 'hi' ? 'खरपतवार' : 'Weed'}
                          </span>
                        </>
                      )}
                      {isLegume && (
                        <>
                          <span className="mx-1 text-emerald-700/40" aria-hidden="true">·</span>
                          <span className="text-amber-800">
                            {currentLang === 'mr' ? 'द्विदल शिंबी' : currentLang === 'hi' ? 'दलहनी' : 'Legume'}
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center space-x-0.5 shrink-0">
                    {onCompareSpecies && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onCompareSpecies(sp);
                        }}
                        className="p-1.5 rounded-xl text-[#556A5C] hover:text-[#14452F] hover:bg-[#14452F]/10 transition-colors cursor-pointer"
                        title={currentLang === 'mr' ? 'दुसऱ्या प्रजातीशी तुलना करा' : 'Compare species'}
                      >
                        <GitCompare className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(sp.id, e)}
                      className={`p-1.5 rounded-xl transition-all cursor-pointer ${
                        favorites.includes(sp.id)
                          ? 'text-amber-500 bg-amber-50/90 hover:bg-amber-100 ring-1 ring-amber-300/80'
                          : 'text-stone-400 hover:text-amber-500 hover:bg-white/70'
                      }`}
                      title={
                        currentLang === 'mr'
                          ? (favorites.includes(sp.id) ? 'आवडत्या यादीतून काढा' : 'आवडत्या यादीत जोडा')
                          : (favorites.includes(sp.id) ? 'Remove from favorites' : 'Add to favorites')
                      }
                    >
                      <Star className={`w-4 h-4 ${favorites.includes(sp.id) ? 'fill-amber-400 text-amber-500' : ''}`} />
                    </button>

                    <div className="p-1 rounded-xl text-[#556A5C]/70 group-hover:text-[#14452F] group-hover:translate-x-0.5 transition-all">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Clean 3-column Frosted Trait Summary */}
                {isTree ? (
                  <div className="grid grid-cols-3 gap-2 text-xs bg-[#EFF5EE]/75 px-2.5 py-2 rounded-2xl border border-white/90">
                    <div className="min-w-0">
                      <span className="text-[10px] text-stone-500 font-bold block">
                        {currentLang === 'mr' ? 'वृक्ष उंची' : 'Stature'}
                      </span>
                      <span className="font-semibold text-stone-800 truncate block text-[11px] tabular-nums">
                        {formatBotanicalHeight(sp.heightRange, currentLang)}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <span className="text-[10px] text-amber-900 font-bold block">
                        {currentLang === 'mr' ? 'वन्यजीव संबंध' : 'Wildlife'}
                      </span>
                      <span className="font-semibold text-stone-800 truncate block text-[11px]">
                        {currentLang === 'en'
                          ? [...(sp.treeWildlife?.animalsEn || []), ...(sp.treeWildlife?.birdsEn || [])].slice(0, 2).join(', ') || 'Wildlife Food'
                          : [...(sp.treeWildlife?.animalsMr || []), ...(sp.treeWildlife?.birdsMr || [])].slice(0, 2).join(', ') || 'वन्यजीव आधार'}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <span className="text-[10px] text-emerald-900 font-bold block">
                        {currentLang === 'mr' ? 'ऋतुचक्र व भाग' : 'Phenology'}
                      </span>
                      <span className="font-semibold text-emerald-950 truncate block text-[11px]">
                        {currentLang === 'mr' ? '३ ऋतू · ४ भाग' : '3 Seasons · 4 Parts'}
                      </span>
                    </div>
                  </div>
                ) : isWeed ? (
                  <div className="grid grid-cols-3 gap-2 text-xs bg-rose-50/65 px-2.5 py-2 rounded-2xl border border-white/90">
                    <div className="min-w-0">
                      <span className="text-[10px] text-rose-900 font-bold block">
                        {currentLang === 'mr' ? 'प्रकार' : 'Category'}
                      </span>
                      <span className="font-semibold text-stone-800 truncate block text-[11px]">
                        {sp.weedCategory === 'invasive_forest' ? (currentLang === 'mr' ? 'जंगल व कुरण' : 'Forest Invasive')
                          : sp.weedCategory === 'kharif_crop' ? (currentLang === 'mr' ? 'खरीप पीक' : 'Kharif Crop')
                          : sp.weedCategory === 'rabi_crop' ? (currentLang === 'mr' ? 'रब्बी व बाग' : 'Rabi / Orchard')
                          : sp.weedCategory === 'parasitic' ? (currentLang === 'mr' ? 'परजीवी तण' : 'Parasitic')
                          : sp.weedCategory === 'aquatic' ? (currentLang === 'mr' ? 'पाणतण' : 'Aquatic')
                          : (currentLang === 'mr' ? 'पडीक जमीन' : 'Wasteland')}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <span className="text-[10px] text-stone-500 font-bold block">
                        {currentLang === 'mr' ? 'उंची' : 'Height'}
                      </span>
                      <span className="font-semibold text-stone-800 truncate block text-[11px] tabular-nums">
                        {formatBotanicalHeight(sp.heightRange, currentLang)}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <span className="text-[10px] text-rose-900 font-bold block">
                        {currentLang === 'mr' ? 'धोका प्रत' : 'Risk'}
                      </span>
                      <span className={`inline-block text-[10px] px-1.5 py-0.5 rounded font-bold ${
                        sp.palatability === 'Toxic'
                          ? 'bg-red-100 text-red-900 border border-red-300'
                          : 'bg-rose-100 text-rose-900 border border-rose-200'
                      }`}>
                        {sp.palatability === 'Toxic'
                          ? (currentLang === 'mr' ? 'विषारी' : 'Toxic')
                          : (currentLang === 'mr' ? 'आक्रमक' : 'Invasive')}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2 text-xs bg-[#EFF5EE]/75 px-2.5 py-2 rounded-2xl border border-white/90">
                    <div className="min-w-0">
                      <span className="text-[10px] text-stone-500 font-bold block">
                        {currentLang === 'mr' ? 'पर्णस्पर्श' : currentLang === 'hi' ? 'स्पर्श' : 'Surface'}
                      </span>
                      <span className="font-semibold text-stone-800 truncate block text-[11px]">
                        {tactileFeelStr}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <span className="text-[10px] text-stone-500 font-bold block">
                        {currentLang === 'mr' ? 'उंची' : currentLang === 'hi' ? 'ऊंचाई' : 'Height'}
                      </span>
                      <span className="font-semibold text-stone-800 truncate block text-[11px] tabular-nums">
                        {formatBotanicalHeight(sp.heightRange, currentLang)}
                      </span>
                    </div>

                    {isMed ? (
                      <div className="min-w-0">
                        <span className="text-[10px] text-teal-800 font-bold block">
                          {currentLang === 'mr' ? 'उपयोगी भाग' : 'Part Used'}
                        </span>
                        <span className="font-semibold text-teal-950 truncate block text-[11px]">
                          {currentLang === 'en' ? (sp.partsUsed || 'Whole Plant') : (sp.partsUsedMr || sp.partsUsed || 'पंचांग')}
                        </span>
                      </div>
                    ) : (
                      <div className="min-w-0">
                        <span className="text-[10px] text-stone-500 font-bold block">
                          {currentLang === 'mr' ? 'चारा प्रत' : 'Forage'}
                        </span>
                        <span className={`inline-block text-[10px] px-1.5 py-0.5 rounded font-bold ${forageBadgeClass}`}>
                          {localizedPalatability}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Concise Field Footer */}
                {isTree ? (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#4C6254] pt-0.5">
                    <span className="truncate font-medium text-amber-950">
                      {(currentLang === 'en' ? sp.treeWildlife?.birdsEn?.[0] : sp.treeWildlife?.birdsMr?.[0]) || (currentLang === 'en' ? 'Avian & Wildlife Host' : 'पक्षी व वन्यजीव')} · {localizedSeasonStr}
                    </span>
                    <span className="font-bold text-[#14452F] shrink-0">
                      {currentLang === 'mr' ? '३ ऋतू →' : '3 Seasons →'}
                    </span>
                  </div>
                ) : isMed ? (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#4C6254] pt-0.5">
                    <span className="truncate font-medium text-teal-950">
                      {(sp.ailmentsTreated || [])[0] || sp.partsUsedMr || 'औषधी उपयोग'} · {localizedSeasonStr}
                    </span>
                    <span className="font-bold text-teal-900 shrink-0">
                      {sp.safetyWarningMr ? (currentLang === 'mr' ? 'खबरदारी →' : 'Precaution →') : (currentLang === 'mr' ? 'उपयोग →' : 'Uses →')}
                    </span>
                  </div>
                ) : isWeed ? (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#4C6254] pt-0.5">
                    <span className="truncate font-medium text-rose-950">
                      {getConciseSnippet((currentLang === 'en' ? sp.weedImpactEn : sp.weedImpactMr) || sp.ecologicalRole, 58)}
                    </span>
                    <span className="font-bold text-rose-900 shrink-0">
                      {currentLang === 'mr' ? 'नियंत्रण →' : 'Control →'}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#4C6254] pt-0.5">
                    {!isLegume ? (
                      <span className="truncate font-medium text-amber-950">
                        {getTasteNoteLabel(tasteProfile.dominantNote, currentLang)} · {localizedSeasonStr}
                      </span>
                    ) : (
                      <span className="truncate font-medium text-emerald-950">
                        {currentLang === 'mr' ? 'द्विदल प्रोटीन चारा' : 'Protein Legume'} · {localizedSeasonStr}
                      </span>
                    )}
                    <span className="font-bold text-[#14452F] shrink-0">
                      {getSeedHarvestMonths(sp, currentLang)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Empty State */}
        {sortedSpecies.length === 0 && (
          <div className="md:col-span-2 glass-card rounded-[28px] p-8 sm:p-12 text-center space-y-3 mt-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center mx-auto">
              <Sprout className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#212121]">
              {currentLang === 'mr'
                ? 'जुळणारी प्रजाती आढळली नाही'
                : 'No matching species found in this category'}
            </h3>
            <p className="text-xs sm:text-sm text-[#616161] max-w-sm mx-auto">
              {currentLang === 'mr'
                ? 'दुसरे शास्त्रीय किंवा मराठी नाव शोधा अथवा वर्गीकरण गाळणी रीसेट करा.'
                : 'Try searching with another botanical or local name, or reset active filters.'}
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setForageFilter('all');
                setTreeSubFilter('all');
                setWeedSubFilter('all');
                setTasteFilter('all');
                setOnlyFavorites(false);
                setSelectedMonthId(null);
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-bold text-xs shadow-sm transition-colors cursor-pointer"
            >
              {currentLang === 'mr' ? 'गाळणी रीसेट करा' : 'Reset Filters'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
