import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { coreGrassSpecies } from '../src/data/grasses.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'server-data');
const outPath = path.join(outDir, 'species-catalog.json');

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(coreGrassSpecies), 'utf8');
console.log(`Generated ${outPath} with ${coreGrassSpecies.length} species.`);
