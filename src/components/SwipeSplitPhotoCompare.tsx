import React, { useRef, useState } from 'react';
import { MoveHorizontal, ArrowLeftRight, RotateCcw } from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import { CachedImg } from './CachedImg';

interface SwipeSplitPhotoCompareProps {
  firstSpecies: GrassSpecies;
  secondSpecies: GrassSpecies;
  photo1: string;
  fallback1: string;
  photo2: string;
  fallback2: string;
  diffCount: number;
  currentLang: Language;
}

/**
 * Interactive Visual "Swipe-to-Split" Look-Alike Comparison Slider.
 * Lets forest staff drag a crisp vertical curtain across Species 1 vs. Species 2
 * to visually inspect inflorescence, spikelets, leaves, bark, or caps side-by-side.
 */
export const SwipeSplitPhotoCompare: React.FC<SwipeSplitPhotoCompareProps> = ({
  firstSpecies,
  secondSpecies,
  photo1,
  fallback1,
  photo2,
  fallback2,
  diffCount,
  currentLang
}) => {
  const [splitPercent, setSplitPercent] = useState(50);
  const [isSwapped, setIsSwapped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const leftSpecies = isSwapped ? secondSpecies : firstSpecies;
  const rightSpecies = isSwapped ? firstSpecies : secondSpecies;
  const leftPhoto = isSwapped ? photo2 : photo1;
  const leftFallback = isSwapped ? fallback2 : fallback1;
  const rightPhoto = isSwapped ? photo1 : photo2;
  const rightFallback = isSwapped ? fallback1 : fallback2;

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.max(5, Math.min(95, Math.round(raw * 10) / 10)));
  };

  return (
    <div className="rounded-2xl border border-white/14 bg-black/30 overflow-hidden space-y-2 p-2.5 sm:p-3">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
            <MoveHorizontal className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span>
              {currentLang === 'mr'
                ? 'स्वाइप-टू-स्प्लिट फोटो तुलना'
                : currentLang === 'hi'
                ? 'स्वाइप-टू-स्प्लिट फोटो तुलना'
                : 'Swipe-to-Split Visual Compare'}
            </span>
          </span>
          {diffCount > 0 && (
            <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-300/35 text-amber-200 text-[11px] font-bold tabular-nums">
              {currentLang === 'mr'
                ? `${diffCount} भिन्न लक्षणे`
                : currentLang === 'hi'
                ? `${diffCount} भिन्न लक्षण`
                : `${diffCount} key diffs`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsSwapped((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 min-h-[32px] rounded-lg bg-white/10 hover:bg-white/18 border border-white/15 text-[11px] font-bold text-emerald-100 cursor-pointer transition-colors whitespace-nowrap"
            title={currentLang === 'mr' ? 'बाजू अदलाबदल करा' : 'Swap left and right photos'}
          >
            <ArrowLeftRight className="w-3 h-3 text-emerald-300" />
            <span>{currentLang === 'mr' ? 'अदलाबदल' : currentLang === 'hi' ? 'बदलें' : 'Swap'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSplitPercent(50)}
            className="inline-flex items-center gap-1 px-2 min-h-[32px] rounded-lg bg-white/10 hover:bg-white/18 border border-white/15 text-[11px] font-bold text-emerald-100 cursor-pointer transition-colors whitespace-nowrap"
            title={currentLang === 'mr' ? 'मध्यभागी आणा' : 'Reset to 50/50'}
          >
            <RotateCcw className="w-3 h-3 text-amber-300" />
            <span className="tabular-nums">50%</span>
          </button>
        </div>
      </div>

      {/* Interactive Split Photo Stage */}
      <div
        ref={containerRef}
        data-no-species-swipe="true"
        onPointerDown={(e) => {
          setIsDragging(true);
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!isDragging) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={(e) => {
          setIsDragging(false);
          try {
            (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }}
        onPointerCancel={() => setIsDragging(false)}
        className="interactive-canvas-surface relative w-full h-56 sm:h-72 rounded-xl overflow-hidden bg-[#06180F] border border-white/15 select-none touch-none cursor-ew-resize"
      >
        {/* Base Layer: Right Species */}
        <CachedImg
          src={rightPhoto}
          fallbackSrcs={[rightFallback]}
          speciesId={rightSpecies.id}
          alt={rightSpecies.marathiName}
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Clipped Top Layer: Left Species */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          <CachedImg
            src={leftPhoto}
            fallbackSrcs={[leftFallback]}
            speciesId={leftSpecies.id}
            alt={leftSpecies.marathiName}
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Scrim Gradients for Crisp Legibility */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

        {/* Left Species Label */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 max-w-[44%] bg-[#061810]/92 border border-emerald-400/40 rounded-xl px-2.5 py-1">
          <p className="text-[11px] font-extrabold text-emerald-300 truncate leading-tight">
            {currentLang === 'en' ? leftSpecies.englishName : leftSpecies.marathiName}
          </p>
          <p className="text-[10px] italic text-white/80 truncate leading-tight">
            {leftSpecies.scientificName}
          </p>
        </div>

        {/* Right Species Label */}
        <div className="pointer-events-none absolute bottom-2.5 right-2.5 max-w-[44%] bg-[#061810]/92 border border-amber-400/40 rounded-xl px-2.5 py-1 text-right">
          <p className="text-[11px] font-extrabold text-amber-300 truncate leading-tight">
            {currentLang === 'en' ? rightSpecies.englishName : rightSpecies.marathiName}
          </p>
          <p className="text-[10px] italic text-white/80 truncate leading-tight">
            {rightSpecies.scientificName}
          </p>
        </div>

        {/* Vertical Curtain Divider & Tactile Drag Knob */}
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.85)]"
          style={{ left: `${splitPercent}%`, transform: 'translateX(-50%)' }}
        >
          <div
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center border-2 border-white shadow-xl transition-transform ${
              isDragging
                ? 'bg-emerald-400 text-[#042114] scale-110'
                : 'bg-[#082417]/90 text-white'
            }`}
          >
            <MoveHorizontal className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Accessible Range Slider Fallback for Keyboard & Fine Precision */}
      <div className="flex items-center gap-2.5 px-1">
        <span className="text-[11px] font-semibold text-emerald-200/80 truncate max-w-[30%]">
          {currentLang === 'en' ? leftSpecies.englishName : leftSpecies.marathiName}
        </span>
        <input
          type="range"
          min={5}
          max={95}
          value={Math.round(splitPercent)}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label={currentLang === 'mr' ? 'फोटो तुलना स्लायडर' : 'Photo split slider'}
          className="flex-1 accent-emerald-400 cursor-pointer h-1.5"
        />
        <span className="text-[11px] font-semibold text-amber-200/80 truncate max-w-[30%] text-right">
          {currentLang === 'en' ? rightSpecies.englishName : rightSpecies.marathiName}
        </span>
      </div>
    </div>
  );
};
