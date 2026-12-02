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
  Camera,
  WifiOff,
  Gauge,
  Download,
  Sparkles
} from 'lucide-react';
import { GrassSpecies, GrassPhoto, Language, TreeCategory, WeedCategory, ClimberParasiteCategory, FungiAlgaeLichenCategory } from '../types';
import { calculateBotanicalImportance, isPenchLocalSpecies, isPenchKeystoneSpecies } from '../data/grasses';
import { tr, getForageBadgeClass, toMarathiNumerals } from '../utils/translationEngine';
import { translateOfflineTextQuick } from '../services/translatorService';
import { palatabilityTranslations, localizeSeason } from '../utils/localization';
import { formatBotanicalHeight } from '../utils/botanicalFormatter';
import { getCuratedPhotoForSpecies, getCuratedPhotoGalleryForSpecies, getBotanicalPhotoPriorityScore } from '../data/speciesPhotoIndex';
import { getSpeciesTasteProfile } from '../utils/grassTasteHelper';
import { getSeedHarvestMonths } from '../utils/seedHarvestHelper';
import { generateBotanicalSvg } from '../utils/grassVisuals';
import { dbService } from '../services/db';
import { CachedImg } from './CachedImg';
import { offlineImageQueue, OfflineImageQueueSnapshot } from '../services/offlineImageQueue';
import { getConciseSnippet } from '../utils/readableBullets';
import { MONTHS_DATA, matchesSpeciesMonth } from '../utils/seasonalMonthFilter';
import { MonthSymbolIcon, getMonthSpecialTag, PhenologySymbolLegend } from './MonthPhenologySymbol';
import { speciesSearchIndex } from '../services/speciesSearchIndex';
import { VoiceSearchButton } from './VoiceSearchButton';
import { SpeciesSafetyChip } from './SpeciesSafetyBanner';

import {
  MEDICINAL_SUB_CATEGORIES,
  MedicinalSubCategory,
  classifyMedicinalSubCategory
} from '../utils/medicinalSubGroup';

export type TasteFilterType = 'all' | 'sweet' | 'succulent' | 'aromatic' | 'protein_rich' | 'starchy' | 'astringent';
export type PlantTypeFilterType = 'grass' | 'legume' | 'medicinal' | 'tree' | 'weed' | 'climber_parasite' | 'fungi_algae_lichen';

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
  medicinalSubFilter?: MedicinalSubCategory | 'all';
  onMedicinalSubFilterChange?: (val: MedicinalSubCategory | 'all') => void;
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
  medicinalSubFilter: controlledMedicinalSubFilter,
  onMedicinalSubFilterChange,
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
  const [localMedicinalSubFilter, setLocalMedicinalSubFilter] = useState<MedicinalSubCategory | 'all'>('all');
  const [climberSubFilter, setClimberSubFilter] = useState<ClimberParasiteCategory | 'all'>('all');
  const [fungiSubFilter, setFungiSubFilter] = useState<FungiAlgaeLichenCategory | 'all'>('all');
  const [localTasteFilter, setLocalTasteFilter] = useState<TasteFilterType>('all');
  const [localShowTastePills, setLocalShowTastePills] = useState<boolean>(false);
  const [localOnlyFavorites, setLocalOnlyFavorites] = useState<boolean>(false);
  const [favCategoryFilter, setFavCategoryFilter] = useState<'all' | PlantTypeFilterType>('all');
  const [localSelectedMonthId, setLocalSelectedMonthId] = useState<number | null>(null);
  const [showMonthBar, setShowMonthBar] = useState<boolean>(
    initialShowMonthBar || (controlledSelectedMonthId !== undefined && controlledSelectedMonthId !== null)
  );
  const [imageQueueSnap, setImageQueueSnap] = useState<OfflineImageQueueSnapshot>(() =>
    offlineImageQueue.getSnapshot()
  );

  useEffect(() => offlineImageQueue.subscribe(setImageQueueSnap), []);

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

  const medicinalSubFilter = controlledMedicinalSubFilter !== undefined ? controlledMedicinalSubFilter : localMedicinalSubFilter;
  const setMedicinalSubFilter = (v: MedicinalSubCategory | 'all') => {
    setLocalMedicinalSubFilter(v);
    onMedicinalSubFilterChange?.(v);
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
    if (v) setFavCategoryFilter('all');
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

  // Strict helpers: Is this species Weed, Forest Tree, Medicinal, Climber/Vanda/Parasite, Legume (Fabaceae), or Grass (Poaceae)?
  const isTreeSpecies = (sp: GrassSpecies): boolean => sp.plantType === 'tree';
  const isMedicinalSpecies = (sp: GrassSpecies): boolean => sp.plantType === 'medicinal';
  const isWeedSpecies = (sp: GrassSpecies): boolean => sp.plantType === 'weed';
  const isClimberParasiteSpecies = (sp: GrassSpecies): boolean => sp.plantType === 'climber_parasite';
  const isFungiAlgaeLichenSpecies = (sp: GrassSpecies): boolean => sp.plantType === 'fungi_algae_lichen';

  const isLegumeSpecies = (sp: GrassSpecies): boolean => {
    if (isMedicinalSpecies(sp) || isTreeSpecies(sp) || isWeedSpecies(sp) || isClimberParasiteSpecies(sp) || isFungiAlgaeLichenSpecies(sp)) return false;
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

  const matchesCategoryType = (sp: GrassSpecies, category: PlantTypeFilterType): boolean => {
    const isTree = isTreeSpecies(sp);
    const isMed = isMedicinalSpecies(sp);
    const isWeed = isWeedSpecies(sp);
    const isClimber = isClimberParasiteSpecies(sp);
    const isFungi = isFungiAlgaeLichenSpecies(sp);
    const isLeg = isLegumeSpecies(sp);
    if (category === 'tree') return isTree;
    if (category === 'medicinal') return isMed;
    if (category === 'weed') return isWeed;
    if (category === 'climber_parasite') return isClimber;
    if (category === 'fungi_algae_lichen') return isFungi;
    if (category === 'legume') return isLeg;
    return !isTree && !isMed && !isWeed && !isClimber && !isFungi && !isLeg;
  };

  const matchesActiveCategory = (sp: GrassSpecies): boolean => matchesCategoryType(sp, plantTypeFilter);

  // Offline MiniSearch full-text fuzzy index lookup (instantaneous even without internet)
  const searchScoreMap = useMemo<Map<string, number> | null>(() => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      speciesSearchIndex.syncCatalog(species);
      return null;
    }
    return speciesSearchIndex.searchScoreMap(species, trimmed);
  }, [species, searchTerm]);

  // Filter logic: when onlyFavorites is active, show starred species across ALL 5 categories (Study Bookmark Deck)
  const filteredSpecies = useMemo(() => {
    return species.filter((sp) => {
      if (onlyFavorites) {
        if (!favorites.includes(sp.id)) return false;
        if (favCategoryFilter !== 'all' && !matchesCategoryType(sp, favCategoryFilter)) return false;
      } else {
        if (!matchesActiveCategory(sp)) return false;

        // Forest tree sub-category filter (Fruiting, Timber, Flowering/Nectar, Medicinal/Gum, Ficus Keystone)
        if (plantTypeFilter === 'tree' && treeSubFilter !== 'all') {
          if (sp.treeCategory !== treeSubFilter) return false;
        }

        // Weed habitat/type subfilter
        if (plantTypeFilter === 'weed' && weedSubFilter !== 'all') {
          if (sp.weedCategory !== weedSubFilter) return false;
        }

        // Wild Vanda, Forest Creepers & Parasitic Plants subfilter
        if (plantTypeFilter === 'climber_parasite' && climberSubFilter !== 'all') {
          if (sp.climberParasiteCategory !== climberSubFilter) return false;
        }

        // Forest Fungi, Algae & Lichens subfilter
        if (plantTypeFilter === 'fungi_algae_lichen' && fungiSubFilter !== 'all') {
          if (sp.fungiAlgaeLichenCategory !== fungiSubFilter) return false;
        }

        // Medicinal plants sub-section filter (Herbs like Bhuineem, Shrubs, Vines, Tubers & Medicinal Trees)
        if (plantTypeFilter === 'medicinal' && medicinalSubFilter !== 'all') {
          if (classifyMedicinalSubCategory(sp) !== medicinalSubFilter) return false;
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
      }

      // Month filter (shared with Home Seasonal Notifications)
      if (selectedMonthId !== null) {
        if (!matchesSpeciesMonth(sp, selectedMonthId)) return false;
      }

      // Real-time offline MiniSearch fuzzy full-text match
      if (searchScoreMap) {
        return searchScoreMap.has(sp.id);
      }
      return true;
    });
  }, [species, searchScoreMap, forageFilter, plantTypeFilter, treeSubFilter, weedSubFilter, medicinalSubFilter, climberSubFilter, fungiSubFilter, tasteFilter, onlyFavorites, favCategoryFilter, favorites, selectedMonthId]);

  // Priority Sorting (Most Important to Less Important):
  // 0. When actively searching, rank by MiniSearch fuzzy full-text relevance first
  // 1. Favorited species ALWAYS appear FIRST to user
  // 2. Newly added custom species appear right at the top of their assigned category
  // 3. High importance climax restoration grasses & forest legumes (Marvel, Pawana, Dongari, Anjan, Kusal, Stylo, Clitoria, etc.)
  // 4. High / Medium palatability forage
  // 5. Coarse/pioneer grasses & aquatic weeds at the bottom
  const sortedSpecies = useMemo(() => {
    return [...filteredSpecies].sort((a, b) => {
      if (searchScoreMap) {
        const rA = searchScoreMap.get(a.id) ?? 0;
        const rB = searchScoreMap.get(b.id) ?? 0;
        if (Math.abs(rA - rB) > 0.01) {
          return rB - rA;
        }
      }

      const aFav = favorites.includes(a.id);
      const bFav = favorites.includes(b.id);
      if (aFav !== bFav) return aFav ? -1 : 1;

      const aCustom = Boolean(a.isDynamicallyLoaded && a.createdAt);
      const bCustom = Boolean(b.isDynamicallyLoaded && b.createdAt);
      if (aCustom !== bCustom) return aCustom ? -1 : 1;
      if (aCustom && bCustom) {
        return (Date.parse(b.createdAt || '') || 0) - (Date.parse(a.createdAt || '') || 0);
      }

      const scoreA = getSpeciesImportanceScore(a, aFav);
      const scoreB = getSpeciesImportanceScore(b, bFav);
      if (scoreA !== scoreB) {
        return scoreB - scoreA;
      }
      return a.marathiName.localeCompare(b.marathiName);
    });
  }, [filteredSpecies, favorites, searchScoreMap]);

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
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-2xl glass-crystal-dark glass-crystal-dark-hover text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{currentLang === 'mr' ? 'मुख्यपान' : currentLang === 'hi' ? 'मुख्य पृष्ठ' : 'Home'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMonthBar(!showMonthBar)}
              className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-2xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                showMonthBar || selectedMonthId !== null
                  ? 'bg-emerald-500 text-[#051B10] shadow-sm font-bold'
                  : 'glass-crystal-dark glass-crystal-dark-hover text-emerald-100'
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
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-2xl glass-crystal-dark glass-crystal-dark-hover text-emerald-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>{currentLang === 'mr' ? 'जोडा' : currentLang === 'hi' ? 'जोड़ें' : 'Add'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compact Translucent Forest Glass Sticky Search + Primary Plant Type Switcher */}
      <div className="sticky top-[56px] sm:top-[64px] z-30 glass-sticky-bar -mx-2 px-2.5 sm:mx-0 sm:px-3.5 pt-2.5 pb-3 space-y-2.5 rounded-2xl">
        {/* Search Input with Hands-Free Voice Search */}
        <div className="relative">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-300/90 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={
              currentLang === 'mr'
                ? 'प्रजाती शोधा किंवा बोला (उदा. मारवेल, सागवान, गुळवेल, Dichanthium)...'
                : currentLang === 'hi'
                ? 'प्रजाति खोजें या बोलें (उदा. मारवेल, सागौन, गिलोय, Dichanthium)...'
                : 'Search or speak species (e.g. Marvel, Teak, Dichanthium)...'
            }
            className="w-full pl-10 pr-20 h-10 sm:h-11 rounded-xl glass-canopy-input text-white placeholder:text-emerald-100/55 focus:outline-none focus:ring-2 focus:ring-emerald-400/45 text-xs sm:text-sm transition-all"
          />
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="min-w-[34px] min-h-[34px] rounded-lg text-emerald-200/80 hover:text-white hover:bg-white/12 flex items-center justify-center transition-colors cursor-pointer"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <VoiceSearchButton
              currentLang={currentLang}
              onTranscript={(spoken) => setSearchTerm(spoken)}
              compact
            />
          </div>
        </div>

        {/* Single-row scrollable Separate Primary Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            onClick={() => {
              setOnlyFavorites(false);
              setPlantTypeFilter('grass');
              setForageFilter('all');
            }}
            className={`px-3.5 min-h-[36px] rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              !onlyFavorites && plantTypeFilter === 'grass'
                ? 'bg-emerald-500 text-[#051B10] font-bold shadow-sm'
                : 'bg-white/8 text-emerald-100 border border-white/12 hover:bg-white/15'
            }`}
          >
            <Sprout className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? 'गवत' : currentLang === 'hi' ? 'घास' : 'Grasses'}</span>
            <span className="text-xs opacity-85 font-mono tabular-nums">({toMarathiNumerals(species.filter(s => !isLegumeSpecies(s) && !isMedicinalSpecies(s) && !isTreeSpecies(s) && !isWeedSpecies(s)).length)})</span>
          </button>

          <button
            onClick={() => {
              setOnlyFavorites(false);
              setPlantTypeFilter('legume');
              setForageFilter('all');
              setTasteFilter('all');
              setShowTastePills(false);
            }}
            className={`px-3.5 min-h-[36px] rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              !onlyFavorites && plantTypeFilter === 'legume'
                ? 'bg-lime-400 text-[#051B10] font-bold shadow-sm'
                : 'bg-white/8 text-emerald-100 border border-white/12 hover:bg-white/15'
            }`}
          >
            <Leaf className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? 'द्विदल शिंबी' : currentLang === 'hi' ? 'दलहनी' : 'Legumes'}</span>
            <span className="text-xs opacity-85 font-mono tabular-nums">({toMarathiNumerals(species.filter(s => isLegumeSpecies(s)).length)})</span>
          </button>

          <button
            onClick={() => {
              setOnlyFavorites(false);
              setPlantTypeFilter('medicinal');
              setForageFilter('all');
              setTasteFilter('all');
              setShowTastePills(false);
            }}
            className={`px-3.5 min-h-[36px] rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              !onlyFavorites && plantTypeFilter === 'medicinal'
                ? 'bg-teal-400 text-[#041E1C] font-bold shadow-sm'
                : 'bg-white/8 text-teal-100 border border-white/12 hover:bg-white/15'
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? 'वनौषधी' : currentLang === 'hi' ? 'औषधीय' : 'Medicinal'}</span>
            <span className="text-xs opacity-85 font-mono tabular-nums">({toMarathiNumerals(species.filter(s => isMedicinalSpecies(s)).length)})</span>
          </button>

          <button
            onClick={() => {
              setOnlyFavorites(false);
              setPlantTypeFilter('tree');
              setForageFilter('all');
              setTasteFilter('all');
              setShowTastePills(false);
            }}
            className={`px-3.5 min-h-[36px] rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              !onlyFavorites && plantTypeFilter === 'tree'
                ? 'bg-amber-400 text-[#1F1404] font-bold shadow-sm'
                : 'bg-white/8 text-amber-100 border border-white/12 hover:bg-white/15'
            }`}
          >
            <TreePine className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? 'वनवृक्ष' : currentLang === 'hi' ? 'वन वृक्ष' : 'Forest Trees'}</span>
            <span className="text-xs opacity-85 font-mono tabular-nums">({toMarathiNumerals(species.filter(s => isTreeSpecies(s)).length)})</span>
          </button>

          <button
            onClick={() => {
              setOnlyFavorites(false);
              setPlantTypeFilter('climber_parasite');
              setClimberSubFilter('all');
              setForageFilter('all');
              setTasteFilter('all');
              setShowTastePills(false);
            }}
            className={`px-3.5 min-h-[36px] rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              !onlyFavorites && plantTypeFilter === 'climber_parasite'
                ? 'bg-fuchsia-400 text-[#22072B] font-bold shadow-sm'
                : 'bg-white/8 text-fuchsia-100 border border-white/12 hover:bg-white/15'
            }`}
          >
            <Flower2 className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? 'रानवांदा व वेली' : currentLang === 'hi' ? 'वांदा व लताएँ' : 'Vanda & Creepers'}</span>
            <span className="text-xs opacity-85 font-mono tabular-nums">({toMarathiNumerals(species.filter(s => isClimberParasiteSpecies(s)).length)})</span>
          </button>

          <button
            onClick={() => {
              setOnlyFavorites(false);
              setPlantTypeFilter('fungi_algae_lichen');
              setFungiSubFilter('all');
              setForageFilter('all');
              setTasteFilter('all');
              setShowTastePills(false);
            }}
            className={`px-3.5 min-h-[36px] rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              !onlyFavorites && plantTypeFilter === 'fungi_algae_lichen'
                ? 'bg-cyan-400 text-[#041F26] font-bold shadow-sm'
                : 'bg-white/8 text-cyan-100 border border-white/12 hover:bg-white/15'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? 'बुरशी, शैवाल व दगडफूल' : currentLang === 'hi' ? 'कवक, शैवाल व लाइकेन' : 'Fungi, Algae & Lichens'}</span>
            <span className="text-xs opacity-85 font-mono tabular-nums">({toMarathiNumerals(species.filter(s => isFungiAlgaeLichenSpecies(s)).length)})</span>
          </button>

          <button
            onClick={() => {
              setOnlyFavorites(false);
              setPlantTypeFilter('weed');
              setForageFilter('all');
              setTasteFilter('all');
              setShowTastePills(false);
            }}
            className={`px-3.5 min-h-[36px] rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              !onlyFavorites && plantTypeFilter === 'weed'
                ? 'bg-rose-400 text-[#280710] font-bold shadow-sm'
                : 'bg-white/8 text-rose-100 border border-white/12 hover:bg-white/15'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? 'तणे' : currentLang === 'hi' ? 'खरपतवार' : 'Weeds'}</span>
            <span className="text-xs opacity-85 font-mono tabular-nums">({toMarathiNumerals(species.filter(s => isWeedSpecies(s)).length)})</span>
          </button>

          <button
            onClick={() => setOnlyFavorites(!onlyFavorites)}
            className={`px-3 min-h-[36px] rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0 whitespace-nowrap ${
              onlyFavorites
                ? 'bg-amber-400 text-[#1F1404] font-bold shadow-sm'
                : 'bg-white/8 text-emerald-100 border border-white/12 hover:bg-white/15'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-[#1F1404] text-[#1F1404]' : favorites.length > 0 ? 'fill-amber-400 text-amber-400' : ''}`} />
            <span>{currentLang === 'mr' ? 'आवडते' : currentLang === 'hi' ? 'पसंदीदा' : 'Bookmarks'} ({toMarathiNumerals(favorites.length)})</span>
          </button>
        </div>
      </div>

      {/* Scrollable Secondary Filter Strip: Cross-Category Study Bookmarks Deck OR Category Context Panel */}
      <div className="space-y-2.5">
        {onlyFavorites ? (
          (() => {
            const favSpeciesAll = species.filter((sp) => favorites.includes(sp.id));
            const favCategories: Array<{
              id: 'all' | PlantTypeFilterType;
              labelMr: string;
              labelHi: string;
              labelEn: string;
              count: number;
            }> = [
              { id: 'all', labelMr: 'सर्व आवडत्या', labelHi: 'सभी पसंदीदा', labelEn: 'All Saved', count: favSpeciesAll.length },
              { id: 'grass', labelMr: 'गवत', labelHi: 'घास', labelEn: 'Grasses', count: favSpeciesAll.filter((s) => matchesCategoryType(s, 'grass')).length },
              { id: 'tree', labelMr: 'वनवृक्ष', labelHi: 'वन वृक्ष', labelEn: 'Forest Trees', count: favSpeciesAll.filter((s) => matchesCategoryType(s, 'tree')).length },
              { id: 'medicinal', labelMr: 'वनौषधी', labelHi: 'औषधीय', labelEn: 'Medicinal', count: favSpeciesAll.filter((s) => matchesCategoryType(s, 'medicinal')).length },
              { id: 'legume', labelMr: 'द्विदल शिंबी', labelHi: 'दलहनी', labelEn: 'Legumes', count: favSpeciesAll.filter((s) => matchesCategoryType(s, 'legume')).length },
              { id: 'climber_parasite', labelMr: 'रानवांदा व वेली', labelHi: 'वांदा व लताएँ', labelEn: 'Vanda & Creepers', count: favSpeciesAll.filter((s) => matchesCategoryType(s, 'climber_parasite')).length },
              { id: 'fungi_algae_lichen', labelMr: 'बुरशी व दगडफूल', labelHi: 'कवक व लाइकेन', labelEn: 'Fungi & Lichens', count: favSpeciesAll.filter((s) => matchesCategoryType(s, 'fungi_algae_lichen')).length },
              { id: 'weed', labelMr: 'तणे', labelHi: 'खरपतवार', labelEn: 'Weeds', count: favSpeciesAll.filter((s) => matchesCategoryType(s, 'weed')).length },
            ];
            return (
              <div className="glass-crystal-dark p-3 sm:p-3.5 rounded-[22px] space-y-2.5 text-xs text-amber-100 border border-amber-400/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <Star className="w-4 h-4 text-amber-300 fill-amber-300 shrink-0" />
                    <span className="font-bold text-white">
                      {currentLang === 'mr'
                        ? `वैयक्तिक अभ्यास संच — सर्व ७ गटांतील ${toMarathiNumerals(favSpeciesAll.length)} आवडत्या प्रजाती`
                        : currentLang === 'hi'
                        ? `अध्ययन बुकमार्क — सभी ७ श्रेणियों की ${toMarathiNumerals(favSpeciesAll.length)} पसंदीदा प्रजातियाँ`
                        : `Study Bookmark Deck — ${favSpeciesAll.length} starred species across all 7 categories`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOnlyFavorites(false)}
                    className="text-xs font-bold text-emerald-200 hover:text-white bg-white/10 hover:bg-white/18 border border-white/15 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    {currentLang === 'mr' ? 'सर्व प्रजाती पहा' : currentLang === 'hi' ? 'सभी प्रजातियाँ देखें' : 'Browse All'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {favCategories.map((fc) => (
                    <button
                      key={fc.id}
                      type="button"
                      onClick={() => setFavCategoryFilter(fc.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center space-x-1 ${
                        favCategoryFilter === fc.id
                          ? 'bg-amber-400 text-[#1F1404] font-bold shadow-xs'
                          : 'bg-white/8 text-amber-100 border border-white/12 hover:bg-white/15'
                      }`}
                    >
                      <span>{currentLang === 'mr' ? fc.labelMr : currentLang === 'hi' ? fc.labelHi : fc.labelEn}</span>
                      <span className="text-xs opacity-85 font-mono tabular-nums">({toMarathiNumerals(fc.count)})</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()
        ) : plantTypeFilter === 'medicinal' ? (
          (() => {
            const allMeds = species.filter(isMedicinalSpecies);
            const activeSubMeta = MEDICINAL_SUB_CATEGORIES.find((m) => m.id === medicinalSubFilter);
            return (
              <div className="glass-crystal-dark p-3.5 sm:p-4 rounded-[22px] space-y-2.5 text-sm text-teal-100">
                <div className="flex items-start space-x-2">
                  <HeartPulse className="w-4 h-4 text-teal-300 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug">
                      {currentLang === 'mr'
                        ? `महाराष्ट्रातील ${toMarathiNumerals(allMeds.length)} वनौषधी — औषधी रोपटी (भुईनिंब इ.), झुडुपे, वेली व कंद.`
                        : currentLang === 'hi'
                        ? `${allMeds.length} वनौषधियाँ — औषधीय जड़ी-बूटियाँ (भुईनीम आदि), झाड़ियाँ, बेलें व कंद।`
                        : `${allMeds.length} Medicinal Flora — Herbs (Bhuineem etc.), Shrubs, Vines & Tubers.`}
                    </p>
                    {activeSubMeta && medicinalSubFilter !== 'all' && (
                      <p className="text-xs text-teal-200/80 mt-0.5">
                        {currentLang === 'mr'
                          ? activeSubMeta.hintMr
                          : currentLang === 'hi'
                          ? activeSubMeta.hintHi
                          : activeSubMeta.hintEn}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {MEDICINAL_SUB_CATEGORIES.map((mc) => {
                    const count =
                      mc.id === 'all'
                        ? allMeds.length
                        : allMeds.filter((m) => classifyMedicinalSubCategory(m) === mc.id).length;
                    return (
                      <button
                        key={mc.id}
                        type="button"
                        onClick={() => setMedicinalSubFilter(mc.id)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center space-x-1 ${
                          medicinalSubFilter === mc.id
                            ? 'bg-teal-400 text-[#041F1E] font-bold shadow-xs'
                            : 'bg-white/8 text-teal-100 border border-white/12 hover:bg-white/15'
                        }`}
                      >
                        <span>{currentLang === 'mr' ? mc.labelMr : currentLang === 'hi' ? mc.labelHi : mc.labelEn}</span>
                        <span className="text-xs opacity-85 font-mono tabular-nums">({toMarathiNumerals(count)})</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()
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
              <div className="glass-crystal-dark p-3.5 sm:p-4 rounded-[22px] space-y-2.5 text-sm text-amber-100">
                <div className="flex items-center space-x-2">
                  <TreePine className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="font-semibold">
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
                      className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center space-x-1 ${
                        treeSubFilter === tc.id
                          ? 'bg-amber-400 text-[#1F1404] font-bold shadow-xs'
                          : 'bg-white/8 text-amber-100 border border-white/12 hover:bg-white/15'
                      }`}
                    >
                      <span>{currentLang === 'mr' ? tc.labelMr : currentLang === 'hi' ? tc.labelHi : tc.labelEn}</span>
                      <span className="text-xs opacity-85 font-mono">({toMarathiNumerals(tc.count)})</span>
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
              <div className="glass-crystal-dark p-3.5 sm:p-4 rounded-[22px] space-y-2.5 text-sm text-rose-100">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
                  <span className="font-semibold">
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
                      className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center space-x-1 ${
                        weedSubFilter === wc.id
                          ? 'bg-rose-400 text-[#280710] font-bold shadow-xs'
                          : 'bg-white/8 text-rose-100 border border-white/12 hover:bg-white/15'
                      }`}
                    >
                      <span>{currentLang === 'mr' ? wc.labelMr : currentLang === 'hi' ? wc.labelHi : wc.labelEn}</span>
                      <span className="text-xs opacity-85 font-mono">({toMarathiNumerals(wc.count)})</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()
        ) : plantTypeFilter === 'climber_parasite' ? (
          (() => {
            const allClimbers = species.filter(isClimberParasiteSpecies);
            const climberCategories: Array<{
              id: ClimberParasiteCategory | 'all';
              labelMr: string;
              labelHi: string;
              labelEn: string;
              count: number;
            }> = [
              { id: 'all', labelMr: 'सर्व प्रजाती', labelHi: 'सभी प्रजातियाँ', labelEn: 'All', count: allClimbers.length },
              { id: 'epiphyte_vanda', labelMr: 'रानवांदा (अधिपादप)', labelHi: 'वांदा ऑर्किड', labelEn: 'Wild Vanda', count: allClimbers.filter(c => c.climberParasiteCategory === 'epiphyte_vanda').length },
              { id: 'forest_creeper', labelMr: 'रानवेली व महावेली', labelHi: 'वन लताएँ', labelEn: 'Forest Creepers', count: allClimbers.filter(c => c.climberParasiteCategory === 'forest_creeper').length },
              { id: 'parasitic_plant', labelMr: 'परजीवी वनस्पती', labelHi: 'परजीवी पौधे', labelEn: 'Parasitic Plants', count: allClimbers.filter(c => c.climberParasiteCategory === 'parasitic_plant').length }
            ];
            return (
              <div className="glass-crystal-dark p-3.5 sm:p-4 rounded-[22px] space-y-2.5 text-sm text-fuchsia-100">
                <div className="flex items-center space-x-2">
                  <Flower2 className="w-4 h-4 text-fuchsia-300 shrink-0" />
                  <span className="font-semibold">
                    {currentLang === 'mr'
                      ? `${toMarathiNumerals(allClimbers.length)} रानवांदा (ऑर्किड), पेंच रानवेली व परजीवी वनस्पती — आश्रयदाते वृक्ष, ओळख व परिसंस्था भूमिका.`
                      : currentLang === 'hi'
                      ? `${toMarathiNumerals(allClimbers.length)} जंगली वांदा (ऑर्किड), वन लताएँ व परजीवी पौधे — आश्रय वृक्ष, पहचान व पारिस्थितिकी।`
                      : `${allClimbers.length} Wild Vanda Orchids, Forest Creepers & Parasitic Plants — Host trees, ID cues & forest ecology.`}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {climberCategories.map((cc) => (
                    <button
                      key={cc.id}
                      type="button"
                      onClick={() => setClimberSubFilter(cc.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center space-x-1 ${
                        climberSubFilter === cc.id
                          ? 'bg-fuchsia-400 text-[#22072B] font-bold shadow-xs'
                          : 'bg-white/8 text-fuchsia-100 border border-white/12 hover:bg-white/15'
                      }`}
                    >
                      <span>{currentLang === 'mr' ? cc.labelMr : currentLang === 'hi' ? cc.labelHi : cc.labelEn}</span>
                      <span className="text-xs opacity-85 font-mono">({toMarathiNumerals(cc.count)})</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()
        ) : plantTypeFilter === 'fungi_algae_lichen' ? (
          (() => {
            const allFungiGroup = species.filter(isFungiAlgaeLichenSpecies);
            const fungiCategories: Array<{
              id: FungiAlgaeLichenCategory | 'all';
              labelMr: string;
              labelHi: string;
              labelEn: string;
              count: number;
            }> = [
              { id: 'all', labelMr: 'सर्व प्रजाती', labelHi: 'सभी प्रजातियाँ', labelEn: 'All', count: allFungiGroup.length },
              { id: 'forest_fungi', labelMr: 'वन बुरशी व अळंबी', labelHi: 'वन कवक व खुंबी', labelEn: 'Forest Fungi', count: allFungiGroup.filter(f => f.fungiAlgaeLichenCategory === 'forest_fungi').length },
              { id: 'forest_algae', labelMr: 'वन शैवाल', labelHi: 'वन शैवाल', labelEn: 'Forest Algae', count: allFungiGroup.filter(f => f.fungiAlgaeLichenCategory === 'forest_algae').length },
              { id: 'forest_lichen', labelMr: 'दगडफूल / लायकेन', labelHi: 'छड़ीला / लाइकेन', labelEn: 'Forest Lichens', count: allFungiGroup.filter(f => f.fungiAlgaeLichenCategory === 'forest_lichen').length }
            ];
            return (
              <div className="glass-crystal-dark p-3.5 sm:p-4 rounded-[22px] space-y-2.5 text-sm text-cyan-100">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-cyan-300 shrink-0" />
                  <span className="font-semibold">
                    {currentLang === 'mr'
                      ? `${toMarathiNumerals(allFungiGroup.length)} पेंच व विदर्भातील वन बुरशी, शैवाल व दगडफूल (लायकेन) — वाढण्याचे माध्यम, निसर्ग भूमिका व सुरक्षा खबरदारी.`
                      : currentLang === 'hi'
                      ? `${toMarathiNumerals(allFungiGroup.length)} पेंच व विदर्भ के वन कवक (खुंबी), शैवाल व लाइकेन — उगने का स्थान, पारिस्थितिकी व सावधानी।`
                      : `${allFungiGroup.length} Pench Forest Fungi, Algae & Bio-Indicator Lichens — Substrate, forest ecology & field safety notes.`}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {fungiCategories.map((fc) => (
                    <button
                      key={fc.id}
                      type="button"
                      onClick={() => setFungiSubFilter(fc.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center space-x-1 ${
                        fungiSubFilter === fc.id
                          ? 'bg-cyan-400 text-[#041F26] font-bold shadow-xs'
                          : 'bg-white/8 text-cyan-100 border border-white/12 hover:bg-white/15'
                      }`}
                    >
                      <span>{currentLang === 'mr' ? fc.labelMr : currentLang === 'hi' ? fc.labelHi : fc.labelEn}</span>
                      <span className="text-xs opacity-85 font-mono">({toMarathiNumerals(fc.count)})</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()
        ) : (() => {
          const baseForType = species.filter(s => {
            if (plantTypeFilter === 'grass') return !isLegumeSpecies(s) && !isMedicinalSpecies(s) && !isTreeSpecies(s) && !isWeedSpecies(s) && !isClimberParasiteSpecies(s) && !isFungiAlgaeLichenSpecies(s);
            return isLegumeSpecies(s);
          });

          const highCount = baseForType.filter(s => s.palatability === 'High').length;
          const medCount = baseForType.filter(s => s.palatability === 'Medium').length;
          const lowCount = baseForType.filter(s => s.palatability !== 'High' && s.palatability !== 'Medium').length;

          const scopeLabel = plantTypeFilter === 'grass'
            ? (currentLang === 'mr' ? 'गवत चारा प्रत' : 'Grass Forage Grade')
            : (currentLang === 'mr' ? 'द्विदल चारा प्रत' : 'Legume Forage Grade');

          return (
            <div className="glass-crystal-dark p-3.5 rounded-[20px] space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs sm:text-sm font-semibold text-emerald-300 px-1 shrink-0 flex items-center space-x-1">
                  {plantTypeFilter === 'grass' ? <Sprout className="w-4 h-4" /> : <Leaf className="w-4 h-4" />}
                  <span>{scopeLabel}:</span>
                </span>

                <button
                  onClick={() => setForageFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    forageFilter === 'all'
                      ? 'bg-emerald-500 text-[#051B10] font-bold shadow-xs'
                      : 'bg-white/8 text-emerald-100 border border-white/12 hover:bg-white/15'
                  }`}
                >
                  {currentLang === 'mr' ? 'सर्व प्रत' : 'All Grades'} ({toMarathiNumerals(baseForType.length)})
                </button>

                <button
                  onClick={() => setForageFilter(forageFilter === 'High' ? 'all' : 'High')}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center space-x-1 ${
                    forageFilter === 'High'
                      ? 'bg-emerald-500 text-[#051B10] font-bold shadow-xs'
                      : 'bg-white/8 text-emerald-200 border border-emerald-400/25 hover:bg-white/15'
                  }`}
                >
                  <span>{currentLang === 'mr' ? 'उच्च प्रतीचा चारा' : 'High Palatability'}</span>
                  <span className="text-xs opacity-90 font-mono">({toMarathiNumerals(highCount)})</span>
                </button>

                <button
                  onClick={() => setForageFilter(forageFilter === 'Medium' ? 'all' : 'Medium')}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center space-x-1 ${
                    forageFilter === 'Medium'
                      ? 'bg-amber-400 text-[#1F1404] font-bold shadow-xs'
                      : 'bg-white/8 text-amber-200 border border-amber-400/25 hover:bg-white/15'
                  }`}
                >
                  <span>{currentLang === 'mr' ? 'मध्यम चारा' : 'Moderate Forage'}</span>
                  <span className="text-xs opacity-90 font-mono">({toMarathiNumerals(medCount)})</span>
                </button>

                <button
                  onClick={() => setForageFilter(forageFilter === 'Low' ? 'all' : 'Low')}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center space-x-1 ${
                    forageFilter === 'Low'
                      ? 'bg-stone-300 text-stone-950 font-bold shadow-xs'
                      : 'bg-white/8 text-stone-200 border border-white/15 hover:bg-white/15'
                  }`}
                >
                  <span>{currentLang === 'mr' ? 'कमी / अखाद्य' : 'Low / Non-palatable'}</span>
                  <span className="text-xs opacity-90 font-mono">({toMarathiNumerals(lowCount)})</span>
                </button>
              </div>

              {/* Grass Taste Filter — Strictly inside Grass Category */}
              {plantTypeFilter === 'grass' && (
                <div className="pt-2 border-t border-white/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <span className="text-xs sm:text-sm font-semibold text-emerald-300 px-1 shrink-0 flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    <span>{currentLang === 'mr' ? 'गवताची चव:' : currentLang === 'hi' ? 'घास का स्वाद:' : 'Grass Taste:'}</span>
                  </span>
                  {[
                    { id: 'all', labelMr: 'सर्व चवी', labelHi: 'सभी स्वाद', labelEn: 'All' },
                    { id: 'sweet', labelMr: 'गोडसर', labelHi: 'मीठा', labelEn: 'Sweet' },
                    { id: 'succulent', labelMr: 'रसाळ', labelHi: 'रसीला', labelEn: 'Succulent' },
                    { id: 'aromatic', labelMr: 'सुगंधी', labelHi: 'सुगंधित', labelEn: 'Aromatic' },
                    { id: 'protein_rich', labelMr: 'प्रोटीनयुक्त', labelHi: 'प्रोटीनयुक्त', labelEn: 'Protein-rich' },
                    { id: 'starchy', labelMr: 'पिठाळ / दाणेदार', labelHi: 'दानेदार', labelEn: 'Starchy' },
                    { id: 'astringent', labelMr: 'तुरट / तंतुमय', labelHi: 'कसैला', labelEn: 'Astringent' },
                  ].map((item) => {
                    const isSelected = tasteFilter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTasteFilter(item.id as TasteFilterType)}
                        className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                          isSelected
                            ? 'bg-emerald-500 text-[#051B10] font-bold shadow-xs'
                            : 'bg-white/8 text-emerald-100 border border-white/12 hover:bg-white/15'
                        }`}
                      >
                        {currentLang === 'mr' ? item.labelMr : currentLang === 'hi' ? item.labelHi : item.labelEn}
                      </button>
                    );
                  })}
                  {tasteFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setTasteFilter('all')}
                      className="text-xs text-emerald-300 underline font-semibold px-1.5 shrink-0 cursor-pointer"
                    >
                      {currentLang === 'mr' ? 'रीसेट' : currentLang === 'hi' ? 'रीसेट' : 'Reset'}
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* Collapsible Monthly Phenology Bar (Opened via Month toggle or Home Calendar tile) */}
      {showMonthBar && (
      <div className="glass-crystal-dark rounded-[26px] p-4 sm:p-5 space-y-3.5 animate-in fade-in duration-150 text-white">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <span className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
              <Calendar className="w-4 h-4" />
            </span>
            <div>
              <h4 className="text-sm sm:text-base font-bold text-white flex items-center space-x-1.5">
                <span>
                  {currentLang === 'mr'
                    ? 'मासिक फुलोरा व बीज धारणा दिनदर्शिका'
                    : currentLang === 'hi'
                    ? 'मासिक पुष्पन एवं बीज धारण कैलेंडर'
                    : 'Monthly Phenology & Seed Calendar'}
                </span>
              </h4>
              <p className="text-xs sm:text-sm text-emerald-100/80">
                {currentLang === 'mr'
                  ? 'प्रत्येक महिन्याच्या चिन्हावरून त्याचा खास ऋतू-उद्देश ओळखा आणि सक्रिय प्रजाती पहा'
                  : currentLang === 'hi'
                  ? 'प्रत्येक महीने के प्रतीक से उसकी खासियत पहचानें और सक्रिय प्रजातियाँ देखें'
                  : 'See why each month is special via its phenology symbol, then tap to filter active species'}
              </p>
            </div>
          </div>

          {selectedMonthId !== null && (
            <button
              onClick={() => setSelectedMonthId(null)}
              className="text-xs font-bold text-emerald-200 hover:text-white px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 cursor-pointer shrink-0"
            >
              {currentLang === 'mr' ? 'सर्व महिने' : 'Show All'}
            </button>
          )}
        </div>

        {/* Phenology Symbol Legend so users immediately know what each month icon means */}
        <PhenologySymbolLegend currentLang={currentLang} />

        {/* 12-Month Horizontal Scrollable Selector Strip with Symbolic Representation */}
        <div className="flex items-stretch space-x-2 overflow-x-auto no-scrollbar pb-1.5">
          {MONTHS_DATA.map((m) => {
            const isSelected = selectedMonthId === m.id;
            const shortName = currentLang === 'mr' ? m.shortMr : currentLang === 'hi' ? m.shortHi : m.shortEn;
            const specialTag = getMonthSpecialTag(m, currentLang);

            return (
              <button
                key={m.id}
                onClick={() => setSelectedMonthId(isSelected ? null : m.id)}
                className={`flex flex-col items-center justify-between gap-1 min-w-[82px] py-2 px-2.5 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-500 text-[#051B10] border-emerald-300 shadow-md scale-[1.03]'
                    : 'bg-white/8 hover:bg-white/15 text-emerald-50 border-white/12'
                }`}
                title={`${currentLang === 'mr' ? m.nameMr : m.nameEn} — ${specialTag}`}
              >
                <span className="font-bold text-xs sm:text-sm tracking-tight">{shortName}</span>
                <MonthSymbolIcon
                  symbolType={m.symbolType}
                  active={isSelected}
                  className="w-4 h-4 shrink-0"
                />
                <span className={`text-xs font-semibold leading-tight text-center line-clamp-1 ${isSelected ? 'text-[#051B10]/90' : 'text-emerald-200/90'}`}>
                  {specialTag}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Month Preview Gallery (Flower & Seed Pictures Bar) */}
        {activeMonth && (
          <div className="bg-black/30 rounded-2xl p-3.5 border border-white/12 space-y-2.5 animate-in fade-in duration-150">
            <div className="flex flex-wrap items-center justify-between text-xs sm:text-sm gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0 mt-0.5">
                  <MonthSymbolIcon symbolType={activeMonth.symbolType} className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <span className="font-bold text-emerald-200 block">
                    {currentLang === 'mr' ? activeMonth.nameMr : currentLang === 'hi' ? activeMonth.nameHi : activeMonth.nameEn} · {getMonthSpecialTag(activeMonth, currentLang)}
                  </span>
                  <span className="text-xs text-emerald-50/85 block mt-0.5">
                    {currentLang === 'mr' ? activeMonth.seasonContextMr : currentLang === 'hi' ? activeMonth.seasonContextHi : activeMonth.seasonContextEn}
                  </span>
                </div>
              </div>
              <span className="text-xs text-emerald-300 font-bold shrink-0">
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
                const orderedMonthUrls = Array.from(new Set(monthCandidates.map((c) => c.src).filter(Boolean)));
                const photoSrc = orderedMonthUrls[0] || monthSvg;
                const monthFallbacks = [...orderedMonthUrls.slice(1), monthSvg];

                return (
                  <div
                    key={sp.id}
                    onClick={() => onSelectSpecies(sp)}
                    className="shrink-0 w-36 sm:w-40 bg-white/8 hover:bg-white/14 rounded-xl border border-white/14 overflow-hidden shadow-sm hover:border-emerald-400/50 cursor-pointer group transition-all flex flex-col"
                  >
                    <div className="h-20 bg-[#0A2618] overflow-hidden relative shrink-0">
                      <CachedImg
                        src={photoSrc}
                        fallbackSrcs={monthFallbacks}
                        speciesId={sp.id}
                        lowBandwidthMode="thumbnail"
                        alt={sp.marathiName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                      <span className="absolute bottom-1 right-1 bg-black/70 text-emerald-300 w-5 h-5 rounded-md flex items-center justify-center">
                        {isTreeSpecies(sp) ? <TreePine className="w-3 h-3 text-amber-300" /> : isMedicinalSpecies(sp) ? <HeartPulse className="w-3 h-3 text-teal-300" /> : isFungiAlgaeLichenSpecies(sp) ? <Sparkles className="w-3 h-3 text-cyan-300" /> : isWeedSpecies(sp) ? <AlertTriangle className="w-3 h-3 text-rose-300" /> : <Sprout className="w-3 h-3" />}
                      </span>
                    </div>
                    <div className="p-2 space-y-0.5">
                      <p className="font-bold text-xs text-white leading-snug break-words whitespace-normal">
                        {currentLang === 'en' ? sp.englishName : sp.marathiName}
                      </p>
                      <p className="text-[11px] text-emerald-100/75 italic leading-snug break-words whitespace-normal" data-no-dom-translate="true">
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
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-100/85 px-1 font-medium">
        <span>
          {onlyFavorites
            ? currentLang === 'mr'
              ? `अभ्यास संचात ${toMarathiNumerals(sortedSpecies.length)} आवडत्या प्रजाती · सर्व ७ गट`
              : currentLang === 'hi'
              ? `बुकमार्क सूची में ${toMarathiNumerals(sortedSpecies.length)} पसंदीदा प्रजातियाँ · सभी ७ श्रेणियाँ`
              : `Showing ${sortedSpecies.length} bookmarked species · All 7 categories`
            : currentLang === 'mr'
            ? `एकूण प्रजाती: ${toMarathiNumerals(sortedSpecies.length)} उपलब्ध · पेंच स्थानिक प्रथम`
            : currentLang === 'hi'
            ? `कुल प्रजातियाँ: ${toMarathiNumerals(sortedSpecies.length)} · पेंच स्थानीय प्रथम`
            : `Showing ${sortedSpecies.length} species · Pench local first`}
        </span>
        {selectedMonthId !== null && activeMonth && (
          <span className="text-emerald-300 font-semibold inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? activeMonth.nameMr : activeMonth.nameEn} {currentLang === 'mr' ? 'ऋतुचक्र' : 'Phenology'}</span>
          </span>
        )}
      </div>

      {/* Compact Pre-fetch Offline Image Queue & Low-Bandwidth Data Saver Control */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-black/30 border border-white/12 text-xs text-emerald-100/90">
        <div className="flex items-center gap-2 min-w-0">
          {imageQueueSnap.networkMode === 'offline' ? (
            <WifiOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          ) : (
            <Download className={`w-3.5 h-3.5 text-emerald-300 shrink-0 ${imageQueueSnap.isPrefetching ? 'animate-bounce' : ''}`} />
          )}
          <span className="truncate font-medium">
            {imageQueueSnap.networkMode === 'offline'
              ? currentLang === 'mr'
                ? `ऑफलाईन मोड: ${toMarathiNumerals(imageQueueSnap.prefetchedThumbsCount)}/${toMarathiNumerals(imageQueueSnap.totalSpecies || species.length)} प्रजातींचे फोटो ऑफलाईन सज्ज`
                : currentLang === 'hi'
                ? `ऑफ़लाइन मोड: ${toMarathiNumerals(imageQueueSnap.prefetchedThumbsCount)}/${toMarathiNumerals(imageQueueSnap.totalSpecies || species.length)} प्रजातियों के थंबनेल सहेजे`
                : `Offline Mode: ${imageQueueSnap.prefetchedThumbsCount}/${imageQueueSnap.totalSpecies || species.length} offline thumbnails ready`
              : imageQueueSnap.networkMode === 'low-bandwidth'
              ? currentLang === 'mr'
                ? `कमी नेटवर्क / डेटा सेव्हर: हलके थंबनेल सुरू (${toMarathiNumerals(imageQueueSnap.prefetchedThumbsCount)}/${toMarathiNumerals(imageQueueSnap.totalSpecies || species.length)}) · प्रजाती उघडताच HD फोटो`
                : currentLang === 'hi'
                ? `कम नेटवर्क / डेटा सेवर: हल्के थंबनेल चालू (${toMarathiNumerals(imageQueueSnap.prefetchedThumbsCount)}/${toMarathiNumerals(imageQueueSnap.totalSpecies || species.length)}) · खोलने पर HD`
                : `Low-Bandwidth Mode: Showing thumbnails (${imageQueueSnap.prefetchedThumbsCount}/${imageQueueSnap.totalSpecies || species.length}) · Full-res loads on tap`
              : currentLang === 'mr'
              ? `ऑफलाईन फोटो रांग: ${toMarathiNumerals(imageQueueSnap.prefetchedThumbsCount)}/${toMarathiNumerals(imageQueueSnap.totalSpecies || species.length)} जतन${imageQueueSnap.isPrefetching ? ' (सुरू...)' : ' ✓'}`
              : currentLang === 'hi'
              ? `ऑफ़लाइन फोटो कतार: ${toMarathiNumerals(imageQueueSnap.prefetchedThumbsCount)}/${toMarathiNumerals(imageQueueSnap.totalSpecies || species.length)} सहेजे${imageQueueSnap.isPrefetching ? ' (जारी...)' : ' ✓'}`
              : `Offline Image Queue: ${imageQueueSnap.prefetchedThumbsCount}/${imageQueueSnap.totalSpecies || species.length} cached${imageQueueSnap.isPrefetching ? ' (prefetching...)' : ' ✓'}`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => offlineImageQueue.setManualLowBandwidth(!imageQueueSnap.manualLowBandwidth)}
          className={`px-2.5 py-1 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 border transition-colors cursor-pointer shrink-0 ${
            imageQueueSnap.networkMode === 'low-bandwidth' || imageQueueSnap.manualLowBandwidth
              ? 'bg-amber-400/20 text-amber-200 border-amber-300/40'
              : 'bg-white/8 text-emerald-100/85 border-white/15 hover:bg-white/15'
          }`}
          title={
            currentLang === 'mr'
              ? 'कमी इंटरनेटवर फक्त हलके थंबनेल दाखवा; प्रजाती उघडल्यावर पूर्ण फोटो लोड होईल'
              : 'Toggle Low-Bandwidth thumbnail mode (full-res loads only when a species is opened)'
          }
        >
          <Gauge className="w-3 h-3 shrink-0" />
          <span>
            {currentLang === 'mr'
              ? imageQueueSnap.manualLowBandwidth
                ? 'डेटा सेव्हर: चालू'
                : 'डेटा सेव्हर'
              : currentLang === 'hi'
              ? imageQueueSnap.manualLowBandwidth
                ? 'डेटा सेवर: चालू'
                : 'डेटा सेवर'
              : imageQueueSnap.manualLowBandwidth
              ? 'Data Saver: On'
              : 'Data Saver'}
          </span>
        </button>
      </div>

      {/* Responsive 2-Column Modern Glassmorphic Modular Species Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sortedSpecies.map((sp) => {
          const isTree = isTreeSpecies(sp);
          const isMed = isMedicinalSpecies(sp);
          const isWeed = isWeedSpecies(sp);
          const isClimber = isClimberParasiteSpecies(sp);
          const isFungi = isFungiAlgaeLichenSpecies(sp);
          const isLegume = isLegumeSpecies(sp);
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
          const curatedGallery = getCuratedPhotoGalleryForSpecies(sp.id, sp.scientificName).filter(
            (g) => g.photoUrl && !dbService.isBadOrBrokenImageUrl(g.photoUrl, sp.id)
          );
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
            if (curated.photoUrl && curated.photoUrl !== curated.thumbnailUrl) {
              cardCandidates.push({
                src: curated.photoUrl,
                score: getBotanicalPhotoPriorityScore(curated) - 1
              });
            }
          }
          for (const g of curatedGallery.slice(0, 3)) {
            cardCandidates.push({
              src: g.thumbnailUrl || g.photoUrl,
              score: getBotanicalPhotoPriorityScore(g) - 2
            });
          }
          if (realDefaultPhoto) {
            cardCandidates.push({
              src: realDefaultPhoto,
              score: getBotanicalPhotoPriorityScore({ url: realDefaultPhoto, attribution: sp.photoAttribution })
            });
          }
          cardCandidates.sort((a, b) => b.score - a.score);
          const orderedUniqueUrls = Array.from(new Set(cardCandidates.map((c) => c.src).filter(Boolean)));
          const topCandidate = cardCandidates[0];
          const cardPhotoUrl = orderedUniqueUrls[0] || svgFallback;
          const fallbackUrls = [...orderedUniqueUrls.slice(1), svgFallback];

          return (
            <div
              key={sp.id}
              id={`species-card-${sp.id}`}
              onClick={() => onSelectSpecies(sp)}
              className="glass-crystal-dark glass-crystal-dark-hover rounded-[22px] cursor-pointer overflow-hidden flex select-none group p-2.5 sm:p-3 gap-3 text-white"
            >
              {/* Vivid Botanical Photo Thumbnail with Guaranteed Multi-Fallback Cascade */}
              <div className="w-24 sm:w-28 min-h-[112px] self-stretch shrink-0 rounded-2xl bg-[#0A2618] overflow-hidden relative ring-1 ring-white/15 shadow-md">
                <CachedImg
                  src={cardPhotoUrl}
                  fallbackSrcs={fallbackUrls}
                  speciesId={sp.id}
                  lowBandwidthMode="thumbnail"
                  alt={sp.marathiName}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/55 to-transparent" />

                {topCandidate?.isManual ? (
                  <span className="absolute bottom-1.5 inset-x-1.5 px-1.5 py-0.5 rounded-lg bg-emerald-500/95 text-[#051B10] text-xs font-bold text-center truncate shadow-xs inline-flex items-center justify-center gap-1">
                    <Camera className="w-2.5 h-2.5 shrink-0" />
                    <span>{currentLang === 'mr' ? 'सदस्य फोटो' : currentLang === 'hi' ? 'सदस्य फोटो' : 'Member'}</span>
                  </span>
                ) : (
                  <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-lg bg-black/55 backdrop-blur-md border border-white/15 flex items-center justify-center text-emerald-300">
                    {isTree ? <TreePine className="w-3.5 h-3.5 text-amber-300" /> : isMed ? <HeartPulse className="w-3.5 h-3.5 text-teal-300" /> : isClimber ? <Flower2 className="w-3.5 h-3.5 text-fuchsia-300" /> : isFungi ? <Sparkles className="w-3.5 h-3.5 text-cyan-300" /> : isWeed ? <AlertTriangle className="w-3.5 h-3.5 text-rose-300" /> : <Sprout className="w-3.5 h-3.5 text-emerald-300" />}
                  </span>
                )}
              </div>

              {/* Modular Card Body */}
              <div className="flex-1 flex flex-col justify-between space-y-2 min-w-0 py-0.5">
                {/* Header Row: Name + Unboxed Locality & Taxonomy Metadata + Action Buttons */}
                <div className="flex items-start justify-between gap-1.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
                      <h3 className="font-display-atlas font-bold text-[15px] sm:text-lg text-white break-words whitespace-normal group-hover:text-emerald-300 transition-colors leading-snug">
                        {currentLang === 'en' ? sp.englishName : sp.marathiName}
                      </h3>
                      <SpeciesSafetyChip species={sp} currentLang={currentLang} />
                    </div>

                    <p className="text-xs sm:text-sm text-emerald-100/80 break-words whitespace-normal leading-snug mt-0.5" data-no-dom-translate="true">
                      <span className="italic font-medium text-emerald-200/95">{sp.scientificName}</span>
                      <span className="mx-1 text-white/30" aria-hidden="true">·</span>
                      <span className="text-emerald-100/70">
                        {isTree || isMed || isWeed || isClimber || isFungi ? sp.family : isLegume ? 'Fabaceae' : (sp.tribe || 'Poaceae')}
                      </span>
                    </p>

                    <p className="text-xs font-medium text-emerald-300/95 truncate mt-0.5">
                      {isPenchKeystoneSpecies(sp) ? (
                        <span className="text-amber-300 font-semibold">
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
                          <span className="mx-1 text-white/30" aria-hidden="true">·</span>
                          <span className="text-amber-200">
                            {currentLang === 'mr' ? 'वनवृक्ष' : currentLang === 'hi' ? 'वन वृक्ष' : 'Forest Tree'}
                          </span>
                        </>
                      )}
                      {isMed && (
                        <>
                          <span className="mx-1 text-white/30" aria-hidden="true">·</span>
                          <span className="text-teal-200">
                            {currentLang === 'mr' ? 'वनौषधी' : currentLang === 'hi' ? 'औषधीय' : 'Medicinal'}
                          </span>
                        </>
                      )}
                      {isWeed && (
                        <>
                          <span className="mx-1 text-white/30" aria-hidden="true">·</span>
                          <span className="text-rose-300">
                            {currentLang === 'mr' ? 'तण प्रजाती' : currentLang === 'hi' ? 'खरपतवार' : 'Weed'}
                          </span>
                        </>
                      )}
                      {isLegume && (
                        <>
                          <span className="mx-1 text-white/30" aria-hidden="true">·</span>
                          <span className="text-lime-200">
                            {currentLang === 'mr' ? 'द्विदल शिंबी' : currentLang === 'hi' ? 'दलहनी' : 'Legume'}
                          </span>
                        </>
                      )}
                      {isClimber && (
                        <>
                          <span className="mx-1 text-white/30" aria-hidden="true">·</span>
                          <span className="text-fuchsia-200">
                            {sp.climberParasiteCategory === 'epiphyte_vanda'
                              ? (currentLang === 'mr' ? 'रानवांदा (अधिपादप)' : currentLang === 'hi' ? 'वांदा ऑर्किड' : 'Wild Vanda')
                              : sp.climberParasiteCategory === 'parasitic_plant'
                              ? (currentLang === 'mr' ? 'परजीवी वनस्पती' : currentLang === 'hi' ? 'परजीवी' : 'Parasitic')
                              : (currentLang === 'mr' ? 'रानवेल' : currentLang === 'hi' ? 'वन लता' : 'Creeper')}
                          </span>
                        </>
                      )}
                      {isFungi && (
                        <>
                          <span className="mx-1 text-white/30" aria-hidden="true">·</span>
                          <span className="text-cyan-200">
                            {sp.fungiAlgaeLichenCategory === 'forest_algae'
                              ? (currentLang === 'mr' ? 'वन शैवाल' : currentLang === 'hi' ? 'शैवाल' : 'Forest Algae')
                              : sp.fungiAlgaeLichenCategory === 'forest_lichen'
                              ? (currentLang === 'mr' ? 'दगडफूल / लायकेन' : currentLang === 'hi' ? 'लाइकेन' : 'Forest Lichen')
                              : (currentLang === 'mr' ? 'वन बुरशी व अळंबी' : currentLang === 'hi' ? 'वन कवक' : 'Forest Fungus')}
                          </span>
                        </>
                      )}
                      {onlyFavorites && !isTree && !isMed && !isWeed && !isLegume && !isClimber && !isFungi && (
                        <>
                          <span className="mx-1 text-white/30" aria-hidden="true">·</span>
                          <span className="text-emerald-200">
                            {currentLang === 'mr' ? 'गवत' : currentLang === 'hi' ? 'घास' : 'Grass'}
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
                        className="p-1.5 rounded-xl text-emerald-200/70 hover:text-white hover:bg-white/12 transition-colors cursor-pointer"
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
                          ? 'text-amber-300 bg-amber-400/15 ring-1 ring-amber-400/40'
                          : 'text-emerald-200/55 hover:text-amber-300 hover:bg-white/10'
                      }`}
                      title={
                        currentLang === 'mr'
                          ? (favorites.includes(sp.id) ? 'आवडत्या यादीतून काढा' : 'आवडत्या यादीत जोडा')
                          : (favorites.includes(sp.id) ? 'Remove from favorites' : 'Add to favorites')
                      }
                    >
                      <Star className={`w-4 h-4 ${favorites.includes(sp.id) ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>

                    <div className="p-1 rounded-xl text-emerald-200/60 group-hover:text-emerald-300 group-hover:translate-x-0.5 transition-all">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Clean 3-Column Translucent Glass Trait Modules */}
                {isTree ? (
                  <div className="grid grid-cols-3 gap-2 text-xs bg-white/7 px-2.5 py-2 rounded-xl border border-white/10">
                    <div className="min-w-0">
                      <span className="text-xs text-emerald-200/75 font-medium block">
                        {currentLang === 'mr' ? 'वृक्ष उंची' : 'Stature'}
                      </span>
                      <span className="font-semibold text-white truncate block text-xs sm:text-sm tabular-nums">
                        {formatBotanicalHeight(sp.heightRange, currentLang)}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <span className="text-xs text-amber-300/90 font-medium block">
                        {currentLang === 'mr' ? 'वन्यजीव' : 'Wildlife'}
                      </span>
                      <span className="font-semibold text-white truncate block text-xs sm:text-sm">
                        {currentLang === 'en'
                          ? [...(sp.treeWildlife?.animalsEn || []), ...(sp.treeWildlife?.birdsEn || [])].slice(0, 2).join(', ') || 'Wildlife Food'
                          : [...(sp.treeWildlife?.animalsMr || []), ...(sp.treeWildlife?.birdsMr || [])].slice(0, 2).join(', ') || 'वन्यजीव आधार'}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <span className="text-xs text-emerald-300/90 font-medium block">
                        {currentLang === 'mr' ? 'ऋतुचक्र' : 'Phenology'}
                      </span>
                      <span className="font-semibold text-emerald-100 truncate block text-xs sm:text-sm">
                        {currentLang === 'mr' ? '३ ऋतू · ४ भाग' : '3 Seasons'}
                      </span>
                    </div>
                  </div>
                ) : isWeed ? (
                  <div className="grid grid-cols-3 gap-2 text-xs bg-rose-950/35 px-2.5 py-2 rounded-xl border border-rose-400/20">
                    <div className="min-w-0">
                      <span className="text-xs text-rose-200/85 font-medium block">
                        {currentLang === 'mr' ? 'प्रकार' : 'Category'}
                      </span>
                      <span className="font-semibold text-white truncate block text-xs sm:text-sm">
                        {sp.weedCategory === 'invasive_forest' ? (currentLang === 'mr' ? 'जंगल व कुरण' : 'Forest Invasive')
                          : sp.weedCategory === 'kharif_crop' ? (currentLang === 'mr' ? 'खरीप पीक' : 'Kharif Crop')
                          : sp.weedCategory === 'rabi_crop' ? (currentLang === 'mr' ? 'रब्बी व बाग' : 'Rabi / Orchard')
                          : sp.weedCategory === 'parasitic' ? (currentLang === 'mr' ? 'परजीवी तण' : 'Parasitic')
                          : sp.weedCategory === 'aquatic' ? (currentLang === 'mr' ? 'पाणतण' : 'Aquatic')
                          : (currentLang === 'mr' ? 'पडीक जमीन' : 'Wasteland')}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <span className="text-xs text-emerald-200/75 font-medium block">
                        {currentLang === 'mr' ? 'उंची' : 'Height'}
                      </span>
                      <span className="font-semibold text-white truncate block text-xs sm:text-sm tabular-nums">
                        {formatBotanicalHeight(sp.heightRange, currentLang)}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <span className="text-xs text-rose-200/85 font-medium block">
                        {currentLang === 'mr' ? 'धोका प्रत' : 'Risk'}
                      </span>
                      <span className={`font-semibold truncate block text-xs sm:text-sm ${
                        sp.palatability === 'Toxic' ? 'text-rose-300' : 'text-amber-200'
                      }`}>
                        {sp.palatability === 'Toxic'
                          ? (currentLang === 'mr' ? 'विषारी' : 'Toxic')
                          : (currentLang === 'mr' ? 'आक्रमक' : 'Invasive')}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2 text-xs bg-white/7 px-2.5 py-2 rounded-xl border border-white/10">
                    <div className="min-w-0">
                      <span className="text-xs text-emerald-200/75 font-medium block">
                        {currentLang === 'mr' ? 'पर्णस्पर्श' : currentLang === 'hi' ? 'स्पर्श' : 'Surface'}
                      </span>
                      <span className="font-semibold text-white truncate block text-xs sm:text-sm">
                        {tactileFeelStr}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <span className="text-xs text-emerald-200/75 font-medium block">
                        {currentLang === 'mr' ? 'उंची' : currentLang === 'hi' ? 'ऊंचाई' : 'Height'}
                      </span>
                      <span className="font-semibold text-white truncate block text-xs sm:text-sm tabular-nums">
                        {formatBotanicalHeight(sp.heightRange, currentLang)}
                      </span>
                    </div>

                    {isMed ? (
                      <div className="min-w-0">
                        <span className="text-xs text-teal-200/85 font-medium block">
                          {currentLang === 'mr' ? 'उपयोगी भाग' : currentLang === 'hi' ? 'उपयोगी भाग' : 'Part Used'}
                        </span>
                        <span className="font-semibold text-teal-100 truncate block text-xs sm:text-sm">
                          {currentLang === 'mr' ? (sp.partsUsedMr || sp.partsUsed || 'पंचांग') : (sp.partsUsed || 'Whole Plant')}
                        </span>
                      </div>
                    ) : (
                      <div className="min-w-0">
                        <span className="text-xs text-emerald-200/75 font-medium block">
                          {currentLang === 'mr' ? 'चारा प्रत' : currentLang === 'hi' ? 'चारा गुणवत्ता' : 'Forage'}
                        </span>
                        <span
                          className={`font-semibold truncate block text-xs sm:text-sm ${
                            sp.palatability === 'High'
                              ? 'text-emerald-300'
                              : sp.palatability === 'Medium'
                              ? 'text-amber-300'
                              : 'text-stone-300'
                          }`}
                        >
                          {localizedPalatability}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Concise Field Footer */}
                {isTree ? (
                  <div className="flex items-center justify-between gap-2 text-xs text-emerald-100/85 pt-0.5">
                    <span className="truncate font-medium text-amber-200/95">
                      {(currentLang === 'mr' ? sp.treeWildlife?.birdsMr?.[0] : sp.treeWildlife?.birdsEn?.[0]) || (currentLang === 'mr' ? 'पक्षी व वन्यजीव' : currentLang === 'hi' ? 'पक्षी व वन्यजीव' : 'Avian & Wildlife Host')} · {localizedSeasonStr}
                    </span>
                    <span className="font-semibold text-emerald-300 shrink-0">
                      {currentLang === 'mr' ? '३ ऋतू →' : currentLang === 'hi' ? '३ ऋतुएँ →' : '3 Seasons →'}
                    </span>
                  </div>
                ) : isMed ? (
                  <div className="flex items-center justify-between gap-2 text-xs text-emerald-100/85 pt-0.5">
                    <span className="truncate font-medium text-teal-200/95">
                      {(sp.ailmentsTreated || [])[0] || (currentLang === 'mr' ? sp.partsUsedMr || 'औषधी उपयोग' : sp.partsUsed || (currentLang === 'hi' ? 'औषधीय उपयोग' : 'Medicinal Use'))} · {localizedSeasonStr}
                    </span>
                    <span className="font-semibold text-teal-300 shrink-0">
                      {sp.safetyWarningMr ? (currentLang === 'mr' ? 'खबरदारी →' : currentLang === 'hi' ? 'सावधानी →' : 'Precaution →') : (currentLang === 'mr' ? 'उपयोग →' : currentLang === 'hi' ? 'उपयोग →' : 'Uses →')}
                    </span>
                  </div>
                ) : isWeed ? (
                  <div className="flex items-center justify-between gap-2 text-xs text-emerald-100/85 pt-0.5">
                    <span className="truncate font-medium text-rose-200/95">
                      {getConciseSnippet((currentLang === 'mr' ? sp.weedImpactMr : sp.weedImpactEn) || sp.ecologicalRole, 58)}
                    </span>
                    <span className="font-semibold text-rose-300 shrink-0">
                      {currentLang === 'mr' ? 'नियंत्रण →' : currentLang === 'hi' ? 'नियंत्रण →' : 'Control →'}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 text-xs text-emerald-100/85 pt-0.5">
                    {!isLegume ? (
                      <span className="truncate font-medium text-amber-200/95">
                        {getTasteNoteLabel(tasteProfile.dominantNote, currentLang)} · {localizedSeasonStr}
                      </span>
                    ) : (
                      <span className="truncate font-medium text-lime-200/95">
                        {currentLang === 'mr' ? 'द्विदल प्रोटीन चारा' : currentLang === 'hi' ? 'दलहनी प्रोटीन चारा' : 'Protein Legume'} · {localizedSeasonStr}
                      </span>
                    )}
                    <span className="font-semibold text-emerald-300 shrink-0">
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
          <div className="md:col-span-2 glass-crystal-dark rounded-[26px] p-8 sm:p-12 text-center space-y-3 mt-4 text-white">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center justify-center mx-auto">
              <Sprout className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              {currentLang === 'mr'
                ? 'जुळणारी प्रजाती आढळली नाही'
                : 'No matching species found in this category'}
            </h3>
            <p className="text-xs sm:text-sm text-emerald-100/75 max-w-sm mx-auto">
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
                setMedicinalSubFilter('all');
                setClimberSubFilter('all');
                setFungiSubFilter('all');
                setTasteFilter('all');
                setOnlyFavorites(false);
                setSelectedMonthId(null);
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#051B10] font-bold text-xs shadow-sm transition-colors cursor-pointer"
            >
              {currentLang === 'mr' ? 'गाळणी रीसेट करा' : 'Reset Filters'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
