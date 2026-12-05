/**
 * Comprehensive Standard Operating Procedure (SOP) for Meadow & Grassland Development
 * (कुरण विकास व व्यवस्थापन प्रमाण कार्यपद्धती - SOP / चरागाह विकास एवं प्रबंधन एसओपी)
 * Maharashtra Forest Department (महाराष्ट्र शासन वन विभाग)
 * Trilingual: Marathi (मराठी), Hindi (हिंदी), English (English)
 */

import { Language } from '../types';

export interface SopStep {
  stepNumber: number;
  title: Record<Language, string>;
  details: Record<Language, string>;
  standards: Record<Language, string>;
}

export interface SopPhase {
  id: string;
  phaseNumber: number;
  title: Record<Language, string>;
  season: Record<Language, string>;
  animationType: 'smc' | 'weed' | 'fence' | 'seed' | 'canopy' | 'grazing' | 'firebreak' | 'biomass';
  objective: Record<Language, string>;
  summary: Record<Language, string>;
  steps: SopStep[];
  checklist: {
    item: Record<Language, string>;
    isCritical: boolean;
  }[];
  dosAndDonts: {
    do: Record<Language, string>;
    dont: Record<Language, string>;
  }[];
  recommendedSpecies: string[];
}

export interface SeasonalActivity {
  month: Record<Language, string>;
  period: string;
  title: Record<Language, string>;
  tasks: Record<Language, string>[];
  milestone: Record<Language, string>;
}

export interface TechnicalFodderItem {
  id: string;
  commonName: Record<Language, string>;
  scientificName: string;
  category: 'grass' | 'legume';
  seedRateKgPerHa: string;
  slipsPerHa: string;
  spacing: string;
  crudeProteinPercent: string;
  dryBiomassYieldTonsPerHa: string;
  palatability: Record<Language, string>;
  ecologicalRole: Record<Language, string>;
}

export const meadowPhases: SopPhase[] = [
  {
    id: 'phase_1_smc',
    phaseNumber: 1,
    title: {
      mr: 'टप्पा १: जागा निवड, सीमांकन व मृद-जल संधारण (CCT व नाला बांध)',
      hi: 'चरण १: स्थल चयन, सीमांकन एवं मृदा-जल संरक्षण (CCT व नाला बंधान)',
      en: 'Phase 1: Site Selection, Demarcation & Soil-Moisture Conservation (SMC)'
    },
    season: {
      mr: 'जानेवारी ते मार्च (हिवाळा व प्रारंभिक उन्हाळा)',
      hi: 'जनवरी से मार्च (शीतकाल एवं प्रारंभिक ग्रीष्मकाल)',
      en: 'January to March (Winter to Early Dry Season)'
    },
    animationType: 'smc',
    objective: {
      mr: 'डोंगराळ व उतारावरील जमिनीवर वाहून जाणारे पावसाचे पाणी अडवून भूजल पातळी वाढवणे व बिया वाहून जाण्यास प्रतिबंध करणे.',
      hi: 'ढलान वाली भूमि पर वर्षा जल को रोककर भूजल स्तर बढ़ाना तथा बीजों को बहने से बचाना।',
      en: 'Harvest surface runoff on slopes, recharge moisture reserves, and prevent seed washouts.'
    },
    summary: {
      mr: 'कमीत कमी १५-२०% उतारावरील पडीक वनक्षेत्राची निवड करावी. GPS द्वारे सीमांकन करून समपातळी चर (CCT), जलशोषक खड्डे व ओढ्यांवर दगडी गल्ली प्लग बांधून पाणी मुरवण्याची व्यवस्था करावी.',
      hi: '१५-२०% से कम ढलान वाले वनक्षेत्र का चयन करें। GPS द्वारा सीमांकन करके समोच्च खाइयां (CCT) एवं ढीले पत्थरों के चेकडैम बनाकर जल संचय करें।',
      en: 'Select degraded forest land with slope <20%. Demarcate boundaries with GPS, construct Continuous Contour Trenches (CCT) and Loose Boulder Check Dams (LBCD).'
    },
    steps: [
      {
        stepNumber: 1,
        title: {
          mr: 'जागेची पाहणी व ड्रोन / GPS द्वारे डिजिटल मॅपिंग',
          hi: 'स्थल निरीक्षण एवं GPS / ड्रोन द्वारा डिजिटल मानचित्रण',
          en: 'Site Survey & GPS Demarcation'
        },
        details: {
          mr: 'वनक्षेत्राची मातीची खोली (किमान १५-२० सेमी), पाण्याचा निचरा आणि गवताचा नैसर्गिक इतिहास तपासावा. वनपरिक्षेत्र अधिकारी व वनपाल यांनी मिळून वन सीमारेषेची अचूक GPS नोंद घ्यावी.',
          hi: 'मिट्टी की गहराई (कम से कम १५-२० सेमी), ढलान व प्राकृतिक घास इतिहास की जांच करें। GPS द्वारा सीमांकन पूर्ण करें।',
          en: 'Verify soil depth (minimum 15-20 cm), natural slope, and obtain GIS coordinates of the compartment perimeter.'
        },
        standards: {
          mr: 'उतार १५% पेक्षा जास्त नसावा; माती चुनखडीयुक्त नसावी.',
          hi: 'ढलान १५% से अधिक न हो; मिट्टी में चूने की मात्रा संतुलित हो।',
          en: 'Slope < 15-20%; avoid heavy saline/alkali soils.'
        }
      },
      {
        stepNumber: 2,
        title: {
          mr: 'समपातळी चर (Continuous Contour Trenches - CCT) खोदणे',
          hi: 'समोच्च खाइयों (CCT) का उत्खनन',
          en: 'Continuous Contour Trench (CCT) Construction'
        },
        details: {
          mr: 'कंटूर रेषेवर ५० सेमी रुंद x ५० सेमी खोल चर खोदावेत. दोन चरांमधील अंतर उताराच्या तीव्रतेनुसार ५ ते ८ मीटर ठेवावे. काढलेली माती उताराच्या खालच्या बाजूला बांध स्वरूपात रचावी.',
          hi: 'ढलान के समानांतर ५० सेमी चौड़ी व ५० सेमी गहरी खाइयां बनाएं। दो खाइयों के मध्य ५-८ मीटर की दूरी रखें।',
          en: 'Dig trenches 50 cm wide x 50 cm deep along true contour lines. Spacing between trenches: 5 to 8 meters.'
        },
        standards: {
          mr: 'चर आकार: ५० सेमी x ५० सेमी; काढलेली माती खालील बाजूस ढीग करावी.',
          hi: 'खाई आकार: ५० सेमी x ५० सेमी; निकाली गई मिट्टी से मेड़ बनाएं।',
          en: 'Trench size: 0.5m x 0.5m cross section with downhill berm.'
        }
      },
      {
        stepNumber: 3,
        title: {
          mr: 'ओढ्यांवर दगडी गल्ली प्लग (Loose Boulder Check Dams)',
          hi: 'नालों पर पत्थरों के चेकडैम (गल्ली प्लग)',
          en: 'Gully Plugs & Loose Boulder Structures (LBCD)'
        },
        details: {
          mr: 'पावसाच्या पाण्यामुळे होणारी घळ रोखण्यासाठी स्थानिक दगडांचा वापर करून नैसर्गिक ओहोळ व नाल्यांवर १ मीटर उंचीचे बांध घालावेत. यामुळे गाळ अडकून माती सुपीक बनते.',
          hi: 'मिट्टी के कटाव को रोकने के लिए स्थानीय पत्थरों से नालों पर १ मीटर ऊंचाई के बंधान बनाएं ताकि गाद रुक सके।',
          en: 'Construct loose boulder structures across drainage gullies to trap nutrient-rich silt and control torrents.'
        },
        standards: {
          mr: 'मध्यभाग कडेपेक्षा २० सेमी खोल ठेवावा जेणेकरून अतिरिक्त पाणी मध्यभागातून वाहून जाईल.',
          hi: 'मध्य भाग किनारों से २० सेमी नीचा रखें ताकि पानी बीच से बहे।',
          en: 'Spillway crest 20 cm lower than side abutments.'
        }
      }
    ],
    checklist: [
      {
        item: {
          mr: 'कंटूर रेषा हायड्रो-मार्कर किंवा डंपी लेव्हलने अचूक काढल्या आहेत का?',
          hi: 'क्या समोच्च रेखाएं जल स्तर अथवा डंपी लेवल द्वारा सटीक बनाई गई हैं?',
          en: 'Are contour lines accurately surveyed using a hydro-marker or level?'
        },
        isCritical: true
      },
      {
        item: {
          mr: 'चराची माती उताराच्या खालच्या बाजूला घट्ट बांधासारखी रचली आहे का?',
          hi: 'क्या खाई की मिट्टी ढलान के नीचे की ओर मजबूत मेड़ बनाई गई है?',
          en: 'Is excavated soil placed as a consolidated berm on the downhill side?'
        },
        isCritical: true
      },
      {
        item: {
          mr: 'पावसाळ्यापूर्वी (३१ मे पूर्वी) सर्व मातीकाम पूर्ण झाले आहे का?',
          hi: 'क्या मानसून पूर्व (३१ मई तक) संपूर्ण मिट्टी कार्य समाप्त हुआ?',
          en: 'Is all earthwork completed before the first monsoon shower (by May 31)?'
        },
        isCritical: true
      }
    ],
    dosAndDonts: [
      {
        do: {
          mr: 'उताराला समांतर कंटूर रेषेवरच चर खोदावेत.',
          hi: 'ढलान के बिल्कुल समानांतर समोच्च रेखा पर ही खुदाई करें।',
          en: 'Always construct trenches strictly along contour lines.'
        },
        dont: {
          mr: 'उताराच्या काटकोनात चर कधीही खोदू नयेत, यामुळे मातीची मोठी धूप होते.',
          hi: 'ढलान के लंबवत सीधी खाइयां कभी न बनाएं, इससे भारी भू-कटाव होता है।',
          en: 'Never dig straight up-and-down the slope; it accelerates erosion.'
        }
      }
    ],
    recommendedSpecies: ['dichanthium_annulatum', 'cenchrus_ciliaris', 'chrysopogon_zizanioides']
  },
  {
    id: 'phase_2_weed',
    phaseNumber: 2,
    title: {
      mr: 'टप्पा २: उपद्रवी व विषारी वनस्पतींचे (घाणेरी / गाजरगवत) समूळ उच्चाटन',
      hi: 'चरण २: हानिकारक खरपतवार (घानेरी / गाजरघास) का समूल उन्मूलन',
      en: 'Phase 2: Eradication of Invasive Weeds (Lantana, Parthenium, Cassia)'
    },
    season: {
      mr: 'फेब्रुवारी ते एप्रिल (फुलोरा व बिया येण्यापूर्वी)',
      hi: 'फरवरी से अप्रैल (पुष्पन एवं बीज बनने से पूर्व)',
      en: 'February to April (Pre-Flowering & Desiccation)'
    },
    animationType: 'weed',
    objective: {
      mr: 'स्थानिक पोषक गवत प्रजातींच्या वाढीसाठी जागा मोकळी करणे आणि विषारी तणांचा प्रादुर्भाव रोखणे.',
      hi: 'स्थानीय पौष्टिक घास प्रजातियों के लिए स्थान मुक्त करना और खरपतवार खत्म करना।',
      en: 'Eliminate invasive competition and restore sunlight and soil nutrients for palatable grass species.'
    },
    summary: {
      mr: 'घाणेरी (Lantana camara), गाजरगवत (Parthenium) व तरोटा (Senna tora, syn. Cassia tora) यांचे "कट रूटस्टॉक मेथड" (CRM) वापरून जमिनीखाली ५-७ सेमी खोदून समूळ उच्चाटन करावे.',
      hi: 'घानेरी (लैंटाना) व गाजरघास को जड़ के ५-७ सेमी नीचे से काट-रूटस्टॉक विधि द्वारा उखाड़ें। रासायनिक दवाओं का प्रयोग न करें।',
      en: 'Apply Cut Rootstock Method (CRM) by severing roots 5-7 cm below root collar. Pile brushwood along contours as silt barriers.'
    },
    steps: [
      {
        stepNumber: 1,
        title: {
          mr: 'घाणेरीसाठी कट रूटस्टॉक पद्धत (Cut Rootstock Method - CRM)',
          hi: 'घानेरी (Lantana) हेतु कट-रूटस्टॉक विधि',
          en: 'Cut Rootstock Method (CRM) for Lantana'
        },
        details: {
          mr: 'घाणेरीचे खोड जमिनीलगत न कापता, विशेष कुदळीने जमिनीखाली ५ ते ७ सेमी खोल जाऊन मुख्य मुळाचा गाभा (root collar) छाटावा. यामुळे पुन्हा फुटवे फुटत नाहीत.',
          hi: 'घानेरी के तने को जमीन के ऊपर से न काटें; कुदाल से मिट्टी खोदकर जड़ संधि के ५-७ सेमी नीचे से काटें।',
          en: 'Sever the rootstock 5-7 cm below ground level under the root collar to prevent re-coppicing.'
        },
        standards: {
          mr: 'पुन्हा फुटवे येण्याची शक्यता शून्य करण्यासाठी खोड उलटे करून वाळवावे.',
          hi: 'तने को उल्टा करके धूप में सुखाएं ताकि पुनरुत्थान न हो।',
          en: 'Turn uprooted rootball upside down in scorching sun to desiccate.'
        }
      },
      {
        stepNumber: 2,
        title: {
          mr: 'उपटलेल्या झुडपांची कंटूरवर रचना (Brushwood Sediment Trap)',
          hi: 'उखाड़ी झाड़ियों की मेड़ों पर बिछावट',
          en: 'Brushwood Contour Mulching'
        },
        details: {
          mr: 'काढलेली घाणेरी व काटेरी झुडुपे जाळू नयेत! त्याऐवजी CCT चरांच्या वरच्या बाजूला कंटूर रेषेवर ओळीने रचावीत, ज्यामुळे मातीची धूप थांबते व बियांना आच्छादन मिळते.',
          hi: 'उखाड़े गए पौधों को जलाएं नहीं! उन्हें खाइयों के ऊपर समोच्च रेखा पर बिछाएं जिससे मिट्टी सुरक्षित रहे।',
          en: 'Do not burn uprooted biomass. Stack densely along contour lines to trap silt and act as moisture mulch.'
        },
        standards: {
          mr: 'आगीचा धोका टाळण्यासाठी वणवा सुरक्षा रेषेपासून ५ मीटर दूर ठेवावे.',
          hi: 'दावानल से बचाव हेतु अग्नि रेखा से सुरक्षित दूरी रखें।',
          en: 'Keep mulched brushwood clear of perimeter firelines.'
        }
      }
    ],
    checklist: [
      {
        item: {
          mr: 'घाणेरीचे मुख्य मूळ जमिनीखाली ५-७ सेमी खोल छाटले आहे का?',
          hi: 'क्या लैंटाना की मुख्य जड़ जमीन के ५-७ सेमी नीचे से काटी गई?',
          en: 'Was the root collar sliced at least 5-7 cm below surface level?'
        },
        isCritical: true
      },
      {
        item: {
          mr: 'फुलोरा व बिया येण्यापूर्वीच तण उपटले गेले आहे का?',
          hi: 'क्या बीज बनने से पहले ही खरपतवार उखाड़ दिए गए?',
          en: 'Was weed eradication completed strictly prior to flowering and seed set?'
        },
        isCritical: true
      }
    ],
    dosAndDonts: [
      {
        do: {
          mr: 'उपटलेले गवत व काटेरी फांद्या कंटूर बांधावर सेंद्रिय खत व आच्छादन म्हणून वापरा.',
          hi: 'उखाड़े गए मलबे को मेड़ पर जैव-आवरण के रूप में प्रयोग करें।',
          en: 'Use cleared brushwood as erosion barriers and contour mulch.'
        },
        dont: {
          mr: 'जंगलात आग लावून कचरा कधीही जाळू नका; यामुळे जमिनीतील उपयुक्त सूक्ष्मजीव व बिया नष्ट होतात.',
          hi: 'जंगल में आग लगाकर मलबा न जलाएं; इससे मिट्टी के मित्र जीवाणु नष्ट होते हैं।',
          en: 'Never set fire to clear weeds; it destroys soil microbiome and pasture seeds.'
        }
      }
    ],
    recommendedSpecies: ['dichanthium_annulatum', 'sehima_nervosum']
  },
  {
    id: 'phase_3_fencing',
    phaseNumber: 3,
    title: {
      mr: 'टप्पा ३: कुरण संरक्षण, खंदक कुंपण (CPT) व जैविक कुंपण',
      hi: 'चरण ३: चरागाह संरक्षण, खंदक (CPT) व जैविक बाड़',
      en: 'Phase 3: Fencing & Bio-Protection (Cattle Proof Trench - CPT)'
    },
    season: {
      mr: 'मार्च ते मे (उन्हाळ्यात सीमा बंदिस्ती व CPT खंदक)',
      hi: 'मार्च से मई (ग्रीष्मकाल में CPT खंदक व बाड़ निर्माण)',
      en: 'March to May (Perimeter CPT Trench & Enclosure)'
    },
    animationType: 'fence',
    objective: {
      mr: 'भटकी जनावरे व अतिचरणीपासून नव्याने विकसित होणाऱ्या कुरणाचे किमान २ ते ३ वर्षे पूर्ण संरक्षण करणे.',
      hi: 'आवारा पशुओं एवं अनियंत्रित चराई से नए चरागाह को २-३ वर्ष तक पूर्ण सुरक्षा प्रदान करना।',
      en: 'Enforce complete biotic closure against uncontrolled livestock grazing during establishment years.'
    },
    summary: {
      mr: 'कुरणाच्या संपूर्ण परिमितीवर २ मी. वरची रुंदी x १.५ मी. खोली x १ मी. तळाची रुंदी असा खंदक (Cattle Proof Trench) खोदावा. काढलेल्या मातीच्या ढिगाऱ्यावर घायपात (Agave) व निवडुंगाचे जैविक कुंपण लावावे.',
      hi: 'चरागाह की सीमा पर २ मीटर ऊपरी चौड़ाई x १.५ मीटर गहराई x १ मीटर तल चौड़ाई की खंदक (CPT) बनाएं। मेड़ पर घायपात (अगावे) लगाएं।',
      en: 'Excavate perimeter Cattle Proof Trench (CPT - 2m top x 1.5m depth x 1m base). Plant 3 rows of Agave americana on the interior bund.'
    },
    steps: [
      {
        stepNumber: 1,
        title: {
          mr: 'खंदक कुंपण (Cattle Proof Trench - CPT) खोदणे',
          hi: 'पशु रोधक खंदक (CPT) निर्माण',
          en: 'Excavation of Cattle Proof Trench (CPT)'
        },
        details: {
          mr: 'कुंपण खंदकाची वरची रुंदी २.० मीटर, खोली १.५ मीटर आणि तळाची रुंदी १.० मीटर असावी. खंदकातून निघालेली माती कुरणाच्या आतील बाजूस ५० सेमी मागे सोडून बंधाऱ्यासारखी रचावी.',
          hi: 'खंदक की ऊपरी चौड़ाई २.० मीटर, गहराई १.५ मीटर व तल १.० मीटर रखें। मिट्टी को अंदर की ओर सुदृढ़ मेड़ बनाएं।',
          en: 'Excavate trapezoidal trench: 2.0m top width, 1.5m depth, 1.0m base width. Heap excavated soil on the inner meadow side.'
        },
        standards: {
          mr: 'माती खंदकाच्या काठापासून ५० सेमी आत टाकावी जेणेकरून पावसाळ्यात माती पुन्हा खंदकात ढासळणार नाही.',
          hi: 'मिट्टी को खाई के किनारे से ५० सेमी अंदर रखें ताकि बारिश में गिरे नहीं।',
          en: 'Maintain 50 cm berm offset between trench edge and inner mound.'
        }
      },
      {
        stepNumber: 2,
        title: {
          mr: 'जैविक जिवंत कुंपण (घायपात / Agave लागवड)',
          hi: 'जैविक बाड़ (घायपात / अगावे रोपण)',
          en: 'Live Bio-Fencing with Agave americana'
        },
        details: {
          mr: 'खंदकाच्या मातीच्या बंधाऱ्यावर घायपात (Agave americana) किंवा चिल्लार (Caesalpinia) चे कंद ५० सेमी अंतरावर २ ते ३ ओळींमध्ये नागमोडी पद्धतीने लावावेत. हे जिवंत काटेरी कुंपण २०+ वर्षे संरक्षण देते.',
          hi: 'मेड़ पर घायपात (Agave) के कंद ५० सेमी की दूरी पर दो-तीन कतारों में लगाएं। यह २० वर्षों तक सुरक्षित बाड़ बनती है।',
          en: 'Plant Agave americana bulbils / suckers at 50 cm staggered spacing in 2-3 parallel rows on the inner bund.'
        },
        standards: {
          mr: 'रोपांमधील अंतर ५० सेमी x ५० सेमी; पावसाळ्याच्या पहिल्या सरीनंतर त्वरित लागवड करावी.',
          hi: 'पौधों के बीच ५० सेमी x ५० सेमी दूरी रखें; पहली बारिश में रोपण करें।',
          en: '50 cm x 50 cm staggered spacing; plant with onset of first rains.'
        }
      }
    ],
    checklist: [
      {
        item: {
          mr: 'खंदकाची खोली किमान १.५ मीटर आणि वरची रुंदी २ मीटर आहे का?',
          hi: 'क्या खंदक की गहराई कम से कम १.५ मीटर व चौड़ाई २ मीटर है?',
          en: 'Is trench depth verified at 1.5 meters and top width at 2.0 meters?'
        },
        isCritical: true
      },
      {
        item: {
          mr: 'संयुक्त वन व्यवस्थापन समितीशी (JFMC) चरणीबंदीचा ठराव संमत झाला आहे का?',
          hi: 'क्या संयुक्त वन प्रबंधन समिति (JFMC) से चराई बंदी का प्रस्ताव पारित हुआ?',
          en: 'Is social fencing resolution formally passed with the local JFMC village council?'
        },
        isCritical: true
      }
    ],
    dosAndDonts: [
      {
        do: {
          mr: 'स्थानिक ग्रामस्थांना विश्वासात घेऊन "कापा आणि न्या" (Cut-and-Carry) पद्धतीचा करार करा.',
          hi: 'ग्रामवासियों को समझाकर केवल "घास काटो और ले जाओ" का नियम लागू करें।',
          en: 'Engage local pastoralists with an assured "Cut-and-Carry" fodder sharing agreement.'
        },
        dont: {
          mr: 'पहिले २ वर्षे एकाही जनावराला मोकळे चरू देऊ नका.',
          hi: 'शुरुआती २ वर्षों में एक भी पशु को खुले में चरने न दें।',
          en: 'Never allow free-range cattle inside the meadow during the first 2 establishment seasons.'
        }
      }
    ],
    recommendedSpecies: ['cenchrus_ciliaris', 'cynodon_dactylon']
  },
  {
    id: 'phase_4_pelleting',
    phaseNumber: 4,
    title: {
      mr: 'टप्पा ४: जमीन मशागत, बीज गोळे तंत्रज्ञान (Seed Pelleting) व खत व्यवस्थापन',
      hi: 'चरण ४: भूमि जुताई, बीज गोले तकनीक (Seed Pelleting) व उर्वरक',
      en: 'Phase 4: Land Preparation, Seed Pelleting Technology & Nutrient Care'
    },
    season: {
      mr: 'मे ते जून (मान्सूनपूर्व मशागत व बीजगोळे निर्मिती)',
      hi: 'मई से जून (मानसून पूर्व जुताई व बीज गोले निर्माण)',
      en: 'May to June (Pre-Monsoon Pelleting & Land Prep)'
    },
    animationType: 'seed',
    objective: {
      mr: 'बिया मुंग्या, पक्षी व वाऱ्यापासून सुरक्षित ठेवून पहिल्या पावसाच्या पाण्यावर १००% उगवण क्षमता साध्य करणे.',
      hi: 'बीजों को चींटियों, पक्षियों व हवा से सुरक्षित रखकर पहली बारिश में शत-प्रतिशत अंकुरण सुनिश्चित करना।',
      en: 'Protect grass seeds from insect and bird predation and ensure maximum germination on first rain.'
    },
    summary: {
      mr: '१ भाग गवताचे बी + २ भाग गाळाची माती + १ भाग शेणखत + ट्रायकोडर्मा एकत्र करून बोर किंवा आवळ्याच्या आकाराचे (१.५ सेमी) बीजगोळे बनवावेत. यामुळे बी जमिनीवर घट्ट रुजते.',
      hi: '१ भाग घास बीज + २ भाग बारीक मिट्टी + १ भाग सड़ा गोबर + ट्राइकोडर्मा मिलाकर छोटे बीज गोले (१.५ सेमी) बनाएं और छाया में सुखाएं।',
      en: 'Form marble-sized (1.5-2 cm) seed pellets using 1 part seed + 2 parts fertile clay + 1 part compost + Trichoderma bio-fungicide.'
    },
    steps: [
      {
        stepNumber: 1,
        title: {
          mr: 'हलकी मशागत व सेंद्रिय खताचा वापर',
          hi: 'हल्की जुताई एवं जैविक खाद का प्रयोग',
          en: 'Light Scratch Harrowing & Organic Manure'
        },
        details: {
          mr: 'उताराला आडवी कंटूर दिशेने हलकी नांगरणी किंवा खुरपणी करावी. प्रति हेक्टरी ५ टन चांगले कुजलेले शेणखत किंवा कंपोस्ट आणि १०० किलो सिंगल सुपर फॉस्फेट (SSP) समप्रमाणात पसरावे.',
          hi: 'ढलान के लंबवत हल्की जुताई करें। प्रति हेक्टेयर ५ टन कंपोस्ट खाद व १०० किग्रा सिंगल सुपर फॉस्फेट बिखेरें।',
          en: 'Light harrowing strictly along contour lines. Apply 5 tonnes FYM compost and 100 kg Single Super Phosphate (SSP) per ha.'
        },
        standards: {
          mr: 'खोल नांगरणी करू नये; फक्त वरचा ५-८ सेमी मातीचा थर मोकळा करावा.',
          hi: 'गहरी जुताई न करें; केवल ऊपरी ५-८ सेमी मिट्टी को भुरभुरा बनाएं।',
          en: 'Limit tilling depth to 5-8 cm to preserve native seed bank and prevent soil compaction.'
        }
      },
      {
        stepNumber: 2,
        title: {
          mr: 'वैज्ञानिक बीजगोळे तयार करणे (Seed Pelleting Method)',
          hi: 'वैज्ञानिक बीज गोले निर्माण (Seed Pelleting)',
          en: 'Scientific Seed Pelleting Procedure'
        },
        details: {
          mr: 'मारवेल, अंजन व स्टायलोचे बी एकत्र करावे. १ किलो बी + २ किलो लाल माती + १ किलो शेणखताची बारीक पावडर + ५० ग्रॅम ट्रायकोडर्मा पावडर पाण्याचा हबका मारून एकत्र मिसळावे. १.५ सेमी आकाराचे गोळे वळून सावलीत वाळवावेत.',
          hi: 'मारवेल व धामण के बीजों में २ भाग मिट्टी, १ भाग गोबर व ट्राइकोडर्मा मिलाकर १.५ सेमी के गोले बनाएं व छाया में सुखाएं।',
          en: 'Mix 1 kg seeds + 2 kg red silt clay + 1 kg compost powder + 50g Trichoderma with water mist. Roll into 1.5 cm diameter pellets; dry under shade.'
        },
        standards: {
          mr: 'गोळे उन्हात न वाळवता सावलीत वाळवावेत, जेणेकरून बियांची उगवणशक्ती जिवंत राहते.',
          hi: 'गोले धूप में न सुखाएं, छायादार स्थान पर ही सुखाएं।',
          en: 'Always dry pellets in shade to prevent thermal damage to embryo and beneficial microbes.'
        }
      }
    ],
    checklist: [
      {
        item: {
          mr: 'बीजगोळे सावलीत सुकवून बुरशीनाशक ट्रायकोडर्माने प्रक्रिया केली आहे का?',
          hi: 'क्या बीज गोलों को छाया में सुखाकर ट्राइकोडर्मा उपचारित किया गया?',
          en: 'Are pellets shade-cured and bio-inoculated with Trichoderma?'
        },
        isCritical: true
      },
      {
        item: {
          mr: 'मान्सूनच्या पहिल्या मोठ्या पावसापूर्वी बीजगोळे जमिनीत विखुरण्यासाठी तयार आहेत का?',
          hi: 'क्या पहली भारी बारिश से पूर्व बीज गोले छिड़काव हेतु तैयार हैं?',
          en: 'Are pellet stocks ready for field dispersal before the first soaking monsoon shower?'
        },
        isCritical: true
      }
    ],
    dosAndDonts: [
      {
        do: {
          mr: 'बीजगोळे बनवताना गाळाची चिकट माती वापरा जेणेकरून गोळे फुटणार नाहीत.',
          hi: 'गोले बनाने में चिकनी दोमट मिट्टी का उपयोग करें ताकि वे मजबूत रहें।',
          en: 'Use cohesive clay loam to ensure pellets do not crumble during transport.'
        },
        dont: {
          mr: 'कडक उन्हात बीजगोळे वाळवू नका, यामुळे बियांमधील अंकुरण क्षमता नष्ट होते.',
          hi: 'तेज धूप में बीज गोलों को न सुखाएं।',
          en: 'Never dry pellets under direct scorching sunlight.'
        }
      }
    ],
    recommendedSpecies: ['dichanthium_annulatum', 'cenchrus_ciliaris', 'stylosanthes_hamata']
  },
  {
    id: 'phase_5_planting',
    phaseNumber: 5,
    title: {
      mr: 'टप्पा ५: प्रजाती निवड, गवत-द्विदल ७०:३० प्रमाण व ठोंब्यांची (Root Slips) लागवड',
      hi: 'चरण ५: प्रजाति चयन, घास-दलहनी ७०:३० अनुपात व जड़ों का रोपण',
      en: 'Phase 5: Species Selection, 70:30 Grass-Legume Ratio & Root Slip Planting'
    },
    season: {
      mr: 'जून ते जुलै (पावसाळा सुरू झाल्यावर ७०:३० पेरणी व ठोंबे लागवड)',
      hi: 'जून से जुलाई (मानसून आगमन पर ७०:३० रोपण व स्लिप्स)',
      en: 'June to July (Active Monsoon Sowing & Root Slips)'
    },
    animationType: 'canopy',
    objective: {
      mr: 'भरपूर ताकद (प्रोटीन) असलेले सकस कुरण तयार करणे आणि मुळांमार्फत हवेतून नैसर्गिक खत साठवून माती सुपीक बनवणे.',
      hi: 'उच्च प्रोटीन युक्त संतुलित पौष्टिक चारा तैयार करना एवं भूमि उर्वरा शक्ति बढ़ाना।',
      en: 'Establish a protein-rich sustainable pasture and fix atmospheric nitrogen in soil.'
    },
    summary: {
      mr: 'कुरणात ७०% बहुवार्षिक गवत (मारवेल, अंजन, पवना) आणि ३०% द्विदल चारा पिके (स्टायलो, सिराट्रो) लावावीत. बियांच्या बरोबरच ५० x ५० सेमी अंतरावर गवताच्या ठोंब्यांची (Root Slips) लागवड करावी.',
      hi: 'चरागाह में ७०% बहुवर्षीय घास (मारवेल, धामण, पवना) एवं ३०% दलहनी फसलें (स्टायलो, सिराट्रो) लगाएं। ५०x५० सेमी पर जड़ों (स्लिप्स) का रोपण करें।',
      en: 'Broadcast 70:30 grass-legume seed mix (10-12 kg/ha) and plant rooted tussock slips at 50 cm x 50 cm spacing for 90%+ survival.'
    },
    steps: [
      {
        stepNumber: 1,
        title: {
          mr: '७०:३० गवत व द्विदल बियांचे प्रसारण (Broadcasting)',
          hi: '७०:३० घास एवं दलहनी बीज छिड़काव',
          en: '70:30 Grass & Legume Seed Sowing'
        },
        details: {
          mr: 'प्रति हेक्टरी ८-१० किलो मारवेल/अंजन बियाणे आणि ३-४ किलो स्टायलो हेमाटा (Stylosanthes hamata) एकत्र मिसळावे. पहिल्या चांगल्या पावसानंतर (किमान ५०-७५ मिमी पाऊस पडल्यावर) ओल्या जमिनीत समप्रमाणात पेरावे.',
          hi: '८-१० किग्रा मारवेल/धामण बीज व ३-४ किग्रा स्टायलो हेमाटा मिलाकर ५० मिमी बारिश के बाद गीली जमीन पर समान रूप से बिखेरें।',
          en: 'Mix 8-10 kg perennial grass seed with 3-4 kg Stylosanthes hamata legume seed per hectare. Broadcast after 50+ mm rainfall.'
        },
        standards: {
          mr: 'बियाणे मातीत १ ते २ सेमी पेक्षा जास्त खोल गाडू नये; झाडाच्या फांदीने हलके आच्छादन करावे.',
          hi: 'बीज को १-२ सेमी से अधिक गहरा न दबाएं।',
          en: 'Seed depth must not exceed 1-2 cm; cover lightly with tree brush.'
        }
      },
      {
        stepNumber: 2,
        title: {
          mr: 'ठोंब्यांची (Root Slips / Tussocks) प्रत्यक्ष लागवड',
          hi: 'जड़ों (Root Slips / ठोंबे) का रोपण',
          en: 'Transplantation of Vegetative Root Slips'
        },
        details: {
          mr: 'मारवेल किंवा नेपियरच्या निरोगी ठोंब्यातून २-३ कोंब असलेले तुकडे वेगळे करावेत. ५० सेमी x ५० सेमी अंतरावर १५ सेमी खोल खड्डे करून मुळे सरळ ठेवून माती घट्ट दाबावी. यामुळे बियांपेक्षा ९५% जास्त जगण्याचे प्रमाण मिळते.',
          hi: 'मारवेल अथवा नेपियर की स्वस्थ जड़ों से २-३ कल्लों वाले टुकड़े ५०x५० सेमी की दूरी पर रोपें। मिट्टी को पैर से अच्छी तरह दबाएं।',
          en: 'Separate 2-3 tillered rooted slips of Marvel or Dhaman. Plant in 15 cm holes at 50 cm x 50 cm spacing and compact soil firmly.'
        },
        standards: {
          mr: 'रोपणी चालू पावसाच्या दिवशी किंवा ढगाळ वातावरणातच करावी.',
          hi: 'रोपण केवल वर्षा वाले दिन अथवा बादलों के मौसम में करें।',
          en: 'Plant during active rain days or overcast weather to eliminate transplant shock.'
        }
      }
    ],
    checklist: [
      {
        item: {
          mr: 'गवत आणि द्विदल शेंगांचे प्रमाण ७०:३० ठेवले आहे का?',
          hi: 'क्या घास व दलहनी फसलों का अनुपात ७०:३० रखा गया?',
          en: 'Is the 70:30 grass to legume proportion maintained?'
        },
        isCritical: true
      },
      {
        item: {
          mr: 'ठोंब्यांची लागवड ५० सेमी x ५० सेमी अंतरावर माती घट्ट दाबून केली आहे का?',
          hi: 'क्या जड़ों का रोपण ५०x५० सेमी दूरी पर मिट्टी दबाकर किया गया?',
          en: 'Are vegetative slips planted at 50x50 cm with root collar firmly pressed?'
        },
        isCritical: true
      }
    ],
    dosAndDonts: [
      {
        do: {
          mr: 'स्टायलो हेमाटा (Stylosanthes) चा वापर आवर्जून करा, यामुळे जनावरांच्या दुधात व ताकदीत मोठी वाढ होते.',
          hi: 'स्टायलो दलहनी का प्रयोग अवश्य करें, यह प्रोटीन का उत्कृष्ट स्रोत है।',
          en: 'Always include Stylosanthes hamata to supply 14-17% crude protein for animals.'
        },
        dont: {
          mr: 'केवळ एकाच जातीचे गवत लावू नका; मिश्र प्रजातींचा वापर केल्याने रोगराईचा धोका टळतो.',
          hi: 'केवल एक ही किस्म की घास न लगाएं, मिश्रित घास ही सर्वोत्तम होती है।',
          en: 'Never plant a single monoculture; mixed grass-legume swards resist pests and droughts.'
        }
      }
    ],
    recommendedSpecies: ['dichanthium_annulatum', 'cenchrus_ciliaris', 'sehima_nervosum']
  },
  {
    id: 'phase_6_protection',
    phaseNumber: 6,
    title: {
      mr: 'टप्पा ६: कुरण देखभाल, खुरपणी व जाळरेषा (Firebreak) संरक्षण',
      hi: 'चरण ६: चरागाह देखभाल, निराई-गुड़ाई व अग्नि रेखा (Firebreak)',
      en: 'Phase 6: Maintenance, Selective Weeding & Fireline Protection'
    },
    season: {
      mr: 'ऑगस्ट ते नोव्हेंबर (खुरपणी व ६ मी. जाळरेषा संरक्षण)',
      hi: 'अगस्त से नवंबर (निराई एवं ६ मी. अग्नि रेखा संरक्षण)',
      en: 'August to November (Weeding & Firebreak Clearance)'
    },
    animationType: 'firebreak',
    objective: {
      mr: 'नव्याने उगवलेल्या कोवळ्या गवताचे तणांपासून संरक्षण करणे आणि हिवाळ्यात वणव्यापासून संपूर्ण कुरण वाचवणे.',
      hi: 'उगती घास को खरपतवारों से बचाना और सर्दियों में दावानल (आग) से चरागाह की रक्षा करना।',
      en: 'Protect juvenile grass from weed competition and safeguard mature dry biomass against devastating wildfires.'
    },
    summary: {
      mr: 'ऑगस्टमध्ये १ ते २ वेळा हलकी खुरपणी करावी. डिसेंबर अखेरपर्यंत कुरणाच्या संपूर्ण परिमितीवर ६ मीटर रुंद जाळरेषा (Fireline) पूर्णपणे साफ करून सुरक्षित जाळून घ्यावी.',
      hi: 'अगस्त में हल्की निराई करें। दिसंबर अंत तक चरागाह के चारों ओर ६ मीटर चौड़ी स्वच्छ अग्नि रेखा (जाळरेषा) तैयार करें।',
      en: 'Perform selective hand weeding in August. Clear a 6-meter-wide peripheral firebreak strip by end of December.'
    },
    steps: [
      {
        stepNumber: 1,
        title: {
          mr: 'पहिली व दुसरी निवडक खुरपणी (Selective Hand Weeding)',
          hi: 'प्रथम एवं द्वितीय निराई (Weeding)',
          en: 'Selective Hand Weeding'
        },
        details: {
          mr: 'ऑगस्ट महिन्यात पेरलेले गवत २०-२५ सेमी वाढल्यावर शेजारी उगवणारी अनावश्यक जंगली तणे हाताने मुळासकट उपटावीत. उपयुक्त चारा गवताला धक्का लागू देऊ नये.',
          hi: 'अगस्त में घास २०-२५ सेमी होने पर बीच में उग आए खरपतवारों को हाथ से उखाड़ें। मुख्य घास को सुरक्षित रखें।',
          en: 'When grass reaches 20-25 cm, hand-pull broadleaf weeds without disturbing grass root crowns.'
        },
        standards: {
          mr: 'खुरपणी करताना गवत उपटले जाणार नाही याची काळजी घ्यावी.',
          hi: 'घास की जड़ों को क्षति न पहुंचे।',
          en: 'Exercise caution to protect root crowns.'
        }
      },
      {
        stepNumber: 2,
        title: {
          mr: '६ मीटर रुंद जाळरेषा (Fireline) तयार करणे',
          hi: '६ मीटर चौड़ी अग्नि रेखा (Firebreak) निर्माण',
          en: '6-Meter Perimeter Firebreak Maintenance'
        },
        details: {
          mr: 'डिसेंबर महिन्यात कुरणाच्या कुंपणाभोवती ६ मीटर रुंदीत वाढलेले सर्व गवत व झाडी पूर्णपणे कापून स्वच्छ करावी. वारा नसताना नियंत्रित पद्धतीने ही पट्टी जाळून घ्यावी, जेणेकरून बाहेरून येणारा वणवा आत शिरू शकत नाही.',
          hi: 'दिसंबर में चरागाह के चारों ओर ६ मीटर चौड़ी पट्टी में घास काटकर साफ करें और नियंत्रित तरीके से जलाकर फायरलाइन बनाएं।',
          en: 'Cut and sweep all dry vegetation along a 6-meter boundary perimeter. Counter-burn under calm morning winds to create a firebreak.'
        },
        standards: {
          mr: 'जाळरेषेची रुंदी किमान ६ मीटर; अग्निशामक पथक व झाडू सज्ज ठेवावेत.',
          hi: 'अग्नि रेखा की चौड़ाई कम से कम ६ मीटर हो; बुझाने के साधन तैयार रखें।',
          en: 'Minimum width 6 meters; keep fire beaters and water backpacks standby.'
        }
      }
    ],
    checklist: [
      {
        item: {
          mr: 'डिसेंबर अखेरपर्यंत ६ मीटर रुंद जाळरेषा पूर्णपणे साफ व सुरक्षित केली आहे का?',
          hi: 'क्या दिसंबर तक ६ मीटर चौड़ी अग्नि रेखा पूरी तरह तैयार कर ली गई?',
          en: 'Is the 6-meter peripheral firebreak fully cleared before December 31?'
        },
        isCritical: true
      },
      {
        item: {
          mr: 'स्थानिक वनरक्षक व वनमजूर यांचे वणवा देखरेख पथक तैनात आहे का?',
          hi: 'क्या दावानल निगरानी हेतु वनरक्षक दल तैनात है?',
          en: 'Are forest beat guards deployed on active fire surveillance?'
        },
        isCritical: true
      }
    ],
    dosAndDonts: [
      {
        do: {
          mr: 'जाळरेषा नेहमी सकाळी वारा शांत असताना वन कर्मचाऱ्यांच्या उपस्थितीतच जाळावी.',
          hi: 'अग्नि रेखा हमेशा सुबह के समय शांत हवा में ही जलाएं।',
          en: 'Control-burn firelines only during still early mornings under staff supervision.'
        },
        dont: {
          mr: 'दुपारच्या कडक उन्हात किंवा सोसाट्याचा वारा असताना कधीही जाळरेषा जाळू नका.',
          hi: 'दोपहर की तेज धूप अथवा आंधी में कभी भी आग न लगाएं।',
          en: 'Never burn during windy afternoons.'
        }
      }
    ],
    recommendedSpecies: ['dichanthium_annulatum', 'cenchrus_ciliaris']
  },
  {
    id: 'phase_7_harvest',
    phaseNumber: 7,
    title: {
      mr: 'टप्पा ७: शास्त्रीय कापणी (Cut-and-Carry), गवत गाठी बांधणे व आवर्तनी चरणी',
      hi: 'चरण ७: वैज्ञानिक कटाई (काटो और ले जाओ), बेलिंग व चक्रीय चराई',
      en: 'Phase 7: Sustainable Harvesting (Cut-and-Carry), Baling & Rotational Grazing'
    },
    season: {
      mr: 'डिसेंबर ते फेब्रुवारी (बियाणे गळल्यानंतर कटाई व गाठी बांधणे)',
      hi: 'दिसंबर से फरवरी (बीज झड़ने के बाद कटाई व बेलिंग)',
      en: 'December to February (Post-Shattering Cut-and-Carry & Baling)'
    },
    animationType: 'grazing',
    objective: {
      mr: 'बियांची नैसर्गिक पुनर्निर्मिती झाल्यानंतर जास्तीत जास्त पौष्टिक चारा संकलित करणे आणि पुढील वर्षासाठी गवताची मुळे सुरक्षित ठेवणे.',
      hi: 'बीज पकने के बाद अधिकतम पौष्टिक सूखा चारा एकत्र करना और आगामी वर्ष हेतु जड़ों को सुरक्षित रखना।',
      en: 'Harvest nutrient-dense fodder post seed-fall and manage sustainable carry-over reserves.'
    },
    summary: {
      mr: 'ऑक्टोबर-नोव्हेंबरमध्ये बिया गळल्यानंतर जमिनीपासून १०-१५ सेमी उंचीवर विळ्याने गवत कापावे (मुळासकट उपटू नये). २ दिवस उन्हात वाळवून गवत गाठी यंत्राने (Baler) २०-२५ किलोच्या गाठी बांधून गोदामात साठवाव्यात.',
      hi: 'बीज झड़ने के बाद जमीन से १०-१५ सेमी ऊपर से हंसिया से घास काटें (जड़ से न उखाड़ें)। २ दिन सुखाकर बेलर द्वारा २०-२५ किग्रा की गांठें बनाएं।',
      en: 'Cut grass at 10-15 cm above ground level after seed dispersal. Sun-dry to 12-14% moisture and compress into 20-25 kg bales using a mechanical baler.'
    },
    steps: [
      {
        stepNumber: 1,
        title: {
          mr: '१०-१५ सेमी उंचीवर शास्त्रीय कापणी (Stubble Retention)',
          hi: '१०-१५ सेमी ऊंचाई पर वैज्ञानिक कटाई',
          en: 'Scientific Harvesting with Stubble Retention'
        },
        details: {
          mr: 'गवत जमिनीलगत न कापता १० ते १५ सेमी खुंटा (Stubble) शिल्लक ठेवून कापावे. यामुळे गवताच्या गाठीतील अन्नसाठा सुरक्षित राहतो आणि पुढील पावसाळ्यात गवत दुप्पट जोमाने फुटते.',
          hi: 'घास को बिल्कुल जमीन से न काटें; १०-१५ सेमी ठूंठ छोड़ें ताकि अगली बार यह दुगनी तेजी से फूटे।',
          en: 'Cut with sickles retaining 10-15 cm basal stubble to preserve carbohydrate reserves for vigorous monsoon regrowth.'
        },
        standards: {
          mr: 'कापणीची उंची किमान १० सेमी; मुळे ओढून उपटू नयेत.',
          hi: 'कटाई ऊंचाई कम से कम १० सेमी; जड़ें न खिंचें।',
          en: 'Maintain strict 10-15 cm stubble height.'
        }
      },
      {
        stepNumber: 2,
        title: {
          mr: 'गवत वाळवणे व कॉम्पॅक्टर यंत्राने गाठी बांधणे (Hay Baling)',
          hi: 'घास सुखाना एवं बेलिंग मशीन द्वारा गांठें बांधना',
          en: 'Sun Curing & Mechanical Hay Baling'
        },
        details: {
          mr: 'कापलेले गवत शेतात २ दिवस उन्हात पसरून वाळवावे (ओलावा १२-१४% पर्यंत कमी आणावा). त्यानंतर गवत बांधायच्या मशीनने किंवा हाताने २० ते २५ किलो वजनाच्या घट्ट गाठी बांधून वन विभागाच्या गवत गोदामात ठेवाव्यात.',
          hi: 'घास को २ दिन सुखाएं (नमी १२-१४%)। फिर बेलर मशीन से २०-२५ किग्रा की गांठें बांधकर गोदाम में सुरक्षित रखें।',
          en: 'Field-cure grass for 48 hours to 12-14% moisture. Compress into compact 20-25 kg bales for forest depot storage.'
        },
        standards: {
          mr: 'गाठीतील ओलावा १४% पेक्षा कमी असावा जेणेकरून बुरशी लागत नाही.',
          hi: 'गांठों में नमी १४% से कम हो ताकि फफूंद न लगे।',
          en: 'Moisture content must be below 14% to prevent molding and spontaneous heating.'
        }
      },
      {
        stepNumber: 3,
        title: {
          mr: 'तिसऱ्या वर्षापासून ४-पॅडॉक आवर्तनी चरणी (Rotational Grazing)',
          hi: 'तृतीय वर्ष से ४-पैलॉक चक्रीय चराई',
          en: '4-Paddock Rotational Grazing System (Year 3+)'
        },
        details: {
          mr: 'तिसऱ्या वर्षापासून संपूर्ण कुरणाचे ४ समान भागात (Paddocks) विभाजन करावे. एका भागात १५ ते २१ दिवसच हलकी चरणी करू द्यावी आणि नंतर तो भाग पुढील ४५-६० दिवसांसाठी बंद ठेवावा.',
          hi: 'चरागाह को ४ भागों में बांटें। एक भाग में १५-२१ दिन ही चराई कराएं, फिर उसे ६० दिन हेतु आराम दें।',
          en: 'Divide pasture into 4 paddocks. Graze each paddock for 15-21 days, followed by 45-60 days rest period.'
        },
        standards: {
          mr: 'गवताची उंची १५ सेमी खाली आल्यावर जनावरे त्वरित पुढील भागात हलवावीत.',
          hi: 'घास की ऊंचाई १५ सेमी से कम होते ही पशुओं को अगले भाग में भेजें।',
          en: 'Move animals out as soon as sward height drops below 12-15 cm.'
        }
      }
    ],
    checklist: [
      {
        item: {
          mr: 'बिया परिपक्व होऊन जमिनीत पडल्यानंतरच मुख्य कापणी सुरू केली आहे का?',
          hi: 'क्या बीज पककर जमीन पर गिरने के उपरांत ही कटाई शुरू हुई?',
          en: 'Did grass cutting begin only after natural seed shattering occurred?'
        },
        isCritical: true
      },
      {
        item: {
          mr: 'कापणी १०-१५ सेमी खुंट ठेवून केली आहे का?',
          hi: 'क्या कटाई १०-१५ सेमी ठूंठ छोड़कर की गई?',
          en: 'Is the 10-15 cm basal stubble maintained throughout the meadow?'
        },
        isCritical: true
      }
    ],
    dosAndDonts: [
      {
        do: {
          mr: 'कापलेले गवत स्वच्छ कोरड्या गोदामात लाकडी फळ्यांवर (Pallets) रचून ठेवा.',
          hi: 'सूखी घास को गोदाम में लकड़ी के तख्तों पर रखें।',
          en: 'Stack bales on wooden pallets in well-ventilated dry depots.'
        },
        dont: {
          mr: 'ओले किंवा ओलसर गवत गाठी बांधून साठवू नका; यामुळे बुरशी लागून गवत सडते.',
          hi: 'गीली घास की गांठें न बनाएं; इससे फफूंद लग जाती है।',
          en: 'Never bale moist grass; it risks severe Aspergillus fungal rot and fire.'
        }
      }
    ],
    recommendedSpecies: ['dichanthium_annulatum', 'cenchrus_ciliaris', 'bothriochloa_bladhii']
  },
  {
    id: 'phase_8_biomass',
    phaseNumber: 8,
    title: {
      mr: 'टप्पा ८: बायोमास उत्पादन मोजणी (Quadrat Method) व चरणी क्षमता (Carrying Capacity)',
      hi: 'चरण ८: बायोमास उत्पादन मापन (Quadrat विधि) व चराई क्षमता',
      en: 'Phase 8: Biomass Estimation (Quadrat Method) & Carrying Capacity'
    },
    season: {
      mr: 'ऑक्टोबर ते नोव्हेंबर (पीक फुलोऱ्यात असताना)',
      hi: 'अक्टूबर से नवंबर (शिखर उत्पादन काल)',
      en: 'October to November (Peak Standing Crop)'
    },
    animationType: 'biomass',
    objective: {
      mr: 'कुरणातील प्रति हेक्टरी सुक्या चाऱ्याचे अचूक उत्पादन मोजून त्यावर किती वन्यजीव किंवा पाळीव जनावरे जगू शकतात हे निश्चित करणे.',
      hi: 'प्रति हेक्टेयर शुष्क चारा उत्पादन मापकर यह तय करना कि कितने पशु या वन्यजीव इस पर पल सकते हैं।',
      en: 'Quantify dry matter yield per hectare and calculate animal carrying capacity scientifically.'
    },
    summary: {
      mr: '१ मी. x १ मी. आकाराची चौकट (Quadrat) टाकून १० विविध ठिकाणचे गवत कापून वजन करावे. सरासरी सुक्या चाऱ्याच्या वजनावरून संपूर्ण कुरणाचे वार्षिक उत्पादन व जनावरांची संख्या ठरवावी.',
      hi: '१ मीटर x १ मीटर की चौखट (Quadrat) डालकर १० स्थानों की घास काटकर तौलें। औसत के आधार पर कुल उत्पादन व पशु संख्या निर्धारित करें।',
      en: 'Harvest 10 random 1m x 1m quadrats per hectare. Calculate fresh vs dry weight to establish total fodder yield and grazing quota.'
    },
    steps: [
      {
        stepNumber: 1,
        title: {
          mr: '१ मी. x १ मी. क्वाड्रॅट चौकट टाकून नमुने कापणे',
          hi: '१x१ मीटर चौखट (Quadrat) द्वारा नमूना कटाई',
          en: '1m x 1m Quadrat Sampling Frame'
        },
        details: {
          mr: 'कुरणात यादृच्छिक पद्धतीने (Random) १० ठिकाणी १ मी. x १ मी. लोखंडी चौकट टाकावी. चौकटीतील सर्व गवत जमिनीपासून १० सेमी वर कापून त्वरित डिजिटल काट्यावर ओले वजन (Fresh Weight) नोंदवावे.',
          hi: 'चरागाह में १० अलग-अलग स्थानों पर १x१ मीटर की चौखट रखें। अंदर की घास काटकर तुरंत ताजा वजन (Fresh Weight) नोट करें।',
          en: 'Place 1m x 1m quadrat frames at 10 representative locations per hectare. Harvest inside vegetation at 10 cm and record fresh weight.'
        },
        standards: {
          mr: 'किमान १० नमुने प्रति हेक्टर; नमुने कुरणाच्या विविध उतारांवर असावेत.',
          hi: 'प्रति हेक्टेयर न्यूनतम १० नमूने लें।',
          en: 'Minimum 10 quadrats per hectare covering ridge, slope, and base.'
        }
      },
      {
        stepNumber: 2,
        title: {
          mr: 'सुके वजन व हेक्टरी उत्पादन गणित (Dry Matter Yield)',
          hi: 'शुष्क वजन व प्रति हेक्टेयर उत्पादन गणना',
          en: 'Dry Matter & Annual Yield Calculation'
        },
        details: {
          mr: '५०० ग्रॅम ओल्या गवताचा नमुना उन्हात वाळवून सुके वजन काढावे (साधारणतः ३५-४०% सुके वजन मिळते). सरासरी सुके वजन x १०,००० = हेक्टरी सुके गवत (उदा. ३ ते ५ टन सुके गवत प्रति हेक्टर).',
          hi: '५०० ग्राम हरी घास को सुखाकर शुष्क वजन निकालें (लगभग ३५-४०%)। प्रति हेक्टेयर ३ से ५ टन सूखी घास प्राप्त होती है।',
          en: 'Dry 500g fresh sample to constant weight (~35-40% dry matter). Multiply by 10,000 for total yield: typically 3.5 to 5.5 tonnes dry grass/ha.'
        },
        standards: {
          mr: 'चांगल्या कुरणात प्रति हेक्टरी ३.५ ते ५ टन सुका चारा अपेक्षित असतो.',
          hi: 'उत्कृष्ट चरागाह में ३.५ से ५ टन प्रति हेक्टेयर सूखा चारा मिलता है।',
          en: 'Target production: 3.5 to 5.0 metric tonnes dry matter per hectare.'
        }
      },
      {
        stepNumber: 3,
        title: {
          mr: 'चरणी क्षमता (Carrying Capacity) निश्चिती सूत्र',
          hi: 'चराई क्षमता (Carrying Capacity) सूत्र',
          en: 'Carrying Capacity Calculation Formula'
        },
        details: {
          mr: '१ प्रौढ गाय/बैल (Adult Cattle Unit - ACU) ला प्रतिदिन ६ किलो सुका चारा लागतो (वार्षिक २,२०० किलो). एकूण उत्पादनाच्या ५०% चारा जनावरांसाठी राखून (५०% निसर्गासाठी शिल्लक) प्रति हेक्टरी १ ते १.५ ACU चरणी क्षमता ठरवावी.',
          hi: '१ पशु (गाय/बैल) को प्रतिदिन ६ किग्रा सूखा चारा चाहिए (वार्षिक २२०० किग्रा)। ५०% चारा सुरक्षा मार्जिन रखकर १-१.५ पशु प्रति हेक्टेयर क्षमता रखें।',
          en: '1 Adult Cattle Unit (ACU) consumes 6 kg dry fodder/day (2.2 tonnes/year). Applying 50% harvest efficiency, safe capacity is 1.0 to 1.5 ACU/ha/year.'
        },
        standards: {
          mr: 'सुरक्षित चरणी: ५०% चारा वापरावा, ५०% जमिनीच्या संरक्षणासाठी शिल्लक ठेवावा.',
          hi: '५०% चारा उपयोग करें, ५०% प्रकृति हेतु सुरक्षित छोड़ें।',
          en: 'Use 50% "Take Half, Leave Half" ecological rule.'
        }
      }
    ],
    checklist: [
      {
        item: {
          mr: '१० क्वाड्रॅटचे सरासरी वजन अचूक डिजिटल काट्यावर नोंदवले आहे का?',
          hi: 'क्या १० नमूनों का वजन डिजिटल कांटे पर सटीक दर्ज किया गया?',
          en: 'Are weights of all 10 quadrats verified on a calibrated balance?'
        },
        isCritical: true
      },
      {
        item: {
          mr: 'चरणी क्षमतेत ५०% चारा जमिनीच्या संवर्धनासाठी राखीव ठेवला आहे का?',
          hi: 'क्या ५०% चारा प्रकृति व भूमि संरक्षण हेतु सुरक्षित छोड़ा गया?',
          en: 'Is the 50% ecological safety buffer applied before allowing grazing?'
        },
        isCritical: true
      }
    ],
    dosAndDonts: [
      {
        do: {
          mr: 'कुरणातील उत्पादन नोंदवहीत नोंदवून दरवर्षी प्रगतीचे तुलनात्मक विश्लेषण करा.',
          hi: 'प्रतिवर्ष उत्पादन का रिकॉर्ड रखें और तुलना करें।',
          en: 'Maintain annual quadrat registers to evaluate meadow recovery trends.'
        },
        dont: {
          mr: 'कधीही संपूर्ण १००% गवत कापू नका; जमिनीत ५०% वनस्पती आच्छादन असणे सेंद्रिय घटकांसाठी गरजेचे असते.',
          hi: '१००% घास कभी न काटें; जमीन पर अवशेष रहना आवश्यक है।',
          en: 'Never harvest 100% of standing biomass; organic residues feed soil life.'
        }
      }
    ],
    recommendedSpecies: ['dichanthium_annulatum', 'cenchrus_ciliaris']
  }
];

export const seasonalActivities: SeasonalActivity[] = [
  {
    month: { mr: 'जानेवारी - फेब्रुवारी', hi: 'जनवरी - फरवरी', en: 'January - February' },
    period: 'Winter',
    title: { mr: 'जागा पाहणी व सीमांकन', hi: 'स्थल सर्वेक्षण व सीमांकन', en: 'Site Survey & Boundary Demarcation' },
    tasks: [
      { mr: 'वनक्षेत्राचे GPS नकाशांकन व सीमा निश्चिती करणे.', hi: 'वनक्षेत्र का GPS मानचित्रण व सीमांकन करना।', en: 'GPS mapping and perimeter boundary demarcation.' },
      { mr: 'कंटूर रेषेचे सर्वेक्षण व मार्किंग करणे.', hi: 'समोच्च रेखाओं का सर्वेक्षण एवं अंकन।', en: 'Contour line surveying and level marking.' },
      { mr: 'स्थानिक ग्रामस्थांशी JFMC द्वारे चरणीबंदी ठराव करणे.', hi: 'ग्रामवासियों के साथ चराई बंदी समझौता प्रस्ताव।', en: 'Pass village resolution for grazing closure with JFMC.' }
    ],
    milestone: { mr: 'सीमांकन व ठराव पूर्ण', hi: 'सीमांकन व प्रस्ताव पूर्ण', en: 'Demarcation Completed' }
  },
  {
    month: { mr: 'मार्च - एप्रिल', hi: 'मार्च - अप्रैल', en: 'March - April' },
    period: 'Early Summer',
    title: { mr: 'तण उच्चाटन व खंदक कुंपण (CPT)', hi: 'खरपतवार उन्मूलन व खंदक (CPT)', en: 'Weed Eradication & Cattle Proof Trench' },
    tasks: [
      { mr: 'घाणेरी व काटेरी तणांचे CRM पद्धतीने समूळ उच्चाटन करणे.', hi: 'लैंटाना व खरपतवारों का जड़ से उन्मूलन।', en: 'Uproot Lantana camara using Cut Rootstock Method.' },
      { mr: '२ मी. x १.५ मी. खंदक कुंपण (CPT) खोदणे.', hi: '२x१.५ मीटर आकार की पशु रोधक खंदक खोदना।', en: 'Excavate 2.0m x 1.5m perimeter Cattle Proof Trench.' },
      { mr: 'दगडी गल्ली प्लग व CCT समपातळी चर खोदणे.', hi: 'नाला बंधान एवं समोच्च खाइयों (CCT) की खुदाई।', en: 'Construct loose boulder check dams and CCT trenches.' }
    ],
    milestone: { mr: 'माती-पाणी अडवणे व खंदक पूर्ण', hi: 'मृदा संरक्षण व खंदक पूर्ण', en: 'SMC & CPT Ready' }
  },
  {
    month: { mr: 'मे - जून', hi: 'मई - जून', en: 'May - June' },
    period: 'Late Summer',
    title: { mr: 'बीजगोळे तयार करणे व पूर्व-मशागत', hi: 'बीज गोले निर्माण व पूर्व जुताई', en: 'Seed Pelleting & Land Prep' },
    tasks: [
      { mr: 'मारवेल, अंजन व स्टायलोचे वैज्ञानिक बीजगोळे बनवणे.', hi: 'मारवेल, धामण व स्टायलो के बीज गोले बनाना।', en: 'Prepare clay + compost + Trichoderma seed pellets.' },
      { mr: 'कंटूर दिशेने हलकी नांगरणी व शेणखत पसरणे.', hi: 'हल्की जुताई कर सड़ा गोबर व फॉस्फेट बिखेरना।', en: 'Light contour harrowing and FYM application.' },
      { mr: 'खंदकाच्या बांधावर घायपात (Agave) ची रोपे तयार ठेवणे.', hi: 'मेड़ पर घायपात रोपण सामग्री की व्यवस्था।', en: 'Prepare Agave suckers for live fence planting.' }
    ],
    milestone: { mr: 'बीज साठा व जमीन सज्ज', hi: 'बीज भंडार व भूमि तैयार', en: 'Pellet Stocks Ready' }
  },
  {
    month: { mr: 'जुलै - ऑगस्ट', hi: 'जुलाई - अगस्त', en: 'July - August' },
    period: 'Monsoon',
    title: { mr: 'बीज पेरणी व ठोंब्यांची (Root Slips) लागवड', hi: 'बीज बोआई व जड़ों (Slips) का रोपण', en: 'Seed Sowing & Root Slip Plantation' },
    tasks: [
      { mr: 'पहिल्या ५० मिमी पावसानंतर ७०:३० प्रमाणात बियाणे विखुरणे.', hi: 'पहली ५० मिमी बारिश पर ७०:३० अनुपात में बीज बोना।', en: 'Broadcast 70:30 grass-legume seeds after 50mm rain.' },
      { mr: '५० x ५० सेमी अंतरावर मारवेल व अंजन ठोंब्यांची लागवड करणे.', hi: '५०x५० सेमी दूरी पर जड़ों (स्लिप्स) का रोपण करना।', en: 'Plant rooted vegetative slips at 50x50 cm.' },
      { mr: 'खंदकाच्या बांधावर घायपाताचे जैविक कुंपण लावणे.', hi: 'मेड़ पर घायपात की सघन कतारें लगाना।', en: 'Plant 2-3 rows of Agave americana on CPT mound.' }
    ],
    milestone: { mr: 'पेरणी व लागवड १००% पूर्ण', hi: 'बोआई व रोपण शत-प्रतिशत पूर्ण', en: 'Plantation Completed' }
  },
  {
    month: { mr: 'सप्टेंबर - ऑक्टोबर', hi: 'सितंबर - अक्टूबर', en: 'September - October' },
    period: 'Late Monsoon',
    title: { mr: 'खुरपणी, बायोमास नमुना व बिया संकलन', hi: 'निराई, बायोमास नमूना व बीज संकलन', en: 'Weeding, Biomass Sampling & Seed Saving' },
    tasks: [
      { mr: 'अनावश्यक तणांची हलकी खुरपणी करणे.', hi: 'अवांछित खरपतवारों की हल्की निराई।', en: 'Selective hand weeding of competitive shrubs.' },
      { mr: '१x१ मी. चौकट पद्धतीने बायोमास उत्पादन मोजणे.', hi: '१x१ मीटर चौखट से उत्पादन का मापन।', en: 'Measure fresh & dry biomass using 1m x 1m quadrats.' },
      { mr: 'पुढील वर्षाच्या लागवडीसाठी उत्तम दर्जेदार बिया संकलित करणे.', hi: 'आगामी वर्ष हेतु उच्च गुणवत्ता बीज संकलन।', en: 'Harvest prime grass seeds for forest nursery bank.' }
    ],
    milestone: { mr: 'बिया संकलन व उत्पादन निश्चिती', hi: 'बीज संकलन व उत्पादन तय', en: 'Biomass & Seeds Yield Assessed' }
  },
  {
    month: { mr: 'नोव्हेंबर - डिसेंबर', hi: 'नवंबर - दिसंबर', en: 'November - December' },
    period: 'Post Monsoon',
    title: { mr: 'कापणी (Cut-and-Carry) व जाळरेषा (Fireline)', hi: 'कटाई (काटो और ले जाओ) व अग्नि रेखा', en: 'Harvesting & Firebreak Counter-burning' },
    tasks: [
      { mr: '१०-१५ सेमी उंची ठेवून गवताची शास्त्रीय कापणी करणे.', hi: '१०-१५ सेमी ऊंचाई पर हंसिया से घास काटना।', en: 'Cut grass at 10-15 cm stubble for Cut-and-Carry.' },
      { mr: 'गवताच्या गाठी (Bales) बांधून गोदामात साठवणे.', hi: 'घास की गांठें बांधकर गोदाम में सुरक्षित रखना।', en: 'Bale sun-cured hay into 20-25 kg bundles.' },
      { mr: 'कुरणाभोवती ६ मीटर रुंद जाळरेषा सुरक्षितपणे जाळणे.', hi: 'चरागाह के चारों ओर ६ मीटर अग्नि रेखा तैयार करना।', en: 'Counter-burn 6m peripheral firebreak before Dec 31.' }
    ],
    milestone: { mr: 'चारा साठवणूक व वणवा सुरक्षा', hi: 'चारा भंडारण व अग्नि सुरक्षा', en: 'Firebreak & Storage Secured' }
  }
];

export const technicalFodderMatrix: TechnicalFodderItem[] = [
  {
    id: 'marvel',
    commonName: { mr: 'मारवेल (लहान मारवेल)', hi: 'मारवेल घास', en: 'Marvel Grass' },
    scientificName: 'Dichanthium annulatum',
    category: 'grass',
    seedRateKgPerHa: '8 - 10 kg',
    slipsPerHa: '40,000 slips (50x50 cm)',
    spacing: '50 cm x 50 cm',
    crudeProteinPercent: '8.5 - 11.2%',
    dryBiomassYieldTonsPerHa: '4.0 - 6.5 tonnes',
    palatability: { mr: 'अतिउत्कृष्ट (गाय, म्हैस, हरीण)', hi: 'अति उत्तम (गाय, भैंस, हिरण)', en: 'High (Milch cows, Wild ungulates)' },
    ecologicalRole: { mr: 'काळी माती बांधणारा, दुष्काळ सहन करणारा क्लायमॅक्स गवत', hi: 'काली मिट्टी बांधने वाला, सूखा रोधी घास', en: 'Vertisol stabilizer, deep rooted perennial climax grass' }
  },
  {
    id: 'dhaman',
    commonName: { mr: 'अंजन गवत (धामण गवत)', hi: 'अंजन घास (धामन)', en: 'Buffel Grass / Anjan' },
    scientificName: 'Cenchrus ciliaris',
    category: 'grass',
    seedRateKgPerHa: '6 - 8 kg',
    slipsPerHa: '30,000 slips (60x50 cm)',
    spacing: '50 cm x 60 cm',
    crudeProteinPercent: '9.0 - 12.0%',
    dryBiomassYieldTonsPerHa: '4.5 - 7.0 tonnes',
    palatability: { mr: 'अतिउत्कृष्ट व पौष्टिक', hi: 'अति स्वादिष्ट एवं पौष्टिक', en: 'High Palatability & Digestibility' },
    ecologicalRole: { mr: 'अति उष्णतेत तग धरणारा, खोल मुळे असलेला माती संधारक', hi: 'अत्यधिक गर्मी व सूखा सहन करने वाला', en: 'Extreme drought tolerance, binds sandy & gravelly soils' }
  },
  {
    id: 'stylo_hamata',
    commonName: { mr: 'स्टायलो हेमाटा (द्विदल चारा)', hi: 'स्टायलो हेमाटा (दलहनी)', en: 'Caribbean Stylo Legume' },
    scientificName: 'Stylosanthes hamata',
    category: 'legume',
    seedRateKgPerHa: '4 - 5 kg',
    slipsPerHa: 'Not applicable (Seed only)',
    spacing: 'Intercropped with grass',
    crudeProteinPercent: '14.5 - 17.5%',
    dryBiomassYieldTonsPerHa: '3.0 - 5.0 tonnes',
    palatability: { mr: 'अतिशय पौष्टिक (दूध वाढवणारा)', hi: 'अति पौष्टिक (दुग्धवर्धक)', en: 'High (Boosts milk production & weight)' },
    ecologicalRole: { mr: 'मुळांमार्फत जमिनीत नैसर्गिक खत (नत्र) साठवून माती सुपीक बनवणारा', hi: 'जड़ों से मिट्टी में प्राकृतिक खाद (नाइट्रोजन) बढ़ाकर उर्वरता बढ़ाने वाला', en: 'Biological nitrogen fixer (40-60 kg N/ha/yr)' }
  },
  {
    id: 'siratro',
    commonName: { mr: 'सिराट्रो (द्विदल वेल)', hi: 'सिराट्रो (दलहनी बेल)', en: 'Siratro Pasture Legume' },
    scientificName: 'Macroptilium atropurpureum',
    category: 'legume',
    seedRateKgPerHa: '3 - 4 kg',
    slipsPerHa: 'Not applicable (Seed only)',
    spacing: 'Intercropped with grass',
    crudeProteinPercent: '15.0 - 18.0%',
    dryBiomassYieldTonsPerHa: '2.5 - 4.5 tonnes',
    palatability: { mr: 'उत्कृष्ट प्रथिनयुक्त हिरवा चारा', hi: 'उत्तम प्रोटीन युक्त हरा चारा', en: 'High protein browse for livestock & deer' },
    ecologicalRole: { mr: 'जमिनीवर पसरून आच्छादन करणारा व धूप थांबवणारा वेल', hi: 'भूमि पर फैलकर क्षरण रोकने वाली बेल', en: 'Vigorous trailing groundcover, prevents sheet erosion' }
  },
  {
    id: 'pavna',
    commonName: { mr: 'शेडा (पवना गवत)', hi: 'पवना घास', en: 'Pavna Grass / Sehima' },
    scientificName: 'Sehima nervosum',
    category: 'grass',
    seedRateKgPerHa: '7 - 9 kg',
    slipsPerHa: '35,000 slips (50x50 cm)',
    spacing: '50 cm x 50 cm',
    crudeProteinPercent: '7.5 - 9.8%',
    dryBiomassYieldTonsPerHa: '3.5 - 5.5 tonnes',
    palatability: { mr: 'उत्तम (डोंगरी भागात गायी-म्हशींचा आवडता)', hi: 'उत्तम पहाड़ी चारा', en: 'High (Native forest hill pasture)' },
    ecologicalRole: { mr: 'उतारावर माती घट्ट पकडून ठेवणारा मूळ सह्याद्री गवत', hi: 'पहाड़ी ढलानों पर मिट्टी बांधने वाला घास', en: 'Native Sahyadri slope anchor on basalt hills' }
  },
  {
    id: 'napier',
    commonName: { mr: 'हायब्रिड नेपियर (हत्ती गवत)', hi: 'हाइब्रिड नेपियर (हाथी घास)', en: 'Hybrid Napier / Elephant Grass' },
    scientificName: 'Pennisetum purpureum x P. americanum',
    category: 'grass',
    seedRateKgPerHa: 'Stem cuttings only (2-eye buds)',
    slipsPerHa: '20,000 root cuttings (75x60 cm)',
    spacing: '75 cm x 60 cm',
    crudeProteinPercent: '9.5 - 12.5%',
    dryBiomassYieldTonsPerHa: '15.0 - 25.0 tonnes (irrigated/drainage)',
    palatability: { mr: 'अतिउत्कृष्ट व रसाळ हिरवा चारा', hi: 'अति स्वादिष्ट एवं रसीला हरा चारा', en: 'High Bulk Succulent Green Forage' },
    ecologicalRole: { mr: 'ओढ्यांच्या काठावर व नाला बंधाऱ्यांवर जलद गतीने वाढणारा', hi: 'नालों व जलस्रोतों के समीप तीव्र वृद्धि करने वाला', en: 'Riparian embankment stabilizer, huge biomass accumulator' }
  }
];
