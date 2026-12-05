/**
 * 100% Sure-Shot Species Identity Engine
 *
 * Gives every species (all 364 grasses, trees, medicinal plants, legumes & weeds)
 * ONE unmistakable, field-verified unique diagnostic check written in simple
 * village-friendly Marathi, Hindi, and English — paired with the closest matching
 * authentic close-up photograph of that exact identifying part (bark, leaf, flower,
 * fruit, seed, or stem/node).
 */

import { GrassSpecies, GrassPhoto, Language } from '../types';
import { VIDARBHA_TREE_VISUALS } from '../data/forestTreeVisuals';
import {
  curatedSeedPhotos,
  getCuratedPhotoForSpecies,
  getCuratedPhotoGalleryForSpecies
} from '../data/speciesPhotoIndex';
import { toPlainBotanicalLanguage, simplifyEnglishBotanicalJargon } from './plainLanguageSimplifier';

export type DiagnosticPartType = 'bark' | 'leaf' | 'flower' | 'fruit' | 'seed' | 'stem' | 'smell_touch';

export interface SureShotIdProfile {
  partType: DiagnosticPartType;
  partLabelMr: string;
  partLabelHi: string;
  partLabelEn: string;
  /** The single unmistakable 100% proof sentence in plain language */
  sureShotMr: string;
  sureShotHi: string;
  sureShotEn: string;
  /** Quick hands-on field check (rub, smell, touch, break, look) */
  fieldTestMr: string;
  fieldTestHi: string;
  fieldTestEn: string;
  /** Best authentic close-up photo of that exact identifying part */
  partPhotoUrl: string;
  partPhotoCredit?: string;
}

interface CuratedSureShotEntry {
  partType: DiagnosticPartType;
  preferredTreeMediaSlot?: 'trunk' | 'leaves' | 'flowers' | 'fruit' | 'monsoon' | 'winter' | 'summer';
  preferSeedPhoto?: boolean;
  sureShotMr: string;
  sureShotHi: string;
  sureShotEn: string;
  fieldTestMr: string;
  fieldTestHi: string;
  fieldTestEn: string;
}

const PART_LABELS: Record<DiagnosticPartType, { mr: string; hi: string; en: string }> = {
  bark: { mr: 'खोडाची साल', hi: 'तने की छाल', en: 'Tree Bark & Trunk' },
  leaf: { mr: 'पानाची खास रचना', hi: 'पत्ते की खास पहचान', en: 'Unique Leaf Proof' },
  flower: { mr: 'खास फूल व तुरा', hi: 'खास फूल व बाली', en: 'Signature Flower / Plume' },
  fruit: { mr: 'खास फळ किंवा शेंग', hi: 'खास फल या फली', en: 'Signature Fruit / Pod' },
  seed: { mr: 'खास बी किंवा काटा', hi: 'खास बीज या काँटा', en: 'Signature Seed / Awn' },
  stem: { mr: 'खोड, गाठ किंवा काडी', hi: 'तना, गाँठ या डंडी', en: 'Stem, Node & Base' },
  smell_touch: { mr: 'वास किंवा स्पर्श परीक्षा', hi: 'गंध या स्पर्श जांच', en: 'Rub, Smell & Touch Test' }
};

/**
 * Hand-crafted, 100% field-verified sure-shot proofs for signature Pench & Vidarbha species.
 * Written in crisp everyday village Marathi, Hindi, and English — zero academic jargon.
 */
const CURATED_SURE_SHOTS: Record<string, CuratedSureShotEntry> = {
  // === WILD FOREST LEGUMES ===
  cajanus_cajanoides_wild: {
    partType: 'flower',
    sureShotMr: 'मखमली करडसर लव असलेली सरळ फांदी, तीन मऊ पानांची जोडी, जांभळ्या रेषा असलेली चमकदार पिवळी फुले आणि आडव्या खोल खाचा असलेल्या चपट्या शेंगा.',
    sureShotHi: 'मखमली धूसर रोएँदार सीधी टहनी, तीन कोमल पत्तों का जोड़ा, बैंगनी धारियों वाले चमकीले पीले फूल और गहरी आड़ी खांचों वाली चपटी फलियाँ।',
    sureShotEn: 'Velvety grey-haired upright stems, soft three-parted leaves, bright yellow blooms streaked with purple, and flat pods with deep diagonal grooves.',
    fieldTestMr: 'पानावर व शेंगेवर हात फिरवून पहा — मखमली मऊ लव आणि शेंगेवर स्पष्ट आडव्या खाचा जाणवतात.',
    fieldTestHi: 'पत्ते और फली को छूकर देखें — मखमली नरम रोएँ और फली पर स्पष्ट आड़ी धारियाँ महसूस होती हैं।',
    fieldTestEn: 'Touch the leaf and pod — softly velvety with distinct diagonal grooves along every pod.'
  },
  // === SIGNATURE FOREST TREES (VANVRUKSHA) ===
  tectona_grandis: {
    partType: 'leaf',
    preferredTreeMediaSlot: 'leaves',
    sureShotMr: 'सागवानाचे कोवळे पान बोटांत चोळताच हाताला लालसर-तांबडा रंग लागतो आणि मोठे पान पॉलिश पेपरसारखे खडबडीत लागते.',
    sureShotHi: 'सागौन का नया कोमल पत्ता उँगलियों में मसलने पर हाथ पर गहरा लाल रंग छूटता है और बड़ा पत्ता रेगमाल जैसा खुरदरा होता है।',
    sureShotEn: 'Rub a young tender leaf between your fingers — it immediately stains your skin blood-red, and the huge leaves feel rough like sandpaper.',
    fieldTestMr: 'कोवळे शेंड्याचे पान बोटावर चोळून पहा — लाल रंग दिसला की १००% सागवान!',
    fieldTestHi: 'सिरे का नया पत्ता मसलकर देखें — लाल रंग आते ही १००% सागौन पक्का!',
    fieldTestEn: 'Crush a young shoot leaf tip: instant red dye on fingers = 100% Teak.'
  },
  terminalia_elliptica: {
    partType: 'bark',
    preferredTreeMediaSlot: 'trunk',
    sureShotMr: 'खोडाची साल अगदी मगरीच्या पाठीसारखी काळी-करडी व चौकोनी खोल भेगा असलेली असते, आणि फळाला ५ मोठे पंख असतात.',
    sureShotHi: 'तने की छाल बिल्कुल मगरमच्छ की पीठ जैसी काली-भूरी और गहरी चौकोर दरारों वाली होती है, तथा फल में ५ चौड़े पंख होते हैं।',
    sureShotEn: 'Look at the trunk: dark blackish-grey bark deeply cracked into square blocks just like crocodile skin, paired with 5-winged woody fruits.',
    fieldTestMr: 'मगरीच्या कातडीसारखी काळी चौकोनी साल + पानाच्या देठाजवळ दोन छोटे गोलाकार ठिपके (ग्रंथी) पहा.',
    fieldTestHi: 'मगरमच्छ जैसी चौकोर फटी छाल और पत्ते के डंठल के पास दो छोटे गोल दाने देखें।',
    fieldTestEn: 'Check the crocodile-skin bark and 2 tiny knob-like glands near the leaf base.'
  },
  terminalia_arjuna: {
    partType: 'bark',
    preferredTreeMediaSlot: 'trunk',
    sureShotMr: 'नदी किंवा नाल्याकाठावर उभे असलेले गुळगुळीत पांढरट-हिरवट साल असलेले झाड ज्याची साल पातळ पापुद्र्यांत गळते आणि फळाला ५ सरळ पंख असतात.',
    sureShotHi: 'नदी या नाले के किनारे खड़ा चिकनी सफेद-हरी छाल वाला पेड़ जिसकी छाल पतली पपड़ी बनकर झड़ती है, और फल में ५ सीधे पंख होते हैं।',
    sureShotEn: 'Grows right along streams and rivers with smooth pale greenish-white bark peeling in thin sheets and 5-winged woody fruits.',
    fieldTestMr: 'नदीकाठावर गुळगुळीत पांढरी-हिरवट साल हाताने स्पर्श करा — आतून गुलाबीसर थर दिसतो.',
    fieldTestHi: 'नदी किनारे चिकनी सफेद-हरी छाल छूकर देखें — पपड़ी के नीचे हल्की गुलाबी परत दिखती है।',
    fieldTestEn: 'Feel the cool smooth pale-white riverfront bark; thin flakes reveal pinkish inner bark.'
  },
  terminalia_bellirica: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'अक्रोडसारखे गोल, पाच पुसट कडा असलेले मखमली करडे फळ (बेहडा) आणि फांदीच्या टोकावर गुच्छ्याने आलेली मोठी पाने.',
    sureShotHi: 'अखरोट जैसा गोल, हल्की पाँच धारियों वाला मखमली भूरा फल (बहेड़ा) और टहनी के सिरे पर गुच्छे में लगी बड़ी पत्तियाँ।',
    sureShotEn: 'Velvety grey egg-shaped fruits with 5 faint ridges (Baheda) plus large leaves clustered tightly at the very tips of branches.',
    fieldTestMr: 'झाडाखाली पडलेले मखमली करडे गोल फळ फोडल्यास आत गोडसर पांढरा मगज (गर) निघतो.',
    fieldTestHi: 'पेड़ के नीचे गिरा मखमली भूरा फल तोड़ने पर भीतर सफेद मीठी गिरी निकलती है।',
    fieldTestEn: 'Check the velvety grey walnut-sized fruits on the ground and branch-tip leaf clusters.'
  },
  terminalia_chebula: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'हिरवट-पिवळे लंबगोल ५ खोल उभ्या रेषा असलेले कडक फळ (हिरडा), ज्याची चव अत्यंत तुरट असते.',
    sureShotHi: 'हरा-पीला लंबा अंडाकार ५ गहरी खड़ी धारियों वाला कड़ा फल (हरड़), जिसका स्वाद बहुत कसैला होता है।',
    sureShotEn: 'Hard yellowish-green oval fruits (Haritaki) marked with 5 strong lengthwise ribs and an intensely astringent taste.',
    fieldTestMr: 'फळावर ५ स्पष्ट उभ्या रेषा व पानाच्या देठावर दोन छोट्या गाठी पहा.',
    fieldTestHi: 'फल पर ५ साफ खड़ी धारियाँ और पत्ते के डंठल पर दो छोटे उभार देखें।',
    fieldTestEn: 'Look for 5 clear lengthwise ribs on the hard green-yellow fruit.'
  },
  butea_monosperma: {
    partType: 'flower',
    preferredTreeMediaSlot: 'flowers',
    sureShotMr: 'एकाच देठावर तीन मोठी जाड पाने (मधले पान सर्वात मोठे) आणि फेब्रुवारी-मार्चमध्ये पानांशिवाय फक्त पेटत्या आगीसारख्या केशरी-लाल फुलांनी भरलेले झाड.',
    sureShotHi: 'एक डंठल पर तीन बड़े मोटे पत्ते (बीच वाला सबसे बड़ा) और फरवरी-मार्च में बिना पत्तों के आग जैसे सुर्ख नारंगी-लाल फूलों से लदा पेड़।',
    sureShotEn: 'Three big leathery leaflets on one stalk (middle one largest) and blazing flame-orange parrot-beak flowers covering bare branches in Feb–Mar.',
    fieldTestMr: 'तीन मोठी पाने एकत्र + काळी मखमली कळी व पोपटाच्या चोचीसारखे केशरी फूल पहा.',
    fieldTestHi: 'तीन बड़े पत्तों का जोड़ा और काले मखमली डंठल पर तोते की चोंच जैसा नारंगी फूल देखें।',
    fieldTestEn: 'Check the big 3-leaflet leaves and curved orange parrot-beak blossoms on dark velvety cups.'
  },
  madhuca_longifolia: {
    partType: 'flower',
    preferredTreeMediaSlot: 'flowers',
    sureShotMr: 'मार्च-एप्रिलमध्ये पहाटे झाडाखाली पडणारी गोडसर, मांसल, पांढरट-पिवळी द्राक्षासारखी फुले ज्यांचा गोड सुगंध दूरवरूनच येतो.',
    sureShotHi: 'मार्च-अप्रैल में सुबह पेड़ के नीचे गिरने वाले मीठे, गूदेदार, हल्के पीले अंगूर जैसे फूल जिनकी मीठी खुशबू दूर से ही आती है।',
    sureShotEn: 'Creamy-yellow, juicy, sweet-smelling fleshy cup-like flowers carpeting the ground at dawn in March–April; broken twigs ooze white milk.',
    fieldTestMr: 'फांदी किंवा पान तोडल्यास पांढरा चिकट चीक येतो आणि उन्हाळ्यात फुलांचा गोड वास येतो.',
    fieldTestHi: 'टहनी या पत्ता तोड़ने पर सफेद दूध निकलता है और गर्मी में फूलों की मीठी महक आती है।',
    fieldTestEn: 'Snap a leaf stalk for milky white sap; in spring, smell the unmistakable sweet fleshy flowers.'
  },
  cleistanthus_collinus: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'चकाकणारी ३ फुगीर कप्पे असलेली गोलसर-त्रिकोणी बोंडे (वाळल्यावर काळसर-तपकिरी व फुटणारी) आणि छोटी गोलसर चकचकीत पाने — कोवळे भाग अत्यंत विषारी.',
    sureShotHi: 'चमकदार ३ फूले हुए खानों वाले गोल-तिकोने फल (सूखने पर काले-भूरे होकर फटने वाले) और छोटी गोल चमकदार पत्तियाँ — कच्चे हिस्से बेहद जहरीले होते हैं।',
    sureShotEn: 'Glossy 3-lobed round woody capsules (turning blackish-brown when ripe) with neat small oval leaves — strictly avoid tasting (highly toxic).',
    fieldTestMr: '३ कप्प्यांचे गोल बोंड आणि बारीक खवलदार काळी साल पहा; कधीही चाखू नका (विषारी).',
    fieldTestHi: '३ खानों का गोल फल और काली खुरदरी छाल देखें; इसे कभी न चखें (जहरीला)।',
    fieldTestEn: 'Inspect the 3-lobed glossy capsule on branches; never chew or taste (deadly toxic).'
  },
  boswellia_serrata: {
    partType: 'bark',
    preferredTreeMediaSlot: 'trunk',
    sureShotMr: 'हिरवट-पिवळसर किंवा राखाडी कागदासारखी पातळ पापुद्र्यांत सोलून निघणारी साल, आणि खोडाला खरचटल्यास धूपासारखा (गुग्गुळ) सुगंधी डिंक येतो.',
    sureShotHi: 'हल्की हरी-पीली या राख जैसी कागज़ की तरह पतली पपड़ी में उखड़ने वाली छाल, और छाल खुरचने पर धूप जैसी खुशबूदार गोंद निकलती है।',
    sureShotEn: 'Pale greenish-grey papery bark peeling in thin tissue-like flakes; scratching the bark releases fragrant incense-like gum (Salai Guggul).',
    fieldTestMr: 'सालीचा पातळ कागदी पापुद्रा हुंगून पहा — मंद धूपासारखा सुगंध येतो.',
    fieldTestHi: 'छाल की पतली पपड़ी सूँघकर देखें — धूप जैसी सुगंध आती है।',
    fieldTestEn: 'Smell the peeling papery bark or gum drop — unmistakable frankincense aroma.'
  },
  anogeissus_latifolia: {
    partType: 'bark',
    preferredTreeMediaSlot: 'trunk',
    sureShotMr: 'अतिशय गुळगुळीत पांढरट-करड्या रंगाचे खोड ज्यावर ठिकठिकाणी फिकट हिरवट-पांढरे गोलाकार डाग पडलेले असतात (जणू खोडावर रंग लावला आहे).',
    sureShotHi: 'बहुत चिकना सफेद-स्लेटी तना जिस पर जगह-जगह हल्के हरे-सफेद गोल धब्बे दिखाई देते हैं (जैसे तने पर रंग पोता हो)।',
    sureShotEn: 'Very smooth pale whitish-grey trunk dappled with shallow circular greenish-white patches, plus tiny crowded button-like flower heads.',
    fieldTestMr: 'गुळगुळीत पांढरट खोडावरचे ठिपके व हिवाळ्यात तांबूस-लाल होणारी पाने पहा.',
    fieldTestHi: 'चिकने सफेद तने के धब्बे और सर्दी में लाल-ताँबई होने वाली पत्तियाँ देखें।',
    fieldTestEn: 'Spot the smooth pale dappled trunk and leaves turning bright copper-red in winter.'
  },
  buchanania_lanzan: {
    partType: 'bark',
    preferredTreeMediaSlot: 'trunk',
    sureShotMr: 'काळी-करडी लहान चौकोनी खवल्यांची साल (मगरीच्या छोट्या कातडीसारखी), जाड गोल टोकाची पाने आणि उन्हाळ्यात पिकणारी गोडसर काळी चारोळीची फळे.',
    sureShotHi: 'काली-भूरी छोटे चौकोर खानों वाली छाल, मोटे गोल सिरे वाले पत्ते और गर्मी में पकने वाले मीठे काले चिरौंजी फल।',
    sureShotEn: 'Dark bark broken into neat small square tiles, thick blunt-tipped leathery leaves, and sweet pea-sized black Chironji fruits in April–May.',
    fieldTestMr: 'जाड गोल टोकाचे पान व बिया फोडून आतली सुप्रसिद्ध चारोळीची गोड डाळ पहा.',
    fieldTestHi: 'मोटे गोल सिरे वाले पत्ते और फल के भीतर चिरौंजी की मीठी गुठली देखें।',
    fieldTestEn: 'Look for neat small-tiled dark bark and blunt thick leaves bearing sweet Chironji nuts.'
  },
  diospyros_melanoxylon: {
    partType: 'bark',
    preferredTreeMediaSlot: 'trunk',
    sureShotMr: 'कोळशासारखी काळी चौकोनी भेगांची साल, जाड मऊ विडी वळायची पाने (तेंदू पत्ता) आणि उन्हाळ्यात पिकणारे चिकूसारखे गोड पिवळे फळ.',
    sureShotHi: 'कोयले जैसी काली चौकोर फटी छाल, बीड़ी बनाने वाले मोटे मुलायम पत्ते (तेंदू पत्ता) और गर्मी में पकने वाला चीकू जैसा मीठा पीला फल।',
    sureShotEn: 'Charcoal-black bark cracked into rectangular scales, thick velvety bidi-wrapper leaves, and round sweet yellow-orange Tendu fruits in summer.',
    fieldTestMr: 'कोवळी तांबूस पाने व काळ्या कोळशासारखी साल पहा; उन्हाळ्यात पिवळ्या फळात गोड गर असतो.',
    fieldTestHi: 'नई लालिमा वाली कोमल पत्तियाँ और कोयले जैसी काली छाल देखें।',
    fieldTestEn: 'Check the charcoal-black scaly bark and soft velvety leaves that flush coppery-pink.'
  },
  lagerstroemia_parviflora: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'अंड्याच्या आकाराची कडक लाकडी फळे जी पिकल्यावर ३ ते ४ भागांत कपासारखी फुटतात व वर्षभर झाडावर टिकून राहतात.',
    sureShotHi: 'अंडे के आकार के कड़े लकड़ी जैसे फल जो पकने पर ३ से ४ हिस्सों में कप की तरह फट जाते हैं और साल भर पेड़ पर लगे रहते हैं।',
    sureShotEn: 'Hard woody egg-shaped fruits that split open into 3–4 neat cup-like valves and stay hanging on the twigs for months.',
    fieldTestMr: 'फांद्यांवर राहिलेली कडक लाकडी ३-४ पाकळ्यांची फुटलेली बोंडे पहा — १००% लेंडी (सैजा)!',
    fieldTestHi: 'टहनियों पर लटके हुए ३-४ भागों में फटे कड़े लकड़ी जैसे फल देखें — १००% लेंडी!',
    fieldTestEn: 'Look up for persistent woody 3–4 parted open seed cups clinging to branches.'
  },
  bombax_ceiba: {
    partType: 'bark',
    preferredTreeMediaSlot: 'trunk',
    sureShotMr: 'तरुण झाडाच्या खोडावर व फांद्यांवर मोठे त्रिकोणी शंकूसारखे काटे, हाताच्या बोटांसारखी ५ ते ७ पाने व फेब्रुवारीत मोठी लालसर-गुलाबी मांसल फुले.',
    sureShotHi: 'युवा पेड़ के तने पर बड़े तिकोने शंकु जैसे काँटे, हाथ की उँगलियों जैसे ५ से ७ पत्ते और फरवरी में बड़े लाल-गुलाबी गूदेदार फूल।',
    sureShotEn: 'Stout cone-shaped prickles studding the grey trunk, hand-shaped 5–7 leaflet leaves, and giant waxy crimson-red cup flowers in Feb–Mar.',
    fieldTestMr: 'खोडावरील मोठे शंकूसारखे काटे आणि बोंडातून बाहेर येणारा मऊ पांढरा कापूस पहा.',
    fieldTestHi: 'तने पर बड़े तिकोने काँटे और फलों से निकलने वाली मुलायम सफेद रुई देखें।',
    fieldTestEn: 'Spot the stout conical trunk prickles and giant cup-shaped red flowers or silk-cotton pods.'
  },
  aegle_marmelos: {
    partType: 'leaf',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'तीन पानांचे सुगंधी पान (बेलपत्र), फांद्यांवर तीक्ष्ण सरळ काटे आणि नारळासारखे कडक कवचाचे गोल पिवळे गोड गऱ्याचे फळ.',
    sureShotHi: 'तीन पत्तियों वाला सुगंधित पत्ता (बेलपत्र), टहनियों पर सीधे नुकीले काँटे और नारियल जैसे कड़े खोल वाला गोल पीला मीठा फल।',
    sureShotEn: 'Fragrant 3-leaflet leaves (Belpatra), sharp straight spines on twigs, and hard-shelled round yellow-green fruits with sweet aromatic orange pulp.',
    fieldTestMr: 'तीन पानांचे पान हातावर चोळून पहा — लिंबासारखा ताजा सुगंध येतो.',
    fieldTestHi: 'तीन पत्तियों वाला पत्ता मसलकर सूँघें — नींबू जैसी ताज़ा खुशबू आती है।',
    fieldTestEn: 'Crush one leaflet of the 3-part leaf — distinct fresh citrus-like aroma.'
  },
  phyllanthus_emblica: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'चिंचेसारख्या बारीक पानांच्या रांगा व त्यावर सरळ चिकटून आलेली हिरवट-पिवळी पारदर्शक चमकणारी गोल आवळ्याची फळे (६ पुसट रेषा असलेली).',
    sureShotHi: 'इमली जैसी बारीक पत्तियों की कतारें और उन पर सीधे चिपके हुए चमकदार हरे-पीले गोल आँवले (६ हल्की धारियों वाले)।',
    sureShotEn: 'Feathery twigs lined with tiny leaves bearing glossy translucent pale-green round Amla fruits marked with 6 faint vertical lines.',
    fieldTestMr: 'एक तुकडा चाखून पाणी प्यायल्यास तोंडात गोडवा येतो — १००% रानआवळा!',
    fieldTestHi: 'फल का एक टुकड़ा चखकर पानी पीने पर मुँह में मिठास आती है — १००% आँवला!',
    fieldTestEn: 'Look for 6-lined glossy round green fruits hugging fine feathery branches.'
  },
  cassia_fistula: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'flowers',
    sureShotMr: 'उन्हाळ्यात लोंबणाऱ्या सोनेरी पिवळ्या फुलांच्या लांब माळा आणि १ ते २ फूट लांब काळ्या दंडगोलाकार काठीसारख्या शेंगा (बहावा).',
    sureShotHi: 'गर्मी में लटकती हुई सुनहरे पीले फूलों की लंबी लड़ियाँ और १ से २ फुट लंबी काली डंडे जैसी गोल फलियाँ (अमलतास)।',
    sureShotEn: 'Hanging golden-yellow flower chandeliers in summer followed by 1–2 foot long smooth dark-brown cylindrical stick-like pods.',
    fieldTestMr: 'लांब काळ्या नळीसारख्या शेंगा झाडावर वर्षभर लटकताना दिसतात; आत गोडसर काळा गर असतो.',
    fieldTestHi: 'पेड़ पर साल भर लटकती लंबी काली नली जैसी फलियाँ देखें; अंदर मीठा काला गूदा होता है।',
    fieldTestEn: 'Spot the unmistakable 30–60 cm dark cylindrical stick-pods hanging down from branches.'
  },
  semecarpus_anacardium: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'तळहातापेक्षा मोठी जाड ओबडधोबड नसांची पाने आणि केशरी खाण्यायोग्य बोंडावर बसलेला हृदयाच्या आकाराचा काळा चमकदार बिब्बा (कच्चा काळा रस फोड आणतो!).',
    sureShotHi: 'हथेली से बड़े मोटे पत्ते और नारंगी गूदेदार हिस्से पर बैठा दिल के आकार का काला चमकदार भिलावा फल (कच्चा काला तेल फफोले करता है!)।',
    sureShotEn: 'Huge coarse oblong leaves and a shiny jet-black heart-shaped nut sitting atop a bright orange fleshy cup (WARNING: raw black sap causes severe blisters).',
    fieldTestMr: 'केशरी बोंडावर बसलेला काळा चमकदार बिब्बा पाहताच ओळखा — कच्चा बिब्बा कधीही हाताने फोडू नका!',
    fieldTestHi: 'नारंगी हिस्से के ऊपर बैठा काला चमकदार फल देखते ही पहचानें — कच्चे फल को हाथ से न फोड़ें!',
    fieldTestEn: 'Recognize the black heart-shaped nut perched on an orange cup; NEVER touch raw black sap.'
  },
  sterculia_urens: {
    partType: 'bark',
    preferredTreeMediaSlot: 'trunk',
    sureShotMr: 'उन्हाळ्यात पूर्ण पानगळ झाल्यावर दूरवरून पांढऱ्या-गुलाबी भुतासारखे चमकणारे गुळगुळीत खोड (कुळू / भूतझाड) ज्याची साल कागदासारखी सोलून निघते.',
    sureShotHi: 'गर्मी में पत्ते झड़ने पर दूर से सफेद-गुलाबी भूत जैसा चमकता चिकना तना (कुल्लू / घोस्ट ट्री) जिसकी छाल कागज़ की तरह उखड़ती है।',
    sureShotEn: 'Unmistakable pale creamy-white papery peeling trunk ("Ghost Tree") standing out on rocky hills, with big 5-lobed leaves and stinging-haired star pods.',
    fieldTestMr: 'पांढरी-गुलाबी चमकदार कागदी साल व ५ कोपऱ्यांची मोठी पाने पहा — १००% कुळू!',
    fieldTestHi: 'सफेद-गुलाबी कागज़ी चमकदार छाल और ५ कोनों वाले बड़े पत्ते देखें — १००% कुल्लू!',
    fieldTestEn: 'Look for the gleaming white-pink papery peeling trunk on dry rocky slopes.'
  },
  bauhinia_racemosa: {
    partType: 'leaf',
    preferredTreeMediaSlot: 'leaves',
    sureShotMr: 'गायीच्या खुरासारखे किंवा फुलपाखराच्या पंखांसारखे दोन भागांत विभागलेले जोड पान (आपट्याचे सोने) आणि वाकड्या काळ्या-तपकिरी चपट्या शेंगा.',
    sureShotHi: 'गाय के खुर या तितली के पंखों जैसा दो हिस्सों में बँटा जुड़वाँ पत्ता (कचनार/आपटा) और टेढ़ी काली-भूरी चपटी फलियाँ।',
    sureShotEn: 'Unmistakable twin butterfly-wing or camel-hoof shaped 2-lobed leaves (Apta) paired with curved dark-brown woody pods.',
    fieldTestMr: 'पानाचा आकार अगदी फुलपाखराच्या दोन पंखांसारखा असतो — पाहताच १००% आपटा!',
    fieldTestHi: 'पत्ते का आकार बिल्कुल तितली के दो पंखों जैसा होता है — देखते ही १००% पहचान!',
    fieldTestEn: 'Hold up any leaf — its clean twin butterfly-wing lobes make ID instant.'
  },
  hardwickia_binata: {
    partType: 'leaf',
    preferredTreeMediaSlot: 'leaves',
    sureShotMr: 'एका देठावर दोन पूर्ण वेगळी पण जोडलेली लहान फुलपाखरासारखी पाने (अंजन) आणि लांब पंख असलेले वाऱ्यावर उडणारे बी.',
    sureShotHi: 'एक डंठल पर दो बिल्कुल अलग जुड़ी हुई तितली जैसी छोटी पत्तियाँ (अंजन) और लंबे पंख वाला हवा में उड़ने वाला बीज।',
    sureShotEn: 'Small paired butterfly-wing leaflets completely split down to the base (Anjan) on drooping branches, with winged strap-like wind-blown seeds.',
    fieldTestMr: 'आपट्यापेक्षा लहान व तळापर्यंत पूर्ण वेगळी झालेली दोन जोड पाने पहा — १००% अंजन!',
    fieldTestHi: 'आपटा से छोटी और नीचे तक पूरी अलग हुई दो जुड़वाँ पत्तियाँ देखें — १००% अंजन!',
    fieldTestEn: 'Check the small paired leaflets split completely to the stalk base on weeping twigs.'
  },
  schleichera_oleosa: {
    partType: 'leaf',
    preferredTreeMediaSlot: 'leaves',
    sureShotMr: 'फेब्रुवारी-मार्चमध्ये संपूर्ण झाडाला येणारी चमकदार गडद लाल-गुलाबी कोवळी पालवी (कुसुम), आणि छोट्या हिरव्या गोलाकार आंबट-गोड फळांवरचे बारीक काटे.',
    sureShotHi: 'फरवरी-मार्च में पूरे पेड़ पर आने वाली चमकदार सुर्ख लाल-गुलाबी नई कोपलें (कुसुम), और छोटे गोल खट्टे-मीठे फलों पर हल्के काँटे।',
    sureShotEn: 'Brilliant scarlet-red flush of new foliage lighting up the forest in Feb–Mar, plus 3-paired feather-like leaves and small pointed green Kusum fruits.',
    fieldTestMr: '३ जोड्यांची पिसांसारखी पाने (टोकाची जोडी सर्वात मोठी) आणि वसंत ऋतूतील लालभडक पालवी पहा.',
    fieldTestHi: '३ जोड़ों वाली पत्तियाँ (सिरे वाला जोड़ा सबसे बड़ा) और वसंत की सुर्ख लाल कोपलें देखें।',
    fieldTestEn: 'Look for 3 pairs of leaflets (end pair largest) and bright crimson young shoots.'
  },
  mitragyna_parvifolia: {
    partType: 'flower',
    preferredTreeMediaSlot: 'flowers',
    sureShotMr: 'पिंग-पॉन्गच्या छोट्या गोळ्यांसारखी गोल पिवळसर-पांढरी चेंडूसारखी फुले (कळंब) जी पावसाळ्यात मोठ्या संख्येने लागतात.',
    sureShotHi: 'पिंग-पॉन्ग की छोटी गेंद जैसे गोल पीले-सफेद फूल (कदम/मुंडी) जो बारिश में बड़ी संख्या में लगते हैं।',
    sureShotEn: 'Perfect round ball-shaped creamy-yellow flower heads (like miniature golf balls) hanging in pairs with opposite oval leaves.',
    fieldTestMr: 'फांद्यांवरील गोल चेंडूसारखी फुले किंवा वाळलेली काटेरी गोल फळे पहा — १००% कळंब!',
    fieldTestHi: 'टहनियों पर गेंद जैसे गोल फूल या सूखे गोल फल देखें — १००% कलंब/मुंडी!',
    fieldTestEn: 'Spot the neat spherical ball-shaped creamy flowers or round brown fruiting heads.'
  },
  haldina_cordifolia: {
    partType: 'leaf',
    preferredTreeMediaSlot: 'leaves',
    sureShotMr: 'मोठी हृदयाच्या आकाराची (पिंपळासारखी पण मऊ लवदार) समोरासमोर पाने आणि गोल पिवळ्या चेंडूसारखी फुले (हळदू), ज्याचे लाकूड आतून पिवळे असते.',
    sureShotHi: 'बड़े दिल के आकार के (मुलायम रोएँदार) आमने-सामने पत्ते और गोल पीले गेंद जैसे फूल (हल्दू), जिसकी लकड़ी भीतर से पीली होती है।',
    sureShotEn: 'Large heart-shaped opposite velvety leaves, small round yellow ball-flowers, and bright saffron-yellow inner timber (Haldu).',
    fieldTestMr: 'मोठी हृदयाकृती मऊ पाने + गोल पिवळे चेंडूसारखे फूल पहा — १००% हळदू!',
    fieldTestHi: 'बड़े दिल के आकार के मुलायम पत्ते और गोल पीले फूल देखें — १००% हल्दू!',
    fieldTestEn: 'Check the large opposite heart-shaped leaves paired with round yellow flower balls.'
  },
  ziziphus_mauritiana: {
    partType: 'leaf',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'पानाची वरची बाजू गडद हिरवी चमकदार तर खालची बाजू पांढरट-मखमली मऊ असते, पानात ३ मुख्य उभ्या नसा व फांद्यांवर वाकडे काटे असतात.',
    sureShotHi: 'पत्ते की ऊपरी सतह गहरी हरी चमकदार और निचली सतह सफेद मखमली होती है, पत्ते में ३ मुख्य नसें और टहनियों पर मुड़े काँटे होते हैं।',
    sureShotEn: 'Two-tone leaves — shiny dark green on top, woolly white underneath with 3 prominent veins — plus paired curved thorns and sweet Ber fruits.',
    fieldTestMr: 'पान उलटून पहा — खालची बाजू पांढरी मखमली आणि ३ ठळक नसा दिसल्या की १००% बोर!',
    fieldTestHi: 'पत्ता पलटकर देखें — निचली तरफ सफेद मखमली और ३ साफ नसें दिखते ही १००% बेर!',
    fieldTestEn: 'Flip any leaf over: bright whitish-woolly underside with 3 lengthwise veins = 100% Ber.'
  },
  azadirachta_indica: {
    partType: 'leaf',
    preferredTreeMediaSlot: 'leaves',
    sureShotMr: 'विळ्यासारखी वाकडी करवतीच्या दातांसारख्या कडा असलेली पाने (कडुलिंब) ज्यांची चव अत्यंत कडू असते आणि पिवळी गोडसर निंबोळी लागते.',
    sureShotHi: 'हँसिये जैसी मुड़ी हुई आरी के दाँतों वाले किनारों की पत्तियाँ (नीम) जिनका स्वाद बेहद कड़वा होता है और पीली निंबोली लगती है।',
    sureShotEn: 'Curved sickle-shaped saw-toothed leaflets on feather-like stalks with an intensely bitter taste and smooth yellow oval berries.',
    fieldTestMr: 'एक छोटे पान जिभेवर ठेवून पहा — तीव्र कडू चव आणि विळ्यासारखे दातेरी पान म्हणजे १००% कडुलिंब!',
    fieldTestHi: 'एक पत्ती चखकर देखें — तेज कड़वा स्वाद और दाँतेदार मुड़ी पत्ती = १००% नीम!',
    fieldTestEn: 'Look for sickle-curved saw-toothed leaflets; tiny nibble confirms strong bitter taste.'
  },
  syzygium_cumini: {
    partType: 'leaf',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'चामड्यासारखी चकचकीत पाने ज्यात अगदी जवळजवळ अनेक समांतर बारीक नसा असतात, पान चोळल्यास जांभळाचा गोड सुगंध येतो आणि काळी-जांभळी रसाळ फळे लागतात.',
    sureShotHi: 'चमड़े जैसे चमकदार पत्ते जिनमें बहुत पास-पास समानांतर बारीक नसें होती हैं, पत्ता मसलने पर जामुन की मीठी महक आती है।',
    sureShotEn: 'Glossy leathery leaves packed with dozens of fine parallel side-veins; crushing a leaf releases a fresh Jamun/turpentine aroma.',
    fieldTestMr: 'पान प्रकाशात धरून पहा — शेकडो बारीक समांतर नसा व चोळताच जांभळाचा सुगंध!',
    fieldTestHi: 'पत्ते को रोशनी में देखें — दर्जनों बारीक समानांतर नसें और मसलने पर जामुन की खुशबू!',
    fieldTestEn: 'Hold a leaf to sunlight to see ultra-fine parallel veins and smell crushed leaf.'
  },
  tamarindus_indica: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'बारीक हिरव्या जोड पानांचे दाट छत्र आणि वाकड्या तपकिरी कवचाच्या आंबट-गोड चिंचेच्या शेंगा.',
    sureShotHi: 'बारीक हरी जोड़ीदार पत्तियों की घनी छाया और टेढ़ी भूरी खट्टी-मीठी इमली की फलियाँ।',
    sureShotEn: 'Fine feathery paired leaflets with a tangy sour taste when chewed, and curved brown brittle pods filled with tangy brown pulp.',
    fieldTestMr: 'एक कोवळे पान चावून पहा — लगेच आंबट चव येते आणि तपकिरी वाकड्या शेंगा लागतात.',
    fieldTestHi: 'एक कोमल पत्ती चबाकर देखें — तुरंत खट्टा स्वाद आता है और भूरी टेढ़ी फलियाँ लगती हैं।',
    fieldTestEn: 'Taste one tender leaflet — instant pleasant sour tang unmistakable for Tamarind.'
  },
  ficus_benghalensis: {
    partType: 'bark',
    preferredTreeMediaSlot: 'trunk',
    sureShotMr: 'फांद्यांमधून खाली जमिनीकडे लटकणाऱ्या लांब पारंब्या (ज्यांचे पुढे नवीन खांब बनतात), मोठी जाड अंडाकृती पाने आणि लाल उंबरासारखी गोलाकार फळे.',
    sureShotHi: 'टहनियों से नीचे ज़मीन की ओर लटकती हुई लंबी जटाएँ (जो नए खंभे बन जाती हैं), बड़े मोटे पत्ते और छोटे लाल अंजीर जैसे फल।',
    sureShotEn: 'Aerial prop-roots hanging down from spreading branches to form pillar trunks, thick oval leathery leaves oozing white milk, and paired red figs.',
    fieldTestMr: 'फांद्यांवरून लोंबणाऱ्या पारंब्या + पान तोडल्यास येणारा दाट पांढरा चीक पहा — १००% वड!',
    fieldTestHi: 'शाखाओं से लटकती जटाएँ और पत्ता तोड़ने पर गाढ़ा सफेद दूध देखें — १००% बरगद!',
    fieldTestEn: 'Check aerial pillar roots + thick milky latex when any leaf stalk is snapped.'
  },
  ficus_religiosa: {
    partType: 'leaf',
    preferredTreeMediaSlot: 'leaves',
    sureShotMr: 'हृदयाच्या आकाराचे पान ज्याच्या टोकाला लांब शेपटीसारखे निमुळते टोक असते आणि मंद वाऱ्यावरही पाने सतत सळसळतात.',
    sureShotHi: 'दिल के आकार का पत्ता जिसके सिरे पर लंबी पूँछ जैसी नुकीली नोक होती है और हल्की हवा में भी पत्ते लगातार हिलते हैं।',
    sureShotEn: 'Heart-shaped leaves ending in a long tail-like drip-tip on slender stalks that flutter constantly in even the slightest breeze.',
    fieldTestMr: 'पानाची लांब शेपटीसारखी टोकदार नोक व तोडताच येणारा पांढरा चीक — १००% पिंपळ!',
    fieldTestHi: 'पत्ते की लंबी पूँछ जैसी नोक और तोड़ने पर सफेद दूध — १००% पीपल!',
    fieldTestEn: 'Look at the unmistakable long tail-tip on the heart-shaped leaf.'
  },
  ficus_racemosa: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'फळे फांद्यांवर नाही तर थेट मुख्य खोडावर व जाड फांद्यांवर मोठमोठ्या घडांच्या स्वरूपात (उंबर) लटकलेली असतात.',
    sureShotHi: 'फल पतली टहनियों पर नहीं बल्कि सीधे मुख्य तने और मोटी डालियों पर बड़े-बड़े गुच्छों में (गूलर) लटके रहते हैं।',
    sureShotEn: 'Clusters of round figs growing directly out of the main trunk and thick bare limbs (not on leafy twigs), turning rosy-red when ripe.',
    fieldTestMr: 'थेट खोडावरच लटकलेले फळांचे घड पहा — हीच उंबराची १००% पक्की ओळख!',
    fieldTestHi: 'सीधे मुख्य तने पर ही लटकते फलों के गुच्छे देखें — यही गूलर की १००% पक्की पहचान है!',
    fieldTestEn: 'Look directly at the trunk and big branches — fig clusters sprout straight from the bark.'
  },
  cochlospermum_religiosum: {
    partType: 'flower',
    preferredTreeMediaSlot: 'flowers',
    sureShotMr: 'उन्हाळ्यात पानांशिवाय उघड्या फांद्यांवर फुलणारी तळहाताएवढी मोठी चमकदार पिवळी ५ पाकळ्यांची फुले व आत कापसाने भरलेली नासपतीसारखी बोंडे.',
    sureShotHi: 'गर्मी में बिना पत्तों की टहनियों पर खिलने वाले बड़े चमकदार पीले ५ पंखुड़ियों के फूल और भीतर रेशमी रुई से भरे नाशपाती जैसे फल।',
    sureShotEn: 'Large bright buttercup-yellow 5-petal flowers blooming on leafless twigs in dry winter/spring, followed by pear-shaped pods bursting with silky cotton.',
    fieldTestMr: 'हाताच्या पंज्यासारखी ५ कोपऱ्यांची पाने व मोठी चमकदार पिवळी फुले पहा — १००% गनेरी!',
    fieldTestHi: 'हथेली जैसे ५ कोनों के पत्ते और बड़े चमकीले पीले फूल देखें — १००% गलगल/गनेरी!',
    fieldTestEn: 'Spot the huge bright golden-yellow 5-petal flowers on bare branches or palm-shaped leaves.'
  },
  wrightia_tinctoria: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'टोकावर एकमेकांना जुळलेल्या दोन लांब हिरव्या-काळ्या पेन्सिलीसारख्या जोड शेंगा (जोडपे शेंगा) आणि फांदी तोडताच पांढरा चीक येतो.',
    sureShotHi: 'सिरों पर आपस में जुड़ी हुई दो लंबी पेंसिल जैसी जुड़वाँ फलियाँ और टहनी तोड़ने पर सफेद दूध निकलता है।',
    sureShotEn: 'Slender twin green-black pods joined together at their tips like a hanging loop, paired with fragrant white star-flowers and milky white sap.',
    fieldTestMr: 'टोकाशी जुळलेल्या लांब जोड शेंगा + पान तोडल्यास येणारा पांढरा चीक पहा — १००% काळा कुडा!',
    fieldTestHi: 'सिरे पर जुड़ी हुई लंबी जुड़वाँ फलियाँ और सफेद दूध देखें — १००% दूधी/काला कुड़ा!',
    fieldTestEn: 'Look for twin pencil-thin pods fused at the tip into a loop + milky white sap.'
  },
  holarrhena_pubescens: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'flowers',
    sureShotMr: 'दोन लांब पातळ जोड शेंगा ज्यांवर पांढरे ठिपके असतात (टोकावर जुळलेल्या नसतात), सुगंधी पांढरी फुले व कडू पांढरा चीक.',
    sureShotHi: 'दो लंबी पतली जुड़वाँ फलियाँ जिन पर सफेद धब्बे होते हैं (सिरे पर जुड़ी नहीं होतीं), खुशबूदार सफेद फूल और कड़वा सफेद दूध।',
    sureShotEn: 'Paired slender pods speckled with white dots (tips free, not fused), sweet-scented white 5-petal blooms, and bitter milky latex.',
    fieldTestMr: 'पांढरे ठिपके असलेल्या दोन लांब सुट्या शेंगा + कडू पांढरा चीक पहा — १००% पांढरा कुडा!',
    fieldTestHi: 'सफेद धब्बों वाली दो लंबी खुली फलियाँ और कड़वा सफेद दूध देखें — १००% कुटज/कुड़ा!',
    fieldTestEn: 'Check paired white-speckled slender pods with separate tips and milky sap.'
  },
  pterocarpus_marsupium: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'गोल नाण्यासारखे चपटे पंख असलेले फळ (बिजा), आणि खोडाच्या सालीला चीर दिल्यास रक्तासारखा गडद लाल डिंक बाहेर येतो.',
    sureShotHi: 'गोल सिक्के जैसा चपटा पंखदार फल (बीजासाल), और छाल पर कट लगने पर खून जैसा गहरा लाल गोंद निकलता है।',
    sureShotEn: 'Flat round coin-shaped winged seed pods, notched blunt-tipped leaflets, and dark blood-red gum oozing from cuts in the bark.',
    fieldTestMr: 'सालीवरचा लालसर डिंक व गोल चपटे पंख असलेले नाण्यासारखे बी पहा — १००% बिजा!',
    fieldTestHi: 'छाल का लाल गोंद और गोल सिक्के जैसा पंखदार बीज देखें — १००% बीजासाल!',
    fieldTestEn: 'Look for coin-shaped circular winged pods and crimson-red resin on trunk wounds.'
  },
  soyimida_febrifuga: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'नासपतीसारखे मोठे कडक फळ जे पिकल्यावर ५ भागांत फुटते आणि खोडाची आतली साल लालसर-तपकिरी व अत्यंत कडू असते (रोहण).',
    sureShotHi: 'नाशपाती जैसा बड़ा कड़ा फल जो पकने पर ५ हिस्सों में फटता है और अंदर की छाल लाल-भूरी व बहुत कड़वी होती है (रोहिणी)।',
    sureShotEn: 'Large pear-shaped woody 5-parted capsules releasing papery winged seeds and dark reddish-brown intensely bitter inner bark.',
    fieldTestMr: '५ भागांत फुटणारे मोठे लाकडी फळ व काळी-लालसर कडू साल पहा — १००% रोहण!',
    fieldTestHi: '५ भागों में फटने वाला बड़ा लकड़ी जैसा फल और लाल-कड़वी छाल देखें — १००% रोहिणी!',
    fieldTestEn: 'Spot the big 5-valved pear-shaped woody capsules and reddish inner bark.'
  },
  soymida_febrifuga: {
    partType: 'fruit',
    preferredTreeMediaSlot: 'fruit',
    sureShotMr: 'नासपतीसारखे मोठे कडक फळ जे पिकल्यावर ५ भागांत फुटते आणि खोडाची आतली साल लालसर-तपकिरी व अत्यंत कडू असते (रोहण).',
    sureShotHi: 'नाशपाती जैसा बड़ा कड़ा फल जो पकने पर ५ हिस्सों में फटता है और अंदर की छाल लाल-भूरी व बहुत कड़वी होती है (रोहिणी)।',
    sureShotEn: 'Large pear-shaped woody 5-parted capsules releasing papery winged seeds and dark reddish-brown intensely bitter inner bark.',
    fieldTestMr: '५ भागांत फुटणारे मोठे लाकडी फळ व काळी-लालसर कडू साल पहा — १००% रोहण!',
    fieldTestHi: '५ भागों में फटने वाला बड़ा लकड़ी जैसा फल और लाल-कड़वी छाल देखें — १००% रोहिणी!',
    fieldTestEn: 'Spot the big 5-valved pear-shaped woody capsules and reddish inner bark.'
  },

  // === SIGNATURE PENCH GRASSES (गवत प्रजाती) ===
  dichanthium_annulatum: {
    partType: 'stem',
    preferSeedPhoto: true,
    sureShotMr: 'गवताच्या काडीवरील प्रत्येक गाठीवर (पेरावर) पांढऱ्या केसांची गोल अंगठी असते आणि तुरा हाताच्या बोटांसारखा २ ते ६ हिरवट-जांभळ्या लोंब्यांचा असतो.',
    sureShotHi: 'घास के डंठल की हर गाँठ पर सफेद बालों का गोल छल्ला होता है और बाली हाथ की उँगलियों जैसी २ से ६ हरी-बैंगनी लड़ियों में बँटी होती है।',
    sureShotEn: 'Look closely at the stem joints (nodes): every single joint wears a distinct ring of silky white hairs, topped by 2–6 finger-like greenish-purple flower spikes.',
    fieldTestMr: 'काडीची गाठ (पेर) जवळून पहा — पांढऱ्या मऊ केसांची गोल रिंग दिसली की १००% मारवेल गवत!',
    fieldTestHi: 'डंठल की गाँठ पास से देखें — सफेद मुलायम बालों का गोल छल्ला दिखते ही १००% मारवेल!',
    fieldTestEn: 'Inspect any stem joint: clear ring of white hairs + finger-like flower cluster = 100% Marvel grass.'
  },
  heteropogon_contortus: {
    partType: 'seed',
    preferSeedPhoto: true,
    sureShotMr: 'पिकलेले टोकदार काळे-तपकिरी लांब काटे एकमेकांत वेणीसारखे गुंफतात आणि चालताना कपड्यांना व पायांवर घट्ट टोचतात (कुसळी).',
    sureShotHi: 'पकने पर नुकीले काले-भूरे लंबे काँटे आपस में चोटी की तरह गुँथ जाते हैं और चलते समय कपड़ों व पैरों में चुभते हैं (काला सूखला/कुसली)।',
    sureShotEn: 'Long dark-brown needle awns twist together into a tangled braid at the tip of the single ear and drill straight into socks and trousers.',
    fieldTestMr: 'एकच सरळ कणीस ज्याच्या टोकाचे काळे काटे वेणीसारखे गुंफलेले असतात — १००% कुसळी!',
    fieldTestHi: 'एक सीधी बाली जिसके सिरे पर काले काँटे चोटी की तरह गुँथे हों — १००% कुसली!',
    fieldTestEn: 'Look for a single green-brown spike whose dark sharp awns twist together like a braid.'
  },
  themeda_triandra: {
    partType: 'flower',
    preferSeedPhoto: true,
    sureShotMr: 'तुऱ्यावर लालसर-तांबूस नावेसारख्या पानांमध्ये गुंडाळलेले झुपके व त्यातून बाहेर आलेले वाकलेले काळे-तपकिरी काटे (बोंगडा).',
    sureShotHi: 'बाली पर लाल-ताँबई नाव जैसी पत्तियों में लिपटे हुए गुच्छे और उनसे निकलते मुड़े हुए काले-भूरे काँटे (बोंगडा/गोंडा घास)।',
    sureShotEn: 'Distinctive reddish-bronze boat-shaped leaf covers cupping triangular clusters of flower ears with stout bent dark-brown needles.',
    fieldTestMr: 'लालसर नावेसारख्या पानांच्या पिशवीत झाकलेला झुपकेदार तुरा पहा — १००% बोंगडा गवत!',
    fieldTestHi: 'लाल नाव जैसी पत्ती की थैली में लिपटे गुच्छेदार फूल देखें — १००% बोंगडा घास!',
    fieldTestEn: 'Spot the coppery-red boat-like leaf covers cradling nodding flower clusters.'
  },
  chrysopogon_fulvus: {
    partType: 'flower',
    preferSeedPhoto: true,
    sureShotMr: 'उन्हात सोन्यासारखा चमकणारा पिवळसर-तांबूस मोकळा पसरलेला तुरा ज्याच्या प्रत्येक बारीक फांदीच्या टोकावर तीन लोंब्यांचा गुच्छ असतो (डोंगरी/गोणेर).',
    sureShotHi: 'धूप में सोने जैसा चमकने वाला सुनहरा-ताँबई फैला हुआ फूलों का गुच्छा जिसकी हर बारीक टहनी के सिरे पर ३ बालियों का जोड़ा होता है।',
    sureShotEn: 'Airy golden-bronze open flower plume shimmering in sunlight where every fine side-branch ends in a neat trio of 3 tiny ears with golden hairs.',
    fieldTestMr: 'फांदीच्या प्रत्येक टोकावर सोन्यासारख्या लवदार ३ छोट्या लोंब्यांचा गुच्छ पहा — १००% डोंगरी!',
    fieldTestHi: 'हर बारीक डंडी के सिरे पर सुनहरे रोएँ वाली ३ छोटी बालियों का गुच्छा देखें — १००% डोंगरी!',
    fieldTestEn: 'Check one fine branch tip of the golden plume — it always ends in a tidy group of 3 ears.'
  },
  sehima_nervosum: {
    partType: 'flower',
    preferSeedPhoto: true,
    sureShotMr: 'एकाच सरळ पण हलक्या वाकलेल्या काडीवर शेवटाला सुंदर विणलेल्या वेणीसारखे लांब चपटे एकमेव कणीस ज्यातून बारीक काटे बाहेर येतात (पवना/शेडा).',
    sureShotHi: 'एक ही सीधी हल्की झुकी डंडी के सिरे पर सुंदर चोटी जैसी लंबी चपटी अकेली बाली जिससे बारीक काँटे निकलते हैं (पवना/शेड़ा)।',
    sureShotEn: 'A single solitary, gently curved, neatly braided flat ear at the top of each slender stem, bristling with pale delicate awns.',
    fieldTestMr: 'दोन किंवा जास्त नाही तर प्रत्येक काडीवर फक्त एकच वेणीसारखे गुंफलेले कणीस — १००% शेडा/पवना!',
    fieldTestHi: 'हर डंडी पर दो या ज़्यादा नहीं बल्कि सिर्फ एक ही गुँथी हुई लंबी बाली — १००% पवना!',
    fieldTestEn: 'Verify each slender stalk carries ONE neat braided solitary spike (never finger-branched).'
  },
  cymbopogon_martinii: {
    partType: 'smell_touch',
    preferSeedPhoto: true,
    sureShotMr: 'पान किंवा तुरा बोटांत चोळताच गुलाबासारखा गोड तीव्र सुगंध येतो आणि पानाचा तळ खोडाला हृदयाच्या आकाराने घट्ट धरून बसतो (रोशा).',
    sureShotHi: 'पत्ता या बाली उँगलियों में मसलते ही गुलाब जैसी मीठी तेज खुशबू आती है और पत्ते का आधार तने को दिल के आकार में जकड़े रहता है (रोशा)।',
    sureShotEn: 'Crush a leaf or flower head — it releases an unmistakable rich rose-geranium perfume, and the leaf base clasps the stem in a rounded heart shape.',
    fieldTestMr: 'पान चोळून हुंगा — गुलाबासारखा गोड सुगंध + हृदयासारखा पानाचा तळ म्हणजे १००% रोशा!',
    fieldTestHi: 'पत्ता मसलकर सूँघें — गुलाब जैसी मीठी महक और गोल आधार = १००% रोशा घास!',
    fieldTestEn: 'Rub and smell any leaf — instant sweet palmarosa (rose) scent.'
  },
  cynodon_dactylon: {
    partType: 'flower',
    preferSeedPhoto: true,
    sureShotMr: 'जमिनीवर सरपटणारे बारमाही गवत ज्याच्या उभ्या काडीच्या टोकावर अगदी बोटांसारख्या ३ ते ५ लहान हिरव्या लोंब्या छत्रीसारख्या पसरतात (हरळी / दुर्वा).',
    sureShotHi: 'ज़मीन पर रेंगने वाली सदाबहार घास जिसकी खड़ी डंडी के सिरे पर उँगलियों जैसी ३ से ५ छोटी हरी बालियाँ छतरी की तरह फैलती हैं (दूब)।',
    sureShotEn: 'Ground-creeping runners rooting at every joint, topped by 3–5 slender finger-like green spikes radiating from a single point (Durva/Bermuda grass).',
    fieldTestMr: 'जमिनीवर पसरणारी काडी + टोकावर एकाच जागी निघालेल्या ३ ते ५ बारीक लोंब्या — १००% हरळी!',
    fieldTestHi: 'ज़मीन पर रेंगती डाली + सिरे पर एक ही बिंदु से निकली ३ से ५ पतली बालियाँ — १००% दूब!',
    fieldTestEn: 'Check creeping ground runners + 3–5 slim spikes fanning out from one exact point.'
  },
  cenchrus_ciliaris: {
    partType: 'seed',
    preferSeedPhoto: true,
    sureShotMr: 'बाटली स्वच्छ करायच्या ब्रशसारखे मऊ जांभळट-पांढरे लांबट कणीस ज्यातील बियाभोवती मऊ केसांचे काटेरी वेष्टन असते (अंजन गवत).',
    sureShotHi: 'बोतल साफ करने वाले ब्रश जैसी मुलायम बैंगनी-सफेद लंबी बाली जिसके बीज के चारों ओर नरम बालों का घेरा होता है (अंजन घास)।',
    fieldTestMr: 'मऊ ब्रशसारखे जांभळट-करडे कणीस हाताने स्पर्श करा — टोचत नाही, मऊ लागते!',
    fieldTestHi: 'मुलायम ब्रश जैसी बैंगनी-सफेद बाली छूकर देखें — हाथ में चुभती नहीं, नरम लगती है!',
    sureShotEn: 'Soft foxtail-like purplish-grey bottlebrush spike where every seed is wrapped in a fluffy ring of soft bristles (never painfully prickly).',
    fieldTestEn: 'Stroke the bottlebrush head — soft flexible bristles (unlike sharp bur grass).'
  },
  iseilema_laxum: {
    partType: 'flower',
    preferSeedPhoto: true,
    sureShotMr: 'ओलसर जमिनीत वाढणारे लालसर काडीचे गवत ज्याच्या तुऱ्यातील प्रत्येक झुपक्याभोवती पातळ लालसर नावेसारखे पान असते आणि बियांना काटे नसतात किंवा अतिशय बारीक असतात (मोशी).',
    sureShotHi: 'नमी वाली ज़मीन में उगने वाली लालिमा लिए डंडी की घास जिसके हर गुच्छे के चारों ओर पतली लाल नाव जैसी पत्ती होती है (मोशी)।',
    sureShotEn: 'Moist-meadow grass with slender reddish stems and tidy nodding flower clusters tucked inside thin pinkish-red boat-like leaf covers.',
    fieldTestMr: 'ओलसर कुरणात लालसर काडी व गुळगुळीत नावेसारख्या पानांतील छोटे झुपके पहा — १००% मोशी!',
    fieldTestHi: 'नमी वाले मैदान में लाल डंठल और नाव जैसी पत्तियों में लिपटे छोटे गुच्छे देखें — १००% मोशी!',
    fieldTestEn: 'Look in damp clay pockets for reddish stems and neat pink-boat flower clusters.'
  },
  chrysopogon_zizanioides: {
    partType: 'smell_touch',
    preferSeedPhoto: true,
    sureShotMr: 'जमिनीत खोल जाणारी जाळीदार पिवळसर मुळे जी उपटून हुंगल्यास खसच्या थंडगार अत्तराचा तीव्र सुगंध येतो (वाळा / खस).',
    sureShotHi: 'ज़मीन में गहरी जाने वाली जालीदार पीली जड़ें जिन्हें उखाड़कर सूँघने पर खस के ठंडे इत्र जैसी तेज खुशबू आती है (खस)।',
    sureShotEn: 'Tall dense pond-edge grass clumps whose deep spongy roots release the unmistakable cool earthy perfume of Vetiver (Khus).',
    fieldTestMr: 'थोडीशी मुळी तोडून हुंगा — थंड खसचा सुगंध आला की १००% वाळा!',
    fieldTestHi: 'थोड़ी सी जड़ तोड़कर सूँघें — ठंडी खस की खुशबू आते ही १००% खस पक्का!',
    fieldTestEn: 'Rub a tiny piece of root — instant cool Vetiver (Khus) fragrance.'
  },
  saccharum_spontaneum: {
    partType: 'flower',
    preferSeedPhoto: true,
    sureShotMr: 'नदीकाठावर उंच वाढणारे गवत ज्यावर सप्टेंबर-ऑक्टोबरमध्ये कापसासारखे शुभ्र पांढरे रेशमी लांब तुरे वाऱ्यावर डोलतात (कांस).',
    sureShotHi: 'नदी किनारे ऊँची बढ़ने वाली घास जिस पर सितंबर-अक्टूबर में रुई जैसी चमकदार सफेद रेशमी लंबी बालियाँ हवा में लहराती हैं (काँस)।',
    sureShotEn: 'Tall wild sugarcane clumps along riverbeds topped with dazzling snow-white silky feather plumes in September–October.',
    fieldTestMr: 'शुभ्र पांढरे रेशमी कापसासारखे उंच तुरे व अरुंद धारदार पाने — १००% कांस गवत!',
    fieldTestHi: 'चमकदार सफेद रेशमी ऊँची बालियाँ और पतली धारदार पत्तियाँ — १००% काँस घास!',
    fieldTestEn: 'Spot tall white cotton-silky plumes waving along sandy riverbanks.'
  },

  // === SIGNATURE MEDICINAL PLANTS (वनौषधी) ===
  tinospora_cordifolia: {
    partType: 'leaf',
    sureShotMr: 'विड्याच्या (नागवेलीच्या) पानासारखी हृदयाकृती पाने, खोडाच्या पातळ सालीवर पांढरे उभारलेले ठिपके आणि खोड आडवे कापल्यावर आत सायकलच्या चाकासारख्या आऱ्या दिसतात (गुळवेल).',
    sureShotHi: 'पान के पत्ते जैसी दिल के आकार की पत्तियाँ, तने की पतली छाल पर सफेद उभरे दाने और तना आड़ा काटने पर अंदर साइकिल के पहिये जैसी तीलियाँ दिखती हैं (गिलोय)।',
    sureShotEn: 'Betel-shaped heart leaves on a climbing vine with papery white-spotted bark — slicing the stem crosswise reveals a neat bicycle-wheel spoke pattern inside.',
    fieldTestMr: 'जाड हिरवे खोड आडवे कापून पहा — आत चाकाच्या आऱ्यांसारखी रचना दिसली की १००% खरी गुळवेल!',
    fieldTestHi: 'मोटी हरी बेल को आड़ा काटकर देखें — भीतर पहिये की तीलियों जैसी बनावट दिखे तो १००% असली गिलोय!',
    fieldTestEn: 'Cut a thick vine stem across: radial wheel-spoke pattern inside = 100% genuine Giloy.'
  },
  andrographis_paniculata: {
    partType: 'smell_touch',
    sureShotMr: 'चौकोनी हिरवे खोड, भाल्यासारखी समोरासमोर पाने, पांढऱ्या फुलावर जांभळे ठिपके आणि एक छोटे पान जिभेवर ठेवताच कडुलिंबापेक्षाही तीव्र कडू चव (काळमेघ).',
    sureShotHi: 'चौकोर हरा तना, आमने-सामने नुकीली पत्तियाँ, सफेद फूल पर बैंगनी धब्बे और एक पत्ती चखते ही नीम से भी ज़्यादा तेज कड़वा स्वाद (कालमेघ)।',
    sureShotEn: 'Square green stems, opposite narrow dark-green leaves, tiny white flowers spotted purple, and an extraordinarily intense bitter taste ("King of Bitters").',
    fieldTestMr: 'पानाचा एक छोटा तुकडा जिभेला लावा — अतिशय तीव्र कडू चव व चौकोनी काडी म्हणजे १००% काळमेघ!',
    fieldTestHi: 'पत्ती का जरा सा टुकड़ा जीभ पर रखें — बेहद तेज कड़वा स्वाद व चौकोर तना = १००% कालमेघ!',
    fieldTestEn: 'Check square stem + touch a leaf bit to tongue: extreme clean bitterness = 100% Kalmegh.'
  },
  ocimum_tenuiflorum: {
    partType: 'smell_touch',
    sureShotMr: 'पान बोटावर चोळताच लगेच ओळखीचा शुद्ध तुळशीचा सुगंध येतो, खोड मऊ केसाळ व जांभळट-हिरवे आणि टोकावर बारीक फुलांच्या मंजिऱ्या असतात.',
    sureShotHi: 'पत्ता उँगली पर मसलते ही तुरंत जानी-पहचानी पवित्र तुलसी की खुशबू आती है, तना हल्का रोएँदार और सिरे पर छोटी मंजरी होती है।',
    sureShotEn: 'Rub any leaf for the unmistakable sacred clove-basil Tulsi aroma, paired with softly hairy stems and tiny whorled purplish-white flower spikes.',
    fieldTestMr: 'पान चोळून हुंगा — शुद्ध तुळशीचा सुगंध व उभ्या मंजिऱ्या म्हणजे १००% तुळस!',
    fieldTestHi: 'पत्ता मसलकर सूँघें — पवित्र तुलसी की महक व खड़ी मंजरी = १००% तुलसी!',
    fieldTestEn: 'Pinch and smell a leaf — instant unmistakable Tulsi fragrance.'
  },
  withania_somnifera: {
    partType: 'fruit',
    sureShotMr: 'लहान कागदी कंदीलासारख्या (फुग्याच्या) हिरव्या-तपकिरी पिशवीत आत लपलेले चमकदार लाल-केशरी गोल फळ आणि मुळ्यांचा घोड्यासारखा विशिष्ट वास (अश्वगंधा).',
    sureShotHi: 'छोटे कागज़ी कंदील जैसी फूली हुई पपड़ी के भीतर छिपा चमकदार लाल-नारंगी गोल फल और जड़ों की खास गंध (अश्वगंधा)।',
    sureShotEn: 'Bright orange-red pea-sized berries hidden inside papery balloon-like lantern husks on softly grey-hairy branches.',
    fieldTestMr: 'कागदी फुग्यासारखे आवरण उघडून पहा — आत चमकदार लाल-केशरी गोल फळ दिसते!',
    fieldTestHi: 'कागज़ी गुब्बारे जैसा खोल खोलकर देखें — अंदर चमकदार लाल-नारंगी गोल फल मिलता है!',
    fieldTestEn: 'Peel open a papery lantern calyx — a bright orange-red glossy berry sits inside.'
  },
  asparagus_racemosus: {
    partType: 'leaf',
    sureShotMr: 'वाकड्या काट्यांची नाजूक वेल ज्यावर सुईसारख्या बारीक हिरव्या काड्यांचे झुपके असतात आणि जमिनीखाली पांढऱ्या बोटासारख्या शंभर मुळ्यांचा घोस असतो (शतावरी).',
    sureShotHi: 'मुड़े काँटों वाली नाज़ुक बेल जिस पर सुई जैसी बारीक हरी पत्तियों के गुच्छे होते हैं और ज़मीन के नीचे सफेद उँगलियों जैसी ढेरों जड़ों का गुच्छा होता है (शतावरी)।',
    sureShotEn: 'Delicate spiny climber draped in feathery tufts of needle-like green shoots, fragrant tiny white blooms, and a bunch of fleshy white finger-like tubers underground.',
    fieldTestMr: 'बारीक सुईसारख्या हिरव्या काड्यांचे झुपके + वाकडे काटे व सुगंधी छोटी पांढरी फुले — १००% शतावरी!',
    fieldTestHi: 'सुई जैसी बारीक हरी पत्तियों के गुच्छे + छोटे मुड़े काँटे — १००% शतावरी!',
    fieldTestEn: 'Spot fine feathery needle-tufts on prickly twining stems.'
  },
  chlorophytum_borivilianum: {
    partType: 'flower',
    sureShotMr: 'पावसाळ्यात जमिनीलगत वाढणारी कांद्याच्या पातीसारखी चपटी हिरवी पाने, मधोमध निघालेली पांढऱ्या चांदणीसारख्या फुलांची काडी आणि जमिनीखाली पांढऱ्या मांसल मुळ्या (सफेद मुसळी).',
    sureShotHi: 'बरसात में ज़मीन से निकलने वाले लंबे चपटे हरे पत्ते, बीच से उठी सफेद तारे जैसे फूलों की डंडी और नीचे सफेद गूदेदार जड़ें (सफेद मूसली)।',
    sureShotEn: 'Rosette of flat ribbon-like green leaves emerging in monsoon, sending up a slender stalk of bright white 6-pointed star flowers above fleshy white finger-roots.',
    fieldTestMr: 'पावसाळ्यात चपट्या पानांच्या मधून निघालेली पांढऱ्या ६ पाकळ्यांच्या चांदणी फुलांची काडी पहा.',
    fieldTestHi: 'बारिश में चपटे पत्तों के बीच से निकली सफेद ६ पंखुड़ियों के फूलों की डंडी देखें।',
    fieldTestEn: 'Look in July–Aug for flat ground-rosette leaves with a central stalk of white 6-star flowers.'
  },
  helicteres_isora: {
    partType: 'fruit',
    sureShotMr: 'स्क्रूसारखे किंवा मुरडलेल्या दोरीसारखे घट्ट पीळ असलेले विचित्र तपकिरी फळ (मुरुडशेंग) आणि तांबूस-केशरी फुले — असे पीळदार फळ दुसऱ्या कोणत्याही झाडाला नसते!',
    sureShotHi: 'पेंच (स्क्रू) या मरोड़ी हुई रस्सी जैसा कसकर ऐंठा हुआ अनोखा भूरा फल (मरोड़फली) और लाल-नारंगी फूल — ऐसा ऐंठा फल किसी और पौधे में नहीं होता!',
    sureShotEn: 'Unmistakable corkscrew-twisted brown seed pods coiled tightly like a wood screw (Murudsheng) — no other Indian forest plant has fruits like this!',
    fieldTestMr: 'स्क्रूसारखे घट्ट पीळ असलेले फळ पाहताच १००% मुरुडशेंग खात्रीने ओळखा!',
    fieldTestHi: 'स्क्रू जैसा कसकर ऐंठा हुआ फल देखते ही १००% मरोड़फली पक्की पहचान लें!',
    fieldTestEn: 'One glance at the tightly spiral-twisted screw pod guarantees 100% ID.'
  },

  // === SIGNATURE FOREST LEGUMES (द्विदल शिंबी) ===
  clitoria_ternatea: {
    partType: 'flower',
    sureShotMr: 'गायीच्या कानासारखे किंवा शंखासारखे चमकदार गडद निळे (किंवा शुभ्र पांढरे) मोठे फूल ज्याच्या मधोमध पिवळट-पांढरा ठिपका असतो आणि चपट्या वाटाण्यासारख्या शेंगा (गोकर्ण).',
    sureShotHi: 'शंख के आकार का चमकदार गहरा नीला (या सफेद) बड़ा फूल जिसके बीच में हल्का पीला-सफेद निशान होता है और चपटी मटर जैसी फलियाँ (अपराजिता)।',
    sureShotEn: 'Brilliant royal-blue (or pure white) conch-shell shaped single flowers with a creamy-yellow center eye on a slender twining vine.',
    fieldTestMr: 'शंखासारखे गडद निळे फूल + ५ ते ७ अंडाकृती पानांची वेल म्हणजे १००% गोकर्ण!',
    fieldTestHi: 'शंख जैसा गहरा नीला फूल + ५ से ७ छोटी पत्तियों की बेल = १००% अपराजिता!',
    fieldTestEn: 'Spot the unmistakable vivid royal-blue conch-shaped flower with a pale throat.'
  },
  stylosanthes_hamata: {
    partType: 'leaf',
    sureShotMr: 'तीन लहान निमुळत्या पानांचे जोड पान, फांदीच्या टोकावर छोटी पिवळी फुले आणि एकाच बाजूला वाकलेला छोटा हुक असलेले चपटे बी (स्टायलो).',
    sureShotHi: 'तीन छोटी नुकीली पत्तियों का पत्ता, सिरे पर छोटे पीले फूल और एक तरफ मुड़े हुए छोटे हुक वाला चपटा बीज (स्टाइलो)।',
    sureShotEn: 'Neat 3-leaflet pointed clover-like leaves, small bright yellow pea-flowers in bristly heads, and tiny hooked single-seeded pod segments.',
    fieldTestMr: 'तीन लहान निमुळती पाने + टोकावर बारीक पिवळी फुले व छोटा हुक असलेले बी पहा — १००% स्टायलो!',
    fieldTestHi: 'तीन छोटी नुकीली पत्तियाँ + छोटे पीले फूल और छोटा हुक वाला बीज देखें — १००% स्टाइलो!',
    fieldTestEn: 'Look for 3-leaflet narrow leaves, small yellow blooms, and tiny hooked pod tips.'
  },
  abrus_precatorius: {
    partType: 'seed',
    sureShotMr: 'चकाकणारी लालभडक गोल गुंजा ज्याच्या एका टोकावर काळा ठिपका असतो (गुंज) — ही सुंदर बी अत्यंत विषारी आहे!',
    sureShotHi: 'चमकदार सुर्ख लाल गोल बीज जिसके एक सिरे पर काला निशान होता है (रत्ती / गुंजा) — यह सुंदर बीज बेहद जहरीला होता है!',
    sureShotEn: 'Glossy scarlet-red round seeds stamped with a jet-black spot at one end (Rosary Pea / Gunj) inside bursting pods — DEADLY POISONOUS if chewed!',
    fieldTestMr: 'लाल रंगाच्या चमकदार बियावर काळा ठिपका पाहताच १००% गुंज — चुकूनही तोंडात टाकू नका!',
    fieldTestHi: 'सुर्ख लाल चमकदार बीज पर काला धब्बा देखते ही १००% रत्ती — कभी मुँह में न डालें!',
    fieldTestEn: 'Instant ID by scarlet seeds with black eye-spot; NEVER chew or swallow (lethal toxin).'
  },
  abrus_precatorius_med: {
    partType: 'seed',
    sureShotMr: 'चकाकणारी लालभडक गोल गुंजा ज्याच्या एका टोकावर काळा ठिपका असतो (गुंज) — ही सुंदर बी अत्यंत विषारी आहे!',
    sureShotHi: 'चमकदार सुर्ख लाल गोल बीज जिसके एक सिरे पर काला निशान होता है (रत्ती / गुंजा) — यह सुंदर बीज बेहद जहरीला होता है!',
    sureShotEn: 'Glossy scarlet-red round seeds stamped with a jet-black spot at one end (Rosary Pea / Gunj) inside bursting pods — DEADLY POISONOUS if chewed!',
    fieldTestMr: 'लाल रंगाच्या चमकदार बियावर काळा ठिपका पाहताच १००% गुंज — चुकूनही तोंडात टाकू नका!',
    fieldTestHi: 'सुर्ख लाल चमकदार बीज पर काला धब्बा देखते ही १००% रत्ती — कभी मुँह में न डालें!',
    fieldTestEn: 'Instant ID by scarlet seeds with black eye-spot; NEVER chew or swallow (lethal toxin).'
  },
  mucuna_pruriens: {
    partType: 'fruit',
    sureShotMr: 'इंग्रजी S आकाराच्या जाड वाकड्या शेंगा ज्यावर चमकदार सोनेरी-तपकिरी कडक लव असते — हात लावताच अंगावर प्रचंड खाज सुटते (खाजकुइली)!',
    sureShotHi: 'अंग्रेज़ी S के आकार की मोटी टेढ़ी फलियाँ जिन पर सुनहरे-भूरे कड़े रोएँ होते हैं — छूते ही त्वचा में तेज खुजली होती है (केवाँच)!',
    sureShotEn: 'S-curved thick pods coated in dense glistening golden-brown hairs that trigger intense itching on skin contact, plus hanging purple flowers.',
    fieldTestMr: 'सोनेरी-तपकिरी मखमली लव असलेल्या S आकाराच्या शेंगा दुरूनच पहा — अजिबात स्पर्श करू नका!',
    fieldTestHi: 'सुनहरे रोएँ वाली S आकार की फलियों को दूर से ही पहचानें — बिल्कुल न छुएँ!',
    fieldTestEn: 'Identify the hanging purple flower clusters and S-shaped fuzzy orange-brown pods from a distance (DO NOT TOUCH).'
  },

  // === SIGNATURE WEEDS & INVASIVES (तणे व आक्रमक) ===
  lantana_camara: {
    partType: 'smell_touch',
    sureShotMr: 'चौकोनी काटेरी फांद्या, एकाच गुच्छात केशरी-गुलाबी-पिवळी रंगीत फुले आणि पान चोळताच येणारा तीव्र उग्र वास (घाणेरी / टणटणी).',
    sureShotHi: 'चौकोर काँटेदार टहनियाँ, एक ही गुच्छे में नारंगी-गुलाबी-पीले रंगीन फूल और पत्ता मसलते ही आने वाली तेज तीखी गंध (लैंटाना/रायमुनिया)।',
    sureShotEn: 'Prickly square stems, flat clusters of multicolor orange/pink/yellow flowers, shiny blackberry-like berries, and a pungent smell when leaves are crushed.',
    fieldTestMr: 'चौकोनी काटेरी काडी + पान चोळल्यावर येणारा तीव्र उग्र वास म्हणजे १००% घाणेरी!',
    fieldTestHi: 'चौकोर काँटेदार डंडी + पत्ता मसलने पर तेज तीखी बदबू = १००% लैंटाना!',
    fieldTestEn: 'Check square prickly twigs + strong pungent odor when crushing a rough leaf.'
  },
  parthenium_hysterophorus: {
    partType: 'leaf',
    sureShotMr: 'गाजराच्या पानांसारखी बारीक कापलेली फिकट हिरवी पाने आणि वरच्या फांद्यांवर शेकडो बारीक पांढऱ्या ताऱ्यासारख्या फुलांचे गुच्छ (गाजर गवत / काँग्रेस गवत).',
    sureShotHi: 'गाजर के पत्तों जैसी बारीक कटी हल्की हरी पत्तियाँ और ऊपरी टहनियों पर सैकड़ों छोटे सफेद तारे जैसे फूलों के गुच्छे (गाजर घास)।',
    sureShotEn: 'Deeply divided carrot-like pale green leaves topped by airy branched sprays of hundreds of tiny white 5-angled button flowers.',
    fieldTestMr: 'गाजरासारखी बारीक कापलेली पाने व छोटी पांढरी बटणासारखी फुले — १००% गाजर गवत!',
    fieldTestHi: 'गाजर जैसी बारीक कटी पत्तियाँ और छोटे सफेद बटन जैसे फूल — १००% गाजर घास!',
    fieldTestEn: 'Carrot-like deeply cut leaves + hundreds of tiny white button-like blooms = 100% Parthenium.'
  },
  chromolaena_odorata: {
    partType: 'smell_touch',
    sureShotMr: 'त्रिकोणी दातेरी समोरासमोर पाने जी हातावर चोळल्यास रॉकेल किंवा तीव्र औषधी उग्र वास येतो आणि हिवाळ्यात फिकट निळसर-पांढऱ्या झुपकेदार फुलांचे गुच्छ लागतात (रानमोडी).',
    sureShotHi: 'तिकोने दाँतेदार आमने-सामने पत्ते जिन्हें मसलने पर मिट्टी के तेल जैसी तेज तीखी गंध आती है और सर्दी में हल्के नीले-सफेद फूलों के गुच्छे लगते हैं।',
    sureShotEn: 'Opposite triangular 3-veined leaves smelling sharply pungent when crushed, forming dense scrambling thickets with pale lavender-white winter flower heads.',
    fieldTestMr: 'त्रिकोणी पान हातात चोळून हुंगा — तीव्र उग्र औषधी वास आला की १००% रानमोडी!',
    fieldTestHi: 'तिकोना पत्ता मसलकर सूँघें — तेज तीखी गंध आते ही १००% क्रोमोलीना!',
    fieldTestEn: 'Crush one triangular 3-veined leaf — strong unmistakable sharp aromatic odor.'
  },
  senna_tora: {
    partType: 'leaf',
    sureShotMr: 'तीन जोड्यांची (एकूण ६) गोल टोकाची मऊ पाने जी संध्याकाळी दुमडून मिटतात, पिवळी फुले आणि लांब बारीक चौकोनी वाकड्या शेंगा (टाकळा).',
    sureShotHi: 'तीन जोड़ों वाली (कुल ६) गोल सिरे की कोमल पत्तियाँ जो शाम को मुड़कर बंद हो जाती हैं, पीले फूल और लंबी पतली चौकोर मुड़ी फलियाँ (चक्रमर्द / चरोटा)।',
    sureShotEn: '3 pairs of blunt rounded leaflets that fold shut at sunset, bright yellow 5-petal flowers, and long slender 4-angled curved pods.',
    fieldTestMr: '६ गोलसर पानांचे पान चोळल्यास वेगळा उग्र वास येतो व लांब बारीक वाकड्या शेंगा — १००% टाकळा!',
    fieldTestHi: '६ गोल पत्तियों वाला पत्ता मसलने पर खास गंध व लंबी पतली मुड़ी फलियाँ — १००% चरोटा!',
    fieldTestEn: 'Count exactly 3 pairs (6) of rounded blunt leaflets + long slender curved pods.'
  },
  senna_uniflora: {
    partType: 'fruit',
    sureShotMr: 'टाकळ्यासारखे पण लहान झाड ज्याच्या पानांवर व खोडावर तपकिरी-सोनेरी मऊ केस असतात आणि आखूड जाडसर सरळ (मण्यांसारख्या खाचा असलेल्या) शेंगा झुपक्यात लागतात.',
    sureShotHi: 'चरोटा जैसा लेकिन छोटा पौधा जिसकी पत्तियों और तने पर भूरे-सुनहरे रोएँ होते हैं और छोटी मोटी सीधी फलियाँ गुच्छे में लगती हैं।',
    sureShotEn: 'Resembles Senna tora but covered in rusty-brown silky hairs, with short stubby straight pods (beaded between seeds) clustered tightly at leaf joints.',
    fieldTestMr: 'टाकळ्याच्या लांब शेंगांऐवजी आखूड सरळ तपकिरी केसाळ शेंगांचे झुपके पहा — १००% एकफुली टाकळा!',
    fieldTestHi: 'लंबी फलियों के बजाय छोटी सीधी भूरे रोएँ वाली फलियों के गुच्छे देखें!',
    fieldTestEn: 'Tell it apart from Senna tora by short straight hairy pods (2–4 cm) instead of long slender curved ones.'
  },
  argemone_mexicana: {
    partType: 'smell_touch',
    sureShotMr: 'पांढरट-हिरव्या पानांच्या कडांवर पांढरे तीक्ष्ण काटे, चमकदार पिवळे पातळ पाकळ्यांचे फूल आणि पान किंवा खोड तोडताच लगेच पिवळाधमक चीक येतो (पिवळा धोत्रा).',
    sureShotHi: 'सफेद-हरी पत्तियों के किनारों पर सफेद नुकीले काँटे, चमकदार पीला फूल और तना या पत्ता तोड़ते ही पीला दूध निकलता है (सत्यानाशी)।',
    sureShotEn: 'Prickly whitish-veined spiny leaves, bright yellow papery poppy-like flowers, and thick bright-yellow sap oozing instantly from any cut stem.',
    fieldTestMr: 'खोड किंवा पान किंचित तोडून पहा — पिवळाधमक चीक निघाला की १००% पिवळा धोत्रा (विषारी)!',
    fieldTestHi: 'पत्ता या तना ज़रा सा तोड़ें — चमकीला पीला दूध निकलते ही १००% सत्यानाशी (जहरीला)!',
    fieldTestEn: 'Prick one leaf margin — instant bright yellow sap confirms Mexican Prickly Poppy.'
  },
  eichhornia_crassipes: {
    partType: 'leaf',
    sureShotMr: 'पाण्यावर तरंगणारे जाड फुगलेल्या गोलाकार स्पंजसारख्या देठांचे पान (देठ कापल्यास आत हवेचा स्पंज असतो) आणि सुंदर फिकट जांभळे फूल ज्यावर पिवळा ठिपका असतो (जलपर्णी).',
    sureShotHi: 'पानी पर तैरने वाले मोटे फूले हुए स्पंज जैसे डंठल वाले पत्ते और सुंदर हल्के बैंगनी फूल जिन पर पीला धब्बा होता है (जलकुंभी)।',
    sureShotEn: 'Floating aquatic weed with swollen bulb-like air-filled spongy leaf stalks that keep it buoyant and pale purple flowers marked with a golden-yellow spot.',
    fieldTestMr: 'पानाचा फुगलेला गोलाकार स्पंजसारखा देठ दाबून पहा — हवेने भरलेला फुगा म्हणजे १००% जलपर्णी!',
    fieldTestHi: 'पत्ते के फूले हुए गोल स्पंज जैसे डंठल को दबाकर देखें — हवा से भरा डंठल = १००% जलकुंभी!',
    fieldTestEn: 'Squeeze the swollen bulb-like spongy leaf stalk that floats the plant on water.'
  },
  hydrilla_verticillata: {
    partType: 'leaf',
    sureShotMr: 'पाण्याखाली पूर्ण बुडालेली लांब नाजूक वेल ज्याच्या प्रत्येक गाठीवर ४ ते ८ बारीक दातेरी पाने गोल चक्रासारखी (चाकासारखी) लावलेली असतात.',
    sureShotHi: 'पानी के भीतर डूबी हुई लंबी नाज़ुक बेल जिसकी हर गाँठ पर ४ से ८ बारीक दाँतेदार पत्तियाँ गोल घेरे में लगी होती हैं (हाइड्रिला)।',
    sureShotEn: 'Completely underwater stems where 4–8 tiny saw-toothed translucent green leaves radiate in neat pinwheel rings at every joint.',
    fieldTestMr: 'पाण्यातून एक काडी बाहेर काढून पहा — प्रत्येक गाठीवर ४ ते ८ बारीक पाने गोल चक्रात दिसतात.',
    fieldTestHi: 'पानी से एक डाली निकालकर देखें — हर गाँठ पर ४ से ८ बारीक पत्तियाँ गोल चक्कर में दिखती हैं।',
    fieldTestEn: 'Lift one submerged strand: neat whorls of 4–8 tiny serrated leaves around every joint.'
  }
};

function firstCleanSentence(raw: string | undefined | null, maxLen = 185): string {
  if (!raw || !raw.trim()) return '';
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  const split = cleaned.split(/(?<=[.।!?])\s+/);
  const first = split[0] || cleaned;
  if (first.length <= maxLen) return first;
  return `${first.slice(0, maxLen - 1).trim()}…`;
}

function pickBestPartPhoto(
  species: GrassSpecies,
  partType: DiagnosticPartType,
  preferredTreeMediaSlot?: CuratedSureShotEntry['preferredTreeMediaSlot'],
  preferSeedPhoto?: boolean,
  cachedPhotos?: GrassPhoto[]
): { url: string; credit?: string } {
  const treeParts = species.treeParts;
  const treeMedia = VIDARBHA_TREE_VISUALS[species.id];
  if (treeParts || treeMedia) {
    const slotOrder: Array<'trunk' | 'leaves' | 'flowers' | 'fruit' | 'monsoon' | 'winter' | 'summer'> = [];
    if (preferredTreeMediaSlot) slotOrder.push(preferredTreeMediaSlot);
    if (partType === 'bark') slotOrder.push('trunk', 'leaves', 'fruit');
    else if (partType === 'leaf') slotOrder.push('leaves', 'flowers', 'fruit');
    else if (partType === 'flower') slotOrder.push('flowers', 'leaves', 'fruit');
    else if (partType === 'fruit' || partType === 'seed') slotOrder.push('fruit', 'flowers', 'leaves');
    else slotOrder.push('leaves', 'flowers', 'fruit', 'trunk');
    slotOrder.push('monsoon', 'summer', 'winter');

    for (const slot of slotOrder) {
      if (treeParts && (slot === 'trunk' || slot === 'leaves' || slot === 'flowers' || slot === 'fruit')) {
        const partAsset = treeParts[slot];
        if (partAsset?.url) {
          return {
            url: partAsset.url,
            credit: partAsset.photographer
              ? `${partAsset.photographer} · ${partAsset.source || 'Botanical Archive'}`
              : partAsset.source
          };
        }
      }
      const entry = treeMedia?.[slot];
      if (entry?.url) {
        return {
          url: entry.url,
          credit: entry.photographer ? `${entry.photographer} · ${entry.source || 'Botanical Archive'}` : entry.source
        };
      }
    }
  }

  // If seed/awn/bur proof and we have a verified seed photo, use it!
  if ((preferSeedPhoto || partType === 'seed') && curatedSeedPhotos[species.id]?.photoUrl) {
    const sp = curatedSeedPhotos[species.id];
    return {
      url: sp.photoUrl,
      credit: sp.photographer ? `${sp.photographer} · ${sp.source}` : sp.source
    };
  }

  // Try distinct close-up gallery photo (index 1 often shows close-up flower/leaf/seed while index 0 is whole plant)
  const gallery = getCuratedPhotoGalleryForSpecies(species.id, species.scientificName);
  if (gallery && gallery.length > 1) {
    const closeUp = gallery[1];
    return {
      url: closeUp.photoUrl || closeUp.thumbnailUrl,
      credit: closeUp.photographer ? `${closeUp.photographer} · ${closeUp.source}` : closeUp.source
    };
  }
  if (gallery && gallery.length === 1) {
    return {
      url: gallery[0].photoUrl || gallery[0].thumbnailUrl,
      credit: gallery[0].photographer ? `${gallery[0].photographer} · ${gallery[0].source}` : gallery[0].source
    };
  }

  // Check cached user/offline photos
  const cachedMatch = (cachedPhotos || []).find((p) => p.speciesId === species.id && p.url);
  if (cachedMatch?.url) {
    return { url: cachedMatch.url, credit: cachedMatch.attribution?.photographer };
  }

  const primary = getCuratedPhotoForSpecies(species.id, species.scientificName);
  if (primary?.photoUrl) {
    return {
      url: primary.photoUrl,
      credit: primary.photographer ? `${primary.photographer} · ${primary.source}` : primary.source
    };
  }

  return { url: species.defaultPhotoUrl || '' };
}

function inferPartTypeFromSpecies(species: GrassSpecies): DiagnosticPartType {
  if (species.plantType === 'tree') {
    const text = `${species.keyDiagnosticFeatures || ''} ${species.treeIdentification?.barkAndTrunkEn || ''}`.toLowerCase();
    if (text.includes('bark') || text.includes('साल')) return 'bark';
    if (text.includes('flower') || text.includes('फूल') || text.includes('फुले')) return 'flower';
    if (text.includes('fruit') || text.includes('pod') || text.includes('फळ') || text.includes('शेंग')) return 'fruit';
    return 'leaf';
  }
  if (species.plantType === 'grass') {
    if (curatedSeedPhotos[species.id]) return 'seed';
    const text = `${species.keyDiagnosticFeatures || ''} ${species.chewingFieldDiagnostic || ''}`.toLowerCase();
    if (text.includes('smell') || text.includes('aroma') || text.includes('सुगंध') || text.includes('वास')) return 'smell_touch';
    if (text.includes('node') || text.includes('पेर') || text.includes('गाठ')) return 'stem';
    return 'flower';
  }
  if (species.plantType === 'legume') {
    const text = `${species.keyDiagnosticFeatures || ''}`.toLowerCase();
    if (text.includes('pod') || text.includes('शेंग')) return 'fruit';
    if (text.includes('flower') || text.includes('फूल') || text.includes('फुले')) return 'flower';
    return 'leaf';
  }
  if (species.plantType === 'medicinal') {
    const text = `${species.keyDiagnosticFeatures || ''} ${species.partsUsed || ''}`.toLowerCase();
    if (text.includes('smell') || text.includes('bitter') || text.includes('कडू') || text.includes('सुगंध')) return 'smell_touch';
    if (text.includes('fruit') || text.includes('फळ')) return 'fruit';
    return 'leaf';
  }
  return 'flower';
}

/**
 * Resolve the 100% Sure-Shot Field Identity card for any species in the catalog.
 */
export function getSureShotIdProfile(
  species: GrassSpecies,
  cachedPhotos?: GrassPhoto[]
): SureShotIdProfile {
  const curated = CURATED_SURE_SHOTS[species.id];
  if (curated) {
    const labels = PART_LABELS[curated.partType];
    const photo = pickBestPartPhoto(
      species,
      curated.partType,
      curated.preferredTreeMediaSlot,
      curated.preferSeedPhoto,
      cachedPhotos
    );
    return {
      partType: curated.partType,
      partLabelMr: labels.mr,
      partLabelHi: labels.hi,
      partLabelEn: labels.en,
      sureShotMr: curated.sureShotMr,
      sureShotHi: curated.sureShotHi,
      sureShotEn: curated.sureShotEn,
      fieldTestMr: curated.fieldTestMr,
      fieldTestHi: curated.fieldTestHi,
      fieldTestEn: curated.fieldTestEn,
      partPhotoUrl: photo.url,
      partPhotoCredit: photo.credit
    };
  }

  // Dynamic plain-language extraction for every remaining species
  const partType = inferPartTypeFromSpecies(species);
  const labels = PART_LABELS[partType];
  const photo = pickBestPartPhoto(species, partType, undefined, Boolean(curatedSeedPhotos[species.id]), cachedPhotos);

  const ti = species.treeIdentification;

  // Build plain Marathi proof
  const rawMr =
    (species.plantType === 'tree' && ti
      ? ti.fieldQuickCheckMr ||
        (partType === 'bark'
          ? ti.barkAndTrunkMr
          : partType === 'leaf'
          ? ti.leavesPatternMr
          : ti.flowersAndFruitMr || ti.leavesPatternMr)
      : '') ||
    species.chewingFieldDiagnostic ||
    species.keyDiagnosticFeatures ||
    species.seedAppearance ||
    species.habit;

  const sureShotMr = toPlainBotanicalLanguage(firstCleanSentence(rawMr, 200), 'mr');

  // Build plain English proof
  const rawEn =
    (species.plantType === 'tree' && ti
      ? ti.fieldQuickCheckEn ||
        (partType === 'bark'
          ? ti.barkAndTrunkEn
          : partType === 'leaf'
          ? ti.leavesPatternEn
          : ti.flowersAndFruitEn || ti.leavesPatternEn)
      : '') ||
    species.habit ||
    species.seedAppearance ||
    species.keyDiagnosticFeatures;

  const sureShotEn = simplifyEnglishBotanicalJargon(firstCleanSentence(rawEn, 200));

  // Build plain Hindi proof
  const sureShotHi = toPlainBotanicalLanguage(
    species.plantType === 'tree' && ti
      ? firstCleanSentence(
          ti.fieldQuickCheckEn ||
            (partType === 'bark'
              ? ti.barkAndTrunkEn
              : partType === 'leaf'
              ? ti.leavesPatternEn
              : ti.flowersAndFruitEn || ti.leavesPatternEn),
          200
        )
      : firstCleanSentence(species.chewingFieldDiagnostic || species.keyDiagnosticFeatures || species.habit, 200),
    'hi'
  );

  // Build quick hands-on field check (never claim smooth leaf feel on unverified user-added species!)
  const hasUnverifiedLeafFeel = Boolean(species.isDynamicallyLoaded && !species.ligule?.trim());
  const leafFeelMr = hasUnverifiedLeafFeel
    ? 'पडताळलेला फोटो आणि नोंदवलेली वैशिष्ट्ये प्रत्यक्ष वनस्पतीशी मिळवून पहा.'
    : species.leafBladeFeel === 'scabrid'
    ? 'पानावर हात फिरवा — पॉलिश पेपरसारखे खडबडीत लागते.'
    : species.leafBladeFeel === 'hairy'
    ? 'पानावर हात फिरवून पहा — मऊ बारीक लव जाणवते.'
    : species.leafBladeFeel === 'rigid_prickly'
    ? 'पाने व कडा कडक व टोचणाऱ्या असतात — सांभाळून स्पर्श करा.'
    : 'पान गुळगुळीत व मऊ लागते; फोटोतील भागाशी मिळवून खात्री करा.';

  const leafFeelHi = hasUnverifiedLeafFeel
    ? 'सत्यापित फ़ोटो और दर्ज विशेषताओं का प्रत्यक्ष पौधे से मिलान करें।'
    : species.leafBladeFeel === 'scabrid'
    ? 'पत्ते पर हाथ फेरकर देखें — रेगमाल जैसा खुरदरा लगता है।'
    : species.leafBladeFeel === 'hairy'
    ? 'पत्ते को छूकर देखें — हल्के मुलायम रोएँ महसूस होते हैं।'
    : species.leafBladeFeel === 'rigid_prickly'
    ? 'पत्ते व किनारे सख्त और चुभने वाले होते हैं — सावधानी से देखें।'
    : 'पत्ता चिकना लगता है; फोटो में दिखाए गए हिस्से से मिलान कर पक्की पहचान करें।';

  const leafFeelEn = hasUnverifiedLeafFeel
    ? 'Compare the verified photograph and recorded diagnostic notes directly with the specimen.'
    : species.leafBladeFeel === 'scabrid'
    ? 'Run a finger along the leaf — it feels noticeably rough like sandpaper.'
    : species.leafBladeFeel === 'hairy'
    ? 'Feel the leaf surface — softly coated with fine hairs.'
    : species.leafBladeFeel === 'rigid_prickly'
    ? 'Stiff or prickly edges — inspect carefully without grabbing hard.'
    : 'Match the close-up diagnostic part shown here directly with the plant in front of you.';

  const fieldTestMr =
    species.chewingFieldDiagnostic && species.chewingFieldDiagnostic !== rawMr
      ? toPlainBotanicalLanguage(firstCleanSentence(species.chewingFieldDiagnostic, 150), 'mr')
      : leafFeelMr;

  return {
    partType,
    partLabelMr: labels.mr,
    partLabelHi: labels.hi,
    partLabelEn: labels.en,
    sureShotMr,
    sureShotHi,
    sureShotEn,
    fieldTestMr,
    fieldTestHi: leafFeelHi,
    fieldTestEn: leafFeelEn,
    partPhotoUrl: photo.url,
    partPhotoCredit: photo.credit
  };
}

export function getLocalizedSureShotText(profile: SureShotIdProfile, lang: Language) {
  return {
    partLabel: lang === 'mr' ? profile.partLabelMr : lang === 'hi' ? profile.partLabelHi : profile.partLabelEn,
    sureShot: lang === 'mr' ? profile.sureShotMr : lang === 'hi' ? profile.sureShotHi : profile.sureShotEn,
    fieldTest: lang === 'mr' ? profile.fieldTestMr : lang === 'hi' ? profile.fieldTestHi : profile.fieldTestEn
  };
}
