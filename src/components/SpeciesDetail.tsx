import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Camera,
  GitCompare,
  ShieldCheck,
  ExternalLink,
  Layers,
  Sparkles,
  Loader2,
  CheckCircle2,
  X,
  TreePine,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Share2,
  Globe,
  Star,
  Flag,
  AlertTriangle,
  Play,
  Pause,
  Calendar,
  Sprout,
  MapPin,
  Ruler,
  Leaf,
  Sun,
  HeartPulse,
  ShieldAlert,
  CloudRain,
  Snowflake,
  Search,
  Binoculars,
  Flower2,
  Info,
  Droplets,
  User,
  Feather,
  Bug,
  Stethoscope,
  FlaskConical,
  BookOpen
} from 'lucide-react';
import { ReportSpeciesImageModal } from './ReportSpeciesImageModal';
import { ImageSlotType } from '../services/imageReportService';
import { CachedImg } from './CachedImg';
import { ReadableBulletList } from './ReadableBulletList';
import { LookAlikeCompareCard } from './LookAlikeCompareCard';
import { GrassSpecies, GrassPhoto, Language } from '../types';
import { fetchMultiSourceSpeciesPhotos } from '../services/wikimedia';
import { dbService } from '../services/db';
import { generateBotanicalSvg } from '../utils/grassVisuals';
import {
  getCuratedPhotoForSpecies,
  getCuratedPhotoGalleryForSpecies,
  getCuratedSeedPhotoForSpecies,
  getBotanicalPhotoPriorityScore,
  isINaturalistPhotoUrl,
  toWikimediaUrl
} from '../data/speciesPhotoIndex';
import { getSpeciesTasteProfile } from '../utils/grassTasteHelper';
import { translateSeedDescription, toMarathiNumerals } from '../utils/translationEngine';
import { translateOfflineTextQuick } from '../services/translatorService';
import { rescanGoogleTranslate } from '../utils/googleTranslateHelper';
import { getSeedHarvestMonths } from '../utils/seedHarvestHelper';
import { formatBotanicalHeight, normalizeBotanicalText } from '../utils/botanicalFormatter';
import { t } from '../utils/strings';
import {
  uiSectionLabels,
  anatomyLabels,
  palatabilityTranslations,
  localizeSeason,
  localizeBotanicalText
} from '../utils/localization';

interface SpeciesDetailProps {
  species: GrassSpecies;
  allSpecies?: GrassSpecies[];
  cachedPhotos?: GrassPhoto[];
  currentLang: Language;
  communityPhotos?: GrassPhoto[];
  onBack: () => void;
  onCompareWith: (species: GrassSpecies, lookAlike?: GrassSpecies) => void;
  onPhotosUpdated?: () => void;
}

export const SpeciesDetail: React.FC<SpeciesDetailProps> = ({
  species,
  allSpecies = [],
  cachedPhotos = [],
  currentLang,
  communityPhotos = [],
  onBack,
  onCompareWith,
  onPhotosUpdated
}) => {
  const [photos, setPhotos] = useState<GrassPhoto[]>([]);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [activePhotoOverrideSrc, setActivePhotoOverrideSrc] = useState<string>('');
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
  const [thumbFallbackUrls, setThumbFallbackUrls] = useState<Record<string, string>>({});
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  const isOfflineTranslateMode =
    typeof navigator !== 'undefined' &&
    (!navigator.onLine || (typeof localStorage !== 'undefined' && localStorage.getItem('offline_only_mode') === 'true'));

  const [showLightbox, setShowLightbox] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(1);
  const [showAttribution, setShowAttribution] = useState(false);
  const [isSlideshowPlaying, setIsSlideshowPlaying] = useState(true);
  const [showAdvancedSpecs, setShowAdvancedSpecs] = useState(false);
  const touchStartXRef = React.useRef<number | null>(null);

  const isMedicinal = species.plantType === 'medicinal';
  const isTree = species.plantType === 'tree';
  const isWeed = species.plantType === 'weed';
  const isLegume =
    species.plantType === 'legume' ||
    (!isMedicinal && !isTree && !isWeed && (species.family || '').toLowerCase().includes('fab'));
  const [activeDetailTab, setActiveDetailTab] = useState<'profile' | 'uses' | 'weed_control' | 'seed' | 'ecology' | 'tree_overview' | 'tree_visuals' | 'tree_id' | 'tree_wildlife'>('profile');
  const [seedOverrideUrl, setSeedOverrideUrl] = useState<string>('');
  const [treeSlotOverrides, setTreeSlotOverrides] = useState<Record<string, string>>({});
  const [customLightboxPhoto, setCustomLightboxPhoto] = useState<{
    url: string;
    title: string;
    photographer: string;
    license: string;
    source: string;
    caption: string;
  } | null>(null);

  useEffect(() => {
    if (currentLang !== 'en') {
      rescanGoogleTranslate(currentLang);
    }
  }, [species.id, currentLang, activeDetailTab]);

  // Report Wrong Image State
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportTargetUrl, setReportTargetUrl] = useState<string>('');
  const [reportImageType, setReportImageType] = useState<ImageSlotType>('hero');

  const readSavedSeedOverride = (spId: string): string => {
    try {
      const raw = localStorage.getItem(`rectified_seed_photo_${spId}`) || '';
      if (!raw) return '';
      if (raw.trim().startsWith('{')) {
        const parsed = JSON.parse(raw);
        return typeof parsed?.photoUrl === 'string' ? parsed.photoUrl : '';
      }
      return raw;
    } catch {
      return '';
    }
  };

  useEffect(() => {
    setActiveDetailTab(species.plantType === 'tree' ? 'tree_overview' : 'profile');
    setCustomLightboxPhoto(null);
    setTreeSlotOverrides({});
    setSeedOverrideUrl(readSavedSeedOverride(species.id));
    setShowAdvancedSpecs(false);
  }, [species.id, species.plantType]);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      if (!detail || detail.speciesId !== species.id) return;
      if (detail.imageType === 'seed') {
        setSeedOverrideUrl(detail.rectifiedImageUrl || '');
      } else if (typeof detail.imageType === 'string' && detail.imageType.startsWith('tree_')) {
        setTreeSlotOverrides((prev) => ({ ...prev, [detail.imageType]: detail.rectifiedImageUrl || '' }));
      } else if (detail.removedImageUrl) {
        setFailedUrls((prev) => {
          const next = new Set(prev);
          next.add(detail.removedImageUrl);
          return next;
        });
      }
    };
    window.addEventListener('botanical-species-rectified', handler);
    return () => window.removeEventListener('botanical-species-rectified', handler);
  }, [species.id]);

  const handleOpenReportImage = (url: string = '', type: ImageSlotType = 'hero') => {
    setReportTargetUrl(type === 'seed' ? (url || seedOverrideUrl || '') : (url || displayHeroUrl || ''));
    setReportImageType(type);
    setShowReportModal(true);
  };

  const handleImageRectified = (newPhotoUrl: string, newThumbUrl: string) => {
    if (reportImageType === 'seed') {
      setSeedOverrideUrl(newPhotoUrl);
    } else if (reportImageType.startsWith('tree_')) {
      setTreeSlotOverrides((prev) => ({
        ...prev,
        [reportImageType]: newPhotoUrl
      }));
    } else {
      if (reportTargetUrl) {
        setFailedUrls((prev) => {
          const next = new Set(prev);
          next.add(reportTargetUrl);
          return next;
        });
        setPhotos((prev) => prev.filter((p) => p.url !== reportTargetUrl && p.thumbnailUrl !== reportTargetUrl));
      }
      if (newPhotoUrl) {
        setActivePhotoOverrideSrc(newPhotoUrl);
        setHeroImageFailed(false);
      } else {
        setActivePhotoOverrideSrc('');
      }
    }

    if (newPhotoUrl && !reportImageType.startsWith('tree_')) {
      const rectifiedRecord: GrassPhoto = {
        id: `rectified_${reportImageType}_${species.id}_${Date.now()}`,
        speciesId: species.id,
        url: newPhotoUrl,
        thumbnailUrl: newThumbUrl || newPhotoUrl,
        attribution: {
          photographer: 'Verified Botanical Archive / BSI',
          license: 'CC BY-SA 4.0',
          source: 'Botanical Archive (Vision Verified)',
          caption: `${species.marathiName} (${species.scientificName}) ${reportImageType === 'seed' ? 'प्रमाणित बियाणे छायाचित्र' : 'प्रमाणित छायाचित्र'}`
        },
        isManualUpload: false,
        addedAt: Date.now()
      };
      setPhotos((prev) => [rectifiedRecord, ...prev]);
      if (reportImageType !== 'seed') {
        setSelectedPhotoIndex(0);
      }
    }
    if (onPhotosUpdated) onPhotosUpdated();
  };

  // Favorite State persisted in localStorage
  const [isFavorite, setIsFavorite] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem('fav_species_ids');
      const list = raw ? JSON.parse(raw) : [];
      return list.includes(species.id);
    } catch {
      return false;
    }
  });

  const handleToggleFavorite = () => {
    try {
      const raw = localStorage.getItem('fav_species_ids');
      const list: string[] = raw ? JSON.parse(raw) : [];
      const updated = list.includes(species.id)
        ? list.filter((id) => id !== species.id)
        : [...list, species.id];
      localStorage.setItem('fav_species_ids', JSON.stringify(updated));
      setIsFavorite(updated.includes(species.id));
    } catch (e) {
      console.error(e);
    }
  };

  // Load community + local cached + multi-website (iNaturalist, GBIF, Wikipedia, Wikimedia) photos
  useEffect(() => {
    let isMounted = true;

    const buildMergedGallery = (cachedList: GrassPhoto[], communityList: GrassPhoto[]): GrassPhoto[] => {
      const mergedByNormUrl = new Map<string, GrassPhoto>();
      const pushUnique = (photo: GrassPhoto) => {
        if (
          !photo.url ||
          dbService.isBadOrBrokenImageUrl(photo.url, species.id) ||
          (photo.thumbnailUrl && dbService.isBadOrBrokenImageUrl(photo.thumbnailUrl, species.id))
        ) {
          return;
        }
        const norm = photo.url.split('?')[0].trim();
        const existing = mergedByNormUrl.get(norm);
        if (!existing || getBotanicalPhotoPriorityScore(photo) > getBotanicalPhotoPriorityScore(existing)) {
          mergedByNormUrl.set(norm, photo);
        }
      };

      // 1. User-uploaded community photos & local manual uploads
      for (const p of communityList) pushUnique({ ...p, isManualUpload: true });
      for (const p of (cachedList || []).filter((x) => x.isManualUpload)) pushUnique(p);

      // 2. Multi-website cached photos
      for (const p of (cachedList || []).filter((x) => !x.isManualUpload && !x.id.startsWith('photo_offline_'))) {
        pushUnique(p);
      }

      // 3. Curated primary & multi-photo botanical gallery (iNaturalist-first)
      const curatedPrimary = getCuratedPhotoForSpecies(species.id, species.scientificName);
      if (curatedPrimary) {
        pushUnique({
          id: `curated_primary_${species.id}`,
          speciesId: species.id,
          url: curatedPrimary.photoUrl,
          thumbnailUrl: curatedPrimary.thumbnailUrl,
          attribution: {
            photographer: curatedPrimary.photographer,
            license: curatedPrimary.license,
            source: curatedPrimary.source,
            caption: curatedPrimary.caption || `${species.marathiName} (${species.scientificName})`
          },
          isManualUpload: false,
          addedAt: Date.now()
        });
      }

      const gallery = getCuratedPhotoGalleryForSpecies(species.id, species.scientificName);
      for (let i = 0; i < gallery.length; i++) {
        const g = gallery[i];
        pushUnique({
          id: `gallery_${species.id}_${i}`,
          speciesId: species.id,
          url: g.photoUrl,
          thumbnailUrl: g.thumbnailUrl,
          attribution: {
            photographer: g.photographer,
            license: g.license,
            source: g.source,
            caption: g.caption || `${species.marathiName} (${species.scientificName}) - भाग ${i + 1}`
          },
          isManualUpload: false,
          addedAt: Date.now()
        });
      }

      // 4. Species default photo
      if (species.defaultPhotoUrl && !dbService.isBadOrBrokenImageUrl(species.defaultPhotoUrl, species.id)) {
        pushUnique({
          id: `default_${species.id}`,
          speciesId: species.id,
          url: species.defaultPhotoUrl,
          thumbnailUrl: species.defaultPhotoUrl,
          attribution: species.photoAttribution || {
            photographer: 'Botanical Herbarium / Field Record',
            license: 'CC BY-SA 4.0',
            source: 'iNaturalist / Botanical Archive'
          },
          isManualUpload: false,
          addedAt: Date.now()
        });
      }

      // 5. Verified seed photo if available (kept at tail of main gallery strip)
      const seedCurated = getCuratedSeedPhotoForSpecies(species.id, species.scientificName);
      if (seedCurated) {
        pushUnique({
          id: `curated_seed_${species.id}`,
          speciesId: species.id,
          url: seedCurated.photoUrl,
          thumbnailUrl: seedCurated.thumbnailUrl,
          attribution: {
            photographer: seedCurated.photographer,
            license: seedCurated.license,
            source: seedCurated.source || 'Wikimedia Commons',
            caption: `${species.marathiName} — बीज आकारशास्त्र (Seed / Caryopsis)`
          },
          isManualUpload: false,
          addedAt: Date.now()
        });
      }

      // 6. Include IndexedDB offline package photos
      for (const p of (cachedList || []).filter((x) => x.id.startsWith('photo_offline_'))) {
        pushUnique(p);
      }

      // Strictly rank: User Uploads (100) -> Direct iNaturalist (85) -> GBIF iNaturalist (75) -> iNaturalist offline (70) -> Other Web (50) -> Offline (20) -> Seed strip tail (15)
      return Array.from(mergedByNormUrl.values())
        .sort((a, b) => getBotanicalPhotoPriorityScore(b) - getBotanicalPhotoPriorityScore(a))
        .slice(0, 20);
    };

    async function loadPhotos() {
      setIsLoadingPhotos(true);
      setActivePhotoOverrideSrc('');
      setFailedUrls(new Set());
      setThumbFallbackUrls({});
      try {
        const cached = (await dbService.getPhotosBySpecies(species.id)).filter(
          (p) =>
            p.url &&
            !dbService.isBadOrBrokenImageUrl(p.url, species.id) &&
            !(p.thumbnailUrl && dbService.isBadOrBrokenImageUrl(p.thumbnailUrl, species.id))
        );
        const initialPhotos = buildMergedGallery(cached, communityPhotos);
        if (isMounted) {
          setPhotos(initialPhotos);
          setSelectedPhotoIndex(0);
          setHeroImageFailed(false);
          setIsLoadingPhotos(false);
        }

        // Enrich online if missing iNaturalist coverage or fewer than 3 photos
        const webPhotoCount = cached.filter(
          (p) => !p.isManualUpload && !p.id.startsWith('photo_offline_')
        ).length;
        const hasINatPhoto = initialPhotos.some((p) =>
          isINaturalistPhotoUrl(p.url, p.attribution?.source)
        );

        const offlineOnly = typeof localStorage !== 'undefined' && localStorage.getItem('offline_only_mode') === 'true';
        if ((!hasINatPhoto || webPhotoCount < 3 || initialPhotos.length < 3) && navigator.onLine && !offlineOnly) {
          const fetched = await fetchMultiSourceSpeciesPhotos(species.id, species.scientificName, {
            forceRefresh: !hasINatPhoto || initialPhotos.length < 2,
            minCachedCount: 4
          });
          if (isMounted && fetched.length > 0) {
            const enriched = buildMergedGallery(fetched, communityPhotos);
            setPhotos(enriched);
          }
        }
      } catch (err) {
        console.error('Error loading species photos:', err);
        if (isMounted) setIsLoadingPhotos(false);
      }
    }

    loadPhotos();

    return () => {
      isMounted = false;
    };
  }, [species.id, species.scientificName, communityPhotos]);

  // Filter real, non-failed photos only (broken images disappear cleanly instead of showing dead slots)
  const realPhotos = photos.filter(
    (p) =>
      p.url &&
      !dbService.isBadOrBrokenImageUrl(p.url, species.id) &&
      !failedUrls.has(p.url) &&
      !(p.thumbnailUrl && failedUrls.has(p.thumbnailUrl))
  );
  const safeSelectedIndex = realPhotos.length > 0 ? Math.min(selectedPhotoIndex, realPhotos.length - 1) : 0;
  const activePhoto = realPhotos[safeSelectedIndex] || realPhotos[0] || null;

  useEffect(() => {
    if (realPhotos.length > 0 && selectedPhotoIndex >= realPhotos.length) {
      setSelectedPhotoIndex(realPhotos.length - 1);
    }
  }, [realPhotos.length, selectedPhotoIndex]);

  // Automatically start photo slideshow whenever a species is opened
  useEffect(() => {
    setSelectedPhotoIndex(0);
    setActivePhotoOverrideSrc('');
    setHeroImageFailed(false);
    setIsSlideshowPlaying(true);
  }, [species.id]);

  // Auto-advance species image slideshow (hero & fullscreen lightbox)
  useEffect(() => {
    if (!isSlideshowPlaying || realPhotos.length <= 1 || showReportModal || lightboxZoom > 1 || customLightboxPhoto) {
      return;
    }
    const timer = window.setInterval(() => {
      setSelectedPhotoIndex((prev) => (prev + 1) % realPhotos.length);
      setActivePhotoOverrideSrc('');
      setHeroImageFailed(false);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isSlideshowPlaying, realPhotos.length, showReportModal, lightboxZoom, customLightboxPhoto]);

  // Keyboard navigation in Fullscreen Lightbox (Left/Right/Escape/Space)
  useEffect(() => {
    if (!showLightbox) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowLightbox(false);
        setLightboxZoom(1);
        setCustomLightboxPhoto(null);
        setIsSlideshowPlaying(false);
      } else if (!customLightboxPhoto && realPhotos.length > 1) {
        if (e.key === 'ArrowRight') {
          setSelectedPhotoIndex((prev) => (prev + 1) % realPhotos.length);
          setActivePhotoOverrideSrc('');
        } else if (e.key === 'ArrowLeft') {
          setSelectedPhotoIndex((prev) => (prev - 1 + realPhotos.length) % realPhotos.length);
          setActivePhotoOverrideSrc('');
        } else if (e.key === ' ') {
          e.preventDefault();
          setIsSlideshowPlaying((p) => !p);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showLightbox, customLightboxPhoto, realPhotos.length]);

  const rawActiveUrl = activePhoto ? (activePhoto.url || activePhoto.thumbnailUrl) : '';
  const displayHeroUrl = activePhotoOverrideSrc || rawActiveUrl;

  const displayHeroAttribution = activePhoto
    ? activePhoto.attribution
    : {
        photographer: 'Botanical Herbarium Archive',
        license: 'CC BY-SA 4.0',
        source: 'Wikimedia Commons'
      };

  const handleShareSpecies = async () => {
    const primaryName = currentLang === 'en' ? species.englishName : species.marathiName;
    const title = `${primaryName} (${species.scientificName})`;
    const seedDesc = normalizeBotanicalText(translateSeedDescription(species.seedAppearance, currentLang));
    const heightFormatted = formatBotanicalHeight(species.heightRange, currentLang);
    const famName =
      isTree || isMedicinal || isWeed
        ? species.family
        : species.plantType === 'legume' || species.family.includes('Fabaceae')
        ? 'Fabaceae'
        : 'Poaceae';
    const atlasHeader = 'Pench Flora & Grassland Field Atlas';
    const atlasCredit = '\n\n— Compiled by Govind Mendhe (govind.mendhe@gmail.com)';
    const text =
      (currentLang === 'en'
        ? isTree
          ? `${atlasHeader}\n${title}\nFamily: ${famName} | Stature: ${heightFormatted}\nSpot It Fast: ${normalizeBotanicalText(species.treeIdentification?.fieldQuickCheckEn || species.keyDiagnosticFeatures)}\nValue to Pench Wildlife: ${normalizeBotanicalText(species.treeWildlife?.howUsefulToAnimalsEn || species.ecologicalRole)}\nFruit & Seed: ${seedDesc}`
          : isMedicinal
          ? `${atlasHeader}\n${title}\nFamily: ${famName} | Parts Used: ${species.partsUsed || ''}\nUses: ${normalizeBotanicalText(species.medicinalUses || '')}\nPhenology: ${species.floweringSeason}\nSeed Morphology: ${seedDesc}`
          : `${atlasHeader}\n${title}\nFamily: ${famName}${species.tribe ? ` (${species.tribe})` : ''} | Height: ${heightFormatted}\nForage Grade: ${palatabilityTranslations[species.palatability]?.en || species.palatability}\nPhenology: ${species.floweringSeason}\nSeed Morphology: ${seedDesc}`
        : isTree
        ? `${atlasHeader}\n${title}\nकुल: ${famName} | उंची: ${heightFormatted}\nक्षेत्रीय ओळख: ${normalizeBotanicalText(species.treeIdentification?.fieldQuickCheckMr || species.keyDiagnosticFeatures)}\nपेंच वन्यजीव उपयोग: ${normalizeBotanicalText(species.treeWildlife?.howUsefulToAnimalsMr || species.ecologicalRole)}\nफळ व बिया: ${seedDesc}`
        : isMedicinal
        ? `${atlasHeader}\n${title}\nकुल: ${famName}\nउपयोगी भाग: ${species.partsUsedMr || species.partsUsed || ''}\nप्रमुख औषधी उपयोग: ${normalizeBotanicalText(species.medicinalUsesMr || species.medicinalUses || '')}\nफुलोरा काळ: ${localizeSeason(species.floweringSeason, currentLang)}\nबीज आकारशास्त्र: ${seedDesc}`
        : `${atlasHeader}\n${title}\nकुल: ${famName}${species.tribe ? ` (${species.tribe})` : ''} | उंची: ${heightFormatted}\nचारा प्रत: ${palatabilityTranslations[species.palatability]?.[currentLang] || species.palatability}\nफुलोरा काळ: ${localizeSeason(species.floweringSeason, currentLang)}\nबीज आकारशास्त्र: ${seedDesc}`) +
      atlasCredit;
    try {
      if (navigator.share) {
        await navigator.share({ title, text });
        return;
      }
    } catch {}
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        setShareToast(true);
        setTimeout(() => setShareToast(false), 3000);
      }
    } catch {}
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 animate-in fade-in duration-200 pb-20">
      {/* Frosted Glass Navigation Top Bar */}
      <div className="glass-card rounded-2xl p-2 flex items-center justify-between gap-2 flex-wrap">
        <button
          onClick={onBack}
          className="flex items-center space-x-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-white/85 border border-white text-[#14452F] hover:bg-white text-xs font-bold shadow-2xs transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{currentLang === 'mr' ? 'मागे जा' : currentLang === 'hi' ? 'पीछे जाएं' : 'Back to Species'}</span>
        </button>

        <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
          <button
            onClick={() => onCompareWith(species)}
            className="flex items-center space-x-1.5 min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-600/12 text-[#114B32] border border-emerald-700/20 hover:bg-emerald-600/20 text-[11.5px] font-semibold transition-colors cursor-pointer"
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>{t('compareWith', currentLang)}</span>
          </button>

          {/* Favorite Toggle Button */}
          <button
            onClick={handleToggleFavorite}
            className={`flex items-center space-x-1.5 min-h-[36px] px-3 py-1.5 rounded-xl text-[11.5px] font-semibold transition-all cursor-pointer ${
              isFavorite
                ? 'bg-[#10B981] text-white shadow-xs'
                : 'bg-white text-stone-700 border border-stone-200 hover:bg-emerald-50'
            }`}
            title={isFavorite ? 'आवडत्या यादीतून काढा' : 'आवडत्या यादीत जोडा'}
          >
            <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-white text-white' : 'text-stone-500'}`} />
            <span>{isFavorite ? (currentLang === 'mr' ? 'आवडते' : 'Favorited') : (currentLang === 'mr' ? 'आवडते करा' : 'Favorite')}</span>
          </button>

          <button
            onClick={handleShareSpecies}
            className="flex items-center space-x-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#14452F] hover:bg-[#0D3322] text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer"
            title="Share Species on WhatsApp"
          >
            <Share2 className="w-4 h-4" />
            <span>{currentLang === 'mr' ? 'शेअर करा' : 'Share'}</span>
          </button>
        </div>
      </div>

      {shareToast && (
        <div className="bg-[#14452F] text-white text-xs font-bold px-4 py-2.5 rounded-2xl flex items-center space-x-2 shadow-md">
          <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{currentLang === 'mr' ? 'प्रजाती माहिती क्लिपबोर्डवर कॉपी केली!' : 'Species info copied to clipboard!'}</span>
        </div>
      )}

      {/* Hero Photo Section (Modern Glassmorphic Frame with Interactive Slideshow) */}
      <div className="glass-card rounded-[28px] overflow-hidden">
        <div
          className="relative w-full h-72 sm:h-96 md:h-[420px] bg-stone-950 flex items-center justify-center overflow-hidden group"
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null || realPhotos.length <= 1) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const diff = touchStartXRef.current - endX;
            touchStartXRef.current = null;
            if (Math.abs(diff) > 40) {
              setSelectedPhotoIndex((prev) =>
                diff > 0 ? (prev + 1) % realPhotos.length : (prev - 1 + realPhotos.length) % realPhotos.length
              );
              setActivePhotoOverrideSrc('');
              setHeroImageFailed(false);
            }
          }}
        >
          {/* Source Identification Badge & Counter */}
          <div className="absolute top-3 left-3 z-10 flex items-center space-x-2 glass-dark-panel text-white text-[11px] px-3 py-1.5 rounded-full max-w-[56%]">
            {activePhoto?.isManualUpload ? (
              <User className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            ) : (
              <Camera className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            )}
            <span className="font-bold text-amber-200 truncate">
              {activePhoto?.isManualUpload
                ? `${currentLang === 'mr' ? 'सदस्य फोटो' : 'Member Photo'}: ${activePhoto.attribution.photographer}`
                : activePhoto?.attribution?.source || (currentLang === 'mr' ? 'वनस्पती छायाचित्र' : 'Botanical Photo')}
            </span>
            {realPhotos.length > 0 && (
              <span className="bg-black/40 text-white text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold shrink-0 tabular-nums">
                {safeSelectedIndex + 1}/{realPhotos.length}
              </span>
            )}
          </div>

          {/* Top-Right Controls: Slideshow Play/Pause + Fullscreen Lightbox */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
            {realPhotos.length > 1 && !heroImageFailed && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsSlideshowPlaying((p) => !p);
                }}
                className={`flex items-center space-x-1.5 text-[11px] px-2.5 py-1 rounded-full transition-all active:scale-95 cursor-pointer border ${
                  isSlideshowPlaying
                    ? 'bg-[#10B981] text-white border-emerald-400 font-semibold shadow-md'
                    : 'glass-dark-panel hover:bg-black/85 text-white border-white/25 font-medium'
                }`}
                title={isSlideshowPlaying ? 'Pause slideshow' : 'Play image slideshow'}
              >
                {isSlideshowPlaying ? (
                  <Pause className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Play className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                )}
                <span className="hidden sm:inline">
                  {isSlideshowPlaying
                    ? currentLang === 'mr'
                      ? 'थांबवा'
                      : currentLang === 'hi'
                      ? 'रोकें'
                      : 'Pause'
                    : currentLang === 'mr'
                    ? 'स्लाईडशो'
                    : currentLang === 'hi'
                    ? 'स्लाइडशो'
                    : 'Slideshow'}
                </span>
              </button>
            )}

            {activePhoto && !heroImageFailed && (
              <button
                type="button"
                onClick={() => setShowLightbox(true)}
                className="flex items-center space-x-1.5 glass-dark-panel hover:bg-black/85 text-white text-xs px-3 py-1.5 rounded-full transition-all active:scale-95 cursor-pointer"
                title="Open full resolution zoom"
              >
                <Maximize2 className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden sm:inline font-bold">
                  {currentLang === 'mr' ? 'मोठे पहा' : currentLang === 'hi' ? 'बड़ा देखें' : 'Fullscreen'}
                </span>
              </button>
            )}
          </div>

          {/* Left / Right Photo Switcher Arrows Overlaid on Hero Image */}
          {realPhotos.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPhotoIndex((prev) => (prev - 1 + realPhotos.length) % realPhotos.length);
                  setActivePhotoOverrideSrc('');
                  setHeroImageFailed(false);
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/60 hover:bg-black/85 text-white border border-white/20 shadow-lg transition-transform active:scale-90 cursor-pointer"
                title="Previous photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPhotoIndex((prev) => (prev + 1) % realPhotos.length);
                  setActivePhotoOverrideSrc('');
                  setHeroImageFailed(false);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/60 hover:bg-black/85 text-white border border-white/20 shadow-lg transition-transform active:scale-90 cursor-pointer"
                title="Next photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Slim Golden Slideshow Timer Bar along top edge */}
          {isSlideshowPlaying && realPhotos.length > 1 && !heroImageFailed && !showReportModal && (
            <div className="absolute top-0 inset-x-0 h-1 bg-white/15 z-30 overflow-hidden pointer-events-none">
              <div
                key={`slide_bar_${species.id}_${safeSelectedIndex}`}
                className="h-full w-full bg-gradient-to-r from-emerald-400 via-amber-300 to-amber-400 species-slideshow-progress"
              />
            </div>
          )}

          {/* Main Hero Photograph Display */}
          {isLoadingPhotos && realPhotos.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-stone-300 space-y-2">
              <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
              <p className="text-xs">{t('fetchingPhotos', currentLang)}</p>
            </div>
          ) : realPhotos.length > 0 && !heroImageFailed ? (
            <CachedImg
              key={`hero_${species.id}_${safeSelectedIndex}_${displayHeroUrl}`}
              src={displayHeroUrl}
              alt={species.marathiName}
              referrerPolicy="no-referrer"
              onClick={() => setShowLightbox(true)}
              onError={() => {
                // 1. Try thumbnail URL if different and not yet failed
                if (
                  !activePhotoOverrideSrc &&
                  activePhoto?.thumbnailUrl &&
                  activePhoto.thumbnailUrl !== activePhoto.url &&
                  !failedUrls.has(activePhoto.thumbnailUrl)
                ) {
                  setActivePhotoOverrideSrc(activePhoto.thumbnailUrl);
                  return;
                }
                // 2. Mark broken photo URLs so dead gallery slots are cleanly removed and auto-advance
                const updatedFailed = new Set(failedUrls);
                if (activePhoto?.url) updatedFailed.add(activePhoto.url);
                if (activePhoto?.thumbnailUrl) updatedFailed.add(activePhoto.thumbnailUrl);
                if (displayHeroUrl) updatedFailed.add(displayHeroUrl);
                setFailedUrls(updatedFailed);
                setActivePhotoOverrideSrc('');

                const remaining = photos.filter(
                  (p) =>
                    p.url &&
                    !dbService.isBadOrBrokenImageUrl(p.url, species.id) &&
                    !updatedFailed.has(p.url) &&
                    !(p.thumbnailUrl && updatedFailed.has(p.thumbnailUrl))
                );
                if (remaining.length > 0) {
                  setSelectedPhotoIndex(0);
                  setHeroImageFailed(false);
                } else {
                  setHeroImageFailed(true);
                }
              }}
              className="w-full h-full object-contain cursor-zoom-in animate-in fade-in duration-500 select-none"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-stone-200 space-y-3 p-6 text-center w-full h-full bg-stone-900 select-none">
              <div className="w-16 h-16 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center shadow-inner">
                <TreePine className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <p className="font-bold text-white text-base">
                  {currentLang === 'mr' ? species.marathiName : species.englishName}
                </p>
                <p className="text-xs italic text-emerald-300 font-serif mt-0.5">
                  {species.scientificName}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] pt-1">
                <span className="px-2.5 py-0.5 rounded-full bg-stone-800 text-stone-300 border border-stone-700">
                  {species.family} ({species.tribe || (isMedicinal ? 'Medicinal' : 'Poaceae')})
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 tabular-nums">
                  {formatBotanicalHeight(species.heightRange, currentLang)}
                </span>
                {isMedicinal ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-teal-900 text-teal-200 border border-teal-700 inline-flex items-center gap-1">
                    <HeartPulse className="w-3 h-3" />
                    <span>{currentLang === 'mr' ? 'वनौषधी' : 'Medicinal Flora'}</span>
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-200 border border-amber-800">
                    {palatabilityTranslations[species.palatability]?.[currentLang] || species.palatability}
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-400 max-w-sm mt-1">
                {currentLang === 'mr'
                  ? 'अस्सल प्रमाणित छायाचित्र पाहण्यासाठी खालील थंबनेल निवडा किंवा AI निरीक्षक बटणाने वेबवरून छायाचित्र तपासा.'
                  : 'Select another verified thumbnail below or ask AI Inspector to search verified archives.'}
              </p>
            </div>
          )}

          {/* Interactive Slide Indicator Dots (centered above bottom bar) */}
          {realPhotos.length > 1 && !heroImageFailed && (
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15">
              {realPhotos.slice(0, 10).map((p, idx) => (
                <button
                  key={p.id || idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPhotoIndex(idx);
                    setActivePhotoOverrideSrc('');
                    setHeroImageFailed(false);
                  }}
                  aria-label={`Photo ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === safeSelectedIndex
                      ? 'w-5 bg-amber-400'
                      : 'w-2 bg-white/50 hover:bg-white/85'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Action Overlay: Report Wrong Image + Photo Credits */}
          <div className="absolute bottom-2.5 inset-x-2.5 z-20 flex items-center justify-between pointer-events-none">
            {/* Report Wrong Image Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenReportImage(displayHeroUrl || '', 'hero');
              }}
              className="pointer-events-auto flex items-center space-x-1.5 bg-red-950/85 hover:bg-red-800 text-red-100 hover:text-white text-[11px] font-bold px-3 py-1.5 rounded-full backdrop-blur-md border border-red-500/40 shadow-sm transition-all active:scale-95 cursor-pointer"
              title={currentLang === 'mr' ? 'हा फोटो चुकीचा वाटतोय? AI इन्स्पेक्टरकडे नोंदवा' : 'Report wrong image to AI Inspector'}
            >
              <Flag className="w-3.5 h-3.5 text-amber-300" />
              <span>{currentLang === 'mr' ? 'चुकीचा फोटो? नोंदवा' : currentLang === 'hi' ? 'गलत फोटो? रिपोर्ट करें' : 'Report Image'}</span>
            </button>

            {/* Subtle Attribution Info Option (Hidden by default, user-accessible) */}
            {activePhoto && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowAttribution((prev) => !prev);
                }}
                className="pointer-events-auto flex items-center space-x-1.5 bg-black/65 hover:bg-black/85 text-white/90 hover:text-white text-[11px] px-2.5 py-1.5 rounded-full backdrop-blur-md border border-white/20 transition-all shadow-sm active:scale-95 cursor-pointer ml-auto"
                title={currentLang === 'mr' ? 'छायाचित्र परवाना व श्रेय माहिती पहा' : 'View photo license & credits'}
              >
                <Camera className="w-3 h-3 text-emerald-400" />
                <span className="font-medium">{currentLang === 'mr' ? 'परवाना माहिती' : 'Photo Credits'}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${showAttribution ? 'rotate-180' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* Compact Sleek Thumbnail Strip (only shown when multiple photos exist so species title appears immediately) */}
        {realPhotos.length > 1 && (
          <div className="bg-white/65 backdrop-blur-md border-t border-white/80 px-3 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {realPhotos.map((p, idx) => {
              const isSelected = safeSelectedIndex === idx;
              const thumbSrc = thumbFallbackUrls[p.id] || p.thumbnailUrl || p.url;

              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedPhotoIndex(idx);
                    setActivePhotoOverrideSrc('');
                    setHeroImageFailed(false);
                  }}
                  className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#14452F] ring-2 ring-emerald-500/35 scale-[1.03] shadow-sm z-10'
                      : 'border-white/80 opacity-75 hover:opacity-100 hover:border-emerald-500/60'
                  }`}
                  title={p.attribution.caption || `${species.marathiName} photo ${idx + 1}`}
                >
                  <CachedImg
                    src={thumbSrc}
                    alt={p.attribution.caption || species.marathiName}
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (!thumbFallbackUrls[p.id] && p.url && thumbSrc !== p.url) {
                        setThumbFallbackUrls((prev) => ({ ...prev, [p.id]: p.url }));
                        return;
                      }
                      setFailedUrls((prev) => {
                        const next = new Set(prev);
                        if (p.url) next.add(p.url);
                        if (p.thumbnailUrl) next.add(p.thumbnailUrl);
                        return next;
                      });
                    }}
                    className="w-full h-full object-cover"
                  />
                  {p.id.includes('seed') && (
                    <span className="absolute bottom-0 inset-x-0 bg-amber-600/90 text-white text-[8px] font-bold text-center py-0.5 uppercase tracking-wide">
                      {currentLang === 'mr' ? 'बीज' : 'Seed'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen High-Resolution Lightbox Modal (supports Hero gallery + Seasonal/Part tree cards) */}
      {showLightbox && (customLightboxPhoto || activePhoto) && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-3 sm:p-5 animate-in fade-in duration-150">
          {/* Lightbox Header */}
          <div className="flex items-center justify-between text-white z-10 py-2 border-b border-white/10">
            <div>
              <h3 className="font-bold text-base sm:text-lg text-emerald-300">
                {customLightboxPhoto
                  ? `${currentLang === 'en' ? species.englishName : species.marathiName} — ${customLightboxPhoto.title}`
                  : (currentLang === 'en' ? species.englishName : species.marathiName)}
              </h3>
              <p className="text-xs text-stone-300 italic">
                {species.scientificName}
                {!customLightboxPhoto && ` • Photo ${safeSelectedIndex + 1} of ${realPhotos.length}`}
              </p>
            </div>

            <div className="flex items-center space-x-1.5 sm:space-x-2">
              {!customLightboxPhoto && realPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setLightboxZoom(1);
                    setIsSlideshowPlaying((p) => !p);
                  }}
                  className={`px-2.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isSlideshowPlaying
                      ? 'bg-amber-400 text-[#0B2216]'
                      : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                  title={isSlideshowPlaying ? 'Pause Slideshow' : 'Play Slideshow'}
                >
                  {isSlideshowPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-amber-300" />}
                  <span className="hidden sm:inline">
                    {isSlideshowPlaying
                      ? currentLang === 'mr'
                        ? 'थांबवा'
                        : 'Pause'
                      : currentLang === 'mr'
                      ? 'स्लाईडशो'
                      : 'Slideshow'}
                  </span>
                </button>
              )}
              <button
                onClick={() => setLightboxZoom((prev) => Math.min(prev + 0.5, 3))}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={() => setLightboxZoom((prev) => Math.max(prev - 0.5, 1))}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={() => setLightboxZoom(1)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors"
                title="Reset Zoom"
              >
                <RotateCcw className="w-4 h-4 sm:w-4 sm:h-4" />
              </button>
              <button
                onClick={() => {
                  setShowLightbox(false);
                  setLightboxZoom(1);
                  setCustomLightboxPhoto(null);
                }}
                className="p-2 bg-rose-600/80 hover:bg-rose-600 rounded-xl text-white transition-colors ml-2"
                title="Close"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>

          {/* Lightbox Image Viewport */}
          <div className="relative flex-1 flex items-center justify-center overflow-auto p-2 my-2 select-none">
            {!customLightboxPhoto && realPhotos.length > 1 && (
              <button
                onClick={() => {
                  setSelectedPhotoIndex((prev) => (prev - 1 + realPhotos.length) % realPhotos.length);
                  setActivePhotoOverrideSrc('');
                }}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 shadow-xl transition-all active:scale-95"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <CachedImg
              src={customLightboxPhoto ? customLightboxPhoto.url : displayHeroUrl}
              alt={customLightboxPhoto?.title || species.marathiName}
              referrerPolicy="no-referrer"
              style={{ transform: `scale(${lightboxZoom})`, transition: 'transform 0.15s ease-out' }}
              className="max-h-[75vh] sm:max-h-[82vh] max-w-full object-contain rounded-lg shadow-2xl"
            />

            {!customLightboxPhoto && realPhotos.length > 1 && (
              <button
                onClick={() => {
                  setSelectedPhotoIndex((prev) => (prev + 1) % realPhotos.length);
                  setActivePhotoOverrideSrc('');
                }}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 shadow-xl transition-all active:scale-95"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Lightbox Footer Attribution */}
          <div className="bg-black/70 backdrop-blur-sm border-t border-white/10 p-3 rounded-2xl flex flex-wrap items-center justify-between gap-2 text-xs text-stone-300">
            <div className="flex items-center space-x-2">
              <Camera className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-semibold text-white">
                {customLightboxPhoto
                  ? `${customLightboxPhoto.photographer} (${customLightboxPhoto.license})`
                  : `${displayHeroAttribution.photographer} (${displayHeroAttribution.license})`}
              </span>
              <span className="text-stone-400">
                • {customLightboxPhoto ? customLightboxPhoto.source : displayHeroAttribution.source}
              </span>
            </div>
            {(customLightboxPhoto?.caption || displayHeroAttribution.caption) && (
              <span className="text-stone-300 italic truncate max-w-md">
                {customLightboxPhoto?.caption || displayHeroAttribution.caption}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Lightweight Editorial Species Details Card */}
      <div className="glass-card rounded-[28px] p-4 sm:p-6 space-y-5">
        {/* Clean Editorial Title Block */}
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2.5 flex-wrap">
            <div className="min-w-0">
              <h2 className="font-display-atlas text-[19px] sm:text-2xl font-semibold text-[#0C2617] tracking-tight leading-tight">
                {currentLang === 'en' ? species.englishName : species.marathiName}
              </h2>
              <p className="text-[12.5px] sm:text-sm font-medium text-emerald-800 italic mt-0.5">
                {species.scientificName}
              </p>
            </div>

            {isTree ? (
              <span className="px-3 py-1 rounded-xl text-xs font-bold bg-[#14452F] text-amber-200 shrink-0 inline-flex items-center gap-1.5">
                <TreePine className="w-3.5 h-3.5" />
                <span>{currentLang === 'mr' ? 'वनवृक्ष' : currentLang === 'hi' ? 'वन वृक्ष' : 'Forest Tree'}</span>
              </span>
            ) : isMedicinal ? (
              <span className="px-3 py-1 rounded-xl text-xs font-bold bg-teal-600/15 text-teal-950 border border-teal-600/25 shrink-0 inline-flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5 text-teal-700" />
                <span>{currentLang === 'mr' ? 'वनौषधी' : currentLang === 'hi' ? 'औषधीय' : 'Medicinal'}</span>
              </span>
            ) : isWeed ? (
              <span className="px-3 py-1 rounded-xl text-xs font-bold bg-rose-600/15 text-rose-950 border border-rose-600/25 shrink-0 inline-flex items-center gap-1.5">
                {species.palatability === 'Toxic' ? (
                  <>
                    <ShieldAlert className="w-3.5 h-3.5 text-red-700" />
                    <span>{currentLang === 'mr' ? 'विषारी तण' : currentLang === 'hi' ? 'विषाक्त खरपतवार' : 'Toxic Weed'}</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-700" />
                    <span>{currentLang === 'mr' ? 'आक्रमक तण' : currentLang === 'hi' ? 'खरपतवार' : 'Invasive Weed'}</span>
                  </>
                )}
              </span>
            ) : (
              <span
                className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 ${
                  species.palatability === 'High'
                    ? 'bg-emerald-600/15 text-emerald-950 border border-emerald-600/25'
                    : species.palatability === 'Medium'
                    ? 'bg-amber-500/18 text-amber-950 border border-amber-600/25'
                    : 'bg-rose-600/15 text-rose-950 border border-rose-600/25'
                }`}
              >
                {palatabilityTranslations[species.palatability]?.[currentLang] || species.palatability}
              </span>
            )}
          </div>

          {/* Unboxed Taxonomy & Local Names Meta Row */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#456150]">
            <span className="font-semibold text-[#1D3B2A]">{species.englishName}</span>
            <span className="text-[#14452F]/30" aria-hidden="true">·</span>
            <span>
              {isTree || isMedicinal || isWeed
                ? `${species.family}${species.tribe ? ` (${species.tribe})` : ''}`
                : isLegume
                ? `Fabaceae (${species.tribe || 'Leguminosae'})`
                : `Poaceae (${species.subfamily || 'Panicoideae'} / ${species.tribe || 'Andropogoneae'})`}
            </span>
            {species.localNames.length > 0 && (
              <>
                <span className="text-[#14452F]/30" aria-hidden="true">·</span>
                <span className="text-[#4E6959]">
                  {species.localNames.slice(0, 4).join(', ')}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Lightweight At-a-Glance Quick Facts Strip (Unboxed Hairline Grid — Easy to Scan in 3 Seconds) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3.5 border-y border-[#14452F]/12">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#4C6B59] flex items-center gap-1">
              <Ruler className="w-3 h-3 text-emerald-700 shrink-0" />
              <span>{currentLang === 'mr' ? 'वृद्धी उंची' : currentLang === 'hi' ? 'ऊँचाई' : 'Stature'}</span>
            </span>
            <p className="text-xs sm:text-[13px] font-bold text-[#0F2A1B] leading-snug line-clamp-2 tabular-nums">
              {species.heightRange
                ? formatBotanicalHeight(species.heightRange, currentLang)
                : species.habit}
            </p>
          </div>

          <div className="space-y-0.5 min-w-0">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#4C6B59] flex items-center gap-1">
              <Sun className="w-3 h-3 text-amber-600 shrink-0" />
              <span>{currentLang === 'mr' ? 'फुलोरा हंगाम' : currentLang === 'hi' ? 'पुष्पन मौसम' : 'Flowering'}</span>
            </span>
            <p className="text-xs sm:text-[13px] font-bold text-[#0F2A1B] leading-snug line-clamp-2">
              {localizeSeason(species.floweringSeason, currentLang)}
            </p>
          </div>

          <div className="space-y-0.5 min-w-0">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#4C6B59] flex items-center gap-1">
              <Calendar className="w-3 h-3 text-emerald-700 shrink-0" />
              <span>{currentLang === 'mr' ? 'बियाणे हंगाम' : currentLang === 'hi' ? 'बीज समय' : 'Seed Window'}</span>
            </span>
            <p className="text-xs sm:text-[13px] font-bold text-[#0F2A1B] leading-snug line-clamp-2">
              {getSeedHarvestMonths(species, currentLang)}
            </p>
          </div>

          <div className="space-y-0.5 min-w-0">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#4C6B59] flex items-center gap-1">
              <Leaf className="w-3 h-3 text-teal-700 shrink-0" />
              <span>
                {isMedicinal
                  ? (currentLang === 'mr' ? 'उपयोगी भाग' : 'Useful Part')
                  : isTree
                  ? (currentLang === 'mr' ? 'वन्यजीव नाते' : 'Wildlife Role')
                  : isWeed
                  ? (currentLang === 'mr' ? 'तण प्रकार' : 'Weed Group')
                  : (currentLang === 'mr' ? 'चारा दर्जा' : 'Forage Value')}
              </span>
            </span>
            <p className="text-xs sm:text-[13px] font-bold text-[#0F2A1B] leading-snug line-clamp-2">
              {isMedicinal
                ? (currentLang === 'en' ? (species.partsUsed || species.habit) : (species.partsUsedMr || species.partsUsed || species.habit))
                : isTree
                ? (species.treeWildlife
                    ? (currentLang === 'en' ? species.treeWildlife.animalsEn.slice(0, 2).join(', ') : species.treeWildlife.animalsMr.slice(0, 2).join(', '))
                    : species.family)
                : isWeed
                ? (species.weedCategory === 'invasive_forest' ? (currentLang === 'mr' ? 'जंगल व कुरण तण' : 'Forest Invasive')
                  : species.weedCategory === 'parasitic' ? (currentLang === 'mr' ? 'परजीवी तण' : 'Parasitic Weed')
                  : species.weedCategory === 'aquatic' ? (currentLang === 'mr' ? 'पाणतण' : 'Aquatic Weed')
                  : (currentLang === 'mr' ? 'शेती व पडीक तण' : 'Crop / Fallow Weed'))
                : (palatabilityTranslations[species.palatability]?.[currentLang] || species.palatability)}
            </p>
          </div>
        </div>

        {/* Modular Lightweight 3-Tab Navigation for Grasses & Legumes */}
        {!isTree && !isMedicinal && !isWeed && (
          <div className="grid grid-cols-3 gap-1.5 bg-[#EBF3EC]/85 p-1.5 rounded-2xl border border-white/90">
            <button
              type="button"
              onClick={() => setActiveDetailTab('profile')}
              className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeDetailTab === 'profile'
                  ? 'bg-[#14452F] text-white shadow-sm'
                  : 'text-[#1E3B2B] hover:bg-white/80'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'ओळख व चव' : currentLang === 'hi' ? 'पहचान व स्वाद' : 'Quick ID'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveDetailTab('seed')}
              className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeDetailTab === 'seed'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'text-[#1E3B2B] hover:bg-white/80'
              }`}
            >
              <Sprout className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'बियाणे हंगाम' : currentLang === 'hi' ? 'बीज संग्रह' : 'Seed & Harvest'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveDetailTab('ecology')}
              className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeDetailTab === 'ecology'
                  ? 'bg-teal-800 text-white shadow-sm'
                  : 'text-[#1E3B2B] hover:bg-white/80'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'आढळ व परिसर' : currentLang === 'hi' ? 'आवास व पारिस्थितिकी' : 'Ecology'}</span>
            </button>
          </div>
        )}

        {/* Dedicated 4-Tab Switcher for Forest Trees */}
        {isTree && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-[#EBF3EC]/85 p-1.5 rounded-2xl border border-white/90">
            <button
              type="button"
              onClick={() => setActiveDetailTab('tree_overview')}
              className={`min-h-[42px] px-2 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeDetailTab === 'tree_overview'
                  ? 'bg-[#14452F] text-white shadow-sm'
                  : 'text-[#1E3B2B] hover:bg-white/80'
              }`}
            >
              <TreePine className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'वृक्ष सारांश' : currentLang === 'hi' ? 'वृक्ष परिचय' : 'Overview'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveDetailTab('tree_visuals')}
              className={`min-h-[42px] px-2 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeDetailTab === 'tree_visuals'
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'text-[#1E3B2B] hover:bg-white/80'
              }`}
            >
              <CloudRain className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? '३ ऋतू व भाग' : currentLang === 'hi' ? '३ ऋतु व अंग' : 'Phenology & Parts'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveDetailTab('tree_id')}
              className={`min-h-[42px] px-2 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeDetailTab === 'tree_id'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'text-[#1E3B2B] hover:bg-white/80'
              }`}
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'निदान मार्गदर्शक' : currentLang === 'hi' ? 'निदान कुंजी' : 'Diagnostics'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveDetailTab('tree_wildlife')}
              className={`min-h-[42px] px-2 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeDetailTab === 'tree_wildlife'
                  ? 'bg-teal-800 text-white shadow-sm'
                  : 'text-[#1E3B2B] hover:bg-white/80'
              }`}
            >
              <Binoculars className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'वन्यजीव व पक्षी' : currentLang === 'hi' ? 'वन्यजीव व पक्षी' : 'Wildlife & Ecology'}</span>
            </button>
          </div>
        )}

        {/* Dedicated 3-Tab Switcher for Medicinal Plants: Profile | Uses | Seed */}
        {isMedicinal && (
          <div className="grid grid-cols-3 gap-1.5 bg-[#EBF3EC]/85 p-1.5 rounded-2xl border border-white/90">
            <button
              type="button"
              onClick={() => setActiveDetailTab('profile')}
              className={`min-h-[42px] px-2 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeDetailTab === 'profile'
                  ? 'bg-[#14452F] text-white shadow-sm'
                  : 'text-[#1E3B2B] hover:bg-white/80'
              }`}
            >
              <Leaf className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'ओळख व रचना' : currentLang === 'hi' ? 'पहचान व संरचना' : 'Morphology'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveDetailTab('uses')}
              className={`min-h-[42px] px-2 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeDetailTab === 'uses'
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'text-teal-950 hover:bg-white/80'
              }`}
            >
              <HeartPulse className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'औषधी उपयोग' : currentLang === 'hi' ? 'औषधीय उपयोग' : 'Therapeutics'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveDetailTab('seed')}
              className={`min-h-[42px] px-2 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeDetailTab === 'seed'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'text-[#1E3B2B] hover:bg-white/80'
              }`}
            >
              <Sprout className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'बियाणे व संवर्धन' : currentLang === 'hi' ? 'बीज व संग्रह' : 'Seed & Harvest'}</span>
            </button>
          </div>
        )}

        {/* Dedicated 3-Tab Switcher for Weeds: Profile | Impact & Control | Seed */}
        {isWeed && (
          <div className="grid grid-cols-3 gap-1.5 bg-[#EBF3EC]/85 p-1.5 rounded-2xl border border-white/90">
            <button
              type="button"
              onClick={() => setActiveDetailTab('profile')}
              className={`min-h-[42px] px-2 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeDetailTab === 'profile'
                  ? 'bg-[#14452F] text-white shadow-sm'
                  : 'text-[#1E3B2B] hover:bg-white/80'
              }`}
            >
              <Leaf className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'निदान व लक्षणे' : currentLang === 'hi' ? 'पहचान व लक्षण' : 'Diagnostics'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveDetailTab('weed_control')}
              className={`min-h-[42px] px-2 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeDetailTab === 'weed_control'
                  ? 'bg-rose-800 text-white shadow-sm'
                  : 'text-rose-950 hover:bg-white/80'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'परिणाम व नियंत्रण' : currentLang === 'hi' ? 'प्रभाव व नियंत्रण' : 'Management'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveDetailTab('seed')}
              className={`min-h-[42px] px-2 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeDetailTab === 'seed'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'text-[#1E3B2B] hover:bg-white/80'
              }`}
            >
              <Sprout className="w-3.5 h-3.5 shrink-0" />
              <span>{currentLang === 'mr' ? 'बियाणे व प्रसार' : currentLang === 'hi' ? 'बीज व प्रसार' : 'Dispersal'}</span>
            </button>
          </div>
        )}

        {/* FOREST TREE: CONCISE QUICK JUMP EXPLORER ON OVERVIEW TAB */}
        {isTree && activeDetailTab === 'tree_overview' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {species.treeIdentification && (
              <div className="bg-[#14452F] text-white rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-sm">
                <span className="font-bold text-amber-300 flex items-center gap-1.5 mb-1.5 uppercase tracking-wider text-[10.5px]">
                  <Search className="w-3.5 h-3.5 shrink-0" />
                  <span>{currentLang === 'mr' ? 'क्षेत्रीय ओळख सूत्र' : 'Field Diagnostic Key'}</span>
                </span>
                <ReadableBulletList
                  text={
                    currentLang === 'en'
                      ? species.treeIdentification.fieldQuickCheckEn
                      : species.treeIdentification.fieldQuickCheckMr
                  }
                  currentLang={currentLang}
                  tone="dark"
                  maxVisible={2}
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {species.treeSeasons && species.treeParts && (
                <button
                  type="button"
                  onClick={() => setActiveDetailTab('tree_visuals')}
                  className="p-3.5 rounded-2xl bg-white/75 hover:bg-white border border-[#14452F]/12 text-left transition-all cursor-pointer group flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-extrabold text-[#0E291A] flex items-center gap-1.5">
                      <CloudRain className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>{currentLang === 'mr' ? '३ ऋतू व ४ वनस्पती भाग' : 'Phenology & Parts'}</span>
                    </p>
                    <p className="text-[11px] text-[#4C6B59] mt-0.5">
                      {currentLang === 'mr' ? 'पावसाळा · हिवाळा · उन्हाळा दृश्य कोश' : 'Seasonal canopy, bark & floral atlas'}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-emerald-700 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}
              {species.treeIdentification && (
                <button
                  type="button"
                  onClick={() => setActiveDetailTab('tree_id')}
                  className="p-3.5 rounded-2xl bg-white/75 hover:bg-white border border-[#14452F]/12 text-left transition-all cursor-pointer group flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-extrabold text-[#0E291A] flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>{currentLang === 'mr' ? 'शास्त्रीय निदान मार्गदर्शक' : 'Diagnostic Field Guide'}</span>
                    </p>
                    <p className="text-[11px] text-[#4C6B59] mt-0.5">
                      {currentLang === 'mr' ? 'साल, पर्णरचना व समरूप प्रजातींतील भेद' : 'Bark cues & look-alike differentiation'}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-amber-700 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}
              {species.treeWildlife && (
                <button
                  type="button"
                  onClick={() => setActiveDetailTab('tree_wildlife')}
                  className="p-3.5 rounded-2xl bg-white/75 hover:bg-white border border-[#14452F]/12 text-left transition-all cursor-pointer group flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-extrabold text-[#0E291A] flex items-center gap-1.5">
                      <Binoculars className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                      <span>{currentLang === 'mr' ? 'वन्यजीव व परिसंस्था संबंध' : 'Wildlife & Ecology'}</span>
                    </p>
                    <p className="text-[11px] text-[#4C6B59] mt-0.5">
                      {currentLang === 'mr' ? 'स्तनधारी, पक्षी व परागीभवन साथी' : 'Dependent mammals, birds & pollinators'}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-teal-700 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* FOREST TREE: 3 SEASONS & 4 PARTS VISUAL GALLERY (Dedicated Tab Only — Clean & Focused) */}
        {isTree && activeDetailTab === 'tree_visuals' && species.treeSeasons && species.treeParts && (
          <div className="space-y-5 animate-in fade-in duration-150">
            {/* 3 Seasonal Appearance Cards */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-sm font-black text-emerald-950 flex items-center gap-1.5">
                  <CloudRain className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    {currentLang === 'mr'
                      ? 'ऋतुनिहाय स्वरूप (पावसाळा · हिवाळा · उन्हाळा)'
                      : currentLang === 'hi'
                      ? 'ऋतुनिहाय स्वरूप (मानसून · सर्दी · गर्मी)'
                      : 'Seasonal Phenology (Monsoon · Winter · Summer)'}
                  </span>
                </h4>
                <span className="text-[11px] font-semibold text-stone-500">
                  {currentLang === 'mr' ? 'मोठे पाहण्यासाठी फोटोवर क्लिक करा' : 'Tap any photo to inspect fullscreen'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    key: 'monsoon',
                    slotField: 'tree_monsoon_photo' as ImageSlotType,
                    Icon: CloudRain,
                    title: currentLang === 'mr' ? 'पावसाळा (जून–सप्टें)' : 'Monsoon (Jun–Sep)',
                    badgeColor: 'bg-emerald-800 text-white',
                    asset: species.treeSeasons.monsoon
                  },
                  {
                    key: 'winter',
                    slotField: 'tree_winter_photo' as ImageSlotType,
                    Icon: Snowflake,
                    title: currentLang === 'mr' ? 'हिवाळा (नोव्हें–जाने)' : 'Winter (Nov–Jan)',
                    badgeColor: 'bg-sky-800 text-white',
                    asset: species.treeSeasons.winter
                  },
                  {
                    key: 'summer',
                    slotField: 'tree_summer_photo' as ImageSlotType,
                    Icon: Sun,
                    title: currentLang === 'mr' ? 'उन्हाळा (मार्च–मे)' : 'Summer (Mar–May)',
                    badgeColor: 'bg-amber-700 text-white',
                    asset: species.treeSeasons.summer
                  }
                ].map((item) => {
                  const SeasonIcon = item.Icon;
                  const effectiveUrl =
                    treeSlotOverrides[item.slotField] !== undefined
                      ? treeSlotOverrides[item.slotField]
                      : (item.asset?.url && !failedUrls.has(item.asset.url) ? item.asset.url : '');
                  return (
                  <div
                    key={item.key}
                    className="bg-stone-50 rounded-2xl border border-stone-200 overflow-hidden shadow-2xs flex flex-col"
                  >
                    <div className="relative h-44 w-full bg-stone-900 overflow-hidden group">
                      {effectiveUrl ? (
                        <button
                          type="button"
                          onClick={() => {
                            setCustomLightboxPhoto({
                              url: effectiveUrl,
                              title: item.title,
                              photographer: item.asset?.photographer || 'Botanical Archive',
                              license: item.asset?.license || 'CC BY-NC',
                              source: item.asset?.source || 'iNaturalist / Wikimedia Commons',
                              caption: currentLang === 'en' ? item.asset?.captionEn : item.asset?.captionMr
                            });
                            setLightboxZoom(1);
                            setShowLightbox(true);
                          }}
                          className="w-full h-full cursor-zoom-in block"
                        >
                          <CachedImg
                            src={effectiveUrl}
                            alt={`${species.marathiName} - ${item.title}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </button>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center text-stone-300 text-xs gap-1.5">
                          <SeasonIcon className="w-5 h-5 text-emerald-400" />
                          <span>{currentLang === 'mr' ? 'अस्सल छायाचित्र प्रतीक्षेत' : 'Verified photo pending'}</span>
                        </div>
                      )}
                      <span className={`absolute top-2 left-2 px-2.5 py-1 rounded-lg text-[11px] font-bold shadow pointer-events-none inline-flex items-center gap-1 ${item.badgeColor}`}>
                        <SeasonIcon className="w-3 h-3 shrink-0" />
                        <span>{item.title}</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenReportImage(effectiveUrl, item.slotField);
                        }}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-950/85 hover:bg-red-800 text-amber-300 hover:text-white border border-red-400/40 shadow cursor-pointer z-10"
                        title={currentLang === 'mr' ? 'चुकीचा फोटो? AI द्वारे तपासा/बदला' : 'Verify / Rectify Photo via AI'}
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                      {effectiveUrl && (
                        <span className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/60 text-white pointer-events-none">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="p-3 flex-1">
                      <ReadableBulletList
                        text={currentLang === 'en' ? item.asset?.captionEn : item.asset?.captionMr}
                        currentLang={currentLang}
                        tone="emerald"
                        compact
                        maxVisible={2}
                      />
                    </div>
                  </div>
                );
                })}
              </div>
            </div>

            {/* 4 Essential Tree Parts Grid: Trunk/Bark, Leaves, Flowers, Fruit */}
            <div className="space-y-2.5">
              <h4 className="text-sm font-black text-emerald-950 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  {currentLang === 'mr'
                    ? 'वनस्पती अवयव आकारशास्त्र (खोड व साल · पाने · फुले · फळे व बिया)'
                    : currentLang === 'hi'
                    ? 'वृक्ष अंग आकारिकी (तना/छाल · पत्तियां · फूल · फल)'
                    : 'Diagnostic Tree Morphology (Trunk · Foliage · Inflorescence · Fruit)'}
                </span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    key: 'trunk',
                    slotField: 'tree_trunk_photo' as ImageSlotType,
                    Icon: TreePine,
                    title: currentLang === 'mr' ? 'खोड व साल (Bark & Bole)' : 'Trunk & Bark',
                    border: 'border-amber-200',
                    bg: 'bg-amber-50/50',
                    asset: species.treeParts.trunk
                  },
                  {
                    key: 'leaves',
                    slotField: 'tree_leaves_photo' as ImageSlotType,
                    Icon: Leaf,
                    title: currentLang === 'mr' ? 'पर्णरचना (Foliage)' : 'Leaves / Foliage',
                    border: 'border-emerald-200',
                    bg: 'bg-emerald-50/50',
                    asset: species.treeParts.leaves
                  },
                  {
                    key: 'flowers',
                    slotField: 'tree_flowers_photo' as ImageSlotType,
                    Icon: Flower2,
                    title: currentLang === 'mr' ? 'पुष्पसंभार (Inflorescence)' : 'Flowers / Inflorescence',
                    border: 'border-rose-200',
                    bg: 'bg-rose-50/40',
                    asset: species.treeParts.flowers
                  },
                  {
                    key: 'fruit',
                    slotField: 'tree_fruit_photo' as ImageSlotType,
                    Icon: Sprout,
                    title: currentLang === 'mr' ? 'फळ व बीज (Fruit & Seed)' : 'Fruit & Seeds',
                    border: 'border-teal-200',
                    bg: 'bg-teal-50/40',
                    asset: species.treeParts.fruit
                  }
                ].map((part) => {
                  const PartIcon = part.Icon;
                  const effectivePartUrl =
                    treeSlotOverrides[part.slotField] !== undefined
                      ? treeSlotOverrides[part.slotField]
                      : (part.asset?.url && !failedUrls.has(part.asset.url) ? part.asset.url : '');
                  return (
                  <div
                    key={part.key}
                    className={`rounded-2xl border ${part.border} ${part.bg} overflow-hidden shadow-2xs flex flex-col`}
                  >
                    <div className="relative h-48 w-full bg-stone-900 overflow-hidden group">
                      {effectivePartUrl ? (
                        <button
                          type="button"
                          onClick={() => {
                            setCustomLightboxPhoto({
                              url: effectivePartUrl,
                              title: part.title,
                              photographer: part.asset?.photographer || 'Botanical Archive',
                              license: part.asset?.license || 'CC BY-NC',
                              source: part.asset?.source || 'iNaturalist / Wikimedia Commons',
                              caption: currentLang === 'en' ? part.asset?.captionEn : part.asset?.captionMr
                            });
                            setLightboxZoom(1);
                            setShowLightbox(true);
                          }}
                          className="w-full h-full cursor-zoom-in block"
                        >
                          <CachedImg
                            src={effectivePartUrl}
                            alt={`${species.marathiName} - ${part.title}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </button>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center text-stone-300 text-xs gap-1.5">
                          <PartIcon className="w-6 h-6 text-emerald-400" />
                          <span>{currentLang === 'mr' ? 'अस्सल भाग छायाचित्र प्रतीक्षेत' : 'Verified part photo pending'}</span>
                        </div>
                      )}
                      <span className="absolute top-2 left-2 px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-sm text-white text-xs font-bold border border-white/15 pointer-events-none inline-flex items-center gap-1.5">
                        <PartIcon className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        <span>{part.title}</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenReportImage(effectivePartUrl, part.slotField);
                        }}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-950/85 hover:bg-red-800 text-amber-300 hover:text-white border border-red-400/40 shadow cursor-pointer z-10"
                        title={currentLang === 'mr' ? 'चुकीचा फोटो? AI द्वारे तपासा/बदला' : 'Verify / Rectify Part Photo via AI'}
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                      {effectivePartUrl && (
                        <span className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/60 text-white pointer-events-none">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="p-3">
                      <ReadableBulletList
                        text={currentLang === 'en' ? part.asset?.captionEn : part.asset?.captionMr}
                        currentLang={currentLang}
                        tone="emerald"
                        compact
                        maxVisible={2}
                      />
                    </div>
                  </div>
                );
                })}
              </div>
            </div>
          </div>
        )}

        {/* FOREST TREE: PROPER IDENTIFICATION GUIDE (Dedicated Tab Only) */}
        {isTree && activeDetailTab === 'tree_id' && species.treeIdentification && (
          <div className="bg-white/75 rounded-2xl p-4 sm:p-5 border border-amber-500/20 space-y-3.5 animate-in fade-in duration-150">
            <div className="flex items-center space-x-2.5">
              <span className="w-8 h-8 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                <Search className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-black text-amber-950 text-sm sm:text-base">
                  {currentLang === 'mr'
                    ? 'शास्त्रीय क्षेत्रीय निदान मार्गदर्शक'
                    : 'Diagnostic Field Identification Guide'}
                </h4>
                <p className="text-[11px] text-amber-900 font-medium">
                  {currentLang === 'mr'
                    ? 'साल, पर्णमांडणी, पुष्प-फळ रचना व पर्णछत्रावरून निदान लक्षणे'
                    : 'Bark, phyllotaxy, floral/fruiting characters & canopy habit'}
                </p>
              </div>
            </div>

            {/* Diagnostic Field Key Highlight */}
            <div className="bg-emerald-900 text-white rounded-xl p-3.5 text-xs sm:text-sm leading-relaxed">
              <span className="font-black text-amber-300 flex items-center gap-1.5 mb-1.5 uppercase tracking-wide text-[11px]">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span>{currentLang === 'mr' ? 'क्षेत्रीय ओळख सूत्र (Field Diagnostic Key)' : 'Field Diagnostic Key'}</span>
              </span>
              <ReadableBulletList
                text={
                  currentLang === 'en'
                    ? species.treeIdentification.fieldQuickCheckEn
                    : species.treeIdentification.fieldQuickCheckMr
                }
                currentLang={currentLang}
                tone="dark"
                maxVisible={2}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="bg-white rounded-xl p-3 border border-amber-200 space-y-1.5">
                <span className="font-bold text-amber-950 flex items-center gap-1.5">
                  <TreePine className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>{currentLang === 'mr' ? 'साल व खोड (Bark & Bole)' : 'Bark & Trunk'}</span>
                </span>
                <ReadableBulletList
                  text={currentLang === 'en' ? species.treeIdentification.barkAndTrunkEn : species.treeIdentification.barkAndTrunkMr}
                  currentLang={currentLang}
                  tone="amber"
                  compact
                  maxVisible={3}
                />
              </div>
              <div className="bg-white rounded-xl p-3 border border-emerald-200 space-y-1.5">
                <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                  <Leaf className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{currentLang === 'mr' ? 'पर्णमांडणी व आकार' : 'Leaf Arrangement & Shape'}</span>
                </span>
                <ReadableBulletList
                  text={currentLang === 'en' ? species.treeIdentification.leavesPatternEn : species.treeIdentification.leavesPatternMr}
                  currentLang={currentLang}
                  tone="emerald"
                  compact
                  maxVisible={3}
                />
              </div>
              <div className="bg-white rounded-xl p-3 border border-rose-200 space-y-1.5">
                <span className="font-bold text-rose-950 flex items-center gap-1.5">
                  <Flower2 className="w-3.5 h-3.5 text-rose-700 shrink-0" />
                  <span>{currentLang === 'mr' ? 'पुष्प व फळ निदान लक्षणे' : 'Floral & Fruiting Characters'}</span>
                </span>
                <ReadableBulletList
                  text={currentLang === 'en' ? species.treeIdentification.flowersAndFruitEn : species.treeIdentification.flowersAndFruitMr}
                  currentLang={currentLang}
                  tone="rose"
                  compact
                  maxVisible={3}
                />
              </div>
              <div className="bg-white rounded-xl p-3 border border-stone-200 space-y-1.5">
                <span className="font-bold text-stone-900 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-stone-700 shrink-0" />
                  <span>{currentLang === 'mr' ? 'पर्णछत्र व वृद्धी स्वरूप' : 'Crown & Growth Habit'}</span>
                </span>
                <ReadableBulletList
                  text={currentLang === 'en' ? species.treeIdentification.crownAndHabitEn : species.treeIdentification.crownAndHabitMr}
                  currentLang={currentLang}
                  tone="emerald"
                  compact
                  maxVisible={3}
                />
              </div>
            </div>

            {(species.treeIdentification.similarSpeciesDiffMr || species.treeIdentification.similarSpeciesDiffEn) && (
              <div className="bg-white/95 rounded-xl p-3 border border-amber-300 text-xs text-stone-800 space-y-1.5">
                <span className="font-bold text-amber-950 flex items-center gap-1.5">
                  <GitCompare className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>{currentLang === 'mr' ? 'समरूप वृक्षप्रजातींपासून भेद:' : 'Differential Diagnosis from Look-Alikes:'}</span>
                </span>
                <ReadableBulletList
                  text={
                    currentLang === 'en'
                      ? (species.treeIdentification.similarSpeciesDiffEn || species.treeIdentification.similarSpeciesDiffMr)
                      : (species.treeIdentification.similarSpeciesDiffMr || species.treeIdentification.similarSpeciesDiffEn)
                  }
                  currentLang={currentLang}
                  tone="amber"
                  compact
                  maxVisible={3}
                />
              </div>
            )}

            {allSpecies.length > 1 && (
              <LookAlikeCompareCard
                species={species}
                allSpecies={allSpecies}
                cachedPhotos={cachedPhotos}
                currentLang={currentLang}
                onCompareWith={(primary, lookAlike) => onCompareWith(primary, lookAlike)}
              />
            )}
          </div>
        )}

        {/* FOREST TREE: WILDLIFE, BIRDS & ECOLOGICAL UTILITY (Dedicated Tab Only) */}
        {isTree && activeDetailTab === 'tree_wildlife' && species.treeWildlife && (
          <div className="bg-white/75 rounded-2xl p-4 sm:p-5 border border-teal-600/20 space-y-3.5 animate-in fade-in duration-150">
            <div className="flex items-center space-x-2.5">
              <span className="w-8 h-8 rounded-xl bg-teal-800 text-white flex items-center justify-center shrink-0">
                <Binoculars className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-extrabold text-teal-950 text-sm sm:text-base">
                  {currentLang === 'mr'
                    ? 'वन्यजीव व परिसंस्था संबंध'
                    : 'Wildlife & Ecological Associations'}
                </h4>
                <p className="text-[11px] text-teal-800 font-medium">
                  {currentLang === 'mr'
                    ? 'अन्नसाखळी, मकरंद, फळधारणा, आश्रय व परागीभवन संबंध'
                    : 'Trophic dependencies across mammals, avifauna & pollinators'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-teal-50/60 rounded-xl p-3.5 border border-teal-200/70 space-y-1.5">
                <span className="font-bold text-teal-950 flex items-center gap-1.5">
                  <Binoculars className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                  <span>{currentLang === 'mr' ? 'अवलंबून असणारे वन्यप्राणी (Mammals)' : 'Dependent Mammals'}</span>
                </span>
                <p className="text-[#1A3527] font-semibold leading-relaxed">
                  {(currentLang === 'en' ? species.treeWildlife.animalsEn : species.treeWildlife.animalsMr).join(' · ')}
                </p>
              </div>

              <div className="bg-emerald-50/60 rounded-xl p-3.5 border border-emerald-200/70 space-y-1.5">
                <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                  <Feather className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{currentLang === 'mr' ? 'अवलंबून असणारे पक्षी (Avifauna)' : 'Dependent Birds'}</span>
                </span>
                <p className="text-[#1A3527] font-semibold leading-relaxed">
                  {(currentLang === 'en' ? species.treeWildlife.birdsEn : species.treeWildlife.birdsMr).join(' · ')}
                </p>
              </div>
            </div>

            {species.treeWildlife.insectsPollinatorsMr && (
              <div className="bg-amber-50/60 rounded-xl p-3.5 border border-amber-200/70 space-y-1.5">
                <span className="font-bold text-amber-950 text-xs flex items-center gap-1.5">
                  <Bug className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>{currentLang === 'mr' ? 'कीटक व परागीभवन घटक' : 'Pollinators & Host Insects'}</span>
                </span>
                <ReadableBulletList
                  text={
                    currentLang === 'en'
                      ? (species.treeWildlife.insectsPollinatorsEn || species.treeWildlife.insectsPollinatorsMr)
                      : species.treeWildlife.insectsPollinatorsMr
                  }
                  currentLang={currentLang}
                  tone="amber"
                  compact
                  maxVisible={2}
                />
              </div>
            )}

            <div className="bg-[#14452F] text-white rounded-xl p-4 space-y-1.5">
              <span className="font-bold text-amber-300 text-xs sm:text-sm flex items-center gap-1.5">
                <Leaf className="w-4 h-4 shrink-0" />
                <span>{currentLang === 'mr' ? 'परिसंस्था व वन्यजीव उपयुक्तता' : 'Ecological & Trophic Utility'}</span>
              </span>
              <ReadableBulletList
                text={
                  currentLang === 'en'
                    ? species.treeWildlife.howUsefulToAnimalsEn
                    : species.treeWildlife.howUsefulToAnimalsMr
                }
                currentLang={currentLang}
                tone="dark"
                maxVisible={3}
                forceBullets
              />
            </div>
          </div>
        )}

        {/* MEDICINAL USES TAB CONTENT (Only when isMedicinal && activeDetailTab === 'uses') */}
        {isMedicinal && activeDetailTab === 'uses' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            { (species.safetyWarningMr || species.safetyWarning) && (
              <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 flex items-start space-x-3 text-red-950 shadow-2xs">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-black text-xs sm:text-sm text-red-900 uppercase tracking-wide">
                    {currentLang === 'mr' ? 'सुरक्षा व विषाक्तता खबरदारी' : 'Safety & Toxicity Precautions'}
                  </h4>
                  <ReadableBulletList
                    text={currentLang === 'en' ? (species.safetyWarning || species.safetyWarningMr) : (species.safetyWarningMr || species.safetyWarning)}
                    currentLang={currentLang}
                    tone="rose"
                    maxVisible={4}
                    forceBullets
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Useful Parts */}
              <div className="bg-teal-50/80 rounded-2xl p-4 border border-teal-200 space-y-1.5">
                <h4 className="text-xs font-black text-teal-950 uppercase tracking-wide flex items-center gap-1.5">
                  <Leaf className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                  <span>{currentLang === 'mr' ? 'औषधी दृष्ट्या उपयोगी भाग' : 'Plant Parts Utilized'}</span>
                </h4>
                <p className="text-sm font-bold text-stone-900 leading-snug">
                  {currentLang === 'en'
                    ? (species.partsUsed || species.partsUsedMr)
                    : (species.partsUsedMr || species.partsUsed)}
                </p>
              </div>

              {/* Preparation & Administration */}
              <div className="bg-amber-50/80 rounded-2xl p-4 border border-amber-200 space-y-1.5">
                <h4 className="text-xs font-black text-amber-950 uppercase tracking-wide flex items-center gap-1.5">
                  <FlaskConical className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>{currentLang === 'mr' ? 'पारंपरिक वापर पद्धत (काढा / लेप)' : 'Preparation & Formulation'}</span>
                </h4>
                <ReadableBulletList
                  text={
                    currentLang === 'en'
                      ? (species.preparationMethod || species.preparationMethodMr)
                      : (species.preparationMethodMr || species.preparationMethod)
                  }
                  currentLang={currentLang}
                  tone="amber"
                  compact
                  maxVisible={3}
                />
              </div>
            </div>

            {/* Primary Medicinal Uses */}
            <div className="bg-white rounded-2xl p-4 border border-teal-300 shadow-2xs space-y-2">
              <h4 className="text-xs sm:text-sm font-black text-teal-950 flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-teal-700 shrink-0" />
                <span>{currentLang === 'mr' ? 'प्रमुख आयुर्वेदिक व वनौषधी उपयोग' : 'Primary Ayurvedic & Ethnobotanical Uses'}</span>
              </h4>
              <ReadableBulletList
                text={
                  currentLang === 'en'
                    ? (species.medicinalUses || species.medicinalUsesMr)
                    : (species.medicinalUsesMr || species.medicinalUses)
                }
                currentLang={currentLang}
                tone="teal"
                maxVisible={4}
                forceBullets
              />
            </div>

            {/* Ailments Treated & Therapeutic Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {species.ailmentsTreated && species.ailmentsTreated.length > 0 && (
                <div className="bg-stone-50 rounded-2xl p-3.5 border border-stone-200 space-y-2">
                  <span className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                    <Stethoscope className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                    <span>{currentLang === 'mr' ? 'प्रमुख चिकित्सा संदर्भ' : 'Indicated Conditions'}</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {species.ailmentsTreated.map((item, idx) => (
                      <span key={idx} className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white text-teal-900 border border-teal-200">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {species.therapeuticActions && species.therapeuticActions.length > 0 && (
                <div className="bg-stone-50 rounded-2xl p-3.5 border border-stone-200 space-y-2">
                  <span className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>{currentLang === 'mr' ? 'औषधी गुणधर्म' : 'Pharmacological Actions'}</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {species.therapeuticActions.map((act, idx) => (
                      <span key={idx} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white text-emerald-900 border border-emerald-200">
                        {act}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="text-[11px] text-stone-600 bg-stone-100 p-3 rounded-xl border border-stone-200 flex items-start gap-2">
              <Info className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
              <span>
                {currentLang === 'mr'
                  ? 'टीप: वरील माहिती पारंपरिक आयुर्वेद व वनस्पतिशास्त्र संदर्भावर आधारित आहे. कोणताही औषधी उपाय करण्यापूर्वी वैद्यकीय तज्ज्ञांचा सल्ला घ्यावा.'
                  : 'Note: Compiled from Ayurvedic and ethnobotanical literature for botanical reference only. Consult a qualified physician prior to medicinal use.'}
              </span>
            </div>
          </div>
        )}

        {/* VIDARBHA WEEDS IMPACT & CONTROL TAB CONTENT */}
        {isWeed && activeDetailTab === 'weed_control' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {(species.safetyWarningMr || species.safetyWarning) && (
              <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 flex items-start space-x-3 text-red-950 shadow-2xs">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-black text-xs sm:text-sm text-red-900 uppercase tracking-wide">
                    {currentLang === 'mr' ? 'विषाक्तता व हाताळणी खबरदारी' : 'Toxicity, Allergy & Handling Precautions'}
                  </h4>
                  <ReadableBulletList
                    text={currentLang === 'en' ? (species.safetyWarning || species.safetyWarningMr) : (species.safetyWarningMr || species.safetyWarning)}
                    currentLang={currentLang}
                    tone="rose"
                    maxVisible={4}
                    forceBullets
                  />
                </div>
              </div>
            )}

            <div className="bg-rose-50/80 rounded-2xl p-4 border border-rose-200 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-xs sm:text-sm font-black text-rose-950 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
                  <span>{currentLang === 'mr' ? 'कुरण, वन्यजीव व पिकावरील परिणाम' : 'Ecological, Meadow & Crop Impact'}</span>
                </h4>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-white text-rose-900 border border-rose-300">
                  {species.weedCategory === 'invasive_forest' ? (currentLang === 'mr' ? 'जंगल व कुरण तण' : 'Forest & Meadow Invasive')
                    : species.weedCategory === 'kharif_crop' ? (currentLang === 'mr' ? 'खरीप काळी जमीन तण' : 'Kharif Black-Soil Weed')
                    : species.weedCategory === 'rabi_crop' ? (currentLang === 'mr' ? 'रब्बी व फळबाग तण' : 'Rabi & Orchard Weed')
                    : species.weedCategory === 'parasitic' ? (currentLang === 'mr' ? 'परजीवी मूळ तण' : 'Parasitic Root Weed')
                    : species.weedCategory === 'aquatic' ? (currentLang === 'mr' ? 'पाणतण व दलदल तण' : 'Aquatic & Wetland Weed')
                    : (currentLang === 'mr' ? 'पडीक जमीन तण' : 'Fallow & Wasteland Weed')}
                </span>
              </div>
              <ReadableBulletList
                text={currentLang === 'en' ? (species.weedImpactEn || species.weedImpactMr || species.ecologicalRole) : (species.weedImpactMr || species.weedImpactEn || species.ecologicalRole)}
                currentLang={currentLang}
                tone="rose"
                maxVisible={3}
                forceBullets
              />
            </div>

            <div className="bg-emerald-50/80 rounded-2xl p-4 border border-emerald-300 space-y-2">
              <h4 className="text-xs sm:text-sm font-black text-emerald-950 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{currentLang === 'mr' ? 'एकात्मिक तण व्यवस्थापन व नियंत्रण' : 'Integrated Weed Management & Control'}</span>
              </h4>
              <ReadableBulletList
                text={currentLang === 'en' ? (species.weedControlEn || species.weedControlMr) : (species.weedControlMr || species.weedControlEn)}
                currentLang={currentLang}
                tone="emerald"
                maxVisible={4}
                forceBullets
              />
            </div>

            <div className="bg-amber-50/80 rounded-2xl p-4 border border-amber-200 space-y-1.5">
              <h4 className="text-xs font-black text-amber-950 uppercase tracking-wide flex items-center gap-1.5">
                <Sprout className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>{currentLang === 'mr' ? 'बीजप्रसार प्रतिबंध' : 'Dispersal & Seedbank Prevention'}</span>
              </h4>
              <ReadableBulletList
                text={currentLang === 'en' || !isOfflineTranslateMode ? species.seedCharacteristics : translateSeedDescription(species.seedCharacteristics, currentLang)}
                currentLang={currentLang}
                tone="amber"
                compact
                maxVisible={3}
              />
            </div>
          </div>
        )}

        {/* PROFILE / DIAGNOSTIC & MORPHOLOGY SECTION */}
        {(activeDetailTab === 'profile' || activeDetailTab === 'tree_overview') && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {isMedicinal && (
              <button
                type="button"
                onClick={() => setActiveDetailTab('uses')}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-teal-50/85 hover:bg-teal-100/80 border border-teal-600/20 text-teal-950 font-bold text-xs sm:text-sm flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>
                    {currentLang === 'mr'
                      ? `उपयोगी भाग: ${species.partsUsedMr || species.partsUsed} — संपूर्ण औषधी उपयोग पहा`
                      : `Part Used: ${species.partsUsed} — Open Therapeutics Tab`}
                  </span>
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            )}

            {isWeed && (
              <button
                type="button"
                onClick={() => setActiveDetailTab('weed_control')}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-rose-50/85 hover:bg-rose-100/80 border border-rose-600/20 text-rose-950 font-bold text-xs sm:text-sm flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-rose-700 shrink-0" />
                  <span>
                    {currentLang === 'mr'
                      ? 'परिसंस्था परिणाम, विषाक्तता व एकात्मिक नियंत्रण पहा'
                      : 'View Ecological Impact, Toxicity & Management'}
                  </span>
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            )}

            {/* Spot It in 5 Seconds */}
            <div className="bg-white/80 rounded-2xl p-4 sm:p-5 border border-emerald-700/15 space-y-2 shadow-2xs">
              <h4 className="text-[11px] font-extrabold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  {currentLang === 'mr'
                    ? '५ सेकंदांत कसे ओळखाल'
                    : currentLang === 'hi'
                    ? '५ सेकंड में कैसे पहचानें'
                    : 'Spot It in 5 Seconds'}
                </span>
              </h4>
              <ReadableBulletList
                text={
                  currentLang === 'en' || !isOfflineTranslateMode
                    ? species.keyDiagnosticFeatures
                    : currentLang === 'mr'
                    ? toMarathiNumerals(translateOfflineTextQuick(species.keyDiagnosticFeatures, 'mr').translated)
                    : translateOfflineTextQuick(species.keyDiagnosticFeatures, currentLang).translated
                }
                currentLang={currentLang}
                tone="emerald"
                maxVisible={3}
                forceBullets
              />
            </div>

            {/* Value to Pench Wildlife Spotlight (Non-Weed Species) */}
            {!isWeed && (species.nutritiveValue || species.ecologicalRole) && (
              <div className="bg-gradient-to-br from-[#F4FAF6] via-white/85 to-[#FAF6EC] rounded-2xl p-4 sm:p-5 border border-[#14452F]/14 space-y-2 shadow-2xs">
                <h4 className="text-[11px] font-extrabold text-[#14452F] uppercase tracking-wider flex items-center gap-1.5">
                  <Binoculars className="w-3.5 h-3.5 text-amber-700" />
                  <span>
                    {currentLang === 'mr'
                      ? 'पेंच वन्यजीवांसाठी महत्त्व'
                      : currentLang === 'hi'
                      ? 'पेंच वन्यजीवों के लिए महत्व'
                      : 'Value to Pench Wildlife'}
                  </span>
                </h4>
                <ReadableBulletList
                  text={(() => {
                    const combined = isMedicinal
                      ? species.ecologicalRole || species.nutritiveValue || ''
                      : [species.nutritiveValue, species.ecologicalRole].filter(Boolean).join('. ');
                    if (currentLang === 'en' || !isOfflineTranslateMode) return combined;
                    return currentLang === 'mr'
                      ? toMarathiNumerals(translateOfflineTextQuick(combined, 'mr').translated)
                      : translateOfflineTextQuick(combined, currentLang).translated;
                  })()}
                  currentLang={currentLang}
                  tone="amber"
                  compact
                  maxVisible={2}
                />
              </div>
            )}

            {/* One-Tap Compare with Closest Look-Alike Shortcut */}
            {allSpecies.length > 1 && (
              <LookAlikeCompareCard
                species={species}
                allSpecies={allSpecies}
                cachedPhotos={cachedPhotos}
                currentLang={currentLang}
                onCompareWith={(primary, lookAlike) => onCompareWith(primary, lookAlike)}
              />
            )}
          </div>
        )}

        {/* SEED APPEARANCE, COLLECTION & VERIFIED AUTHENTIC SEED PHOTO REPORTING */}
        {(activeDetailTab === 'seed' || activeDetailTab === 'tree_overview') && (
          <div className="bg-white/75 rounded-2xl p-4 sm:p-5 border border-amber-600/18 space-y-3 animate-in fade-in duration-150">
            <div className="flex items-center gap-1.5 text-amber-950 font-extrabold text-sm">
              <Sprout className="w-4 h-4 text-amber-700 shrink-0" />
              <span>{currentLang === 'mr' ? 'बीज आकारशास्त्र व रचना' : currentLang === 'hi' ? 'बीज आकारिकी एवं संरचना' : 'Seed Morphology & Diagnostics'}</span>
            </div>

            {/* Dedicated Seed Collection Month Callout */}
            <div className="bg-emerald-800 text-white p-3 rounded-xl flex items-center justify-between shadow-xs">
              <div className="flex items-center space-x-2.5">
                <span className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5 text-amber-300" />
                </span>
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-emerald-200 font-bold block">
                    {currentLang === 'mr' ? 'बीज संकलन योग्य कालावधी' : currentLang === 'hi' ? 'बीज संकलन उपयुक्त अवधि' : 'Optimal Seed Harvest Window'}
                  </span>
                  <span className="text-sm font-bold text-amber-300">
                    {getSeedHarvestMonths(species, currentLang)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white/90 p-3.5 rounded-xl border border-amber-200">
              <ReadableBulletList
                text={currentLang === 'en' || !isOfflineTranslateMode ? species.seedAppearance : translateSeedDescription(species.seedAppearance, currentLang)}
                currentLang={currentLang}
                tone="amber"
                maxVisible={3}
              />
            </div>

            <div className="bg-white/60 p-3 rounded-xl border border-amber-200/60 space-y-1.5">
              <span className="font-bold text-xs text-amber-950 block">
                {currentLang === 'mr' ? 'बीज संकलन व प्रसार वैशिष्ट्ये:' : 'Harvest, Viability & Dispersal:'}
              </span>
              <ReadableBulletList
                text={currentLang === 'en' || !isOfflineTranslateMode ? species.seedCharacteristics : translateSeedDescription(species.seedCharacteristics, currentLang)}
                currentLang={currentLang}
                tone="amber"
                compact
                maxVisible={2}
              />
            </div>

            {/* Authentic Seed Photo + Dedicated Reporting Button */}
            {(() => {
              const seedCurated = getCuratedSeedPhotoForSpecies(species.id, species.scientificName);
              const effectiveSeedUrl = seedOverrideUrl || seedCurated?.photoUrl || '';
              const wikiUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(species.scientificName.trim().replace(/\s+/g, '_'))}`;

              if (effectiveSeedUrl) {
                return (
                  <div className="bg-white rounded-xl p-3 border border-amber-300 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-950">
                      <span className="flex items-center gap-1.5">
                        <Camera className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span>
                          {currentLang === 'mr'
                            ? 'प्रमाणित बीज संदर्भ छायाचित्र'
                            : 'Verified Seed Reference Photograph'}
                        </span>
                      </span>
                      <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-mono">
                        {seedOverrideUrl ? 'Verified' : (seedCurated?.license || 'CC BY-SA 4.0')}
                      </span>
                    </div>

                    <div className="relative h-48 rounded-xl overflow-hidden bg-stone-100 border border-stone-200">
                      <CachedImg
                        src={effectiveSeedUrl}
                        alt={`${species.marathiName} seed`}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleOpenReportImage(effectiveSeedUrl, 'seed')}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-800 border border-red-300 text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition-colors"
                        title={currentLang === 'mr' ? 'बियाणे छायाचित्र पडताळणीसाठी नोंदवा' : 'Report seed photo for verification'}
                      >
                        <Flag className="w-3.5 h-3.5 text-red-600 shrink-0" />
                        <span>
                          {currentLang === 'mr'
                            ? 'चुकीचा बीज फोटो? नोंदवा'
                            : currentLang === 'hi'
                            ? 'गलत बीज फोटो? रिपोर्ट करें'
                            : 'Report Seed Photo'}
                        </span>
                      </button>

                      <a
                        href={wikiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-800 font-bold hover:underline inline-flex items-center space-x-1 text-xs"
                      >
                        <span>Wikipedia</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                );
              }

              return (
                <div className="bg-white/90 rounded-xl p-3.5 border border-amber-300 space-y-2.5">
                  <div className="flex items-start space-x-2 text-amber-950">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-xs sm:text-sm text-stone-900">
                        {currentLang === 'mr' ? 'प्रमाणित बीज छायाचित्र उपलब्ध नाही' : currentLang === 'hi' ? 'प्रमाणित बीज छवि उपलब्ध नहीं' : 'Verified Seed Photograph Unavailable'}
                      </span>
                      <p className="text-[11px] sm:text-xs text-stone-600 leading-relaxed mt-0.5">
                        {currentLang === 'mr'
                          ? 'असत्यापित प्रतिमा टाळण्यासाठी या प्रजातीचे बीज छायाचित्र रिक्त ठेवले आहे.'
                          : currentLang === 'hi'
                          ? 'असत्यापित छवि से बचने हेतु इस प्रजाति का बीज चित्र रिक्त रखा गया है।'
                          : 'No verified seed photograph is currently indexed; unverified imagery is omitted to maintain taxonomic accuracy.'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-amber-200/60 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenReportImage('', 'seed')}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition-colors"
                    >
                      <Search className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                      <span>
                        {currentLang === 'mr'
                          ? 'बीज छायाचित्र शोधा / नोंदवा'
                          : 'Request / Submit Seed Photo'}
                      </span>
                    </button>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <a
                        href={`https://www.inaturalist.org/taxa/search?q=${encodeURIComponent(species.scientificName)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-[11px] font-bold border border-emerald-300"
                      >
                        <span>iNaturalist</span>
                        <ExternalLink className="w-3 h-3 text-emerald-700" />
                      </a>
                      <a
                        href={wikiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-[11px] font-bold border border-emerald-300"
                      >
                        <span>Wikipedia</span>
                        <ExternalLink className="w-3 h-3 text-emerald-700" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Organoleptic & Palatability Profile (STRICTLY Grasses ONLY, shown cleanly inside Quick ID tab) */}
        {!isMedicinal && !isTree && !isWeed && !isLegume && activeDetailTab === 'profile' && (() => {
          const taste = getSpeciesTasteProfile(species);
          return (
            <div className="bg-white/75 rounded-2xl p-4 sm:p-5 border border-emerald-700/12 space-y-3.5 animate-in fade-in duration-150">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2.5">
                  <span className="w-9 h-9 rounded-xl bg-amber-500/18 text-amber-900 flex items-center justify-center shrink-0">
                    <Droplets className="w-4 h-4" />
                  </span>
                  <div>
                    <h4 className="font-extrabold text-[#0E291A] text-sm sm:text-base leading-snug">
                      {currentLang === 'mr'
                        ? 'चव व चारा ग्राह्यता चाचणी'
                        : currentLang === 'hi'
                        ? 'स्वाद एवं चारा ग्राह्यता परीक्षण'
                        : 'Organoleptic & Palatability Profile'}
                    </h4>
                    <p className="text-[11px] text-[#456352] font-medium">
                      {currentLang === 'mr'
                        ? 'पर्ण व बीज चव गुणधर्म आणि तृणभक्षी वन्यजीव पसंती'
                        : currentLang === 'hi'
                        ? 'पत्ती एवं बीज स्वाद गुणधर्म तथा वन्यजीव ग्राह्यता'
                        : 'Foliar/grain sensory cues & herbivore grazing preference'}
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-xl text-[10.5px] font-extrabold bg-amber-500/18 text-amber-950 shrink-0">
                  {taste.dominantNote === 'sweet' ? (currentLang === 'mr' ? 'गोडसर' : currentLang === 'hi' ? 'मीठा' : 'Sweet')
                    : taste.dominantNote === 'aromatic' ? (currentLang === 'mr' ? 'सुगंधी' : currentLang === 'hi' ? 'सुगंधित' : 'Aromatic')
                    : taste.dominantNote === 'protein_rich' ? (currentLang === 'mr' ? 'प्रोटीनयुक्त' : currentLang === 'hi' ? 'प्रोटीनयुक्त' : 'Protein-Rich')
                    : taste.dominantNote === 'starchy' ? (currentLang === 'mr' ? 'पिठाळ / दाणेदार' : currentLang === 'hi' ? 'दानेदार' : 'Starchy')
                    : (currentLang === 'mr' ? 'तुरट / तंतुमय' : currentLang === 'hi' ? 'कसैला / रेशेदार' : 'Fibrous / Astringent')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-0.5">
                <div className="bg-[#F6FBF7] rounded-xl p-3.5 border border-[#14452F]/8 space-y-1.5">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-900">
                    <Leaf className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>{currentLang === 'mr' ? 'पर्ण चव व पोत' : currentLang === 'hi' ? 'पत्ती का स्वाद' : 'Foliar Taste & Texture'}</span>
                  </div>
                  <ReadableBulletList
                    text={currentLang === 'en' ? taste.leafTaste.en : taste.leafTaste.mr}
                    currentLang={currentLang}
                    tone="emerald"
                    compact
                    maxVisible={2}
                  />
                </div>

                <div className="bg-[#FDFBF5] rounded-xl p-3.5 border border-amber-700/10 space-y-1.5">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-900">
                    <Sprout className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>{currentLang === 'mr' ? 'बीज चव गुणधर्म' : currentLang === 'hi' ? 'बीज का स्वाद' : 'Grain / Seed Note'}</span>
                  </div>
                  <ReadableBulletList
                    text={currentLang === 'en' ? taste.seedTaste.en : taste.seedTaste.mr}
                    currentLang={currentLang}
                    tone="amber"
                    compact
                    maxVisible={2}
                  />
                </div>
              </div>

              <div className="bg-[#14452F] text-white rounded-xl p-3.5 flex items-start space-x-2.5">
                <Binoculars className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1">
                  <span className="font-bold text-amber-300 block text-[11px] uppercase tracking-wider">
                    {currentLang === 'mr' ? 'तृणभक्षी वन्यजीव पसंती व क्षेत्रीय नोंद' : currentLang === 'hi' ? 'वन्यजीव ग्राह्यता व क्षेत्रीय टिप्पणी' : 'Herbivore Preference & Field Note'}
                  </span>
                  <ReadableBulletList
                    text={currentLang === 'en' ? taste.diagnosticTip.en : taste.diagnosticTip.mr}
                    currentLang={currentLang}
                    tone="dark"
                    compact
                    maxVisible={2}
                  />
                </div>
              </div>
            </div>
          );
        })()}

        {/* Collapsible Advanced Botanical Specs (Expanded in one tap for botanists, clean by default for casual readers) */}
        {(activeDetailTab === 'profile' || activeDetailTab === 'tree_overview') && (
          <div className="bg-white/75 rounded-2xl border border-[#14452F]/12 overflow-hidden animate-in fade-in duration-150">
            <button
              type="button"
              onClick={() => setShowAdvancedSpecs((prev) => !prev)}
              aria-expanded={showAdvancedSpecs}
              className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-emerald-700/10 text-emerald-800 flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <span className="text-xs sm:text-[13px] font-extrabold text-[#14452F] block leading-tight">
                    {currentLang === 'mr'
                      ? 'प्रगत वनस्पतीशास्त्रीय तपशील'
                      : currentLang === 'hi'
                      ? 'उन्नत वनस्पतिशास्त्रीय विवरण'
                      : 'Advanced Botanical Specs'}
                  </span>
                  <span className="text-[11px] text-[#456352] font-medium block truncate mt-0.5">
                    {isTree
                      ? (currentLang === 'mr' ? 'खोड/साल, पानांची रचना व फूल-फळ तपशील' : currentLang === 'hi' ? 'छाल, पत्ती संरचना व फूल-फल विवरण' : 'Bark, leaf architecture & flower-fruit traits')
                      : isMedicinal || isWeed
                      ? (currentLang === 'mr' ? 'पान, खोड व फूल-फळ सूक्ष्म रचना' : currentLang === 'hi' ? 'पत्ती, तना व फूल-फल सूक्ष्म संरचना' : 'Leaf, stem & floral diagnostic structure')
                      : (currentLang === 'mr' ? 'लिग्युल, ऑरिकल व कॉलर सूक्ष्म ओळख' : currentLang === 'hi' ? 'लिग्यूल, ऑरिकल व कॉलर सूक्ष्म पहचान' : 'Ligule, auricle & collar diagnostic morphology')}
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 shrink-0">
                <span className="hidden sm:inline">
                  {showAdvancedSpecs
                    ? (currentLang === 'mr' ? 'लपवा' : currentLang === 'hi' ? 'छुपाएं' : 'Hide')
                    : (currentLang === 'mr' ? 'पहा' : currentLang === 'hi' ? 'देखें' : 'View')}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-emerald-800 transition-transform duration-200 ${showAdvancedSpecs ? 'rotate-180' : ''}`}
                />
              </span>
            </button>

            {showAdvancedSpecs && (
              <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 border-t border-[#14452F]/10 animate-in fade-in duration-150">
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#14452F]/10">
                  <div className="py-2 sm:py-0 sm:pr-4 space-y-1">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide block">
                      {isTree ? (currentLang === 'mr' ? 'पानांची रचना' : 'Leaf Pattern') : isMedicinal || isWeed ? (currentLang === 'mr' ? 'पानांची रचना' : 'Leaf Structure') : anatomyLabels.ligule[currentLang]}
                    </span>
                    <ReadableBulletList
                      text={localizeBotanicalText(species.ligule, currentLang)}
                      currentLang={currentLang}
                      tone="emerald"
                      compact
                      maxVisible={2}
                    />
                  </div>

                  <div className="py-2.5 sm:py-0 sm:px-4 space-y-1">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide block">
                      {isTree ? (currentLang === 'mr' ? 'खोड व साल रचना' : 'Bark & Trunk') : isMedicinal || isWeed ? (currentLang === 'mr' ? 'खोड व देठ रचना' : 'Stem & Surface') : anatomyLabels.auricle[currentLang]}
                    </span>
                    <ReadableBulletList
                      text={localizeBotanicalText(species.auricle, currentLang)}
                      currentLang={currentLang}
                      tone="emerald"
                      compact
                      maxVisible={2}
                    />
                  </div>

                  <div className="pt-2.5 sm:pt-0 sm:pl-4 space-y-1">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide block">
                      {isTree || isMedicinal || isWeed ? (currentLang === 'mr' ? 'फूल व फळ रचना' : 'Flower & Fruit') : anatomyLabels.collar[currentLang]}
                    </span>
                    <ReadableBulletList
                      text={localizeBotanicalText(species.collar, currentLang)}
                      currentLang={currentLang}
                      tone="emerald"
                      compact
                      maxVisible={2}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Airy Editorial Ecology & Distribution Section (Dedicated Tab for Grass/Legume; shown on Profile for Medicinal/Weed & Tree Overview) */}
        {((!isMedicinal && !isTree && !isWeed && activeDetailTab === 'ecology') || ((isMedicinal || isWeed) && activeDetailTab === 'profile') || (isTree && activeDetailTab === 'tree_overview')) && (
          <div className="bg-white/75 rounded-2xl p-4 sm:p-5 border border-[#14452F]/10 space-y-3 animate-in fade-in duration-150">
            <h4 className="text-[11px] font-extrabold text-[#14452F] uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-teal-700" />
              <span>{currentLang === 'mr' ? 'आढळ, परिसर व पर्यावरणीय महत्त्व' : currentLang === 'hi' ? 'आवास, वितरण व पारिस्थितिक भूमिका' : 'Habitat, Distribution & Ecological Role'}</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-xs sm:text-[13px] pt-1">
              <div className="space-y-3.5 divide-y divide-[#14452F]/8">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#496957] block">{uiSectionLabels.habitatTitle[currentLang]}</span>
                  <ReadableBulletList
                    text={
                      currentLang === 'en' || !isOfflineTranslateMode
                        ? species.habitat
                        : currentLang === 'mr'
                        ? toMarathiNumerals(translateOfflineTextQuick(species.habitat, 'mr').translated)
                        : translateOfflineTextQuick(species.habitat, currentLang).translated
                    }
                    currentLang={currentLang}
                    tone="emerald"
                    compact
                    maxVisible={2}
                  />
                </div>
                <div className="pt-3 space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#496957] block">{uiSectionLabels.distributionTitle[currentLang]}</span>
                  <ReadableBulletList
                    text={
                      currentLang === 'en' || !isOfflineTranslateMode
                        ? species.distributionInMH
                        : currentLang === 'mr'
                        ? toMarathiNumerals(translateOfflineTextQuick(species.distributionInMH, 'mr').translated)
                        : translateOfflineTextQuick(species.distributionInMH, currentLang).translated
                    }
                    currentLang={currentLang}
                    tone="teal"
                    compact
                    maxVisible={2}
                  />
                </div>
                <div className="pt-3 space-y-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#496957] block">{uiSectionLabels.floweringTitle[currentLang]}</span>
                  <p className="text-[#162F21] font-semibold">{localizeSeason(species.floweringSeason, currentLang)}</p>
                </div>
              </div>

              <div className="space-y-3.5 divide-y divide-[#14452F]/8">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#496957] block">{uiSectionLabels.habitTitle[currentLang]}</span>
                  <ReadableBulletList
                    text={
                      currentLang === 'en' || !isOfflineTranslateMode
                        ? `${species.habit} (${formatBotanicalHeight(species.heightRange, currentLang)})`
                        : currentLang === 'mr'
                        ? `${toMarathiNumerals(translateOfflineTextQuick(species.habit, 'mr').translated)} (${formatBotanicalHeight(species.heightRange, 'mr')})`
                        : `${translateOfflineTextQuick(species.habit, currentLang).translated} (${formatBotanicalHeight(species.heightRange, currentLang)})`
                    }
                    currentLang={currentLang}
                    tone="emerald"
                    compact
                    maxVisible={2}
                  />
                </div>
                {isMedicinal ? (
                  <div className="pt-3 space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-teal-800 block">
                      {currentLang === 'mr' ? 'औषधी गुणधर्म व घटक' : 'Therapeutic & Botanical Properties'}
                    </span>
                    <ReadableBulletList
                      text={
                        currentLang === 'en' || !isOfflineTranslateMode
                          ? species.nutritiveValue
                          : currentLang === 'mr'
                          ? toMarathiNumerals(translateOfflineTextQuick(species.nutritiveValue, 'mr').translated)
                          : translateOfflineTextQuick(species.nutritiveValue, currentLang).translated
                      }
                      currentLang={currentLang}
                      tone="teal"
                      compact
                      maxVisible={2}
                    />
                  </div>
                ) : isWeed ? (
                  <div className="pt-3 space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-rose-800 block">
                      {currentLang === 'mr' ? 'विषारीपणा व जैव-रासायनिक माहिती' : 'Toxicity & Allelopathic Profile'}
                    </span>
                    <ReadableBulletList
                      text={
                        currentLang === 'en' || !isOfflineTranslateMode
                          ? species.nutritiveValue
                          : currentLang === 'mr'
                          ? toMarathiNumerals(translateOfflineTextQuick(species.nutritiveValue, 'mr').translated)
                          : translateOfflineTextQuick(species.nutritiveValue, currentLang).translated
                      }
                      currentLang={currentLang}
                      tone="rose"
                      compact
                      maxVisible={2}
                    />
                  </div>
                ) : (
                  <div className="pt-3 space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[#496957] block">{uiSectionLabels.nutritiveTitle[currentLang]}</span>
                    <ReadableBulletList
                      text={
                        currentLang === 'en' || !isOfflineTranslateMode
                          ? species.nutritiveValue
                          : currentLang === 'mr'
                          ? toMarathiNumerals(translateOfflineTextQuick(species.nutritiveValue, 'mr').translated)
                          : translateOfflineTextQuick(species.nutritiveValue, currentLang).translated
                      }
                      currentLang={currentLang}
                      tone="emerald"
                      compact
                      maxVisible={2}
                    />
                  </div>
                )}
                <div className="pt-3 space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#496957] block">{uiSectionLabels.ecologicalTitle[currentLang]}</span>
                  <ReadableBulletList
                    text={
                      currentLang === 'en' || !isOfflineTranslateMode
                        ? species.ecologicalRole
                        : currentLang === 'mr'
                        ? toMarathiNumerals(translateOfflineTextQuick(species.ecologicalRole, 'mr').translated)
                        : translateOfflineTextQuick(species.ecologicalRole, currentLang).translated
                    }
                    currentLang={currentLang}
                    tone="teal"
                    compact
                    maxVisible={2}
                  />
                </div>
              </div>
            </div>
          </div>
        )}



        {/* Compact Botanical Reference Portals & Photo Credits Footer */}
        <div className="border-t border-[#14452F]/12 pt-4 mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#3D5B4A]">
              <Globe className="w-3.5 h-3.5 text-[#14452F] shrink-0" />
              <span>
                {currentLang === 'mr'
                  ? 'अधिक शास्त्रीय संदर्भ:'
                  : 'Botanical references:'}
              </span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <a
                href={`https://www.inaturalist.org/taxa/search?q=${encodeURIComponent(species.scientificName)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#14452F] hover:bg-emerald-50 font-bold bg-white/80 px-2.5 py-1 rounded-lg border border-[#14452F]/15 text-[11px] transition-colors"
              >
                iNaturalist ↗
              </a>
              <a
                href={`https://www.gbif.org/species/search?q=${encodeURIComponent(species.scientificName)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#14452F] hover:bg-emerald-50 font-bold bg-white/80 px-2.5 py-1 rounded-lg border border-[#14452F]/15 text-[11px] transition-colors"
              >
                GBIF ↗
              </a>
              <a
                href={`https://indiabiodiversity.org/species/list?query=${encodeURIComponent(species.scientificName)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#14452F] hover:bg-emerald-50 font-bold bg-white/80 px-2.5 py-1 rounded-lg border border-[#14452F]/15 text-[11px] transition-colors"
              >
                IBP ↗
              </a>
              <a
                href={`https://powo.science.kew.org/results?q=${encodeURIComponent(species.scientificName)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#14452F] hover:bg-emerald-50 font-bold bg-white/80 px-2.5 py-1 rounded-lg border border-[#14452F]/15 text-[11px] transition-colors"
              >
                Kew POWO ↗
              </a>
              <a
                href={`https://commons.wikimedia.org/wiki/Special:Search?search=${encodeURIComponent(species.scientificName)}&ns0=0&ns6=1&ns14=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#14452F] hover:bg-emerald-50 font-bold bg-white/80 px-2.5 py-1 rounded-lg border border-[#14452F]/15 text-[11px] transition-colors"
              >
                Wikimedia ↗
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAttribution((prev) => !prev)}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-white/65 hover:bg-white/90 border border-[#14452F]/10 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="text-xs font-bold text-[#1A3527]">
                {uiSectionLabels.photoCreditsTitle[currentLang]}
              </span>
            </div>
            <div className="flex items-center space-x-1 text-xs text-[#4C6B59] font-medium">
              <span>{showAttribution ? (currentLang === 'mr' ? 'लपवा' : 'Hide') : (currentLang === 'mr' ? 'पहा' : 'Show')}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showAttribution ? 'rotate-180' : ''}`} />
            </div>
          </button>

          {showAttribution && (
            <div className="mt-3 p-3.5 bg-stone-50 rounded-2xl border border-stone-200 animate-in fade-in duration-150">
              <p className="text-[11px] text-stone-500">
                {currentLang === 'mr'
                  ? 'सर्व छायाचित्रे CC0, Public Domain, CC BY किंवा CC BY-SA परवान्याअंतर्गत संकलित आहेत.'
                  : currentLang === 'hi'
                  ? 'सभी छायाचित्र CC0, Public Domain, CC BY अथवा CC BY-SA लाइसेंस अंतर्गत संग्रहीत हैं।'
                  : 'All images compiled under verified CC0, Public Domain, CC BY, or CC BY-SA licenses.'}
              </p>

              <div className="mt-2.5 space-y-2">
                {realPhotos.length > 0 ? (
                  realPhotos.map((p, idx) => (
                    <div
                      key={p.id}
                      className="bg-white p-2.5 rounded-xl border border-stone-200 text-xs flex items-center justify-between gap-2 shadow-2xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-stone-800 truncate">
                          #{idx + 1} {p.attribution.caption || species.marathiName}
                        </p>
                        <p className="text-[11px] text-stone-500">
                          {t('photographer', currentLang)}: <span className="text-stone-700 font-semibold">{p.attribution.photographer}</span> • {t('license', currentLang)}: <span className="text-emerald-800 font-bold">{p.attribution.license}</span> • {t('source', currentLang)}: <span className="text-stone-700">{p.attribution.source}</span>
                        </p>
                      </div>
                      {p.attribution.url && (
                        <a
                          href={p.attribution.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-emerald-700 hover:text-emerald-900 shrink-0 p-1"
                          title="View source"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="bg-white p-2.5 rounded-xl border border-stone-200 text-xs">
                    <p className="font-bold text-stone-800">
                      {species.photoAttribution.photographer}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {t('license', currentLang)}: {species.photoAttribution.license} • {t('source', currentLang)}: {species.photoAttribution.source}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Inspector Image Reporting & Rectification Modal */}
      {showReportModal && (
        <ReportSpeciesImageModal
          species={species}
          currentImageUrl={reportTargetUrl || displayHeroUrl || ''}
          currentLang={currentLang}
          imageType={reportImageType}
          onClose={() => setShowReportModal(false)}
          onImageRectified={handleImageRectified}
        />
      )}
    </div>
  );
};
