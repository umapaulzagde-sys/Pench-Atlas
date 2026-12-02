import React, { useState, useMemo } from 'react';
import {
  Eye,
  Hand,
  Check,
  RotateCcw,
  Camera,
  SlidersHorizontal,
  Sprout,
  Feather,
  ChevronRight,
  Search,
  X
} from 'lucide-react';
import { GrassSpecies, GrassPhoto, Language, LeafFeel, InflorescenceLook } from '../types';
import { healthMonitor } from '../services/healthMonitor';
import { generateBotanicalSvg } from '../utils/grassVisuals';
import { t } from '../utils/strings';
import { toMarathiNumerals } from '../utils/translationEngine';
import { getConciseSnippet } from '../utils/readableBullets';
import { CachedImg } from './CachedImg';

interface VisualIdentificationKeyProps {
  species: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  onSelectSpecies: (species: GrassSpecies) => void;
  onRecordObservation: (species: GrassSpecies) => void;
  onOpenOfflineCamera?: () => void;
}

type AwnChoice = 'any' | 'twisted_long' | 'silky_bristles' | 'awnless' | 'hooked';
type HabitChoice = 'any' | 'creeping' | 'tussock' | 'giant';

export const VisualIdentificationKey: React.FC<VisualIdentificationKeyProps> = ({
  species,
  cachedPhotos,
  currentLang,
  onSelectSpecies,
  onRecordObservation,
  onOpenOfflineCamera
}) => {
  const [selectedLook, setSelectedLook] = useState<InflorescenceLook | 'any'>('any');
  const [selectedFeel, setSelectedFeel] = useState<LeafFeel | 'any'>('any');
  const [selectedAwn, setSelectedAwn] = useState<AwnChoice>('any');
  const [selectedHabit, setSelectedHabit] = useState<HabitChoice>('any');
  const [questionQuery, setQuestionQuery] = useState('');

  const activeFilterCount =
    (selectedLook !== 'any' ? 1 : 0) +
    (selectedFeel !== 'any' ? 1 : 0) +
    (selectedAwn !== 'any' ? 1 : 0) +
    (selectedHabit !== 'any' ? 1 : 0);

  const candidateScores = useMemo(() => {
    return species
      .filter((sp) => sp.plantType !== 'medicinal' && sp.plantType !== 'tree')
      .map((sp) => {
        let score = 0;
        let maxPossible = 0;

        if (selectedLook !== 'any') {
          maxPossible += 30;
          if (sp.inflorescenceLook === selectedLook) score += 30;
        }

        if (selectedFeel !== 'any') {
          maxPossible += 30;
          if (sp.leafBladeFeel === selectedFeel) score += 30;
        }

        if (selectedAwn !== 'any') {
          maxPossible += 20;
          const seedText = (sp.seedAppearance + ' ' + sp.keyDiagnosticFeatures).toLowerCase();
          if (
            selectedAwn === 'twisted_long' &&
            (seedText.includes('twisted') ||
              seedText.includes('geniculate') ||
              seedText.includes('kusal') ||
              seedText.includes('awn'))
          ) {
            score += 20;
          } else if (
            selectedAwn === 'silky_bristles' &&
            (seedText.includes('silky') ||
              seedText.includes('bristle') ||
              seedText.includes('hair') ||
              seedText.includes('plume'))
          ) {
            score += 20;
          } else if (
            selectedAwn === 'awnless' &&
            (seedText.includes('awnless') ||
              sp.ligule.includes('absent') ||
              seedText.includes('naked') ||
              seedText.includes('free'))
          ) {
            score += 20;
          } else if (
            selectedAwn === 'hooked' &&
            (seedText.includes('hook') ||
              seedText.includes('bur') ||
              seedText.includes('prickl') ||
              seedText.includes('cling'))
          ) {
            score += 20;
          }
        }

        if (selectedHabit !== 'any') {
          maxPossible += 20;
          const habitText = sp.habit.toLowerCase();
          if (
            selectedHabit === 'creeping' &&
            (habitText.includes('creeping') || habitText.includes('stolon') || habitText.includes('prostrate'))
          ) {
            score += 20;
          } else if (
            selectedHabit === 'tussock' &&
            (habitText.includes('tufted') || habitText.includes('clump') || habitText.includes('caespitose'))
          ) {
            score += 20;
          } else if (
            selectedHabit === 'giant' &&
            (habitText.includes('robust') ||
              habitText.includes('tall') ||
              habitText.includes('bamboo') ||
              sp.heightRange.includes('200') ||
              sp.heightRange.includes('300'))
          ) {
            score += 20;
          }
        }

        const matchPercent = maxPossible > 0 ? Math.round((score / maxPossible) * 100) : 100;
        return { species: sp, matchPercent };
      })
      .filter((item) => activeFilterCount === 0 || item.matchPercent >= 60)
      .sort((a, b) => b.matchPercent - a.matchPercent);
  }, [species, selectedLook, selectedFeel, selectedAwn, selectedHabit, activeFilterCount]);

  const resetFilters = () => {
    setSelectedLook('any');
    setSelectedFeel('any');
    setSelectedAwn('any');
    setSelectedHabit('any');
  };

  const formatNum = (n: number) => (currentLang === 'en' ? String(n) : toMarathiNumerals(n));

  const lookOptions: Array<{
    id: InflorescenceLook;
    titleMr: string;
    titleEn: string;
    exMr: string;
    exEn: string;
    keywords: string;
  }> = [
    {
      id: 'digitate_spikes',
      titleMr: 'बोटांसारख्या लोंब्या',
      titleEn: 'Digitate Spikes',
      exMr: 'उदा. हरळी, कोंबडा',
      exEn: 'e.g. Cynodon, Chloris',
      keywords: 'finger digitate spikes radiating umbrella cynodon chloris harali kombada बोटा लोंबी'
    },
    {
      id: 'fluffy_plume',
      titleMr: 'पांढरा रेशमी पिसासारखा',
      titleEn: 'Silky Fluffy Plume',
      exMr: 'उदा. कास, दाभ',
      exEn: 'e.g. Saccharum, Imperata',
      keywords: 'white silky fluffy plume feather cottony saccharum imperata kans dabh पांढरा रेशमी पिसा'
    },
    {
      id: 'single_spike',
      titleMr: 'एकुलती एक सरळ लोंबी',
      titleEn: 'Single Spike',
      exMr: 'उदा. कुसळी, शेडा',
      exEn: 'e.g. Heteropogon, Sehima',
      keywords: 'single solitary straight spike heteropogon sehima kusali sheda एकुलती सरळ लोंबी'
    },
    {
      id: 'panicle_open',
      titleMr: 'पसरट खुला फुलोरा',
      titleEn: 'Open Panicle',
      exMr: 'उदा. भुईगवत, गिनी गवत',
      exEn: 'e.g. Eragrostis, Panicum',
      keywords: 'open loose spreading branched panicle eragrostis panicum guinea पसरट खुला फुलोरा'
    },
    {
      id: 'bristly_spike',
      titleMr: 'काटेरी किंवा बुर लोंबी',
      titleEn: 'Bristly Bur / Foxtail',
      exMr: 'उदा. अंजन, चिकटा',
      exEn: 'e.g. Cenchrus, Setaria',
      keywords: 'bristly bur foxtail cylindrical spiny prickly cenchrus setaria anjan chikata काटेरी बुर'
    },
    {
      id: 'raceme',
      titleMr: 'जोडीने येणाऱ्या लोंब्या',
      titleEn: 'Paired Racemes / Spathe',
      exMr: 'उदा. मारवेल, गोंडवेल',
      exEn: 'e.g. Dichanthium, Themeda',
      keywords: 'paired raceme spathe twin marvel dichanthium themeda gondvel जोडी लोंबी'
    }
  ];

  const feelOptions: Array<{
    id: LeafFeel;
    titleMr: string;
    titleHi: string;
    titleEn: string;
    subMr: string;
    subEn: string;
    keywords: string;
  }> = [
    {
      id: 'smooth',
      titleMr: 'गुळगुळीत (Smooth)',
      titleHi: 'चिकना पत्ता',
      titleEn: 'Smooth / Glabrous',
      subMr: 'पात्यावर केस नसतात, स्पर्श मऊ लागतो',
      subEn: 'Hairless leaf blade, soft to touch',
      keywords: 'smooth glabrous soft hairless leaf blade feel touch गुळगुळीत मऊ चिकना पान'
    },
    {
      id: 'scabrid',
      titleMr: 'खरखरीत (Scabrid)',
      titleHi: 'खुरदुरा पत्ता',
      titleEn: 'Rough / Scabrid',
      subMr: 'काठांवरून हात फिरवल्यास खरखरे लागते',
      subEn: 'Rough margins with fine sandpapery feel',
      keywords: 'rough scabrid sandpaper harsh margin edge blade leaf खरखरीत खुरदुरा काठ'
    },
    {
      id: 'hairy',
      titleMr: 'केसाळ (Hairy)',
      titleHi: 'रोमिल पत्ता',
      titleEn: 'Hairy / Pubescent',
      subMr: 'पात्यावर बारीक लव किंवा पांढरे केस असतात',
      subEn: 'Covered with soft or tubercle-based hairs',
      keywords: 'hairy pubescent fuzzy velvety wooly cilia hairs leaf लव केस केसाळ रोमिल'
    },
    {
      id: 'rigid_prickly',
      titleMr: 'ताठ किंवा टोचणारे (Rigid)',
      titleHi: 'कठोर अथवा कंटीला',
      titleEn: 'Rigid & Sharp-Tipped',
      subMr: 'कठीण व कापणाऱ्या कडा (उदा. कास, खडक गवत)',
      subEn: 'Stiff blades with sharp margins',
      keywords: 'rigid stiff sharp prickly cutting blade tough hard ताठ टोचणारे कठीण कठोर'
    }
  ];

  const awnOptions: Array<{ id: Exclude<AwnChoice, 'any'>; labelMr: string; labelEn: string; keywords: string }> = [
    {
      id: 'twisted_long',
      labelMr: 'लांब पिळदार कुसळे (Twisted Awn)',
      labelEn: 'Long Twisted Awn',
      keywords: 'long twisted geniculate needle spear kusal awn seed लांब पिळदार कुसळे'
    },
    {
      id: 'silky_bristles',
      labelMr: 'मऊ रेशमी लव / केस (Silky)',
      labelEn: 'Silky Hairs / Bristles',
      keywords: 'silky soft hairs bristles plume fluffy seed मऊ रेशमी लव केस'
    },
    {
      id: 'awnless',
      labelMr: 'कुसळेरहित / गुळगुळीत (Awnless)',
      labelEn: 'Awnless / Smooth',
      keywords: 'awnless smooth naked no awn blunt seed कुसळेरहित गुळगुळीत'
    },
    {
      id: 'hooked',
      labelMr: 'कपड्यांना चिकटणारे काटे (Hooked)',
      labelEn: 'Hooked / Clinging Bur',
      keywords: 'hooked clinging sticky bur clothes barbed spines seed काटे चिकटणारे बुर'
    }
  ];

  const habitOptions: Array<{ id: Exclude<HabitChoice, 'any'>; labelMr: string; labelEn: string; keywords: string }> = [
    {
      id: 'creeping',
      labelMr: 'जमिनीवर पसरणारे (Creeping / Mat)',
      labelEn: 'Creeping / Stoloniferous',
      keywords: 'creeping mat stolon runner prostrate lawn ground spread पसरणारे जमिनीवर'
    },
    {
      id: 'tussock',
      labelMr: 'गच्च ठोंब / झुबकेदार (Tufted)',
      labelEn: 'Tufted / Clump-forming',
      keywords: 'tufted tussock clump bunch caespitose erect ठोंब झुबकेदार गच्च'
    },
    {
      id: 'giant',
      labelMr: 'उंच व जाड काडीचे (Tall > 1.5m)',
      labelEn: 'Tall & Robust (> 1.5m)',
      keywords: 'tall robust giant reed bamboo cane thick stem high >1.5m उंच जाड काडी'
    }
  ];

  const normalizedQuestionQuery = questionQuery.trim().toLowerCase();

  const matchesKeyword = (haystack: string) =>
    !normalizedQuestionQuery || haystack.toLowerCase().includes(normalizedQuestionQuery);

  const lookPanelMatchesHeader = matchesKeyword(
    `${t('howItLooks', currentLang)} inflorescence flower head spike panicle plume raceme look फुलोरा लोंबी आकार`
  );
  const filteredLookOptions = lookPanelMatchesHeader
    ? lookOptions
    : lookOptions.filter((opt) =>
        matchesKeyword(`${opt.titleMr} ${opt.titleEn} ${opt.exMr} ${opt.exEn} ${opt.keywords}`)
      );

  const feelPanelMatchesHeader = matchesKeyword(
    `${t('howItFeels', currentLang)} leaf blade touch feel texture margin स्पर्श पान पात्याची रचना`
  );
  const filteredFeelOptions = feelPanelMatchesHeader
    ? feelOptions
    : feelOptions.filter((opt) =>
        matchesKeyword(`${opt.titleMr} ${opt.titleHi} ${opt.titleEn} ${opt.subMr} ${opt.subEn} ${opt.keywords}`)
      );

  const awnPanelMatchesHeader = matchesKeyword(
    'seed awn bristle bur hook spikelet बियाणे कुसळे काटे बीज'
  );
  const filteredAwnOptions = awnPanelMatchesHeader
    ? awnOptions
    : awnOptions.filter((opt) =>
        matchesKeyword(`${opt.labelMr} ${opt.labelEn} ${opt.keywords}`)
      );

  const habitPanelMatchesHeader = matchesKeyword(
    'growth habit height form posture tussock creeping tall वाढीचे स्वरूप उंची ठेवण'
  );
  const filteredHabitOptions = habitPanelMatchesHeader
    ? habitOptions
    : habitOptions.filter((opt) =>
        matchesKeyword(`${opt.labelMr} ${opt.labelEn} ${opt.keywords}`)
      );

  const totalMatchingQuestions =
    filteredLookOptions.length +
    filteredFeelOptions.length +
    filteredAwnOptions.length +
    filteredHabitOptions.length;

  const quickKeywordSuggestions =
    currentLang === 'mr'
      ? ['रेशमी', 'खरखरीत', 'कुसळे', 'पसरणारे', 'काटेरी']
      : currentLang === 'hi'
      ? ['रेशमी', 'खुरदुरा', 'कुसळे', 'पसरणारे', 'कंटीला']
      : ['Silky', 'Rough', 'Twisted Awn', 'Creeping', 'Bristly'];

  return (
    <div className="space-y-4">
      {/* Optional Offline Camera Banner */}
      {onOpenOfflineCamera && (
        <div className="glass-forest-hero rounded-[24px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-300/30 text-amber-300 flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                {currentLang === 'mr'
                  ? 'कॅमेऱ्याने थेट फोटो काढून ओळखा (१००% ऑफलाईन)'
                  : 'Snap Photo to Identify Species (100% Offline)'}
              </h3>
              <p className="text-xs text-emerald-100/85">
                {currentLang === 'mr'
                  ? 'जंगलात इंटरनेट नसतानाही कॅमेरा पॅटर्न विश्लेषणाद्वारे अचूक गवत ओळखा'
                  : 'On-device visual pattern matching with verification checkpoints'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenOfflineCamera}
            className="min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0F2419] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Camera className="w-4 h-4" />
            <span>{currentLang === 'mr' ? 'फोटो काढा' : 'Start Camera'}</span>
          </button>
        </div>
      )}

      {/* Quick-Search Bar for Filtering Identification Questions + Active Filter Status */}
      <div className="glass-crystal-dark rounded-[24px] p-3.5 sm:p-4 space-y-2.5 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-emerald-300/90 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={questionQuery}
              onChange={(e) => setQuestionQuery(e.target.value)}
              aria-label={currentLang === 'mr' ? 'ओळख प्रश्न शोधा' : 'Filter identification questions by keyword'}
              placeholder={
                currentLang === 'mr'
                  ? 'ओळख प्रश्न शोधा — उदा. रेशमी, खरखरीत, कुसळे, पसरणारे, काटेरी, फुलोरा...'
                  : currentLang === 'hi'
                  ? 'पहचान प्रश्न खोजें — जैसे रेशमी, खुरदुरा, कांटेदार, पसरणारे...'
                  : 'Filter identification questions — e.g. silky, rough, twisted awn, creeping, plume...'
              }
              className="w-full h-11 pl-10 pr-10 rounded-2xl glass-canopy-input text-xs sm:text-sm font-medium text-white placeholder:text-emerald-100/50 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 transition-all"
            />
            {questionQuery && (
              <button
                type="button"
                onClick={() => setQuestionQuery('')}
                aria-label="Clear question search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl hover:bg-white/12 text-emerald-200 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[42px] px-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#042114] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shrink-0 shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{currentLang === 'mr' ? 'सर्व रीसेट करा' : currentLang === 'hi' ? 'रीसेट करें' : 'Reset All'}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-100/85">
            <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span className="tabular-nums">
              {normalizedQuestionQuery
                ? currentLang === 'mr'
                  ? `"${questionQuery}" साठी ${formatNum(totalMatchingQuestions)} ओळख पर्याय सापडले`
                  : `${totalMatchingQuestions} matching trait options for "${questionQuery}"`
                : activeFilterCount === 0
                ? currentLang === 'mr'
                  ? 'खालीलपैकी एक किंवा अधिक वैशिष्ट्ये निवडा — जुळणाऱ्या प्रजाती लगेच दिसतील'
                  : 'Select one or more field traits below to filter matching species'
                : currentLang === 'mr'
                ? `${formatNum(activeFilterCount)} निकष लागू · ${formatNum(candidateScores.length)} जुळणाऱ्या प्रजाती`
                : `${activeFilterCount} filters active · ${candidateScores.length} matching species`}
            </span>
          </div>

          {!normalizedQuestionQuery && (
            <div className="flex flex-wrap items-center gap-1.5">
              {quickKeywordSuggestions.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => setQuestionQuery(kw)}
                  className="px-2.5 py-1 rounded-xl bg-white/[0.08] hover:bg-emerald-500 hover:text-[#042114] text-emerald-100 border border-white/14 text-xs font-bold transition-colors cursor-pointer"
                >
                  {kw}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Empty Question Search State */}
      {normalizedQuestionQuery && totalMatchingQuestions === 0 && (
        <div className="glass-crystal-dark rounded-[24px] p-6 text-center space-y-2.5 text-white">
          <p className="text-sm font-bold text-white">
            {currentLang === 'mr'
              ? `"${questionQuery}" या शब्दाशी जुळणारा ओळख प्रश्न सापडला नाही.`
              : `No identification questions matched "${questionQuery}".`}
          </p>
          <button
            type="button"
            onClick={() => setQuestionQuery('')}
            className="min-h-[40px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#042114] text-xs font-extrabold cursor-pointer transition-colors"
          >
            {currentLang === 'mr' ? 'सर्व प्रश्न दाखवा' : 'Show All Questions'}
          </button>
        </div>
      )}

      {/* Primary Criteria Modular Glass Panels */}
      {(filteredLookOptions.length > 0 || filteredFeelOptions.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* PANEL 1: Inflorescence Look */}
          {filteredLookOptions.length > 0 && (
            <div className="glass-crystal-dark rounded-[26px] p-4 sm:p-5 space-y-3 text-white">
              <div className="flex items-center justify-between border-b border-white/12 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center">
                    <Eye className="w-4 h-4" />
                  </div>
                  <h3 className="font-extrabold text-white text-sm">
                    {t('howItLooks', currentLang)}
                  </h3>
                </div>
                {selectedLook !== 'any' && (
                  <button
                    type="button"
                    onClick={() => setSelectedLook('any')}
                    className="text-xs font-bold text-emerald-300 hover:text-emerald-200 hover:underline cursor-pointer"
                  >
                    {currentLang === 'mr' ? 'काढा' : 'Clear'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {filteredLookOptions.map((opt) => {
                  const isSelected = selectedLook === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedLook(isSelected ? 'any' : opt.id)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer min-h-[78px] flex flex-col justify-between ${
                        isSelected
                          ? 'bg-emerald-500 text-[#042114] border-emerald-300/80 shadow-md'
                          : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/12 hover:border-emerald-400/40 text-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="font-extrabold leading-snug">
                          {currentLang === 'en' ? opt.titleEn : opt.titleMr}
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-[#042114] shrink-0" />}
                      </div>
                      <span className={`text-xs mt-1 ${isSelected ? 'text-[#042114]/80 font-semibold' : 'text-emerald-100/70'}`}>
                        {currentLang === 'en' ? opt.exEn : opt.exMr}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* PANEL 2: Leaf Blade Tactile Feel */}
          {filteredFeelOptions.length > 0 && (
            <div className="glass-crystal-dark rounded-[26px] p-4 sm:p-5 space-y-3 text-white">
              <div className="flex items-center justify-between border-b border-white/12 pb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-300/30 text-amber-300 flex items-center justify-center">
                    <Hand className="w-4 h-4" />
                  </div>
                  <h3 className="font-extrabold text-white text-sm">
                    {t('howItFeels', currentLang)}
                  </h3>
                </div>
                {selectedFeel !== 'any' && (
                  <button
                    type="button"
                    onClick={() => setSelectedFeel('any')}
                    className="text-xs font-bold text-emerald-300 hover:text-emerald-200 hover:underline cursor-pointer"
                  >
                    {currentLang === 'mr' ? 'काढा' : 'Clear'}
                  </button>
                )}
              </div>

              <div className="space-y-2 text-xs">
                {filteredFeelOptions.map((opt) => {
                  const isSelected = selectedFeel === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedFeel(isSelected ? 'any' : opt.id)}
                      className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer min-h-[58px] ${
                        isSelected
                          ? 'bg-emerald-500 text-[#042114] border-emerald-300/80 shadow-md'
                          : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/12 hover:border-emerald-400/40 text-white'
                      }`}
                    >
                      <div>
                        <span className="font-extrabold block">
                          {currentLang === 'mr' ? opt.titleMr : currentLang === 'hi' ? opt.titleHi : opt.titleEn}
                        </span>
                        <span className={`text-xs ${isSelected ? 'text-[#042114]/80 font-semibold' : 'text-emerald-100/70'}`}>
                          {currentLang === 'en' ? opt.subEn : opt.subMr}
                        </span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-[#042114] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Secondary Precision Criteria: Seed/Awn & Growth Habit */}
      {(filteredAwnOptions.length > 0 || filteredHabitOptions.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* PANEL 3: Seed & Awn Traits */}
          {filteredAwnOptions.length > 0 && (
            <div className="glass-crystal-dark rounded-[24px] p-4 space-y-2.5 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Feather className="w-4 h-4 text-emerald-300" />
                  <h4 className="text-xs font-extrabold text-white uppercase tracking-wide">
                    {currentLang === 'mr' ? 'बियाणे व कुसळे (Seed / Awn)' : 'Seed & Awn Trait'}
                  </h4>
                </div>
                {selectedAwn !== 'any' && (
                  <button
                    type="button"
                    onClick={() => setSelectedAwn('any')}
                    className="text-xs font-bold text-emerald-300 hover:underline cursor-pointer"
                  >
                    {currentLang === 'mr' ? 'काढा' : 'Clear'}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {filteredAwnOptions.map((opt) => {
                  const isSelected = selectedAwn === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedAwn(isSelected ? 'any' : opt.id)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-500 text-[#042114] border-emerald-300/80 shadow-sm'
                          : 'bg-white/[0.06] hover:bg-white/[0.12] text-emerald-50 border-white/14'
                      }`}
                    >
                      {currentLang === 'en' ? opt.labelEn : opt.labelMr}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* PANEL 4: Growth Habit */}
          {filteredHabitOptions.length > 0 && (
            <div className="glass-crystal-dark rounded-[24px] p-4 space-y-2.5 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sprout className="w-4 h-4 text-emerald-300" />
                  <h4 className="text-xs font-extrabold text-white uppercase tracking-wide">
                    {currentLang === 'mr' ? 'वाढीचे स्वरूप (Growth Habit)' : 'Growth Habit'}
                  </h4>
                </div>
                {selectedHabit !== 'any' && (
                  <button
                    type="button"
                    onClick={() => setSelectedHabit('any')}
                    className="text-xs font-bold text-emerald-300 hover:underline cursor-pointer"
                  >
                    {currentLang === 'mr' ? 'काढा' : 'Clear'}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {filteredHabitOptions.map((opt) => {
                  const isSelected = selectedHabit === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedHabit(isSelected ? 'any' : opt.id)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-500 text-[#042114] border-emerald-300/80 shadow-sm'
                          : 'bg-white/[0.06] hover:bg-white/[0.12] text-emerald-50 border-white/14'
                      }`}
                    >
                      {currentLang === 'en' ? opt.labelEn : opt.labelMr}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Candidate Matches Grid */}
      <div className="space-y-3 pt-1">
        <div className="glass-section-rail rounded-2xl px-4 py-2.5 flex items-center justify-between">
          <h3 className="font-extrabold text-white text-sm sm:text-base flex items-center gap-2">
            <span>{t('matchCandidates', currentLang)}</span>
          </h3>
          <span className="text-xs font-extrabold text-amber-200 bg-white/14 border border-white/25 px-2.5 py-0.5 rounded-lg tabular-nums">
            {formatNum(candidateScores.length)} {currentLang === 'mr' ? 'प्रजाती' : 'species'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {candidateScores.slice(0, 18).map(({ species: sp, matchPercent }) => {
            const photo = healthMonitor.resolveBestImageForSpecies(sp, cachedPhotos);
            const fallbackUrl = generateBotanicalSvg(sp.inflorescenceLook, sp.marathiName, sp.scientificName);

            return (
              <div
                key={sp.id}
                onClick={() => onSelectSpecies(sp)}
                className="glass-crystal-dark glass-crystal-dark-hover rounded-[24px] p-4 flex flex-col justify-between cursor-pointer group text-white"
              >
                <div>
                  <div className="flex items-start justify-between gap-2.5 mb-2.5">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#0A2618] border border-white/15 shrink-0">
                      <CachedImg
                        src={photo || fallbackUrl}
                        speciesId={sp.id}
                        fallbackSrcs={[fallbackUrl]}
                        alt={sp.marathiName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    <span
                      className={`text-xs font-black px-2.5 py-1 rounded-xl tabular-nums ${
                        matchPercent === 100
                          ? 'bg-emerald-500 text-[#042114] shadow-xs'
                          : 'bg-white/10 text-emerald-200 border border-white/15'
                      }`}
                    >
                      {formatNum(matchPercent)}% {currentLang === 'mr' ? 'जुळणी' : 'Match'}
                    </span>
                  </div>

                  <h4 className="font-extrabold text-white text-sm group-hover:text-emerald-300 transition-colors">
                    {currentLang === 'en' ? sp.englishName : sp.marathiName}
                  </h4>
                  <p className="text-xs font-semibold text-emerald-300/90 italic truncate">
                    {sp.scientificName}
                  </p>
                  <p className="text-xs text-emerald-100/75 line-clamp-2 mt-1.5 leading-snug">
                    {getConciseSnippet(sp.keyDiagnosticFeatures, 88)}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/12 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSpecies(sp);
                    }}
                    className="flex-1 min-h-[40px] px-3 rounded-xl bg-white/[0.08] hover:bg-emerald-500 hover:text-[#042114] text-emerald-100 border border-white/14 text-xs font-extrabold transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>{t('inspectDetails', currentLang)}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRecordObservation(sp);
                    }}
                    className="min-h-[40px] px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#042114] text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    {currentLang === 'mr' ? 'पहा' : 'Open'}
                  </button>
                </div>
              </div>
            );
          })}

          {candidateScores.length === 0 && (
            <div className="col-span-full glass-crystal-dark rounded-[24px] p-8 text-center space-y-2.5 text-white">
              <p className="text-sm font-bold text-white">
                {currentLang === 'mr'
                  ? 'निवडलेल्या सर्व निकषांशी जुळणारी प्रजाती आढळली नाही.'
                  : 'No species matched all selected criteria.'}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[40px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#042114] text-xs font-extrabold cursor-pointer"
              >
                {currentLang === 'mr' ? 'निकष रीसेट करा' : 'Reset Filters'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
