/**
 * Species Resolver Utility
 * Accurately maps Marathi, Hindi, English, and scientific names to GrassSpecies records
 * Supports all chips in Grassland Management Report, SOP, and Identification keys.
 */

import { GrassSpecies } from '../types';

export const MARATHI_SPECIES_ALIAS_MAP: Record<string, string> = {
  // Climax Edible Grasses
  'मारवेल': 'dichanthium_annulatum',
  'लहान मारवेल': 'dichanthium_annulatum',
  'marvel': 'dichanthium_annulatum',
  'मोठी मारवेल': 'dichanthium_caricosum',
  'मोठा मारवेल': 'dichanthium_caricosum',
  'काटेरी मारवेल': 'dichanthium_aristatum',
  'छोटा सिक्का': 'chloris_barbata',
  'छोटा सिक्का गवत': 'chloris_barbata',
  'कोंबडा गवत': 'chloris_barbata',
  'मोठा सिक्का': 'chloris_dolichostachya',
  'मोठा सिक्का गवत': 'chloris_dolichostachya',
  'वैद्या गवत': 'coix_aquatica',
  'वैद्य गवत': 'coix_aquatica',
  'वैद्या': 'coix_aquatica',
  'दाब गवत': 'desmostachya_bipinnata',
  'दाभ': 'desmostachya_bipinnata',
  'दाभ गवत': 'desmostachya_bipinnata',
  'दाब': 'desmostachya_bipinnata',
  'कुश': 'desmostachya_bipinnata',
  'दर्भ': 'desmostachya_bipinnata',
  'मोठी डोंगरी': 'chrysopogon_fulvus',
  'डोंगरी गवत': 'chrysopogon_fulvus',
  'डोंगरी': 'chrysopogon_fulvus',
  'गोधडी': 'chrysopogon_fulvus',
  'डोंगरी गवत - १': 'chrysopogon_polyphyllus',
  'डोंगरी गवत - २': 'chrysopogon_aciculatus',
  'सुई गवत': 'chrysopogon_aciculatus',
  'मोशन गवत': 'iseilema_laxum',
  'मोशण': 'iseilema_laxum',
  'मोशन': 'iseilema_laxum',
  'पळवाण': 'iseilema_laxum',
  'गोंधळी गवत': 'iseilema_laxum',
  'गोंधळी गवत (पळवाण)': 'iseilema_laxum',
  'दुर्वा': 'cynodon_dactylon',
  'दुर्वा गवत': 'cynodon_dactylon',
  'दूर्वा': 'cynodon_dactylon',
  'हरळी': 'cynodon_dactylon',
  'खस': 'chrysopogon_zizanioides',
  'खस गवत': 'chrysopogon_zizanioides',
  'वाळा': 'chrysopogon_zizanioides',
  'रवी गवत': 'digitaria_stricta',
  'रवी': 'digitaria_stricta',
  'कुसळी': 'heteropogon_contortus',
  'कुसळी गवत': 'heteropogon_contortus',
  'कांटेरी कुसळी': 'heteropogon_contortus',
  'पवना': 'sehima_nervosum',
  'पवन्या': 'sehima_nervosum',
  'पावना': 'sehima_nervosum',
  'शेडा': 'sehima_nervosum',
  'धामण': 'cenchrus_ciliaris',
  'अंजन': 'cenchrus_ciliaris',
  'अंजन गवत': 'cenchrus_ciliaris',
  'बफर्ट गवत': 'cenchrus_ciliaris',
  'रोशा': 'cymbopogon_martinii',
  'रोशा गवत': 'cymbopogon_martinii',
  'सुगंधी गवत': 'cymbopogon_martinii',
  'भारंगी': 'themeda_triandra',
  'गोंडा गवत': 'themeda_triandra',
  'रानबाजरा': 'cenchrus_pedicellatus',
  'दीनानाथ गवत': 'cenchrus_pedicellatus',

  // Grass Friends (Wild Legumes / Nitrogen Fixers)
  'रानतूर': 'cajanus_cajanoides_wild',
  'जंगली तूर': 'cajanus_cajanoides_wild',
  'रान तूर': 'cajanus_cajanoides_wild',
  'रानमूग': 'vigna_radiata_wild',
  'जंगली मूग': 'vigna_radiata_wild',
  'रान मूग': 'vigna_radiata_wild',
  'रानउडीद': 'vigna_mungo_wild',
  'जंगली उडीद': 'vigna_mungo_wild',
  'रान उडीद': 'vigna_mungo_wild',
  'रानमेथी': 'desmodium_triflorum',
  'रान मेथी': 'desmodium_triflorum',
  'तिनपाती': 'desmodium_triflorum',
  'मटकी': 'vigna_aconitifolia_wild',
  'रान मटकी': 'vigna_aconitifolia_wild',
  'जंगली मटकी': 'vigna_aconitifolia_wild',
  'रान शेवरा': 'sesbania_bispinosa',
  'काटेरी शेवरा': 'sesbania_bispinosa',
  'धैंचा': 'sesbania_bispinosa',
  'धाणचा': 'sesbania_bispinosa',
  'शेवरा': 'alysicarpus_vaginalis',
  'गोकर्ण': 'clitoria_ternatea',
  'अपराजिता': 'clitoria_ternatea',
  'रान बरबटी': 'dolichos_sinensis_wild',
  'जंगली चवळी': 'dolichos_sinensis_wild',
  'रान खुळखुळा': 'crotalaria_juncea_wild',
  'जंगली ताग': 'crotalaria_juncea_wild',
  'स्टायलो': 'stylosanthes_hamata',
  'स्टायलो गवत': 'stylosanthes_hamata',
  'स्टायलो हेमाटा': 'stylosanthes_hamata',
  'झुडूप स्टायलो': 'stylosanthes_scabra',

  // Major Invasive Weeds
  'घाणेरी': 'lantana_camara',
  'टणटणी': 'lantana_camara',
  'lantana': 'lantana_camara',
  'रानमोडी': 'chromolaena_odorata',
  'chromolaena': 'chromolaena_odorata',
  'गाजर गवत': 'parthenium_hysterophorus',
  'गांजर गवत': 'parthenium_hysterophorus',
  'गाजरगवत': 'parthenium_hysterophorus',
  'parthenium': 'parthenium_hysterophorus',
  'चिरोंटा': 'cassia_tora',
  'तरोटा': 'cassia_tora',
  'टाकळा': 'cassia_tora',
  'एकफुली तरोटा': 'senna_uniflora',
  'रानतुळस': 'hyptis_suaveolens',
  'गाडगे': 'xanthium_strumarium',
  'घागरा': 'xanthium_strumarium',
  'वेडी बाभूळ': 'prosopis_juliflora',

  // Browsing Trees & Special Ecological Species
  'अमलतास': 'cassia_fistula',
  'बहावा': 'cassia_fistula',
  'बोर': 'ziziphus_mauritiana',
  'रानबोर': 'ziziphus_mauritiana',
  'घोंट': 'ziziphus_xylopyrus',
  'बेल': 'aegle_marmelos',
  'जांभूळ': 'syzygium_cumini',
  'बांबू': 'dendrocalamus_strictus',
  'मानवेल बांबू': 'dendrocalamus_strictus',
  'तेंदू': 'diospyros_melanoxylon',
  'टेंभूर्णी': 'diospyros_melanoxylon',
  'शंखपुष्पी': 'evolvulus_alsinoides',
  'हायड्रिला': 'hydrilla_verticillata'
};

/**
 * Resolves any string query to a full GrassSpecies object.
 */
export function resolveSpeciesByName(name: string, allSpecies: GrassSpecies[]): GrassSpecies | null {
  if (!name || !allSpecies || allSpecies.length === 0) return null;

  // Clean name: remove common badges/emojis
  const clean = name.replace(/[🌾🌱⚠️•\(\)\-\d]/g, '').trim().toLowerCase();
  const rawClean = name.trim();

  // 1. Exact ID match
  const byId = allSpecies.find(s => s.id.toLowerCase() === rawClean.toLowerCase());
  if (byId) return byId;

  // 2. Direct Marathi Alias dictionary lookup
  if (MARATHI_SPECIES_ALIAS_MAP[rawClean]) {
    const targetId = MARATHI_SPECIES_ALIAS_MAP[rawClean];
    const match = allSpecies.find(s => s.id === targetId);
    if (match) return match;
  }

  // Also check without spaces
  const noSpace = rawClean.replace(/\s+/g, '');
  for (const [alias, id] of Object.entries(MARATHI_SPECIES_ALIAS_MAP)) {
    if (alias.replace(/\s+/g, '') === noSpace) {
      const match = allSpecies.find(s => s.id === id);
      if (match) return match;
    }
  }

  // 3. Search across marathiName, localNames, englishName, scientificName
  const match = allSpecies.find(s => {
    const mName = s.marathiName.toLowerCase();
    const sciName = s.scientificName.toLowerCase();
    const engName = s.englishName.toLowerCase();
    const localMatches = s.localNames.some(l => l.toLowerCase().includes(clean));

    return (
      mName.includes(clean) ||
      clean.includes(mName) ||
      sciName.includes(clean) ||
      engName.includes(clean) ||
      localMatches
    );
  });

  return match || null;
}

export interface CommunityObsInput {
  id: string;
  speciesId?: string;
  localName: string;
  scientificName?: string;
  imageUrl: string;
  location?: string;
  notes?: string;
  userName: string;
  createdAt: string;
}

/**
 * Matches community user-uploaded observations to catalog species and converts
 * them into verified GrassPhoto objects so user-uploaded photos appear everywhere
 * inside species cards, galleries, comparisons, and identification views.
 */
export function mapObservationsToSpeciesPhotos(
  observations: CommunityObsInput[],
  allSpecies: GrassSpecies[]
): import('../types').GrassPhoto[] {
  if (!observations || observations.length === 0 || !allSpecies || allSpecies.length === 0) {
    return [];
  }

  const photos: import('../types').GrassPhoto[] = [];

  for (const obs of observations) {
    if (!obs.imageUrl || obs.imageUrl.startsWith('data:image/svg+xml')) continue;

    let matchedSpecies: GrassSpecies | undefined;

    if (obs.speciesId) {
      matchedSpecies = allSpecies.find((s) => s.id === obs.speciesId);
    }

    if (!matchedSpecies && obs.scientificName) {
      const sciClean = obs.scientificName.trim().toLowerCase();
      matchedSpecies = allSpecies.find(
        (s) =>
          s.scientificName.toLowerCase() === sciClean ||
          s.scientificName.toLowerCase().includes(sciClean) ||
          sciClean.includes(s.scientificName.toLowerCase())
      );
    }

    if (!matchedSpecies && obs.localName) {
      const resolved = resolveSpeciesByName(obs.localName, allSpecies);
      if (resolved) matchedSpecies = resolved;
    }

    if (matchedSpecies) {
      const locSuffix = obs.location ? ` • ${obs.location}` : '';
      photos.push({
        id: `obs_photo_${obs.id}`,
        speciesId: matchedSpecies.id,
        url: obs.imageUrl,
        thumbnailUrl: obs.imageUrl,
        attribution: {
          photographer: obs.userName || 'समुदाय सदस्य (Field Contributor)',
          license: 'CC BY-SA 4.0 (Community)',
          source: `सदस्य फोटो नोंद${locSuffix}`,
          caption: `${obs.localName}${obs.notes ? ` — ${obs.notes}` : ''}`
        },
        isManualUpload: true,
        addedAt: new Date(obs.createdAt).getTime() || Date.now()
      });
    }
  }

  return photos;
}

