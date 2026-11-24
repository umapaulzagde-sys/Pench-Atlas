/**
 * Bilingual & Multilingual Localization Strings for Maharashtra Forest Department Grass Field Notebook
 * Languages: Marathi (मराठी - primary for local officers), Hindi (हिंदी), English (en)
 * Clean, natural translations with no English parentheticals in Marathi or Hindi.
 */

import { Language } from '../types';

export const strings = {
  // App Header & Brand (Unified name across all languages)
  appTitle: {
    mr: 'Pench Flora & Grassland Field Atlas',
    en: 'Pench Flora & Grassland Field Atlas',
    hi: 'Pench Flora & Grassland Field Atlas'
  },
  appSubtitle: {
    mr: 'नागपूर पेंच व्याघ्र प्रकल्प — गवत, वनवृक्ष, वनौषधी व द्विदल शिंबी क्षेत्रीय कोश',
    en: 'Nagpur Pench Tiger Reserve — Native Grasses, Forest Trees, Medicinals & Legumes',
    hi: 'नागपुर पेंच टाइगर रिजर्व — घास, वन वृक्ष, औषधीय व दलहनी वनस्पति कोश'
  },
  compiledBy: {
    mr: 'Compiled by Govind Mendhe · govind.mendhe@gmail.com',
    en: 'Compiled by Govind Mendhe · govind.mendhe@gmail.com',
    hi: 'Compiled by Govind Mendhe · govind.mendhe@gmail.com'
  },
  offlineReady: {
    mr: 'ऑफलाईन कार्यरत (इंटरनेट विना)',
    en: 'Offline Ready (No internet needed)',
    hi: 'ऑफ़लाइन सक्रिय (इंटरनेट रहित)'
  },
  onlineStatus: {
    mr: 'ऑनलाईन',
    en: 'Online',
    hi: 'ऑनलाइन'
  },
  offlineStatus: {
    mr: 'ऑफलाईन',
    en: 'Offline',
    hi: 'ऑफ़लाइन'
  },

  // Tabs
  tabSpecies: {
    mr: 'गवताच्या प्रजाती',
    en: 'Species Directory',
    hi: 'घास प्रजातियाँ'
  },
  tabVisualKey: {
    mr: 'दिसणे व स्पर्शाने ओळख',
    en: 'Look & Feel Key',
    hi: 'दिखावट व स्पर्श पहचान'
  },
  tabObservation: {
    mr: 'नवीन क्षेत्रीय नोंद',
    en: 'Field Observation',
    hi: 'नवीन क्षेत्रीय प्रविष्टि'
  },
  tabParts: {
    mr: 'गवताचे अवयव',
    en: 'Parts of Grass',
    hi: 'घास के अंग'
  },
  tabMeadowSop: {
    mr: 'गवताळ अधिवास मार्गदर्शक',
    en: 'Grassland Habitat Guide',
    hi: 'घासस्थल आवास मार्गदर्शिका'
  },
  tabRecords: {
    mr: 'नोंदवही अहवाल',
    en: 'Survey Reports',
    hi: 'सर्वेक्षण रिपोर्ट'
  },
  tabChat: {
    mr: 'AI वन सहाय्यक',
    en: 'AI Field Assistant',
    hi: 'AI वन सहायक'
  },
  tabGlossary: {
    mr: 'वनस्पतीशास्त्र शब्दकोश',
    en: 'Botanical Glossary',
    hi: 'वनस्पति शब्दावली'
  },
  tabSettings: {
    mr: 'सेटिंग्ज व व्यवस्थापन',
    en: 'Settings',
    hi: 'सेटिंग्स व प्रबंधन'
  },

  // Search & Filters
  searchPlaceholder: {
    mr: 'शास्त्रीय, स्थानिक किंवा मराठी नावाने शोधा...',
    en: 'Search scientific, Marathi or local name...',
    hi: 'वैज्ञानिक, स्थानीय या हिंदी नावे से खोजें...'
  },
  filterAll: {
    mr: 'सर्व प्रजाती',
    en: 'All Species',
    hi: 'सभी प्रजातियाँ'
  },
  filterPalatableHigh: {
    mr: 'उत्तम चारा प्रजाती',
    en: 'High Palatability',
    hi: 'उत्तम चारा प्रजातियाँ'
  },
  filterSoilBinder: {
    mr: 'माती धरून ठेवणारे गवत',
    en: 'Soil Binder',
    hi: 'मिट्टी पकड़ने वाली प्रजातियाँ'
  },
  filterWetland: {
    mr: 'पाणथळ व जलीय गवत',
    en: 'Wetland / Aquatic',
    hi: 'जलीय व नम भूमि घास'
  },

  // Inspect Details
  inspectDetails: {
    mr: 'तपशीलवार माहिती',
    en: 'Inspect Details',
    hi: 'विस्तृत विवरण'
  },
  compareWith: {
    mr: 'दुसऱ्या प्रजातीशी तुलना करा',
    en: 'Compare with...',
    hi: 'अन्य प्रजाति से तुलना करें'
  },
  addPhoto: {
    mr: 'फोटो जोडा',
    en: 'Add photo',
    hi: 'फोटो जोड़ें'
  },
  fetchingPhotos: {
    mr: 'विकिमीडियावरून फोटो मिळवत आहे...',
    en: 'Fetching photos from Wikimedia Commons...',
    hi: 'विकिमीडिया से फोटो प्राप्त हो रही हैं...'
  },
  noPhotosFound: {
    mr: 'अद्याप छायाचित्र उपलब्ध नाही.',
    en: 'No verified photographs available yet.',
    hi: 'अभी कोई प्रमाणित फोटो उपलब्ध नहीं है।'
  },
  photoCredits: {
    mr: 'छायाचित्र आभार व परवाना',
    en: 'Mandatory Photo Credits & Attribution',
    hi: 'छायाचित्र आभार व लाइसेंस'
  },
  photographer: {
    mr: 'छायाचित्रकार',
    en: 'Photographer',
    hi: 'छायाकार'
  },
  license: {
    mr: 'परवाना',
    en: 'License',
    hi: 'लाइसेंस'
  },
  source: {
    mr: 'स्रोत',
    en: 'Source',
    hi: 'स्रोत'
  },
  caption: {
    mr: 'शीर्षक व तपशील',
    en: 'Caption',
    hi: 'शीर्षक व विवरण'
  },

  // Grass Seed Details
  seedAppearanceTitle: {
    mr: 'बियांचे स्वरूप व रचना',
    en: 'Grass Seed Appearance & Visual Morphology',
    hi: 'घास बीज का स्वरूप व संरचना'
  },
  seedCharacteristicsTitle: {
    mr: 'बियांची वैशिष्ट्ये व संकलन',
    en: 'Seed Characteristics, Weight & Dispersal',
    hi: 'बीज विशेषताएं एवं संकलन'
  },

  // Observation Form
  fieldObservationHeading: {
    mr: 'क्षेत्रीय गवत सर्वेक्षण नोंद फॉर्म',
    en: 'Field Grass Survey Observation Form',
    hi: 'क्षेत्रीय घास सर्वेक्षण प्रविष्टि पत्र'
  },
  rangeLabel: {
    mr: 'वनपरिक्षेत्र',
    en: 'Forest Range',
    hi: 'वन परिक्षेत्र'
  },
  roundLabel: {
    mr: 'परिमंडळ',
    en: 'Forest Round',
    hi: 'परिमंडल'
  },
  beatLabel: {
    mr: 'बीट',
    en: 'Forest Beat',
    hi: 'बीट'
  },
  compartmentLabel: {
    mr: 'कंपार्टमेंट क्रमांक',
    en: 'Compartment No.',
    hi: 'कम्पार्टमेंट क्रमांक'
  },
  observerLabel: {
    mr: 'नोंद घेणाऱ्या अधिकाऱ्याचे नाव',
    en: 'Observer Officer Name',
    hi: 'निरीक्षक अधिकारी का नाम'
  },
  coverPercentLabel: {
    mr: 'गवताचे आच्छादन प्रमाण (%)',
    en: 'Canopy Cover / Abundance (%)',
    hi: 'घास आच्छादन प्रतिशत (%)'
  },
  selectSpecies: {
    mr: 'गवताची प्रजाती निवडा',
    en: 'Select Grass Species',
    hi: 'घास की प्रजाति चुनें'
  },
  gpsCoordinates: {
    mr: 'GPS अक्षांश व रेखांश',
    en: 'GPS Coordinates',
    hi: 'GPS निर्देशांक'
  },
  captureGps: {
    mr: 'सध्याचे GPS स्थान मिळवा',
    en: 'Capture Current GPS',
    hi: 'वर्तमान GPS प्राप्त करें'
  },
  grassPartsObserved: {
    mr: 'तपासलेले गवताचे अवयव (यादी)',
    en: 'Grass Parts Observed (Checklist)',
    hi: 'परीक्षित घास के अंग (सूची)'
  },
  remarksLabel: {
    mr: 'क्षेत्रीय शेरा व निरीक्षणे',
    en: 'Field Remarks & Observations',
    hi: 'क्षेत्रीय टिप्पणी व अवलोकन'
  },
  voiceNote: {
    mr: 'आवाज नोंद (व्हॉईस नोट)',
    en: 'Voice Note (Audio-to-Text)',
    hi: 'आवाज प्रविष्टि (वॉइस नोट)'
  },
  recordAudio: {
    mr: 'माईक सुरू करा (रेकॉर्ड करा)',
    en: 'Record Voice Note',
    hi: 'ऑडियो रिकॉर्ड करें'
  },
  recordingActive: {
    mr: 'रेकॉर्डिंग सुरू आहे... स्पष्ट बोला',
    en: 'Recording in progress... Speak now',
    hi: 'रिकॉर्डिंग जारी है... बोलिए'
  },
  stopRecording: {
    mr: 'रेकॉर्डिंग पूर्ण करा',
    en: 'Stop Recording',
    hi: 'रिकॉर्डिंग समाप्त करें'
  },
  saveObservation: {
    mr: 'नोंदवहीत जतन करा',
    en: 'Save Observation to Log',
    hi: 'नोटबुक में सुरक्षित करें'
  },
  draftSaved: {
    mr: 'कच्चा मसुदा जतन केला',
    en: 'Draft automatically auto-saved',
    hi: 'कच्चा मसौदा सुरक्षित हुआ'
  },
  autoDraftSaved: {
    mr: 'मसुदा सुरक्षित झाला',
    en: 'Draft automatically saved',
    hi: 'मसौदा स्वतः सुरक्षित हुआ'
  },
  transcribing: {
    mr: 'आवाजाचे रूपांतर सुरू आहे...',
    en: 'Transcribing voice note...',
    hi: 'आवाज का पाठ में रूपांतरण जारी है...'
  },

  // Export & Reports
  exportGeoJson: {
    mr: 'GeoJSON निर्यात करा',
    en: 'Export GeoJSON',
    hi: 'GeoJSON निर्यात करें'
  },
  exportKml: {
    mr: 'KML (गुगल अर्थ) निर्यात करा',
    en: 'Export KML (Google Earth)',
    hi: 'KML (गूगल अर्थ) निर्यात करें'
  },
  exportPdf: {
    mr: 'PDF अहवाल तयार करा',
    en: 'Generate PDF Report',
    hi: 'PDF रिपोर्ट बनाएं'
  },
  shareReport: {
    mr: 'व्हॉट्सॲप / शेअर करा',
    en: 'Share via WhatsApp',
    hi: 'व्हाट्सएप पर साझा करें'
  },

  // Comparison
  compareModalTitle: {
    mr: 'प्रजाती तुलनात्मक विश्लेषण',
    en: 'Comparative Taxonomic Analysis',
    hi: 'प्रजाति तुलनात्मक विश्लेषण'
  },
  differingCharacteristics: {
    mr: 'अधोरेखित ओळी = दोन्ही प्रजातींमधील मुख्य ओळख भेद',
    en: 'Highlighted rows indicate diagnostic differences between taxa',
    hi: 'हाइलाइट पंक्तियाँ दोनों प्रजातियों के मुख्य पहचान अंतर दर्शाती हैं'
  },

  // Parts of Grass
  partsModuleTitle: {
    mr: 'गवताची शरीररचना व अवयव ओळख मार्गदर्शक',
    en: 'Illustrated Grass Anatomy & Identification Guide',
    hi: 'घास शरीर रचना एवं अंग पहचान मार्गदर्शिका'
  },
  highDiagnosticValue: {
    mr: 'मुख्य ओळख खूण',
    en: 'Primary Diagnostic Feature',
    hi: 'मुख्य पहचान लक्षण'
  },

  // Health Monitor
  monitorTitle: {
    mr: 'स्वयंचलित AI डेटा व कार्यक्षम मॉनिटर',
    en: 'Autonomous AI Data & Health Monitor',
    hi: 'स्वायत्त AI डेटा एवं स्वास्थ्य मॉनिटर'
  },
  monitorStatusGreen: {
    mr: 'सर्व प्रणाली व्यवस्थित • आपोआप त्रुटी निवारण सक्रिय',
    en: 'All Systems Operational • Self-Healing Active',
    hi: 'सभी प्रणालियाँ स्वस्थ • स्वतः सुधार सक्रिय'
  },
  monitorStatusFixing: {
    mr: 'डेटा दुरुस्ती व प्रतिमा पडताळणी सुरू आहे...',
    en: 'Self-repairing data integrity & resolving assets...',
    hi: 'डेटा सुधार एवं फोटो सत्यापन जारी है...'
  },
  runDiagnostics: {
    mr: 'डेटा तपासणी व दुरुस्ती चालवा',
    en: 'Run Autonomous Health Check',
    hi: 'स्वास्थ्य जांच चलाएं'
  },
  prefetchAllPhotos: {
    mr: 'सर्व प्रजातींचे फोटो डाऊनलोड करा (ऑफलाईन साठा)',
    en: 'Download all species photos now',
    hi: 'सभी प्रजातियों के फोटो डाउनलोड करें'
  },

  // Look & Feel identification
  lookAndFeelTitle: {
    mr: 'गवताचे रूप व स्पर्शानुसार त्वरित ओळख की',
    en: 'Field Identification by Visual Appearance & Tactile Feel',
    hi: 'रूप एवं स्पर्श द्वारा त्वरित पहचान'
  },
  howItLooks: {
    mr: 'गवत कसे दिसते? (फुलोरा व सवय)',
    en: 'How the grass looks (Inflorescence & Seedhead)',
    hi: 'घास कैसी दिखती है? (फूल व रूप)'
  },
  howItFeels: {
    mr: 'पात्याचा स्पर्श कसा आहे? (पात्याचा पोत)',
    en: 'How the grass blade feels (Leaf texture & Surface)',
    hi: 'पत्ती का स्पर्श कैसा है? (पत्ती का पोत)'
  },
  matchCandidates: {
    mr: 'संभाव्य जुळणाऱ्या प्रजाती',
    en: 'Likely Matching Grasses',
    hi: 'संभावित घास प्रजातियाँ'
  },

  // Grassland Habitat Guide Strings
  meadowSopTitle: {
    mr: 'गवताळ अधिवास संवर्धन व व्यवस्थापन मार्गदर्शक',
    en: 'Grassland Habitat Conservation & Management Guide',
    hi: 'घासस्थल आवास संरक्षण एवं प्रबंधन मार्गदर्शिका'
  },
  meadowSopSubtitle: {
    mr: 'नागपूर पेंच व्याघ्र प्रकल्प · तृणभक्षी अधिवास, चारा संवर्धन व मृद-जल संधारण',
    en: 'Nagpur Pench Tiger Reserve · Herbivore Habitat, Forage Conservation & Watershed Care',
    hi: 'नागपुर पेंच टाइगर रिजर्व · शाकाहारी आवास, चारा संवर्धन एवं मृदा-जल संरक्षण'
  },
  meadowCalculatorTitle: {
    mr: 'कुरण नियोजन व चारा उत्पादन कॅल्क्युलेटर',
    en: 'Meadow Planning & Biomass Calculator',
    hi: 'चरागाह नियोजन व बायोमास कैलकुलेटर'
  },
  meadowCalendarTitle: {
    mr: 'ऋतूनुसार क्षेत्रीय कृती दिनदर्शिका (१२ महिने)',
    en: 'Seasonal Field Activity Calendar (12 Months)',
    hi: 'ऋतु अनुसार क्षेत्रीय कार्य कैलेंडर (12 माह)'
  },
  technicalMatrixTitle: {
    mr: 'प्रमुख चारा गवत व द्विदल पिकांचा तुलनात्मक तांत्रिक तक्ता',
    en: 'Comparative Technical Matrix of Grasses & Legumes',
    hi: 'घास एवं दलहनी फसलों का तुलनात्मक तकनीकी विवरण'
  }
};

export function t(key: keyof typeof strings, lang: Language): string {
  const item = strings[key];
  if (!item) return key as string;
  return item[lang] || item['en'] || (item as any)['mr'] || key;
}
