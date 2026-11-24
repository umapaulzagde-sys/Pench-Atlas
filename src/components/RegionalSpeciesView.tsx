import React, { useState, useMemo } from 'react';
import { MapPin, Search, ChevronRight, Sprout, Trees, Leaf, HeartPulse, Layers } from 'lucide-react';
import { GrassSpecies, GrassPhoto, Language } from '../types';
import { healthMonitor } from '../services/healthMonitor';
import { generateBotanicalSvg } from '../utils/grassVisuals';
import { getCuratedPhotoForSpecies } from '../data/speciesPhotoIndex';
import { toMarathiNumerals } from '../utils/translationEngine';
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

  const regionSpecies = useMemo(() => {
    const keywords = currentRegion.keywords.map((k) => k.toLowerCase());

    return species.filter((sp) => {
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

      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        return (
          sp.marathiName.toLowerCase().includes(query) ||
          sp.scientificName.toLowerCase().includes(query) ||
          sp.englishName.toLowerCase().includes(query) ||
          sp.localNames.some((l) => l.toLowerCase().includes(query))
        );
      }

      return true;
    });
  }, [species, currentRegion, typeFilter, searchTerm]);

  const formatNum = (n: number) => (currentLang === 'en' ? String(n) : toMarathiNumerals(n));

  return (
    <div className="space-y-4">
      {/* Modular 5-Region Glass Selector + Active Zone Summary */}
      <div className="glass-card rounded-[26px] p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100/90 text-amber-900 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-[#0F2419]">
              {currentLang === 'mr' ? 'महाराष्ट्रातील विभाग निवडा' : 'Select Maharashtra Region'}
            </h3>
          </div>
          <span className="text-xs font-extrabold text-[#14452F] bg-[#E4F0E9] px-2.5 py-1 rounded-xl tabular-nums">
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
                    ? 'bg-[#14452F] text-white border-[#14452F] shadow-sm'
                    : 'bg-white/75 hover:bg-white text-[#1E3326] border-white/95'
                }`}
              >
                <span className="font-extrabold text-xs line-clamp-1">
                  {currentLang === 'mr' ? region.nameMr : region.nameEn}
                </span>
                <span className={`text-[10.5px] mt-1 line-clamp-1 ${isSelected ? 'text-emerald-100/85' : 'text-[#4C6254]'}`}>
                  {currentLang === 'mr' ? region.districtsMr : region.districtsEn}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean Integrated Region Context Strip (No Heavy Duplicate Banner) */}
        <div className="bg-white/75 rounded-2xl p-3.5 border border-white/95 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-xs text-[#263C2E] leading-relaxed font-medium">
            {currentLang === 'mr' ? currentRegion.descriptionMr : currentRegion.descriptionEn}
          </p>
          <span className="text-[11px] font-bold text-[#1E563B] bg-[#E4F0E9] px-3 py-1 rounded-xl shrink-0 self-start sm:self-auto">
            {currentLang === 'mr' ? currentRegion.districtsMr : currentRegion.districtsEn}
          </span>
        </div>
      </div>

      {/* Frosted Filter & Search Bar */}
      <div className="glass-card rounded-[24px] p-3.5 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="glass-segmented p-1 rounded-2xl flex items-center gap-1 overflow-x-auto no-scrollbar text-xs">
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
                  active ? 'bg-[#14452F] text-white shadow-xs' : 'text-[#263C2E] hover:bg-white/75'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{currentLang === 'mr' ? tab.labelMr : tab.labelEn}</span>
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[230px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#465E4F]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={
              currentLang === 'mr' ? 'या प्रदेशातील प्रजाती शोधा...' : 'Search species in region...'
            }
            className="w-full min-h-[42px] pl-10 pr-3.5 text-xs font-medium rounded-xl border border-[#14452F]/15 focus:outline-none focus:ring-2 focus:ring-[#14452F] bg-white/85 text-[#0F2419]"
          />
        </div>
      </div>

      {/* Species Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {regionSpecies.map((sp) => {
          const curatedPhoto = getCuratedPhotoForSpecies(sp.id, sp.scientificName);
          const photoUrl = healthMonitor.resolveBestImageForSpecies(sp, cachedPhotos);
          const svgFallback = generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName);
          const isTree = sp.plantType === 'tree';
          const isMedicinal = sp.plantType === 'medicinal';
          const isLegume = !isTree && !isMedicinal && (sp.plantType === 'legume' || sp.family.includes('Fabaceae'));

          return (
            <div
              key={sp.id}
              onClick={() => onSelectSpecies(sp)}
              className="glass-card glass-card-hover rounded-[24px] overflow-hidden cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-36 bg-[#E4F0E9] overflow-hidden">
                  <CachedImg
                    src={photoUrl || curatedPhoto?.thumbnailUrl || svgFallback}
                    alt={sp.marathiName}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    fallback={<img src={svgFallback} alt={sp.marathiName} className="w-full h-full object-cover" />}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span
                      className={`text-[10.5px] font-extrabold px-2.5 py-0.5 rounded-lg backdrop-blur-md ${
                        isTree
                          ? 'bg-amber-900/90 text-white'
                          : isMedicinal
                          ? 'bg-teal-800/90 text-white'
                          : isLegume
                          ? 'bg-amber-700/90 text-white'
                          : 'bg-[#14452F]/90 text-white'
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
                    <h4 className="text-sm font-extrabold text-[#0F2419] group-hover:text-[#14452F] transition-colors">
                      {currentLang === 'en' ? sp.englishName : sp.marathiName}
                    </h4>
                    <p className="text-xs italic text-[#1E563B] font-semibold">
                      {sp.scientificName}
                    </p>
                  </div>

                  <p className="text-xs text-[#465E4F] line-clamp-2 leading-snug">
                    {getConciseSnippet(sp.keyDiagnosticFeatures, 88)}
                  </p>
                </div>
              </div>

              <div className="px-4 py-2.5 bg-white/60 border-t border-[#14452F]/10 flex items-center justify-between text-xs font-extrabold text-[#14452F] group-hover:bg-[#E4F0E9]/70 transition-colors">
                <span>{currentLang === 'mr' ? 'सविस्तर माहिती व बियाणे' : 'Details & Seed Info'}</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          );
        })}

        {regionSpecies.length === 0 && (
          <div className="col-span-full glass-card rounded-[24px] p-8 text-center text-sm font-semibold text-[#465E4F]">
            {currentLang === 'mr'
              ? 'या प्रदेशात शोध निकषांशी जुळणारी प्रजाती सापडली नाही.'
              : 'No matching species found for this region.'}
          </div>
        )}
      </div>
    </div>
  );
};
