import { GrassSpecies, Language } from '../types';

export type SafetyTier =
  | 'toxic'
  | 'allergen'
  | 'mushroom_lookalike'
  | 'medicinal_caution'
  | 'parasitic_host'
  | 'thorn_irritant';

export interface SpeciesSafetyProfile {
  tier: SafetyTier;
  severity: 'high' | 'medium' | 'info';
  badgeMr: string;
  badgeHi: string;
  badgeEn: string;
  titleMr: string;
  titleHi: string;
  titleEn: string;
  summaryMr: string;
  summaryHi: string;
  summaryEn: string;
  handlingTipsMr: string[];
  handlingTipsHi: string[];
  handlingTipsEn: string[];
  lookAlikeAlertMr?: string;
  lookAlikeAlertHi?: string;
  lookAlikeAlertEn?: string;
  showCardBadge: boolean;
}

const TOXIC_GENERA_OR_SPECIES: Array<{
  pattern: RegExp;
  reasonMr: string;
  reasonHi: string;
  reasonEn: string;
  tipsMr: string[];
  tipsHi: string[];
  tipsEn: string[];
  lookAlikeMr?: string;
  lookAlikeHi?: string;
  lookAlikeEn?: string;
}> = [
  {
    pattern: /chlorophyllum\s+molybdites|amanita|galerina|cortinarius|inocybe|lepiota/i,
    reasonMr: 'ही वन बुरशी विषारी (Toxic) आहे — सेवन केल्यास तीव्र उलट्या, जुलाब आणि विषबाधा होऊ शकते.',
    reasonHi: 'यह वन कवक विषाक्त है — सेवन करने से गंभीर उल्टी, दस्त और विषाक्तता हो सकती है।',
    reasonEn: 'Toxic wild mushroom — ingestion causes severe gastrointestinal poisoning and toxicity.',
    tipsMr: [
      'कोणतीही जंगली अळंबी कच्ची चाखू नका किंवा खाऊ नका.',
      'हाताने स्पर्श केल्यास हात स्वच्छ पाण्याने धुवा; केवळ फोटो व बीजाणू रंगावरून निरीक्षण करा.'
    ],
    tipsHi: [
      'किसी भी जंगली मशरूम को न चखें और न ही खाएं।',
      'छूने के बाद हाथ साबुन से धोएं; केवल फोटो और बीजाणु रंग से पहचान करें।'
    ],
    tipsEn: [
      'Never taste or consume wild forest mushrooms without mycological verification.',
      'Wash hands after handling; inspect gills and spore print visually.'
    ],
    lookAlikeMr: 'दिसण्यास खाद्य तेकड्या/वारूळ अळंबीसारखी (Termitomyces) भासू शकते; हिरवट-राखाडी बीजाणूंवरून वेगळी ओळखा.',
    lookAlikeHi: 'दिखने में खाद्य दीमक मशरूम (Termitomyces) जैसी लग सकती है; हरे-भूरे बीजाणु से अंतर पहचानें।',
    lookAlikeEn: 'Easily confused with edible Termitomyces mushrooms; check for greenish spore print and scaly cap.'
  },
  {
    pattern: /cleistanthus\s+collinus/i,
    reasonMr: 'गरारी (Cleistanthus collinus) ही मध्य भारतातील अत्यंत प्राणघातक विषारी वनस्पती आहे — पानांचा काढा किंवा रस हृदयाची धडधड व मूत्रपिंड निकामी करू शकतो.',
    reasonHi: 'गरारी (Cleistanthus collinus) मध्य भारत का अत्यंत प्राणघातक विषैला वृक्ष है — पत्तियों का रस हृदय व गुर्दे के लिए घातक है।',
    reasonEn: 'Highly lethal toxic forest tree (Garari) — leaves contain cleistanthin glycosides causing fatal hypokalemia and cardiac arrhythmia.',
    tipsMr: [
      'पाने, साल किंवा फळे चुकूनही चाखू नका; गुरांना किंवा शेळ्यांना पाने खाऊ देऊ नका.',
      'पाण्याचा स्रोत किंवा तलावात गरारीच्या फांद्या टाकणे टाळा.'
    ],
    tipsHi: [
      'पत्तियाँ, छाल या फल कभी न चखें; मवेशियों को पत्तियाँ चरने से रोकें।',
      'जलस्रोतों में इसकी टहनियाँ न डालें।'
    ],
    tipsEn: [
      'Never taste leaves, bark, or fruits; keep livestock away from cut foliage.',
      'Do not discard cut branches into streams or wildlife waterholes.'
    ]
  },
  {
    pattern: /semecarpus\s+anacardium/i,
    reasonMr: 'बिब्ब्याच्या (Semecarpus anacardium) काळ्या फळातील तेल (Bhilawanol/Urushiol) त्वचेवर तीव्र फोड, जळजळ आणि काळे डाग पाडते.',
    reasonHi: 'भिलावा (Semecarpus anacardium) के काले फल का तेल त्वचा पर गंभीर फफोले और जलन पैदा करता है।',
    reasonEn: 'Black pericarp oil (bhilawanol/urushiol) is a potent vesicant causing severe blistering contact dermatitis.',
    tipsMr: [
      'कच्च्या किंवा काळ्या फळाचा रस उघड्या हाताने स्पर्श करू नका; फळाचा फक्त केशरी मांसल देठ (गोडंबीचा भाग) वेगळा असतो.',
      'तेल लागल्यास लगेच भरपूर थंड पाणी व साबणाने धुवा.'
    ],
    tipsHi: [
      'काले नट का तेल नंगे हाथों से न छुएं; आँखों व चेहरे से दूर रखें।',
      'संपर्क होने पर तुरंत ठंडे पानी व साबुन से धो लें।'
    ],
    tipsEn: [
      'Never crack the black nut bare-handed or allow oil near eyes or face.',
      'Wash immediately with cool water and soap if sap contacts skin.'
    ]
  },
  {
    pattern: /abrus\s+precatorius|gloriosa\s+superba|datura|cascabela|thevetia|nerium|ricinus|strychnos\s+nux|calotropis|argemone\s+mexicana|jatropha|euphorbia\s+tirucalli|euphorbia\s+neriifolia|euphorbia\s+heterophylla|ipomoea\s+carnea|xanthium\s+strumarium|lantana\s+camara/i,
    reasonMr: 'या वनस्पतीमध्ये तीव्र विषारी अल्कलॉइड्स/रस (Latex/Toxins) असतात; अयोग्य सेवनाने किंवा डोळ्यांत रस गेल्यास धोका होऊ शकतो.',
    reasonHi: 'इस पौधे में तीव्र विषैले तत्व/दूध (लैटेक्स) होते हैं; गलत सेवन या आंखों के संपर्क से खतरा हो सकता है।',
    reasonEn: 'Contains potent toxic alkaloids or caustic sap/latex; ingestion or eye contact poses serious risk.',
    tipsMr: [
      'बिया, मूळ किंवा पांढरा चीक थेट तोंडात किंवा डोळ्यांच्या संपर्कात येऊ देऊ नका.',
      'वन्यप्राणी व गुरांसाठी चरण्यास अयोग्य; क्षेत्रीय निरीक्षणावेळी हातमोजे वापरा.'
    ],
    tipsHi: [
      'बीज, जड़ या सफेद दूध को मुंह या आंखों के संपर्क से दूर रखें।',
      'पशुओं के चरने हेतु असुरक्षित; क्षेत्रीय निरीक्षण में सावधानी बरतें।'
    ],
    tipsEn: [
      'Keep seeds, tubers, and milky latex strictly away from mouth, eyes, and broken skin.',
      'Hazardous to grazing livestock; handle carefully during field documentation.'
    ]
  },
  {
    pattern: /sorghum\s+halepense/i,
    reasonMr: 'बारू गवताच्या (Sorghum halepense) दुष्काळग्रस्त कोवळ्या कोंबांमध्ये सायनाइड (HCN / Prussic acid) तयार होऊ शकते, ज्यामुळे गुरांना विषबाधा होऊ शकते.',
    reasonHi: 'जॉनसन घास (Sorghum halepense) के सूखा-प्रभावित कोमल अंकुरों में प्रूसिक एसिड (HCN) बन सकता है, जो पशुओं के लिए विषाक्त है।',
    reasonEn: 'Young, drought-stressed, or wilted shoots accumulate cyanogenic glycosides (prussic acid / HCN) hazardous to grazing cattle.',
    tipsMr: [
      'दुष्काळानंतर लगेच आलेले कोवळे फुटवे (५० सेमीपेक्षा कमी उंचीचे) थेट गुरांना चारू नका.',
      'पूर्ण परिपक्व झालेले किंवा सुकवलेले वाळलेले गवत तुलनेने सुरक्षित असते.'
    ],
    tipsHi: [
      'सूखे के बाद निकले छोटे कोमल अंकुर (<50 cm) सीधे मवेशियों को न चराएं।',
      'पूर्ण विकसित या अच्छी तरह सूखी घास अपेक्षाकृत सुरक्षित होती है।'
    ],
    tipsEn: [
      'Avoid grazing livestock on young (<50 cm), drought-stressed, or frost-damaged regrowth.',
      'Mature flowering culms or properly cured dry hay have much lower HCN risk.'
    ]
  },
  {
    pattern: /mucuna\s+pruriens/i,
    reasonMr: 'शेंगांवर असणारे तपकिरी काटेरी केस (Trichomes) त्वचेवर तीव्र खाज व जळजळ निर्माण करतात.',
    reasonHi: 'फलियों पर मौजूद भूरे रोएं (ट्राइकोम्स) त्वचा में तेज खुजली और जलन पैदा करते हैं।',
    reasonEn: 'Velvety stinging hairs on mature pods cause intense itching and contact dermatitis.',
    tipsMr: [
      'वाळलेल्या किंवा पक्व शेंगांना उघड्या हाताने स्पर्श करू नका.',
      'केस लागल्यास चोळू नका — स्वच्छ पाणी व सौम्य साबणाने धुवा.'
    ],
    tipsHi: [
      'पकी या सूखी फलियों को नंगे हाथों से न छुएं।',
      'संपर्क होने पर रगड़ें नहीं — ठंडे पानी और साबुन से धो लें।'
    ],
    tipsEn: [
      'Avoid touching dry or ripening pods with bare hands.',
      'If hairs contact skin, rinse gently with cool water and soap without rubbing.'
    ]
  },
  {
    pattern: /parthenium\s+hysterophorus/i,
    reasonMr: 'गाजर गवताचे परागकण व पानसंपर्क त्वचा अ‍ॅलर्जी (Contact Dermatitis), शिंका आणि दम्याचा त्रास वाढवू शकतात.',
    reasonHi: 'गाजर घास के परागकण और पत्तों के संपर्क से त्वचा एलर्जी, छींक और श्वसन समस्या हो सकती है।',
    reasonEn: 'Severe airborne pollen & contact allergen causing dermatitis, rhinitis, and asthma.',
    tipsMr: [
      'फुलोऱ्यात असताना तण उपटताना हातमोजे व मास्क वापरणे अत्यावश्यक आहे.',
      'फुलोरा येण्यापूर्वी (बी तयार होण्याआधी) मुळासकट निर्मूलन करा.'
    ],
    tipsHi: [
      'फूल आने पर उखाड़ते समय दस्ताने और मास्क अवश्य पहनें।',
      'बीज बनने से पहले जड़ सहित नियंत्रण करें।'
    ],
    tipsEn: [
      'Always wear gloves and a dust mask when uprooting flowering plants.',
      'Remove before seed set to prevent rapid pasture invasion.'
    ]
  }
];

const EDIBLE_WILD_MUSHROOM_PATTERN = /termitomyces|astraeus|auricularia|pleurotus|cantharellus|volvariella/i;
const INEDIBLE_WOODY_FUNGI_PATTERN = /ganoderma|pycnoporus|trametes|schizophyllum|daldinia|xylaria|fomes|phellinus|coprinopsis|cyathus|phallus|geastrum|lycoperdon/i;

export function getSpeciesSafetyProfile(species: GrassSpecies): SpeciesSafetyProfile | null {
  const sci = (species.scientificName || '').trim();
  const existingCautionMr = (species.safetyWarningMr || species.edibilityOrCautionMr || '').trim();
  const existingCautionEn = (species.safetyWarning || species.edibilityOrCautionEn || '').trim();
  const isFungi = species.plantType === 'fungi_algae_lichen' && species.fungiAlgaeLichenCategory === 'forest_fungi';
  const isAlgaeOrLichen =
    species.plantType === 'fungi_algae_lichen' &&
    (species.fungiAlgaeLichenCategory === 'forest_algae' || species.fungiAlgaeLichenCategory === 'forest_lichen');
  const isWeed = species.plantType === 'weed';
  const isMedicinal = species.plantType === 'medicinal';
  const isParasitic =
    species.plantType === 'climber_parasite' && species.climberParasiteCategory === 'parasitic_plant';

  // 1. Explicit scientifically known toxic / irritant / allergen matches
  for (const rule of TOXIC_GENERA_OR_SPECIES) {
    if (rule.pattern.test(sci)) {
      const isParthenium = /parthenium/i.test(sci);
      const isMucuna = /mucuna/i.test(sci);
      return {
        tier: isParthenium ? 'allergen' : isMucuna ? 'thorn_irritant' : 'toxic',
        severity: isParthenium || isMucuna ? 'medium' : 'high',
        badgeMr: isParthenium ? 'अ‍ॅलर्जी तण' : isMucuna ? 'त्वचा खाज सावधान' : 'विषारी · सावधगिरी',
        badgeHi: isParthenium ? 'एलर्जी खरपतवार' : isMucuna ? 'त्वचा जलन' : 'विषाक्त · सावधानी',
        badgeEn: isParthenium ? 'Allergen Weed' : isMucuna ? 'Stinging Hairs' : 'Toxic · Caution',
        titleMr: isParthenium
          ? 'अ‍ॅलर्जी व श्वसन खबरदारी'
          : isMucuna
          ? 'स्पर्श खाज व सुरक्षित हाताळणी'
          : 'विषारीपणा व सुरक्षित हाताळणी इशारा',
        titleHi: isParthenium
          ? 'एलर्जी व श्वसन सावधानी'
          : isMucuna
          ? 'स्पर्श जलन व सुरक्षित देखभाल'
          : 'विषाक्तता व सुरक्षित संचालन चेतावनी',
        titleEn: isParthenium
          ? 'Allergen & Contact Caution'
          : isMucuna
          ? 'Stinging Hair Contact Warning'
          : 'Toxicity & Safe-Handling Warning',
        summaryMr: existingCautionMr || rule.reasonMr,
        summaryHi: rule.reasonHi,
        summaryEn: existingCautionEn || rule.reasonEn,
        handlingTipsMr: rule.tipsMr,
        handlingTipsHi: rule.tipsHi,
        handlingTipsEn: rule.tipsEn,
        lookAlikeAlertMr: rule.lookAlikeMr,
        lookAlikeAlertHi: rule.lookAlikeHi,
        lookAlikeAlertEn: rule.lookAlikeEn,
        showCardBadge: true
      };
    }
  }

  // 2. Any species explicitly flagged Toxic palatability
  if (species.palatability === 'Toxic') {
    return {
      tier: 'toxic',
      severity: 'high',
      badgeMr: 'विषारी प्रजाती',
      badgeHi: 'विषाक्त प्रजाति',
      badgeEn: 'Toxic Species',
      titleMr: 'विषाक्तता व क्षेत्रीय सुरक्षा इशारा',
      titleHi: 'विषाक्तता व क्षेत्रीय सुरक्षा चेतावनी',
      titleEn: 'Toxicity & Field Safety Alert',
      summaryMr:
        existingCautionMr ||
        'ही प्रजाती वन्यजीव चारा किंवा मानवी सेवनासाठी विषारी मानली जाते. केवळ शास्त्रीय ओळख व निरीक्षणापुरतीच हाताळा.',
      summaryHi:
        'यह प्रजाति चारा या मानव सेवन के लिए विषाक्त मानी जाती है। केवल वैज्ञानिक पहचान व निरीक्षण तक सीमित रखें।',
      summaryEn:
        existingCautionEn ||
        'Classified as toxic for grazing or ingestion. Restrict interaction to non-contact field documentation.',
      handlingTipsMr: [
        'कोणताही वनस्पती भाग चाखू नका; चीक किंवा रस त्वचेवर लागू देऊ नका.',
        'गुरे किंवा वन्यप्राण्यांसाठी चारा म्हणून वापर टाळा.'
      ],
      handlingTipsHi: [
        'पौधे के किसी भी भाग को न चखें और रस/दूध त्वचा से दूर रखें।',
        'पशुओं के चारे के रूप में उपयोग न करें।'
      ],
      handlingTipsEn: [
        'Do not taste plant parts or allow sap to touch eyes or skin.',
        'Unsuitable and potentially hazardous as livestock forage.'
      ],
      showCardBadge: true
    };
  }

  // 3. Forest Fungi: Wild Mushroom Look-Alike & Edibility Caution
  if (isFungi) {
    const isEdibleGroup = EDIBLE_WILD_MUSHROOM_PATTERN.test(sci);
    const isWoodyInedible = INEDIBLE_WOODY_FUNGI_PATTERN.test(sci);

    if (isEdibleGroup) {
      return {
        tier: 'mushroom_lookalike',
        severity: 'medium',
        badgeMr: 'अळंबी ओळख खबरदारी',
        badgeHi: 'मशरूम पहचान सावधानी',
        badgeEn: 'Foraging Look-Alike Caution',
        titleMr: 'वन अळंबी व विषारी समरूप (Look-Alike) खबरदारी',
        titleHi: 'वन मशरूम व विषाक्त समरूप सावधानी',
        titleEn: 'Wild Mushroom Look-Alike Warning',
        summaryMr:
          existingCautionMr ||
          'ही पारंपरिक वन अळंबी असली तरी जंगलात तिच्यासारख्या दिसणाऱ्या विषारी अळंब्या (उदा. Chlorophyllum molybdites) वाढतात.',
        summaryHi:
          'यह पारंपरिक वन मशरूम है, लेकिन जंगल में इसके जैसे दिखने वाले विषैले मशरूम भी उगते हैं।',
        summaryEn:
          existingCautionEn ||
          'Even for traditionally known wild fungi, toxic look-alikes (such as Chlorophyllum molybdites) share the same monsoon forest floor.',
        handlingTipsMr: [
          '१००% खात्रीशिवाय व स्थानिक जाणकार/तज्ज्ञांच्या पडताळणीशिवाय जंगली अळंबी खाऊ नका.',
          'संरक्षित व्याघ्र प्रकल्पातील बुरशी वनपरिसंस्थेचे विघटक आहेत — तोडू नका.'
        ],
        handlingTipsHi: [
          'पूर्ण पुष्टि और विशेषज्ञ जांच के बिना जंगली मशरूम का सेवन न करें।',
          'संरक्षित वन में कवक पारिस्थितिकी के अपघटक हैं — इन्हें न तोड़ें।'
        ],
        handlingTipsEn: [
          'Never consume wild forest mushrooms without 100% mycological confirmation.',
          'Leave fruiting bodies undisturbed inside protected tiger reserve habitats.'
        ],
        lookAlikeAlertMr: 'गिल्सचा रंग (पांढरा विरुद्ध हिरवट-राखाडी), देठावरील वलय व वाढण्याचे माध्यम (वारूळ/माती) अवश्य तपासा.',
        lookAlikeAlertHi: 'गिल्स का रंग (सफेद बनाम हरा-भूरा), तने की रिंग और उगने का स्थान अवश्य जांचें।',
        lookAlikeAlertEn: 'Always verify gill colour, spore print, stem ring, and substrate before drawing conclusions.',
        showCardBadge: true
      };
    }

    return {
      tier: isWoodyInedible ? 'mushroom_lookalike' : 'toxic',
      severity: 'medium',
      badgeMr: 'अखाद्य वन बुरशी',
      badgeHi: 'अखाद्य वन कवक',
      badgeEn: 'Inedible Wild Fungus',
      titleMr: 'वन बुरशी सुरक्षित निरीक्षण मार्गदर्शक',
      titleHi: 'वन कवक सुरक्षित निरीक्षण मार्गदर्शिका',
      titleEn: 'Wild Fungus Safe-Observation Notice',
      summaryMr:
        existingCautionMr ||
        'ही जंगली बुरशी खाण्यासाठी अयोग्य (कठीण लाकडी पोत किंवा संभाव्य विषारी) आहे; वनजमीन विघटन व औषधी संशोधनासाठी महत्त्वाची आहे.',
      summaryHi:
        'यह वन कवक भोजन के लिए अनुपयुक्त (कठोर या संभावित विषाक्त) है; केवल वन पारिस्थितिकी अध्ययन हेतु अवलोकन करें।',
      summaryEn:
        existingCautionEn ||
        'Inedible woody or potentially toxic wild forest fungus — observe in situ for decomposition ecology only.',
      handlingTipsMr: [
        'जंगलातील बुरशी चाखून पाहू नका किंवा कच्चे सेवन करू नका.',
        'स्पर्श केल्यास हात स्वच्छ धुवा; मृत लाकडावरील विघटन चक्र जपा.'
      ],
      handlingTipsHi: [
        'जंगली कवक को चखें नहीं और न ही कच्चा उपयोग करें।',
        'स्पर्श के बाद हाथ धोएं; प्राकृतिक वन अपघटन चक्र की रक्षा करें।'
      ],
      handlingTipsEn: [
        'Do not taste or ingest wild fruiting bodies.',
        'Wash hands after close inspection and leave deadwood decomposers intact.'
      ],
      showCardBadge: true
    };
  }

  // 4. Forest Algae & Lichens: Ecological Sensitivity & Safe Handling
  if (isAlgaeOrLichen) {
    const isLichen = species.fungiAlgaeLichenCategory === 'forest_lichen';
    return {
      tier: 'medicinal_caution',
      severity: 'info',
      badgeMr: isLichen ? 'हवा गुणवत्ता निर्देशक' : 'जलपरिसंस्था निर्देशक',
      badgeHi: isLichen ? 'वायु गुणवत्ता संकेतक' : 'जल पारिस्थितिकी संकेतक',
      badgeEn: isLichen ? 'Air-Quality Bioindicator' : 'Water Bioindicator',
      titleMr: isLichen ? 'दगडफूल संवर्धन व सुरक्षित निरीक्षण' : 'वन शैवाल व जलसुरक्षा टीप',
      titleHi: isLichen ? 'लाइकेन संरक्षण व सुरक्षित अवलोकन' : 'वन शैवाल व जल सुरक्षा टिप',
      titleEn: isLichen ? 'Lichen Conservation & Handling Note' : 'Forest Algae & Water Caution',
      summaryMr:
        existingCautionMr ||
        (isLichen
          ? 'दगडफूल अत्यंत मंद गतीने (वर्षाला काही मिमी) वाढते; झाडाच्या सालीवरून ओरबाडू नका.'
          : 'ओढे-डबक्यांतील दाट शैवाल (विशेषतः सायनोबॅक्टेरिया) असलेले पाणी उकळल्याशिवाय पिणे टाळा.'),
      summaryHi:
        isLichen
          ? 'लाइकेन अत्यंत धीमी गति से बढ़ते हैं; पेड़ की छाल या चट्टान से इन्हें न खुरचें।'
          : 'झरनों या तालाबों में घने शैवाल युक्त जल को बिना शुद्धिकरण न पिएं।',
      summaryEn:
        existingCautionEn ||
        (isLichen
          ? 'Lichens grow only a few millimetres per year and signal clean forest air; never scrape from bark or rock.'
          : 'Avoid drinking untreated water from stagnant forest pools with dense algal blooms.'),
      handlingTipsMr: isLichen
        ? ['फक्त सूक्ष्मदर्शक / लूप वापरून थॅलसची रचना तपासा.', 'संरक्षित जंगलातून दगडफूल गोळा करू नका.']
        : ['पाण्याच्या स्वच्छतेचे व ऑक्सिजन प्रवाहाचे निरीक्षण करण्यासाठी छायाचित्र घ्या.'],
      handlingTipsHi: isLichen
        ? ['केवल लूप (मैग्नीफायर) से संरचना देखें, छाल से अलग न करें।']
        : ['जल स्रोत के स्वास्थ्य आकलन हेतु केवल फोटो दर्ज करें।'],
      handlingTipsEn: isLichen
        ? ['Inspect thallus lobes with the 2.5x loupe without detaching from bark.']
        : ['Document algal mats photographically as freshwater habitat indicators.'],
      showCardBadge: false
    };
  }

  // 5. Parasitic Plants
  if (isParasitic) {
    return {
      tier: 'parasitic_host',
      severity: 'medium',
      badgeMr: 'परजीवी · वृक्ष तपासणी',
      badgeHi: 'परजीवी · वृक्ष जांच',
      badgeEn: 'Parasitic · Host Check',
      titleMr: 'परजीवी वनस्पती व आश्रयवृक्ष खबरदारी',
      titleHi: 'परजीवी पौधा व आश्रय वृक्ष सावधानी',
      titleEn: 'Parasitic Flora & Host-Tree Care',
      summaryMr:
        existingCautionMr ||
        'ही परजीवी वनस्पती आश्रयदात्या वृक्षातून पाणी व अन्नद्रव्ये शोषते; अतिप्रसार झाल्यास वृक्षाच्या फांद्या कमकुवत होऊ शकतात.',
      summaryHi:
        'यह परजीवी पौधा आश्रय वृक्ष से जल और पोषक तत्व सोखता है; अत्यधिक फैलाव से वृक्ष की शाखाएं कमजोर हो सकती हैं।',
      summaryEn:
        existingCautionEn ||
        'Draws water and nutrients from host trees via haustoria; monitor valuable timber/fruit trees for heavy infestation.',
      handlingTipsMr: [
        'वनक्षेत्रातील नैसर्गिक परजीवी वनस्पतींचे शास्त्रीय निरीक्षण करताना वृक्षाची साल इजाग्रस्त करू नका.',
        'अमरवेलसारखे (Cuscuta) तण शेती किंवा रोपवाटिकेत पसरू नये म्हणून काळजी घ्या.'
      ],
      handlingTipsHi: [
        'निरीक्षण के समय आश्रय वृक्ष की छाल को नुकसान न पहुंचाएं।',
        'अमरबेल जैसे परजीवी को नर्सरी या फसलों में फैलने से रोकें।'
      ],
      handlingTipsEn: [
        'Avoid damaging host bark during examination.',
        'Prevent vegetative fragments (e.g., Cuscuta stems) from spreading into nurseries.'
      ],
      showCardBadge: true
    };
  }

  // 6. Invasive / Contact-Irritant Weeds with existing warning or invasive_forest
  if (isWeed && (existingCautionMr || existingCautionEn || species.weedCategory === 'invasive_forest')) {
    return {
      tier: 'allergen',
      severity: 'medium',
      badgeMr: 'आक्रमक तण · सावधगिरी',
      badgeHi: 'आक्रामक खरपतवार',
      badgeEn: 'Invasive · Caution',
      titleMr: 'तण हाताळणी व कुरण संरक्षण खबरदारी',
      titleHi: 'खरपतवार संचालन व चारागाह सावधानी',
      titleEn: 'Invasive Weed Handling & Meadow Caution',
      summaryMr:
        existingCautionMr ||
        'हे आक्रमक तण स्थानिक गवतकुरणांचा नाश करते; काही भागांत काटे, कडू रस किंवा बिया प्राण्यांच्या कातडीस चिकटू शकतात.',
      summaryHi:
        'यह आक्रामक खरपतवार देशी घासभूमियों को नुकसान पहुंचाता है; कांटों या रस से सावधानी बरतें।',
      summaryEn:
        existingCautionEn ||
        'Invasive weed that displaces native palatable grasses; handle with gloves to avoid sap irritation or seed spread.',
      handlingTipsMr: [
        'बूट व कपड्यांवर चिकटणाऱ्या बिया इतर स्वच्छ कुरणांत पसरू नयेत म्हणून झटकून घ्या.',
        'निर्मूलन कामात हातमोजे वापरा व फुलोरा येण्यापूर्वी नियंत्रण करा.'
      ],
      handlingTipsHi: [
        'जूतों और कपड़ों पर चिपकने वाले बीज अन्य स्वच्छ क्षेत्रों में न ले जाएं।',
        'नियंत्रण कार्य में दस्तानों का उपयोग करें।'
      ],
      handlingTipsEn: [
        'Brush off burrs or seeds from boots and clothing before entering clean meadows.',
        'Wear gloves during removal and target plants prior to seed dispersal.'
      ],
      showCardBadge: Boolean(existingCautionMr || existingCautionEn)
    };
  }

  // 7. Medicinal Species: Safety warning or standard Ayurvedic dosage guidance
  if (isMedicinal || existingCautionMr || existingCautionEn) {
    const hasExplicitDanger = Boolean(existingCautionMr || existingCautionEn);
    return {
      tier: 'medicinal_caution',
      severity: hasExplicitDanger ? 'medium' : 'info',
      badgeMr: hasExplicitDanger ? 'औषधी खबरदारी' : 'वैद्यकीय सल्ला आवश्यक',
      badgeHi: hasExplicitDanger ? 'औषधीय सावधानी' : 'चिकित्सक सलाह जरूरी',
      badgeEn: hasExplicitDanger ? 'Medicinal Caution' : 'Dosage Guidance',
      titleMr: hasExplicitDanger
        ? 'वनौषधी सुरक्षा व मात्रा खबरदारी'
        : 'सुरक्षित वनौषधी वापर मार्गदर्शक',
      titleHi: hasExplicitDanger
        ? 'वनौषधि सुरक्षा व मात्रा सावधानी'
        : 'सुरक्षित वनौषधि उपयोग मार्गदर्शिका',
      titleEn: hasExplicitDanger
        ? 'Medicinal Safety & Dosage Caution'
        : 'Safe Ethnobotanical Use Notice',
      summaryMr:
        existingCautionMr ||
        'पारंपरिक वनौषधींची मात्रा, वय व प्रकृतीनुसार बदलते; अचूक प्रजाती ओळख व वैद्यकीय तज्ज्ञांच्या सल्ल्याशिवाय अंतर्गत सेवन करू नये.',
      summaryHi:
        'पारंपरिक वनौषधियों की मात्रा व्यक्ति व स्थिति के अनुसार बदलती है; विशेषज्ञ सलाह के बिना आंतरिक सेवन न करें।',
      summaryEn:
        existingCautionEn ||
        'Ethnobotanical dosages vary by preparation and constitution; consult a qualified physician and confirm exact taxonomy before use.',
      handlingTipsMr: [
        'गर्भवती महिला, लहान मुले व जुनाट आजाराच्या रुग्णांनी तज्ज्ञांच्या सल्ल्याशिवाय वनौषधी घेऊ नयेत.',
        'जंगलातील दुर्मिळ औषधी वनस्पतींची मुळे किंवा साल अनियंत्रितपणे काढू नका.'
      ],
      handlingTipsHi: [
        'गर्भवती महिलाएं, बच्चे और दीर्घकालिक रोगी बिना वैद्यकीय परामर्श सेवन न करें।',
        'संरक्षित वन क्षेत्रों से औषधीय जड़ों या छाल का अवैध संग्रह न करें।'
      ],
      handlingTipsEn: [
        'Not recommended for self-medication during pregnancy or chronic illness without medical advice.',
        'Avoid unsustainable harvesting of roots or bark from wild forest populations.'
      ],
      showCardBadge: hasExplicitDanger
    };
  }

  return null;
}

export function getSafetyText(
  profile: SpeciesSafetyProfile,
  lang: Language
): {
  badge: string;
  title: string;
  summary: string;
  tips: string[];
  lookAlike?: string;
} {
  if (lang === 'en') {
    return {
      badge: profile.badgeEn,
      title: profile.titleEn,
      summary: profile.summaryEn,
      tips: profile.handlingTipsEn,
      lookAlike: profile.lookAlikeAlertEn
    };
  }
  if (lang === 'hi') {
    return {
      badge: profile.badgeHi,
      title: profile.titleHi,
      summary: profile.summaryHi,
      tips: profile.handlingTipsHi,
      lookAlike: profile.lookAlikeAlertHi
    };
  }
  return {
    badge: profile.badgeMr,
    title: profile.titleMr,
    summary: profile.summaryMr,
    tips: profile.handlingTipsMr,
    lookAlike: profile.lookAlikeAlertMr
  };
}
