import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  ZoomIn,
  Hand,
  Leaf,
  Flower2,
  Sprout,
  TreePine,
  Sparkles
} from 'lucide-react';
import { GrassSpecies, GrassPhoto, Language } from '../types';
import {
  DiagnosticPartType,
  getSureShotIdProfile,
  getLocalizedSureShotText
} from '../utils/sureShotIdHelper';
import { CachedImg } from './CachedImg';
import { ReadableBulletList } from './ReadableBulletList';
import { SpeakSectionButton } from './SpeakSectionButton';

interface SureShotIdentityCardProps {
  species: GrassSpecies;
  cachedPhotos?: GrassPhoto[];
  currentLang: Language;
  onZoomImage?: (url: string, caption: string) => void;
}

const PartIcon: React.FC<{ partType: DiagnosticPartType; className?: string }> = ({
  partType,
  className = 'w-4 h-4'
}) => {
  switch (partType) {
    case 'bark':
      return <TreePine className={`${className} text-amber-300`} />;
    case 'leaf':
      return <Leaf className={`${className} text-emerald-300`} />;
    case 'flower':
      return <Flower2 className={`${className} text-pink-300`} />;
    case 'fruit':
    case 'seed':
      return <Sprout className={`${className} text-lime-300`} />;
    case 'smell_touch':
      return <Hand className={`${className} text-sky-300`} />;
    case 'stem':
    default:
      return <Sparkles className={`${className} text-emerald-300`} />;
  }
};

export const SureShotIdentityCard: React.FC<SureShotIdentityCardProps> = ({
  species,
  cachedPhotos,
  currentLang,
  onZoomImage
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const profile = useMemo(
    () => getSureShotIdProfile(species, cachedPhotos),
    [species, cachedPhotos]
  );

  const text = useMemo(
    () => getLocalizedSureShotText(profile, currentLang),
    [profile, currentLang]
  );

  const title =
    currentLang === 'mr'
      ? 'निश्चित क्षेत्रीय ओळख खूण'
      : currentLang === 'hi'
      ? 'प्रमुख क्षेत्रीय पहचान लक्षण'
      : 'Primary Field Diagnostic';

  const subtitle =
    currentLang === 'mr'
      ? 'मैदानात प्रजातीची अचूक खात्री करण्यासाठी मुख्य ओळख लक्षण'
      : currentLang === 'hi'
      ? 'मैदान में प्रजाति की सटीक पुष्टि के लिए मुख्य पहचान लक्षण'
      : 'Key diagnostic character for reliable field confirmation';

  const checkLabel =
    currentLang === 'mr'
      ? 'प्रत्यक्ष क्षेत्रीय तपासणी'
      : currentLang === 'hi'
      ? 'प्रत्यक्ष क्षेत्रीय जाँच'
      : 'Field Verification Check';

  const hasPhoto = Boolean(profile.partPhotoUrl) && !imgFailed;
  const fullDiagnosticText = [text.sureShot, text.fieldTest].filter(Boolean).join(' ');

  return (
    <section className="rounded-2xl bg-gradient-to-br from-emerald-500/[0.15] via-[#0B2B1C]/90 to-[#071D12]/95 border border-emerald-400/35 p-4 sm:p-5 space-y-3.5 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.55)]">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5 min-w-0 flex-1">
          <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2 leading-snug">
            <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
            <span>{title}</span>
          </h3>
          <p className="text-xs sm:text-sm text-emerald-100/80 leading-snug">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Unboxed identifying-part indicator */}
          <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-200 bg-black/30 px-2.5 py-1 rounded-xl border border-amber-300/25 shrink-0">
            <PartIcon partType={profile.partType} className="w-4 h-4 shrink-0" />
            <span>{text.partLabel}</span>
          </div>
          <SpeakSectionButton
            snippetId={`${species.id}::sureshot_card`}
            text={fullDiagnosticText}
            currentLang={currentLang}
            tone="emerald"
          />
        </div>
      </div>

      {/* Content Grid: Plain-Language Proof + Close-Up Diagnostic Part Image */}
      <div className={`grid grid-cols-1 ${hasPhoto ? 'sm:grid-cols-12' : ''} gap-3.5 items-stretch`}>
        <div className={`${hasPhoto ? 'sm:col-span-7' : ''} flex flex-col justify-between gap-3`}>
          {/* Main Diagnostic Character */}
          <div className="rounded-xl bg-black/25 border border-white/10 p-3.5">
            <ReadableBulletList
              text={text.sureShot}
              currentLang={currentLang}
              tone="dark"
              forceBullets
              maxVisible={3}
              className="text-[0.95rem] sm:text-base font-semibold text-white"
            />
          </div>

          {/* Hands-on Field Verification Check */}
          {text.fieldTest && (
            <div className="rounded-xl bg-amber-400/[0.10] border border-amber-300/25 p-3 flex items-start gap-2.5">
              <Eye className="w-4 h-4 text-amber-300 shrink-0 mt-1" />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-xs font-bold text-amber-200 tracking-wide">
                  {checkLabel}
                </p>
                <ReadableBulletList
                  text={text.fieldTest}
                  currentLang={currentLang}
                  tone="dark"
                  compact
                  forceBullets
                  maxVisible={3}
                  className="text-sm text-amber-50/95"
                />
              </div>
            </div>
          )}
        </div>

        {/* Identifying Part Close-Up Photo */}
        {hasPhoto && (
          <div className="sm:col-span-5 flex flex-col">
            <button
              type="button"
              onClick={() =>
                onZoomImage?.(
                  profile.partPhotoUrl,
                  `${species.marathiName} — ${text.partLabel}`
                )
              }
              className="relative flex-1 min-h-[168px] sm:min-h-[190px] w-full rounded-xl overflow-hidden bg-black/40 border border-white/15 group cursor-pointer text-left"
              aria-label={`${text.partLabel} photo`}
            >
              <CachedImg
                src={profile.partPhotoUrl}
                alt={`${species.scientificName} — ${text.partLabel}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-black/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-white group-hover:bg-emerald-500 transition-colors">
                <ZoomIn className="w-4 h-4" />
              </div>
              <div className="absolute bottom-2 left-2.5 right-2.5">
                <p className="text-xs font-bold text-emerald-200 drop-shadow">
                  {currentLang === 'mr'
                    ? `ओळख भाग: ${text.partLabel}`
                    : currentLang === 'hi'
                    ? `पहचान हिस्सा: ${text.partLabel}`
                    : `Key Part: ${text.partLabel}`}
                </p>
                {profile.partPhotoCredit && (
                  <p className="text-[11px] text-white/75 truncate mt-0.5">
                    {profile.partPhotoCredit}
                  </p>
                )}
              </div>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
