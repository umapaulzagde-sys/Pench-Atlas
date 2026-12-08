import React, { useState, useMemo } from 'react';
import { MapPin, Search, ChevronRight, Sprout, Trees, Leaf, HeartPulse, Layers } from 'lucide-react';
import { GrassSpecies, GrassPhoto, Language } from '../types';
import { healthMonitor } from '../services/healthMonitor';
import { generateBotanicalSvg } from '../utils/grassVisuals';
import { getCuratedPhotoForSpecies } from '../data/speciesPhotoIndex';
import { toMarathiNumerals } from '../utils/translationEngine';
import { speciesSearchIndex } from '../services/speciesSearchIndex';
import { getConciseSnippet } from '../utils/readableBullets';
import { CachedImg } from './CachedImg';

interface RegionalSpeciesViewProps {
  species: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  onSelectSpecies: (species: GrassSpecies) => void;
}

interface RegionInfo {
  id: string;
  nameMr: string;
  nameEn: string;
  keywords: string[];
  districtsMr: string;
  districtsEn: string;
  descriptionMr: string;
  descriptionEn: string;
}

const MAHARASHTRA_REGIONS: RegionInfo[] = [
  {
    id: 'vidarbha',
    nameMr: 'विदर्भ (पेंच व मध्य भारत)',
    nameEn: 'Vidarbha (Pench & Central India)',
    keywords: ['vidarbha', 'विदर्भ', 'nagpur', 'नागपूर', 'pench', 'पेंच', 'chandrapur', 'चंद्रपूर', 'melghat', 'मेळघाट', 'amravati', 'अमरावती', 'bhandara', 'भंडारा', 'gondia', 'गोंदिया', 'wardha', 'वर्धा', 'yavatmal', 'यवतमाळ', 'gadchiroli', 'गडचिरोली'],
    districtsMr: 'पेंच, नागपूर, चंद्रपूर, अमरावती, गडचिरोली, मेळघाट, वर्धा, गोंदिया',
    districtsEn: 'Pench Tiger Reserve, Nagpur, Chandrapur, Melghat, Amravati, Gadchiroli',
    descriptionMr: 'कोरडी पानझडी वने, काळी कसदार जमीन, आणि वाघ-तृणभक्षक प्राण्यांचे प्रसिद्ध गवताळ अधिवास.',
    descriptionEn: 'Dry deciduous forests, fertile black cotton plains, prime tiger & wild ungulate habitats.'
  },
  {
    id: 'marathwada',
    nameMr: 'मराठवाडा',
    nameEn: 'Marathwada',
    keywords: ['marathwada', 'मराठवाडा', 'aurangabad', 'sambhajinagar', 'संभाजीनगर', 'jalna', 'जालना', 'beed', 'बीड', 'latur', 'लातूर', 'osmanabad', 'उस्मानाबाद', 'dharashiv', 'धाराशिव', 'nanded', 'नांदेड', 'parbhani', 'परभणी', 'hingoli', 'हिंगोली'],
    districtsMr: 'छत्रपती संभाजीनगर, बीड, धाराशिव, लातूर, जालना, नांदेड, परभणी',
    districtsEn: 'Chhatrapati Sambhajinagar, Beed, Dharashiv, Latur, Jalna, Nanded',
    descriptionMr: 'कमी पावसाचा निम-शुष्क प्रदेश, खोल काळी माती, दुष्काळ सहन करणारे पौष्टिक मारवेल व सेहिमा गवत.',
    descriptionEn: 'Semi-arid zone, deep black soils, drought-tolerant nutritious Marvel and Sehima grasses.'
  },
  {
    id: 'western_maharashtra',
    nameMr: 'पश्चिम महाराष्ट्र (देश)',
    nameEn: 'Western Maharashtra (Desh)',
    keywords: ['pune', 'पुणे', 'solapur', 'सोलापूर', 'satara', 'सातारा', 'sangli', 'सांगली', 'kolhapur', 'कोल्हापूर', 'ahmednagar', 'अहमदनगर', 'desh', 'देश', 'western'],
    districtsMr: 'पुणे, सोलापूर, सातारा, सांगली, कोल्हापूर, अहमदनगर',
    districtsEn: 'Pune, Solapur, Satara, Sangli, Kolhapur, Ahmednagar',
    descriptionMr: 'माळढोक पक्षी अधिवास, दख्खनचे पठार, विस्तृत कुरणे आणि कोरडवाहू गवताळ पट्टे.',
    descriptionEn: 'Great Indian Bustard sanctuary, Deccan plateau pastures, rolling scrub grasslands.'
  },
  {
    id: 'konkan',
    nameMr: 'कोकण व सह्याद्री घाटमाथा',
    nameEn: 'Konkan & Western Ghats',
    keywords: ['konkan', 'कोकण', 'thane', 'ठाणे', 'palghar', 'पालघर', 'raigad', 'रायगड', 'ratnagiri', 'रत्नागिरी', 'sindhudurg', 'सिंधुदुर्ग', 'ghat', 'घाटमाथा', 'sahyadri', 'सह्याद्री', 'mahabaleshwar', 'महाबळेश्वर'],
    districtsMr: 'ठाणे, पालघर, रायगड, रत्नागिरी, सिंधुदुर्ग, सह्याद्री डोंगररांगा',
    districtsEn: 'Thane, Palghar, Raigad, Ratnagiri, Sindhudurg, Sahyadri Crestline',
    descriptionMr: 'अतिवृष्टीचा प्रदेश, जांभा खडक, कातळ सडे व घनदाट सदाहरित वनांमधील गवत.',
    descriptionEn: 'High rainfall coastal belt, lateritic plateaus (Sada), and evergreen forest understories.'
  },
  {
    id: 'khandesh',
    nameMr: 'उत्तर महाराष्ट्र (खान्देश)',
    nameEn: 'North Maharashtra (Khandesh)',
    keywords: ['khandesh', 'खान्देश', 'nashik', 'नाशिक', 'dhule', 'धुळे', 'jalgaon', 'जळगाव', 'nandurbar', 'नंदुरबार', 'satpura', 'सातपुडा', 'tapi', 'तापी'],
    districtsMr: 'नाशिक, धुळे, जळगाव, नंदुरबार, सातपुडा पर्वतरांग',
    districtsEn: 'Nashik, Dhule, Jalgaon, Nandurbar, Satpura range',
    descriptionMr: 'सातपुडा डोंगररांगा, तापी खोरे, डोंगराळ व खडकाळ माळरानांवर तग धरणारे चारा गवत व रानमेथी.',
    descriptionEn: 'Satpura foothills, Tapi river basin, hardy hill pasture grasses and wild legumes.'
  }
];

export const RegionalSpeciesView: React.FC<RegionalSpeciesViewProps> = ({
  species,
  cachedPhotos,
  currentLang,
  onSelectSpecies
}) => {
  const [selectedRegionId, setSelectedRegionId] = useState<string>('vidarbha');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'grass' | 'legume' | 'medicinal' | 'tree'>('all');

  const currentRegion = useMemo(() => {
    return MAHARASHTRA_REGIONS.find((r) => r.id === selectedRegionId) || MAHARASHTRA_REGIONS[0];
  }, [selectedRegionId]);

  const regionalSearchScores = useMemo<Map<string, number> | null>(() => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      speciesSearchIndex.syncCatalog(species);
      return null;
    }
    return speciesSearchIndex.searchScoreMap(species, trimmed);
  }, [species, searchTerm]);

  const regionSpecies = useMemo(() => {
    const keywords = currentRegion.keywords.map((k) => k.toLowerCase());

    const matched = species.filter((sp) => {
      const isTree = sp.plantType === 'tree';
      const isMedicinal = sp.plantType === 'medicinal';
      const isLegume = !isTree && !isMedicinal && (sp.plantType === 'legume' || sp.family.toLowerCase().includes('fab'));
      if (typeFilter === 'grass' && (isLegume || isMedicinal || isTree)) return false;
      if (typeFilter === 'legume' && !isLegume) return false;
      if (typeFilter === 'medicinal' && !isMedicinal) return false;
      if (typeFilter === 'tree' && !isTree) return false;

      const dist = (sp.distributionInMH || '').toLowerCase();
      const hab = (sp.habitat || '').toLowerCase();
      const local = sp.localNames.join(' ').toLowerCase();

      const isStatewide =
        dist.includes('maharashtra') ||
        dist.includes('सर्वत्र') ||
        dist.includes('राज्यभरात') ||
        dist.includes('throughout') ||
        dist.includes('statewide') ||
        dist.includes('common') ||
        dist.length === 0;

      const matchesExplicit = keywords.some(
        (kw) => dist.includes(kw) || hab.includes(kw) || local.includes(kw)
      );

      if (!matchesExplicit && !isStatewide) return false;

      if (regionalSearchScores) {
        return regionalSearchScores.has(sp.id);
      }

      return true;
    });

    if (regionalSearchScores) {
      return [...matched].sort(
        (a, b) => (regionalSearchScores.get(b.id) ?? 0) - (regionalSearchScores.get(a.id) ?? 0)
      );
    }

    return matched;
  }, [species, currentRegion, typeFilter, regionalSearchScores]);

  const formatNum = (n: number) => (currentLang === 'en' ? String(n) : toMarathiNumerals(n));

  return (
    <div className="space-y-4">
      {/* Modular 5-Region Dark Glass Selector + Active Zone Summary */}
      <div className="glass-crystal-dark rounded-[26px] p-4 sm:p-5 space-y-3.5 text-white">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-300/30 text-amber-300 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-white">
              {currentLang === 'mr' ? 'महाराष्ट्रातील विभाग निवडा' : 'Select Maharashtra Region'}
            </h3>
          </div>
          <span className="text-xs font-extrabold text-emerald-200 bg-emerald-500/18 border border-emerald-400/30 px-2.5 py-1 rounded-xl tabular-nums">
            {formatNum(regionSpecies.length)} {currentLang === 'mr' ? 'प्रजाती' : 'Species'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {MAHARASHTRA_REGIONS.map((region) => {
            const isSelected = region.id === selectedRegionId;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => setSelectedRegionId(region.id)}
                className={`p-3 rounded-2xl text-left border transition-all flex flex-col justify-between cursor-pointer min-h-[72px] ${
                  isSelected
                    ? 'bg-emerald-500 text-[#042114] border-emerald-300/80 shadow-md'
                    : 'bg-white/[0.06] hover:bg-white/[0.12] text-white border-white/12 hover:border-emerald-400/40'
                }`}
              >
                <span className="font-extrabold text-xs line-clamp-1">
                  {currentLang === 'mr' ? region.nameMr : region.nameEn}
                </span>
                <span className={`text-xs mt-1 line-clamp-1 ${isSelected ? 'text-[#042114]/80 font-semibold' : 'text-emerald-100/70'}`}>
                  {currentLang === 'mr' ? region.districtsMr : region.districtsEn}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean Integrated Region Context Strip */}
        <div className="bg-white/[0.06] rounded-2xl p-3.5 border border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-xs text-emerald-100/85 leading-relaxed font-medium">
            {currentLang === 'mr' ? currentRegion.descriptionMr : currentRegion.descriptionEn}
          </p>
          <span className="text-xs font-bold text-emerald-200 bg-emerald-500/15 border border-emerald-400/25 px-3 py-1 rounded-xl shrink-0 self-start sm:self-auto">
            {currentLang === 'mr' ? currentRegion.districtsMr : currentRegion.districtsEn}
          </span>
        </div>
      </div>

      {/* Dark Glass Filter & Search Bar */}
      <div className="glass-crystal-dark rounded-[24px] p-3.5 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between text-white">
        <div className="bg-black/25 border border-white/12 p-1 rounded-2xl flex items-center gap-1 overflow-x-auto no-scrollbar text-xs">
          {[
            { id: 'all' as const, labelMr: `सर्व (${formatNum(regionSpecies.length)})`, labelEn: `All (${regionSpecies.length})`, icon: Layers },
            { id: 'grass' as const, labelMr: 'गवत', labelEn: 'Grass', icon: Sprout },
            { id: 'legume' as const, labelMr: 'द्विदल', labelEn: 'Legume', icon: Leaf },
            { id: 'medicinal' as const, labelMr: 'वनौषधी', labelEn: 'Medicinal', icon: HeartPulse },
            { id: 'tree' as const, labelMr: 'वनवृक्ष', labelEn: 'Trees', icon: Trees }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = typeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`min-h-[38px] px-3 rounded-xl font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  active ? 'bg-emerald-500 text-[#042114] shadow-xs' : 'text-emerald-100/85 hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{currentLang === 'mr' ? tab.labelMr : tab.labelEn}</span>
              </button>
            );
          })}
        </div>

        <div className="relative min-w-0 w-full sm:w-auto sm:min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-300/90 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={
              currentLang === 'mr' ? 'या प्रदेशातील प्रजाती शोधा...' : 'Search species in region...'
            }
            className="w-full min-h-[42px] pl-10 pr-3.5 text-xs font-medium rounded-xl glass-canopy-input text-white placeholder:text-emerald-100/50 focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
          />
        </div>
      </div>

      {/* Species Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {regionSpecies.map((sp) => {
          const curatedPhoto = getCuratedPhotoForSpecies(sp.id, sp.scientificName);
          const photoUrl = healthMonitor.resolveBestImageForSpecies(sp, cachedPhotos);
          const svgFallback = generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName);
          const primarySrc = photoUrl || curatedPhoto?.thumbnailUrl || curatedPhoto?.photoUrl || svgFallback;
          const fallbackSrcs = Array.from(
            new Set([curatedPhoto?.thumbnailUrl, curatedPhoto?.photoUrl, svgFallback].filter((u): u is string => Boolean(u) && u !== primarySrc))
          );
          const isTree = sp.plantType === 'tree';
          const isMedicinal = sp.plantType === 'medicinal';
          const isLegume = !isTree && !isMedicinal && (sp.plantType === 'legume' || sp.family.includes('Fabaceae'));

          return (
            <div
              key={sp.id}
              onClick={() => onSelectSpecies(sp)}
              className="glass-crystal-dark glass-crystal-dark-hover rounded-[24px] overflow-hidden cursor-pointer flex flex-col justify-between group text-white"
            >
              <div>
                <div className="relative h-36 bg-[#0A2618] overflow-hidden">
                  <CachedImg
                    src={primarySrc}
                    speciesId={sp.id}
                    fallbackSrcs={fallbackSrcs}
                    alt={sp.marathiName}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/55 to-transparent" />
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span
                      className={`text-xs font-extrabold px-2.5 py-0.5 rounded-lg backdrop-blur-md border border-white/15 ${
                        isTree
                          ? 'bg-amber-900/90 text-amber-100'
                          : isMedicinal
                          ? 'bg-teal-900/90 text-teal-100'
                          : isLegume
                          ? 'bg-lime-900/90 text-lime-100'
                          : 'bg-[#0C3522]/90 text-emerald-100'
                      }`}
                    >
                      {isTree
                        ? currentLang === 'mr' ? 'वनवृक्ष' : 'Forest Tree'
                        : isMedicinal
                        ? currentLang === 'mr' ? 'वनौषधी' : 'Medicinal'
                        : isLegume
                        ? currentLang === 'mr' ? 'द्विदल' : 'Legume'
                        : currentLang === 'mr' ? 'गवत' : 'Grass'}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-1.5">
                  <div>
                    <h4 className="text-sm font-extrabold text-white group-hover:text-emerald-300 transition-colors">
                      {currentLang === 'en' ? sp.englishName : sp.marathiName}
                    </h4>
                    <p className="text-xs italic text-emerald-300/90 font-semibold">
                      {sp.scientificName}
                    </p>
                  </div>

                  <p className="text-xs text-emerald-100/75 line-clamp-2 leading-snug">
                    {getConciseSnippet(sp.keyDiagnosticFeatures, 88)}
                  </p>
                </div>
              </div>

              <div className="px-4 py-2.5 bg-white/[0.05] border-t border-white/10 flex items-center justify-between text-xs font-extrabold text-emerald-300 group-hover:bg-emerald-500/15 transition-colors">
                <span>{currentLang === 'mr' ? 'सविस्तर माहिती व बियाणे' : 'Details & Seed Info'}</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          );
        })}

        {regionSpecies.length === 0 && (
          <div className="col-span-full glass-crystal-dark rounded-[24px] p-8 text-center text-sm font-semibold text-emerald-100/80">
            {currentLang === 'mr'
              ? 'या प्रदेशात शोध निकषांशी जुळणारी प्रजाती सापडली नाही.'
              : 'No matching species found for this region.'}
          </div>
        )}
      </div>
    </div>
  );
};
