/**
 * Comprehensive Seed Collection Procedure (SOP)
 * बियाणे संकलन कार्यपद्धती - महाराष्ट्र वन विभाग कुरण विकास व गवत बियाणे बँक
 * Compiled by Govind Mendhe, Forest Guard, Pench Tiger Reserve
 */

export interface SopStep {
  id: number;
  stepNumber: string; // ①, ②, ③...
  title: {
    mr: string;
    en: string;
  };
  shortSummary: {
    mr: string;
    en: string;
  };
  details: {
    mr: string[];
    en: string[];
  };
  precautions: {
    mr: string;
    en: string;
  };
  keyTiming: {
    mr: string;
    en: string;
  };
}

export const seedCollectionSopSteps: SopStep[] = [
  {
    id: 1,
    stepNumber: '①',
    title: {
      mr: 'योग्य वेळ व बी पूर्ण पिकल्याची तपासणी करा',
      en: 'Select the Right Timing & Maturity'
    },
    shortSummary: {
      mr: 'बियाणे पिवळसर-तपकिरी रंगाचे झाल्यावर आणि सहज हातात सुटत असतानाच गोळा करा.',
      en: 'Harvest when seeds turn yellowish-brown and detach easily from spikelets.'
    },
    details: {
      mr: [
        'सकाळी दव सुकल्यानंतर (सकाळी ९ ते दुपारी २ या वेळेत) बियाणे गोळा करावे; दमट हवामानात बियाण्याला बुरशी लागण्याची शक्यता असते.',
        'लोंबी हलकेच हाताने चोळल्यास किंवा झटकल्यास बियाणे सहज सुटे होत असल्यास ते पूर्ण पिकले आहे समजावे.',
        'बहुतेक स्थानिक गवतांचे (मारवेल, अंजन, पवना, शेडा) बियाणे ऑक्टोबर ते डिसेंबर या काळात पूर्ण पिकते.'
      ],
      en: [
        'Collect after morning dew has dried (between 9:00 AM and 2:00 PM) to prevent fungal rot.',
        'Gently rub the spike between fingers; if seeds drop easily into palm, maturity is optimal.',
        'Most Maharashtra climax grasses (Marvel, Anjan, Pavna, Sheda) mature between October and December.'
      ]
    },
    precautions: {
      mr: 'हिरवे किंवा अर्धकच्चे बियाणे गोळा करू नका; त्याची उगवण क्षमता अत्यंत कमी (१०% पेक्षा कमी) असते.',
      en: 'Do not harvest green or immature seeds; germination rate drops below 10%.'
    },
    keyTiming: {
      mr: 'ऑक्टोबर ते डिसेंबर (सकाळी ९:०० ते दु. २:००)',
      en: 'October to December (9:00 AM - 2:00 PM)'
    }
  },
  {
    id: 2,
    stepNumber: '②',
    title: {
      mr: 'हाताने किंवा कात्रीने लोंब्या काढणे (हातवेचणी)',
      en: 'Hand Stripping or Sickle Clipping'
    },
    shortSummary: {
      mr: 'झाडाची मुळे न उपटता फक्त पूर्ण पिकलेल्या लोंब्या हाताने किंवा कात्रीने कापून घ्या.',
      en: 'Strip or snip only mature seedheads without uprooting grass clumps.'
    },
    details: {
      mr: [
        'हातामध्ये कापडी हातमोजे घालून लोंबीच्या बुडापासून टोकाकडे हात ओढून (Stripping) बियाणे गोळा करावे.',
        'कुसळे किंवा शूक (Awns) असणाऱ्या गवतांसाठी (कुसळी, भांबुर्डा, पवना) धारदार कात्रीने लोंबी दांड्यासह कापावी.',
        'संकलन करताना झाडाची मुळे किंवा संपूर्ण ठोंब उपटू नये, जेणेकरून पुढील हंगामात तेच गवत पुन्हा फुटेल.'
      ],
      en: [
        'Wear canvas/cloth gloves and strip seedheads upward from base to apex into a collection bag.',
        'For grasses with pungent awns (Heteropogon, Themeda), clip the inflorescence stalk with scissors.',
        'Never uproot mother clumps so the perennial tussock can regrow in the next monsoon.'
      ]
    },
    precautions: {
      mr: 'क्षेत्रातील सर्व (१००%) बियाणे गोळा करू नका; किमान ३०% बियाणे नैसर्गिक उगवणीसाठी कुरणातच राहू द्या.',
      en: 'Leave at least 30% of seeds in the pasture for natural seedbank replenishment.'
    },
    keyTiming: {
      mr: 'बी पूर्ण पिकल्याच्या पहिल्या आठवड्यात',
      en: 'First week of full ripening'
    }
  },
  {
    id: 3,
    stepNumber: '③',
    title: {
      mr: 'कापडी / तागाच्या पिशवीत संकलन करा',
      en: 'Collect in Breathable Cloth / Jute Bags'
    },
    shortSummary: {
      mr: 'प्लास्टिक पिशव्यांचा वापर टाळा; हवा खेळती राहणाऱ्या कापडी पिशव्या वापरा.',
      en: 'Avoid airtight plastic bags; always use breathable cotton or jute bags.'
    },
    details: {
      mr: [
        'प्लास्टिक पिशवीत बियाण्याला घाम येतो आणि उष्णतेमुळे बियाण्यातील भ्रूण (Embryo) मरतो.',
        'प्रत्येक प्रजातीसाठी स्वतंत्र कापडी पिशवी ठेवावी व त्यावर प्रजातीचे नाव, संकलन दिनांक, वन परिक्षेत्र व बीट नोंदवावे.',
        'पिशवी पूर्ण गच्च न भरता ३/४ भरावी जेणेकरून हवा खेळती राहील.'
      ],
      en: [
        'Plastic traps moisture and suffocates the seed embryo due to internal heat accumulation.',
        'Use separate labelled bags for each species with name, date, range, and beat information.',
        'Fill bags only up to 75% capacity to maintain air circulation.'
      ]
    },
    precautions: {
      mr: 'ओल्या किंवा दमट पिशव्यांमध्ये बियाणे कधीही साठवू नका.',
      en: 'Never store seeds in damp or humid containers.'
    },
    keyTiming: {
      mr: 'संकलन सुरू असतानाच तात्काळ',
      en: 'Immediately during field harvest'
    }
  },
  {
    id: 4,
    stepNumber: '④',
    title: {
      mr: 'सावलीत हवाशीर जागेत सुकवणे (Air Drying)',
      en: 'Shade Drying in Well-Ventilated Area'
    },
    shortSummary: {
      mr: 'थेट कडक उन्हात वाळवू नका; ताडपत्रीवर सावलीत पसरवून ३ ते ५ दिवस वाळवा.',
      en: 'Do not dry in direct scorching sun; spread on tarpaulin in shade for 3-5 days.'
    },
    details: {
      mr: [
        'स्वच्छ ताडपत्रीवर किंवा सिमेंटच्या ओट्यावर बियाणे २-३ सेमी जाडीच्या थरात पसरावे.',
        'दिवसातून दोन ते तीन वेळा बियाणे हाताने खाली-वर करावे जेणेकरून सर्व बाजूने एकसमान हवा लागेल.',
        'बियाण्यातील ओलावा (Moisture) ८% ते १०% पर्यंत खाली येईपर्यंत (साधारण ३-५ दिवस) सावलीत वाळवावे.'
      ],
      en: [
        'Spread seed layer 2-3 cm thick on clean tarpaulins in a shaded, well-ventilated shed.',
        'Turn and rake seeds 2-3 times daily for uniform moisture reduction.',
        'Dry until moisture content drops to 8-10% (typically 3 to 5 days).'
      ]
    },
    precautions: {
      mr: 'रात्रीच्या वेळी दव पडू नये म्हणून ताडपत्री झाकून ठेवावी किंवा बियाणे घरात घ्यावे.',
      en: 'Cover or store tarpaulins indoors at night to prevent morning dew re-absorption.'
    },
    keyTiming: {
      mr: 'संकलनानंतर ३ ते ५ दिवस',
      en: '3 to 5 days after collection'
    }
  },
  {
    id: 5,
    stepNumber: '⑤',
    title: {
      mr: 'बियाणे मळणी, साफसफाई व चाळणी (Cleaning & Threshing)',
      en: 'Threshing, Winnowing & Cleaning'
    },
    shortSummary: {
      mr: 'काड्या, कचरा, खडे व पोचट बियाणे वेगळे करून शुद्ध बियाणे मिळवा.',
      en: 'Separate chaff, stems, stones and empty florets to obtain pure seed.'
    },
    details: {
      mr: [
        'सुकलेल्या लोंब्या हलक्या हाताने चोळाव्यात किंवा सुपाने पाखडून भुसा व हलके दाणे वेगळे करावेत.',
        'योग्य आकाराच्या चाळणीने चाळून मातीचे कण व बारीक कचरा बाहेर काढावा.',
        'कुसळी किंवा शूक असलेल्या बियाण्यांचा शूक पूर्ण तोडू नये; थोडा शूक माती पकडण्यासाठी आवश्यक असतो.'
      ],
      en: [
        'Gently rub dried heads and winnow using traditional bamboo trays to blow away light chaff.',
        'Sieve through appropriate mesh sizes to remove soil particles and debris.',
        'Do not mechanically de-awn hygroscopic seeds completely, as awns help natural soil anchoring.'
      ]
    },
    precautions: {
      mr: 'जोराने बडवून मळणी करू नका; आतील बियाचा छोटा दाणा (बीज) फुटू नये.',
      en: 'Avoid heavy beating; do not crack or crush the caryopsis.'
    },
    keyTiming: {
      mr: 'पूर्ण सुकल्यानंतर लगेच',
      en: 'Immediately after drying'
    }
  },
  {
    id: 6,
    stepNumber: '⑥',
    title: {
      mr: 'उगवण क्षमता (Germination) चाचणी',
      en: 'Germination Viability Test'
    },
    shortSummary: {
      mr: '१०० बियाण्यांचे नमुने घेऊन ओल्या कागदावर उगवण टक्केवारी तपासा.',
      en: 'Test 100 seeds on moist blotting paper to verify germination percentage.'
    },
    details: {
      mr: [
        'साफ केलेल्या बियाण्यांमधून यादृच्छिकपणे १०० दाणे निवडावेत.',
        'ओल्या फिल्टर पेपरवर किंवा सुती कापडावर बियाणे मांडून ७ ते १४ दिवस ओलावा टिकवून ठेवावा.',
        'उगवलेल्या अंकुरांची संख्या मोजावी; किमान ६०% ते ७५% उगवण क्षमता असल्यास बियाणे कुरण पेरणीसाठी योग्य मानले जाते.'
      ],
      en: [
        'Select 100 representative seeds at random from cleaned batch.',
        'Place on moist blotting paper or cotton fabric in a petri plate/tray for 7-14 days.',
        'Count germinated seedlings; a minimum of 60-75% germination is required for field sowing.'
      ]
    },
    precautions: {
      mr: 'सुप्त अवस्था (Dormancy) असणाऱ्या प्रजातींसाठी (उदा. अंजन/सेहिमा) ४-६ महिने साठवणूक आवश्यक असू शकते.',
      en: 'Some perennial climax grasses exhibit 4-6 months seed dormancy after harvest.'
    },
    keyTiming: {
      mr: 'साठवणुकीपूर्वी',
      en: 'Prior to bulk storage'
    }
  },
  {
    id: 7,
    stepNumber: '⑦',
    title: {
      mr: 'कीटकनाशक / बुरशीनाशक प्रक्रिया (Seed Treatment)',
      en: 'Protective Organic / Fungicide Treatment'
    },
    shortSummary: {
      mr: 'साठवणुकीतील कीड व बुरशीपासून संरक्षणासाठी नैसर्गिक कडुनिंब पावडर किंवा थायरम वापरा.',
      en: 'Treat with dried neem leaf powder or bio-fungicide against storage pests.'
    },
    details: {
      mr: [
        'पारंपरिक व पर्यावरणपूरक पद्धतीसाठी: वाळवलेल्या कडुनिंबाच्या पानांची पावडर (प्रति किलो बियाण्यास १०-१५ ग्रॅम) मिसळावी.',
        'रासायनिक पद्धतीसाठी: प्रति किलो बियाण्यास २ ग्रॅम थायरम किंवा कार्बेन्डाझिम पावडर हलकेच चोळावी.',
        'यामुळे वाळवी, बुरशी व साठवणुकीतील भुंगेरे यांपासून बियाण्याचे १००% रक्षण होते.'
      ],
      en: [
        'Eco-friendly method: Mix powdered dried neem leaves (10-15g per kg of seed).',
        'Standard forestry method: Treat with 2g Thiram or Carbendazim per kg seed.',
        'Protects stored seed stocks from termites, weevils, and damp-induced mold.'
      ]
    },
    precautions: {
      mr: 'प्रक्रिया करताना मास्क व हातमोजे वापरावेत; रासायनिक प्रक्रिया केलेले बियाणे गुरांच्या खाण्यात येणार नाही याची काळजी घ्यावी.',
      en: 'Wear face mask and gloves during chemical seed dusting.'
    },
    keyTiming: {
      mr: 'साठवणुकीच्या वेळेस',
      en: 'At time of bagging'
    }
  },
  {
    id: 8,
    stepNumber: '⑧',
    title: {
      mr: 'हवाबंद डब्यात / पोत्यात लेबल लावून साठवणूक (Storage & Tagging)',
      en: 'Labelled Storage in Cool Dry Place'
    },
    shortSummary: {
      mr: 'जमिनीपासून वर लाकडी फळीवर (Pallet) कोरड्या खोलीत ठेवा आणि तपशीलवार लेबल लावा.',
      en: 'Store elevated on wooden pallets in a cool, dark seed store with complete labels.'
    },
    details: {
      mr: [
        'पोती किंवा हवाबंद डबे थेट जमिनीवर किंवा भिंतीला टेकवून ठेवू नका; लाकडी फळ्यांवर (Pallets) ठेवावेत.',
        'प्रत्येक पोत्यावर वॉटरप्रूफ लेबल लावावे: १) प्रजातीचे मराठी व शास्त्रीय नाव, २) संकलन ठिकाण (परिक्षेत्र, बीट, कुरण), ३) संकलन दिनांक, ४) एकूण वजन, ५) संकलन करणाऱ्या वन कर्मचाऱ्याचे नाव.',
        'खोलीत उंदीर, घुशी व किडींचा प्रादुर्भाव रोखण्यासाठी प्रतिबंधक उपाययोजना कराव्यात.'
      ],
      en: [
        'Never place bags directly on concrete floors or touching damp walls; stack on wooden pallets.',
        'Attach a waterproof ID tag: 1) Species name (Marathi & Latin), 2) Location (Beat, Range), 3) Harvest date, 4) Net weight, 5) Forest guard name.',
        'Ensure the seed store is rodent-proof, leak-free, and well-ventilated.'
      ]
    },
    precautions: {
      mr: 'पावसाळ्यात खोलीत ओलावा वाढू नये म्हणून नियमित तपासणी करा.',
      en: 'Check periodically during monsoon to guard against dampness.'
    },
    keyTiming: {
      mr: 'पुढील मान्सून पेरणीपर्यंत सुरक्षित साठवण',
      en: 'Safe storage until next monsoon sowing'
    }
  }
];
