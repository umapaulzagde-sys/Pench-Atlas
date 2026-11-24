import React, { useState, useMemo } from 'react';
import {
  PlusCircle,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  BookOpen,
  Globe,
  ShieldCheck,
  Search
} from 'lucide-react';
import { GrassSpecies, GrassPhoto, Language } from '../types';
import {
  processNewSpeciesOnline,
  publishCommunitySpecies,
  AddNewSpeciesParams
} from '../services/communitySpecies';
import { dbService } from '../services/db';
import { auth } from '../services/firebase';
import { CachedImg } from './CachedImg';
import { generateBotanicalSvg } from '../utils/grassVisuals';

interface AddSpeciesViewProps {
  species: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  onSelectSpecies: (sp: GrassSpecies) => void;
  onNewSpeciesAdded?: (sp: GrassSpecies, syncedOnline?: boolean) => void;
}

export const AddSpeciesView: React.FC<AddSpeciesViewProps> = ({
  species,
  cachedPhotos,
  currentLang,
  onSelectSpecies,
  onNewSpeciesAdded
}) => {
  const [scientificName, setScientificName] = useState('');
  const [localName, setLocalName] = useState('');
  const [regionName, setRegionName] = useState('विदर्भ / नागपूर');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [addedSpeciesResult, setAddedSpeciesResult] = useState<GrassSpecies | null>(null);
  const [filterCommunity, setFilterCommunity] = useState('');

  const communityAddedList = useMemo(() => {
    const q = filterCommunity.trim().toLowerCase();
    return species
      .filter((s) => Boolean(s.addedByUserId || s.createdAt || s.isDynamicallyLoaded))
      .filter((s) => {
        if (!q) return true;
        return (
          s.marathiName.toLowerCase().includes(q) ||
          s.scientificName.toLowerCase().includes(q) ||
          s.englishName.toLowerCase().includes(q) ||
          (s.localNames || []).some((n) => n.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        const ta = a.createdAt ? Date.parse(a.createdAt) : 0;
        const tb = b.createdAt ? Date.parse(b.createdAt) : 0;
        return tb - ta;
      });
  }, [species, filterCommunity]);

  const existingDuplicate = useMemo(() => {
    const cleanSci = scientificName.trim().toLowerCase();
    if (cleanSci.length < 4) return null;
    return (
      species.find((s) => s.scientificName.trim().toLowerCase() === cleanSci) || null
    );
  }, [scientificName, species]);

  const getCategoryBadgeLabel = (sp: GrassSpecies) => {
    switch (sp.plantType) {
      case 'tree':
        return currentLang === 'mr' ? 'वनवृक्ष' : 'Forest Tree';
      case 'legume':
        return currentLang === 'mr' ? 'द्विदल शिंबी' : 'Legume';
      case 'medicinal':
        return currentLang === 'mr' ? 'वनौषधी' : 'Medicinal';
      case 'weed':
        return currentLang === 'mr' ? 'आक्रमक तण' : 'Invasive Weed';
      default:
        return currentLang === 'mr' ? 'गवत' : 'Grass';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setAddedSpeciesResult(null);

    const trimmedBotanical = scientificName.trim();
    const trimmedLocal = localName.trim();

    if (!trimmedBotanical || trimmedBotanical.split(/\s+/).length < 2) {
      setErrorMessage(
        currentLang === 'mr'
          ? 'कृपया पूर्ण वनस्पतीशास्त्रीय नाव (Genus species) प्रविष्ट करा — उदा. Haldina cordifolia किंवा Andropogon pumilus.'
          : 'Please enter a valid two-word Botanical Name (Genus species), e.g., Haldina cordifolia.'
      );
      return;
    }

    if (!trimmedLocal) {
      setErrorMessage(
        currentLang === 'mr'
          ? 'कृपया तुमच्या भागातील स्थानिक नाव प्रविष्ट करा (हे मुख्य यादीत दिसेल).'
          : 'Please enter the local name used in your region (this will display on the main list).'
      );
      return;
    }

    if (existingDuplicate) {
      setErrorMessage(
        currentLang === 'mr'
          ? `ही प्रजाती (${existingDuplicate.scientificName} — ${existingDuplicate.marathiName}) आधीपासून अ‍ॅपमध्ये उपलब्ध आहे!`
          : `${existingDuplicate.scientificName} (${existingDuplicate.marathiName}) already exists in the catalog.`
      );
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrorMessage(
        currentLang === 'mr'
          ? 'नवीन प्रजातीचे अचूक वर्गीकरण, शास्त्रीय माहिती व सत्यापित छायाचित्रे जोडण्यासाठी कृपया इंटरनेट चालू करा.'
          : 'Please go online so the AI & botanical archives can classify this species and fetch verified photos.'
      );
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(
      currentLang === 'mr'
        ? 'AI वनस्पतिशास्त्र व जागतिक डेटाबेसद्वारे प्रजातीची श्रेणी, गुणधर्म आणि अचूक छायाचित्रे शोधत आहे...'
        : 'Researching botanical classification, traits & strictly verified photographs...'
    );

    try {
      const params: AddNewSpeciesParams = {
        scientificName: trimmedBotanical,
        localName: trimmedLocal,
        location: regionName.trim() || 'विदर्भ / महाराष्ट्र',
        notes: notes.trim()
      };

      const extractedSpecies = await processNewSpeciesOnline(params);
      const uniqueLocalNames = Array.from(
        new Set(
          [
            trimmedLocal,
            ...(extractedSpecies.localNames || []),
            extractedSpecies.englishName
          ].filter(Boolean)
        )
      );

      const finalSpecies: GrassSpecies = {
        ...extractedSpecies,
        marathiName: trimmedLocal,
        localNames: uniqueLocalNames,
        customRegion: regionName.trim() || undefined,
        isDynamicallyLoaded: true,
        isLocalMaharashtra: true,
        createdAt: new Date().toISOString()
      };

      // Persist verified photo record (never unverified!) if server returned a valid photo
      if (
        finalSpecies.defaultPhotoUrl &&
        finalSpecies.defaultPhotoUrl.startsWith('https://')
      ) {
        await dbService
          .savePhoto({
            id: `verified_added_${finalSpecies.id}`,
            speciesId: finalSpecies.id,
            url: finalSpecies.defaultPhotoUrl,
            thumbnailUrl: finalSpecies.defaultPhotoUrl,
            attribution: finalSpecies.photoAttribution || {
              photographer: 'Botanical Archive',
              license: 'CC BY-NC',
              source: 'Verified Deep Search'
            },
            isManualUpload: false,
            addedAt: Date.now()
          })
          .catch(() => {});
      }

      // Save locally to IndexedDB immediately
      await dbService.saveDynamicSpecies(finalSpecies);

      let syncedOnline = false;
      if (auth.currentUser) {
        try {
          await publishCommunitySpecies(finalSpecies);
          syncedOnline = true;
        } catch (syncErr) {
          console.warn('Firestore community_species publish warning:', syncErr);
        }
      }

      setAddedSpeciesResult(finalSpecies);
      setStatusMessage(
        syncedOnline
          ? currentLang === 'mr'
            ? `"${finalSpecies.marathiName}" (${finalSpecies.scientificName}) अचूक श्रेणीत (${getCategoryBadgeLabel(finalSpecies)}) यशस्वीरित्या जोडली व सर्व वापरकर्त्यांसाठी सिंक केली!`
            : `Added "${finalSpecies.marathiName}" to ${getCategoryBadgeLabel(finalSpecies)} and synced to global catalog!`
          : currentLang === 'mr'
          ? `"${finalSpecies.marathiName}" (${finalSpecies.scientificName}) ${getCategoryBadgeLabel(finalSpecies)} या विभागात तुमच्या मुख्य यादीत जोडली गेली आहे!`
          : `Added "${finalSpecies.marathiName}" to ${getCategoryBadgeLabel(finalSpecies)} locally!`
      );

      setScientificName('');
      setLocalName('');
      setNotes('');

      if (onNewSpeciesAdded) {
        onNewSpeciesAdded(finalSpecies, syncedOnline);
      }
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          (currentLang === 'mr'
            ? 'प्रजाती शोधताना अडचण आली. कृपया योग्य शास्त्रीय नाव तपासून पुन्हा प्रयत्न करा.'
            : 'Failed to research and add species. Please check the botanical name and try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-24 space-y-5 animate-in fade-in duration-150">
      {/* Header Hero Card */}
      <div className="glass-forest-hero text-white rounded-[28px] p-5 sm:p-6 space-y-2">
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-md flex items-center justify-center shrink-0">
            <PlusCircle className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold leading-tight tracking-tight">
              {currentLang === 'mr'
                ? 'नवीन वनस्पती प्रजाती स्वयंचलित जोडा'
                : currentLang === 'hi'
                ? 'नई वनस्पति प्रजाति स्वतः जोड़ें'
                : 'Auto-Research & Add New Species'}
            </h2>
            <p className="text-xs text-emerald-100/90 mt-0.5">
              {currentLang === 'mr'
                ? 'शास्त्रीय नाव (Botanical Name) व स्थानिक नाव द्या — AI आपोआप योग्य श्रेणी ठरवून सत्यापित माहिती व फोटो जोडेल (मोबाईल फोटो अपलोड नाही).'
                : 'Provide Botanical Name & your Local Name — AI automatically assigns the category, compiles field traits & attaches strictly verified botanical images.'}
            </p>
          </div>
        </div>
      </div>

      {/* Add Species Form */}
      <form
        onSubmit={handleSubmit}
        className="glass-card rounded-[28px] p-5 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-stone-800 mb-1.5">
              {currentLang === 'mr'
                ? 'वनस्पतीशास्त्रीय नाव (Botanical Name) *'
                : 'Botanical Name (Genus species) *'}
            </label>
            <input
              type="text"
              required
              value={scientificName}
              onChange={(e) => setScientificName(e.target.value)}
              placeholder="उदा. Madhuca longifolia / Panicum notatum"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm italic text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#14452F] bg-[#FAF8F0]/50"
            />
            {existingDuplicate && (
              <p className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 mt-1.5 flex items-center justify-between">
                <span>
                  ⚠️ {existingDuplicate.marathiName} ({existingDuplicate.scientificName}) आधीच उपलब्ध आहे
                </span>
                <button
                  type="button"
                  onClick={() => onSelectSpecies(existingDuplicate)}
                  className="underline text-[#14452F] ml-2 cursor-pointer"
                >
                  {currentLang === 'mr' ? 'पहा' : 'Open'}
                </button>
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-800 mb-1.5">
              {currentLang === 'mr'
                ? 'तुमच्या भागातील स्थानिक नाव *'
                : 'Local Name in Your Region *'}
            </label>
            <input
              type="text"
              required
              value={localName}
              onChange={(e) => setLocalName(e.target.value)}
              placeholder={
                currentLang === 'mr'
                  ? 'उदा. रानमोह / डोंगरगवत (मुख्य यादीत हे नाव दिसेल)'
                  : 'e.g. Local Marathi/regional name displayed on main list'
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#14452F] bg-[#FAF8F0]/50"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-stone-800 mb-1.5">
              {currentLang === 'mr' ? 'जिल्हा / वनपरिक्षेत्र' : 'Region / Forest Division'}
            </label>
            <input
              type="text"
              value={regionName}
              onChange={(e) => setRegionName(e.target.value)}
              placeholder="उदा. पेंच, ताडोबा, मेळघाट, गडचिरोली"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#14452F]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-800 mb-1.5">
              {currentLang === 'mr'
                ? 'विशेष उपयोग / निरीक्षण (ऐच्छिक)'
                : 'Local Notes / Uses (Optional)'}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                currentLang === 'mr'
                  ? 'उदा. चारा म्हणून उत्तम / फळ खाण्यायोग्य / औषधी'
                  : 'e.g. Edible fruit, good fodder, medicinal bark...'
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#14452F]"
            />
          </div>
        </div>

        <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-3 text-xs text-emerald-950 flex items-start space-x-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">
              {currentLang === 'mr'
                ? 'स्वयंचलित अचूक वर्गीकरण व काटेकोर फोटो तपासणी'
                : 'Automatic Categorization & Strict Photo Verification'}
            </p>
            <p className="text-[11px] text-emerald-900">
              {currentLang === 'mr'
                ? 'प्रजाती गवत, द्विदल शिंबी, वनौषधी, वनवृक्ष की तण आहे हे प्रणाली आपोआप ठरवेल. वेबवरून फक्त Vision AI ने १००% प्रमाणित केलेलेच खरे छायाचित्र जोडले जाईल — चुकीचा फोटो कधीही जोडला जाणार नाही.'
                : 'The system automatically classifies the plant into Grasses, Legumes, Medicinal, Trees, or Weeds and attaches only strictly verified botanical photographs.'}
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="bg-red-50 border border-red-200 text-red-900 px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {statusMessage && !errorMessage && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 px-3.5 py-3 rounded-xl text-xs font-semibold flex items-center space-x-2">
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 text-emerald-700 animate-spin shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            )}
            <span>{statusMessage}</span>
          </div>
        )}

        {addedSpeciesResult && (
          <div
            onClick={() => onSelectSpecies(addedSpeciesResult)}
            className="p-3.5 rounded-2xl bg-[#FAF8F0] border-2 border-[#2E7D32] flex items-center justify-between gap-3 cursor-pointer hover:bg-emerald-50 transition-all"
          >
            <div className="flex items-center space-x-3 min-w-0">
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                <CachedImg
                  src={
                    addedSpeciesResult.defaultPhotoUrl ||
                    generateBotanicalSvg(
                      addedSpeciesResult.inflorescenceLook,
                      addedSpeciesResult.marathiName,
                      addedSpeciesResult.scientificName
                    )
                  }
                  alt={addedSpeciesResult.marathiName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center space-x-1.5 flex-wrap">
                  <span className="font-bold text-sm text-stone-900">
                    {addedSpeciesResult.marathiName}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                    {getCategoryBadgeLabel(addedSpeciesResult)}
                  </span>
                </div>
                <p className="text-xs italic text-stone-600 truncate">
                  {addedSpeciesResult.scientificName} • {addedSpeciesResult.family}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#14452F] bg-white px-3 py-1.5 rounded-xl border border-emerald-300 shrink-0">
              {currentLang === 'mr' ? 'नोंद पहा →' : 'Open →'}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="text-[11px] text-stone-500 flex items-center space-x-1.5">
            <Globe className="w-3.5 h-3.5" />
            <span>
              {auth.currentUser
                ? currentLang === 'mr'
                  ? `लॉगिन सक्रिय (${auth.currentUser.displayName || 'सदस्य'}): सर्व वापरकर्त्यांसाठी सिंक होईल`
                  : `Signed in: syncs globally to Firestore`
                : currentLang === 'mr'
                ? 'तुमच्या फोनवर त्वरित सेव्ह होईल (ग्लोबल सिंकसाठी सेटिंग्जमध्ये Google लॉगिन करा)'
                : 'Saves directly to your app database'}
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || Boolean(existingDuplicate)}
            className="px-5 py-2.5 rounded-xl bg-[#14452F] hover:bg-[#0D3322] disabled:bg-stone-300 text-white font-bold text-xs sm:text-sm shadow-sm flex items-center space-x-2 transition-all cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{currentLang === 'mr' ? 'शोधून जोडत आहे...' : 'Researching & Adding...'}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>
                  {currentLang === 'mr'
                    ? 'प्रजाती स्वयंचलित जोडा'
                    : 'Auto-Classify & Add Species'}
                </span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Community / User Added Species Directory */}
      <div className="glass-card rounded-[28px] p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-stone-900 flex items-center space-x-2">
            <BookOpen className="w-4 h-4 text-[#14452F]" />
            <span>
              {currentLang === 'mr'
                ? `समुदाय व वापरकर्त्यांनी जोडलेल्या प्रजाती (${communityAddedList.length})`
                : `User-Added Species (${communityAddedList.length})`}
            </span>
          </h3>

          {communityAddedList.length > 0 && (
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={filterCommunity}
                onChange={(e) => setFilterCommunity(e.target.value)}
                placeholder={currentLang === 'mr' ? 'जोडलेली प्रजाती शोधा...' : 'Filter added...'}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:ring-1 focus:ring-[#14452F]"
              />
            </div>
          )}
        </div>

        {communityAddedList.length === 0 ? (
          <p className="text-xs text-stone-500 py-4 text-center">
            {currentLang === 'mr'
              ? 'अजून कोणतीही नवीन प्रजाती जोडलेली नाही. वर शास्त्रीय व स्थानिक नाव देऊन पहिली प्रजाती जोडा!'
              : 'No custom species added yet. Add any botanical species above!'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {communityAddedList.map((sp) => {
              const cached = cachedPhotos.find((p) => p.speciesId === sp.id);
              const thumb =
                cached?.thumbnailUrl ||
                cached?.url ||
                sp.defaultPhotoUrl ||
                generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName);

              return (
                <div
                  key={sp.id}
                  onClick={() => onSelectSpecies(sp)}
                  className="p-2.5 rounded-2xl border border-stone-200 hover:border-[#14452F] bg-[#FAF8F0]/60 flex items-center space-x-3 cursor-pointer transition-all"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                    <CachedImg
                      src={thumb}
                      alt={sp.marathiName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-1.5 flex-wrap">
                      <span className="font-bold text-xs text-stone-900 truncate">
                        {sp.marathiName}
                      </span>
                      <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-white border border-stone-200 text-stone-700">
                        {getCategoryBadgeLabel(sp)}
                      </span>
                    </div>
                    <p className="text-[11px] italic text-stone-500 truncate">
                      {sp.scientificName}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
