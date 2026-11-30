import React, { useMemo, useState } from 'react';
import { Binoculars, ChevronRight, Sprout, TreePine, Flower2, Bug, Bird } from 'lucide-react';
import { GrassPhoto, GrassSpecies, Language } from '../../types';
import { CachedImg } from '../CachedImg';
import { getCuratedPhotoForSpecies } from '../../data/speciesPhotoIndex';
import { generateBotanicalSvg } from '../../utils/grassVisuals';
import { toMarathiNumerals } from '../../utils/translationEngine';

interface WildlifeForageFinderProps {
  species: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  onSelectSpecies: (sp: GrassSpecies) => void;
}

interface WildlifeProfile {
  id: string;
  labelMr: string;
  labelHi: string;
  labelEn: string;
  roleMr: string;
  roleHi: string;
  roleEn: string;
  keywords: RegExp;
  preferredTypes: Array<'grass' | 'tree' | 'legume' | 'medicinal'>;
  preferredTreeCategories?: string[];
  icon: 'herbivore' | 'bear' | 'bird' | 'pollinator';
}

const WILDLIFE_PROFILES: WildlifeProfile[] = [
  {
    id: 'chital',
    labelMr: 'चितळ',
    labelHi: 'चीतल',
    labelEn: 'Chital',
    roleMr: 'कोवळे कुरण गवत, शेंगा व गळलेली फळे',
    roleHi: 'कोमल चरागाह घास, फलियाँ व गिरे फल',
    roleEn: 'Tender meadow grasses, wild legumes & fallen fruits',
    keywords: /\bchital\b|\bcheetal\b|\bspotted\s*deer\b|\bdeer\b|चितळ|चीतल|हरिण|हिरण/i,
    preferredTypes: ['grass', 'legume', 'tree'],
    preferredTreeCategories: ['fruiting', 'ficus_keystone'],
    icon: 'herbivore'
  },
  {
    id: 'sambar',
    labelMr: 'सांबर',
    labelHi: 'सांभर',
    labelEn: 'Sambar',
    roleMr: 'उंच गवत, झुडपांची कोवळी पाने व वनफळे',
    roleHi: 'ऊँची घास, कोमल पत्तियाँ व वन फल',
    roleEn: 'Tall forest grasses, woody browse & forest fruits',
    keywords: /\bsambar\b|सांबर|सांभर/i,
    preferredTypes: ['grass', 'tree', 'legume'],
    preferredTreeCategories: ['fruiting', 'ficus_keystone'],
    icon: 'herbivore'
  },
  {
    id: 'gaur',
    labelMr: 'रानगवा',
    labelHi: 'गौर (जंगली भैंसा)',
    labelEn: 'Gaur',
    roleMr: 'पौष्टिक गवत, बांबू, रानशिंबी व खनिज चारा',
    roleHi: 'पौष्टिक घास, बांस, जंगली दलहन व चारा',
    roleEn: 'Nutritious grasses, bamboo, wild legumes & browse',
    keywords: /\bgaur\b|\bbison\b|रानगवा|गवा|गौर/i,
    preferredTypes: ['grass', 'legume', 'tree'],
    icon: 'herbivore'
  },
  {
    id: 'sloth_bear',
    labelMr: 'अस्वल',
    labelHi: 'भालू',
    labelEn: 'Sloth Bear',
    roleMr: 'मोह, तेंदू, जांभूळ, चारोळी, बोर व गोड वनफळे',
    roleHi: 'महुआ, तेंदू, जामुन, चिरौंजी, बेर व मीठे फल',
    roleEn: 'Mahua corollas, Tendu, Jamun, Charoli, Ber & figs',
    keywords: /\bsloth\s*bear\b|\bbear\b|अस्वल|भालू/i,
    preferredTypes: ['tree'],
    preferredTreeCategories: ['fruiting', 'ficus_keystone'],
    icon: 'bear'
  },
  {
    id: 'nilgai',
    labelMr: 'नीलगाय व काळवीट',
    labelHi: 'नीलगाय व काला हिरण',
    labelEn: 'Nilgai & Blackbuck',
    roleMr: 'मोकळी कुरणे, रानतूर व बोर-बांध चारा',
    roleHi: 'खुले घास मैदान, जंगली दलहन व बेर',
    roleEn: 'Open meadows, wild legumes & dry-scrub fruits',
    keywords: /\bnilgai\b|\bblackbuck\b|\bantelope\b|नीलगाय|काळवीट|काला\s*हिरण/i,
    preferredTypes: ['grass', 'legume', 'tree'],
    icon: 'herbivore'
  },
  {
    id: 'birds',
    labelMr: 'पक्षी व धनेश',
    labelHi: 'पक्षी व हॉर्नबिल',
    labelEn: 'Birds & Hornbills',
    roleMr: 'वड-पिंपळ-उंबर फळे, घरटी ढोल्या व फुलांचा रस',
    roleHi: 'बरगद-पीपल-गूलर फल, घोंसले व फूलों का रस',
    roleEn: 'Keystone figs, nesting hollows & nectar trees',
    keywords: /\bhornbill\b|\bbird\b|\bparakeet\b|\bpigeon\b|\bsunbird\b|\bdrongo\b|\bmyna\b|\bowl\b|\bbarbet\b|पक्षी|धनेश|पोपट|कबुतर|घुबड/i,
    preferredTypes: ['tree'],
    preferredTreeCategories: ['ficus_keystone', 'fruiting', 'flowering_nectar'],
    icon: 'bird'
  },
  {
    id: 'pollinators',
    labelMr: 'मधमाशा व फुलपाखरे',
    labelHi: 'मधुमक्खी व तितलियाँ',
    labelEn: 'Bees & Butterflies',
    roleMr: 'मकरंदयुक्त वनफुले, पळस, मोहा व औषधी वनस्पती',
    roleHi: 'मकरंद फूल, पलाश, महुआ व औषधीय पौधे',
    roleEn: 'Nectar-rich flowering trees, legumes & medicinal blooms',
    keywords: /\bbee\b|\bhoneybee\b|\bbutterfly\b|\bbutterflies\b|\bmoth\b|\bpollinat|\bnectar\b|मधमाशा|मधमाश्या|फुलपाखर|मकरंद|परागीभवन/i,
    preferredTypes: ['tree', 'legume', 'medicinal'],
    preferredTreeCategories: ['flowering_nectar', 'medicinal_gum'],
    icon: 'pollinator'
  }
];

function scoreSpeciesForWildlife(sp: GrassSpecies, profile: WildlifeProfile): number {
  if (sp.plantType === 'weed') return 0;

  const haystack = [
    sp.ecologicalRole || '',
    sp.nutritiveValue || '',
    sp.treeWildlife?.howUsefulToAnimalsEn || '',
    sp.treeWildlife?.howUsefulToAnimalsMr || '',
    ...(sp.treeWildlife?.animalsEn || []),
    ...(sp.treeWildlife?.animalsMr || []),
    ...(sp.treeWildlife?.birdsEn || []),
    ...(sp.treeWildlife?.birdsMr || []),
    sp.treeWildlife?.insectsPollinatorsEn || '',
    sp.treeWildlife?.insectsPollinatorsMr || ''
  ].join(' ');

  let score = 0;

  // Strong explicit match in species wildlife/ecological records
  if (profile.keywords.test(haystack)) {
    score += 100;
  }

  // Secondary ecological signals for Pench grazing/browsing herbivores
  const isGrazingHerbivore = profile.id === 'chital' || profile.id === 'sambar' || profile.id === 'gaur' || profile.id === 'nilgai';
  if (isGrazingHerbivore) {
    if (sp.palatability === 'High' && (sp.plantType === 'grass' || !sp.plantType || sp.plantType === 'legume')) {
      score += 48;
    } else if (sp.palatability === 'Medium' && (sp.plantType === 'grass' || !sp.plantType)) {
      score += 18;
    }
  }

  if (profile.id === 'sloth_bear' && sp.plantType === 'tree') {
    if (sp.treeCategory === 'fruiting' || sp.treeCategory === 'ficus_keystone') score += 36;
  }

  if (profile.id === 'birds' && sp.plantType === 'tree') {
    if ((sp.treeWildlife?.birdsEn?.length || 0) > 0 || (sp.treeWildlife?.birdsMr?.length || 0) > 0) {
      score += 75;
    }
    if (sp.treeCategory === 'ficus_keystone' || sp.treeCategory === 'fruiting') score += 32;
  }

  if (profile.id === 'pollinators') {
    if (sp.treeWildlife?.insectsPollinatorsEn || sp.treeWildlife?.insectsPollinatorsMr) {
      score += 75;
    }
    if (sp.treeCategory === 'flowering_nectar') score += 45;
  }

  // Prefer core Pench/Vidarbha native species slightly higher in tie-breakers
  if (score > 0 && /pench|vidarbha|satpura|पेंच|विदर्भ|सातपुडा/i.test(`${sp.distributionInMH} ${sp.habitat}`)) {
    score += 8;
  }

  return score;
}

export const WildlifeForageFinder: React.FC<WildlifeForageFinderProps> = ({
  species,
  cachedPhotos,
  currentLang,
  onSelectSpecies
}) => {
  const [selectedId, setSelectedId] = useState<string>('chital');

  const activeProfile = useMemo(
    () => WILDLIFE_PROFILES.find((p) => p.id === selectedId) || WILDLIFE_PROFILES[0],
    [selectedId]
  );

  const matchedSpecies = useMemo(() => {
    const scored: Array<{ sp: GrassSpecies; score: number }> = [];
    for (const sp of species) {
      const s = scoreSpeciesForWildlife(sp, activeProfile);
      if (s >= 45) {
        scored.push({ sp, score: s });
      }
    }
    scored.sort((a, b) => b.score - a.score || (a.sp.priority ?? 99) - (b.sp.priority ?? 99));
    return scored;
  }, [species, activeProfile]);

  const topMatches = matchedSpecies.slice(0, 14);
  const formatNum = (n: number) => (currentLang === 'en' ? String(n) : toMarathiNumerals(n));

  const getTypeIcon = (sp: GrassSpecies) => {
    if (sp.plantType === 'tree') return <TreePine className="w-3 h-3 text-amber-300 shrink-0" />;
    if (sp.plantType === 'medicinal') return <Flower2 className="w-3 h-3 text-teal-300 shrink-0" />;
    if (sp.plantType === 'climber_parasite') return <Flower2 className="w-3 h-3 text-fuchsia-300 shrink-0" />;
    if (sp.plantType === 'fungi_algae_lichen') return <Sprout className="w-3 h-3 text-cyan-300 shrink-0" />;
    return <Sprout className="w-3 h-3 text-emerald-300 shrink-0" />;
  };

  const getTypeLabel = (sp: GrassSpecies) => {
    if (sp.plantType === 'tree') return currentLang === 'mr' ? 'वनवृक्ष' : currentLang === 'hi' ? 'वन वृक्ष' : 'Tree';
    if (sp.plantType === 'legume') return currentLang === 'mr' ? 'रानशिंबी' : currentLang === 'hi' ? 'दलहन' : 'Legume';
    if (sp.plantType === 'medicinal') return currentLang === 'mr' ? 'वनौषधी' : currentLang === 'hi' ? 'औषधि' : 'Medicinal';
    if (sp.plantType === 'climber_parasite') return currentLang === 'mr' ? 'रानवांदा / वेल' : currentLang === 'hi' ? 'वांदा / लता' : 'Vanda / Vine';
    if (sp.plantType === 'fungi_algae_lichen') return currentLang === 'mr' ? 'बुरशी / शैवाल / दगडफूल' : currentLang === 'hi' ? 'कवक / शैवाल / लाइकेन' : 'Fungi / Algae / Lichen';
    return currentLang === 'mr' ? 'चारा गवत' : currentLang === 'hi' ? 'चारा घास' : 'Grass';
  };

  return (
    <section className="glass-crystal-dark rounded-2xl p-3.5 sm:p-4 space-y-3 text-white">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Binoculars className="w-4 h-4 text-emerald-300 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
              {currentLang === 'mr'
                ? 'वन्यजीव अन्न शोधक'
                : currentLang === 'hi'
                ? 'वन्यजीव भोजन खोजक'
                : 'Wildlife Food & Habitat Finder'}
            </h3>
          </div>
          <p className="text-xs text-emerald-100/80 mt-0.5 leading-snug">
            {currentLang === 'mr'
              ? 'कोणता प्राणी किंवा पक्षी कोणत्या वनस्पती खातो ते त्वरित पहा'
              : currentLang === 'hi'
              ? 'चुनें कि कौन-सा वन्यजीव या पक्षी कौन-से पौधे खाता है'
              : 'Pick a Pench animal or pollinator to find its key forage grasses and trees'}
          </p>
        </div>

        <span className="text-xs font-semibold text-emerald-300 tabular-nums shrink-0 pt-0.5">
          {formatNum(matchedSpecies.length)}{' '}
          {currentLang === 'mr' ? 'प्रजाती' : currentLang === 'hi' ? 'प्रजातियाँ' : 'species'}
        </span>
      </div>

      {/* Wildlife Selector Strip (Interactive Filter Controls) */}
      <div
        role="tablist"
        aria-label={currentLang === 'mr' ? 'वन्यजीव निवडा' : 'Select wildlife'}
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
      >
        {WILDLIFE_PROFILES.map((profile) => {
          const active = profile.id === activeProfile.id;
          return (
            <button
              key={profile.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(profile.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 border transition-all cursor-pointer shrink-0 active:scale-[0.97] ${
                active
                  ? 'bg-emerald-500 text-[#051C11] border-emerald-300 shadow-sm'
                  : 'bg-white/8 text-emerald-100/90 border-white/14 hover:bg-white/14 hover:text-white'
              }`}
            >
              {profile.icon === 'bird' ? (
                <Bird className="w-3.5 h-3.5 shrink-0" />
              ) : profile.icon === 'pollinator' ? (
                <Bug className="w-3.5 h-3.5 shrink-0" />
              ) : null}
              <span>
                {currentLang === 'mr'
                  ? profile.labelMr
                  : currentLang === 'hi'
                  ? profile.labelHi
                  : profile.labelEn}
              </span>
            </button>
          );
        })}
      </div>

      {/* Quiet 1-line ecological summary */}
      <p className="text-xs text-amber-200/90 px-0.5 leading-snug">
        <span className="font-bold">
          {currentLang === 'mr'
            ? activeProfile.labelMr
            : currentLang === 'hi'
            ? activeProfile.labelHi
            : activeProfile.labelEn}
          :
        </span>{' '}
        {currentLang === 'mr'
          ? activeProfile.roleMr
          : currentLang === 'hi'
          ? activeProfile.roleHi
          : activeProfile.roleEn}
      </p>

      {/* Matched Plant Horizontal Strip */}
      <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1">
        {topMatches.map(({ sp }) => {
          const cached = cachedPhotos.find((p) => p.speciesId === sp.id && (p.thumbnailUrl || p.url));
          const curated = getCuratedPhotoForSpecies(sp.id, sp.scientificName);
          const svgFallback = generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName);
          const thumb =
            cached?.thumbnailUrl ||
            cached?.url ||
            curated?.thumbnailUrl ||
            curated?.photoUrl ||
            svgFallback;
          return (
            <button
              key={sp.id}
              type="button"
              onClick={() => onSelectSpecies(sp)}
              className="shrink-0 w-44 sm:w-48 rounded-xl bg-white/[0.07] hover:bg-white/[0.13] border border-white/14 hover:border-emerald-400/50 p-2 flex flex-col gap-2 text-left transition-all cursor-pointer group active:scale-[0.98]"
            >
              <div data-photo-overlay="true" className="relative h-24 w-full rounded-lg overflow-hidden bg-black/35">
                <CachedImg
                  src={thumb}
                  fallbackSrcs={[generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName)]}
                  alt={sp.marathiName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/75 to-transparent" />
                <div className="absolute bottom-1 left-1.5 right-1.5 flex items-center justify-between gap-1 text-[11px] font-semibold text-white">
                  <span className="inline-flex items-center gap-1 truncate">
                    {getTypeIcon(sp)}
                    <span className="truncate">{getTypeLabel(sp)}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                </div>
              </div>

              <div className="min-w-0 px-0.5 space-y-0.5">
                <p className="text-xs sm:text-sm font-bold text-white leading-snug break-words whitespace-normal">
                  {currentLang === 'en' ? sp.englishName : sp.marathiName}
                </p>
                <p className="text-[11px] text-emerald-100/75 italic leading-snug break-words whitespace-normal" data-no-dom-translate="true">
                  {sp.scientificName}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
