import React, { useMemo } from 'react';
import {
  ArrowRightLeft,
  BookOpen,
  ExternalLink,
  Flame,
  Sprout
} from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import {
  getSpeciesEnhancedProfile,
  pickLangText
} from '../utils/speciesIntelligenceHelper';
import { SpeakSectionButton } from './SpeakSectionButton';

interface SpeciesFieldSpotterStripProps {
  species: GrassSpecies;
  allSpecies: GrassSpecies[];
  currentLang: Language;
  onCompareWith?: (primary: GrassSpecies, lookAlike?: GrassSpecies) => void;
}

/**
 * Top-of-profile rapid field guide:
 *  - Unboxed Conservation, Native & IUCN metadata bar
 *  - 5-Second Quick Field Spotter (3 rapid visual clues)
 *  - Sensory Field Clues (Crushed Aroma · Sap/Latex · Stem Cross-Section)
 *  - Fire & Grazing Response (critical for Pench meadow management)
 *  - 1-Point Look-Alike Key Difference with direct Compare trigger
 */
export const SpeciesFieldSpotterStrip: React.FC<SpeciesFieldSpotterStripProps> = ({
  species,
  allSpecies,
  currentLang,
  onCompareWith
}) => {
  const profile = useMemo(
    () => getSpeciesEnhancedProfile(species, allSpecies),
    [species, allSpecies]
  );

  const matchedLookAlike = useMemo(() => {
    if (!profile.lookAlikeDiff) return undefined;
    const target = profile.lookAlikeDiff.targetScientificName.toLowerCase();
    return allSpecies.find(
      (s) => s.id !== species.id && s.scientificName.toLowerCase().includes(target)
    );
  }, [profile.lookAlikeDiff, allSpecies, species.id]);

  const originColor =
    profile.nativeTone === 'invasive'
      ? 'text-rose-300'
      : profile.nativeTone === 'endemic'
      ? 'text-amber-300'
      : 'text-emerald-300';

  const iucnColor =
    profile.iucnCode === 'CR'
      ? 'text-rose-300'
      : profile.iucnCode === 'EN' || profile.iucnCode === 'VU' || profile.iucnCode === 'NT'
      ? 'text-amber-300'
      : 'text-emerald-200/90';

  const finishSentence = (raw: string): string => {
    const trimmed = raw.trim().replace(/\s+/g, ' ');
    if (!trimmed) return '';
    if (/[.!?।]$/.test(trimmed)) return trimmed;
    return currentLang === 'hi' ? `${trimmed}।` : `${trimmed}.`;
  };

  const aromaText = pickLangText(profile.crushedAroma, currentLang).replace(/[.!?।]+$/g, '').trim();
  const fireText = pickLangText(profile.fireResponse, currentLang).trim();
  const grazingText = pickLangText(profile.grazingResponse, currentLang).trim();

  const spotterSpeech = [
    ...profile.quickSpotterClues.map((c) => finishSentence(pickLangText(c, currentLang))),
    aromaText
      ? currentLang === 'mr'
        ? `पाने चुरडल्यास ${aromaText} असा वास जाणवतो.`
        : currentLang === 'hi'
        ? `पत्तियाँ मसलने पर ${aromaText} जैसी गंध आती है।`
        : `When crushed, the leaves have ${aromaText.charAt(0).toLowerCase() + aromaText.slice(1)}.`
      : '',
    fireText ? finishSentence(fireText) : '',
    grazingText ? finishSentence(grazingText) : ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      aria-label="Field Spotter and Conservation Status"
      className="rounded-2xl bg-[#072115]/90 border border-white/14 p-4 sm:p-5 space-y-4"
    >
      {/* 1. Quiet Unboxed Conservation & Origin Metadata Line (Zero Pill Clutter) */}
      <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-white/10">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-semibold">
            <span className={originColor}>{pickLangText(profile.nativeStatus, currentLang)}</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span className={`font-mono tabular-nums ${iucnColor}`}>
              {pickLangText(profile.iucnLabel, currentLang)}
            </span>
            {profile.authorCitation && (
              <>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="text-emerald-100/75 font-normal italic">
                  {species.scientificName} {profile.authorCitation}
                </span>
              </>
            )}
          </div>
          <p className="text-xs text-emerald-100/70 leading-snug">
            {pickLangText(profile.legalOrManagementNote, currentLang)}
          </p>
        </div>

        <SpeakSectionButton
          snippetId={`${species.id}::field_spotter`}
          text={spotterSpeech}
          currentLang={currentLang}
          tone="emerald"
        />
      </div>

      {/* 2. 5-Second Quick Field Spotter (Top 3 Unmistakable Traits) */}
      <div className="space-y-2.5">
        <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
          {currentLang === 'mr'
            ? '५ सेकंदांत क्षेत्रीय ओळख (Quick Field Spotter)'
            : currentLang === 'hi'
            ? '5 सेकंड में क्षेत्रीय पहचान (Quick Field Spotter)'
            : '5-Second Field Spotter'}
        </h3>

        <ol className="space-y-2 text-sm text-emerald-50 leading-relaxed">
          {profile.quickSpotterClues.map((clue, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="font-mono tabular-nums text-xs font-bold text-amber-300 mt-0.5 shrink-0 w-5">
                0{idx + 1}.
              </span>
              <span className="flex-1">{pickLangText(clue, currentLang)}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* 3. Sensory Field Clues: Aroma · Sap/Latex · Stem Cross-Section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-white/10 text-xs sm:text-sm">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-emerald-300/90">
            {currentLang === 'mr'
              ? 'पान चुरडल्यास वास'
              : currentLang === 'hi'
              ? 'पत्ती मसलने पर गंध'
              : 'Crushed Leaf Aroma'}
          </p>
          <p className="text-emerald-50/95 leading-snug">
            {pickLangText(profile.crushedAroma, currentLang)}
          </p>
        </div>
        <div className="space-y-0.5 sm:border-l sm:border-white/10 sm:pl-3">
          <p className="text-xs font-semibold text-emerald-300/90">
            {currentLang === 'mr'
              ? 'चीक / रस (Sap & Latex)'
              : currentLang === 'hi'
              ? 'रस / लेटेक्स (Sap & Latex)'
              : 'Sap / Latex Color'}
          </p>
          <p className="text-emerald-50/95 leading-snug">
            {pickLangText(profile.sapOrLatex, currentLang)}
          </p>
        </div>
        <div className="space-y-0.5 sm:border-l sm:border-white/10 sm:pl-3">
          <p className="text-xs font-semibold text-emerald-300/90">
            {currentLang === 'mr'
              ? 'खोड / काडी छेद (Stem)'
              : currentLang === 'hi'
              ? 'तना / डंठल आकार (Stem)'
              : 'Stem Cross-Section'}
          </p>
          <p className="text-emerald-50/95 leading-snug">
            {pickLangText(profile.stemCrossSection, currentLang)}
          </p>
        </div>
      </div>

      {/* 4. Fire & Grazing Response (Pench Meadow Ecology) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3 border-t border-white/10 text-xs sm:text-sm">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 shrink-0" />
            <span>
              {currentLang === 'mr'
                ? 'वणवा प्रतिसाद (Fire Response)'
                : currentLang === 'hi'
                ? 'दावानल प्रतिक्रिया (Fire Response)'
                : 'Forest Fire Response'}
            </span>
          </p>
          <p className="text-emerald-50/90 leading-relaxed">
            {pickLangText(profile.fireResponse, currentLang)}
          </p>
        </div>

        <div className="space-y-1 sm:border-l sm:border-white/10 sm:pl-3.5">
          <p className="text-xs font-semibold text-teal-300">
            {currentLang === 'mr'
              ? 'चराई प्रतिसाद (Grazing Response)'
              : currentLang === 'hi'
              ? 'चराई प्रतिक्रिया (Grazing Response)'
              : 'Grazing Pressure Response'}
          </p>
          <p className="text-emerald-50/90 leading-relaxed">
            {pickLangText(profile.grazingResponse, currentLang)}
          </p>
        </div>
      </div>

      {/* 5. Exact 1-Point Look-Alike Difference */}
      {profile.lookAlikeDiff && (
        <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0 flex-1">
            <p className="text-xs font-semibold text-amber-200">
              {currentLang === 'mr'
                ? `समान प्रजातीपासून मुख्य फरक — विरुद्ध ${pickLangText(profile.lookAlikeDiff.targetCommonName, currentLang)}`
                : currentLang === 'hi'
                ? `समरूप प्रजाति से मुख्य अंतर — बनाम ${pickLangText(profile.lookAlikeDiff.targetCommonName, currentLang)}`
                : `Key 1-Point Difference vs. ${pickLangText(profile.lookAlikeDiff.targetCommonName, currentLang)}`}
            </p>
            <p className="text-xs sm:text-sm text-emerald-50/95 leading-relaxed">
              {pickLangText(profile.lookAlikeDiff.onePointDiff, currentLang)}
            </p>
          </div>

          {onCompareWith && matchedLookAlike && (
            <button
              type="button"
              onClick={() => onCompareWith(species, matchedLookAlike)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041E11] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
              <span>
                {currentLang === 'mr'
                  ? 'तुलना करा'
                  : currentLang === 'hi'
                  ? 'तुलना करें'
                  : 'Compare'}
              </span>
            </button>
          )}
        </div>
      )}
    </section>
  );
};

interface SpeciesManagementAndReferencesSectionProps {
  species: GrassSpecies;
  allSpecies: GrassSpecies[];
  currentLang: Language;
}

/**
 * Deeper Pench field-guard & researcher reference sheet:
 *  - Pench Micro-Habitat Zones, Preferred Soil/Light & Drought Tolerance
 *  - Meadow Restoration / Sowing & Propagation Practicals
 *  - Herbivore & Butterfly Larval Host Focus
 *  - Regional / Gondi Vernacular Names & Historical Botanical Synonyms
 *  - Verified Authority References (POWO Kew, IBP, GBIF, iNaturalist, BSI)
 */
export const SpeciesManagementAndReferencesSection: React.FC<
  SpeciesManagementAndReferencesSectionProps
> = ({ species, allSpecies, currentLang }) => {
  const profile = useMemo(
    () => getSpeciesEnhancedProfile(species, allSpecies),
    [species, allSpecies]
  );

  const ensurePeriod = (raw: string): string => {
    const trimmed = raw.trim().replace(/\s+/g, ' ');
    if (!trimmed) return '';
    if (/[.!?।]$/.test(trimmed)) return trimmed;
    return currentLang === 'hi' ? `${trimmed}।` : `${trimmed}.`;
  };

  const microHab = pickLangText(profile.penchMicroHabitats, currentLang).replace(/[.!?।]+$/g, '').trim();
  const soilLight = pickLangText(profile.soilAndLight, currentLang).replace(/[.!?।]+$/g, '').trim();
  const seedWin = pickLangText(profile.seedCollectionWindow, currentLang).replace(/[.!?।]+$/g, '').trim();

  const restorationSpeech = [
    microHab
      ? currentLang === 'mr'
        ? `पेंच परिसरात ही प्रजाती प्रामुख्याने ${microHab} येथे आढळते.`
        : currentLang === 'hi'
        ? `पेंच क्षेत्र में यह प्रजाति मुख्य रूप से ${microHab} में पाई जाती है।`
        : `Across Pench, this species favors ${microHab}.`
      : '',
    soilLight
      ? currentLang === 'mr'
        ? `वाढीसाठी हिला ${soilLight} अशी माती आणि प्रकाश अनुकूल ठरतो.`
        : currentLang === 'hi'
        ? `इसके बढ़ने के लिए ${soilLight} जैसी मिट्टी और धूप अनुकूल होती है।`
        : `It grows best with ${soilLight}.`
      : '',
    seedWin
      ? currentLang === 'mr'
        ? `बीज संकलनासाठी ${seedWin} हा कालावधी योग्य असतो.`
        : currentLang === 'hi'
        ? `बीज संग्रह के लिए ${seedWin} का समय उपयुक्त रहता है।`
        : `The seed collection window is ${seedWin}.`
      : '',
    ensurePeriod(pickLangText(profile.propagationMethod, currentLang)),
    ensurePeriod(pickLangText(profile.germinationTip, currentLang))
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      aria-label="Pench Restoration, Vernacular Names, Synonyms and Authority References"
      className="rounded-2xl bg-[#072115]/85 border border-white/14 p-4 sm:p-5 space-y-5"
    >
      {/* Part A: Pench Micro-Habitat, Soil & Meadow Restoration Practicals */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Sprout className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>{pickLangText(profile.restorationTitle, currentLang)}</span>
            </h3>
            <p className="text-xs text-emerald-100/70">
              {currentLang === 'mr'
                ? 'पेंच अधिवास, माती, बीज संकलन व क्षेत्रीय पुनर्वसन तपशील'
                : currentLang === 'hi'
                ? 'पेंच सूक्ष्म-आवास, मिट्टी, बीज संग्रह व क्षेत्रीय पुनर्वास विवरण'
                : 'Pench micro-habitat, soil profile, seed window & field establishment'}
            </p>
          </div>
          <SpeakSectionButton
            snippetId={`${species.id}::restoration_guide`}
            text={restorationSpeech}
            currentLang={currentLang}
            tone="emerald"
          />
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs sm:text-sm pt-1">
          <div className="pb-2.5 border-b border-white/10 space-y-0.5">
            <dt className="text-xs font-semibold text-emerald-300/90">
              {currentLang === 'mr'
                ? 'पेंच सूक्ष्म अधिवास (Pench Zones)'
                : currentLang === 'hi'
                ? 'पेंच सूक्ष्म आवास (Pench Zones)'
                : 'Pench Micro-Habitat Zones'}
            </dt>
            <dd className="text-emerald-50 leading-snug">
              {pickLangText(profile.penchMicroHabitats, currentLang)}
            </dd>
          </div>

          <div className="pb-2.5 border-b border-white/10 space-y-0.5">
            <dt className="text-xs font-semibold text-emerald-300/90">
              {currentLang === 'mr'
                ? 'पसंतीची माती, सूर्यप्रकाश व दुष्काळ सहनशक्ती'
                : currentLang === 'hi'
                ? 'उपयुक्त मिट्टी, धूप व सूखा सहनशीलता'
                : 'Preferred Soil, Light & Drought Tolerance'}
            </dt>
            <dd className="text-emerald-50 leading-snug">
              {pickLangText(profile.soilAndLight, currentLang)} · {pickLangText(profile.droughtTolerance, currentLang)}
            </dd>
          </div>

          <div className="pb-2.5 border-b border-white/10 space-y-0.5">
            <dt className="text-xs font-semibold text-amber-300/95">
              {currentLang === 'mr'
                ? 'बीज संकलन / कार्यवाही कालावधी'
                : currentLang === 'hi'
                ? 'बीज संग्रह / प्रबंधन अवधि'
                : 'Seed Collection / Action Window'}
            </dt>
            <dd className="text-emerald-50 tabular-nums leading-snug">
              {pickLangText(profile.seedCollectionWindow, currentLang)}
            </dd>
          </div>

          <div className="pb-2.5 border-b border-white/10 space-y-0.5">
            <dt className="text-xs font-semibold text-amber-300/95">
              {currentLang === 'mr'
                ? 'पेरणी दर / लागवड अंतर'
                : currentLang === 'hi'
                ? 'बुवाई दर / रोपण दूरी'
                : 'Sowing Rate / Spacing'}
            </dt>
            <dd className="text-emerald-50 font-mono tabular-nums leading-snug">
              {pickLangText(profile.sowingRateOrSpacing, currentLang)}
            </dd>
          </div>

          <div className="pb-2.5 border-b border-white/10 sm:border-b-0 space-y-0.5">
            <dt className="text-xs font-semibold text-emerald-300/90">
              {currentLang === 'mr'
                ? 'अभिवृद्धी / व्यवस्थापन पद्धत'
                : currentLang === 'hi'
                ? 'प्रसारण / प्रबंधन विधि'
                : 'Establishment / Management Method'}
            </dt>
            <dd className="text-emerald-50 leading-relaxed">
              {pickLangText(profile.propagationMethod, currentLang)}
            </dd>
          </div>

          <div className="space-y-0.5">
            <dt className="text-xs font-semibold text-emerald-300/90">
              {currentLang === 'mr'
                ? 'उगवण व सुप्तावस्था टिप'
                : currentLang === 'hi'
                ? 'अंकुरण व सुप्तावस्था टिप'
                : 'Germination & Dormancy Note'}
            </dt>
            <dd className="text-emerald-50 leading-relaxed">
              {pickLangText(profile.germinationTip, currentLang)}
            </dd>
          </div>
        </dl>
      </div>

      {/* Part B: Herbivore & Butterfly Host Focus + Local/Gondi Names & Working-Plan Synonyms */}
      <div className="pt-4 border-t border-white/10 space-y-3.5 text-xs sm:text-sm">
        <div className="space-y-1">
          <h4 className="text-xs font-semibold text-teal-300">
            {currentLang === 'mr'
              ? 'तृणभक्षी वन्यजीव व फुलपाखरू यजमान नोंद'
              : currentLang === 'hi'
              ? 'शाकाहारी वन्यजीव व तितली पोषक विवरण'
              : 'Herbivore Preference & Butterfly Host Link'}
          </h4>
          <p className="text-emerald-50/95 leading-relaxed">
            {pickLangText(profile.herbivoreAndButterflyNote, currentLang)}
          </p>
        </div>

        {(profile.tribalAndRegionalNames.length > 0 || profile.scientificSynonyms.length > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
            {profile.tribalAndRegionalNames.length > 0 && (
              <div className="space-y-1">
                <h4 className="text-xs font-semibold text-emerald-300/90">
                  {currentLang === 'mr'
                    ? 'स्थानिक / गोंडी / विदर्भ नावे'
                    : currentLang === 'hi'
                    ? 'स्थानीय / गोंडी / क्षेत्रीय नाम'
                    : 'Regional, Vidarbha & Gondi Names'}
                </h4>
                <p className="text-emerald-50 leading-relaxed">
                  {profile.tribalAndRegionalNames.join(' · ')}
                </p>
              </div>
            )}

            {profile.scientificSynonyms.length > 0 && (
              <div className="space-y-1">
                <h4 className="text-xs font-semibold text-emerald-300/90">
                  {currentLang === 'mr'
                    ? 'जुनी शास्त्रीय नावे (Working Plan Synonyms)'
                    : currentLang === 'hi'
                    ? 'पुराने वैज्ञानिक नाम (Working Plan Synonyms)'
                    : 'Botanical Synonyms (Working Plan Cross-Reference)'}
                </h4>
                <p className="text-emerald-100/90 italic leading-relaxed">
                  {profile.scientificSynonyms.join(' · ')}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Part C: Verified Authority References */}
      <div className="pt-4 border-t border-white/10 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-semibold text-emerald-200/90 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span>
              {currentLang === 'mr'
                ? 'प्रमाणित शास्त्रीय संदर्भ स्रोत'
                : currentLang === 'hi'
                ? 'प्रमाणित वैज्ञानिक संदर्भ स्रोत'
                : 'Verified Botanical References'}
            </span>
          </h4>
          <span className="text-[11px] text-emerald-100/55">
            {currentLang === 'mr'
              ? 'ऑनलाइन संदर्भ दुवे'
              : currentLang === 'hi'
              ? 'ऑनलाइन संदर्भ लिंक'
              : 'External authority lookup'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {profile.references.map((ref) => (
            <a
              key={ref.id}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[36px] inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-amber-300 underline-offset-4 hover:underline transition-colors whitespace-nowrap"
            >
              <span>{ref.label}</span>
              <ExternalLink className="w-3 h-3 opacity-75 shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
