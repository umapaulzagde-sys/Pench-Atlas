/**
 * Expressive Botanical & Documentary Speech Prosody Helper
 *
 * Transforms raw botanical text and Latin scientific names into natural, warm,
 * fluent spoken paragraphs with clean unit expansion, preserved paragraph breaks,
 * and zero choppy mid-sentence cuts.
 */

import { Language } from '../types';

export interface MelodicPhrase {
  text: string;
  pauseAfterMs: number;
  prePauseMs?: number;
  isSafetyAlert?: boolean;
  paragraphIndex: number;
}

export type SpeechChunkMode = 'native_paragraph' | 'web_sentence';

/**
 * Offline phonetic pronunciation map for Pench botanical Latin names that
 * offline TTS engines commonly mispronounce (silent letters / Greek-Latin clusters).
 * Applied strictly to speech text — displayed scientific spelling is never modified.
 */
const BOTANICAL_PRONUNCIATION_OVERRIDES: Array<[RegExp, string]> = [
  [/\bPterocarpus\b/g, 'Terrocarpus'],
  [/\bWrightia\b/g, 'Rye-tee-a'],
  [/\bSchleichera\b/g, 'Shly-kera'],
  [/\bChloroxylon\b/g, 'Kloro-zy-lon'],
  [/\bCleistanthus\b/g, 'Kly-stan-thus'],
  [/\bBuchanania\b/g, 'Bu-ka-na-nee-a'],
  [/\bCymbopogon\b/g, 'Simbo-po-gon'],
  [/\bHolarrhena\b/g, 'Ho-la-ree-na'],
  [/\bLagerstroemia\b/g, 'Lager-stree-mee-a'],
  [/\bSyzygium\b/g, 'Si-zi-jee-um'],
  [/\bAegle\b/g, 'Ee-glee'],
  [/\bChrysopogon\b/g, 'Kry-so-po-gon'],
  [/\bDichanthium\b/g, 'Dy-kan-thee-um'],
  [/\bAnogeissus\b/g, 'A-no-gy-sus'],
  [/\bPhyllanthus\b/g, 'Fy-lan-thus'],
  [/\bRauvolfia\b/g, 'Raw-vol-fee-a'],
  [/\bCyperus\b/g, 'Sy-pe-rus'],
  [/\bZiziphus\b/g, 'Zi-zi-fus'],
  [/\bThemeda\b/g, 'Thee-mee-da'],
  [/\bButea\b/g, 'Byoo-tee-a'],
  [/\bDiospyros\b/g, 'Dy-o-spy-ros'],
  [/\bMitragyna\b/g, 'My-tra-jy-na'],
  [/\bGmelina\b/g, 'Me-ly-na'],
  [/\bEuphorbia\b/g, 'Yoo-for-bee-a'],
  [/\bCynodon\b/g, 'Sy-no-don'],
  [/\bAilanthus\b/g, 'Ay-lan-thus'],
  [/\bSoymida\b/g, 'Soy-mee-da'],
  [/\bCelastrus\b/g, 'Se-las-trus'],
  [/\bCissus\b/g, 'Sis-sus'],
  [/\bEulaliopsis\b/g, 'Yoo-la-lee-op-sis'],
  [/\bOphiuros\b/g, 'O-fee-yoo-ros'],
  [/\bSchima\b/g, 'Sky-ma'],
  [/\bPhyla\b/g, 'Fy-la'],
  [/\bPennisetum\b/g, 'Pen-ni-see-tum'],
  [/\bPaspalidium\b/g, 'Pas-pa-lid-ee-um'],
  [/\bEchinochloa\b/g, 'E-ky-no-klo-a']
];

export function applyBotanicalPronunciationOverrides(text: string): string {
  let out = String(text || '');
  if (!out || !/[A-Z]/.test(out)) return out;
  for (const [rx, replacement] of BOTANICAL_PRONUNCIATION_OVERRIDES) {
    out = out.replace(rx, replacement);
  }
  return out;
}

const SAFETY_ALERT_RE =
  /(?:विषारी|धोकादायक|तीव्र\s*अ‍ॅलर्जी|सावधान|इशारा|काळजी\s*घ्या|खाऊ\s*नका|ज़हरील|विषैल|खतरनाक|चेतावनी|सावधान|एलर्जी|न\s*खाएँ|\btoxic\b|\bpoisonous\b|\bwarning\b|\bcaution\b|\bhazard\b|\bdo\s+not\s+(?:eat|consume|ingest)\b|\bsevere\s+allergy\b)/i;

export function isSafetyAlertText(text: string): boolean {
  return SAFETY_ALERT_RE.test(String(text || ''));
}

/**
 * Formats a Latin botanical / scientific name for poised, unhurried,
 * crystal-clear pronunciation (e.g. "Madhuca longifolia (J.Konig) J.F.Macbr." -> "Madhuca, longifolia.").
 */
export function formatBotanicalNameForSpeech(scientificName: string): string {
  let clean = String(scientificName || '').trim();
  if (!clean) return '';

  // Remove parenthetical author citations like "(L.) Pers." or "(J.Konig)"
  clean = clean.replace(/\([^)]*\)/g, ' ');

  // Normalize infraspecific abbreviations into spoken words
  clean = clean
    .replace(/\bvar\.\s*/gi, ', variety ')
    .replace(/\b(?:subsp|ssp)\.\s*/gi, ', subspecies ')
    .replace(/\bf\.\s*/gi, ', forma ')
    .replace(/\bspp?\.\s*/gi, ', species ')
    .replace(/\s*[×x]\s+(?=[a-z])/g, ' hybrid ');

  // Strip trailing taxonomic authority abbreviations (e.g. "L.", "Roxb.", "DC.", "ex Benth.")
  clean = clean.replace(
    /\s+(?:ex\s+)?(?:[A-Z][a-z]{0,5}\.|[A-Z]\.|Linn\.?|Roxb\.?|DC\.?|Willd\.?|Retz\.?|Pers\.?|Benth\.?|Hook\.?f\.?|Kuntze|Stapf|Wall\.?|Wight|Arn\.?|Lam\.?|Desf\.?|P\.Beauv\.?|J\.F\.Macbr\.?)(?:\s+.*)?$/,
    ''
  );

  clean = clean.replace(/\s+/g, ' ').trim();
  if (!clean) return String(scientificName || '').trim();

  // Apply offline phonetic polish for silent-letter / tricky botanical genera
  clean = applyBotanicalPronunciationOverrides(clean);

  // Add a subtle, poised breath comma between Genus and species epithet
  const words = clean.split(' ').filter(Boolean);
  if (words.length >= 2 && !words[0].endsWith(',')) {
    const genus = words[0];
    const rest = words.slice(1).join(' ');
    return `${genus}, ${rest}.`;
  }

  return clean.endsWith('.') ? clean : `${clean}.`;
}

function cleanSingleParagraphForSpeech(rawPara: string, lang: Language): string {
  let text = String(rawPara || '')
    .replace(/\u00A0/g, ' ')
    .replace(/[\r\n]+/g, ' ')
    .trim();

  if (!text) return '';

  // Remove decorative emojis, markdown bold/italic markers, and box glyphs
  text = text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/[*_`#~]+/g, ' ')
    .replace(/https?:\/\/\S+/gi, ' ');

  // Expand numeric ranges (e.g., "10-25", "10–25", "१०–२५") into spoken connectors
  const rangeWord = lang === 'mr' ? ' ते ' : lang === 'hi' ? ' से ' : ' to ';
  text = text.replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*[–—-]\s*([\d०-९]+(?:\.[\d०-९]+)?)/g, `$1${rangeWord}$2`);

  // Expand units naturally per language
  if (lang === 'mr') {
    text = text
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*°\s*C\b/gi, '$1 अंश सेल्सिअस')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*cm\b/gi, '$1 सेंटीमीटर')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*mm\b/gi, '$1 मिलीमीटर')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*km\b/gi, '$1 किलोमीटर')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*kg\b/gi, '$1 किलोग्रॅम')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*ft\b/gi, '$1 फूट')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*m(?![a-zA-Z])/gi, '$1 मीटर')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*%/g, '$1 टक्के');
  } else if (lang === 'hi') {
    text = text
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*°\s*C\b/gi, '$1 डिग्री सेल्सियस')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*cm\b/gi, '$1 सेंटीमीटर')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*mm\b/gi, '$1 मिलीमीटर')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*km\b/gi, '$1 किलोमीटर')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*kg\b/gi, '$1 किलोग्राम')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*ft\b/gi, '$1 फीट')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*m(?![a-zA-Z])/gi, '$1 मीटर')
      .replace(/([\d०-९]+(?:\.[\d०-९]+)?)\s*%/g, '$1 प्रतिशत');
  } else {
    text = text
      .replace(/(\d+(?:\.\d+)?)\s*°\s*C\b/gi, '$1 degrees Celsius')
      .replace(/(\d+(?:\.\d+)?)\s*cm\b/gi, '$1 centimeters')
      .replace(/(\d+(?:\.\d+)?)\s*mm\b/gi, '$1 millimeters')
      .replace(/(\d+(?:\.\d+)?)\s*km\b/gi, '$1 kilometers')
      .replace(/(\d+(?:\.\d+)?)\s*kg\b/gi, '$1 kilograms')
      .replace(/(\d+(?:\.\d+)?)\s*ft\b/gi, '$1 feet')
      .replace(/(\d+(?:\.\d+)?)\s*m(?![a-zA-Z])/gi, '$1 meters')
      .replace(/(\d+(?:\.\d+)?)\s*%/g, '$1 percent');
  }

  // Convert visual punctuation & slash separators into smooth spoken phrasing
  const orWord = lang === 'mr' ? ' किंवा ' : lang === 'hi' ? ' या ' : ' or ';
  text = text
    .replace(/\s*[•▪►★☆✓✔→←·|]\s*/g, ', ')
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/([^\s,;:.!?।/]+)\s*\/\s*([^\s,;:.!?।/]+)/g, `$1${orWord}$2`)
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s*;\s*/g, ', ')
    .replace(/:\s+/g, ', ')
    .replace(/\(\s*/g, ', ')
    .replace(/\s*\)/g, ', ')
    .replace(/["'“”‘’]/g, '')
    .replace(/,\s*,+/g, ', ')
    .replace(/\.{2,}/g, '.')
    .replace(/।{2,}/g, '।')
    .replace(/,\s*([.!?।])/g, '$1')
    .replace(/([.!?।])\s*[.,;:]+/g, '$1')
    .replace(/\s+([.,!?।])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // For Hindi, replace sentence-ending ASCII periods after Devanagari with Poorna Viram (।)
  // so Android/Google hi-IN TTS applies natural Hindi pitch fall & breath.
  if (lang === 'hi') {
    text = text.replace(/([\u0900-\u097F])\.(?=\s|$)/g, '$1।');
  }

  // Remove stray leading/trailing comma
  text = text.replace(/^[,;:\s]+/, '').replace(/[,;:\s]+$/, '');

  // Polish tricky Latin botanical genus pronunciations smoothly for offline TTS
  text = applyBotanicalPronunciationOverrides(text);

  // Ensure graceful final cadence mark
  if (text && !/[.!?।]$/.test(text)) {
    text += lang === 'hi' ? '।': '.';
  }

  return text;
}

/**
 * Cleans symbols, ranges, and scientific units while PRESERVING paragraph boundaries (`\n\n`)
 * so offline TTS narrates cohesive paragraphs fluently in Marathi, Hindi, and English.
 */
export function formatExpressiveSpeechText(
  rawText: string,
  lang: Language,
  isBotanicalName = false
): string {
  if (isBotanicalName) {
    return formatBotanicalNameForSpeech(rawText);
  }

  const raw = String(rawText || '').trim();
  if (!raw) return '';

  // Split by blank lines (true paragraph breaks) so each narrative paragraph remains intact
  const rawParagraphs = raw
    .split(/\r?\n\s*\r?\n+/)
    .map((p) => cleanSingleParagraphForSpeech(p, lang))
    .filter(Boolean);

  if (rawParagraphs.length === 0) return '';
  return rawParagraphs.join('\n\n');
}

function splitLongSentenceSafe(sentence: string, maxChars: number): string[] {
  if (sentence.length <= maxChars) return [sentence];
  const clauses = sentence.split(/(?<=,)\s+/).map((c) => c.trim()).filter(Boolean);
  if (clauses.length <= 1) {
    // Hard word-boundary split only for extraordinarily long punctuation-less text
    const words = sentence.split(/\s+/);
    const chunks: string[] = [];
    let buf = '';
    for (const w of words) {
      const candidate = buf ? `${buf} ${w}` : w;
      if (candidate.length > maxChars && buf) {
        chunks.push(buf);
        buf = w;
      } else {
        buf = candidate;
      }
    }
    if (buf) chunks.push(buf);
    return chunks;
  }

  const chunks: string[] = [];
  let buf = '';
  for (const clause of clauses) {
    const candidate = buf ? `${buf} ${clause}` : clause;
    if (candidate.length > maxChars && buf) {
      chunks.push(buf);
      buf = clause;
    } else {
      buf = candidate;
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

/**
 * Splits formatted text into fluent paragraph or sentence chunks tailored to the speech engine:
 * - `native_paragraph`: Keeps each full paragraph intact (up to 520 chars) so Android's
 *   Google Speech Services speaks with natural paragraph-level neural prosody and ZERO stutters.
 * - `web_sentence`: Groups whole sentences up to 210 chars to avoid Chrome's 15-second
 *   SpeechSynthesis cutoff bug while NEVER chopping mid-sentence at short commas.
 */
export function splitIntoFluentParagraphChunks(
  formattedText: string,
  mode: SpeechChunkMode = 'native_paragraph',
  isBotanicalName = false
): MelodicPhrase[] {
  const clean = String(formattedText || '').trim();
  if (!clean) return [];

  if (isBotanicalName) {
    return [{ text: clean, pauseAfterMs: 0, paragraphIndex: 0 }];
  }

  const maxChunkChars = mode === 'native_paragraph' ? 520 : 210;
  const maxSingleSentenceChars = mode === 'native_paragraph' ? 460 : 230;
  const interSentencePauseMs = mode === 'native_paragraph' ? 120 : 95;
  const interParagraphPauseMs = mode === 'native_paragraph' ? 240 : 270;

  const paragraphs = clean
    .split(/\n\s*\n+/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const chunks: MelodicPhrase[] = [];

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
    const para = paragraphs[pIdx];
    const isLastPara = pIdx === paragraphs.length - 1;
    const paraIsAlert = isSafetyAlertText(para);

    if (para.length <= maxChunkChars) {
      chunks.push({
        text: para,
        pauseAfterMs: isLastPara ? 0 : interParagraphPauseMs,
        prePauseMs: paraIsAlert && chunks.length > 0 ? 220 : 0,
        isSafetyAlert: paraIsAlert,
        paragraphIndex: pIdx
      });
      continue;
    }

    // Split paragraph strictly along full sentence boundaries
    const rawSentences = para
      .split(/(?<=[.!?।])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const safeSentences: string[] = [];
    for (const s of rawSentences) {
      safeSentences.push(...splitLongSentenceSafe(s, maxSingleSentenceChars));
    }

    let buffer = '';
    let firstChunkOfPara = true;
    for (let sIdx = 0; sIdx < safeSentences.length; sIdx++) {
      const sent = safeSentences[sIdx];
      const isLastSentInPara = sIdx === safeSentences.length - 1;
      const candidate = buffer ? `${buffer} ${sent}` : sent;

      if (candidate.length <= maxChunkChars) {
        buffer = candidate;
      } else {
        if (buffer) {
          const chunkAlert = paraIsAlert || isSafetyAlertText(buffer);
          chunks.push({
            text: buffer,
            pauseAfterMs: interSentencePauseMs,
            prePauseMs: firstChunkOfPara && chunkAlert && chunks.length > 0 ? 220 : 0,
            isSafetyAlert: chunkAlert,
            paragraphIndex: pIdx
          });
          firstChunkOfPara = false;
        }
        buffer = sent;
      }

      if (isLastSentInPara && buffer) {
        const chunkAlert = paraIsAlert || isSafetyAlertText(buffer);
        chunks.push({
          text: buffer,
          pauseAfterMs: isLastPara ? 0 : interParagraphPauseMs,
          prePauseMs: firstChunkOfPara && chunkAlert && chunks.length > 0 ? 220 : 0,
          isSafetyAlert: chunkAlert,
          paragraphIndex: pIdx
        });
        firstChunkOfPara = false;
        buffer = '';
      }
    }
  }

  return chunks;
}

/**
 * Backward-compatible alias using fluent sentence chunking.
 */
export function splitIntoMelodicPhrases(
  formattedText: string,
  isBotanicalName = false
): MelodicPhrase[] {
  return splitIntoFluentParagraphChunks(formattedText, 'web_sentence', isBotanicalName);
}

/**
 * Builds a deterministic, collision-resistant snippet ID for caching & active highlighting.
 */
export function buildSnippetId(scope: string, text: string): string {
  const normalized = String(text || '').trim().slice(0, 140);
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `snip::${scope}::${(hash >>> 0).toString(36)}`;
}
