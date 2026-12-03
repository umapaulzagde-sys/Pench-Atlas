import { GrassSpecies } from '../types';

export type GrazingPhaseStatus = 'eagerly_eaten' | 'moderately_eaten' | 'avoided';

export interface GrazingStageDetail {
  status: GrazingPhaseStatus;
  badgeMr: string;
  badgeHi: string;
  badgeEn: string;
  detailMr: string;
  detailHi: string;
  detailEn: string;
}

export interface GrassGrazingStageProfile {
  patternBadgeMr: string;
  patternBadgeHi: string;
  patternBadgeEn: string;
  patternTone: 'both_good' | 'young_only' | 'limited';
  startingPhase: GrazingStageDetail;
  maturedPhase: GrazingStageDetail;
  managementTipMr: string;
  managementTipHi: string;
  managementTipEn: string;
}

interface CuratedGrazingRule {
  match: RegExp;
  profile: GrassGrazingStageProfile;
}

const CURATED_GRASS_GRAZING_RULES: CuratedGrazingRule[] = [
  {
    match: /heteropogon/i,
    profile: {
      patternTone: 'young_only',
      patternBadgeMr: 'कोवळे खातात · पक्व झाल्यावर टाळतात',
      patternBadgeHi: 'कोमल खाते हैं · पकने पर नहीं खाते',
      patternBadgeEn: 'Eaten Young · Avoided When Matured',
      startingPhase: {
        status: 'eagerly_eaten',
        badgeMr: 'आवडीने खातात',
        badgeHi: 'चाव से खाते हैं',
        badgeEn: 'Eagerly Eaten',
        detailMr: 'पावसाळ्याच्या सुरुवातीला (जून–ऑगस्ट) कोवळी हिरवी पाने व कोंब चितळ, सांबर, गवा आणि गुरांना खूप आवडतात; या अवस्थेत काटेरी कुसळे नसतात.',
        detailHi: 'मानसून की शुरुआत (जून–अगस्त) में कोमल हरी पत्तियाँ चीतल, सांभर, गौर और मवेशी चाव से खाते हैं; इस अवस्था में नुकीले काँटे नहीं होते।',
        detailEn: 'In early monsoon (Jun–Aug), young tender shoots are eagerly grazed by Chital, Sambar, Gaur, and cattle before sharp spear awns form.'
      },
      maturedPhase: {
        status: 'avoided',
        badgeMr: 'पक्व झाल्यावर खात नाहीत',
        badgeHi: 'पकने पर नहीं खाते',
        badgeEn: 'Avoided When Matured',
        detailMr: 'फुलोऱ्यानंतर (ऑक्टोबर–फेब्रुवारी) काळे पिळदार व सुईसारखे तीक्ष्ण कुसळ तयार होतात; ते प्राण्यांच्या तोंडात, हिरड्यांत व कातडीत रुततात म्हणून वन्यजीव व गुरे पक्व गवत खाणे टाळतात.',
        detailHi: 'फूल आने के बाद (अक्टूबर–फ़रवरी) काले मुड़े हुए सुई-जैसे नुकीले काँटे (Awns) बन जाते हैं जो मुँह और खाल में चुभते हैं, इसलिए पशु पकी घास नहीं खाते।',
        detailEn: 'After flowering (Oct–Feb), sharp twisted black spear-awns penetrate mouths, gums, and hides, so deer, Gaur, and cattle strictly avoid matured tussocks.'
      },
      managementTipMr: 'कुसळे कडक होण्यापूर्वीच सुरुवातीच्या कोवळ्या अवस्थेत नियंत्रित चराई किंवा कापणी केल्यास याचा उत्तम चारा उपयोग होतो.',
      managementTipHi: 'काँटे सख्त होने से पहले शुरुआती कोमल अवस्था में नियंत्रित चराई या कटाई करने से उत्तम चारा मिलता है।',
      managementTipEn: 'Best utilized via early vegetative grazing or pre-flowering cutting before spear-like awns harden.'
    }
  },
  {
    match: /aristida/i,
    profile: {
      patternTone: 'young_only',
      patternBadgeMr: 'फक्त कोवळे अंकुर · पक्व टाळले जाते',
      patternBadgeHi: 'केवल कोमल अंकुर · पकने पर अखाद्य',
      patternBadgeEn: 'Tender Sprouts Only · Avoided Matured',
      startingPhase: {
        status: 'moderately_eaten',
        badgeMr: 'कोवळ्या अवस्थेतच चराई',
        badgeHi: 'केवल कोमल अवस्था में',
        badgeEn: 'Grazed Only When Young',
        detailMr: 'पहिल्या पावसातील अगदी कोवळे हिरवे कोंब हरणे, काळवीट व शेळ्या हलकेच चरतात.',
        detailHi: 'पहली बारिश के बहुत कोमल हरे अंकुर हिरण, कृष्णमृग और बकरियाँ हल्के से चरती हैं।',
        detailEn: 'Only fresh early-monsoon sprouts are lightly nibbled by deer, blackbuck, and small herbivores before flowering.'
      },
      maturedPhase: {
        status: 'avoided',
        badgeMr: 'पक्व झाल्यावर पूर्ण टाळतात',
        badgeHi: 'पकने पर बिल्कुल नहीं खाते',
        badgeEn: 'Strictly Avoided Matured',
        detailMr: 'पक्व झाल्यावर तीन फाट्यांची टोकदार कुसळे (Three-awns) व कठीण काटक्या तयार होतात ज्या तोंडाला जखम करतात; वन्यजीव व गुरे ते अजिबात खात नाहीत.',
        detailHi: 'पकने पर तीन नोकदार काँटे और सख्त तने बन जाते हैं जो मुँह को घायल करते हैं; वन्यजीव व मवेशी इसे बिल्कुल नहीं खाते।',
        detailEn: 'Matured spikelets develop needle-sharp triple awns and wiry dry stems that injure mouths; avoided completely by grazers.'
      },
      managementTipMr: 'हे गवत वाढल्यास कुरणाचा दर्जा कमी झाल्याचे लक्षण असते; येथे मारवेल व पवन्या पुनरुज्जीवन करावे.',
      managementTipHi: 'इसकी अधिकता चरागाह के क्षरण का संकेत है; यहाँ मारवेल व पवन्या घास का पुनर्स्थापन करें।',
      managementTipEn: 'Dominance signals overgrazed soil; gradually replace by reseeding Dichanthium or Sehima.'
    }
  },
  {
    match: /themeda/i,
    profile: {
      patternTone: 'young_only',
      patternBadgeMr: 'कोवळे पौष्टिक · पक्व काटक्या टाळतात',
      patternBadgeHi: 'कोमल पौष्टिक · पकी सख्त घास नहीं खाते',
      patternBadgeEn: 'Nutritious Young · Coarse When Matured',
      startingPhase: {
        status: 'eagerly_eaten',
        badgeMr: 'आवडीने खातात',
        badgeHi: 'चाव से खाते हैं',
        badgeEn: 'Eagerly Eaten',
        detailMr: 'कोवळ्या पानांच्या अवस्थेत बोंगडा अतिशय रसाळ व प्रथिनयुक्त असतो; गवा, सांबर व चितळ मोठ्या आवडीने चरतात.',
        detailHi: 'कोमल पत्तियों की अवस्था में बोंगडा रसीला व पौष्टिक होता है; गौर, सांभर और चीतल चाव से चरते हैं।',
        detailEn: 'Young leafy monsoon growth is succulent and nutritious, eagerly grazed by Gaur, Sambar, and Chital.'
      },
      maturedPhase: {
        status: 'avoided',
        badgeMr: 'पक्व झाल्यावर सहसा खात नाहीत',
        badgeHi: 'पकने पर अधिकतर नहीं खाते',
        badgeEn: 'Mostly Avoided Matured',
        detailMr: 'फुलोऱ्यानंतर दांडे खूप जाड, उंच, लाकडी व टोकदार कुसळांचे होतात; चितळ व इतर प्राणी पक्व बोंगडा खाणे टाळतात (केवळ गवा कधीकधी कोवळे शेंडे खातो).',
        detailHi: 'पकने पर तने बहुत मोटे, ऊँचे, सख्त व नुकीले हो जाते हैं; चीतल और अधिकतर पशु इसे खाना छोड़ देते हैं।',
        detailEn: 'Matured stalks become tall, woody, fibrous, and sharp-awned; most deer avoid dry tussocks, leaving them mainly as wildlife shelter.'
      },
      managementTipMr: 'पेंच कुरणांमध्ये टप्प्याटप्प्याने नियंत्रित कापणी केल्यास कोवळी हिरवी फुटवा येऊन चितळ-सांबरांना चारा मिळतो.',
      managementTipHi: 'चरागाहों में चरणबद्ध कटाई से कोमल नई पत्तियाँ आती हैं जो चीतल-सांभर के लिए उत्तम चारा बनती हैं।',
      managementTipEn: 'Rotational cutting or patch management stimulates fresh tender shoots prized by Pench herbivores.'
    }
  },
  {
    match: /cymbopogon/i,
    profile: {
      patternTone: 'young_only',
      patternBadgeMr: 'अगदी कोवळे अल्प · पक्व सुगंधीमुळे टाळतात',
      patternBadgeHi: 'केवल बहुत कोमल · पकने पर तेज़ गंध से अखाद्य',
      patternBadgeEn: 'Slightly Nibbled Young · Avoided Matured',
      startingPhase: {
        status: 'moderately_eaten',
        badgeMr: 'सुरुवातीला थोडेसे खातात',
        badgeHi: 'शुरुआत में थोड़ा खाते हैं',
        badgeEn: 'Lightly Grazed Young',
        detailMr: 'तेलाचा उग्र वास तयार होण्यापूर्वी अगदी कोवळ्या पावसाळी पात्यांवर काही वन्यजीव व गुरे हलकी चराई करतात.',
        detailHi: 'तेज़ सुगंधित तेल बनने से पहले मानसून की बहुत कोमल पत्तियाँ कुछ वन्यजीव हल्के से खाते हैं।',
        detailEn: 'Very young early-monsoon leaves may be lightly nibbled before strong aromatic oils build up.'
      },
      maturedPhase: {
        status: 'avoided',
        badgeMr: 'पक्व झाल्यावर खात नाहीत',
        badgeHi: 'पकने पर नहीं खाते',
        badgeEn: 'Avoided When Matured',
        detailMr: 'पक्व झाल्यावर पानांमध्ये उग्र सुगंधी तेल (Geraniol/Citronellol) आणि खरखरीतपणा वाढतो, त्यामुळे चितळ, सांबर व गुरे पक्व रोशा गवत अजिबात खात नाहीत.',
        detailHi: 'पकने पर पत्तियों में तेज़ सुगंधित तेल और कड़वापन बढ़ जाता है, इसलिए चीतल, सांभर व मवेशी इसे नहीं खाते।',
        detailEn: 'Mature blades accumulate pungent essential oils and coarse rough edges, making them unpalatable to deer and livestock.'
      },
      managementTipMr: 'चारा कुरणात रोशा जास्त पसरल्यास कापणी करून तेल/गवताचे व्यवस्थापन करावे, जेणेकरून गोड चाऱ्याला जागा मिळेल.',
      managementTipHi: 'चारागाह में इसकी अधिकता होने पर समय पर कटाई करें ताकि मीठी चारा घास को स्थान मिले।',
      managementTipEn: 'Manage dense stands in forage meadows so palatable grasses are not shaded out.'
    }
  },
  {
    match: /saccharum|imperata|desmostachya|vetiveria|chrysopogon_zizanioides|thysanolaena|phragmites/i,
    profile: {
      patternTone: 'young_only',
      patternBadgeMr: 'नवीन कोवळे कोंब खातात · पक्व टाळतात',
      patternBadgeHi: 'नए कोमल अंकुर खाते हैं · पकी घास अखाद्य',
      patternBadgeEn: 'Young Regrowth Eaten · Matured Avoided',
      startingPhase: {
        status: 'eagerly_eaten',
        badgeMr: 'कोवळे कोंब खातात',
        badgeHi: 'कोमल अंकुर खाते हैं',
        badgeEn: 'Fresh Shoots Eaten',
        detailMr: 'पावसाळ्यानंतर किंवा कापणीनंतर फुटणारे अगदी कोवळे, मऊ हिरवे कोंब गवा, सांबर व रानगव्यांना आवडतात.',
        detailHi: 'मानसून या कटाई के बाद निकलने वाले कोमल हरे अंकुर गौर, सांभर व भैंसों द्वारा चाव से खाए जाते हैं।',
        detailEn: 'Fresh tender regrowth after monsoon or cutting is readily grazed by Gaur, Sambar, and large herbivores.'
      },
      maturedPhase: {
        status: 'avoided',
        badgeMr: 'पक्व झाल्यावर खात नाहीत',
        badgeHi: 'पकने पर नहीं खाते',
        badgeEn: 'Avoided When Matured',
        detailMr: 'पक्व पानांच्या कडा सिलिकामुळे ब्लेडसारख्या धारदार व काठ्यासारख्या टणक होतात; तोंड कापण्याची भीती असल्याने प्राणी पक्व गवत खात नाहीत.',
        detailHi: 'पकी पत्तियों के किनारे सिलिका के कारण ब्लेड जैसे धारदार व सख्त हो जाते हैं; इसलिए जानवर पकी घास नहीं खाते।',
        detailEn: 'Matured leaves become razor-sharp with silica and tough woody culms that cut mouths, so wildlife avoid eating mature stands.'
      },
      managementTipMr: 'पक्व गवत वाघ, बिबट्या व पाडसांना उत्तम लपण (Cover) देते; निवडक पट्ट्यांत कापणी केल्यास चारा व लपण दोन्ही मिळतात.',
      managementTipHi: 'पकी ऊँची घास वन्यजीवों को आश्रय (Cover) देती है; चुनिंदा पट्टियों में कटाई से चारा और आश्रय दोनों मिलते हैं।',
      managementTipEn: 'Retain patches for tiger/fawn cover while cutting selected strips to maintain tender forage regrowth.'
    }
  },
  {
    match: /dichanthium|sehima|chrysopogon_fulvus|cynodon|iseilema|bothriochloa|cenchrus_ciliaris|cenchrus_setigerus/i,
    profile: {
      patternTone: 'both_good',
      patternBadgeMr: 'कोवळे व पक्व दोन्ही अवस्थेत उत्तम चारा',
      patternBadgeHi: 'कोमल और पकी दोनों अवस्था में उत्तम चारा',
      patternBadgeEn: 'Eaten Both Young & Matured',
      startingPhase: {
        status: 'eagerly_eaten',
        badgeMr: 'अतिशय आवडीने खातात',
        badgeHi: 'अत्यंत चाव से खाते हैं',
        badgeEn: 'Relished When Young',
        detailMr: 'सुरुवातीच्या हिरव्या कोवळ्या अवस्थेत हे पेंचमधील सर्वोत्तम गोड व पौष्टिक गवत आहे; चितळ, काळवीट, नीलगाय, सांबर व गवा अतिशय आवडीने खातात.',
        detailHi: 'शुरुआती हरी कोमल अवस्था में यह पेंच की सर्वश्रेष्ठ मीठी व पौष्टिक घास है; चीतल, सांभर, नीलगाय और गौर बड़े चाव से खाते हैं।',
        detailEn: 'In early vegetative growth, this is premier sweet Pench forage eagerly relished by Chital, Sambar, Gaur, and Nilgai.'
      },
      maturedPhase: {
        status: 'eagerly_eaten',
        badgeMr: 'पक्व / सुकल्यावरही खातात',
        badgeHi: 'पकने व सूखने पर भी खाते हैं',
        badgeEn: 'Eaten Even When Matured',
        detailMr: 'फुलोऱ्यानंतर व वाळल्यावरही याचे दांडे मऊ, गोडसर व कुसळविरहित राहतात; हिवाळा व उन्हाळ्यात सुके गवत (Hay) म्हणूनही प्राणी हे आवडीने खातात.',
        detailHi: 'फूल आने और सूखने के बाद भी इसके तने मुलायम व स्वादिष्ट रहते हैं; सर्दी-गर्मी में सूखे चारे (Hay) के रूप में भी वन्यजीव इसे चाव से खाते हैं।',
        detailEn: 'Remains soft, non-prickly, and nutritious even after seeding; wildlife and livestock continue grazing it as high-grade standing hay in winter and summer.'
      },
      managementTipMr: 'पेंच कुरण विकासासाठी हे प्रथम क्रमांकाचे गवत आहे; बीजधारणा होऊ देऊन नैसर्गिक प्रसार वाढवावा.',
      managementTipHi: 'पेंच चरागाह विकास के लिए यह शीर्ष श्रेणी की घास है; बीज पकने देकर इसका प्राकृतिक फैलाव बढ़ाएँ।',
      managementTipEn: 'Top-priority climax grass for Pench meadow restoration—protect seed-set to expand natural stands.'
    }
  },
  {
    match: /sorghum_halepense/i,
    profile: {
      patternTone: 'limited',
      patternBadgeMr: 'मध्यम अवस्थेत चराई · कोवळे/दुष्काळी कोंब सावधगिरीने',
      patternBadgeHi: 'मध्यम अवस्था सुरक्षित · सूखे कोमल अंकुर में सावधानी',
      patternBadgeEn: 'Safe Mid-Stage · Caution on Wilted Sprouts',
      startingPhase: {
        status: 'moderately_eaten',
        badgeMr: 'सावधगिरीने / मर्यादित',
        badgeHi: 'सावधानी के साथ सीमित',
        badgeEn: 'Caution on Stressed Shoots',
        detailMr: 'चांगल्या पावसातील मध्यम कोवळी पाने गुरे व गवा खातात; पण दुष्काळात कोमेजलेल्या अगदी लहान कोंबांत प्रुसिक आम्ल (HCN) असू शकते.',
        detailHi: 'अच्छी बारिश की मध्यम कोमल पत्तियाँ पशु खाते हैं; पर सूखे में मुरझाए बहुत छोटे अंकुरों में HCN विषाक्तता हो सकती है।',
        detailEn: 'Healthy vegetative growth is grazed, but drought-stressed or wilted young shoots can accumulate prussic acid (HCN).'
      },
      maturedPhase: {
        status: 'moderately_eaten',
        badgeMr: 'पक्व दांडे कडक, पाने मध्यम',
        badgeHi: 'पके तने सख्त, पत्तियाँ मध्यम',
        badgeEn: 'Stalks Coarse, Leaves Moderate',
        detailMr: 'पक्व झाल्यावर उसासारखे जाड दांडे कडक होतात व प्राणी फक्त कोवळ्या पानांचे टोक आणि दाणेदार कणसे खातात.',
        detailHi: 'पकने पर तने गन्ने जैसे मोटे व सख्त हो जाते हैं; पशु केवल ऊपरी पत्तियाँ और दाने खाते हैं।',
        detailEn: 'Matured cane-like stalks become coarse and fibrous; grazers select only leaf tips while birds eat the mature grain.'
      },
      managementTipMr: 'दुष्काळग्रस्त किंवा कोमेजलेल्या बोरूच्या कोवळ्या कोंबांवर गुरांची चराई टाळावी; फुलोरा सुरू झाल्यावर ते सुरक्षित होते.',
      managementTipHi: 'सूखे से मुरझाए छोटे अंकुरों पर चराई से बचें; फूल आने के बाद यह सुरक्षित हो जाता है।',
      managementTipEn: 'Avoid grazing drought-stressed young sprouts; safe once plants reach full flowering or cured hay stage.'
    }
  },
  {
    match: /rottboellia|cenchrus_biflorus|setaria_verticillata|echinochloa_stagnina/i,
    profile: {
      patternTone: 'young_only',
      patternBadgeMr: 'कोवळे खातात · पक्व काटे/कुसळ टाळतात',
      patternBadgeHi: 'कोमल खाते हैं · पके काँटे/रोएँ नहीं खाते',
      patternBadgeEn: 'Eaten Young · Irritating/Spiny Matured',
      startingPhase: {
        status: 'eagerly_eaten',
        badgeMr: 'कोवळ्या अवस्थेत खातात',
        badgeHi: 'कोमल अवस्था में खाते हैं',
        badgeEn: 'Eaten When Young',
        detailMr: 'सुरुवातीच्या कोवळ्या हिरव्या अवस्थेत काटे किंवा खरखरीत केस नसल्याने हरणे व गुरे हे गवत खातात.',
        detailHi: 'शुरुआती कोमल अवस्था में काँटे या चुभने वाले रोएँ न होने से हिरण और मवेशी इसे खाते हैं।',
        detailEn: 'Before burrs or stiff irritating hairs develop, young green leaves are readily grazed.'
      },
      maturedPhase: {
        status: 'avoided',
        badgeMr: 'पक्व झाल्यावर टाळतात',
        badgeHi: 'पकने पर नहीं खाते',
        badgeEn: 'Avoided When Matured',
        detailMr: 'पक्व झाल्यावर बोचणारे काटेरी फळे किंवा अंगाला खाज आणणारे सिलिकाचे केस तयार होतात; प्राणी पक्व गवत अजिबात खात नाहीत.',
        detailHi: 'पकने पर चुभने वाले काँटे या खुजली करने वाले सख्त रोएँ बन जाते हैं; जानवर इसे नहीं खाते।',
        detailEn: 'Matured plants form prickly burrs or irritating silica hairs that hurt mouths and skin, so herbivores avoid them.'
      },
      managementTipMr: 'फुलोरा व काटेरी बिया तयार होण्यापूर्वी नियंत्रण केल्यास कुरण स्वच्छ राहते.',
      managementTipHi: 'फूल और काँटेदार बीज बनने से पहले नियंत्रण करने से चरागाह सुरक्षित रहता है।',
      managementTipEn: 'Control or mow before mature burrs or irritating hairs set seed.'
    }
  },
  {
    match: /apluda|chloris|dactyloctenium|echinochloa|brachiaria|urochloa|panicum|paspalum|digitaria|setaria|eragrostis|sporobolus/i,
    profile: {
      patternTone: 'both_good',
      patternBadgeMr: 'कोवळे उत्कृष्ट · पक्व मध्यम चराई',
      patternBadgeHi: 'कोमल उत्कृष्ट · पकने पर मध्यम चराई',
      patternBadgeEn: 'Prime When Young · Fair When Matured',
      startingPhase: {
        status: 'eagerly_eaten',
        badgeMr: 'आवडीने खातात',
        badgeHi: 'चाव से खाते हैं',
        badgeEn: 'Eagerly Eaten',
        detailMr: 'पावसाळ्यात कोवळी, मऊ व रसाळ पाने चितळ, सांबर, नीलगाय व पाळीव गुरे अतिशय आवडीने चरतात.',
        detailHi: 'मानसून में कोमल, मुलायम और रसीली पत्तियाँ चीतल, सांभर, नीलगाय और मवेशी बड़े चाव से खाते हैं।',
        detailEn: 'Tender monsoon foliage is soft and highly palatable, eagerly grazed by Chital, Sambar, Nilgai, and livestock.'
      },
      maturedPhase: {
        status: 'moderately_eaten',
        badgeMr: 'पक्व अवस्थेत मध्यम चराई',
        badgeHi: 'पकने पर मध्यम चराई',
        badgeEn: 'Moderately Grazed Matured',
        detailMr: 'पक्व झाल्यावर दांडे काहीसे तंतुमय होतात पण तोंडाला इजा करणारे तीक्ष्ण कुसळ नसल्याने प्राणी मध्यम प्रमाणात खातात आणि पक्षी बिया खातात.',
        detailHi: 'पकने पर तने थोड़े रेशेदार हो जाते हैं लेकिन नुकीले काँटे न होने से पशु मध्यम रूप से खाते हैं और पक्षी बीज चुगते हैं।',
        detailEn: 'Stems become slightly fibrous at maturity, yet remain free of painful spear awns—moderately grazed while birds feed on mature seeds.'
      },
      managementTipMr: 'सुरुवातीपासून फुलोऱ्यापर्यंत चराईसाठी उत्कृष्ट; पक्व झाल्यावर दाणे पक्षी व लाव्यांसाठी अन्न ठरतात.',
      managementTipHi: 'शुरुआत से पुष्पन तक चराई हेतु उत्तम; पकने पर इसके दाने पक्षियों व बटेर का भोजन बनते हैं।',
      managementTipEn: 'Peak grazing value lasts through early flowering; matured seeds support grassland birds and quail.'
    }
  }
];

export function getGrassGrazingStageProfile(species: GrassSpecies): GrassGrazingStageProfile | null {
  const isGrass =
    !species.plantType ||
    species.plantType === 'grass' ||
    (species.plantType !== 'tree' &&
      species.plantType !== 'medicinal' &&
      species.plantType !== 'weed' &&
      species.plantType !== 'legume' &&
      species.plantType !== 'climber_parasite' &&
      species.plantType !== 'fungi_algae_lichen' &&
      (species.family || '').toLowerCase().includes('poaceae'));

  if (!isGrass) return null;

  const idAndSci = `${species.id} ${species.scientificName}`;
  for (const rule of CURATED_GRASS_GRAZING_RULES) {
    if (rule.match.test(idAndSci)) {
      return rule.profile;
    }
  }

  // Do not fabricate grazing stages for user-added species without explicit forage/palatability observations
  if (
    species.isDynamicallyLoaded &&
    (species.palatability === 'Unpalatable' || (!species.nutritiveValue?.trim() && !species.leafTasteWhenChewed?.trim()))
  ) {
    return null;
  }

  // Intelligent botanical trait inference for all remaining grass species
  const combined = `${species.keyDiagnosticFeatures} ${species.seedAppearance} ${species.seedCharacteristics} ${species.ecologicalRole} ${species.nutritiveValue} ${species.leafTasteWhenChewed || ''}`.toLowerCase();
  const hasSharpAwns = /spear|twisted awn|sharp awn|prickly|barbed|spiny|burr|stiff bristle|कुसळ|काटेरी|तीक्ष्ण/i.test(combined) || species.leafBladeFeel === 'rigid_prickly';
  const isAromatic = /aromatic|essential oil|lemongrass|geraniol|pungent|सुगंधी|तेल/i.test(combined);
  const isCoarseTall = /coarse|woody|bamboo|cane|reed|silica|razor|जाड|टणक|खरखरीत/i.test(combined) || species.leafBladeFeel === 'scabrid';

  if (species.palatability === 'Toxic') {
    return {
      patternTone: 'limited',
      patternBadgeMr: 'चराईसाठी असुरक्षित / विषारी',
      patternBadgeHi: 'चराई के लिए असुरक्षित / विषाक्त',
      patternBadgeEn: 'Unsafe / Toxic to Grazers',
      startingPhase: {
        status: 'avoided',
        badgeMr: 'खाणे टाळावे',
        badgeHi: 'चराई से बचें',
        badgeEn: 'Avoid Grazing',
        detailMr: 'कोवळ्या अवस्थेतही हानिकारक घटक असू शकतात; वन्यजीव व गुरे हे गवत टाळतात.',
        detailHi: 'कोमल अवस्था में भी हानिकारक तत्व हो सकते हैं; पशु इसे खाने से बचते हैं।',
        detailEn: 'May contain toxic compounds even when young; generally avoided by herbivores.'
      },
      maturedPhase: {
        status: 'avoided',
        badgeMr: 'पक्व अवस्थेतही अखाद्य',
        badgeHi: 'पकने पर भी अखाद्य',
        badgeEn: 'Avoided Matured',
        detailMr: 'पक्व झाल्यावरही हे चराईसाठी अयोग्य राहते.',
        detailHi: 'पकने पर भी यह चराई के योग्य नहीं होता।',
        detailEn: 'Remains unpalatable and unsuitable for grazing at maturity.'
      },
      managementTipMr: 'कुरण व्यवस्थापनात या प्रजातीचा प्रसार मर्यादित ठेवावा.',
      managementTipHi: 'चरागाह प्रबंधन में इस प्रजाति के फैलाव को सीमित रखें।',
      managementTipEn: 'Monitor and limit spread inside primary wildlife forage meadows.'
    };
  }

  if (species.palatability === 'High' && !hasSharpAwns && !isAromatic) {
    return {
      patternTone: 'both_good',
      patternBadgeMr: 'कोवळे व पक्व दोन्ही अवस्थेत चांगला चारा',
      patternBadgeHi: 'कोमल व पकी दोनों अवस्था में अच्छा चारा',
      patternBadgeEn: 'Eaten Young & Matured',
      startingPhase: {
        status: 'eagerly_eaten',
        badgeMr: 'आवडीने खातात',
        badgeHi: 'चाव से खाते हैं',
        badgeEn: 'Eagerly Eaten',
        detailMr: 'सुरुवातीच्या कोवळ्या हिरव्या अवस्थेत अतिशय रसाळ व पौष्टिक; चितळ, सांबर, गवा आणि गुरे आवडीने चरतात.',
        detailHi: 'शुरुआती कोमल हरी अवस्था में अत्यंत रसीली व पौष्टिक; चीतल, सांभर, गौर और मवेशी चाव से खाते हैं।',
        detailEn: 'Highly nutritious and tender in early green growth, eagerly grazed by deer, Gaur, and livestock.'
      },
      maturedPhase: {
        status: isCoarseTall ? 'moderately_eaten' : 'eagerly_eaten',
        badgeMr: isCoarseTall ? 'पक्व अवस्थेत मध्यम चराई' : 'पक्व झाल्यावरही खातात',
        badgeHi: isCoarseTall ? 'पकने पर मध्यम चराई' : 'पकने पर भी खाते हैं',
        badgeEn: isCoarseTall ? 'Moderately Eaten Matured' : 'Eaten Even Matured',
        detailMr: isCoarseTall
          ? 'पक्व झाल्यावर दांडे थोडे टणक होतात, तरीही पाने व शेंडे हिवाळ्यात मध्यम प्रमाणात चरले जातात.'
          : 'फुलोऱ्यानंतर व वाळल्यावरही तीक्ष्ण कुसळ नसल्याने सुका चारा म्हणून प्राणी हे आवडीने खातात.',
        detailHi: isCoarseTall
          ? 'पकने पर तने थोड़े सख्त हो जाते हैं, फिर भी पत्तियाँ व ऊपरी भाग सर्दियों में मध्यम रूप से खाए जाते हैं।'
          : 'पकने और सूखने के बाद भी नुकीले काँटे न होने से पशु इसे सूखे चारे के रूप में चाव से खाते हैं।',
        detailEn: isCoarseTall
          ? 'Stems toughen slightly at maturity, though leaves remain moderately grazed through winter.'
          : 'Stays free of sharp awns and retains palatability as dry standing hay after flowering.'
      },
      managementTipMr: 'या उच्च प्रतीच्या चारा गवताचे नैसर्गिक बीजारोपण संरक्षित करावे.',
      managementTipHi: 'इस उच्च गुणवत्ता वाली चारा घास के प्राकृतिक बीजारोपण को सुरक्षित रखें।',
      managementTipEn: 'High-value meadow grass—allow periodic seed-set to strengthen natural density.'
    };
  }

  if (hasSharpAwns || isAromatic || species.palatability === 'Low' || species.palatability === 'Non-palatable') {
    return {
      patternTone: 'young_only',
      patternBadgeMr: 'कोवळे थोडे खातात · पक्व झाल्यावर टाळतात',
      patternBadgeHi: 'कोमल थोड़ा खाते हैं · पकने पर नहीं खाते',
      patternBadgeEn: 'Young Only · Avoided When Matured',
      startingPhase: {
        status: species.palatability === 'Non-palatable' ? 'moderately_eaten' : 'eagerly_eaten',
        badgeMr: species.palatability === 'Non-palatable' ? 'अगदी कोवळ्या अवस्थेतच अल्प' : 'कोवळ्या अवस्थेत खातात',
        badgeHi: species.palatability === 'Non-palatable' ? 'केवल बहुत कोमल अवस्था में' : 'कोमल अवस्था में खाते हैं',
        badgeEn: species.palatability === 'Non-palatable' ? 'Only Very Young Shoots' : 'Eaten When Young',
        detailMr: 'पावसाळ्यातील सुरुवातीचे कोवळे हिरवे कोंब मऊ असतानाच काही वन्यजीव व गुरे खातात.',
        detailHi: 'मानसून के शुरुआती कोमल हरे अंकुर मुलायम रहने तक ही वन्यजीव और मवेशी इसे खाते हैं।',
        detailEn: 'Grazed primarily during the brief early-monsoon tender phase while leaves are soft and non-prickly.'
      },
      maturedPhase: {
        status: 'avoided',
        badgeMr: 'पक्व झाल्यावर खात नाहीत',
        badgeHi: 'पकने पर नहीं खाते',
        badgeEn: 'Avoided When Matured',
        detailMr: hasSharpAwns
          ? 'फुलोऱ्यानंतर तीक्ष्ण कुसळ / काटेरी कणसे तयार होतात जी प्राण्यांच्या तोंडात रुततात, म्हणून पक्व गवत टाळले जाते.'
          : isAromatic
          ? 'पक्व झाल्यावर उग्र सुगंधी तेल व कडवटपणा वाढल्याने प्राणी ते खाणे टाळतात.'
          : 'पक्व झाल्यावर दांडे खूप कडक, खरखरीत व तंतुमय होतात, त्यामुळे वन्यजीव व गुरे ते खात नाहीत.',
        detailHi: hasSharpAwns
          ? 'फूल आने के बाद नुकीले काँटे/कुसल बन जाते हैं जो पशुओं के मुँह में चुभते हैं, इसलिए पकी घास नहीं खाई जाती।'
          : isAromatic
          ? 'पकने पर तेज़ सुगंधित तेल व कड़वापन बढ़ जाता है, इसलिए पशु इसे नहीं खाते।'
          : 'पकने पर तने बहुत सख्त, खुरदुरे व रेशेदार हो जाते हैं, इसलिए वन्यजीव व मवेशी इसे छोड़ देते हैं।',
        detailEn: hasSharpAwns
          ? 'Sharp awns or prickly spikelets develop after flowering and irritate mouths, causing grazers to avoid mature plants.'
          : isAromatic
          ? 'Strong aromatic oils and bitter taste increase at maturity, deterring wildlife grazing.'
          : 'Culms and blades become coarse, fibrous, and low in digestibility after flowering, so herbivores avoid mature clumps.'
      },
      managementTipMr: 'फुलोरा येण्यापूर्वी कोवळ्या अवस्थेत नियंत्रित कापणी किंवा चराई केल्यास चारा उपयोग वाढतो.',
      managementTipHi: 'फूल आने से पहले कोमल अवस्था में नियंत्रित कटाई या चराई से चारा उपयोग बढ़ता है।',
      managementTipEn: 'Utilize early in the vegetative stage before stems coarsen or awns harden.'
    };
  }

  // Medium palatability default
  return {
    patternTone: 'both_good',
    patternBadgeMr: 'कोवळे आवडते · पक्व मर्यादित चराई',
    patternBadgeHi: 'कोमल पसंद · पकने पर सीमित चराई',
    patternBadgeEn: 'Preferred Young · Limited Matured',
    startingPhase: {
      status: 'eagerly_eaten',
      badgeMr: 'कोवळ्या अवस्थेत आवडीने',
      badgeHi: 'कोमल अवस्था में चाव से',
      badgeEn: 'Eagerly Eaten Young',
      detailMr: 'सुरुवातीच्या हिरव्या कोवळ्या अवस्थेत पाने मऊ व पौष्टिक असल्याने चितळ, सांबर व गुरे चांगल्या प्रकारे चरतात.',
      detailHi: 'शुरुआती कोमल हरी अवस्था में पत्तियाँ मुलायम व पौष्टिक होती हैं जिन्हें चीतल, सांभर व मवेशी अच्छे से चरते हैं।',
      detailEn: 'Soft, green early growth is readily grazed by deer, wild herbivores, and livestock.'
    },
    maturedPhase: {
      status: 'moderately_eaten',
      badgeMr: 'पक्व झाल्यावर मर्यादित चराई',
      badgeHi: 'पकने पर सीमित चराई',
      badgeEn: 'Limited When Matured',
      detailMr: 'पक्व झाल्यावर चव व मऊपणा कमी होतो; इतर कोवळे गवत उपलब्ध नसल्यासच वन्यजीव व गुरे हे मध्यम प्रमाणात खातात.',
      detailHi: 'पकने पर कोमलता और स्वाद घट जाता है; अन्य हरी घास न मिलने पर ही पशु इसे सीमित मात्रा में खाते हैं।',
      detailEn: 'Palatability drops as stems dry and toughen; grazed mainly as maintenance roughage when softer grasses are scarce.'
    },
    managementTipMr: 'सुरुवातीच्या पावसाळी टप्प्यातच या गवताचे सर्वाधिक पोषणमूल्य मिळते.',
    managementTipHi: 'शुरुआती मानसूनी अवस्था में ही इस घास का सर्वाधिक पोषण मूल्य मिलता है।',
    managementTipEn: 'Highest nutritional value is obtained during early monsoon vegetative growth.'
  };
}
