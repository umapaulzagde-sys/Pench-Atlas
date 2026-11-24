/**
 * Converts long botanical, medicinal, ecological, and field-guide paragraphs
 * (English, Marathi, Hindi) into short, easy-to-scan bullet points.
 */

import { normalizeBotanicalText } from './botanicalFormatter';

const ABBREVIATION_PLACEHOLDER = '__ABBR_DOT__';
const DECIMAL_PLACEHOLDER = '__DEC_DOT__';

const PROTECTED_ABBREVIATIONS =
  /\b(e\.g|i\.e|etc|sp|spp|var|subsp|ssp|cm|mm|m|km|kg|gm|g|ml|vs|approx|ca|Dr|Mr|Mrs|No|Fig|Mt|St|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\./gi;

const cleanFragment = (raw: string): string => {
  let s = raw
    .replace(/^[\s•▪▸▹►‣◦·\-–—*→✓✔✅]+/, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Trim dangling trailing separators
  s = s.replace(/[\s,;:|/–—-]+$/, '').trim();

  // Capitalize leading ASCII lowercase letter (after clause split like ", while ..." or ", and ...")
  if (s.length > 0 && /^[a-z]/.test(s)) {
    s = s.charAt(0).toUpperCase() + s.slice(1);
  }
  return s;
};

const splitLongClause = (chunk: string, maxLen = 115): string[] => {
  if (chunk.length <= maxLen) return [chunk];

  // Try splitting on clear clause separators (em/en dash, conjunctions in EN/MR/HI)
  const clauseRegex =
    /\s*(?:—|–|\s-\s|,\s+(?:and|while|with|which|whereas|making|helping|giving|turning|forming|especially|also|but)\s+|\s+(?:आणि|तसेच|परंतु|मात्र|व|एवं|तथा|और|लेकिन)\s+)\s*/i;

  const parts = chunk.split(clauseRegex).map(cleanFragment).filter(Boolean);
  if (parts.length <= 1) return [chunk];

  // Merge overly tiny fragments back with their neighbor so bullets stay meaningful
  const merged: string[] = [];
  for (const part of parts) {
    if (merged.length > 0 && (part.length < 22 || merged[merged.length - 1].length < 22)) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} — ${part}`;
    } else {
      merged.push(part);
    }
  }
  return merged;
};

export function splitToReadableBullets(text?: string | null): string[] {
  if (!text || !text.trim()) return [];

  // 1. Normalize botanical tone, punctuation & strip stray emojis before sentence splitting
  const normalized = normalizeBotanicalText(text);
  if (!normalized) return [];

  // Protect abbreviations and decimals before sentence splitting
  const safe = normalized
    .replace(/\r\n/g, '\n')
    .replace(PROTECTED_ABBREVIATIONS, (match) => match.replace(/\./g, ABBREVIATION_PLACEHOLDER))
    .replace(/(\d)\.(\d)/g, `$1${DECIMAL_PLACEHOLDER}$2`);

  // 2. Split on newlines, explicit bullets, semicolons, pipes, Devanagari danda (।/॥), or sentence boundaries
  const rawParts = safe
    .split(/(?:\n+|(?:\s*[;•▪▸▹►‣◦|]+\s*)|(?<=[.!?])\s+|(?<=[।॥])\s*|[।॥]+)/)
    .map((p) =>
      p
        .replace(new RegExp(ABBREVIATION_PLACEHOLDER, 'g'), '.')
        .replace(new RegExp(DECIMAL_PLACEHOLDER, 'g'), '.')
    )
    .map(cleanFragment)
    .filter((p) => p.length > 1);

  // 3. Further split any remaining very long sentences into crisp clauses
  const result: string[] = [];
  for (const part of rawParts) {
    const subParts = splitLongClause(part);
    for (const sp of subParts) {
      if (sp.length > 1) {
        result.push(sp);
      }
    }
  }

  return result;
}

/**
 * Returns a concise, cleanly truncated snippet suitable for preview cards
 * (Tough ID candidates, regional species cards, list items).
 */
export function getConciseSnippet(text?: string | null, maxChars = 92): string {
  const bullets = splitToReadableBullets(text);
  if (bullets.length === 0) return '';

  let summary = bullets[0];
  if (summary.length < 38 && bullets.length > 1) {
    const combined = `${summary} • ${bullets[1]}`;
    if (combined.length <= maxChars + 14) {
      summary = combined;
    }
  }

  if (summary.length <= maxChars) return summary;

  const sliced = summary.slice(0, maxChars);
  const lastSpace = sliced.lastIndexOf(' ');
  const cleanCut = lastSpace > maxChars * 0.55 ? sliced.slice(0, lastSpace) : sliced;
  return `${cleanCut.replace(/[\s,;:|–—-]+$/, '')}…`;
}
