import { GrassSpecies, Language } from '../types';
import { getSureShotIdProfile } from './sureShotIdHelper';
import { getFloweringMonthNumbers, getSeedHarvestMonthNumbers } from './seedHarvestHelper';
import {
  simplifyEnglishBotanicalJargon,
  sanitizePureDevanagariVoice
} from './plainLanguageSimplifier';
import { translateOfflineTextQuick } from '../services/translatorService';
import { palatabilityTranslations } from './localization';
import { formatBotanicalHeight } from './botanicalFormatter';
import { getCachedEncyclopediaWonders } from '../services/encyclopediaCache';
import { getGrassGrazingStageProfile } from './grassGrazingStageHelper';
import { getSpeciesSafetyProfile, getSafetyText } from './speciesSafetyProfile';

export interface VoiceBriefingPoint {
  id: string;
  label: string;
  text: string;
}

export interface SpeciesVoiceBriefing {
  fullScript: string;
  summaryTopicLabel: string;
  bulletPoints: VoiceBriefingPoint[];
}

const MONTH_NAMES: Record<Language, string[]> = {
  mr: ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
};

const FLUFF_GREETING_PATTERNS: RegExp[] = [
  /^(नमस्कार\s*(मंडळी|मित्रांनो|शेतकरी\s*बांधवांनो|दर्शकांनो|सगळ्यांना)?[!.,।:\-\s]*)/gi,
  /^(राम\s*राम\s*(मंडळी|मित्रांनो)?[!.,।:\-\s]*)/gi,
  /^(नमस्ते\s*(दोस्तों|मित्रों|साथियों|दर्शकों|सबको)?[!.,।:\-\s]*)/gi,
  /^(आज\s*आपण\s*(पाहणार|जाणून\s*घेणार|माहिती\s*घेणार)\s*आहोत[!.,।:\-\s]*)/gi,
  /^(आज\s*हम\s*(जानेंगे|देखेंगे|बात\s*करेंगे)[!.,।:\-\s]*)/gi,
  /^(hello\s*(friends|everyone|folks|listeners)?[!.,:\-\s]*)/gi,
  /^(namaste\s*(friends|everyone|mandali)?[!.,:\-\s]*)/gi,
  /^(welcome\s*(back|everyone|friends)?[!.,:\-\s]*)/gi
];

export function stripGreetingFluff(text: string): string {
  let out = String(text || '').trim();
  for (let pass = 0; pass < 3; pass++) {
    const prev = out;
    for (const rx of FLUFF_GREETING_PATTERNS) {
      out = out.replace(rx, '').trim();
    }
    if (out === prev) break;
  }
  return out;
}

/**
 * Joins a list of items with natural spoken conjunction ("आणि" / "और" / "and").
 */
function joinNaturalList(items: string[], lang: Language): string {
  const clean = Array.from(new Set(items.map((x) => x.trim()).filter(Boolean)));
  if (clean.length === 0) return '';
  if (clean.length === 1) return clean[0];
  const conj = lang === 'mr' ? ' आणि ' : lang === 'hi' ? ' और ' : ' and ';
  if (clean.length === 2) return `${clean[0]}${conj}${clean[1]}`;
  return `${clean.slice(0, -1).join(', ')}${conj}${clean[clean.length - 1]}`;
}

/**
 * Normalizes punctuation, removes broken fragment artifacts, and ensures clean full-sentence termination.
 */
function ensureSentenceEnd(s: string, lang: Language): string {
  let out = String(s || '')
    .replace(/\s+/g, ' ')
    .replace(/\s*[,;:/–—-]+\s*$/g, '')
    .replace(/^\s*[,;:.!?।–—-]+\s*/g, '')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/\s*:\s*([.!?।])/g, '$1')
    .replace(/\s+([.,!?।])/g, '$1')
    .replace(/([.!?।])\s*[.,;:]+\s*/g, '$1 ')
    .trim();
  if (!out) return '';
  if (lang === 'en') {
    out = out.charAt(0).toUpperCase() + out.slice(1);
  }
  if (/[.!?।]$/.test(out)) return out;
  return lang === 'hi' ? `${out}।` : `${out}.`;
}

/**
 * Cleans and translates raw botanical text into clear, well-punctuated natural speech without mid-word cuts.
 */
function cleanSpoken(raw: string | undefined | null, lang: Language, maxLen = 320): string {
  if (!raw) return '';
  let text = String(raw)
    .replace(/\s+/g, ' ')
    .replace(/[•▪►★☆✓✔→←]/g, ' ')
    .trim();
  if (!text) return '';

  if (lang === 'en') {
    if (/[\u0900-\u097F]/.test(text) && !/[A-Za-z]{4,}/.test(text)) return '';
    text = simplifyEnglishBotanicalJargon(text)
      .replace(/[\u0900-\u097F]+/g, ' ')
      .replace(/([^\s,;:.!?/]+)\s*\/\s*([^\s,;:.!?/]+)/g, '$1 or $2')
      .replace(/\s*[;—·|]\s*/g, '. ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  } else {
    text = sanitizePureDevanagariVoice(text, lang);
    if (/[A-Za-z]{2,}/.test(raw)) {
      const simplifiedEn = simplifyEnglishBotanicalJargon(
        String(raw).replace(/\s+/g, ' ').replace(/[•▪►★☆✓✔→←]/g, ' ').trim()
      );
      const phraseFirst = sanitizePureDevanagariVoice(simplifiedEn, lang);
      if (phraseFirst.length < Math.min(24, simplifiedEn.length * 0.45)) {
        const dictTranslated = translateOfflineTextQuick(simplifiedEn, lang).translated || simplifiedEn;
        text = sanitizePureDevanagariVoice(dictTranslated, lang);
      } else {
        text = phraseFirst;
      }
    }
  }

  text = stripGreetingFluff(text)
    .replace(/\(\s*\)/g, '')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/\s+([.,!?।])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Drop nearly empty residue left after stripping untranslatable tokens
  const meaningfulChars = text.replace(/[\s.,!?।;:\-()]/g, '');
  if (meaningfulChars.length < 4) return '';

  if (text.length > maxLen) {
    const cut = text.slice(0, maxLen);
    const lastStop = Math.max(cut.lastIndexOf('।'), cut.lastIndexOf('.'));
    if (lastStop > maxLen * 0.45) {
      text = cut.slice(0, lastStop + 1).trim();
    } else {
      const lastComma = cut.lastIndexOf(',');
      const lastSpace = cut.lastIndexOf(' ');
      const breakAt = lastComma > maxLen * 0.55 ? lastComma : lastSpace > maxLen * 0.5 ? lastSpace : maxLen;
      text = cut.slice(0, breakAt).trim();
    }
  }

  return ensureSentenceEnd(text, lang);
}

/**
 * Strips trailing period so a short phrase can be embedded cleanly inside a grammatical sentence.
 */
function asClause(text: string): string {
  return text.replace(/[.!?।]+$/g, '').trim();
}

function cleanPrimarySpokenName(rawName: string | undefined, lang: Language): string {
  const base = String(rawName || '')
    .replace(/\([^)]*\)/g, '')
    .split('/')[0]
    .trim();
  if (!base) return '';
  return lang === 'en' ? base : sanitizePureDevanagariVoice(base, lang);
}

function formatMonthList(monthNums: number[], lang: Language): string {
  if (!monthNums.length) return '';
  const names = MONTH_NAMES[lang];
  const unique = Array.from(new Set(monthNums)).filter((m) => m >= 1 && m <= 12);
  if (unique.length === 0) return '';
  if (unique.length <= 3) {
    return joinNaturalList(unique.map((m) => names[m - 1]), lang);
  }
  const first = names[unique[0] - 1];
  const last = names[unique[unique.length - 1] - 1];
  return lang === 'mr'
    ? `${first} ते ${last}`
    : lang === 'hi'
    ? `${first} से ${last}`
    : `${first} to ${last}`;
}

function cleanScientificNameForVoice(rawSci: string | undefined): string {
  const cleaned = String(rawSci || '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\bspp\.\b/gi, 'species')
    .replace(/\bsp\.\b/gi, 'species')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  const words = cleaned.split(' ').filter(Boolean);
  if (words.length <= 2) return words.join(' ');
  const out = [words[0], words[1]];
  if (
    words.length >= 4 &&
    /^(var\.?|subsp\.?|ssp\.?|f\.?)$/i.test(words[2]) &&
    /^[a-z\-]+$/.test(words[3])
  ) {
    out.push(words[2], words[3]);
  }
  return out.join(' ');
}

function buildScientificIntroClause(sciName: string, lang: Language): string {
  if (!sciName) return '';
  if (lang === 'mr') return `, शास्त्रीय नाव ${sciName},`;
  if (lang === 'hi') return `, वैज्ञानिक नाम ${sciName},`;
  return `, scientific name ${sciName},`;
}

/**
 * Builds clear, properly structured full sentences AND crisp categorized bullet points
 * for the AI Sound Assistant ("ऐका आणि शिका"):
 * - Every point is a complete, grammatically natural sentence (no choppy colon-fragments).
 * - Always announces the Latin scientific name clearly in Point 1.
 * - Includes starting vs. mature grazing stages for grasses and safety/look-alike cautions.
 * - Keeps Marathi/Hindi pure and village-friendly while preserving the announced Latin name.
 */
export function buildDetailedSpeciesVoiceScript(
  species: GrassSpecies,
  lang: Language
): SpeciesVoiceBriefing {
  const sureShot = getSureShotIdProfile(species);
  const plantType = species.plantType || 'grass';
  const isLegume =
    plantType === 'legume' ||
    (plantType === 'grass' && (species.family || '').toLowerCase().includes('fab'));

  const sciName = cleanScientificNameForVoice(species.scientificName);
  const sciClause = buildScientificIntroClause(sciName, lang);

  const name =
    cleanPrimarySpokenName(
      lang === 'en'
        ? species.englishName || species.marathiName
        : species.marathiName || species.englishName,
      lang
    ) || (lang === 'en' ? sciName : species.marathiName || '');

  const localNamesList = (species.localNames || [])
    .map((n) =>
      lang === 'en'
        ? n.replace(/[\u0900-\u097F]+/g, '').trim()
        : sanitizePureDevanagariVoice(n.trim(), lang)
    )
    .filter((n) => n && n.length > 1 && n.toLowerCase() !== name.toLowerCase())
    .slice(0, 3);

  const localNamesSentence =
    localNamesList.length > 0
      ? lang === 'mr'
        ? `स्थानिक भाषेत याला ${joinNaturalList(localNamesList, 'mr')} असेही ओळखले जाते.`
        : lang === 'hi'
        ? `स्थानीय भाषा में इसे ${joinNaturalList(localNamesList, 'hi')} भी कहा जाता है।`
        : `Locally, it is also known as ${joinNaturalList(localNamesList, 'en')}.`
      : '';

  const sureShotCue = cleanSpoken(
    lang === 'mr'
      ? sureShot.sureShotMr
      : lang === 'hi'
      ? sureShot.sureShotHi
      : sureShot.sureShotEn,
    lang,
    220
  );

  const fieldTestCue = cleanSpoken(
    lang === 'mr'
      ? sureShot.fieldTestMr
      : lang === 'hi'
      ? sureShot.fieldTestHi
      : sureShot.fieldTestEn,
    lang,
    180
  );

  const heightStr = species.heightRange
    ? asClause(cleanSpoken(formatBotanicalHeight(species.heightRange, lang), lang, 80))
    : '';
  const habitatText = asClause(cleanSpoken(species.habitat, lang, 160));
  const distText = asClause(cleanSpoken(species.distributionInMH, lang, 140));
  const floweringNums = getFloweringMonthNumbers(species);
  const seedNums = getSeedHarvestMonthNumbers(species);
  const floweringText = formatMonthList(floweringNums, lang);
  const seedMonthsText = formatMonthList(seedNums, lang);

  const points: VoiceBriefingPoint[] = [];
  const addPoint = (id: string, labelMr: string, labelHi: string, labelEn: string, rawText: string) => {
    const cleaned = ensureSentenceEnd(stripGreetingFluff(rawText), lang);
    if (!cleaned) return;
    const finalText = lang === 'en' ? cleaned : sanitizePureDevanagariVoice(cleaned, lang);
    if (!finalText || finalText.length < 6) return;
    points.push({
      id,
      label: lang === 'mr' ? labelMr : lang === 'hi' ? labelHi : labelEn,
      text: ensureSentenceEnd(finalText, lang)
    });
  };

  let summaryTopicLabel = '';

  if (plantType === 'medicinal') {
    summaryTopicLabel =
      lang === 'mr'
        ? 'शास्त्रीय नाव · औषधी उपयोग · उपयोगी भाग · वापर पद्धत · ओळख · काळजी'
        : lang === 'hi'
        ? 'वैज्ञानिक नाम · औषधीय उपयोग · उपयोगी भाग · सेवन विधि · पहचान · सावधानी'
        : 'Scientific Name · Medicinal Uses · Parts · Preparation · Field ID · Safety';

    addPoint(
      'intro',
      'परिचय व शास्त्रीय नाव',
      'परिचय व वैज्ञानिक नाम',
      'Introduction & Scientific Name',
      lang === 'mr'
        ? `${name}${sciClause} ही जंगलातील महत्त्वाची वनौषधी आहे. ${localNamesSentence}`
        : lang === 'hi'
        ? `${name}${sciClause} जंगल की एक महत्वपूर्ण वनौषधि है। ${localNamesSentence}`
        : `${name}${sciClause} is a valuable medicinal forest plant. ${localNamesSentence}`
    );

    const medUses = cleanSpoken(
      lang === 'en' ? species.medicinalUses : species.medicinalUsesMr || species.medicinalUses,
      lang,
      340
    );
    const ailments = (species.ailmentsTreated || [])
      .slice(0, 5)
      .map((a) => asClause(cleanSpoken(a, lang, 50)))
      .filter(Boolean);
    if (medUses || ailments.length > 0) {
      const ailmentLine =
        ailments.length > 0
          ? lang === 'mr'
            ? `ही वनस्पती विशेषतः ${joinNaturalList(ailments, 'mr')} या तक्रारींवर उपयुक्त मानली जाते.`
            : lang === 'hi'
            ? `यह वनौषधि मुख्य रूप से ${joinNaturalList(ailments, 'hi')} में उपयोगी मानी जाती है।`
            : `It is traditionally used for ${joinNaturalList(ailments, 'en')}.`
          : '';
      addPoint(
        'medicinal_uses',
        'औषधी उपयोग व फायदे',
        'औषधीय उपयोग व लाभ',
        'Medicinal Uses & Benefits',
        [medUses, ailmentLine].filter(Boolean).join(' ')
      );
    }

    const parts = asClause(
      cleanSpoken(lang === 'en' ? species.partsUsed : species.partsUsedMr || species.partsUsed, lang, 160)
    );
    const prep = cleanSpoken(
      lang === 'en' ? species.preparationMethod : species.preparationMethodMr || species.preparationMethod,
      lang,
      260
    );
    if (parts || prep) {
      const partsSentence = parts
        ? lang === 'mr'
          ? `औषधासाठी याचे ${parts} वापरले जातात.`
          : lang === 'hi'
          ? `औषधीय उपयोग के लिए इसके ${parts} काम में लिए जाते हैं।`
          : `The useful medicinal parts are ${parts}.`
        : '';
      addPoint(
        'preparation',
        'उपयोगी भाग व वापर पद्धत',
        'उपयोगी भाग व सेवन विधि',
        'Parts Used & Preparation',
        [partsSentence, prep].filter(Boolean).join(' ')
      );
    }

    if (sureShotCue || fieldTestCue) {
      addPoint(
        'field_id',
        'जंगलात अचूक ओळख',
        'जंगल में पक्की पहचान',
        'Sure-Shot Field Identification',
        [sureShotCue, fieldTestCue].filter(Boolean).join(' ')
      );
    }
  } else if (plantType === 'tree') {
    summaryTopicLabel =
      lang === 'mr'
        ? 'शास्त्रीय नाव · अचूक ओळख · साल-पान-फुले · वन्यजीव व पक्षी · उपयोग · हंगाम'
        : lang === 'hi'
        ? 'वैज्ञानिक नाम · पक्की पहचान · छाल-पत्ते-फूल · वन्यजीव व पक्षी · उपयोग'
        : 'Scientific Name · Sure-Shot ID · Bark & Foliage · Wildlife · Uses · Season';

    addPoint(
      'intro',
      'परिचय व शास्त्रीय नाव',
      'परिचय व वैज्ञानिक नाम',
      'Introduction & Scientific Name',
      lang === 'mr'
        ? `${name}${sciClause} हा पेंच जंगलातील महत्त्वाचा वनवृक्ष आहे. ${localNamesSentence}`
        : lang === 'hi'
        ? `${name}${sciClause} पेंच जंगल का एक प्रमुख वन वृक्ष है। ${localNamesSentence}`
        : `${name}${sciClause} is an important native forest tree of Pench. ${localNamesSentence}`
    );

    if (sureShotCue || species.treeIdentification) {
      const idSentences: string[] = [];
      if (sureShotCue) idSentences.push(sureShotCue);
      if (species.treeIdentification) {
        const bark = cleanSpoken(
          lang === 'en' ? species.treeIdentification.barkAndTrunkEn : species.treeIdentification.barkAndTrunkMr,
          lang,
          170
        );
        const leaves = cleanSpoken(
          lang === 'en' ? species.treeIdentification.leavesPatternEn : species.treeIdentification.leavesPatternMr,
          lang,
          170
        );
        const flowersFruit = cleanSpoken(
          lang === 'en' ? species.treeIdentification.flowersAndFruitEn : species.treeIdentification.flowersAndFruitMr,
          lang,
          180
        );
        if (bark) {
          idSentences.push(
            lang === 'mr'
              ? `खोड आणि सालीबद्दल सांगायचे तर, ${bark}`
              : lang === 'hi'
              ? `तने और छाल की बात करें तो ${bark}`
              : `For bark and trunk, ${bark}`
          );
        }
        if (leaves) {
          idSentences.push(
            lang === 'mr'
              ? `पानांची रचना अशी असते की, ${leaves}`
              : lang === 'hi'
              ? `पत्तों की पहचान यह है कि ${leaves}`
              : `Its foliage shows ${asClause(leaves)}.`
          );
        }
        if (flowersFruit) {
          idSentences.push(
            lang === 'mr'
              ? `फुले आणि फळे पाहता, ${flowersFruit}`
              : lang === 'hi'
              ? `फूल और फल के बारे में, ${flowersFruit}`
              : `Flowers and fruits feature ${asClause(flowersFruit)}.`
          );
        }
      } else if (fieldTestCue) {
        idSentences.push(fieldTestCue);
      }
      addPoint(
        'field_id',
        'साल, पाने व अचूक ओळख',
        'छाल, पत्ते व पक्की पहचान',
        'Bark, Foliage & Field ID',
        idSentences.join(' ')
      );
    }

    if (species.treeWildlife) {
      const how = cleanSpoken(
        lang === 'en' ? species.treeWildlife.howUsefulToAnimalsEn : species.treeWildlife.howUsefulToAnimalsMr,
        lang,
        240
      );
      const animals = (lang === 'en' ? species.treeWildlife.animalsEn : species.treeWildlife.animalsMr)?.slice(0, 4) || [];
      const birds = (lang === 'en' ? species.treeWildlife.birdsEn : species.treeWildlife.birdsMr)?.slice(0, 4) || [];
      const faunaList = joinNaturalList([...animals, ...birds].slice(0, 6), lang);
      const faunaSentence = faunaList
        ? lang === 'mr'
          ? `या वृक्षावर ${faunaList} हे प्राणी व पक्षी अन्न आणि आश्रयासाठी अवलंबून असतात.`
          : lang === 'hi'
          ? `इस वृक्ष पर ${faunaList} भोजन और आश्रय के लिए निर्भर रहते हैं।`
          : `Wildlife such as ${faunaList} rely on this tree for food and shelter.`
        : '';
      addPoint(
        'wildlife',
        'वन्यजीव व पक्ष्यांसाठी महत्त्व',
        'वन्यजीव व पक्षियों के लिए महत्व',
        'Wildlife & Ecological Value',
        [how, faunaSentence].filter(Boolean).join(' ')
      );
    }

    const medUses = cleanSpoken(
      lang === 'en' ? species.medicinalUses : species.medicinalUsesMr || species.medicinalUses,
      lang,
      240
    );
    const eco = cleanSpoken(species.ecologicalRole, lang, 220);
    if (medUses || eco) {
      addPoint(
        'uses',
        'औषधी उपयोग व जंगलातील भूमिका',
        'उपयोग व जंगल में भूमिका',
        'Traditional Uses & Forest Role',
        [medUses, eco].filter(Boolean).join(' ')
      );
    }
  } else if (plantType === 'climber_parasite') {
    const subKindMr =
      species.climberParasiteCategory === 'epiphyte_vanda'
        ? 'झाडांच्या फांद्यांवर वाढणारी अधिपादप रानवांदा वनस्पती'
        : species.climberParasiteCategory === 'parasitic_plant'
        ? 'वृक्षावर वाढणारी परजीवी वनस्पती'
        : 'जंगलातील रानवेल';
    const subKindHi =
      species.climberParasiteCategory === 'epiphyte_vanda'
        ? 'पेड़ों की डालियों पर उगने वाला अधिपादप जंगली वांदा'
        : species.climberParasiteCategory === 'parasitic_plant'
        ? 'पेड़ पर उगने वाली परजीवी वनस्पति'
        : 'जंगली लता';
    const subKindEn =
      species.climberParasiteCategory === 'epiphyte_vanda'
        ? 'wild epiphytic orchid'
        : species.climberParasiteCategory === 'parasitic_plant'
        ? 'parasitic forest plant'
        : 'woody forest creeper';

    summaryTopicLabel =
      lang === 'mr'
        ? 'शास्त्रीय नाव · अचूक ओळख · आश्रयदाते वृक्ष · जंगलातील भूमिका · उपयोग'
        : lang === 'hi'
        ? 'वैज्ञानिक नाम · पक्की पहचान · आश्रयदाता वृक्ष · जंगल में भूमिका · उपयोग'
        : 'Scientific Name · Field ID · Host Trees · Ecological Role · Uses';

    addPoint(
      'intro',
      'परिचय व शास्त्रीय नाव',
      'परिचय व वैज्ञानिक नाम',
      'Introduction & Scientific Name',
      lang === 'mr'
        ? `${name}${sciClause} ही ${subKindMr} आहे. ${localNamesSentence}`
        : lang === 'hi'
        ? `${name}${sciClause} एक ${subKindHi} है। ${localNamesSentence}`
        : `${name}${sciClause} is a ${subKindEn}. ${localNamesSentence}`
    );

    if (sureShotCue || fieldTestCue) {
      addPoint(
        'field_id',
        'अचूक क्षेत्रीय ओळख',
        'पक्की क्षेत्रीय पहचान',
        'Sure-Shot Field Identification',
        [sureShotCue, fieldTestCue].filter(Boolean).join(' ')
      );
    }

    const hosts = asClause(
      cleanSpoken(lang === 'en' ? species.hostTreesEn : species.hostTreesMr || species.hostTreesEn, lang, 180)
    );
    if (hosts) {
      addPoint(
        'hosts',
        'आश्रयदाते वृक्ष व आधार',
        'आश्रयदाता वृक्ष व सहारा',
        'Host Trees & Support',
        lang === 'mr'
          ? `ही वनस्पती प्रामुख्याने ${hosts} या वृक्षांवर किंवा त्यांच्या आधाराने वाढताना दिसते.`
          : lang === 'hi'
          ? `यह वनस्पति मुख्य रूप से ${hosts} जैसे वृक्षों पर बढ़ती दिखाई देती है।`
          : `It commonly grows on or climbs over host trees such as ${hosts}.`
      );
    }

    const eco = cleanSpoken(species.ecologicalRole, lang, 220);
    const medUses = cleanSpoken(
      lang === 'en' ? species.medicinalUses : species.medicinalUsesMr || species.medicinalUses,
      lang,
      220
    );
    if (eco || medUses) {
      addPoint(
        'ecology_uses',
        'जंगलातील भूमिका व उपयोग',
        'पारिस्थितिकी व उपयोग',
        'Forest Role & Traditional Uses',
        [eco, medUses].filter(Boolean).join(' ')
      );
    }
  } else if (plantType === 'fungi_algae_lichen') {
    const subKindMr =
      species.fungiAlgaeLichenCategory === 'forest_algae'
        ? 'जंगलातील गोड्या पाण्यातील शैवाल प्रजाती'
        : species.fungiAlgaeLichenCategory === 'forest_lichen'
        ? 'जंगलातील दगडफूल म्हणजेच लायकेन प्रजाती'
        : 'जंगलातील नैसर्गिक बुरशी व अळंबी प्रजाती';
    const subKindHi =
      species.fungiAlgaeLichenCategory === 'forest_algae'
        ? 'जंगल की मीठे पानी की शैवाल प्रजाति'
        : species.fungiAlgaeLichenCategory === 'forest_lichen'
        ? 'जंगल की छड़ीला यानी लाइकेन प्रजाति'
        : 'जंगल की प्राकृतिक कवक व मशरूम प्रजाति';
    const subKindEn =
      species.fungiAlgaeLichenCategory === 'forest_algae'
        ? 'forest freshwater algae species'
        : species.fungiAlgaeLichenCategory === 'forest_lichen'
        ? 'forest lichen bioindicator species'
        : 'wild forest fungus species';

    summaryTopicLabel =
      lang === 'mr'
        ? 'शास्त्रीय नाव · ओळख · वाढण्याचे माध्यम · पर्यावरणीय भूमिका · सुरक्षितता'
        : lang === 'hi'
        ? 'वैज्ञानिक नाम · पहचान · उगने का स्थान · पारिस्थितिक भूमिका · सावधानी'
        : 'Scientific Name · Field ID · Substrate · Forest Role · Safety Note';

    addPoint(
      'intro',
      'परिचय व शास्त्रीय नाव',
      'परिचय व वैज्ञानिक नाम',
      'Introduction & Scientific Name',
      lang === 'mr'
        ? `${name}${sciClause} ही ${subKindMr} आहे. ${localNamesSentence}`
        : lang === 'hi'
        ? `${name}${sciClause} एक ${subKindHi} है। ${localNamesSentence}`
        : `${name}${sciClause} is a ${subKindEn}. ${localNamesSentence}`
    );

    if (sureShotCue || fieldTestCue) {
      addPoint(
        'field_id',
        'अचूक ओळख व रचना',
        'पक्की पहचान व संरचना',
        'Field Identification',
        [sureShotCue, fieldTestCue].filter(Boolean).join(' ')
      );
    }

    const substrate = asClause(
      cleanSpoken(lang === 'en' ? species.substrateEn : species.substrateMr || species.substrateEn, lang, 180)
    );
    if (substrate) {
      addPoint(
        'substrate',
        'वाढण्याचे ठिकाण व माध्यम',
        'उगने का स्थान व माध्यम',
        'Growing Substrate',
        lang === 'mr'
          ? `ही प्रजाती जंगलात प्रामुख्याने ${substrate} येथे वाढते.`
          : lang === 'hi'
          ? `यह प्रजाति जंगल में मुख्य रूप से ${substrate} पर उगती है।`
          : `In the forest, it grows primarily on ${substrate}.`
      );
    }

    const eco = cleanSpoken(species.ecologicalRole, lang, 240);
    const medUses = cleanSpoken(
      lang === 'en' ? species.medicinalUses : species.medicinalUsesMr || species.medicinalUses,
      lang,
      200
    );
    if (eco || medUses) {
      addPoint(
        'ecology',
        'पर्यावरणीय भूमिका व उपयोग',
        'पारिस्थितिक भूमिका व उपयोग',
        'Ecological Role & Uses',
        [eco, medUses].filter(Boolean).join(' ')
      );
    }
  } else if (plantType === 'weed') {
    summaryTopicLabel =
      lang === 'mr'
        ? 'शास्त्रीय नाव · ओळख · जंगल-कुरणाला धोका · नियंत्रण उपाय · हंगाम'
        : lang === 'hi'
        ? 'वैज्ञानिक नाम · पहचान · नुकसान · नियंत्रण उपाय · बीज समय'
        : 'Scientific Name · Field ID · Threat · Removal Method · Seed Window';

    addPoint(
      'intro',
      'परिचय व शास्त्रीय नाव',
      'परिचय व वैज्ञानिक नाम',
      'Introduction & Scientific Name',
      lang === 'mr'
        ? `${name}${sciClause} हे जंगलातील व कुरणातील आक्रमक तण आहे. ${localNamesSentence}`
        : lang === 'hi'
        ? `${name}${sciClause} जंगल और चरागाह का एक आक्रामक खरपतवार है। ${localNamesSentence}`
        : `${name}${sciClause} is an invasive weed found in meadows and forest edges. ${localNamesSentence}`
    );

    if (sureShotCue || fieldTestCue) {
      addPoint(
        'field_id',
        'अचूक ओळख',
        'पक्की पहचान',
        'Field Identification',
        [sureShotCue, fieldTestCue].filter(Boolean).join(' ')
      );
    }

    const impact = cleanSpoken(
      lang === 'en' ? species.weedImpactEn || species.ecologicalRole : species.weedImpactMr || species.ecologicalRole,
      lang,
      260
    );
    if (impact) {
      addPoint(
        'impact',
        'कुरण व वन्यजीवांवरील परिणाम',
        'चरागाह व वन्यजीवों पर प्रभाव',
        'Ecological & Meadow Impact',
        impact
      );
    }

    const control = cleanSpoken(
      lang === 'en' ? species.weedControlEn : species.weedControlMr || species.weedControlEn,
      lang,
      280
    );
    if (control) {
      addPoint(
        'control',
        'नियंत्रण व निर्मूलन उपाय',
        'नियंत्रण व हटाने के उपाय',
        'Control & Removal Method',
        control
      );
    }
  } else {
    // Grasses & Wild Legumes
    summaryTopicLabel = isLegume
      ? lang === 'mr'
        ? 'शास्त्रीय नाव · ओळख · प्रथिनयुक्त चारा · जमिनीत नत्र वाढ · हंगाम'
        : lang === 'hi'
        ? 'वैज्ञानिक नाम · पहचान · प्रोटीन चारा · मिट्टी में नाइट्रोजन · मौसम'
        : 'Scientific Name · Field ID · Protein Fodder · Nitrogen Fixation · Season'
      : lang === 'mr'
      ? 'शास्त्रीय नाव · ओळख · चारा व चरण्याची अवस्था · चव चाचणी · हंगाम'
      : lang === 'hi'
      ? 'वैज्ञानिक नाम · पहचान · चारा व चराई अवस्था · स्वाद जांच · मौसम'
      : 'Scientific Name · Field ID · Grazing Stages · Taste Check · Season';

    addPoint(
      'intro',
      'परिचय व शास्त्रीय नाव',
      'परिचय व वैज्ञानिक नाम',
      'Introduction & Scientific Name',
      isLegume
        ? lang === 'mr'
          ? `${name}${sciClause} ही प्रथिनयुक्त रानटी द्विदल शिंबी वनस्पती आहे. ${localNamesSentence}`
          : lang === 'hi'
          ? `${name}${sciClause} एक प्रोटीनयुक्त जंगली दलहनी वनस्पति है। ${localNamesSentence}`
          : `${name}${sciClause} is a protein-rich wild forest legume. ${localNamesSentence}`
        : lang === 'mr'
        ? `${name}${sciClause} हे पेंच कुरणांतील महत्त्वाचे नैसर्गिक चारा गवत आहे. ${localNamesSentence}`
        : lang === 'hi'
        ? `${name}${sciClause} पेंच के घास मैदानों की एक महत्वपूर्ण प्राकृतिक चारा घास है। ${localNamesSentence}`
        : `${name}${sciClause} is an important native grassland species of Pench. ${localNamesSentence}`
    );

    if (sureShotCue || fieldTestCue) {
      addPoint(
        'field_id',
        '५ सेकंदांत अचूक ओळख',
        '५ सेकंड में पक्की पहचान',
        'Sure-Shot Field Identification',
        [sureShotCue, fieldTestCue].filter(Boolean).join(' ')
      );
    }

    const palLabel = asClause(
      cleanSpoken(palatabilityTranslations[species.palatability]?.[lang] || species.palatability, lang, 100)
    );
    const nutritive = cleanSpoken(species.nutritiveValue, lang, 220);
    const grazingStage = !isLegume ? getGrassGrazingStageProfile(species) : null;

    const forageSentences: string[] = [];
    if (palLabel) {
      forageSentences.push(
        lang === 'mr'
          ? `वन्यजीव चाऱ्याच्या दृष्टीने याचा दर्जा ${palLabel} असा आहे.`
          : lang === 'hi'
          ? `वन्यजीव चारे की दृष्टि से इसका स्तर ${palLabel} है।`
          : `As wildlife forage, its palatability is rated ${palLabel}.`
      );
    }
    if (grazingStage) {
      const startDetail = cleanSpoken(
        lang === 'mr'
          ? grazingStage.startingPhase.detailMr
          : lang === 'hi'
          ? grazingStage.startingPhase.detailHi
          : grazingStage.startingPhase.detailEn,
        lang,
        190
      );
      const matureDetail = cleanSpoken(
        lang === 'mr'
          ? grazingStage.maturedPhase.detailMr
          : lang === 'hi'
          ? grazingStage.maturedPhase.detailHi
          : grazingStage.maturedPhase.detailEn,
        lang,
        190
      );
      if (startDetail) forageSentences.push(startDetail);
      if (matureDetail) forageSentences.push(matureDetail);
    } else if (nutritive) {
      forageSentences.push(nutritive);
    }

    if (forageSentences.length > 0) {
      addPoint(
        'forage',
        isLegume ? 'चारा गुणवत्ता व पोषण' : 'चारा गुणवत्ता व चरण्याची अवस्था',
        isLegume ? 'चारा गुणवत्ता व पोषण' : 'चारा गुणवत्ता व चराई अवस्था',
        isLegume ? 'Forage Quality & Nutrition' : 'Forage & Grazing Stages',
        forageSentences.join(' ')
      );
    }

    const leafTaste = cleanSpoken(species.leafTasteWhenChewed, lang, 150);
    const chewDiag = cleanSpoken(species.chewingFieldDiagnostic, lang, 150);
    if (leafTaste || chewDiag) {
      addPoint(
        'taste',
        'चव व स्पर्श चाचणी',
        'स्वाद व स्पर्श जांच',
        'Field Taste & Texture Check',
        [leafTaste, !leafTaste ? chewDiag : ''].filter(Boolean).join(' ')
      );
    }

    if (isLegume && (species.nitrogenFixation || species.podCharacteristics)) {
      const nFix = cleanSpoken(species.nitrogenFixation, lang, 150);
      const pod = cleanSpoken(species.podCharacteristics, lang, 150);
      addPoint(
        'legume_role',
        'जमिनीत नत्र वाढ व शेंगांची रचना',
        'मिट्टी में नाइट्रोजन व फली पहचान',
        'Nitrogen Enrichment & Pods',
        [nFix, pod].filter(Boolean).join(' ')
      );
    }

    const eco = cleanSpoken(species.ecologicalRole, lang, 200);
    if (eco) {
      addPoint(
        'ecology',
        'कुरण परिसंस्थेतील भूमिका',
        'चरागाह पारिस्थितिकी में भूमिका',
        'Grassland Ecological Role',
        eco
      );
    }
  }

  // Unified Clear Sentence for Size, Habitat & Distribution
  if (heightStr || habitatText || distText) {
    const locSentences: string[] = [];
    if (heightStr && habitatText) {
      locSentences.push(
        lang === 'mr'
          ? `याची वाढ साधारण ${heightStr} इतकी असते आणि हे प्रामुख्याने ${habitatText} येथे आढळते.`
          : lang === 'hi'
          ? `इसकी ऊँचाई लगभग ${heightStr} होती है और यह मुख्य रूप से ${habitatText} में उगता है।`
          : `It typically grows ${heightStr} tall and thrives in ${habitatText}.`
      );
    } else if (heightStr) {
      locSentences.push(
        lang === 'mr'
          ? `याची साधारण उंची ${heightStr} इतकी असते.`
          : lang === 'hi'
          ? `इसकी सामान्य ऊँचाई लगभग ${heightStr} होती है।`
          : `Its typical height is ${heightStr}.`
      );
    } else if (habitatText) {
      locSentences.push(
        lang === 'mr'
          ? `ही प्रजाती प्रामुख्याने ${habitatText} येथे वाढताना दिसते.`
          : lang === 'hi'
          ? `यह प्रजाति मुख्य रूप से ${habitatText} में पाई जाती है।`
          : `This species is primarily found in ${habitatText}.`
      );
    }
    if (distText) {
      locSentences.push(
        lang === 'mr'
          ? `महाराष्ट्रात आणि पेंच परिसरात ही प्रजाती ${distText} भागात आढळते.`
          : lang === 'hi'
          ? `महाराष्ट्र और पेंच क्षेत्र में यह ${distText} में देखी जाती है।`
          : `Across Maharashtra and Pench, it occurs in ${distText}.`
      );
    }
    addPoint(
      'habitat',
      'आकार व नैसर्गिक आढळ',
      'आकार व प्राकृतिक आवास',
      'Size & Natural Habitat',
      locSentences.join(' ')
    );
  }

  // Unified Clear Sentence for Seasonal Calendar (Flowering & Seed Harvest Window)
  if (floweringText || seedMonthsText) {
    let seasonSentence = '';
    if (plantType === 'fungi_algae_lichen') {
      seasonSentence =
        lang === 'mr'
          ? `जंगलात ही प्रजाती प्रामुख्याने ${floweringText || seedMonthsText} या महिन्यांत स्पष्टपणे दिसते.`
          : lang === 'hi'
          ? `जंगल में यह प्रजाति मुख्य रूप से ${floweringText || seedMonthsText} के महीनों में दिखाई देती है।`
          : `In the forest, it is most clearly observed during ${floweringText || seedMonthsText}.`;
    } else if (lang === 'mr') {
      const clauses: string[] = [];
      if (floweringText) clauses.push(`याला ${floweringText} या महिन्यांत फुलोरा येतो`);
      if (seedMonthsText) clauses.push(`बियाणे किंवा फळे ${seedMonthsText} मध्ये पक्व होतात`);
      seasonSentence = clauses.length > 0 ? `${clauses.join(' आणि ')}.` : '';
      if (plantType === 'weed' && seedMonthsText) {
        seasonSentence += ' म्हणून बिया तयार होण्याआधीच याचे नियंत्रण करणे प्रभावी ठरते.';
      }
    } else if (lang === 'hi') {
      const clauses: string[] = [];
      if (floweringText) clauses.push(`इसमें ${floweringText} के महीनों में फूल आते हैं`);
      if (seedMonthsText) clauses.push(`बीज या फल ${seedMonthsText} में पककर तैयार होते हैं`);
      seasonSentence = clauses.length > 0 ? `${clauses.join(' और ')}।` : '';
      if (plantType === 'weed' && seedMonthsText) {
        seasonSentence += ' इसलिए बीज बनने से पहले इसका नियंत्रण सबसे असरदार होता है।';
      }
    } else {
      const clauses: string[] = [];
      if (floweringText) clauses.push(`flowering occurs from ${floweringText}`);
      if (seedMonthsText) clauses.push(`seeds or fruits mature during ${seedMonthsText}`);
      seasonSentence = clauses.length > 0 ? `Seasonally, ${clauses.join(', and ')}.` : '';
      if (plantType === 'weed' && seedMonthsText) {
        seasonSentence += ' Uprooting before seed set is the most effective way to stop its spread.';
      }
    }
    if (seasonSentence) {
      addPoint(
        'season',
        plantType === 'fungi_algae_lichen' ? 'दिसण्याचा हंगाम' : 'फुलोरा व बियाणे हंगाम',
        plantType === 'fungi_algae_lichen' ? 'सक्रिय मौसम' : 'पुष्पन व बीज समय',
        plantType === 'fungi_algae_lichen' ? 'Active Season' : 'Flowering & Seed Season',
        seasonSentence
      );
    }
  }

  // Safety / Toxicity / Look-Alike Warning Point (for Toxic, Fungi, Allergen Weeds, Medicinal, Parasites)
  const safetyProfile = getSpeciesSafetyProfile(species);
  if (safetyProfile && (safetyProfile.severity === 'high' || safetyProfile.severity === 'medium' || plantType === 'medicinal')) {
    const safetyText = getSafetyText(safetyProfile, lang);
    const safetyCombined = [
      cleanSpoken(safetyText.summary, lang, 220),
      safetyText.lookAlike ? cleanSpoken(safetyText.lookAlike, lang, 160) : ''
    ]
      .filter(Boolean)
      .join(' ');
    if (safetyCombined) {
      addPoint(
        'safety',
        'सुरक्षा व महत्त्वाची खबरदारी',
        'सुरक्षा व महत्वपूर्ण सावधानी',
        'Safety & Handling Caution',
        safetyCombined
      );
    }
  }

  // Bonus: Include cached online Forest Wonder if already fetched
  try {
    const cachedWonders = getCachedEncyclopediaWonders(species.id, lang);
    if (cachedWonders && !cachedWonders.isOfflineFallback) {
      const bonusFact = cleanSpoken(cachedWonders.headlineFact, lang, 190);
      if (bonusFact && !points.some((p) => p.text.includes(bonusFact.slice(0, 28)))) {
        addPoint(
          'wonder',
          'खास निसर्ग वैशिष्ट्य',
          'खास प्रकृति तथ्य',
          'Fascinating Nature Fact',
          bonusFact
        );
      }
    }
  } catch {}

  // Assemble clean spoken fullScript with distinct sentence breaks so TTS pauses naturally between each point
  const fullScript = points
    .map((p) => p.text)
    .join('\n\n')
    .slice(0, 2450);

  return {
    fullScript,
    summaryTopicLabel,
    bulletPoints: points
  };
}
