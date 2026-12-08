import React, { useState, useMemo } from 'react';
import {
  PlusCircle,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  BookOpen,
  Search,
  ListChecks,
  ArrowRight,
  Sprout,
  TreePine,
  HeartPulse,
  Leaf,
  ShieldAlert,
  Flower2,
  Wand2,
  ShieldCheck,
  Pencil,
  Trash2,
  X,
  ImageOff,
  Check
} from 'lucide-react';
import { GrassSpecies, GrassPhoto, Language, Palatability } from '../types';
import { PlantTypeFilterType } from './SpeciesList';
import {
  processNewSpeciesOnline,
  publishCommunitySpecies,
  deleteCommunitySpeciesLocal,
  AddNewSpeciesParams,
  ProcessedSpeciesResult
} from '../services/communitySpecies';
import { generateAndPublishSpeciesKoreAudio } from '../services/communitySpeciesAudio';
import { scrollAppViewportTo } from '../utils/appScroll';
import { dbService } from '../services/db';
import { CachedImg } from './CachedImg';
import { generateBotanicalSvg } from '../utils/grassVisuals';
import { toMarathiNumerals } from '../utils/translationEngine';
import { getLocalizedSpeciesName } from '../utils/localization';

interface AddSpeciesViewProps {
  species: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  observerName?: string;
  onSelectSpecies: (sp: GrassSpecies) => void;
  onOpenInCategoryList?: (sp: GrassSpecies) => void;
  onNewSpeciesAdded?: (sp: GrassSpecies, syncedOnline?: boolean) => void;
  onSpeciesDeleted?: (speciesId: string) => void;
}

type CategoryChoice = 'auto' | PlantTypeFilterType;

const CATEGORY_CHOICES: Array<{
  id: CategoryChoice;
  labelMr: string;
  labelHi: string;
  labelEn: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'auto', labelMr: 'स्वयंचलित', labelHi: 'स्वचालित', labelEn: 'Auto-Detect', icon: Wand2 },
  { id: 'grass', labelMr: 'गवत', labelHi: 'घास', labelEn: 'Grass', icon: Sprout },
  { id: 'tree', labelMr: 'वनवृक्ष', labelHi: 'वनवृक्ष', labelEn: 'Forest Tree', icon: TreePine },
  { id: 'medicinal', labelMr: 'वनौषधी', labelHi: 'वनौषधि', labelEn: 'Medicinal', icon: HeartPulse },
  { id: 'legume', labelMr: 'द्विदल शिंबी', labelHi: 'दलहनी', labelEn: 'Legume', icon: Leaf },
  { id: 'climber_parasite', labelMr: 'रानवांदा व वेली', labelHi: 'वांदा व लताएँ', labelEn: 'Vanda & Creepers', icon: Flower2 },
  { id: 'fungi_algae_lichen', labelMr: 'बुरशी, शैवाल व दगडफूल', labelHi: 'कवक, शैवाल व लाइकेन', labelEn: 'Fungi, Algae & Lichens', icon: Sparkles },
  { id: 'weed', labelMr: 'तण', labelHi: 'खरपतवार', labelEn: 'Weed', icon: ShieldAlert }
];

const EXPLICIT_CATEGORIES = CATEGORY_CHOICES.filter((c) => c.id !== 'auto') as Array<{
  id: PlantTypeFilterType;
  labelMr: string;
  labelHi: string;
  labelEn: string;
  icon: React.FC<{ className?: string }>;
}>;

const PALATABILITY_CHOICES: Array<{
  value: 'High' | 'Medium' | 'Low' | 'Unpalatable';
  labelMr: string;
  labelHi: string;
  labelEn: string;
}> = [
  { value: 'High', labelMr: 'उत्तम चारा (High)', labelHi: 'उत्तम चारा (High)', labelEn: 'High Forage' },
  { value: 'Medium', labelMr: 'मध्यम चारा (Medium)', labelHi: 'मध्यम चारा (Medium)', labelEn: 'Medium Forage' },
  { value: 'Low', labelMr: 'कमी चारा (Low)', labelHi: 'कम चारा (Low)', labelEn: 'Low Forage' },
  { value: 'Unpalatable', labelMr: 'अखाद्य / लागू नाही (Unpalatable)', labelHi: 'अखाद्य / लागू नहीं (Unpalatable)', labelEn: 'Unpalatable / N/A' }
];

const QUICK_SUGGESTIONS = [
  { label: 'Bael / Aegle marmelos', value: 'Aegle marmelos' },
  { label: 'Andropogon pumilus', value: 'Andropogon pumilus' },
  { label: 'अशोक (Saraca asoca)', value: 'Saraca asoca' },
  { label: 'पारिजातक / Parijat', value: 'Nyctanthes arbor-tristis' }
];

interface DraftReviewState {
  species: GrassSpecies;
  galleryPhotos: ProcessedSpeciesResult['galleryPhotos'];
  verificationStatus: ProcessedSpeciesResult['verificationStatus'];
  verificationSources: string[];
  verificationWarning?: string;
  isEditingExisting?: boolean;
}

export const AddSpeciesView: React.FC<AddSpeciesViewProps> = ({
  species,
  cachedPhotos,
  currentLang,
  observerName,
  onSelectSpecies,
  onOpenInCategoryList,
  onNewSpeciesAdded,
  onSpeciesDeleted
}) => {
  const [nameInput, setNameInput] = useState('');
  const [localNameOverride, setLocalNameOverride] = useState('');
  const [preferredCategory, setPreferredCategory] = useState<CategoryChoice>('auto');
  const [regionName, setRegionName] = useState('पेंच / नागपूर, विदर्भ');
  const [notes, setNotes] = useState('');

  const [isLookingUp, setIsLookingUp] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [draftReview, setDraftReview] = useState<DraftReviewState | null>(null);
  const [addedSpeciesResult, setAddedSpeciesResult] = useState<GrassSpecies | null>(null);
  const [existingMatchOnSubmit, setExistingMatchOnSubmit] = useState<GrassSpecies | null>(null);
  const [filterAdded, setFilterAdded] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const userAddedList = useMemo(() => {
    const q = filterAdded.trim().toLowerCase();
    return species
      .filter((s) => Boolean(s.addedByUserId || s.createdAt || s.isDynamicallyLoaded))
      .filter((s) => {
        if (!q) return true;
        return (
          s.marathiName.toLowerCase().includes(q) ||
          s.scientificName.toLowerCase().includes(q) ||
          s.englishName.toLowerCase().includes(q) ||
          s.family.toLowerCase().includes(q) ||
          (s.localNames || []).some((n) => n.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        const ta = a.createdAt ? Date.parse(a.createdAt) : 0;
        const tb = b.createdAt ? Date.parse(b.createdAt) : 0;
        return tb - ta;
      });
  }, [species, filterAdded]);

  const findExistingSpecies = (inputStr: string, ignoreId?: string): GrassSpecies | null => {
    const clean = inputStr.trim().toLowerCase();
    if (clean.length < 3) return null;
    return (
      species.find((s) => {
        if (ignoreId && s.id === ignoreId) return false;
        if (s.scientificName.trim().toLowerCase() === clean) return true;
        if (s.marathiName.trim().toLowerCase() === clean) return true;
        if (s.englishName.trim().toLowerCase() === clean) return true;
        return (s.localNames || []).some((n) => n.trim().toLowerCase() === clean);
      }) || null
    );
  };

  const existingDuplicate = useMemo(() => findExistingSpecies(nameInput), [nameInput, species]);

  const getCategoryBadgeLabel = (sp: Pick<GrassSpecies, 'plantType'>) => {
    switch (sp.plantType) {
      case 'tree':
        return currentLang === 'mr' ? 'वनवृक्ष' : currentLang === 'hi' ? 'वनवृक्ष' : 'Forest Tree';
      case 'legume':
        return currentLang === 'mr' ? 'द्विदल शिंबी' : currentLang === 'hi' ? 'दलहनी' : 'Legume';
      case 'medicinal':
        return currentLang === 'mr' ? 'वनौषधी' : currentLang === 'hi' ? 'वनौषधि' : 'Medicinal';
      case 'climber_parasite':
        return currentLang === 'mr' ? 'रानवांदा व वेली' : currentLang === 'hi' ? 'वांदा व लताएँ' : 'Vanda & Creepers';
      case 'fungi_algae_lichen':
        return currentLang === 'mr' ? 'बुरशी, शैवाल व दगडफूल' : currentLang === 'hi' ? 'कवक, शैवाल व लाइकेन' : 'Fungi, Algae & Lichens';
      case 'weed':
        return currentLang === 'mr' ? 'तण' : currentLang === 'hi' ? 'खरपतवार' : 'Weed';
      default:
        return currentLang === 'mr' ? 'गवत' : currentLang === 'hi' ? 'घास' : 'Grass';
    }
  };

  const getSubCategoryLabel = (sp: GrassSpecies): string | null => {
    if (sp.plantType === 'tree' && sp.treeCategory) {
      const map: Record<string, string> = {
        fruiting: currentLang === 'mr' ? 'फळवृक्ष' : 'Fruiting Tree',
        timber: currentLang === 'mr' ? 'इमारती लाकूड' : 'Timber Tree',
        flowering_nectar: currentLang === 'mr' ? 'फुले व मधमाश्या' : 'Flowering & Nectar',
        medicinal_gum: currentLang === 'mr' ? 'औषधी व गोंड' : 'Medicinal & Gum',
        ficus_keystone: currentLang === 'mr' ? 'वड-पिंपळ आश्रय' : 'Ficus Keystone'
      };
      return map[sp.treeCategory] || null;
    }
    if (sp.plantType === 'weed' && sp.weedCategory) {
      const map: Record<string, string> = {
        invasive_forest: currentLang === 'mr' ? 'आक्रमक वन तण' : 'Invasive Forest Weed',
        kharif_crop: currentLang === 'mr' ? 'खरीप तण' : 'Kharif Weed',
        rabi_crop: currentLang === 'mr' ? 'रब्बी तण' : 'Rabi Weed',
        fallow_wasteland: currentLang === 'mr' ? 'पडीक जमीन तण' : 'Wasteland Weed',
        parasitic: currentLang === 'mr' ? 'परजीवी तण' : 'Parasitic Weed',
        aquatic: currentLang === 'mr' ? 'जलतण' : 'Aquatic Weed'
      };
      return map[sp.weedCategory] || null;
    }
    return null;
  };

  /**
   * STEP 1: Lookup & verify via GBIF + Wikipedia + Plantae/Fungi iNaturalist,
   * then present the editable Review Card BEFORE saving/publishing!
   */
  const handleLookupAndVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setAddedSpeciesResult(null);
    setExistingMatchOnSubmit(null);
    setDraftReview(null);

    const trimmedQuery = nameInput.trim();
    const trimmedLocalOverride = localNameOverride.trim();

    if (!trimmedQuery || trimmedQuery.length < 2) {
      setErrorMessage(
        currentLang === 'mr'
          ? 'कृपया प्रजातीचे नाव किंवा वनस्पतीशास्त्रीय नाव (Botanical Name) प्रविष्ट करा.'
          : currentLang === 'hi'
          ? 'कृपया प्रजाति का नाम या वानस्पतिक नाम दर्ज करें।'
          : 'Please enter a species name or botanical name.'
      );
      return;
    }

    if (existingDuplicate) {
      setExistingMatchOnSubmit(existingDuplicate);
      setErrorMessage(
        currentLang === 'mr'
          ? `ही प्रजाती (${existingDuplicate.marathiName} — ${existingDuplicate.scientificName}) आधीपासून मुख्य यादीत उपलब्ध आहे!`
          : `${existingDuplicate.marathiName} (${existingDuplicate.scientificName}) is already in the catalog.`
      );
      return;
    }

    const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;
    setIsLookingUp(true);
    setStatusMessage(
      isOnline
        ? currentLang === 'mr'
          ? `"${trimmedQuery}" साठी GBIF, विकिपीडिया आणि वनस्पती नोंदींवरून अचूक माहिती पडताळत आहे...`
          : currentLang === 'hi'
          ? `"${trimmedQuery}" के लिए GBIF, विकिपीडिया और वानस्पतिक स्रोतों से सही जानकारी जाँच रहा है...`
          : `Verifying "${trimmedQuery}" against GBIF, Wikipedia & botanical records...`
        : currentLang === 'mr'
        ? `ऑफलाईन मोडमध्ये "${trimmedQuery}" साठी पडताळणी फॉर्म तयार करत आहे...`
        : `Preparing offline verification form for "${trimmedQuery}"...`
    );

    try {
      const params: AddNewSpeciesParams = {
        query: trimmedQuery,
        localName: trimmedLocalOverride || undefined,
        preferredCategory,
        location: regionName.trim() || 'पेंच / नागपूर, विदर्भ',
        notes: notes.trim() || undefined
      };

      const result = await processNewSpeciesOnline(params);

      // Post-resolution duplicate check against canonical scientific name
      const resolvedDuplicate = species.find(
        (s) =>
          s.scientificName.trim().toLowerCase() ===
          result.species.scientificName.trim().toLowerCase()
      );
      if (resolvedDuplicate) {
        setExistingMatchOnSubmit(resolvedDuplicate);
        setStatusMessage(null);
        setErrorMessage(
          currentLang === 'mr'
            ? `"${trimmedQuery}" म्हणजेच ${resolvedDuplicate.marathiName} (${resolvedDuplicate.scientificName}) — ही प्रजाती आधीच ${getCategoryBadgeLabel(resolvedDuplicate)} यादीत उपलब्ध आहे.`
            : `"${trimmedQuery}" matches ${resolvedDuplicate.marathiName} (${resolvedDuplicate.scientificName}), which is already in the ${getCategoryBadgeLabel(resolvedDuplicate)} list.`
        );
        return;
      }

      setStatusMessage(null);
      setDraftReview({
        species: {
          ...result.species,
          customRegion: regionName.trim() || result.species.customRegion
        },
        galleryPhotos: result.galleryPhotos,
        verificationStatus: result.verificationStatus,
        verificationSources: result.verificationSources,
        verificationWarning: result.verificationWarning,
        isEditingExisting: false
      });
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          (currentLang === 'mr'
            ? 'प्रजातीची माहिती पडताळताना अडचण आली. कृपया नाव तपासून पुन्हा प्रयत्न करा.'
            : 'Could not verify species details. Please check the name and try again.')
      );
      setStatusMessage(null);
    } finally {
      setIsLookingUp(false);
    }
  };

  /**
   * STEP 2: Save & Publish AFTER user has reviewed/edited the verified fields!
   */
  const handleConfirmPublish = async () => {
    if (!draftReview) return;
    setErrorMessage(null);

    const sp = draftReview.species;
    const cleanMarathi = sp.marathiName.trim();
    const cleanSci = sp.scientificName.trim();
    if (!cleanMarathi && !cleanSci) {
      setErrorMessage(
        currentLang === 'mr'
          ? 'कृपया किमान स्थानिक नाव किंवा शास्त्रीय नाव भरा.'
          : 'Please enter at least a local name or scientific name.'
      );
      return;
    }

    if (!draftReview.isEditingExisting) {
      const dup = findExistingSpecies(cleanSci, sp.id);
      if (dup) {
        setExistingMatchOnSubmit(dup);
        setErrorMessage(
          currentLang === 'mr'
            ? `${dup.marathiName} (${dup.scientificName}) ही प्रजाती आधीच यादीत उपलब्ध आहे.`
            : `${dup.marathiName} (${dup.scientificName}) already exists in the catalog.`
        );
        return;
      }
    }

    setIsPublishing(true);
    setStatusMessage(
      currentLang === 'mr'
        ? 'पडताळलेली माहिती जतन करून सर्व वापरकर्त्यांसाठी प्रकाशित करत आहे...'
        : currentLang === 'hi'
        ? 'सत्यापित जानकारी सेव कर सभी उपयोगकर्ताओं के लिए प्रकाशित कर रहा है...'
        : 'Saving verified details & publishing...'
    );

    try {
      const finalSpecies: GrassSpecies = {
        ...sp,
        marathiName: cleanMarathi || cleanSci,
        scientificName: cleanSci || cleanMarathi,
        englishName: sp.englishName.trim() || cleanSci || cleanMarathi,
        family: sp.family.trim() || 'अप्रमाणित (Unverified Family)',
        habitat: sp.habitat.trim() || regionName.trim() || 'पेंच / नागपूर, विदर्भ',
        customRegion: sp.habitat.trim() || regionName.trim() || sp.customRegion,
        heightRange: sp.heightRange.trim(),
        floweringSeason: sp.floweringSeason.trim(),
        keyDiagnosticFeatures: sp.keyDiagnosticFeatures.trim(),
        isDynamicallyLoaded: true,
        isLocalMaharashtra: true,
        createdAt: sp.createdAt || new Date().toISOString()
      };

      // Persist verified photos into local IndexedDB only if user kept a photo
      const photosToPersist =
        finalSpecies.defaultPhotoUrl && finalSpecies.defaultPhotoUrl.startsWith('https://')
          ? draftReview.galleryPhotos.length > 0
            ? draftReview.galleryPhotos
            : [
                {
                  url: finalSpecies.defaultPhotoUrl,
                  thumbnailUrl: finalSpecies.defaultPhotoUrl,
                  attribution: finalSpecies.photoAttribution
                }
              ]
          : [];

      for (let i = 0; i < photosToPersist.length; i++) {
        const ph = photosToPersist[i];
        if (!ph?.url || !ph.url.startsWith('https://')) continue;
        await dbService
          .savePhoto({
            id: `verified_added_${finalSpecies.id}_${i}`,
            speciesId: finalSpecies.id,
            url: ph.url,
            thumbnailUrl: ph.thumbnailUrl || ph.url,
            attribution: ph.attribution ||
              finalSpecies.photoAttribution || {
                photographer: 'Botanical Archive',
                license: 'CC BY-NC',
                source: 'Verified Botanical Search'
              },
            isManualUpload: false,
            addedAt: Date.now() - i * 100
          })
          .catch(() => {});
      }

      const { speciesId, syncedToCloud } = await publishCommunitySpecies(finalSpecies, observerName);
      const publishedSpecies: GrassSpecies = {
        ...finalSpecies,
        id: speciesId
      };

      if (syncedToCloud) {
        void generateAndPublishSpeciesKoreAudio(publishedSpecies, ['mr', 'hi', 'en']).catch(() => {});
      }

      setAddedSpeciesResult(publishedSpecies);
      setDraftReview(null);
      const subLabel = getSubCategoryLabel(publishedSpecies);
      const catLabel = `${getCategoryBadgeLabel(publishedSpecies)}${subLabel ? ` • ${subLabel}` : ''}`;
      setStatusMessage(
        syncedToCloud
          ? currentLang === 'mr'
            ? `"${publishedSpecies.marathiName}" (${publishedSpecies.scientificName}) "${catLabel}" यादीत यशस्वीरित्या जतन व लाईव्ह झाली!`
            : currentLang === 'hi'
            ? `"${publishedSpecies.marathiName}" (${publishedSpecies.scientificName}) "${catLabel}" सूची में सफलतापूर्वक सेव और लाइव हुई!`
            : `Saved "${publishedSpecies.marathiName}" (${publishedSpecies.scientificName}) to ${catLabel} — live for all users!`
          : currentLang === 'mr'
          ? `"${publishedSpecies.marathiName}" (${publishedSpecies.scientificName}) "${catLabel}" यादीत ऑफलाईन जतन झाली — इंटरनेट येताच सिंक होईल!`
          : `Saved "${publishedSpecies.marathiName}" (${publishedSpecies.scientificName}) to ${catLabel} offline — will auto-sync once online!`
      );

      setNameInput('');
      setLocalNameOverride('');
      setPreferredCategory('auto');
      setNotes('');

      if (onNewSpeciesAdded) {
        onNewSpeciesAdded(publishedSpecies, syncedToCloud);
      }
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          (currentLang === 'mr'
            ? 'प्रजाती जतन करताना अडचण आली. कृपया पुन्हा प्रयत्न करा.'
            : 'Could not save species. Please try again.')
      );
      setStatusMessage(null);
    } finally {
      setIsPublishing(false);
    }
  };

  const updateDraftField = <K extends keyof GrassSpecies>(key: K, value: GrassSpecies[K]) => {
    setDraftReview((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        species: {
          ...prev.species,
          [key]: value
        }
      };
    });
  };

  const handleStartEditExisting = (sp: GrassSpecies) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setAddedSpeciesResult(null);
    setPendingDeleteId(null);
    setDraftReview({
      species: { ...sp },
      galleryPhotos: sp.defaultPhotoUrl
        ? [{ url: sp.defaultPhotoUrl, thumbnailUrl: sp.defaultPhotoUrl, attribution: sp.photoAttribution }]
        : [],
      verificationStatus: 'partial',
      verificationSources: ['Existing User Entry'],
      verificationWarning:
        currentLang === 'mr'
          ? 'या प्रजातीची माहिती दुरुस्त करून खालील "जतन करा" बटणावर क्लिक करा.'
          : 'Edit any incorrect field below and click Save to update this species.',
      isEditingExisting: true
    });
    scrollAppViewportTo(0, 'smooth');
  };

  const handleConfirmDelete = async (speciesId: string) => {
    await deleteCommunitySpeciesLocal(speciesId);
    setPendingDeleteId(null);
    if (addedSpeciesResult?.id === speciesId) setAddedSpeciesResult(null);
    if (draftReview?.species.id === speciesId) setDraftReview(null);
    if (onSpeciesDeleted) {
      onSpeciesDeleted(speciesId);
    }
  };

  const normalizedDraftPalatability: 'High' | 'Medium' | 'Low' | 'Unpalatable' =
    draftReview?.species.palatability === 'High' ||
    draftReview?.species.palatability === 'Medium' ||
    draftReview?.species.palatability === 'Low' ||
    draftReview?.species.palatability === 'Unpalatable'
      ? draftReview.species.palatability
      : 'Unpalatable';

  return (
    <div className="w-full max-w-4xl mx-auto pb-4 space-y-4 animate-in fade-in duration-150 min-w-0">
      {/* Header Modular Hero Tile */}
      <section className="glass-crystal-dark rounded-[26px] p-4 sm:p-5 text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-emerald-400/15 blur-3xl"
        />
        <div className="relative flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center shrink-0 shadow-[0_6px_18px_rgba(16,185,129,0.22)]">
            <PlusCircle className="w-6 h-6 text-emerald-300" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display-atlas text-lg sm:text-xl font-bold leading-tight tracking-tight text-white">
              {currentLang === 'mr'
                ? 'नवीन प्रजाती जोडा'
                : currentLang === 'hi'
                ? 'नई प्रजाति जोड़ें'
                : 'Add New Species'}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-1 leading-relaxed">
              {currentLang === 'mr'
                ? 'प्रजातीचे नाव किंवा शास्त्रीय नाव टाका — अ‍ॅप GBIF व विकिपीडियावरून खरी माहिती पडताळून दाखवेल. सेव्ह करण्यापूर्वी तुम्ही प्रत्येक तपशील तपासून बदलू शकता.'
                : currentLang === 'hi'
                ? 'प्रजाति या वानस्पतिक नाम लिखें — ऐप GBIF और विकिपीडिया से सटीक जानकारी सत्यापित करेगा। सेव करने से पहले आप हर विवरण जांचकर संपादित कर सकते हैं।'
                : 'Enter a species or botanical name — the app verifies real taxonomy via GBIF & Wikipedia (no guessed facts). Review and edit every field before saving.'}
            </p>
            <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 rounded-xl px-2.5 py-1">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>
                {currentLang === 'mr'
                  ? 'GBIF + विकिपीडिया पडताळणी • सेव्ह करण्यापूर्वी पूर्ण संपादन सुविधा'
                  : currentLang === 'hi'
                  ? 'GBIF + विकिपीडिया सत्यापन • सेव करने से पहले पूरा संपादन'
                  : 'GBIF + Wikipedia verified • Review & edit before publishing'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* STEP 2: Interactive Verification & Edit Card BEFORE Saving */}
      {draftReview && (
        <section className="glass-crystal-dark rounded-[26px] p-4 sm:p-5 space-y-4 text-white border border-emerald-400/35">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {draftReview.verificationStatus === 'verified' ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {currentLang === 'mr'
                      ? `प्रमाणित (${draftReview.verificationSources.join(' + ')})`
                      : `Verified (${draftReview.verificationSources.join(' + ')})`}
                  </span>
                </span>
              ) : draftReview.verificationStatus === 'partial' ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/45 text-amber-200 text-xs font-bold">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {draftReview.isEditingExisting
                      ? currentLang === 'mr'
                        ? 'नोंद संपादित करत आहे'
                        : 'Editing Saved Species'
                      : currentLang === 'mr'
                      ? `अंशतः पडताळणी (${draftReview.verificationSources.join(' + ')})`
                      : `Partial Match (${draftReview.verificationSources.join(' + ')})`}
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-500/20 border border-rose-400/45 text-rose-200 text-xs font-bold">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {currentLang === 'mr' ? 'अप्रमाणित — कृपया माहिती स्वतः तपासा' : 'Unverified — Please verify manually'}
                  </span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setDraftReview(null);
                setErrorMessage(null);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-semibold text-white/85 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>{currentLang === 'mr' ? 'रद्द करा' : 'Cancel'}</span>
            </button>
          </div>

          {draftReview.verificationWarning && (
            <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-100 text-xs leading-relaxed flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>{draftReview.verificationWarning}</span>
            </div>
          )}

          {/* Photo Preview + Remove Photo toggle so wrong photos are never forced */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.05] border border-white/12">
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-black/30 border border-white/15 shrink-0">
              <CachedImg
                src={draftReview.species.defaultPhotoUrl || undefined}
                fallbackSrcs={[
                  generateBotanicalSvg(
                    draftReview.species.inflorescenceLook || 'panicle_open',
                    draftReview.species.marathiName,
                    draftReview.species.scientificName
                  )
                ]}
                alt={draftReview.species.marathiName}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white">
                {draftReview.species.defaultPhotoUrl
                  ? currentLang === 'mr'
                    ? 'पडताळलेला वनस्पती फोटो'
                    : 'Verified Botanical Photo'
                  : currentLang === 'mr'
                  ? 'फोटो जोडलेला नाही (प्रजाती उघडल्यावर तुम्ही स्वतःचा फोटो जोडू शकता)'
                  : 'No photo attached (you can upload your own photo on the species page)'}
              </p>
              {draftReview.species.defaultPhotoUrl && (
                <p className="text-xs text-emerald-100/70 truncate mt-0.5">
                  {draftReview.species.photoAttribution?.source || 'Verified Botanical Source'}
                </p>
              )}
            </div>
            {draftReview.species.defaultPhotoUrl && (
              <button
                type="button"
                onClick={() => {
                  setDraftReview((prev) =>
                    prev
                      ? {
                          ...prev,
                          galleryPhotos: [],
                          species: { ...prev.species, defaultPhotoUrl: '' }
                        }
                      : prev
                  );
                }}
                className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-rose-100 text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <ImageOff className="w-3.5 h-3.5" />
                <span>{currentLang === 'mr' ? 'फोटो काढा' : 'Remove'}</span>
              </button>
            )}
          </div>

          {/* Editable Category Picker */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-emerald-100">
              {currentLang === 'mr' ? 'श्रेणी तपासा / निवडा *' : currentLang === 'hi' ? 'श्रेणी जाँचें / चुनें *' : 'Confirm Category *'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {EXPLICIT_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const active = draftReview.species.plantType === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => updateDraftField('plantType', cat.id)}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-500/25 border-emerald-400/65 text-emerald-200'
                        : 'bg-white/[0.05] border-white/12 text-emerald-100/75 hover:bg-white/[0.1]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {currentLang === 'mr' ? cat.labelMr : currentLang === 'hi' ? cat.labelHi : cat.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core Editable Identity Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-emerald-100/80 mb-1">
                {currentLang === 'mr' ? 'मराठी / स्थानिक नाव *' : 'Local / Marathi Name *'}
              </label>
              <input
                type="text"
                value={draftReview.species.marathiName}
                onChange={(e) => updateDraftField('marathiName', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.08] border border-white/18 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-100/80 mb-1">
                {currentLang === 'mr' ? 'शास्त्रीय नाव (Scientific Name) *' : 'Scientific Name *'}
              </label>
              <input
                type="text"
                value={draftReview.species.scientificName}
                onChange={(e) => updateDraftField('scientificName', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.08] border border-white/18 text-xs sm:text-sm italic text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-100/80 mb-1">
                {currentLang === 'mr' ? 'इंग्रजी नाव (English Name)' : 'English Name'}
              </label>
              <input
                type="text"
                value={draftReview.species.englishName}
                onChange={(e) => updateDraftField('englishName', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.08] border border-white/18 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-100/80 mb-1">
                {currentLang === 'mr' ? 'वनस्पती कुळ (Botanical Family)' : 'Botanical Family'}
              </label>
              <input
                type="text"
                value={draftReview.species.family}
                onChange={(e) => updateDraftField('family', e.target.value)}
                placeholder="e.g. Rutaceae, Fabaceae, Poaceae"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.08] border border-white/18 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-100/80 mb-1">
                {currentLang === 'mr' ? 'उंची (ऐच्छिक — माहित नसल्यास रिकामे ठेवा)' : 'Height (Optional — leave blank if unknown)'}
              </label>
              <input
                type="text"
                value={draftReview.species.heightRange}
                onChange={(e) => updateDraftField('heightRange', e.target.value)}
                placeholder={currentLang === 'mr' ? 'उदा. 8–12 m किंवा 40–80 cm' : 'e.g. 8–12 m or 40–80 cm'}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.08] border border-white/18 text-xs sm:text-sm text-white placeholder:text-emerald-100/40 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-100/80 mb-1">
                {currentLang === 'mr' ? 'फुलोरा / फळधारणा काळ (ऐच्छिक)' : 'Flowering / Fruiting Season (Optional)'}
              </label>
              <input
                type="text"
                value={draftReview.species.floweringSeason}
                onChange={(e) => updateDraftField('floweringSeason', e.target.value)}
                placeholder={currentLang === 'mr' ? 'उदा. मार्च–मे (Mar–May)' : 'e.g. Mar–May'}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.08] border border-white/18 text-xs sm:text-sm text-white placeholder:text-emerald-100/40 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-100/80 mb-1">
                {currentLang === 'mr' ? 'चारा उपयुक्तता (Palatability)' : 'Forage / Palatability'}
              </label>
              <select
                value={normalizedDraftPalatability}
                onChange={(e) => updateDraftField('palatability', e.target.value as Palatability)}
                className="w-full px-3 py-2 rounded-xl bg-[#0b291a] border border-white/18 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                {PALATABILITY_CHOICES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {currentLang === 'mr' ? p.labelMr : currentLang === 'hi' ? p.labelHi : p.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-100/80 mb-1">
                {currentLang === 'mr' ? 'आढळ / प्रदेश (Habitat / Region)' : 'Habitat / Region'}
              </label>
              <input
                type="text"
                value={draftReview.species.habitat}
                onChange={(e) => updateDraftField('habitat', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.08] border border-white/18 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-emerald-100/80 mb-1">
              {currentLang === 'mr' ? 'ओळख व मुख्य वैशिष्ट्ये (Verified Summary / Field Notes)' : 'Identification & Diagnostic Notes'}
            </label>
            <textarea
              rows={3}
              value={draftReview.species.keyDiagnosticFeatures}
              onChange={(e) => updateDraftField('keyDiagnosticFeatures', e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/[0.08] border border-white/18 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setDraftReview(null);
                setErrorMessage(null);
              }}
              className="min-h-[42px] px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-xs font-bold text-white cursor-pointer"
            >
              {currentLang === 'mr' ? 'मागे जा' : 'Back'}
            </button>

            <button
              type="button"
              disabled={isPublishing}
              onClick={handleConfirmPublish}
              className="min-h-[42px] px-5 py-2 rounded-2xl bg-[#10B981] hover:bg-[#059669] disabled:bg-white/15 disabled:text-white/40 text-[#042114] font-extrabold text-xs sm:text-sm shadow-[0_6px_22px_rgba(16,185,129,0.35)] flex items-center justify-center gap-2 cursor-pointer"
            >
              {isPublishing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{currentLang === 'mr' ? 'जतन करत आहे...' : 'Saving...'}</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>
                    {draftReview.isEditingExisting
                      ? currentLang === 'mr'
                        ? 'बदल जतन करा'
                        : 'Save Changes'
                      : currentLang === 'mr'
                      ? 'खात्री केली — यादीत जोडा'
                      : currentLang === 'hi'
                      ? 'पुष्टि की — सूची में जोड़ें'
                      : 'Confirm & Publish Species'}
                  </span>
                </>
              )}
            </button>
          </div>
        </section>
      )}

      {/* STEP 1: Add Species Lookup Form */}
      {!draftReview && (
        <form
          onSubmit={handleLookupAndVerify}
          className="glass-crystal-dark rounded-[26px] p-4 sm:p-5 space-y-4 text-white"
        >
          {/* Primary Single Field: Species Name OR Botanical Name */}
          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-bold text-emerald-100">
              {currentLang === 'mr'
                ? 'प्रजातीचे नाव किंवा वनस्पतीशास्त्रीय नाव (Species / Botanical Name) *'
                : currentLang === 'hi'
                ? 'प्रजाति का नाम या वानस्पतिक नाम (Species / Botanical Name) *'
                : 'Species Name or Botanical Name *'}
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-emerald-300/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  setErrorMessage(null);
                  setExistingMatchOnSubmit(null);
                }}
                placeholder={
                  currentLang === 'mr'
                    ? 'उदा. बेल / Aegle marmelos / अश्वगंधा / Andropogon pumilus'
                    : currentLang === 'hi'
                    ? 'उदा. बेल / Aegle marmelos / अश्वगंधा / Andropogon pumilus'
                    : 'e.g. Bael, Aegle marmelos, Ashwagandha, Andropogon pumilus'
                }
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white/[0.08] border border-white/18 text-sm sm:text-[15px] text-white placeholder:text-emerald-100/45 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400/60 transition-all"
              />
            </div>

            {/* Quick Example Hints */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-xs font-medium text-emerald-200/65">
                {currentLang === 'mr' ? 'उदाहरणे:' : currentLang === 'hi' ? 'उदाहरण:' : 'Try:'}
              </span>
              {QUICK_SUGGESTIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    setNameInput(item.value);
                    setErrorMessage(null);
                  }}
                  className="text-xs font-medium px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-emerald-500/20 border border-white/12 text-emerald-100/90 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Instant Duplicate Notice */}
            {existingDuplicate && (
              <div className="mt-2 p-3 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-100 text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="truncate font-semibold">
                    {existingDuplicate.marathiName} ({existingDuplicate.scientificName}){' '}
                    {currentLang === 'mr' ? 'आधीपासून यादीत आहे' : 'already exists'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectSpecies(existingDuplicate)}
                  className="px-3 py-1.5 rounded-xl bg-amber-400/25 hover:bg-amber-400/35 border border-amber-300/40 text-amber-50 font-bold text-xs shrink-0 cursor-pointer"
                >
                  {currentLang === 'mr' ? 'उघडा →' : 'Open →'}
                </button>
              </div>
            )}
          </div>

          {/* Category Selection Modular Grid */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-emerald-100/90">
              {currentLang === 'mr'
                ? 'श्रेणी (स्वयंचलित ठेवा किंवा अचूक श्रेणी निवडा)'
                : currentLang === 'hi'
                ? 'श्रेणी (स्वचालित रखें या सही श्रेणी चुनें)'
                : 'Category (Auto-Detect or pick exact category)'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORY_CHOICES.map((cat) => {
                const Icon = cat.icon;
                const active = preferredCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setPreferredCategory(cat.id)}
                    className={`min-h-[42px] px-2.5 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200 shadow-[0_4px_14px_rgba(16,185,129,0.22)]'
                        : 'bg-white/[0.05] border-white/12 text-emerald-100/75 hover:bg-white/[0.1] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate max-w-full">
                      {currentLang === 'mr' ? cat.labelMr : currentLang === 'hi' ? cat.labelHi : cat.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Fields Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-emerald-100/75 mb-1">
                {currentLang === 'mr'
                  ? 'स्थानिक नाव (ऐच्छिक)'
                  : currentLang === 'hi'
                  ? 'स्थानीय नाम (वैकल्पिक)'
                  : 'Local Name (Optional)'}
              </label>
              <input
                type="text"
                value={localNameOverride}
                onChange={(e) => setLocalNameOverride(e.target.value)}
                placeholder={
                  currentLang === 'mr' ? 'उदा. रानमोह / डोंगरगवत' : 'e.g. Regional name'
                }
                className="w-full px-3 py-2.5 rounded-xl bg-white/[0.06] border border-white/14 text-xs sm:text-sm text-white placeholder:text-emerald-100/40 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-100/75 mb-1">
                {currentLang === 'mr'
                  ? 'जिल्हा / वनपरिक्षेत्र (ऐच्छिक)'
                  : currentLang === 'hi'
                  ? 'जिला / वन क्षेत्र (वैकल्पिक)'
                  : 'Region / Beat (Optional)'}
              </label>
              <input
                type="text"
                value={regionName}
                onChange={(e) => setRegionName(e.target.value)}
                placeholder="पेंच, नागपूर, विदर्भ"
                className="w-full px-3 py-2.5 rounded-xl bg-white/[0.06] border border-white/14 text-xs sm:text-sm text-white placeholder:text-emerald-100/40 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-100/75 mb-1">
                {currentLang === 'mr'
                  ? 'विशेष नोंद (ऐच्छिक)'
                  : currentLang === 'hi'
                  ? 'विशेष टिप्पणी (वैकल्पिक)'
                  : 'Field Notes (Optional)'}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  currentLang === 'mr' ? 'उदा. उत्तम चारा / औषधी' : 'e.g. Fodder / Medicinal'
                }
                className="w-full px-3 py-2.5 rounded-xl bg-white/[0.06] border border-white/14 text-xs sm:text-sm text-white placeholder:text-emerald-100/40 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
          </div>

          {/* Primary Action Button */}
          <div className="pt-1 flex justify-end">
            <button
              type="submit"
              disabled={isLookingUp || Boolean(existingDuplicate)}
              className="w-full sm:w-auto min-h-[48px] px-6 py-2.5 rounded-full bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-45 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              {isLookingUp ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    {currentLang === 'mr'
                      ? 'माहिती पडताळत आहे...'
                      : currentLang === 'hi'
                      ? 'जानकारी सत्यापित कर रहा है...'
                      : 'Verifying Details...'}
                  </span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {currentLang === 'mr'
                      ? 'माहिती शोधा व पडताळणी करा'
                      : currentLang === 'hi'
                      ? 'जानकारी खोजें व सत्यापित करें'
                      : 'Lookup & Verify Before Adding'}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Error Banner */}
      {errorMessage && (
        <div className="p-3 rounded-2xl bg-rose-500/18 border border-rose-400/40 text-rose-100 text-xs font-semibold flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          {existingMatchOnSubmit && (
            <button
              type="button"
              onClick={() => onSelectSpecies(existingMatchOnSubmit)}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              {currentLang === 'mr' ? 'माहिती पहा →' : 'View Profile →'}
            </button>
          )}
        </div>
      )}

      {/* Loading / Success Status Banner */}
      {statusMessage && !errorMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/18 border border-emerald-400/40 text-emerald-50 text-xs font-semibold flex items-center gap-2.5">
          {isLookingUp || isPublishing ? (
            <Loader2 className="w-4 h-4 text-emerald-300 animate-spin shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          )}
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Newly Added Species Result Card */}
      {addedSpeciesResult && !draftReview && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-950/60 border border-emerald-400/45 space-y-3 text-white">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-black/30 border border-white/15 shrink-0">
              <CachedImg
                src={addedSpeciesResult.defaultPhotoUrl || undefined}
                fallbackSrcs={[
                  generateBotanicalSvg(
                    addedSpeciesResult.inflorescenceLook || 'panicle_open',
                    addedSpeciesResult.marathiName,
                    addedSpeciesResult.scientificName
                  )
                ]}
                alt={addedSpeciesResult.marathiName}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-bold text-sm sm:text-base text-white truncate">
                  {addedSpeciesResult.marathiName}
                </h3>
                <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-emerald-500/25 text-emerald-200 border border-emerald-400/40">
                  {getCategoryBadgeLabel(addedSpeciesResult)}
                </span>
                {getSubCategoryLabel(addedSpeciesResult) && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-white/10 text-emerald-100 border border-white/15">
                    {getSubCategoryLabel(addedSpeciesResult)}
                  </span>
                )}
              </div>
              <p className="text-xs italic text-emerald-200/85 truncate mt-0.5">
                {addedSpeciesResult.scientificName} • {addedSpeciesResult.family}
              </p>
              <p className="text-xs text-emerald-100/70 line-clamp-2 mt-1">
                {addedSpeciesResult.keyDiagnosticFeatures}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onSelectSpecies(addedSpeciesResult)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#052315] font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                {currentLang === 'mr'
                  ? 'संपूर्ण माहिती पहा'
                  : currentLang === 'hi'
                  ? 'पूरी जानकारी देखें'
                  : 'View Full Details'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {onOpenInCategoryList && (
              <button
                type="button"
                onClick={() => onOpenInCategoryList(addedSpeciesResult)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/18 border border-white/20 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <ListChecks className="w-3.5 h-3.5 text-emerald-300" />
                <span>
                  {currentLang === 'mr'
                    ? `${getCategoryBadgeLabel(addedSpeciesResult)} यादीत पहा`
                    : currentLang === 'hi'
                    ? `${getCategoryBadgeLabel(addedSpeciesResult)} सूची में देखें`
                    : `Open in ${getCategoryBadgeLabel(addedSpeciesResult)} List`}
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Added Species Modular Directory (with Compact Circular Edit & Delete Icon Buttons) */}
      <section className="field-card rounded-[24px] p-4 sm:p-5 space-y-3.5 text-[var(--text-primary)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)] flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[var(--brand-primary)]" />
            <span>
              {currentLang === 'mr'
                ? `जोडलेल्या नवीन प्रजाती (${toMarathiNumerals(userAddedList.length)})`
                : currentLang === 'hi'
                ? `जोड़ी गई नई प्रजातियाँ (${toMarathiNumerals(userAddedList.length)})`
                : `Added Species (${userAddedList.length})`}
            </span>
          </h3>

          {userAddedList.length > 0 && (
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="text"
                value={filterAdded}
                onChange={(e) => setFilterAdded(e.target.value)}
                placeholder={
                  currentLang === 'mr' ? 'जोडलेली प्रजाती शोधा...' : 'Filter added species...'
                }
                className="w-full pl-8 pr-3 py-1.5 rounded-full bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
              />
            </div>
          )}
        </div>

        {userAddedList.length === 0 ? (
          <div className="rounded-2xl bg-[var(--bg-surface-muted)]/60 border border-[var(--border-subtle)] p-5 text-center text-xs text-[var(--text-secondary)]">
            {currentLang === 'mr'
              ? 'अजून कोणतीही नवीन प्रजाती जोडलेली नाही. वर कोणतेही प्रजातीचे नाव किंवा शास्त्रीय नाव टाकून पहिली प्रजाती जोडा!'
              : currentLang === 'hi'
              ? 'अभी तक कोई नई प्रजाति नहीं जोड़ी गई है। ऊपर किसी भी पौधे का नाम लिखकर शुरुआत करें!'
              : 'No custom species added yet. Enter any species name or botanical name above to add one!'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {userAddedList.map((sp) => {
              const cached = cachedPhotos.find((p) => p.speciesId === sp.id);
              const svgFallback = generateBotanicalSvg(
                sp.inflorescenceLook || 'panicle_open',
                sp.marathiName,
                sp.scientificName
              );
              const primaryThumb = cached?.thumbnailUrl || cached?.url || sp.defaultPhotoUrl;
              const subCat = getSubCategoryLabel(sp);
              const confirmingDelete = pendingDeleteId === sp.id;

              return (
                <div
                  key={sp.id}
                  className="p-3 rounded-2xl bg-[var(--bg-surface-muted)]/45 hover:bg-[var(--bg-surface-muted)]/85 border border-[var(--border-subtle)] hover:border-[var(--brand-primary)]/40 flex items-center justify-between gap-2.5 transition-all"
                >
                  <button
                    type="button"
                    onClick={() => onSelectSpecies(sp)}
                    className="text-left flex items-center gap-3 cursor-pointer min-w-0 flex-1"
                  >
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-[var(--bg-surface-muted)] shrink-0 border border-[var(--border-subtle)]">
                      <CachedImg
                        src={primaryThumb || svgFallback}
                        fallbackSrcs={[sp.defaultPhotoUrl, svgFallback].filter(Boolean)}
                        alt={sp.marathiName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-extrabold text-xs sm:text-sm text-[var(--text-primary)] truncate">
                          {getLocalizedSpeciesName(sp, currentLang)}
                        </span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
                          {getCategoryBadgeLabel(sp)}
                        </span>
                      </div>
                      <p className="text-xs italic text-[var(--brand-primary)] truncate mt-0.5">
                        {sp.scientificName}
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">
                        {sp.family}
                        {subCat ? ` • ${subCat}` : ''}
                      </p>
                    </div>
                  </button>

                  {/* Compact Circular Edit & Delete Icon Buttons */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {confirmingDelete ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleConfirmDelete(sp.id)}
                          className="px-2.5 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold cursor-pointer"
                        >
                          {currentLang === 'mr' ? 'नक्की' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(null)}
                          aria-label={currentLang === 'mr' ? 'रद्द करा' : 'Cancel'}
                          className="w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStartEditExisting(sp)}
                          title={currentLang === 'mr' ? 'दुरुस्त करा' : 'Edit'}
                          aria-label={currentLang === 'mr' ? 'दुरुस्त करा' : 'Edit'}
                          className="w-9 h-9 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--brand-primary)] text-[var(--text-primary)] hover:text-white border border-[var(--border-subtle)] shadow-xs flex items-center justify-center transition-all active:scale-90 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(sp.id)}
                          title={currentLang === 'mr' ? 'काढा' : 'Remove'}
                          aria-label={currentLang === 'mr' ? 'काढा' : 'Remove'}
                          className="w-9 h-9 rounded-full bg-[var(--bg-surface)] hover:bg-rose-600 text-rose-600 dark:text-rose-400 hover:text-white border border-rose-500/25 shadow-xs flex items-center justify-center transition-all active:scale-90 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
