import React, { useState } from 'react';
import { ShieldAlert, AlertTriangle, Info, ChevronDown, Eye } from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import { getSpeciesSafetyProfile, getSafetyText } from '../utils/speciesSafetyProfile';
import { SpeakSectionButton } from './SpeakSectionButton';

interface SpeciesSafetyBannerProps {
  species: GrassSpecies;
  currentLang: Language;
}

/**
 * Full-width accessible Safety, Toxicity & Look-Alike Warning banner for SpeciesDetail.
 * Uses semantic icon + explicit label + clean hairline tint surface (no thick left borders).
 */
export const SpeciesSafetyBanner: React.FC<SpeciesSafetyBannerProps> = ({
  species,
  currentLang
}) => {
  const profile = getSpeciesSafetyProfile(species);
  const [expanded, setExpanded] = useState(profile?.severity === 'high');

  if (!profile) return null;

  const text = getSafetyText(profile, currentLang);

  const palette =
    profile.severity === 'high'
      ? {
          shell: 'bg-rose-950/55 border-rose-400/45 text-rose-50',
          iconWrap: 'bg-rose-500/20 border-rose-400/40 text-rose-300',
          badge: 'bg-rose-500/25 border-rose-400/45 text-rose-100',
          heading: 'text-rose-200',
          subBox: 'bg-black/30 border-rose-400/25',
          Icon: ShieldAlert
        }
      : profile.severity === 'medium'
      ? {
          shell: 'bg-amber-950/45 border-amber-400/40 text-amber-50',
          iconWrap: 'bg-amber-500/20 border-amber-400/35 text-amber-300',
          badge: 'bg-amber-500/20 border-amber-400/40 text-amber-100',
          heading: 'text-amber-200',
          subBox: 'bg-black/28 border-amber-400/22',
          Icon: AlertTriangle
        }
      : {
          shell: 'bg-teal-950/40 border-teal-400/30 text-teal-50',
          iconWrap: 'bg-teal-500/18 border-teal-400/30 text-teal-300',
          badge: 'bg-teal-500/20 border-teal-400/30 text-teal-100',
          heading: 'text-teal-200',
          subBox: 'bg-black/25 border-teal-400/20',
          Icon: Info
        };

  const Icon = palette.Icon;
  const safetySpeech = [text.title, text.summary, text.lookAlike, ...text.tips].filter(Boolean).join('. ');

  return (
    <div
      className={`rounded-2xl border p-3.5 sm:p-4 space-y-2.5 transition-colors ${palette.shell}`}
      role="region"
      aria-label={text.title}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${palette.iconWrap}`}
          >
            <Icon className="w-4 h-4" />
          </span>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-bold tracking-wide ${palette.badge}`}
              >
                {text.badge}
              </span>
              <h4 className={`text-xs sm:text-sm font-extrabold leading-snug ${palette.heading}`}>
                {text.title}
              </h4>
            </div>
            <p className="text-xs sm:text-sm text-white/92 leading-relaxed">
              {text.summary}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <SpeakSectionButton
            snippetId={`${species.id}::safety_banner`}
            text={safetySpeech}
            currentLang={currentLang}
            tone={profile.severity === 'high' ? 'rose' : profile.severity === 'medium' ? 'amber' : 'teal'}
          />
          {(text.tips.length > 0 || text.lookAlike) && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="min-w-[32px] min-h-[32px] rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 flex items-center justify-center text-white/85 shrink-0 cursor-pointer transition-colors"
              aria-expanded={expanded}
              title={
                expanded
                  ? currentLang === 'mr'
                    ? 'तपशील लपवा'
                    : 'Hide tips'
                  : currentLang === 'mr'
                  ? 'सुरक्षित हाताळणी टिप्स पहा'
                  : 'Show safe-handling tips'
              }
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
              />
            </button>
          )}
        </div>
      </div>

      {expanded && (text.tips.length > 0 || text.lookAlike) && (
        <div className={`rounded-xl border p-3 space-y-2 text-xs ${palette.subBox}`}>
          {text.lookAlike && (
            <div className="flex items-start gap-2 text-amber-100">
              <Eye className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-amber-200">
                  {currentLang === 'mr'
                    ? 'समरूप प्रजाती (Look-Alike) तपासणी: '
                    : currentLang === 'hi'
                    ? 'समरूप प्रजाति जांच: '
                    : 'Look-Alike Check: '}
                </span>
                <span>{text.lookAlike}</span>
              </div>
            </div>
          )}

          {text.tips.length > 0 && (
            <ul className="space-y-1 text-white/90 list-disc pl-4">
              {text.tips.map((tip, idx) => (
                <li key={idx} className="leading-relaxed">
                  {tip}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

interface SpeciesSafetyChipProps {
  species: GrassSpecies;
  currentLang: Language;
}

/**
 * Compact inline safety indicator for SpeciesList cards (shown only for flagged toxic/allergen/look-alike species).
 */
export const SpeciesSafetyChip: React.FC<SpeciesSafetyChipProps> = ({
  species,
  currentLang
}) => {
  const profile = getSpeciesSafetyProfile(species);
  if (!profile || !profile.showCardBadge) return null;

  const text = getSafetyText(profile, currentLang);
  const isHigh = profile.severity === 'high';
  const Icon = isHigh ? ShieldAlert : AlertTriangle;

  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[11px] font-bold leading-tight shrink-0 whitespace-nowrap ${
        isHigh
          ? 'bg-rose-500/20 border-rose-400/45 text-rose-200'
          : 'bg-amber-500/18 border-amber-400/40 text-amber-200'
      }`}
      title={text.title}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{text.badge}</span>
    </span>
  );
};
