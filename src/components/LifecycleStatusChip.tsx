import React, { useMemo } from 'react';
import { Flower2, Sprout, Wheat, Sparkles, Leaf, Calendar } from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import { getSpeciesLifecycleStatus, LifecycleStage } from '../utils/seedHarvestHelper';

interface LifecycleStatusChipProps {
  species: GrassSpecies;
  currentLang: Language;
  onJumpToCalendar?: () => void;
}

const STAGE_STYLES: Record<
  LifecycleStage,
  {
    chip: string;
    iconWrap: string;
    label: string;
    sub: string;
  }
> = {
  flowering: {
    chip: 'bg-pink-500/18 hover:bg-pink-500/26 border-pink-300/45 text-pink-50 shadow-[0_0_22px_-4px_rgba(244,114,182,0.52),inset_0_1px_0_rgba(255,255,255,0.24)]',
    iconWrap: 'bg-pink-400/25 text-pink-200 border border-pink-300/35',
    label: 'text-pink-50',
    sub: 'text-pink-100/85'
  },
  fruiting: {
    chip: 'bg-amber-400/18 hover:bg-amber-400/26 border-amber-300/45 text-amber-50 shadow-[0_0_22px_-4px_rgba(251,191,36,0.48),inset_0_1px_0_rgba(255,255,255,0.24)]',
    iconWrap: 'bg-amber-400/25 text-amber-200 border border-amber-300/35',
    label: 'text-amber-50',
    sub: 'text-amber-100/85'
  },
  flowering_and_fruiting: {
    chip: 'bg-emerald-400/18 hover:bg-emerald-400/26 border-emerald-300/50 text-emerald-50 shadow-[0_0_24px_-4px_rgba(52,211,153,0.55),inset_0_1px_0_rgba(255,255,255,0.26)]',
    iconWrap: 'bg-emerald-400/25 text-emerald-200 border border-emerald-300/40',
    label: 'text-white',
    sub: 'text-emerald-100/90'
  },
  vegetative: {
    chip: 'bg-white/[0.08] hover:bg-white/[0.13] border-white/22 text-emerald-100 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.16)]',
    iconWrap: 'bg-emerald-500/18 text-emerald-300 border border-emerald-400/25',
    label: 'text-emerald-50',
    sub: 'text-emerald-200/80'
  }
};

export const LifecycleStatusChip: React.FC<LifecycleStatusChipProps> = ({
  species,
  currentLang,
  onJumpToCalendar
}) => {
  const status = useMemo(
    () => getSpeciesLifecycleStatus(species, currentLang),
    [species, currentLang]
  );

  const style = STAGE_STYLES[status.stage];
  const isTreeOrMedicinal = species.plantType === 'tree' || species.plantType === 'medicinal';

  const handleClick = () => {
    if (onJumpToCalendar) {
      onJumpToCalendar();
      return;
    }
    document
      .getElementById('annual-phenology-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const renderIcon = () => {
    switch (status.stage) {
      case 'flowering':
        return <Flower2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'fruiting':
        return isTreeOrMedicinal ? (
          <Sprout className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Wheat className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        );
      case 'flowering_and_fruiting':
        return <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'vegetative':
      default:
        return <Leaf className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    }
  };

  const ariaLabel =
    currentLang === 'mr'
      ? `सध्याची जीवनचक्र स्थिती: ${status.label} (${status.sublabel}). वार्षिक हंगाम चक्र पहा.`
      : currentLang === 'hi'
      ? `वर्तमान जीवनचक्र स्थिति: ${status.label} (${status.sublabel})। वार्षिक ऋतु चक्र देखें।`
      : `Current lifecycle status: ${status.label} (${status.sublabel}). Jump to annual phenology calendar.`;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      className={`group inline-flex items-center gap-2.5 max-w-full min-h-[40px] pl-2 pr-3.5 py-1.5 rounded-2xl border backdrop-blur-md transition-[transform,background-color,border-color,box-shadow] duration-200 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/80 ${style.chip}`}
    >
      <span className={`w-6 h-6 rounded-xl flex items-center justify-center shrink-0 ${style.iconWrap}`}>
        {renderIcon()}
      </span>

      <span className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-left min-w-0">
        <span className={`text-xs sm:text-sm font-bold leading-none whitespace-nowrap ${style.label}`}>
          {status.label}
        </span>
        <span className="text-white/30 text-xs select-none" aria-hidden="true">
          ·
        </span>
        <span className={`inline-flex items-center gap-1 text-xs font-medium leading-none truncate ${style.sub}`}>
          <Calendar className="w-3 h-3 opacity-80 shrink-0" aria-hidden="true" />
          <span className="truncate">{status.sublabel}</span>
        </span>
      </span>
    </button>
  );
};
