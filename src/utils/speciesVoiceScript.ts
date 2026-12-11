import { GrassSpecies, Language } from '../types';
import { getSureShotIdProfile } from './sureShotIdHelper';
import { getFloweringMonthNumbers, getSeedHarvestMonthNumbers } from './seedHarvestHelper';
import {
  simplifyEnglishBotanicalJargon,
  sanitizePureDevanagariVoice
} from './plainLanguageSimplifier';
import {
  convertMarathiToPureHindi,
  translateOfflineTextQuick
} from '../services/translatorService';
import { palatabilityTranslations } from './localization';
import { formatBotanicalHeight } from './botanicalFormatter';
import { getCachedEncyclopediaWonders } from '../services/encyclopediaCache';
import { getGrassGrazingStageProfile } from './grassGrazingStageHelper';
import { getSpeciesSafetyProfile, getSafetyText } from './speciesSafetyProfile';
import {
  getLocalizedWildlifeLists,
  getSpeciesWildlifeProfile
} from './wildlifeDependencyHelper';
import { getSpeciesTasteProfile } from './grassTasteHelper';
import {
  getSpeciesEnhancedProfile,
  pickLangText,
  SpeciesEnhancedProfile
} from './speciesIntelligenceHelper';
import {
  deduplicateNarrationBuffer,
  formatTextForNarration
} from './narrationFormatter';

export interface VoiceBriefingPoint {
  id: string;
  label: string;
  text: string;
}

export interface SpeciesVoiceBriefing {
  fullScript: string;
  quickScript: string;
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

const PROPER_NOUN_EN_RE =
  /^(Pench|Maharashtra|Nagpur|Vidarbha|Konkan|Sahyadri|Tadoba|Melghat|Umred|Bor|Sillari|Totladoh|Gadchiroli|Pune|Nashik|Solapur|Ahmednagar|Marathwada|Satpura|India|Indian|Ayurveda|Ayurvedic|Chital|Sambar|Gaur|Nilgai|Kalmegh|Sagwan|Teak|Bamboo|Neem|Peepal|Banyan|Mahua|Haldina|Tectona|Andrographis|January|February|March|April|May|June|July|August|September|October|November|December)\b/;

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
 * Strips nested and flat parenthetical asides before any length trimming or translation
 * so spoken paragraphs never contain broken fragments like "(seasonal," or "( -बिया फळे )".
 */
function stripParentheticalAsides(raw: string): string {
  let out = String(raw || '');
  for (let pass = 0; pass < 4; pass++) {
    const next = out.replace(/\([^()]*\)/g, ' ');
    if (next === out) break;
    out = next;
  }
  return out
    .replace(/[()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Converts measurements, symbols, and shorthand into natural spoken language.
 */
function normalizeSpokenSymbols(raw: string, lang: Language): string {
  let text = String(raw || '');
  const toWord = lang === 'mr' ? 'ते' : lang === 'hi' ? 'से' : 'to';
  const andWord = lang === 'mr' ? 'आणि' : lang === 'hi' ? 'और' : 'and';
  const orWord = lang === 'mr' ? 'किंवा' : lang === 'hi' ? 'या' : 'or';
  const cmWord = lang === 'mr' ? 'सेंटीमीटर' : lang === 'hi' ? 'सेंटीमीटर' : 'centimeters';
  const mmWord = lang === 'mr' ? 'मिलीमीटर' : lang === 'hi' ? 'मिलीमीटर' : 'millimeters';
  const mWord = lang === 'mr' ? 'मीटर' : lang === 'hi' ? 'मीटर' : 'meters';
  const equalsWord = lang === 'mr' ? ', म्हणजेच ' : lang === 'hi' ? ', यानी ' : ', confirming ';

  // Normalize ranges with units first: "15–30 m", "30-90 cm", "2–2.5 mm"
  text = text
    .replace(
      /(\d+(?:\.\d+)?|[०-९]+(?:\.[०-९]+)?)\s*[–—\-]\s*(\d+(?:\.\d+)?|[०-९]+(?:\.[०-९]+)?)\s*(?:cm|सेमी|सेंटीमीटर)\b/gi,
      `$1 ${toWord} $2 ${cmWord}`
    )
    .replace(
      /(\d+(?:\.\d+)?|[०-९]+(?:\.[०-९]+)?)\s*[–—\-]\s*(\d+(?:\.\d+)?|[०-९]+(?:\.[०-९]+)?)\s*(?:mm|मिमी|मिलीमीटर)\b/gi,
      `$1 ${toWord} $2 ${mmWord}`
    )
    .replace(
      /(\d+(?:\.\d+)?|[०-९]+(?:\.[०-९]+)?)\s*[–—\-]\s*(\d+(?:\.\d+)?|[०-९]+(?:\.[०-९]+)?)\s*(?:m|मीटर)(?![a-zA-Z])/gi,
      `$1 ${toWord} $2 ${mWord}`
    )
    .replace(/(\d+(?:\.\d+)?)\s*cm\b/gi, `$1 ${cmWord}`)
    .replace(/(\d+(?:\.\d+)?)\s*mm\b/gi, `$1 ${mmWord}`)
    .replace(/(\d+(?:\.\d+)?)\s*m(?![a-zA-Z])/gi, `$1 ${mWord}`)
    // Month or numeric ranges like "November–January" or "6-12"
    .replace(/([A-Za-z]+)\s*[–—]\s*([A-Za-z]+)/g, `$1 ${toWord} $2`)
    .replace(/(\d+|[०-९]+)\s*[–—\-]\s*(\d+|[०-९]+)/g, `$1 ${toWord} $2`)
    // Symbols -> spoken words
    .replace(/\s*&\s*/g, ` ${andWord} `)
    .replace(/\s*\+\s*/g, ` ${andWord} `)
    .replace(/\s*=\s*/g, equalsWord)
    .replace(/([^\s,;:.!?।/]+)\s*\/\s*([^\s,;:.!?।/]+)/g, `$1 ${orWord} $2`)
    .replace(/[•▪►★☆✓✔→←"“”'`]/g, ' ')
    .replace(/\s*[;|·]\s*/g, lang === 'hi' ? '। ' : '. ')
    .replace(/\s+—\s+/g, ', ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return text;
}

/**
 * Collapses accidental consecutive duplicate WHOLE words only (never breaks substrings like "physician and").
 */
function dedupeRepeatedWords(text: string): string {
  const cleaned = String(text || '')
    .replace(/होता है\s+हैं/g, 'होता है')
    .replace(/होती है\s+हैं/g, 'होती है')
    .replace(/होते हैं\s+हैं/g, 'होते हैं')
    .replace(/जाता है\s+हैं/g, 'जाता है')
    .replace(/जाती है\s+हैं/g, 'जाती है')
    .replace(/बोंड\s+शेंग/g, 'बोंड')
    .replace(/खडबडीत कागदासारखे खडबडीत/g, 'पॉलिश पेपरसारखे खडबडीत');

  return deduplicateNarrationBuffer(cleaned);
}

/**
 * Extra pure-Hindi morphological & vocabulary cleanup so Marathi-origin botanical phrases
 * sound 100% natural, idiomatic Hindi with zero leftover Marathi verbs or grammar.
 */
function polishHindiNaturalness(text: string): string {
  const replacements: Array<[RegExp, string]> = [
    [/विदर्भातील/g, 'विदर्भ के'],
    [/विदर्भ मेंील/g, 'विदर्भ के'],
    [/महाराष्ट्रातील/g, 'महाराष्ट्र के'],
    [/जंगलातील/g, 'जंगल के'],
    [/कुरणांतील/g, 'घास मैदानों के'],
    [/गुरेढोरे/g, 'मवेशी'],
    [/लहान मुलांसाठी/g, 'छोटे बच्चों के लिए'],
    [/छोटा मुलां के लिए/g, 'छोटे बच्चों के लिए'],
    [/संपूर्णपणे झाकून टाकते/g, 'पूरी तरह ढँक लेती है'],
    [/झाकून टाकते/g, 'ढँक लेती है'],
    [/वणव्याची तीव्रता/g, 'जंगल की आग की तीव्रता'],
    [/जिल्हे/g, 'ज़िले'],
    [/मटारच्या दाण्यापेक्षा छोटा/g, 'मटर के दाने से छोटे'],
    [/मटारच्या दाण्यापेक्षा/g, 'मटर के दाने से'],
    [/निळसर-काली/g, 'नीले-काले'],
    [/निळसर/g, 'नीले'],
    [/रसाळ/g, 'रसीले'],
    [/पक्ष्यांमार्फत बीजप्रसार/g, 'पक्षियों के ज़रिए बीज फैलाव'],
    [/कट-रूट-स्टॉक पद्धतीने/g, 'कट-रूट-स्टॉक विधि से'],
    [/मुळाचा गड्डा/g, 'जड़ की गाँठ'],
    [/तोडणे और रिकाम्या जागी लगेच स्थानिक घास पेरणे/g, 'निकालना और खाली जगह पर तुरंत स्थानीय घास बोना सबसे असरदार है'],
    [/रोग प्रतिरोधक क्षमता वाढ/g, 'रोग प्रतिरोधक क्षमता बढ़ाने'],
    [/हरी फल और पत्तियाँ/g, 'कच्चे हरे फल और पत्तियाँ'],
    [/तडकण्यापूर्वी/g, 'फटने से पहले'],
    [/तडकून/g, 'फटकर'],
    [/संकलन करणे आवश्यक/g, 'इकट्ठा करना ज़रूरी'],
    [/संकलन करणे/g, 'इकट्ठा करना'],
    [/बाहर फेकल्या जातात/g, 'बाहर बिखर जाते हैं'],
    [/फेकल्या जातात/g, 'बिखर जाते हैं'],
    [/आतल्या/g, 'अंदर के'],
    [/पिवळसर/g, 'हल्के पीले'],
    [/हिरवट/g, 'हरे'],
    [/जांभळट/g, 'बैंगनी'],
    [/पांढऱ्या/g, 'सफ़ेद'],
    [/लिव्हरचे रक्षण/g, 'लिवर की रक्षा'],
    [/पोटातील कृमी/g, 'पेट के कीड़े'],
    [/रोगप्रतिकारशक्ती/g, 'रोग प्रतिरोधक क्षमता'],
    [/विषाणूजन्य/g, 'वायरल'],
    [/दोन्ही बाजूंनी/g, 'दोनों ओर से'],
    [/निमुळती/g, 'नुकीली'],
    [/निमुळते/g, 'नुकीले'],
    [/सरळ/g, 'सीधा'],
    [/फळशेंग/g, 'फली'],
    [/आढळते/g, 'पाया जाता है'],
    [/आढळतात/g, 'पाए जाते हैं'],
    [/वापरले जातात/g, 'उपयोग किए जाते हैं'],
    [/वापरतात/g, 'उपयोग करते हैं'],
    [/अवलंबून असतात/g, 'निर्भर रहते हैं'],
    [/असते\b/g, 'होता है'],
    [/असतात\b/g, 'होते हैं'],
    [/करतात\b/g, 'करते हैं'],
    [/करते\b/g, 'करता है'],
    [/याला\b/g, 'इसे'],
    [/याची\b/g, 'इसकी'],
    [/याचे\b/g, 'इसके'],
    [/याच्या\b/g, 'इसके'],
    [/आणि/g, 'और'],
    [/किंवा/g, 'या'],
    [/असेही/g, 'भी'],
    [/ओळखले जाते/g, 'जाना जाता है'],
    [/महत्त्वाचे/g, 'महत्वपूर्ण'],
    [/महत्त्वाची/g, 'महत्वपूर्ण'],
    [/प्रामुख्याने/g, 'मुख्य रूप से'],
    [/उन्हाळ्यात/g, 'गर्मियों में'],
    [/पावसाळ्यात/g, 'बरसात में'],
    [/हिवाळ्यात/g, 'सर्दियों में'],
    [/फुलोरा येतो/g, 'फूल आते हैं'],
    [/पक्व होतात/g, 'पककर तैयार होते हैं'],
    [/पककर तैयार होता है/g, 'पककर तैयार होते हैं'],
    [/बियाणे/g, 'बीज'],
    [/कोवळे पान/g, 'कोमल पत्ता'],
    [/कोवळी पाने/g, 'कोमल पत्तियाँ'],
    [/पानांचा काढ़ा/g, 'पत्तियों का काढ़ा'],
    [/पानांचा/g, 'पत्तियों का'],
    [/वाळलेल्या/g, 'सूखे'],
    [/पंचांगाची/g, 'पंचांग का'],
    [/ग्रॅम पूड/g, 'ग्राम चूर्ण'],
    [/कोमट पाण्यासोबत/g, 'गुनगुने पानी के साथ'],
    [/वैद्यकीय मार्गदर्शनाखाली घ्यावी/g, 'चिकित्सक की सलाह से लेना चाहिए'],
    [/यकृताचे आजार/g, 'लिवर के रोग'],
    [/पोटातील जंत/g, 'पेट के कीड़े'],
    [/अंगावर खाज येण्यावर/g, 'त्वचा की खुजली पर'],
    [/औषध(?=\s|[.,।!?]|$)/g, 'औषधि'],
    [/सागवान/g, 'सागौन'],
    [/बांबू/g, 'बाँस'],
    [/जमिनीचा थर/g, 'जंगल की ज़मीन'],
    [/जंगल कडा/g, 'जंगल के किनारे'],
    // Repair common Hindi-corrupted "ही"/"या" if any slipped in
    [/\bएक\s+यह\s+(गुच्छे|पत्ती|जगह|मौसम|बार)/g, 'एक ही $1'],
    [/(मसलते|चखते|तोड़ते|छूते|देखते)\s+यह\s+/g, '$1 ही '],
    [/गलत\s+सेवन\s+इस\s+/g, 'गलत सेवन या '],
    [/\s+इस\s+(आँखों|आंखों|त्वचा|वायरल|सूखे|जंत|फल|बीज)/g, ' या $1'],
    // Convert Devanagari sentence-ending ASCII periods into Hindi Poorna Viram (।)
    [/([\u0900-\u097F])\.(?=\s|$)/g, '$1।']
  ];
  let out = text;
  for (const [rx, rep] of replacements) {
    out = out.replace(rx, rep);
  }
  return dedupeRepeatedWords(out);
}

/**
 * Detects whether a Devanagari string is already written in native Hindi
 * so Marathi->Hindi conversion never corrupts Hindi "ही" -> "यह" or "या" -> "इस".
 */
function isAlreadyNativeHindi(raw: string): boolean {
  const s = String(raw || '');
  if (!/[\u0900-\u097F]/.test(s)) return false;
  const hasMarathiOnly =
    /(?:आहे|आहेत|मध्ये|साठी|येते|येतात|असते|असतात|करतात|पाने|फुले|फळे|बियाणे|आणि|किंवा|नाहीत|याची|याचे|याला|गवताळ|जंगलातील|विदर्भातील|पाहायला|मिळते|वापरले|ओळखले)/.test(
      s
    );
  if (hasMarathiOnly) return false;
  return /(?:है|हैं|होता|होती|होते|करता|करती|करते|पाया|पाए|नहीं|और|की\s|के\s|में\s|से\s|पर\s|यह\s|इसे\s|इसकी\s|इसके\s|वाला|वाली|वाले|।)/.test(
    s
  );
}

/**
 * Detects garbled word-by-word machine translation soup (e.g., dangling prepositions at sentence end)
 * so broken fragments are never spoken aloud.
 */
function looksGarbledForSpeech(text: string, lang: Language): boolean {
  const s = text.trim();
  if (!s) return true;
  if (lang === 'hi') {
    // Reject dangling Hindi postpositions right before a period (classic word-salad symptom)
    if (/(?:^|\s)(?:का|के|की|में|से|पर|को|और|या|इस)\s*[.।!?]?$/.test(s)) {
      return true;
    }
    if (/\b(?:में\s+से|का\s+के|के\s+की|इस\s+हल्का\s+का)\b/.test(s)) {
      return true;
    }
  }
  if (lang === 'en') {
    if (/(?:^|\s)(?:and|or|of|for|with|in|to|the|a)\s*[.!?]?$/i.test(s)) {
      return true;
    }
  }
  return false;
}

/**
 * Picks the cleanest source text for the target language.
 * Crucially, for Hindi we prefer verified Hindi, then Marathi (which shares exact Devanagari
 * SOV sentence grammar and converts cleanly to pure Hindi), and only fall back to English
 * when no Devanagari text exists.
 */
function pickSourceForLang(
  lang: Language,
  mrVal?: string | null,
  enVal?: string | null,
  hiVal?: string | null
): string {
  if (lang === 'mr') return String(mrVal || enVal || '').trim();
  if (lang === 'hi') return String(hiVal || mrVal || enVal || '').trim();
  return String(enVal || '').trim();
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
 * Fixes English sentence capitalization after periods without breaking acronyms or proper nouns.
 */
function fixEnglishSentenceCasing(text: string): string {
  let out = text.trim();
  if (!out) return '';
  out = out.charAt(0).toUpperCase() + out.slice(1);
  out = out.replace(/([.!?]\s+)([a-z])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`);
  return out;
}

/**
 * Lowercases the leading word of an English clause when embedding inside a sentence
 * (e.g., "Tall straight bole" -> "tall straight bole"), while preserving proper nouns.
 */
function lowerClauseStartEn(clause: string): string {
  const s = clause.trim();
  if (!s) return '';
  if (PROPER_NOUN_EN_RE.test(s)) return s;
  if (/^[A-Z]{2,}\b/.test(s)) return s; // acronym
  return s.charAt(0).toLowerCase() + s.slice(1);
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
    .replace(/,\s*([.!?।])/g, '$1')
    .replace(/([.!?।])\s*[.,;:]+\s*/g, '$1 ')
    .trim();
  out = dedupeRepeatedWords(out);
  if (!out) return '';
  if (lang === 'en') {
    out = fixEnglishSentenceCasing(out);
  }
  if (/[.!?।]$/.test(out)) return out;
  return lang === 'hi' ? `${out}।` : `${out}.`;
}

/**
 * Cleans and translates raw botanical text into clear, well-punctuated natural speech
 * with zero broken parentheses, zero symbol noise, and zero mid-word cuts.
 */
function cleanSpoken(raw: string | undefined | null, lang: Language, maxLen = 260): string {
  if (!raw) return '';
  // Strip robotic card-header prefixes like "Ecological Caution:" / "पारिस्थितिक सावधानी:"
  const withoutLabels = String(raw).replace(
    /^\s*(?:Ecological\s+Caution|Field\s+Note|Caution|Warning|Note|पारिस्थितिक\s+सावधानी|पर्यावरणीय\s+सावधगिरी|विशेष\s+सूचना|टीप)\s*[:：\-—]\s*/i,
    ''
  );
  let text = normalizeSpokenSymbols(stripParentheticalAsides(withoutLabels), lang);
  if (!text) return '';

  if (lang === 'en') {
    if (/[\u0900-\u097F]/.test(text) && !/[A-Za-z]{4,}/.test(text)) return '';
    text = simplifyEnglishBotanicalJargon(text);
    text = normalizeSpokenSymbols(stripParentheticalAsides(text), 'en')
      .replace(/[\u0900-\u097F]+/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
    // Smooth verb-leading telegraphic field notes into natural full sentences
    text = text
      .replace(/^(Forms|Provides|Supports|Attracts|Grows|Produces|Spreads|Offers|Creates|Helps|Elevates|Contains|Yields|Thrives)\b/, (_m, v) => `It ${v.toLowerCase()}`)
      .replace(/^Famous\s+/i, 'It is well known as ');
  } else if (lang === 'hi') {
    let hiPrep = stripParentheticalAsides(withoutLabels).replace(
      /([^\s,;:.!?।/]+)\s*\/\s*([^\s,;:.!?।/]+)/g,
      '$1 __OR_HI__ $2'
    );
    const alreadyNativeHi = isAlreadyNativeHindi(hiPrep);
    const hasLatin = /[A-Za-z]{2,}/.test(hiPrep.replace(/__OR_HI__/g, ''));
    if (hasLatin) {
      const simplifiedEn = stripParentheticalAsides(simplifyEnglishBotanicalJargon(hiPrep));
      hiPrep = translateOfflineTextQuick(simplifiedEn, 'hi').translated || hiPrep;
    }
    if (alreadyNativeHi && !hasLatin) {
      const sanitized = sanitizePureDevanagariVoice(hiPrep, 'hi');
      text = polishHindiNaturalness(sanitized).replace(/__OR_HI__/g, 'या');
    } else {
      const pureHi = convertMarathiToPureHindi(hiPrep).translated;
      const sanitized = sanitizePureDevanagariVoice(pureHi, 'hi');
      text = polishHindiNaturalness(sanitized).replace(/__OR_HI__/g, 'या');
    }
    text = normalizeSpokenSymbols(stripParentheticalAsides(text), 'hi');
    text = polishHindiNaturalness(text);
  } else {
    if (/[A-Za-z]{2,}/.test(text)) {
      const simplifiedEn = stripParentheticalAsides(simplifyEnglishBotanicalJargon(text));
      const phraseFirst = sanitizePureDevanagariVoice(simplifiedEn, 'mr');
      if (phraseFirst.length < Math.min(24, simplifiedEn.length * 0.45)) {
        const dictTranslated = translateOfflineTextQuick(simplifiedEn, 'mr').translated || simplifiedEn;
        text = sanitizePureDevanagariVoice(dictTranslated, 'mr');
      } else {
        text = phraseFirst;
      }
    } else {
      text = sanitizePureDevanagariVoice(text, 'mr');
    }
    text = normalizeSpokenSymbols(stripParentheticalAsides(text), 'mr');
  }

  text = dedupeRepeatedWords(
    stripGreetingFluff(text)
      .replace(/\s*,\s*,+/g, ', ')
      .replace(/\s+([.,!?।])/g, '$1')
      .replace(/,\s*([.!?।])/g, '$1')
      .replace(/\s{2,}/g, ' ')
      .trim()
  );

  const meaningfulChars = text.replace(/[\s.,!?।;:\-()]/g, '');
  if (meaningfulChars.length < 4) return '';

  if (text.length > maxLen) {
    const cut = text.slice(0, maxLen);
    const lastStop = Math.max(cut.lastIndexOf('।'), cut.lastIndexOf('.'), cut.lastIndexOf('!'), cut.lastIndexOf('?'));
    if (lastStop > maxLen * 0.38) {
      text = cut.slice(0, lastStop + 1).trim();
    } else {
      // Look slightly ahead (up to +70 chars) for the natural end of the current sentence
      const ahead = text.slice(maxLen, maxLen + 70);
      const nextStopMatch = ahead.match(/[.!?।]/);
      if (nextStopMatch && nextStopMatch.index !== undefined) {
        text = text.slice(0, maxLen + nextStopMatch.index + 1).trim();
      } else {
        const lastComma = cut.lastIndexOf(',');
        const lastSpace = cut.lastIndexOf(' ');
        const breakAt = lastComma > maxLen * 0.55 ? lastComma : lastSpace > maxLen * 0.55 ? lastSpace : maxLen;
        text = cut.slice(0, breakAt).trim();
      }
    }
  }

  const finalSentence = ensureSentenceEnd(text, lang);
  if (looksGarbledForSpeech(finalSentence, lang)) return '';
  return finalSentence;
}

/**
 * Strips trailing period so a short phrase can be embedded cleanly inside a grammatical sentence.
 */
function asClause(text: string, lang?: Language): string {
  const stripped = text.replace(/[.!?।]+$/g, '').trim();
  return lang === 'en' ? lowerClauseStartEn(stripped) : stripped;
}

function cleanPrimarySpokenName(rawName: string | undefined, lang: Language): string {
  const base = stripParentheticalAsides(String(rawName || ''))
    .split('/')[0]
    .trim();
  if (!base) return '';
  if (lang === 'en') return base;
  const sanitized = sanitizePureDevanagariVoice(base, lang);
  return lang === 'hi' ? polishHindiNaturalness(convertMarathiToPureHindi(sanitized).translated) : sanitized;
}

function cleanShortEntityName(raw: string | undefined, lang: Language): string {
  const cleaned = stripParentheticalAsides(String(raw || ''))
    .split(/[,;]/)[0]
    .trim();
  if (!cleaned) return '';
  const spoken = cleanSpoken(cleaned, lang, 55);
  return spoken ? spoken.replace(/[.!?।]+$/g, '').trim() : '';
}

function getOrderedMonthSpan(monthNums: number[]): { ordered: number[]; start: number; end: number } {
  const unique = Array.from(new Set(monthNums)).filter((m) => m >= 1 && m <= 12);
  if (unique.length === 0) return { ordered: [], start: 0, end: 0 };
  const sorted = [...unique].sort((a, b) => a - b);
  let start = sorted[0];
  let end = sorted[sorted.length - 1];
  let ordered = sorted;

  if (sorted.includes(12) && sorted.includes(1) && sorted.length < 12) {
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] - sorted[i - 1] > 1) {
        start = sorted[i];
        end = sorted[i - 1];
        ordered = [...sorted.slice(i), ...sorted.slice(0, i)];
        break;
      }
    }
  }
  return { ordered, start, end };
}

function formatMonthList(monthNums: number[], lang: Language): string {
  const { ordered, start, end } = getOrderedMonthSpan(monthNums);
  if (!ordered.length) return '';
  if (ordered.length >= 11) {
    return lang === 'mr' ? 'वर्षभर' : lang === 'hi' ? 'साल भर' : 'year-round';
  }
  const names = MONTH_NAMES[lang];
  if (ordered.length <= 3) {
    return joinNaturalList(ordered.map((m) => names[m - 1]), lang);
  }
  const first = names[start - 1];
  const last = names[end - 1];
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

interface SpeciesGrammarProfile {
  mrSubject: string;
  mrSciPoss: string;
  mrObj: string;
  mrGrowsVerb: string;
  mrFoundVerb: string;
  mrSeenVerb: string;
  hiSubject: string;
  hiGrowsVerb: string;
  hiFoundVerb: string;
  hiKnownVerb: string;
  hiSeenVerb: string;
}

function getSpeciesGrammarProfile(
  plantType: GrassSpecies['plantType'] | undefined,
  isLegume: boolean
): SpeciesGrammarProfile {
  if (plantType === 'tree') {
    return {
      mrSubject: 'हा वृक्ष',
      mrSciPoss: 'ज्याचे',
      mrObj: 'या वृक्षाला',
      mrGrowsVerb: 'वाढतो',
      mrFoundVerb: 'आढळतो',
      mrSeenVerb: 'दिसतो',
      hiSubject: 'यह वृक्ष',
      hiGrowsVerb: 'बढ़ता है',
      hiFoundVerb: 'पाया जाता है',
      hiKnownVerb: 'जाना जाता है',
      hiSeenVerb: 'दिखाई देता है'
    };
  }
  if (plantType === 'weed') {
    return {
      mrSubject: 'हे तण',
      mrSciPoss: 'ज्याचे',
      mrObj: 'या तणाला',
      mrGrowsVerb: 'वाढते',
      mrFoundVerb: 'आढळते',
      mrSeenVerb: 'दिसते',
      hiSubject: 'यह खरपतवार',
      hiGrowsVerb: 'बढ़ता है',
      hiFoundVerb: 'पाया जाता है',
      hiKnownVerb: 'जाना जाता है',
      hiSeenVerb: 'दिखाई देता है'
    };
  }
  if (!isLegume && (!plantType || plantType === 'grass')) {
    return {
      mrSubject: 'हे गवत',
      mrSciPoss: 'ज्याचे',
      mrObj: 'या गवताला',
      mrGrowsVerb: 'वाढते',
      mrFoundVerb: 'आढळते',
      mrSeenVerb: 'दिसते',
      hiSubject: 'यह घास',
      hiGrowsVerb: 'बढ़ती है',
      hiFoundVerb: 'पाई जाती है',
      hiKnownVerb: 'जानी जाती है',
      hiSeenVerb: 'दिखाई देती है'
    };
  }
  if (plantType === 'medicinal') {
    return {
      mrSubject: 'ही वनौषधी',
      mrSciPoss: 'जिचे',
      mrObj: 'या वनौषधीला',
      mrGrowsVerb: 'वाढते',
      mrFoundVerb: 'आढळते',
      mrSeenVerb: 'दिसते',
      hiSubject: 'यह वनौषधि',
      hiGrowsVerb: 'बढ़ती है',
      hiFoundVerb: 'पाई जाती है',
      hiKnownVerb: 'जानी जाती है',
      hiSeenVerb: 'दिखाई देती है'
    };
  }
  return {
    mrSubject: 'ही वनस्पती',
    mrSciPoss: 'जिचे',
    mrObj: 'या वनस्पतीला',
    mrGrowsVerb: 'वाढते',
    mrFoundVerb: 'आढळते',
    mrSeenVerb: 'दिसते',
    hiSubject: 'यह वनस्पति',
    hiGrowsVerb: 'बढ़ती है',
    hiFoundVerb: 'पाई जाती है',
    hiKnownVerb: 'जानी जाती है',
    hiSeenVerb: 'दिखाई देती है'
  };
}

function buildScientificIntroClause(
  sciName: string,
  primaryName: string,
  lang: Language,
  grammar: SpeciesGrammarProfile
): string {
  if (!sciName) return '';
  const normName = primaryName.toLowerCase().replace(/[^a-z\u0900-\u097f]+/g, ' ').trim();
  const normSci = sciName.toLowerCase().replace(/[^a-z\u0900-\u097f]+/g, ' ').trim();
  // Avoid repeating the scientific name if the primary spoken name is already the same Latin binomial
  if (normName && normSci && (normName === normSci || normName.includes(normSci))) {
    return '';
  }
  if (lang === 'mr') return `, ${grammar.mrSciPoss} शास्त्रीय नाव ${sciName} आहे,`;
  if (lang === 'hi') return `, जिसका वैज्ञानिक नाम ${sciName} है,`;
  return `, scientifically known as ${sciName},`;
}

function hasFiniteVerbForLang(text: string, lang: Language): boolean {
  const s = text.trim();
  if (!s) return false;
  if (lang === 'mr') {
    return /(?:आहे|आहेत|असते|असतात|दिसते|दिसतात|दिसतो|होते|होतात|होतो|येते|येतात|येतो|वाढते|वाढतो|पसरते|पसरतात|करते|करतात|मिळते|मिळतात|राहते|राहतात|लागते|लागतात|निघते|निघतात|सोडते|येईल)\s*[.!?।]?$/.test(
      s
    );
  }
  if (lang === 'hi') {
    return /(?:है|हैं|होता|होती|होते|दिखाई\s*देता|दिखाई\s*देती|दिखाई\s*देते|पाया\s*जाता|पाई\s*जाती|पाए\s*जाते|मिलता|मिलती|मिलते|रहता|रहती|रहते|करता|करती|करते|आता|आती|आते|निकलता|निकलती|निकलते|देता|देती|देते)\s*[.!?।]?$/.test(
      s
    );
  }
  return /\b(?:is|are|was|were|has|have|shows|show|features|feature|grows|grow|forms|form|produces|produce|releases|release|carries|carry|bears|bear|splits|split|turns|turn|smells|smell|tastes|taste|feels|feel|looks|look|remains|remain|appears|appear|spreads|spread|provides|provide|supports|support|thrives|thrive|can|will)\b/i.test(
    s
  );
}

/**
 * Formats a habitat or distribution clause with a clean locative preposition
 * so we never double-up ("in in dry forest", "जंगलात येथे", "में में").
 */
function formatLocativePhrase(rawClause: string, lang: Language): string {
  const c = rawClause.trim();
  if (!c) return '';
  if (lang === 'en') {
    if (/^(?:in|on|along|near|across|throughout|around|among|within|from|around|over|under|by)\b/i.test(c)) {
      return c;
    }
    return `in ${c}`;
  }
  if (lang === 'mr') {
    if (/(?:मध्ये|येथे|भागात|परिसरात|जवळ|वर|खाली|कडे|जंगलात|कुरणांत|जमिनीत|क्षेत्रात|काठावर|तलावात|नाल्यात)$/.test(c)) {
      return c;
    }
    return `${c} परिसरात`;
  }
  // Hindi
  if (/(?:में|पर|के\s*पास|के\s*किनारे|क्षेत्र\s*में|इलाके\s*में|तट\s*पर)$/.test(c)) {
    return c;
  }
  return `${c} में`;
}

function formatMonthListWithType(
  monthNums: number[],
  lang: Language
): { text: string; isRange: boolean } {
  const { ordered, start, end } = getOrderedMonthSpan(monthNums);
  if (!ordered.length) return { text: '', isRange: false };
  if (ordered.length >= 11) {
    return {
      text: lang === 'mr' ? 'वर्षभर' : lang === 'hi' ? 'साल भर' : 'throughout the year',
      isRange: false
    };
  }
  const names = MONTH_NAMES[lang];
  if (ordered.length <= 3) {
    return { text: joinNaturalList(ordered.map((m) => names[m - 1]), lang), isRange: false };
  }
  const first = names[start - 1];
  const last = names[end - 1];
  const text =
    lang === 'mr'
      ? `${first} ते ${last}`
      : lang === 'hi'
      ? `${first} से ${last}`
      : `${first} to ${last}`;
  return { text, isRange: true };
}

function isSubstantiallyCovered(candidate: string, existing: string): boolean {
  if (!candidate) return true;
  if (!existing) return false;
  const normA = candidate.toLowerCase().replace(/[^a-z\u0900-\u097f0-9]+/g, ' ').trim();
  const normB = existing.toLowerCase().replace(/[^a-z\u0900-\u097f0-9]+/g, ' ').trim();
  if (!normA) return true;
  const snippet = normA.slice(0, Math.min(32, normA.length));
  return snippet.length >= 12 && normB.includes(snippet);
}

/**
 * Joins cohesive paragraphs cleanly within the 2,520-char server Kore TTS ceiling,
 * always cutting strictly at full sentence boundaries.
 */
function joinParagraphsWithinLimit(paragraphs: string[], maxChars = 2500): string {
  const assembled: string[] = [];
  let total = 0;

  for (const raw of paragraphs) {
    const piece = raw.trim();
    if (!piece) continue;
    const sepLen = assembled.length > 0 ? 2 : 0;
    if (total + sepLen + piece.length <= maxChars) {
      assembled.push(piece);
      total += sepLen + piece.length;
      continue;
    }

    const remaining = maxChars - total - sepLen;
    if (remaining >= 110) {
      const cut = piece.slice(0, remaining);
      const lastStop = Math.max(cut.lastIndexOf('।'), cut.lastIndexOf('.'), cut.lastIndexOf('!'));
      if (lastStop >= 65) {
        assembled.push(cut.slice(0, lastStop + 1).trim());
      }
    }
    break;
  }

  return assembled.join('\n\n');
}

function hashSpeciesId(id: string): number {
  let h = 0;
  const str = String(id || '');
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

/**
 * Converts a botanical height range string (e.g. "30-90 cm", "15-25 m") into a
 * memorable everyday human-scale field anchor (ankle, knee, waist, human height, house, canopy).
 */
function getHumanScaleHeightPhrase(heightRange: string | undefined, lang: Language): string {
  if (!heightRange) return '';
  const norm = String(heightRange).replace(/[–—]/g, '-').toLowerCase();
  let midMeters: number | null = null;

  const cmMatch = norm.match(/(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*(?:cm|सेमी|सेंटीमीटर)/i);
  if (cmMatch) {
    const a = parseFloat(cmMatch[1]);
    const b = cmMatch[2] ? parseFloat(cmMatch[2]) : a;
    if (Number.isFinite(a)) midMeters = ((a + (Number.isFinite(b) ? b : a)) / 2) / 100;
  } else {
    const mMatch = norm.match(/(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*(?:m\b|meter|मीटर|मी\b)/i);
    if (mMatch) {
      const a = parseFloat(mMatch[1]);
      const b = mMatch[2] ? parseFloat(mMatch[2]) : a;
      if (Number.isFinite(a)) midMeters = (a + (Number.isFinite(b) ? b : a)) / 2;
    }
  }

  if (!midMeters || midMeters <= 0) return '';

  if (midMeters <= 0.35) {
    return lang === 'mr'
      ? 'साधारण घोट्यापर्यंत उंच'
      : lang === 'hi'
      ? 'लगभग टखने की ऊँचाई तक'
      : 'about ankle-high';
  }
  if (midMeters <= 0.85) {
    return lang === 'mr'
      ? 'साधारण गुडघ्यापर्यंत उंच'
      : lang === 'hi'
      ? 'लगभग घुटने की ऊँचाई तक'
      : 'about knee-high';
  }
  if (midMeters <= 1.35) {
    return lang === 'mr'
      ? 'साधारण कमरेपर्यंत उंच'
      : lang === 'hi'
      ? 'लगभग कमर की ऊँचाई तक'
      : 'about waist-high';
  }
  if (midMeters <= 2.6) {
    return lang === 'mr'
      ? 'साधारण माणसाच्या उंचीइतके'
      : lang === 'hi'
      ? 'लगभग इंसान के कद के बराबर'
      : 'about shoulder-to-human height';
  }
  if (midMeters <= 7.5) {
    return lang === 'mr'
      ? 'एकमजली घराइतक्या उंचीचे'
      : lang === 'hi'
      ? 'एकमंज़िला मकान जितनी ऊँचाई का'
      : 'roughly the height of a single-storey house';
  }
  return lang === 'mr'
    ? 'जंगलाच्या वरच्या छत्रापर्यंत पोहोचणारे'
    : lang === 'hi'
    ? 'जंगल की ऊपरी छतरी तक पहुँचने वाला'
    : 'rising into the upper forest canopy';
}

function isDistinctiveAroma(profile: SpeciesEnhancedProfile): boolean {
  const en = String(profile.crushedAroma?.en || '').toLowerCase();
  if (!en) return false;
  if (/(?:no strong|odorless|odourless|none\b|faint green|bland|neutral|minimal scent|slight grassy|mild fresh-grass|mild green)/i.test(en)) {
    return false;
  }
  return /(?:lemon|citrus|ginger|mint|pungent|aromatic|fragrant|sweet|garlic|camphor|resinous|spicy|turpentine|earthy|musty|peppery|clove|fennel|anise|sage|sharp|strong|herbal|nutty|menthol|bitter|perfumed)/i.test(
    en
  );
}

function isDistinctiveSap(profile: SpeciesEnhancedProfile): boolean {
  const en = String(profile.sapOrLatex?.en || '').toLowerCase();
  if (!en) return false;
  if (/(?:clear watery|no latex|no milky|absent|none\b|watery sap|transparent)/i.test(en)) {
    return false;
  }
  return /(?:milky|white latex|yellow|red|crimson|orange|gum|resin|sticky|sticky sap|brownish|blood-red|amber|kino|caustic|irritant)/i.test(
    en
  );
}

/**
 * Weaves hands-on sensory field clues (crushed leaf aroma, diagnostic sap/latex)
 * and a crisp 1-point look-alike warning from the offline botanical intelligence profile.
 */
function buildSensoryAndLookAlikeSentences(
  enhanced: SpeciesEnhancedProfile,
  lang: Language,
  existingText: string
): string[] {
  const out: string[] = [];

  if (isDistinctiveAroma(enhanced)) {
    const aromaRaw = cleanSpoken(pickLangText(enhanced.crushedAroma, lang), lang, 120);
    const aromaClause = asClause(aromaRaw, lang);
    if (aromaClause && !isSubstantiallyCovered(aromaClause, existingText)) {
      out.push(
        lang === 'mr'
          ? `प्रत्यक्ष खात्री करण्यासाठी याचे पान बोटांत हलके चुरडून पाहिल्यास ${aromaClause} जाणवतो.`
          : lang === 'hi'
          ? `पक्की पहचान के लिए इसकी पत्ती उँगलियों में हल्के से मसलकर देखें, तो ${aromaClause} साफ़ महसूस होती है।`
          : `For an instant field check, crush a leaf between your fingers and notice ${aromaClause}.`
      );
    }
  }

  if (isDistinctiveSap(enhanced)) {
    const sapRaw = cleanSpoken(pickLangText(enhanced.sapOrLatex, lang), lang, 120);
    const sapClause = asClause(sapRaw, lang);
    if (sapClause && !isSubstantiallyCovered(sapClause, `${existingText} ${out.join(' ')}`)) {
      out.push(
        lang === 'mr'
          ? `कोवळी काडी किंवा पान तोडल्यास त्यातून ${sapClause} दिसून येतो.`
          : lang === 'hi'
          ? `कोमल टहनी या पत्ता तोड़ने पर इसमें ${sapClause} दिखाई देता है।`
          : `Snapping a tender stem or leaf reveals ${sapClause}.`
      );
    }
  }

  if (enhanced.lookAlikeDiff) {
    const targetName = cleanShortEntityName(
      pickLangText(enhanced.lookAlikeDiff.targetCommonName, lang),
      lang
    );
    const diffText = cleanSpoken(
      pickLangText(enhanced.lookAlikeDiff.onePointDiff, lang),
      lang,
      180
    );
    if (diffText && !isSubstantiallyCovered(diffText, `${existingText} ${out.join(' ')}`)) {
      if (targetName) {
        out.push(
          lang === 'mr'
            ? `जंगलात ${targetName} या समान दिसणाऱ्या प्रजातीशी गोंधळ होऊ नये म्हणून लक्षात ठेवा, ${asClause(diffText, 'mr')}.`
            : lang === 'hi'
            ? `जंगल में ${targetName} जैसी दिखने वाली प्रजाति से उलझन न हो, इसलिए ध्यान रखें कि ${asClause(diffText, 'hi')}।`
            : `To avoid confusing it with ${targetName} on the trail, remember that ${asClause(diffText, 'en')}.`
        );
      } else {
        out.push(diffText);
      }
    }
  }

  return out;
}

/**
 * Generates varied, trait-driven BBC-documentary-style opening hooks tailored to each species
 * so listening to multiple species in sequence feels like an expert naturalist on a Pench trail.
 */
function buildVariedNaturalistOpener(params: {
  species: GrassSpecies;
  name: string;
  sciClause: string;
  plantType: NonNullable<GrassSpecies['plantType']>;
  isLegume: boolean;
  enhanced: SpeciesEnhancedProfile;
  isHighSafety: boolean;
  lang: Language;
  subKindMr?: string;
  subKindHi?: string;
  subKindEn?: string;
}): string {
  const {
    species,
    name,
    sciClause,
    plantType,
    isLegume,
    enhanced,
    isHighSafety,
    lang,
    subKindMr,
    subKindHi,
    subKindEn
  } = params;
  const variant = hashSpeciesId(species.id) % 3;
  const hasAroma = isDistinctiveAroma(enhanced);
  const sciLower = String(species.scientificName || '').toLowerCase();
  const isShowyBloomTree =
    plantType === 'tree' &&
    /(?:butea|bombax|cassia|erythrina|madhuca|bauhinia|lagerstroemia|cochlospermum|buhinia|sterculia|careya|schleichera)/.test(
      sciLower
    );

  // Priority Hook 1: High-severity toxic / safety species open with an immediate field alert
  if (isHighSafety && plantType !== 'medicinal') {
    return lang === 'mr'
      ? `जंगलातील पायवाटेवर या वनस्पतीबाबत विशेष सावधगिरी बाळगणे गरजेचे आहे; ही आहे ${name}${sciClause}.`
      : lang === 'hi'
      ? `जंगल की पगडंडी पर इस वनस्पति के पास सावधानी रखना ज़रूरी है; यह है ${name}${sciClause}।`
      : `Along the forest trail, this is a species to approach with care: ${name}${sciClause}.`;
  }

  // Priority Hook 2: Aromatic species open with the sensory trail experience
  if (hasAroma && (plantType === 'grass' || plantType === 'medicinal' || plantType === 'weed')) {
    return lang === 'mr'
      ? `पेंचच्या वाटेवर एखादे पान बोटांत चुरडताच सुगंधाने ओळखता येणारी वैशिष्ट्यपूर्ण प्रजाती म्हणजे ${name}${sciClause}.`
      : lang === 'hi'
      ? `पेंच की पगडंडी पर पत्ता उँगलियों में मसलते ही अपनी खास खुशबू से पहचानी जाने वाली प्रजाति है ${name}${sciClause}।`
      : `On a Pench forest walk, one gentle crush of a leaf reveals the signature scent of ${name}${sciClause}.`;
  }

  if (plantType === 'medicinal') {
    if (variant === 0) {
      return lang === 'mr'
        ? `शतकानुशतके आयुर्वेद आणि वनवासी परंपरेत मोलाचे स्थान जपणारी ही वनौषधी म्हणजे ${name}${sciClause}.`
        : lang === 'hi'
        ? `सदियों से आयुर्वेद और वनवासी परंपरा में विशेष स्थान रखने वाली यह वनौषधि है ${name}${sciClause}।`
        : `Valued for generations in Ayurveda and Central Indian forest lore, ${name}${sciClause} is a remarkable medicinal plant of Pench.`;
    }
    if (variant === 1) {
      return lang === 'mr'
        ? `पेंचच्या दाट वनराईत निसर्गाच्या औषधी खजिन्याचा भाग असलेली ही खास वनस्पती आहे ${name}${sciClause}.`
        : lang === 'hi'
        ? `पेंच के घने जंगलों के प्राकृतिक औषधीय खज़ाने का अहम हिस्सा है ${name}${sciClause}।`
        : `Tucked inside the living pharmacy of the Pench woodlands grows ${name}${sciClause}.`;
    }
    return lang === 'mr'
      ? `अचूक ओळख आणि पारंपरिक उपचारांसाठी वनअभ्यासकांमध्ये परिचित असलेली ही वनौषधी म्हणजे ${name}${sciClause}.`
      : lang === 'hi'
      ? `अपनी खास पहचान और पारंपरिक औषधीय गुणों के लिए जानी जाने वाली यह वनस्पति है ${name}${sciClause}।`
      : `Well known to field naturalists and traditional healers alike, ${name}${sciClause} is an important medicinal herb of the Pench landscape.`;
  }

  if (plantType === 'tree') {
    if (isShowyBloomTree) {
      return lang === 'mr'
        ? `हंगाम बदलताच पेंचच्या जंगलाला आपल्या बहराने आणि रूपाने आगळी ओळख देणारा हा वनवृक्ष म्हणजे ${name}${sciClause}.`
        : lang === 'hi'
        ? `मौसम बदलते ही पेंच के जंगल को अपने रंग और बहार से जीवंत बना देने वाला यह वन वृक्ष है ${name}${sciClause}।`
        : `When the seasons turn across Pench, few forest trees announce themselves as vividly as ${name}${sciClause}.`;
    }
    if (variant === 0) {
      return lang === 'mr'
        ? `पेंच व्याघ्र प्रकल्पाच्या वनछत्राला भक्कम आधार देणारा एक प्रमुख स्थानिक वृक्ष म्हणजे ${name}${sciClause}.`
        : lang === 'hi'
        ? `पेंच टाइगर रिजर्व की वन छतरी को मज़बूत आधार देने वाला एक प्रमुख स्थानीय वृक्ष है ${name}${sciClause}।`
        : `Standing as a pillar of the Pench deciduous canopy, ${name}${sciClause} is a cornerstone native tree.`;
    }
    if (variant === 1) {
      return lang === 'mr'
        ? `साल, पाने आणि वन्यजीवांशी असलेल्या घट्ट नात्यामुळे पेंचच्या जंगलात सहज नजरेत भरणारा हा वृक्ष आहे ${name}${sciClause}.`
        : lang === 'hi'
        ? `अपनी छाल, पत्तों और वन्यजीवों से गहरे रिश्ते के कारण पेंच के जंगल में दूर से पहचाना जाने वाला यह वृक्ष है ${name}${sciClause}।`
        : `Recognizable along the woodland trails by its silhouette and vital wildlife links, ${name}${sciClause} is a signature tree of Pench.`;
    }
    return lang === 'mr'
      ? `मध्य भारतातील पानझडी जंगलाची खरी ओळख जपणारा एक महत्त्वाचा देशी वनवृक्ष म्हणजे ${name}${sciClause}.`
      : lang === 'hi'
      ? `मध्य भारत के पर्णपाती जंगल की असली पहचान सँजोए हुए यह एक प्रमुख देसी वन वृक्ष है ${name}${sciClause}।`
      : `A classic native tree of Central India's dry deciduous forests, ${name}${sciClause} plays an enduring role in Pench.`;
  }

  if (plantType === 'weed') {
    if (variant === 0) {
      return lang === 'mr'
        ? `पेंचच्या मूळ गवताळ कुरणांसाठी आणि देशी वनस्पतींसाठी मोठे आव्हान ठरणारे हे आक्रमक तण म्हणजे ${name}${sciClause}.`
        : lang === 'hi'
        ? `पेंच के मूल घास मैदानों और देसी वनस्पतियों के लिए बड़ी चुनौती बनने वाला यह आक्रामक खरपतवार है ${name}${sciClause}।`
        : `A serious management challenge across Pench's native meadows and forest edges is ${name}${sciClause}.`;
    }
    return lang === 'mr'
      ? `जंगलाच्या कडांना आणि मोकळ्या कुरणांत वेगाने पसरणारे, त्यामुळे वेळेवर ओळखणे गरजेचे असलेले हे तण आहे ${name}${sciClause}.`
      : lang === 'hi'
      ? `जंगल के किनारों और खुले मैदानों में तेज़ी से फैलने वाला, और समय रहते पहचानने योग्य यह खरपतवार है ${name}${sciClause}।`
      : `Spreading rapidly along forest clearings and grazing meadows, ${name}${sciClause} is an invasive weed every field guard should spot early.`;
  }

  if (plantType === 'climber_parasite') {
    return lang === 'mr'
      ? `झाडांच्या फांद्या आणि खोडांच्या आधाराने जंगलात आपले वेगळे विश्व निर्माण करणारी ही ${subKindMr || 'रानवेल'} म्हणजे ${name}${sciClause}.`
      : lang === 'hi'
      ? `पेड़ों की डालियों और तनों के सहारे जंगल में अपनी अलग दुनिया बसाने वाली यह ${subKindHi || 'जंगली लता'} है ${name}${sciClause}।`
      : `High among the branches and trunks of the Pench woodland lives ${name}${sciClause}, a distinctive ${subKindEn || 'forest climber'}.`;
  }

  if (plantType === 'fungi_algae_lichen') {
    return lang === 'mr'
      ? `पावसाच्या ओलाव्यात आणि शुद्ध वनपरिसरात निसर्गाची सूक्ष्म किमया दाखवणारी ही ${subKindMr || 'वनप्रजाती'} म्हणजे ${name}${sciClause}.`
      : lang === 'hi'
      ? `नमी और शुद्ध जंगल के वातावरण में प्रकृति की सूक्ष्म कारीगरी दिखाने वाली यह ${subKindHi || 'वन प्रजाति'} है ${name}${sciClause}।`
      : `Revealing the quiet miniature ecology of Pench's damp bark, rocks, and soil is ${name}${sciClause}, a ${subKindEn || 'forest organism'}.`;
  }

  if (isLegume) {
    if (variant === 0) {
      return lang === 'mr'
        ? `कुरणातील माती नैसर्गिकरीत्या सुपीक ठेवणारी आणि हरणांना प्रथिनयुक्त चारा देणारी ही रानटी शिंबी वनस्पती म्हणजे ${name}${sciClause}.`
        : lang === 'hi'
        ? `घास मैदानों की मिट्टी को प्राकृतिक रूप से उपजाऊ बनाने और हिरणों को प्रोटीनयुक्त चारा देने वाली यह जंगली दलहनी वनस्पति है ${name}${sciClause}।`
        : `Enriching the meadow soil while offering protein-rich browse to forest deer, ${name}${sciClause} is a valuable wild legume of Pench.`;
    }
    return lang === 'mr'
      ? `पेंचच्या गवताळ परिसंस्थेत प्रथिनांचा नैसर्गिक स्रोत म्हणून ओळखली जाणारी ही द्विदल वनस्पती आहे ${name}${sciClause}.`
      : lang === 'hi'
      ? `पेंच के घास पारिस्थितिकी तंत्र में प्रोटीन के प्राकृतिक स्रोत के रूप में पहचानी जाने वाली यह दलहनी वनस्पति है ${name}${sciClause}।`
      : `A quiet powerhouse of protein and soil fertility in the Pench grasslands, ${name}${sciClause} is an essential native legume.`;
  }

  // Native grasses
  if (species.palatability === 'High') {
    if (variant === 0) {
      return lang === 'mr'
        ? `पेंचच्या हिरव्यागार कुरणांत चितळ, सांबर आणि गव्यांचे आवडते खाद्य म्हणून ओळखले जाणारे हे उत्कृष्ट चारा गवत म्हणजे ${name}${sciClause}.`
        : lang === 'hi'
        ? `पेंच के हरे-भरे मैदानों में चीतल, सांभर और गौर के पसंदीदा चारे के रूप में जानी जाने वाली यह उत्तम घास है ${name}${sciClause}।`
        : `Across the sunlit meadows of Pench, ${name}${sciClause} is prized as a premier native forage grass for Chital, Sambar, and Gaur.`;
    }
    return lang === 'mr'
      ? `सुदृढ व्याघ्र अधिवास आणि समृद्ध तृणभक्षी वन्यजीवांचा पाया रचणारे हे महत्त्वाचे देशी गवत म्हणजे ${name}${sciClause}.`
      : lang === 'hi'
      ? `स्वस्थ बाघ आवास और समृद्ध शाकाहारी वन्यजीवों की नींव रखने वाली यह प्रमुख देसी घास है ${name}${sciClause}।`
      : `Forming the living foundation of Pench's prey-rich tiger meadows, ${name}${sciClause} is one of the reserve's finest forage grasses.`;
  }

  if (variant === 0) {
    return lang === 'mr'
      ? `पावसाळ्यापासून हिवाळ्यापर्यंत पेंचच्या माळरानाला हिरवा आणि सोनेरी साज चढवणारे हे स्थानिक गवत म्हणजे ${name}${sciClause}.`
      : lang === 'hi'
      ? `बरसात से सर्दियों तक पेंच के घास मैदानों को हरा और सुनहरा रूप देने वाली यह स्थानीय घास है ${name}${sciClause}।`
      : `Sweeping across the seasonal clearings of Pench from monsoon green to winter gold, ${name}${sciClause} is a characteristic native grass.`;
  }
  if (variant === 1) {
    return lang === 'mr'
      ? `जमिनीची धूप थांबवणारे आणि कुरणातील लहान प्राणी-पक्ष्यांना आश्रय देणारे हे महत्त्वाचे रानगवत आहे ${name}${sciClause}.`
      : lang === 'hi'
      ? `मिट्टी का कटाव रोकने और मैदान के छोटे जीवों व पक्षियों को आश्रय देने वाली यह महत्वपूर्ण जंगली घास है ${name}${sciClause}।`
      : `Binding the meadow soil and sheltering ground-nesting birds and insects, ${name}${sciClause} is an important native grass of Pench.`;
  }
  return lang === 'mr'
    ? `पेंचच्या नैसर्गिक गवताळ परिसंस्थेतील एक वैशिष्ट्यपूर्ण स्थानिक गवत प्रजाती म्हणजे ${name}${sciClause}.`
    : lang === 'hi'
    ? `पेंच के प्राकृतिक घास मैदानों की एक विशिष्ट स्थानीय घास प्रजाति है ${name}${sciClause}।`
    : `An authentic native component of the Pench grassland mosaic, ${name}${sciClause} is well adapted to Central Indian seasons.`;
}

/**
 * Builds cohesive, natural, human-sounding 4-beat wildlife-documentary field guide narration
 * AND matching structured summary points in Marathi, Pure Hindi, and English.
 *
 * Output flows as 4 connected narrative beats with natural storyteller pauses between paragraphs:
 * 1. Varied Naturalist Hook, Human-Scale Size, Habitat & Sensory/Look-Alike Field ID
 * 2. Core Ecological, Medicinal, Forage or Management Importance
 * 3. Dependent Wildlife, Seeds & Seasonal Calendar
 * 4. Practical Field Takeaway / Safety & Handling Note
 */
export function buildDetailedSpeciesVoiceScript(
  species: GrassSpecies,
  lang: Language
): SpeciesVoiceBriefing {
  const sureShot = getSureShotIdProfile(species);
  const enhancedProfile = getSpeciesEnhancedProfile(species);
  const safetyProfile = getSpeciesSafetyProfile(species);
  const isHighSafety = safetyProfile?.severity === 'high' || species.palatability === 'Toxic';
  const plantType = species.plantType || 'grass';
  const isLegume =
    plantType === 'legume' ||
    (plantType === 'grass' && (species.family || '').toLowerCase().includes('fab'));

  const grammar = getSpeciesGrammarProfile(plantType, isLegume);

  const sciName = cleanScientificNameForVoice(species.scientificName);

  const name =
    cleanPrimarySpokenName(
      lang === 'en'
        ? species.englishName || species.marathiName
        : species.marathiName || species.englishName,
      lang
    ) || (lang === 'en' ? sciName : species.marathiName || '');

  const sciClause = buildScientificIntroClause(sciName, name, lang, grammar);

  const localNamesList = Array.from(
    new Set(
      (species.localNames || [])
        .map((n) => cleanShortEntityName(n, lang))
        .filter((n) => n && n.length > 1 && n.toLowerCase() !== name.toLowerCase())
    )
  ).slice(0, 3);

  const localNamesSentence =
    localNamesList.length > 0
      ? lang === 'mr'
        ? localNamesList.length === 1
          ? `स्थानिक लोक ${grammar.mrObj} ${localNamesList[0]} या नावानेही ओळखतात.`
          : `स्थानिक लोक ${grammar.mrObj} ${joinNaturalList(localNamesList, 'mr')} या नावांनीही ओळखतात.`
        : lang === 'hi'
        ? localNamesList.length === 1
          ? `स्थानीय भाषा में इसे ${localNamesList[0]} के नाम से भी ${grammar.hiKnownVerb}।`
          : `स्थानीय भाषा में इसे ${joinNaturalList(localNamesList, 'hi')} के नामों से भी ${grammar.hiKnownVerb}।`
        : `Locally, it is also known as ${joinNaturalList(localNamesList, 'en')}.`
      : '';

  const familyClean = stripParentheticalAsides(String(species.family || '')).trim();
  const familySentence =
    familyClean && lang === 'en'
      ? `It belongs to the ${familyClean} plant family.`
      : '';

  const sureShotCue = cleanSpoken(
    lang === 'mr'
      ? sureShot.sureShotMr
      : lang === 'hi'
      ? sureShot.sureShotHi
      : sureShot.sureShotEn,
    lang,
    240
  );

  const fieldTestCue = cleanSpoken(
    lang === 'mr'
      ? sureShot.fieldTestMr
      : lang === 'hi'
      ? sureShot.fieldTestHi
      : sureShot.fieldTestEn,
    lang,
    200
  );

  const keyDiagCue = cleanSpoken(species.keyDiagnosticFeatures, lang, 220);

  const heightStr = species.heightRange
    ? asClause(cleanSpoken(formatBotanicalHeight(species.heightRange, lang), lang, 75), lang)
    : '';
  const habitatText = asClause(cleanSpoken(species.habitat, lang, 150), lang);
  const distText = asClause(cleanSpoken(species.distributionInMH, lang, 120), lang);
  const floweringNums = getFloweringMonthNumbers(species);
  const seedNums = getSeedHarvestMonthNumbers(species);
  const floweringInfo = formatMonthListWithType(floweringNums, lang);
  const seedInfo = formatMonthListWithType(seedNums, lang);
  const floweringText = floweringInfo.text;
  const seedMonthsText = seedInfo.text;

  const points: VoiceBriefingPoint[] = [];
  const finalizeParagraph = (sentences: string[]): string => {
    const joined = sentences
      .map((s) => ensureSentenceEnd(stripGreetingFluff(s), lang))
      .filter((s) => s.length >= 6 && !looksGarbledForSpeech(s, lang))
      .join(' ');
    if (!joined) return '';
    let polished = joined;
    if (lang === 'hi') {
      polished = polishHindiNaturalness(sanitizePureDevanagariVoice(joined, 'hi'));
    } else if (lang === 'mr') {
      polished = sanitizePureDevanagariVoice(joined, 'mr');
    }
    const formatted = formatTextForNarration(polished, lang, {
      applyOfflinePhonetics: false,
      insertBinomialPause: false,
      stripGreeting: true
    });
    return ensureSentenceEnd(formatted || polished, lang);
  };

  const addPoint = (id: string, labelMr: string, labelHi: string, labelEn: string, sentences: string[]) => {
    const text = finalizeParagraph(sentences);
    if (!text) return;
    points.push({
      id,
      label: lang === 'mr' ? labelMr : lang === 'hi' ? labelHi : labelEn,
      text
    });
  };

  // Build natural, gender-accurate size (with human-scale field anchor) & habitat sentence
  const humanScalePhrase = getHumanScaleHeightPhrase(species.heightRange, lang);
  const buildHabitatSentence = (): string => {
    const locHabitat = formatLocativePhrase(habitatText, lang);
    const sizeWithAnchorMr =
      heightStr && humanScalePhrase
        ? `${humanScalePhrase}, म्हणजेच साधारण ${heightStr}`
        : heightStr
        ? `साधारण ${heightStr} उंचीपर्यंत`
        : humanScalePhrase;
    const sizeWithAnchorHi =
      heightStr && humanScalePhrase
        ? `${humanScalePhrase}, यानी लगभग ${heightStr}`
        : heightStr
        ? `लगभग ${heightStr} की ऊँचाई तक`
        : humanScalePhrase;
    const sizeWithAnchorEn =
      heightStr && humanScalePhrase
        ? `${humanScalePhrase}, around ${heightStr}`
        : heightStr
        ? `about ${heightStr} tall`
        : humanScalePhrase;

    if (sizeWithAnchorMr && locHabitat) {
      return lang === 'mr'
        ? `${grammar.mrSubject} ${sizeWithAnchorMr} ${grammar.mrGrowsVerb} आणि प्रामुख्याने ${locHabitat} सहज ${grammar.mrFoundVerb}.`
        : lang === 'hi'
        ? `${grammar.hiSubject} ${sizeWithAnchorHi} ${grammar.hiGrowsVerb} और मुख्य रूप से ${locHabitat} ${grammar.hiFoundVerb}।`
        : `In the field, it stands ${sizeWithAnchorEn} and thrives ${locHabitat}.`;
    }
    if (sizeWithAnchorMr) {
      return lang === 'mr'
        ? `${grammar.mrSubject} ${sizeWithAnchorMr} ${grammar.mrGrowsVerb}.`
        : lang === 'hi'
        ? `${grammar.hiSubject} ${sizeWithAnchorHi} ${grammar.hiGrowsVerb}।`
        : `In the field, it typically grows ${sizeWithAnchorEn}.`;
    }
    if (locHabitat) {
      return lang === 'mr'
        ? `${grammar.mrSubject} प्रामुख्याने ${locHabitat} सहज ${grammar.mrFoundVerb}.`
        : lang === 'hi'
        ? `${grammar.hiSubject} मुख्य रूप से ${locHabitat} ${grammar.hiFoundVerb}।`
        : `It thrives naturally ${locHabitat}.`;
    }
    return '';
  };

  const habitatSentence = buildHabitatSentence();
  const locDist = formatLocativePhrase(distText, lang);
  const distSentence = locDist
    ? lang === 'mr'
      ? `पेंच व्याघ्र प्रकल्पासह महाराष्ट्रात ${locDist} ${grammar.mrSubject} पाहायला मिळते.`
          .replace(/हा वृक्ष पाहायला मिळते\./, 'हा वृक्ष पाहायला मिळतो.')
      : lang === 'hi'
      ? `पेंच टाइगर रिजर्व सहित महाराष्ट्र में ${locDist} ${grammar.hiSubject} ${grammar.hiSeenVerb}।`
      : `Across Pench and Maharashtra, it occurs ${locDist}.`
    : '';

  const wrapCueAsSentence = (cue: string, leadMr: string, leadHi: string, leadEn: string): string => {
    if (!cue) return '';
    if (hasFiniteVerbForLang(cue, lang)) {
      return ensureSentenceEnd(cue, lang);
    }
    const clause = asClause(cue, lang);
    if (!clause) return '';
    return lang === 'mr'
      ? `${leadMr} ${clause}.`
      : lang === 'hi'
      ? `${leadHi} ${clause}।`
      : `${leadEn} ${clause}.`;
  };

  let summaryTopicLabel = '';
  const paragraph1Sentences: string[] = [];
  const paragraph2Sentences: string[] = [];
  const paragraph3Sentences: string[] = [];
  const paragraph4Sentences: string[] = [];

  if (plantType === 'medicinal') {
    summaryTopicLabel =
      lang === 'mr'
        ? 'परिचय व ओळख · औषधी उपयोग व वापर पद्धत · वन्यजीव व हंगाम · काळजी'
        : lang === 'hi'
        ? 'परिचय व पहचान · औषधीय उपयोग व विधि · वन्यजीव व मौसम · सावधानी'
        : 'Introduction & Field ID · Medicinal Uses & Preparation · Wildlife & Season · Safety';

    // Paragraph 1: Varied Naturalist Hook + Habitat + Sensory & Field ID
    paragraph1Sentences.push(
      buildVariedNaturalistOpener({
        species,
        name,
        sciClause,
        plantType: 'medicinal',
        isLegume,
        enhanced: enhancedProfile,
        isHighSafety,
        lang
      })
    );
    if (familySentence) paragraph1Sentences.push(familySentence);
    if (localNamesSentence) paragraph1Sentences.push(localNamesSentence);
    if (habitatSentence) paragraph1Sentences.push(habitatSentence);

    const idSentences: string[] = [];
    if (sureShotCue) {
      idSentences.push(
        wrapCueAsSentence(
          sureShotCue,
          'जंगलात याची अचूक ओळख पटवायची झाल्यास लक्षात ठेवा,',
          'जंगल में इसकी पक्की पहचान के लिए ध्यान दें,',
          'In the field, look for'
        )
      );
    }
    if (fieldTestCue && !isSubstantiallyCovered(fieldTestCue, idSentences.join(' '))) {
      idSentences.push(fieldTestCue);
    } else if (!sureShotCue && keyDiagCue) {
      idSentences.push(
        wrapCueAsSentence(
          keyDiagCue,
          'याची प्रमुख ओळख म्हणजे',
          'इसकी मुख्य पहचान है',
          'Key identifying features include'
        )
      );
    }
    paragraph1Sentences.push(...idSentences);
    paragraph1Sentences.push(
      ...buildSensoryAndLookAlikeSentences(enhancedProfile, lang, paragraph1Sentences.join(' '))
    );

    addPoint('intro_id', 'परिचय व अचूक ओळख', 'परिचय व पक्की पहचान', 'Introduction & Field Identification', paragraph1Sentences);

    // Paragraph 2: Medicinal Uses, Parts & Preparation
    const medUses = cleanSpoken(
      pickSourceForLang(lang, species.medicinalUsesMr, species.medicinalUses),
      lang,
      260
    );
    const ailments = (species.ailmentsTreated || [])
      .slice(0, 5)
      .map((a) => cleanShortEntityName(a, lang))
      .filter(Boolean);
    const actions = (species.therapeuticActions || [])
      .slice(0, 3)
      .map((a) => cleanShortEntityName(a, lang))
      .filter(Boolean);
    const parts = asClause(
      cleanSpoken(pickSourceForLang(lang, species.partsUsedMr, species.partsUsed), lang, 130),
      lang
    );
    const prep = cleanSpoken(
      pickSourceForLang(lang, species.preparationMethodMr, species.preparationMethod),
      lang,
      210
    );

    if (medUses) {
      paragraph2Sentences.push(medUses);
    }
    if (ailments.length > 0) {
      paragraph2Sentences.push(
        lang === 'mr'
          ? `पारंपरिक औषधोपचारात ही वनस्पती प्रामुख्याने ${joinNaturalList(ailments, 'mr')} या तक्रारींवर वापरली जाते.`
          : lang === 'hi'
          ? `पारंपरिक उपचार में यह वनौषधि मुख्य रूप से ${joinNaturalList(ailments, 'hi')} जैसी समस्याओं में काम आती है।`
          : `Traditionally, it is valued for relieving ${joinNaturalList(ailments, 'en')}.`
      );
    }
    if (actions.length > 0) {
      paragraph2Sentences.push(
        lang === 'mr'
          ? `यात ${joinNaturalList(actions, 'mr')} असे नैसर्गिक गुणधर्म आढळतात.`
          : lang === 'hi'
          ? `इसमें ${joinNaturalList(actions, 'hi')} जैसे प्राकृतिक गुण पाए जाते हैं।`
          : `Its natural therapeutic properties include ${joinNaturalList(actions, 'en')}.`
      );
    }
    if (parts) {
      paragraph2Sentences.push(
        lang === 'mr'
          ? `औषधासाठी याचे ${parts} वापरले जातात.`
          : lang === 'hi'
          ? `औषधीय उपयोग के लिए इसके ${parts} काम में लिए जाते हैं।`
          : `The useful medicinal parts are ${parts}.`
      );
    }
    if (prep) {
      paragraph2Sentences.push(prep);
    }

    addPoint('uses', 'औषधी उपयोग व वापर पद्धत', 'औषधीय उपयोग व सेवन विधि', 'Medicinal Uses & Preparation', paragraph2Sentences);
  } else if (plantType === 'tree') {
    summaryTopicLabel =
      lang === 'mr'
        ? 'परिचय व ओळख · साल-पाने-फुले · वन्यजीव व उपयोग · बियाणे व हंगाम'
        : lang === 'hi'
        ? 'परिचय व पहचान · छाल-पत्ते-फूल · वन्यजीव व उपयोग · बीज व मौसम'
        : 'Introduction & Field ID · Bark & Foliage · Wildlife & Uses · Seeds & Season';

    // Paragraph 1: Varied Naturalist Hook + Habitat + Smooth Tree Identification + Sensory/Look-alike Cues
    paragraph1Sentences.push(
      buildVariedNaturalistOpener({
        species,
        name,
        sciClause,
        plantType: 'tree',
        isLegume,
        enhanced: enhancedProfile,
        isHighSafety,
        lang
      })
    );
    if (familySentence) paragraph1Sentences.push(familySentence);
    if (localNamesSentence) paragraph1Sentences.push(localNamesSentence);
    if (habitatSentence) paragraph1Sentences.push(habitatSentence);

    if (sureShotCue) {
      paragraph1Sentences.push(
        wrapCueAsSentence(
          sureShotCue,
          'जंगलात या वृक्षाची अचूक ओळख म्हणजे',
          'जंगल में इस वृक्ष की खास पहचान है',
          'In the field, this tree is recognized by'
        )
      );
    }
    if (species.treeIdentification) {
      const barkRaw = cleanSpoken(
        pickSourceForLang(lang, species.treeIdentification.barkAndTrunkMr, species.treeIdentification.barkAndTrunkEn),
        lang,
        150
      );
      const leavesRaw = cleanSpoken(
        pickSourceForLang(lang, species.treeIdentification.leavesPatternMr, species.treeIdentification.leavesPatternEn),
        lang,
        150
      );
      const flowersFruitRaw = cleanSpoken(
        pickSourceForLang(lang, species.treeIdentification.flowersAndFruitMr, species.treeIdentification.flowersAndFruitEn),
        lang,
        155
      );
      const diff = cleanSpoken(
        pickSourceForLang(lang, species.treeIdentification.similarSpeciesDiffMr, species.treeIdentification.similarSpeciesDiffEn),
        lang,
        150
      );

      if (barkRaw) {
        paragraph1Sentences.push(
          hasFiniteVerbForLang(barkRaw, lang)
            ? barkRaw
            : lang === 'mr'
            ? `याच्या बुंध्याची आणि सालीची ओळख म्हणजे ${asClause(barkRaw, 'mr')}.`
            : lang === 'hi'
            ? `इसके तने और छाल की खास पहचान ${asClause(barkRaw, 'hi')} है।`
            : `Its trunk is easily recognized by ${asClause(barkRaw, 'en')}.`
        );
      }
      if (leavesRaw) {
        paragraph1Sentences.push(
          hasFiniteVerbForLang(leavesRaw, lang)
            ? leavesRaw
            : lang === 'mr'
            ? `पानांच्या रचनेत ${asClause(leavesRaw, 'mr')} असे वैशिष्ट्य दिसते.`
            : lang === 'hi'
            ? `पत्तों की बनावट देखें तो इसमें ${asClause(leavesRaw, 'hi')} होते हैं।`
            : `Its foliage shows ${asClause(leavesRaw, 'en')}.`
        );
      }
      if (flowersFruitRaw) {
        paragraph1Sentences.push(
          hasFiniteVerbForLang(flowersFruitRaw, lang)
            ? flowersFruitRaw
            : lang === 'mr'
            ? `फुले आणि फळांमध्ये ${asClause(flowersFruitRaw, 'mr')} दिसून येतात.`
            : lang === 'hi'
            ? `फूल और फल के रूप में इसमें ${asClause(flowersFruitRaw, 'hi')} दिखाई देते हैं।`
            : `Its flowers and fruits feature ${asClause(flowersFruitRaw, 'en')}.`
        );
      }
      if (diff) paragraph1Sentences.push(diff);
    } else if (keyDiagCue && !isSubstantiallyCovered(keyDiagCue, paragraph1Sentences.join(' '))) {
      paragraph1Sentences.push(
        wrapCueAsSentence(
          keyDiagCue,
          'याची प्रमुख ओळख म्हणजे',
          'इसकी मुख्य पहचान है',
          'Key identifying features include'
        )
      );
    }
    paragraph1Sentences.push(
      ...buildSensoryAndLookAlikeSentences(enhancedProfile, lang, paragraph1Sentences.join(' '))
    );

    addPoint('intro_id', 'परिचय व झाडाची अचूक ओळख', 'परिचय व वृक्ष की पहचान', 'Introduction & Tree Identification', paragraph1Sentences);

    // Paragraph 2: Uses, Ecological Role & Tree Wildlife
    const medUses = cleanSpoken(
      pickSourceForLang(lang, species.medicinalUsesMr, species.medicinalUses),
      lang,
      200
    );
    const parts = asClause(
      cleanSpoken(pickSourceForLang(lang, species.partsUsedMr, species.partsUsed), lang, 95),
      lang
    );
    const eco = cleanSpoken(species.ecologicalRole, lang, 190);
    if (medUses) paragraph2Sentences.push(medUses);
    if (parts) {
      paragraph2Sentences.push(
        lang === 'mr'
          ? `पारंपरिक उपयोगासाठी या वृक्षाचे ${parts} वापरले जातात.`
          : lang === 'hi'
          ? `पारंपरिक उपयोग में इस वृक्ष के ${parts} काम आते हैं।`
          : `Useful parts of this tree include ${parts}.`
      );
    }
    if (eco && !isSubstantiallyCovered(eco, paragraph2Sentences.join(' '))) {
      paragraph2Sentences.push(eco);
    }

    addPoint('uses', 'जंगलातील भूमिका व उपयोग', 'जंगल में भूमिका व उपयोग', 'Forest Role & Traditional Uses', paragraph2Sentences);

    // Paragraph 3 starts with Tree Wildlife
    if (species.treeWildlife) {
      const how = cleanSpoken(
        pickSourceForLang(lang, species.treeWildlife.howUsefulToAnimalsMr, species.treeWildlife.howUsefulToAnimalsEn),
        lang,
        210
      );
      const rawAnimals = lang === 'mr' ? species.treeWildlife.animalsMr : species.treeWildlife.animalsEn;
      const rawBirds = lang === 'mr' ? species.treeWildlife.birdsMr : species.treeWildlife.birdsEn;
      const animals = (rawAnimals || []).slice(0, 4).map((a) => cleanShortEntityName(a, lang)).filter(Boolean);
      const birds = (rawBirds || []).slice(0, 3).map((b) => cleanShortEntityName(b, lang)).filter(Boolean);
      const insects = asClause(
        cleanSpoken(
          pickSourceForLang(lang, species.treeWildlife.insectsPollinatorsMr, species.treeWildlife.insectsPollinatorsEn),
          lang,
          95
        ),
        lang
      );
      if (how) paragraph3Sentences.push(how);
      const faunaList = joinNaturalList([...animals, ...birds].slice(0, 6), lang);
      if (faunaList) {
        paragraph3Sentences.push(
          lang === 'mr'
            ? `जंगलातील ${faunaList} हे प्राणी आणि पक्षी अन्न व आश्रयासाठी या वृक्षावर अवलंबून असतात.`
            : lang === 'hi'
            ? `जंगल के ${faunaList} जैसे प्राणी और पक्षी भोजन और आश्रय के लिए इस वृक्ष पर निर्भर रहते हैं।`
            : `Forest wildlife including ${faunaList} depend on this tree for food and shelter.`
        );
      }
      if (insects) {
        paragraph3Sentences.push(
          lang === 'mr'
            ? `तसेच परागीभवनासाठी ${insects} या वृक्षाकडे आकर्षित होतात.`
            : lang === 'hi'
            ? `साथ ही परागण के लिए ${insects} इस वृक्ष की ओर आकर्षित होते हैं।`
            : `It also attracts pollinators such as ${insects}.`
        );
      }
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
        ? 'पेड़ों की डालियों पर उगने वाली जंगली वांदा वनस्पति'
        : species.climberParasiteCategory === 'parasitic_plant'
        ? 'पेड़ों पर उगने वाली परजीवी वनस्पति'
        : 'जंगली लता';
    const subKindEn =
      species.climberParasiteCategory === 'epiphyte_vanda'
        ? 'wild tree-dwelling orchid'
        : species.climberParasiteCategory === 'parasitic_plant'
        ? 'parasitic forest plant'
        : 'woody forest climber';

    summaryTopicLabel =
      lang === 'mr'
        ? 'परिचय व ओळख · आश्रयदाते वृक्ष व भूमिका · वन्यजीव व हंगाम'
        : lang === 'hi'
        ? 'परिचय व पहचान · आश्रयदाता वृक्ष व भूमिका · वन्यजीव व मौसम'
        : 'Introduction & Field ID · Host Trees & Role · Wildlife & Season';

    paragraph1Sentences.push(
      buildVariedNaturalistOpener({
        species,
        name,
        sciClause,
        plantType: 'climber_parasite',
        isLegume,
        enhanced: enhancedProfile,
        isHighSafety,
        lang,
        subKindMr,
        subKindHi,
        subKindEn
      })
    );
    if (localNamesSentence) paragraph1Sentences.push(localNamesSentence);
    if (habitatSentence) paragraph1Sentences.push(habitatSentence);
    if (sureShotCue) paragraph1Sentences.push(sureShotCue);
    if (fieldTestCue && !isSubstantiallyCovered(fieldTestCue, paragraph1Sentences.join(' '))) {
      paragraph1Sentences.push(fieldTestCue);
    }
    paragraph1Sentences.push(
      ...buildSensoryAndLookAlikeSentences(enhancedProfile, lang, paragraph1Sentences.join(' '))
    );
    addPoint('intro_id', 'परिचय व अचूक ओळख', 'परिचय व पक्की पहचान', 'Introduction & Field ID', paragraph1Sentences);

    const hosts = asClause(
      cleanSpoken(pickSourceForLang(lang, species.hostTreesMr, species.hostTreesEn), lang, 150),
      lang
    );
    if (hosts) {
      paragraph2Sentences.push(
        lang === 'mr'
          ? `ही वनस्पती प्रामुख्याने ${hosts} या वृक्षांच्या आधाराने वाढताना दिसते.`
          : lang === 'hi'
          ? `यह वनस्पति मुख्य रूप से ${hosts} जैसे वृक्षों के सहारे बढ़ती दिखाई देती है।`
          : `In the forest, it commonly grows on host trees such as ${hosts}.`
      );
    }
    const eco = cleanSpoken(species.ecologicalRole, lang, 190);
    const medUses = cleanSpoken(pickSourceForLang(lang, species.medicinalUsesMr, species.medicinalUses), lang, 180);
    if (eco) paragraph2Sentences.push(eco);
    if (medUses && !isSubstantiallyCovered(medUses, eco)) paragraph2Sentences.push(medUses);
    addPoint('uses', 'आश्रयदाते वृक्ष व महत्त्व', 'आश्रयदाता वृक्ष व महत्व', 'Host Trees & Forest Role', paragraph2Sentences);
  } else if (plantType === 'fungi_algae_lichen') {
    const subKindMr =
      species.fungiAlgaeLichenCategory === 'forest_algae'
        ? 'जंगलातील गोड्या पाण्यातील शैवाल प्रजाती'
        : species.fungiAlgaeLichenCategory === 'forest_lichen'
        ? 'जंगलातील शुद्ध हवेची निदर्शक दगडफूल प्रजाती'
        : 'जंगलातील नैसर्गिक बुरशी व अळंबी प्रजाती';
    const subKindHi =
      species.fungiAlgaeLichenCategory === 'forest_algae'
        ? 'जंगल की मीठे पानी की शैवाल प्रजाति'
        : species.fungiAlgaeLichenCategory === 'forest_lichen'
        ? 'जंगल की शुद्ध हवा की सूचक छड़ीला प्रजाति'
        : 'जंगल की प्राकृतिक कवक व मशरूम प्रजाति';
    const subKindEn =
      species.fungiAlgaeLichenCategory === 'forest_algae'
        ? 'freshwater forest algae species'
        : species.fungiAlgaeLichenCategory === 'forest_lichen'
        ? 'clean-air indicator forest lichen'
        : 'wild forest fungus species';

    summaryTopicLabel =
      lang === 'mr'
        ? 'परिचय व ओळख · वाढण्याचे माध्यम व भूमिका · हंगाम व सावधगिरी'
        : lang === 'hi'
        ? 'परिचय व पहचान · उगने का स्थान व भूमिका · मौसम व सावधानी'
        : 'Introduction & ID · Substrate & Role · Season & Safety';

    paragraph1Sentences.push(
      buildVariedNaturalistOpener({
        species,
        name,
        sciClause,
        plantType: 'fungi_algae_lichen',
        isLegume,
        enhanced: enhancedProfile,
        isHighSafety,
        lang,
        subKindMr,
        subKindHi,
        subKindEn
      })
    );
    if (localNamesSentence) paragraph1Sentences.push(localNamesSentence);
    if (sureShotCue) paragraph1Sentences.push(sureShotCue);
    if (fieldTestCue && !isSubstantiallyCovered(fieldTestCue, paragraph1Sentences.join(' '))) {
      paragraph1Sentences.push(fieldTestCue);
    }
    addPoint('intro_id', 'परिचय व ओळख', 'परिचय व पहचान', 'Introduction & Field ID', paragraph1Sentences);

    const substrate = asClause(
      cleanSpoken(pickSourceForLang(lang, species.substrateMr, species.substrateEn), lang, 150),
      lang
    );
    if (substrate) {
      paragraph2Sentences.push(
        lang === 'mr'
          ? `जंगलात ही प्रजाती प्रामुख्याने ${substrate} येथे वाढते.`
          : lang === 'hi'
          ? `जंगल में यह प्रजाति मुख्य रूप से ${substrate} पर उगती है।`
          : `It grows primarily on ${substrate}.`
      );
    }
    const eco = cleanSpoken(species.ecologicalRole, lang, 190);
    const edibility = cleanSpoken(
      pickSourceForLang(lang, species.edibilityOrCautionMr, species.edibilityOrCautionEn),
      lang,
      180
    );
    if (eco) paragraph2Sentences.push(eco);
    if (edibility) paragraph4Sentences.push(edibility);
    addPoint('uses', 'वाढण्याचे स्थान व पर्यावरणीय भूमिका', 'उगने का स्थान व भूमिका', 'Substrate & Forest Role', paragraph2Sentences);
  } else if (plantType === 'weed') {
    summaryTopicLabel =
      lang === 'mr'
        ? 'परिचय व ओळख · कुरणाला धोका व नियंत्रण उपाय · हंगाम'
        : lang === 'hi'
        ? 'परिचय व पहचान · चरागाह को खतरा व नियंत्रण · मौसम'
        : 'Introduction & ID · Threat & Control · Season';

    paragraph1Sentences.push(
      buildVariedNaturalistOpener({
        species,
        name,
        sciClause,
        plantType: 'weed',
        isLegume,
        enhanced: enhancedProfile,
        isHighSafety,
        lang
      })
    );
    if (localNamesSentence) paragraph1Sentences.push(localNamesSentence);
    if (habitatSentence) paragraph1Sentences.push(habitatSentence);
    if (sureShotCue) paragraph1Sentences.push(sureShotCue);
    if (fieldTestCue && !isSubstantiallyCovered(fieldTestCue, paragraph1Sentences.join(' '))) {
      paragraph1Sentences.push(fieldTestCue);
    }
    paragraph1Sentences.push(
      ...buildSensoryAndLookAlikeSentences(enhancedProfile, lang, paragraph1Sentences.join(' '))
    );
    addPoint('intro_id', 'परिचय व ओळख', 'परिचय व पहचान', 'Introduction & Identification', paragraph1Sentences);

    const impact = cleanSpoken(
      pickSourceForLang(lang, species.weedImpactMr || species.ecologicalRole, species.weedImpactEn || species.ecologicalRole),
      lang,
      220
    );
    const control = cleanSpoken(
      pickSourceForLang(lang, species.weedControlMr, species.weedControlEn),
      lang,
      220
    );
    if (impact) paragraph2Sentences.push(impact);
    if (control) paragraph2Sentences.push(control);
    addPoint('uses', 'कुरणावरील परिणाम व नियंत्रण उपाय', 'प्रभाव व नियंत्रण उपाय', 'Impact & Control Method', paragraph2Sentences);
  } else {
    // Grasses & Wild Legumes
    summaryTopicLabel = isLegume
      ? lang === 'mr'
        ? 'परिचय व ओळख · प्रथिनयुक्त चारा व जमिनीत नत्र · वन्यजीव व हंगाम'
        : lang === 'hi'
        ? 'परिचय व पहचान · प्रोटीन चारा व मिट्टी की उर्वरता · वन्यजीव व मौसम'
        : 'Introduction & ID · Protein Forage & Soil · Wildlife & Season'
      : lang === 'mr'
      ? 'परिचय व ओळख · चारा गुणवत्ता व चरण्याची अवस्था · वन्यजीव व बियाणे हंगाम'
      : lang === 'hi'
      ? 'परिचय व पहचान · चारा गुणवत्ता व चराई अवस्था · वन्यजीव व बीज मौसम'
      : 'Introduction & ID · Forage & Grazing Stages · Wildlife & Seed Season';

    paragraph1Sentences.push(
      buildVariedNaturalistOpener({
        species,
        name,
        sciClause,
        plantType: isLegume ? 'legume' : 'grass',
        isLegume,
        enhanced: enhancedProfile,
        isHighSafety,
        lang
      })
    );
    if (familySentence) paragraph1Sentences.push(familySentence);
    if (localNamesSentence) paragraph1Sentences.push(localNamesSentence);
    if (habitatSentence) paragraph1Sentences.push(habitatSentence);
    if (sureShotCue) {
      paragraph1Sentences.push(
        wrapCueAsSentence(
          sureShotCue,
          'जंगलात याची अचूक ओळख म्हणजे',
          'जंगल में इसकी खास पहचान है',
          'In the field, look for'
        )
      );
    }
    if (fieldTestCue && !isSubstantiallyCovered(fieldTestCue, paragraph1Sentences.join(' '))) {
      paragraph1Sentences.push(fieldTestCue);
    } else if (!sureShotCue && keyDiagCue) {
      paragraph1Sentences.push(
        wrapCueAsSentence(
          keyDiagCue,
          'याची प्रमुख ओळख म्हणजे',
          'इसकी मुख्य पहचान है',
          'Key identifying features include'
        )
      );
    }
    paragraph1Sentences.push(
      ...buildSensoryAndLookAlikeSentences(enhancedProfile, lang, paragraph1Sentences.join(' '))
    );
    addPoint('intro_id', 'परिचय व अचूक ओळख', 'परिचय व पक्की पहचान', 'Introduction & Field Identification', paragraph1Sentences);

    // Paragraph 2: Forage Quality, Grazing Stages, Taste / Nitrogen & Ecology
    const palLabel = asClause(
      cleanSpoken(palatabilityTranslations[species.palatability]?.[lang] || species.palatability, lang, 90),
      lang
    );
    const nutritive = cleanSpoken(species.nutritiveValue, lang, 175);
    const grazingStage = !isLegume ? getGrassGrazingStageProfile(species) : null;

    if (palLabel) {
      paragraph2Sentences.push(
        lang === 'mr'
          ? `वन्यजीवांसाठी या चाऱ्याची पसंती आणि दर्जा ${palLabel} असा मानला जातो.`
          : lang === 'hi'
          ? `वन्यजीवों के लिए इस चारे की पसंद और गुणवत्ता ${palLabel} मानी जाती है।`
          : `For grazing wildlife, its forage palatability is rated ${palLabel}.`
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
        155
      );
      const matureDetail = cleanSpoken(
        lang === 'mr'
          ? grazingStage.maturedPhase.detailMr
          : lang === 'hi'
          ? grazingStage.maturedPhase.detailHi
          : grazingStage.maturedPhase.detailEn,
        lang,
        155
      );
      if (startDetail) paragraph2Sentences.push(startDetail);
      if (matureDetail) paragraph2Sentences.push(matureDetail);
    }
    if (nutritive && !isSubstantiallyCovered(nutritive, paragraph2Sentences.join(' '))) {
      paragraph2Sentences.push(nutritive);
    }

    if (!isLegume) {
      const tasteProfile = getSpeciesTasteProfile(species);
      const leafTaste = cleanSpoken(
        species.leafTasteWhenChewed ||
          pickSourceForLang(lang, tasteProfile.leafTaste.mr, tasteProfile.leafTaste.en),
        lang,
        130
      );
      if (leafTaste && !isSubstantiallyCovered(leafTaste, paragraph2Sentences.join(' '))) {
        paragraph2Sentences.push(leafTaste);
      }
    } else {
      const nFix = cleanSpoken(species.nitrogenFixation, lang, 140);
      const pod = cleanSpoken(species.podCharacteristics, lang, 130);
      if (nFix) paragraph2Sentences.push(nFix);
      if (pod) paragraph2Sentences.push(pod);
    }

    const eco = cleanSpoken(species.ecologicalRole, lang, 175);
    if (eco && !isSubstantiallyCovered(eco, paragraph2Sentences.join(' '))) {
      paragraph2Sentences.push(eco);
    }

    addPoint(
      'forage',
      isLegume ? 'चारा गुणवत्ता व जमिनीसाठी महत्त्व' : 'चारा गुणवत्ता व कुरणातील भूमिका',
      isLegume ? 'चारा गुणवत्ता व मिट्टी का पोषण' : 'चारा गुणवत्ता व चरागाह भूमिका',
      isLegume ? 'Forage Quality & Soil Value' : 'Forage Quality & Grassland Role',
      paragraph2Sentences
    );
  }

  // Paragraph 3: Dependent Wildlife (for non-trees) + Seeds & Seasonal Calendar + Distribution
  if (plantType !== 'tree') {
    try {
      const wProfile = getSpeciesWildlifeProfile(species);
      const wLists = getLocalizedWildlifeLists(wProfile, lang);
      const wildlifeSummary = cleanSpoken(wLists.howUseful, lang, 190);
      const isAvoidTag = (s: string) =>
        /(?:avoid|टाळतात|बचते|खात\s*नाहीत|नहीं\s*खाते|दूर\s*रहते|दूर\s*राहतात)/i.test(s);
      const topAnimals = (wLists.animals || [])
        .filter((x) => !isAvoidTag(String(x || '')))
        .slice(0, 3)
        .map((x) => cleanShortEntityName(x, lang))
        .filter((x) => x && !isAvoidTag(x));
      const topBirds = (wLists.birds || [])
        .filter((x) => !isAvoidTag(String(x || '')))
        .slice(0, 2)
        .map((x) => cleanShortEntityName(x, lang))
        .filter((x) => x && !isAvoidTag(x));
      const faunaNames = joinNaturalList([...topAnimals, ...topBirds].slice(0, 5), lang);
      if (wildlifeSummary) paragraph3Sentences.push(wildlifeSummary);
      if (faunaNames) {
        paragraph3Sentences.push(
          lang === 'mr'
            ? `पेंच परिसरात ${faunaNames} हे वन्यजीव आणि पक्षी या वनस्पतीवर अवलंबून असतात.`
            : lang === 'hi'
            ? `पेंच क्षेत्र में ${faunaNames} जैसे वन्यजीव और पक्षी इस वनस्पति पर निर्भर रहते हैं।`
            : `In Pench, wildlife such as ${faunaNames} rely on this plant.`
        );
      }
    } catch {}
  }

  const seedAppearanceTxt =
    plantType !== 'fungi_algae_lichen'
      ? cleanSpoken(species.seedAppearance, lang, 145)
      : '';
  if (seedAppearanceTxt && seedAppearanceTxt.replace(/[\s.,!?।]+/g, '').length >= 12) {
    const seedClause = asClause(seedAppearanceTxt, lang);
    const hasFiniteVerb =
      lang === 'mr'
        ? /(?:असते|असतात|दिसतात|होतात|येतात|पसरतात|करते|करतात)/.test(seedClause)
        : lang === 'hi'
        ? /(?:है|हैं|होता|होती|होते|बिखर|दिखाई|फैलते)/.test(seedClause)
        : /\b(?:is|are|has|have|appear|appears|grow|grows|split|splits|form|forms|disperse|disperses)\b/i.test(seedClause);
    if (hasFiniteVerb) {
      paragraph3Sentences.push(seedAppearanceTxt);
    } else {
      paragraph3Sentences.push(
        lang === 'mr'
          ? `याच्या बिया आणि फळे ${seedClause} अशा स्वरूपाची असतात.`
          : lang === 'hi'
          ? `इसके बीज और फल ${seedClause} जैसे दिखाई देते हैं।`
          : `Its seeds and fruits are ${seedClause}.`
      );
    }
  }

  if (floweringText || seedMonthsText) {
    if (plantType === 'fungi_algae_lichen') {
      const seasonText = floweringText || seedMonthsText;
      const isRange = floweringText ? floweringInfo.isRange : seedInfo.isRange;
      paragraph3Sentences.push(
        lang === 'mr'
          ? `जंगलात ही प्रजाती प्रामुख्याने ${seasonText} ${isRange ? 'या काळात' : 'या महिन्यांत'} स्पष्टपणे दिसते.`
          : lang === 'hi'
          ? `जंगल में यह प्रजाति मुख्य रूप से ${seasonText} ${isRange ? 'के बीच' : 'के महीनों में'} दिखाई देती है।`
          : `In the forest, it is most clearly visible ${isRange ? `from ${seasonText}` : `during ${seasonText}`}.`
      );
    } else if (lang === 'mr') {
      const clauses: string[] = [];
      if (floweringText) {
        clauses.push(
          `याला ${floweringText} ${floweringInfo.isRange ? 'या काळात' : 'या महिन्यांत'} फुलोरा येतो`
        );
      }
      if (seedMonthsText) {
        clauses.push(
          `बियाणे आणि फळे ${seedMonthsText} ${seedInfo.isRange ? 'दरम्यान' : 'मध्ये'} पक्व होतात`
        );
      }
      if (clauses.length > 0) {
        let line = `हंगामाच्या चक्रानुसार, ${clauses.join(' आणि ')}.`;
        if (plantType === 'weed' && seedMonthsText) {
          line += ' त्यामुळे बिया पसरण्याआधीच याचे नियंत्रण करणे सर्वात प्रभावी ठरते.';
        }
        paragraph3Sentences.push(line);
      }
    } else if (lang === 'hi') {
      const clauses: string[] = [];
      if (floweringText) {
        clauses.push(
          `इसमें ${floweringText} ${floweringInfo.isRange ? 'के बीच' : 'के महीनों में'} फूल आते हैं`
        );
      }
      if (seedMonthsText) {
        clauses.push(
          `बीज और फल ${seedMonthsText} ${seedInfo.isRange ? 'के दौरान' : 'में'} पककर तैयार हो जाते हैं`
        );
      }
      if (clauses.length > 0) {
        let line = `मौसम के चक्र के अनुसार, ${clauses.join(' और ')}।`;
        if (plantType === 'weed' && seedMonthsText) {
          line += ' इसलिए बीज फैलने से पहले इसे हटाना सबसे असरदार रहता है।';
        }
        paragraph3Sentences.push(line);
      }
    } else {
      const clauses: string[] = [];
      if (floweringText) {
        clauses.push(
          floweringInfo.isRange
            ? `it flowers from ${floweringText}`
            : `it flowers during ${floweringText}`
        );
      }
      if (seedMonthsText) {
        clauses.push(
          seedInfo.isRange
            ? `its seeds and fruits ripen from ${seedMonthsText}`
            : `its seeds and fruits ripen during ${seedMonthsText}`
        );
      }
      if (clauses.length > 0) {
        let line = `Through the seasons, ${clauses.join(', and ')}.`;
        if (plantType === 'weed' && seedMonthsText) {
          line += ' Removing it before seed set is the most effective way to prevent spread.';
        }
        paragraph3Sentences.push(line);
      }
    }
  }

  if (distSentence) {
    paragraph3Sentences.push(distSentence);
  }

  addPoint(
    'wildlife_season',
    'वन्यजीव, बियाणे व हंगाम',
    'वन्यजीव, बीज व मौसम',
    'Wildlife, Seeds & Season',
    paragraph3Sentences
  );

  // Paragraph 4: Safety / Toxicity / Look-Alike Warning + Practical Field Takeaway
  const directSafety = cleanSpoken(
    pickSourceForLang(lang, species.safetyWarningMr, species.safetyWarning),
    lang,
    170
  );
  if (directSafety) paragraph4Sentences.push(directSafety);
  if (
    safetyProfile &&
    (safetyProfile.severity === 'high' || safetyProfile.severity === 'medium' || plantType === 'medicinal')
  ) {
    const safetyText = getSafetyText(safetyProfile, lang);
    const sum = cleanSpoken(safetyText.summary, lang, 170);
    const look = safetyText.lookAlike ? cleanSpoken(safetyText.lookAlike, lang, 130) : '';
    if (sum && !isSubstantiallyCovered(sum, paragraph4Sentences.join(' '))) {
      paragraph4Sentences.push(sum);
    }
    if (look && !isSubstantiallyCovered(look, paragraph4Sentences.join(' '))) {
      paragraph4Sentences.push(look);
    }
  }

  try {
    const cachedWonders = getCachedEncyclopediaWonders(species.id, lang);
    if (cachedWonders && !cachedWonders.isOfflineFallback) {
      const bonusFact = cleanSpoken(cachedWonders.headlineFact, lang, 170);
      if (bonusFact && !points.some((p) => p.text.includes(bonusFact.slice(0, 24)))) {
        paragraph4Sentences.push(bonusFact);
      }
    }
  } catch {}

  // Ensure Beat 4 always closes with a crisp, purposeful naturalist takeaway when no safety note exists
  if (paragraph4Sentences.length === 0) {
    if (plantType === 'grass' || isLegume) {
      const fireResp = cleanSpoken(pickLangText(enhancedProfile.fireResponse, lang), lang, 150);
      const seedWin = seedMonthsText
        ? lang === 'mr'
          ? `कुरण पुनर्वसनासाठी ${seedMonthsText} हा काळ याचे दर्जेदार बियाणे संकलित करण्यासाठी सर्वोत्तम ठरतो.`
          : lang === 'hi'
          ? `चरागाह पुनर्वास के लिए ${seedMonthsText} का समय इसके उत्तम बीज इकट्ठा करने के लिए सबसे उपयुक्त है।`
          : `For grassland restoration, ${seedMonthsText} is the ideal window to collect viable seed.`
        : '';
      if (seedWin) paragraph4Sentences.push(seedWin);
      else if (fireResp && !isSubstantiallyCovered(fireResp, points.map((p) => p.text).join(' '))) {
        paragraph4Sentences.push(fireResp);
      }
    } else if (plantType === 'tree') {
      const microZone = asClause(
        cleanSpoken(pickLangText(enhancedProfile.penchMicroHabitats, lang), lang, 120),
        lang
      );
      if (microZone) {
        paragraph4Sentences.push(
          lang === 'mr'
            ? `पेंचच्या सफारीत हा वृक्ष जवळून पाहायचा असल्यास ${microZone} या भागात आवर्जून लक्ष द्या.`
            : lang === 'hi'
            ? `पेंच की सैर के दौरान इस वृक्ष को करीब से देखने के लिए ${microZone} में ज़रूर ध्यान दें।`
            : `On a Pench forest walk, keep an eye out for this tree around ${microZone}.`
        );
      }
    }
  }

  if (paragraph4Sentences.length > 0) {
    addPoint(
      'safety_note',
      'महत्त्वाची काळजी व क्षेत्रीय टीप',
      'महत्वपूर्ण सावधानी व क्षेत्रीय टिप',
      'Field Takeaway & Caution',
      paragraph4Sentences
    );
  }

  const fullScript = joinParagraphsWithinLimit(
    points.map((p) => p.text),
    2500
  );

  // Build crisp 15-second Quick ID script (lead identity/ID mark + safety note if high-severity)
  const quickParts: string[] = [];
  if (points[0]?.text) {
    quickParts.push(points[0].text);
  }
  const safetyPoint = points.find((p) => p.id === 'safety_note');
  if (safetyPoint && (safetyProfile?.severity === 'high' || species.palatability === 'Toxic')) {
    quickParts.push(safetyPoint.text);
  }
  const quickScript = joinParagraphsWithinLimit(quickParts, 460) || fullScript;

  return {
    fullScript,
    quickScript,
    summaryTopicLabel,
    bulletPoints: points
  };
}
