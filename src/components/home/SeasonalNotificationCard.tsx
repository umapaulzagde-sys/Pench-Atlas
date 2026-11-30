import React, { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronRight,
  Flower2,
  Sprout,
  ChevronDown,
  ChevronUp,
  Sparkles
} from 'lucide-react';
import { GrassPhoto, GrassSpecies, Language } from '../../types';
import {
  buildSeasonalDigest,
  MONTHS_DATA
} from '../../utils/seasonalMonthFilter';
import { getCuratedPhotoForSpecies, getBotanicalPhotoPriorityScore } from '../../data/speciesPhotoIndex';
import { generateBotanicalSvg } from '../../utils/grassVisuals';
import { toMarathiNumerals } from '../../utils/translationEngine';
import { dbService } from '../../services/db';
import { CachedImg } from '../CachedImg';
import { PlantTypeFilterType } from '../SpeciesList';
import { MonthSymbolIcon, getMonthSpecialTag, PhenologySymbolLegend } from '../MonthPhenologySymbol';

interface SeasonalNotificationCardProps {
  species: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  onSelectSpecies: (species: GrassSpecies) => void;
  onOpenCalendarMonth: (category: PlantTypeFilterType, monthId: number) => void;
}

function wrapMonthId(monthId: number): number {
  const m = ((monthId - 1) % 12 + 12) % 12;
  return m + 1;
}

function resolveCardPhoto(sp: GrassSpecies, cachedPhotos: GrassPhoto[]): string {
  const curatedRaw = getCuratedPhotoForSpecies(sp.id, sp.scientificName);
  const curated =
    curatedRaw &&
    !dbService.isBadOrBrokenImageUrl(curatedRaw.photoUrl, sp.id) &&
    !dbService.isBadOrBrokenImageUrl(curatedRaw.thumbnailUrl, sp.id)
      ? curatedRaw
      : null;

  const cleanCached = cachedPhotos.filter(
    (p) => p.speciesId === sp.id && p.url && !dbService.isBadOrBrokenImageUrl(p.url, sp.id)
  );

  const candidates: Array<{ src: string; score: number }> = cleanCached.map((p) => ({
    src: p.thumbnailUrl || p.url || '',
    score: getBotanicalPhotoPriorityScore(p)
  }));

  if (curated) {
    candidates.push({
      src: curated.thumbnailUrl || curated.photoUrl,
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

export const SeasonalNotificationCard: React.FC<SeasonalNotificationCardProps> = ({
  species,
  cachedPhotos,
  currentLang,
  onSelectSpecies,
  onOpenCalendarMonth
}) => {
  const currentMonthId = new Date().getMonth() + 1;
  const nextMonthId = wrapMonthId(currentMonthId + 1);
  const thirdMonthId = wrapMonthId(currentMonthId + 2);

  const threeMonthIds = useMemo(
    () => [currentMonthId, nextMonthId, thirdMonthId],
    [currentMonthId, nextMonthId, thirdMonthId]
  );

  const [selectedMonthId, setSelectedMonthId] = useState<number>(currentMonthId);
  const [phaseFilter, setPhaseFilter] = useState<'all' | 'flowering' | 'fruiting'>('all');
  const [collapsed, setCollapsed] = useState<boolean>(false);

  const threeMonthDigests = useMemo(
    () =>
      threeMonthIds.map((mId) => ({
        monthId: mId,
        digest: buildSeasonalDigest(species, mId)
      })),
    [species, threeMonthIds]
  );

  const activeEntry =
    threeMonthDigests.find((entry) => entry.monthId === selectedMonthId) || threeMonthDigests[0];
  const digest = activeEntry.digest;
  const nextMonthDigest = threeMonthDigests[1].digest;
  const activeMonthMeta = MONTHS_DATA.find((item) => item.id === selectedMonthId) || MONTHS_DATA[0];

  const visibleHighlights = useMemo(() => {
    const base =
      phaseFilter === 'all'
        ? digest.featured
        : digest.allMatches.filter((item) => {
            if (phaseFilter === 'flowering') return item.phase === 'flowering' || item.phase === 'both';
            return item.phase === 'fruiting' || item.phase === 'both';
          });
    return base.slice(0, 10);
  }, [digest, phaseFilter]);

  const nextMonthSpecials = useMemo(
    () => nextMonthDigest.featured.slice(0, 4),
    [nextMonthDigest]
  );

  const formatNum = (n: number) => (currentLang === 'en' ? String(n) : toMarathiNumerals(n));

  const getMonthMeta = (mId: number) => MONTHS_DATA.find((item) => item.id === mId) || MONTHS_DATA[0];

  const getMonthLabel = (mId: number) => {
    const m = getMonthMeta(mId);
    return currentLang === 'mr' ? m.nameMr : currentLang === 'hi' ? m.nameHi : m.nameEn;
  };

  const monthLabel = getMonthLabel(selectedMonthId);
  const nextMonthLabel = getMonthLabel(nextMonthId);

  const getMonthSlotBadge = (idx: number) => {
    if (idx === 0) {
      return currentLang === 'mr' ? 'चालू' : currentLang === 'hi' ? 'चालू' : 'Now';
    }
    if (idx === 1) {
      return currentLang === 'mr' ? 'पुढील · खास' : currentLang === 'hi' ? 'अगला · खास' : 'Next · Special';
    }
    return currentLang === 'mr' ? 'येणारा' : currentLang === 'hi' ? 'आगामी' : 'Upcoming';
  };

  return (
    <section
      aria-label="3-Month Seasonal Flowering and Fruiting Forecast"
      className="glass-crystal-dark rounded-2xl p-3.5 sm:p-4 space-y-3"
    >
      {/* Clear Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Calendar className="w-4 h-4 text-emerald-300 shrink-0" />
          <h3 className="text-sm sm:text-base font-bold text-white truncate">
            {currentLang === 'mr'
              ? '३ महिन्यांचा पेंच हंगाम'
              : currentLang === 'hi'
              ? '३ महीनों का पेंच मौसम'
              : '3-Month Pench Season'}
          </h3>
          <span className="text-xs font-semibold text-emerald-300/95 tabular-nums shrink-0">
            · {formatNum(digest.allMatches.length)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenCalendarMonth('grass', selectedMonthId)}
            className="text-xs font-semibold text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-0.5 cursor-pointer"
          >
            <span>{currentLang === 'mr' ? '१२ महिने दिनदर्शिका' : currentLang === 'hi' ? '१२ माह कैलेंडर' : '12-Mo Calendar'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand seasonal forecast' : 'Collapse seasonal forecast'}
            className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 text-emerald-100 flex items-center justify-center transition-colors cursor-pointer"
          >
            {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 3-Month Selector Tiles with Phenology Symbol & Why-Special Label */}
      <div className="grid grid-cols-3 gap-2">
        {threeMonthDigests.map(({ monthId, digest: mDigest }, idx) => {
          const isSelected = selectedMonthId === monthId;
          const isNextComing = idx === 1;
          const mMeta = getMonthMeta(monthId);
          const label = getMonthLabel(monthId);
          const specialTag = getMonthSpecialTag(mMeta, currentLang);
          return (
            <button
              key={monthId}
              type="button"
              onClick={() => {
                setSelectedMonthId(monthId);
                setPhaseFilter('all');
                if (collapsed) setCollapsed(false);
              }}
              className={`rounded-xl px-2.5 py-2 text-left transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-[#10B981] text-white border-emerald-400/80 shadow-[0_4px_14px_-2px_rgba(16,185,129,0.5)]'
                  : isNextComing
                  ? 'bg-white/8 hover:bg-white/14 text-white border-emerald-400/35'
                  : 'bg-white/5 hover:bg-white/12 text-emerald-100/90 border-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`text-xs font-medium truncate ${
                    isSelected ? 'text-emerald-50' : isNextComing ? 'text-emerald-300' : 'text-emerald-200/80'
                  }`}
                >
                  {getMonthSlotBadge(idx)}
                </span>
                <MonthSymbolIcon
                  symbolType={mMeta.symbolType}
                  active={isSelected}
                  className="w-4 h-4 shrink-0"
                />
              </div>
              <div className="flex items-baseline justify-between gap-1 mt-1">
                <span className="text-sm font-bold leading-tight truncate">
                  {label}
                </span>
                <span className={`text-xs font-semibold tabular-nums shrink-0 ${isSelected ? 'text-white/95' : 'text-emerald-200/75'}`}>
                  {formatNum(mDigest.allMatches.length)}
                </span>
              </div>
              <p className={`text-xs leading-snug truncate mt-0.5 ${isSelected ? 'text-emerald-50/95' : 'text-emerald-200/85'}`}>
                {specialTag}
              </p>
            </button>
          );
        })}
      </div>

      {!collapsed && (
        <>
          {/* Active Month Special Purpose Banner */}
          <div className="rounded-xl bg-white/6 border border-white/10 px-3 py-2 flex items-start gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0 mt-0.5">
              <MonthSymbolIcon symbolType={activeMonthMeta.symbolType} className="w-4 h-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-emerald-300">
                {monthLabel} — {getMonthSpecialTag(activeMonthMeta, currentLang)}
              </p>
              <p className="text-xs sm:text-sm text-emerald-50/90 leading-snug mt-0.5">
                {currentLang === 'mr'
                  ? activeMonthMeta.seasonContextMr
                  : currentLang === 'hi'
                  ? activeMonthMeta.seasonContextHi
                  : activeMonthMeta.seasonContextEn}
              </p>
            </div>
          </div>

          {/* Phase Filter Row */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setPhaseFilter('all')}
              className={`min-h-[32px] px-3 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer tabular-nums ${
                phaseFilter === 'all'
                  ? 'bg-[#10B981] text-white font-semibold'
                  : 'bg-white/8 text-emerald-100 hover:bg-white/15 hover:text-white'
              }`}
            >
              {currentLang === 'mr'
                ? `सर्व (${formatNum(digest.allMatches.length)})`
                : currentLang === 'hi'
                ? `सभी (${formatNum(digest.allMatches.length)})`
                : `All (${digest.allMatches.length})`}
            </button>

            <button
              type="button"
              onClick={() => setPhaseFilter('flowering')}
              className={`min-h-[32px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer tabular-nums ${
                phaseFilter === 'flowering'
                  ? 'bg-[#10B981] text-white font-semibold'
                  : 'bg-white/8 text-emerald-100 hover:bg-white/15 hover:text-white'
              }`}
            >
              <Flower2 className="w-3.5 h-3.5" />
              <span>
                {currentLang === 'mr'
                  ? `फुलोरा (${formatNum(digest.floweringCount)})`
                  : currentLang === 'hi'
                  ? `पुष्पन (${formatNum(digest.floweringCount)})`
                  : `Bloom (${digest.floweringCount})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPhaseFilter('fruiting')}
              className={`min-h-[32px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer tabular-nums ${
                phaseFilter === 'fruiting'
                  ? 'bg-[#10B981] text-white font-semibold'
                  : 'bg-white/8 text-emerald-100 hover:bg-white/15 hover:text-white'
              }`}
            >
              <Sprout className="w-3.5 h-3.5" />
              <span>
                {currentLang === 'mr'
                  ? `फळे / बियाणे (${formatNum(digest.fruitingCount)})`
                  : currentLang === 'hi'
                  ? `फल / बीज (${formatNum(digest.fruitingCount)})`
                  : `Fruit / Seed (${digest.fruitingCount})`}
              </span>
            </button>
          </div>

          {/* Swipeable Species Photo Cards */}
          {visibleHighlights.length === 0 ? (
            <p className="py-2 text-center text-sm text-emerald-100/80">
              {currentLang === 'mr'
                ? `${monthLabel} महिन्यासाठी या टप्प्यात नोंद नाही.`
                : `No species in this phase for ${monthLabel}.`}
            </p>
          ) : (
            <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {visibleHighlights.map((item) => {
                const sp = item.species;
                const photo = resolveCardPhoto(sp, cachedPhotos);
                const fallbackSvg = generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName);
                const phaseText =
                  currentLang === 'mr'
                    ? item.phaseLabelMr
                    : currentLang === 'hi'
                    ? item.phaseLabelHi
                    : item.phaseLabelEn;

                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => onSelectSpecies(sp)}
                    className="shrink-0 w-36 sm:w-44 rounded-xl bg-black/35 hover:bg-black/50 border border-white/15 overflow-hidden text-left active:scale-[0.98] cursor-pointer group flex flex-col transition-all"
                  >
                    <div className="relative h-20 w-full bg-emerald-950/40 overflow-hidden">
                      <CachedImg
                        src={photo}
                        fallback={<img src={fallbackSvg} alt={sp.marathiName} className="w-full h-full object-cover" />}
                        alt={sp.marathiName}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <span className="absolute bottom-1 left-2 text-xs font-semibold text-emerald-200 truncate max-w-[90%]">
                        {phaseText}
                      </span>
                    </div>

                    <div className="p-2">
                      <p className="text-xs sm:text-sm font-bold text-white leading-snug break-words whitespace-normal">
                        {currentLang === 'en' ? sp.englishName : sp.marathiName}
                      </p>
                      <p className="text-xs italic text-emerald-200/80 leading-snug break-words whitespace-normal mt-0.5" data-no-dom-translate="true">
                        {sp.scientificName}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Compact Symbol Legend */}
          <PhenologySymbolLegend currentLang={currentLang} compact />

          {/* Inline Next-Month Special Species Row */}
          {selectedMonthId !== nextMonthId && nextMonthSpecials.length > 0 && (
            <div className="pt-2.5 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 truncate">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {currentLang === 'mr'
                      ? `पुढील महिना (${nextMonthLabel}) खास:`
                      : currentLang === 'hi'
                      ? `अगला माह (${nextMonthLabel}) खास:`
                      : `Next Month (${nextMonthLabel}) Specials:`}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMonthId(nextMonthId);
                    setPhaseFilter('all');
                  }}
                  className="text-xs font-semibold text-emerald-200 hover:text-white inline-flex items-center gap-0.5 cursor-pointer shrink-0"
                >
                  <span>{currentLang === 'mr' ? 'सर्व पहा' : currentLang === 'hi' ? 'सभी देखें' : 'View All'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {nextMonthSpecials.map((item) => {
                  const sp = item.species;
                  const thumb = resolveCardPhoto(sp, cachedPhotos);
                  const fallbackSvg = generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName);
                  return (
                    <button
                      key={`next-${sp.id}`}
                      type="button"
                      onClick={() => onSelectSpecies(sp)}
                      className="shrink-0 flex items-center gap-2 pr-3 pl-1.5 py-1.5 rounded-xl bg-white/8 hover:bg-white/15 text-white border border-white/12 transition-colors cursor-pointer"
                    >
                      <div className="w-7 h-7 rounded-lg overflow-hidden bg-black/30 shrink-0">
                        <CachedImg
                          src={thumb}
                          fallback={<img src={fallbackSvg} alt={sp.marathiName} className="w-full h-full object-cover" />}
                          alt={sp.marathiName}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-xs font-semibold text-emerald-50 whitespace-nowrap">
                        {currentLang === 'en' ? sp.englishName : sp.marathiName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
};

