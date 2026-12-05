/**
 * Offline Botanical Intelligence Engine for Flora and Grassland (Pench)
 *
 * Provides verified, structured field-ready species enrichment for all 404+ species
 * completely offline (zero API calls, zero quota usage) in Marathi, Hindi, and English:
 *  1. Conservation, Origin, IUCN Status, Fire & Grazing Response
 *  2. 5-Second Quick Field Spotter + Sensory Clues (Aroma, Sap/Latex, Stem Cross-Section)
 *  3. Exact 1-Point Look-Alike Difference (Pench field pairs)
 *  4. Pench Micro-Habitat Zones, Preferred Soil/Light & Meadow Restoration / Sowing Guide
 *  5. Regional/Gondi Vernacular Names, Botanical Synonyms & Herbivore/Butterfly Host Links
 *  6. Verified Scientific Authority Reference Links (POWO Kew, IBP, GBIF, iNaturalist, BSI)
 */

import { GrassSpecies, Language } from '../types';

export interface TrilingualText {
  mr: string;
  hi: string;
  en: string;
}

export interface LookAlikeDiffRule {
  targetScientificName: string;
  targetCommonName: TrilingualText;
  onePointDiff: TrilingualText;
}

export interface ReferenceLink {
  id: 'powo' | 'ibp' | 'gbif' | 'inat' | 'bsi';
  label: string;
  shortTag: string;
  url: string;
}

export interface SpeciesEnhancedProfile {
  // 1. Conservation, Origin & Disturbance
  nativeStatus: TrilingualText;
  nativeTone: 'native' | 'endemic' | 'naturalized' | 'invasive';
  iucnCode: 'CR' | 'EN' | 'VU' | 'NT' | 'LC' | 'DD' | 'NE';
  iucnLabel: TrilingualText;
  legalOrManagementNote: TrilingualText;
  fireResponse: TrilingualText;
  grazingResponse: TrilingualText;

  // 2. Quick Field Spotter & Sensory Clues
  quickSpotterClues: TrilingualText[]; // 3 rapid visual checks
  crushedAroma: TrilingualText;
  sapOrLatex: TrilingualText;
  stemCrossSection: TrilingualText;
  lookAlikeDiff: LookAlikeDiffRule | null;

  // 3. Pench Micro-Habitat, Soil & Restoration / Propagation
  penchMicroHabitats: TrilingualText;
  soilAndLight: TrilingualText;
  droughtTolerance: TrilingualText;
  restorationTitle: TrilingualText;
  seedCollectionWindow: TrilingualText;
  propagationMethod: TrilingualText;
  sowingRateOrSpacing: TrilingualText;
  germinationTip: TrilingualText;

  // 4. Vernacular / Gondi, Synonyms & Wildlife Links
  tribalAndRegionalNames: string[];
  scientificSynonyms: string[];
  authorCitation?: string;
  herbivoreAndButterflyNote: TrilingualText;

  // 5. Verified Authority References
  references: ReferenceLink[];
}

interface CuratedSpeciesOverride {
  nativeTone?: 'native' | 'endemic' | 'naturalized' | 'invasive';
  iucnCode?: 'CR' | 'EN' | 'VU' | 'NT' | 'LC' | 'DD' | 'NE';
  legalOrManagementNote?: TrilingualText;
  fireResponse?: TrilingualText;
  grazingResponse?: TrilingualText;
  quickSpotterClues?: TrilingualText[];
  crushedAroma?: TrilingualText;
  sapOrLatex?: TrilingualText;
  stemCrossSection?: TrilingualText;
  lookAlikeDiff?: LookAlikeDiffRule;
  penchMicroHabitats?: TrilingualText;
  soilAndLight?: TrilingualText;
  droughtTolerance?: TrilingualText;
  seedCollectionWindow?: TrilingualText;
  propagationMethod?: TrilingualText;
  sowingRateOrSpacing?: TrilingualText;
  germinationTip?: TrilingualText;
  tribalAndRegionalNames?: string[];
  scientificSynonyms?: string[];
  authorCitation?: string;
  herbivoreAndButterflyNote?: TrilingualText;
}

const tl = (mr: string, hi: string, en: string): TrilingualText => ({ mr, hi, en });

/**
 * Curated high-precision overrides for signature Pench Tiger Reserve grasses,
 * trees, legumes, medicinal plants, and priority invasive weeds.
 */
const CURATED_OVERRIDES: Record<string, CuratedSpeciesOverride> = {
  'themeda triandra': {
    nativeTone: 'native',
    iucnCode: 'LC',
    fireResponse: tl(
      'अग्नि-अनुकूल — नियंत्रित वणव्यानंतर मुळांतून वेगाने नवे हिरवे फुटवे येतात',
      'अग्नि-अनुकूल — नियंत्रित दावानल के बाद जड़ों से तेजी से नए अंकुर फूटते हैं',
      'Fire-adapted — resprouts vigorously from basal crown after controlled cool burns'
    ),
    grazingResponse: tl(
      'घटणारी प्रजाती (Decreaser) — अतिचराईत प्रमाण वेगाने कमी होते; संतुलित कुरण आरोग्याचे निदर्शक',
      'घटने वाली प्रजाति (Decreaser) — अत्यधिक चराई में तेजी से कम होती है; स्वस्थ चरागाह का सूचक',
      'Decreaser — declines under heavy grazing; primary bio-indicator of healthy Pench meadows'
    ),
    quickSpotterClues: [
      tl('वाळताना लालसर-तांबूस होणारे नावेच्या आकाराचे स्पॅथ (Spathes)', 'सूखने पर लाल-ताम्र रंग के नाव जैसे स्पैथ (Spathes)', 'Boat-shaped spathes turning distinctive russet-red when maturing'),
      tl('गुच्छात अडकलेले काळे-तपकिरी वळणदार कुसळे (Twisted awns)', 'गुच्छों में मुड़े हुए गहरे भूरे-काले शूक (Twisted awns)', 'Clustered spikelets with dark, twisted hygroscopic awns'),
      tl('दाट झुबकेदार गवत आणि कोवळ्या पानांवर किंचित गोडसर चव', 'घना गुच्छेदार पौधा और कोमल पत्तियों का हल्का मीठा स्वाद', 'Dense tufted perennial tussock with mildly sweet tender blades')
    ],
    crushedAroma: tl('सौम्य गोडसर हिरव्या गवताचा वास', 'हल्की मीठी हरी घास की गंध', 'Mild sweet fresh-grass scent'),
    sapOrLatex: tl('स्वच्छ, पातळ रस (चीक नाही)', 'स्वच्छ, पतला रस (दूधिया लेटेक्स नहीं)', 'Clear watery sap (no latex)'),
    stemCrossSection: tl('गोल ते किंचित चपटा, भरीव ते पोकळ काडी', 'गोल से हल्का चपटा डंठल (Culm)', 'Terete to slightly compressed culm'),
    lookAlikeDiff: {
      targetScientificName: 'Themeda quadrivalvis',
      targetCommonName: tl('गोंडळ / बोंगरा (Themeda quadrivalvis)', 'गोंडल (Themeda quadrivalvis)', 'Kangaroo Grass Annual (Themeda quadrivalvis)'),
      onePointDiff: tl(
        'थेमेडा ट्रायअँड्रा बहुवर्षीय असून खालच्या स्पॅथवर ट्युबरकल केस नसतात; क्वाड्रीव्हॅल्विस एकवर्षीय असून स्पॅथवर सोनेरी काटेरी केस असतात.',
        'थेमेडा ट्रायएंड्रा बहुवर्षीय है और स्पैथ चिकने होते हैं; क्वाड्रिवैल्विस वार्षिक है और स्पैथ पर सुनहरे बाल होते हैं।',
        'T. triandra is a stout perennial with smooth/sparsely hairy spathes; T. quadrivalvis is an annual with dense golden tubercle-based hairs on involucral spikelets.'
      )
    },
    penchMicroHabitats: tl('खुली कुरणे (चौर), विरळ साग-मिश्र जंगलाच्या कडा', 'खुले घास के मैदान (चौर), विरल सागौन वन किनारे', 'Open Pench meadows (Chaur) & open teak-mixed glades'),
    soilAndLight: tl('मध्यम काळी ते मुरमाड निचऱ्याची जमीन · पूर्ण सूर्यप्रकाश', 'मध्यम काली से मुरम जल-निकास वाली मिट्टी · पूर्ण धूप', 'Well-drained loam to murrum clay · Full sunlight'),
    droughtTolerance: tl('उच्च (खोल तंतुमय मुळे)', 'उच्च (गहरी रेशेदार जड़ें)', 'High (deep fibrous rootstock)'),
    seedCollectionWindow: tl('ऑक्टोबर उत्तरार्ध – डिसेंबर पूर्वार्ध', 'अक्टूबर उत्तरार्ध – दिसंबर पूर्वार्ध', 'Late October – Early December'),
    propagationMethod: tl('बीज पेरणी किंवा पावसाळ्यात मुळांचे तुकडे (Root Slips) लावणे', 'बीज बुवाई या मानसून में जड़-टुकड़े (Root Slips) रोपण', 'Direct seeding or monsoon root-slip division (higher survival)'),
    sowingRateOrSpacing: tl('8–10 kg/ha बीज किंवा 45×45 cm अंतरावर रोपे', '8–10 kg/ha बीज या 45×45 cm दूरी पर जड़-रोपण', '8–10 kg/ha seed or 45×45 cm root-slip spacing'),
    germinationTip: tl('बियांना 3–6 महिन्यांची सुप्तावस्था असते; उन्हात साठवलेले जुने बी पावसाच्या पहिल्या सरीनंतर उत्तम उगवते.', 'बीजों में 3–6 माह की सुप्तावस्था होती है; सूखे संग्रहित बीज मानसून की पहली बारिश में श्रेष्ठ उगते हैं।', 'Seeds have 3–6 month after-ripening dormancy; dry-stored seed germinates best after first monsoon showers.'),
    tribalAndRegionalNames: ['बुंगरा (विदर्भ)', 'बोंगरा (गोंडी/पेंच)', 'Red Oat Grass', 'लाल जई घास'],
    scientificSynonyms: ['Anthistiria imberbis Retz.', 'Themeda imberbis (Retz.) T.Cooke'],
    authorCitation: 'Forssk.',
    herbivoreAndButterflyNote: tl(
      'पावसाळा व हिवाळ्यात चितळ, सांबर आणि गव्याचे अत्यंत आवडते कोवळे खाद्य; Evening Brown व Bushbrown फुलपाखरांच्या अळ्यांचे यजमान गवत.',
      'मानसून व सर्दी में चीतल, सांभर और गौर का प्रमुख चारा; ईवनिंग ब्राउन व बुशब्राउन तितलियों के लार्वा का पोषक पौधा।',
      'Prime monsoon-to-winter forage for Chital, Sambar, and Gaur; larval host grass for Evening Brown & Bushbrown butterflies.'
    )
  },
  'dichanthium annulatum': {
    nativeTone: 'native',
    iucnCode: 'LC',
    fireResponse: tl(
      'अग्नि-सहनशील — हलक्या वणव्यानंतर गाठींतून (Nodes) लगेच हिरवी फूट होते',
      'अग्नि-सहनशील — हल्की आग के बाद गांठों (Nodes) से शीघ्र नई कोपलें आती हैं',
      'Fire-tolerant — regenerates swiftly from basal nodes after light surface fire'
    ),
    grazingResponse: tl(
      'चराई-सहनशील उत्कृष्ट चारा — नियमित चराईतही टिकते, परंतु अतिचराईत उंची खुंटते',
      'चराई-सहनशील उत्तम चारा — नियमित चराई में भी टिकाऊ, अतिचराई में वृद्धि रुकती है',
      'Grazing-resilient decreaser — withstands moderate grazing well, forms dense turf'
    ),
    quickSpotterClues: [
      tl('काडीच्या प्रत्येक पेरावर (Node) पांढऱ्या रेशमी केसांची स्पष्ट वलये', 'डंठल की प्रत्येक गांठ (Node) पर सफेद रेशमी बालों का छल्ला', 'Distinct ring of white silky hairs encircling every culm node'),
      tl('टोकावर 2 ते 9 जांभळट-हिरव्या उपफांद्यांचा (Sub-digitate racemes) तुरा', 'शीर्ष पर 2 से 9 बैंगनी-हरी शाखाओं का पंखे जैसा गुच्छा', '2–9 purplish-green sub-digitate racemes fanned at culm apex'),
      tl('खालच्या ग्लूमवर खळगा (Pit) नसतो — हात लावल्यास मऊ वाटतो', 'निचले ग्लूम पर गड्ढा (Pit) नहीं होता — स्पर्श में कोमल', 'Lower glume smooth without any circular pit (unlike Bothriochloa)')
    ],
    crushedAroma: tl('ताज्या गोडसर चाऱ्याचा सुगंध (सुगंधी तेल नाही)', 'ताजे मीठे चारे की गंध', 'Clean fresh fodder scent (non-aromatic)'),
    sapOrLatex: tl('स्वच्छ पातळ रस', 'स्वच्छ पतला रस', 'Clear watery sap'),
    stemCrossSection: tl('गोल, बारीक, बहुतेक भरीव हिरवी-जांभळट काडी', 'गोल, पतला, ठोस हरा-बैंगनी डंठल', 'Slender terete mostly solid green-purple culm'),
    lookAlikeDiff: {
      targetScientificName: 'Bothriochloa pertusa',
      targetCommonName: tl('गोड मारवेल / छिद्र मारवेल (Bothriochloa pertusa)', 'छोटी मारवेल (Bothriochloa pertusa)', 'Pitted Beard Grass (Bothriochloa pertusa)'),
      onePointDiff: tl(
        'मारवेल (Dichanthium annulatum) मध्ये ग्लूमवर खळगा नसतो; Bothriochloa pertusa मध्ये प्रत्येक ग्लूमच्या मध्यभागी स्पष्ट गोल खळगा (Pit) असतो.',
        'मारवेल (Dichanthium annulatum) के ग्लूम पर गड्ढा नहीं होता; Bothriochloa pertusa के ग्लूम के मध्य स्पष्ट गोल गड्ढा (Pit) होता है।',
        'D. annulatum has an unpitted lower glume; Bothriochloa pertusa always shows a distinct pinhole-like pit in the center of the lower glume.'
      )
    },
    penchMicroHabitats: tl('ओलावा असलेली खुली कुरणे, बंधाऱ्याच्या कडा व पठारी चौर', 'नमी वाले खुले मैदान, बांध के किनारे व पठारी चौर', 'Moist open meadows, bund margins & alluvial Pench chaurs'),
    soilAndLight: tl('काळी व मध्यम पोयट्याची जमीन · पूर्ण सूर्यप्रकाश', 'काली व मध्यम दोमट मिट्टी · पूर्ण सूर्यप्रकाश', 'Black cotton to medium loam · Full sun'),
    droughtTolerance: tl('उच्च', 'उच्च', 'High'),
    seedCollectionWindow: tl('ऑक्टोबर – डिसेंबर', 'अक्टूबर – दिसंबर', 'October – December'),
    propagationMethod: tl('बीज पेरणी (रेतीत मिसळून) किंवा पावसाळ्यात रूट स्लिप्स', 'बीज बुवाई (रेत मिलाकर) या मानसून में रूट स्लिप्स', 'Broadcast seed (mixed with dry sand) or monsoon root slips'),
    sowingRateOrSpacing: tl('4–6 kg/ha बीज · 30×30 cm रोप अंतर', '4–6 kg/ha बीज · 30×30 cm पौध दूरी', '4–6 kg/ha seed · 30×30 cm tussock spacing'),
    germinationTip: tl('बिया अत्यंत हलक्या व केसाळ असल्याने 1:3 प्रमाणात कोरडी वाळू मिसळून वरच्या 0.5 cm थरातच पेरा.', 'बीज हल्के व रोएंदार होते हैं, अतः 1:3 सूखी रेत मिलाकर मात्र 0.5 cm गहराई पर बोएं।', 'Fluffy seeds blow easily — mix 1:3 with dry sand and surface-sow (<0.5 cm depth).'),
    tribalAndRegionalNames: ['मारवेल (महाराष्ट्र)', 'करड (विदर्भ/मध्य भारत)', 'जिंगा (गोंडी/MP)', 'Marvel Grass'],
    scientificSynonyms: ['Andropogon annulatus Forssk.'],
    authorCitation: '(Forssk.) Stapf',
    herbivoreAndButterflyNote: tl(
      'चितळ, काळवीट, चौशिंगा व गव्याचे सर्वोत्तम पौष्टिक कुरण गवत; स्किपर व सॅटिरिडी फुलपाखरांचे महत्त्वाचे यजमान गवत.',
      'चीतल, काला हिरण, चौसिंगा और गौर का सर्वाधिक पौष्टिक चारा; स्किपर व सैटिरिडी तितलियों का प्रमुख पोषक।',
      'Top-tier palatable forage for Chital, Blackbuck, Four-horned Antelope & Gaur; key larval host for Skipper & Satyrid butterflies.'
    )
  },
  'heteropogon contortus': {
    nativeTone: 'native',
    iucnCode: 'LC',
    fireResponse: tl(
      'अत्यंत अग्नि-अनुकूल — वणव्यानंतर बियांचे टोक जमिनीत फिरून रुजते आणि उगवण वाढते',
      'अत्यंत अग्नि-अनुकूल — दावानल के बाद मुड़े शूक बीजों को मिट्टी में धंसाकर अंकुरण बढ़ाते हैं',
      'Highly fire-adapted — twisting hygroscopic awns drill seeds into ash-enriched soil'
    ),
    grazingResponse: tl(
      'वाढणारी प्रजाती (Increaser) — कोवळ्या अवस्थेत चराई होते, पण कुसळे आल्यावर प्राणी टाळतात',
      'बढ़ने वाली प्रजाति (Increaser) — कोमल अवस्था में चरते हैं, शूक आने पर पशु बचते हैं',
      'Increaser — grazed heavily when young, then avoided once sharp spear-like awns form'
    ),
    quickSpotterClues: [
      tl('एकमेकांत गुंतलेले 5–10 cm लांब काळे-तपकिरी वळणदार कुसळे (भाला गवत)', 'आपस में उलझे 5–10 cm लंबे गहरे भूरे मुड़े हुए भालाकार शूक', 'Tangled bundles of 5–10 cm dark twisted awns (Spear Grass)'),
      tl('कपड्यांना व प्राण्यांच्या केसांना चिकटणारी सुईसारखी टोकदार बीजे', 'कपड़ों और पशुओं के रोएं में चुभने वाले सुई जैसे नुकीले बीज', 'Needle-sharp bearded callus seeds that pierce clothing & fur'),
      tl('जून–ऑगस्टमध्ये कोवळी हिरवी पाने अत्यंत पौष्टिक व मऊ', 'जून–अगस्त में कोमल हरी पत्तियाँ अत्यंत पौष्टिक व मुलायम', 'Soft, highly nutritious foliage before flowering (June–August)')
    ],
    crushedAroma: tl('सौम्य सुक्या गवताचा वास', 'हल्की सूखी घास की गंध', 'Mild dry-straw scent'),
    sapOrLatex: tl('स्वच्छ रस', 'स्वच्छ रस', 'Clear sap'),
    stemCrossSection: tl('तळाशी चपटा व वरती गोलसर काडी', 'आधार पर चपटा और ऊपर गोल डंठल', 'Compressed at base, terete above'),
    lookAlikeDiff: {
      targetScientificName: 'Chrysopogon fulvus',
      targetCommonName: tl('डोंगरी / धोंगरा (Chrysopogon fulvus)', 'डोंगरी घास (Chrysopogon fulvus)', 'Golden Beard Grass (Chrysopogon fulvus)'),
      onePointDiff: tl(
        'कुसळीला एकाच दांड्यावर लांब वळणदार गुंतलेले भाले असतात; डोंगरी (Chrysopogon fulvus) ला पसरलेला मोकळा सोनेरी तुरा (Open panicle) असतो.',
        'कुसली में एकल स्पाइक पर लंबे मुड़े शूक होते हैं; डोंगरी (Chrysopogon fulvus) में फैला हुआ खुला सुनहरा पुष्पगुच्छ होता है।',
        'H. contortus has a single raceme with long tangled black awns; C. fulvus has an open golden-brown spreading panicle.'
      )
    },
    penchMicroHabitats: tl('मुरमाड टेकड्या, खडकाळ उतार, उघडी शुष्क कुरणे', 'मुरम की पहाड़ियाँ, पथरीले ढलान, शुष्क खुले मैदान', 'Gravelly murrum slopes, rocky ridges & dry Pench grasslands'),
    soilAndLight: tl('हलकी मुरमाड व खडकाळ जमीन · पूर्ण सूर्यप्रकाश', 'हल्की मुरम व पथरीली मिट्टी · पूर्ण धूप', 'Shallow stony/murrum soil · Full sun'),
    droughtTolerance: tl('अत्यंत उच्च (दुष्काळ-प्रतिरोधक)', 'अत्यंत उच्च (सूखा-प्रतिरोधी)', 'Very high (drought hardy)'),
    seedCollectionWindow: tl('ऑक्टोबर – डिसेंबर (हातमोजे वापरून)', 'अक्टूबर – दिसंबर (दस्ताने पहनकर)', 'October – December (wear gloves for awns)'),
    propagationMethod: tl('जमिनीवर हलकी फोकणी / बीज पेरणी (मातीची धूप रोखण्यासाठी उत्तम)', 'बीज छिटकाव (मृदा अपरदन रोकने के लिए सर्वोत्तम)', 'Surface broadcast seeding (excellent for slope stabilization)'),
    sowingRateOrSpacing: tl('6–8 kg/ha (तूसयुक्त बी)', '6–8 kg/ha (शूक सहित बीज)', '6–8 kg/ha awned seed'),
    germinationTip: tl('बियांचा नैसर्गिक वळणदार भाग ओलावा लागताच स्वतःच मातीत घुसतो; खोल नांगरणीची गरज नाही.', 'नमी मिलते ही मुड़ा हुआ शूक बीज को स्वतः मिट्टी में धंसा देता है; गहरी जुताई की आवश्यकता नहीं।', 'Hygroscopic awns self-bury seeds when moistened; no deep tillage needed.'),
    tribalAndRegionalNames: ['कुसळी (महाराष्ट्र)', 'सुखला / लांपा (विदर्भ/MP)', 'Black Spear Grass'],
    scientificSynonyms: ['Andropogon contortus L.'],
    authorCitation: '(L.) P.Beauv. ex Roem. & Schult.',
    herbivoreAndButterflyNote: tl(
      'पावसाळ्याच्या सुरुवातीस चितळ, नीलगाय व गव्याचे मुख्य खाद्य; उंच वाळलेल्या गवतात मोर, तितर व ससे लपण्यासाठी आश्रय घेतात.',
      'मानसून की शुरुआत में चीतल, नीलगाय व गौर का मुख्य भोजन; सूखे झुंड में मोर, तीतर व खरगोश आश्रय लेते हैं।',
      'Heavily grazed in early monsoon by Chital, Nilgai & Gaur; dry tussocks shelter Peafowl, Francolins & Indian Hare.'
    )
  },
  'cymbopogon martinii': {
    nativeTone: 'native',
    iucnCode: 'LC',
    fireResponse: tl('अग्नि-अनुकूल — तेलामुळे उन्हाळ्यात जलद पेट घेते, पण मुळांतून पुन्हा जोमाने उगवते', 'अग्नि-अनुकूल — सुगंधित तेल से गर्मी में तेजी से जलता है, पर जड़ों से पुनः उगता है', 'Fire-prone dry biomass due to essential oils, but rootstock resprouts vigorously'),
    grazingResponse: tl('कमी चराई (सुगंधामुळे वन्यप्राणी कोवळे असतानाच क्वचित खातात)', 'कम चराई (तेज सुगंध के कारण प्राणी केवल कोमल अंकुर ही कभी-कभी खाते हैं)', 'Low grazing pressure — aromatic oil deters heavy herbivory except young shoots'),
    quickSpotterClues: [
      tl('पान चुरडल्यास लगेच तीव्र गुलाब-लिंबू (Palmarosa / Geraniol) सुगंध', 'पत्ती मसलने पर तुरंत तेज गुलाब-नींबू (रोशा तेल) की खुशबू', 'Unmistakable strong rose-lemon (geraniol) scent when leaf is crushed'),
      tl('पानाचा तळ हृदयाकृती (Cordate / amplexicaul) असून काडीला वेढून बसतो', 'पत्ती का आधार हृदयाकार (Cordate) होकर डंठल को घेरे रहता है', 'Heart-shaped (cordate) leaf base clasping the culm'),
      tl('हिवाळ्यात तांबूस-गुलाबी होणारा उंच मोठा फांद्यांचा तुरा (1.5–2.5 m)', 'सर्दियों में ताम्र-लाल होने वाला ऊंचा सघन पुष्पगुच्छ (1.5–2.5 m)', 'Tall 1.5–2.5 m reddish-bronze winter panicle')
    ],
    crushedAroma: tl('तीव्र गुलाब-लिंबूसारखा सुगंध (रोशा तेल / Geraniol)', 'तेज गुलाब-नींबू सुगंध (पामारोजा / रोशा तेल)', 'Strong rose-citrus Palmarosa aroma (Geraniol)'),
    sapOrLatex: tl('स्वच्छ सुगंधी तेलकट रस', 'स्वच्छ सुगंधित तैलीय रस', 'Clear aromatic essential-oil sap'),
    stemCrossSection: tl('गोल, मजबूत, चकचकीत काडी', 'गोल, मजबूत, चिकना डंठल', 'Stout, smooth, terete culm'),
    lookAlikeDiff: {
      targetScientificName: 'Cymbopogon citratus',
      targetCommonName: tl('गवती चहा (Cymbopogon citratus)', 'लेमन ग्रास (Cymbopogon citratus)', 'Lemongrass (Cymbopogon citratus)'),
      onePointDiff: tl(
        'रोशा गवताचा (C. martinii) पानाचा तळ हृदयाकृती रुंद असून सुगंध गुलाबासारखा असतो; गवती चहाची पाने अरुंद व लिंबूच्या वासाची असतात.',
        'रोशा घास (C. martinii) की पत्ती का आधार चौड़ा हृदयाकार व गंध गुलाब जैसी होती है; लेमन ग्रास संकरी व नींबू की गंध वाली होती है।',
        'C. martinii has broad heart-shaped clasping leaf bases and rose-like scent; C. citratus has narrow tapering leaf bases and pure lemon scent.'
      )
    },
    penchMicroHabitats: tl('सागवान उतार, खडकाळ जंगल कडा, उघडे पठार', 'सागौन ढलान, पथरीले वन किनारे, खुले पठार', 'Teak slopes, rocky forest margins & sunny Pench plateaus'),
    soilAndLight: tl('मुरमाड, खडकाळ ते मध्यम काळी जमीन · पूर्ण सूर्यप्रकाश', 'मुरम, पथरीली से मध्यम काली मिट्टी · पूर्ण धूप', 'Well-drained murrum/rocky loam · Full sun'),
    droughtTolerance: tl('उच्च', 'उच्च', 'High'),
    seedCollectionWindow: tl('नोव्हेंबर – जानेवारी', 'नवंबर – जनवरी', 'November – January'),
    propagationMethod: tl('रोपवाटिकेतून रोपे किंवा पावसाळ्यात रूट स्लिप्स', 'नर्सरी पौध या मानसून में जड़-टुकड़े (Root Slips)', 'Nursery seedlings or monsoon root-slip clumps'),
    sowingRateOrSpacing: tl('2.5–4 kg/ha बीज · 60×45 cm अंतर', '2.5–4 kg/ha बीज · 60×45 cm दूरी', '2.5–4 kg/ha seed · 60×45 cm spacing'),
    germinationTip: tl('बिया हलक्या असल्याने मातीवर वरवर पेरून हलके पाणी द्या; 7–10 दिवसांत उगवण होते.', 'बीज हल्के होते हैं; सतह पर बोकर हल्की सिंचाई करें, 7–10 दिन में अंकुरण होता है।', 'Surface-sow lightly with mist watering; germinates in 7–10 days.'),
    tribalAndRegionalNames: ['रोशा / तिखाडी (विदर्भ/पेंच)', 'रूसा घास (गोंडी/MP)', 'Palmarosa Grass'],
    scientificSynonyms: ['Andropogon martinii Roxb.'],
    authorCitation: '(Roxb.) W.Watson',
    herbivoreAndButterflyNote: tl(
      'दाट उंच झुबके लांडोर, तितर, लहान सस्तन व वाघ-बिबट्यासाठी उत्कृष्ट आडोसा (Cover) देतात; मधमाशा परागकण गोळा करतात.',
      'घने ऊंचे झुंड मोर, तीतर व मांसाहारियों के लिए उत्कृष्ट आड़ (Cover) देते हैं; मधुमक्खियाँ पराग एकत्र करती हैं।',
      'Tall dense tussocks provide crucial concealment cover for Peafowl, Francolins, and stalk-hunting felids; bees visit panicles.'
    )
  },
  'tectona grandis': {
    nativeTone: 'native',
    iucnCode: 'EN',
    legalOrManagementNote: tl(
      'IUCN: संकटापन्न (Endangered — नैसर्गिक वन्य लोकसंख्या) · वन अधिनियम अंतर्गत राखीव इमारती वृक्ष',
      'IUCN: संकटग्रस्त (Endangered — प्राकृतिक वन्य आबादी) · वन अधिनियम के अंतर्गत संरक्षित वृक्ष',
      'IUCN Endangered (wild populations) · Regulated reserved timber species under Forest Act'
    ),
    fireResponse: tl('अग्नि-प्रतिरोधक — जाड सालीमुळे प्रौढ वृक्ष वणव्यात टिकतात व बियांची सुप्तावस्था तुटून उगवण सुधारते', 'अग्नि-सहनशील — मोटी छाल वयस्क वृक्ष को बचाती है और हल्की आग बीज अंकुरण बढ़ाती है', 'Fire-hardy thick bark; mild ground fire breaks stony drupe dormancy and stimulates regeneration'),
    grazingResponse: tl('मध्यम सहनशील — मोठी पाने खडबडीत असल्याने प्राणी सहसा कमी खातात, पण लहान रोपांना तुडवण्यापासून संरक्षण लागते', 'मध्यम सहनशील — खुरदरे पत्ते कम चरे जाते हैं, पर नवजात पौधों को रौंदने से बचाना आवश्यक है', 'Moderately tolerant — rough leaves deter heavy browsing, though saplings need protection from trampling'),
    quickSpotterClues: [
      tl('30–60 cm लांब अत्यंत मोठी, सँडपेपरसारखी खडबडीत पाने — चुरडल्यास बोटांना लाल रंग लागतो', '30–60 cm बड़े खुरदरे पत्ते — कोमल पत्ता मसलने पर उंगलियाँ लाल रंगती हैं', 'Huge 30–60 cm sandpaper-rough leaves — young leaf crushed stains fingers blood-red'),
      tl('चौकोनी (Quadrangular) कोवळ्या फांद्या आणि उभ्या चिरा असलेली फिकट राखाडी साल', 'चौकोर (Quadrangular) नई टहनियाँ और लंबी दरारों वाली हल्की भूरी छाल', '4-angled (quadrangular) young twigs & fibrous pale grey-brown fissured bark'),
      tl('कागदी फुग्यासारख्या आवरणात (Inflated calyx) बंद असलेली गोल बियांची फळे', 'कागजी गुब्बारे जैसे आवरण (Inflated calyx) में बंद गोल कठोर फल', 'Hard nutlets enclosed inside papery balloon-like inflated calyx')
    ],
    crushedAroma: tl('कोवळ्या पानांना सौम्य मातकट-औषधी वास; बोटांवर लालसर रंग', 'कोमल पत्तों में हल्की मिट्टी-औषधीय गंध; उंगलियों पर लाल रंग', 'Earthy resinous scent; crushed young leaves stain hands crimson-red'),
    sapOrLatex: tl('लालसर रंग देणारा वनस्पती रस (पानांत)', 'पत्तों में लाल रंग देने वाला रस', 'Red-staining foliar sap (anthocyanin/tectoquinone)'),
    stemCrossSection: tl('कोवळ्या फांद्या चौकोनी (Square); खोड मजबूत गोल व पिवळसर-तपकिरी गाभा', 'नई टहनी चौकोर (Square); तना गोल व सुनहरा-भूरा अंतःकाष्ठ', 'Quadrangular young shoots; dense golden-brown heartwood trunk'),
    lookAlikeDiff: {
      targetScientificName: 'Gmelina arborea',
      targetCommonName: tl('शिवण (Gmelina arborea)', 'गम्हार / सिवन (Gmelina arborea)', 'Gamhar (Gmelina arborea)'),
      onePointDiff: tl(
        'सागाची पाने अत्यंत खडबडीत असून चुरडल्यावर लाल रंग येतो; शिवणाची पाने मऊ हृदयाकृती असून पिवळी-तपकिरी फुले व मांसल पिवळी फळे येतात.',
        'सागौन के पत्ते खुरदरे व मसलने पर लाल रंग देते हैं; सिवन (गम्हार) के पत्ते चिकने हृदयाकार और फल पीले गूदेदार होते हैं।',
        'Teak leaves are huge, rough, and stain fingers red; Gamhar has smooth heart-shaped leaves and fleshy yellow drupes.'
      )
    },
    penchMicroHabitats: tl('पेंचमधील मुख्य शुष्क पानझडी सागवान वने (उतार व मध्यम खोलीची जमीन)', 'पेंच के प्रमुख शुष्क पर्णपाती सागौन वन', 'Dominant Pench Southern Tropical Dry Deciduous teak canopy & slopes'),
    soilAndLight: tl('उत्तम निचऱ्याची काळी-मुरमाड व गाळाची जमीन · तीव्र प्रकाशप्रिय (Strong Light Demander)', 'अच्छे जल-निकास वाली काली-दोमट मिट्टी · पूर्ण प्रकाशप्रेमी', 'Well-drained deep loam/alluvial soil · Strong light demander'),
    droughtTolerance: tl('उच्च (उन्हाळ्यात पूर्ण पानझड करून पाणी वाचवतो)', 'उच्च (गर्मी में पूर्ण पतझड़ द्वारा जल संरक्षण)', 'High (fully deciduous during dry hot season)'),
    seedCollectionWindow: tl('जानेवारी – मार्च (जमिनीवर पडलेली परिपक्व फळे)', 'जनवरी – मार्च (ज़मीन पर गिरे पके फल)', 'January – March (mature fallen drupes)'),
    propagationMethod: tl('रोपवाटिकेत स्टंप (Stump planting — 1 वर्ष जुने रोप) लावणे सर्वोत्तम', 'नर्सरी स्टंप रोपण (1 वर्षीय पौध) सर्वोत्तम विधि', 'Nursery root-shoot stump planting (standard Forestry practice)'),
    sowingRateOrSpacing: tl('2×2 m ते 3×3 m वनरोपण अंतर', '2×2 m से 3×3 m वनरोपण दूरी', '2×2 m to 3×3 m plantation spacing'),
    germinationTip: tl('कठीण बियांना 48 तास पाण्यात भिजवून व 48 तास उन्हात वाळवून असे 3–4 चक्र केल्यास उगवण 60%+ वाढते.', 'कठोर बीजों को 48 घंटे भिगोने व 48 घंटे धूप में सुखाने के 3–4 चक्र से अंकुरण 60%+ बढ़ता है।', 'Alternate 48-hour water soaking & 48-hour sun drying (3–4 cycles) dramatically improves germination.'),
    tribalAndRegionalNames: ['साग / सागवान (मराठी/हिंदी)', 'टेका (गोंडी)', 'CP Teak (Central Provinces Teak)'],
    scientificSynonyms: ['Tectona theka Lour.'],
    authorCitation: 'L.f.',
    herbivoreAndButterflyNote: tl(
      'सांबर व नीलगाय क्वचित कोवळी साल घासतात; सागाच्या पानांवर Teak Defoliator पतंग व पक्ष्यांना कीटक खाद्य मिळते; खोडातील ढोली घुबड व धनेश पक्ष्यांसाठी घरटी.',
      'सांभर छाल रगड़ते हैं; पेड़ों की कोटर उल्लू व हॉर्नबिल का घोंसला बनती है और कीटभक्षी पक्षियों को भोजन मिलता है।',
      'Bark used for antler thrashing by Sambar; mature hollows host Owls & Hornbills; foliage insects sustain woodland birds.'
    )
  },
  'madhuca longifolia': {
    nativeTone: 'native',
    iucnCode: 'LC',
    legalOrManagementNote: tl('स्थानिक व वन्यजीवांसाठी अत्यंत महत्त्वाचा की-स्टोन (Keystone) वृक्ष · वन उपज (NTFP) संवर्धन आवश्यक', 'स्थानीय व वन्यजीवों का प्रमुख की-स्टोन वृक्ष · लघु वनोपज (NTFP) संरक्षण आवश्यक', 'Keystone Central Indian forest tree · Priority NTFP & wildlife food-web species'),
    fireResponse: tl('अग्नि-सहनशील — जाड साल प्रौढ वृक्षाचे रक्षण करते, परंतु फुले वेचताना झाडाखालील जाळपोळ रोपांसाठी घातक', 'अग्नि-सहनशील — मोटी छाल वयस्क वृक्ष बचाती है, पर फूल बीनने हेतु आग लगाने से नए पौधे जल जाते हैं', 'Mature trees fire-hardy, but ground fires lit for flower collection destroy regeneration & soil microfauna'),
    grazingResponse: tl('गळून पडणारी मांसल फुले व फळे सर्व वन्यप्राणी अत्यंत आवडीने खातात', 'गिरने वाले मीठे फूल और फल सभी वन्यजीव अत्यंत चाव से खाते हैं', 'Fallen fleshy corollas & fruits are a seasonal feast for almost all Pench wildlife'),
    quickSpotterClues: [
      tl('फांदीच्या टोकावर गुच्छात असलेली मोठी चामड्यासारखी पाने — नवीन पालवी तांबट-लाल असते', 'टहनी के सिरे पर गुच्छों में मोटे चमड़े जैसे पत्ते — नई कोपलें ताम्र-लाल', 'Leathery leaves clustered at twig tips; fresh spring flush bright coppery-red'),
      tl('फांदी किंवा पान तोडल्यास लगेच पांढरा दुधाळ चीक (Milky latex) येतो', 'पत्ती या टहनी तोड़ने पर तुरंत सफेद दूधिया लेटेक्स निकलता है', 'Copious white milky latex exudes immediately from broken twigs/petioles'),
      tl('मार्च–एप्रिलमध्ये पहाटे गळून पडणारी गोड, मांसल क्रीम-रंगाची फुले (महुआ)', 'मार्च–अप्रैल में भोर में गिरने वाले मीठे मांसल क्रीम-रंग के फूल', 'Sweet, fleshy cream-white corollas carpeting the forest floor at dawn (March–April)')
    ],
    crushedAroma: tl('फुलांना तीव्र गोडसर मधासारखा सुगंध', 'फूलों में तेज मीठी शहद जैसी सुगंध', 'Distinct sweet honeyed aroma from flowers'),
    sapOrLatex: tl('दाट पांढरा दुधाळ चीक (Milky latex)', 'गाढ़ा सफेद दूधिया लेटेक्स', 'Thick white milky latex'),
    stemCrossSection: tl('जाड गडद करडी, खोल उभ्या चिरा असलेली साल', 'मोटी गहरी भूरी, गहरी दरारों वाली छाल', 'Thick dark grey-brown deeply fissured bark'),
    lookAlikeDiff: {
      targetScientificName: 'Buchanania lanzan',
      targetCommonName: tl('चारोळी (Buchanania lanzan)', 'चिरौंजी / चार (Buchanania lanzan)', 'Chironji (Buchanania lanzan)'),
      onePointDiff: tl(
        'मोहात पांढरा दुधाळ चीक येतो व फांद्यांच्या टोकावरच पाने गुच्छात असतात; चारोळीत चीक नसतो आणि साल मगरीच्या कातडीसारखी चौकोनी तुकड्यांची (Crocodile-skin) असते.',
        'महुआ में सफेद दूधिया लेटेक्स होता है; चार (चिरौंजी) में लेटेक्स नहीं होता और छाल मगरमच्छ की त्वचा जैसी चौकोर होती है।',
        'Madhuca exudes white milky latex and has leaves clustered at branch tips; Buchanania lacks milky latex and has dark tessellated crocodile-skin bark.'
      )
    },
    penchMicroHabitats: tl('खुली जंगले, गावाशेजारील बफर क्षेत्र, ओढ्याकाठ व साग-मिश्र वने', 'खुले वन, बफर क्षेत्र, नाले के किनारे व मिश्रित वन', 'Mixed deciduous forests, buffer zones, glades & stream edges'),
    soilAndLight: tl('मुरमाड, रेताड ते मध्यम काळी जमीन · पूर्ण सूर्यप्रकाश', 'मुरम, बलुई से मध्यम काली मिट्टी · पूर्ण धूप', 'Sandy loam to rocky red/black soil · Full sun'),
    droughtTolerance: tl('अत्यंत उच्च', 'अत्यंत उच्च', 'Very high'),
    seedCollectionWindow: tl('जून – जुलै (ताज्या बिया लगेच पेराव्यात)', 'जून – जुलाई (ताजे बीज तुरंत बोएं)', 'June – July (recalcitrant seed — sow fresh immediately)'),
    propagationMethod: tl('ताज्या बियांपासून रोपवाटिका (बियांची उगवण क्षमता 10–15 दिवसांत घटते)', 'ताजे बीजों से नर्सरी (बीजों की अंकुरण क्षमता 10–15 दिन में घटती है)', 'Fresh-seed nursery polybags (seeds lose viability within 10–15 days)'),
    sowingRateOrSpacing: tl('8×8 m ते 10×10 m विस्तारित लागवड अंतर', '8×8 m से 10×10 m वृक्षारोपण दूरी', '8×8 m to 10×10 m wide canopy spacing'),
    germinationTip: tl('फळातून काढलेल्या ताज्या बिया सावलीत 1.5 cm खोल लावा; 10–14 दिवसांत उगवतात.', 'फल से निकले ताजे बीज 1.5 cm गहराई पर बोएं; 10–14 दिन में अंकुरण हो जाता है।', 'Sow fresh depulped seeds 1.5 cm deep in shade; germinates in 10–14 days.'),
    tribalAndRegionalNames: ['मोह / मोहफूल (मराठी)', 'महुआ (हिंदी)', 'इरुपा / इरुक (गोंडी)', 'Indian Butter Tree'],
    scientificSynonyms: ['Bassia latifolia Roxb.', 'Madhuca indica J.F.Gmel.'],
    authorCitation: '(J.Koenig ex L.) J.F.Macbr.',
    herbivoreAndButterflyNote: tl(
      'अस्वल (Sloth Bear), चितळ, सांबर, वानर, रानडुक्कर, कोल्हे आणि अनेक फलाहारी पक्षी व वटवाघळांसाठी उन्हाळ्यातील जीवनदायी अन्न.',
      'भालू (Sloth Bear), चीतल, सांभर, लंगूर, जंगली सुअर, गीदड़ व फलभक्षी पक्षियों-चमगादड़ों का ग्रीष्मकालीन जीवनदायी भोजन।',
      'Critical dry-season lifeline for Sloth Bears, Chital, Sambar, Langurs, Wild Boar, Jackals, Fruit Bats & Hornbills.'
    )
  },
  'lantana camara': {
    nativeTone: 'invasive',
    iucnCode: 'LC',
    legalOrManagementNote: tl(
      'अत्यंत आक्रमक विदेशी तण (Top 100 Global Invasive) · पेंच कुरण व वन व्यवस्थापनात निर्मूलन प्राधान्य',
      'अत्यंत आक्रामक विदेशी खरपतवार (Top 100 Global Invasive) · पेंच चरागाह प्रबंधन में उन्मूलन प्राथमिकता',
      'High-priority Invasive Alien Species (IUCN Top 100) · Active removal target in Pench Tiger Reserve'
    ),
    fireResponse: tl('अग्नि-वाढणारे (Fire-promoter) — वणव्याची तीव्रता वाढवते आणि जळाल्यानंतरही मुळांतून वेगाने दुप्पट पसरते', 'अग्नि-प्रवर्धक — जंगल की आग तेज करती है और जलने के बाद जड़ों से दोगुनी तेजी से फैलती है', 'Fire-promoting invasive — creates ladder fuels and resprouts aggressively after fire'),
    grazingResponse: tl('अखाद्य व विषारी (Unpalatable / Toxic) — हिरवी फळे व पाने गुरांसाठी यकृतास विषारी (Lantadene)', 'अखाद्य व विषैली — कच्चे फल व पत्तियाँ पशुओं के लिवर के लिए विषैली (Lantadene)', 'Unpalatable & hepatotoxic (Lantadene A/B) to livestock — expands where native grasses are overgrazed'),
    quickSpotterClues: [
      tl('चौकोनी काटेरी फांद्या (Square prickly stems) व दाट गुंतलेली झुडपे', 'चौकोर कांटेदार टहनियाँ और घनी उलझी झाड़ियाँ', '4-angled (square) prickly stems forming impenetrable thickets'),
      tl('एकाच गुच्छात बहुरंगी (पिवळी-केशरी-गुलाबी-लाल) लहान फुले', 'एक ही गुच्छे में बहुरंगी (पीले-नारंगी-गुलाबी-लाल) छोटे फूल', 'Flat-topped multicolored flower clusters (yellow, orange, pink, red)'),
      tl('पान चुरडल्यास उग्र तिखट वास आणि चमकदार काळी गोल फळे (पक्षी बिया पसरवतात)', 'पत्ती मसलने पर तीव्र तीखी गंध व चमकदार काले बेरी फल', 'Pungent spicy-acrid crushed leaf smell & glossy black berry clusters')
    ],
    crushedAroma: tl('उग्र तिखट-कडवट वास (ओळखीची खात्रीशीर खूण)', 'तीव्र तीखी-कड़वी गंध', 'Pungent acrid-spicy odor when crushed'),
    sapOrLatex: tl('स्वच्छ किंचित चिकट रस (चीक नाही)', 'स्वच्छ हल्का चिपचिपा रस', 'Clear slightly sticky sap (no latex)'),
    stemCrossSection: tl('स्पष्ट चौकोनी (Square) काटेरी खोड', 'स्पष्ट चौकोर (Square) कांटेदार तना', 'Distinctly square (quadrangular) prickly stem'),
    lookAlikeDiff: {
      targetScientificName: 'Clerodendrum infortunatum',
      targetCommonName: tl('भांडिरा / रानभारांगी (Clerodendrum)', 'भांट / भंडीरा (Clerodendrum)', 'Hill Glory Bower (Clerodendrum)'),
      onePointDiff: tl(
        'घाणेरीला चौकोनी काटेरी फांद्या व बहुरंगी गोल गुच्छ फुले असतात; भांडिरामध्ये काटे नसतात व पांढरी-गुलाबी लांब देठाची फुले असतात.',
        'लैंटाना की टहनियाँ चौकोर कांटेदार व फूल बहुरंगी होते हैं; भांट बिना कांटे का होता है और फूल सफेद होते हैं।',
        'Lantana has square prickly stems and flat multicolored umbels; Clerodendrum lacks recurved prickles and bears white-pink panicles.'
      )
    },
    penchMicroHabitats: tl('रस्तेकडे, वणवाग्रस्त जंगल कडा, कुरणांच्या सीमा व विरळ सागवान क्षेत्र', 'सड़क किनारे, अग्नि-प्रभावित किनारे व चरागाह की सीमाएँ', 'Roadsides, fire-disturbed edges, meadow margins & open woodland'),
    soilAndLight: tl('कोणत्याही जमिनीत वाढते · मोकळा सूर्यप्रकाश व अर्धसावली', 'किसी भी मिट्टी में उगती है · धूप व हल्की छाया', 'Tolerates almost all soils · Sun to partial shade'),
    droughtTolerance: tl('अत्यंत उच्च', 'अत्यंत उच्च', 'Very high'),
    seedCollectionWindow: tl('निर्मूलन वेळ: फुले व फळे येण्यापूर्वी (पावसाळा / जुलै–सप्टेंबर)', 'उन्मूलन समय: फल बनने से पहले (मानसून / जुलाई–सितंबर)', 'Removal window: Before fruiting (Monsoon / July–September)'),
    propagationMethod: tl('Cut-Rootstock (CRS) पद्धतीने मुळाचा गाभा 3–5 cm खालील बाजूस तोडून उपटणे आणि तात्काळ स्थानिक गवत पेरणे', 'Cut-Rootstock (CRS) विधि से जड़-गांठ को 3–5 cm नीचे काटकर उखाड़ना व तुरंत देसी घास बोना', 'Cut-Rootstock (CRS) extraction 3–5 cm below collar + immediate native grass reseeding'),
    sowingRateOrSpacing: tl('उपटलेल्या जागेवर 8–10 kg/ha देशी मारवेल/थेमेडा बीज तात्काळ पेरा', 'उखाड़े गए स्थान पर तुरंत 8–10 kg/ha देसी मारवेल/थेमेडा बीज बोएं', 'Immediately reseed cleared patches with 8–10 kg/ha native grass mix'),
    germinationTip: tl('फक्त वरून कापल्यास 30 दिवसांत दुप्पट फुटवे येतात; रूटस्टॉक उलटे करून उन्हात सुकवणे आवश्यक आहे.', 'केवल ऊपर से काटने पर 30 दिन में दोगुनी फूट आती है; जड़-गांठ को उलटकर सुखाना अनिवार्य है।', 'Surface cutting stimulates dense coppicing; always invert extracted rootstocks to desiccate and follow up next monsoon.'),
    tribalAndRegionalNames: ['घाणेरी / टणटणी (मराठी)', 'रायमुनिया / कुरी (MP/गोंडी)', 'Wild Sage / Lantana'],
    scientificSynonyms: ['Lantana aculeata L.'],
    authorCitation: 'L.',
    herbivoreAndButterflyNote: tl(
      'बुलबुल व इतर पक्षी काळी फळे खाऊन बिया जंगलात पसरवतात; फुलपाखरे मध घेतात, पण देशी गवत नष्ट झाल्याने तृणभक्षी वन्यजीवांचे मोठे नुकसान होते.',
      'बुलबुल आदि पक्षी फल खाकर बीज फैलाते हैं; तितलियाँ पराग लेती हैं, पर देसी घास दबने से शाकाहारी वन्यजीवों को भारी हानि होती है।',
      'Bulbuls disperse berries widely; butterflies take nectar, but dense thickets displace native forage grasses vital for Chital & Gaur.'
    )
  }
};

function cleanBinomialKey(scientificName: string): string {
  const cleaned = String(scientificName || '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b(var\.|subsp\.|ssp\.|f\.|sp\.|spp\.)\b.*/i, ' ')
    .replace(/[^a-zA-Z\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  const parts = cleaned.split(' ').filter(Boolean);
  return parts.length >= 2 ? `${parts[0]} ${parts[1]}` : parts[0] || '';
}

function buildAuthorityReferences(scientificName: string): ReferenceLink[] {
  const binomial = cleanBinomialKey(scientificName);
  const displayQuery = binomial
    ? binomial.charAt(0).toUpperCase() + binomial.slice(1)
    : scientificName.trim();
  const encoded = encodeURIComponent(displayQuery);

  return [
    {
      id: 'powo',
      label: 'POWO (Kew Gardens)',
      shortTag: 'Kew Taxonomy',
      url: `https://powo.science.kew.org/results?q=${encoded}`
    },
    {
      id: 'ibp',
      label: 'India Biodiversity Portal',
      shortTag: 'Indian Flora',
      url: `https://indiabiodiversity.org/search/select?query=${encoded}`
    },
    {
      id: 'gbif',
      label: 'GBIF Backbone',
      shortTag: 'Global Records',
      url: `https://www.gbif.org/species/search?q=${encoded}`
    },
    {
      id: 'inat',
      label: 'iNaturalist Taxa',
      shortTag: 'Field Observations',
      url: `https://www.inaturalist.org/taxa/search?q=${encoded}`
    },
    {
      id: 'bsi',
      label: 'BSI eFlora of India',
      shortTag: 'BSI Reference',
      url: `https://efloraindia.bsi.gov.in/eFlora/speciesDesc_byName.action?speciesName=${encoded}`
    }
  ];
}

/**
 * Verified IUCN Red List / CITES conservation statuses & Working Plan synonyms
 * for threatened, endemic, renamed, or invasive species across the catalog.
 */
const VERIFIED_IUCN_BY_BINOMIAL: Record<
  string,
  {
    code: SpeciesEnhancedProfile['iucnCode'];
    note?: TrilingualText;
  }
> = {
  'hubbardia heptaneuron': {
    code: 'CR',
    note: tl(
      'IUCN: अतिसंकटापन्न (Critically Endangered) · पश्चिम घाट धबधब्यावरील अत्यंत दुर्मिळ स्थानिक गवत',
      'IUCN: गंभीर संकटग्रस्त (Critically Endangered) · पश्चिमी घाट झरनों की अत्यंत दुर्लभ स्थानिक घास',
      'IUCN Critically Endangered · Ultra-rare Western Ghats waterfall spray-zone endemic'
    )
  },
  'chlorophytum borivilianum': {
    code: 'CR',
    note: tl(
      'IUCN: अतिसंकटापन्न (Critically Endangered — वन्य लोकसंख्या) · जंगलातून कंद उत्खनन पूर्णपणे टाळा',
      'IUCN: गंभीर संकटग्रस्त (Critically Endangered — वन्य आबादी) · जंगल से कंद खनन पूर्णतः वर्जित करें',
      'IUCN Critically Endangered (wild populations) · Strictly protect wild tubers from harvesting'
    )
  },
  'tectona grandis': {
    code: 'EN',
    note: tl(
      'IUCN: संकटापन्न (Endangered — नैसर्गिक वन्य लोकसंख्या) · वन अधिनियम अंतर्गत राखीव इमारती वृक्ष',
      'IUCN: संकटग्रस्त (Endangered — प्राकृतिक वन्य आबादी) · वन अधिनियम के अंतर्गत संरक्षित वृक्ष',
      'IUCN Endangered (wild populations) · Regulated reserved timber species under Forest Act'
    )
  },
  'rauvolfia serpentina': {
    code: 'EN',
    note: tl(
      'CITES परिशिष्ट II व संकटापन्न (Endangered — भारत) · वन्य मुळांचे संकलन कायदेशीररीत्या नियंत्रित',
      'CITES परिशिष्ट II एवं संकटग्रस्त (Endangered — भारत) · वन्य जड़ों का संग्रहण प्रतिबंधित',
      'CITES Appendix II & Nationally Endangered · Wild root harvesting strictly restricted'
    )
  },
  'swertia chirayita': {
    code: 'EN',
    note: tl(
      'संकटापन्न हिमालयीन वनौषधी (CAMP/IUCN Endangered) · पेंचमध्ये नैसर्गिकरीत्या आढळत नाही',
      'संकटग्रस्त हिमालयी वनौषधि (Endangered) · पेंच में प्राकृतिक रूप से नहीं पाई जाती',
      'Endangered temperate Himalayan medicinal herb · Not wild in Pench (stocked dry in Ayurveda)'
    )
  },
  'dalbergia latifolia': {
    code: 'VU',
    note: tl(
      'IUCN: असुरक्षित (Vulnerable) · CITES परिशिष्ट II संरक्षित मौल्यवान इमारती वृक्ष (शिसम)',
      'IUCN: असुरक्षित (Vulnerable) · CITES परिशिष्ट II संरक्षित मूल्यवान वृक्ष (शीशम)',
      'IUCN Vulnerable · CITES Appendix II protected high-value rosewood timber'
    )
  },
  'chloroxylon swietenia': {
    code: 'VU',
    note: tl(
      'IUCN: असुरक्षित (Vulnerable) · मध्य भारतातील मौल्यवान सॅटिनवूड (बिर्रा) वृक्ष संवर्धन आवश्यक',
      'IUCN: असुरक्षित (Vulnerable) · मध्य भारत का मूल्यवान सैटिनवुड (भिर्रा) संरक्षण आवश्यक',
      'IUCN Vulnerable · East Indian Satinwood requiring active dry-forest conservation'
    )
  },
  'glyphochloa talbotii': {
    code: 'VU',
    note: tl(
      'IUCN: असुरक्षित (Vulnerable) · महाराष्ट्र-गोवा लॅटराइट पठारावरील स्थानिक विशेष गवत',
      'IUCN: असुरक्षित (Vulnerable) · पश्चिमी घाट लेटराइट पठार की स्थानिक घास',
      'IUCN Vulnerable · Western Ghats lateritic plateau endemic'
    )
  },
  'bhidea burnsiana': {
    code: 'VU',
    note: tl(
      'IUCN: असुरक्षित (Vulnerable) · सह्याद्री व कास पठारावरील दुर्मिळ स्थानिक गवत',
      'IUCN: असुरक्षित (Vulnerable) · सह्याद्री व कास पठार की दुर्लभ स्थानिक घास',
      'IUCN Vulnerable · Rare Sahyadri / Kas Plateau rock-pool endemic'
    )
  },
  'pterocarpus marsupium': {
    code: 'NT',
    note: tl(
      'IUCN: संकटसमीप (Near Threatened) · बिजा / विजयसार — पेंचमधील संवर्धन प्राधान्य वृक्ष',
      'IUCN: संकटसमीप (Near Threatened) · बीजा / विजयसार — संरक्षण प्राथमिकता वृक्ष',
      'IUCN Near Threatened · Priority timber & medicinal kino tree of Central India'
    )
  },
  'aegle marmelos': {
    code: 'NT',
    note: tl(
      'IUCN: संकटसमीप (Near Threatened) · पवित्र बेलवृक्ष — वन्यजीव फळस्रोतासाठी संवर्धन आवश्यक',
      'IUCN: संकटसमीप (Near Threatened) · पवित्र बेल वृक्ष — वन्यजीव फलस्रोत हेतु संरक्षण आवश्यक',
      'IUCN Near Threatened · Important dry-season fruit tree for Pench wildlife'
    )
  },
  'danthonidium gammiei': {
    code: 'NT',
    note: tl(
      'IUCN: संकटसमीप (Near Threatened) · पश्चिम घाट लॅटराइट पठारावरील स्थानिक गवत',
      'IUCN: संकटसमीप (Near Threatened) · पश्चिमी घाट लेटराइट पठार की स्थानिक घास',
      'IUCN Near Threatened · Endemic to Western Ghats monsoon lateritic plateaus'
    )
  },
  'celastrus paniculatus': {
    code: 'NT',
    note: tl(
      'प्रादेशिकदृष्ट्या असुरक्षित (CAMP Near Threatened) · मालकांगोणी वेलीचे अतिउत्खनन टाळा',
      'क्षेत्रीय स्तर पर संकटसमीप · मालकांगनी बेल के अत्यधिक दोहन से बचें',
      'Regionally Near Threatened due to wild seed harvesting · Conserve forest lianas'
    )
  },
  'gloriosa superba': {
    code: 'LC',
    note: tl(
      'IUCN: LC (स्थानिक स्तरावर कंद उत्खननामुळे घटती प्रजाती) · अत्यंत विषारी वनौषधी (Colchicine)',
      'IUCN: LC (अत्यधिक कंद खनन से क्षेत्रीय कमी) · अत्यंत विषैला पौधा (Colchicine)',
      'IUCN Least Concern (locally depleted by tuber collection) · Highly toxic (Colchicine)'
    )
  },
  'usnea ghattensis': {
    code: 'NE',
    note: tl(
      'स्थानिक विशेष (Endemic — पश्चिम घाट व सातपुडा) · शून्य-प्रदूषण स्वच्छ हवेचे संवेदनशील निदर्शक',
      'स्थानिक विशेष (Endemic — पश्चिमी घाट व सतपुड़ा) · शुद्ध वायु का अत्यंत संवेदनशील सूचक',
      'Endemic to Western Ghats & Satpura hill ridges · Ultra-sensitive clean-air bioindicator'
    )
  }
};

const INVASIVE_ALIEN_BINOMIALS = new Set([
  'lantana camara',
  'parthenium hysterophorus',
  'chromolaena odorata',
  'senna uniflora',
  'senna tora',
  'cassia tora',
  'xanthium strumarium',
  'acanthospermum hispidum',
  'prosopis juliflora',
  'ipomoea carnea',
  'ageratum conyzoides',
  'hyptis suaveolens',
  'argemone mexicana',
  'pontederia crassipes',
  'pistia stratiotes',
  'euphorbia heterophylla',
  'croton bonplandianus',
  'lagascea mollis',
  'martynia annua',
  'bidens pilosa',
  'mimosa pudica',
  'melinis repens',
  'arundo donax'
]);

const NATURALIZED_EXOTIC_BINOMIALS = new Set([
  'tridax procumbens',
  'aloe vera',
  'aloe barbadensis',
  'bryophyllum pinnatum',
  'sonchus oleraceus',
  'convolvulus arvensis',
  'orobanche aegyptiaca',
  'malvastrum coromandelianum',
  'datura stramonium',
  'solanum americanum',
  'stylosanthes hamata',
  'stylosanthes scabra',
  'macroptilium atropurpureum',
  'urochloa mutica',
  'cymbopogon citratus',
  'panicum maximum',
  'pennisetum purpureum',
  'chloris gayana',
  'tamarindus indica',
  'sida acuta',
  'amaranthus spinosus',
  'euphorbia prostrata'
]);

const ENDEMIC_INDIAN_BINOMIALS = new Set([
  'hubbardia heptaneuron',
  'bhidea burnsiana',
  'danthonidium gammiei',
  'glyphochloa talbotii',
  'glyphochloa forficulata',
  'arundinella metzii',
  'arundinella mesophylla',
  'garnotia arborum',
  'jansenella neglecta',
  'tripogon lisboae',
  'tripogon capillatus',
  'chlorophytum borivilianum',
  'usnea ghattensis',
  'cajanus cajanifolius'
]);

const VERIFIED_TAXONOMY_META: Record<
  string,
  { synonyms?: string[]; author?: string }
> = {
  'setaria pumila': { synonyms: ['Setaria glauca auct. non (L.) P.Beauv.', 'Panicum pumilum Poir.'], author: '(Poir.) Roem. & Schult.' },
  'vigna unguiculata': { synonyms: ['Dolichos sinensis L.', 'Vigna sinensis (L.) Savi'], author: '(L.) Walp.' },
  'cajanus cajanifolius': { synonyms: ['Atylosia cajanifolia Haines'], author: '(Haines) Maesen' },
  'senna tora': { synonyms: ['Cassia tora L.'], author: '(L.) Roxb.' },
  'aloe vera': { synonyms: ['Aloe barbadensis Mill.'], author: '(L.) Burm.f.' },
  'fagonia indica': { synonyms: ['Fagonia cretica auct. Ind. non L.', 'Fagonia arabica auct.'], author: 'Burm.f.' },
  'clerodendrum serratum': { synonyms: ['Rotheca serrata (L.) Steane & Mabb.'], author: '(L.) Moon' },
  'panicum maximum': { synonyms: ['Megathyrsus maximus (Jacq.) B.K.Simon & S.W.L.Jacobs'], author: 'Jacq.' },
  'pennisetum purpureum': { synonyms: ['Cenchrus purpureus (Schumach.) Morrone'], author: 'Schumach.' },
  'brachiaria ramosa': { synonyms: ['Urochloa ramosa (L.) T.Q.Nguyen'], author: '(L.) Stapf' },
  'brachiaria reptans': { synonyms: ['Urochloa reptans (L.) Stapf'], author: '(L.) C.A.Gardner & C.E.Hubb.' },
  'brachiaria eruciformis': { synonyms: ['Moorochloa eruciformis (Sm.) Veldkamp'], author: '(Sm.) Griseb.' },
  'pontederia crassipes': { synonyms: ['Eichhornia crassipes (Mart.) Solms'], author: 'Mart.' },
  'phanera vahlii': { synonyms: ['Bauhinia vahlii Wight & Arn.'], author: '(Wight & Arn.) Benth.' },
  'terminalia elliptica': { synonyms: ['Terminalia tomentosa Wight & Arn.', 'Terminalia alata Roth'], author: 'Willd.' },
  'buchanania lanzan': { synonyms: ['Buchanania cochinchinensis (Lour.) M.R.Almeida'], author: 'Spreng.' },
  'vachellia nilotica': { synonyms: ['Acacia nilotica (L.) Delile', 'Acacia arabica (Lam.) Willd.'], author: '(L.) P.J.H.Hurter & Mabb.' },
  'vachellia leucophloea': { synonyms: ['Acacia leucophloea (Roxb.) Willd.'], author: '(Roxb.) Maslin, Seigler & Ebinger' },
  'senegalia catechu': { synonyms: ['Acacia catechu (L.f.) Willd.'], author: '(L.f.) P.J.H.Hurter & Mabb.' },
  'senegalia polyacantha': { synonyms: ['Acacia polyacantha Willd.', 'Acacia suma (Roxb.) Buch.-Ham.'], author: '(Willd.) Seigler & Ebinger' },
  'phyllanthus emblica': { synonyms: ['Emblica officinalis Gaertn.'], author: 'L.' },
  'haldina cordifolia': { synonyms: ['Adina cordifolia (Roxb.) Brandis'], author: '(Roxb.) Ridsdale' },
  'desmodium oojeinense': { synonyms: ['Ougeinia oojeinensis (Roxb.) Hochr.', 'Ougeinia dalbergioides Benth.'], author: '(Roxb.) H.Ohashi' },
  'chrysopogon zizanioides': { synonyms: ['Vetiveria zizanioides (L.) Nash'], author: '(L.) Roberty' },
  'cyanthillium cinereum': { synonyms: ['Vernonia cinerea (L.) Less.'], author: '(L.) H.Rob.' },
  'mnesithea granularis': { synonyms: ['Hackelochloa granularis (L.) Kuntze'], author: '(L.) de Koning & Sosef' },
  'pycnoporus sanguineus': { synonyms: ['Trametes sanguinea (L.) Lloyd'], author: '(L.) Murrill' },
  'cheilocostus speciosus': { synonyms: ['Costus speciosus (J.Koenig) Sm.'], author: '(J.Koenig) C.D.Specht' },
  'solanum virginianum': { synonyms: ['Solanum surattense Burm.f.', 'Solanum xanthocarpum Schrad.'], author: 'L.' },
  'hygrophila auriculata': { synonyms: ['Asteracantha longifolia (L.) Nees'], author: '(Schumach.) Heine' },
  'cleistanthus collinus': { synonyms: ['Lebidieropsis orbicularis (Roth) Müll.Arg.'], author: '(Roxb.) Benth. ex Hook.f.' }
};

function isNonPenchRegion(species: GrassSpecies): 'himalaya' | 'coastal' | 'western_ghats' | 'eastern_sal' | 'arid_deccan' | null {
  const key = cleanBinomialKey(species.scientificName);
  const text = `${species.habitat || ''} ${species.distributionInMH || ''}`.toLowerCase();
  if (key === 'swertia chirayita' || key === 'bergenia ciliata' || /himalay|हिमालय/i.test(text)) {
    return 'himalaya';
  }
  if (key === 'paspalum vaginatum' || /coastal mudflats|saline creeks|estuaries|mangrove edges/i.test(text)) {
    return 'coastal';
  }
  if (
    ENDEMIC_INDIAN_BINOMIALS.has(key) &&
    key !== 'chlorophytum borivilianum' &&
    key !== 'usnea ghattensis' &&
    key !== 'cajanus cajanifolius'
  ) {
    return 'western_ghats';
  }
  if (/kas plateau|amboli ghat|tillari|mahabaleshwar|khandala|chalkewadi|bhimashankar|lateritic ferricrete/i.test(text) && !/pench|पेंच|nagpur|विदर्भ|vidarbha/i.test(text)) {
    return 'western_ghats';
  }
  if (key === 'shorea robusta') {
    return 'eastern_sal';
  }
  if (key === 'cenchrus prieurii' || key === 'fagonia indica') {
    return 'arid_deccan';
  }
  return null;
}

function inferNativeTone(species: GrassSpecies): 'native' | 'endemic' | 'naturalized' | 'invasive' {
  const key = cleanBinomialKey(species.scientificName);
  if (INVASIVE_ALIEN_BINOMIALS.has(key)) return 'invasive';
  if (ENDEMIC_INDIAN_BINOMIALS.has(key)) return 'endemic';
  if (NATURALIZED_EXOTIC_BINOMIALS.has(key)) return 'naturalized';

  const pt = species.plantType || 'grass';
  const text = `${species.scientificName} ${species.ecologicalRole} ${species.habitat} ${species.weedCategory || ''} ${species.weedImpactEn || ''}`.toLowerCase();
  if (
    pt === 'weed' &&
    (species.weedCategory === 'invasive_forest' ||
      /invasive|alien|exotic|parthenium|lantana|chromolaena|mikania|eichhornia|prosopis|cassia tora|senna tora|xanthium|hyptis|ageratum|argemone|ipomoea carnea/i.test(
        text
      ))
  ) {
    return 'invasive';
  }
  if (/endemic|western ghats endemic|satpura endemic/i.test(text)) {
    return 'endemic';
  }
  if (/naturalized|introduced|tropical america|exotic/i.test(text)) {
    return 'naturalized';
  }
  return 'native';
}

function getNativeStatusText(
  tone: 'native' | 'endemic' | 'naturalized' | 'invasive',
  region: ReturnType<typeof isNonPenchRegion>
): TrilingualText {
  switch (tone) {
    case 'endemic':
      if (region === 'western_ghats') {
        return tl('स्थानिक विशेष (Endemic — पश्चिम घाट / सह्याद्री)', 'स्थानिक विशेष (Endemic — पश्चिमी घाट)', 'Endemic (Western Ghats / Sahyadri)');
      }
      return tl('स्थानिक विशेष (Endemic — भारत)', 'स्थानिक विशेष (Endemic — भारत)', 'Endemic (India / Central Highlands)');
    case 'invasive':
      return tl('आक्रमक विदेशी (Invasive Alien)', 'आक्रामक विदेशी (Invasive Alien)', 'Invasive Alien Species');
    case 'naturalized':
      return tl('स्थायिक विदेशी / लागवड (Naturalized)', 'स्थायीकृत विदेशी (Naturalized)', 'Naturalized / Introduced in India');
    default:
      if (region === 'himalaya') {
        return tl('देशी — हिमालयीन वनौषधी (पेंचमध्ये वन्य नाही)', 'देसी — हिमालयी वनौषधि (पेंच में वन्य नहीं)', 'Native to Himalayas (Not wild in Pench)');
      }
      if (region === 'coastal') {
        return tl('देशी — कोकण किनारपट्टी (खारफुटी/खाडी)', 'देसी — तटीय खारा क्षेत्र (कोंकण)', 'Native (Coastal Saline / Konkan)');
      }
      if (region === 'eastern_sal') {
        return tl('देशी — पूर्व विदर्भ व मध्य भारत साल वनपट्टा', 'देसी — पूर्वी विदर्भ व मध्य भारत साल वनपट्टी', 'Native (Eastern Vidarbha / Kanha Sal Belt)');
      }
      if (region === 'arid_deccan') {
        return tl('देशी — शुष्क दख्खन व पश्चिम विदर्भ', 'देसी — शुष्क दक्कन व पश्चिमी विदर्भ', 'Native (Semi-arid Deccan & West Vidarbha)');
      }
      return tl('देशी (Native — पेंच व मध्य भारत)', 'देसी (Native — पेंच व मध्य भारत)', 'Native (Pench & Central India)');
  }
}

function getIucnLabel(code: SpeciesEnhancedProfile['iucnCode']): TrilingualText {
  switch (code) {
    case 'CR':
      return tl('IUCN: CR (अतिसंकटापन्न)', 'IUCN: CR (गंभीर संकटग्रस्त)', 'IUCN: CR (Critically Endangered)');
    case 'EN':
      return tl('IUCN: EN (संकटापन्न)', 'IUCN: EN (संकटग्रस्त)', 'IUCN: EN (Endangered)');
    case 'VU':
      return tl('IUCN: VU (असुरक्षित)', 'IUCN: VU (असुरक्षित)', 'IUCN: VU (Vulnerable)');
    case 'NT':
      return tl('IUCN: NT (संकटसमीप)', 'IUCN: NT (संकटसमीप)', 'IUCN: NT (Near Threatened)');
    case 'DD':
      return tl('IUCN: DD (माहिती अपुरी)', 'IUCN: DD (अपूर्ण डेटा)', 'IUCN: DD (Data Deficient)');
    case 'NE':
      return tl('IUCN: NE (मूल्यांकन प्रलंबित)', 'IUCN: NE (मूल्यांकन शेष)', 'IUCN: NE (Not Evaluated)');
    default:
      return tl('IUCN: LC (कमी चिंताग्रस्त)', 'IUCN: LC (कम चिंताजनक)', 'IUCN: LC (Least Concern)');
  }
}

function buildDefaultQuickSpotter(species: GrassSpecies): TrilingualText[] {
  const pt = species.plantType || 'grass';
  const clues: TrilingualText[] = [];

  if (pt === 'tree') {
    if (species.treeIdentification?.barkAndTrunkEn) {
      clues.push(
        tl(
          species.treeIdentification.barkAndTrunkMr || species.treeIdentification.barkAndTrunkEn,
          species.treeIdentification.barkAndTrunkMr || species.treeIdentification.barkAndTrunkEn,
          species.treeIdentification.barkAndTrunkEn
        )
      );
    }
    if (species.treeIdentification?.leavesPatternEn) {
      clues.push(
        tl(
          species.treeIdentification.leavesPatternMr || species.treeIdentification.leavesPatternEn,
          species.treeIdentification.leavesPatternMr || species.treeIdentification.leavesPatternEn,
          species.treeIdentification.leavesPatternEn
        )
      );
    }
    if (species.treeIdentification?.flowersAndFruitEn) {
      clues.push(
        tl(
          species.treeIdentification.flowersAndFruitMr || species.treeIdentification.flowersAndFruitEn,
          species.treeIdentification.flowersAndFruitMr || species.treeIdentification.flowersAndFruitEn,
          species.treeIdentification.flowersAndFruitEn
        )
      );
    }
  }

  if (clues.length < 3 && species.keyDiagnosticFeatures) {
    const rawParts = species.keyDiagnosticFeatures
      .split(/[.;•|]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 8);
    for (const part of rawParts) {
      if (clues.length >= 3) break;
      clues.push(tl(part, part, part));
    }
  }

  if (clues.length < 3 && pt === 'grass') {
    if (species.ligule && !/^not|n\/a|—|-$/i.test(species.ligule.trim())) {
      clues.push(
        tl(
          `लिग्युल (Ligule): ${species.ligule}`,
          `लिग्यूल (Ligule): ${species.ligule}`,
          `Ligule: ${species.ligule}`
        )
      );
    }
    if (species.seedAppearance && clues.length < 3) {
      clues.push(
        tl(
          `बीज / तुरा: ${species.seedAppearance.slice(0, 110)}`,
          `बीज / पुष्पगुच्छ: ${species.seedAppearance.slice(0, 110)}`,
          `Seed / Spikelet: ${species.seedAppearance.slice(0, 110)}`
        )
      );
    }
  }

  if (clues.length === 0) {
    clues.push(
      tl(
        `वाढ प्रकार: ${species.habit || 'वनस्पती'} · उंची: ${species.heightRange || 'मध्यम'}`,
        `वृद्धि रूप: ${species.habit || 'वनस्पति'} · ऊंचाई: ${species.heightRange || 'मध्यम'}`,
        `Habit: ${species.habit || 'Wild flora'} · Height: ${species.heightRange || 'Moderate'}`
      )
    );
  }

  return clues.slice(0, 3);
}

function isWoodyMedicinalTreeOrShrub(species: GrassSpecies): boolean {
  const key = cleanBinomialKey(species.scientificName);
  return /^(semecarpus anacardium|holarrhena pubescens|wrightia tinctoria|cordia dichotoma|balanites aegyptiaca|nyctanthes arbor-tristis|vitex negundo|helicteres isora|woodfordia fruticosa|carissa carandas|senna auriculata)$/.test(
    key
  );
}

function isAquaticPlant(species: GrassSpecies): boolean {
  const key = cleanBinomialKey(species.scientificName);
  return (
    species.weedCategory === 'aquatic' ||
    /^(hydrilla verticillata|pontederia crassipes|pistia stratiotes|typha domingensis|hygroryza aristata|spirogyra maxima|chara zeylanica|oscillatoria princeps)$/.test(
      key
    )
  );
}

function inferSensoryClues(species: GrassSpecies): {
  aroma: TrilingualText;
  sap: TrilingualText;
  stem: TrilingualText;
} {
  const pt = species.plantType || 'grass';
  const key = cleanBinomialKey(species.scientificName);
  const combined = `${species.scientificName} ${species.keyDiagnosticFeatures} ${species.leafTasteWhenChewed || ''} ${species.family} ${species.habit || ''}`.toLowerCase();

  let aroma = tl('सौम्य नैसर्गिक हिरव्या पानांचा वास', 'हल्की प्राकृतिक हरी पत्ती की गंध', 'Mild fresh vegetative scent');
  if (/cymbopogon|vetiveria|chrysopogon zizanioides|ocimum|mentha|hyptis|eucalyptus|vitex|murraya|aegle|limonia|acorus|curcuma aromatica|boswellia|blumea|capillipedium huegelii/i.test(combined)) {
    aroma = tl('पान / मूळ चुरडल्यास स्पष्ट सुगंधी (लिंबू, कापूर किंवा औषधी सुवास)', 'पत्ती / जड़ मसलने पर स्पष्ट सुगंधित (नींबू, कपूर या औषधीय खुशबू)', 'Distinctly aromatic (citrus, herbal, resinous, or camphoraceous) when crushed');
  } else if (/lantana|parthenium|cassia tora|senna tora|cleome|datura|calotropis|chromolaena|ageratum|eragrostis cilianensis|alloteropsis cimicina|phallus indusiatus/i.test(combined)) {
    aroma = tl('चुरडल्यास उग्र, तिखट किंवा दुर्गंधयुक्त वास (क्षेत्रीय ओळखीची खूण)', 'मसलने पर तीव्र तीखी या तेज गंध (पहचान का संकेत)', 'Pungent, sharp acrid, or distinctive strong odor when crushed');
  } else if (pt === 'fungi_algae_lichen') {
    aroma = tl('ओल्या मातीसारखा किंवा बुरशी-शैवालाचा नैसर्गिक वास', 'गीली मिट्टी या मशरूम-शैवाल जैसी प्राकृतिक गंध', 'Earthy forest-floor, algal, or fungal aroma');
  }

  let sap = tl('स्वच्छ, पातळ रस (चीक नाही)', 'स्वच्छ, पतला रस (लेटेक्स नहीं)', 'Clear watery sap (no milky latex)');
  if (/semecarpus anacardium/i.test(key)) {
    sap = tl('काळ्या फळातून निघणारा तीव्र फोड आणणारा काळा-तपकिरी चिकट रस (सावधान!)', 'काले फल से निकलने वाला फफोले करने वाला तीखा रस (सावधान!)', 'Caustic blistering black-turning pericarp oil (avoid skin contact)');
  } else if (/argemone/i.test(combined)) {
    sap = tl('पिवळसर चीक (Yellow latex) — डोळ्यांपासून दूर ठेवा', 'पीला लेटेक्स — आँखों से दूर रखें', 'Yellow latex — avoid skin and eye contact');
  } else if (/ficus|madhuca|calotropis|euphorbia|holarrhena|wrightia|alstonia|carissa|cryptolepis|ichnocarpus|gymnema|hemidesmus|sonchus|ipomoea carnea|apocynaceae|moraceae/i.test(combined)) {
    sap = tl('पांढरा दुधाळ चीक (Milky white latex)', 'सफेद दूधिया लेटेक्स', 'White milky latex exuding from broken twigs or petioles');
  } else if (/aloe vera|aloe barbadensis/i.test(key)) {
    sap = tl('पानाच्या कडेला पिवळा कडू रस व आत थंड पारदर्शक गर (Gel)', 'पत्ती की बाहरी परत में पीला रस व भीतर पारदर्शी जेल', 'Bitter yellow aloin sap near rind; clear soothing inner gel');
  } else if (/butea|pterocarpus|bombax|lannea|anogeissus|sterculia|boswellia|vachellia|senegalia|gardenia resinifera|cochlospermum/i.test(combined)) {
    sap = tl('तांबडा-तपकिरी किंवा पारदर्शक डिंक / राळ (Gum / Kino Resin)', 'लाल-भूरा या पारदर्शी गोंद / राल (Gum / Resin)', 'Reddish kino gum or pale bark resin exuding from trunk');
  }

  let stem: TrilingualText;
  if (/cyperaceae|cyperus|fimbristylis|kylinga|sedge/i.test(combined)) {
    stem = tl('त्रिकोणी (Triangular) व गाठी नसलेली भरीव काडी (सॅज ओळख)', 'तिकोना (Triangular) बिना गांठ वाला ठोस डंठल (सेज पहचान)', 'Triangular (3-angled) solid stem without nodes ("Sedges have edges")');
  } else if (pt === 'grass') {
    stem = /bambusa|dendrocalamus/i.test(key)
      ? tl('मजबूत काष्ठीय बांबू काठी (स्पष्ट गाठी — भरीव किंवा पोकळ)', 'मजबूत काष्ठीय बांस का तना (स्पष्ट गांठों सहित)', 'Woody jointed bamboo culm (solid or thick-walled hollow)')
      : tl('गोल व पोकळ किंवा भरीव गवताची काडी (Terete jointed culm)', 'गोल व खोखला या ठोस घास का डंठल (Terete culm)', 'Round (terete) jointed grass culm with distinct nodes');
  } else if (pt === 'tree' || isWoodyMedicinalTreeOrShrub(species)) {
    stem = /phoenix|borassus/i.test(key)
      ? tl('फांद्या नसलेला एकल ताड-शिंदी स्तंभ (Solitary palm trunk)', 'बिना शाखा वाला एकल ताड़ स्तंभ', 'Unbranched solitary fibrous palm trunk with leaf scars')
      : tl('मजबूत काष्ठीय खोड व प्रजातीनुसार वैशिष्ट्यपूर्ण साल', 'मजबूत काष्ठीय तना व विशिष्ट छाल पैटर्न', 'Woody trunk/stem with species-diagnostic bark texture');
  } else if (/cissus quadrangularis/i.test(key)) {
    stem = tl('चौकोनी, रसाळ व पेरेदार कांडवेल (4-angled fleshy stem)', 'चौकोर, मांसल व गांठदार तना (4-angled fleshy stem)', '4-angled (quadrangular) fleshy jointed succulent stem');
  } else if (/lamiaceae|verbenaceae|lantana|ocimum|hyptis|tectona|leucas|vitex|clerodendrum/i.test(combined)) {
    stem = tl('चौकोनी (Square / Quadrangular) कोवळी फांदी', 'चौकोर (Square / Quadrangular) तना', 'Square (4-angled) young stem');
  } else if (/aloe|bryophyllum|portulaca/i.test(key)) {
    stem = tl('मांसल / रसाळ खोड किंवा खोडरहित पानांचा गुच्छ (Succulent)', 'मांसल / रसीला तना या पत्तियों का गुच्छा', 'Fleshy succulent stem or stemless basal rosette');
  } else if (isAquaticPlant(species)) {
    stem = tl('हवाकप्पे असलेले तरंगणारे किंवा पाण्याखालील मऊ खोड (Aerenchyma)', 'वायुकोष युक्त तैरता या जलमग्न कोमल तना', 'Buoyant spongy or submerged flexible aquatic stem');
  } else if (pt === 'climber_parasite' || /twining|climber|climbing|vine|liana|creeping|trailing|dodder|cuscuta|abrus|gloriosa|tinospora|gymnema|celastrus|dioscorea|asparagus|hemidesmus|mucuna|pueraria|clitoria|vigna|rhynchosia|macroptilium/i.test(combined)) {
    stem = tl('वेलासारखे लवचिक, आधार वृक्षावर गुंडाळणारे किंवा पसरणारे खोड', 'लचीला बेलदार या आश्रय पर लिपटने वाला तना', 'Twining, climbing, or trailing herbaceous/woody vine stem');
  } else if (pt === 'fungi_algae_lichen') {
    stem = /spirogyra|nostoc|trentepohlia|chara|oscillatoria/i.test(key)
      ? tl('सूक्ष्म तंतूमय (Filamentous) किंवा जेलीसारखी शैवाल रचना', 'सूक्ष्म तंतुमय या जेली जैसी शैवाल संरचना', 'Filamentous, gelatinous, or branched algal body (no vascular stem)')
      : tl('मऊ देठ (Stipe), लाकडी कंस (Bracket) किंवा सालीवर चिकटलेली थॅलस रचना', 'कोमल डंठल (Stipe), काष्ठीय कंस या छाल पर चिपकी थैलस संरचना', 'Fleshy stipe, woody bracket, or surface-adhering thallus (non-vascular)');
  } else if (/asparagaceae|hypoxidaceae|acoraceae|zingiberaceae|costaceae|commelinaceae|typhaceae|colchicaceae|dioscoreaceae|smilacaceae|orchidaceae/i.test(combined)) {
    stem = tl('एकदल (Monocot) कंद / राइझोममधून येणारे मऊ खोड किंवा पानांचा गुच्छ', 'एकबीजपत्री (Monocot) कंद / प्रकंद से निकलने वाला कोमल तना या पत्तियों का गुच्छा', 'Herbaceous monocot stem, scape, or basal leaf rosette from rhizome/tuber');
  } else if (pt === 'legume') {
    stem = tl('गोलसर, बहुधा लवदार किंवा अर्ध-काष्ठीय द्विदल खोड', 'गोल, प्रायः रोएंदार या अर्ध-काष्ठीय द्विबीजपत्री तना', 'Cylindrical herbaceous to semi-woody dicot stem (often pubescent)');
  } else {
    stem = tl('गोलसर हिरवे ते अर्ध-काष्ठीय द्विदल खोड (Herbaceous / woody dicot stem)', 'गोल हरा या अर्ध-काष्ठीय द्विबीजपत्री तना', 'Terete herbaceous to semi-woody dicot stem');
  }

  return { aroma, sap, stem };
}

function inferPenchHabitatAndSoil(species: GrassSpecies): {
  microHabitat: TrilingualText;
  soilAndLight: TrilingualText;
  drought: TrilingualText;
} {
  const region = isNonPenchRegion(species);
  const text = `${species.habitat} ${species.distributionInMH} ${species.plantType || ''}`.toLowerCase();

  if (region === 'himalaya') {
    return {
      microHabitat: tl(
        'हिमालयीन थंड डोंगरउतार (900–3000 m) — पेंचमध्ये नैसर्गिक नाही; केवळ आयुर्वेदिक संदर्भ प्रजाती',
        'हिमालयी ठंडे पर्वतीय ढलान (900–3000 m) — पेंच में प्राकृतिक नहीं; केवल आयुर्वेदिक संदर्भ प्रजाति',
        'Temperate Himalayan slopes (900–3000 m) — not wild in Pench; included as Ayurvedic reference'
      ),
      soilAndLight: tl('थंड सेंद्रिय खडकाळ डोंगरी माती · अर्धसावली ते मंद सूर्यप्रकाश', 'ठंडी जैविक पहाड़ी मिट्टी · आंशिक छाया से हल्की धूप', 'Cool humus-rich montane rocky loam · Dappled shade to cool sun'),
      drought: tl('कमी (थंड व ओलसर पर्वतीय हवामान आवश्यक)', 'कम (ठंडी व नम पर्वतीय जलवायु आवश्यक)', 'Low (requires cool moist temperate climate)')
    };
  }

  if (region === 'coastal') {
    return {
      microHabitat: tl(
        'कोकण किनारपट्टी, खारफुटीच्या कडा, खाड्या व खारवट पाणथळ जागा (पेंचमध्ये नाही)',
        'कोंकण समुद्रतट, खाड़ियाँ और खारे दलदली किनारे (पेंच में नहीं)',
        'Konkan coastal mudflats, estuaries & saline tidal margins (not inland Pench)'
      ),
      soilAndLight: tl('खारवट रेताड-गाळाची जमीन · पूर्ण सूर्यप्रकाश', 'खारी बलुई-जलोढ़ मिट्टी · पूर्ण धूप', 'Saline sandy-muddy tidal alluvium · Full sunlight'),
      drought: tl('मध्यम · उच्च क्षार-सहनशील (Salt-tolerant)', 'मध्यम · उच्च लवण-सहनशील', 'Moderate · Highly salt-tolerant (halophyte)')
    };
  }

  if (region === 'western_ghats') {
    return {
      microHabitat: tl(
        'पश्चिम घाट / सह्याद्री डोंगरमाथे, कास लॅटराइट पठार व पावसाळी धबधब्याचे कडे',
        'पश्चिमी घाट / सह्याद्री पहाड़ियाँ, कास लेटराइट पठार व मानसूनी झरनों के किनारे',
        'Western Ghats / Sahyadri ridges, Kas lateritic plateaus & monsoon waterfall cliffs'
      ),
      soilAndLight: tl('उथळ जांभा खडकाळ (Laterite) ओलसर माती · दाट धुके व भरपूर पाऊस', 'उथली लेटराइट पथरीली नम मिट्टी · भारी मानसून व कोहरा', 'Shallow wet laterite/basalt crevices · Heavy monsoon mist & rain'),
      drought: tl('कमी (अल्पकालीन पावसाळी / ओलसर अधिवास विशेष)', 'कम (अल्पकालिक मानसूनी आवास विशेषज्ञ)', 'Low (ephemeral monsoon / wet-cliff specialist)')
    };
  }

  if (region === 'eastern_sal') {
    return {
      microHabitat: tl(
        'पूर्व विदर्भ (गडचिरोली-गोंदिया), कान्हा व मैकल-सातपुडा आर्द्र साल वने (पेंचमध्ये नैसर्गिकरीत्या दुर्मिळ)',
        'पूर्वी विदर्भ (गड़चिरोली-गोंदिया), कान्हा व मैकल साल वनपट्टी (पेंच में प्राकृतिक रूप से विरल)',
        'Eastern Vidarbha (Gadchiroli–Gondia), Kanha & Maikal moist Sal belt (east of Pench teak zone)'
      ),
      soilAndLight: tl('खोल ओलसर वालुकामय-पोयट्याची आम्लधर्मी वनमाती · मोकळा प्रकाश', 'गहरी नम बलुई-दोमट वन मिट्टी · पूर्ण धूप', 'Deep moist sandy-loam forest soils · Light demander'),
      drought: tl('मध्यम (सखोल ओलावा व पावसाची गरज)', 'मध्यम (गहरी मिट्टी की नमी आवश्यक)', 'Moderate (requires deeper soil moisture than teak)')
    };
  }

  if (region === 'arid_deccan') {
    return {
      microHabitat: tl(
        'कोरडवाहू पश्चिम विदर्भ (अकोला-अमरावती), मराठवाडा व शुष्क दख्खन माळराने',
        'शुष्क पश्चिमी विदर्भ (अकोला-अमरावती), मराठवाड़ा व दक्कन के सूखे मैदान',
        'Semi-arid West Vidarbha, Marathwada & dry Deccan stony scrublands'
      ),
      soilAndLight: tl('कोरडी चुनखडीयुक्त काळी किंवा मुरमाड जमीन · प्रखर सूर्यप्रकाश', 'शुष्क चूनायुक्त काली या मुरम मिट्टी · तेज धूप', 'Dry calcareous black-cotton or stony scrub soil · Intense sun'),
      drought: tl('अत्यंत उच्च (अर्ध-वाळवंटी दुष्काळ सहनशील)', 'अत्यंत उच्च (अर्ध-मरुस्थलीय सूखा सहनशील)', 'Very high (semi-arid drought specialist)')
    };
  }

  let microHabitat = tl(
    'पेंचमधील खुली कुरणे (चौर) व विरळ साग-मिश्र जंगलाच्या कडा',
    'पेंच के खुले घास के मैदान (चौर) व विरल सागौन वन किनारे',
    'Open Pench meadows (Chaur) & deciduous teak-mixed edges'
  );
  if (/stream|river|riparian|wet|marsh|pond|aquatic|nala|water|moist|damp|तलाव|नाले|ओढे|जलाशय/i.test(text)) {
    microHabitat = tl(
      'ओढे-नाले, पेंच नदीकाठ, तोतलाडोह जलाशय व पाणवठ्याच्या ओलसर कडा',
      'नाले, पेंच नदी किनारे और वन्यजीव जलस्रोतों की नम भूमि',
      'Nala banks, Pench riparian zones & moist waterhole margins'
    );
  } else if (/rock|hill|slope|gravel|dry|plateau|stony|खडकाळ|टेकड्या|मुरमाड/i.test(text)) {
    microHabitat = tl(
      'खडकाळ टेकड्या, मुरमाड उतार व कोरड्या पठारी जागा',
      'पथरीली पहाड़ियाँ, मुरम ढलान व शुष्क पठार',
      'Rocky slopes, murrum ridges & dry upland openings'
    );
  } else if (/shade|canopy|understorey|understory|dense|forest floor|bamboo|सावली|दाट जंगल/i.test(text)) {
    microHabitat = tl(
      'दाट साग-बांबू वनराईखालील अर्धसावलीचा भाग',
      'घने सागौन-बांस वनों के नीचे आंशिक छायादार क्षेत्र',
      'Teak-bamboo woodland understorey & shaded forest floor'
    );
  }

  let soilAndLight = tl(
    'मध्यम काळी ते मुरमाड निचऱ्याची जमीन · पूर्ण सूर्यप्रकाश',
    'मध्यम काली से मुरम जल-निकास वाली मिट्टी · पूर्ण धूप',
    'Medium loam to murrum · Full sun'
  );
  if (/black cotton|clay|alluvial|काळी माती|गाळ/i.test(text)) {
    soilAndLight = tl(
      'काळी कसदार / गाळाची जमीन · मोकळा सूर्यप्रकाश',
      'काली उपजाऊ / जलोढ़ मिट्टी · पूर्ण धूप',
      'Black cotton / alluvial clay-loam · Full sunlight'
    );
  } else if (/sandy|stream|river|moist|aquatic|pond|water/i.test(text)) {
    soilAndLight = tl(
      'रेताड गाळाची ओलसर जमीन किंवा पाणथळ · पूर्ण ते अर्धसावली',
      'बलुई जलोढ़ नम मिट्टी या जलस्रोत · धूप से आंशिक छाया',
      'Moist sandy alluvium or freshwater bed · Sun to dappled shade'
    );
  } else if (/shade|understorey|understory/i.test(text)) {
    soilAndLight = tl(
      'पाचोळायुक्त सेंद्रिय वनमाती · अर्धसावली',
      'पत्तों की खाद युक्त वन मिट्टी · आंशिक छाया',
      'Humus-rich forest loam · Partial shade'
    );
  }

  const drought = /wet|marsh|aquatic|stream|riparian|pond|waterhole/i.test(text)
    ? tl('मध्यम ते कमी (पाणवठ्याजवळ ओलावा आवश्यक)', 'मध्यम से कम (जलस्रोत के पास नमी आवश्यक)', 'Low to moderate (requires seasonal/perennial water)')
    : tl('उच्च (मध्य भारतातील उन्हाळा सहन करते)', 'उच्च (मध्य भारत की गर्मी सहनशील)', 'High (adapted to dry Central Indian summers)');

  return { microHabitat, soilAndLight, drought };
}

function inferRestorationGuide(
  species: GrassSpecies,
  nativeTone: SpeciesEnhancedProfile['nativeTone']
): {
  title: TrilingualText;
  window: TrilingualText;
  method: TrilingualText;
  rate: TrilingualText;
  tip: TrilingualText;
} {
  const pt = species.plantType || 'grass';

  if (isAquaticPlant(species) && (pt === 'weed' || nativeTone === 'invasive')) {
    return {
      title: tl('जलतण नियंत्रण व पाणवठा व्यवस्थापन मार्गदर्शक', 'जलीय खरपतवार नियंत्रण व जलस्रोत प्रबंधन गाइड', 'Aquatic Weed Control & Waterhole Guide'),
      window: tl('उन्हाळी पाणी घटताना (मार्च – मे) किंवा पावसाळ्यानंतर', 'गर्मी में जलस्तर घटने पर (मार्च – मई)', 'During summer drawdown (March – May) before dense matting'),
      method: tl(
        species.weedControlMr || 'पाणवठ्याच्या काठावरून हाताने किंवा जाळीने अतिरिक्त जलतण काढा; वन्यजीव तलावात रसायने टाळा',
        species.weedControlMr || 'जलस्रोत से मैनुअल रैंकिंग द्वारा अतिरिक्त जलीय खरपतवार हटाएं; रसायन कभी न डालें',
        species.weedControlEn || 'Manual raking/skimming from waterhole margins; strictly prohibit aquatic herbicides in wildlife habitats'
      ),
      rate: tl('किमान ३०–४०% पाण्याचा पृष्ठभाग खुला ठेवा (पाणपक्षी व ऑक्सिजन संतुलनासाठी)', 'कम से कम 30–40% खुला जल सतह बनाए रखें', 'Keep at least 30–40% open water surface for wildlife drinking & dissolved oxygen'),
      tip: tl(
        'काढलेले जलतण पाण्यापासून दूर उंचावर सुकवा, अन्यथा पावसाच्या प्रवाहात तुकड्यांपासून पुन्हा पसरते.',
        'निकाले गए जलीय पौधों को जलस्रोत से दूर सुखाएं, अन्यथा टुकड़ों से फिर फैल सकते हैं।',
        'Dry removed mats well away from inflow channels so vegetative fragments cannot re-colonize.'
      )
    };
  }

  if (nativeTone === 'invasive' || pt === 'weed') {
    return {
      title: tl('तण नियंत्रण व कुरण पुनर्वसन मार्गदर्शक', 'खरपतवार नियंत्रण व चरागाह पुनर्वास गाइड', 'Control & Meadow Restoration Guide'),
      window: tl('फुले व बिया तयार होण्यापूर्वी (जुलै – सप्टेंबर)', 'फूल व बीज बनने से पहले (जुलाई – सितंबर)', 'Prior to flowering/seed set (July – September)'),
      method: tl(
        species.weedControlMr || 'मुळासकट उपटून (CRS पद्धत) काढा आणि तात्काळ स्थानिक गवत/द्विदल बिया पेरा',
        species.weedControlMr || 'जड़ सहित उखाड़ें (CRS विधि) और तुरंत देसी घास/दलहन बीज बोएं',
        species.weedControlEn || 'Manual uprooting / Cut-Rootstock removal before seeding, followed by native grass reseeding'
      ),
      rate: tl('उपटलेल्या क्षेत्रात 8–10 kg/ha देशी कुरण बीज मिश्रण', 'साफ किए क्षेत्र में 8–10 kg/ha देसी घास बीज मिश्रण', 'Reseed cleared plots with 8–10 kg/ha native meadow mix'),
      tip: tl(
        'निर्मूलनानंतर सलग 2 पावसाळे पुनरुगवण तपासणी केल्यास देशी गवत पुन्हा मजबूत स्थापित होते.',
        'उन्मूलन के बाद लगातार 2 मानसून तक अनुवर्ती जांच करने से देसी घास स्थायी रूप से स्थापित हो जाती है।',
        'Follow-up weeding for 2 consecutive monsoons prevents soil seed-bank rebound.'
      )
    };
  }

  if (pt === 'tree' || isWoodyMedicinalTreeOrShrub(species)) {
    return {
      title: tl('वनरोपण व संवर्धन मार्गदर्शक', 'वनरोपण व संवर्धन गाइड', 'Silviculture & Propagation Guide'),
      window: tl('परिपक्व फळ/बी संकलन: हिवाळा – उन्हाळा', 'परिपक्व फल/बीज संग्रह: सर्दी – गर्मी', 'Mature fruit/seed collection: Winter – Pre-monsoon'),
      method: tl('पॉलीबॅग रोपवाटिका रोपे (6–12 महिने) पावसाळ्याच्या सुरुवातीला खड्ड्यात लावा', 'पॉलीबैग नर्सरी पौध (6–12 माह) मानसून प्रारंभ में गड्ढों में रोपें', '6–12 month nursery polybag seedlings planted at onset of monsoon'),
      rate: tl('3×3 m ते 8×8 m लागवड अंतर (45×45×45 cm खड्डे)', '3×3 m से 8×8 m दूरी (45×45×45 cm गड्ढे)', '3×3 m to 8×8 m spacing (45 cm³ pits)'),
      tip: tl(
        'कठीण कवचाच्या बिया 24 तास कोमट पाण्यात भिजवून लावल्यास उगवण क्षमता लक्षणीय वाढते.',
        'कठोर आवरण वाले बीजों को 24 घंटे गुनगुने पानी में भिगोकर बोने से अंकुरण दर बढ़ती है।',
        'Soak hard-coated seeds 24 h in lukewarm water before sowing; protect saplings from firelines for 3 years.'
      )
    };
  }

  if (pt === 'legume') {
    return {
      title: tl('कुरण नत्र-संवर्धन व बीज पेरणी मार्गदर्शक', 'चरागाह नाइट्रोजन-संवर्धन व बुवाई गाइड', 'Meadow Legume Seeding & Nitrogen Guide'),
      window: tl('शेंगा वाळल्यावर: नोव्हेंबर – जानेवारी', 'फलियाँ सूखने पर: नवंबर – जनवरी', 'Dry pod collection: November – January'),
      method: tl('गवतासोबत मिश्र पेरणी (Grass-Legume Interseeding) — मातीतील नत्र वाढवते', 'घास के साथ मिश्रित बुवाई (Grass-Legume Interseeding) — मिट्टी में नाइट्रोजन बढ़ाती है', 'Interseed alongside native perennial grasses to naturally boost soil nitrogen'),
      rate: tl('3–5 kg/ha (मुख्य गवत बियांमध्ये मिसळून)', '3–5 kg/ha (मुख्य घास बीज के साथ मिलाकर)', '3–5 kg/ha blended with native grass seed'),
      tip: tl(
        'कठीण शेंग-बियांना हलके घासून (Scarification) किंवा 12 तास पाण्यात भिजवून पेरल्यास 75%+ उगवण मिळते.',
        'कठोर फली बीजों को हल्का खुरचकर (Scarification) या 12 घंटे भिगोकर बोने से 75%+ अंकुरण मिलता है।',
        'Light sand-paper scarification or 12 h soaking breaks hard seed coats for 75%+ germination.'
      )
    };
  }

  if (pt === 'medicinal') {
    return {
      title: tl('संवर्धन व लागवड मार्गदर्शक', 'संवर्धन व प्रसारण गाइड', 'Conservation & Propagation Guide'),
      window: tl('बीज / कंद संकलन: पावसाळ्यानंतर (ऑक्टोबर – डिसेंबर)', 'बीज / कंद संग्रह: मानसून उपरांत (अक्टूबर – दिसंबर)', 'Seed / rhizome collection: Post-monsoon (October – December)'),
      method: tl('बिया, खोडाच्या कटिंग्ज किंवा कंद विभाजनाद्वारे संवर्धन (वनक्षेत्रातून अतिउत्खनन टाळा)', 'बीज, तना कलम या कंद विभाजन से प्रसारण (जंगल से अत्यधिक दोहन न करें)', 'Propagate via seed, stem cuttings, or rootstock division — avoid destructive wild harvesting'),
      rate: tl('30×30 cm ते 60×60 cm लागवड अंतर', '30×30 cm से 60×60 cm रोपण दूरी', '30×30 cm to 60×60 cm bed spacing'),
      tip: tl(
        'सेंद्रिय वनमातीत पावसाळ्याच्या पहिल्या पावसानंतर लागवड केल्यास सर्वोत्तम रुजवण होते.',
        'जैविक वन मिट्टी में मानसून की पहली बारिश के बाद रोपण करने पर सर्वोत्तम स्थापना होती है।',
        'Establishes best in humus-rich beds at the start of monsoon with light mulching.'
      )
    };
  }

  if (pt === 'climber_parasite' || pt === 'fungi_algae_lichen') {
    return {
      title: tl('नैसर्गिक अधिवास संवर्धन सूचना', 'प्राकृतिक आवास संरक्षण निर्देश', 'Habitat Conservation Notes'),
      window: tl('सक्रिय हंगाम: पावसाळा – हिवाळा (जुलै – डिसेंबर)', 'सक्रिय मौसम: मानसून – सर्दी (जुलाई – दिसंबर)', 'Peak field observation window: Monsoon – Winter (July – December)'),
      method: tl('यजमान वृक्ष, कुजलेले लाकूड व स्वच्छ ओलावा टिकवून नैसर्गिक संवर्धन (In-situ conservation)', 'आश्रय वृक्ष, सड़ी लकड़ी व प्राकृतिक नमी बनाए रखकर यथास्थान संरक्षण', 'Conserve in-situ by protecting mature host trees, deadwood, and clean micro-humidity'),
      rate: tl('नैसर्गिक प्रसार — कृत्रिम लागवडीची गरज नाही', 'प्राकृतिक प्रसार — कृत्रिम रोपण की आवश्यकता नहीं', 'Natural spore/seed dispersal — preserve undisturbed micro-habitat'),
      tip: tl(
        'जुने आश्रय वृक्ष व जंगलातील सेंद्रिय पाचोळा वाचवल्यास या सूक्ष्म परिसंस्था टिकून राहतात.',
        'पुराने आश्रय वृक्ष व वन का जैविक कचरा बचाने से यह सूक्ष्म पारिस्थितिकी सुरक्षित रहती है।',
        'Retaining mature host trees and decaying forest litter sustains these indicator organisms.'
      )
    };
  }

  // Default: Native Grasses (Poaceae)
  return {
    title: tl('कुरण पुनर्वसन व पेरणी मार्गदर्शक', 'चरागाह पुनर्वास व बुवाई गाइड', 'Meadow Restoration & Propagation Guide'),
    window: tl('बीज संकलन: ऑक्टोबर – डिसेंबर (पूर्ण परिपक्व तुऱ्यातून)', 'बीज संग्रह: अक्टूबर – दिसंबर (पके हुए पुष्पगुच्छ से)', 'Seed collection: October – December (from mature panicles)'),
    method: tl('पावसाळ्यापूर्वी हलक्या चरावर बीज फोकणी किंवा जुलैमध्ये रूट स्लिप्स (Root Slips) लावणे', 'मानसून पूर्व हल्की जुताई पर बीज छिटकाव या जुलाई में जड़-टुकड़े (Root Slips) रोपण', 'Pre-monsoon shallow broadcast seeding or July root-slip transplanting'),
    rate: tl('6–10 kg/ha बीज · किंवा 40×40 cm अंतरावर रूट स्लिप्स', '6–10 kg/ha बीज · या 40×40 cm पर जड़-टुकड़े', '6–10 kg/ha seed · or 40×40 cm root-slip grid'),
    tip: tl(
      'बिया वाळू किंवा शेणखतात मिसळून 0.5 cm पेक्षा जास्त खोल न पेरल्यास उगवण दर सर्वाधिक राहतो.',
      'बीज को सूखी रेत में मिलाकर 0.5 cm से कम गहराई पर बोने से अंकुरण दर सर्वोत्तम मिलती है।',
      'Mix light chaffy seeds with dry sand and surface-sow (<0.5 cm depth) right before monsoon rains.'
    )
  };
}

function inferFireAndGrazing(
  species: GrassSpecies,
  nativeTone: SpeciesEnhancedProfile['nativeTone']
): { fire: TrilingualText; grazing: TrilingualText } {
  const pt = species.plantType || 'grass';
  const pal = species.palatability;

  let fire = tl(
    'अग्नि-सहनशील — हिवाळ्यानंतर नियंत्रित गवत व्यवस्थापनात मुळांतून पुन्हा उगवते',
    'अग्नि-सहनशील — नियंत्रित घास प्रबंधन के बाद जड़ों से पुनः अंकुरित होती है',
    'Fire-resilient — resprouts from rootstock/seedbank after light surface fire'
  );
  if (isAquaticPlant(species)) {
    fire = tl(
      'जलीय वनस्पती — थेट वणव्याचा धोका नाही, परंतु पाणवठ्याभोवती जळणारी राख पाण्याची गुणवत्ता बिघडवते',
      'जलीय वनस्पति — प्रत्यक्ष दावानल प्रभाव नहीं, पर राख से जल गुणवत्ता घटती है',
      'Aquatic habitat — insulated from direct fire, though ash runoff alters water quality'
    );
  } else if (nativeTone === 'invasive') {
    fire = tl(
      'वणवा वाढवणारे — आगीची तीव्रता वाढते व जळाल्यानंतर अधिक वेगाने पसरते',
      'आग को बढ़ावा देने वाली — दावानल के बाद और तेजी से फैलती है',
      'Fire-promoting — increases dry fuel load and rebounds rapidly after burns'
    );
  } else if (pt === 'climber_parasite' || pt === 'fungi_algae_lichen') {
    fire = tl(
      'अग्नि-संवेदनशील — वणव्यात थेट नुकसान होते; अग्निरेषा संरक्षण आवश्यक',
      'अग्नि-संवेदनशील — दावानल में तुरंत नष्ट होती है; अग्निरेखा सुरक्षा आवश्यक',
      'Fire-sensitive — directly damaged by canopy/ground fires; requires fireline protection'
    );
  } else if (pt === 'tree' || isWoodyMedicinalTreeOrShrub(species)) {
    fire = tl(
      'प्रौढ वृक्ष सालीमुळे अग्नि-सहनशील, परंतु नवीन रोपांचे वणव्यापासून संरक्षण आवश्यक',
      'वयस्क वृक्ष छाल से अग्नि-सहनशील, किंतु नए पौधों को आग से बचाना आवश्यक',
      'Mature trees bark-protected against cool fires; seedlings require strict fire protection'
    );
  }

  let grazing = tl(
    'संतुलित चराईस योग्य — नियमित चराईत टिकून राहते',
    'संतुलित चराई हेतु उपयुक्त — मध्यम चराई में टिकाऊ',
    'Moderate grazing tolerance — persists well under balanced herbivory'
  );
  if (isAquaticPlant(species)) {
    grazing = tl(
      'जलीय खाद्य / अधिवास — पाणपक्षी, कासवे व मासे वापरतात; कुरण चराईशी संबंध नाही',
      'जलीय आवास — जलपक्षी, कछुए व मछलियाँ उपयोग करती हैं; स्थलीय चराई लागू नहीं',
      'Aquatic habitat — grazed by waterfowl/turtles/fish rather than terrestrial ungulates'
    );
  } else if (pal === 'High') {
    grazing = tl(
      'घटणारी प्रजाती (Decreaser) — उच्च चवदारपणामुळे वन्यप्राणी प्रथम खातात; कुरण आरोग्याचे निदर्शक',
      'घटने वाली प्रजाति (Decreaser) — उच्च स्वाद के कारण प्राणी पहले चरते हैं; स्वस्थ चरागाह का सूचक',
      'Decreaser — selectively grazed first by herbivores; indicator of healthy grassland'
    );
  } else if (pal === 'Low' || pal === 'Unpalatable' || pal === 'Non-palatable') {
    grazing = tl(
      'वाढणारी प्रजाती (Increaser) — अतिचराई झालेल्या भागात इतर गवतांच्या जागी वाढते',
      'बढ़ने वाली प्रजाति (Increaser) — अत्यधिक चराई वाले क्षेत्रों में तेजी से बढ़ती है',
      'Increaser — expands in heavily grazed areas as palatable grasses decline'
    );
  } else if (pal === 'Toxic') {
    grazing = tl(
      'विषारी / अखाद्य — तृणभक्षी वन्यप्राणी टाळतात; अतिचराईत प्रसार वाढतो',
      'विषैली / अखाद्य — शाकाहारी प्राणी इससे बचते हैं; अतिचराई में विस्तार बढ़ता है',
      'Toxic / Avoided — ignored by grazers; tends to spread under heavy grazing pressure'
    );
  }

  return { fire, grazing };
}

function inferHerbivoreAndButterflyNote(
  species: GrassSpecies,
  nativeTone: SpeciesEnhancedProfile['nativeTone']
): TrilingualText {
  const pt = species.plantType || 'grass';
  if (species.treeWildlife?.howUsefulToAnimalsEn) {
    return tl(
      species.treeWildlife.howUsefulToAnimalsMr || species.treeWildlife.howUsefulToAnimalsEn,
      species.treeWildlife.howUsefulToAnimalsMr || species.treeWildlife.howUsefulToAnimalsEn,
      species.treeWildlife.howUsefulToAnimalsEn
    );
  }
  if (isAquaticPlant(species)) {
    return tl(
      'तलाव व पाणवठ्यांत पाणपक्षी, कासवे, बेडूक व माशांसाठी ऑक्सिजन, सूक्ष्म अधिवास व अन्न पुरवते; अतिवाढ झाल्यास पाणवठा अडतो.',
      'जलाशयों में जलपक्षी, कछुए व मछलियों को आवास व भोजन देता है; अत्यधिक फैलाव से जलस्रोत अवरुद्ध होता है।',
      'Provides dissolved oxygen, shelter, and forage for waterfowl, turtles, and fish; dense overgrowth chokes shallow waterholes.'
    );
  }
  if (nativeTone === 'invasive') {
    return tl(
      'देशी कुरण गवत व फुलपाखरांचे यजमान झाडे दाबून टाकते; केवळ काही पक्षी व कीटक फुलांचा/फळांचा वापर करून प्रसार वाढवतात.',
      'देसी चारा घास और तितलियों के पोषक पौधों को दबाती है; पक्षी फल खाकर इसका फैलाव बढ़ाते हैं।',
      'Displaces native forage grasses and butterfly larval hosts; birds often accelerate its spread via berries/seeds.'
    );
  }
  if (pt === 'grass') {
    if (species.palatability === 'High') {
      return tl(
        'पावसाळ्यात चितळ व काळवीट, तर हिवाळ्यात गवा व सांबराचे अत्यंत आवडते खाद्य; Browns व Skipper फुलपाखरांच्या अळ्यांचे यजमान गवत.',
        'मानसून में चीतल व काला हिरण, और सर्दी में गौर व सांभर का प्रिय चारा; ब्राउन व स्किपर तितलियों के लार्वा का पोषक।',
        'Preferred by Chital in monsoon and Gaur/Sambar post-monsoon; larval host grass for Satyrid (Browns) & Skipper butterflies.'
      );
    }
    return tl(
      'कोवळ्या पावसाळी अवस्थेत नीलगाय व गवा खातात; परिपक्व झुडपे मोर, तितर, लांडोर व ग्रासहॉपर-फुलपाखरांसाठी सुरक्षित आश्रय देतात.',
      'कोमल मानसूनी अवस्था में नीलगाय व गौर चरते हैं; परिपक्व झुंड मोर, तीतर व कीटों के लिए सुरक्षित आश्रय बनाते हैं।',
      'Young monsoon shoots grazed by Nilgai & Gaur; mature tussocks shelter Peafowl, Francolins, and grassland insects.'
    );
  }
  if (pt === 'legume') {
    return tl(
      'प्रथिनयुक्त कोवळी पाने व शेंगा चितळ, चौशिंगा व सशांचे आवडते खाद्य; Grass Yellow, Emigrant व Lycaenid (Blues) फुलपाखरांचे प्रमुख यजमान.',
      'प्रोटीनयुक्त पत्तियाँ व फलियाँ चीतल, चौसिंगा व खरगोश खाते हैं; ग्रास येलो व ब्लूज़ तितलियों का प्रमुख लार्वा पोषक।',
      'Protein-rich browse for Chital, Four-horned Antelope & Hare; major larval host for Grass Yellow & Blue butterflies.'
    );
  }
  return tl(
    'मधमाशा, फुलपाखरे व कीटकभक्षी वनपक्ष्यांसाठी पराग-मध आणि सूक्ष्म अधिवास (Micro-habitat) पुरवते.',
    'मधुमक्खियों, तितलियों और कीटभक्षी वन पक्षियों के लिए पराग-मकरंद व सूक्ष्म आवास प्रदान करती है।',
    'Supports wild pollinators (bees, butterflies) and provides micro-habitat for woodland birds and insects.'
  );
}

/**
 * Generates the complete, offline-ready enhanced botanical profile for any species.
 */
export function getSpeciesEnhancedProfile(
  species: GrassSpecies,
  allSpecies: GrassSpecies[] = []
): SpeciesEnhancedProfile {
  const key = cleanBinomialKey(species.scientificName);
  const override = CURATED_OVERRIDES[key];
  const iucnEntry = VERIFIED_IUCN_BY_BINOMIAL[key];
  const taxMeta = VERIFIED_TAXONOMY_META[key];
  const region = isNonPenchRegion(species);

  const nativeTone = override?.nativeTone ?? inferNativeTone(species);
  const iucnCode =
    override?.iucnCode ??
    iucnEntry?.code ??
    (species.plantType === 'fungi_algae_lichen' ? 'NE' : 'LC');
  const defaultFireGrazing = inferFireAndGrazing(species, nativeTone);
  const sensory = inferSensoryClues(species);
  const habSoil = inferPenchHabitatAndSoil(species);
  const restoration = inferRestorationGuide(species, nativeTone);

  // Build dynamic 1-point look-alike diff if no explicit curated override exists
  let lookAlikeDiff: LookAlikeDiffRule | null = override?.lookAlikeDiff ?? null;
  if (!lookAlikeDiff && allSpecies.length > 1) {
    const genus = key.split(' ')[0];
    const sameGenus = allSpecies.find(
      (other) =>
        other.id !== species.id &&
        cleanBinomialKey(other.scientificName).split(' ')[0] === genus
    );
    if (sameGenus) {
      lookAlikeDiff = {
        targetScientificName: sameGenus.scientificName,
        targetCommonName: tl(sameGenus.marathiName, sameGenus.marathiName, sameGenus.englishName || sameGenus.scientificName),
        onePointDiff: tl(
          `दोन्ही एकाच वंशातील (${genus.charAt(0).toUpperCase() + genus.slice(1)}) असल्याने पान, तुरा व उंची (${species.heightRange || '—'} विरुद्ध ${sameGenus.heightRange || '—'}) जवळून तपासा.`,
          `दोनों एक ही वंश (${genus.charAt(0).toUpperCase() + genus.slice(1)}) के हैं; पत्ती, पुष्पगुच्छ व ऊंचाई (${species.heightRange || '—'} बनाम ${sameGenus.heightRange || '—'}) की तुलना करें।`,
          `Congeneric (${genus.charAt(0).toUpperCase() + genus.slice(1)}) look-alike — check inflorescence structure, leaf feel, and height (${species.heightRange || '—'} vs. ${sameGenus.heightRange || '—'}).`
        )
      };
    }
  }

  const vernacularSet = new Set<string>();
  for (const n of override?.tribalAndRegionalNames || []) {
    if (n.trim()) vernacularSet.add(n.trim());
  }
  for (const n of species.localNames || []) {
    if (n && n.trim() && n.trim().toLowerCase() !== species.marathiName.trim().toLowerCase()) {
      vernacularSet.add(n.trim());
    }
  }

  const synonymSet = new Set<string>();
  for (const syn of override?.scientificSynonyms || []) {
    if (syn.trim()) synonymSet.add(syn.trim());
  }
  for (const syn of taxMeta?.synonyms || []) {
    if (syn.trim()) synonymSet.add(syn.trim());
  }

  const defaultManagementNote =
    iucnEntry?.note ??
    (nativeTone === 'invasive'
      ? tl('वन कुरण व्यवस्थापनात प्राधान्याने नियंत्रण आवश्यक', 'वन चरागाह प्रबंधन में प्राथमिकता से नियंत्रण आवश्यक', 'Priority weed control target in meadow management')
      : region === 'himalaya'
      ? tl('हिमालयीन संदर्भ वनौषधी — पेंचमध्ये नैसर्गिकरीत्या आढळत नाही', 'हिमालयी संदर्भ वनौषधि — पेंच में प्राकृतिक रूप से नहीं', 'Himalayan reference flora — not wild in Pench Tiger Reserve')
      : region === 'coastal'
      ? tl('कोकण किनारपट्टीतील खारवट गवत — पेंचमध्ये नैसर्गिकरीत्या आढळत नाही', 'कोंकण तटीय खारी घास — पेंच में प्राकृतिक रूप से नहीं', 'Konkan coastal saline species — not wild in inland Pench')
      : region === 'western_ghats'
      ? tl('पश्चिम घाट / सह्याद्री जैवविविधता घटक (पेंचमध्ये नैसर्गिकरीत्या आढळत नाही)', 'पश्चिमी घाट / सह्याद्री जैवविविधता घटक', 'Western Ghats / Sahyadri biodiversity species (non-Pench)')
      : tl('पेंच व्याघ्र प्रकल्प व मध्य भारत जैवविविधता घटक', 'पेंच बाघ अभयारण्य व मध्य भारत जैवविविधता घटक', 'Pench Tiger Reserve & Central India biodiversity component'));

  return {
    nativeStatus: getNativeStatusText(nativeTone, region),
    nativeTone,
    iucnCode,
    iucnLabel: getIucnLabel(iucnCode),
    legalOrManagementNote: override?.legalOrManagementNote ?? defaultManagementNote,
    fireResponse: override?.fireResponse ?? defaultFireGrazing.fire,
    grazingResponse: override?.grazingResponse ?? defaultFireGrazing.grazing,

    quickSpotterClues: override?.quickSpotterClues ?? buildDefaultQuickSpotter(species),
    crushedAroma: override?.crushedAroma ?? sensory.aroma,
    sapOrLatex: override?.sapOrLatex ?? sensory.sap,
    stemCrossSection: override?.stemCrossSection ?? sensory.stem,
    lookAlikeDiff,

    penchMicroHabitats: override?.penchMicroHabitats ?? habSoil.microHabitat,
    soilAndLight: override?.soilAndLight ?? habSoil.soilAndLight,
    droughtTolerance: override?.droughtTolerance ?? habSoil.drought,
    restorationTitle: restoration.title,
    seedCollectionWindow: override?.seedCollectionWindow ?? restoration.window,
    propagationMethod: override?.propagationMethod ?? restoration.method,
    sowingRateOrSpacing: override?.sowingRateOrSpacing ?? restoration.rate,
    germinationTip: override?.germinationTip ?? restoration.tip,

    tribalAndRegionalNames: Array.from(vernacularSet),
    scientificSynonyms: Array.from(synonymSet),
    authorCitation: override?.authorCitation ?? taxMeta?.author,
    herbivoreAndButterflyNote:
      override?.herbivoreAndButterflyNote ?? inferHerbivoreAndButterflyNote(species, nativeTone),

    references: buildAuthorityReferences(species.scientificName)
  };
}

export function pickLangText(text: TrilingualText, lang: Language): string {
  return text[lang] || text.en;
}
