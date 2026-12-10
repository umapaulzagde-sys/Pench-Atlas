import MiniSearch from 'minisearch';
import type { SpeciesSearchDocument } from '../services/speciesSearchIndex';

const INDEX_FIELDS: Array<keyof Omit<SpeciesSearchDocument, 'id'>> = [
  'marathiName',
  'englishName',
  'scientificName',
  'localNames',
  'taxonomy',
  'plantType',
  'medicinalInfo',
  'habitatAndRegion',
  'fieldTraits'
];

function tokenizeSpeciesText(text: string): string[] {
  if (!text) return [];
  return text
    .normalize('NFC')
    .replace(/[\u200c\u200d]/g, '')
    .split(/[\s,.;:/()[\]{}"'?!|–—\-।•▪►★☆✓✔+&]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

function normalizeSearchTerm(term: string): string {
  return term
    .normalize('NFC')
    .replace(/[\u200c\u200d]/g, '')
    .toLowerCase()
    .trim();
}

export interface SearchWorkerBuildRequest {
  type: 'build';
  signature: string;
  docs: SpeciesSearchDocument[];
}

export interface SearchWorkerBuildResponse {
  type: 'built';
  signature: string;
  indexJson: string;
}

self.onmessage = (event: MessageEvent<SearchWorkerBuildRequest>) => {
  const payload = event.data;
  if (!payload || payload.type !== 'build') return;

  try {
    const index = new MiniSearch<SpeciesSearchDocument>({
      idField: 'id',
      fields: INDEX_FIELDS as string[],
      storeFields: [],
      tokenize: tokenizeSpeciesText,
      processTerm: (term: string) => {
        const clean = normalizeSearchTerm(term);
        return clean.length >= 1 ? clean : null;
      }
    });

    index.addAll(payload.docs || []);
    const indexJson = JSON.stringify(index.toJSON());

    const response: SearchWorkerBuildResponse = {
      type: 'built',
      signature: payload.signature,
      indexJson
    };
    self.postMessage(response);
  } catch {
    // Main thread keeps pre-normalized search active if worker build fails
  }
};
