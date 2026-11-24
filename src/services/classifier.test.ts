import { test } from 'node:test';
import assert from 'node:assert';
import { identifySpeciesOffline } from './offlineVisualClassifier.js';
import { coreGrassSpecies } from '../data/grasses.js';

test('identifySpeciesOffline returns top 3 matches with confidence scores and field checkpoints', () => {
  const dummyFeatures = {
    dominantHue: 'silvery_white' as const,
    inflorescenceLikelihood: {
      fluffy_plume: 0.65,
      panicle_open: 0.20,
      single_spike: 0.05,
      digitate_spikes: 0.03,
      bristly_spike: 0.04,
      raceme: 0.03
    },
    edgeDensity: 42,
    aspectRatio: 1.2,
    brightness: 180
  };

  const matches = identifySpeciesOffline(dummyFeatures, coreGrassSpecies);

  assert.strictEqual(matches.length, 3, 'Should return exactly 3 top candidates');
  assert.ok(matches[0].confidenceScore >= 70, 'Top match should have high confidence score');
  assert.ok(matches[0].species.id, 'Match must contain valid grass species');
  assert.ok(matches[0].diagnosticCheckpoints.length >= 2, 'Must have at least 2 verification checkpoints');
  assert.ok(matches[0].diagnosticCheckpoints[0].questionMr, 'Checkpoint must have Marathi question');
  assert.ok(matches[0].diagnosticCheckpoints[0].questionHi, 'Checkpoint must have Hindi question');
  assert.ok(matches[0].diagnosticCheckpoints[0].questionEn, 'Checkpoint must have English question');
});

test('identifySpeciesOffline accurately prioritizes bristly spikes for amber_yellow hue', () => {
  const dummyFeatures = {
    dominantHue: 'amber_yellow' as const,
    inflorescenceLikelihood: {
      fluffy_plume: 0.05,
      panicle_open: 0.10,
      single_spike: 0.10,
      digitate_spikes: 0.05,
      bristly_spike: 0.65,
      raceme: 0.05
    },
    edgeDensity: 28,
    aspectRatio: 0.8,
    brightness: 140
  };

  const matches = identifySpeciesOffline(dummyFeatures, coreGrassSpecies);
  assert.strictEqual(matches.length, 3);
  // Anjan (Cenchrus ciliaris) or similar bristly grass should be ranked high
  const hasBristly = matches.some(m => m.species.inflorescenceLook === 'bristly_spike');
  assert.ok(hasBristly, 'Should include bristly spike species in top matches');
});
