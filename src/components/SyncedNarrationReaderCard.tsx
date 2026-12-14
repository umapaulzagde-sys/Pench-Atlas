import React from 'react';
import { Volume2, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { Language } from '../types';
import {
  ActiveNarrationCursor,
  NarrationParagraphToken,
  getNowNarratingBadgeText
} from '../utils/narrationSectionSync';

interface SyncedNarrationReaderCardProps {
  transcript: NarrationParagraphToken[];
  cursor: ActiveNarrationCursor | null;
  currentLang: Language;
  isVoicePlaying: boolean;
  isVoicePaused: boolean;
  onSeekToToken: (startFrac: number, startTimeSec: number, paragraphIndex: number) => void;
}

/**
 * Live Synchronized Narration Transcript Card
 * - Renders every narrated section, sentence, and word with timestamp ranges (startTime..endTime)
 * - Highlights the currently spoken sentence with a soft emerald background pill
 * - Highlights the exact spoken word in real time with a warm luminous accent (zero layout shift)
 * - Supports 1-tap seek on any word or sentence to jump both AI audio and the pinned top slideshow
 */
export const SyncedNarrationReaderCard: React.FC<SyncedNarrationReaderCardProps> = ({
  transcript,
  cursor,
  currentLang,
  isVoicePlaying,
  isVoicePaused,
  onSeekToToken
}) => {
  const [expanded, setExpanded] = React.useState(true);
  const isAudioActive = isVoicePlaying || isVoicePaused;
  const nowNarratingLabel = getNowNarratingBadgeText(currentLang);

  // Auto-open reader when playback begins so live word highlighting is immediately visible
  React.useEffect(() => {
    if (isVoicePlaying) {
      setExpanded(true);
    }
  }, [isVoicePlaying]);

  if (!transcript.length) return null;

  const titleText =
    currentLang === 'mr'
      ? 'थेट वाचन आणि शब्द-दर-शब्द मार्गदर्शक'
      : currentLang === 'hi'
      ? 'लाइव वाचन और शब्द-दर-शब्द मार्गदर्शक'
      : 'Live Synced Narration & Read-Along';

  const tapHintText =
    currentLang === 'mr'
      ? 'कोणत्याही ओळीवर किंवा शब्दावर टॅप करून थेट तेथून ऐका'
      : currentLang === 'hi'
      ? 'किसी भी पंक्ति या शब्द पर टैप करके वहीं से सुनें'
      : 'Tap any sentence or word to jump audio & photo directly there';

  return (
    <section
      id="sec-live-narration-reader"
      aria-label={titleText}
      className={`rounded-2xl border overflow-hidden transition-colors duration-200 ${
        isAudioActive
          ? 'bg-[#072016]/90 border-emerald-400/35 shadow-[0_6px_22px_rgba(0,0,0,0.34)]'
          : 'bg-white/[0.05] border-white/12'
      }`}
    >
      {/* Compact Header */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 border ${
              isVoicePlaying
                ? 'bg-emerald-400/20 border-emerald-400/45 text-emerald-300'
                : isVoicePaused
                ? 'bg-amber-400/20 border-amber-300/45 text-amber-200'
                : 'bg-white/[0.08] border-white/15 text-emerald-300'
            }`}
          >
            {isVoicePlaying ? (
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs sm:text-sm font-extrabold text-white truncate">
                {titleText}
              </span>
              {isAudioActive && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-400/45 text-emerald-200 text-[10px] font-bold shrink-0">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isVoicePlaying ? 'bg-emerald-300 animate-pulse' : 'bg-amber-300'
                    }`}
                  />
                  <span>{nowNarratingLabel}</span>
                </span>
              )}
            </div>
            <p className="text-[11px] text-emerald-200/70 truncate mt-0.5">{tapHintText}</p>
          </div>
        </div>
        <span className="text-emerald-300 shrink-0 p-1">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {/* Interactive Sentence & Word Body */}
      {expanded && (
        <div className="px-3.5 pb-3.5 pt-1 space-y-3 border-t border-white/10">
          {transcript.map((para) => {
            const isParaActive = Boolean(cursor && cursor.paragraphIndex === para.index);
            const isSafetyBeat = para.id === 'safety_note';

            return (
              <div
                key={`narration_para_${para.index}_${para.id}`}
                id={`narration-para-${para.index}`}
                className={`narration-scroll-target rounded-xl px-3 py-2.5 border transition-colors duration-200 ${
                  isParaActive
                    ? isSafetyBeat
                      ? 'bg-amber-500/[0.10] border-amber-300/40'
                      : 'bg-emerald-500/[0.09] border-emerald-400/35'
                    : 'bg-white/[0.03] border-white/[0.08]'
                }`}
              >
                {/* Section Beat Label */}
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <button
                    type="button"
                    onClick={() => onSeekToToken(para.startFrac, para.startTimeSec, para.index)}
                    className="inline-flex items-center gap-1.5 text-left cursor-pointer group"
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        isParaActive
                          ? isVoicePlaying
                            ? isSafetyBeat
                              ? 'bg-amber-300 animate-pulse'
                              : 'bg-emerald-300 animate-pulse'
                            : 'bg-amber-300'
                          : 'bg-emerald-400/45 group-hover:bg-emerald-300'
                      }`}
                    />
                    <span
                      className={`text-[11px] font-bold tracking-wide uppercase ${
                        isParaActive
                          ? isSafetyBeat
                            ? 'text-amber-200'
                            : 'text-emerald-300'
                          : 'text-emerald-200/75 group-hover:text-emerald-200'
                      }`}
                    >
                      {para.label}
                    </span>
                  </button>
                  <span className="text-[10px] font-mono text-emerald-100/50 tabular-nums shrink-0">
                    {para.index + 1}/{transcript.length}
                  </span>
                </div>

                {/* Sentences & Interactive Word Spans (Zero Layout Shift) */}
                <div className="text-[13.5px] sm:text-[14.5px] leading-[1.78] font-medium space-y-1">
                  {para.sentences.map((sent) => {
                    const isSentenceActive = Boolean(
                      cursor && cursor.sentenceIndex === sent.sentenceIndex
                    );
                    const isSentencePast = Boolean(
                      cursor && sent.sentenceIndex < cursor.sentenceIndex
                    );

                    return (
                      <span
                        key={sent.id}
                        id={`narration-sent-${sent.sentenceIndex}`}
                        data-narration-sentence={sent.sentenceIndex}
                        data-start-time={sent.startTimeSec}
                        data-end-time={sent.endTimeSec}
                        className={`narration-sentence narration-scroll-target ${
                          isSentenceActive
                            ? isSafetyBeat
                              ? 'narration-sentence-active-amber'
                              : 'narration-sentence-active'
                            : isSentencePast
                            ? 'narration-sentence-past'
                            : 'narration-sentence-idle'
                        }`}
                      >
                        {sent.words.map((word) => {
                          const isWordActive = Boolean(
                            isSentenceActive && cursor && cursor.wordIndex === word.wordIndex
                          );
                          const isWordSpokenInActiveSentence = Boolean(
                            isSentenceActive && cursor && word.wordIndex < cursor.wordIndex
                          );

                          return (
                            <React.Fragment key={word.id}>
                              <span
                                role="button"
                                tabIndex={0}
                                data-narration-word={word.wordIndex}
                                data-start-time={word.startTimeSec}
                                data-end-time={word.endTimeSec}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSeekToToken(word.startFrac, word.startTimeSec, para.index);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onSeekToToken(word.startFrac, word.startTimeSec, para.index);
                                  }
                                }}
                                className={`narration-word ${
                                  isWordActive
                                    ? 'narration-word-active'
                                    : isWordSpokenInActiveSentence
                                    ? 'narration-word-spoken'
                                    : ''
                                }`}
                              >
                                {word.text}
                              </span>
                              {word.trailingSpace}
                            </React.Fragment>
                          );
                        })}{' '}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
