import React, { useState, useMemo, useEffect } from 'react';
import { ChevronDown, ChevronUp, Loader2, Square, Volume2 } from 'lucide-react';
import { Language } from '../types';
import { splitToReadableBullets } from '../utils/readableBullets';
import { toMarathiNumerals } from '../utils/translationEngine';
import { toPlainBotanicalLanguage } from '../utils/plainLanguageSimplifier';
import { aiVoicePlayer, AiVoiceSnapshot } from '../services/aiVoicePlayer';
import { buildSnippetId } from '../utils/botanicalSpeechHelper';
import { translateOfflineTextQuick } from '../services/translatorService';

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
    rowHover: string;
    rowActive: string;
    iconIdle: string;
    iconActive: string;
  }
> = {
  auto: {
    dot: 'bg-[var(--brand-primary)]',
    text: 'text-[var(--text-primary)]',
    button:
      'text-[var(--brand-primary)] bg-[var(--brand-primary-soft)] hover:bg-[var(--bg-surface-muted)] border-[var(--border-subtle)]',
    rowHover: 'hover:bg-[var(--bg-surface-muted)]',
    rowActive: 'bg-[var(--brand-primary-soft)] ring-1 ring-[var(--brand-primary)]/40',
    iconIdle: 'text-[var(--text-secondary)]/55 group-hover/speak:text-[var(--brand-primary)]',
    iconActive: 'text-[var(--brand-primary)]'
  },
  emerald: {
    dot: 'bg-emerald-600',
    text: 'text-[#183123]',
    button: 'text-emerald-800 hover:text-emerald-950 bg-emerald-50/80 hover:bg-emerald-100/90 border-emerald-200/80',
    rowHover: 'hover:bg-emerald-100/60',
    rowActive: 'bg-emerald-100/90 ring-1 ring-emerald-500/40',
    iconIdle: 'text-emerald-700/45 group-hover/speak:text-emerald-700',
    iconActive: 'text-emerald-700'
  },
  amber: {
    dot: 'bg-amber-600',
    text: 'text-[#2C2111]',
    button: 'text-amber-900 hover:text-amber-950 bg-amber-50/85 hover:bg-amber-100/90 border-amber-200/80',
    rowHover: 'hover:bg-amber-100/60',
    rowActive: 'bg-amber-100/90 ring-1 ring-amber-500/40',
    iconIdle: 'text-amber-700/45 group-hover/speak:text-amber-800',
    iconActive: 'text-amber-800'
  },
  teal: {
    dot: 'bg-teal-600',
    text: 'text-[#133230]',
    button: 'text-teal-800 hover:text-teal-950 bg-teal-50/85 hover:bg-teal-100/90 border-teal-200/80',
    rowHover: 'hover:bg-teal-100/60',
    rowActive: 'bg-teal-100/90 ring-1 ring-teal-500/40',
    iconIdle: 'text-teal-700/45 group-hover/speak:text-teal-800',
    iconActive: 'text-teal-800'
  },
  rose: {
    dot: 'bg-rose-600',
    text: 'text-[#3B131C]',
    button: 'text-rose-800 hover:text-rose-950 bg-rose-50/85 hover:bg-rose-100/90 border-rose-200/80',
    rowHover: 'hover:bg-rose-100/60',
    rowActive: 'bg-rose-100/90 ring-1 ring-rose-500/40',
    iconIdle: 'text-rose-700/45 group-hover/speak:text-rose-800',
    iconActive: 'text-rose-800'
  },
  dark: {
    dot: 'bg-[var(--brand-accent)]',
    text: 'text-[var(--text-primary)]',
    button:
      'text-[var(--brand-primary)] bg-[var(--brand-primary-soft)] hover:bg-[var(--bg-surface-muted)] border-[var(--border-subtle)]',
    rowHover: 'hover:bg-[var(--bg-surface-muted)]',
    rowActive: 'bg-[var(--brand-primary-soft)] ring-1 ring-[var(--brand-primary)]/40',
    iconIdle: 'text-[var(--text-secondary)]/55 group-hover/speak:text-[var(--brand-primary)]',
    iconActive: 'text-[var(--brand-accent)]'
  }
};

export const ReadableBulletList: React.FC<ReadableBulletListProps> = ({
  text,
  currentLang,
  maxVisible = 3,
  tone = 'emerald',
  compact = false,
  forceBullets = false,
  speakable = true,
  speakScope = 'bullet',
  className = ''
}) => {
  const [expanded, setExpanded] = useState(false);
  const [voiceSnap, setVoiceSnap] = useState<AiVoiceSnapshot>(() => aiVoicePlayer.getSnapshot());

  useEffect(() => {
    if (!speakable) return;
    return aiVoicePlayer.subscribe(setVoiceSnap);
  }, [speakable]);

  const bullets = useMemo(
    () => splitToReadableBullets(toPlainBotanicalLanguage(text, currentLang)),
    [text, currentLang]
  );
  if (bullets.length === 0) return null;

  const style = TONE_STYLES[tone];
  const textSize = compact
    ? 'text-sm sm:text-[0.95rem] leading-relaxed'
    : 'text-[0.95rem] sm:text-base leading-relaxed';

  const speakTip =
    currentLang === 'mr'
      ? 'ऐकण्यासाठी स्पर्श करा'
      : currentLang === 'hi'
      ? 'सुनने के लिए स्पर्श करें'
      : 'Tap to listen';

  const handleSpeakItem = (snippetId: string, itemText: string) => {
    if (!speakable) return;
    aiVoicePlayer.unlockAudio();
    const spokenText =
      currentLang === 'hi'
        ? translateOfflineTextQuick(itemText, 'hi').translated || itemText
        : itemText;
    void aiVoicePlayer.speakSnippet({
      snippetId,
      text: spokenText,
      lang: currentLang
    });
  };

  // Single short field note: still tappable to hear spoken clearly
  if (bullets.length === 1 && bullets[0].length <= 65 && !forceBullets) {
    const snippetId = buildSnippetId(`${speakScope}_single`, bullets[0]);
    const isThisActive = speakable && voiceSnap.activeSnippetId === snippetId;
    const isPlaying = isThisActive && voiceSnap.status === 'playing';
    const isConnecting = isThisActive && voiceSnap.status === 'connecting';

    if (!speakable) {
      return (
        <p className={`${textSize} ${style.text} font-medium ${className}`}>
          {bullets[0]}
        </p>
      );
    }

    return (
      <button
        type="button"
        onClick={() => handleSpeakItem(snippetId, bullets[0])}
        title={speakTip}
        aria-pressed={isPlaying}
        className={`group/speak w-full text-left flex items-start justify-between gap-2 rounded-lg px-1.5 py-1 -mx-1.5 transition-colors cursor-pointer ${
          isPlaying || isConnecting ? style.rowActive : style.rowHover
        } ${textSize} ${style.text} font-medium ${className}`}
      >
        <span className="flex-1">{bullets[0]}</span>
        <span className={`shrink-0 mt-1 transition-colors ${isPlaying || isConnecting ? style.iconActive : style.iconIdle}`}>
          {isConnecting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : isPlaying ? (
            <Square className="w-3 h-3 fill-current" />
          ) : (
            <Volume2 className="w-3.5 h-3.5" />
          )}
        </span>
      </button>
    );
  }

  const hasOverflow = bullets.length > maxVisible;
  const visibleBullets = expanded || !hasOverflow ? bullets : bullets.slice(0, maxVisible);
  const hiddenCount = bullets.length - maxVisible;
  const formattedHidden = currentLang === 'mr' ? toMarathiNumerals(String(hiddenCount)) : String(hiddenCount);

  return (
    <div className={`space-y-2 ${className}`}>
      <ul className={compact ? 'space-y-1' : 'space-y-1.5'}>
        {visibleBullets.map((item, idx) => {
          const snippetId = buildSnippetId(`${speakScope}_${idx}`, item);
          const isThisActive = speakable && voiceSnap.activeSnippetId === snippetId;
          const isPlaying = isThisActive && voiceSnap.status === 'playing';
          const isConnecting = isThisActive && voiceSnap.status === 'connecting';

          return (
            <li key={idx}>
              {speakable ? (
                <button
                  type="button"
                  onClick={() => handleSpeakItem(snippetId, item)}
                  title={speakTip}
                  aria-pressed={isPlaying}
                  className={`group/speak w-full text-left flex items-start gap-2.5 rounded-xl px-2 py-1.5 -mx-2 transition-all cursor-pointer ${textSize} ${style.text} ${
                    isPlaying || isConnecting ? style.rowActive : style.rowHover
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${compact ? 'mt-[9px]' : 'mt-[10px]'} ${
                      isPlaying ? 'bg-amber-300 scale-125' : style.dot
                    } transition-transform`}
                  />
                  <span className="flex-1">{item}</span>
                  <span
                    aria-hidden="true"
                    className={`shrink-0 mt-1 transition-colors ${
                      isPlaying || isConnecting ? style.iconActive : style.iconIdle
                    }`}
                  >
                    {isConnecting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : isPlaying ? (
                      <Square className="w-3 h-3 fill-current" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>
              ) : (
                <div className={`flex items-start gap-2.5 ${textSize} ${style.text}`}>
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${compact ? 'mt-[9px]' : 'mt-[10px]'} ${style.dot}`}
                  />
                  <span className="flex-1">{item}</span>
                </div>
              )}
            </li>
          );
        })}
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
