import React, { useMemo } from 'react';
import { GitCompare, ArrowRightLeft } from 'lucide-react';
import { GrassSpecies, GrassPhoto, Language } from '../types';
import { findClosestLookAlikes, LookAlikeMatch } from '../utils/lookAlikeHelper';
import { healthMonitor } from '../services/healthMonitor';
import { generateBotanicalSvg } from '../utils/grassVisuals';
import { CachedImg } from './CachedImg';

interface LookAlikeCompareCardProps {
  species: GrassSpecies;
  allSpecies: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  onCompareWith: (primary: GrassSpecies, lookAlike: GrassSpecies) => void;
}

const getBadgeMeta = (badgeType: LookAlikeMatch['badgeType'], lang: Language) => {
  switch (badgeType) {
    case 'weed_vs_native':
      return {
        label: lang === 'mr' ? 'तण विरुद्ध देशी' : lang === 'hi' ? 'खरपतवार बनाम देसी' : 'Invasive vs Native',
        className: 'bg-rose-100 text-rose-900 border-rose-200'
      };
    case 'same_genus':
      return {
        label: lang === 'mr' ? 'समान वंश (Same Genus)' : lang === 'hi' ? 'समान वंश' : 'Congeneric Taxon',
        className: 'bg-emerald-100 text-emerald-900 border-emerald-200'
      };
    case 'explicit':
      return {
        label: lang === 'mr' ? 'प्रमुख समरूप प्रजाती' : lang === 'hi' ? 'प्रमुख समरूप प्रजाति' : 'Primary Look-Alike',
        className: 'bg-amber-100 text-amber-950 border-amber-300'
      };
    default:
      return {
        label: lang === 'mr' ? 'समरूप क्षेत्रीय प्रजाती' : lang === 'hi' ? 'समरूप क्षेत्रीय प्रजाति' : 'Field Look-Alike',
        className: 'bg-teal-100 text-teal-900 border-teal-200'
      };
  }
};

export const LookAlikeCompareCard: React.FC<LookAlikeCompareCardProps> = ({
  species,
  allSpecies,
  cachedPhotos,
  currentLang,
  onCompareWith
}) => {
  const matches = useMemo(
    () => findClosestLookAlikes(species, allSpecies, 3),
    [species, allSpecies]
  );

  if (matches.length === 0) return null;

  const primary = matches[0];
  const others = matches.slice(1);
  const badge = getBadgeMeta(primary.badgeType, currentLang);

  const primaryPhoto = healthMonitor.resolveBestImageForSpecies(primary.species, cachedPhotos);
  const primaryFallback = generateBotanicalSvg(
    primary.species.inflorescenceLook,
    primary.species.marathiName,
    primary.species.scientificName
  );

  const reasonText =
    currentLang === 'mr'
      ? primary.reasonMr
      : currentLang === 'hi'
      ? primary.reasonHi
      : primary.reasonEn;

  return (
    <div className="bg-gradient-to-br from-amber-50/85 via-white/90 to-emerald-50/75 rounded-2xl p-4 border border-amber-500/25 shadow-2xs space-y-3 animate-in fade-in duration-150">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-amber-500/18 text-amber-900 flex items-center justify-center shrink-0">
            <GitCompare className="w-4 h-4" />
          </span>
          <h4 className="text-[11px] sm:text-xs font-extrabold text-[#14452F] uppercase tracking-wider">
            {currentLang === 'mr'
              ? 'सारख्या दिसणाऱ्या प्रजातीशी झटपट तुलना'
              : currentLang === 'hi'
              ? 'मिलती-जुलती प्रजाति से तुरंत तुलना'
              : 'One-Tap Look-Alike Comparison'}
          </h4>
        </div>

        <span className={`px-2.5 py-0.5 rounded-lg border text-[10.5px] font-extrabold ${badge.className}`}>
          {badge.label}
        </span>
      </div>

      {/* Primary Look-Alike Row */}
      <div className="bg-white/90 rounded-xl p-3 border border-[#14452F]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-14 h-14 rounded-xl overflow-hidden bg-emerald-50 border border-[#14452F]/10 shrink-0 shadow-2xs">
            <CachedImg
              src={primaryPhoto}
              alt={primary.species.marathiName}
              referrerPolicy="no-referrer"
              fallback={
                <img
                  src={primaryFallback}
                  alt={primary.species.marathiName}
                  className="w-full h-full object-cover"
                />
              }
              className="w-full h-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold text-[#0E291A] truncate">
              {currentLang === 'en' ? primary.species.englishName : primary.species.marathiName}
            </p>
            <p className="text-[11.5px] italic font-semibold text-emerald-800 truncate">
              {primary.species.scientificName}
            </p>
            <p className="text-[11.5px] text-[#3F5C4B] font-medium mt-0.5 leading-snug line-clamp-2">
              {reasonText}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onCompareWith(species, primary.species)}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#14452F] hover:bg-[#0D3221] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors shrink-0 cursor-pointer"
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>
            {currentLang === 'mr'
              ? 'शेजारी तुलना करा'
              : currentLang === 'hi'
              ? 'तुलना करें'
              : 'Compare Side-by-Side'}
          </span>
        </button>
      </div>

      {/* Runner-Up One-Tap Look-Alikes */}
      {others.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[11px] font-bold text-[#496957] mr-0.5">
            {currentLang === 'mr' ? 'इतर सारख्या प्रजाती:' : currentLang === 'hi' ? 'अन्य समान प्रजातियाँ:' : 'Also compare:'}
          </span>
          {others.map((item) => (
            <button
              key={item.species.id}
              type="button"
              onClick={() => onCompareWith(species, item.species)}
              className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white/85 hover:bg-emerald-50 border border-[#14452F]/15 text-[11px] font-bold text-[#14452F] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <GitCompare className="w-3 h-3 text-amber-700 shrink-0" />
              <span className="truncate max-w-[160px]">
                {currentLang === 'en' ? item.species.englishName : item.species.marathiName}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
