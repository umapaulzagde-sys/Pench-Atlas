/**
 * Complete Species Share Dossier Formatter (Marathi / Hindi / English)
 *
 * Compiles ALL verified botanical, field-ID, safety/toxicity, phenology, seed,
 * habitat, wildlife, medicinal (with safety disclaimer), look-alike, and management
 * details of a species into a clean, readable plain-text sheet ready for WhatsApp,
 * Android Share Sheet, Telegram, Email, or Clipboard.
 */

import { GrassSpecies, Language } from '../types';
import { getSpeciesTasteProfile } from './grassTasteHelper';
import { getSureShotIdProfile, getLocalizedSureShotText } from './sureShotIdHelper';
import { getSpeciesWildlifeProfile, getLocalizedWildlifeLists } from './wildlifeDependencyHelper';
import { getSpeciesEnhancedProfile, pickLangText } from './speciesIntelligenceHelper';
import { getSpeciesSafetyProfile, getSafetyText } from './speciesSafetyProfile';
import { findClosestLookAlikes } from './lookAlikeHelper';
import { getSeedHarvestMonths } from './seedHarvestHelper';
import { formatBotanicalHeight, normalizeBotanicalText } from './botanicalFormatter';
import { translateSeedDescription } from './translationEngine';
import {
  palatabilityTranslations,
  localizeSeason,
  localizeBotanicalText,
  getLocalizedSpeciesName
} from './localization';
import { enrichTreeWithMedicinalUses } from '../data/treeMedicinalUses';

function cleanLine(value?: string | null): string {
  if (!value) return '';
  return normalizeBotanicalText(String(value).replace(/\s+/g, ' ').trim());
}

function localizeField(text: string | undefined, lang: Language): string {
  const cleaned = cleanLine(text);
  if (!cleaned) return '';
  return cleanLine(localizeBotanicalText(cleaned, lang));
}

function getPlantTypeLabel(plantType: GrassSpecies['plantType'], lang: Language): string {
  switch (plantType) {
    case 'tree':
      return lang === 'mr' ? 'वनवृक्ष (Forest Tree)' : lang === 'hi' ? 'वन वृक्ष (Forest Tree)' : 'Forest Tree';
    case 'medicinal':
      return lang === 'mr' ? 'वनौषधी (Medicinal Plant)' : lang === 'hi' ? 'वनौषधि (Medicinal Plant)' : 'Medicinal Plant';
    case 'legume':
      return lang === 'mr' ? 'रानटी द्विदल शिंबी (Forest Legume)' : lang === 'hi' ? 'जंगली दलहनी पौधा (Forest Legume)' : 'Forest Legume';
    case 'weed':
      return lang === 'mr' ? 'तण / आक्रमक वनस्पती (Weed / Invasive)' : lang === 'hi' ? 'खरपतवार / आक्रामक पौधा (Weed / Invasive)' : 'Weed / Invasive Species';
    case 'climber_parasite':
      return lang === 'mr' ? 'रानवेली / रानवांदा / परजीवी' : lang === 'hi' ? 'लता / अधिपादप / परजीवी पौधा' : 'Climber, Epiphyte or Parasite';
    case 'fungi_algae_lichen':
      return lang === 'mr' ? 'बुरशी / शैवाल / दगडफूल' : lang === 'hi' ? 'कवक / शैवाल / लाइकेन' : 'Forest Fungi, Algae or Lichen';
    default:
      return lang === 'mr' ? 'गवत (Native Grass)' : lang === 'hi' ? 'घास (Native Grass)' : 'Grass (Poaceae)';
  }
}

function getLeafFeelLabel(feel: GrassSpecies['leafBladeFeel'], lang: Language): string {
  if (feel === 'scabrid') {
    return lang === 'mr' ? 'खडबडीत (Scabrid)' : lang === 'hi' ? 'खुरदरा (Scabrid)' : 'Rough / Scabrid';
  }
  if (feel === 'hairy') {
    return lang === 'mr' ? 'लवदार / मऊ केसाळ (Hairy)' : lang === 'hi' ? 'रोएँदार (Hairy)' : 'Hairy / Pubescent';
  }
  if (feel === 'rigid_prickly') {
    return lang === 'mr' ? 'कडक व काटेरी कडा (Rigid/Prickly)' : lang === 'hi' ? 'सख्त व काँटेदार (Rigid/Prickly)' : 'Rigid / Prickly';
  }
  return lang === 'mr' ? 'गुळगुळीत (Smooth)' : lang === 'hi' ? 'चिकना (Smooth)' : 'Smooth / Glabrous';
}

export function buildCompleteSpeciesSharePayload(
  rawSpecies: GrassSpecies,
  allSpecies: GrassSpecies[] = [],
  lang: Language = 'mr'
): { title: string; text: string } {
  const species = enrichTreeWithMedicinalUses(rawSpecies);
  const primaryName = getLocalizedSpeciesName(species, lang);
  const title = `${primaryName} (${species.scientificName})`;

  const isTree = species.plantType === 'tree';
  const isWeed = species.plantType === 'weed';
  const isClimber = species.plantType === 'climber_parasite';
  const isFungiAlgae = species.plantType === 'fungi_algae_lichen';
  const isLegume = species.plantType === 'legume';

  const sureShotProfile = getSureShotIdProfile(species);
  const sureShot = getLocalizedSureShotText(sureShotProfile, lang);
  const tasteProfile = getSpeciesTasteProfile(species);
  const wildlifeProfile = getSpeciesWildlifeProfile(species);
  const wildlifeLists = getLocalizedWildlifeLists(wildlifeProfile, lang);
  const enhanced = getSpeciesEnhancedProfile(species);
  const safety = getSpeciesSafetyProfile(species);
  const lookAlikes = allSpecies.length > 0 ? findClosestLookAlikes(species, allSpecies, 3) : [];

  const heightFormatted = formatBotanicalHeight(species.heightRange, lang);
  const seedDesc = cleanLine(translateSeedDescription(species.seedAppearance, lang));
  const seedChars = localizeField(species.seedCharacteristics, lang);
  const seedHarvest = cleanLine(getSeedHarvestMonths(species, lang));
  const flowering = cleanLine(localizeSeason(species.floweringSeason, lang));
  const palatabilityLabel =
    palatabilityTranslations[species.palatability]?.[lang] || species.palatability;

  const sections: string[] = [];

  // 1. Header & Full Identity
  const identityLines: string[] = [
    `🌿 Flora and Grassland (Pench)`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `📌 ${primaryName}`,
    lang === 'mr'
      ? `• शास्त्रीय नाव: ${species.scientificName}${enhanced.authorCitation ? ` ${enhanced.authorCitation}` : ''}`
      : lang === 'hi'
      ? `• वैज्ञानिक नाम: ${species.scientificName}${enhanced.authorCitation ? ` ${enhanced.authorCitation}` : ''}`
      : `• Scientific Name: ${species.scientificName}${enhanced.authorCitation ? ` ${enhanced.authorCitation}` : ''}`
  ];

  if (species.marathiName && species.marathiName !== primaryName) {
    identityLines.push(
      lang === 'en' ? `• Marathi Name: ${species.marathiName}` : `• मराठी नाव: ${species.marathiName}`
    );
  }
  if (species.englishName && species.englishName !== primaryName) {
    identityLines.push(
      lang === 'mr'
        ? `• इंग्रजी नाव: ${species.englishName}`
        : lang === 'hi'
        ? `• अंग्रेजी नाम: ${species.englishName}`
        : `• English Name: ${species.englishName}`
    );
  }

  const allLocalNames = Array.from(
    new Set([...(species.localNames || []), ...(enhanced.tribalAndRegionalNames || [])].map((n) => n.trim()).filter(Boolean))
  );
  if (allLocalNames.length > 0) {
    identityLines.push(
      lang === 'mr'
        ? `• स्थानिक / गोंडी नावे: ${allLocalNames.join(', ')}`
        : lang === 'hi'
        ? `• स्थानीय / गोंडी नाम: ${allLocalNames.join(', ')}`
        : `• Local & Regional Names: ${allLocalNames.join(', ')}`
    );
  }
  if (enhanced.scientificSynonyms.length > 0) {
    identityLines.push(
      lang === 'mr'
        ? `• जुनी शास्त्रीय नावे (Synonyms): ${enhanced.scientificSynonyms.join(', ')}`
        : lang === 'hi'
        ? `• पर्यायवाची वैज्ञानिक नाम: ${enhanced.scientificSynonyms.join(', ')}`
        : `• Synonyms: ${enhanced.scientificSynonyms.join(', ')}`
    );
  }

  const taxonomyParts = [species.family, species.subfamily, species.tribe].filter(Boolean).join(' · ');
  identityLines.push(
    lang === 'mr'
      ? `• प्रकार: ${getPlantTypeLabel(species.plantType, lang)}`
      : lang === 'hi'
      ? `• श्रेणी: ${getPlantTypeLabel(species.plantType, lang)}`
      : `• Category: ${getPlantTypeLabel(species.plantType, lang)}`
  );
  if (taxonomyParts) {
    identityLines.push(
      lang === 'mr'
        ? `• कुल / उपकुल / वर्ग: ${taxonomyParts}`
        : lang === 'hi'
        ? `• कुल / उपकुल / वर्ग: ${taxonomyParts}`
        : `• Taxonomy (Family / Subfamily / Tribe): ${taxonomyParts}`
    );
  }
  if (species.habit || heightFormatted) {
    identityLines.push(
      lang === 'mr'
        ? `• वाढीचा प्रकार व उंची: ${localizeField(species.habit, lang)}${heightFormatted ? ` | ${heightFormatted}` : ''}`
        : lang === 'hi'
        ? `• स्वरूप व ऊँचाई: ${localizeField(species.habit, lang)}${heightFormatted ? ` | ${heightFormatted}` : ''}`
        : `• Habit & Height: ${localizeField(species.habit, lang)}${heightFormatted ? ` | ${heightFormatted}` : ''}`
    );
  }
  identityLines.push(
    lang === 'mr'
      ? `• मूळ व संवर्धन स्थिती: ${pickLangText(enhanced.nativeStatus, lang)} | IUCN: ${enhanced.iucnCode} (${pickLangText(enhanced.iucnLabel, lang)})`
      : lang === 'hi'
      ? `• मूल व संरक्षण स्थिति: ${pickLangText(enhanced.nativeStatus, lang)} | IUCN: ${enhanced.iucnCode} (${pickLangText(enhanced.iucnLabel, lang)})`
      : `• Origin & Conservation: ${pickLangText(enhanced.nativeStatus, lang)} | IUCN: ${enhanced.iucnCode} (${pickLangText(enhanced.iucnLabel, lang)})`
  );
  sections.push(identityLines.join('\n'));

  // 2. Safety & Toxicity Alert (prioritized at top whenever applicable!)
  const safetyLines: string[] = [];
  if (safety) {
    const st = getSafetyText(safety, lang);
    safetyLines.push(`⚠️ ${st.title} [${st.badge}]`);
    safetyLines.push(st.summary);
    if (st.tips.length > 0) {
      for (const tip of st.tips) {
        safetyLines.push(`  - ${tip}`);
      }
    }
    if (st.lookAlike) {
      safetyLines.push(
        lang === 'mr'
          ? `  - सदृश प्रजाती सावधगिरी: ${st.lookAlike}`
          : lang === 'hi'
          ? `  - मिलती-जुलती प्रजाति सावधानी: ${st.lookAlike}`
          : `  - Look-alike Warning: ${st.lookAlike}`
      );
    }
  }
  const extraCaution =
    lang === 'en'
      ? cleanLine(species.safetyWarning || species.edibilityOrCautionEn)
      : cleanLine(species.safetyWarningMr || species.edibilityOrCautionMr || species.safetyWarning || species.edibilityOrCautionEn);
  if (extraCaution && !safetyLines.some((l) => l.includes(extraCaution.slice(0, 30)))) {
    if (safetyLines.length === 0) {
      safetyLines.push(
        lang === 'mr'
          ? '⚠️ सुरक्षा व खबरदारी'
          : lang === 'hi'
          ? '⚠️ सुरक्षा एवं सावधानी'
          : '⚠️ Safety & Handling Caution'
      );
    }
    safetyLines.push(`• ${extraCaution}`);
  }
  if (safetyLines.length > 0) {
    sections.push(safetyLines.join('\n'));
  }

  // 3. Field Identification & Morphology
  const idLines: string[] = [
    lang === 'mr'
      ? '🔍 क्षेत्रीय ओळख व मुख्य वैशिष्ट्ये'
      : lang === 'hi'
      ? '🔍 क्षेत्रीय पहचान एवं मुख्य विशेषताएँ'
      : '🔍 Field Identification & Morphology'
  ];
  if (sureShot.sureShot) {
    idLines.push(
      lang === 'mr'
        ? `• खात्रीशीर ओळख (${sureShot.partLabel}): ${sureShot.sureShot}`
        : lang === 'hi'
        ? `• पक्की पहचान (${sureShot.partLabel}): ${sureShot.sureShot}`
        : `• Sure-Shot ID (${sureShot.partLabel}): ${sureShot.sureShot}`
    );
  }
  if (sureShot.fieldTest) {
    idLines.push(
      lang === 'mr'
        ? `• प्रत्यक्ष क्षेत्रीय चाचणी: ${sureShot.fieldTest}`
        : lang === 'hi'
        ? `• क्षेत्रीय जाँच: ${sureShot.fieldTest}`
        : `• Field Quick-Check: ${sureShot.fieldTest}`
    );
  }
  if (enhanced.quickSpotterClues.length > 0) {
    const clues = enhanced.quickSpotterClues.map((c) => pickLangText(c, lang)).filter(Boolean);
    if (clues.length > 0) {
      idLines.push(
        lang === 'mr'
          ? `• ५-सेकंद ओळख खुणा: ${clues.join(' | ')}`
          : lang === 'hi'
          ? `• 5-सेकंड पहचान संकेत: ${clues.join(' | ')}`
          : `• 5-Second Spotter Clues: ${clues.join(' | ')}`
      );
    }
  }
  if (isTree && species.treeIdentification) {
    const ti = species.treeIdentification;
    const bark = lang === 'en' ? cleanLine(ti.barkAndTrunkEn) : cleanLine(ti.barkAndTrunkMr || ti.barkAndTrunkEn);
    const leaves = lang === 'en' ? cleanLine(ti.leavesPatternEn) : cleanLine(ti.leavesPatternMr || ti.leavesPatternEn);
    const crown = lang === 'en' ? cleanLine(ti.crownAndHabitEn) : cleanLine(ti.crownAndHabitMr || ti.crownAndHabitEn);
    const flFr = lang === 'en' ? cleanLine(ti.flowersAndFruitEn) : cleanLine(ti.flowersAndFruitMr || ti.flowersAndFruitEn);
    if (bark) idLines.push(lang === 'mr' ? `• खोड व साल: ${bark}` : lang === 'hi' ? `• तना व छाल: ${bark}` : `• Bark & Trunk: ${bark}`);
    if (leaves) idLines.push(lang === 'mr' ? `• पानांची रचना: ${leaves}` : lang === 'hi' ? `• पत्तियों की बनावट: ${leaves}` : `• Leaves Pattern: ${leaves}`);
    if (crown) idLines.push(lang === 'mr' ? `• वृक्षाचा विस्तार: ${crown}` : lang === 'hi' ? `• वृक्ष का आकार: ${crown}` : `• Crown & Habit: ${crown}`);
    if (flFr) idLines.push(lang === 'mr' ? `• फुले व फळे: ${flFr}` : lang === 'hi' ? `• फूल व फल: ${flFr}` : `• Flowers & Fruit: ${flFr}`);
  } else {
    const diag = localizeField(species.keyDiagnosticFeatures, lang);
    if (diag) {
      idLines.push(
        lang === 'mr'
          ? `• प्रमुख ओळख लक्षणे: ${diag}`
          : lang === 'hi'
          ? `• प्रमुख पहचान लक्षण: ${diag}`
          : `• Key Diagnostic Features: ${diag}`
      );
    }
    if (!isFungiAlgae && !isClimber) {
      const ligule = localizeField(species.ligule, lang);
      const auricle = localizeField(species.auricle, lang);
      const collar = localizeField(species.collar, lang);
      if (ligule) idLines.push(lang === 'mr' ? `• लिग्युल (Ligule): ${ligule}` : lang === 'hi' ? `• लिग्यूल (Ligule): ${ligule}` : `• Ligule: ${ligule}`);
      if (auricle) idLines.push(lang === 'mr' ? `• ऑरिकल (Auricle): ${auricle}` : lang === 'hi' ? `• ऑरिकल (Auricle): ${auricle}` : `• Auricle: ${auricle}`);
      if (collar) idLines.push(lang === 'mr' ? `• कॉलर (Collar): ${collar}` : lang === 'hi' ? `• कॉलर (Collar): ${collar}` : `• Collar: ${collar}`);
      idLines.push(
        lang === 'mr'
          ? `• पानाचा स्पर्श: ${getLeafFeelLabel(species.leafBladeFeel, lang)}`
          : lang === 'hi'
          ? `• पत्ते का स्पर्श: ${getLeafFeelLabel(species.leafBladeFeel, lang)}`
          : `• Leaf Blade Feel: ${getLeafFeelLabel(species.leafBladeFeel, lang)}`
      );
    }
  }

  // Sensory clues
  const aroma = pickLangText(enhanced.crushedAroma, lang);
  const sap = pickLangText(enhanced.sapOrLatex, lang);
  const stemCs = pickLangText(enhanced.stemCrossSection, lang);
  if (aroma) idLines.push(lang === 'mr' ? `• वास (चुरडल्यावर): ${aroma}` : lang === 'hi' ? `• सुगंध / गंध: ${aroma}` : `• Crushed Aroma: ${aroma}`);
  if (sap) idLines.push(lang === 'mr' ? `• चीक / रस: ${sap}` : lang === 'hi' ? `• दूध / रस: ${sap}` : `• Sap / Latex: ${sap}`);
  if (stemCs) idLines.push(lang === 'mr' ? `• खोड / काडी रचना: ${stemCs}` : lang === 'hi' ? `• तने की बनावट: ${stemCs}` : `• Stem Cross-Section: ${stemCs}`);

  if (isLegume) {
    if (species.podCharacteristics) {
      idLines.push(
        lang === 'mr'
          ? `• शेंगा वैशिष्ट्ये: ${localizeField(species.podCharacteristics, lang)}`
          : lang === 'hi'
          ? `• फली की विशेषताएँ: ${localizeField(species.podCharacteristics, lang)}`
          : `• Pod Characteristics: ${cleanLine(species.podCharacteristics)}`
      );
    }
    if (species.nitrogenFixation) {
      idLines.push(
        lang === 'mr'
          ? `• नत्र स्थिरीकरण: ${cleanLine(species.nitrogenFixation)}`
          : lang === 'hi'
          ? `• नाइट्रोजन स्थिरीकरण: ${cleanLine(species.nitrogenFixation)}`
          : `• Nitrogen Fixation: ${cleanLine(species.nitrogenFixation)}`
      );
    }
  }
  if (isClimber && (species.hostTreesMr || species.hostTreesEn)) {
    const hosts = lang === 'en' ? cleanLine(species.hostTreesEn || species.hostTreesMr) : cleanLine(species.hostTreesMr || species.hostTreesEn);
    idLines.push(lang === 'mr' ? `• आश्रयदाते वृक्ष: ${hosts}` : lang === 'hi' ? `• आश्रयदाता वृक्ष: ${hosts}` : `• Host Trees: ${hosts}`);
  }
  if ((isClimber || isFungiAlgae) && (species.substrateMr || species.substrateEn)) {
    const sub = lang === 'en' ? cleanLine(species.substrateEn || species.substrateMr) : cleanLine(species.substrateMr || species.substrateEn);
    idLines.push(lang === 'mr' ? `• वाढण्याचे माध्यम: ${sub}` : lang === 'hi' ? `• उगने का माध्यम: ${sub}` : `• Growing Substrate: ${sub}`);
  }
  sections.push(idLines.join('\n'));

  // 4. Palatability, Taste & Forage / Grazing Notes
  const forageLines: string[] = [
    lang === 'mr'
      ? '🌾 चारा प्रत, चव व पोषणमूल्य'
      : lang === 'hi'
      ? '🌾 चारा गुणवत्ता, स्वाद एवं पोषण'
      : '🌾 Palatability, Taste & Grazing Profile',
    lang === 'mr'
      ? `• चारा प्रत: ${palatabilityLabel}`
      : lang === 'hi'
      ? `• चारा गुणवत्ता: ${palatabilityLabel}`
      : `• Palatability: ${palatabilityLabel}`
  ];
  const nutVal = localizeField(species.nutritiveValue, lang);
  if (nutVal) {
    forageLines.push(
      lang === 'mr' ? `• पोषणमूल्य: ${nutVal}` : lang === 'hi' ? `• पोषण मूल्य: ${nutVal}` : `• Nutritive Value: ${nutVal}`
    );
  }
  const leafTaste = lang === 'en' ? cleanLine(tasteProfile.leafTaste.en) : cleanLine(tasteProfile.leafTaste.mr);
  const seedTaste = lang === 'en' ? cleanLine(tasteProfile.seedTaste.en) : cleanLine(tasteProfile.seedTaste.mr);
  const tasteTip = lang === 'en' ? cleanLine(tasteProfile.diagnosticTip.en) : cleanLine(tasteProfile.diagnosticTip.mr);
  if (leafTaste) {
    forageLines.push(
      lang === 'mr' ? `• पानांची चव / तपासणी: ${leafTaste}` : lang === 'hi' ? `• पत्तों का स्वाद / जाँच: ${leafTaste}` : `• Leaf Taste / Check: ${leafTaste}`
    );
  }
  if (seedTaste) {
    forageLines.push(
      lang === 'mr' ? `• बियांची चव / टीप: ${seedTaste}` : lang === 'hi' ? `• बीजों का स्वाद / टिप: ${seedTaste}` : `• Seed Taste / Note: ${seedTaste}`
    );
  }
  if (tasteTip) {
    forageLines.push(
      lang === 'mr' ? `• क्षेत्रीय टीप: ${tasteTip}` : lang === 'hi' ? `• क्षेत्रीय टिप: ${tasteTip}` : `• Field Tip: ${tasteTip}`
    );
  }
  const grazingResp = pickLangText(enhanced.grazingResponse, lang);
  const fireResp = pickLangText(enhanced.fireResponse, lang);
  if (grazingResp) {
    forageLines.push(
      lang === 'mr' ? `• चराई प्रतिसाद: ${grazingResp}` : lang === 'hi' ? `• चराई प्रतिक्रिया: ${grazingResp}` : `• Grazing Response: ${grazingResp}`
    );
  }
  if (fireResp) {
    forageLines.push(
      lang === 'mr' ? `• वणवा प्रतिसाद: ${fireResp}` : lang === 'hi' ? `• वनाग्नि प्रतिक्रिया: ${fireResp}` : `• Fire Response: ${fireResp}`
    );
  }
  sections.push(forageLines.join('\n'));

  // 5. Phenology, Seed & Propagation / Restoration
  const phenologyLines: string[] = [
    lang === 'mr'
      ? '📅 फुलोरा, बियाणे व पुनरुज्जीवन'
      : lang === 'hi'
      ? '📅 पुष्पन, बीज संग्रह एवं रोपण'
      : '📅 Phenology, Seed & Propagation'
  ];
  if (flowering) {
    phenologyLines.push(
      lang === 'mr' ? `• फुलोरा काळ: ${flowering}` : lang === 'hi' ? `• फूल आने का समय: ${flowering}` : `• Flowering Season: ${flowering}`
    );
  }
  if (seedHarvest) {
    phenologyLines.push(
      lang === 'mr' ? `• बीज संकलन काळ: ${seedHarvest}` : lang === 'hi' ? `• बीज संग्रह समय: ${seedHarvest}` : `• Seed Harvest Window: ${seedHarvest}`
    );
  }
  if (seedDesc) {
    phenologyLines.push(
      lang === 'mr' ? `• बीज / फळ रचना: ${seedDesc}` : lang === 'hi' ? `• बीज / फल विवरण: ${seedDesc}` : `• Seed / Fruit Morphology: ${seedDesc}`
    );
  }
  if (seedChars) {
    phenologyLines.push(
      lang === 'mr' ? `• बीज वैशिष्ट्ये व प्रसार: ${seedChars}` : lang === 'hi' ? `• बीज गुण एवं प्रसार: ${seedChars}` : `• Seed Characteristics: ${seedChars}`
    );
  }
  const propMethod = pickLangText(enhanced.propagationMethod, lang);
  const sowingRate = pickLangText(enhanced.sowingRateOrSpacing, lang);
  const germTip = pickLangText(enhanced.germinationTip, lang);
  if (propMethod) {
    phenologyLines.push(
      lang === 'mr' ? `• लागवड / प्रसार पद्धत: ${propMethod}` : lang === 'hi' ? `• रोपण / प्रसार विधि: ${propMethod}` : `• Propagation Method: ${propMethod}`
    );
  }
  if (sowingRate) {
    phenologyLines.push(
      lang === 'mr' ? `• पेरणी प्रमाण / अंतर: ${sowingRate}` : lang === 'hi' ? `• बुवाई दर / दूरी: ${sowingRate}` : `• Sowing Rate / Spacing: ${sowingRate}`
    );
  }
  if (germTip) {
    phenologyLines.push(
      lang === 'mr' ? `• उगवण टीप: ${germTip}` : lang === 'hi' ? `• अंकुरण टिप: ${germTip}` : `• Germination Tip: ${germTip}`
    );
  }
  sections.push(phenologyLines.join('\n'));

  // 6. Habitat, Distribution & Pench Wildlife Value
  const ecoLines: string[] = [
    lang === 'mr'
      ? '🦌 अधिवास व पेंच वन्यजीव उपयोग'
      : lang === 'hi'
      ? '🦌 आवास एवं पेंच वन्यजीव उपयोग'
      : '🦌 Habitat & Pench Wildlife Value'
  ];
  const habitat = localizeField(species.habitat, lang);
  const dist = localizeField(species.distributionInMH, lang);
  const microHab = pickLangText(enhanced.penchMicroHabitats, lang);
  const soilLight = pickLangText(enhanced.soilAndLight, lang);
  const drought = pickLangText(enhanced.droughtTolerance, lang);
  if (habitat) ecoLines.push(lang === 'mr' ? `• अधिवास: ${habitat}` : lang === 'hi' ? `• आवास: ${habitat}` : `• Habitat: ${habitat}`);
  if (microHab) ecoLines.push(lang === 'mr' ? `• पेंचमधील क्षेत्रे: ${microHab}` : lang === 'hi' ? `• पेंच के क्षेत्र: ${microHab}` : `• Pench Micro-Habitats: ${microHab}`);
  if (soilLight) ecoLines.push(lang === 'mr' ? `• माती व सूर्यप्रकाश: ${soilLight}` : lang === 'hi' ? `• मिट्टी व धूप: ${soilLight}` : `• Soil & Light: ${soilLight}`);
  if (drought) ecoLines.push(lang === 'mr' ? `• दुष्काळ सहनशीलता: ${drought}` : lang === 'hi' ? `• सूखा सहनशीलता: ${drought}` : `• Drought Tolerance: ${drought}`);
  if (dist) ecoLines.push(lang === 'mr' ? `• महाराष्ट्रातील प्रसार: ${dist}` : lang === 'hi' ? `• महाराष्ट्र में विस्तार: ${dist}` : `• Distribution in MH: ${dist}`);

  if (wildlifeLists.animals.length > 0) {
    ecoLines.push(
      lang === 'mr'
        ? `• वन्यप्राणी: ${wildlifeLists.animals.join(', ')}`
        : lang === 'hi'
        ? `• वन्यजीव: ${wildlifeLists.animals.join(', ')}`
        : `• Wildlife / Mammals: ${wildlifeLists.animals.join(', ')}`
    );
  }
  if (wildlifeLists.birds.length > 0) {
    ecoLines.push(
      lang === 'mr'
        ? `• पक्षी: ${wildlifeLists.birds.join(', ')}`
        : lang === 'hi'
        ? `• पक्षी: ${wildlifeLists.birds.join(', ')}`
        : `• Birds: ${wildlifeLists.birds.join(', ')}`
    );
  }
  if (wildlifeLists.insects.length > 0) {
    ecoLines.push(
      lang === 'mr'
        ? `• कीटक व परागीभवन: ${wildlifeLists.insects.join(', ')}`
        : lang === 'hi'
        ? `• कीट व परागण: ${wildlifeLists.insects.join(', ')}`
        : `• Insects & Pollinators: ${wildlifeLists.insects.join(', ')}`
    );
  }
  if (wildlifeLists.reptiles.length > 0) {
    ecoLines.push(
      lang === 'mr'
        ? `• सरपटणारे प्राणी / सूक्ष्म आश्रय: ${wildlifeLists.reptiles.join(', ')}`
        : lang === 'hi'
        ? `• सरीसृप / सूक्ष्म आश्रय: ${wildlifeLists.reptiles.join(', ')}`
        : `• Reptiles / Shelter: ${wildlifeLists.reptiles.join(', ')}`
    );
  }
  if (wildlifeLists.howUseful) {
    ecoLines.push(
      lang === 'mr'
        ? `• परिसंस्था व वन्यजीव भूमिका: ${cleanLine(wildlifeLists.howUseful)}`
        : lang === 'hi'
        ? `• पारिस्थितिकी भूमिका: ${cleanLine(wildlifeLists.howUseful)}`
        : `• Ecological Value: ${cleanLine(wildlifeLists.howUseful)}`
    );
  } else if (species.ecologicalRole) {
    ecoLines.push(
      lang === 'mr'
        ? `• परिसंस्था भूमिका: ${localizeField(species.ecologicalRole, lang)}`
        : lang === 'hi'
        ? `• पारिस्थितिकी भूमिका: ${localizeField(species.ecologicalRole, lang)}`
        : `• Ecological Role: ${cleanLine(species.ecologicalRole)}`
    );
  }
  const herbNote = pickLangText(enhanced.herbivoreAndButterflyNote, lang);
  if (herbNote) {
    ecoLines.push(
      lang === 'mr' ? `• फुलपाखरू / तृणभक्षी टीप: ${herbNote}` : lang === 'hi' ? `• तितली / शाकाहारी नोट: ${herbNote}` : `• Host / Herbivore Note: ${herbNote}`
    );
  }
  const mgmtNote = pickLangText(enhanced.legalOrManagementNote, lang);
  if (mgmtNote) {
    ecoLines.push(
      lang === 'mr' ? `• व्यवस्थापन टीप: ${mgmtNote}` : lang === 'hi' ? `• प्रबंधन नोट: ${mgmtNote}` : `• Management Note: ${mgmtNote}`
    );
  }
  sections.push(ecoLines.join('\n'));

  // 7. Weed Impact & Control (for weeds)
  if (isWeed && (species.weedImpactMr || species.weedImpactEn || species.weedControlMr || species.weedControlEn)) {
    const weedLines: string[] = [
      lang === 'mr'
        ? '🚫 तण परिणाम व नियंत्रण उपाय'
        : lang === 'hi'
        ? '🚫 खरपतवार प्रभाव एवं नियंत्रण'
        : '🚫 Weed Impact & Management'
    ];
    const impact = lang === 'en' ? cleanLine(species.weedImpactEn || species.weedImpactMr) : cleanLine(species.weedImpactMr || species.weedImpactEn);
    const control = lang === 'en' ? cleanLine(species.weedControlEn || species.weedControlMr) : cleanLine(species.weedControlMr || species.weedControlEn);
    if (impact) weedLines.push(lang === 'mr' ? `• दुष्परिणाम: ${impact}` : lang === 'hi' ? `• दुष्प्रभाव: ${impact}` : `• Ecological Impact: ${impact}`);
    if (control) weedLines.push(lang === 'mr' ? `• नियंत्रण पद्धत: ${control}` : lang === 'hi' ? `• नियंत्रण उपाय: ${control}` : `• Control Method: ${control}`);
    sections.push(weedLines.join('\n'));
  }

  // 8. Medicinal / Ethnobotanical Uses (when present) + Short Disclaimer
  const partsUsed = lang === 'en' ? cleanLine(species.partsUsed) : cleanLine(species.partsUsedMr || species.partsUsed);
  const medUses = lang === 'en' ? cleanLine(species.medicinalUses) : cleanLine(species.medicinalUsesMr || species.medicinalUses);
  const prepMethod = lang === 'en' ? cleanLine(species.preparationMethod) : cleanLine(species.preparationMethodMr || species.preparationMethod);
  if (partsUsed || medUses || prepMethod) {
    const medLines: string[] = [
      lang === 'mr'
        ? '🩺 पारंपरिक व औषधी उपयोग'
        : lang === 'hi'
        ? '🩺 पारंपरिक एवं औषधीय उपयोग'
        : '🩺 Traditional & Medicinal Uses'
    ];
    if (partsUsed) medLines.push(lang === 'mr' ? `• उपयोगी भाग: ${partsUsed}` : lang === 'hi' ? `• उपयोगी भाग: ${partsUsed}` : `• Parts Used: ${partsUsed}`);
    if (medUses) medLines.push(lang === 'mr' ? `• औषधी उपयोग: ${medUses}` : lang === 'hi' ? `• औषधीय उपयोग: ${medUses}` : `• Uses: ${medUses}`);
    if (prepMethod) medLines.push(lang === 'mr' ? `• पारंपरिक वापर पद्धत: ${prepMethod}` : lang === 'hi' ? `• पारंपरिक विधि: ${prepMethod}` : `• Traditional Preparation: ${prepMethod}`);
    if (species.ailmentsTreated && species.ailmentsTreated.length > 0) {
      medLines.push(
        lang === 'mr'
          ? `• संबंधित विकार: ${species.ailmentsTreated.join(', ')}`
          : lang === 'hi'
          ? `• संबंधित उपयोग क्षेत्र: ${species.ailmentsTreated.join(', ')}`
          : `• Traditional Indications: ${species.ailmentsTreated.join(', ')}`
      );
    }
    medLines.push(
      lang === 'mr'
        ? 'ℹ️ सूचना: औषधी माहिती शैक्षणिक संदर्भासाठी ऑनलाइन व वनस्पतीशास्त्रीय स्रोतांतून संकलित आहे; स्वतः उपचार करण्यापूर्वी तज्ज्ञ वैद्यांचा सल्ला घ्यावा.'
        : lang === 'hi'
        ? 'ℹ️ अस्वीकरण: औषधीय जानकारी केवल शैक्षणिक संदर्भ हेतु ऑनलाइन व वनस्पति स्रोतों से संकलित है; बिना योग्य चिकित्सक/वैद्य की सलाह के उपयोग जोखिमपूर्ण हो सकता है।'
        : 'ℹ️ Disclaimer: Medicinal information is compiled from botanical/online sources for educational reference only and may carry risk—consult a qualified healthcare practitioner before use.'
    );
    sections.push(medLines.join('\n'));
  }

  // 9. Closest Look-Alikes
  const lookAlikeLines: string[] = [];
  if (enhanced.lookAlikeDiff) {
    lookAlikeLines.push(
      `• ${pickLangText(enhanced.lookAlikeDiff.targetCommonName, lang)} (${enhanced.lookAlikeDiff.targetScientificName}): ${pickLangText(enhanced.lookAlikeDiff.onePointDiff, lang)}`
    );
  }
  for (const match of lookAlikes) {
    const mName = getLocalizedSpeciesName(match.species, lang);
    const reason = lang === 'mr' ? match.reasonMr : lang === 'hi' ? match.reasonHi : match.reasonEn;
    if (!lookAlikeLines.some((l) => l.includes(match.species.scientificName))) {
      lookAlikeLines.push(`• ${mName} (${match.species.scientificName}) — ${reason}`);
    }
  }
  if (lookAlikeLines.length > 0) {
    sections.push(
      [
        lang === 'mr'
          ? '👀 सारख्या दिसणाऱ्या प्रजाती (Look-Alikes)'
          : lang === 'hi'
          ? '👀 मिलती-जुलती प्रजातियाँ (Look-Alikes)'
          : '👀 Closest Look-Alikes (Do Not Confuse)',
        ...lookAlikeLines.slice(0, 3)
      ].join('\n')
    );
  }

  // 10. Verified Reference Link & Attribution Footer
  const powoRef = enhanced.references.find((r) => r.id === 'powo') || enhanced.references[0];
  const footerLines: string[] = [];
  if (powoRef?.url) {
    footerLines.push(
      lang === 'mr'
        ? `🔗 शास्त्रीय संदर्भ (${powoRef.shortTag}): ${powoRef.url}`
        : lang === 'hi'
        ? `🔗 वैज्ञानिक संदर्भ (${powoRef.shortTag}): ${powoRef.url}`
        : `🔗 Botanical Reference (${powoRef.shortTag}): ${powoRef.url}`
    );
  }
  footerLines.push('━━━━━━━━━━━━━━━━━━━━');
  footerLines.push('Flora and Grassland (Pench)');
  footerLines.push('Compiled by Govind Mendhe (govind.mendhe@gmail.com)');
  sections.push(footerLines.join('\n'));

  return {
    title,
    text: sections.join('\n\n')
  };
}
