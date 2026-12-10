/**
 * Unified Narration Text Sanitization & TTS Pre-Processing Pipeline
 *
 * Cleans raw UI / botanical / AI text into warm, flowing wildlife-documentary speech
 * across Marathi (mr), Hindi (hi), and English (en):
 *  - Strips raw Markdown symbols (`**`, `##`, `*`, `-`, backticks, links), brackets,
 *    emojis, and bullet characters so TTS never reads punctuation or stumbles.
 *  - Converts abbreviated botanical units, measurements, and symbols into full spoken
 *    words matching the active language (`cm` -> `centimeters` / `सेंटीमीटर`, `&` -> `and` / `आणि` / `और`).
 *  - Formats Latin binomial scientific names gracefully with subtle comma pauses so TTS
 *    pronounces them smoothly without rushing or spelling them out.
 *  - Deduplicates consecutive identical words, repeated multi-word clauses/phrases, and
 *    accidental species title doubling before audio synthesis or TTS playback.
 */

import { Language } from '../types';

export interface NarrationFormatOptions {
  /**
   * Set to `true` when formatting an isolated scientific name button ("Madhuca longifolia").
   */
  isBotanicalName?: boolean;
  /**
   * Apply phonetic Latin genus respellings (e.g. `Dichanthium` -> `Dy-kan-thee-um`).
   * Keep `true` for offline device/WebView TTS, and `false` for Kore AI voice which
   * pronounces Latin binomials natively.
   */
  applyOfflinePhonetics?: boolean;
  /**
   * Insert a subtle breath comma between Latin Genus and species epithet for TTS pacing (default: true).
   * Pass `false` when formatting visible UI text so display scripts stay clean while TTS inserts pauses downstream.
   */
  insertBinomialPause?: boolean;
  /**
   * Strip conversational greetings/filler before speaking (handled cleanly by callers).
   */
  stripGreeting?: boolean;
  /**
   * Optional species title to prevent accidental immediate title echo
   * (e.g., "Mahua. Mahua is a..." -> "Mahua is a...").
   */
  speciesTitle?: string;
}

/**
 * Offline phonetic pronunciation map for Pench botanical Latin names that
 * offline TTS engines commonly mispronounce (silent letters / Greek-Latin clusters).
 * Applied strictly to offline speech buffers — displayed scientific spelling is never modified.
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

/**
 * Common capitalized English sentence starters that must NOT be mistaken for Latin genera
 * when detecting embedded binomials inside English sentences.
 */
const NON_GENUS_ENGLISH_WORDS = new Set([
  'The', 'This', 'That', 'These', 'Those', 'There', 'Their', 'They', 'When', 'Where', 'While',
  'Which', 'With', 'Within', 'Without', 'Across', 'After', 'Along', 'Also', 'Among', 'Around',
  'Because', 'Before', 'Beneath', 'Between', 'During', 'Early', 'Even', 'Every', 'Finally',
  'First', 'For', 'Forest', 'Fresh', 'From', 'Gently', 'Grazing', 'Green', 'Habitat', 'Here',
  'High', 'However', 'Important', 'Indian', 'India', 'Instead', 'Into', 'Its', 'Key', 'Large',
  'Late', 'Leaf', 'Leaves', 'Listen', 'Local', 'Locally', 'Long', 'Look', 'Low', 'Maharashtra',
  'Many', 'Mature', 'Meadow', 'Medicinal', 'Monsoon', 'More', 'Most', 'Native', 'Natural',
  'Near', 'Note', 'Often', 'Once', 'Only', 'Open', 'Other', 'Over', 'Pench', 'People', 'Plant',
  'Plants', 'Quietly', 'Rain', 'Rangers', 'Rare', 'Rich', 'Root', 'Roots', 'Safe', 'Safety',
  'Satpura', 'Season', 'Seasonally', 'Seed', 'Seeds', 'Short', 'Small', 'Smooth', 'Soft', 'Soil',
  'Some', 'Species', 'Summer', 'Sweet', 'Tall', 'Tender', 'Thick', 'Thin', 'Through', 'Tiger',
  'Together', 'Traditionally', 'Tree', 'Trees', 'Under', 'Unlike', 'Useful', 'Very', 'Vidarbha',
  'Village', 'Warm', 'Warning', 'Water', 'Weed', 'Weeds', 'Wild', 'Wildlife', 'Winter', 'Woody',
  'Yellow', 'Young', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December', 'Nagpur', 'Seoni', 'Tadoba', 'Melghat',
  'Konkan', 'Marathwada', 'Khandesh', 'Central', 'Western', 'Eastern', 'Northern', 'Southern',
  'Avoid', 'Beware', 'Caution', 'Check', 'Crush', 'Do', 'Dry', 'Eat', 'Field', 'Flowers',
  'Foliage', 'Forage', 'Fruits', 'Grass', 'Grasses', 'Grows', 'Herbs', 'In', 'It', 'Keep',
  'Known', 'Legumes', 'Moist', 'Never', 'Notice', 'Observe', 'Parts', 'Pods', 'Pollinators',
  'Remove', 'Removing', 'Rough', 'See', 'Shrubs', 'Smell', 'Stems', 'Touch', 'Watch', 'What',
  'Why', 'You', 'Your', 'Chital', 'Sambar', 'Gaur', 'Nilgai', 'Langur', 'Blackbuck', 'Peafowl',
  'Correct', 'Hello', 'Welcome', 'Mahua', 'Teak', 'Bamboo', 'Neem', 'Peepal', 'Banyan', 'Palas',
  'Bel', 'Ber', 'Jamun', 'Amla', 'Arjun', 'Behera', 'Harra', 'Tendu', 'Saja', 'Salai', 'Dhaora',
  'Kusum', 'Kullu', 'Semal', 'Karanj', 'Apta', 'Khair', 'Babul', 'Marvel', 'Pavana', 'Kusali',
  'Rosha', 'Stylo', 'Kans', 'Munj', 'Doob', 'Kalmegh', 'Ashwagandha', 'Shatavari', 'Giloy', 'Tulsi'
]);

const NON_EPITHET_ENGLISH_WORDS = new Set([
  'is', 'are', 'was', 'were', 'has', 'have', 'had', 'can', 'may', 'will', 'must', 'does', 'did',
  'for', 'from', 'with', 'into', 'onto', 'over', 'under', 'near', 'and', 'but', 'not', 'also',
  'often', 'usually', 'mostly', 'commonly', 'typically', 'grows', 'thrives', 'forms', 'gives',
  'bears', 'holds', 'helps', 'makes', 'takes', 'stays', 'turns', 'keeps', 'lives', 'feeds',
  'loves', 'needs', 'comes', 'goes', 'runs', 'sets', 'gets', 'uses', 'shows', 'looks', 'feels',
  'smells', 'tastes', 'sounds', 'forest', 'forests', 'grass', 'grasses', 'tree', 'trees', 'plant',
  'plants', 'shrub', 'shrubs', 'herb', 'herbs', 'weed', 'weeds', 'vine', 'vines', 'climber',
  'leaf', 'leaves', 'stem', 'stems', 'root', 'roots', 'bark', 'wood', 'seed', 'seeds', 'fruit',
  'fruits', 'pod', 'pods', 'flower', 'flowers', 'soil', 'soils', 'water', 'rain', 'sun', 'shade',
  'deer', 'birds', 'bees', 'wildlife', 'cattle', 'grazing', 'fodder', 'forage', 'medicine',
  'reserve', 'park', 'tiger', 'meadow', 'meadows', 'hills', 'slopes', 'plains', 'banks', 'edges',
  'species', 'variety', 'subspecies', 'family', 'native', 'wild', 'local', 'indian', 'central',
  'dry', 'moist', 'wet', 'green', 'yellow', 'white', 'red', 'brown', 'black', 'purple', 'pink',
  'tall', 'short', 'long', 'small', 'large', 'broad', 'narrow', 'rough', 'smooth', 'soft', 'hard',
  'sweet', 'bitter', 'sour', 'spicy', 'strong', 'light', 'dark', 'dense', 'open', 'deep', 'fine',
  'summer', 'winter', 'monsoon', 'autumn', 'spring', 'season', 'months', 'years', 'days',
  'meters', 'centimeters', 'millimeters', 'kilometers', 'percent', 'kilograms', 'grams',
  'during', 'between', 'across', 'along', 'around', 'through', 'before', 'after', 'about', 'above',
  'below', 'within', 'without', 'against', 'toward', 'towards', 'through', 'because', 'while',
  'where', 'when', 'that', 'which', 'whose', 'this', 'these', 'those', 'their', 'there', 'here',
  'both', 'each', 'every', 'other', 'another', 'such', 'very', 'more', 'most', 'less', 'much',
  'many', 'some', 'well', 'best', 'good', 'high', 'low', 'rich', 'poor', 'full', 'pure', 'real',
  'safe', 'toxic', 'bitter', 'sharp', 'tiny', 'thick', 'thin', 'wide', 'flat', 'round', 'pointed',
  'people', 'villagers', 'rangers', 'guards', 'animals', 'mammals', 'insects', 'reptiles'
]);

export function applyBotanicalPronunciationOverrides(text: string): string {
  let out = String(text || '');
  if (!out || !/[A-Z]/.test(out)) return out;
  for (const [rx, replacement] of BOTANICAL_PRONUNCIATION_OVERRIDES) {
    out = out.replace(rx, replacement);
  }
  return out;
}

/**
 * Formats an isolated Latin botanical / scientific name for poised, unhurried,
 * crystal-clear pronunciation (e.g. "Madhuca longifolia (J.Konig) J.F.Macbr." -> "Madhuca, longifolia.").
 */
export function formatBotanicalNameForNarration(
  scientificName: string,
  applyOfflinePhonetics = true
): string {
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

  clean = clean.replace(/[*_`~[\]{}<>]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return String(scientificName || '').trim();

  if (applyOfflinePhonetics) {
    clean = applyBotanicalPronunciationOverrides(clean);
  }

  // Add a subtle, poised breath comma between Genus and species epithet
  const words = clean.split(' ').filter(Boolean);
  if (words.length >= 2 && !words[0].endsWith(',')) {
    const genus = words[0];
    const rest = words.slice(1).join(' ');
    return `${genus}, ${rest}.`;
  }

  return clean.endsWith('.') ? clean : `${clean}.`;
}

/**
 * Smoothly wraps embedded Latin binomial names inside flowing prose with subtle comma
 * pauses (e.g. `Madhuca longifolia` -> `Madhuca, longifolia`) so TTS articulates them
 * gracefully instead of rushing or spelling them out.
 */
function formatEmbeddedBinomialsForSpeech(
  text: string,
  applyOfflinePhonetics: boolean
): string {
  let out = text;

  // Match Latin binomials: Capitalized Genus (4+ letters) + lowercase Latin epithet (4+ letters)
  // with optional infraspecific rank (var. / subsp. / ssp.).
  out = out.replace(
    /\b([A-Z][a-z]{3,})\s+([a-z][a-z-]{3,})(?:\s+(var\.|subsp\.|ssp\.)\s+([a-z][a-z-]{2,}))?\b/g,
    (full, genus: string, epithet: string, rank?: string, infra?: string) => {
      if (NON_GENUS_ENGLISH_WORDS.has(genus) || NON_EPITHET_ENGLISH_WORDS.has(epithet)) {
        return full;
      }
      const spokenGenus = applyOfflinePhonetics
        ? applyBotanicalPronunciationOverrides(genus)
        : genus;
      if (rank && infra) {
        const spokenRank = /var/i.test(rank) ? 'variety' : 'subspecies';
        return `${spokenGenus}, ${epithet}, ${spokenRank} ${infra}`;
      }
      return `${spokenGenus}, ${epithet}`;
    }
  );

  if (applyOfflinePhonetics) {
    out = applyBotanicalPronunciationOverrides(out);
  }

  return out;
}

/**
 * Normalizes a token for duplicate comparison without stripping Devanagari vowel signs.
 */
function normalizeTokenForCompare(token: string): string {
  return token
    .toLowerCase()
    .replace(/^[.,!?।:;'"\-–—()[\]{}]+|[.,!?।:;'"\-–—()[\]{}]+$/g, '');
}

/**
 * Deduplicates consecutive identical words AND consecutive repeated multi-word clauses
 * (2 to 6 words) so accidental doubling ("the the", "in the forest in the forest",
 * or repeated species titles) is cleanly removed before sending to TTS.
 */
export function deduplicateNarrationBuffer(raw: string): string {
  let text = String(raw || '')
    // Fix common Hindi / Marathi auxiliary verb doubling
    .replace(/होता है\s+हैं/g, 'होता है')
    .replace(/होती है\s+हैं/g, 'होती है')
    .replace(/होते हैं\s+हैं/g, 'होते हैं')
    .replace(/जाता है\s+हैं/g, 'जाता है')
    .replace(/जाती है\s+हैं/g, 'जाती है')
    .replace(/आहे\s+आहे/g, 'आहे')
    .replace(/आहेत\s+आहेत/g, 'आहेत')
    .replace(/असते\s+असते/g, 'असते')
    .replace(/असतात\s+असतात/g, 'असतात')
    .replace(/बोंड\s+शेंग/g, 'बोंड')
    .replace(/खडबडीत कागदासारखे खडबडीत/g, 'पॉलिश पेपरसारखे खडबडीत')
    .trim();

  if (!text) return '';

  // Step 1: Collapse consecutive identical single words (preserving trailing sentence punctuation)
  const rawTokens = text.split(/\s+/).filter(Boolean);
  const singleDeduped: string[] = [];
  for (const tok of rawTokens) {
    const prev = singleDeduped[singleDeduped.length - 1];
    const normTok = normalizeTokenForCompare(tok);
    const normPrev = prev ? normalizeTokenForCompare(prev) : '';
    if (
      prev &&
      normTok &&
      normTok === normPrev &&
      !/[.!?।]$/.test(prev)
    ) {
      if (/[.,!?।:;]$/.test(tok) && !/[.,!?।:;]$/.test(prev)) {
        singleDeduped[singleDeduped.length - 1] = tok;
      }
      continue;
    }
    singleDeduped.push(tok);
  }

  // Step 2: Collapse consecutive identical 2..6 word phrases/clauses
  let tokens = singleDeduped;
  for (let n = 6; n >= 2; n--) {
    if (tokens.length < n * 2) continue;
    const nextTokens: string[] = [];
    let i = 0;
    while (i < tokens.length) {
      if (i + n * 2 <= tokens.length) {
        let same = true;
        for (let k = 0; k < n; k++) {
          const a = normalizeTokenForCompare(tokens[i + k]);
          const b = normalizeTokenForCompare(tokens[i + n + k]);
          if (!a || a !== b) {
            same = false;
            break;
          }
        }
        if (same) {
          // Keep the second copy if it holds ending punctuation, otherwise keep the first
          const firstEnd = tokens[i + n - 1];
          const secondEnd = tokens[i + n * 2 - 1];
          const keepSecond = /[.!?।]$/.test(secondEnd) && !/[.!?।]$/.test(firstEnd);
          const sliceStart = keepSecond ? i + n : i;
          for (let k = 0; k < n; k++) {
            nextTokens.push(tokens[sliceStart + k]);
          }
          i += n * 2;
          continue;
        }
      }
      nextTokens.push(tokens[i]);
      i += 1;
    }
    tokens = nextTokens;
  }

  // Step 3: Deduplicate consecutive identical sentences (case/punctuation-insensitive)
  const joined = tokens.join(' ');
  const sentences = joined
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const uniqueSentences: string[] = [];
  let prevSentenceNorm = '';
  for (const sent of sentences) {
    const norm = sent
      .toLowerCase()
      .replace(/[^a-z\u0900-\u097f0-9]+/g, ' ')
      .trim();
    if (!norm) continue;
    if (norm === prevSentenceNorm) continue;
    // Also remove an isolated 1–3 word title stub if the very next sentence starts with that exact title
    uniqueSentences.push(sent);
    prevSentenceNorm = norm;
  }

  // Step 4: Remove leading echoed title fragment like "Mahua. Mahua is a..." -> "Mahua is a..."
  if (uniqueSentences.length >= 2) {
    const firstNorm = uniqueSentences[0]
      .toLowerCase()
      .replace(/[^a-z\u0900-\u097f0-9]+/g, ' ')
      .trim();
    const secondNorm = uniqueSentences[1]
      .toLowerCase()
      .replace(/[^a-z\u0900-\u097f0-9]+/g, ' ')
      .trim();
    const firstWordCount = firstNorm.split(' ').filter(Boolean).length;
    if (
      firstNorm &&
      firstWordCount <= 4 &&
      (secondNorm === firstNorm || secondNorm.startsWith(`${firstNorm} `))
    ) {
      uniqueSentences.shift();
    }
  }

  return uniqueSentences.join(' ').trim();
}

/**
 * Strips raw Markdown syntax, emojis, decorative bullets, links, and stray brackets
 * while preserving natural sentence breaks and paragraph boundaries.
 */
function stripMarkdownAndNoise(raw: string): string {
  return String(raw || '')
    .replace(/\u00A0/g, ' ')
    // Remove emojis, pictographs, dingbats, variation selectors & zero-width joiners
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0E\uFE0F\u200D]/gu, '')
    // Markdown links & images: ![alt](url) -> alt, [label](url) -> label
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    // Raw URLs
    .replace(/https?:\/\/\S+/gi, ' ')
    // Markdown headings at line starts: ## Title -> Title
    .replace(/^\s*#{1,6}\s+/gm, '')
    // Markdown blockquotes
    .replace(/^\s*>\s+/gm, '')
    // Markdown / UI bullets and numbered list prefixes at line starts
    .replace(/^\s*(?:[-*+•▪►▸‣◦●○◆◇★☆✓✔→←–—]+|\d+[.)]|[०-९]+[.)])\s+/gm, '')
    // Inline markdown emphasis / code markers
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_~`#]+/g, ' ')
    // Strip square, curly, and angle brackets completely so TTS never speaks them
    .replace(/[\[\]{}<>]/g, ' ');
}

/**
 * Expands botanical units, ranges, ratios, abbreviations, and symbols into full
 * natural spoken words matching the active language (`mr`, `hi`, or `en`).
 */
function expandUnitsAndSymbolsForLanguage(text: string, lang: Language): string {
  let out = text;

  const toWord = lang === 'mr' ? 'ते' : lang === 'hi' ? 'से' : 'to';
  const andWord = lang === 'mr' ? 'आणि' : lang === 'hi' ? 'और' : 'and';
  const orWord = lang === 'mr' ? 'किंवा' : lang === 'hi' ? 'या' : 'or';
  const byWord = lang === 'mr' ? 'गुणिले' : lang === 'hi' ? 'गुणा' : 'by';
  const aboutWord = lang === 'mr' ? 'सुमारे' : lang === 'hi' ? 'लगभग' : 'about';
  const perHaWord =
    lang === 'mr'
      ? 'किलोग्रॅम प्रति हेक्टर'
      : lang === 'hi'
      ? 'किलोग्राम प्रति हेक्टेयर'
      : 'kilograms per hectare';
  const cmWord = lang === 'mr' ? 'सेंटीमीटर' : lang === 'hi' ? 'सेंटीमीटर' : 'centimeters';
  const mmWord = lang === 'mr' ? 'मिलीमीटर' : lang === 'hi' ? 'मिलीमीटर' : 'millimeters';
  const kmWord = lang === 'mr' ? 'किलोमीटर' : lang === 'hi' ? 'किलोमीटर' : 'kilometers';
  const mWord = lang === 'mr' ? 'मीटर' : lang === 'hi' ? 'मीटर' : 'meters';
  const ftWord = lang === 'mr' ? 'फूट' : lang === 'hi' ? 'फीट' : 'feet';
  const inWord = lang === 'mr' ? 'इंच' : lang === 'hi' ? 'इंच' : 'inches';
  const kgWord = lang === 'mr' ? 'किलोग्रॅम' : lang === 'hi' ? 'किलोग्राम' : 'kilograms';
  const gmWord = lang === 'mr' ? 'ग्रॅम' : lang === 'hi' ? 'ग्राम' : 'grams';
  const mlWord = lang === 'mr' ? 'मिलीलिटर' : lang === 'hi' ? 'मिलीलीटर' : 'milliliters';
  const haWord = lang === 'mr' ? 'हेक्टर' : lang === 'hi' ? 'हेक्टेयर' : 'hectares';
  const pctWord = lang === 'mr' ? 'टक्के' : lang === 'hi' ? 'प्रतिशत' : 'percent';
  const degCWord =
    lang === 'mr'
      ? 'अंश सेल्सिअस'
      : lang === 'hi'
      ? 'डिग्री सेल्सियस'
      : 'degrees Celsius';
  const degFWord =
    lang === 'mr'
      ? 'अंश फॅरेनहाइट'
      : lang === 'hi'
      ? 'डिग्री फ़ारेनहाइट'
      : 'degrees Fahrenheit';

  const NUM = '(\\d+(?:\\.\\d+)?|[०-९]+(?:\\.[०-९]+)?)';

  // 1. Ranges with units first (e.g., "10-25 cm", "1.5–3 m", "60-120 kg/ha")
  out = out
    .replace(new RegExp(`${NUM}\\s*[–—-]\\s*${NUM}\\s*kg\\s*\\/\\s*ha\\b`, 'gi'), `$1 ${toWord} $2 ${perHaWord}`)
    .replace(new RegExp(`${NUM}\\s*[–—-]\\s*${NUM}\\s*(?:cm|सेमी\\.?|सेंमी\\.?)\\b`, 'gi'), `$1 ${toWord} $2 ${cmWord}`)
    .replace(new RegExp(`${NUM}\\s*[–—-]\\s*${NUM}\\s*(?:mm|मिमी\\.?)\\b`, 'gi'), `$1 ${toWord} $2 ${mmWord}`)
    .replace(new RegExp(`${NUM}\\s*[–—-]\\s*${NUM}\\s*(?:km|किमी\\.?)\\b`, 'gi'), `$1 ${toWord} $2 ${kmWord}`)
    .replace(new RegExp(`${NUM}\\s*[–—-]\\s*${NUM}\\s*(?:ft|फीट)\\b`, 'gi'), `$1 ${toWord} $2 ${ftWord}`)
    .replace(new RegExp(`${NUM}\\s*[–—-]\\s*${NUM}\\s*(?:kg|किलो)\\b`, 'gi'), `$1 ${toWord} $2 ${kgWord}`)
    .replace(new RegExp(`${NUM}\\s*[–—-]\\s*${NUM}\\s*(?:gm|gms|g)\\b`, 'gi'), `$1 ${toWord} $2 ${gmWord}`)
    .replace(new RegExp(`${NUM}\\s*[–—-]\\s*${NUM}\\s*ml\\b`, 'gi'), `$1 ${toWord} $2 ${mlWord}`)
    .replace(new RegExp(`${NUM}\\s*[–—-]\\s*${NUM}\\s*(?:m|मी\\.)(?![a-zA-Z])`, 'gi'), `$1 ${toWord} $2 ${mWord}`)
    .replace(new RegExp(`${NUM}\\s*[–—-]\\s*${NUM}\\s*%`, 'g'), `$1 ${toWord} $2 ${pctWord}`)
    .replace(new RegExp(`${NUM}\\s*[–—-]\\s*${NUM}\\s*°\\s*C\\b`, 'gi'), `$1 ${toWord} $2 ${degCWord}`);

  // 2. Dimensions with × or x (e.g., "1.5 x 1.0 m")
  out = out.replace(new RegExp(`${NUM}\\s*[×xX]\\s*${NUM}`, 'g'), `$1 ${byWord} $2`);

  // 3. Single numeric values with units (singular-aware in English)
  const enUnit = (numStr: string, singular: string, plural: string) =>
    lang === 'en' && (numStr === '1' || numStr === '1.0') ? `${numStr} ${singular}` : `${numStr} ${plural}`;

  out = out
    .replace(new RegExp(`${NUM}\\s*kg\\s*\\/\\s*ha\\b`, 'gi'), `$1 ${perHaWord}`)
    .replace(new RegExp(`${NUM}\\s*°\\s*C\\b`, 'gi'), `$1 ${degCWord}`)
    .replace(new RegExp(`${NUM}\\s*°\\s*F\\b`, 'gi'), `$1 ${degFWord}`)
    .replace(new RegExp(`${NUM}\\s*(?:cm|सेमी\\.?|सेंमी\\.?)\\b`, 'gi'), (_, n) =>
      lang === 'en' ? enUnit(n, 'centimeter', cmWord) : `${n} ${cmWord}`
    )
    .replace(new RegExp(`${NUM}\\s*(?:mm|मिमी\\.?)\\b`, 'gi'), (_, n) =>
      lang === 'en' ? enUnit(n, 'millimeter', mmWord) : `${n} ${mmWord}`
    )
    .replace(new RegExp(`${NUM}\\s*(?:km|किमी\\.?)\\b`, 'gi'), (_, n) =>
      lang === 'en' ? enUnit(n, 'kilometer', kmWord) : `${n} ${kmWord}`
    )
    .replace(new RegExp(`${NUM}\\s*kg\\b`, 'gi'), (_, n) =>
      lang === 'en' ? enUnit(n, 'kilogram', kgWord) : `${n} ${kgWord}`
    )
    .replace(new RegExp(`${NUM}\\s*(?:gms?|g)\\b`, 'gi'), (_, n) =>
      lang === 'en' ? enUnit(n, 'gram', gmWord) : `${n} ${gmWord}`
    )
    .replace(new RegExp(`${NUM}\\s*ml\\b`, 'gi'), (_, n) =>
      lang === 'en' ? enUnit(n, 'milliliter', mlWord) : `${n} ${mlWord}`
    )
    .replace(new RegExp(`${NUM}\\s*ha\\b`, 'gi'), (_, n) =>
      lang === 'en' ? enUnit(n, 'hectare', haWord) : `${n} ${haWord}`
    )
    .replace(new RegExp(`${NUM}\\s*ft\\b`, 'gi'), (_, n) =>
      lang === 'en' ? enUnit(n, 'foot', ftWord) : `${n} ${ftWord}`
    )
    .replace(new RegExp(`${NUM}\\s*in\\.(?![a-zA-Z])`, 'gi'), (_, n) =>
      lang === 'en' ? enUnit(n, 'inch', inWord) : `${n} ${inWord}`
    )
    .replace(new RegExp(`${NUM}\\s*(?:m|मी\\.)(?![a-zA-Z])`, 'gi'), (_, n) =>
      lang === 'en' ? enUnit(n, 'meter', mWord) : `${n} ${mWord}`
    )
    .replace(new RegExp(`${NUM}\\s*%`, 'g'), `$1 ${pctWord}`)
    .replace(new RegExp(`${NUM}\\s*(?:yrs?|years?)\\b`, 'gi'), (_, n) =>
      lang === 'mr' ? `${n} वर्षे` : lang === 'hi' ? `${n} वर्ष` : enUnit(n, 'year', 'years')
    )
    .replace(new RegExp(`${NUM}\\s*(?:hrs?|hours?)\\b`, 'gi'), (_, n) =>
      lang === 'mr' ? `${n} तास` : lang === 'hi' ? `${n} घंटे` : enUnit(n, 'hour', 'hours')
    );

  // 4. Standalone unit abbreviations & botanical shorthand
  out = out
    .replace(/\bkg\/ha\b/gi, perHaWord)
    .replace(/\bcm\b/gi, cmWord)
    .replace(/\bmm\b/gi, mmWord)
    .replace(/\bkm\b/gi, kmWord)
    .replace(/सेमी\.?/g, cmWord)
    .replace(/सेंमी\.?/g, cmWord)
    .replace(/मिमी\.?/g, mmWord)
    .replace(/किमी\.?/g, kmWord)
    .replace(/\bapprox\.?(?=\s|,|$)/gi, aboutWord)
    .replace(/\be\.g\.,?\s*/gi, lang === 'mr' ? 'उदाहरणार्थ, ' : lang === 'hi' ? 'उदाहरण के लिए, ' : 'for example, ')
    .replace(/\bi\.e\.,?\s*/gi, lang === 'mr' ? 'म्हणजेच, ' : lang === 'hi' ? 'अर्थात, ' : 'that is, ')
    .replace(/\betc\.?(?=\s|,|$)/gi, lang === 'mr' ? 'इत्यादी' : lang === 'hi' ? 'आदि' : 'and so on')
    .replace(/\bvs\.?(?=\s|,|$)/gi, lang === 'mr' ? 'विरुद्ध' : lang === 'hi' ? 'बनाम' : 'versus')
    .replace(/\bspp\.(?=\s|,|$)/gi, lang === 'mr' ? 'प्रजाती' : lang === 'hi' ? 'प्रजातियाँ' : 'species')
    .replace(/\bsp\.(?=\s|,|$)/gi, lang === 'mr' ? 'प्रजाती' : lang === 'hi' ? 'प्रजाति' : 'species')
    .replace(/\bvar\.\s*/gi, lang === 'en' ? 'variety ' : 'प्रकार ')
    .replace(/\b(?:subsp|ssp)\.\s*/gi, lang === 'en' ? 'subspecies ' : 'उपप्रजाती ');

  // 5. Numeric and month ranges without units ("10-25", "October–December")
  out = out
    .replace(new RegExp(`${NUM}\\s*[–—-]\\s*${NUM}`, 'g'), `$1 ${toWord} $2`)
    .replace(
      /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s*[–—-]\s*(January|February|March|April|May|June|July|August|September|October|November|December)\b/gi,
      `$1 ${toWord} $2`
    );

  // 6. Symbols -> natural spoken words
  out = out
    .replace(/\s*&\s*/g, ` ${andWord} `)
    .replace(/\s*\+\s*/g, ` ${andWord} `)
    .replace(/[≈~]\s*/g, `${aboutWord} `)
    .replace(/≤\s*/g, lang === 'mr' ? 'जास्तीत जास्त ' : lang === 'hi' ? 'अधिकतम ' : 'up to ')
    .replace(/≥\s*/g, lang === 'mr' ? 'किमान ' : lang === 'hi' ? 'कम से कम ' : 'at least ')
    .replace(/\s*=\s*/g, lang === 'mr' ? ', म्हणजेच ' : lang === 'hi' ? ', यानी ' : ', equal to ')
    .replace(/([^\s,;:.!?।/]+)\s*\/\s*([^\s,;:.!?।/]+)/g, `$1 ${orWord} $2`)
    .replace(/\s*\/\s*/g, ', ');

  return out;
}

/**
 * Formats a single paragraph for smooth, natural, documentary-grade TTS delivery.
 */
function formatSingleParagraphForNarration(
  rawPara: string,
  lang: Language,
  applyOfflinePhonetics: boolean,
  insertBinomialPause: boolean,
  speciesTitle?: string
): string {
  let text = stripMarkdownAndNoise(rawPara)
    .replace(/[\r\n]+/g, ' ')
    .trim();

  if (!text) return '';

  // Remove dangling empty parentheses and smooth informative parentheticals into comma pauses
  text = text
    .replace(/\(\s*\)/g, ' ')
    .replace(/\(\s*/g, ', ')
    .replace(/\s*\)/g, ', ');

  // Expand units, ranges, and symbols per language
  text = expandUnitsAndSymbolsForLanguage(text, lang);

  // Convert visual separators & inline punctuation into calm spoken pauses
  text = text
    .replace(/\s*[•▪►▸‣◦★☆✓✔→←·|]\s*/g, ', ')
    .replace(/\s+[—–-]\s+/g, ', ')
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\s*;\s*/g, ', ')
    .replace(/:\s+/g, ', ')
    .replace(/["'“”‘’]/g, '')
    .replace(/,\s*,+/g, ', ')
    .replace(/\.{2,}/g, '.')
    .replace(/।{2,}/g, '।')
    .replace(/,\s*([.!?।])/g, '$1')
    .replace(/([.!?।])\s*[.,;:]+/g, '$1')
    .replace(/\s+([.,!?।])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Format embedded Latin scientific binomials smoothly with subtle comma pauses when preparing TTS buffers
  if (insertBinomialPause) {
    text = formatEmbeddedBinomialsForSpeech(text, applyOfflinePhonetics);
  } else if (applyOfflinePhonetics) {
    text = applyBotanicalPronunciationOverrides(text);
  }

  // Hindi Poorna Viram normalization so hi-IN TTS applies natural falling intonation
  if (lang === 'hi') {
    text = text.replace(/([\u0900-\u097F])\.(?=\s|$)/g, '$1।');
  }

  // Remove stray leading/trailing punctuation
  text = text
    .replace(/^[,;:\-–—\s]+/, '')
    .replace(/[,;:\-–—\s]+$/, '')
    .replace(/,\s*,+/g, ', ')
    .replace(/,\s*([.!?।])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Deduplicate repeated words, clauses, and echoed species titles
  text = deduplicateNarrationBuffer(text);

  // Prevent accidental repeated opening species title if provided
  if (speciesTitle && text) {
    const cleanTitle = speciesTitle.trim();
    if (cleanTitle.length >= 2) {
      const escaped = cleanTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const dupTitleRe = new RegExp(`^(${escaped})[.,।:\\s]+\\1\\b`, 'i');
      text = text.replace(dupTitleRe, '$1');
    }
  }

  // Ensure graceful final cadence punctuation
  if (text && !/[.!?।]$/.test(text)) {
    text += lang === 'hi' ? '।' : '.';
  }

  return text;
}

/**
 * Primary TTS Pre-Processing Pipeline:
 * Sanitizes raw UI/botanical/AI text into clean, deduplicated, naturally paced paragraphs
 * ready for either locked Kore AI audio synthesis or offline device/WebView TTS.
 */
export function formatTextForNarration(
  rawText: string,
  language: Language,
  options?: NarrationFormatOptions
): string {
  const applyOfflinePhonetics = options?.applyOfflinePhonetics ?? true;
  const insertBinomialPause = options?.insertBinomialPause ?? true;

  if (options?.isBotanicalName) {
    return formatBotanicalNameForNarration(rawText, applyOfflinePhonetics);
  }

  const raw = String(rawText || '').trim();
  if (!raw) return '';

  // Preserve intentional paragraph breaks (blank lines) so narration breathes between topics
  const rawParagraphs = raw
    .split(/\r?\n\s*\r?\n+/)
    .map((p) =>
      formatSingleParagraphForNarration(
        p,
        language,
        applyOfflinePhonetics,
        insertBinomialPause,
        options?.speciesTitle
      )
    )
    .filter(Boolean);

  if (rawParagraphs.length === 0) return '';

  // Deduplicate consecutive identical paragraphs across the whole narration buffer
  const uniqueParagraphs: string[] = [];
  let prevNorm = '';
  for (const para of rawParagraphs) {
    const norm = para
      .toLowerCase()
      .replace(/[^a-z\u0900-\u097f0-9]+/g, ' ')
      .trim();
    if (!norm || norm === prevNorm) continue;
    uniqueParagraphs.push(para);
    prevNorm = norm;
  }

  return uniqueParagraphs.join('\n\n');
}
