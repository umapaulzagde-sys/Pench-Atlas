/**
 * Botanical Editorial & SI Metric Formatting Engine
 * Standardizes measurements (SI m / cm), cleans informal prose/emojis,
 * and ensures Kew POWO / BSI Flora of Maharashtra publication tone across all 300+ taxa.
 */

import { Language } from '../types';
import { toMarathiNumerals } from './translationEngine';
import {
  simplifyEnglishBotanicalJargon,
  simplifyDevanagariBotanicalJargon
} from './plainLanguageSimplifier';

const EMOJI_STRIP_REGEX =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]+/gu;

function formatNumberTrim(val: number): string {
  if (Number.isInteger(val)) return String(val);
  return String(Number(val.toFixed(1)));
}

function applyLocaleDigits(str: string, lang: Language): string {
  if (lang === 'en') return str;
  return toMarathiNumerals(str);
}

/**
 * Standardizes botanical height ranges into clean SI notation:
 * - "1500 - 3000 cm"  -> "15–30 m" (EN) / "१५–३० मी." (MR/HI)
 * - "100 - 250 cm"    -> "1–2.5 m" (EN) / "१–२.५ मी." (MR/HI)
 * - "30 - 100 cm"     -> "30–100 cm" (EN) / "३०–१०० सेमी" (MR/HI)
 * - "600 - 1500 cm (6-15 m)" -> "6–15 m"
 */
export function formatBotanicalHeight(raw: string | undefined | null, lang: Language): string {
  if (!raw || !raw.trim()) return '';

  // Remove redundant parenthetical meter duplicates like "(8-16 m)" when cm range is already present
  let text = raw
    .replace(/\(\s*\d+(?:\.\d+)?\s*[-–—]\s*\d+(?:\.\d+)?\s*(?:m|मी\.?|मीटर)\s*\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  const unitMeter = lang === 'en' ? 'm' : lang === 'hi' ? 'मी.' : 'मी.';
  const unitCm = lang === 'en' ? 'cm' : lang === 'hi' ? 'सेमी' : 'सेमी';

  // Match centimeter ranges: e.g., "1500 - 3000 cm", "30-100 cm"
  const cmRangeMatch = text.match(/^(\d+(?:\.\d+)?)\s*[-–—to]+\s*(\d+(?:\.\d+)?)\s*cm\b(.*)$/i);
  if (cmRangeMatch) {
    const low = parseFloat(cmRangeMatch[1]);
    const high = parseFloat(cmRangeMatch[2]);
    const tail = cmRangeMatch[3].trim();

    if (high >= 200) {
      const mLow = formatNumberTrim(low / 100);
      const mHigh = formatNumberTrim(high / 100);
      const formatted = `${mLow}–${mHigh} ${unitMeter}${tail ? ` ${tail}` : ''}`;
      return applyLocaleDigits(formatted, lang);
    }

    const formatted = `${formatNumberTrim(low)}–${formatNumberTrim(high)} ${unitCm}${tail ? ` ${tail}` : ''}`;
    return applyLocaleDigits(formatted, lang);
  }

  // Match single cm values like "Up to 1500 cm" or "300 cm"
  const cmSingleMatch = text.match(/^(up to\s+)?(\d+(?:\.\d+)?)\s*cm\b(.*)$/i);
  if (cmSingleMatch) {
    const prefix = cmSingleMatch[1]
      ? lang === 'en'
        ? 'Up to '
        : lang === 'hi'
        ? 'लगभग '
        : 'सुमारे '
      : '';
    const val = parseFloat(cmSingleMatch[2]);
    const tail = cmSingleMatch[3].trim();
    if (val >= 200) {
      return applyLocaleDigits(`${prefix}${formatNumberTrim(val / 100)} ${unitMeter}${tail ? ` ${tail}` : ''}`, lang);
    }
    return applyLocaleDigits(`${prefix}${formatNumberTrim(val)} ${unitCm}${tail ? ` ${tail}` : ''}`, lang);
  }

  // Match meter ranges like "8 - 16 m" or "8-16 meters"
  const mRangeMatch = text.match(/^(\d+(?:\.\d+)?)\s*[-–—to]+\s*(\d+(?:\.\d+)?)\s*(?:m|meters?|metres?)\b(.*)$/i);
  if (mRangeMatch) {
    const mLow = formatNumberTrim(parseFloat(mRangeMatch[1]));
    const mHigh = formatNumberTrim(parseFloat(mRangeMatch[2]));
    const tail = mRangeMatch[3].trim();
    return applyLocaleDigits(`${mLow}–${mHigh} ${unitMeter}${tail ? ` ${tail}` : ''}`, lang);
  }

  // Fallback: normalize hyphen spacing and localized units
  let out = text
    .replace(/(\d)\s*-\s*(\d)/g, '$1–$2')
    .replace(/\bmeters?\b|\bmetres?\b/gi, unitMeter)
    .replace(/\bcm\b/gi, unitCm)
    .replace(/\bm\b/g, unitMeter);

  return applyLocaleDigits(out, lang);
}

/**
 * Cleans casual filler, cartoon emojis, exclamation hype, and academic botanical jargon
 * into clear, village-friendly field guide prose.
 */
export function normalizeBotanicalText(raw: string | undefined | null): string {
  if (!raw || !raw.trim()) return '';

  let s = raw
    // Remove cartoon emojis
    .replace(EMOJI_STRIP_REGEX, '')
    // Replace exclamation marks with calm full stops
    .replace(/!+/g, '.')
    // Remove colloquial hype like "१००% साग" or "100% certain"
    .replace(/\b100%\s*/g, '')
    .replace(/१००%\s*/g, '')
    // Replace sloppy "A + B + C = Species" shorthand with structured punctuation
    .replace(/\s+\+\s+/g, ' · ')
    .replace(/\s+=\s+/g, ' — ')
    // Normalize numeric ranges "2-5" -> "2–5"
    .replace(/(\d)\s*-\s*(\d)/g, '$1–$2')
    // Normalize large cm spans embedded inside prose (e.g., "1500–3000 cm" -> "15–30 m")
    .replace(/\b(\d{3,4})\s*–\s*(\d{3,4})\s*cm\b/gi, (_, a, b) => {
      const n1 = parseFloat(a);
      const n2 = parseFloat(b);
      if (n2 >= 200) {
        return `${formatNumberTrim(n1 / 100)}–${formatNumberTrim(n2 / 100)} m`;
      }
      return `${a}–${b} cm`;
    })
    // Clean redundant whitespace & double punctuation
    .replace(/\.{2,}/g, '.')
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Replace hard academic English/Devanagari botanical jargon with everyday village language
  s = simplifyEnglishBotanicalJargon(s);
  if (/[\u0900-\u097F]/.test(s)) {
    s = simplifyDevanagariBotanicalJargon(s, 'mr');
  }

  return s;
}
