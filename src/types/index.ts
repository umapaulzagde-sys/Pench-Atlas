/**
 * Core type definitions for Grass Field Notebook (गवत क्षेत्रीय नोंदवही)
 */

export type Language = 'mr' | 'en' | 'hi';

export type Palatability = 'High' | 'Medium' | 'Low' | 'Non-palatable' | 'Unpalatable' | 'Toxic';

export type LeafFeel = 'smooth' | 'scabrid' | 'hairy' | 'rigid_prickly';

export type InflorescenceLook = 
  | 'panicle_open' 
  | 'digitate_spikes' 
  | 'single_spike' 
  | 'raceme' 
  | 'fluffy_plume' 
  | 'bristly_spike';

export interface PhotoAttribution {
  photographer: string;
  license: string; // CC0, CC BY, CC BY-SA, Public domain, IBP Contributor
  source: string; // Wikimedia Commons, India Biodiversity Portal (IBP), Field Officer Upload
  url?: string;
  caption?: string;
  uploadDate?: string;
  isPrimary?: boolean;
}

export interface GrassPhoto {
  id: string;
  speciesId: string;
  url: string; // Blob object URL or remote URL
  blob?: Blob;
  thumbnailUrl?: string;
  attribution: PhotoAttribution;
  isManualUpload?: boolean;
  addedAt: number;
}

export type TreeCategory =
  | 'fruiting'
  | 'timber'
  | 'flowering_nectar'
  | 'medicinal_gum'
  | 'ficus_keystone';

export type WeedCategory =
  | 'invasive_forest'
  | 'kharif_crop'
  | 'rabi_crop'
  | 'fallow_wasteland'
  | 'parasitic'
  | 'aquatic';

export type ClimberParasiteCategory =
  | 'epiphyte_vanda'
  | 'forest_creeper'
  | 'parasitic_plant';

export type FungiAlgaeLichenCategory =
  | 'forest_fungi'
  | 'forest_algae'
  | 'forest_lichen';

export interface GrassSpecies {
  id: string;
  scientificName: string;
  marathiName: string;
  englishName: string;
  localNames: string[];
  family: string;
  subfamily?: string;
  tribe?: string;
  habit: string;
  heightRange: string;
  palatability: Palatability;
  nutritiveValue: string;
  ecologicalRole: string;
  habitat: string;
  distributionInMH: string;
  floweringSeason: string;
  keyDiagnosticFeatures: string;
  ligule: string;
  auricle: string;
  collar: string;
  leafBladeFeel: LeafFeel;
  inflorescenceLook: InflorescenceLook;
  seedAppearance: string; // Detailed visual appearance of seed/caryopsis
  seedCharacteristics: string; // Dispersal, weight, awns, collection time
  leafTasteWhenChewed?: string; // पानांची चव (कशी लागते - गोडसर, रसाळ, सुगंधी, तुरट)
  seedTasteWhenChewed?: string; // बियांची चव (कशी लागते - पिष्टमय, गोड, तेलकट, कडक)
  chewingFieldDiagnostic?: string; // क्षेत्रीय चव निकष (Field Chewing Diagnostic for Forest Guards & Herbivores)
  plantType?: 'grass' | 'legume' | 'medicinal' | 'tree' | 'weed' | 'climber_parasite' | 'fungi_algae_lichen'; // गवत (Poaceae), रानटी द्विदल शिंबी (Fabaceae), वनौषधी (Medicinal Plants), वनवृक्ष (Forest Trees), तणे (Weeds), रानवांदा-वेली-परजीवी, किंवा बुरशी-शैवाल-दगडफूल
  treeCategory?: TreeCategory; // वनवृक्ष उपप्रकार: फळवृक्ष, इमारती लाकूड, फुले व मधमाश्या, औषधी/गोंड, वड-पिंपळ आश्रय
  weedCategory?: WeedCategory;
  climberParasiteCategory?: ClimberParasiteCategory; // रानवांदा (अधिपादप), रानवेली (Creepers/Lianas), किंवा परजीवी वनस्पती (Parasitic Plants)
  fungiAlgaeLichenCategory?: FungiAlgaeLichenCategory; // वन बुरशी व अळंबी (Forest Fungi), शैवाल (Algae), किंवा दगडफूल / लायकेन (Lichens)
  hostTreesMr?: string; // आश्रयदाते वृक्ष (रानवांदा व परजीवी वनस्पतींसाठी)
  hostTreesEn?: string;
  substrateMr?: string; // वाढण्याचे माध्यम (उदा. वाळवीचे वारूळ, कुजलेले सागवान लाकूड, ओढे-खडक, झाडाची साल)
  substrateEn?: string;
  edibilityOrCautionMr?: string; // खाद्य / औषधी किंवा विषारीपणाची खबरदारी (विशेषतः वन बुरशीसाठी)
  edibilityOrCautionEn?: string;
  addedByUserId?: string;
  addedByUserName?: string;
  createdAt?: string;
  customRegion?: string;
  weedImpactMr?: string;
  weedImpactEn?: string;
  weedControlMr?: string;
  weedControlEn?: string;
  podCharacteristics?: string; // शेंगांची वैशिष्ट्ये (द्विदल वनस्पतींसाठी - Lomentum, Pod)
  nitrogenFixation?: string; // नत्र स्थिरीकरण क्षमता (उदा. 60-120 kg N/ha)
  partsUsed?: string; // औषधासाठी उपयोगी भाग (English)
  partsUsedMr?: string; // औषधासाठी उपयोगी भाग (मराठी)
  medicinalUses?: string; // सविस्तर औषधी उपयोग (English)
  medicinalUsesMr?: string; // सविस्तर औषधी उपयोग (मराठी)
  preparationMethod?: string; // वापरण्याची पद्धत / काढा / लेप (English)
  preparationMethodMr?: string; // वापरण्याची पद्धत / काढा / लेप (मराठी)
  ailmentsTreated?: string[]; // कोणत्या तक्रारी / आजारांवर उपयुक्त
  therapeuticActions?: string[]; // औषधी गुणधर्म (उदा. ज्वरनाशक, रक्तस्तंभक, जखम भरणारे)
  safetyWarning?: string; // खबरदारी / विषारीपणाची सूचना (English)
  safetyWarningMr?: string; // खबरदारी / विषारीपणाची सूचना (मराठी)
  regionalOccurrences?: ('vidarbha' | 'marathwada' | 'western_maharashtra' | 'konkan' | 'khandesh')[];
  treeSeasons?: TreeSeasonalAssets;
  treeParts?: TreePartAssets;
  treeWildlife?: TreeWildlifeDependency;
  treeIdentification?: TreeIdentificationGuide;
  defaultPhotoUrl: string;
  photoAttribution: PhotoAttribution;
  isDynamicallyLoaded?: boolean;
  isLocalMaharashtra?: boolean;
  priority?: number;
}

export interface TreeVisualAsset {
  url: string;
  thumbnailUrl?: string;
  captionMr: string;
  captionEn: string;
  photographer?: string;
  license?: string;
  source?: string;
}

export interface TreeSeasonalAssets {
  monsoon: TreeVisualAsset;
  winter: TreeVisualAsset;
  summer: TreeVisualAsset;
}

export interface TreePartAssets {
  trunk: TreeVisualAsset;
  leaves: TreeVisualAsset;
  flowers: TreeVisualAsset;
  fruit: TreeVisualAsset;
}

export interface TreeWildlifeDependency {
  animalsMr: string[];
  animalsEn: string[];
  birdsMr: string[];
  birdsEn: string[];
  insectsPollinatorsMr?: string;
  insectsPollinatorsEn?: string;
  howUsefulToAnimalsMr: string;
  howUsefulToAnimalsEn: string;
  ecologicalValueBadgeMr?: string;
  ecologicalValueBadgeEn?: string;
}

export interface TreeIdentificationGuide {
  barkAndTrunkMr: string;
  barkAndTrunkEn: string;
  leavesPatternMr: string;
  leavesPatternEn: string;
  flowersAndFruitMr: string;
  flowersAndFruitEn: string;
  crownAndHabitMr: string;
  crownAndHabitEn: string;
  fieldQuickCheckMr: string;
  fieldQuickCheckEn: string;
  similarSpeciesDiffMr?: string;
  similarSpeciesDiffEn?: string;
}

export interface GrassPartInfo {
  id: string;
  nameEn: string;
  nameMr: string;
  nameHi: string;
  isDiagnosticPriority: boolean; // Ligule, Auricle, Collar prioritize
  category: 'Vegetative' | 'Floral' | 'Inflorescence';
  svgType: string;
  diagnosticDescriptionEn: string;
  diagnosticDescriptionMr: string;
  fieldExaminationTipEn: string;
  fieldExaminationTipMr: string;
  variations: {
    labelEn: string;
    labelMr: string;
    descEn: string;
    descMr: string;
  }[];
}

export interface BotanicalTerm {
  id: string;
  termEn: string;
  termMr: string;
  category: 'Leaf' | 'Inflorescence' | 'Stem' | 'Habit' | 'Legume' | 'Restoration' | 'General';
  definitionEn: string;
  definitionMr: string;
  exampleSpecies?: string;
}

export interface ObservationRecord {
  id: string;
  speciesId: string;
  speciesScientificName: string;
  speciesMarathiName: string;
  division: string;
  range: string;
  round: string;
  beat: string;
  compartmentNo?: string;
  observerName: string;
  observerDesignation?: string;
  latitude: number;
  longitude: number;
  altitude?: number;
  gpsAccuracy?: number;
  coverPercent: number; // 1-100%
  soilType?: string;
  grazingPressure?: 'None' | 'Light' | 'Moderate' | 'Heavy';
  grassPartsObserved: string[]; // List of observed parts
  remarks: string;
  voiceNoteId?: string;
  audioBlob?: Blob;
  audioDuration?: number;
  hasAudioNote?: boolean;
  fieldPhotos?: {
    id: string;
    dataUrl: string;
    caption: string;
    timestamp: number;
  }[];
  timestamp: number;
  synced: boolean;
}

export interface ObservationDraft {
  speciesId: string;
  range: string;
  round: string;
  beat: string;
  coverPercent: number;
  observerName: string;
  grassPartsObserved: string[];
  remarks: string;
  latitude?: number;
  longitude?: number;
  lastSaved: number;
}

export interface ScientificAuditSummary {
  speciesAuditedCount: number;
  taxonomyAccuracyPercent: number;
  sopNormsValidatedCount: number;
  botanicalAnatomyCheckPassed: boolean;
  isFullyCertified: boolean;
  lastAuditTimestamp: number;
  offlinePackageDownloaded: boolean;
}

export interface MonitorLog {
  id: string;
  timestamp: number;
  level: 'info' | 'warn' | 'error' | 'resolved';
  category: 'db' | 'image' | 'network' | 'cache' | 'sync' | 'dynamic_species' | 'scientific_audit' | 'sop_validation' | 'offline_package';
  message: string;
  autoFixed: boolean;
  details?: string;
}

export interface FunctionHealthCheck {
  id: string;
  nameMr: string;
  nameEn: string;
  status: 'working' | 'repaired' | 'warning' | 'offline';
  detailMr: string;
  detailEn: string;
  lastChecked: number;
  latencyMs?: number;
}

export interface AiActivityEntry {
  id: string;
  timestamp: number;
  phase: 'functions' | 'species_details' | 'image_audit' | 'image_remove' | 'translate' | 'offline_sync' | 'user_task' | 'autonomous_12h';
  status: 'running' | 'completed' | 'repaired' | 'warning';
  messageMr: string;
  messageEn: string;
  speciesId?: string;
}

export interface MonitorHealthState {
  status: 'healthy' | 'optimizing' | 'warning' | 'repaired';
  lastRun: number;
  totalSpeciesLoaded: number;
  cachedImagesCount: number;
  integrityScore: number; // 0-100%
  autoFixedCount: number;
  online: boolean;
  logs: MonitorLog[];
  functionChecks?: FunctionHealthCheck[];
  aiCurrentTask?: string;
  aiActivities?: AiActivityEntry[];
  scientificAudit?: ScientificAuditSummary;
}

export type CorrectionField =
  | 'localNames'
  | 'habitat'
  | 'distributionInMH'
  | 'distribution'
  | 'seedAppearance'
  | 'seedHarvest'
  | 'seedCharacteristics'
  | 'seed_photo'
  | 'palatability'
  | 'photo'
  | 'photo_removed'
  | 'tree_trunk_photo'
  | 'tree_leaves_photo'
  | 'tree_flowers_photo'
  | 'tree_fruit_photo'
  | 'tree_monsoon_photo'
  | 'tree_winter_photo'
  | 'tree_summer_photo'
  | 'sop'
  | 'scientificName'
  | 'marathiName'
  | 'englishName'
  | 'family'
  | 'plantType'
  | 'treeCategory'
  | 'floweringSeason'
  | 'keyDiagnosticFeatures'
  | 'ligule'
  | 'auricle'
  | 'collar'
  | 'nutritiveValue'
  | 'ecologicalRole'
  | 'medicinalUses'
  | 'taste_notes';

export interface BotanicalCorrection {
  id: string;
  speciesId: string;
  speciesName: string;
  field: CorrectionField;
  action: string;
  oldValue: string;
  newValue: string;
  sourceOrReason: string;
  timestamp: number;
  applied: boolean;
  confidence: number; // 0 - 100
  removedImageUrl?: string;
  newImageUrl?: string;
  newPhotoAttributionSource?: string;
  newPhotoAttributionCaption?: string;
  userTaskPrompt?: string;
  submittedByName?: string;
}

export interface AiInspectorTaskResult {
  success: boolean;
  status: 'rectified' | 'already_accurate' | 'needs_info';
  isClaimValid: boolean;
  aiVerdictMr: string;
  aiVerdictEn: string;
  corrections: BotanicalCorrection[];
  groundingSources: string[];
  matchedSpeciesId?: string;
  matchedSpeciesName?: string;
  timestamp: number;
}

export interface AiInspectorReport {
  id: string;
  inspectedAt: number;
  district: string;
  state: string;
  totalSpeciesInspected: number;
  totalCorrectionsApplied: number;
  totalImagesRemoved?: number;
  taxonomyScore: number; // 0-100%
  summaryMarathi: string;
  summaryEnglish: string;
  corrections: BotanicalCorrection[];
  groundingSources: string[];
  isOnlineAiChecked?: boolean;
}

export interface AppSettings {
  language: Language;
  geminiApiKey: string;
  sttApiKey: string;
  enableAutonomousMonitor: boolean;
  autoSyncOnline: boolean;
  defaultObserverName: string;
  userState?: string;
  userDistrict?: string;
  rangePresets: string[];
  roundPresets: string[];
  beatPresets: string[];
  lastBatchPrefetchTime?: number;
}
