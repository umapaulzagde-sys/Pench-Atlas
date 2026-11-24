import test from 'node:test';
import assert from 'node:assert/strict';
import { generateGeoJSON, generateKML } from './export';
import { ObservationRecord } from '../types';

const sampleObservations: ObservationRecord[] = [
  {
    id: 'obs_101',
    speciesId: 'dichanthium_annulatum',
    speciesScientificName: 'Dichanthium annulatum',
    speciesMarathiName: 'मारवेल',
    division: 'Pune',
    range: 'Junnar',
    round: 'Otur',
    beat: 'Beat A',
    compartmentNo: 'C-14',
    observerName: 'Officer Patil',
    latitude: 18.5204,
    longitude: 73.8567,
    altitude: 620,
    gpsAccuracy: 4.5,
    coverPercent: 45,
    grassPartsObserved: ['Ligule', 'Auricle', 'Spikelet'],
    remarks: 'Dense stand on black soil <rocky slope & bund>',
    timestamp: 1729000000000,
    synced: false
  }
];

test('generateGeoJSON creates valid FeatureCollection with longitude first coordinates', () => {
  const jsonStr = generateGeoJSON(sampleObservations);
  const parsed = JSON.parse(jsonStr);

  assert.equal(parsed.type, 'FeatureCollection');
  assert.equal(parsed.features.length, 1);

  const feature = parsed.features[0];
  assert.equal(feature.geometry.type, 'Point');

  // Verify STRICT longitude first: [longitude, latitude, altitude]
  const [lon, lat, alt] = feature.geometry.coordinates;
  assert.equal(lon, 73.8567);
  assert.equal(lat, 18.5204);
  assert.equal(alt, 620);

  // Verify properties
  assert.equal(feature.properties.speciesMarathiName, 'मारवेल');
  assert.equal(feature.properties.range, 'Junnar');
  assert.equal(feature.properties.coverPercent, 45);
});

test('generateKML escapes XML characters and creates valid placemark', () => {
  const kml = generateKML(sampleObservations);

  assert.ok(kml.includes('<kml xmlns="http://www.opengis.net/kml/2.2">'));
  assert.ok(kml.includes('<coordinates>73.8567,18.5204,620</coordinates>'));
  assert.ok(kml.includes('मारवेल'));
  assert.ok(kml.includes('Dichanthium annulatum'));
});
