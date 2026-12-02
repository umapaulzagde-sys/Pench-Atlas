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
  Wand2
} from 'lucide-react';
import { GrassSpecies, GrassPhoto, Language } from '../types';
import { PlantTypeFilterType } from './SpeciesList';
import {
  processNewSpeciesOnline,
  publishCommunitySpecies,
  AddNewSpeciesParams
} from '../services/communitySpecies';
import { generateAndPublishSpeciesKoreAudio } from '../services/communitySpeciesAudio';
import { dbService } from '../services/db';
import { CachedImg } from './CachedImg';
import { generateBotanicalSvg } from '../utils/grassVisuals';
import { toMarathiNumerals } from '../utils/translationEngine';

interface AddSpeciesViewProps {
  species: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  observerName?: string;
  onSelectSpecies: (sp: GrassSpecies) => void;
  onOpenInCategoryList?: (sp: GrassSpecies) => void;
  onNewSpeciesAdded?: (sp: GrassSpecies, syncedOnline?: boolean) => void;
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

const QUICK_SUGGESTIONS = [
  { label: 'Bael / Aegle marmelos', value: 'Aegle marmelos' },
  { label: 'Andropogon pumilus', value: 'Andropogon pumilus' },
  { label: 'अशोक (Saraca asoca)', value: 'Saraca asoca' },
  { label: 'पारिजातक / Parijat', value: 'Nyctanthes arbor-tristis' }
];

export const AddSpeciesView: React.FC<AddSpeciesViewProps> = ({
  species,
  cachedPhotos,
  currentLang,
  observerName,
  onSelectSpecies,
  onOpenInCategoryList,
  onNewSpeciesAdded
}) => {
  const [nameInput, setNameInput] = useState('');
  const [localNameOverride, setLocalNameOverride] = useState('');
  const [preferredCategory, setPreferredCategory] = useState<CategoryChoice>('auto');
  const [regionName, setRegionName] = useState('पेंच / नागपूर, विदर्भ');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [addedSpeciesResult, setAddedSpeciesResult] = useState<GrassSpecies | null>(null);
  const [existingMatchOnSubmit, setExistingMatchOnSubmit] = useState<GrassSpecies | null>(null);
  const [filterAdded, setFilterAdded] = useState('');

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

  const findExistingSpecies = (inputStr: string): GrassSpecies | null => {
    const clean = inputStr.trim().toLowerCase();
    if (clean.length < 3) return null;
    return (
      species.find((s) => {
        if (s.scientificName.trim().toLowerCase() === clean) return true;
        if (s.marathiName.trim().toLowerCase() === clean) return true;
        if (s.englishName.trim().toLowerCase() === clean) return true;
        return (s.localNames || []).some((n) => n.trim().toLowerCase() === clean);
      }) || null
    );
  };

  const existingDuplicate = useMemo(() => findExistingSpecies(nameInput), [nameInput, species]);

  const getCategoryBadgeLabel = (sp: GrassSpecies) => {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setAddedSpeciesResult(null);
    setExistingMatchOnSubmit(null);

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
    setIsSubmitting(true);
    setStatusMessage(
      isOnline
        ? currentLang === 'mr'
          ? `"${trimmedQuery}" साठी शास्त्रीय नाव, श्रेणी, गुणधर्म आणि छायाचित्रे भरून सर्व वापरकर्त्यांसाठी सेव्ह करत आहे...`
          : currentLang === 'hi'
          ? `"${trimmedQuery}" के लिए वानस्पतिक जानकारी, श्रेणी और फ़ोटो भरकर सभी उपयोगकर्ताओं के लिए सेव कर रहा है...`
          : `Auto-filling taxonomy, category & photos for "${trimmedQuery}" and publishing for all users...`
        : currentLang === 'mr'
        ? `ऑफलाईन मोडमध्ये "${trimmedQuery}" जतन करत आहे — इंटरनेट येताच सर्व वापरकर्त्यांना दिसेल...`
        : currentLang === 'hi'
        ? `ऑफ़लाइन मोड में "${trimmedQuery}" सेव कर रहा है — इंटरनेट आते ही सभी उपयोगकर्ताओं को दिखेगा...`
        : `Saving "${trimmedQuery}" offline — it will auto-publish to all users once online...`
    );

    try {
      const params: AddNewSpeciesParams = {
        query: trimmedQuery,
        localName: trimmedLocalOverride || undefined,
        preferredCategory,
        location: regionName.trim() || 'पेंच / नागपूर, विदर्भ',
        notes: notes.trim() || undefined
      };

      const { species: extractedSpecies, galleryPhotos } = await processNewSpeciesOnline(params);

      // Post-resolution duplicate check against canonical scientific name
      const resolvedDuplicate = species.find(
        (s) =>
          s.scientificName.trim().toLowerCase() ===
          extractedSpecies.scientificName.trim().toLowerCase()
      );
      if (resolvedDuplicate) {
        setExistingMatchOnSubmit(resolvedDuplicate);
        setStatusMessage(null);
        setErrorMessage(
          currentLang === 'mr'
            ? `"${trimmedQuery}" म्हणजेच ${resolvedDuplicate.marathiName} (${resolvedDuplicate.scientificName}) — ही प्रजाती आधीच ${getCategoryBadgeLabel(resolvedDuplicate)} यादीत उपलब्ध आहे.`
            : `"${trimmedQuery}" matches ${resolvedDuplicate.marathiName} (${resolvedDuplicate.scientificName}), which is already in the ${getCategoryBadgeLabel(resolvedDuplicate)} list.`
        );
        setIsSubmitting(false);
        return;
      }

      const finalSpecies: GrassSpecies = {
        ...extractedSpecies,
        customRegion: regionName.trim() || extractedSpecies.customRegion,
        isDynamicallyLoaded: true,
        isLocalMaharashtra: true,
        createdAt: extractedSpecies.createdAt || new Date().toISOString()
      };

      // Persist primary + gallery photos into local IndexedDB so tiles & slideshow work instantly
      const photosToPersist =
        galleryPhotos.length > 0
          ? galleryPhotos
          : finalSpecies.defaultPhotoUrl && finalSpecies.defaultPhotoUrl.startsWith('https://')
          ? [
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

      // Save locally + publish globally to Cloud Firestore so ALL users see it in this category
      const { speciesId, syncedToCloud } = await publishCommunitySpecies(finalSpecies, observerName);
      const publishedSpecies: GrassSpecies = {
        ...finalSpecies,
        id: speciesId
      };

      // Non-blocking background Kore voice generation & cloud publish (Web Preview only; zero-op in APK)
      if (syncedToCloud) {
        void generateAndPublishSpeciesKoreAudio(publishedSpecies, ['mr', 'hi', 'en']).catch(() => {});
      }

      setAddedSpeciesResult(publishedSpecies);
      const subLabel = getSubCategoryLabel(publishedSpecies);
      const catLabel = `${getCategoryBadgeLabel(publishedSpecies)}${subLabel ? ` • ${subLabel}` : ''}`;
      setStatusMessage(
        syncedToCloud
          ? currentLang === 'mr'
            ? `"${publishedSpecies.marathiName}" (${publishedSpecies.scientificName}) "${catLabel}" यादीत यशस्वीरित्या जोडली व सर्व वापरकर्त्यांसाठी लाईव्ह झाली!`
            : currentLang === 'hi'
            ? `"${publishedSpecies.marathiName}" (${publishedSpecies.scientificName}) "${catLabel}" सूची में जोड़ दी गई और सभी उपयोगकर्ताओं के लिए लाइव हो गई!`
            : `Added "${publishedSpecies.marathiName}" (${publishedSpecies.scientificName}) to ${catLabel} — now visible to all users!`
          : currentLang === 'mr'
          ? `"${publishedSpecies.marathiName}" (${publishedSpecies.scientificName}) "${catLabel}" यादीत ऑफलाईन जतन झाली — इंटरनेट येताच सर्व वापरकर्त्यांना दिसेल!`
          : currentLang === 'hi'
          ? `"${publishedSpecies.marathiName}" (${publishedSpecies.scientificName}) "${catLabel}" सूची में ऑफ़लाइन सेव हुई — इंटरनेट आते ही सभी को दिखेगी!`
          : `Saved "${publishedSpecies.marathiName}" (${publishedSpecies.scientificName}) to ${catLabel} offline — will auto-sync for all users once online!`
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
            ? 'प्रजातीची माहिती भरताना अडचण आली. कृपया नाव तपासून पुन्हा प्रयत्न करा.'
            : 'Could not auto-fill species details. Please check the name and try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-24 space-y-4 animate-in fade-in duration-150">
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
                ? 'फक्त प्रजातीचे स्थानिक नाव किंवा शास्त्रीय नाव (Botanical Name) टाका — अ‍ॅप आपोआप संपूर्ण माहिती, योग्य श्रेणी आणि फोटो भरून यादीत जोडेल.'
                : currentLang === 'hi'
                ? 'बस प्रजाति का नाम या वानस्पतिक नाम लिखें — ऐप अपने आप पूरी जानकारी, सही श्रेणी और फोटो भरकर सूची में जोड़ देगा।'
                : 'Enter any species name or botanical name — the app automatically fills all botanical details, assigns the right category & photos, and adds it directly to the list.'}
            </p>
            <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 rounded-xl px-2.5 py-1">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                {currentLang === 'mr'
                  ? 'लॉगिन आवश्यक नाही • कोणत्याही श्रेणीत जोडलेली प्रजाती सर्व वापरकर्त्यांना दिसेल'
                  : currentLang === 'hi'
                  ? 'लॉगिन आवश्यक नहीं • किसी भी श्रेणी में जोड़ी गई प्रजाति सभी उपयोगकर्ताओं को दिखेगी'
                  : 'No login required • Shared live with all users in every category'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Add Species Modular Glass Form */}
      <form
        onSubmit={handleSubmit}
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

        {/* Category Selection Modular Grid (Defaults to Auto-Detect) */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-emerald-100/90">
            {currentLang === 'mr'
              ? 'श्रेणी (स्वयंचलित ठेवा किंवा निवड करा)'
              : currentLang === 'hi'
              ? 'श्रेणी (स्वचालित रखें या चुनें)'
              : 'Category (Auto-Detect recommended)'}
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {CATEGORY_CHOICES.map((cat) => {
              const Icon = cat.icon;
              const active = preferredCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setPreferredCategory(cat.id)}
                  className={`min-h-[42px] px-2 py-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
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

        {/* Optional Fields Row (Local Name Override, Region, Field Notes) */}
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
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 text-emerald-300 animate-spin shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            )}
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Newly Added Species Result Card */}
        {addedSpeciesResult && (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-950/60 border border-emerald-400/45 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-black/30 border border-white/15 shrink-0">
                <CachedImg
                  src={addedSpeciesResult.defaultPhotoUrl || undefined}
                  fallbackSrcs={[
                    generateBotanicalSvg(
                      addedSpeciesResult.inflorescenceLook,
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

        {/* Primary Action Button */}
        <div className="pt-1 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || Boolean(existingDuplicate)}
            className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#10B981] hover:bg-[#059669] disabled:bg-white/15 disabled:text-white/40 text-[#042114] font-extrabold text-sm shadow-[0_6px_22px_rgba(16,185,129,0.35)] flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  {currentLang === 'mr'
                    ? 'माहिती भरून यादीत जोडत आहे...'
                    : currentLang === 'hi'
                    ? 'जानकारी भरकर जोड़ रहा है...'
                    : 'Auto-Filling & Adding...'}
                </span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>
                  {currentLang === 'mr'
                    ? 'संपूर्ण माहिती भरा व यादीत जोडा'
                    : currentLang === 'hi'
                    ? 'पूरी जानकारी भरें और सूची में जोड़ें'
                    : 'Auto-Fill Details & Add to List'}
                </span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Added Species Modular Directory */}
      <section className="glass-crystal-dark rounded-[26px] p-4 sm:p-5 space-y-3 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-300" />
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
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-200/60" />
              <input
                type="text"
                value={filterAdded}
                onChange={(e) => setFilterAdded(e.target.value)}
                placeholder={
                  currentLang === 'mr' ? 'जोडलेली प्रजाती शोधा...' : 'Filter added species...'
                }
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/[0.07] border border-white/15 text-xs text-white placeholder:text-emerald-100/45 focus:outline-none focus:ring-1 focus:ring-emerald-400"
              />
            </div>
          )}
        </div>

        {userAddedList.length === 0 ? (
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 text-center text-xs text-emerald-100/70">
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
                sp.inflorescenceLook,
                sp.marathiName,
                sp.scientificName
              );
              const primaryThumb = cached?.thumbnailUrl || cached?.url || sp.defaultPhotoUrl;
              const subCat = getSubCategoryLabel(sp);

              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => onSelectSpecies(sp)}
                  className="text-left p-2.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 hover:border-emerald-400/45 flex items-center gap-3 cursor-pointer transition-all"
                >
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-black/30 shrink-0 border border-white/12">
                    <CachedImg
                      src={primaryThumb || svgFallback}
                      fallbackSrcs={[sp.defaultPhotoUrl, svgFallback].filter(Boolean)}
                      alt={sp.marathiName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-xs sm:text-sm text-white truncate">
                        {sp.marathiName}
                      </span>
                      <span className="text-xs font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/35 text-emerald-200">
                        {getCategoryBadgeLabel(sp)}
                      </span>
                    </div>
                    <p className="text-xs italic text-emerald-200/80 truncate mt-0.5">
                      {sp.scientificName}
                    </p>
                    <p className="text-xs text-emerald-100/60 truncate mt-0.5">
                      {sp.family}
                      {subCat ? ` • ${subCat}` : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
