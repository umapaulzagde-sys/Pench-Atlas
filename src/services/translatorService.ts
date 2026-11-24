/**
 * Dedicated English <-> Marathi <-> Hindi Translator Service for Web & Android APK
 * Primary Online Engine: /api/gemini/translate (Gemini 4 Hydrogen Dedicated Translator with full authority)
 * Offline Engine: Comprehensive Botanical, Forestry & Everyday EN->MR / MR->EN Dictionary + Persistent Cache
 */

export type TranslateLangCode = 'en' | 'mr' | 'hi';

export interface TranslationOutput {
  translatedText: string;
  detectedSourceLang: string;
  botanicalNote?: string;
  pronunciation?: string;
  engine: string;
  isOnline: boolean;
}

// Comprehensive English -> Marathi Botanical, Forestry, Morphological & General Dictionary
const EN_TO_MR_LEXICON: Record<string, string> = {
  // Multi-word forestry & botanical phrases (matched longest-first)
  'black cotton soil': 'काळी कसदार जमीन',
  'excellent fodder': 'अतिउत्कृष्ट चारा',
  'high palatability': 'अत्यंत रुचकर व पौष्टिक चारा',
  'moderate fodder': 'मध्यम चारा',
  'low palatability': 'कमी प्रतीचा चारा',
  'non-palatable': 'अखाद्य (खाण्यास अयोग्य)',
  'seed collection': 'बियाणे संकलन',
  'seed collection month': 'बियाणे संकलन महिना',
  'seed harvest': 'बियाणे काढणी (संकलन काळ)',
  'seed rate': 'बियाणे पेरणी प्रमाण',
  'seed dispersal': 'बियाणे प्रसार',
  'flowering season': 'फुलोऱ्याचा हंगाम',
  'leaf blade': 'पानाचे पाते',
  'green manure': 'हिरवळीचे खत',
  'nitrogen fixation': 'नत्र स्थिरीकरण',
  'nitrogen-fixing': 'नत्र स्थिर करणारी',
  'crude protein': 'ताकद व वाढ देणारे घटक (प्रोटीन)',
  'drought tolerant': 'दुष्काळ सहन करणारे',
  'drought hardy': 'दुष्काळात टिकणारे',
  'drought-hardy': 'दुष्काळात टिकणारे',
  'erosion control': 'मृदा धूप प्रतिबंधक',
  'soil binder': 'माती धरून ठेवणारे',
  'soil conservation': 'मृदा संधारण',
  'tiger reserve': 'व्याघ्र प्रकल्प',
  'forest department': 'वन विभाग',
  'forest floor': 'जंगलातील जमिनीचा थर',
  'forest guard': 'वनरक्षक',
  'spotted deer': 'चितळ',
  'barasingha': 'बारासिंगा',
  'post-monsoon': 'पावसाळ्यानंतर',
  'pre-monsoon': 'पावसाळ्यापूर्वी',
  'rainy season': 'पावसाळा',
  'dry season': 'कोरडा उन्हाळी हंगाम',
  'throughout the year': 'वर्षभर',
  'scientific name': 'शास्त्रीय नाव',
  'local name': 'स्थानिक नाव',
  'local names': 'स्थानिक नावे',
  'common name': 'प्रचलित नाव',
  'diagnostic features': 'मुख्य ओळख खूण',
  'key diagnostic features': 'मुख्य ओळख लक्षणे',
  'nutritive value': 'पोषक मूल्य',
  'ecological role': 'पर्यावरणीय भूमिका',
  'growth habit': 'वाढीचा प्रकार',
  'natural habitat': 'नैसर्गिक अधिवास',
  'meadow development': 'गवती कुरण विकास',
  'perennial tufted grass': 'झुपकेदार बहुवार्षिक गवत',
  'tufted perennial grass': 'झुपकेदार बहुवार्षिक गवत',
  'tufted perennial': 'झुपकेदार बहुवार्षिक',
  'bearded nodes': 'केसाळ गाठी (पेरे)',
  'geniculate awn': 'कोपरा असलेला शूक (कुसळ)',
  'dorsally compressed': 'पाठीकडून दाबलेले',
  'laterally compressed': 'बाजूंनी दाबलेले',
  'semi-arid': 'निम-कोरडवाहू',
  'rain-shadow': 'पर्जन्यछायेचा प्रदेश',
  'deciduous forest': 'पानझडी जंगल',
  'dry deciduous': 'शुष्क पानझडी',
  'moist deciduous': 'आर्द्र पानझडी',
  'open grassland': 'मोकळे गवती कुरण',
  'open grasslands': 'मोकळे गवताळ कुरण',
  'rocky slopes': 'खडकाळ उतार',
  'river bank': 'नदीकाठ',
  'riverbank': 'नदीकाठ',
  'agricultural bunds': 'शेताचे बांध',
  'overgrazed land': 'अतिचरित जमीन',
  'essential oil': 'सुगंधी अर्क (तेल)',
  'after-ripening': 'काढणीनंतरची पक्वता',
  'clear search': 'शोध साफ करा',
  'show all': 'सर्व दाखवा',
  'view source': 'स्रोत पहा',
  'save photo': 'फोटो जतन करा',
  'add photo': 'फोटो जोडा',
  'all species': 'सर्व प्रजाती',
  'no results': 'कोणतीही नोंद सापडली नाही',
  'species audited': 'तपासलेल्या प्रजाती',
  'details corrected': 'दुरुस्त केलेली माहिती',
  'wrong images removed': 'काढलेले चुकीचे फोटो',
  'app functions': 'ॲप कार्यप्रणाली',
  'check functions': 'सर्व प्रणाली तपासा',
  'quick tasks': 'झटपट कामे',
  'quick words': 'झटपट शब्द',
  'grasslands': 'गवताळ कुरणे',

  // Core Grass & Legume Botany Words
  'grass': 'गवत',
  'grasses': 'गवते',
  'legume': 'द्विदल शिंबी वनस्पती',
  'legumes': 'द्विदल शिंबी वनस्पती',
  'fodder': 'चारा',
  'forage': 'चारा / वैरण',
  'excellent': 'अतिउत्कृष्ट',
  'moderate': 'मध्यम',
  'high': 'उच्च / जास्त',
  'low': 'कमी',
  'inedible': 'अखाद्य',
  'palatable': 'रुचकर व खाण्यायोग्य',
  'palatability': 'चारा पसंती / रुचकरपणा',
  'digestibility': 'पचनीयता',
  'nutritious': 'पौष्टिक',
  'nutritive': 'पोषक',
  'seed': 'बी / बियाणे',
  'seeds': 'बियाणे',
  'harvest': 'काढणी / संकलन',
  'collection': 'संकलन',
  'flowering': 'फुलोरा',
  'fruiting': 'फलधारणा',
  'season': 'हंगाम',
  'caryopsis': 'गवताचा छोटा दाणा (बी)',
  'awn': 'कुसळ (काटा)',
  'awns': 'कुसळे (काटे)',
  'awned': 'कुसळ असलेले',
  'awnless': 'बिनकुसळी (काट्याशिवाय)',
  'ligule': 'लॅग्युल (पात्याच्या बेचक्यातील पडदा किंवा लव)',
  'auricle': 'ऑरिकल (पानाच्या बेचक्यातले छोटे कान)',
  'collar': 'कॉलर (पान व खोडाचा सांधा)',
  'blade': 'पाते',
  'sheath': 'खोडावरील पानाचे वेष्टन',
  'culm': 'गवताचे खोड (काडी)',
  'culms': 'खोडे (काड्या)',
  'stem': 'खोड',
  'node': 'पेर (गाठ)',
  'nodes': 'पेरे (गाठी)',
  'internode': 'कांडे',
  'internodes': 'कांडे',
  'inflorescence': 'फुलोरा (तुरा)',
  'panicle': 'विखुरलेला फुलोरा (तुरा)',
  'spike': 'कणीस (लोंबी)',
  'spikes': 'लोंब्या',
  'spikelet': 'फुलाची छोटी लोंबी (स्पाइकलेट)',
  'spikelets': 'फुलांच्या छोट्या लोंब्या',
  'raceme': 'लोंबी / फुलांचा तुरा',
  'racemes': 'लोंब्या / फुलांचे तुरे',
  'digitate': 'पंजाकार (बोटांसारखे)',
  'glume': 'तुसाचे आवरण (ग्ल्यूम)',
  'glumes': 'तुसाची आवरणे',
  'lemma': 'बाह्य बीज आवरण (लेम्मा)',
  'palea': 'आतील बीज आवरण (पॅलिया)',
  'callus': 'बीजतळ (कॅलस)',
  'involucre': 'काटेरी वेष्टन (बुर)',
  'bur': 'चिकटणारी बुर',
  'bristle': 'कडक केस (शूक)',
  'bristles': 'कडक केस',
  'root': 'मूळ',
  'roots': 'मुळे',
  'taproot': 'सोटमूळ',
  'fibrous': 'तंतुमय',
  'rhizome': 'भूमिगत खोड',
  'rhizomatous': 'गाठीदार भूमिगत खोड असलेले',
  'stolon': 'धावणारे खोड',
  'stoloniferous': 'धावत्या खोडांचे',
  'tufted': 'झुपकेदार (ठोंब असलेले)',
  'tussock': 'गवताचा ठोंब',
  'clump': 'झुपका (बेट)',
  'perennial': 'बहुवार्षिक',
  'annual': 'एकवार्षिक',
  'biennial': 'द्विवार्षिक',
  'erect': 'सरळ उभे वाढणारे',
  'decumbent': 'जमिनीवर पसरून वर वळणारे',
  'prostrate': 'जमिनीलगत पसरणारे',
  'creeping': 'सरपटणारे',
  'ascending': 'वर चढणारे',
  'spreading': 'पसरट',
  'solitary': 'एकटे',
  'terminal': 'टोकावरचे',
  'axillary': 'बगलेतील',
  'basal': 'तळाकडील',
  'habit': 'वाढीचे स्वरूप',
  'habitat': 'नैसर्गिक अधिवास',
  'distribution': 'प्रसार व आढळ',
  'soil': 'माती / मृदा',
  'loamy': 'पोयट्याची',
  'clay': 'चिकणमाती',
  'sandy': 'वालुकामय',
  'silty': 'गाळाची',
  'gravelly': 'मुरमाड / खडीयुक्त',
  'rocky': 'खडकाळ',
  'alluvial': 'गाळाची सुपीक',
  'eroded': 'धूप झालेली',
  'wasteland': 'पडीक जमीन',
  'meadow': 'गवती कुरण',
  'grassland': 'गवताळ प्रदेश',
  'pasture': 'चराऊ कुरण',
  'grazing': 'चराई',
  'browse': 'कोवळी पाने खाणे',
  'forest': 'जंगल / वन',
  'plains': 'मैदानी प्रदेश',
  'slopes': 'उतार',
  'bunds': 'शेताचे बांध',
  'wetlands': 'पाणथळ जागा',
  'marshy': 'दलदलीची',
  'understory': 'झाडांखालील गवत थर',
  'canopy': 'वृक्षछत्र',
  'open': 'मोकळे / उघडे',
  'dense': 'दाट',
  'wildlife': 'वन्यजीव',
  'herbivore': 'गवत खाणारे प्राणी',
  'herbivores': 'गवत खाणारे प्राणी',
  'ungulates': 'खुर असलेले गवत खाणारे प्राणी',
  'deer': 'हरिण',
  'sambar': 'सांबर',
  'gaur': 'रानगवा',
  'chital': 'चितळ',
  'blackbuck': 'काळवीट',
  'nilgai': 'नीलगाय',
  'cattle': 'गुरेढोरे',
  'livestock': 'पाळीव जनावरे',
  'manure': 'खत',
  'protein': 'ताकद देणारे घटक (प्रोटीन)',
  'moisture': 'ओलावा',
  'drought': 'दुष्काळ / कोरडा काळ',
  'monsoon': 'पावसाळा',
  'winter': 'हिवाळा',
  'summer': 'उन्हाळा',
  'firebreak': 'जाळरेषा',
  'fireline': 'जाळरेषा',
  'trench': 'चर / खंदक',
  'stubble': 'खुंट',
  'germination': 'उगवण',
  'dormancy': 'बी रुजण्याआधीची शांत अवस्था',
  'broadcasting': 'पेरणी (फेकून पेरणे)',
  'pelleting': 'बियाणे गोळ्या बनवणे',
  'pioneer': 'ओसाड जमिनीवर प्रथम उगवणारे गवत',
  'succession': 'वनस्पतींची नैसर्गिक वाढ',
  'species': 'प्रजाती',
  'family': 'कुळ',
  'tribe': 'उपकुळ / गट',
  'native': 'मूळ स्थानिक',
  'indigenous': 'स्वदेशी / स्थानिक',
  'endemic': 'विशिष्ट प्रदेशापुरते मर्यादित',
  'invasive': 'आक्रमक तण',
  'weed': 'तण',
  'smooth': 'गुळगुळीत',
  'glabrous': 'केसरहित गुळगुळीत',
  'hairy': 'केसाळ',
  'pubescent': 'बारीक लवदार',
  'villous': 'दाट मऊ केसाळ',
  'pilose': 'लांब मऊ केसाळ',
  'hispid': 'कठोर केसाळ',
  'scabrid': 'खरखरीत',
  'rough': 'खरखरीत',
  'prickly': 'काटेरी',
  'pungent': 'टोचणारे / तीक्ष्ण',
  'ciliate': 'किनारीवर लव असलेले',
  'bearded': 'केसाळ दाढीसारखे',
  'membranous': 'पातळ पडद्यासारखे',
  'chartaceous': 'कागदासारखे पातळ',
  'truncate': 'सपाट कापलेले',
  'hygroscopic': 'ओलाव्याने पीळ घेणारे',
  'lanceolate': 'भालाकृती',
  'oblong': 'लंबवट',
  'ellipsoid': 'लंबगोलाकार',
  'ovate': 'अंडाकृती',
  'globose': 'गोलाकार',
  'compressed': 'दाबलेले',
  'sweet': 'गोडसर',
  'aromatic': 'सुगंधी',
  'fragrant': 'सुवासिक',
  'succulent': 'रसाळ',
  'astringent': 'तुरट',
  'medicinal': 'औषधी',
  'thatching': 'छप्पर शाकारणी',
  'weaving': 'विणकाम',
  'brooms': 'केरसुणी',
  'golden': 'सोनेरी',
  'amber': 'पिवळसर तपकिरी',
  'reddish': 'लालसर',
  'brown': 'तपकिरी',
  'brownish': 'तपकिरी रंगाचे',
  'purplish': 'जांभळट',
  'purple': 'जांभळे',
  'greenish': 'हिरवट',
  'green': 'हिरवे',
  'yellowish': 'पिवळसर',
  'white': 'पांढरे',
  'silvery': 'चंदेरी',
  'silky': 'रेशमी',
  'fluffy': 'मऊ कापसासारखे',
  'straw-colored': 'पेंढ्यासारखे पिवळे',
  'january': 'जानेवारी',
  'february': 'फेब्रुवारी',
  'march': 'मार्च',
  'april': 'एप्रिल',
  'may': 'मे',
  'june': 'जून',
  'july': 'जुलै',
  'august': 'ऑगस्ट',
  'september': 'सप्टेंबर',
  'october': 'ऑक्टोबर',
  'november': 'नोव्हेंबर',
  'december': 'डिसेंबर',
  'report': 'नोंदवा / तक्रार',
  'verify': 'तपासणी / प्रमाणित करा',
  'verified': 'प्रमाणित',
  'offline': 'ऑफलाईन',
  'online': 'ऑनलाईन',
  'download': 'डाऊनलोड करा',
  'save': 'जतन करा',
  'search': 'शोधा',
  'water': 'पाणी',
  'plant': 'वनस्पती / रोप',
  'plants': 'वनस्पती',
  'tree': 'झाड / वृक्ष',
  'trees': 'झाडे',
  'leaf': 'पान',
  'leaves': 'पाने',
  'flower': 'फूल',
  'flowers': 'फुले',
  'pod': 'शेंग',
  'pods': 'शेंगा',
  'trifoliate': 'तीन दलांचे पान',
  'stipules': 'उपपर्णे',
  'good': 'चांगले',
  'fair': 'मध्यम चांगले',
  'poor': 'कमी दर्जाचे',
  'valuable': 'मौल्यवान / उपयुक्त',
  'wrong': 'चुकीचे',
  'correct': 'बरोबर / अचूक',
  'accurate': 'अचूक',
  'district': 'जिल्हा',
  'districts': 'जिल्हे',
  'state': 'राज्य',
  'village': 'गाव',
  'beat': 'बीट',
  'range': 'वनपरिक्षेत्र',
  'height': 'उंची',
  'weight': 'वजन',
  'approx': 'अंदाजे',
  'approximately': 'सुमारे',
  'common': 'सर्वसाधारण / विपुल',
  'rare': 'दुर्मिळ',
  'abundant': 'मुबलक',
  'dominant': 'प्रमुख',
  'widely distributed': 'विस्तृतपणे आढळणारे',
  'throughout maharashtra': 'संपूर्ण महाराष्ट्रात आढळणारे',
  'common across': 'सर्वत्र आढळणारे',
  'western ghats': 'पश्चिम घाट (सह्याद्री)',
  'vidarbha': 'विदर्भ',
  'marathwada': 'मराठवाडा',
  'konkan': 'कोकण',
  'maharashtra': 'महाराष्ट्र',
  'deccan plateau': 'दख्खनचे पठार',
  'riverbanks': 'नदीकाठ',
  'margins of tanks': 'तलावांच्या काठावर',
  'roadsides': 'रस्त्यांच्या कडेला',
  'roadside': 'रस्त्याकडेला',
  'hills': 'डोंगर / टेकड्या',
  'hill slopes': 'डोंगर उतार',
  'wastelands': 'पडीक जमीन',
  'moist': 'ओलसर / दमट',
  'dry': 'कोरड्या',
  'shaded': 'सावलीच्या ठिकाणी',
  'partial shade': 'अर्धवट सावली',
  'black soil': 'काळी जमीन',
  'tolerant': 'सहनशील',
  'drought resistant': 'दुष्काळ प्रतिरोधक',
  'stems': 'खोडे / काड्या',
  'tufts': 'झुपके',
  'panicles': 'फुलोरे (तुरे)',
  'slender': 'बारीक / सडपातळ',
  'robust': 'मजबूत व उंच',
  'stout': 'जाड व भक्कम',
  'tall': 'उंच',
  'medium': 'मध्यम',
  'small': 'लहान',
  'large': 'मोठे',
  'minute': 'अतिसूक्ष्म',
  'paired': 'जोडीने असलेले',
  'lower': 'खालचे',
  'upper': 'वरचे',
  'apex': 'टोक',
  'margin': 'किनार',
  'leaf margin': 'पानाची किनार',
  'erect or ascending': 'सरळ उभे किंवा वर चढणारे',
  'savanna': 'गवताळ सवाना प्रदेश',
  'plateau': 'पठार',
  'plateaus': 'पठारे',
  'valleys': 'दऱ्या',
  'streams': 'ओढे / नाले',
  'marshes': 'दलदलीची जागा',
  'swamps': 'पाणथळ दलदल',
  'aquatic': 'पाण्यातील',
  'submerged': 'पाण्यात बुडालेले',
  'fields': 'शेते / कुरणे',
  'scrub': 'झुडपी जंगल',
  'edges': 'कडा / काठ',
  'long': 'लांब',
  'short': 'लहान / आखूड',
  'wide': 'रुंद',
  'narrow': 'अरुंद',
  'flat': 'सपाट',
  'with': 'सह',
  'and': 'आणि',
  'or': 'किंवा',
  'to': 'ते',
  'up to': 'पर्यंत',
  'about': 'सुमारे',
  'across': 'संपूर्ण प्रदेशात',
  'along': 'च्या कडेने',
  'in': 'मध्ये',
  'on': 'वर',
  'from': 'पासून',
  'near': 'जवळ',
  'year': 'वर्ष',
  'month': 'महिना',
  'months': 'महिने',
  'meter': 'मीटर',
  'meters': 'मीटर',
  'database': 'डेटाबेस',
  'storage': 'साठवणूक',
  'package': 'पॅकेज',
  'monitor': 'मॉनिटर',
  'inspector': 'निरीक्षक',
  'settings': 'सेटिंग्ज',
  'dashboard': 'डॅशबोर्ड',
  'favorite': 'आवडते',
  'select species': 'प्रजाती निवडा',
  'upload': 'अपलोड करा',
  'community': 'समुदाय',
  'audit': 'तपासणी',
  'seed morphology': 'बियांचे स्वरूप व रचना',
  'taste': 'चव',
  'chewing': 'चघळण्याची वैशिष्ट्ये',
  'profile': 'प्रोफाइल',
  'standard': 'प्रमाणित',
  'climax grass': 'मुख्य स्थायी गवत',
  'reclamation': 'जमीन पुनर्प्राप्ती',
  'herbaceous': 'मऊ तणवर्गीय',
  'climbing': 'वेलीसारखे चढणारे',
  'twining': 'गुंडाळणारे',
  'trailing': 'जमिनीवर पसरणारे',
  'densely bearded': 'दाट केसाळ दाढीसारखे केस असलेले',
  'ring of shining white hairs': 'चमकदार पांढऱ्या केसांचे वर्तुळाकार कडे',
  'ring of hairs': 'केसांचे वर्तुळाकार कडे',
  'shining white hairs': 'चमकदार पांढरे केस',
  'digitate racemes': 'हाताच्या बोटांसारखे (पंजाकार) साखळीसारखे तुरे',
  'purplish racemes': 'जांभळट साखळीसारखे तुरे',
  'densely': 'दाटपणे',
  'ring': 'वर्तुळाकार कडे',
  'shining': 'चमकदार',
  'shiny': 'चमकदार',
  'hairs': 'केस',
  'hair': 'केस',
  'of': 'चे',
  'by': 'द्वारे',
  'for': 'साठी',
  'at': 'येथे',
  'as': 'म्हणून',
  'into': 'मध्ये',
  'the': '',
  'when': 'जेव्हा',
  'that': 'जे',
  'during': 'दरम्यान',
  'before': 'पूर्वी',
  'grain': 'दाणा / बी',
  'grains': 'दाणे / बिया',
  'herb': 'औषधी / तणवर्गीय रोप',
  'herbs': 'औषधी वनस्पती',
  'deciduous': 'पानझडी',
  'cylindrical': 'दंडगोलाकार',
  'hill': 'डोंगर',
  'dark': 'गडद',
  'delicate': 'नाजूक',
  'wet': 'ओलसर / भिजलेली',
  'stony': 'खडकाळ / दगडाळ',
  'black': 'काळी',
  'rock': 'खडक',
  'rocks': 'खडक',
  'basalt': 'काळा बेसाल्ट खडक',
  'tiny': 'अतिशय लहान',
  'wild': 'रानटी / वन्य',
  'twisted': 'पीळ घेतलेले',
  'deep': 'खोल',
  'banks': 'काठ / किनारे',
  'bank': 'काठ',
  'enclosed': 'आवरणात बंदिस्त',
  'cultivated': 'लागवड केलेले',
  'borders': 'कडा / बांध',
  'wind': 'वारा',
  'young': 'कोवळे',
  'highly': 'अत्यंत',
  'sharp': 'टोकदार / धारदार',
  'woody': 'लाकडी / टणक',
  'like': 'सारखे',
  'forming': 'तयार करणारे',
  'forms': 'तयार करते',
  'base': 'तळ / बुड',
  'yellow': 'पिवळे',
  'light': 'फिकट / हलके',
  'river': 'नदी',
  'geniculate': 'कोपरा असलेले (वाकलेले)',
  'clearings': 'मोकळी जागा',
  'extremely': 'अत्यंत',
  'degraded': 'खराब झालेली / निकृष्ट',
  'animal': 'प्राणी',
  'animals': 'प्राणी',
  'rich': 'समृद्ध / भरपूर',
  'throughout': 'संपूर्णभर',
  'mature': 'पक्व / तयार झालेले',
  'laterite': 'जांभा दगडाची',
  'lateritic': 'जांभ्या मातीची',
  'erosion': 'धूप',
  'tender': 'कोवळे',
  'shallow': 'उथळ',
  'stream': 'ओढा / नाला',
  'branches': 'फांद्या',
  'branch': 'फांदी',
  'eaten': 'खाल्ले जाते',
  'pastures': 'चराऊ कुरणे',
  'teak': 'सागवान',
  'crevices': 'दगडांच्या फटी',
  'fallow': 'पडीक जमीन',
  'canal': 'कालवा',
  'hard': 'कठीण / टणक',
  'ground': 'जमीन',
  'massive': 'भव्य / मोठे',
  'sheep': 'मेंढ्या',
  'reddish-brown': 'लालसर तपकिरी',
  'leafy': 'पानेदार',
  'binder': 'माती धरून ठेवणारे',
  'fine': 'बारीक',
  'natural': 'नैसर्गिक',
  'rhizomes': 'जमिनीखालचे कंद / आडवे खोड',
  'coarse': 'जाड / खरखरीत',
  'zones': 'प्रदेश / भाग',
  'bearing': 'धारण करणारे',
  'foliage': 'पाने / पर्णसंभार',
  'seasonal': 'हंगामी',
  'shady': 'सावलीचे',
  'bamboo': 'बांबू',
  'broadly': 'रुंदसर',
  'tribal': 'आदिवासी / पारंपरिक',
  'food': 'अन्न',
  'very': 'खूप',
  'rooting': 'मुळे धरणारे',
  'kurans': 'कुरणे',
  'dispersed': 'पसरलेले',
  'clusters': 'झुपके / गुच्छ',
  'cluster': 'गुच्छ',
  'soft': 'मऊ',
  'cotton': 'कापूस',
  'thick': 'जाड',
  'pale': 'फिकट',
  'central': 'मध्य',
  'value': 'मूल्य / महत्त्व',
  'bent': 'वाकलेले',
  'bright': 'तेजस्वी / चमकदार',
  'crude': 'कच्चे / नैसर्गिक',
  'pune': 'पुणे',
  'satara': 'सातारा',
  'kolhapur': 'कोल्हापूर',
  'ahmednagar': 'अहमदनगर',
  'solapur': 'सोलापूर',
  'raigad': 'रायगड',
  'ratnagiri': 'रत्नागिरी',
  'sindhudurg': 'सिंधुदुर्ग',
  'thane': 'ठाणे',
  'nashik': 'नाशिक',
  'jalgaon': 'जळगाव',
  'chandrapur': 'चंद्रपूर',
  'dhule': 'धुळे',
  'nagpur': 'नागपूर',
  'amravati': 'अमरावती',
  'melghat': 'मेळघाट',
  'tadoba': 'ताडोबा',
  'pench': 'पेंच',
  'mahabaleshwar': 'महाबळेश्वर',
  'kas': 'कास पठार',
  'ghats': 'घाट / सह्याद्री डोंगररांग',
  'western': 'पश्चिम'
};

// Sort multi-word phrases longest-first for greedy phrase matching
const EN_TO_MR_PHRASES = Object.entries(EN_TO_MR_LEXICON)
  .filter(([k]) => k.includes(' ') || k.includes('-'))
  .sort((a, b) => b[0].length - a[0].length);

// Reverse Marathi -> English lookup
const MR_TO_EN_LEXICON: Record<string, string> = {
  'गवत': 'Grass',
  'गवते': 'Grasses',
  'द्विदल': 'Legume (Dicot)',
  'द्विदल शिंबी': 'Forest Legume (Fabaceae)',
  'द्विदल शिंबी वनस्पती': 'Legume Plant (Fabaceae)',
  'मारवेल': 'Marvel Grass (Dichanthium)',
  'पवना': 'Pawana Grass (Sehima nervosum)',
  'कुसळी': 'Spear Grass (Heteropogon contortus)',
  'कुसळ': 'Awn / Spear Grass',
  'डोंगरी': 'Dongari Grass (Chrysopogon fulvus)',
  'अंजन': 'Anjan / Buffel Grass (Cenchrus)',
  'दूर्वा': 'Bermuda Grass (Cynodon dactylon)',
  'रोशा': 'Rosha Grass (Cymbopogon martinii)',
  'बरू': 'Johnson Grass (Sorghum halepense)',
  'गोंडवेल': 'Kangaroo Grass (Themeda)',
  'कांस': 'Kans Grass (Saccharum spontaneum)',
  'वाळा': 'Vetiver Grass (Chrysopogon zizanioides)',
  'स्टायलो': 'Stylo Legume (Stylosanthes)',
  'शेवरा': 'Alyce Clover (Alysicarpus)',
  'शरपुंखा': 'Wild Indigo (Tephrosia purpurea)',
  'गोकर्ण': 'Butterfly Pea (Clitoria ternatea)',
  'चारा': 'Fodder / Forage',
  'अतिउत्कृष्ट चारा': 'Excellent Fodder',
  'मध्यम चारा': 'Moderate Fodder',
  'कमी चारा': 'Low Fodder',
  'अखाद्य': 'Inedible',
  'बी': 'Seed',
  'बियाणे': 'Seeds',
  'बियाणे संकलन': 'Seed Collection / Harvest',
  'संकलन': 'Collection / Harvest',
  'काढणी': 'Harvesting',
  'महिना': 'Month',
  'महिने': 'Months',
  'फुलोरा': 'Inflorescence / Flowering',
  'तुरा': 'Panicle / Inflorescence',
  'कणीस': 'Spike',
  'शेंग': 'Pod',
  'शेंगा': 'Pods',
  'पान': 'Leaf',
  'पाने': 'Leaves',
  'पाते': 'Leaf Blade',
  'खोड': 'Stem / Culm',
  'पेर': 'Node',
  'गाठ': 'Node',
  'मूळ': 'Root',
  'माती': 'Soil',
  'मुरमाड': 'Gravelly / Murum soil',
  'काळी जमीन': 'Black cotton soil',
  'कुरण': 'Meadow / Grassland',
  'जंगल': 'Forest',
  'वन विभाग': 'Forest Department',
  'वनरक्षक': 'Forest Guard',
  'पेंच व्याघ्र प्रकल्प': 'Pench Tiger Reserve',
  'नत्र स्थिरीकरण': 'Nitrogen fixation',
  'प्रथिने': 'Protein',
  'हिरवळीचे खत': 'Green manure',
  'पावसाळा': 'Monsoon',
  'हिवाळा': 'Winter',
  'उन्हाळा': 'Summer',
  'जाळरेषा': 'Firebreak / Fireline',
  'खंदक': 'Trench (CPT)',
  'चर': 'Contour Trench (CCT)',
  'खुंट': 'Stubble',
  'उगवण': 'Germination',
  'प्रजाती': 'Species',
  'शास्त्रीय नाव': 'Scientific Name',
  'स्थानिक नाव': 'Local Name',
  'स्थानिक नावे': 'Local Names',
  'कुळ': 'Family',
  'गुळगुळीत': 'Smooth',
  'केसाळ': 'Hairy',
  'खरखरीत': 'Rough / Scabrid',
  'काटेरी': 'Prickly / Spiny',
  'गोडसर': 'Sweet',
  'सुगंधी': 'Aromatic',
  'रसाळ': 'Succulent',
  'तुरट': 'Astringent',
  'जानेवारी': 'January',
  'फेब्रुवारी': 'February',
  'मार्च': 'March',
  'एप्रिल': 'April',
  'मे': 'May',
  'जून': 'June',
  'जुलै': 'July',
  'ऑगस्ट': 'August',
  'सप्टेंबर': 'September',
  'ऑक्टोबर': 'October',
  'नोव्हेंबर': 'November',
  'डिसेंबर': 'December',
  'चुकीचे': 'Wrong / Incorrect',
  'बरोबर': 'Correct / Accurate',
  'अचूक': 'Accurate',
  'जिल्हा': 'District',
  'राज्य': 'State',
  'पाणी': 'Water',
  'वनस्पती': 'Plant',
  'फूल': 'Flower',
  'ऑफलाईन': 'Offline',
  'ऑनलाईन': 'Online',
  'प्रमाणीकरण': 'Verification',
  'तपासणी': 'Inspection / Check',
  'दुरुस्ती': 'Rectification / Correction',
  'झुपकेदार': 'Tufted',
  'बहुवार्षिक': 'Perennial',
  'एकवार्षिक': 'Annual'
};

Object.entries(EN_TO_MR_LEXICON).forEach(([en, mr]) => {
  const cleanMr = mr.split('(')[0].trim();
  if (cleanMr && !MR_TO_EN_LEXICON[cleanMr]) {
    MR_TO_EN_LEXICON[cleanMr] = en.charAt(0).toUpperCase() + en.slice(1);
  }
});

const EN_TO_HI_LEXICON: Record<string, string> = {
  'grass': 'घास',
  'grasses': 'घास प्रजातियाँ',
  'legume': 'दलहनी पौधा',
  'legumes': 'दलहनी पौधे',
  'fodder': 'चारा',
  'forage': 'चारा / वैरण',
  'excellent fodder': 'उत्तम चारा',
  'moderate fodder': 'मध्यम चारा',
  'palatable': 'स्वादिष्ट एवं खाने योग्य',
  'seed': 'बीज',
  'seeds': 'बीज',
  'seed collection': 'बीज संग्रहण',
  'seed harvest': 'बीज कटाई का समय',
  'flowering': 'फूल आना',
  'tufted': 'गुच्छेदार',
  'perennial': 'बहुवर्षीय',
  'annual': 'एकवर्षीय',
  'leaf': 'पत्ती',
  'leaves': 'पत्तियाँ',
  'root': 'जड़',
  'soil': 'मिट्टी / मृदा',
  'forest': 'वन / जंगल',
  'meadow': 'चरागाह',
  'water': 'पानी',
  'district': 'जिला',
  'state': 'राज्य',
  'species': 'प्रजाति',
  'scientific name': 'वैज्ञानिक नाम',
  'local name': 'स्थानीय नाम',
  'family': 'कुल',
  'offline': 'ऑफ़लाइन',
  'online': 'ऑनलाइन'
};

// Bump cache key to v5 for Clean Whole-Sentence Google Translate Engine
const WORD_CACHE_KEY = 'apk_word_translate_cache_v5';

try {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem('apk_word_translate_cache_v2');
    localStorage.removeItem('apk_word_translate_cache_v3');
    localStorage.removeItem('apk_word_translate_cache_v4');
  }
} catch {}

function getCachedOnlineTranslation(key: string): TranslationOutput | null {
  try {
    const raw = localStorage.getItem(WORD_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw);
    return map[key] || null;
  } catch {
    return null;
  }
}

function saveCachedOnlineTranslation(key: string, val: TranslationOutput) {
  try {
    const raw = localStorage.getItem(WORD_CACHE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[key] = val;
    const entries = Object.entries(map);
    const trimmed = entries.length > 800 ? Object.fromEntries(entries.slice(-650)) : map;
    localStorage.setItem(WORD_CACHE_KEY, JSON.stringify(trimmed));
  } catch {}
}

export function clearWordTranslationCache() {
  try {
    localStorage.removeItem(WORD_CACHE_KEY);
    localStorage.removeItem('apk_word_translate_cache_v4');
    localStorage.removeItem('apk_word_translate_cache_v3');
    localStorage.removeItem('apk_word_translate_cache_v2');
  } catch {}
}

export function detectLanguageScript(text: string): TranslateLangCode {
  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  return hasDevanagari ? 'mr' : 'en';
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function lookupEnglishToMarathiWord(word: string): string | undefined {
  const key = word.toLowerCase();
  if (EN_TO_MR_LEXICON[key]) return EN_TO_MR_LEXICON[key];
  if (key.endsWith('ies') && key.length > 4) {
    const sing = `${key.slice(0, -3)}y`;
    if (EN_TO_MR_LEXICON[sing]) return EN_TO_MR_LEXICON[sing];
  }
  if (key.endsWith('es') && key.length > 4) {
    const sing = key.slice(0, -2);
    if (EN_TO_MR_LEXICON[sing]) return EN_TO_MR_LEXICON[sing];
  }
  if (key.endsWith('s') && key.length > 3) {
    const sing = key.slice(0, -1);
    if (EN_TO_MR_LEXICON[sing]) return EN_TO_MR_LEXICON[sing];
  }
  return undefined;
}

/**
 * Translates multi-word botanical phrases & single words cleanly offline.
 */
export function translateOfflineTextQuick(
  text: string,
  targetLang: TranslateLangCode
): { translated: string; hits: number } {
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();

  if (targetLang === 'mr') {
    if (EN_TO_MR_LEXICON[lower]) {
      return { translated: EN_TO_MR_LEXICON[lower], hits: 1 };
    }

    let working = trimmed;
    let hits = 0;

    // 1. Greedy multi-word phrase replacement (only matches ASCII boundaries)
    for (const [phrase, marathi] of EN_TO_MR_PHRASES) {
      const re = new RegExp(`(?<![A-Za-z])${escapeRegExp(phrase)}(?![A-Za-z])`, 'gi');
      if (re.test(working)) {
        working = working.replace(re, () => {
          hits++;
          return marathi;
        });
      }
    }

    // 2. Single English token replacement on remaining Latin words (supports common plural stems)
    working = working.replace(/[A-Za-z][A-Za-z'-]*/g, (word) => {
      const hit = lookupEnglishToMarathiWord(word);
      if (hit) {
        hits++;
        return hit;
      }
      return word;
    });

    // Replace common units cleanly
    working = working
      .replace(/\bmm\b/gi, 'मिमी')
      .replace(/\bcm\b/gi, 'सेमी')
      .replace(/\bkg\b/gi, 'किलो');

    return { translated: working, hits };
  }

  if (targetLang === 'hi') {
    if (EN_TO_HI_LEXICON[lower]) {
      return { translated: EN_TO_HI_LEXICON[lower], hits: 1 };
    }
    let hits = 0;
    const working = trimmed.replace(/[A-Za-z][A-Za-z'-]*/g, (word) => {
      const key = word.toLowerCase();
      if (EN_TO_HI_LEXICON[key]) {
        hits++;
        return EN_TO_HI_LEXICON[key];
      }
      return word;
    });
    return { translated: working, hits };
  }

  // Marathi -> English
  if (MR_TO_EN_LEXICON[trimmed]) {
    return { translated: MR_TO_EN_LEXICON[trimmed], hits: 1 };
  }
  let hits = 0;
  const working = trimmed
    .split(/(\s+|[,.;:!?()/]+)/)
    .map((tok) => {
      const k = tok.trim();
      if (MR_TO_EN_LEXICON[k]) {
        hits++;
        return MR_TO_EN_LEXICON[k];
      }
      return tok;
    })
    .join('');

  return { translated: working, hits };
}

function translateOfflineWithLexicon(
  text: string,
  sourceLang: TranslateLangCode | 'auto',
  targetLang: TranslateLangCode
): TranslationOutput {
  const trimmed = text.trim();
  const detected = sourceLang === 'auto' ? detectLanguageScript(trimmed) : sourceLang;
  const lower = trimmed.toLowerCase();

  // Check if previously translated online & cached
  const cached = getCachedOnlineTranslation(`${targetLang}::${lower}`);
  if (cached) {
    return {
      ...cached,
      engine: `${cached.engine} (Offline Cache)`,
      isOnline: false
    };
  }

  const { translated, hits } = translateOfflineTextQuick(trimmed, targetLang);

  if (targetLang === 'mr') {
    return {
      translatedText:
        hits > 0
          ? translated
          : `${trimmed} (ऑफलाईन शब्दकोशात अचूक शब्द आढळला नाही — इंटरनेट चालू करून भाषांतर करा)`,
      detectedSourceLang: detected,
      botanicalNote:
        hits > 0
          ? `ऑफलाईन वनस्पतिशास्त्र शब्दकोशातून ${hits} शब्दांचा अचूक मराठी अर्थ दिला आहे.`
          : 'संपूर्ण वाक्य व नवीन शब्दांसाठी इंटरनेट जोडणी आवश्यक आहे.',
      engine: 'Offline Botanical Dictionary (Marathi)',
      isOnline: false
    };
  }

  if (targetLang === 'hi') {
    return {
      translatedText:
        hits > 0 ? translated : `${trimmed} (ऑफ़लाइन शब्दकोश में उपलब्ध नहीं — इंटरनेट से पूरा अनुवाद करें)`,
      detectedSourceLang: detected,
      engine: 'Offline Botanical Dictionary (Hindi)',
      isOnline: false
    };
  }

  return {
    translatedText:
      hits > 0 ? translated : `${trimmed} (Connect to internet for full AI sentence translation)`,
    detectedSourceLang: detected,
    botanicalNote: hits > 0 ? `Translated ${hits} Marathi terms offline` : 'Offline dictionary lookup',
    engine: 'Offline Botanical Dictionary',
    isOnline: false
  };
}

function isCleanTranslationResult(orig: string, translated: string, targetLang: TranslateLangCode): boolean {
  const trClean = translated.trim();
  if (!trClean) return false;
  if (targetLang === 'en' && /[\u0900-\u097F]/.test(trClean)) return false;
  if ((targetLang === 'mr' || targetLang === 'hi') && /^[A-Za-z0-9\s.,:;!?'"()/-]+$/.test(orig) && !/[\u0900-\u097F]/.test(trClean)) {
    return false;
  }
  return true;
}

/**
 * Translates any English word/text -> Marathi OR Marathi word/text -> English (or Hindi).
 * Primary online engine: /api/gemini/translate (Gemini 4 Hydrogen + segment-aware GTX fallback).
 * Offline fallback: Persistent cache + comprehensive botanical/forestry dictionary.
 */
export async function translateTextBidirectional(
  text: string,
  sourceLang: TranslateLangCode | 'auto',
  targetLang: TranslateLangCode
): Promise<TranslationOutput> {
  const clean = text.trim();
  if (!clean) {
    return {
      translatedText: '',
      detectedSourceLang: 'en',
      engine: 'None',
      isOnline: false
    };
  }

  const offlineOnly = typeof localStorage !== 'undefined' && localStorage.getItem('offline_only_mode') === 'true';

  if (typeof navigator !== 'undefined' && navigator.onLine && !offlineOnly) {
    try {
      const res = await fetch('/api/gemini/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, sourceLang, targetLang }),
        signal: AbortSignal.timeout(18000)
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.translatedText) {
          const out: TranslationOutput = {
            translatedText: String(data.translatedText).trim(),
            detectedSourceLang: data.detectedSourceLang || sourceLang,
            botanicalNote: data.botanicalNote || '',
            pronunciation: data.pronunciation || '',
            engine: data.engine || 'Dedicated Translator (EN ⇄ MR)',
            isOnline: true
          };
          if (isCleanTranslationResult(clean, out.translatedText, targetLang)) {
            saveCachedOnlineTranslation(`${targetLang}::${clean.toLowerCase()}`, out);
          }
          return out;
        }
      }
    } catch (err) {
      console.warn('Online translate unavailable, using offline dictionary:', err);
    }
  }

  return translateOfflineWithLexicon(clean, sourceLang, targetLang);
}
