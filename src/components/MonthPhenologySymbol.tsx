import React from 'react';
import {
  Flower2,
  Sprout,
  Wheat,
  CloudRain,
  Sun,
  Sparkles
} from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import { MONTHS_DATA, MonthInfo, MonthSymbolType } from '../utils/seasonalMonthFilter';
import {
  getFloweringMonthNumbers,
  getSeedHarvestMonthNumbers,
  getSeedHarvestMonths,
  formatMonthNumbersLabel
} from '../utils/seedHarvestHelper';

interface MonthSymbolIconProps {
  symbolType: MonthSymbolType;
  className?: string;
  active?: boolean;
}

export const MonthSymbolIcon: React.FC<MonthSymbolIconProps> = ({
  symbolType,
  className = 'w-4 h-4',
  active = false
}) => {
  switch (symbolType) {
    case 'peak_bloom':
      return <Flower2 className={`${className} ${active ? 'text-[#051B10]' : 'text-pink-300'}`} />;
    case 'early_bloom':
      return <Flower2 className={`${className} ${active ? 'text-[#051B10]' : 'text-amber-300'}`} />;
    case 'wild_fruit':
      return <Sun className={`${className} ${active ? 'text-[#051B10]' : 'text-orange-300'}`} />;
    case 'monsoon_sow':
      return <CloudRain className={`${className} ${active ? 'text-[#051B10]' : 'text-sky-300'}`} />;
    case 'fresh_sprout':
      return <Sprout className={`${className} ${active ? 'text-[#051B10]' : 'text-emerald-300'}`} />;
    case 'bloom_and_seed':
      return <Sparkles className={`${className} ${active ? 'text-[#051B10]' : 'text-amber-300'}`} />;
    case 'seed_harvest':
    default:
      return <Wheat className={`${className} ${active ? 'text-[#051B10]' : 'text-amber-300'}`} />;
  }
};

export function getMonthSpecialTag(m: MonthInfo, lang: Language): string {
  return lang === 'mr' ? m.specialTagMr : lang === 'hi' ? m.specialTagHi : m.specialTagEn;
}

export const PhenologySymbolLegend: React.FC<{ currentLang: Language; className?: string; compact?: boolean }> = ({
  currentLang,
  className = '',
  compact = false
}) => {
  const items: Array<{ icon: React.ReactNode; label: string }> = [
    {
      icon: <CloudRain className="w-3.5 h-3.5 text-sky-300 shrink-0" />,
      label: currentLang === 'mr' ? 'मान्सून पेरणी' : currentLang === 'hi' ? 'मानसून बुवाई' : 'Monsoon Sow'
    },
    {
      icon: <Sprout className="w-3.5 h-3.5 text-emerald-300 shrink-0" />,
      label: currentLang === 'mr' ? 'नवी पालवी' : currentLang === 'hi' ? 'नए अंकुर' : 'Fresh Shoots'
    },
    {
      icon: <Flower2 className="w-3.5 h-3.5 text-pink-300 shrink-0" />,
      label: currentLang === 'mr' ? 'फुलोरा काळ' : currentLang === 'hi' ? 'पुष्पन काल' : 'Flowering'
    },
    {
      icon: <Sun className="w-3.5 h-3.5 text-orange-300 shrink-0" />,
      label: currentLang === 'mr' ? 'रानफळे' : currentLang === 'hi' ? 'वन फल' : 'Wild Fruits'
    },
    {
      icon: <Wheat className="w-3.5 h-3.5 text-amber-300 shrink-0" />,
      label: currentLang === 'mr' ? 'बीज संकलन' : currentLang === 'hi' ? 'बीज संग्रह' : 'Seed Harvest'
    }
  ];

  return (
    <div className={`flex flex-wrap items-center ${compact ? 'gap-x-2.5 gap-y-1 text-xs' : 'gap-x-3.5 gap-y-1.5 text-xs'} text-emerald-100/85 ${className}`}>
      {items.map((it, idx) => (
        <span key={idx} className="inline-flex items-center gap-1.5">
          {it.icon}
          <span className="font-medium">{it.label}</span>
        </span>
      ))}
    </div>
  );
};

interface SpeciesAnnualPhenologyStripProps {
  species: GrassSpecies;
  currentLang: Language;
}

/**
 * 12-Month Visual Phenology Strip shown inside SpeciesDetail so users immediately see
 * WHICH months are special for this species and WHY (Flowering vs Seed/Fruit vs Both).
 */
export const SpeciesAnnualPhenologyStrip: React.FC<SpeciesAnnualPhenologyStripProps> = ({
  species,
  currentLang
}) => {
  const isTree = species.plantType === 'tree';
  const flowMonths = new Set(getFloweringMonthNumbers(species));
  const seedMonths = new Set(getSeedHarvestMonthNumbers(species));

  const monthPhases = MONTHS_DATA.map((m) => {
    const inFlow = flowMonths.has(m.id);
    const inSeed = seedMonths.has(m.id);

    if (inFlow && inSeed) return { month: m, phase: 'both' as const };
    if (inSeed) return { month: m, phase: 'seed' as const };
    if (inFlow) return { month: m, phase: 'flower' as const };
    return { month: m, phase: 'rest' as const };
  });

  const activeCount = monthPhases.filter((p) => p.phase !== 'rest').length;
  if (activeCount === 0) return null;

  const currentMonthId = new Date().getMonth() + 1;
  const flowSummaryLabel = formatMonthNumbersLabel(Array.from(flowMonths), currentLang);
  const seedSummaryLabel = getSeedHarvestMonths(species, currentLang);

  return (
    <div id="annual-phenology-section" className="scroll-mt-20 bg-white/[0.06] rounded-2xl p-4 border border-white/12 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-white flex items-center gap-2">
          <Flower2 className="w-4 h-4 text-pink-300 shrink-0" />
          <span>
            {currentLang === 'mr'
              ? 'वार्षिक हंगाम चक्र (कोणत्या महिन्यात काय विशेष?)'
              : currentLang === 'hi'
              ? 'वार्षिक ऋतु चक्र (किस महीने क्या विशेष?)'
              : 'Annual Month-by-Month Cycle (What Each Month Signals)'}
          </span>
        </span>
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-emerald-100/85">
          <span className="inline-flex items-center gap-1">
            <Flower2 className="w-3.5 h-3.5 text-pink-300" />
            <span>{currentLang === 'mr' ? 'फुलोरा' : currentLang === 'hi' ? 'पुष्पन' : 'Bloom'}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Wheat className="w-3.5 h-3.5 text-amber-300" />
            <span>
              {isTree
                ? (currentLang === 'mr' ? 'फळ/बिया' : currentLang === 'hi' ? 'फल/बीज' : 'Fruit/Seed')
                : (currentLang === 'mr' ? 'बीज हंगाम' : currentLang === 'hi' ? 'बीज काल' : 'Seed Window')}
            </span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span>{currentLang === 'mr' ? 'दोन्ही' : currentLang === 'hi' ? 'दोनों' : 'Both'}</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
        {monthPhases.map(({ month, phase }) => {
          const isCurrentMonth = month.id === currentMonthId;
          const shortName =
            currentLang === 'mr' ? month.shortMr : currentLang === 'hi' ? month.shortHi : month.shortEn;
          const phaseTitle =
            phase === 'both'
              ? currentLang === 'mr'
                ? 'फुलोरा व बीज/फळ दोन्ही'
                : 'Flowering & Seed/Fruit'
              : phase === 'flower'
              ? currentLang === 'mr'
                ? 'फुलोरा काळ'
                : 'Flowering Month'
              : phase === 'seed'
              ? currentLang === 'mr'
                ? isTree ? 'फळधारणा व बीज काळ' : 'बीज संकलन काळ'
                : isTree ? 'Fruiting / Seed Month' : 'Seed Harvest Month'
              : currentLang === 'mr'
              ? 'शाकीय / विश्रांती काळ'
              : 'Vegetative / Dormant';

          const currentGlow = isCurrentMonth
            ? phase === 'both'
              ? 'ring-1 ring-emerald-300/80 shadow-[0_0_16px_-3px_rgba(52,211,153,0.65)]'
              : phase === 'flower'
              ? 'ring-1 ring-pink-300/80 shadow-[0_0_16px_-3px_rgba(244,114,182,0.65)]'
              : phase === 'seed'
              ? 'ring-1 ring-amber-300/80 shadow-[0_0_16px_-3px_rgba(251,191,36,0.65)]'
              : 'ring-1 ring-white/50 bg-white/[0.10] text-white'
            : '';

          return (
            <div
              key={month.id}
              title={`${currentLang === 'mr' ? month.nameMr : month.nameEn}: ${phaseTitle}${isCurrentMonth ? (currentLang === 'mr' ? ' (चालू महिना)' : ' (Current Month)') : ''}`}
              className={`relative rounded-xl py-2 px-1 flex flex-col items-center justify-center gap-1 border text-center transition-colors ${
                phase === 'both'
                  ? 'bg-emerald-500/20 border-emerald-400/45 text-white'
                  : phase === 'flower'
                  ? 'bg-pink-500/18 border-pink-400/40 text-pink-100'
                  : phase === 'seed'
                  ? 'bg-amber-500/20 border-amber-400/45 text-amber-100'
                  : 'bg-white/[0.03] border-white/8 text-emerald-100/45'
              } ${currentGlow}`}
            >
              {isCurrentMonth && (
                <span className="text-[9px] font-bold uppercase tracking-wider leading-none text-white/95">
                  {currentLang === 'mr' ? 'आता' : currentLang === 'hi' ? 'अभी' : 'Now'}
                </span>
              )}
              <span className="text-xs font-bold leading-none">{shortName}</span>
              <span className="h-4 flex items-center justify-center">
                {phase === 'both' ? (
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                ) : phase === 'flower' ? (
                  <Flower2 className="w-3.5 h-3.5 text-pink-300" />
                ) : phase === 'seed' ? (
                  <Wheat className="w-3.5 h-3.5 text-amber-300" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                )}
              </span>
            </div>
          );
        })}
      </div>

      {/* Explicit Flowering vs Seed/Fruit timing summary matching Quick Facts */}
      <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-pink-500/15 border border-pink-400/30 text-pink-100 font-semibold">
          <Flower2 className="w-3.5 h-3.5 text-pink-300 shrink-0" />
          <span>
            {currentLang === 'mr' ? 'फुलोरा:' : currentLang === 'hi' ? 'पुष्पन:' : 'Bloom:'} {flowSummaryLabel}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/18 border border-amber-400/35 text-amber-100 font-semibold">
          <Wheat className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>
            {isTree
              ? currentLang === 'mr'
                ? 'फळे/बिया:'
                : currentLang === 'hi'
                ? 'फल/बीज:'
                : 'Fruit/Seed:'
              : currentLang === 'mr'
              ? 'बीज संकलन:'
              : currentLang === 'hi'
              ? 'बीज संग्रह:'
              : 'Seed Harvest:'}{' '}
            {seedSummaryLabel}
          </span>
        </span>
      </div>
    </div>
  );
};
