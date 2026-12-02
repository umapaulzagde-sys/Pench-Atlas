import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  Flower2,
  Sprout,
  Wheat,
  CloudRain,
  Wifi,
  MapPin,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Calendar
} from 'lucide-react';
import { GrassPhoto, GrassSpecies, Language } from '../../types';
import { CachedImg } from '../CachedImg';
import {
  MONTHS_DATA,
  matchesSpeciesMonth,
  classifySeasonalPhase
} from '../../utils/seasonalMonthFilter';
import { getSeedHarvestMonthNumbers } from '../../utils/seedHarvestHelper';
import {
  getCuratedPhotoForSpecies,
  getBotanicalPhotoPriorityScore
} from '../../data/speciesPhotoIndex';
import { generateBotanicalSvg } from '../../utils/grassVisuals';
import { dbService } from '../../services/db';
import { toMarathiNumerals } from '../../utils/translationEngine';
import { isStandaloneApkMode } from '../../config/offlineMediaConfig';

interface LiveBloomingSpotlightProps {
  species: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  onSelectSpecies: (sp: GrassSpecies) => void;
}

interface LivePenchSighting {
  id: number;
  scientificName: string;
  commonName: string;
  photoUrl: string;
  place: string;
  observedOn: string;
  photographer: string;
}

type SpotlightMode = 'blooming' | 'grazing' | 'seeds' | 'fungi';

function resolveBestPhoto(sp: GrassSpecies, cachedPhotos: GrassPhoto[]): string {
  const curated = getCuratedPhotoForSpecies(sp.id, sp.scientificName);
  const cleanCached = cachedPhotos.filter(
    (p) => p.speciesId === sp.id && p.url && !dbService.isBadOrBrokenImageUrl(p.url, sp.id)
  );
  const candidates: Array<{ src: string; score: number }> = cleanCached.map((p) => ({
    src: p.thumbnailUrl || p.url,
    score: getBotanicalPhotoPriorityScore(p)
  }));
  if (curated?.photoUrl) {
    candidates.push({
      src: curated.thumbnailUrl || curated.photoUrl,
      score: getBotanicalPhotoPriorityScore(curated)
    });
  }
  if (sp.defaultPhotoUrl) {
    candidates.push({ src: sp.defaultPhotoUrl, score: 10 });
  }
  candidates.sort((a, b) => b.score - a.score);
  return (
    candidates[0]?.src ||
    generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName)
  );
}

export const LiveBloomingSpotlight: React.FC<LiveBloomingSpotlightProps> = ({
  species,
  cachedPhotos,
  currentLang,
  onSelectSpecies
}) => {
  const realCurrentMonth = new Date().getMonth() + 1;
  const [selectedMonth, setSelectedMonth] = useState<number>(realCurrentMonth);
  const [activeMode, setActiveMode] = useState<SpotlightMode>('blooming');
  const [liveCount, setLiveCount] = useState<number>(0);
  const [liveSightings, setLiveSightings] = useState<LivePenchSighting[]>([]);

  const monthInfo = MONTHS_DATA.find((m) => m.id === selectedMonth) || MONTHS_DATA[0];
  const monthLabel =
    currentLang === 'mr'
      ? monthInfo.nameMr
      : currentLang === 'hi'
      ? monthInfo.nameHi
      : monthInfo.nameEn;

  const isMonsoonMonth = selectedMonth >= 6 && selectedMonth <= 10;

  const isOnline =
    typeof navigator !== 'undefined' &&
    navigator.onLine &&
    (typeof localStorage === 'undefined' ||
      localStorage.getItem('offline_only_mode') !== 'true');

  const formatNum = (n: number) =>
    currentLang === 'mr' || currentLang === 'hi' ? toMarathiNumerals(n) : String(n);

  // 1. Blooming Now species for selectedMonth
  const bloomingItems = useMemo(() => {
    const scored: Array<{ sp: GrassSpecies; stage: string; priority: number }> = [];
    for (const sp of species) {
      if (sp.plantType === 'fungi_algae_lichen') continue;
      if (!matchesSpeciesMonth(sp, selectedMonth)) continue;
      const phase = classifySeasonalPhase(sp, selectedMonth);
      const stage =
        phase === 'fruiting'
          ? currentLang === 'mr'
            ? 'फळे व बिया'
            : currentLang === 'hi'
            ? 'फल व बीज'
            : 'Fruiting'
          : currentLang === 'mr'
          ? 'फुलोरा सक्रिय'
          : currentLang === 'hi'
          ? 'पुष्पन सक्रिय'
          : 'Blooming';
      const typeBoost =
        sp.plantType === 'tree'
          ? 28
          : sp.plantType === 'climber_parasite'
          ? 24
          : sp.plantType === 'medicinal'
          ? 20
          : 15;
      const phaseBoost = phase === 'flowering' ? 20 : 10;
      scored.push({ sp, stage, priority: typeBoost + phaseBoost + (sp.priority || 0) });
    }
    scored.sort((a, b) => b.priority - a.priority);
    return scored;
  }, [species, selectedMonth, currentLang]);

  // 2. Peak Grazing Grasses for selectedMonth (High/Medium palatable grasses in tender or active forage stage)
  const grazingItems = useMemo(() => {
    const scored: Array<{ sp: GrassSpecies; stage: string; priority: number }> = [];
    for (const sp of species) {
      const isGrass = !sp.plantType || sp.plantType === 'grass';
      if (!isGrass) continue;
      if (sp.palatability !== 'High' && sp.palatability !== 'Medium') continue;

      const isActiveThisMonth = matchesSpeciesMonth(sp, selectedMonth);
      const isTenderSeason = selectedMonth >= 7 && selectedMonth <= 11;
      const isGreenFlush = selectedMonth === 6 || selectedMonth === 7 || selectedMonth === 8;

      if (!isActiveThisMonth && !isTenderSeason) continue;

      const stage = isGreenFlush
        ? currentLang === 'mr'
          ? 'कोवळे पौष्टिक गवत'
          : currentLang === 'hi'
          ? 'कोमल पौष्टिक घास'
          : 'Tender Grazing Peak'
        : sp.palatability === 'High'
        ? currentLang === 'mr'
          ? 'उत्तम वन्यजीव चारा'
          : currentLang === 'hi'
          ? 'उत्तम वन्यजीव चारा'
          : 'High Forage Value'
        : currentLang === 'mr'
        ? 'मध्यम चारा गवत'
        : currentLang === 'hi'
        ? 'मध्यम चारा घास'
        : 'Moderate Forage';

      const boost =
        (sp.palatability === 'High' ? 40 : 18) +
        (isActiveThisMonth ? 20 : 5) +
        (sp.priority || 0);
      scored.push({ sp, stage, priority: boost });
    }
    scored.sort((a, b) => b.priority - a.priority);
    return scored;
  }, [species, selectedMonth, currentLang]);

  // 3. Seed Collection Window for selectedMonth
  const seedItems = useMemo(() => {
    const scored: Array<{ sp: GrassSpecies; stage: string; priority: number }> = [];
    for (const sp of species) {
      if (sp.plantType === 'fungi_algae_lichen' || sp.plantType === 'weed') continue;
      const harvestMonths = getSeedHarvestMonthNumbers(sp);
      if (!harvestMonths.includes(selectedMonth)) continue;

      const stage =
        sp.plantType === 'tree'
          ? currentLang === 'mr'
            ? 'वृक्ष बिया संकलन'
            : currentLang === 'hi'
            ? 'वृक्ष बीज संग्रह'
            : 'Tree Seed Window'
          : currentLang === 'mr'
          ? 'पक्व बियाणे तयार'
          : currentLang === 'hi'
          ? 'पक्व बीज तैयार'
          : 'Seed Harvest Ready';

      const boost =
        (sp.palatability === 'High' ? 25 : 10) +
        (sp.plantType === 'grass' || !sp.plantType ? 20 : 15) +
        (sp.priority || 0);
      scored.push({ sp, stage, priority: boost });
    }
    scored.sort((a, b) => b.priority - a.priority);
    return scored;
  }, [species, selectedMonth, currentLang]);

  // 4. Monsoon Fungi, Algae & Lichens Alert
  const fungiItems = useMemo(() => {
    const scored: Array<{ sp: GrassSpecies; stage: string; priority: number }> = [];
    for (const sp of species) {
      if (sp.plantType !== 'fungi_algae_lichen') continue;
      const activeInMonth = matchesSpeciesMonth(sp, selectedMonth);
      const isLichen = sp.fungiAlgaeLichenCategory === 'forest_lichen';
      const isAlgae = sp.fungiAlgaeLichenCategory === 'forest_algae';

      // Lichens persist year-round; fungi peak in monsoon (Jun-Oct)
      if (!activeInMonth && !isLichen && isMonsoonMonth) continue;

      const stage = isLichen
        ? currentLang === 'mr'
          ? 'वर्षभर · झाडसाल'
          : currentLang === 'hi'
          ? 'वर्षभर · छाल पर'
          : 'Year-round Lichen'
        : isAlgae
        ? currentLang === 'mr'
          ? 'ओढे व पाणथळ'
          : currentLang === 'hi'
          ? 'झरने व जलस्रोत'
          : 'Stream Algae'
        : activeInMonth
        ? currentLang === 'mr'
          ? 'पावसाळी अळंबी सक्रिय'
          : currentLang === 'hi'
          ? 'मानसून कवक सक्रिय'
          : 'Active Monsoon Fungi'
        : currentLang === 'mr'
        ? 'पावसाळ्यात आढळ (जून–सप्टें)'
        : currentLang === 'hi'
        ? 'मानसून में सक्रिय'
        : 'Monsoon Peak (Jun–Sep)';

      const boost = (activeInMonth ? 40 : 15) + (isLichen ? 10 : 20);
      scored.push({ sp, stage, priority: boost });
    }
    scored.sort((a, b) => b.priority - a.priority);
    return scored;
  }, [species, selectedMonth, isMonsoonMonth, currentLang]);

  // Live Pench sightings when online (disabled in standalone offline APK)
  useEffect(() => {
    if (!isOnline || isStandaloneApkMode()) return;
    let cancelled = false;
    fetch(`/api/encyclopedia/pench-live-bloom?month=${realCurrentMonth}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setLiveCount(Number(data.totalRegionSightings ?? data.totalResults ?? 0));
        const rows = Array.isArray(data.recentSightings)
          ? data.recentSightings
          : Array.isArray(data.sightings)
          ? data.sightings
          : [];
        setLiveSightings(rows.slice(0, 6));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOnline, realCurrentMonth]);

  const activeList =
    activeMode === 'blooming'
      ? bloomingItems
      : activeMode === 'grazing'
      ? grazingItems
      : activeMode === 'seeds'
      ? seedItems
      : fungiItems;

  const visibleCards = activeList.slice(0, 12);

  const tabs: Array<{
    id: SpotlightMode;
    labelMr: string;
    labelHi: string;
    labelEn: string;
    count: number;
    Icon: React.ComponentType<{ className?: string }>;
    activeBg: string;
  }> = [
    {
      id: 'blooming',
      labelMr: 'फुलणारे',
      labelHi: 'खिलने वाले',
      labelEn: 'Blooming',
      count: bloomingItems.length,
      Icon: Flower2,
      activeBg: 'bg-pink-400 text-[#230614]'
    },
    {
      id: 'grazing',
      labelMr: 'उत्तम चारा गवत',
      labelHi: 'उत्तम चारा घास',
      labelEn: 'Peak Grazing',
      count: grazingItems.length,
      Icon: Wheat,
      activeBg: 'bg-emerald-400 text-[#051B10]'
    },
    {
      id: 'seeds',
      labelMr: 'बिया संकलन',
      labelHi: 'बीज संग्रह',
      labelEn: 'Seed Window',
      count: seedItems.length,
      Icon: Sprout,
      activeBg: 'bg-amber-400 text-[#1F1404]'
    },
    {
      id: 'fungi',
      labelMr: 'बुरशी व दगडफूल',
      labelHi: 'कवक व लाइकेन',
      labelEn: 'Monsoon Fungi',
      count: fungiItems.length,
      Icon: CloudRain,
      activeBg: 'bg-cyan-400 text-[#041D24]'
    }
  ];

  const handleStepMonth = (delta: number) => {
    setSelectedMonth((prev) => ((prev - 1 + delta + 12) % 12) + 1);
  };

  return (
    <section className="glass-crystal-dark rounded-[24px] p-4 sm:p-5 space-y-3.5 text-white">
      {/* Header Row with Live Month Switcher */}
      <div className="flex items-start sm:items-center justify-between gap-2.5 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              {currentLang === 'mr'
                ? `${monthLabel} · पेंच हंगामी स्पॉटलाईट`
                : currentLang === 'hi'
                ? `${monthLabel} · पेंच मौसमी स्पॉटलाइट`
                : `${monthLabel} · Pench Seasonal Spotlight`}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-white mt-0.5 leading-snug">
            {selectedMonth === realCurrentMonth
              ? currentLang === 'mr'
                ? 'सध्या पेंच जंगलात काय फुलत व बहरत आहे?'
                : currentLang === 'hi'
                ? 'अभी पेंच जंगल में क्या खिल रहा है?'
                : "What's Active Now in Pench Forest"
              : currentLang === 'mr'
              ? `${monthLabel} महिन्यातील पेंच वनस्पती स्थिती`
              : currentLang === 'hi'
              ? `${monthLabel} माह में पेंच वनस्पति स्थिति`
              : `Pench Field Activity in ${monthLabel}`}
          </h3>
        </div>

        {/* Compact Month Stepper + Live Online Count */}
        <div className="flex items-center gap-1.5 shrink-0">
          {selectedMonth !== realCurrentMonth && (
            <button
              type="button"
              onClick={() => setSelectedMonth(realCurrentMonth)}
              className="px-2.5 min-h-[34px] rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold cursor-pointer transition-colors whitespace-nowrap"
            >
              {currentLang === 'mr' ? 'चालू महिना' : currentLang === 'hi' ? 'वर्तमान माह' : 'This Month'}
            </button>
          )}
          <div className="inline-flex items-center rounded-xl bg-black/35 border border-white/15 p-0.5">
            <button
              type="button"
              onClick={() => handleStepMonth(-1)}
              aria-label="Previous month"
              className="w-8 h-8 rounded-lg hover:bg-white/12 flex items-center justify-center text-emerald-200 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 text-xs font-bold text-white inline-flex items-center gap-1 whitespace-nowrap">
              <Calendar className="w-3 h-3 text-amber-300 shrink-0" />
              <span>{currentLang === 'mr' ? monthInfo.shortMr : currentLang === 'hi' ? monthInfo.shortHi : monthInfo.shortEn}</span>
            </span>
            <button
              type="button"
              onClick={() => handleStepMonth(1)}
              aria-label="Next month"
              className="w-8 h-8 rounded-lg hover:bg-white/12 flex items-center justify-center text-emerald-200 cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4 Interactive Seasonal Mode Tabs (Single-Row Scrollable) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {tabs.map((tab) => {
          const Icon = tab.Icon;
          const isActive = activeMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveMode(tab.id)}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? `${tab.activeBg} shadow-sm`
                  : 'bg-white/[0.07] hover:bg-white/[0.14] text-emerald-100 border border-white/12'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>
                {currentLang === 'mr'
                  ? tab.labelMr
                  : currentLang === 'hi'
                  ? tab.labelHi
                  : tab.labelEn}
              </span>
              <span
                className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                  isActive ? 'bg-black/20 font-extrabold' : 'bg-black/30 text-emerald-200/85'
                }`}
              >
                {formatNum(tab.count)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Dry-Season Context Note for Fungi Tab */}
      {activeMode === 'fungi' && !isMonsoonMonth && (
        <div className="rounded-xl bg-cyan-950/40 border border-cyan-400/30 px-3 py-2 text-xs text-cyan-100 flex items-center justify-between gap-2 flex-wrap">
          <span>
            {currentLang === 'mr'
              ? `${monthLabel} मध्ये जंगली अळंब्या सुप्तावस्थेत असतात — दगडफूल (Lichens) वर्षभर झाडांच्या सालीवर दिसतात.`
              : currentLang === 'hi'
              ? `${monthLabel} में वन कवक सुप्त रहते हैं — लाइकेन वर्षभर वृक्षों की छाल पर दिखते हैं।`
              : `Wild mushrooms are dormant in ${monthLabel} — bark lichens stay visible year-round. Peak monsoon fungi return in Jun–Sep.`}
          </span>
          <button
            type="button"
            onClick={() => setSelectedMonth(8)}
            className="text-cyan-300 font-bold hover:underline cursor-pointer whitespace-nowrap"
          >
            {currentLang === 'mr' ? 'ऑगस्ट पहा →' : currentLang === 'hi' ? 'अगस्त देखें →' : 'Preview Aug →'}
          </button>
        </div>
      )}

      {/* Horizontal Scroll of Seasonal Species Cards */}
      {visibleCards.length > 0 ? (
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          {visibleCards.map(({ sp, stage }) => {
            const photoUrl = resolveBestPhoto(sp, cachedPhotos);
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => onSelectSpecies(sp)}
                className="w-40 sm:w-44 shrink-0 rounded-2xl overflow-hidden bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-left transition-all cursor-pointer group active:scale-[0.98]"
              >
                <div className="relative h-28 w-full bg-[#06180F] overflow-hidden">
                  <CachedImg
                    src={photoUrl}
                    speciesId={sp.id}
                    lowBandwidthMode="thumbnail"
                    alt={sp.marathiName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/80 to-transparent" />
                  <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/75 backdrop-blur-sm border border-white/15 text-[10px] font-bold text-amber-200 max-w-[90%] truncate">
                    <span>{stage}</span>
                  </span>
                </div>
                <div className="p-2.5 space-y-0.5">
                  <p className="text-xs sm:text-sm font-bold text-white leading-snug break-words whitespace-normal group-hover:text-emerald-300 transition-colors">
                    {currentLang === 'en' ? sp.englishName : sp.marathiName}
                  </p>
                  <p className="text-[11px] italic text-emerald-200/80 leading-snug break-words whitespace-normal" data-no-dom-translate="true">
                    {sp.scientificName}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl bg-black/25 border border-white/10 p-4 text-center text-xs text-emerald-100/80">
          {currentLang === 'mr'
            ? `${monthLabel} महिन्यासाठी या विभागात मर्यादित नोंदी आहेत — इतर महिना किंवा विभाग निवडा.`
            : `Limited activity in ${monthLabel} for this filter — switch month or category tab.`}
        </div>
      )}

      {/* Optional Live Pench iNaturalist Sightings Ribbon (Only when Online) */}
      {isOnline && liveSightings.length > 0 && selectedMonth === realCurrentMonth && (
        <div className="pt-2.5 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-emerald-200">
              <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>
                {currentLang === 'mr'
                  ? 'पेंच परिसरातील ताज्या नागरिक नोंदी (iNaturalist)'
                  : currentLang === 'hi'
                  ? 'पेंच क्षेत्र की ताज़ा नागरिक प्रविष्टियाँ'
                  : 'Recent Citizen Sightings Around Pench'}
              </span>
            </span>
            {liveCount > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 tabular-nums shrink-0">
                <Wifi className="w-3 h-3" />
                <span>{formatNum(liveCount)}</span>
              </span>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {liveSightings.map((obs) => {
              const matchedLocal = species.find(
                (s) =>
                  s.scientificName.toLowerCase().trim() ===
                  (obs.scientificName || '').toLowerCase().trim()
              );
              return (
                <button
                  key={obs.id}
                  type="button"
                  onClick={() => {
                    if (matchedLocal) onSelectSpecies(matchedLocal);
                  }}
                  disabled={!matchedLocal}
                  className={`flex items-center gap-2 p-1.5 pr-3 rounded-xl bg-black/30 border border-white/12 shrink-0 max-w-[230px] text-left ${
                    matchedLocal
                      ? 'hover:bg-white/10 cursor-pointer'
                      : 'opacity-85 cursor-default'
                  }`}
                >
                  <img
                    src={obs.photoUrl}
                    alt={obs.scientificName}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-lg object-cover shrink-0 bg-[#06180F]"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">
                      {matchedLocal
                        ? currentLang === 'en'
                          ? matchedLocal.englishName
                          : matchedLocal.marathiName
                        : obs.commonName || obs.scientificName}
                    </p>
                    <p className="text-[10px] italic text-emerald-200/75 truncate">
                      {obs.scientificName}
                    </p>
                  </div>
                  {matchedLocal && (
                    <ArrowUpRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
