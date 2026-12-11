import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Language } from '../types';
import { splitToReadableBullets } from '../utils/readableBullets';
import { toMarathiNumerals } from '../utils/translationEngine';
import { toPlainBotanicalLanguage } from '../utils/plainLanguageSimplifier';

export type BulletTone = 'emerald' | 'amber' | 'teal' | 'rose' | 'dark' | 'auto';

interface ReadableBulletListProps {
  text?: string | null;
  currentLang: Language;
  maxVisible?: number;
  tone?: BulletTone;
  compact?: boolean;
  forceBullets?: boolean;
  speakable?: boolean;
  speakScope?: string;
  className?: string;
}

const TONE_STYLES: Record<
  BulletTone,
  {
    dot: string;
    text: string;
    button: string;
  }
> = {
  auto: {
    dot: 'bg-[var(--brand-primary)]',
    text: 'text-[var(--text-primary)]',
    button:
      'text-[var(--brand-primary)] bg-[var(--brand-primary-soft)] hover:bg-[var(--bg-surface-muted)] border-[var(--border-subtle)]'
  },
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
    dot: 'bg-[var(--brand-accent)]',
    text: 'text-[var(--text-primary)]',
    button:
      'text-[var(--brand-primary)] bg-[var(--brand-primary-soft)] hover:bg-[var(--bg-surface-muted)] border-[var(--border-subtle)]'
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

  const bullets = useMemo(
    () => splitToReadableBullets(toPlainBotanicalLanguage(text, currentLang)),
    [text, currentLang]
  );
  if (bullets.length === 0) return null;

  const style = TONE_STYLES[tone];
  const textSize = compact
    ? 'text-sm sm:text-[0.95rem] leading-relaxed'
    : 'text-[0.95rem] sm:text-base leading-relaxed';

  if (bullets.length === 1 && bullets[0].length <= 65 && !forceBullets) {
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
    <div className={`space-y-2 ${className}`}>
      <ul className={compact ? 'space-y-1' : 'space-y-1.5'}>
        {visibleBullets.map((item, idx) => (
          <li key={idx}>
            <div className={`flex items-start gap-2.5 ${textSize} ${style.text}`}>
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${compact ? 'mt-[9px]' : 'mt-[10px]'} ${style.dot}`}
              />
              <span className="flex-1">{item}</span>
            </div>
          </li>
        ))}
      </ul>

      {hasOverflow && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${style.button}`}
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
