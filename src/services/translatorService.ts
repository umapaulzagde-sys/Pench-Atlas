/**
 * Layer 3: Instant Offline Bidirectional Dictionary + Phrase Matcher & Online /api/translate Client
 * 1. Checks persistent localStorage sentence cache first (100% offline, zero latency).
 * 2. Falls back to longest-first greedy phrase matcher (EN_TO_MR_PHRASES / MR_TO_EN_PHRASES / EN_TO_HI_PHRASES)
 *    plus English plural stem stripping (-ies -> -y, -es, -s) for single-word lookups.
 * 3. When online, calls Layer 1 whole-sentence backend proxy (/api/translate).
 */

export type TranslateLangCode = 'en' | 'mr' | 'hi';

import { simplifyDevanagariBotanicalJargon } from '../utils/plainLanguageSimplifier';
import { isStandaloneApkMode } from '../config/offlineMediaConfig';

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
  'dry deciduous forest': 'शुष्क पानझडी जंगल',
  'moist deciduous forest': 'आर्द्र पानझडी जंगल',
  'pench tiger reserve': 'पेंच व्याघ्र प्रकल्प',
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
  'trifoliolate': 'तीन पानांचे एकत्र पान (बेलासारखे)',
  'trifoliate': 'तीन पानांचे एकत्र पान (बेलासारखे)',
  'bifoliolate': 'दोन जोड पानांचे पान (आपट्यासारखे)',
  'bipinnate': 'बाभळीसारखी बारीक दुहेरी पिसांसारखी पाने',
  'pinnate': 'कडुलिंबासारखी पिसांसारखी संयुक्त पाने',
  'palmate': 'हाताच्या पंज्यासारखी पसरलेली पाने',
  'lanceolate': 'भाल्याच्या टोकासारखे लांबट-निमुळते',
  'obovate': 'उलट्या अंड्याच्या आकाराचे',
  'ovate': 'अंड्याच्या आकाराचे',
  'elliptic': 'लंबगोल आकाराचे',
  'cordate': 'हृदयाच्या आकाराचे',
  'dehiscent': 'पिकल्यावर आपोआप फुटणारे',
  'indehiscent': 'पिकल्यावर न फुटणारे बंद',
  'drupe': 'आत एकच कोय असलेले रसाळ फळ',
  'samara': 'वाऱ्यावर उडणारे पंख असलेले बी',
  'calyx': 'फुलाखालची हिरवी पाकळी',
  'corolla': 'फुलाच्या रंगीत पाकळ्या',
  'awn': 'कुसळ (काटा)',
  'awns': 'कुसळे (काटे)',
  'awned': 'कुसळ असलेले',
  'awnless': 'बिनकुसळी (काट्याशिवाय)',
  'ligule': 'पानाच्या बेचक्यातील छोटा पडदा किंवा लव',
  'auricle': 'पानाच्या बुडाचे छोटे कान',
  'collar': 'पान व खोड जोडणारा पट्टा',
  'blade': 'पाते',
  'sheath': 'खोडावरील पानाचे वेष्टन',
  'culm': 'गवताची मुख्य काडी (खोड)',
  'culms': 'गवताच्या काड्या',
  'stem': 'खोड',
  'node': 'पेर (गाठ)',
  'nodes': 'पेरे (गाठी)',
  'internode': 'कांडे',
  'internodes': 'कांडे',
  'inflorescence': 'फुलोरा (तुरा)',
  'panicle': 'फांद्यांचा पसरलेला फुलोरा',
  'spike': 'कणीस (लोंबी)',
  'spikes': 'लोंब्या',
  'spikelet': 'गवताची छोटी लोंबी',
  'spikelets': 'गवताच्या छोट्या लोंब्या',
  'raceme': 'लोंबीसारखा फुलांचा तुरा',
  'racemes': 'लोंब्या / फुलांचे तुरे',
  'digitate': 'हाताच्या बोटांसारखे',
  'glume': 'बियाचे बाहेरील टरफल',
  'glumes': 'बियाची बाहेरील टरफले',
  'lemma': 'बियाचे आतील टरफल',
  'palea': 'बियावरील पातळ पापुद्रा',
  'callus': 'बियाचा टोकदार तळ',
  'involucre': 'बियाभोवतीचे काटेरी वेष्टन',
  'bur': 'चिकटणारा काटेरी गोंडा',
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
  'oblong': 'लांबट आकाराचे',
  'ellipsoid': 'अंडाकृती लांबट गोल',
  'globose': 'पूर्ण गोलाकार',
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
  'stipules': 'पानाच्या बुडाकडील छोटी पाने',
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
  'काळी कसदार जमीन': 'Black cotton soil',
  'शुष्क पानझडी जंगल': 'Dry deciduous forest',
  'आर्द्र पानझडी जंगल': 'Moist deciduous forest',
  'पानझडी जंगल': 'Deciduous forest',
  'कुरण': 'Meadow / Grassland',
  'गवताळ कुरण': 'Grassland / Meadow',
  'मोकळे गवती कुरण': 'Open grassland',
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

// Longest-first multi-word Marathi -> English phrase matcher
const MR_TO_EN_PHRASES = Object.entries(MR_TO_EN_LEXICON)
  .filter(([k]) => k.includes(' '))
  .sort((a, b) => b[0].length - a[0].length);

const EN_TO_HI_LEXICON: Record<string, string> = {
  // Multi-word forestry, grassland, botanical & medicinal phrases
  'dry deciduous forest': 'शुष्क पर्णपाती वन',
  'dry deciduous forests': 'शुष्क पर्णपाती वन',
  'moist deciduous forest': 'आर्द्र पर्णपाती वन',
  'moist deciduous forests': 'आर्द्र पर्णपाती वन',
  'black cotton soil': 'काली उपजाऊ मिट्टी',
  'pench tiger reserve': 'पेंच टाइगर रिज़र्व',
  'nagpur pench': 'नागपुर पेंच',
  'western ghats': 'पश्चिमी घाट',
  'central india': 'मध्य भारत',
  'eastern vidarbha': 'पूर्वी विदर्भ',
  'excellent fodder': 'उत्तम चारा',
  'high palatability': 'उत्तम स्वादिष्ट चारा',
  'moderate fodder': 'मध्यम चारा',
  'medium palatability': 'मध्यम चारा',
  'low palatability': 'कम खाने योग्य चारा',
  'non-palatable': 'खाने योग्य नहीं',
  'seed collection': 'बीज संग्रहण',
  'seed harvest': 'बीज कटाई का समय',
  'scientific name': 'वैज्ञानिक नाम',
  'local name': 'स्थानीय नाम',
  'local names': 'स्थानीय नाम',
  'spotted deer': 'चीतल',
  'indian bison': 'गौर',
  'barking deer': 'काकड़ हिरण',
  'sloth bear': 'भालू',
  'wild boar': 'जंगली सूअर',
  'soil erosion': 'मिट्टी का कटाव',
  'soil binder': 'मिट्टी को बाँधकर रखने वाला',
  'nitrogen fixation': 'मिट्टी में नाइट्रोजन बढ़ाना',
  'nitrogen fixer': 'मिट्टी में नाइट्रोजन बढ़ाने वाला पौधा',
  'crude protein': 'प्रोटीन',
  'open canopy': 'खुला जंगल',
  'open grassland': 'खुला घास का मैदान',
  'open grasslands': 'खुले घास के मैदान',
  'forest edges': 'जंगल के किनारे',
  'forest clearings': 'जंगल के खुले हिस्से',
  'river banks': 'नदी के किनारे',
  'stream banks': 'नालों के किनारे',
  'rocky slopes': 'पथरीली ढलान',
  'hill slopes': 'पहाड़ी ढलान',
  'reddish-brown': 'लाल-भूरा',
  'golden-brown': 'सुनहरा-भूरा',
  'yellowish-green': 'पीला-हरा',
  'bluish-green': 'नीला-हरा',
  'dark green': 'गहरा हरा',
  'light green': 'हल्का हरा',
  'dark brown': 'गहरा भूरा',
  'light brown': 'हल्का भूरा',
  'pale yellow': 'हल्का पीला',
  'bright yellow': 'चमकीला पीला',
  'golden yellow': 'सुनहरा पीला',
  'throughout the year': 'साल भर',
  'all year round': 'साल भर',
  'during monsoon': 'मानसून के दौरान',
  'after monsoon': 'मानसून के बाद',
  'post-monsoon': 'मानसून के बाद',
  'before flowering': 'फूल आने से पहले',
  'after flowering': 'फूल आने के बाद',
  'before maturity': 'पकने से पहले',
  'young stage': 'कोमल अवस्था',
  'tender stage': 'कोमल अवस्था',
  'mature stage': 'पकी अवस्था',
  'joint pain': 'जोड़ों का दर्द',
  'skin diseases': 'त्वचा रोग',
  'skin disease': 'त्वचा रोग',
  'blood pressure': 'रक्तचाप',
  'stomach ache': 'पेट दर्द',
  'anti-inflammatory': 'सूजन कम करने वाला',
  'anti-bacterial': 'जीवाणुरोधी',
  'antimicrobial': 'जीवाणुरोधी',
  'anti-diabetic': 'मधुमेह नियंत्रक',
  'anti-pyretic': 'बुखार कम करने वाला',
  'antioxidant': 'रोग प्रतिरोधक',
  'hepatoprotective': 'लिवर रक्षक',
  'whole plant': 'पूरा पौधा (पंचांग)',
  'root bark': 'जड़ की छाल',
  'stem bark': 'तने की छाल',
  'leaf blade': 'पत्ती का फलक',
  'leaf sheath': 'पत्ती का आवरण',
  'flower head': 'फूलों का गुच्छा',
  'seed head': 'बीजों की बाली',
  'tap root': 'मूसला जड़',
  'fibrous roots': 'रेशेदार जड़ें',
  'medicinal plant': 'औषधीय पौधा',
  'medicinal plants': 'औषधीय पौधे',
  'forest tree': 'वन वृक्ष',
  'forest trees': 'वन वृक्ष',
  'invasive weed': 'आक्रमक खरपतवार',
  'host tree': 'आश्रय वृक्ष',
  'host trees': 'आश्रय वृक्ष',
  'field test': 'मैदानी जाँच',
  'quick check': 'त्वरित पहचान',
  // Single-word botanical, wildlife, soil, season, region & UI lexicon
  'grass': 'घास',
  'grasses': 'घास प्रजातियाँ',
  'grassland': 'घास का मैदान',
  'grasslands': 'घास के मैदान',
  'meadow': 'चरागाह',
  'meadows': 'चरागाह',
  'pasture': 'चरागाह',
  'pastures': 'चरागाह',
  'kurans': 'चरागाह',
  'legume': 'दलहनी पौधा',
  'legumes': 'दलहनी पौधे',
  'tree': 'वृक्ष',
  'trees': 'वृक्ष',
  'shrub': 'झाड़ी',
  'shrubs': 'झाड़ियाँ',
  'herb': 'शाकीय पौधा',
  'herbs': 'शाकीय पौधे',
  'climber': 'बेल',
  'climbers': 'बेलें',
  'vine': 'बेल',
  'weed': 'खरपतवार',
  'weeds': 'खरपतवार',
  'invasive': 'आक्रमक',
  'parasite': 'परजीवी पौधा',
  'epiphyte': 'अधिपादप',
  'mushroom': 'मशरूम',
  'fungi': 'कवक',
  'fungus': 'कवक',
  'lichen': 'लाइकेन',
  'algae': 'शैवाल',
  'bamboo': 'बाँस',
  'teak': 'सागौन',
  'fodder': 'चारा',
  'forage': 'चारा',
  'grazing': 'चराई',
  'browse': 'कोमल चारा',
  'palatable': 'स्वादिष्ट एवं खाने योग्य',
  'palatability': 'चारे की गुणवत्ता',
  'nutritious': 'पौष्टिक',
  'nutritive': 'पोषक',
  'protein': 'प्रोटीन',
  'nitrogen': 'नाइट्रोजन',
  'fiber': 'रेशा',
  'fibre': 'रेशा',
  'seed': 'बीज',
  'seeds': 'बीज',
  'grain': 'दाना',
  'grains': 'दाने',
  'pod': 'फली',
  'pods': 'फलियाँ',
  'fruit': 'फल',
  'fruits': 'फल',
  'flower': 'फूल',
  'flowers': 'फूल',
  'flowering': 'फूल आना',
  'fruiting': 'फल लगना',
  'bloom': 'खिलना',
  'blooms': 'फूल',
  'inflorescence': 'फूलों की बाली',
  'panicle': 'फैला हुआ फूलों का गुच्छा',
  'raceme': 'फूलों की लंबी बाली',
  'spike': 'बाली',
  'spikelet': 'घास की छोटी बाली',
  'spikelets': 'घास की छोटी बालियाँ',
  'awn': 'नुकीला काँटा',
  'awns': 'नुकीले काँटे',
  'tufted': 'गुच्छेदार',
  'tussock': 'घना गुच्छा',
  'perennial': 'बहुवर्षीय',
  'annual': 'एकवर्षीय',
  'deciduous': 'पर्णपाती',
  'evergreen': 'सदाबहार',
  'erect': 'सीधा खड़ा',
  'prostrate': 'ज़मीन पर फैला हुआ',
  'creeping': 'रेंगने वाला',
  'woody': 'काष्ठीय',
  'tall': 'लंबा',
  'short': 'छोटा',
  'slender': 'पतला',
  'stout': 'मजबूत',
  'dense': 'घना',
  'open': 'खुला',
  'leaf': 'पत्ती',
  'leaves': 'पत्तियाँ',
  'leafy': 'पत्तेदार',
  'foliage': 'पत्तियाँ',
  'stem': 'तना',
  'stems': 'तने',
  'culm': 'घास का तना',
  'culms': 'घास के तने',
  'node': 'गाँठ',
  'nodes': 'गाँठें',
  'branch': 'टहनी',
  'branches': 'टहनियाँ',
  'trunk': 'तना',
  'bark': 'छाल',
  'crown': 'छत्र',
  'canopy': 'वितान',
  'root': 'जड़',
  'roots': 'जड़ें',
  'rhizome': 'ज़मीन के नीचे का तना',
  'rhizomes': 'ज़मीन के नीचे के तने',
  'stolon': 'ज़मीन पर रेंगने वाली डाली',
  'thorn': 'काँटा',
  'thorns': 'काँटे',
  'spiny': 'काँटेदार',
  'prickly': 'काँटेदार',
  'gum': 'गोंद',
  'resin': 'राल',
  'latex': 'दूधिया रस',
  'sap': 'रस',
  'smooth': 'चिकना',
  'soft': 'मुलायम',
  'silky': 'रेशमी',
  'velvety': 'मखमली',
  'hairy': 'रोएँदार',
  'rough': 'खुरदरा',
  'coarse': 'मोटा और खुरदरा',
  'hard': 'कठोर',
  'thick': 'मोटा',
  'thin': 'पतला',
  'broad': 'चौड़ा',
  'narrow': 'संकरा',
  'long': 'लंबा',
  'round': 'गोल',
  'rounded': 'गोल',
  'flat': 'चपटा',
  'sharp': 'तेज',
  'pointed': 'नुकीला',
  'bent': 'मुड़ा हुआ',
  'aromatic': 'सुगंधित',
  'fragrant': 'खुशबूदार',
  'sweet': 'मीठा',
  'bitter': 'कड़वा',
  'sour': 'खट्टा',
  'pungent': 'तीखा',
  'astringent': 'कसैला',
  'mild': 'हल्का',
  'tender': 'कोमल',
  'fresh': 'ताज़ा',
  'dry': 'सूखा',
  'moist': 'नम',
  'wet': 'गीला',
  'shady': 'छायादार',
  'sunny': 'धूप वाला',
  'green': 'हरा',
  'yellow': 'पीला',
  'white': 'सफेद',
  'red': 'लाल',
  'pink': 'गुलाबी',
  'purple': 'बैंगनी',
  'orange': 'नारंगी',
  'brown': 'भूरा',
  'black': 'काला',
  'grey': 'धूसर',
  'gray': 'धूसर',
  'pale': 'हल्का',
  'bright': 'चमकीला',
  'golden': 'सुनहरा',
  'silvery': 'चाँदी जैसा',
  'soil': 'मिट्टी',
  'soils': 'मिट्टी',
  'rocky': 'पथरीली',
  'sandy': 'रेतीली',
  'clay': 'चिकनी मिट्टी',
  'loamy': 'दोमट मिट्टी',
  'alluvial': 'जलोढ़ मिट्टी',
  'laterite': 'लैटेराइट मिट्टी',
  'gravelly': 'कंकरीली',
  'shallow': 'उथली',
  'deep': 'गहरी',
  'fertile': 'उपजाऊ',
  'wasteland': 'बंजर भूमि',
  'wastelands': 'बंजर भूमि',
  'fallow': 'परती ज़मीन',
  'roadside': 'सड़क किनारे',
  'roadsides': 'सड़क किनारे',
  'stream': 'नाला',
  'streams': 'नाले',
  'river': 'नदी',
  'hills': 'पहाड़ियाँ',
  'slopes': 'ढलान',
  'plains': 'मैदानी भाग',
  'plateau': 'पठार',
  'forest': 'जंगल',
  'forests': 'जंगल',
  'habitat': 'प्राकृतिक आवास',
  'distribution': 'विस्तार',
  'ecology': 'पारिस्थितिकी',
  'conservation': 'संरक्षण',
  'restoration': 'पुनर्स्थापना',
  'erosion': 'कटाव',
  'drought': 'सूखा',
  'fire': 'आग',
  'water': 'पानी',
  'ground': 'ज़मीन',
  'season': 'मौसम',
  'seasonal': 'मौसमी',
  'monsoon': 'मानसून',
  'winter': 'सर्दी',
  'summer': 'गर्मी',
  'january': 'जनवरी',
  'february': 'फरवरी',
  'march': 'मार्च',
  'april': 'अप्रैल',
  'may': 'मई',
  'june': 'जून',
  'july': 'जुलाई',
  'august': 'अगस्त',
  'september': 'सितंबर',
  'october': 'अक्टूबर',
  'november': 'नवंबर',
  'december': 'दिसंबर',
  'wildlife': 'वन्यजीव',
  'herbivores': 'शाकाहारी वन्यजीव',
  'deer': 'हिरण',
  'chital': 'चीतल',
  'sambar': 'सांभर',
  'gaur': 'गौर',
  'nilgai': 'नीलगाय',
  'blackbuck': 'काला हिरण',
  'tiger': 'बाघ',
  'leopard': 'तेंदुआ',
  'monkey': 'बंदर',
  'langur': 'लंगूर',
  'cattle': 'मवेशी',
  'livestock': 'पशुधन',
  'goat': 'बकरी',
  'goats': 'बकरियाँ',
  'sheep': 'भेड़',
  'bird': 'पक्षी',
  'birds': 'पक्षी',
  'peacock': 'मोर',
  'hornbill': 'धनेश पक्षी',
  'sunbird': 'शकरखोरा पक्षी',
  'parakeet': 'तोता',
  'insect': 'कीट',
  'insects': 'कीट',
  'butterfly': 'तितली',
  'butterflies': 'तितलियाँ',
  'bee': 'मधुमक्खी',
  'bees': 'मधुमक्खियाँ',
  'pollinators': 'परागण करने वाले कीट',
  'nectar': 'मकरंद',
  'honey': 'शहद',
  'medicinal': 'औषधीय',
  'ayurvedic': 'आयुर्वेदिक',
  'traditional': 'पारंपरिक',
  'tribal': 'जनजातीय',
  'decoction': 'काढ़ा',
  'powder': 'चूर्ण',
  'paste': 'लेप',
  'juice': 'रस',
  'extract': 'अर्क',
  'oil': 'तेल',
  'fever': 'बुखार',
  'cough': 'खांसी',
  'cold': 'जुकाम',
  'asthma': 'दमा',
  'diabetes': 'मधुमेह',
  'diarrhea': 'दस्त',
  'diarrhoea': 'दस्त',
  'dysentery': 'पेचिश',
  'jaundice': 'पीलिया',
  'indigestion': 'अपच',
  'constipation': 'कब्ज',
  'arthritis': 'गठिया',
  'wound': 'घाव',
  'wounds': 'घाव',
  'ulcer': 'घाव',
  'headache': 'सिरदर्द',
  'toxic': 'विषैला',
  'poisonous': 'विषैला',
  'edible': 'खाने योग्य',
  'timber': 'इमारती लकड़ी',
  'wood': 'लकड़ी',
  'fuel': 'ईंधन',
  'food': 'भोजन',
  'species': 'प्रजाति',
  'family': 'कुल',
  'district': 'जिला',
  'state': 'राज्य',
  'region': 'क्षेत्र',
  'maharashtra': 'महाराष्ट्र',
  'vidarbha': 'विदर्भ',
  'nagpur': 'नागपुर',
  'pench': 'पेंच',
  'satpura': 'सतपुड़ा',
  'tadoba': 'ताडोबा',
  'melghat': 'मेलघाट',
  'konkan': 'कोंकण',
  'marathwada': 'मराठवाड़ा',
  'deccan': 'दक्कन',
  'india': 'भारत',
  'high': 'उच्च',
  'medium': 'मध्यम',
  'moderate': 'मध्यम',
  'low': 'कम',
  'very': 'बहुत',
  'common': 'सामान्य',
  'rare': 'दुर्लभ',
  'native': 'देशज',
  'wild': 'जंगली',
  'natural': 'प्राकृतिक',
  'important': 'महत्वपूर्ण',
  'excellent': 'उत्तम',
  'good': 'अच्छा',
  'poor': 'कमज़ोर',
  'found': 'पाया जाता है',
  'grows': 'उगता है',
  'eaten': 'खाया जाता है',
  'used': 'उपयोग किया जाता है',
  'harvest': 'कटाई',
  'germination': 'अंकुरण',
  'height': 'ऊँचाई',
  'length': 'लंबाई',
  'width': 'चौड़ाई',
  'color': 'रंग',
  'colour': 'रंग',
  'shape': 'आकार',
  'taste': 'स्वाद',
  'smell': 'गंध',
  'offline': 'ऑफ़लाइन',
  'online': 'ऑनलाइन',
  'and': 'और',
  'or': 'या',
  'with': 'के साथ',
  'without': 'बिना',
  'in': 'में',
  'on': 'पर',
  'from': 'से',
  'for': 'के लिए',
  'to': 'से',
  'of': 'का',
  'near': 'के पास',
  'under': 'नीचे'
};

const EN_TO_HI_PHRASES = Object.entries(EN_TO_HI_LEXICON)
  .filter(([k]) => k.includes(' ') || k.includes('-'))
  .sort((a, b) => b[0].length - a[0].length);

/**
 * Pure Marathi -> Hindi Phrase & Word Converter (Zero Marathi-Hindi Mixing!)
 * Catches Marathi verbs, postpositions, botanical terms, and case endings whenever
 * a Marathi string is displayed or narrated in Hindi mode.
 */
const MR_TO_HI_PHRASES: Array<[string, string]> = ([
  ['पेंच व्याघ्र प्रकल्प', 'पेंच टाइगर रिज़र्व'],
  ['महाराष्ट्र वन विभाग', 'महाराष्ट्र वन विभाग'],
  ['गवत क्षेत्रीय नोंदवही', 'घास क्षेत्रीय पुस्तिका'],
  ['शुष्क पानझडी जंगलात', 'शुष्क पर्णपाती जंगल में'],
  ['शुष्क पानझडी जंगल', 'शुष्क पर्णपाती जंगल'],
  ['ओलसर पानझडी जंगलात', 'नम पर्णपाती जंगल में'],
  ['ओलसर पानझडी जंगल', 'नम पर्णपाती जंगल'],
  ['आर्द्र पानझडी जंगल', 'आर्द्र पर्णपाती जंगल'],
  ['कोरडे पानझडी जंगल', 'शुष्क पर्णपाती जंगल'],
  ['काळ्या कसदार जमिनीत', 'काली उपजाऊ मिट्टी में'],
  ['काळी कसदार जमीन', 'काली उपजाऊ मिट्टी'],
  ['काळी कसदार माती', 'काली उपजाऊ मिट्टी'],
  ['मुरमाड जमिनीत', 'कंकरीली मिट्टी में'],
  ['मुरमाड जमीन', 'कंकरीली मिट्टी'],
  ['खडकाळ डोंगर उतारावर', 'पथरीली पहाड़ी ढलान पर'],
  ['खडकाळ डोंगरकडा', 'पथरीली पहाड़ी कगार'],
  ['डोंगर उतारावर', 'पहाड़ी ढलान पर'],
  ['डोंगर उतार', 'पहाड़ी ढलान'],
  ['मोकळ्या गवताळ कुरणात', 'खुले घास के मैदान में'],
  ['गवताळ कुरणे', 'घास के मैदान'],
  ['गवताळ कुरण', 'घास का मैदान'],
  ['गवती कुरणे', 'घास के मैदान'],
  ['गवती कुरण', 'घास का मैदान'],
  ['नदीकाठच्या भागात', 'नदी किनारे के क्षेत्रों में'],
  ['जमिनीची धूप थांबवते', 'मिट्टी का कटाव रोकता है'],
  ['जमिनीची धूप', 'मिट्टी का कटाव'],
  ['जमिनीत नत्र वाढवते', 'मिट्टी में नाइट्रोजन बढ़ाता है'],
  ['नत्र स्थिरीकरण', 'नाइट्रोजन स्थिरीकरण'],
  ['हिरवळीचे खत', 'हरी खाद'],
  ['उत्तम चारा', 'उत्तम चारा'],
  ['अतिउत्कृष्ट चारा', 'अत्यंत उत्तम चारा'],
  ['मध्यम चारा', 'मध्यम चारा'],
  ['कमी चारा', 'कम चारा'],
  ['कोवळे असताना', 'कोमल अवस्था में'],
  ['कोवळ्या अवस्थेत', 'कोमल अवस्था में'],
  ['जून झाल्यावर', 'पक जाने के बाद'],
  ['पिकल्यावर', 'पकने पर'],
  ['बियाणे संकलन', 'बीज संग्रहण'],
  ['काढणीचा काळ', 'कटाई का समय'],
  ['शास्त्रीय नाव', 'वैज्ञानिक नाम'],
  ['स्थानिक नाव', 'स्थानीय नाम'],
  ['स्थानिक नावे', 'स्थानीय नाम'],
  ['वनस्पती कुळ', 'वनस्पति कुल'],
  ['फुले व फळे येण्याचा काळ', 'फूल व फल आने का समय'],
  ['ओळखण्याच्या मुख्य खुणा', 'पहचान के मुख्य लक्षण'],
  ['ओळखण्याची मुख्य खूण', 'पहचान का मुख्य लक्षण'],
  ['बिया कशा दिसतात', 'बीज कैसे दिखते हैं'],
  ['पानाला हात लावल्यावर', 'पत्ती को छूने पर'],
  ['चुरगळल्यावर', 'मसलने पर'],
  ['चुरडल्यावर', 'मसलने पर'],
  ['खाऊन पाहिल्यावर', 'चखने पर'],
  ['चावून पाहिल्यावर', 'चबाने पर'],
  ['पावसाळ्यात', 'मानसून में'],
  ['हिवाळ्यात', 'सर्दियों में'],
  ['उन्हाळ्यात', 'गर्मियों में'],
  ['संपूर्ण महाराष्ट्रात', 'पूरे महाराष्ट्र में'],
  ['संपूर्ण विदर्भात', 'पूरे विदर्भ में'],
  ['विदर्भ व पेंचमध्ये', 'विदर्भ और पेंच में'],
  ['पेंचमध्ये', 'पेंच में'],
  ['महाराष्ट्रात', 'महाराष्ट्र में'],
  ['विदर्भात', 'विदर्भ में'],
  ['जंगलात', 'जंगल में'],
  ['कुरणात', 'चरागाह में'],
  ['मातीत', 'मिट्टी में'],
  ['जमिनीत', 'मिट्टी में'],
  ['जमिनीवर', 'ज़मीन पर'],
  ['जमिनीखाली', 'ज़मीन के नीचे'],
  ['जमिनीखालील', 'ज़मीन के नीचे का'],
  ['रस्त्याकडेला', 'सड़क किनारे'],
  ['ओढ्याकाठी', 'नाले के किनारे'],
  ['नदीकाठी', 'नदी के किनारे'],
  ['नदीकाठ', 'नदी का किनारा'],
  ['सालीवर', 'छाल पर'],
  ['सालीपासून', 'छाल से'],
  ['पानांवर', 'पत्तियों पर'],
  ['पानांपासून', 'पत्तियों से'],
  ['पानांच्या', 'पत्तियों के'],
  ['पानांचे', 'पत्तियों का'],
  ['पानांची', 'पत्तियों की'],
  ['पानाचा', 'पत्ते का'],
  ['पानाची', 'पत्ते की'],
  ['पानाचे', 'पत्ते का'],
  ['पानाला', 'पत्ते को'],
  ['फुलांवर', 'फूलों पर'],
  ['फुलांपासून', 'फूलों से'],
  ['फुलांचे', 'फूलों के'],
  ['फुलांची', 'फूलों की'],
  ['फुलांचा', 'फूलों का'],
  ['फळांवर', 'फलों पर'],
  ['फळांपासून', 'फलों से'],
  ['फळांचे', 'फलों के'],
  ['फळांची', 'फलों की'],
  ['फळांचा', 'फलों का'],
  ['बियांपासून', 'बीजों से'],
  ['बियांचे', 'बीजों का'],
  ['बियांची', 'बीजों की'],
  ['बियांवर', 'बीजों पर'],
  ['बियांना', 'बीजों को'],
  ['खोडावर', 'तने पर'],
  ['खोडाचे', 'तने का'],
  ['खोडाची', 'तने की'],
  ['मुळांपासून', 'जड़ों से'],
  ['मुळांचे', 'जड़ों का'],
  ['मुळांची', 'जड़ों की'],
  ['झाडाचे', 'पेड़ का'],
  ['झाडाची', 'पेड़ की'],
  ['झाडाचा', 'पेड़ का'],
  ['झाडावर', 'पेड़ पर'],
  ['झाडापासून', 'पेड़ से'],
  ['वनस्पतीचे', 'पौधे का'],
  ['वनस्पतीची', 'पौधे की'],
  ['वनस्पतीचा', 'पौधे का'],
  ['वनस्पतीला', 'पौधे को'],
  ['प्रजातीचे', 'प्रजाति का'],
  ['प्रजातीची', 'प्रजाति की'],
  ['प्रजातीला', 'प्रजाति को'],
  ['प्राण्यांना', 'जानवरों को'],
  ['जनावरांना', 'मवेशियों को'],
  ['जनावरांसाठी', 'मवेशियों के लिए'],
  ['वन्यजीवांसाठी', 'वन्यजीवों के लिए'],
  ['वन्यप्राण्यांसाठी', 'वन्यजीवों के लिए'],
  ['पक्ष्यांसाठी', 'पक्षियों के लिए'],
  ['हरिणांसाठी', 'हिरणों के लिए'],
  ['माणसांसाठी', 'मनुष्यों के लिए'],
  ['उपयुक्त आहे', 'उपयोगी है'],
  ['उपयुक्त आहेत', 'उपयोगी हैं'],
  ['महत्त्वाचे आहे', 'महत्वपूर्ण है'],
  ['महत्त्वाची आहे', 'महत्वपूर्ण है'],
  ['आढळून येते', 'पाया जाता है'],
  ['आढळून येतात', 'पाए जाते हैं'],
  ['पाहायला मिळते', 'देखने को मिलता है'],
  ['पाहायला मिळतात', 'देखने को मिलते हैं'],
  ['बघायला मिळते', 'देखने को मिलता है'],
  ['दिसायला मिळते', 'दिखाई देता है'],
  ['वापर केला जातो', 'उपयोग किया जाता है'],
  ['वापरले जाते', 'उपयोग किया जाता है'],
  ['वापरली जाते', 'उपयोग की जाती है'],
  ['वापरले जातात', 'उपयोग किए जाते हैं'],
  ['वापरतात', 'उपयोग करते हैं'],
  ['खाल्ले जाते', 'खाया जाता है'],
  ['खाल्ली जाते', 'खाई जाती है'],
  ['खाल्ले जातात', 'खाए जाते हैं'],
  ['आवडीने खातात', 'चाव से खाते हैं'],
  ['नाहीत', 'नहीं हैं'],
  ['नाही', 'नहीं है'],
  ['असू शकते', 'हो सकता है'],
  ['असू शकतात', 'हो सकते हैं'],
  ['होऊ शकते', 'हो सकता है'],
  ['करू नका', 'न करें'],
  ['खाऊ नका', 'न खाएँ'],
  ['करता येते', 'किया जा सकता है'],
  ['ओळखता येते', 'पहचाना जा सकता है'],
  ['वाढू शकते', 'बढ़ सकता है']
] as Array<[string, string]>).sort((a, b) => b[0].length - a[0].length);

const MR_TO_HI_WORDS: Record<string, string> = {
  // Core Marathi verbs & auxiliaries (most frequent source of Marathi-Hindi mixing)
  'आहे': 'है',
  'आहेत': 'हैं',
  'असते': 'होती है',
  'असतो': 'होता है',
  'असतात': 'होते हैं',
  'असून': 'होकर',
  'असलेले': 'वाला',
  'असलेली': 'वाली',
  'असलेला': 'वाला',
  'असलेल्या': 'वाले',
  'असल्याने': 'होने के कारण',
  'होते': 'होता है',
  'होतो': 'होता है',
  'होतात': 'होते हैं',
  'होते.': 'होता है।',
  'झालेले': 'हुआ',
  'झालेली': 'हुई',
  'आढळते': 'पाया जाता है',
  'आढळतो': 'पाया जाता है',
  'आढळतात': 'पाए जाते हैं',
  'वाढते': 'उगता है',
  'वाढतो': 'उगता है',
  'वाढतात': 'उगते हैं',
  'वाढणारे': 'उगने वाला',
  'वाढणारी': 'उगने वाली',
  'वाढणारा': 'उगने वाला',
  'येते': 'आती है',
  'येतो': 'आता है',
  'येतात': 'आते हैं',
  'दिसते': 'दिखता है',
  'दिसतो': 'दिखता है',
  'दिसतात': 'दिखते हैं',
  'दिसणारे': 'दिखने वाला',
  'दिसणारी': 'दिखने वाली',
  'लागते': 'लगता है',
  'लागतो': 'लगता है',
  'लागतात': 'लगते हैं',
  'राहते': 'रहता है',
  'राहतात': 'रहते हैं',
  'मिळते': 'मिलता है',
  'मिळतो': 'मिलता है',
  'मिळतात': 'मिलते हैं',
  'खातात': 'खाते हैं',
  'देते': 'देता है',
  'देतात': 'देते हैं',
  'देणारे': 'देने वाला',
  'देणारी': 'देने वाली',
  'करते': 'करता है',
  'करतात': 'करते हैं',
  'करणारे': 'करने वाला',
  'करणारी': 'करने वाली',
  'ठरते': 'साबित होता है',
  'बनते': 'बनता है',
  'बनतात': 'बनते हैं',
  'पसरते': 'फैलता है',
  'पसरतात': 'फैलते हैं',
  'पसरलेले': 'फैला हुआ',
  'पसरलेली': 'फैली हुई',
  'निघते': 'निकलता है',
  'निघतात': 'निकलते हैं',
  'गळतात': 'झड़ते हैं',
  'फुटते': 'फटता है',
  'फुटतात': 'फटते हैं',
  'चिकटतात': 'चिपकते हैं',
  'चिकटते': 'चिपकता है',
  'टिकते': 'टिकता है',
  'टिकतात': 'टिकते हैं',
  'टिकणारे': 'टिकने वाला',
  'थांबवते': 'रोकता है',
  'वाढवते': 'बढ़ाता है',
  'वाचवते': 'बचाता है',
  'ठेवते': 'रखता है',
  // Core Marathi pronouns, conjunctions, prepositions & adverbs
  'आणि': 'और',
  'व': 'और',
  'किंवा': 'या',
  'अथवा': 'या',
  'परंतु': 'लेकिन',
  'पण': 'लेकिन',
  'म्हणून': 'इसलिए',
  'म्हणजे': 'अर्थात्',
  'कारण': 'क्योंकि',
  'जर': 'यदि',
  'तर': 'तो',
  'तरीही': 'फिर भी',
  'तसेच': 'तथा',
  'तथापि': 'फिर भी',
  'मध्ये': 'में',
  'मधून': 'में से',
  'पासून': 'से',
  'साठी': 'के लिए',
  'वर': 'पर',
  'वरती': 'ऊपर',
  'खाली': 'नीचे',
  'जवळ': 'पास',
  'भोवती': 'चारों ओर',
  'आत': 'अंदर',
  'बाहेर': 'बाहर',
  'सोबत': 'के साथ',
  'सह': 'के साथ',
  'शिवाय': 'के बिना',
  'विना': 'बिना',
  'प्रमाणे': 'की तरह',
  'सारखे': 'जैसा',
  'सारखी': 'जैसी',
  'सारखा': 'जैसा',
  'ते': 'से',
  'पर्यंत': 'तक',
  'नंतर': 'बाद में',
  'पूर्वी': 'पहले',
  'दरम्यान': 'के दौरान',
  'मध्येच': 'बीच में',
  'हे': 'यह',
  'हा': 'यह',
  'ही': 'यह',
  'त्या': 'उस',
  'तेव्हा': 'तब',
  'जेव्हा': 'जब',
  'येथे': 'यहाँ',
  'तिथे': 'वहाँ',
  'या': 'इस',
  'याला': 'इसे',
  'याचे': 'इसका',
  'याची': 'इसकी',
  'याचा': 'इसका',
  'याच्या': 'इसके',
  'यात': 'इसमें',
  'यामुळे': 'इससे',
  'त्याचे': 'उसका',
  'त्याची': 'उसकी',
  'त्याचा': 'उसका',
  'त्याच्या': 'उसके',
  'त्याला': 'उसे',
  'त्यांना': 'उन्हें',
  'त्यामुळे': 'इस कारण',
  'त्यात': 'उसमें',
  'अनेक': 'कई',
  'खूप': 'बहुत',
  'अतिशय': 'अत्यंत',
  'फार': 'बहुत',
  'जास्त': 'अधिक',
  'कमी': 'कम',
  'थोडे': 'थोड़ा',
  'थोडी': 'थोड़ी',
  'सर्व': 'सभी',
  'प्रत्येक': 'प्रत्येक',
  'काही': 'कुछ',
  'इतर': 'अन्य',
  'दुसरे': 'दूसरे',
  'फक्त': 'केवल',
  'केवळ': 'केवल',
  'सुद्धा': 'भी',
  'देखील': 'भी',
  'सहज': 'आसानी से',
  'लवकर': 'जल्दी',
  'हळूहळू': 'धीरे-धीरे',
  'मुख्यतः': 'मुख्यतः',
  'विशेषतः': 'विशेष रूप से',
  'प्रामुख्याने': 'मुख्य रूप से',
  'साधारणतः': 'आमतौर पर',
  'नेहमी': 'हमेशा',
  'कधीकधी': 'कभी-कभी',
  // Botanical & forestry Marathi -> Pure Hindi nouns/adjectives
  'गवत': 'घास',
  'गवते': 'घास प्रजातियाँ',
  'गवताचे': 'घास का',
  'गवताची': 'घास की',
  'गवताचा': 'घास का',
  'गवताळ': 'घास वाला',
  'कुरण': 'चरागाह',
  'कुरणे': 'चरागाह',
  'तण': 'खरपतवार',
  'झुडूप': 'झाड़ी',
  'झुडुपे': 'झाड़ियाँ',
  'वेल': 'बेल',
  'वेली': 'बेलें',
  'झाड': 'पेड़',
  'झाडे': 'पेड़',
  'वृक्ष': 'वृक्ष',
  'पान': 'पत्ता',
  'पाने': 'पत्तियाँ',
  'फूल': 'फूल',
  'फुले': 'फूल',
  'फळ': 'फल',
  'फळे': 'फल',
  'बी': 'बीज',
  'बिया': 'बीज',
  'बियाणे': 'बीज',
  'दाणा': 'दाना',
  'दाणे': 'दाने',
  'शेंग': 'फली',
  'शेंगा': 'फलियाँ',
  'खोड': 'तना',
  'खोडे': 'तने',
  'काडी': 'डंडी',
  'काड्या': 'डंडियाँ',
  'फांदी': 'टहनी',
  'फांद्या': 'टहनियाँ',
  'साल': 'छाल',
  'मूळ': 'जड़',
  'मुळे': 'जड़ें',
  'गाठ': 'गाँठ',
  'गाठी': 'गाँठें',
  'पेरे': 'गाँठें',
  'काटा': 'काँटा',
  'काटे': 'काँटे',
  'काटेरी': 'काँटेदार',
  'कुसळ': 'नुकीला काँटा',
  'कुसळे': 'नुकीले काँटे',
  'फुलोरा': 'फूलों का गुच्छा',
  'तुरा': 'बाली',
  'तुरे': 'बालियाँ',
  'लोंबी': 'बाली',
  'लोंब्या': 'बालियाँ',
  'टरफल': 'छिलका',
  'टरफले': 'छिलके',
  'पापुद्रा': 'झिल्ली',
  'डिंक': 'गोंद',
  'राळ': 'राल',
  'चीक': 'दूधिया रस',
  'मकरंद': 'मकरंद',
  'मध': 'शहद',
  'लाकूड': 'लकड़ी',
  'जमीन': 'मिट्टी',
  'माती': 'मिट्टी',
  'दगड': 'पत्थर',
  'खडकाळ': 'पथरीली',
  'मुरमाड': 'कंकरीली',
  'गाळाची': 'जलोढ़',
  'पडीक': 'बंजर',
  'डोंगर': 'पहाड़',
  'ओढा': 'नाला',
  'नदी': 'नदी',
  'पाणी': 'पानी',
  'ओलावा': 'नमी',
  'सावली': 'छाया',
  'ऊन': 'धूप',
  'पावसाळा': 'मानसून',
  'हिवाळा': 'सर्दी',
  'उन्हाळा': 'गर्मी',
  'हंगाम': 'मौसम',
  'महिना': 'महीना',
  'महिने': 'महीने',
  'वर्षभर': 'साल भर',
  'बहुवार्षिक': 'बहुवर्षीय',
  'एकवार्षिक': 'एकवर्षीय',
  'पानझडी': 'पर्णपाती',
  'सदाहरित': 'सदाबहार',
  'झुपकेदार': 'गुच्छेदार',
  'द्विदल': 'द्विबीजपत्री',
  'शिंबी': 'फलीदार',
  'शेंगवर्गीय': 'दलहनी',
  'औषधी': 'औषधीय',
  'वनौषधी': 'औषधीय पौधा',
  'प्रथिने': 'प्रोटीन',
  'नत्र': 'नाइट्रोजन',
  'जनावरे': 'मवेशी',
  'शेळ्या': 'बकरियाँ',
  'मेंढ्या': 'भेड़ें',
  'प्राणी': 'जानवर',
  'वन्यप्राणी': 'वन्यजीव',
  'चितळ': 'चीतल',
  'सांबर': 'सांभर',
  'गवा': 'गौर',
  'काळवीट': 'काला हिरण',
  'भेकर': 'काकड़ हिरण',
  'अस्वल': 'भालू',
  'रानडुक्कर': 'जंगली सूअर',
  'वाघ': 'बाघ',
  'बिबट्या': 'तेंदुआ',
  'वानर': 'लंगूर',
  'माकड': 'बंदर',
  'धनेश': 'धनेश',
  'पोपट': 'तोता',
  'मधमाशा': 'मधुमक्खियाँ',
  'फुलपाखरे': 'तितलियाँ',
  'अळ्या': 'इल्लियाँ',
  'कीटक': 'कीट',
  'कुळ': 'कुल',
  'नाव': 'नाम',
  'नावे': 'नाम',
  'ओळख': 'पहचान',
  'खुणा': 'लक्षण',
  'खूण': 'लक्षण',
  'चव': 'स्वाद',
  'वास': 'गंध',
  'सुगंध': 'सुगंध',
  'उंची': 'ऊँचाई',
  'लांबी': 'लंबाई',
  'रुंदी': 'चौड़ाई',
  'आकार': 'आकार',
  'रंग': 'रंग',
  'माहिती': 'जानकारी',
  'उपयोग': 'उपयोग',
  'महत्त्व': 'महत्व',
  'काळजी': 'सावधानी',
  'धोका': 'खतरा',
  'इशारा': 'चेतावनी',
  'विषारी': 'विषैला',
  'अखाद्य': 'खाने योग्य नहीं',
  'खाण्यायोग्य': 'खाने योग्य',
  'रुचकर': 'स्वादिष्ट',
  'चविष्ट': 'स्वादिष्ट',
  'पौष्टिक': 'पौष्टिक',
  'कोवळे': 'कोमल',
  'कोवळी': 'कोमल',
  'कोवळा': 'कोमल',
  'टणक': 'सख्त',
  'मऊ': 'मुलायम',
  'गुळगुळीत': 'चिकना',
  'खरखरीत': 'खुरदरा',
  'खडबडीत': 'खुरदरा',
  'केसाळ': 'रोएँदार',
  'लव': 'रोएँ',
  'लवदार': 'रोएँदार',
  'चमकदार': 'चमकीला',
  'फिकट': 'हल्का',
  'गडद': 'गहरा',
  'हिरवे': 'हरा',
  'हिरवी': 'हरी',
  'हिरवा': 'हरा',
  'पिवळे': 'पीला',
  'पिवळी': 'पीली',
  'पिवळा': 'पीला',
  'पांढरे': 'सफेद',
  'पांढरी': 'सफेद',
  'पांढरा': 'सफेद',
  'लालसर': 'लालिमा लिए',
  'तांबडे': 'लाल',
  'तांबडी': 'लाल',
  'तांबडा': 'लाल',
  'तपकिरी': 'भूरा',
  'काळे': 'काला',
  'काळी': 'काली',
  'काळा': 'काला',
  'काळसर': 'कालापन लिए',
  'करडे': 'धूसर',
  'करडी': 'धूसर',
  'करडसर': 'धूसर',
  'जांभळे': 'बैंगनी',
  'जांभळी': 'बैंगनी',
  'निळे': 'नीला',
  'निळी': 'नीली',
  'गुलाबी': 'गुलाबी',
  'सोनेरी': 'सुनहरा',
  'चंदेरी': 'चाँदी जैसा',
  'मोठे': 'बड़ा',
  'मोठी': 'बड़ी',
  'मोठा': 'बड़ा',
  'छोटे': 'छोटा',
  'छोटी': 'छोटी',
  'छोटा': 'छोटा',
  'लहान': 'छोटा',
  'बारीक': 'बारीक',
  'जाड': 'मोटा',
  'पातळ': 'पतला',
  'लांब': 'लंबा',
  'लांबट': 'लंबा',
  'रुंद': 'चौड़ा',
  'अरुंद': 'संकरा',
  'गोल': 'गोल',
  'गोलसर': 'गोलाकार',
  'चपटे': 'चपटा',
  'चपटी': 'चपटी',
  'टोकदार': 'नुकीला',
  'दातेरी': 'दाँतेदार',
  'कडू': 'कड़वा',
  'गोड': 'मीठा',
  'गोडसर': 'हल्का मीठा',
  'आंबट': 'खट्टा',
  'तिखट': 'तीखा',
  'तुरट': 'कसैला',
  'ताप': 'बुखार',
  'हिवताप': 'मलेरिया',
  'खोकला': 'खांसी',
  'सर्दी': 'जुकाम',
  'दमा': 'दमा',
  'जखम': 'घाव',
  'जखमा': 'घाव',
  'सांधेदुखी': 'जोड़ों का दर्द',
  'पोटदुखी': 'पेट दर्द',
  'डोकेदुखी': 'सिरदर्द',
  'अतिसार': 'दस्त',
  'हगवण': 'पेचिश',
  'कावीळ': 'पीलिया',
  'अपचन': 'अपच',
  'बद्धकोष्ठता': 'कब्ज',
  'काढा': 'काढ़ा',
  'लेप': 'लेप',
  'चूर्ण': 'चूर्ण',
  'ऑगस्ट': 'अगस्त',
  'सप्टेंबर': 'सितंबर',
  'ऑक्टोबर': 'अक्टूबर',
  'नोव्हेंबर': 'नवंबर',
  'डिसेंबर': 'दिसंबर',
  'जानेवारी': 'जनवरी',
  'फेब्रुवारी': 'फरवरी',
  'एप्रिल': 'अप्रैल',
  'मे': 'मई',
  'जुलै': 'जुलाई',
  'पुन्हा': 'फिर से',
  'नवीन': 'नया',
  'जुने': 'पुराना',
  'पूर्ण': 'पूर्ण',
  'सोपे': 'आसान',
  'सोपी': 'आसान',
  'कठीण': 'कठिन',
  'छायाचित्र': 'चित्र',
  'छायाचित्रे': 'चित्र',
  'ऑफलाईन': 'ऑफ़लाइन',
  'ऑनलाईन': 'ऑनलाइन',
  'बंद': 'बंद',
  'सुरू': 'शुरू',
  'करा': 'करें',
  'पहा': 'देखें',
  'ऐका': 'सुनें',
  'वाचा': 'पढ़ें',
  'शोधा': 'खोजें',
  'निवडा': 'चुनें'
};

const MARATHI_MARKER_RE =
  /(?:^|[\s,.;:!?()—–\-])(?:आहे|आहेत|असते|असतो|असतात|असलेले|असलेली|असलेला|असलेल्या|आढळते|आढळतात|वाढते|वाढतात|दिसते|दिसतात|मिळते|मिळतात|वापरतात|खातात|आणि|किंवा|मध्ये|पासून|साठी|पाने|फुले|फळे|बियाणे|गवत|कुरण|कुरणे|तण|खोड|झाडे|याला|याचे|याची|याचा|त्याचे|त्याची|त्यामुळे|जमिनीत|जंगलात|पावसाळ्यात|हिवाळ्यात|उन्हाळ्यात|शास्त्रीय\s+नाव|स्थानिक\s+नावे|जनावरांना|वन्यजीवांसाठी|काढणीचा)(?=$|[\s,.;:!?()।—–\-])/;

/**
 * Returns true if a Devanagari string contains distinctive Marathi grammar/vocabulary
 * that should NOT appear in pure Hindi output.
 */
export function hasMarathiMarkers(text: string): boolean {
  if (!text || !/[\u0900-\u097F]/.test(text)) return false;
  return MARATHI_MARKER_RE.test(text);
}

/**
 * Converts Marathi Devanagari phrases, verbs, postpositions, and botanical nouns
 * into clean, natural standard Hindi (zero Marathi-Hindi mixing).
 */
export function convertMarathiToPureHindi(text: string): { translated: string; hits: number } {
  if (!text || !/[\u0900-\u097F]/.test(text)) return { translated: text, hits: 0 };

  let working = text;
  let hits = 0;

  // 1. Longest-first Marathi phrases
  for (const [mrPhrase, hiText] of MR_TO_HI_PHRASES) {
    if (working.includes(mrPhrase)) {
      const re = new RegExp(escapeRegExp(mrPhrase), 'g');
      working = working.replace(re, () => {
        hits++;
        return hiText;
      });
    }
  }

  // 2. Token-level Marathi -> Hindi word mapping (preserves punctuation & spacing)
  working = working
    .split(/(\s+|[,.;:!?।()—–\-/]+)/)
    .map((tok) => {
      const k = tok.trim();
      if (k && MR_TO_HI_WORDS[k]) {
        hits++;
        return MR_TO_HI_WORDS[k];
      }
      return tok;
    })
    .join('');

  // 3. Clean common Marathi postposition suffixes attached to nouns when Marathi hits occurred
  if (hits > 0) {
    working = working
      .replace(/([\u0900-\u097F]{2,})साठी(?=$|[\s,.;:!?()।])/g, '$1 के लिए')
      .replace(/([\u0900-\u097F]{2,})पासून(?=$|[\s,.;:!?()।])/g, '$1 से')
      .replace(/([\u0900-\u097F]{2,})मध्ये(?=$|[\s,.;:!?()।])/g, '$1 में')
      .replace(/([\u0900-\u097F]{2,})मधून(?=$|[\s,.;:!?()।])/g, '$1 में से')
      .replace(/([\u0900-\u097F]{2,})प्रमाणे(?=$|[\s,.;:!?()।])/g, '$1 की तरह')
      .replace(/([\u0900-\u097F]{2,})सारखे(?=$|[\s,.;:!?()।])/g, '$1 जैसा')
      .replace(/([\u0900-\u097F]{2,})सारखी(?=$|[\s,.;:!?()।])/g, '$1 जैसी')
      .replace(/([\u0900-\u097F]{2,})सारखा(?=$|[\s,.;:!?()।])/g, '$1 जैसा')
      .replace(/([\u0900-\u097F]{2,})शिवाय(?=$|[\s,.;:!?()।])/g, '$1 के बिना')
      .replace(/([\u0900-\u097F]{2,})मुळे(?=$|[\s,.;:!?()।])/g, '$1 के कारण')
      .replace(/([\u0900-\u097F]{2,})वरील(?=$|[\s,.;:!?()।])/g, '$1 पर का')
      .replace(/([\u0900-\u097F]{2,})खालील(?=$|[\s,.;:!?()।])/g, '$1 के नीचे का')
      // Replace Marathi full-stop '.' after Hindi verbs with clean danda '।'
      .replace(/(है|हैं|था|थी|थे)\./g, '$1।')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  return { translated: working, hits };
}

// Shared persistent localStorage sentence cache (used by both Layer 2 DOM translator & Layer 3 offline lookup)
export const SHARED_SENTENCE_CACHE_KEY = 'pench_sentence_translate_cache_v11';
const WORD_CACHE_KEY = 'apk_word_translate_cache_v8';

type SentenceCacheStore = {
  mr: Record<string, string>;
  en: Record<string, string>;
  hi: Record<string, string>;
};

// Purge older legacy cache buckets once on load (including v10 which had mixed Marathi-Hindi entries)
try {
  if (typeof localStorage !== 'undefined') {
    ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8'].forEach((v) => {
      localStorage.removeItem(`apk_dom_translate_cache_${v}`);
    });
    localStorage.removeItem('pench_sentence_translate_cache_v9');
    localStorage.removeItem('pench_sentence_translate_cache_v10');
    ['v2', 'v3', 'v4', 'v5', 'v6', 'v7'].forEach((v) => {
      localStorage.removeItem(`apk_word_translate_cache_${v}`);
    });
  }
} catch {}

let sentenceCache: SentenceCacheStore = (() => {
  try {
    if (typeof localStorage === 'undefined') return { mr: {}, en: {}, hi: {} };
    const raw = localStorage.getItem(SHARED_SENTENCE_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        mr: parsed?.mr || {},
        en: parsed?.en || {},
        hi: parsed?.hi || {}
      };
    }
  } catch {}
  return { mr: {}, en: {}, hi: {} };
})();

function persistSentenceCache() {
  try {
    if (typeof localStorage === 'undefined') return;
    (['mr', 'en', 'hi'] as const).forEach((k) => {
      const entries = Object.entries(sentenceCache[k]);
      if (entries.length > 3500) {
        sentenceCache[k] = Object.fromEntries(entries.slice(-2800));
      }
    });
    localStorage.setItem(SHARED_SENTENCE_CACHE_KEY, JSON.stringify(sentenceCache));
  } catch {}
}

export function getCachedSentence(targetLang: TranslateLangCode, orig: string): string | undefined {
  const clean = orig.trim();
  if (!clean) return undefined;
  const bucket = sentenceCache[targetLang];
  if (!bucket) return undefined;
  return bucket[clean] ?? bucket[clean.toLowerCase()];
}

export function deleteCachedSentence(targetLang: TranslateLangCode, orig: string) {
  const clean = orig.trim();
  const bucket = sentenceCache[targetLang];
  if (!bucket) return;
  delete bucket[clean];
  delete bucket[clean.toLowerCase()];
}

export function setCachedSentence(targetLang: TranslateLangCode, orig: string, translated: string) {
  const clean = orig.trim();
  const tr = translated.trim();
  if (!clean || !tr) return;
  sentenceCache[targetLang][clean] = tr;
  persistSentenceCache();
}

export function setCachedSentencesBulk(targetLang: TranslateLangCode, entries: Record<string, string>) {
  let count = 0;
  for (const [k, v] of Object.entries(entries)) {
    const clean = k.trim();
    const tr = v.trim();
    if (clean && tr) {
      sentenceCache[targetLang][clean] = tr;
      count++;
    }
  }
  if (count > 0) persistSentenceCache();
}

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
    const trimmed = entries.length > 900 ? Object.fromEntries(entries.slice(-700)) : map;
    localStorage.setItem(WORD_CACHE_KEY, JSON.stringify(trimmed));
  } catch {}
}

export function clearWordTranslationCache() {
  sentenceCache = { mr: {}, en: {}, hi: {} };
  try {
    localStorage.removeItem(SHARED_SENTENCE_CACHE_KEY);
    localStorage.removeItem(WORD_CACHE_KEY);
  } catch {}
}

export function detectLanguageScript(text: string): TranslateLangCode {
  return /[\u0900-\u097F]/.test(text) ? 'mr' : 'en';
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function lookupWithPluralStem(lexicon: Record<string, string>, word: string): string | undefined {
  const key = word.toLowerCase();
  if (lexicon[key]) return lexicon[key];
  if (key.endsWith('ies') && key.length > 4) {
    const sing = `${key.slice(0, -3)}y`;
    if (lexicon[sing]) return lexicon[sing];
  }
  if (key.endsWith('es') && key.length > 4) {
    const sing = key.slice(0, -2);
    if (lexicon[sing]) return lexicon[sing];
  }
  if (key.endsWith('s') && key.length > 3) {
    const sing = key.slice(0, -1);
    if (lexicon[sing]) return lexicon[sing];
  }
  return undefined;
}

/**
 * Layer 3 Offline Engine:
 * 1. Checks persistent localStorage sentence cache first (zero latency).
 * 2. Falls back to longest-first greedy phrase matcher + single-word stem lookup
 *    (+ Marathi->Hindi converter when targetLang === 'hi').
 */
export function translateOfflineTextQuick(
  text: string,
  targetLang: TranslateLangCode
): { translated: string; hits: number; fromCache?: boolean } {
  const trimmed = text.trim();
  if (!trimmed) return { translated: '', hits: 0 };

  // Step 1: Persistent localStorage sentence cache first (reject stale Marathi-mixed entries for Hindi)
  const cachedSentence = getCachedSentence(targetLang, trimmed);
  if (cachedSentence && (targetLang !== 'hi' || !hasMarathiMarkers(cachedSentence))) {
    return { translated: cachedSentence, hits: 1, fromCache: true };
  }

  const lower = trimmed.toLowerCase();

  if (targetLang === 'mr') {
    if (EN_TO_MR_LEXICON[lower]) {
      return { translated: EN_TO_MR_LEXICON[lower], hits: 1 };
    }

    let working = trimmed;
    let hits = 0;

    // Longest-first greedy phrase replacement
    for (const [phrase, marathi] of EN_TO_MR_PHRASES) {
      const re = new RegExp(`(?<![A-Za-z])${escapeRegExp(phrase)}(?![A-Za-z])`, 'gi');
      if (re.test(working)) {
        working = working.replace(re, () => {
          hits++;
          return marathi;
        });
      }
    }

    // Single-word lookup with plural stem stripping (-ies -> -y, -es, -s)
    working = working.replace(/[A-Za-z][A-Za-z'-]*/g, (word) => {
      const hit = lookupWithPluralStem(EN_TO_MR_LEXICON, word);
      if (hit) {
        hits++;
        return hit;
      }
      return word;
    });

    working = simplifyDevanagariBotanicalJargon(
      working
        .replace(/\bmm\b/gi, 'मिमी')
        .replace(/\bcm\b/gi, 'सेमी')
        .replace(/\bkg\b/gi, 'किलो'),
      'mr'
    );

    return { translated: working, hits };
  }

  if (targetLang === 'hi') {
    if (EN_TO_HI_LEXICON[lower]) {
      return { translated: EN_TO_HI_LEXICON[lower], hits: 1 };
    }

    let working = trimmed;
    let hits = 0;

    // 1. Convert any English botanical/UI phrases & words to pure Hindi
    if (/[A-Za-z]{2,}/.test(working)) {
      for (const [phrase, hindi] of EN_TO_HI_PHRASES) {
        const re = new RegExp(`(?<![A-Za-z])${escapeRegExp(phrase)}(?![A-Za-z])`, 'gi');
        if (re.test(working)) {
          working = working.replace(re, () => {
            hits++;
            return hindi;
          });
        }
      }

      working = working.replace(/[A-Za-z][A-Za-z'-]*/g, (word) => {
        const hit = lookupWithPluralStem(EN_TO_HI_LEXICON, word);
        if (hit) {
          hits++;
          return hit;
        }
        return word;
      });
    }

    // 2. Convert any Marathi Devanagari phrases, verbs, and nouns to pure Hindi
    if (/[\u0900-\u097F]/.test(working)) {
      const mrConverted = convertMarathiToPureHindi(working);
      working = mrConverted.translated;
      hits += mrConverted.hits;
    }

    working = simplifyDevanagariBotanicalJargon(
      working
        .replace(/\bmm\b/gi, 'मिमी')
        .replace(/\bcm\b/gi, 'सेमी')
        .replace(/\bkg\b/gi, 'किलो'),
      'hi'
    );

    return { translated: working, hits };
  }

  // Marathi -> English: exact hit, then longest-first greedy phrase match, then single-word token lookup
  if (MR_TO_EN_LEXICON[trimmed]) {
    return { translated: MR_TO_EN_LEXICON[trimmed], hits: 1 };
  }

  let working = trimmed;
  let hits = 0;

  for (const [mrPhrase, enText] of MR_TO_EN_PHRASES) {
    if (working.includes(mrPhrase)) {
      const re = new RegExp(escapeRegExp(mrPhrase), 'g');
      working = working.replace(re, () => {
        hits++;
        return enText;
      });
    }
  }

  working = working
    .split(/(\s+|[,.;:!?()/]+)/)
    .map((tok) => {
      const k = tok.trim();
      if (k && MR_TO_EN_LEXICON[k]) {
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

  // 1. Check persistent localStorage caches first (zero-latency offline recall)
  const cachedSentence = getCachedSentence(targetLang, trimmed);
  if (cachedSentence) {
    return {
      translatedText: cachedSentence,
      detectedSourceLang: detected,
      engine: 'Offline Sentence Cache (Zero-Latency)',
      isOnline: false
    };
  }

  const cachedWord = getCachedOnlineTranslation(`${targetLang}::${lower}`);
  if (cachedWord) {
    return {
      ...cachedWord,
      engine: `${cachedWord.engine} (Offline Cache)`,
      isOnline: false
    };
  }

  // 2. Longest-first bidirectional phrase matcher + stem dictionary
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
          ? `ऑफलाईन वनस्पतिशास्त्र शब्दकोशातून ${hits} शब्द/वाक्प्रचारांचे मराठी भाषांतर दिले आहे.`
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
      hits > 0 ? translated : `${trimmed} (Connect to internet for full sentence translation)`,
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
  if (
    (targetLang === 'mr' || targetLang === 'hi') &&
    /^[A-Za-z0-9\s.,:;!?'"()/-]+$/.test(orig) &&
    !/[\u0900-\u097F]/.test(trClean)
  ) {
    return false;
  }
  return true;
}

/**
 * Bidirectional Translator (EN <-> MR <-> HI)
 * Online: Layer 1 Whole-Sentence Backend Proxy (/api/translate)
 * Offline: Layer 3 Persistent Sentence Cache + Longest-First Phrase Matcher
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

  if (!isStandaloneApkMode() && typeof navigator !== 'undefined' && navigator.onLine && !offlineOnly) {
    try {
      const res = await fetch('/api/translate', {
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
            detectedSourceLang: data.detectedSourceLang || detectLanguageScript(clean),
            botanicalNote: data.botanicalNote || '',
            pronunciation: data.pronunciation || '',
            engine: data.engine || 'Whole-Sentence Translator (EN ⇄ MR)',
            isOnline: true
          };
          if (isCleanTranslationResult(clean, out.translatedText, targetLang)) {
            saveCachedOnlineTranslation(`${targetLang}::${clean.toLowerCase()}`, out);
            setCachedSentence(targetLang, clean, out.translatedText);
          }
          return out;
        }
      }
    } catch (err) {
      console.warn('Online translate unavailable, falling back to offline Layer 3:', err);
    }
  }

  return translateOfflineWithLexicon(clean, sourceLang, targetLang);
}
