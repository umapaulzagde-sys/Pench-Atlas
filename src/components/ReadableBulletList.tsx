import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Language } from '../types';
import { splitToReadableBullets } from '../utils/readableBullets';
import { toMarathiNumerals } from '../utils/translationEngine';

export type BulletTone = 'emerald' | 'amber' | 'teal' | 'rose' | 'dark';

interface ReadableBulletListProps {
  text?: string | null;
  currentLang: Language;
  maxVisible?: number;
  tone?: BulletTone;
  compact?: boolean;
  forceBullets?: boolean;
  className?: string;
}

const TONE_STYLES: Record<BulletTone, { dot: string; text: string; button: string }> = {
  emerald: {
    dot: 'bg-emerald-600',
    text: 'text-[#183123]',
    button: 'text-emerald-800 hover:text-emerald-950 bg-emerald-50/80 hover:bg-emerald-100/90 border-emerald-200/80'
  },
  amber: {
    dot: 'bg-amber-600',
    text: 'text-[#2C2111]',
    button: 'text-amber-900 hover:text-amber-950 bg-amber-50/85 hover:bg-amber-100/90 border-amber-200/80'
  },
  teal: {
    dot: 'bg-teal-600',
    text: 'text-[#133230]',
    button: 'text-teal-800 hover:text-teal-950 bg-teal-50/85 hover:bg-teal-100/90 border-teal-200/80'
  },
  rose: {
    dot: 'bg-rose-600',
    text: 'text-[#3B131C]',
    button: 'text-rose-800 hover:text-rose-950 bg-rose-50/85 hover:bg-rose-100/90 border-rose-200/80'
  },
  dark: {
    dot: 'bg-amber-300',
    text: 'text-emerald-50',
    button: 'text-amber-200 hover:text-white bg-white/10 hover:bg-white/18 border-white/20'
  }
};

export const ReadableBulletList: React.FC<ReadableBulletListProps> = ({
  text,
  currentLang,
  maxVisible = 3,
  tone = 'emerald',
  compact = false,
  forceBullets = false,
  className = ''
}) => {
  const [expanded, setExpanded] = useState(false);

  const bullets = useMemo(() => splitToReadableBullets(text), [text]);
  if (bullets.length === 0) return null;

  const style = TONE_STYLES[tone];
  const textSize = compact ? 'text-[12px] sm:text-[12.5px] leading-snug' : 'text-[12.5px] sm:text-[13.5px] leading-snug';

  // Single short point: display cleanly without redundant bullet clutter
  if (bullets.length === 1 && bullets[0].length <= 85 && !forceBullets) {
    return (
      <p className={`${textSize} ${style.text} font-medium ${className}`}>
        {bullets[0]}
      </p>
    );
  }

  const hasOverflow = bullets.length > maxVisible;
  const visibleBullets = expanded || !hasOverflow ? bullets : bullets.slice(0, maxVisible);
  const hiddenCount = bullets.length - maxVisible;
  const formattedHidden = currentLang === 'mr' ? toMarathiNumerals(String(hiddenCount)) : String(hiddenCount);

  return (
    <div className={`space-y-1.5 ${className}`}>
      <ul className={compact ? 'space-y-1' : 'space-y-1.5'}>
        {visibleBullets.map((item, idx) => (
          <li key={idx} className={`flex items-start gap-2 ${textSize} ${style.text}`}>
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${compact ? 'mt-[6px]' : 'mt-[7px]'} ${style.dot}`}
            />
            <span className="flex-1">{item}</span>
          </li>
        ))}
      </ul>

      {hasOverflow && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${style.button}`}
        >
          {expanded ? (
            <>
              <span>
                {currentLang === 'mr'
                  ? 'कमी दाखवा'
                  : currentLang === 'hi'
                  ? 'कम दिखाएँ'
                  : 'Show less'}
              </span>
              <ChevronUp className="w-3 h-3" />
            </>
          ) : (
            <>
              <span>
                {currentLang === 'mr'
                  ? `+${formattedHidden} अधिक मुद्दे`
                  : currentLang === 'hi'
                  ? `+${formattedHidden} और बिंदु`
                  : `+${formattedHidden} more`}
              </span>
              <ChevronDown className="w-3 h-3" />
            </>
          )}
        </button>
      )}
    </div>
  );
};
