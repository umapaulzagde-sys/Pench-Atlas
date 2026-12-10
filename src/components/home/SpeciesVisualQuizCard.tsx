import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  HelpCircle,
  RefreshCw,
  Volume2,
  XCircle
} from 'lucide-react';
import { GrassPhoto, GrassSpecies, Language } from '../../types';
import { getCuratedPhotoForSpecies, getBotanicalPhotoPriorityScore } from '../../data/speciesPhotoIndex';
import { dbService } from '../../services/db';
import { generateBotanicalSvg } from '../../utils/grassVisuals';
import { toMarathiNumerals } from '../../utils/translationEngine';
import { getLocalizedSpeciesName } from '../../utils/localization';
import { aiVoicePlayer } from '../../services/aiVoicePlayer';
import { triggerHaptic } from '../../services/mobileAppCapabilities';
import { CachedImg } from '../CachedImg';

interface SpeciesVisualQuizCardProps {
  species: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  onSelectSpecies: (species: GrassSpecies) => void;
}

const SIGNATURE_QUIZ_IDS = [
  'butea_monosperma',
  'tectona_grandis',
  'madhuca_longifolia',
  'dichanthium_annulatum',
  'themeda_triandra',
  'heteropogon_contortus',
  'chrysopogon_fulvus',
  'tinospora_cordifolia',
  'clitoria_ternatea',
  'phyllanthus_emblica',
  'terminalia_arjuna',
  'lantana_camara',
  'vanda_tessellata',
  'termitomyces_heimii',
  'cymbopogon_martini',
  'ocimum_tenuiflorum',
  'bombax_ceiba',
  'cassia_fistula',
  'syzygium_cumini',
  'aegle_marmelos'
];

function resolveQuizPhoto(sp: GrassSpecies, cachedPhotos: GrassPhoto[]): string {
  const curated = getCuratedPhotoForSpecies(sp.id, sp.scientificName);
  const cleanCached = cachedPhotos.filter(
    (p) => p.speciesId === sp.id && p.url && !dbService.isBadOrBrokenImageUrl(p.url, sp.id)
  );
  const candidates: Array<{ src: string; score: number }> = cleanCached.map((p) => ({
    src: p.url || p.thumbnailUrl || '',
    score: getBotanicalPhotoPriorityScore(p)
  }));
  if (curated && !dbService.isBadOrBrokenImageUrl(curated.photoUrl, sp.id)) {
    candidates.push({
      src: curated.photoUrl || curated.thumbnailUrl,
      score: getBotanicalPhotoPriorityScore(curated)
    });
  }
  if (sp.defaultPhotoUrl && !dbService.isBadOrBrokenImageUrl(sp.defaultPhotoUrl, sp.id)) {
    candidates.push({
      src: sp.defaultPhotoUrl,
      score: getBotanicalPhotoPriorityScore({ url: sp.defaultPhotoUrl, attribution: sp.photoAttribution })
    });
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.src || generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName);
}

/**
 * Interactive Visual Mini-Quiz Widget ("Identify this Pench species")
 * Uses real local species photography with 3 multiple-choice buttons and instant visual + audio feedback.
 */
export const SpeciesVisualQuizCard: React.FC<SpeciesVisualQuizCardProps> = ({
  species,
  cachedPhotos,
  currentLang,
  onSelectSpecies
}) => {
  const quizPool = useMemo(() => {
    const byId = new Map(species.map((s) => [s.id, s]));
    const curated = SIGNATURE_QUIZ_IDS.map((id) => byId.get(id)).filter((s): s is GrassSpecies => Boolean(s));
    if (curated.length >= 6) return curated;
    return species.slice(0, 24);
  }, [species]);

  const [roundSeed, setRoundSeed] = useState<number>(() => new Date().getDate());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [streak, setStreak] = useState<number>(0);

  const currentQuestion = useMemo(() => {
    if (quizPool.length < 3) return null;
    const targetIdx = Math.abs(roundSeed * 7 + 3) % quizPool.length;
    const target = quizPool[targetIdx];

    // Pick 2 distinct distractors (preferring same plantType for realistic learning)
    const sameType = quizPool.filter(
      (s) => s.id !== target.id && (s.plantType || 'grass') === (target.plantType || 'grass')
    );
    const others = quizPool.filter((s) => s.id !== target.id);
    const poolForDistractors = sameType.length >= 2 ? sameType : others;

    const d1 = poolForDistractors[Math.abs(roundSeed * 3 + 1) % poolForDistractors.length];
    const remaining = poolForDistractors.filter((s) => s.id !== d1.id);
    const d2 =
      remaining[Math.abs(roundSeed * 5 + 2) % remaining.length] ||
      others.find((s) => s.id !== d1.id) ||
      quizPool[0];

    const rawOptions = [target, d1, d2];
    // Deterministic shuffle per roundSeed so correct answer position varies cleanly
    const shift = Math.abs(roundSeed) % 3;
    const options = [
      rawOptions[shift % 3],
      rawOptions[(shift + 1) % 3],
      rawOptions[(shift + 2) % 3]
    ];

    return {
      target,
      options,
      photoUrl: resolveQuizPhoto(target, cachedPhotos)
    };
  }, [quizPool, roundSeed, cachedPhotos]);

  if (!currentQuestion) return null;

  const { target, options, photoUrl } = currentQuestion;
  const isAnswered = selectedId !== null;
  const isCorrect = selectedId === target.id;
  const formatNum = (n: number) => (currentLang === 'en' ? String(n) : toMarathiNumerals(n));

  const handleChooseOption = (option: GrassSpecies) => {
    if (isAnswered) return;
    setSelectedId(option.id);
    const right = option.id === target.id;
    triggerHaptic(right ? [14, 30, 18] : 22);
    setStreak((prev) => (right ? prev + 1 : 0));

    // Gentle instant audio feedback pronouncing the correct species name with accurate grammar
    const spokenName = getLocalizedSpeciesName(target, currentLang);
    const mrEntityPhrase =
      target.plantType === 'tree'
        ? `हा ${spokenName} वृक्ष आहे.`
        : target.plantType === 'grass'
        ? `हे ${spokenName} गवत आहे.`
        : target.plantType === 'weed'
        ? `हे ${spokenName} तण आहे.`
        : `ही ${spokenName} वनस्पती आहे.`;
    const feedbackText = right
      ? currentLang === 'mr'
        ? `बरोबर! ${mrEntityPhrase}`
        : currentLang === 'hi'
        ? `सही जवाब! यह ${spokenName} है।`
        : `Correct! This is ${spokenName}.`
      : currentLang === 'mr'
      ? mrEntityPhrase
      : currentLang === 'hi'
      ? `यह ${spokenName} है।`
      : `This is ${spokenName}.`;

    aiVoicePlayer.unlockAudio();
    void aiVoicePlayer.speakSnippet({
      snippetId: `quiz_feedback_${target.id}_${roundSeed}`,
      text: feedbackText,
      lang: currentLang,
      isBotanicalName: false
    });
  };

  const handleNextQuestion = () => {
    triggerHaptic(10);
    aiVoicePlayer.stop();
    setSelectedId(null);
    setRoundSeed((prev) => prev + 1);
  };

  const handleHearAnswer = () => {
    const spokenName = getLocalizedSpeciesName(target, currentLang).trim();
    const sciName = (target.scientificName || '').trim();
    const sameName =
      spokenName.toLowerCase() === sciName.toLowerCase() ||
      spokenName.toLowerCase().includes(sciName.toLowerCase());
    const text =
      sameName || !sciName
        ? spokenName
        : currentLang === 'mr'
        ? `${spokenName}, शास्त्रीय नाव ${sciName}.`
        : currentLang === 'hi'
        ? `${spokenName}, वैज्ञानिक नाम ${sciName}।`
        : `${spokenName}, scientifically known as ${sciName}.`;

    aiVoicePlayer.unlockAudio();
    void aiVoicePlayer.speakSnippet({
      snippetId: `quiz_hear_${target.id}`,
      text,
      lang: currentLang,
      isBotanicalName: false
    });
  };

  return (
    <section
      aria-label="Pench species identification quiz"
      className="field-card rounded-[22px] overflow-hidden"
    >
      {/* Top Header Strip */}
      <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-full bg-[var(--brand-accent-soft)] text-[var(--brand-accent)] flex items-center justify-center shrink-0">
            <HelpCircle className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-[15px] font-bold text-[var(--text-primary)] truncate">
              {currentLang === 'mr'
                ? 'ही पेंच वनस्पती ओळखा'
                : currentLang === 'hi'
                ? 'इस पेंच वनस्पति को पहचानें'
                : 'Identify this Pench species'}
            </h3>
            <p className="text-[11px] sm:text-xs text-[var(--text-secondary)] truncate">
              {currentLang === 'mr'
                ? 'फोटो पाहून अचूक नाव निवडा · क्षेत्रीय सराव'
                : currentLang === 'hi'
                ? 'फोटो देखकर सही नाम चुनें · क्षेत्रीय अभ्यास'
                : 'Quick visual field check · 100% offline'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {streak > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--brand-accent-soft)] text-[var(--brand-accent)] text-xs font-bold tabular-nums">
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span>{formatNum(streak)}</span>
            </span>
          )}
          <button
            type="button"
            onClick={handleNextQuestion}
            aria-label={currentLang === 'mr' ? 'नवीन प्रश्न' : 'Next quiz species'}
            title={currentLang === 'mr' ? 'पुढचा प्रश्न' : 'Next species'}
            className="w-9 h-9 rounded-full bg-[var(--bg-surface-muted)] hover:bg-[var(--brand-primary-soft)] text-[var(--text-secondary)] hover:text-[var(--brand-primary)] flex items-center justify-center transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Responsive Split: Crisp Photo on Left/Top + 3 Multiple-Choice Buttons on Right/Bottom */}
      <div className="p-3.5 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
        <div
          data-photo-overlay="true"
          className="md:col-span-5 relative aspect-[16/10] md:aspect-[4/3] rounded-2xl overflow-hidden bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)]"
        >
          <CachedImg
            key={`quiz_photo_${target.id}_${roundSeed}`}
            src={photoUrl}
            speciesId={target.id}
            fallbackSrcs={[generateBotanicalSvg(target.inflorescenceLook, target.marathiName, target.scientificName)]}
            alt={currentLang === 'mr' ? 'पेंच वनस्पती ओळख प्रश्न' : 'Pench plant quiz specimen'}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          {isAnswered && (
            <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/80 via-black/45 to-transparent flex items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white truncate">
                  {getLocalizedSpeciesName(target, currentLang)}
                </p>
                <p className="text-[11px] italic text-emerald-200 truncate" data-no-dom-translate="true">
                  {target.scientificName}
                </p>
              </div>
              <button
                type="button"
                onClick={handleHearAnswer}
                aria-label="Hear species pronunciation"
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="md:col-span-7 space-y-2">
          <div className="space-y-2">
            {options.map((opt) => {
              const isSelected = selectedId === opt.id;
              const isTargetOption = opt.id === target.id;
              let btnClass =
                'bg-[var(--bg-surface-muted)]/75 hover:bg-[var(--brand-primary-soft)] border-[var(--border-subtle)] text-[var(--text-primary)]';

              if (isAnswered) {
                if (isTargetOption) {
                  btnClass =
                    'bg-emerald-600/15 dark:bg-emerald-500/20 border-emerald-600 dark:border-emerald-400 text-emerald-900 dark:text-emerald-100';
                } else if (isSelected && !isTargetOption) {
                  btnClass =
                    'bg-rose-600/12 dark:bg-rose-500/20 border-rose-500 text-rose-900 dark:text-rose-200';
                } else {
                  btnClass =
                    'bg-[var(--bg-surface-muted)]/40 border-[var(--border-subtle)] text-[var(--text-secondary)] opacity-70';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleChooseOption(opt)}
                  className={`w-full min-h-[46px] px-3.5 py-2 rounded-2xl border text-left flex items-center justify-between gap-2.5 transition-all ${
                    isAnswered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                  } ${btnClass}`}
                >
                  <div className="min-w-0">
                    <span className="text-sm font-bold block leading-snug truncate">
                      {getLocalizedSpeciesName(opt, currentLang)}
                    </span>
                    <span className="text-[11px] italic opacity-80 block truncate" data-no-dom-translate="true">
                      {opt.scientificName}
                    </span>
                  </div>
                  {isAnswered && isTargetOption && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  {isAnswered && isSelected && !isTargetOption && (
                    <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="pt-1 flex flex-wrap items-center justify-between gap-2 animate-in fade-in duration-150">
              <p
                className={`text-xs font-bold ${
                  isCorrect
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-[var(--brand-accent)]'
                }`}
              >
                {isCorrect
                  ? currentLang === 'mr'
                    ? 'अचूक ओळख! उत्तम निरीक्षण.'
                    : currentLang === 'hi'
                    ? 'बिल्कुल सही पहचान!'
                    : 'Spot on! Great field observation.'
                  : currentLang === 'mr'
                  ? `अचूक उत्तर: ${getLocalizedSpeciesName(target, currentLang)}`
                  : currentLang === 'hi'
                  ? `सही उत्तर: ${getLocalizedSpeciesName(target, currentLang)}`
                  : `Answer: ${getLocalizedSpeciesName(target, currentLang)}`}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectSpecies(target)}
                  className="min-h-[36px] px-3 rounded-full bg-[var(--bg-surface-muted)] hover:bg-[var(--brand-primary-soft)] text-[var(--text-primary)] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Eye className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                  <span>{currentLang === 'mr' ? 'तपशील' : currentLang === 'hi' ? 'विवरण' : 'Inspect'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="min-h-[36px] px-3.5 rounded-full bg-[var(--brand-primary)] text-white dark:text-[#071A10] text-xs font-bold inline-flex items-center gap-1 cursor-pointer hover:opacity-95 transition-opacity"
                >
                  <span>{currentLang === 'mr' ? 'पुढील' : currentLang === 'hi' ? 'अगला' : 'Next'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
