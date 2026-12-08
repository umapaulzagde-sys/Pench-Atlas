import React, { useState, useEffect } from 'react';
import { X, GitCompare, Info } from 'lucide-react';
import { GrassSpecies, GrassPhoto, Language } from '../types';
import { healthMonitor } from '../services/healthMonitor';
import { generateBotanicalSvg } from '../utils/grassVisuals';
import { findClosestLookAlikes } from '../utils/lookAlikeHelper';
import { t } from '../utils/strings';
import {
  palatabilityTranslations,
  localizeSeason,
  localizeBotanicalText
} from '../utils/localization';
import { formatBotanicalHeight } from '../utils/botanicalFormatter';
import { CachedImg } from './CachedImg';
import { ReadableBulletList } from './ReadableBulletList';
import { SwipeSplitPhotoCompare } from './SwipeSplitPhotoCompare';

interface SpeciesCompareModalProps {
  firstSpecies: GrassSpecies;
  initialSecondSpecies?: GrassSpecies | null;
  allSpecies: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  onClose: () => void;
  onSelectAnotherFirst?: (species: GrassSpecies) => void;
}

export const SpeciesCompareModal: React.FC<SpeciesCompareModalProps> = ({
  firstSpecies,
  initialSecondSpecies,
  allSpecies,
  cachedPhotos,
  currentLang,
  onClose,
  onSelectAnotherFirst
}) => {
  const availableSecond = allSpecies.filter(s => s.id !== firstSpecies.id);

  const smartLookAlike = findClosestLookAlikes(firstSpecies, allSpecies, 1)[0]?.species;
  const defaultSecond =
    (initialSecondSpecies && initialSecondSpecies.id !== firstSpecies.id ? initialSecondSpecies : null) ||
    smartLookAlike ||
    availableSecond.find(s => s.tribe === firstSpecies.tribe) ||
    availableSecond[0] ||
    allSpecies[0];

  const [secondSpeciesId, setSecondSpeciesId] = useState<string>(defaultSecond?.id || '');

  useEffect(() => {
    if (initialSecondSpecies && initialSecondSpecies.id !== firstSpecies.id) {
      setSecondSpeciesId(initialSecondSpecies.id);
    } else if (defaultSecond?.id) {
      setSecondSpeciesId(defaultSecond.id);
    }
  }, [firstSpecies.id, initialSecondSpecies?.id]);

  const secondSpecies = allSpecies.find(s => s.id === secondSpeciesId) || defaultSecond;

  const photo1 = healthMonitor.resolveBestImageForSpecies(firstSpecies, cachedPhotos);
  const photo2 = secondSpecies ? healthMonitor.resolveBestImageForSpecies(secondSpecies, cachedPhotos) : '';

  const fallback1 = generateBotanicalSvg(firstSpecies.inflorescenceLook, firstSpecies.marathiName, firstSpecies.scientificName);
  const fallback2 = secondSpecies ? generateBotanicalSvg(secondSpecies.inflorescenceLook, secondSpecies.marathiName, secondSpecies.scientificName) : '';

  // Rows to compare
  const comparisonRows = secondSpecies
    ? [
        {
          label: { mr: 'शास्त्रीय नाव', hi: 'वैज्ञानिक नाम', en: 'Scientific Name' },
          val1: firstSpecies.scientificName,
          val2: secondSpecies.scientificName,
          isDiff: firstSpecies.scientificName !== secondSpecies.scientificName,
          isItalic: true
        },
        {
          label: { mr: 'स्थानिक नाव', hi: 'स्थानीय नाम', en: 'Common Name' },
          val1: currentLang === 'en' ? firstSpecies.englishName : firstSpecies.marathiName,
          val2: currentLang === 'en' ? secondSpecies.englishName : secondSpecies.marathiName,
          isDiff: firstSpecies.marathiName !== secondSpecies.marathiName
        },
        {
          label: { mr: 'वृद्धी स्वरूप व उंची', hi: 'वृद्धि स्वरूप एवं ऊँचाई', en: 'Habit & Stature' },
          val1: `${firstSpecies.habit} (${formatBotanicalHeight(firstSpecies.heightRange, currentLang)})`,
          val2: `${secondSpecies.habit} (${formatBotanicalHeight(secondSpecies.heightRange, currentLang)})`,
          isDiff: firstSpecies.habit !== secondSpecies.habit || firstSpecies.heightRange !== secondSpecies.heightRange
        },
        {
          label: { mr: 'प्रमुख निदान लक्षणे', hi: 'प्रमुख निदान लक्षण', en: 'Key Diagnostic Characters' },
          val1: firstSpecies.keyDiagnosticFeatures,
          val2: secondSpecies.keyDiagnosticFeatures,
          isDiff: firstSpecies.keyDiagnosticFeatures !== secondSpecies.keyDiagnosticFeatures
        },
        {
          label:
            firstSpecies.plantType === 'tree' || secondSpecies.plantType === 'tree' || firstSpecies.plantType === 'medicinal' || secondSpecies.plantType === 'medicinal'
              ? { mr: 'पानांची रचना / लॅग्युल', hi: 'पत्ती संरचना / लिग्यूल', en: 'Leaf Structure / Ligule' }
              : { mr: 'लॅग्युल (पात्याच्या बेचक्यातील पडदा किंवा लव)', hi: 'लिग्यूल (पत्ती की झिल्ली)', en: 'Ligule (Leaf Sheath Flap)' },
          val1: localizeBotanicalText(firstSpecies.ligule || '', currentLang),
          val2: localizeBotanicalText(secondSpecies.ligule || '', currentLang),
          isDiff: (firstSpecies.ligule || '').toLowerCase() !== (secondSpecies.ligule || '').toLowerCase()
        },
        {
          label:
            firstSpecies.plantType === 'tree' || secondSpecies.plantType === 'tree' || firstSpecies.plantType === 'medicinal' || secondSpecies.plantType === 'medicinal'
              ? { mr: 'खोड व साल / ऑरिकल', hi: 'तना व छाल / ऑरिकल', en: 'Bark & Trunk / Auricle' }
              : { mr: 'ऑरिकल (पानाच्या बुडाशी खोडाला पकडणारे कान)', hi: 'ऑरिकल (कान जैसा भाग)', en: 'Auricle (Ear-like Clasps)' },
          val1: localizeBotanicalText(firstSpecies.auricle || '', currentLang),
          val2: localizeBotanicalText(secondSpecies.auricle || '', currentLang),
          isDiff: (firstSpecies.auricle || '').toLowerCase() !== (secondSpecies.auricle || '').toLowerCase()
        },
        {
          label:
            firstSpecies.plantType === 'tree' || secondSpecies.plantType === 'tree' || firstSpecies.plantType === 'medicinal' || secondSpecies.plantType === 'medicinal'
              ? { mr: 'फूल व फळ रचना / कॉलर', hi: 'फूल व फल / कॉलर', en: 'Flower & Fruit / Collar' }
              : { mr: 'कॉलर (पाते व खोड जोडणारा बाहेरचा पट्टा)', hi: 'कॉलर (जोड़ पट्टी)', en: 'Collar (Blade-Sheath Band)' },
          val1: localizeBotanicalText(firstSpecies.collar || '', currentLang),
          val2: localizeBotanicalText(secondSpecies.collar || '', currentLang),
          isDiff: (firstSpecies.collar || '').toLowerCase() !== (secondSpecies.collar || '').toLowerCase()
        },
        {
          label: { mr: 'पात्याचा स्पर्श', hi: 'पत्ती का स्पर्श', en: 'Leaf Blade Feel' },
          val1: firstSpecies.leafBladeFeel === 'smooth'
            ? (currentLang === 'mr' ? 'गुळगुळीत' : currentLang === 'hi' ? 'चिकना' : 'Smooth')
            : firstSpecies.leafBladeFeel === 'scabrid'
            ? (currentLang === 'mr' ? 'खरखरीत' : currentLang === 'hi' ? 'खुरदुरा' : 'Scabrid')
            : firstSpecies.leafBladeFeel === 'hairy'
            ? (currentLang === 'mr' ? 'केसाळ' : currentLang === 'hi' ? 'रोमिल' : 'Hairy')
            : (currentLang === 'mr' ? 'काटेरी' : currentLang === 'hi' ? 'कंटीला' : 'Rigid/Prickly'),
          val2: secondSpecies.leafBladeFeel === 'smooth'
            ? (currentLang === 'mr' ? 'गुळगुळीत' : currentLang === 'hi' ? 'चिकना' : 'Smooth')
            : secondSpecies.leafBladeFeel === 'scabrid'
            ? (currentLang === 'mr' ? 'खरखरीत' : currentLang === 'hi' ? 'खुरदुरा' : 'Scabrid')
            : secondSpecies.leafBladeFeel === 'hairy'
            ? (currentLang === 'mr' ? 'केसाळ' : currentLang === 'hi' ? 'रोमिल' : 'Hairy')
            : (currentLang === 'mr' ? 'काटेरी' : currentLang === 'hi' ? 'कंटीला' : 'Rigid/Prickly'),
          isDiff: firstSpecies.leafBladeFeel !== secondSpecies.leafBladeFeel
        },
        {
          label: { mr: 'बिया / फळांचे स्वरूप', hi: 'बीज / फल का स्वरूप', en: 'Seed / Fruit Appearance' },
          val1: firstSpecies.seedAppearance,
          val2: secondSpecies.seedAppearance,
          isDiff: firstSpecies.seedAppearance !== secondSpecies.seedAppearance
        },
        {
          label: { mr: 'फुलोरा काळ', hi: 'पुष्पन काल', en: 'Flowering Season' },
          val1: localizeSeason(firstSpecies.floweringSeason, currentLang),
          val2: localizeSeason(secondSpecies.floweringSeason, currentLang),
          isDiff: firstSpecies.floweringSeason !== secondSpecies.floweringSeason
        },
        {
          label: { mr: 'नैसर्गिक अधिवास', hi: 'प्राकृतिक वास', en: 'Habitat' },
          val1: firstSpecies.habitat,
          val2: secondSpecies.habitat,
          isDiff: firstSpecies.habitat !== secondSpecies.habitat
        },
        {
          label:
            firstSpecies.plantType === 'tree' || secondSpecies.plantType === 'tree'
              ? { mr: 'वन्यजीव व परिसंस्था उपयोग', hi: 'वन्यजीव एवं पारिस्थितिक उपयोग', en: 'Wildlife & Ecological Role' }
              : firstSpecies.plantType === 'medicinal' || secondSpecies.plantType === 'medicinal'
              ? { mr: 'औषधी भाग व उपयोग', hi: 'औषधीय अंग एवं उपयोग', en: 'Medicinal Use / Palatability' }
              : { mr: 'चारा गुणवत्ता प्रत', hi: 'चारा गुणवत्ता', en: 'Forage Palatability' },
          val1:
            firstSpecies.plantType === 'tree'
              ? (currentLang === 'en'
                  ? firstSpecies.treeWildlife?.howUsefulToAnimalsEn || firstSpecies.ecologicalRole
                  : firstSpecies.treeWildlife?.howUsefulToAnimalsMr || firstSpecies.ecologicalRole)
              : firstSpecies.plantType === 'medicinal'
              ? (currentLang === 'en'
                  ? firstSpecies.partsUsed || firstSpecies.medicinalUses || 'Medicinal'
                  : firstSpecies.partsUsedMr || firstSpecies.medicinalUsesMr || 'वनौषधी')
              : palatabilityTranslations[firstSpecies.palatability]?.[currentLang] || firstSpecies.palatability,
          val2:
            secondSpecies.plantType === 'tree'
              ? (currentLang === 'en'
                  ? secondSpecies.treeWildlife?.howUsefulToAnimalsEn || secondSpecies.ecologicalRole
                  : secondSpecies.treeWildlife?.howUsefulToAnimalsMr || secondSpecies.ecologicalRole)
              : secondSpecies.plantType === 'medicinal'
              ? (currentLang === 'en'
                  ? secondSpecies.partsUsed || secondSpecies.medicinalUses || 'Medicinal'
                  : secondSpecies.partsUsedMr || secondSpecies.medicinalUsesMr || 'वनौषधी')
              : palatabilityTranslations[secondSpecies.palatability]?.[currentLang] || secondSpecies.palatability,
          isDiff: true
        }
      ]
    : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-[var(--bg-canvas)] rounded-[26px] max-w-5xl w-full h-[92vh] flex flex-col shadow-2xl border border-[var(--border-subtle)] overflow-hidden text-[var(--text-primary)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="px-4 py-3.5 bg-[var(--bg-surface)] flex items-center justify-between border-b border-[var(--border-subtle)] shrink-0">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--brand-primary-soft)] border border-[var(--brand-primary)]/25 flex items-center justify-center text-[var(--brand-primary)] shrink-0">
              <GitCompare className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)] truncate">
                {t('compareModalTitle', currentLang)}
              </h3>
              <p className="text-xs text-[var(--brand-accent)] font-semibold flex items-center gap-1">
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t('differingCharacteristics', currentLang)}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] w-9 h-9 rounded-full bg-[var(--bg-surface-muted)] hover:bg-[var(--brand-primary-soft)] border border-[var(--border-subtle)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Synchronized 2-Column Species Selector Header */}
        <div className="p-3 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] grid grid-cols-2 gap-2.5 shrink-0">
          {/* Species 1 Split Header Card */}
          <div className="bg-[var(--bg-surface-muted)]/60 p-2.5 rounded-2xl border border-[var(--brand-primary)]/30 flex items-center gap-2.5 min-w-0">
            <CachedImg
              src={photo1 || fallback1}
              speciesId={firstSpecies.id}
              fallbackSrcs={[fallback1]}
              alt={firstSpecies.marathiName}
              referrerPolicy="no-referrer"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover shrink-0 bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)]"
            />
            <div className="min-w-0 flex-1">
              <span className="text-[10px] uppercase font-extrabold text-[var(--brand-primary)] tracking-wider block">
                {currentLang === 'mr' ? 'प्रजाती १' : currentLang === 'hi' ? 'प्रजाति १' : 'Species 1'}
              </span>
              <p className="font-extrabold text-[var(--text-primary)] truncate text-xs sm:text-sm leading-snug">
                {currentLang === 'en' ? firstSpecies.englishName : firstSpecies.marathiName}
              </p>
              <p className="text-[var(--text-secondary)] italic truncate text-[11px]">
                {firstSpecies.scientificName}
              </p>
            </div>
          </div>

          {/* Species 2 Split Header Card + Selector */}
          <div className="bg-[var(--bg-surface-muted)]/60 p-2.5 rounded-2xl border border-[var(--brand-accent)]/35 flex items-center gap-2.5 min-w-0">
            {secondSpecies && (
              <CachedImg
                src={photo2 || fallback2}
                speciesId={secondSpecies.id}
                fallbackSrcs={[fallback2]}
                alt={secondSpecies.marathiName}
                referrerPolicy="no-referrer"
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover shrink-0 bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] hidden sm:block"
              />
            )}
            <div className="flex-1 min-w-0">
              <label className="text-[10px] uppercase font-extrabold text-[var(--brand-accent)] tracking-wider block truncate">
                {currentLang === 'mr' ? 'प्रजाती २ निवडा' : currentLang === 'hi' ? 'प्रजाति २ चुनें' : 'Select Species 2'}
              </label>
              <select
                value={secondSpeciesId}
                onChange={(e) => setSecondSpeciesId(e.target.value)}
                className="w-full mt-1 text-xs font-bold text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-xl px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] bg-[var(--bg-surface)]"
              >
                {availableSecond.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.marathiName} ({sp.scientificName})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Synchronized 2-Column Split Body: Interactive Photo Split + Trait Comparison Cards */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3.5">
          {secondSpecies && (
            <SwipeSplitPhotoCompare
              firstSpecies={firstSpecies}
              secondSpecies={secondSpecies}
              photo1={photo1}
              fallback1={fallback1}
              photo2={photo2}
              fallback2={fallback2}
              diffCount={comparisonRows.filter((r) => r.isDiff).length}
              currentLang={currentLang}
            />
          )}

          {/* Synchronized 2-Column Side-by-Side Split Cards */}
          {secondSpecies && (
            <div className="space-y-2.5">
              {comparisonRows.map((row, index) => (
                <div
                  key={index}
                  className={`rounded-2xl border overflow-hidden transition-colors ${
                    row.isDiff
                      ? 'bg-[var(--bg-surface)] border-[var(--brand-accent)]/40 shadow-[var(--shadow-card)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                  }`}
                >
                  {/* Trait Header Bar */}
                  <div
                    className={`px-3.5 py-2 border-b flex items-center justify-between gap-2 ${
                      row.isDiff
                        ? 'bg-[var(--brand-accent-soft)] border-[var(--brand-accent)]/25'
                        : 'bg-[var(--bg-surface-muted)]/60 border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {row.isDiff && (
                        <span
                          className="w-2 h-2 rounded-full bg-[var(--brand-accent)] shrink-0"
                          title="Differing Trait"
                        />
                      )}
                      <span className="text-xs font-extrabold text-[var(--text-primary)] truncate">
                        {row.label[currentLang] || row.label.mr}
                      </span>
                    </div>
                    {row.isDiff && (
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--brand-accent)] shrink-0">
                        {currentLang === 'mr' ? 'फरक' : currentLang === 'hi' ? 'अंतर' : 'Diff'}
                      </span>
                    )}
                  </div>

                  {/* Synchronized 2-Column Split Content */}
                  <div className="grid grid-cols-2 divide-x divide-[var(--border-subtle)]">
                    <div className="p-3 min-w-0 space-y-1">
                      <span className="text-[10px] font-extrabold text-[var(--brand-primary)] block truncate">
                        {currentLang === 'en' ? firstSpecies.englishName : firstSpecies.marathiName}
                      </span>
                      {row.isItalic ? (
                        <p className="text-xs sm:text-sm italic font-semibold text-[var(--brand-primary)]">
                          {row.val1}
                        </p>
                      ) : (
                        <ReadableBulletList
                          text={row.val1}
                          currentLang={currentLang}
                          tone="auto"
                          compact
                          maxVisible={2}
                        />
                      )}
                    </div>

                    <div className="p-3 min-w-0 space-y-1">
                      <span className="text-[10px] font-extrabold text-[var(--brand-accent)] block truncate">
                        {currentLang === 'en' ? secondSpecies.englishName : secondSpecies.marathiName}
                      </span>
                      {row.isItalic ? (
                        <p className="text-xs sm:text-sm italic font-semibold text-[var(--brand-accent)]">
                          {row.val2}
                        </p>
                      ) : (
                        <ReadableBulletList
                          text={row.val2}
                          currentLang={currentLang}
                          tone="auto"
                          compact
                          maxVisible={2}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-3 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] flex items-center justify-between shrink-0 gap-2">
          <div className="flex items-center space-x-2 text-xs text-[var(--text-secondary)] font-semibold">
            <span className="w-3 h-3 rounded-full bg-[var(--brand-accent)] inline-block shrink-0" />
            <span>= {t('differingCharacteristics', currentLang)}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-extrabold transition-colors cursor-pointer shadow-sm"
          >
            {currentLang === 'mr' ? 'बंद करा' : currentLang === 'hi' ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
