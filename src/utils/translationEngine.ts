/**
 * Comprehensive Bilingual Translation Engine (I18N)
 * Implements complete Marathi (मराठी) and English (English) localization
 * with authentic forestry botanical term bank & Devanagari numerals
 */

import { Language, GrassSpecies, Palatability, LeafFeel } from '../types';
import { toPlainBotanicalLanguage } from './plainLanguageSimplifier';

export const BOTANICAL_TERMS_MR: Record<string, string> = {
  'caryopsis': 'गवताचा छोटा दाणा / बी',
  'awn': 'बियावरील बारीक टोकदार काटा (कुसळ)',
  'awns': 'बियांवरील बारीक टोकदार काटे (कुसळे)',
  'geniculate awn': 'मध्ये वाकलेला टोकदार काटा (कुसळ)',
  'lemma': 'बियावरचे आतील पातळ टरफल',
  'palea': 'बियावरचा आतील मऊ पापुद्रा',
  'glume': 'बियाबाहेरचे टरफल',
  'glumes': 'बियाबाहेरची टरफले',
  'spikelet': 'फुलाची लहान लोंबी',
  'spikelets': 'फुलांच्या लहान लोंब्या',
  'raceme': 'एकामागोमाग फुलांचा लांब तुरा',
  'racemes': 'एकामागोमाग फुलांचे लांब तुरे',
  'panicle': 'फांद्या-फांद्यांचा पसरलेला फुलतुरा',
  'panicles': 'फांद्या-फांद्यांचे पसरलेले फुलतुरे',
  'culm': 'गवताची मुख्य काडी / खोड',
  'culms': 'गवताच्या मुख्य काड्या / खोड',
  'ligule': 'पान व काडीच्या बेचक्यातील पातळ पडदा किंवा लव',
  'auricle': 'पानाच्या बुडाशी काडीला पकडणारे लहान कान',
  'collar': 'पान आणि काडी जोडणारा बाहेरचा पट्टा',
  'callus': 'बियाच्या तळाचा टोकदार भाग',
  'involucre': 'बियाभोवतीचे काटेरी आवरण',
  'bur': 'कपड्याला चिकटणारा काटेरी गोंडा',
  'rugose': 'सुरकुत्या असलेले खडबडीत',
  'hispid': 'कडक केसाळ',
  'silky hairs': 'मऊ रेशमी केस',
  'silky': 'रेशमी मऊ',
  'bristle': 'कडक टोकदार केस',
  'bristles': 'कडक टोकदार केस',
  'plano-convex': 'एका बाजूने सपाट व दुसरीकडून फुगीर',
  'ellipsoid': 'अंडाकृती लांबट गोल',
  'oblong': 'लांबट आकाराचे',
  'ovate': 'अंड्याच्या आकाराचे',
  'lanceolate': 'भाल्याच्या पात्यासारखे लांबट टोकदार',
  'subglobose': 'जवळपास गोलाकार',
  'globose': 'पूर्ण गोलाकार',
  'dorsally compressed': 'पाठीकडून चपटे दाबलेले',
  'laterally compressed': 'दोन्ही बाजूंनी चपटे दाबलेले',
  'compressed': 'चपटे दाबलेले',
  'awnless': 'कुसळ नसलेले (बिनकुसळी)',
  'sterile': 'बी न धरणारे',
  'fertile': 'बी धरणारे',
  'hybrid': 'संकरित जात',
  'gregarious flowering': 'संपूर्ण रानात एकाच वेळी फुले येणे',
  'propagated vegetatively': 'मुळांपासून किंवा काड्यांपासून नवीन रोप तयार होणे',
  'perennial': 'अनेक वर्षे टिकणारे (बहुवार्षिक)',
  'annual': 'एका हंगामापुरते वाढणारे (एकवार्षिक)',
  'tussock': 'दाट झुबका / ठोंब',
  'tufted': 'झुबकेदार वाढणारे',
  'stoloniferous': 'जमिनीवरून धावणारी आडवी फांदी असलेले',
  'rhizomatous': 'जमिनीखाली कंद किंवा गाठ असलेले'
};

// Convert English numerals to Marathi Devanagari numerals
export function toMarathiNumerals(input: string | number): string {
  const str = String(input);
  const marathiDigits: Record<string, string> = {
    '0': '०', '1': '१', '2': '२', '3': '३', '4': '४',
    '5': '५', '6': '६', '7': '७', '8': '८', '9': '९'
  };
  return str.replace(/[0-9]/g, (d) => marathiDigits[d] || d);
}

// Deep localization for seed morphology & botanical descriptions
export function translateSeedDescription(text: string, lang: Language): string {
  if (!text) return text;
  if (lang === 'en') return toPlainBotanicalLanguage(text, 'en');

  let out = text;

  if (lang === 'hi') {
    out = out.replace(/\bmm\b/gi, 'मिमी');
    out = out.replace(/\bcm\b/gi, 'सेमी');
    out = out.replace(/\bm\b/gi, 'मीटर');
    out = out.replace(/\bkg\b/gi, 'किलो');
    out = out.replace(/\bg\b/gi, 'ग्राम');

    out = out.replace(/August to December/gi, 'अगस्त से दिसंबर');
    out = out.replace(/September to January/gi, 'सितंबर से जनवरी');
    out = out.replace(/October to December/gi, 'अक्टूबर से दिसंबर');
    out = out.replace(/November to January/gi, 'नवंबर से जनवरी');
    out = out.replace(/July to October/gi, 'जुलाई से अक्टूबर');
    out = out.replace(/August to October/gi, 'अगस्त से अक्टूबर');
    out = out.replace(/September to November/gi, 'सितंबर से नवंबर');
    out = out.replace(/Throughout the year/gi, 'साल भर');

    out = out.replace(/Oblong-ellipsoid caryopsis/gi, 'लंबा अंडाकार घास का दाना (बीज)');
    out = out.replace(/Oblong-ellipsoid/gi, 'लंबा अंडाकार');
    out = out.replace(/dorsally compressed/gi, 'पीठ की ओर से चपटा');
    out = out.replace(/laterally compressed/gi, 'दोनों किनारों से चपटा');
    out = out.replace(/geniculate awn/gi, 'बीच से मुड़ा हुआ नुकीला काँटा (बाल)');
    out = out.replace(/twisted geniculate awn/gi, 'ऐंठा हुआ मुड़ा काँटा (बाल)');
    out = out.replace(/slender twisted geniculate awn/gi, 'पतला ऐंठा हुआ मुड़ा काँटा');
    out = out.replace(/Awn hygroscopic/gi, 'नमी में काँटा मुड़कर घूमता है');
    out = out.replace(/seeds easily adhere to animal coats/gi, 'बीज जानवरों के शरीर पर आसानी से चिपक जाते हैं');
    out = out.replace(/bearing a slender twisted geniculate awn/gi, 'बीज के भीतरी छिलके से निकला पतला मुड़ा हुआ काँटा');
    out = out.replace(/from the lemma/gi, 'बीज के भीतरी छिलके से');
    out = out.replace(/light amber to reddish-brown/gi, 'हल्के पीले से लाल-भूरे रंग का');
    out = out.replace(/1,000 seed weight/gi, '१,००० बीजों का वजन');
    out = out.replace(/approx\.?/gi, 'लगभग');
    out = out.replace(/harvest/gi, 'कटाई का समय');
    out = out.replace(/\bseeds per kg\b/gi, 'बीज प्रति किलो');
    out = out.replace(/\bseeds per gram\b/gi, 'बीज प्रति ग्राम');
    out = out.replace(/\bgermination\b/gi, 'अंकुरण क्षमता');
    out = out.replace(/\bcaryopsis\b/gi, 'घास का छोटा दाना (बीज)');
    out = out.replace(/\bseed rate\b/gi, 'बीज दर');
    out = out.replace(/\bcollected in\b/gi, 'संग्रहण का समय:');

    out = out.replace(/\d+(\.\d+)?/g, (match) => toMarathiNumerals(match));
    out = toPlainBotanicalLanguage(out, 'hi');
    return out;
  }

  // Measurement units (Marathi)
  out = out.replace(/\bmm\b/gi, 'मिमी');
  out = out.replace(/\bcm\b/gi, 'सेमी');
  out = out.replace(/\bm\b/gi, 'मीटर');
  out = out.replace(/\bkg\b/gi, 'किलो');
  out = out.replace(/\bg\b/gi, 'ग्रॅम');

  // Month ranges
  out = out.replace(/August to December/gi, 'ऑगस्ट ते डिसेंबर');
  out = out.replace(/September to January/gi, 'सप्टेंबर ते जानेवारी');
  out = out.replace(/October to December/gi, 'ऑक्टोबर ते डिसेंबर');
  out = out.replace(/November to January/gi, 'नोव्हेंबर ते जानेवारी');
  out = out.replace(/July to October/gi, 'जुलै ते ऑक्टोबर');
  out = out.replace(/August to October/gi, 'ऑगस्ट ते ऑक्टोबर');
  out = out.replace(/September to November/gi, 'सप्टेंबर ते नोव्हेंबर');
  out = out.replace(/Throughout the year/gi, 'वर्षभर');

  // Botanical terminology mapping (plain everyday words)
  out = out.replace(/Oblong-ellipsoid caryopsis/gi, 'लांबट गोल गवताचा दाणा (बी)');
  out = out.replace(/Oblong-ellipsoid/gi, 'लांबट गोल');
  out = out.replace(/dorsally compressed/gi, 'पाठीकडून चपटे दाबलेले');
  out = out.replace(/laterally compressed/gi, 'दोन्ही बाजूंनी चपटे दाबलेले');
  out = out.replace(/geniculate awn/gi, 'मध्ये वाकलेला टोकदार काटा (कुसळ)');
  out = out.replace(/twisted geniculate awn/gi, 'पीळ असलेला वाकलेला काटा (कुसळ)');
  out = out.replace(/slender twisted geniculate awn/gi, 'बारीक पीळदार वाकलेला काटा (कुसळ)');
  out = out.replace(/Awn hygroscopic/gi, 'कुसळ दमट हवेत पीळ घेतो');
  out = out.replace(/seeds easily adhere to animal coats/gi, 'बिया प्राण्यांच्या अंगावर सहज चिकटतात');
  out = out.replace(/bearing a slender twisted geniculate awn/gi, 'आतील टरफलातून निघणारा बारीक पीळदार वाकलेला काटा (कुसळ)');
  out = out.replace(/from the lemma/gi, 'बियाच्या आतील टरफलापासून');
  out = out.replace(/light amber to reddish-brown/gi, 'फिकट पिवळसर ते लालसर-तपकिरी');
  out = out.replace(/1,000 seed weight/gi, '१,००० बियांचे वजन');
  out = out.replace(/approx\.?/gi, 'अंदाजे');
  out = out.replace(/harvest/gi, 'काढणीचा काळ');
  out = out.replace(/\bseeds per kg\b/gi, 'बिया प्रति किलो');
  out = out.replace(/\bseeds per gram\b/gi, 'बिया प्रति ग्रॅम');
  out = out.replace(/\bgermination\b/gi, 'उगवण क्षमता');
  out = out.replace(/\bcaryopsis\b/gi, 'गवताचा छोटा दाणा (बी)');
  out = out.replace(/\bseed rate\b/gi, 'बियाणे प्रमाण');
  out = out.replace(/\bcollected in\b/gi, 'संकलन काळ:');

  // Convert English numbers to Devanagari numerals & remove any leftover jargon
  out = out.replace(/\d+(\.\d+)?/g, (match) => toMarathiNumerals(match));
  out = toPlainBotanicalLanguage(out, lang);

  return out;
}

export const I18N_STRINGS = {
  mr: {
    appTitle: 'Flora and Grassland (Pench)',
    appSubtitle: 'पेंच वनस्पती अभ्यास कोश — गवत, वनवृक्ष, वनौषधी व शेंगवर्गीय झाडे',
    compiledBy: 'Compiled by Govind Mendhe · govind.mendhe@gmail.com',
    contact: 'govind.mendhe@gmail.com',
    online: 'ऑनलाईन',
    offline: 'ऑफलाईन',
    downloadBtn: 'संपूर्ण माहिती ऑफलाईन सेव्ह करा',
    downloadDesc: 'सर्व झाडे-गवतांची माहिती, फोटो व ओळख की इंटरनेटशिवाय पाहण्यासाठी जतन करा',
    seedLabel: 'बिया कशा दिसतात',
    scientificName: 'शास्त्रीय नाव',
    family: 'वनस्पती कुळ',
    forageQuality: 'जनावरांना चारा',
    season: 'फुले व फळे येण्याचा काळ',
    leafTexture: 'पानाला हात लावल्यावर कसे वाटते',
    search: 'झाड किंवा गवत शोधा (उदा. मारवेल, साग, पळस)...',
    filter: 'गट निवडा',
    allSpecies: 'सर्व झाडे व गवते',
    sopTitle: 'बिया गोळा करण्याची सोपी पद्धत',
    meadowSopTitle: 'कुरण जपण्याची माहिती',
    toughIdTitle: 'सोपी वनस्पती ओळख की',
    partsTitle: 'गवताचे भाग सोप्या भाषेत',
    languageLabel: 'भाषा',
    marathi: 'मराठी',
    english: 'English',
    noResults: 'तुम्ही शोधलेली वनस्पती सापडली नाही',
    noResultsHint: 'दुसरे नाव टाकून पहा किंवा निवडलेला गट बदला.',
    loading: 'माहिती उघडत आहे...',
    allFilter: 'सर्व',
    excellentFilter: 'उत्तम चारा',
    moderateFilter: 'मध्यम चारा',
    lowFilter: 'कमी / खाण्यायोग्य नाही',
    seasonFilter: 'हंगाम',
    backToList: 'यादीवर परत जा',
    shareViaWhatsApp: 'ही माहिती शेअर करा',
    copied: 'कॉपी झाले',
    markComplete: 'पूर्ण झाले',
    step: 'पायरी',
    zoomFull: 'मोठा फोटो पहा',
    offlinePackageReady: 'ऑफलाईन माहिती तयार आहे',
    diagnosticFeatures: 'ओळखण्याच्या मुख्य खुणा',
    growthHabit: 'झाडाची वाढ व उंची',
    habitat: 'कुठे उगवते (जागा व माती)',
    distribution: 'पेंच व महाराष्ट्रात कुठे सापडते',
    nutritiveValue: 'जनावरांना व वन्यजीवांना उपयोग',
    ecologicalRole: 'जंगलासाठी व प्राण्यांसाठी महत्त्व',
    close: 'बंद करा'
  },
  hi: {
    appTitle: 'Flora and Grassland (Pench)',
    appSubtitle: 'पेंच वनस्पति अध्ययन कोश — घास, वन वृक्ष, औषधीय पौधे व दलहनी वनस्पतियाँ',
    compiledBy: 'Compiled by Govind Mendhe · govind.mendhe@gmail.com',
    contact: 'govind.mendhe@gmail.com',
    online: 'ऑनलाइन',
    offline: 'ऑफ़लाइन',
    downloadBtn: 'पूरी जानकारी ऑफ़लाइन सेव करें',
    downloadDesc: 'सभी पेड़ों और घास की जानकारी, चित्र व पहचान कुंजी बिना इंटरनेट देखने के लिए सुरक्षित करें',
    seedLabel: 'बीज कैसे दिखते हैं',
    scientificName: 'वैज्ञानिक नाम',
    family: 'वनस्पति कुल',
    forageQuality: 'मवेशियों के लिए चारा',
    season: 'फूल व फल आने का समय',
    leafTexture: 'पत्ती छूने में कैसी लगती है',
    search: 'पेड़ या घास खोजें (जैसे मारवेल, सागौन, पलाश)...',
    filter: 'समूह चुनें',
    allSpecies: 'सभी पेड़ और घास',
    sopTitle: 'बीज संग्रह की सरल विधि',
    meadowSopTitle: 'चरागाह संरक्षण जानकारी',
    toughIdTitle: 'सरल वनस्पति पहचान कुंजी',
    partsTitle: 'घास के अंग सरल भाषा में',
    languageLabel: 'भाषा',
    marathi: 'मराठी',
    english: 'English',
    noResults: 'आपकी खोजी गई वनस्पति नहीं मिली',
    noResultsHint: 'दूसरा नाम लिखकर देखें या चुना हुआ समूह बदलें।',
    loading: 'जानकारी खुल रही है...',
    allFilter: 'सभी',
    excellentFilter: 'उत्तम चारा',
    moderateFilter: 'मध्यम चारा',
    lowFilter: 'कम / खाने योग्य नहीं',
    seasonFilter: 'मौसम',
    backToList: 'सूची पर वापस जाएँ',
    shareViaWhatsApp: 'यह जानकारी साझा करें',
    copied: 'कॉपी हो गया',
    markComplete: 'पूर्ण हुआ',
    step: 'चरण',
    zoomFull: 'बड़ा चित्र देखें',
    offlinePackageReady: 'ऑफ़लाइन जानकारी तैयार है',
    diagnosticFeatures: 'पहचान के मुख्य लक्षण',
    growthHabit: 'पौधे की बढ़वार व ऊँचाई',
    habitat: 'कहाँ उगता है (स्थान व मिट्टी)',
    distribution: 'पेंच व महाराष्ट्र में कहाँ मिलता है',
    nutritiveValue: 'मवेशियों व वन्यजीवों के लिए उपयोग',
    ecologicalRole: 'जंगल व वन्यजीवों के लिए महत्व',
    close: 'बंद करें'
  },
  en: {
    appTitle: 'Flora and Grassland (Pench)',
    appSubtitle: 'Pench Flora Study Guide — Native Grasses, Forest Trees, Medicinal Plants & Legumes',
    compiledBy: 'Compiled by Govind Mendhe · govind.mendhe@gmail.com',
    contact: 'govind.mendhe@gmail.com',
    online: 'Online',
    offline: 'Offline',
    downloadBtn: 'Save Full Guide for Offline Use',
    downloadDesc: 'Store all species notes, photos & field keys so they work without internet',
    seedLabel: 'What the Seeds Look Like',
    scientificName: 'Scientific Name',
    family: 'Plant Family',
    forageQuality: 'Grazing Quality',
    season: 'Flowering & Fruiting Season',
    leafTexture: 'How the Leaf Feels',
    search: 'Search plants (e.g., Marvel, Teak, Palash)...',
    filter: 'Filter',
    allSpecies: 'All Plants',
    sopTitle: 'Seed Collection Guide',
    meadowSopTitle: 'Grassland Care Guide',
    toughIdTitle: 'Simple Plant ID Key',
    partsTitle: 'Parts of a Grass Plant',
    languageLabel: 'Language',
    marathi: 'मराठी',
    english: 'English',
    noResults: 'No matching plants found',
    noResultsHint: 'Try another local or scientific name, or clear filters.',
    loading: 'Loading...',
    allFilter: 'All',
    excellentFilter: 'Great Fodder',
    moderateFilter: 'Fair Fodder',
    lowFilter: 'Low / Not Eaten',
    seasonFilter: 'Season',
    backToList: 'Back to List',
    shareViaWhatsApp: 'Share Field Note',
    copied: 'Copied to clipboard',
    markComplete: 'Mark Complete',
    step: 'Step',
    zoomFull: 'View Full Photo',
    offlinePackageReady: 'Offline Guide Ready',
    diagnosticFeatures: 'Key Signs to Identify',
    growthHabit: 'Growth & Height',
    habitat: 'Where It Grows (Soil & Spot)',
    distribution: 'Where Found in Pench & Maharashtra',
    nutritiveValue: 'Fodder & Wildlife Use',
    ecologicalRole: 'Importance for Forest & Wildlife',
    close: 'Close'
  }
};

export function tr(key: keyof typeof I18N_STRINGS.mr, lang: Language): string {
  const chosenLang = lang === 'en' ? 'en' : lang === 'hi' ? 'hi' : 'mr';
  return I18N_STRINGS[chosenLang][key] || I18N_STRINGS.mr[key] || String(key);
}

// Forage color coding matching user spec
export function getForageAccentColor(palatability: Palatability): string {
  switch (palatability) {
    case 'High':
      return '#66BB6A'; // Leaf green
    case 'Medium':
      return '#FFB300'; // Mustard / amber
    case 'Low':
    case 'Non-palatable':
    case 'Toxic':
    default:
      return '#8D6E63'; // Dusty brown
  }
}

export function getForageBadgeClass(palatability: Palatability): string {
  switch (palatability) {
    case 'High':
      return 'bg-emerald-100 text-emerald-900 border border-emerald-300';
    case 'Medium':
      return 'bg-amber-100 text-amber-900 border border-amber-300';
    case 'Low':
    case 'Non-palatable':
    case 'Toxic':
    default:
      return 'bg-stone-200 text-stone-800 border border-stone-300';
  }
}
