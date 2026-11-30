import { GrassSpecies } from '../types';

export type MedicinalSubCategory = 'herb' | 'shrub' | 'climber' | 'tuber_tree';

export interface MedicinalSubCategoryMeta {
  id: MedicinalSubCategory | 'all';
  labelMr: string;
  labelHi: string;
  labelEn: string;
  hintMr: string;
  hintHi: string;
  hintEn: string;
}

export const MEDICINAL_SUB_CATEGORIES: MedicinalSubCategoryMeta[] = [
  {
    id: 'all',
    labelMr: 'सर्व वनौषधी',
    labelHi: 'सभी वनौषधियाँ',
    labelEn: 'All Medicinal',
    hintMr: 'रोपटी, झुडुपे, वेली व कंद',
    hintHi: 'जड़ी-बूटियाँ, झाड़ियाँ, बेलें व कंद',
    hintEn: 'Herbs, shrubs, vines & tubers'
  },
  {
    id: 'herb',
    labelMr: 'औषधी रोपटी (भुईनिंब इ.)',
    labelHi: 'औषधीय जड़ी-बूटियाँ (भुईनीम आदि)',
    labelEn: 'Herbs (Bhuineem etc.)',
    hintMr: 'भुईनिंब, भुईआवळी, पुनर्नवा, ब्राह्मी, शंखपुष्पी, माका',
    hintHi: 'भुईनीम, भूमिआंवला, पुनर्नवा, ब्राह्मी, शंखपुष्पी',
    hintEn: 'Bhuineem, Bhui Amla, Punarnava, Brahmi, Shankhpushpi'
  },
  {
    id: 'shrub',
    labelMr: 'औषधी झुडुपे',
    labelHi: 'औषधीय झाड़ियाँ',
    labelEn: 'Medicinal Shrubs',
    hintMr: 'अडुळसा, अश्वगंधा, निर्गुडी, भारंगी, मुरुडशेंग',
    hintHi: 'अडूसा, अश्वगंधा, निर्गुंडी, भारंगी, मरोड़फली',
    hintEn: 'Adulsa, Ashwagandha, Nirgudi, Bharangi, Karvand'
  },
  {
    id: 'climber',
    labelMr: 'औषधी वेली',
    labelHi: 'औषधीय बेलें',
    labelEn: 'Medicinal Vines',
    hintMr: 'गुळवेल, शतावरी, गुडमार, अनंतमूळ, हाडजोड',
    hintHi: 'गिलोय, शतावरी, गुड़मार, अनंतमूल, हड़जोड़',
    hintEn: 'Giloy, Shatavari, Gudmar, Anantmul, Hadjod'
  },
  {
    id: 'tuber_tree',
    labelMr: 'कंद व औषधी वृक्ष',
    labelHi: 'कंद व औषधीय वृक्ष',
    labelEn: 'Tubers & Med. Trees',
    hintMr: 'पांढरी/काळी मुसळी, रानहळद, वेखंड, बिब्बा, कुडा',
    hintHi: 'सफेद/काली मूसली, वनहल्दी, वच, भिलावा, कुटज',
    hintEn: 'Safed/Kali Musli, Wild Turmeric, Vekhand, Bibba, Kuda'
  }
];

// Explicit deterministic mapping so every medicinal plant lands in the exact right sub-section
const EXPLICIT_SUBCATEGORY: Record<string, MedicinalSubCategory> = {
  // ===== HERBS / औषधी रोपटी (भुईनिंब इ.) =====
  andrographis_paniculata: 'herb', // कालमेघ / भुईनिंब
  phyllanthus_niruri: 'herb',      // भुईआवळी
  boerhavia_diffusa: 'herb',       // पुनर्नवा
  evolvulus_alsinoides: 'herb',    // शंखपुष्पी
  centella_asiatica: 'herb',       // ब्राह्मी / मंडूकपर्णी
  bacopa_monnieri: 'herb',         // नीरब्राह्मी
  eclipta_prostrata: 'herb',       // माका / भृंगराज
  tridax_procumbens: 'herb',       // कंबरमोडी / दगडी पाला
  achyranthes_aspera: 'herb',      // आघाडा
  tribulus_terrestris: 'herb',     // गोखरू / सराटा
  celosia_argentea: 'herb',        // कुरडू
  cassia_tora: 'herb',             // टाकळा / तरोटा
  mimosa_pudica: 'herb',           // लाजाळू
  bryophyllum_pinnatum: 'herb',    // पानफुटी
  aloe_barbadensis: 'herb',        // कोरफड
  argemone_mexicana: 'herb',       // पिवळा धोतरा / सत्यानाशी
  aerva_lanata: 'herb',            // गोरखगांजा / कापूरमधुरा
  sphaeranthus_indicus: 'herb',    // गोरखमुंडी
  euphorbia_hirta: 'herb',         // दुधी / नायटी
  acalypha_indica: 'herb',         // खोकली / कुपी
  physalis_minima: 'herb',         // पोपटी / चिरबोटी
  hyptis_suaveolens: 'herb',       // रानतुळस / डोंगरी तुळस
  fumaria_indica: 'herb',          // पित्तपापडा
  portulaca_oleracea: 'herb',      // घोळ
  commelina_benghalensis: 'herb',  // केणा
  swertia_chirayita: 'herb',       // चिरायत
  abelmoschus_ficulneus: 'herb',   // रानभेंडी
  sida_cordifolia: 'herb',         // बला / चिकणा
  fagonia_cretica: 'herb',         // धमासा
  plumbago_zeylanica: 'herb',      // चित्रक
  bergenia_ciliata: 'herb',        // पाषाणभेद
  ocimum_tenuiflorum: 'herb',      // तुळस
  solanum_virginianum: 'herb',     // काटेरी रिंगणी / भुईरिंगणी
  leucas_aspera: 'herb',           // तुंबा / द्रोणपुष्पी
  cleome_viscosa: 'herb',          // पिवळी तिळवण / कानफुटी
  oxalis_corniculata: 'herb',      // आंबुशी / चांगेर
  biophytum_sensitivum: 'herb',    // छोटी लाजाळू / झरैरा
  enicostema_axillare: 'herb',     // नाय / मामजक / कडू नाय
  hygrophila_auriculata: 'herb',   // तालीमखाना / कोळिंजा
  acmella_paniculata: 'herb',      // अक्कलकारा / पिपळी रानफूल

  // ===== SHRUBS / औषधी झुडुपे =====
  justicia_adhatoda: 'shrub',      // अडुळसा
  calotropis_procera: 'shrub',     // रुई
  datura_metel: 'shrub',           // धोतरा
  withania_somnifera: 'shrub',     // अश्वगंधा
  abutilon_indicum: 'shrub',       // पेटारी / अतिबला
  barleria_prionitis: 'shrub',     // पिवळी कोरांटी / वज्रदंती
  clerodendrum_serratum: 'shrub',  // भारंगी
  vitex_negundo: 'shrub',          // निर्गुडी
  rauvolfia_serpentina: 'shrub',   // सर्पगंधा
  carissa_carandas: 'shrub',       // करवंद
  nyctanthes_arbor_tristis: 'shrub', // प्राजक्त / पारिजातक
  senna_auriculata: 'shrub',       // तरवड / आवळी
  woodfordia_fruticosa: 'shrub',   // धायटी
  helicteres_isora: 'shrub',       // मुरुडशेंग

  // ===== CLIMBERS / औषधी वेली =====
  tinospora_cordifolia: 'climber', // गुळवेल
  asparagus_racemosus: 'climber',  // शतावरी
  gymnema_sylvestre: 'climber',    // गुडमार / बेडकीचा पाला
  abrus_precatorius_med: 'climber',// गुंज
  cuscuta_reflexa: 'climber',      // अमरवेल
  gloriosa_superba: 'climber',     // कळलावी
  celastrus_paniculatus: 'climber',// मालकांगोणी / ज्योतिष्मती
  hemidesmus_indicus: 'climber',   // अनंतमूळ / उपळसरी
  cissus_quadrangularis: 'climber',// हाडजोड
  dioscorea_bulbifera: 'climber',  // करांदा / डुक्करकंद
  capparis_zeylanica: 'climber',   // वाघाटी

  // ===== TUBERS & MEDICINAL TREES / कंद व औषधी वृक्ष =====
  cyperus_rotundus: 'tuber_tree',          // नागरमोथा
  chlorophytum_borivilianum: 'tuber_tree', // पांढरी मुसळी
  curculigo_orchioides: 'tuber_tree',      // काळी मुसळी
  curcuma_aromatica: 'tuber_tree',         // रानहळद / आंबेहळद
  acorus_calamus: 'tuber_tree',            // वेखंड
  cheilocostus_speciosus: 'tuber_tree',    // केवकंद / कोष्ट
  balanites_aegyptiaca: 'tuber_tree',      // हिंगणबेट / हिंगोट
  semecarpus_anacardium: 'tuber_tree',     // बिब्बा / भल्लातक
  cordia_dichotoma: 'tuber_tree',          // भोकर / श्लेष्मातक
  wrightia_tinctoria: 'tuber_tree',        // काळा कुडा / गोड इंद्रजव
  holarrhena_pubescens: 'tuber_tree'       // पांढरा कुडा / कुटज
};

/**
 * Classifies any medicinal species (including user-added custom medicinal flora)
 * into Herbs, Shrubs, Vines/Climbers, or Tubers & Medicinal Trees.
 */
export function classifyMedicinalSubCategory(sp: GrassSpecies): MedicinalSubCategory {
  if (EXPLICIT_SUBCATEGORY[sp.id]) {
    return EXPLICIT_SUBCATEGORY[sp.id];
  }
  const h = `${sp.habit || ''} ${sp.keyDiagnosticFeatures || ''}`.toLowerCase();
  if (h.includes('vine') || h.includes('climber') || h.includes('twining') || h.includes('वेल')) {
    return 'climber';
  }
  if (h.includes('tuber') || h.includes('rhizom') || h.includes('bulb') || h.includes('tree') || h.includes('कंद') || h.includes('वृक्ष')) {
    return 'tuber_tree';
  }
  if (h.includes('shrub') || h.includes('bush') || h.includes('झुडूप')) {
    return 'shrub';
  }
  return 'herb';
}
