import React, { useEffect, useState } from 'react';
import { Loader2, Square, Volume2 } from 'lucide-react';
import { Language } from '../types';
import { aiVoicePlayer, AiVoiceSnapshot } from '../services/aiVoicePlayer';
import { translateOfflineTextQuick } from '../services/translatorService';

interface SpeakSectionButtonProps {
  snippetId: string;
  text: string;
  currentLang: Language;
  isBotanicalName?: boolean;
  label?: string;
  size?: 'sm' | 'md';
  tone?: 'emerald' | 'amber' | 'teal' | 'rose' | 'fuchsia' | 'cyan';
  className?: string;
}

const TONE_CLASSES: Record<
  NonNullable<SpeakSectionButtonProps['tone']>,
  { idle: string; active: string }
> = {
  emerald: {
    idle: 'text-emerald-300/80 hover:text-emerald-200 hover:bg-emerald-400/15 border-emerald-400/20',
    active: 'text-emerald-950 bg-emerald-300 border-emerald-200 shadow-[0_0_16px_rgba(52,211,153,0.45)]'
  },
  amber: {
    idle: 'text-amber-300/85 hover:text-amber-200 hover:bg-amber-400/15 border-amber-400/20',
    active: 'text-amber-950 bg-amber-300 border-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.45)]'
  },
  teal: {
    idle: 'text-teal-300/85 hover:text-teal-200 hover:bg-teal-400/15 border-teal-400/20',
    active: 'text-teal-950 bg-teal-300 border-teal-200 shadow-[0_0_16px_rgba(45,212,191,0.45)]'
  },
  rose: {
    idle: 'text-rose-300/85 hover:text-rose-200 hover:bg-rose-400/15 border-rose-400/20',
    active: 'text-rose-950 bg-rose-300 border-rose-200 shadow-[0_0_16px_rgba(251,113,133,0.45)]'
  },
  fuchsia: {
    idle: 'text-fuchsia-300/85 hover:text-fuchsia-200 hover:bg-fuchsia-400/15 border-fuchsia-400/20',
    active: 'text-fuchsia-950 bg-fuchsia-300 border-fuchsia-200 shadow-[0_0_16px_rgba(232,121,249,0.45)]'
  },
  cyan: {
    idle: 'text-cyan-300/85 hover:text-cyan-200 hover:bg-cyan-400/15 border-cyan-400/20',
    active: 'text-cyan-950 bg-cyan-300 border-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.45)]'
  }
};

export const SpeakSectionButton: React.FC<SpeakSectionButtonProps> = ({
  snippetId,
  text,
  currentLang,
  isBotanicalName = false,
  label,
  size = 'sm',
  tone = 'emerald',
  className = ''
}) => {
  const [snap, setSnap] = useState<AiVoiceSnapshot>(() => aiVoicePlayer.getSnapshot());

  useEffect(() => {
    return aiVoicePlayer.subscribe(setSnap);
  }, []);

  const cleanText = String(text || '').trim();
  if (!cleanText) return null;

  const isThisActive = snap.activeSnippetId === snippetId;
  const isPlaying = isThisActive && snap.status === 'playing';
  const isConnecting = isThisActive && snap.status === 'connecting';

  const toneStyle = TONE_CLASSES[tone];
  const dims = size === 'md' ? 'w-9 h-9 rounded-xl' : 'w-8 h-8 rounded-lg';

  const ariaTitle = isPlaying
    ? currentLang === 'mr'
      ? 'बोलणे थांबवा'
      : currentLang === 'hi'
      ? 'बोलना रोकें'
      : 'Stop speaking'
    : label ||
      (currentLang === 'mr'
        ? 'हा भाग ऐका'
        : currentLang === 'hi'
        ? 'यह भाग सुनें'
        : 'Listen to this section');

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        aiVoicePlayer.unlockAudio();
        const needsHindiConversion =
          !isBotanicalName &&
          currentLang === 'hi' &&
          (/[A-Za-z]{2,}/.test(cleanText) ||
            /(?:आहे|आहेत|मध्ये|साठी|येते|येतात|असते|असतात|आणि|किंवा|नाहीत|पाने|फुले|बियाणे)/.test(
              cleanText
            ));
        const spokenText = needsHindiConversion
          ? translateOfflineTextQuick(cleanText, 'hi').translated || cleanText
          : cleanText;
        void aiVoicePlayer.speakSnippet({
          snippetId,
          text: spokenText,
          lang: currentLang,
          isBotanicalName
        });
      }}
      title={ariaTitle}
      aria-label={ariaTitle}
      aria-pressed={isPlaying}
      className={`inline-flex items-center justify-center border transition-all shrink-0 cursor-pointer active:scale-95 ${dims} ${
        isPlaying || isConnecting ? toneStyle.active : `bg-white/[0.06] ${toneStyle.idle}`
      } ${className}`}
    >
      {isConnecting ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : isPlaying ? (
        <Square className="w-3 h-3 fill-current" />
      ) : (
        <Volume2 className="w-3.5 h-3.5" />
      )}
    </button>
  );
};
