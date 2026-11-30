/**
 * Plain Village-Friendly Botanical Language Simplifier
 *
 * Replaces academic botanical jargon (both in English before translation and in
 * transliterated Marathi/Hindi Devanagari like "ट्रायफोलिओलेट", "बायपिन्नेट",
 * "पॅनिकल", "स्पाइकलेट", "ग्लॅब्रस", "कॅरिऑप्सिस") with everyday, simple village
 * Marathi, Hindi, and English words that farmers, forest guards, and students
 * understand immediately without a botany textbook.
 */

export type PlainLang = 'mr' | 'hi' | 'en';

/**
 * 1. English academic botanical jargon -> simple everyday English
 * Applied BEFORE sending English strings to machine translation AND for English UI readability.
 */
const EN_TO_SIMPLE_EN: Array<[RegExp, string]> = [
  // Compound leaf types
  [/\btrifoliolate\b/gi, '3-leaflet (like Bel or Palas leaves)'],
  [/\btrifoliate\b/gi, '3-leaflet (like Bel or Palas leaves)'],
  [/\bbifoliolate\b/gi, '2-leaflet (twin butterfly-shaped leaves)'],
  [/\bunifoliolate\b/gi, 'single-leaflet'],
  [/\bimparipinnate\b/gi, 'feather-like compound leaves with a single tip leaflet'],
  [/\bparipinnate\b/gi, 'paired feather-like leaves (like Tamarind)'],
  [/\bbipinnate\b/gi, 'double feather-like fine leaves (like Babool)'],
  [/\btripinnate\b/gi, 'finely divided feathery leaves (like Drumstick tree)'],
  [/\bpinnately\b/gi, 'in a feather-like pattern'],
  [/\bpinnate\b/gi, 'feather-like compound (like Neem leaves)'],
  [/\bpalmately\b/gi, 'spread like fingers of a hand'],
  [/\bpalmate\b/gi, 'hand-shaped (spread like fingers)'],

  // Leaf shapes & tips
  [/\boblanceolate\b/gi, 'narrow spear-shaped (wider near tip)'],
  [/\blanceolate\b/gi, 'spear-shaped and pointed'],
  [/\bobovate\b/gi, 'inverted egg-shaped (wider near tip)'],
  [/\bovate\b/gi, 'egg-shaped'],
  [/\bellipsoid\b/gi, 'oval egg-shaped'],
  [/\belliptic\b/gi, 'oval-shaped'],
  [/\boblong\b/gi, 'long and narrow-oval'],
  [/\bcordate\b/gi, 'heart-shaped (like Peepal leaf)'],
  [/\bacuminate\b/gi, 'tapering to a sharp narrow tip'],
  [/\bmucronate\b/gi, 'ending in a tiny sharp point'],
  [/\bemarginate\b/gi, 'notched at the tip'],
  [/\bretuse\b/gi, 'slightly dented at the tip'],
  [/\btruncate\b/gi, 'flat-cut at the tip'],
  [/\bcuneate\b/gi, 'wedge-shaped at the base'],
  [/\bobtuse\b/gi, 'blunt-tipped'],

  // Leaf surface & texture
  [/\bglabrous\b/gi, 'smooth and hairless'],
  [/\bpubescent\b/gi, 'covered with fine soft hair'],
  [/\btomentose\b/gi, 'thickly velvety-hairy'],
  [/\bvillous\b/gi, 'covered in soft dense hairs'],
  [/\bpilose\b/gi, 'lightly covered with soft long hairs'],
  [/\bhispid\b/gi, 'rough with stiff bristle hairs'],
  [/\bscabrid\b/gi, 'rough like sandpaper'],
  [/\bscabrous\b/gi, 'rough like sandpaper'],
  [/\bglaucous\b/gi, 'pale bluish-green and waxy'],
  [/\bcoriaceous\b/gi, 'thick and leathery'],
  [/\bmembranous\b/gi, 'thin and papery'],
  [/\bciliolate\b/gi, 'edged with tiny fine hairs'],
  [/\bciliate\b/gi, 'fringed with fine hairs'],
  [/\bviscid\b/gi, 'sticky to touch'],
  [/\bserrate\b/gi, 'saw-toothed along the edge'],
  [/\bdentate\b/gi, 'toothed along the edge'],
  [/\bcrenate\b/gi, 'rounded-scalloped along the edge'],
  [/\bundulate\b/gi, 'wavy along the edge'],

  // Flower & grass inflorescence parts
  [/\bpanicles\b/gi, 'open branched flower bunches'],
  [/\bpanicle\b/gi, 'open branched flower bunch'],
  [/\bracemes\b/gi, 'long stalks of flowers'],
  [/\braceme\b/gi, 'long stalk of flowers'],
  [/\bspikelets\b/gi, 'tiny grass flower ears'],
  [/\bspikelet\b/gi, 'tiny grass flower ear'],
  [/\bflorets\b/gi, 'tiny individual flowers'],
  [/\bfloret\b/gi, 'tiny individual flower'],
  [/\bglumes\b/gi, 'outer seed husks'],
  [/\bglume\b/gi, 'outer seed husk'],
  [/\blemma\b/gi, 'inner seed husk'],
  [/\bpalea\b/gi, 'thin inner seed cover'],
  [/\bcallus\b/gi, 'pointed seed base'],
  [/\brachis\b/gi, 'central flower stalk'],
  [/\bspathes\b/gi, 'boat-like protective leaf covers'],
  [/\bspathe\b/gi, 'boat-like protective leaf cover'],
  [/\binvolucre\b/gi, 'spiky outer ring around the seed'],
  [/\bbracts\b/gi, 'small leaves beneath the flowers'],
  [/\bbract\b/gi, 'small leaf beneath the flower'],
  [/\bcorymbs\b/gi, 'flat-topped flower clusters'],
  [/\bcorymb\b/gi, 'flat-topped flower cluster'],
  [/\bcymes\b/gi, 'branched flower clusters'],
  [/\bcyme\b/gi, 'branched flower cluster'],
  [/\bfascicles\b/gi, 'tight flower bunches'],
  [/\bfascicle\b/gi, 'tight flower bunch'],
  [/\bspadix\b/gi, 'thick central flower spike'],
  [/\bpapilionaceous\b/gi, 'butterfly-shaped pea'],
  [/\bzygomorphic\b/gi, 'two-lipped irregular'],
  [/\bcalyx\b/gi, 'green outer cup below petals'],
  [/\bcorolla\b/gi, 'colored flower petals'],
  [/\bstamens\b/gi, 'pollen stalks'],
  [/\bstamen\b/gi, 'pollen stalk'],

  // Fruits & seeds
  [/\bcaryopsis\b/gi, 'small grass grain (seed)'],
  [/\bdrupes\b/gi, 'fleshy single-seed fruits (like Ber or Mango)'],
  [/\bdrupe\b/gi, 'fleshy single-seed fruit (like Ber or Mango)'],
  [/\bsamaras\b/gi, 'winged wind-flying seeds'],
  [/\bsamara\b/gi, 'winged wind-flying seed'],
  [/\bfollicles\b/gi, 'single-splitting seed pods'],
  [/\bfollicle\b/gi, 'single-splitting seed pod'],
  [/\bachenes\b/gi, 'small dry single-seeded fruits'],
  [/\bachene\b/gi, 'small dry single-seeded fruit'],
  [/\bcapsules\b/gi, 'dry splitting seed pods'],
  [/\bcapsule\b/gi, 'dry splitting seed pod'],
  [/\bpericarp\b/gi, 'fruit outer skin'],
  [/\baril\b/gi, 'fleshy seed coat'],
  [/\bindehiscent\b/gi, 'staying closed when ripe'],
  [/\bdehiscent\b/gi, 'splitting open when ripe'],
  [/\bgeniculate awn\b/gi, 'bent knee-like sharp needle'],
  [/\bawns\b/gi, 'sharp seed needles'],
  [/\bawn\b/gi, 'sharp seed needle'],

  // Position, stem, root & bark terms
  [/\baxillary\b/gi, 'growing at leaf joints'],
  [/\bsubsessile\b/gi, 'almost stalkless'],
  [/\bsessile\b/gi, 'growing directly without a stalk'],
  [/\bpedicels\b/gi, 'tiny flower stalks'],
  [/\bpedicel\b/gi, 'tiny flower stalk'],
  [/\bpetioles\b/gi, 'leaf stalks'],
  [/\bpetiole\b/gi, 'leaf stalk'],
  [/\bstipules\b/gi, 'tiny scale-pairs at the leaf base'],
  [/\bstipule\b/gi, 'tiny scale at the leaf base'],
  [/\bculms\b/gi, 'main grass stems'],
  [/\bculm\b/gi, 'main grass stem'],
  [/\bligules\b/gi, 'small flaps or hair-lines inside leaf joints'],
  [/\bligule\b/gi, 'small flap or hair-line inside leaf joint'],
  [/\bauricles\b/gi, 'tiny ear-like clasps at the leaf base'],
  [/\bauricle\b/gi, 'tiny ear-like clasp at the leaf base'],
  [/\bstoloniferous\b/gi, 'spreading along the ground by runners'],
  [/\brhizomatous\b/gi, 'spreading underground by thick root-stems'],
  [/\brhizomes\b/gi, 'underground root-stems'],
  [/\brhizome\b/gi, 'underground root-stem'],
  [/\bstolons\b/gi, 'ground-creeping runners'],
  [/\bstolon\b/gi, 'ground-creeping runner'],
  [/\bdecumbent\b/gi, 'lying on the ground then rising up'],
  [/\bprostrate\b/gi, 'spreading flat along the ground'],
  [/\bcaespitose\b/gi, 'growing in dense clumps'],
  [/\btussocks\b/gi, 'thick grass clumps'],
  [/\btussock\b/gi, 'thick grass clump'],
  [/\bgregarious\b/gi, 'growing together in large patches'],
  [/\bexfoliating\b/gi, 'peeling off in thin flakes'],
  [/\blenticellate\b/gi, 'dotted with tiny raised bark pores'],
  [/\blenticels\b/gi, 'tiny raised bark breathing dots'],
  [/\blenticel\b/gi, 'tiny raised bark breathing dot'],
  [/\bbuttressed\b/gi, 'with wide root-flanges at the trunk base'],
  [/\bfluted\b/gi, 'deeply grooved lengthwise'],
  [/\ballelopathic\b/gi, 'releasing soil chemicals that stop nearby plants'],
  [/\bungulates\b/gi, 'hoofed grazing animals (deer, gaur, cattle)'],
  [/\bungulate\b/gi, 'hoofed grazing animal'],
  [/\bfrugivores\b/gi, 'fruit-eating birds and animals'],
  [/\bfrugivore\b/gi, 'fruit-eating wildlife'],
  [/\bherbaceous\b/gi, 'soft green non-woody']
];

/**
 * 2. Transliterated Marathi Devanagari botanical jargon -> simple everyday village Marathi
 */
const DEVANAGARI_JARGON_MR: Array<[RegExp, string]> = [
  // Trifoliolate / pinnate / leaf arrangements
  [/ट्रायफोलिओलेट|ट्राइफोलिओलेट|ट्रायफोलिएट|ट्राइफोलिएट/g, 'तीन पानांचे एकत्र पान (बेलासारखे)'],
  [/बायफोलिओलेट|बाइफोलिओलेट|बायफोलिएट|बाइफोलिएट/g, 'दोन जोड पानांचे पान (आपट्यासारखे)'],
  [/यूनिफोलिओलेट|युनिफोलिओलेट/g, 'एकच पान असलेले'],
  [/इम्पॅरीपिन्नेट|इम्पेरिपिनेट/g, 'कडुलिंबासारखी पिसांसारखी पाने (टोकावर एक पान)'],
  [/पॅरीपिन्नेट|पेरिपिनेट/g, 'चिंचेसारखी जोडीने असलेली पिसांसारखी पाने'],
  [/बायपिन्नेट|बाइपिनेट|बायपिनेट/g, 'बाभळीसारखी बारीक दुहेरी पिसांसारखी पाने'],
  [/ट्रायपिन्नेट|ट्राइपिनेट/g, 'शेवग्यासारखी अतिशय बारीक पिसांसारखी पाने'],
  [/पिन्नेटली|पिन्नेट|पिनेट/g, 'कडुलिंबासारखी पिसांसारखी संयुक्त पाने'],
  [/पॅल्मेटली|पाल्मेटली|पॅल्मेट|पाल्मेट/g, 'हाताच्या पंज्यासारखी पसरलेली पाने'],

  // Leaf shapes & surfaces
  [/लॅन्सिओलेट|लैंसिओलेट|लान्सिओलेट/g, 'भाल्याच्या टोकासारखे लांबट-निमुळते'],
  [/ऑब्व्होव्हॅट|ओबोवेट|ऑबोव्हेट/g, 'उलट्या अंड्याच्या आकाराचे'],
  [/ओव्हॅट|ओवेट|ओव्हेट/g, 'अंड्याच्या आकाराचे'],
  [/इलिप्टिक|एलिप्टिक|इलिप्सॉइड/g, 'लंबगोल आकाराचे'],
  [/ऑब्लॉन्ग|ऑब्लॉंग|ओब्लॉन्ग/g, 'लांबट आकाराचे'],
  [/कॉर्डेट|कोर्डेट/g, 'पिंपळाच्या किंवा हृदयाच्या आकाराचे'],
  [/अ‍ॅक्युमिनेट|एक्युमिनेट/g, 'लांब निमुळत्या टोकाचे'],
  [/म्युक्रोनेट/g, 'बारीक टोक असलेले'],
  [/ग्लॅब्रस|ग्लेब्रस|ग्लॅबरस/g, 'केस नसलेले गुळगुळीत'],
  [/पब्सेंट|प्युबेसेंट|प्यूबेसेंट/g, 'मऊ बारीक लव असलेले'],
  [/स्कॅब्रिड|स्केब्रिड|स्कॅब्रस/g, 'पॉलिश पेपरसारखे खडबडीत'],
  [/टोमेंटोस|टोमेन्टोस/g, 'दाट मखमली लव असलेले'],
  [/व्हिलस|विलस/g, 'मऊ दाट केसाळ'],
  [/पिलोझ|पायलोज/g, 'लांब मऊ केस असलेले'],
  [/हिस्पिड/g, 'कडक टोचणारे केस असलेले'],
  [/ग्लॉक्स|ग्लॉकस/g, 'फिकट निळसर-हिरवे मेणचट'],
  [/कोरिएशियस|कोरीएशियस/g, 'जाड व चामड्यासारखे टणक'],
  [/मेम्ब्रेनस|मॅम्ब्रेनस/g, 'पातळ कागदासारखे'],
  [/सिलिओलेट|सिलिएट/g, 'कडेला बारीक केस असलेले'],
  [/सिरॅट|सेरेट|सिरॅटेड/g, 'करवतीसारख्या दातेरी कडा असलेले'],
  [/क्रीनेट|क्रेनेट/g, 'गोलसर लाटांच्या कडा असलेले'],
  [/डेंटेट/g, 'दातेरी कडा असलेले'],

  // Inflorescence, flower & grass parts
  [/पॅनिकल्स|पैनिकल|पॅनिकल/g, 'फांद्यांचा पसरलेला फुलोरा'],
  [/स्पाइकलेट्स|स्पाईकलेट्स/g, 'गवताच्या छोट्या लोंब्या'],
  [/स्पाइकलेट|स्पाईकलेट/g, 'गवताची छोटी लोंबी'],
  [/रेसेम्स|रॅसीम्स|रेसिम|रॅसीम|रेसीम/g, 'लोंबीसारखा फुलांचा तुरा'],
  [/फ्लोरेट्स|फ्लोरेट/g, 'छोटे फूल'],
  [/ग्ल्यूम्स|ग्ल्युम्स|ग्ल्यूम|ग्ल्युम/g, 'बियाचे बाहेरील टरफल'],
  [/लेम्मा/g, 'बियाचे आतील टरफल'],
  [/पेलिया|पॅलिया/g, 'बियावरील पातळ पापुद्रा'],
  [/कॅलस|कैलस/g, 'बियाचा टोकदार तळ'],
  [/रॅकिस|रॅचिस|रैचिस/g, 'तुऱ्याची मधली मुख्य काडी'],
  [/स्पॅथ|स्पैथ/g, 'तुरा झाकणारे नावेसारखे पान'],
  [/इन्व्होल्युकर|इनवोल्यूकर/g, 'बियाभोवतीचे काटेरी आवरण'],
  [/ब्रॅक्ट्स|ब्रॅक्ट|ब्रैक्ट/g, 'फुलाखालचे छोटे पान'],
  [/पॅपिलिओनेशस|पैपिलिओनेशियस/g, 'फुलपाखरासारखे शेंगवर्गीय फूल'],
  [/कॅलिक्स|कैलिक्स/g, 'फुलाखालची हिरवी पाकळी'],
  [/कोरोला/g, 'फुलाच्या रंगीत पाकळ्या'],
  [/स्टॅमेन्स|स्टैमेन|स्टॅमेन/g, 'फुलातील परागकणाच्या काड्या'],
  [/सायम|सिमे|कोरिम्ब|फॅसिकल/g, 'दाट फुलांचा गुच्छ'],

  // Fruits & seeds
  [/कॅरिऑप्सिस|कॅरिओप्सिस|कैरिओप्सिस/g, 'गवताचा छोटा दाणा (बी)'],
  [/ड्रुप्स|ड्रूप|ड्रुप/g, 'आत एकच कोय असलेले रसाळ फळ'],
  [/समारा/g, 'वाऱ्यावर उडणारे पंख असलेले बी'],
  [/फॉलिकल्स|फॉलिकल/g, 'एका बाजूने फुटणारी शेंग'],
  [/अकीनी|अ‍ॅकीन/g, 'एकच बी असलेले छोटे कोरडे फळ'],
  [/कॅप्सूल|कैप्सूल/g, 'पिकल्यावर फुटणारी कोरडी शेंग किंवा बोंड'],
  [/पेरिकार्प/g, 'फळाची बाहेरील साल'],
  [/अ‍ॅरिल|एरिल/g, 'बियावरील मांसल आवरण'],
  [/इनडिहिसेन्ट|इनडेहिसेन्ट/g, 'पिकल्यावर न फुटणारे बंद फळ'],
  [/डिहिसेन्ट|डेहिसेन्ट/g, 'पिकल्यावर आपोआप फुटणारे फळ'],

  // Stems, roots, bark, habit & ecology
  [/लॅग्युल|लिग्युल|लिग्यूल/g, 'पानाच्या बेचक्यातील छोटा पडदा किंवा लव'],
  [/ऑरिकल्स|ऑरिकल/g, 'पानाच्या बुडाचे छोटे कान'],
  [/कल्म्स|कल्म/g, 'गवताची मुख्य काडी (खोड)'],
  [/रायझोम|राइझोम|राइजोम/g, 'जमिनीखालील आडवे गाठीदार खोड'],
  [/स्टोलोनिफेरस/g, 'जमिनीवर पसरणाऱ्या आडव्या फांद्या असलेले'],
  [/स्टोलॉन|स्टोलोन/g, 'जमिनीवर पसरणारी आडवी फांदी'],
  [/अ‍ॅक्सिलरी|एक्सिलरी/g, 'पानाच्या बेचक्यातील'],
  [/टर्मिनल/g, 'फांदीच्या टोकावरचे'],
  [/सबसेसैल|सबसेसाइल/g, 'जवळजवळ देठ नसलेले'],
  [/सेसाइल|सेसैल/g, 'देठ नसलेले थेट चिकटलेले'],
  [/पेडिसल/g, 'फुलाचा बारीक देठ'],
  [/पेटिओल|पेटीओल/g, 'पानाचा देठ'],
  [/स्टिपुल्स|स्टिपुल/g, 'पानाच्या बुडाशी असलेली छोटी जोडी पाने'],
  [/लेंटीसेल|लेंटिसेल|लेन्टीसेल/g, 'सालीवरचे छोटे उभारलेले ठिपके'],
  [/डिसिड्युअस|डेसिड्यूअस/g, 'उन्हाळ्यात पानगळ होणारे'],
  [/पेरिनिअल|पेरेनियल/g, 'अनेक वर्षे टिकणारे'],
  [/अ‍ॅन्युअल|एन्युअल/g, 'एकाच हंगामापुरते वाढणारे'],
  [/हर्बेशियस/g, 'मऊ हिरवे खोड असलेले'],
  [/अ‍ॅलेलोपॅथिक|एलेलोपैथिक/g, 'जवळच्या इतर वनस्पतींची वाढ थांबवणारे'],
  [/सिम्बायोटिक/g, 'एकमेकांना मदत करणारे'],

  // Overly bookish Sanskritized botanical phrases -> plain everyday Marathi
  [/पर्णकंठ संधिपट्टा/g, 'पान व खोड जोडणारा पट्टा'],
  [/पर्णतळ कर्णभाग/g, 'पानाच्या बुडाचे छोटे कान'],
  [/पर्णकंठ पडदा/g, 'पानाच्या बेचक्यातील पातळ पडदा'],
  [/पर्णपृष्ठ/g, 'पानाचा पृष्ठभाग'],
  [/रोमरहित/g, 'केस नसलेले'],
  [/कण्टकयुक्त/g, 'काटेरी'],
  [/बीज आकारशास्त्र व रचना/g, 'बिया कशा दिसतात व त्यांची रचना'],
  [/सूक्ष्म आकारशास्त्र व अवयव रचना/g, 'पान, खोड व फुलांची सोपी ओळख'],
  [/द्विभाजक क्षेत्रीय ओळख की/g, 'सोपी वनस्पती ओळख की']
];

/**
 * 3. Transliterated Hindi Devanagari botanical jargon -> simple everyday village Hindi
 */
const DEVANAGARI_JARGON_HI: Array<[RegExp, string]> = [
  [/ट्रायफोलिओलेट|ट्राइफोलिओलेट|ट्रायफोलिएट|ट्राइफोलिएट/g, 'तीन पत्तियों वाला पत्ता (बेल या पलाश जैसा)'],
  [/बायफोलिओलेट|बाइफोलिओलेट|बायफोलिएट|बाइफोलिएट/g, 'दो जुड़ी पत्तियों वाला पत्ता'],
  [/यूनिफोलिओलेट|युनिफोलिओलेट/g, 'एक ही पत्ती वाला'],
  [/इम्पॅरीपिन्नेट|इम्पेरिपिनेट/g, 'नीम जैसी पंखदार पत्तियाँ (सिरे पर एक पत्ती)'],
  [/पॅरीपिन्नेट|पेरिपिनेट/g, 'इमली जैसी जोड़ीदार पंखदार पत्तियाँ'],
  [/बायपिन्नेट|बाइपिनेट|बायपिनेट/g, 'बबूल जैसी बारीक दोहरी पंखदार पत्तियाँ'],
  [/ट्रायपिन्नेट|ट्राइपिनेट/g, 'सहजन जैसी बारीक पंखदार पत्तियाँ'],
  [/पिन्नेटली|पिन्नेट|पिनेट/g, 'नीम जैसी पंखदार संयुक्त पत्तियाँ'],
  [/पॅल्मेटली|पाल्मेटली|पॅल्मेट|पाल्मेट/g, 'हथेली जैसी फैली पत्तियाँ'],

  [/लॅन्सिओलेट|लैंसिओलेट|लान्सिओलेट/g, 'भाले की नोक जैसा नुकीला'],
  [/ऑब्व्होव्हॅट|ओबोवेट|ऑबोव्हेट/g, 'उल्टे अंडे के आकार का'],
  [/ओव्हॅट|ओवेट|ओव्हेट/g, 'अंडे के आकार का'],
  [/इलिप्टिक|एलिप्टिक|इलिप्सॉइड/g, 'लंबगोल अंडाकार'],
  [/ऑब्लॉन्ग|ऑब्लॉंग|ओब्लॉन्ग/g, 'लंबा आयताकार'],
  [/कॉर्डेट|कोर्डेट/g, 'पीपल या पान के आकार का'],
  [/अ‍ॅक्युमिनेट|एक्युमिनेट/g, 'लंबे नुकीले सिरे वाला'],
  [/ग्लॅब्रस|ग्लेब्रस|ग्लॅबरस/g, 'बिना रोएँ वाला चिकना'],
  [/पब्सेंट|प्युबेसेंट|प्यूबेसेंट/g, 'हल्के मुलायम रोएँ वाला'],
  [/स्कॅब्रिड|स्केब्रिड|स्कॅब्रस/g, 'रेगमाल जैसा खुरदरा'],
  [/टोमेंटोस|टोमेन्टोस|व्हिलस|विलस/g, 'घने मखमली रोएँ वाला'],
  [/हिस्पिड/g, 'कड़े चुभने वाले रोएँ वाला'],
  [/ग्लॉक्स|ग्लॉकस/g, 'हल्का नीला-हरा मोम जैसा'],
  [/कोरिएशियस|कोरीएशियस/g, 'मोटा और चमड़े जैसा सख्त'],
  [/मेम्ब्रेनस|मॅम्ब्रेनस/g, 'पतली झिल्ली जैसा'],
  [/सिरॅट|सेरेट|डेंटेट/g, 'आरी जैसे दाँतेदार किनारों वाला'],

  [/पॅनिकल्स|पैनिकल|पॅनिकल/g, 'फैला हुआ फूलों का गुच्छा'],
  [/स्पाइकलेट्स|स्पाईकलेट्स/g, 'घास की छोटी बालियाँ'],
  [/स्पाइकलेट|स्पाईकलेट/g, 'घास की छोटी बाली'],
  [/रेसेम्स|रॅसीम्स|रेसिम|रॅसीम|रेसीम/g, 'लंबी फूलों की बाली'],
  [/ग्ल्यूम्स|ग्ल्युम्स|ग्ल्यूम|ग्ल्युम/g, 'बीज का बाहरी छिलका'],
  [/लेम्मा/g, 'बीज का भीतरी छिलका'],
  [/पेलिया|पॅलिया/g, 'बीज की पतली अंदरूनी झिल्ली'],
  [/रॅकिस|रॅचिस|रैचिस/g, 'बाली की बीच वाली मुख्य डंडी'],
  [/स्पॅथ|स्पैथ/g, 'बाली को ढकने वाला नाव जैसा पत्ता'],
  [/पॅपिलिओनेशस|पैपिलिओनेशियस/g, 'तितली के आकार का फलीदार फूल'],
  [/कॅलिक्स|कैलिक्स/g, 'फूल के नीचे की हरी कटोरी'],
  [/कोरोला/g, 'फूल की रंगीन पंखुड़ियाँ'],
  [/स्टॅमेन्स|स्टैमेन|स्टॅमेन/g, 'फूल के पराग तंतु'],

  [/कॅरिऑप्सिस|कॅरिओप्सिस|कैरिओप्सिस/g, 'घास का छोटा दाना (बीज)'],
  [/ड्रुप्स|ड्रूप|ड्रुप/g, 'अंदर एक गुठली वाला गूदेदार फल'],
  [/समारा/g, 'हवा में उड़ने वाला पंखदार बीज'],
  [/फॉलिकल्स|फॉलिकल/g, 'एक तरफ से फटने वाली फली'],
  [/कॅप्सूल|कैप्सूल/g, 'पकने पर फटने वाली सूखी फली'],
  [/इनडिहिसेन्ट|इनडेहिसेन्ट/g, 'पकने पर बंद रहने वाला फल'],
  [/डिहिसेन्ट|डेहिसेन्ट/g, 'पकने पर अपने आप फटने वाला फल'],

  [/लॅग्युल|लिग्युल|लिग्यूल/g, 'पत्ती के जोड़ पर छोटी झिल्ली या रोएँ'],
  [/ऑरिकल्स|ऑरिकल/g, 'पत्ती के आधार पर छोटे कान'],
  [/कल्म्स|कल्म/g, 'घास का मुख्य तना (डंठल)'],
  [/रायझोम|राइझोम|राइजोम/g, 'ज़मीन के नीचे फैलने वाला गाँठदार तना'],
  [/स्टोलोनिफेरस|स्टोलॉन|स्टोलोन/g, 'ज़मीन पर रेंगकर फैलने वाली डाली'],
  [/अ‍ॅक्सिलरी|एक्सिलरी/g, 'पत्ते की बगल से निकलने वाला'],
  [/टर्मिनल/g, 'टहनी के सिरे पर'],
  [/सबसेसैल|सबसेसाइल|सेसाइल|सेसैल/g, 'बिना डंठल का सीधा जुड़ा हुआ'],
  [/लेंटीसेल|लेंटिसेल|लेन्टीसेल/g, 'छाल पर उभरे हुए छोटे दाने'],
  [/डिसिड्युअस|डेसिड्यूअस/g, 'गर्मी में पत्ते झड़ने वाला'],
  [/पेरिनिअल|पेरेनियल/g, 'कई सालों तक जीवित रहने वाला'],
  [/अ‍ॅन्युअल|एन्युअल/g, 'एक ही मौसम में उगने वाला'],
  [/अ‍ॅलेलोपॅथिक|एलेलोपैथिक/g, 'आस-पास के दूसरे पौधों की बढ़वार रोकने वाला']
];

/**
 * Simplify academic English botanical jargon into plain, visual everyday English.
 * Safe to run before machine translation (prevents transliterations like "ट्रायफोलिओलेट").
 */
export function simplifyEnglishBotanicalJargon(text: string): string {
  if (!text) return '';
  let out = text;
  for (const [re, replacement] of EN_TO_SIMPLE_EN) {
    out = out.replace(re, replacement);
  }
  return out.replace(/\s{2,}/g, ' ').trim();
}

/**
 * Replace any transliterated or overly bookish Devanagari botanical jargon
 * with plain, village-friendly Marathi or Hindi.
 */
export function simplifyDevanagariBotanicalJargon(text: string, lang: 'mr' | 'hi'): string {
  if (!text) return '';
  let out = text;
  const rules = lang === 'hi' ? DEVANAGARI_JARGON_HI : DEVANAGARI_JARGON_MR;
  for (const [re, replacement] of rules) {
    out = out.replace(re, replacement);
  }
  // Clean duplicate parenthetical explanations if replacement already added parentheses
  out = out.replace(/\(\s*\(([^()]+)\)\s*\)/g, '($1)');
  // Collapse redundant repeated nouns that can occur when jargon preceded the same noun
  out = out
    .replace(/फुलोरा\s+फुलोरा/g, 'फुलोरा')
    .replace(/फुले\s+फुले/g, 'फुले')
    .replace(/फूल\s+फूल/g, 'फूल')
    .replace(/पाने\s+पाने/g, 'पाने')
    .replace(/पान\s*\(बेलासारखे\)\s+पाने/g, 'पाने (बेलासारखी)')
    .replace(/पत्ता\s*\(बेल या पलाश जैसा\)\s+पत्तिय[ाँां]+/g, 'पत्तियाँ (बेल या पलाश जैसी)')
    .replace(/\(बी\)\s+बी/g, '(बी)')
    .replace(/बी\s+बी/g, 'बी')
    .replace(/फळ\s+फळ/g, 'फळ')
    .replace(/शेंग\s+शेंग/g, 'शेंग')
    .replace(/फूलों का गुच्छा\s+फूल/g, 'फूलों का गुच्छा');
  return out.replace(/\s{2,}/g, ' ').trim();
}

/**
 * 4. Embedded English terms inside mixed Marathi/Hindi field notes & voice scripts
 * Converts units, regions, wildlife, medicinal actions, and botanical words into accurate,
 * everyday Marathi or Hindi so voice narration and UI descriptions never mix English words.
 */
const EMBEDDED_EN_TO_MR: Array<[RegExp, string]> = [
  // Multi-word phrases first
  [/\bblack\s+cotton\s+soil\b/gi, 'काळी कसदार माती'],
  [/\bcentral\s+india\b/gi, 'मध्य भारत'],
  [/\bpench\s+tiger\s+reserve\b/gi, 'पेंच व्याघ्र प्रकल्प'],
  [/\bwestern\s+maharashtra\b/gi, 'पश्चिम महाराष्ट्र'],
  [/\bindian\s+bison\b/gi, 'गवा'],
  [/\bspotted\s+deer\b/gi, 'चितळ'],
  [/\bbarking\s+deer\b/gi, 'भेकर'],
  [/\bsloth\s+bear\b/gi, 'अस्वल'],
  [/\bwild\s+boar\b/gi, 'रानडुक्कर'],
  [/\bblood\s+pressure\b/gi, 'रक्तदाब'],
  [/\bjoint\s+pain\b/gi, 'सांधेदुखी'],
  [/\bskin\s+diseases?\b/gi, 'त्वचारोग'],
  [/\bstomach\s+ache\b/gi, 'पोटदुखी'],
  [/\bsoil\s+erosion\b/gi, 'जमिनीची धूप'],
  [/\bnitrogen\s+fixation\b/gi, 'जमिनीत नत्र वाढवणे'],
  [/\bdry\s+deciduous\b/gi, 'कोरडे पानझडी'],
  [/\bmoist\s+deciduous\b/gi, 'ओलसर पानझडी'],
  [/\bopen\s+canopy\b/gi, 'मोकळे रान'],
  [/\bcrude\s+protein\b/gi, 'प्रथिने'],
  [/\banti[\s-]?inflammatory\b/gi, 'सूज कमी करणारे'],
  [/\banti[\s-]?bacterial\b/gi, 'जंतुनाशक'],
  [/\banti[\s-]?microbial\b/gi, 'जंतुनाशक'],
  [/\banti[\s-]?fungal\b/gi, 'बुरशीनाशक'],
  [/\banti[\s-]?oxidant\b/gi, 'रोगप्रतिकारक'],
  [/\banti[\s-]?pyretic\b/gi, 'ताप कमी करणारे'],
  [/\banti[\s-]?diabetic\b/gi, 'मधुमेह नियंत्रक'],
  [/\banti[\s-]?septic\b/gi, 'जंतुनाशक'],
  [/\banti[\s-]?spasmodic\b/gi, 'पेटके कमी करणारे'],
  [/\banti[\s-]?helminthic\b/gi, 'कृमिनाशक'],
  [/\bhepatoprotective\b/gi, 'यकृत रक्षक'],
  [/\bbronchodilator\b/gi, 'श्वास मोकळा करणारे'],
  [/\bexpectorant\b/gi, 'कफ पातळ करणारे'],
  [/\banalgesic\b/gi, 'वेदनाशामक'],
  [/\bcarminative\b/gi, 'गॅस व अपचन कमी करणारे'],
  [/\bdigestive\b/gi, 'पचन सुधारणारे'],
  [/\bdiuretic\b/gi, 'लघवी साफ करणारे'],
  [/\blaxative\b/gi, 'पोट साफ करणारे'],
  [/\bastringent\b/gi, 'तुरट'],
  [/\bimmuno[\s-]?modulat\w*\b/gi, 'रोगप्रतिकारशक्ती वाढवणारे'],
  [/\bcardiotonic\b/gi, 'हृदयासाठी शक्तिवर्धक'],
  [/\btonic\b/gi, 'शक्तिवर्धक'],

  // Units & symbols (with numbers or standalone)
  [/(\d+)\s*-\s*(\d+)\s*kg\/ha\b/gi, '$1 ते $2 किलो प्रति हेक्टर'],
  [/\bkg\/ha\b/gi, 'किलो प्रति हेक्टर'],
  [/(\d+(?:\.\d+)?)\s*cm\b/gi, '$1 सेंटीमीटर'],
  [/(\d+(?:\.\d+)?)\s*mm\b/gi, '$1 मिलीमीटर'],
  [/(\d+(?:\.\d+)?)\s*km\b/gi, '$1 किलोमीटर'],
  [/(\d+(?:\.\d+)?)\s*kg\b/gi, '$1 किलो'],
  [/(\d+(?:\.\d+)?)\s*(?:gm|g)\b/gi, '$1 ग्रॅम'],
  [/(\d+(?:\.\d+)?)\s*ml\b/gi, '$1 मिली'],
  [/(\d+(?:\.\d+)?)\s*m\b/gi, '$1 मीटर'],
  [/(\d+(?:\.\d+)?)\s*%/g, '$1 टक्के'],
  [/\bcm\b/gi, 'सेंटीमीटर'],
  [/\bmm\b/gi, 'मिलीमीटर'],

  // Wildlife & animals
  [/\bchital\b|\bcheetal\b/gi, 'चितळ'],
  [/\bsambar\b/gi, 'सांबर'],
  [/\bgaur\b/gi, 'गवा'],
  [/\bnilgai\b/gi, 'नीलगाय'],
  [/\bblackbuck\b/gi, 'काळवीट'],
  [/\blangurs?\b/gi, 'वानर'],
  [/\bmonkeys?\b/gi, 'माकड'],
  [/\btigers?\b/gi, 'वाघ'],
  [/\bleopards?\b/gi, 'बिबट्या'],
  [/\bpeacocks?\b|\bpeafowl\b/gi, 'मोर'],
  [/\bhornbills?\b/gi, 'धनेश पक्षी'],
  [/\bsunbirds?\b/gi, 'शिंजीर पक्षी'],
  [/\bparakeets?\b/gi, 'पोपट'],
  [/\bmunias?\b/gi, 'मुनिया पक्षी'],
  [/\bhoney\s*bees?\b|\bbees?\b/gi, 'मधमाशा'],
  [/\bbutterfl(?:y|ies)\b/gi, 'फुलपाखरे'],
  [/\bcaterpillars?\b/gi, 'अळ्या'],
  [/\bpollinators?\b/gi, 'परागीभवन करणारे कीटक'],
  [/\bherbivores?\b/gi, 'शाकाहारी वन्यप्राणी'],
  [/\blivestock\b|\bcattle\b/gi, 'जनावरे'],
  [/\bgoats?\b/gi, 'शेळ्या'],
  [/\bbirds?\b/gi, 'पक्षी'],
  [/\bwildlife\b/gi, 'वन्यजीव'],
  [/\binsects?\b/gi, 'कीटक'],

  // Regions & geography
  [/\bpench\b/gi, 'पेंच'],
  [/\bsatpura\b/gi, 'सातपुडा'],
  [/\bvidarbha\b/gi, 'विदर्भ'],
  [/\bmaharashtra\b/gi, 'महाराष्ट्र'],
  [/\bnagpur\b/gi, 'नागपूर'],
  [/\bseoni\b/gi, 'सिवनी'],
  [/\bmarathwada\b/gi, 'मराठवाडा'],
  [/\bkonkan\b/gi, 'कोकण'],
  [/\bkhandesh\b/gi, 'खानदेश'],
  [/\bmelghat\b/gi, 'मेळघाट'],
  [/\btadoba\b/gi, 'ताडोबा'],
  [/\bdeccan\b/gi, 'दख्खन'],
  [/\bindia\b/gi, 'भारत'],

  // Ailments & preparations
  [/\basthma\b/gi, 'दमा'],
  [/\bbronchitis\b/gi, 'श्वसननलिका सूज'],
  [/\bcough\b/gi, 'खोकला'],
  [/\bcold\b/gi, 'सर्दी'],
  [/\bfever\b/gi, 'ताप'],
  [/\bmalaria\b/gi, 'हिवताप'],
  [/\bdiabetes\b/gi, 'मधुमेह'],
  [/\bdiarrh(?:oe|e)a\b/gi, 'अतिसार'],
  [/\bdysentery\b/gi, 'हगवण'],
  [/\bindigestion\b/gi, 'अपचन'],
  [/\bconstipation\b/gi, 'बद्धकोष्ठता'],
  [/\bjaundice\b/gi, 'कावीळ'],
  [/\barthritis\b/gi, 'सांधेदुखी'],
  [/\brheumatism\b/gi, 'संधिवात'],
  [/\bwounds?\b/gi, 'जखम'],
  [/\bulcers?\b/gi, 'व्रण'],
  [/\bsnake\s*bites?\b/gi, 'सर्पदंश'],
  [/\bheadaches?\b/gi, 'डोकेदुखी'],
  [/\bimmunity\b/gi, 'रोगप्रतिकारशक्ती'],
  [/\bdecoction\b|\binfusion\b/gi, 'काढा'],
  [/\bpowder\b/gi, 'चूर्ण'],
  [/\bpaste\b|\bpoultice\b/gi, 'लेप'],
  [/\bjuice\b/gi, 'रस'],
  [/\bextract\b/gi, 'अर्क'],
  [/\boil\b/gi, 'तेल'],
  [/\bmedicinal\b/gi, 'औषधी'],
  [/\bayurved(?:ic|a)\b/gi, 'आयुर्वेदिक'],
  [/\btraditional\b/gi, 'पारंपरिक'],
  [/\btoxic\b|\bpoisonous\b/gi, 'विषारी'],

  // Multi-word botanical & ecological phrases (must precede single-word rules)
  [/\bvelvety\s+greyish[\s-]?pubescent\s+stems?\b/gi, 'मखमली करडसर लव असलेली खोडे'],
  [/\bbright\s+yellow\s+flowers?\s+streaked\s+with\s+purple\b/gi, 'जांभळ्या रेषा असलेली चमकदार पिवळी फुले'],
  [/\boblong\s+pods?\s+with\s+deep\s+transversal\s+grooves?\b/gi, 'आडव्या खोल खाचा असलेल्या लांबट शेंगा'],
  [/\bdeep[\s-]?rooted\s+nitrogen\s+fixer\b/gi, 'खोल मुळांनी मातीत नैसर्गिक नत्र वाढवणारी वनस्पती'],
  [/\bprime\s+winter\s+browse\b/gi, 'हिवाळ्यात वन्यजीवांसाठी उत्तम कोवळा चारा'],
  [/\bsubglobose\s+to\s+compressed\s+rounded\s+seeds?\b/gi, 'गोलाकार व किंचित चपट्या बिया'],
  [/\bdark\s+brown\s+to\s+blackish\s+mottled\b/gi, 'गडद तपकिरी ते काळसर ठिपकेदार रंगाच्या'],
  [/\bstony\s+ridge\s+edges?\b/gi, 'खडकाळ डोंगरकडा'],
  [/\bscrub\s+kurans?\b/gi, 'झुडपी गवती कुरणे'],
  [/\bcentral\s+maharashtra\b/gi, 'मध्य महाराष्ट्र'],
  [/\bfor\s+deer\b/gi, 'हरिणांसाठी'],

  // Botany, ecology, seasons & descriptors
  [/\bgrasslands?\b|\bmeadows?\b/gi, 'गवताळ कुरणे'],
  [/\bforests?\b/gi, 'जंगल'],
  [/\bdeciduous\b/gi, 'पानझडी'],
  [/\bevergreen\b/gi, 'सदाहरित'],
  [/\bperennial\b/gi, 'बहुवार्षिक'],
  [/\bannual\b/gi, 'एकवार्षिक'],
  [/\bshrubs?\b/gi, 'झुडूप'],
  [/\bherbs?\b/gi, 'छोटी वनस्पती'],
  [/\bclimbers?\b|\bvines?\b/gi, 'वेल'],
  [/\btrees?\b/gi, 'वृक्ष'],
  [/\bgrass(?:es)?\b/gi, 'गवत'],
  [/\blegumes?\b/gi, 'शेंगवर्गीय वनस्पती'],
  [/\bweeds?\b/gi, 'तण'],
  [/\binvasive\b/gi, 'आक्रमक'],
  [/\bfodder\b|\bforage\b/gi, 'चारा'],
  [/\bpalatability\b|\bpalatable\b/gi, 'चविष्ट चारा'],
  [/\bnutritive\b|\bnutritious\b/gi, 'पौष्टिक'],
  [/\bprotein\b/gi, 'प्रथिने'],
  [/\bnitrogen\b/gi, 'नत्र'],
  [/\bfib(?:er|re)\b/gi, 'तंतुमय पदार्थ'],
  [/\broots?\b/gi, 'मूळ'],
  [/\bbark\b/gi, 'साल'],
  [/\bstems?\b/gi, 'खोड'],
  [/\blea(?:f|ves)\b/gi, 'पाने'],
  [/\bflowers?\b|\bblooms?\b/gi, 'फुले'],
  [/\bfruits?\b/gi, 'फळे'],
  [/\bpods?\b/gi, 'शेंगा'],
  [/\bseeds?\b|\bgrains?\b/gi, 'बिया'],
  [/\bgum\b/gi, 'डिंक'],
  [/\bresin\b/gi, 'राळ'],
  [/\blatex\b|\bsap\b/gi, 'चीक'],
  [/\bthorns?\b|\bspines?\b/gi, 'काटे'],
  [/\baromatic\b|\bfragrant\b/gi, 'सुगंधी'],
  [/\bbitter\b/gi, 'कडू'],
  [/\bsweet\b/gi, 'गोड'],
  [/\bsour\b/gi, 'आंबट'],
  [/\bpungent\b/gi, 'तिखट'],
  [/\bhabitat\b/gi, 'नैसर्गिक अधिवास'],
  [/\bsoils?\b/gi, 'माती'],
  [/\brock(?:y|s)\b/gi, 'खडकाळ'],
  [/\balluvial\b/gi, 'गाळाची'],
  [/\briver\s*banks?\b|\bstreams?\b/gi, 'नदीकाठ'],
  [/\bhills?\b|\bslopes?\b/gi, 'डोंगर उतार'],
  [/\bwastelands?\b|\bfallow\b/gi, 'पडीक जमीन'],
  [/\broadsides?\b/gi, 'रस्त्याकडेला'],
  [/\bmonsoon\b/gi, 'पावसाळा'],
  [/\bwinter\b/gi, 'हिवाळा'],
  [/\bsummer\b/gi, 'उन्हाळा'],
  [/\bdrought\b/gi, 'दुष्काळ'],
  [/\berosion\b/gi, 'धूप'],
  [/\brestoration\b/gi, 'पुनर्निर्मिती'],
  [/\bconservation\b/gi, 'संवर्धन'],
  [/\bvelvety\b/gi, 'मखमली'],
  [/\bpubescent\b/gi, 'बारीक लव असलेले'],
  [/\bgreyish\b|\bgrayish\b/gi, 'करडसर'],
  [/\bstreaked\b/gi, 'रेषा असलेले'],
  [/\bmottled\b/gi, 'ठिपकेदार'],
  [/\bblackish\b/gi, 'काळसर'],
  [/\bsubglobose\b/gi, 'गोलाकार'],
  [/\bcompressed\b/gi, 'चपटे'],
  [/\brounded\b/gi, 'गोलसर'],
  [/\boblong\b/gi, 'लांबट'],
  [/\bgrooves?\b/gi, 'खाचा'],
  [/\bwoody\b/gi, 'काष्ठमय'],
  [/\bsub[\s-]?shrubs?\b/gi, 'छोटे झुडूप'],
  [/\bshrubs?\b/gi, 'झुडूप'],
  [/\bdeep[\s-]?rooted\b/gi, 'खोल मुळांचे'],
  [/\bperennial\b/gi, 'बहुवार्षिक'],
  [/\bannual\b/gi, 'एकवार्षिक'],
  [/\bnectar\b/gi, 'मकरंद'],
  [/\bhoney\b/gi, 'मध'],
  [/\btimber\b|\bwood\b/gi, 'लाकूड'],
  [/\bhigh\b/gi, 'उच्च'],
  [/\bmedium\b|\bmoderate\b/gi, 'मध्यम'],
  [/\blow\b/gi, 'कमी']
];

const EMBEDDED_EN_TO_HI: Array<[RegExp, string]> = [
  [/\bblack\s+cotton\s+soil\b/gi, 'काली उपजाऊ मिट्टी'],
  [/\bcentral\s+india\b/gi, 'मध्य भारत'],
  [/\bpench\s+tiger\s+reserve\b/gi, 'पेंच बाघ अभयारण्य'],
  [/\bvelvety\s+greyish[\s-]?pubescent\s+stems?\b/gi, 'मखमली धूसर रोएँदार तना'],
  [/\bbright\s+yellow\s+flowers?\s+streaked\s+with\s+purple\b/gi, 'बैंगनी धारियों वाले चमकीले पीले फूल'],
  [/\boblong\s+pods?\s+with\s+deep\s+transversal\s+grooves?\b/gi, 'गहरी आड़ी धारियों वाली लंबी फली'],
  [/\bdeep[\s-]?rooted\s+nitrogen\s+fixer\b/gi, 'गहरी जड़ों से मिट्टी में प्राकृतिक नत्र बढ़ाने वाला पौधा'],
  [/\bprime\s+winter\s+browse\b/gi, 'सर्दियों में वन्यजीवों के लिए उत्तम कोमल चारा'],
  [/\bsubglobose\s+to\s+compressed\s+rounded\s+seeds?\b/gi, 'गोल व हल्के चपटे बीज'],
  [/\bdark\s+brown\s+to\s+blackish\s+mottled\b/gi, 'गहरे भूरे से काले धब्बेदार रंग के'],
  [/\bstony\s+ridge\s+edges?\b/gi, 'पथरीली पहाड़ी कगार'],
  [/\bscrub\s+kurans?\b/gi, 'झाड़ीदार घास के मैदान'],
  [/\banti[\s-]?inflammatory\b/gi, 'सूजन कम करने वाला'],
  [/\banti[\s-]?bacterial\b|\banti[\s-]?microbial\b|\banti[\s-]?septic\b/gi, 'जीवाणुरोधी'],
  [/\banti[\s-]?oxidant\b/gi, 'रोग प्रतिरोधक'],
  [/\banti[\s-]?pyretic\b/gi, 'बुखार कम करने वाला'],
  [/\bhepatoprotective\b/gi, 'लिवर रक्षक'],
  [/\bexpectorant\b/gi, 'कफ निकालने वाला'],
  [/\banalgesic\b/gi, 'दर्द निवारक'],
  [/\bdigestive\b/gi, 'पाचन सुधारने वाला'],
  [/\btonic\b/gi, 'शक्तिवर्धक'],
  [/(\d+)\s*-\s*(\d+)\s*kg\/ha\b/gi, '$1 से $2 किलो प्रति हेक्टेयर'],
  [/\bkg\/ha\b/gi, 'किलो प्रति हेक्टेयर'],
  [/(\d+(?:\.\d+)?)\s*cm\b/gi, '$1 सेंटीमीटर'],
  [/(\d+(?:\.\d+)?)\s*mm\b/gi, '$1 मिलीमीटर'],
  [/(\d+(?:\.\d+)?)\s*km\b/gi, '$1 किलोमीटर'],
  [/(\d+(?:\.\d+)?)\s*kg\b/gi, '$1 किलो'],
  [/(\d+(?:\.\d+)?)\s*(?:gm|g)\b/gi, '$1 ग्राम'],
  [/(\d+(?:\.\d+)?)\s*ml\b/gi, '$1 मिली'],
  [/(\d+(?:\.\d+)?)\s*m\b/gi, '$1 मीटर'],
  [/(\d+(?:\.\d+)?)\s*%/g, '$1 प्रतिशत'],
  [/\bchital\b|\bcheetal\b/gi, 'चीतल'],
  [/\bsambar\b/gi, 'सांभर'],
  [/\bgaur\b/gi, 'गौर'],
  [/\bnilgai\b/gi, 'नीलगाय'],
  [/\bpench\b/gi, 'पेंच'],
  [/\bsatpura\b/gi, 'सतपुड़ा'],
  [/\bvidarbha\b/gi, 'विदर्भ'],
  [/\bmaharashtra\b/gi, 'महाराष्ट्र'],
  [/\basthma\b/gi, 'दमा'],
  [/\bcough\b/gi, 'खांसी'],
  [/\bcold\b/gi, 'जुकाम'],
  [/\bfever\b/gi, 'बुखार'],
  [/\bdiabetes\b/gi, 'मधुमेह'],
  [/\bdiarrh(?:oe|e)a\b/gi, 'दस्त'],
  [/\bwounds?\b/gi, 'घाव'],
  [/\bdecoction\b|\binfusion\b/gi, 'काढ़ा'],
  [/\bpowder\b/gi, 'चूर्ण'],
  [/\bpaste\b|\bpoultice\b/gi, 'लेप'],
  [/\bjuice\b/gi, 'रस'],
  [/\boil\b/gi, 'तेल'],
  [/\bmedicinal\b/gi, 'औषधीय'],
  [/\bgrasslands?\b|\bmeadows?\b/gi, 'घास के मैदान'],
  [/\bforests?\b/gi, 'जंगल'],
  [/\bfodder\b|\bforage\b/gi, 'चारा'],
  [/\bprotein\b/gi, 'पोषक तत्व'],
  [/\bnitrogen\b/gi, 'नत्र'],
  [/\broots?\b/gi, 'जड़'],
  [/\bbark\b/gi, 'छाल'],
  [/\bstems?\b/gi, 'तना'],
  [/\blea(?:f|ves)\b/gi, 'पत्तियां'],
  [/\bflowers?\b/gi, 'फूल'],
  [/\bfruits?\b/gi, 'फल'],
  [/\bpods?\b/gi, 'फली'],
  [/\bseeds?\b/gi, 'बीज'],
  [/\bhabitat\b/gi, 'प्राकृतिक आवास'],
  [/\bsoils?\b/gi, 'मिट्टी'],
  [/\bmonsoon\b/gi, 'मानसून'],
  [/\bwinter\b/gi, 'सर्दी'],
  [/\bsummer\b/gi, 'गर्मी']
];

const DEVANAGARI_LOANWORDS_TO_PURE_MR: Array<[RegExp, string]> = [
  [/ताकद देणारे घटक\s*\(\s*प्रोटीन\s*\)/g, 'पोषक प्रथिने'],
  [/पॉलिश\s*पेपरसारखे/g, 'खडबडीत कागदासारखे'],
  [/पॉलिश\s*पेपर/g, 'खडबडीत कागद'],
  [/गोल\s*रिंग/g, 'गोल कडे'],
  [/रिंगसारखी/g, 'अंगठीसारखी'],
  [/रिंगसारखे/g, 'अंगठीसारखे'],
  [/रिंग/g, 'गोल कडे'],
  [/फोटोमध्ये|फोटोंमध्ये|फोटोत/g, 'छायाचित्रात'],
  [/फोटो/g, 'छायाचित्र'],
  [/प्रोटीन/g, 'प्रथिने'],
  [/कपसारखा|कपसारखी|कपसारखे/g, 'वाटीसारखे'],
  [/लहान\s*कप/g, 'लहान वाटी'],
  [/कप\s*आकाराचे/g, 'वाटीच्या आकाराचे'],
  [/हिल\s*स्टेशन/g, 'डोंगरी परिसर'],
  [/हिल्स|हिल\b/g, 'डोंगर'],
  [/ग्रासलँड/g, 'गवताळ कुरण'],
  [/ग्रास/g, 'गवत'],
  [/ट्री\b/g, 'वृक्ष'],
  [/टॉनिक/g, 'शक्तिवर्धक'],
  [/व्हिटॅमिन|विटामिन/g, 'जीवनसत्त्व'],
  [/किडनी/g, 'मूत्रपिंड'],
  [/लीवर|लिव्हर|लिवर/g, 'यकृत'],
  [/पावडर/g, 'चूर्ण'],
  [/बॅक्टेरिया/g, 'जंतू'],
  [/कोलेस्टेरॉल/g, 'रक्तातील चरबी'],
  [/अ‍ॅलर्जी|अॅलर्जी|एलर्जी/g, 'खाज व पुरळ'],
  [/मलेरिया/g, 'हिवताप'],
  [/बायोमास/g, 'जैवभार'],
  [/बायो/g, 'जैव'],
  [/रोड\s*साईड|रोडसाइड/g, 'रस्त्याकडेला'],
  [/रोड/g, 'रस्ता'],
  [/झोन/g, 'क्षेत्र'],
  [/स्टॉक/g, 'देठ'],
  [/सेमी\.?(?=\s|$|[.,।)–\-])/g, 'सेंटीमीटर'],
  [/मिमी\.?(?=\s|$|[.,।)–\-])/g, 'मिलीमीटर'],
  [/मी\.(?=\s|$|[.,।)–\-])/g, 'मीटर']
];

const DEVANAGARI_LOANWORDS_TO_PURE_HI: Array<[RegExp, string]> = [
  [/पॉलिश\s*पेपर/g, 'खुरदुरा कागज़'],
  [/गोल\s*रिंग/g, 'गोल छल्ला'],
  [/रिंग/g, 'छल्ला'],
  [/फोटो/g, 'चित्र'],
  [/प्रोटीन/g, 'पोषक तत्व'],
  [/कप\s*जैसे|कप\s*जैसा/g, 'कटोरी जैसा'],
  [/ग्रास/g, 'घास'],
  [/टॉनिक/g, 'शक्तिवर्धक'],
  [/विटामिन|व्हिटॅमिन/g, 'पोषक तत्व'],
  [/किडनी/g, 'गुर्दा'],
  [/लीवर|लिवर/g, 'यकृत'],
  [/पावडर|पाउडर/g, 'चूर्ण'],
  [/बैक्टीरिया|बॅक्टेरिया/g, 'जीवाणु'],
  [/एलर्जी/g, 'खुजली व दाने'],
  [/मलेरिया/g, 'मलेरिया बुखार'],
  [/रोड/g, 'सड़क'],
  [/ज़ोन|झोन/g, 'क्षेत्र'],
  [/सेमी\.?(?=\s|$|[.,।)–\-])/g, 'सेंटीमीटर'],
  [/मिमी\.?(?=\s|$|[.,।)–\-])/g, 'मिलीमीटर'],
  [/मी\.(?=\s|$|[.,।)–\-])/g, 'मीटर']
];

/**
 * Replaces embedded English botanical, medicinal, wildlife, region, and unit words
 * inside mixed Marathi or Hindi text so village users read clean native language.
 */
export function translateEmbeddedEnglishForDevanagari(text: string, lang: 'mr' | 'hi'): string {
  if (!text) return '';
  let out = text;
  const rules = lang === 'hi' ? EMBEDDED_EN_TO_HI : EMBEDDED_EN_TO_MR;
  for (const [re, replacement] of rules) {
    out = out.replace(re, replacement);
  }
  return out.replace(/\s{2,}/g, ' ').trim();
}

/**
 * Produces 100% pure Marathi or Hindi spoken text for AI Voice generation:
 * 1. Strips redundant parenthetical English/Latin translations like "(Chital)" or "(Justicia adhatoda)".
 * 2. Translates embedded English botanical/medicinal/wildlife/unit words into Marathi/Hindi.
 * 3. Replaces transliterated botanical jargon and English loanwords with plain everyday Marathi/Hindi.
 * 4. Removes any leftover stray ASCII English words so AI voice never switches accents mid-sentence.
 */
export function sanitizePureDevanagariVoice(text: string, lang: 'mr' | 'hi'): string {
  if (!text) return '';
  let out = text;

  // 0. Preserve explicitly announced Latin scientific binomial names (e.g. "शास्त्रीय नाव Madhuca longifolia")
  const preservedSciNames: string[] = [];
  out = out.replace(
    /((?:शास्त्रीय|वैज्ञानिक|वनस्पतीशास्त्रीय)\s+(?:नाव|नाम)\s*[:\-]?\s*)([A-Za-z][A-Za-z.\-']*(?:\s+[A-Za-z][A-Za-z.\-']*){0,4})/g,
    (_match, prefix: string, sci: string) => {
      const idx = preservedSciNames.length;
      const cleanSci = sci.replace(/\s+/g, ' ').trim();
      preservedSciNames.push(`${prefix.replace(/\s*[:\-]\s*$/, ' ').trim()} ${cleanSci}`);
      return `⟦${idx}⟧`;
    }
  );

  // 1. Remove parenthetical blocks that are purely English/Latin (e.g. "(Chital)", "(Poaceae)", "(High)")
  out = out.replace(/\(\s*[A-Za-z0-9\s.,;:/'&\-+]+\s*\)/g, ' ');

  // 2. Translate embedded English botanical, medical, wildlife & unit words
  out = translateEmbeddedEnglishForDevanagari(out, lang);

  // 3. Simplify transliterated botanical jargon into plain village Marathi/Hindi
  out = simplifyDevanagariBotanicalJargon(out, lang);

  // 4. Replace Devanagari-transliterated English loanwords & expand spoken units
  const loanwordRules = lang === 'hi' ? DEVANAGARI_LOANWORDS_TO_PURE_HI : DEVANAGARI_LOANWORDS_TO_PURE_MR;
  for (const [re, replacement] of loanwordRules) {
    out = out.replace(re, replacement);
  }

  // 5. Strip any remaining isolated English/Latin tokens (2+ ASCII letters) while preserving Devanagari & numbers
  out = out
    .replace(/\b[A-Za-z][A-Za-z\-']*[A-Za-z]\b/g, ' ')
    .replace(/\b[A-Za-z]\b/g, ' ')
    // Collapse dictionary slash-synonym pairs ("तेजस्वी / चमकदार" -> "तेजस्वी", "मोकळे / उघडे" -> "मोकळे")
    .replace(/([^\s,;:.!?।/]+)\s*\/\s*([^\s,;:.!?।/]+)/g, '$1')
    .replace(/\s*\/\s*/g, ', ')
    // Smooth harsh separators (;, —, ·, |) into gentle natural spoken pauses
    .replace(/\s*[·•|]\s*/g, ', ')
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s*;\s*/g, ', ')
    .replace(/\(\s*\)/g, ' ')
    .replace(/\[\s*\]/g, ' ')
    // Clean dangling prepositions left behind by partial word-level translations
    .replace(/(^|[.!?।]\s+)(?:सह|ते|साठी|व|आणि)\s+/g, '$1')
    .replace(/\s+(?:सह|ते|साठी)\s*(?=[.,!?।]|$)/g, '')
    .replace(/\s*[,;:/]+\s*([.!?।])/g, '$1')
    .replace(/([.!?।])\s*[,;:/]+/g, '$1')
    .replace(/,\s*,+/g, ',')
    .replace(/\.{2,}/g, '.')
    .replace(/\s+([.,!?।])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // 6. Restore preserved scientific name phrases intact
  if (preservedSciNames.length > 0) {
    out = out.replace(/⟦(\d+)⟧/g, (_m, idxStr: string) => preservedSciNames[Number(idxStr)] || '');
    out = out.replace(/\s+([.,!?।])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  }

  return out;
}

/**
 * Unified plain-language pass for any UI text in Marathi, Hindi, or English.
 */
export function toPlainBotanicalLanguage(text: string | undefined | null, lang: PlainLang): string {
  if (!text) return '';
  if (lang === 'en') {
    return simplifyEnglishBotanicalJargon(text);
  }
  const withDevanagariTerms = translateEmbeddedEnglishForDevanagari(text, lang);
  return simplifyDevanagariBotanicalJargon(withDevanagariTerms, lang);
}
