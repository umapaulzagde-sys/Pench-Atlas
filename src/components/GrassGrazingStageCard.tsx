import React, { useMemo } from 'react';
import { Sprout, Wheat, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import { getGrassGrazingStageProfile, GrazingPhaseStatus } from '../utils/grassGrazingStageHelper';

interface GrassGrazingStageCardProps {
  species: GrassSpecies;
  currentLang: Language;
}

export const GrassGrazingStageCard: React.FC<GrassGrazingStageCardProps> = ({
  species,
  currentLang
}) => {
  const profile = useMemo(() => getGrassGrazingStageProfile(species), [species]);

  if (!profile) return null;

  const renderStatusBadge = (status: GrazingPhaseStatus, label: string) => {
    if (status === 'eagerly_eaten') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 shrink-0">
          <CheckCircle2 className="w-3 h-3 text-emerald-300 shrink-0" />
          <span>{label}</span>
        </span>
      );
    }
    if (status === 'moderately_eaten') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold bg-amber-500/20 text-amber-200 border border-amber-400/40 shrink-0">
          <AlertTriangle className="w-3 h-3 text-amber-300 shrink-0" />
          <span>{label}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold bg-rose-500/20 text-rose-200 border border-rose-400/40 shrink-0">
        <XCircle className="w-3 h-3 text-rose-300 shrink-0" />
        <span>{label}</span>
      </span>
    );
  };

  const patternBadge =
    currentLang === 'mr'
      ? profile.patternBadgeMr
      : currentLang === 'hi'
      ? profile.patternBadgeHi
      : profile.patternBadgeEn;

  return (
    <section className="rounded-2xl bg-white/[0.06] border border-white/14 p-3.5 sm:p-4 space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Sprout className="w-4 h-4 text-emerald-300 shrink-0" />
          <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
            {currentLang === 'mr'
              ? 'चरण्याची अवस्था — कोवळे विरुद्ध पक्व गवत'
              : currentLang === 'hi'
              ? 'चराई अवस्था — कोमल बनाम पकी घास'
              : 'Grazing Stage Guide — Starting vs. Matured'}
          </h3>
        </div>
        <span
          className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
            profile.patternTone === 'both_good'
              ? 'bg-emerald-500/18 text-emerald-200 border-emerald-400/35'
              : profile.patternTone === 'young_only'
              ? 'bg-amber-500/18 text-amber-200 border-amber-400/35'
              : 'bg-rose-500/18 text-rose-200 border-rose-400/35'
          }`}
        >
          {patternBadge}
        </span>
      </div>

      {/* Two-Stage Side-by-Side Comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* Stage 1: Starting / Tender Phase */}
        <div className="rounded-xl bg-black/25 border border-emerald-400/25 p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-200">
              <Sprout className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>
                {currentLang === 'mr'
                  ? '१. सुरुवातीची कोवळी अवस्था'
                  : currentLang === 'hi'
                  ? '१. शुरुआती कोमल अवस्था'
                  : '1. Starting / Tender Phase'}
              </span>
            </span>
            {renderStatusBadge(
              profile.startingPhase.status,
              currentLang === 'mr'
                ? profile.startingPhase.badgeMr
                : currentLang === 'hi'
                ? profile.startingPhase.badgeHi
                : profile.startingPhase.badgeEn
            )}
          </div>
          <p className="text-xs sm:text-sm text-emerald-50/90 leading-relaxed">
            {currentLang === 'mr'
              ? profile.startingPhase.detailMr
              : currentLang === 'hi'
              ? profile.startingPhase.detailHi
              : profile.startingPhase.detailEn}
          </p>
        </div>

        {/* Stage 2: Matured / Seeding Phase */}
        <div
          className={`rounded-xl bg-black/25 border p-3 space-y-1.5 ${
            profile.maturedPhase.status === 'avoided'
              ? 'border-rose-400/30'
              : profile.maturedPhase.status === 'eagerly_eaten'
              ? 'border-emerald-400/25'
              : 'border-amber-400/25'
          }`}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-200">
              <Wheat className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>
                {currentLang === 'mr'
                  ? '२. पक्व / फुलोऱ्यानंतरची अवस्था'
                  : currentLang === 'hi'
                  ? '२. पकी / पुष्पन के बाद की अवस्था'
                  : '2. Matured / Seeding Phase'}
              </span>
            </span>
            {renderStatusBadge(
              profile.maturedPhase.status,
              currentLang === 'mr'
                ? profile.maturedPhase.badgeMr
                : currentLang === 'hi'
                ? profile.maturedPhase.badgeHi
                : profile.maturedPhase.badgeEn
            )}
          </div>
          <p className="text-xs sm:text-sm text-emerald-50/90 leading-relaxed">
            {currentLang === 'mr'
              ? profile.maturedPhase.detailMr
              : currentLang === 'hi'
              ? profile.maturedPhase.detailHi
              : profile.maturedPhase.detailEn}
          </p>
        </div>
      </div>

      {/* Field Management Takeaway */}
      <p className="text-xs text-emerald-100/80 border-t border-white/10 pt-2 leading-relaxed">
        <span className="font-bold text-amber-200">
          {currentLang === 'mr'
            ? 'कुरण व्यवस्थापन टीप: '
            : currentLang === 'hi'
            ? 'चरागाह प्रबंधन सलाह: '
            : 'Meadow Field Note: '}
        </span>
        {currentLang === 'mr'
          ? profile.managementTipMr
          : currentLang === 'hi'
          ? profile.managementTipHi
          : profile.managementTipEn}
      </p>
    </section>
  );
};
