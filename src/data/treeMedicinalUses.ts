import { GrassSpecies } from '../types';

export interface TreeMedicinalProfile {
  partsUsed: string;
  partsUsedMr: string;
  medicinalUses: string;
  medicinalUsesMr: string;
  preparationMethod: string;
  preparationMethodMr: string;
  ailmentsTreated: string[];
  therapeuticActions: string[];
  safetyWarning?: string;
  safetyWarningMr?: string;
}

/**
 * Scientifically & ethnobotanically curated Ayurvedic and Vidarbha tribal medicinal
 * profiles for all native Forest Trees of Pench & Maharashtra.
 */
export const TREE_MEDICINAL_PROFILES: Record<string, TreeMedicinalProfile> = {
  // ===== CORE FOREST TREES (forestTrees.ts - 36 species) =====
  tectona_grandis: {
    partsUsed: 'Heartwood (oil & paste), flowers, seeds, bark',
    partsUsedMr: 'गाभ्याचे लाकूड (तेल व लेप), फुले, बिया, साल',
    medicinalUses: 'Heartwood paste soothes headaches, burning skin inflammations, and toothache; flower and seed decoctions are used in Ayurveda for urinary difficulty (Mutrakricchra) and excess pitta.',
    medicinalUsesMr: 'सागवानाच्या गाभ्याचा लेप डोकेदुखी, त्वचेची आग व सूज कमी करतो; फुले व बियांचा काढा मूत्रविकार, लघवीची जळजळ व दाह शांत करण्यासाठी आयुर्वेदात वापरतात.',
    preparationMethod: 'Rub heartwood with clean water on a stone to apply paste externally on forehead or inflamed skin; flower infusion (1–2 g) taken under guidance.',
    preparationMethodMr: 'गाभ्याचे लाकूड पाण्यात उगाळून कपाळावर किंवा सुजलेल्या त्वचेवर लावावे; फुलांचा सौम्य काढा वैद्यकीय सल्ल्याने घ्यावा.',
    ailmentsTreated: ['त्वचेची जळजळ व सूज', 'डोकेदुखी (बाह्य लेप)', 'लघवीची जळजळ (मूत्रकृच्छ्र)', 'जंत व दाह'],
    therapeuticActions: ['दाहशामक (Cooling)', 'सूज कमी करणारे', 'मूत्रल (Diuretic)']
  },
  butea_monosperma: {
    partsUsed: 'Flowers (Tesu), red gum (Kamarkas / Palash Gond), seeds, bark',
    partsUsedMr: 'पळसाची फुले, लाल डिंक (कमरकस), बिया (पळसपापडी), साल',
    medicinalUses: 'Palash gum (Kamarkas) is a renowned postpartum & back-strength tonic and controls diarrhea; flower infusion relieves urinary burning & heatstroke; seeds are a classic Ayurvedic anthelmintic.',
    medicinalUsesMr: 'पळसाचा लाल डिंक (कमरकस) कंबरदुखी, प्रसूतीपश्चात अशक्तपणा व अतिसारावर अत्यंत गुणकारी; फुलांचा फांट उन्हाळी व लघवीच्या जळजळीवर उपयोगी; पळसपापडी बिया जंतनाशक मानल्या जातात.',
    preparationMethod: 'Soak 3–4 dried flowers overnight in water and strain for cooling drink; 1–2 g roasted Kamarkas gum in laddoo or warm milk; seed powder only in tiny guided doses.',
    preparationMethodMr: '३–४ सुकी फुले रात्रभर पाण्यात भिजवून सकाळी गाळून प्यावीत; कमरकस डिंक तुपात तळून लाडूत किंवा दुधातून १–२ ग्रॅम घ्यावा.',
    ailmentsTreated: ['कंबरदुखी व अशक्तपणा', 'उन्हाळी व लघवीची जळजळ', 'पोटातील जंत', 'अतिसार व त्वचा विकार'],
    therapeuticActions: ['बल्य व स्तंभक (Tonic & Astringent)', 'कृमिघ्न (Anthelmintic)', 'दाहशामक (Cooling)']
  },
  madhuca_longifolia: {
    partsUsed: 'Fleshy sweet flowers, seed oil (Mahua butter), stem bark',
    partsUsedMr: 'मोहाची गोड फुले, बियांचे तेल (टोळी तेल), खोडाची साल',
    medicinalUses: 'Nutritious flowers restore physical vigor, soothe dry cough, and support lactation; warm seed oil relieves rheumatic joint stiffness and cracked heels; astringent bark decoction helps bleeding gums and diarrhea.',
    medicinalUsesMr: 'मोहाची पौष्टिक फुले अशक्तपणा, कोरडा खोकला व मातांचे दूध वाढवण्यासाठी उपयोगी; टोळीचे (बियांचे) कोमट तेल सांधेदुखी, वात व पायांच्या भेगांवर गुणकारी; सालीचा काढा हिरड्यांच्या तक्रारी व जुलाबावर वापरतात.',
    preparationMethod: 'Simmer 10–15 g clean dried flowers in milk as a nourishing tonic; massage warm seed oil onto aching joints; gargle diluted bark decoction for gum care.',
    preparationMethodMr: 'स्वच्छ सुकी फुले दुधात उकळून पौष्टिक पेय घ्यावे; सांधेदुखीवर कोमट टोळी तेल चोळावे; हिरड्यांसाठी सालीच्या काढ्याने गुळण्या कराव्यात.',
    ailmentsTreated: ['अशक्तपणा व थकवा', 'सांधेदुखी व वात (तेल मालिश)', 'कोरडा खोकला', 'हिरड्यांचा कमकुवतपणा'],
    therapeuticActions: ['बल्य व बृंहण (Nourishing Tonic)', 'वातशामक (Anti-rheumatic)', 'कफ-पित्त शामक']
  },
  terminalia_elliptica: {
    partsUsed: 'Thick crocodile-bark, leaves',
    partsUsedMr: 'खोडाची जाड साल (असन/ऐन साल), पाने',
    medicinalUses: 'Rich in tannins and cardiac-friendly polyphenols; bark decoction is traditionally used in Vidarbha for diarrhea, dysentery, bleeding gums, wound washing, and supportive heart care alongside Arjuna.',
    medicinalUsesMr: 'टॅनिन व औषधी सत्वांनी समृद्ध ऐनाची साल जुलाब, रक्ती आव, जखमा धुण्यासाठी व हिरड्यांच्या सूजेवर पारंपरिकरीत्या वापरतात; अर्जुनाप्रमाणे हृदयपोषक गुणधर्मही आढळतात.',
    preparationMethod: 'Boil 5 g crushed inner bark in 1 cup water until reduced to half; use strained decoction for wound wash or gargling, or take orally under Ayurvedic guidance.',
    preparationMethodMr: '५ ग्रॅम ऐन साल १ कप पाण्यात निम्मे होईपर्यंत उकळून गाळावे; जखमा धुण्यासाठी, गुळण्यांसाठी किंवा वैद्यांच्या सल्ल्याने सेवनासाठी वापरावे.',
    ailmentsTreated: ['जुलाब व आव', 'जखमा व व्रण (बाह्य धुणे)', 'हिरड्यांमधून रक्त येणे', 'कफ व हृदय पोषण'],
    therapeuticActions: ['स्तंभक (Astringent)', 'व्रणरोपक (Wound Healing)', 'हृदयपोषक']
  },
  terminalia_arjuna: {
    partsUsed: 'Inner reddish stem bark (Arjuna Tvak)',
    partsUsedMr: 'खोडाची आतील गुलाबी-तांबूस साल (अर्जुन छाल)',
    medicinalUses: 'Ayurveda’s foremost cardioprotective tree ("Hridya") — strengthens heart muscles, supports healthy blood pressure and cholesterol balance, aids bone fracture recovery, and heals ulcers.',
    medicinalUsesMr: 'आयुर्वेदातील सर्वोत्तम हृदयपोषक ("हृद्य") वृक्ष — हृदयाच्या स्नायूंना बळकटी देणे, रक्तदाब व कोलेस्टेरॉल संतुलित ठेवणे, हाडे जोडण्यास मदत करणे व जखमा भरण्यासाठी प्रसिद्ध.',
    preparationMethod: 'Simmer 3–5 g Arjuna bark powder in 1 cup milk + 1 cup water until only milk remains ("Arjuna Ksheerapaka"), strain and drink warm.',
    preparationMethodMr: '३–५ ग्रॅम अर्जुन सालीचे चूर्ण १ कप दूध व १ कप पाण्यात पाणी आटेपर्यंत उकळून ("अर्जुन क्षीरपाक") गाळून कोमट प्यावे.',
    ailmentsTreated: ['हृदयविकार व हृदयदुर्बलता', 'उच्च रक्तदाब व कोलेस्टेरॉल', 'हाड मोडल्यावर बळकटी', 'रक्तस्राव व व्रण'],
    therapeuticActions: ['हृद्य (Cardioprotective)', 'रक्तदाब संतुलक', 'अस्थिसंधानक (Bone-healing)']
  },
  terminalia_bellirica: {
    partsUsed: 'Dried fruit rind (Bibhitaki — 1 of the 3 Triphala fruits)',
    partsUsedMr: 'पक्व फळाची साल (बिभीतक — त्रिफळातील एक प्रमुख फळ)',
    medicinalUses: 'Key Triphala constituent renowned for clearing chest congestion, chronic cough, hoarse voice, asthma support, healthy bowel movement, and hair/eye nourishment.',
    medicinalUsesMr: 'त्रिफळा चूर्णातील महत्त्वाचे फळ — जुनाट खोकला, छातीतील कफ, घसा बसणे, दमा, बद्धकोष्ठता दूर करण्यासाठी तसेच केस व डोळ्यांच्या आरोग्यासाठी अत्यंत उपयुक्त.',
    preparationMethod: 'Roast fruit rind lightly and chew a tiny piece with honey for cough/hoarseness, or take 2–3 g powder with warm water at night.',
    preparationMethodMr: 'फळाची साल थोडी भाजून मधासोबत चाटल्यास खोकला व घसा बसणे बरे होते; २–३ ग्रॅम चूर्ण रात्री कोमट पाण्यासोबत घ्यावे.',
    ailmentsTreated: ['खोकला व छातीतील कफ', 'घसा बसणे (स्वरभेद)', 'बद्धकोष्ठता व पचन', 'केस गळणे'],
    therapeuticActions: ['कफघ्न (Expectorant)', 'रेचक व पचनवर्धक', 'रसायन (Rejuvenative)']
  },
  phyllanthus_emblica: {
    partsUsed: 'Fresh & dried fruits (Amla / Amalaki), seeds',
    partsUsedMr: 'ताजी व सुकी आवळा फळे (आमलकी), बिया',
    medicinalUses: 'Supreme Ayurvedic Rasayana rich in bioavailable Vitamin C and antioxidants — boosts immunity, cools hyperacidity, supports liver, eye vision, blood sugar, and premature greying.',
    medicinalUsesMr: 'व्हिटॅमिन-सी ने परिपूर्ण आयुर्वेदातील सर्वोत्तम रसायन — रोगप्रतिकारशक्ती वाढवणे, आम्लपित्त शांत करणे, डोळे, केस, यकृत व मधुमेहासाठी अत्यंत हितकारक.',
    preparationMethod: 'Consume 15–20 ml fresh Amla juice diluted with water each morning, or 3 g dried Amla powder with honey/warm water.',
    preparationMethodMr: 'दररोज सकाळी १५–२० मिली ताजा आवळा रस पाण्यात मिसळून प्यावा किंवा ३ ग्रॅम आवळा चूर्ण कोमट पाण्यासोबत घ्यावे.',
    ailmentsTreated: ['आम्लपित्त व पोटाची आग', 'रोगप्रतिकारशक्ती वाढ', 'केस गळणे व अकाली पांढरे होणे', 'डोळ्यांचे आरोग्य व मधुमेह'],
    therapeuticActions: ['रसायन (Antioxidant Tonic)', 'त्रिदोषशामक', 'पित्तशामक व यकृतपोषक']
  },
  diospyros_melanoxylon: {
    partsUsed: 'Ripe fruits, dried flowers, bark, tender leaves',
    partsUsedMr: 'पिकलेली टेंभुर्णीची फळे, सुकी फुले, साल, कोवळी पाने',
    medicinalUses: 'Astringent bark and unripe fruit decoctions treat chronic diarrhea and dysentery; ripe sweet fruits are cooling and nourishing in summer; dried flowers are used in tribal medicine for urinary and skin ailments.',
    medicinalUsesMr: 'तुरट साल व कच्च्या फळाचा काढा जुलाब व रक्ती आवेवर गुणकारी; पिकलेली गोड टेंभुर्णी फळे उन्हाळ्यात थंडावा व ऊर्जा देतात; सुकी फुले मूत्र व त्वचा विकारांवर वापरतात.',
    preparationMethod: 'Eat ripe summer fruits fresh; boil 3–4 g inner bark in water for mild astringent decoction in loose motions.',
    preparationMethodMr: 'उन्हाळ्यात पिकलेली टेंभुर्णीची फळे ताजी खावीत; जुलाबावर ३–४ ग्रॅम सालीचा काढा वैद्यकीय सल्ल्याने घ्यावा.',
    ailmentsTreated: ['जुलाब व अतिसार', 'उन्हाळ्यातील थकवा व दाह', 'त्वचा विकार', 'मूत्रविकार'],
    therapeuticActions: ['स्तंभक (Astringent)', 'दाहशामक (Cooling)', 'पौष्टिक']
  },
  bombax_ceiba: {
    partsUsed: 'Dark resin gum (Mocharasa), roots (Semal Musli), flowers, thorns',
    partsUsedMr: 'काळा डिंक (मोचरस), कोवळी मुळे (सेमल मुसळी), फुले, काटे',
    medicinalUses: 'Mocharasa gum is a premier Ayurvedic hemostatic and anti-diarrheal for bleeding piles, menorrhagia, and dysentery; young root powder (Semal Musli) is a cooling strength tonic; thorn paste clears facial acne.',
    medicinalUsesMr: 'सावरीचा मोचरस डिंक रक्ती मूळव्याध, अतिरक्तस्राव व रक्ती आवेवर अत्यंत प्रभावी; कोवळ्या मुळांचे चूर्ण (सेमल मुसळी) शक्तीवर्धक रसायन आहे; काटे दुधात उगाळून लावल्यास चेहऱ्यावरील मुरूम जातात.',
    preparationMethod: 'Take 1–2 g Mocharasa powder with buttermilk or warm milk for bleeding disorders; rub young stem thorns in milk and apply externally on pimples.',
    preparationMethodMr: '१–२ ग्रॅम मोचरस डिंक ताक किंवा दुधातून घ्यावा; चेहऱ्यावरील मुरमांसाठी खोडाचे काटे दुधात उगाळून लेप लावावा.',
    ailmentsTreated: ['रक्ती मूळव्याध व अतिसार', 'चेहऱ्यावरील मुरूम व डाग', 'शारीरिक अशक्तपणा', 'अतिरक्तस्राव'],
    therapeuticActions: ['रक्तस्तंभक (Hemostatic)', 'शीतल बल्य रसायन', 'त्वचा शुद्धीकरण']
  },
  anogeissus_latifolia: {
    partsUsed: 'Edible translucent gum (Dhaora / Ghatti Gum), bark',
    partsUsedMr: 'धामोड्याचा स्वच्छ डिंक (धावडा डिंक), खोडाची साल',
    medicinalUses: 'Premium Ghatti gum is prized across Maharashtra for winter nourishing laddoos, postpartum recovery, joint lubrication, and soothing cough; astringent bark heals chronic wounds and diarrhea.',
    medicinalUsesMr: 'धावड्याचा शुद्ध डिंक हिवाळी पौष्टिक लाडू, प्रसूतीपश्चात ताकद, सांध्यांची झीज व कंबरदुखीसाठी महाराष्ट्रात अत्यंत प्रसिद्ध; सालीचा काढा जुलाब व जखमांवर उपयोगी.',
    preparationMethod: 'Lightly fry 5–10 g pure Dhaora gum in cow ghee and mix into dry-fruit laddoos or dissolve in warm milk.',
    preparationMethodMr: '५–१० ग्रॅम शुद्ध धावडा डिंक साजूक तुपात तळून सुकामेव्याच्या लाडूत किंवा कोमट दुधातून घ्यावा.',
    ailmentsTreated: ['कंबरदुखी व सांध्यांची झीज', 'प्रसूतीपश्चात अशक्तपणा', 'जुनाट जखमा', 'खोकला व अजीर्ण'],
    therapeuticActions: ['बल्य व स्निग्ध (Nourishing)', 'संधिपोषक', 'स्तंभक (Astringent)']
  },
  buchanania_lanzan: {
    partsUsed: 'Kernels (Charoli / Chironji), gum, bark, leaf paste',
    partsUsedMr: 'चारोळी बिया (चिरोंजी), डिंक, साल, पाने',
    medicinalUses: 'Charoli seeds are an energy-dense brain & vitality tonic, soothe skin rashes when applied as a milk paste, and relieve constipation; gum is used in Vidarbha tribal remedies for intercostal pain and diarrhea.',
    medicinalUsesMr: 'चारोळी बिया बुद्धी, ताकद व चेहऱ्याच्या कांतीसाठी उत्कृष्ट रसायन आहेत; चारोळी दुधात वाटून लावल्यास त्वचेचे डाग व पुरळ जातात; चारोळीचा डिंक जुलाब व छातीतील दुखण्यावर वापरतात.',
    preparationMethod: 'Soak 5–10 g Charoli kernels in milk for nutrition, or grind with rosewater/milk into a soothing facial pack.',
    preparationMethodMr: '५–१० ग्रॅम चारोळी दुधात उकळून खावी; त्वचा व मुरमांवर चारोळी गुलाबपाण्यात वाटून लेप लावावा.',
    ailmentsTreated: ['अशक्तपणा व स्मरणशक्ती', 'त्वचेचे डाग व मुरूम', 'जुलाब (डिंक)', 'कोरडी त्वचा'],
    therapeuticActions: ['बृंहण व बल्य (Nourishing Tonic)', 'त्वचा कांतिवर्धक', 'शीतल व स्निग्ध']
  },
  schleichera_oleosa: {
    partsUsed: 'Seed oil (Kusum / Macassar Oil), bark, unripe fruit',
    partsUsedMr: 'कुसुंब बियांचे तेल (मॅकॅसर ऑईल), साल, कच्चे फळ',
    medicinalUses: 'Kusum seed oil is famous externally for relieving rheumatic joint pain, stubborn eczema, scabies, itching, and promoting thick hair growth; bark paste is applied on skin inflammations.',
    medicinalUsesMr: 'कुसुंब बियांचे तेल सांधेदुखी, संधिवात, खरूज, नायटा, खाज व केस वाढीसाठी बाह्य उपचारात अत्यंत प्रसिद्ध आहे; सालीचा लेप त्वचेच्या सूजेवर लावतात.',
    preparationMethod: 'Apply warm Kusum oil externally over aching joints, scalp, or itchy skin patches (strictly external use for seed oil).',
    preparationMethodMr: 'कोमट कुसुंब तेल फक्त बाह्य वापरासाठी सांध्यांवर, डोक्याच्या त्वचेवर किंवा खाज असलेल्या भागावर लावावे.',
    ailmentsTreated: ['संधिवात व सांधेदुखी (मालिश)', 'खरूज, नायटा व त्वचेची खाज', 'केस गळणे (बाह्य तेल)', 'सूज व वेदना'],
    therapeuticActions: ['कुष्ठघ्न (Anti-dermatitic)', 'वेदनाशामक (Analgesic)', 'केश्य (Hair-promoting)'],
    safetyWarning: 'Kusum seed oil contains cyanolipids — use strictly for external massage/skin application, never ingest raw oil.',
    safetyWarningMr: 'कुसुंब बियांचे तेल फक्त बाह्य मालिश व त्वचेसाठीच वापरावे; ते पोटात पिऊ नये.'
  },
  ficus_racemosa: {
    partsUsed: 'Stem bark (Udumbara), unripe & ripe figs, milky latex',
    partsUsedMr: 'खोडाची साल (उदुंबर साल), कच्ची व पिकलेली उंबरे, पांढरा चीक',
    medicinalUses: 'Cooling Panchavalkala bark heals mouth ulcers, bleeding gums, diabetes thirst, and heavy menstrual bleeding; milky latex dabbed externally eases mumps swelling and cracked heels.',
    medicinalUsesMr: 'पंचवल्कलातील प्रमुख थंड गुणाची उंबर साल तोंडाचे व्रण, मधुमेहातील तहान, अतिरक्तस्राव व पोटातील उष्णता शांत करते; उंबराचा चीक गालगुंड व पायांच्या भेगांवर बाह्य लावतात.',
    preparationMethod: 'Gargle warm bark decoction for mouth ulcers; soak 1–2 ripe figs or take 3 g bark decoction for cooling pitta relief.',
    preparationMethodMr: 'तोंडाच्या फोडांसाठी उंबर सालीच्या काढ्याने गुळण्या कराव्यात; उष्णतेवर सालीचा काढा किंवा पिकलेली उंबरे उपयोगी.',
    ailmentsTreated: ['तोंडाचे व्रण व हिरड्यांची सूज', 'अतिरक्तस्राव व उष्णता', 'मधुमेह (सहाय्यक)', 'पायांच्या भेगा व सूज'],
    therapeuticActions: ['शीतल व रक्तस्तंभक (Cooling Hemostatic)', 'व्रणरोपक (Ulcer-healing)', 'प्रमेहघ्न']
  },
  aegle_marmelos: {
    partsUsed: 'Unripe & ripe fruit pulp (Bel), trifoliate leaves, root bark (Dashamoola)',
    partsUsedMr: 'कच्च्या व पिकलेल्या बेलाचा गर, बेलपत्र (पाने), मुळाची साल (दशमूळ)',
    medicinalUses: 'Unripe Bel pulp (Bilva) is Ayurveda’s gold-standard remedy for chronic diarrhea, IBS, and amoebic dysentery; ripe Bel sherbet cools summer heat and relieves constipation; fresh leaves support blood sugar control.',
    medicinalUsesMr: 'कच्च्या बेलाचा मुरंबा किंवा चूर्ण जुनाट जुलाब, आव व आतड्यांच्या विकारांवर सर्वोत्तम औषध; पिकलेल्या बेलाचे सरबत उन्हाळा व बद्धकोष्ठता दूर करते; कोवळी बेलपत्रे मधुमेह नियंत्रणास मदत करतात.',
    preparationMethod: 'Take 3 g dried unripe Bel pulp powder with warm water for loose stools; drink ripe Bel pulp sherbet in summer; chew 2–3 tender leaves in morning for blood sugar support.',
    preparationMethodMr: 'जुलाब व आवेवर कच्च्या बेलाचे चूर्ण (३ ग्रॅम) कोमट पाण्यासोबत घ्यावे; उन्हाळ्यात पिकलेल्या बेलाचे सरबत प्यावे; मधुमेहासाठी सकाळी २–३ कोवळी बेलपत्रे खावीत.',
    ailmentsTreated: ['जुनाट जुलाब व रक्ती आव (IBS)', 'मधुमेह (बेलपत्र)', 'बद्धकोष्ठता व उष्माघात', 'पोटाची सूज'],
    therapeuticActions: ['ग्राही व आतडे बळकट करणारे', 'प्रमेहघ्न (Antidiabetic)', 'शीतल व पचनसुधारक']
  },
  mitragyna_parvifolia: {
    partsUsed: 'Inner stem bark, roots, fresh leaves',
    partsUsedMr: 'खोडाची साल, मुळे, ताजी पाने',
    medicinalUses: 'Bark and root decoction is used across Vidarbha and Satpura ethnomedicine to relieve fever, muscular aches, colic pain, and digestive burning; warmed leaf poultice soothes swollen joints and wounds.',
    medicinalUsesMr: 'कळंबाची साल व मुळांचा काढा ताप, अंगदुखी, पोटदुखी व पित्तजळजळ कमी करण्यासाठी विदर्भात पारंपरिकरीत्या वापरतात; कोमट पानांचा शेक सांध्यांची सूज व जखमांवर उपयोगी.',
    preparationMethod: 'Warm fresh leaves lightly with sesame oil and tie gently over painful joints; bark decoction used under traditional guidance for fever/colic.',
    preparationMethodMr: 'ताजी पाने तिळाच्या तेलाने कोमट करून दुखऱ्या सांध्यावर बांधावीत; सालीचा सौम्य काढा वैद्यांच्या सल्ल्याने घ्यावा.',
    ailmentsTreated: ['सांधे व स्नायूंची सूज', 'ताप व अंगदुखी', 'पोटशूळ', 'जखमा भरण्यासाठी'],
    therapeuticActions: ['वेदनाशामक (Analgesic)', 'ज्वरघ्न (Antipyretic)', 'शोथहर (Anti-inflammatory)']
  },
  boswellia_serrata: {
    partsUsed: 'Fragrant oleo-gum resin (Salai Guggul / Shallaki), bark',
    partsUsedMr: 'सुगंधी डिंक (सालई गुग्गुळ / शल्लकी), खोडाची साल',
    medicinalUses: 'Internationally acclaimed anti-inflammatory (boswellic acids) — relieves osteoarthritis, rheumatoid joint pain, stiffness, asthma airway inflammation, and ulcerative colitis.',
    medicinalUsesMr: 'बोस्वेलिक ॲसिडने समृद्ध सालई गुग्गुळ (शल्लकी) संधिवात, गुडघेदुखी, सांध्यांची सूज, दमा व आतड्यांच्या सूजेवर जागतिक स्तरावर सिद्ध आयुर्वेदिक औषध आहे.',
    preparationMethod: 'Purified Shallaki gum resin (500 mg–1 g) taken under Ayurvedic supervision for joint care; burning resin fumigates rooms cleanly.',
    preparationMethodMr: 'शुद्ध शल्लकी (सालई गुग्गुळ) वैद्यांच्या सल्ल्याने ५०० मिग्रॅ–१ ग्रॅम घ्यावा; याचा धूर वातावरण शुद्ध करतो.',
    ailmentsTreated: ['संधिवात व गुडघेदुखी (Osteoarthritis)', 'सांध्यांची सूज व कडकपणा', 'दमा व श्वसन सूज', 'जखमा व स्नायू वेदना'],
    therapeuticActions: ['प्रभावी शोथहर (Anti-inflammatory)', 'वेदनाशामक', 'वातहर (Anti-arthritic)']
  },
  lagerstroemia_parvifolia: {
    partsUsed: 'Stem bark, leaves, roots',
    partsUsedMr: 'खोडाची साल, पाने, मुळे',
    medicinalUses: 'Astringent bark decoction is traditionally used in central Indian forest belts to clean septic wounds, ease diarrhea, and soothe mouth inflammation; leaf extract is studied for antioxidant and blood-sugar support.',
    medicinalUsesMr: 'लेण्डीयाच्या तुरट सालीचा काढा जुन्या जखमा धुण्यासाठी, तोंडाची सूज व जुलाबावर पारंपरिकरीत्या वापरला जातो; पानांमध्ये उपयुक्त अँटीऑक्सिडंट गुणधर्म असतात.',
    preparationMethod: 'Prepare a mild wash by boiling 10 g crushed bark in 2 cups water for external wound cleansing.',
    preparationMethodMr: '१० ग्रॅम सालीचा काढा करून स्वच्छ जखमा धुण्यासाठी बाह्य वापर करावा.',
    ailmentsTreated: ['जखमा स्वच्छ करणे', 'जुलाब (पारंपरिक)', 'तोंडाची सूज'],
    therapeuticActions: ['स्तंभक (Astringent)', 'जंतुनाशक (Antiseptic)', 'व्रणशोधक']
  },
  dalbergia_latifolia: {
    partsUsed: 'Heartwood, stem bark, leaves',
    partsUsedMr: 'गाभ्याचे लाकूड, साल, पाने',
    medicinalUses: 'Astringent heartwood and bark decoctions are used in classical Ayurveda (Shinshapa) for stubborn skin eruptions, non-healing ulcers, obesity/kapha imbalance, and digestive worms.',
    medicinalUsesMr: 'शिसवाच्या (शिंशपा) गाभ्याचा व सालीचा काढा आयुर्वेदात जुनाट त्वचा विकार, न भरणाऱ्या जखमा, कफ-मेद वाढ व पोटातील जंतांवर वापरला जातो.',
    preparationMethod: 'Use strained bark decoction as a wash for chronic skin rashes or under Ayurvedic physician supervision.',
    preparationMethodMr: 'सालीचा गाळलेला काढा त्वचा विकारांवर धुण्यासाठी किंवा वैद्यांच्या सल्ल्याने वापरावा.',
    ailmentsTreated: ['जुनाट त्वचा विकार', 'न भरणाऱ्या जखमा', 'कफ व जंत'],
    therapeuticActions: ['कुष्ठघ्न (Skin-cleansing)', 'कफघ्न', 'स्तंभक']
  },
  pterocarpus_marsupium: {
    partsUsed: 'Heartwood (Vijaysar), reddish gum resin (Kino Gum), bark',
    partsUsedMr: 'गाभ्याचे लाकूड (विजयसार), लाल डिंक (रक्तसार), साल',
    medicinalUses: 'Renowned Ayurvedic anti-diabetic tree (Vijaysar) — overnight water infused in Vijaysar heartwood tumbler helps regulate blood sugar, lipid levels, and supports pancreatic beta cells; Kino gum stops diarrhea and toothache.',
    medicinalUsesMr: 'मधुमेहावरील आयुर्वेदातील सुप्रसिद्ध "विजयसार" वृक्ष — विजयसार लाकडाच्या पेल्यात रात्रभर ठेवलेले पाणी सकाळी प्यायल्यास रक्तातील साखर व कोलेस्टेरॉल नियंत्रित राहण्यास मदत होते; याचा डिंक जुलाब व दातदुखीवर उपयोगी.',
    preparationMethod: 'Soak 10–15 g Vijaysar heartwood chips (or fill a Vijaysar wood tumbler) in 1 glass drinking water overnight; strain and drink the amber-tinted water on an empty stomach.',
    preparationMethodMr: 'विजयसार लाकडाचे तुकडे किंवा विजयसार पेल्यात रात्रभर पाणी भिजत ठेवून सकाळी रिकाम्या पोटी गाळून प्यावे.',
    ailmentsTreated: ['मधुमेह (रक्तातील साखर नियंत्रण)', 'कोलेस्टेरॉल व स्थूलता', 'जुलाब (डिंक)', 'त्वचा विकार'],
    therapeuticActions: ['प्रमेहघ्न (Antidiabetic)', 'रक्तशोधक', 'स्तंभक (Astringent)']
  },
  chloroxylon_swietenia: {
    partsUsed: 'Leaves, stem bark, aromatic heartwood oil',
    partsUsedMr: 'पाने, खोडाची साल, सुगंधी लाकूड तेल',
    medicinalUses: 'Crushed aromatic leaf paste is widely applied in Vidarbha tribal healing for stubborn wounds, insect bites, and rheumatic joint pain; bark decoction acts as an astringent wash.',
    medicinalUsesMr: 'भिर्राची सुगंधी पाने वाटून जखमा, किटकदंश व संधिवाताच्या दुखण्यावर विदर्भात पारंपरिक लेप म्हणून वापरतात; सालीचा काढा जखमा धुण्यासाठी उपयोगी.',
    preparationMethod: 'Crush clean fresh leaves into a smooth paste and apply externally on minor wounds or aching joints.',
    preparationMethodMr: 'ताजी स्वच्छ पाने वाटून जखमेवर किंवा दुखऱ्या सांध्यावर बाह्य लेप लावावा.',
    ailmentsTreated: ['जखमा व किटकदंश', 'सांधेदुखी (बाह्य लेप)', 'त्वचा खाज'],
    therapeuticActions: ['व्रणरोपक (Wound Healing)', 'जंतुनाशक', 'वेदनाशामक'],
    safetyWarning: 'Sawdust and sap can occasionally cause mild skin dermatitis in sensitive people; wash hands after handling.',
    safetyWarningMr: 'संवेदनशील त्वचेवर याच्या भुशाने किंवा चिकाने सौम्य खाज येऊ शकते; वापरानंतर हात स्वच्छ धुवावेत.'
  },
  soymida_febrifuga: {
    partsUsed: 'Bitter reddish inner bark (Mamsarohini / Rohina)',
    partsUsedMr: 'कडू तांबूस आतील साल (मांसरोहिणी / रोहिण)',
    medicinalUses: 'Historically acclaimed "Indian Redwood" bitter tonic for malarial/intermittent fevers, chronic diarrhea, dysentery, sore throat gargles, and promoting rapid tissue/wound healing ("Mamsarohini").',
    medicinalUsesMr: '"मांसरोहिणी" या नावाप्रमाणेच रोहिणाची कडू साल जुनाट जखमा व स्नायू भरून काढण्यासाठी, तसेच थंडी-ताप (मलेरियासदृश ताप), जुलाब व घसादुखीवर आयुर्वेदात वापरली जाते.',
    preparationMethod: 'Use bark decoction for throat gargling or wound washing; small oral doses (1–2 g bark powder) strictly under Ayurvedic guidance.',
    preparationMethodMr: 'सालीच्या काढ्याने घसादुखीवर गुळण्या व जखमा धुणे उपयुक्त; पोटात सेवनासाठी १–२ ग्रॅम चूर्ण वैद्यांच्या सल्ल्यानेच घ्यावे.',
    ailmentsTreated: ['थंडी-ताप व मलेरियासदृश ज्वर', 'जुनाट जखमा व व्रण', 'जुलाब व आव', 'घसादुखी (गुळण्या)'],
    therapeuticActions: ['ज्वरघ्न (Febrifuge)', 'व्रण व मांसरोपक', 'स्तंभक (Astringent)']
  },
  haldina_cordifolia: {
    partsUsed: 'Inner yellow bitter bark, roots, young buds',
    partsUsedMr: 'आतील पिवळी कडू साल, मुळे, कोवळे कोंब',
    medicinalUses: 'Bitter bark acts as an antiseptic wound healer, liver-supporting febrifuge for intermittent fevers, and eases chronic stomach acidity and worms.',
    medicinalUsesMr: 'हळदूची पिवळी कडू साल जंतुनाशक असून जखमा भरण्यास, वारंवार येणारा ताप, कावीळसदृश यकृत तक्रारी व पोटातील जंतांवर गुणकारी मानली जाते.',
    preparationMethod: 'Apply fine bark paste mixed with clean water on septic wounds; mild bark decoction under traditional medical advice for fever.',
    preparationMethodMr: 'सालीचा बारीक लेप जखमांवर लावावा; ताप व पोटाच्या तक्रारींसाठी सालीचा सौम्य काढा वैद्यांच्या सल्ल्याने घ्यावा.',
    ailmentsTreated: ['जखमा व जंतुसंसर्ग', 'वारंवार येणारा ताप', 'यकृत व पचन तक्रारी', 'पोटातील जंत'],
    therapeuticActions: ['जंतुनाशक (Antiseptic)', 'ज्वरघ्न (Febrifuge)', 'यकृतपोषक']
  },
  cleistanthus_collinus: {
    partsUsed: 'External ethnobotanical use only (strictly NOT for internal consumption)',
    partsUsedMr: 'फक्त बाह्य पारंपरिक संदर्भ (पोटात सेवन अत्यंत घातक व विषारी)',
    medicinalUses: 'Referenced in ethnobotanical records strictly for external veterinary wound antisepsis and natural agricultural pest deterrent; NEVER used internally due to lethal cardiac/renal toxins (cleistanthin).',
    medicinalUsesMr: 'गरारीची पाने व साल केवळ कीडनाशक व पशुंच्या बाह्य जखमांवरील पारंपरिक संदर्भात नोंदलेली आहेत; मानवी सेवनासाठी ही वनस्पती अत्यंत विषारी असल्याने कधीही वापरू नये.',
    preparationMethod: 'Do NOT prepare any internal medicine, tea, or juice from Garari; strictly handle with caution in the field.',
    preparationMethodMr: 'गरारीपासून कोणताही काढा, रस किंवा घरगुती औषध तयार करू नये; जंगलात हाताळताना पूर्ण काळजी घ्यावी.',
    ailmentsTreated: ['केवळ जैविक कीडनियंत्रण संदर्भ (सेवनास निषिद्ध)'],
    therapeuticActions: ['तीव्र विषारी (Toxic — Non-edible)', 'बाह्य कीडनाशक संदर्भ'],
    safetyWarning: 'HIGHLY TOXIC PLANT (Cleistanthin A & B): Ingesting leaves, bark, or decoction causes life-threatening cardiac arrhythmias, metabolic acidosis, and kidney failure. Strictly DO NOT consume.',
    safetyWarningMr: 'अत्यंत विषारी वृक्ष (गरारी): याची पाने, साल किंवा काढा पोटात गेल्यास हृदय व मूत्रपिंड निकामी होऊन जीवाला गंभीर धोका होऊ शकतो. याचे कधीही सेवन करू नये.'
  },
  lannea_coromandelica: {
    partsUsed: 'Inner reddish bark, translucent gum (Jhingan Gum), leaves',
    partsUsedMr: 'खोडाची आतील साल, डिंक (झिंगण डिंक), पाने',
    medicinalUses: 'Boiled bark lotion is a trusted village remedy for bruises, sprains, swollen joints, toothache gargles, and chronic ulcers; Jhingan gum is used as a mild soothing demulcent.',
    medicinalUsesMr: 'मोईची साल पाण्यात उकळून शेक दिल्यास मुरगळणे, मुका मार, सूज व जखमा लवकर बऱ्या होतात; सालीच्या काढ्याच्या गुळण्या दातदुखी व तोंडाच्या सूजेवर उपयुक्त.',
    preparationMethod: 'Boil crushed bark in water for warm fomentation over sprains/swelling or as a gargle; apply warm leaf poultice on bruises.',
    preparationMethodMr: 'मोईची साल उकळलेल्या कोमट पाण्याने मुरगळलेल्या किंवा सुजलेल्या जागेवर शेक द्यावा; दातदुखीसाठी काढ्याने गुळण्या कराव्यात.',
    ailmentsTreated: ['मुरगळणे व मुका मार', 'सांधे व स्नायूंची सूज', 'दातदुखी व हिरड्यांची सूज', 'जखमा'],
    therapeuticActions: ['शोथहर (Anti-inflammatory)', 'स्तंभक (Astringent)', 'व्रणरोपक']
  },
  ziziphus_xylopyrus: {
    partsUsed: 'Bark, fruit rind, roots, leaves',
    partsUsedMr: 'साल, फळाची साल, मुळे, पाने',
    medicinalUses: 'Astringent bark and fruit preparations are used in tribal Vidarbha practice for diarrhea, stomachache, mouth ulcers, and healing boils when applied as a warm leaf/bark poultice.',
    medicinalUsesMr: 'घोटबोराची तुरट साल व फळे जुलाब, पोटदुखी व तोंडाच्या फोडांवर पारंपरिकरीत्या वापरतात; पाने व सालीचा लेप गळू व सूज बसवण्यासाठी उपयोगी.',
    preparationMethod: 'Apply crushed fresh leaves over painful boils; use mild bark decoction only under traditional guidance.',
    preparationMethodMr: 'ताजी पाने वाटून गळू किंवा सूजेवर लेप लावावा; सालीचा काढा वैद्यकीय मार्गदर्शनाखाली घ्यावा.',
    ailmentsTreated: ['गळू व त्वचेची सूज (बाह्य लेप)', 'जुलाब व पोटदुखी', 'तोंडाचे फोड'],
    therapeuticActions: ['स्तंभक (Astringent)', 'शोथहर', 'जंतुनाशक']
  },
  sterculia_urens: {
    partsUsed: 'Swelling white gum (Katira / Karaya Gum), bark',
    partsUsedMr: 'पांढरा थंड डिंक (कतीरा / कडाया डिंक), साल',
    medicinalUses: 'Karaya (Katira) gum swells into a cooling mucilaginous gel — famous across India for relieving summer heatstroke, burning urination, throat dryness, and gentle bulk-forming relief in constipation.',
    medicinalUsesMr: 'कळूचा कतीरा (कडाया) डिंक अत्यंत थंड गुणाचा आहे — उन्हाळ्यातील उष्माघात, हातापायाची आग, लघवीची जळजळ, घशाचा कोरडेपणा व बद्धकोष्ठतेवर अत्यंत गुणकारी.',
    preparationMethod: 'Soak 1 small piece (2–3 g) clean Katira gum overnight in 1 glass water until jelly-like; mix with mishri/milk and drink cool.',
    preparationMethodMr: '२–३ ग्रॅम शुद्ध कतीरा डिंक रात्रभर १ ग्लास पाण्यात भिजवून सकाळी फुगलेल्या जेलमध्ये खडीसाखर किंवा दूध मिसळून प्यावे.',
    ailmentsTreated: ['उष्माघात व शरीरातील उष्णता', 'लघवीची जळजळ', 'बद्धकोष्ठता', 'घसा कोरडा पडणे'],
    therapeuticActions: ['अत्यंत शीतल (Cooling Demulcent)', 'मृदू रेचक (Bulk Laxative)', 'दाहशामक']
  },
  cassia_fistula: {
    partsUsed: 'Sweet dark fruit pulp (Aragvadha Majja), flowers, tender leaves, bark',
    partsUsedMr: 'शेंगेतील काळा गोड गर (आरग्वध मज्जा), पिवळी फुले, कोवळी पाने, साल',
    medicinalUses: 'Ayurveda’s safest gentle laxative ("Mridu Virechana") suitable for children and elderly; also purifies blood in skin rashes, eczema, fever, and mild liver congestion.',
    medicinalUsesMr: 'आयुर्वेदातील सर्वोत्तम व सुरक्षित मृदू रेचक ("आरग्वध") — लहान मुले व वृद्धांच्या बद्धकोष्ठतेसाठी, तसेच त्वचा विकार, खाज, रक्तशुद्धी व तापावर अत्यंत उपयोगी.',
    preparationMethod: 'Soak 5–10 g inner pod pulp in warm water, mash, strain through clean cloth, and drink at bedtime for smooth bowel relief; leaf paste applied externally on ringworm.',
    preparationMethodMr: '५–१० ग्रॅम बहाव्याच्या शेंगेतील काळा गर कोमट पाण्यात भिजवून, गाळून रात्री झोपताना घेतल्यास पोट साफ होते; पानांचा लेप नायट्यावर लावतात.',
    ailmentsTreated: ['बद्धकोष्ठता (मृदू रेचक)', 'त्वचा विकार व नायटा', 'रक्तशुद्धी व पित्त', 'ताप व सूज'],
    therapeuticActions: ['मृदू रेचक (Gentle Laxative)', 'कुष्ठघ्न (Skin-healing)', 'रक्तशोधक']
  },
  bauhinia_racemosa: {
    partsUsed: 'Stem bark, twin leaves (Apta), flowers, gum',
    partsUsedMr: 'खोडाची साल, आपट्याची पाने, फुले, डिंक',
    medicinalUses: 'Astringent bark decoction helps manage diarrhea, dysentery, swollen lymph glands (Gandamala), and sore throat; crushed leaf paste cools headaches and minor fevers.',
    medicinalUsesMr: 'आपट्याची साल अतिसार, रक्ती आव, गळ्यातील गाठी (गंडमाळा) व घसादुखीवर आयुर्वेदात वापरतात; पानांचा रस किंवा लेप डोकेदुखी व मलेरियासदृश तापात थंडावा देतो.',
    preparationMethod: 'Boil 3–5 g bark in water for mild decoction/gargle; apply cool leaf paste on forehead for headache.',
    preparationMethodMr: '३–५ ग्रॅम सालीचा काढा गुळण्यांसाठी किंवा वैद्यांच्या सल्ल्याने सेवनासाठी; डोकेदुखीवर ताज्या पानांचा लेप लावावा.',
    ailmentsTreated: ['जुलाब व आव', 'गळ्यातील गाठी व सूज', 'डोकेदुखी', 'घसादुखी'],
    therapeuticActions: ['स्तंभक (Astringent)', 'गाठी व सूज कमी करणारे', 'दाहशामक']
  },
  ficus_benghalensis: {
    partsUsed: 'Bark (Nyagrodha), aerial prop roots (Vata-Jata), milky latex, leaf buds',
    partsUsedMr: 'वडाची साल, पारंब्या (वटजटा), पांढरा चीक, कोवळे कोंब',
    medicinalUses: 'Panchavalkala bark supports blood sugar management, gum strength, and heals skin ulcers; aerial root decoction strengthens hair roots and eases vomiting/diarrhea; milky latex seals cracked heels.',
    medicinalUsesMr: 'पंचवल्कलातील वडाची साल मधुमेह, हिरड्यांची बळकटी व जखमा भरण्यासाठी उपयुक्त; पारंब्यांचा काढा केसगळती व उलटी-जुलाब थांबवतो; वडाचा चीक पायांच्या भेगांवर गुणकारी.',
    preparationMethod: 'Gargle bark decoction for loose gums; boil tender aerial root tips in coconut oil for hair nourishment; dab fresh latex externally on cracked heels.',
    preparationMethodMr: 'सालीच्या काढ्याने गुळण्या कराव्यात; पारंब्यांची कोवळी टोके खोबरेल तेलात उकळून केसांना लावावीत; पायांच्या भेगांवर वडाचा चीक लावावा.',
    ailmentsTreated: ['मधुमेह (सहाय्यक)', 'केस गळणे (पारंब्या)', 'पायांच्या भेगा व सूज', 'हिरड्यांचा कमकुवतपणा'],
    therapeuticActions: ['स्तंभक व व्रणरोपक', 'केश्य (Hair-strengthening)', 'प्रमेहघ्न']
  },
  ficus_religiosa: {
    partsUsed: 'Stem bark (Ashvattha), tender shoots, ripe fruits, dried bark ash',
    partsUsedMr: 'पिंपळाची साल (अश्वत्थ), कोवळी पाने, फळे, सालीची राख',
    medicinalUses: 'Cooling Panchavalkala bark purifies blood, heals eczema, mouth ulcers, and supports respiratory comfort in asthma; ripe figs aid digestion and gentle laxation.',
    medicinalUsesMr: 'पंचवल्कलातील पिंपळ साल रक्तशुद्धी, त्वचा विकार, तोंडाचे व्रण व दमा-खोकल्यामध्ये उपयोगी; पिकलेली पिंपळफळे पचन सुधारतात व कोठा साफ ठेवतात.',
    preparationMethod: 'Boil 5 g bark in water for mouth rinse or skin wash; eat clean ripe fruits in season or take bark decoction under Ayurvedic advice.',
    preparationMethodMr: '५ ग्रॅम पिंपळ सालीच्या काढ्याने तोंडाच्या फोडांवर गुळण्या व त्वचा धुणे उपयुक्त; वैद्यांच्या सल्ल्याने काढा घ्यावा.',
    ailmentsTreated: ['तोंडाचे व्रण व त्वचा विकार', 'दमा व खोकला (सहाय्यक)', 'बद्धकोष्ठता (फळे)', 'रक्तशुद्धी'],
    therapeuticActions: ['रक्तशोधक (Blood Purifier)', 'व्रणरोपक (Ulcer-healing)', 'शीतल व पित्तशामक']
  },
  syzygium_cumini: {
    partsUsed: 'Seeds (Jambu Beej), ripe fruits, stem bark, tender leaves',
    partsUsedMr: 'जांभळाच्या बिया (जांभूळ बी), पिकलेली फळे, साल, कोवळी पाने',
    medicinalUses: 'India’s iconic anti-diabetic tree — Jamun seed powder (jamboline) helps stabilize post-meal blood sugar; fruit vinegar improves liver & spleen digestion; bark decoction heals bleeding gums and diarrhea.',
    medicinalUsesMr: 'मधुमेहावरील सुप्रसिद्ध वृक्ष — जांभूळ बी चूर्ण रक्तातील साखर नियंत्रित ठेवण्यास मदत करते; जांभळाचे सिरका पचन व यकृतासाठी उत्तम; सालीचा काढा हिरड्या व जुलाबावर गुणकारी.',
    preparationMethod: 'Take 2–3 g roasted Jamun seed powder with warm water before meals for blood sugar support; use bark decoction as mouth gargle.',
    preparationMethodMr: '२–३ ग्रॅम भाजलेल्या जांभूळ बीचे चूर्ण जेवणापूर्वी कोमट पाण्यासोबत घ्यावे; हिरड्यांसाठी सालीच्या काढ्याने गुळण्या कराव्यात.',
    ailmentsTreated: ['मधुमेह (रक्तातील साखर)', 'अजीर्ण व यकृत कमजोरी', 'जुलाब व आव', 'हिरड्यांमधून रक्त येणे'],
    therapeuticActions: ['प्रमेहघ्न (Antidiabetic)', 'स्तंभक (Astringent)', 'दीपन व पचनसुधारक']
  },
  careya_arborea: {
    partsUsed: 'Inner fibrous bark (Kumbhi), dried calyces/flowers, fruit',
    partsUsedMr: 'खोडाची साल (कुंभी साल), फुले, फळे',
    medicinalUses: 'Inner bark paste is a classic Vidarbha forest poultice for deep wounds, boils, and snake/insect bite swelling (first-aid support only); flower infusion relieves cough and postpartum weakness.',
    medicinalUsesMr: 'कुंभाच्या आतील सालीचा लेप जखमा, गळू व सूज उतरवण्यासाठी विदर्भात पारंपरिकरीत्या वापरतात; फुलांचा काढा खोकला व प्रसूतीनंतरच्या अशक्तपणावर उपयोगी.',
    preparationMethod: 'Grind clean inner bark with water for external wound/boil poultice; mild flower decoction (2 g) for cough relief.',
    preparationMethodMr: 'आतील सालीचा लेप जखमा व गळूवर बाह्य लावावा; खोकल्यावर फुलांचा सौम्य काढा घ्यावा.',
    ailmentsTreated: ['जखमा व गळू (बाह्य लेप)', 'खोकला व कफ', 'प्रसूतीपश्चात थकवा', 'त्वचेची सूज'],
    therapeuticActions: ['व्रणरोपक (Wound Healing)', 'कफशामक', 'स्तंभक']
  },
  tamarindus_indica: {
    partsUsed: 'Ripe fruit pulp (Chinch), tender leaves, seed kernel, bark',
    partsUsedMr: 'पिकलेल्या चिंचेचा कोळ, कोवळी पाने, चिंचोके, साल',
    medicinalUses: 'Ripe tamarind sherbet cools summer heatstroke, stimulates appetite, and gently relieves constipation; warm leaf poultice eases joint sprains and swelling; roasted seed paste aids digestion.',
    medicinalUsesMr: 'पिकलेल्या चिंचेचे पन्हे उष्माघात रोखते, भूक वाढवते व पोट साफ ठेवते; कोवळ्या पानांचा कोमट लेप सांधे सूज व मुरगळण्यावर लवकर आराम देतो.',
    preparationMethod: 'Prepare tangy-sweet ripe tamarind panna with jaggery and roasted cumin in summer; warm crushed leaves and bind gently over sprained joints.',
    preparationMethodMr: 'उन्हाळ्यात गूळ व जिरे घालून चिंचेचे पन्हे प्यावे; मुरगळलेल्या सांध्यावर कोवळ्या पानांचा कोमट लेप बांधावा.',
    ailmentsTreated: ['उष्माघात व तहान', 'भूक मंदावणे व अजीर्ण', 'सांधे सूज व मुरगळणे (लेप)', 'बद्धकोष्ठता'],
    therapeuticActions: ['रोचन व दीपन (Appetizer)', 'शीतल (Cooling)', 'शोथहर (Anti-inflammatory)']
  },
  azadirachta_indica: {
    partsUsed: 'Leaves, neem seed oil, stem bark, tender twigs (Datun), flowers',
    partsUsedMr: 'कडुलिंबाची पाने, निंबोळी तेल, साल, कोवळ्या काड्या, फुले',
    medicinalUses: 'Nature’s complete "Village Pharmacy" (Nimba) — potent antibacterial, antifungal, blood-purifying, and antidiabetic tree used for eczema, ringworm, fever, dental hygiene, and liver detoxification.',
    medicinalUsesMr: 'आयुर्वेदातील "सर्व रोगहारी" कडुलिंब — रक्तशुद्धी, खाज, खरूज, नायटा, मुरूम, मधुमेह, दातांचे आरोग्य, ताप व जंतनाशनासाठी सर्वोत्तम नैसर्गिक वनौषधी.',
    preparationMethod: 'Boil a handful of fresh leaves in bath water for skin itching/rashes; chew clean twig for gum care; take 2–3 tender leaves or mild infusion occasionally for blood purification.',
    preparationMethodMr: 'त्वचेच्या खाजेवर पानांच्या उकळलेल्या पाण्याने अंघोळ करावी; हिरड्यांसाठी काडीने दात घासावेत; रक्तशुद्धीसाठी मर्यादित प्रमाणात कोवळ्या पानांचा रस घ्यावा.',
    ailmentsTreated: ['त्वचा विकार, खाज व नायटा', 'रक्तशुद्धी व मुरूम', 'मधुमेह (सहाय्यक)', 'दातांचे आरोग्य व जंत'],
    therapeuticActions: ['जंतुनाशक व बुरशीनाशक', 'रक्तशोधक (Blood Purifier)', 'कुष्ठघ्न व कृमिघ्न']
  },
  senegalia_catechu: {
    partsUsed: 'Heartwood extract (Kattha / Khadira), bark',
    partsUsedMr: 'गाभ्याचा अर्क (काथ / खदिर सार), खोडाची साल',
    medicinalUses: 'Ayurveda’s premier skin-healing and oral-care tree ("Khadira" — key ingredient in Khadirarishta) — clears chronic eczema, boils, sore throat, bleeding gums, mouth ulcers, and loose stools.',
    medicinalUsesMr: 'आयुर्वेदातील सर्वोत्तम त्वचा व मुखरोगाचे औषध ("खदिर" — खदिरारिष्टाचा मुख्य घटक) — खाज, खरूज, तोंडाचे फोड, घसा खवखवणे, हिरड्यांमधून रक्त येणे व जुलाबावर अत्यंत गुणकारी.',
    preparationMethod: 'Dissolve a pinch of pure medicinal Kattha in warm water for mouth/throat gargling; Khadira heartwood water decoction used for skin bath or under Ayurvedic guidance.',
    preparationMethodMr: 'चिमूटभर शुद्ध काथ कोमट पाण्यात विरघळवून तोंडाच्या फोडांसाठी व घशासाठी गुळण्या कराव्यात; खदिर साल उकळलेल्या पाण्याने त्वचा धुणे उपयुक्त.',
    ailmentsTreated: ['तोंडाचे फोड व घसादुखी', 'त्वचा विकार, खाज व खरूज', 'हिरड्यांमधून रक्त येणे', 'जुलाब व कफ'],
    therapeuticActions: ['कुष्ठघ्न (Premier Skin Herb)', 'मुखरोगहर (Oral Care)', 'स्तंभक व रक्तशोधक']
  },
  grewia_tiliifolia: {
    partsUsed: 'Mucilaginous inner bark, sweet-tart berries, leaves',
    partsUsedMr: 'बुळबुळीत आतील साल (धामण साल), गोडसर फळे, पाने',
    medicinalUses: 'Cooling mucilaginous inner bark soothes burning dysentery, skin scalds, and bone/fracture swelling (traditional tribal splint paste); berries quench summer thirst and cool excess pitta.',
    medicinalUsesMr: 'धामणाची बुळबुळीत आतील साल उष्णतेचे जुलाब, त्वचेची जळजळ व हाड मुरगळल्यावर पारंपरिक लेपासाठी विदर्भात प्रसिद्ध; धामणाची फळे उन्हाळ्यात थंडावा देतात.',
    preparationMethod: 'Soak clean inner bark strips in cold water to get soothing mucilage for skin/burn cooling; eat ripe berries fresh in summer.',
    preparationMethodMr: 'आतील साल थंड पाण्यात भिजवून निघणारा बुळबुळीत लेप सूज व भाजल्यावर लावावा; उन्हाळ्यात पिकलेली फळे खावीत.',
    ailmentsTreated: ['मुरगळणे व सूज (पारंपरिक लेप)', 'त्वचेची जळजळ', 'उष्णतेचे जुलाब', 'उन्हाळ्यातील तहान'],
    therapeuticActions: ['शीतल व स्निग्ध (Cooling Demulcent)', 'व्रणरोपक', 'पित्तशामक']
  },

  // ===== ADDITIONAL VIDARBHA TREES (additionalVidarbhaTrees.ts - 31 species) =====
  terminalia_chebula: {
    partsUsed: 'Dried fruit rind (Haritaki / Hirda — King of Ayurveda)',
    partsUsedMr: 'फळाची साल (हरीतकी / हिरडा — आयुर्वेदातील औषधांचा राजा)',
    medicinalUses: 'Called "Mother of Herbs" in Ayurveda (key Triphala fruit) — gently clears chronic constipation, relieves gas, hemorrhoids, cough, strengthens eyesight, digestion, and longevity.',
    medicinalUsesMr: 'आयुर्वेदात "मातेसमान हितकारक" मानलेला हिरडा (त्रिफळाचा मुख्य घटक) — बद्धकोष्ठता, गॅस, मूळव्याध, खोकला, पचनविकार दूर करतो व डोळे-स्मरणशक्ती वाढवतो.',
    preparationMethod: 'Take 2–3 g Haritaki powder with warm water at night for constipation, or rub small Bal-Hirda in water for mild pediatric digestion support under guidance.',
    preparationMethodMr: 'रात्री झोपताना २–३ ग्रॅम हिरडा चूर्ण कोमट पाण्यासोबत घेतल्यास कोठा स्वच्छ राहतो व गॅस कमी होतो.',
    ailmentsTreated: ['बद्धकोष्ठता व गॅस', 'मूळव्याध व अजीर्ण', 'खोकला व घसादुखी', 'रसायन व रोगप्रतिकारशक्ती'],
    therapeuticActions: ['अनुलोमक (Gentle Bowel Regulator)', 'रसायन (Rejuvenative)', 'त्रिदोषशामक']
  },
  albizia_odoratissima: {
    partsUsed: 'Stem bark, leaves, flowers',
    partsUsedMr: 'काळ्या शिरीषाची साल, पाने, फुले',
    medicinalUses: 'Bark paste treats chronic skin ulcers, leprosy-like eruptions, and insect-bite itching; leaf and bark decoction is used in traditional medicine for cough, bronchitis, and mild fever.',
    medicinalUsesMr: 'काळ्या शिरीषाच्या सालीचा लेप जुनाट जखमा, खाज व किटकदंशावरील सूज कमी करतो; सालीचा काढा खोकला, कफ व त्वचेच्या ॲलर्जीवर उपयोगी.',
    preparationMethod: 'Apply smooth bark paste externally on skin rashes or insect bites; oral decoction only under Ayurvedic guidance.',
    preparationMethodMr: 'सालीचा बारीक लेप किटकदंश किंवा खाजेवर बाह्य लावावा; काढा वैद्यांच्या मार्गदर्शनानेच घ्यावा.',
    ailmentsTreated: ['किटकदंश व त्वचेची ॲलर्जी', 'जुनाट जखमा', 'खोकला व कफ'],
    therapeuticActions: ['विषघ्न (Anti-allergic)', 'कुष्ठघ्न', 'कफशामक']
  },
  albizia_lebbeck: {
    partsUsed: 'Stem bark (Shirish Tvak), flowers, seeds, leaves',
    partsUsedMr: 'शिरीषाची साल, सुगंधी फुले, बिया, पाने',
    medicinalUses: 'Ayurveda’s foremost anti-allergic and anti-toxin tree ("Vishaghna") — widely used for allergic rhinitis, asthma, urticaria (hives), insect bites, skin itching, and gum inflammation.',
    medicinalUsesMr: 'आयुर्वेदातील सर्वोत्तम ॲलर्जी व विषनाशक ("विषघ्न") वृक्ष — श्वसन ॲलर्जी, दमा, अंगावर पित्त उठणे (शीतपित्त), किटकदंश व हिरड्यांच्या सूजेवर अत्यंत गुणकारी.',
    preparationMethod: 'Boil 3–5 g Shirish bark in water for decoction under Ayurvedic advice for allergies/asthma; apply bark paste externally on hives or insect stings.',
    preparationMethodMr: 'शिरीष सालीचा काढा (३–५ ग्रॅम) ॲलर्जी व दम्यावर वैद्यांच्या सल्ल्याने घ्यावा; अंगावर पित्त किंवा किटकदंशावर सालीचा लेप लावावा.',
    ailmentsTreated: ['श्वसन ॲलर्जी व दमा', 'शीतपित्त (अंगावर गांधी उठणे)', 'किटकदंश व खाज', 'हिरड्यांची सूज'],
    therapeuticActions: ['विषघ्न (Anti-allergic / Antihistaminic)', 'श्वासहर (Bronchodilator)', 'शोथहर']
  },
  albizia_procera: {
    partsUsed: 'Pale yellowish-white bark, fresh leaves',
    partsUsedMr: 'पांढऱ्या शिरीषाची साल, ताजी पाने',
    medicinalUses: 'Leaf poultice is applied on stubborn skin ulcers and boils; bark decoction is traditionally used in Vidarbha for rheumatic aches, skin itching, and cleansing septic wounds.',
    medicinalUsesMr: 'किन्हाईच्या (पांढरा शिरीष) पानांचा लेप गळू व जुन्या जखमांवर उपयुक्त; सालीचा काढा संधिवात व त्वचेच्या खाजेवर पारंपरिकरीत्या वापरतात.',
    preparationMethod: 'Crush clean leaves into a warm poultice over boils/ulcers; use boiled bark water for washing inflamed skin.',
    preparationMethodMr: 'ताज्या पानांचा कोमट लेप गळू व जखमांवर लावावा; सालीच्या उकळलेल्या पाण्याने त्वचा धुवावी.',
    ailmentsTreated: ['जुनाट जखमा व गळू', 'त्वचेची खाज', 'सांधेदुखी (पारंपरिक)'],
    therapeuticActions: ['व्रणरोपक (Wound Healing)', 'जंतुनाशक', 'शोथहर']
  },
  dalbergia_paniculata: {
    partsUsed: 'Bark, leaves, root paste',
    partsUsedMr: 'धावशी/फाशीची साल, पाने, मुळे',
    medicinalUses: 'Bark and leaf decoctions are used in central Indian ethnobotany to ease stomach cramps, skin rashes, and inflammatory joint swellings.',
    medicinalUsesMr: 'फाशीच्या सालीचा व पानांचा पारंपरिक वापर त्वचेचे पुरळ, सांध्यांची सूज व पोटातील मुरड्यांवर विदर्भ-सातपुडा भागात केला जातो.',
    preparationMethod: 'Apply crushed leaf paste externally on itchy rashes or swollen joints.',
    preparationMethodMr: 'ताज्या पानांचा लेप त्वचेच्या पुरळावर किंवा सुजलेल्या सांध्यावर बाह्य लावावा.',
    ailmentsTreated: ['त्वचेचे पुरळ', 'सांध्यांची सूज (लेप)', 'पोटदुखी'],
    therapeuticActions: ['शोथहर (Anti-inflammatory)', 'स्तंभक']
  },
  dalbergia_sissoo: {
    partsUsed: 'Leaves, heartwood (Shinshapa), bark, seed oil',
    partsUsedMr: 'शिसवाची पाने, गाभ्याचे लाकूड, साल, बियांचे तेल',
    medicinalUses: 'Cooling mucilaginous leaf juice relieves burning urination, summer heat, heavy menstrual bleeding, and non-specific leucorrhea; heartwood oil soothes stubborn skin itching.',
    medicinalUsesMr: 'शिसवाच्या पानांचा थंड रस लघवीची जळजळ, उन्हाळी, अतिरक्तस्राव व श्वेतप्रदरावर अत्यंत गुणकारी; लाकडाचे तेल जुनाट खाजेवर बाह्य उपयोगी.',
    preparationMethod: 'Crush 8–10 clean fresh leaves in half cup water, strain, add a little mishri and drink in the morning for urinary burning.',
    preparationMethodMr: '८–१० स्वच्छ ताजी पाने अर्ध्या कप पाण्यात वाटून गाळून किंचित खडीसाखरेसह घेतल्यास लघवीची जळजळ शांत होते.',
    ailmentsTreated: ['लघवीची जळजळ व उन्हाळी', 'अतिरक्तस्राव व उष्णता', 'त्वचेची खाज व पुरळ', 'पोटाची आग'],
    therapeuticActions: ['अत्यंत शीतल (Cooling)', 'मूत्रदाहहर', 'रक्तस्तंभक']
  },
  hardwickia_binata: {
    partsUsed: 'Stem bark, oleoresin balm, leaves',
    partsUsedMr: 'अंजनाची साल, चीक/राळ, पाने',
    medicinalUses: 'Astringent bark decoction cleanses weeping wounds and helps control diarrhea; resin balm is used in traditional rural practice for urinary discomfort and joint aches.',
    medicinalUsesMr: 'अंजनाची तुरट साल जखमा धुण्यासाठी व जुलाबावर पारंपरिकरीत्या वापरतात; खोडातील राळ सांधेदुखी व मूत्रविकारात उपयोगी मानली जाते.',
    preparationMethod: 'Boil 10 g crushed bark in 2 cups water for external antiseptic wound wash.',
    preparationMethodMr: '१० ग्रॅम साल पाण्यात उकळून स्वच्छ जखमा धुण्यासाठी बाह्य वापर करावा.',
    ailmentsTreated: ['जखमा स्वच्छ करणे', 'जुलाब (पारंपरिक)', 'सांधेदुखी'],
    therapeuticActions: ['स्तंभक (Astringent)', 'जंतुनाशक']
  },
  desmodium_oojeinense: {
    partsUsed: 'Reddish gum exudate (Tinisha), inner bark',
    partsUsedMr: 'तिवसाचा तांबूस डिंक (तिनिश), आतील साल',
    medicinalUses: 'Classical Ayurvedic "Tinisha" bark and gum are used for bleeding piles, chronic diarrhea, anemia support, blood purification, and healing deep non-healing skin ulcers.',
    medicinalUsesMr: 'आयुर्वेदातील "तिनिश" (तिवस) साल व लाल डिंक रक्ती मूळव्याध, जुनाट जुलाब, रक्तशुद्धी व न भरणाऱ्या जखमांसाठी गुणकारी मानला जातो.',
    preparationMethod: 'Take 1–2 g bark decoction or tiny pinch of gum under Ayurvedic supervision; apply bark decoction externally on chronic wounds.',
    preparationMethodMr: 'जखमा धुण्यासाठी सालीचा काढा बाह्य वापरावा; रक्ती मूळव्याध किंवा जुलाबासाठी वैद्यांच्या सल्ल्याने काढा घ्यावा.',
    ailmentsTreated: ['रक्ती मूळव्याध', 'जुनाट जुलाब', 'न भरणाऱ्या जखमा', 'रक्तशुद्धी'],
    therapeuticActions: ['रक्तस्तंभक (Hemostatic)', 'व्रणरोपक', 'स्तंभक']
  },
  garuga_pinnata: {
    partsUsed: 'Stem juice, leaves (including red galls), sour fruits, bark',
    partsUsedMr: 'काकडा पानांचा रस, साल, आंबट-तुरट फळे',
    medicinalUses: 'Leaf juice mixed with honey eases asthmatic cough; sour vitamin-C-rich fruits aid digestion and appetite; astringent bark heals wounds and reduces mouth inflammation.',
    medicinalUsesMr: 'काकड्याच्या पानांचा रस मधासोबत दमा व कफावर पारंपरिकरीत्या वापरतात; आंबट फळे भूक व पचन वाढवतात; सालीचा काढा जखमा व हिरड्यांच्या सूजेवर उपयोगी.',
    preparationMethod: 'Consume ripe sour fruits as pickle or chutney for appetite; use mild bark decoction as a wound wash.',
    preparationMethodMr: 'आंबट फळांचे लोणचे/चटणी भूक वाढवते; जखमा व तोंडाच्या सूजेवर सालीचा काढा वापरतात.',
    ailmentsTreated: ['भूक मंदावणे व अजीर्ण', 'दमा व खोकला (पारंपरिक)', 'जखमा व सूज'],
    therapeuticActions: ['दीपन (Digestive)', 'कफशामक', 'स्तंभक']
  },
  bridelia_retusa: {
    partsUsed: 'Stem bark, roots, ripe sweet-tart berries',
    partsUsedMr: 'आसणाची साल, मुळे, पिकलेली फळे',
    medicinalUses: 'Bark paste mixed with sesame oil is widely massaged in Vidarbha for rheumatic joint pain and backache; bark decoction acts as a strong astringent against diarrhea and wound infection.',
    medicinalUsesMr: 'आसणाच्या सालीचा लेप तिळाच्या तेलासोबत सांधेदुखी व कंबरदुखीवर विदर्भात प्रसिद्ध आहे; सालीचा काढा जुलाब व जखमांच्या जंतुसंसर्गावर उपयोगी.',
    preparationMethod: 'Warm bark paste in sesame oil for external massage on stiff joints; use bark decoction for external wound wash.',
    preparationMethodMr: 'सालीचे चूर्ण तिळाच्या तेलात कोमट करून दुखऱ्या सांध्यावर व कंबरेवर बाह्य मालिश करावी.',
    ailmentsTreated: ['संधिवात व कंबरदुखी (बाह्य मालिश)', 'जुलाब', 'जखमा स्वच्छ करणे'],
    therapeuticActions: ['वातहर व वेदनाशामक', 'स्तंभक (Astringent)', 'जंतुनाशक']
  },
  ziziphus_mauritiana: {
    partsUsed: 'Ripe fruits (Ber / Badara), tender leaves, stem bark, seed kernels',
    partsUsedMr: 'पिकलेली बोरे (बदर), कोवळी पाने, साल, बोराच्या आतील बी',
    medicinalUses: 'Vitamin-C-rich fruits boost immunity, cool pitta, and soothe dry throat; tender leaf paste heals boils and dandruff; seed kernels calm restlessness and promote restful sleep; bark treats diarrhea.',
    medicinalUsesMr: 'पिकलेली बोरे रोगप्रतिकारशक्ती वाढवतात व पचन सुधारतात; कोवळ्या पानांचा लेप गळू व केसातील कोंडा दूर करतो; बोराच्या आतील बी शांत झोपेसाठी व साल जुलाबावर उपयुक्त.',
    preparationMethod: 'Eat ripe fruits fresh; apply fresh crushed leaf paste on boils or scalp for 20 minutes; gargle bark decoction for sore throat.',
    preparationMethodMr: 'पिकलेली बोरे ताजी खावीत; गळू किंवा कोंड्यावर ताज्या पानांचा लेप लावावा; घसादुखीवर सालीच्या काढ्याने गुळण्या कराव्यात.',
    ailmentsTreated: ['पचन व रोगप्रतिकारशक्ती', 'गळू व कोंडा (पानांचा लेप)', 'जुलाब व घसादुखी', 'निद्रानाश (बी संदर्भ)'],
    therapeuticActions: ['पौष्टिक व तृप्तिकर', 'शोथहर', 'स्तंभक']
  },
  gardenia_latifolia: {
    partsUsed: 'Aromatic yellow bud resin (Dikamali-type), bark, fruit',
    partsUsedMr: 'सुगंधी पिवळा डिंक (डिकेमाली सदृश), साल, फळ',
    medicinalUses: 'Resinous bud exudate is applied externally on septic wounds to repel flies and accelerate healing, and traditionally used in tiny doses for digestive sluggishness and worms.',
    medicinalUsesMr: 'पापड्याच्या कळ्यांमधील सुगंधी पिवळा डिंक जखमांवर माश्या न बसण्यासाठी व जखमा लवकर भरण्यासाठी लावतात; पचन व जंतांवरही पारंपरिक वापर होतो.',
    preparationMethod: 'Apply tiny amount of clean resin paste externally around foul wounds or sores.',
    preparationMethodMr: 'स्वच्छ डिंकाचा पातळ लेप जखमांच्या कडेने बाह्य लावावा.',
    ailmentsTreated: ['जखमा व जंतुसंसर्ग', 'पोटातील जंत (पारंपरिक)', 'त्वचा विकार'],
    therapeuticActions: ['जंतुनाशक (Antiseptic)', 'कृमिघ्न', 'व्रणरोपक']
  },
  gardenia_resinifera: {
    partsUsed: 'Yellow fragrant bud resin (Dikamali / Nadihingu)',
    partsUsedMr: 'पिवळा सुगंधी कळ्यांचा डिंक (डिकेमाली / नाडीहिंगू)',
    medicinalUses: 'Authentic Ayurvedic "Dikamali" — widely trusted across Maharashtra for infant teething gum comfort (external dab), relieving gas, colic, intestinal worms, obesity, and disinfecting stubborn wounds.',
    medicinalUsesMr: 'महाराष्ट्रात प्रसिद्ध अस्सल "डिकेमाली" (नाडीहिंगू) — लहान मुलांना दात येताना हिरड्यांवर हलका लेप, पोटातील गॅस, पोटदुखी, जंत व जखमांच्या जंतुनाशनासाठी अत्यंत गुणकारी.',
    preparationMethod: 'Rub a grain-sized speck of clean Dikamali in clean water for external gum/wound application; oral use strictly tiny pinch (125–250 mg) under Ayurvedic guidance.',
    preparationMethodMr: 'मुगाच्या दाण्याएवढी शुद्ध डिकेमाली पाण्यात उगाळून बाह्य लावावी; पोटात सेवनासाठी वैद्यांच्या सल्ल्यानेच अत्यंत अल्प प्रमाणात वापरावी.',
    ailmentsTreated: ['पोटातील गॅस व पोटदुखी', 'पोटातील जंत', 'हिरड्यांची सूज व दात येणे', 'जखमा व त्वचा रोग'],
    therapeuticActions: ['दीपन व वातानुलोमक (Carminative)', 'कृमिघ्न (Anthelmintic)', 'जंतुनाशक']
  },
  casearia_elliptica: {
    partsUsed: 'Stem bark, roots, leaves (caution: fruits are fish-stupefying)',
    partsUsedMr: 'साल, मुळे, पाने (टीप: कच्ची फळे माशांसाठी विषारी असल्याने खाऊ नयेत)',
    medicinalUses: 'Bark and root decoctions are documented in tribal medicine for mild dropsy, liver support, and external skin ringworm/ulcer washes.',
    medicinalUsesMr: 'बोकडाची साल व मुळे पारंपरिक आदिवासी वैद्यकात सूज व बाह्य त्वचा विकार धुण्यासाठी नोंदलेली आहेत; याची फळे कधीही खाऊ नयेत.',
    preparationMethod: 'Use bark decoction strictly as an external skin/wound wash; avoid raw fruit ingestion.',
    preparationMethodMr: 'सालीचा काढा फक्त बाह्य त्वचा धुण्यासाठी वापरावा; फळांचे सेवन टाळावे.',
    ailmentsTreated: ['बाह्य त्वचा विकार व जखमा', 'सूज (पारंपरिक संदर्भ)'],
    therapeuticActions: ['बाह्य जंतुनाशक', 'स्तंभक'],
    safetyWarning: 'Raw fruits contain piscicidal saponins and can cause severe vomiting/toxicity if ingested — never eat raw fruits.',
    safetyWarningMr: 'याची कच्ची फळे विषारी (उलट्या व विषबाधा करणारी) असल्याने कधीही खाऊ नयेत.'
  },
  flacourtia_indica: {
    partsUsed: 'Ripe sweet-tart berries (Atran / Kakai), bark, roots',
    partsUsedMr: 'पिकलेली काकई फळे (अटरण), साल, मुळे',
    medicinalUses: 'Ripe antioxidant-rich fruits relieve jaundice sluggishness, enlarged spleen, and summer fatigue; bark paste with sesame oil soothes rheumatic joint pain; root decoction eases throat soreness.',
    medicinalUsesMr: 'पिकलेली काकई फळे कावीळ, प्लीहावृद्धी, भूक मंदावणे व उन्हाळ्यातील थकव्यावर उपयुक्त; सालीचा लेप सांधेदुखीवर व मुळांचा काढा घसादुखीवर वापरतात.',
    preparationMethod: 'Eat ripe dark-purple fruits fresh in summer; apply bark paste externally on swollen joints.',
    preparationMethodMr: 'उन्हाळ्यात पिकलेली जांभळी काकई फळे खावीत; सांध्यांच्या दुखण्यावर सालीचा लेप लावावा.',
    ailmentsTreated: ['कावीळ व यकृत कमजोरी', 'भूक मंदावणे', 'सांधेदुखी (बाह्य लेप)', 'घसादुखी'],
    therapeuticActions: ['यकृतपोषक (Hepatoprotective)', 'दीपन', 'शोथहर']
  },
  mallotus_philippensis: {
    partsUsed: 'Brick-red fruit gland powder (Kampillaka / Kamala), bark',
    partsUsedMr: 'फळांवरील शेंदरी पावडर (कंपिल्लक / कामला), साल',
    medicinalUses: 'Classical Ayurvedic "Kampillaka" — potent herbal expeller of tapeworms and roundworms, and externally mixed with oil/ghee heals stubborn eczema, ringworm, scabies, and weeping ulcers.',
    medicinalUsesMr: 'आयुर्वेदातील प्रसिद्ध "कंपिल्लक" — पोटातील जंत (विशेषतः टेपवर्म) बाहेर काढण्यासाठी तसेच खोबरेल तेल/तुपात मिसळून लावल्यास खरूज, नायटा, इसब व जखमा बऱ्या होतात.',
    preparationMethod: 'Mix red Kamala powder with coconut oil for external ringworm/scabies paste; internal deworming use strictly under qualified Ayurvedic physician.',
    preparationMethodMr: 'खरूज व नायट्यासाठी शेंदरी पावडर खोबरेल तेलात मिसळून बाह्य लावावी; पोटात जंतांसाठी फक्त वैद्यांच्या सल्ल्यानेच घ्यावी.',
    ailmentsTreated: ['खरूज, नायटा व इसब (बाह्य लेप)', 'पोटातील जंत (वैद्यकीय सल्ल्याने)', 'न भरणाऱ्या जखमा'],
    therapeuticActions: ['कृमिघ्न (Anthelmintic)', 'कुष्ठघ्न (Antifungal)', 'व्रणरोपक'],
    safetyWarning: 'Kamala powder is a strong purgative internally — never self-dose orally; safe when used externally as skin oil paste.',
    safetyWarningMr: 'कंपिल्लक पावडर पोटात घेतल्यास तीव्र जुलाब होऊ शकतात; अंतर्गत वापर फक्त वैद्यांच्या मार्गदर्शनाखालीच करावा.'
  },
  schrebera_swietenioides: {
    partsUsed: 'Roots, leaves, bark, fruit',
    partsUsedMr: 'मोख्याची मुळे, पाने, साल, फळ',
    medicinalUses: 'Ayurvedic "Mushkaka" — bark and root extracts are used in classical formulations for stubborn skin eruptions, urinary calculi support, boils, and liver/digestive sluggishness.',
    medicinalUsesMr: 'आयुर्वेदातील "मुष्कक" (मोखा) — साल व मुळांचा वापर त्वचा विकार, गळू, मूत्रखडा व पचन-कफ विकारांवर पारंपरिकरीत्या केला जातो.',
    preparationMethod: 'Apply clean leaf or bark paste externally over painful boils; oral preparations only under Ayurvedic guidance.',
    preparationMethodMr: 'गळू व सूजेवर पाने किंवा सालीचा लेप बाह्य लावावा; अंतर्गत वापर वैद्यांच्या सल्ल्याने करावा.',
    ailmentsTreated: ['गळू व त्वचा विकार', 'मूत्रविकार (आयुर्वेद संदर्भ)', 'कफ व पचन'],
    therapeuticActions: ['कफघ्न', 'व्रणशोधक', 'कुष्ठघ्न']
  },
  strychnos_nux_vomica: {
    partsUsed: 'Strictly Shodhit (detoxified) seeds in classical Ayurveda ONLY',
    partsUsedMr: 'फक्त आयुर्वेदिक शास्त्रोक्त शुद्धीकरण (शोधन) केलेल्या बिया (कच्च्या बिया प्राणघातक विष)',
    medicinalUses: 'Only after rigorous Ayurvedic detoxification (Shodhana), Vishatinduka is used in micro-doses by physicians for nerve paralysis, sciatica, and severe digestive weakness. Raw plant parts are DEADLY POISONOUS.',
    medicinalUsesMr: 'शास्त्रोक्त आयुर्वेदिक शुद्धीकरणानंतरच ("विषतिंदुक वटी") तज्ज्ञ वैद्य पक्षघात, सायटिका व तीव्र नसांच्या कमजोरीवर सूक्ष्म मात्रेत वापरतात. कच्च्या बिया अत्यंत प्राणघातक विष आहेत.',
    preparationMethod: 'NEVER prepare home remedies from Kuchla/Kajra! Only certified pharmaceutical Ayurvedic preparations prescribed by a doctor may be used.',
    preparationMethodMr: 'काजऱ्याचे कोणतेही घरगुती औषध कधीही बनवू नये! फक्त डॉक्टरांच्या चिठ्ठीने प्रमाणित आयुर्वेदिक औषधच घ्यावे.',
    ailmentsTreated: ['केवळ तज्ज्ञ वैद्यांच्या देखरेखीखाली नसांचे विकार (घरगुती वापर निषिद्ध)'],
    therapeuticActions: ['नाडी उत्तेजक (केवळ शुद्ध रूप)', 'अत्यंत तीव्र विष (Raw Strychnine)'],
    safetyWarning: 'DEADLY POISONOUS (Strychnine & Brucine): Raw seeds, bark, and fruit pulp cause fatal convulsions and respiratory arrest. Keep strictly away from children and never self-medicate.',
    safetyWarningMr: 'प्राणघातक विषारी वृक्ष (काजरा / कुचला): कच्च्या बिया, साल किंवा फळ खाल्ल्यास तीव्र झटके येऊन मृत्यू ओढवू शकतो. घरगुती वापर कदापि करू नये.'
  },
  strychnos_potatorum: {
    partsUsed: 'Ripe seeds (Nirmali / Kataka — Non-toxic water-clearing nut)',
    partsUsedMr: 'पक्व बिया (निर्मळी / कतक — पाणी शुद्ध करणारे बिनविषारी बी)',
    medicinalUses: 'Unlike Kuchla, Nirmali seeds are non-toxic and famous across India for naturally clarifying muddy pond/well water; Ayurveda uses Kataka paste externally around eyes for cooling comfort and internally for urinary clarity and diabetes support.',
    medicinalUsesMr: 'काजऱ्याच्या उलट निर्मळीच्या बिया बिनविषारी असून गढूळ पाणी स्वच्छ करण्यासाठी प्रसिद्ध आहेत; आयुर्वेदात लघवीची जळजळ, मूत्रखडा, मधुमेह व अतिसारावर याचे चूर्ण उपयोगी मानले जाते.',
    preparationMethod: 'Rub 1 clean Nirmali seed on the wet inner wall of an earthen water pot to settle mud naturally within 30 minutes; oral use (1–2 g) under Ayurvedic advice.',
    preparationMethodMr: 'माठाच्या ओल्या आतील भिंतीवर निर्मळीचे बी घासल्यास गढूळ पाणी नैसर्गिकरीत्या स्वच्छ होते; औषधी सेवनासाठी वैद्यांचा सल्ला घ्यावा.',
    ailmentsTreated: ['नैसर्गिक जलशुद्धीकरण', 'लघवीची जळजळ व मूत्रविकार', 'जुलाब व मधुमेह (सहाय्यक)'],
    therapeuticActions: ['जलनिर्मलीकरण (Natural Coagulant)', 'मूत्रल व शीतल', 'नेत्रहितकर']
  },
  miliusa_tomentosa: {
    partsUsed: 'Ripe edible berries, gum, inner bark',
    partsUsedMr: 'पिकलेली हुम फळे, डिंक, आतील साल',
    medicinalUses: 'Sweet-tart summer fruits provide quick forest energy and mild digestive relief; inner bark decoction is used in tribal ethnomedicine for minor aches and wound washing.',
    medicinalUsesMr: 'हुमची गोड-आंबट पिकलेली फळे उन्हाळ्यात तात्काळ ऊर्जा व पचनास मदत करतात; आतील सालीचा काढा किरकोळ जखमा धुण्यासाठी व अंगदुखीवर पारंपरिकरीत्या वापरतात.',
    preparationMethod: 'Eat fully ripe dark-purple fruits fresh in summer; bark infusion for external wash.',
    preparationMethodMr: 'उन्हाळ्यात पूर्ण पिकलेली काळी-जांभळी फळे खावीत; सालीचा काढा बाह्य जखमा धुण्यासाठी उपयुक्त.',
    ailmentsTreated: ['उन्हाळ्यातील थकवा', 'किरकोळ जखमा (बाह्य धुणे)', 'पचन सहाय्य'],
    therapeuticActions: ['पौष्टिक व ऊर्जादायक', 'स्तंभक']
  },
  limonia_acidissima: {
    partsUsed: 'Ripe & unripe fruit pulp (Kavath / Kapittha), leaves, gum',
    partsUsedMr: 'पिकलेल्या व कच्च्या कवठाचा गर (कपित्थ), पाने, डिंक',
    medicinalUses: 'Unripe Kavath pulp is a classic Ayurvedic remedy for chronic diarrhea, dysentery, hiccups, and vomiting; ripe Kavath chutney with jaggery stimulates appetite and cools summer fatigue; gum eases throat irritation.',
    medicinalUsesMr: 'कच्च्या कवठाचा गर जुलाब, आव, उचकी व उलट्यांवर उत्तम औषध; पिकलेल्या कवठाची गुळासोबत चटणी भूक वाढवते व पचन सुधारते; कवठाचा डिंक घसा व पोटाच्या तक्रारींवर उपयोगी.',
    preparationMethod: 'Mash ripe Kavath pulp with jaggery, roasted cumin & rock salt for daily digestive chutney; take 3 g dried unripe pulp powder for loose motions.',
    preparationMethodMr: 'पिकलेल्या कवठाच्या गरात गूळ, जिरे व सैंधव मिसळून चटणी खावी; जुलाबावर कच्च्या कवठाचे चूर्ण कोमट पाण्यासोबत घ्यावे.',
    ailmentsTreated: ['जुलाब व रक्ती आव', 'उचकी व उलटी', 'भूक मंदावणे व अजीर्ण', 'घशाची खवखव'],
    therapeuticActions: ['ग्राही व स्तंभक (Anti-diarrheal)', 'दीपन व रोचन (Appetizer)', 'कंठ्य']
  },
  ficus_virens: {
    partsUsed: 'Stem bark (Plaksha — 1 of the 5 Panchavalkala trees), tender shoots',
    partsUsedMr: 'पायरीची साल (प्लक्ष — पंचवल्कलातील प्रमुख वृक्ष), कोवळे कोंब',
    medicinalUses: 'One of the 5 sacred Panchavalkala barks — cooling, astringent decoction heals skin ulcers, eczema, mouth sores, vaginal/urinary burning, and bleeding disorders.',
    medicinalUsesMr: 'आयुर्वेदातील प्रसिद्ध "पंचवल्कल" मधील प्लक्ष (पायर) साल थंड व जखम भरणारी असून तोंडाचे व्रण, त्वचा विकार, जखमा, उष्णता व रक्तस्राव थांबवण्यासाठी अत्यंत उपयोगी.',
    preparationMethod: 'Boil 5–10 g bark in water for cooling skin wash or mouth gargle; tender shoots are cooked as a seasonal tribal leafy vegetable.',
    preparationMethodMr: '५–१० ग्रॅम सालीचा काढा तोंडाच्या फोडांसाठी गुळण्या व त्वचा धुण्यासाठी वापरावा; कोवळे कोंब रानभाजी म्हणूनही पौष्टिक.',
    ailmentsTreated: ['तोंडाचे व्रण व जखमा', 'त्वचा विकार व उष्णता', 'अतिरक्तस्राव', 'पांढरे पाणी व दाह'],
    therapeuticActions: ['व्रणरोपक (Ulcer-healing)', 'शीतल व रक्तस्तंभक', 'रक्तशोधक']
  },
  cochlospermum_religiosum: {
    partsUsed: 'Cooling translucent gum (Katira / Gond Katira), dried flowers & leaves',
    partsUsedMr: 'थंड पांढरा डिंक (गणेर कतीरा), सुकी फुले व पाने',
    medicinalUses: 'Ganer gum (a true Katira gum) cools body heat, soothes burning urination, dry cough, diarrhea, and general debility; leaf paste is used traditionally as a mild hair wash.',
    medicinalUsesMr: 'गणेरचा कतीरा डिंक शरीरातील उष्णता, लघवीची जळजळ, कोरडा खोकला, जुलाब व शारीरिक अशक्तपणावर अत्यंत थंड व गुणकारी आहे.',
    preparationMethod: 'Soak 2–3 g clean Ganer gum overnight in water until swollen into soft gel; consume with milk or mishri in hot weather.',
    preparationMethodMr: '२–३ ग्रॅम गणेर डिंक रात्रभर पाण्यात भिजवून सकाळी फुगलेला डिंक दूध किंवा खडीसाखरेसोबत प्यावा.',
    ailmentsTreated: ['शरीरातील उष्णता व उष्माघात', 'लघवीची जळजळ', 'कोरडा खोकला', 'अशक्तपणा'],
    therapeuticActions: ['शीतल (Cooling Demulcent)', 'दाहशामक', 'बल्य']
  },
  kydia_calycina: {
    partsUsed: 'Fresh leaves, mucilaginous inner bark',
    partsUsedMr: 'ताजी पाने, बुळबुळीत आतील साल',
    medicinalUses: 'Crushed fresh leaf poultice is widely applied in Satpura and Vidarbha tribal healing for joint swelling, rheumatic body ache, and minor sprains; cooling bark mucilage soothes skin heat.',
    medicinalUsesMr: 'वारंगाची ताजी पाने वाटून सांध्यांची सूज, संधिवात, अंगदुखी व मुरगळण्यावर लेप लावतात; बुळबुळीत सालीचा लेप त्वचेचा दाह शांत करतो.',
    preparationMethod: 'Crush clean leaves into a warm poultice with a drop of sesame oil and apply externally on aching joints.',
    preparationMethodMr: 'ताजी पाने वाटून थोड्या तिळाच्या तेलात कोमट करून दुखऱ्या सांध्यावर बाह्य बांधावीत.',
    ailmentsTreated: ['सांधेदुखी व संधिवात (बाह्य लेप)', 'स्नायूंची सूज व मुरगळणे', 'त्वचेची आग'],
    therapeuticActions: ['शोथहर (Anti-inflammatory)', 'वेदनाशामक', 'शीतल']
  },
  vachellia_leucophloea: {
    partsUsed: 'Astringent bark, gum, tender shoots',
    partsUsedMr: 'हिवराची तुरट साल, डिंक, कोवळे कोंब',
    medicinalUses: 'Astringent bark decoction relieves bleeding gums, mouth ulcers, chronic diarrhea, and cleanses skin sores; resinous gum acts as a mild soothing demulcent.',
    medicinalUsesMr: 'हिवराची तुरट साल हिरड्यांच्या सूजेवर गुळण्यांसाठी, तोंडाचे फोड, जुलाब व जखमा धुण्यासाठी पारंपरिकरीत्या वापरली जाते.',
    preparationMethod: 'Boil 5 g crushed bark in 1 cup water and use strained liquid as a soothing mouth rinse or wound wash.',
    preparationMethodMr: '५ ग्रॅम साल १ कप पाण्यात उकळून गाळलेल्या पाण्याने गुळण्या कराव्यात किंवा जखमा धुवाव्यात.',
    ailmentsTreated: ['हिरड्यांची सूज व तोंडाचे फोड', 'जखमा धुणे', 'जुलाब (पारंपरिक)'],
    therapeuticActions: ['स्तंभक (Astringent)', 'मुखरोगहर', 'जंतुनाशक']
  },
  pongamia_pinnata: {
    partsUsed: 'Seed oil (Karanja Oil), stem bark, tender twigs (Datun), leaves',
    partsUsedMr: 'करंज बियांचे तेल, साल, कोवळ्या काड्या, पाने',
    medicinalUses: 'Ayurveda’s famed "Karanja" — seed oil is an outstanding external remedy for eczema, ringworm, scabies, psoriasis, and arthritic joint pain; tender twigs strengthen teeth & gums; leaf bath relieves body itching.',
    medicinalUsesMr: 'आयुर्वेदातील सुप्रसिद्ध "करंज" — करंज तेल खरूज, नायटा, इसब, त्वचेची खाज व संधिवाताच्या दुखण्यावर अत्यंत गुणकारी बाह्य औषध आहे; कोवळ्या काडीने दात घासल्यास हिरड्या मजबूत होतात.',
    preparationMethod: 'Apply Karanja oil (diluted 1:1 with coconut oil for sensitive skin) externally on fungal skin patches or painful joints; boil leaves in bath water for itching.',
    preparationMethodMr: 'खरूज, नायटा किंवा सांधेदुखीवर करंज तेल (हवे असल्यास खोबरेल तेलात समप्रमाणात मिसळून) बाह्य लावावे; खाजेवर पानांच्या पाण्याने अंघोळ करावी.',
    ailmentsTreated: ['खरूज, नायटा व इसब (तेल)', 'संधिवात व सांधेदुखी (मालिश)', 'दातांचे आरोग्य व हिरड्या', 'जखमा'],
    therapeuticActions: ['कुष्ठघ्न व बुरशीनाशक (Antifungal)', 'जंतुनाशक', 'वातहर'],
    safetyWarning: 'Karanja seed oil is strictly for EXTERNAL skin/joint use — never ingest raw seed oil.',
    safetyWarningMr: 'करंज बियांचे तेल फक्त बाह्य त्वचेसाठी व मालिशसाठीच वापरावे; ते कधीही पिऊ नये.'
  },
  diospyros_montana: {
    partsUsed: 'Bark, leaves (strictly external traditional use — raw fruit is bitter/toxic)',
    partsUsedMr: 'साल व पाने (फक्त बाह्य पारंपरिक वापर — कच्चे फळ कडू व विषारी असल्याने खाऊ नये)',
    medicinalUses: 'Crushed leaves and bark are traditionally applied externally on painful boils, cracked soles, and fungal skin infections; raw fruit is bitter and toxic (used only as fish poison historically, never eaten).',
    medicinalUsesMr: 'गोविंदूच्या पानांचा व सालीचा लेप गळू व बाह्य त्वचा विकारांवर पारंपरिकरीत्या वापरतात; याची फळे अत्यंत कडू व विषारी असल्याने कधीही खाऊ नयेत.',
    preparationMethod: 'External poultice only for boils/skin sores; never consume raw fruits.',
    preparationMethodMr: 'फक्त बाह्य लेपासाठीच संदर्भ; याच्या कच्च्या फळांचे सेवन कदापि करू नये.',
    ailmentsTreated: ['गळू व बाह्य त्वचा विकार (लेप)'],
    therapeuticActions: ['बाह्य जंतुनाशक', 'कडू व अखाद्य फळ'],
    safetyWarning: 'Raw fruits are bitter and toxic (cause severe nausea/vomiting) — do not mistake for edible Tendu (Diospyros melanoxylon).',
    safetyWarningMr: 'याची फळे कडू व विषारी असतात — गोड टेंभुर्णी समजून खाण्याची चूक करू नये.'
  },
  gmelina_arborea: {
    partsUsed: 'Root bark (Gambhari — 1 of the 10 Dashamoola roots), ripe fruits, leaves',
    partsUsedMr: 'मुळाची साल (गंभारी — दशमूळातील एक प्रमुख वृक्ष), पिकलेली फळे, पाने',
    medicinalUses: 'Key Dashamoola tonic ("Gambhari") — relieves Vata-related body aches, postpartum recovery, joint inflammation, and chronic fever; sweet fruits cool burning sensation and boost strength; leaf paste eases headaches.',
    medicinalUsesMr: 'दशमूळारिष्टातील प्रमुख वृक्ष "शिवण / गंभारी" — वातविकार, प्रसूतीपश्चात तक्रारी, सांधेदुखी व जुनाट तापावर अत्यंत गुणकारी; फळे थंड व शक्तीवर्धक असून पानांचा लेप डोकेदुखी थांबवतो.',
    preparationMethod: 'Root bark decoction used as part of Dashamoola formulations under Ayurvedic guidance; apply fresh crushed leaf paste on forehead for headache.',
    preparationMethodMr: 'डोकेदुखीवर ताज्या पानांचा लेप कपाळावर लावावा; मुळाचा काढा दशमूळ औषधांमध्ये वैद्यांच्या सल्ल्याने वापरतात.',
    ailmentsTreated: ['सांधेदुखी व वातविकार (दशमूळ)', 'प्रसूतीपश्चात अशक्तपणा', 'डोकेदुखी (पानांचा लेप)', 'जुनाट ताप व दाह'],
    therapeuticActions: ['वातहर व शोथहर (Dashamoola)', 'बल्य व रसायन', 'दाहशामक']
  },
  butea_superba: {
    partsUsed: 'Tuberous roots, red flowers, stem gum',
    partsUsedMr: 'कंदयुक्त मुळे (पळसवेल मूळ), लाल फुले, डिंक',
    medicinalUses: 'Known across central India as a potent herbal vitality and stamina tonic (root extract); cooling red flowers relieve summer urinary burning and heat just like Palash.',
    medicinalUsesMr: 'पळसवेलीची कंदमुळे पारंपरिक वैद्यकात शारीरिक ताकद, थकवा व कमजोरी दूर करण्यासाठी प्रसिद्ध आहेत; फुलांचा फांट उन्हाळी व लघवीची जळजळ शांत करतो.',
    preparationMethod: 'Soak 3–4 dried flowers overnight in water for a cooling summer infusion; root formulations strictly under Ayurvedic physician advice.',
    preparationMethodMr: 'उन्हाळीसाठी सुकी फुले रात्रभर पाण्यात भिजवून गाळून प्यावीत; मुळाचे चूर्ण केवळ वैद्यांच्या सल्ल्यानेच घ्यावे.',
    ailmentsTreated: ['शारीरिक थकवा व कमजोरी', 'उन्हाळी व लघवीची जळजळ', 'जुलाब (डिंक)'],
    therapeuticActions: ['बल्य व रसायन (Vitality Tonic)', 'दाहशामक', 'स्तंभक']
  },
  ixora_pavetta: {
    partsUsed: 'Roots, fragrant white flowers, bark, fruit',
    partsUsedMr: 'मुळे, सुगंधी पांढरी फुले, साल, फळे',
    medicinalUses: 'Root and bark decoctions are used in traditional medicine for urinary tract irritation, mild anemia/fatigue, and soothing whooping-type dry cough; flowers are infused for mild chest comfort.',
    medicinalUsesMr: 'लोखंडीच्या (रायकुडा) मुळांचा व सालीचा काढा मूत्रविकार, लघवीची जळजळ, कोरडा खोकला व अशक्तपणावर पारंपरिकरीत्या वापरतात.',
    preparationMethod: 'Steep 3–4 g dried flowers in hot water as a mild soothing herbal infusion under traditional guidance.',
    preparationMethodMr: 'सुकी फुले किंवा सालीचा सौम्य काढा वैद्यकीय मार्गदर्शनाखाली घ्यावा.',
    ailmentsTreated: ['लघवीची जळजळ', 'कोरडा खोकला', 'थकवा व अजीर्ण'],
    therapeuticActions: ['मूत्रल (Urinary Soother)', 'कफशामक', 'स्तंभक']
  },
  casearia_graveolens: {
    partsUsed: 'Bark, leaves (external folk use — raw fruits are non-edible)',
    partsUsedMr: 'साल व पाने (फक्त बाह्य पारंपरिक वापर — फळे अखाद्य)',
    medicinalUses: 'Bark and leaf decoctions are recorded in tribal central-Indian practice for external skin-rash washes and soothing minor insect bites; raw fruits are bitter and piscicidal.',
    medicinalUsesMr: 'चिल्लाच्या सालीचा व पानांचा काढा बाह्य त्वचेच्या खाजेवर व जखमा धुण्यासाठी पारंपरिकरीत्या वापरतात; फळे खाण्यास योग्य नाहीत.',
    preparationMethod: 'External skin wash only from boiled bark; do not consume raw fruits.',
    preparationMethodMr: 'सालीचा काढा फक्त बाह्य धुण्यासाठीच वापरावा; फळे खाऊ नयेत.',
    ailmentsTreated: ['बाह्य त्वचा खाज व जखमा'],
    therapeuticActions: ['बाह्य जंतुनाशक', 'स्तंभक'],
    safetyWarning: 'Raw fruits are toxic/piscicidal and must not be eaten.',
    safetyWarningMr: 'याची कच्ची फळे विषारी असल्याने कधीही खाऊ नयेत.'
  },

  // ===== VIDARBHA NEW TREES (vidarbhaNewTrees.ts - 21 species) =====
  vachellia_nilotica: {
    partsUsed: 'Stem bark (Babbula), tender twigs (Datun), pods (Phali), pure gum (Babool Gond)',
    partsUsedMr: 'बाभळीची साल, कोवळ्या काड्या (दातून), बाभूळ शेंगा, शुद्ध डिंक',
    medicinalUses: 'Premier Ayurvedic oral-care & joint-support tree — tender twigs and bark decoction cure bleeding gums and loose teeth; Babool pod powder strengthens aching knees/joints; Babool gum nourishes postpartum mothers and relieves backache.',
    medicinalUsesMr: 'दातांच्या आरोग्यासाठी व सांधेदुखीसाठी सर्वोत्तम "बाभूळ" — कोवळी काडी व सालीच्या गुळण्या हिरड्या मजबूत करतात; बाभूळ शेंगांचे चूर्ण गुडघेदुखी व कंबरदुखीवर अत्यंत गुणकारी; बाभूळ डिंक प्रसूतीपश्चात ताकद देतो.',
    preparationMethod: 'Take 2–3 g dried Babool pod powder with warm water for joint strength; fry Babool gum in ghee for winter laddoos; gargle bark decoction for gum bleeding.',
    preparationMethodMr: 'गुडघेदुखीसाठी बाभूळ शेंगांचे चूर्ण (२–३ ग्रॅम) कोमट पाण्यासोबत घ्यावे; बाभूळ डिंक तुपात तळून खावा; हिरड्यांसाठी सालीच्या काढ्याने गुळण्या कराव्यात.',
    ailmentsTreated: ['हिरड्यांमधून रक्त येणे व दात हलणे', 'गुडघेदुखी व सांध्यांची झीज', 'कंबरदुखी व अशक्तपणा', 'जुलाब व पांढरे पाणी'],
    therapeuticActions: ['दंत्य व मुखरोगहर (Oral Care)', 'संधिपोषक (Joint Tonic)', 'स्तंभक व बल्य']
  },
  mangifera_indica: {
    partsUsed: 'Ripe & raw fruits (Amra), tender leaves, seed kernel (Koy), stem bark',
    partsUsedMr: 'पिकलेला व कच्चा आंबा, कोवळी पाने, आंब्याची कोय, खोडाची साल',
    medicinalUses: 'Raw mango panna prevents summer heatstroke; dried tender leaf infusion supports healthy blood sugar; roasted seed kernel powder stops diarrhea and acidity; bark decoction heals bleeding gums.',
    medicinalUsesMr: 'कच्च्या कैरीचे पन्हे उष्माघात टाळते; कोवळ्या पानांचा फांट मधुमेह नियंत्रणास मदत करतो; भाजलेल्या आंब्याच्या कोयीचे चूर्ण जुलाब व आव थांबवते; सालीचा काढा हिरड्यांसाठी उपयुक्त.',
    preparationMethod: 'Drink boiled raw mango panna in summer; soak 3–4 dried tender mango leaves overnight in water and strain for morning sip; take 1–2 g roasted kernel powder with buttermilk for loose motions.',
    preparationMethodMr: 'उन्हाळ्यात कैरीचे पन्हे प्यावे; मधुमेहासाठी ३–४ कोवळी पाने रात्रभर पाण्यात भिजवून गाळून प्यावीत; जुलाबावर आंब्याच्या कोयीचे चूर्ण ताकासोबत घ्यावे.',
    ailmentsTreated: ['उष्माघात (कैरी पन्हे)', 'जुलाब व आव (आंबा कोय)', 'मधुमेह (कोवळी पाने)', 'हिरड्यांची सूज'],
    therapeuticActions: ['शीतल व तृप्तिदायक', 'स्तंभक (Anti-diarrheal)', 'प्रमेहघ्न']
  },
  shorea_robusta: {
    partsUsed: 'Aromatic pale resin (Rala / Sal Dhoop), bark, seed butter',
    partsUsedMr: 'साल वृक्षाची राळ (राल / धुना), साल, बियांचे तेल',
    medicinalUses: 'Sal resin (Rala) blended into ointments ("Rala Malahara") rapidly heals cracked heels, chronic burns, deep wounds, and bedsores; purified resin internally aids chronic diarrhea and dysentery; smoke purifies forest air.',
    medicinalUsesMr: 'साल वृक्षाची राळ ("राल मलम") पायांच्या भेगा, भाजलेल्या जखमा व जुन्या व्रणांवर अत्यंत प्रभावी आहे; शुद्ध राळ जुलाब व रक्ती आवेवर आयुर्वेदात वापरतात; याचा धूर वातावरण जंतुमुक्त करतो.',
    preparationMethod: 'Warm 1 part clean powdered Sal resin with 4 parts coconut oil/beeswax to make a soothing healing balm for cracked heels and minor burns.',
    preparationMethodMr: 'शुद्ध राळ पावडर खोबरेल तेल किंवा तुपात कोमट करून पायांच्या भेगा व जखमांवर लावण्यासाठी उत्तम मलम तयार होते.',
    ailmentsTreated: ['पायांच्या भेगा व जखमा', 'भाजलेले व्रण (बाह्य मलम)', 'जुलाब व रक्ती आव', 'त्वचा संसर्ग'],
    therapeuticActions: ['व्रणरोपक (Wound-healing Balm)', 'जंतुनाशक (Antiseptic)', 'स्तंभक']
  },
  phoenix_sylvestris: {
    partsUsed: 'Fresh unfermented sap (Neera), ripe dates (Khajur), tender core, roots',
    partsUsedMr: 'ताजी नीरा, पिकलेली जंगली खजूर फळे, मुळे',
    medicinalUses: 'Fresh morning Neera is an electrolyte-rich cooling summer tonic aiding urinary clarity and anemia recovery; ripe wild dates supply natural iron, fiber, and quick energy; root decoction eases toothache.',
    medicinalUsesMr: 'सकाळची ताजी बिन-आंबवलेली नीरा उन्हाळ्यात थंडावा, मूत्रशुद्धी व अशक्तपणावर उत्तम पेय; जंगली खजुराची पिकलेली फळे लोह व तात्काळ ऊर्जा देतात.',
    preparationMethod: 'Drink fresh unfermented morning Neera chilled; eat clean ripe wild dates in summer.',
    preparationMethodMr: 'सकाळची ताजी नीरा किंवा पिकलेली शिंदीची खजूर फळे पौष्टिक आहार म्हणून घ्यावीत.',
    ailmentsTreated: ['अशक्तपणा व रक्तक्षय (लोह)', 'उन्हाळ्यातील थकवा व लघवीची जळजळ', 'दातदुखी (मूळ गुळण्या)'],
    therapeuticActions: ['बल्य व ऊर्जादायक', 'शीतल व मूत्रल', 'रक्तवर्धक']
  },
  borassus_flabellifer: {
    partsUsed: 'Translucent jelly-like ice-apple (Tadgola), fresh Neera, palm jaggery (Tad-Gul)',
    partsUsedMr: 'ताडगोळे (ताडफळ), ताजी नीरा, ताडगूळ',
    medicinalUses: 'Cooling Tadgola (ice-apple) prevents summer dehydration, heat rash, acidity, and urinary burning; mineral-rich palm jaggery (Tad-Gul) soothes dry cough and builds natural iron.',
    medicinalUsesMr: 'ताडगोळे उन्हाळ्यात शरीरातील पाणी टिकवून ठेवतात, उष्माघात, आम्लपित्त, घामोळे व लघवीची जळजळ शांत करतात; ताडगूळ खोकला व रक्तवाढीसाठी उत्तम.',
    preparationMethod: 'Eat fresh chilled Tadgola pulp in summer; apply crushed tender pulp externally on prickly heat rashes; take palm jaggery with dry ginger for cough.',
    preparationMethodMr: 'उन्हाळ्यात ताजे ताडगोळे खावेत व घामोळ्यावर त्याचा थंड गर लावावा; खोकल्यावर ताडगूळ सुंठीसोबत घ्यावा.',
    ailmentsTreated: ['उष्माघात व शरीरातील उष्णता', 'घामोळे व त्वचेची आग', 'आम्लपित्त व लघवीची जळजळ', 'खोकला (ताडगूळ)'],
    therapeuticActions: ['अत्यंत शीतल (Cooling)', 'दाहशामक', 'पौष्टिक व खनिजसमृद्ध']
  },
  senegalia_polyacantha: {
    partsUsed: 'Heartwood (Shweta Khadira), stem bark, pure pale gum',
    partsUsedMr: 'गाभ्याचे लाकूड (श्वेत खदिर), साल, स्वच्छ पांढरा डिंक',
    medicinalUses: 'Classical "Shweta Khadira" — rich in catechins for purifying blood, healing stubborn skin itching, eczema, mouth ulcers, and strengthening gums; pale gum is a nourishing winter tonic.',
    medicinalUsesMr: 'आयुर्वेदातील "श्वेत खदिर" (पांढरा खैर) — रक्तशुद्धी, खाज, खरूज, तोंडाचे फोड व हिरड्या मजबूत करण्यासाठी अत्यंत उपयुक्त; याचा पांढरा डिंक पौष्टिक असतो.',
    preparationMethod: 'Use bark or heartwood decoction as a mouth gargle or skin wash; edible gum used like Babool/Dhaora gum.',
    preparationMethodMr: 'साल किंवा लाकडाचा काढा तोंडाच्या फोडांवर गुळण्यांसाठी व त्वचा धुण्यासाठी वापरावा.',
    ailmentsTreated: ['त्वचा विकार व खाज', 'तोंडाचे फोड व हिरड्या', 'रक्तशुद्धी', 'जुलाब'],
    therapeuticActions: ['कुष्ठघ्न (Skin-healing)', 'रक्तशोधक', 'स्तंभक']
  },
  stereospermum_chelonoides: {
    partsUsed: 'Root bark (Patala — 1 of the 10 Dashamoola roots), flowers, stem bark',
    partsUsedMr: 'मुळाची साल (पाटला — दशमूळातील प्रमुख वृक्ष), सुगंधी फुले, साल',
    medicinalUses: 'Essential Dashamoola tree ("Patala") — relieves Vata-Kapha fevers, inflammatory joint pain, chest congestion, hiccups, and postpartum debility; fragrant flower infusion cools acidity and thirst.',
    medicinalUsesMr: 'आयुर्वेदातील सुप्रसिद्ध दशमूळाचा घटक "पाटला" (पाडळ) — वात-कफ ज्वर, सांधेदुखी, दमा, उचकी व प्रसूतीपश्चात सूज कमी करते; फुलांचा फांट पित्त व तहान शांत करतो.',
    preparationMethod: 'Root bark decoction used in classical Dashamoola Kashaya under Ayurvedic guidance; fragrant flower tea cools summer pitta.',
    preparationMethodMr: 'मुळाची साल दशमूळ काढ्यात वैद्यांच्या सल्ल्याने वापरतात; फुलांचा फांट उष्णता व उचकीवर उपयोगी.',
    ailmentsTreated: ['सांधेदुखी व सूज (दशमूळ)', 'जुनाट ताप व कफ', 'उचकी व आम्लपित्त', 'प्रसूतीपश्चात तक्रारी'],
    therapeuticActions: ['त्रिदोषशामक (Dashamoola)', 'शोथहर', 'ज्वरघ्न']
  },
  radermachera_xylocarpa: {
    partsUsed: 'Wood oil/resin, stem bark, roots',
    partsUsedMr: 'लाकडाचे तेल, साल, मुळे',
    medicinalUses: 'Dark wood-resin oil extracted traditionally is applied externally for stubborn fungal skin patches, ringworm, and chronic eczema; bark decoction is used in tribal ethnomedicine as an antiseptic wash.',
    medicinalUsesMr: 'खडशिंगीच्या लाकडातून काढलेले तेल खरूज, नायटा व जुनाट त्वचा विकारांवर बाह्य लावण्यासाठी पारंपरिकरीत्या वापरतात; सालीचा काढा जखमा धुण्यासाठी उपयोगी.',
    preparationMethod: 'Apply wood oil strictly externally on affected fungal skin areas; boil bark for wound wash.',
    preparationMethodMr: 'लाकडाचे तेल फक्त बाह्य त्वचेवरील नायटा किंवा खाजेवर लावावे; सालीचा काढा जखमा धुण्यासाठी वापरावा.',
    ailmentsTreated: ['नायटा व जुनाट त्वचा विकार (बाह्य)', 'जखमा स्वच्छ करणे'],
    therapeuticActions: ['कुष्ठघ्न (Antifungal)', 'जंतुनाशक']
  },
  holoptelea_integrifolia: {
    partsUsed: 'Stem bark (Chirabilva), fresh crushed leaves',
    partsUsedMr: 'वावळ्याची साल (चिरबिल्व), ताजी पाने',
    medicinalUses: 'Classical Ayurvedic "Chirabilva" — widely used for relieving non-bleeding piles, chronic skin ringworm, glandular swellings, rheumatic joint pain, and improving sluggish digestion.',
    medicinalUsesMr: 'आयुर्वेदातील प्रसिद्ध "चिरबिल्व" (वावळा) — मूळव्याध, नायटा, खाज, गाठींची सूज, संधिवात व मंदावलेले पचन सुधारण्यासाठी अत्यंत उपयोगी.',
    preparationMethod: 'Apply crushed fresh leaf or bark paste externally over ringworm, boils, or painful rheumatic joints; oral bark decoction (3 g) under Ayurvedic supervision.',
    preparationMethodMr: 'ताजी पाने किंवा सालीचा लेप नायटा, गळू व दुखऱ्या सांध्यावर बाह्य लावावा; मूळव्याधीसाठी वैद्यांच्या सल्ल्याने काढा घ्यावा.',
    ailmentsTreated: ['मूळव्याध (चिरबिल्व)', 'नायटा, खाज व गळू (बाह्य लेप)', 'संधिवात व सूज', 'पचन मंदावणे'],
    therapeuticActions: ['अर्शोघ्न (Anti-hemorrhoidal)', 'कुष्ठघ्न व शोथहर', 'दीपन']
  },
  alstonia_scholaris: {
    partsUsed: 'Bitter stem bark (Saptaparna), milky latex (external)',
    partsUsedMr: 'सातवीणीची कडू साल (सप्तपर्ण), पांढरा चीक (बाह्य)',
    medicinalUses: 'Famous Ayurvedic bitter tonic ("Saptaparna") for recurring malarial-type fevers, chronic skin ulcers, respiratory congestion, and liver sluggishness; diluted latex applied externally on stubborn sores.',
    medicinalUsesMr: 'आयुर्वेदातील सुप्रसिद्ध "सप्तपर्ण" — वारंवार येणारा थंडी-ताप, जुनाट त्वचा विकार, दमा-कफ व यकृत कमजोरीवर सालीचा काढा वैद्यांच्या सल्ल्याने वापरला जातो.',
    preparationMethod: 'Use bark decoction (2–3 g) strictly under Ayurvedic guidance; apply clean bark paste externally on weeping skin sores.',
    preparationMethodMr: 'जखमांवर सालीचा लेप बाह्य लावावा; ताप व कफासाठी सालीचा काढा (२–३ ग्रॅम) फक्त वैद्यांच्या सल्ल्यानेच घ्यावा.',
    ailmentsTreated: ['वारंवार येणारा ताप (ज्वर)', 'जुनाट त्वचा विकार व जखमा', 'कफ व श्वसन तक्रारी'],
    therapeuticActions: ['ज्वरघ्न (Antipyretic)', 'रक्तशोधक व कुष्ठघ्न', 'कफघ्न'],
    safetyWarning: 'Potent alkaloid-rich bitter bark — avoid excessive self-dosing and avoid during pregnancy; latex irritates eyes.',
    safetyWarningMr: 'सप्तपर्ण साल तीव्र कडू व प्रभावी असल्याने गर्भावस्थेत व प्रमाणाबाहेर सेवन टाळावे; चीक डोळ्यात जाऊ देऊ नये.'
  },
  ficus_hispida: {
    partsUsed: 'Unripe & ripe figs (Kakodumbara), bark, roots',
    partsUsedMr: 'काळउंबराची फळे (काकोदुंबर), साल, मुळे',
    medicinalUses: 'Ayurvedic "Kakodumbara" is specially renowned for supporting vitiligo/leucoderma skin pigmentation therapy (under physician care), cooling liver jaundice, and easing mouth ulcers.',
    medicinalUsesMr: 'आयुर्वेदातील "काकोदुंबर" (काळउंबर) त्वचेवरील पांढरे डाग (श्वित्र) उपचारांत, कावीळ व तोंडाच्या व्रणांवर वैद्यांच्या सल्ल्याने वापरले जाते.',
    preparationMethod: 'Young green figs are cooked as a traditional vegetable in rural areas; medicinal bark/fruit use under Ayurvedic supervision.',
    preparationMethodMr: 'कोवळी फळे रानभाजी म्हणून वापरतात; त्वचा विकारासाठी वैद्यकीय मार्गदर्शनाखाली उपयोग करावा.',
    ailmentsTreated: ['त्वचेचे पांढरे डाग (आयुर्वेद संदर्भ)', 'कावीळ व पित्त', 'तोंडाचे व्रण'],
    therapeuticActions: ['कुष्ठघ्न व वर्ण्य', 'यकृतपोषक', 'शीतल']
  },
  ficus_arnottiana: {
    partsUsed: 'Stem bark (Parisha / Nandi Vriksha), tender leaves',
    partsUsedMr: 'पायर/खडक पिंपळाची साल (पारीष), कोवळी पाने',
    medicinalUses: 'Astringent cooling bark decoction treats skin eruptions, weeping ulcers, burning sensation, and mild diarrhea; leaf poultice soothes minor skin inflammation.',
    medicinalUsesMr: 'खडक पिंपळाची थंड व तुरट साल त्वचा विकार, जखमा, शरीरातील दाह व जुलाबावर पारंपरिकरीत्या वापरली जाते.',
    preparationMethod: 'Boil 5 g bark in water for cooling wound/skin wash or mouth gargle.',
    preparationMethodMr: '५ ग्रॅम सालीचा काढा जखमा धुण्यासाठी व तोंडाच्या फोडांवर गुळण्यांसाठी वापरावा.',
    ailmentsTreated: ['त्वचा विकार व जखमा', 'शरीरातील उष्णता व दाह', 'जुलाब'],
    therapeuticActions: ['शीतल व स्तंभक', 'व्रणरोपक', 'पित्तशामक']
  },
  erythrina_suberosa: {
    partsUsed: 'Cork-bark (Paribhadra), leaves, flowers',
    partsUsedMr: 'पांगाऱ्याची साल (पारिभद्र), पाने, लाल फुले',
    medicinalUses: 'Classical "Paribhadra" — bark and leaf decoctions ease joint aches, earache (warmed leaf juice externally under care), intestinal worms, and calm sleeplessness.',
    medicinalUsesMr: 'आयुर्वेदातील "पारिभद्र" (पांगारा) — सांधेदुखी, पोटातील जंत, सूज व अस्वस्थ निद्रानाशावर पारंपरिकरीत्या उपयोगी; कोमट पानांचा लेप दुखऱ्या सांध्यावर आराम देतो.',
    preparationMethod: 'Warm clean leaves with sesame oil and bind over painful joints or swellings; oral bark use strictly under Ayurvedic advice.',
    preparationMethodMr: 'स्वच्छ पाने तिळाच्या तेलाने कोमट करून दुखऱ्या सांध्यावर बांधावीत; अंतर्गत वापर वैद्यांच्या सल्ल्यानेच करावा.',
    ailmentsTreated: ['सांधेदुखी व सूज (लेप)', 'पोटातील जंत', 'अस्वस्थता व निद्रानाश'],
    therapeuticActions: ['वातहर व शोथहर', 'कृमिघ्न', 'शांततादायक']
  },
  toona_ciliata: {
    partsUsed: 'Fragrant reddish bark (Tuni), flowers',
    partsUsedMr: 'तुणीची सुगंधी साल, फुले',
    medicinalUses: 'Astringent aromatic bark is used in Ayurveda as a tonic for chronic dysentery, fever, and external cleansing of septic ulcers; flower infusion supports women’s cycle comfort.',
    medicinalUsesMr: 'तुणीची सुगंधी व तुरट साल जुनाट आव-जुलाब, ताप व जखमा धुण्यासाठी आयुर्वेदात वापरली जाते; फुलांचा फांट मासिक पाळीच्या तक्रारींवर उपयोगी.',
    preparationMethod: 'Use boiled bark water to wash chronic wounds; mild bark decoction (2–3 g) under Ayurvedic guidance.',
    preparationMethodMr: 'सालीचा काढा जखमा स्वच्छ करण्यासाठी बाह्य वापरावा; सेवनासाठी वैद्यांचा सल्ला घ्यावा.',
    ailmentsTreated: ['जुनाट जुलाब व आव', 'जखमा स्वच्छ करणे', 'ताप व अशक्तपणा'],
    therapeuticActions: ['स्तंभक (Astringent)', 'जंतुनाशक', 'ज्वरघ्न']
  },
  trema_orientalis: {
    partsUsed: 'Leaves, stem bark, roots',
    partsUsedMr: 'गोळ/कपूरमादीची पाने, साल, मुळे',
    medicinalUses: 'Leaf and bark decoctions are documented across Indian ethnobotany for soothing dry cough, sore throat, muscular aches, and diarrhea.',
    medicinalUsesMr: 'गोळ वृक्षाच्या पानांचा व सालीचा काढा कोरडा खोकला, घसादुखी, अंगदुखी व जुलाबावर पारंपरिक वैद्यकात वापरला जातो.',
    preparationMethod: 'Use mild bark decoction for throat gargling or warm leaf fomentation over aching muscles.',
    preparationMethodMr: 'घसादुखीवर सालीच्या सौम्य काढ्याने गुळण्या कराव्यात; अंगदुखीवर कोमट पानांचा शेक उपयुक्त.',
    ailmentsTreated: ['घसादुखी व खोकला', 'अंगदुखी', 'जुलाब'],
    therapeuticActions: ['कफशामक', 'स्तंभक', 'वेदनाशामक']
  },
  morinda_pubescens: {
    partsUsed: 'Fruits (Indian Noni / Aal), roots, leaves, bark',
    partsUsedMr: 'बारतोंडीची फळे (आल / भारतीय नोनी), मुळे, पाने, साल',
    medicinalUses: 'Closely allied to medicinal Noni — fruit juice and leaf extracts boost immunity, relieve gout/joint stiffness, ease chronic indigestion, and warm leaf poultice quickly heals wounds and boils.',
    medicinalUsesMr: 'औषधी नोनीच्या कुळातील बारतोंडी (आल) — फळे व पाने रोगप्रतिकारशक्ती, सांधेदुखी, संधिवात व पचनासाठी उपयुक्त; कोमट पानांचा लेप जखमा, सूज व गळू लवकर बरा करतो.',
    preparationMethod: 'Warm clean leaves lightly and tie over painful joints or boils; ripe fruit/root preparations used under Ayurvedic advice.',
    preparationMethodMr: 'ताजी पाने कोमट करून दुखऱ्या सांध्यावर किंवा गळूवर बांधावीत; फळ किंवा मुळांचा वापर वैद्यकीय सल्ल्याने करावा.',
    ailmentsTreated: ['सांधेदुखी व संधिवात (लेप)', 'जखमा व गळू', 'अजीर्ण व थकवा', 'रोगप्रतिकारशक्ती'],
    therapeuticActions: ['शोथहर (Anti-inflammatory)', 'व्रणरोपक', 'बल्य व अँटीऑक्सिडंट']
  },
  dolichandrone_falcata: {
    partsUsed: 'Stem bark, leaves, curved pods (Medhshingi)',
    partsUsedMr: 'मेढशिंगीची साल, पाने, वाकड्या शेंगा',
    medicinalUses: 'Bark and leaf pastes are used in Maharashtra tribal ethnomedicine to support bone-fracture bandaging, ease rheumatic joint aches, and soothe skin itching.',
    medicinalUsesMr: 'मेढशिंगीची साल व पानांचा लेप महाराष्ट्रातील आदिवासी वैद्यकात हाड मुरगळणे, सांधेदुखी व त्वचेच्या खाजेवर पारंपरिकरीत्या वापरतात.',
    preparationMethod: 'Apply smooth crushed bark/leaf paste externally over sprains or painful joints (avoid internal use during pregnancy).',
    preparationMethodMr: 'साल किंवा पानांचा लेप फक्त बाह्य मुरगळण्यावर व सांधेदुखीवर लावावा (गर्भावस्थेत अंतर्गत सेवन टाळावे).',
    ailmentsTreated: ['मुरगळणे व सांधेदुखी (बाह्य लेप)', 'त्वचेची खाज'],
    therapeuticActions: ['शोथहर', 'संधिरक्षक (बाह्य)'],
    safetyWarning: 'Avoid internal consumption during pregnancy (traditionally noted as uterine stimulant).',
    safetyWarningMr: 'गर्भावस्थेत याचे अंतर्गत सेवन कदापि करू नये; फक्त बाह्य लेप सुरक्षित आहे.'
  },
  catunaregam_spinosa: {
    partsUsed: 'Dried ripe fruit pulp (Madanaphala — classical Vamana herb), bark',
    partsUsedMr: 'सुके पिकलेले गेळफळ (मदनफल — पंचकर्म वमन औषध), साल',
    medicinalUses: 'Ayurveda’s premier Panchakarma emetic ("Madanaphala") used ONLY by trained doctors to clear deep Kapha congestion/asthma; externally, roasted fruit/bark paste relieves rheumatic joint pain and boils.',
    medicinalUsesMr: 'आयुर्वेदातील पंचकर्म वमन चिकित्सेतील प्रमुख "मदनफल" (गेळफळ) — तज्ज्ञ वैद्यांच्या देखरेखीखाली जुनाट दमा व कफ शुद्धीसाठी वापरतात; बाह्य लेप सांधेदुखी व गळूवर उपयोगी.',
    preparationMethod: 'Apply fine bark or fruit-rind paste externally over painful boils/joints; NEVER consume fruit pulp internally without a Panchakarma physician.',
    preparationMethodMr: 'साल किंवा फळाच्या सालीचा लेप फक्त बाह्य गळू व सांधेदुखीवर लावावा; पोटात सेवन केवळ पंचकर्म वैद्यांच्या देखरेखीखालीच करावे.',
    ailmentsTreated: ['सांधेदुखी व गळू (बाह्य लेप)', 'जुनाट कफ व दमा (केवळ पंचकर्म वैद्यकीय)'],
    therapeuticActions: ['वमनद्रव्य (Panchakarma Emetic)', 'शोथहर (बाह्य)'],
    safetyWarning: 'Strong emetic (induces forceful vomiting) — never ingest raw fruit pulp for home self-treatment.',
    safetyWarningMr: 'गेळफळ तीव्र उलटी घडवणारे (वमनकारी) असल्याने घरगुती स्वरूपात कधीही खाऊ नये.'
  },
  sterculia_villosa: {
    partsUsed: 'Cooling translucent gum (Udal Katira), inner bark, roots',
    partsUsedMr: 'उदाळाचा थंड डिंक (कतीरा), आतील साल, मुळे',
    medicinalUses: 'Swelling cooling gum soothes summer heat, burning urination, throat dryness, and mild dysentery; inner bark infusion is used in tribal healing for general weakness and skin heat.',
    medicinalUsesMr: 'उदाळाचा (सरडोल) डिंक उन्हाळ्यातील उष्णता, लघवीची जळजळ, घशाचा कोरडेपणा व जुलाबावर अत्यंत थंड व गुणकारी असतो.',
    preparationMethod: 'Soak 2–3 g clean gum overnight in water and consume the soft cooling gel with mishri/milk.',
    preparationMethodMr: '२–३ ग्रॅम शुद्ध डिंक रात्रभर पाण्यात भिजवून सकाळी फुगलेल्या जेलमध्ये खडीसाखर किंवा दूध मिसळून प्यावे.',
    ailmentsTreated: ['शरीरातील उष्णता व उष्माघात', 'लघवीची जळजळ', 'घशाचा कोरडेपणा', 'उष्णतेचे जुलाब'],
    therapeuticActions: ['शीतल (Cooling Demulcent)', 'दाहशामक', 'मृदू स्निग्ध']
  },
  wrightia_arborea: {
    partsUsed: 'Stem bark, milky latex, leaves, seeds',
    partsUsedMr: 'तांबडा/दुधी कुड्याची साल, पांढरा चीक, पाने, बिया',
    medicinalUses: 'Bark and seeds are used in traditional central-Indian medicine for diarrhea, dysentery, menstrual comfort, and toothache; milky latex is dabbed externally to stop minor bleeding and heal small cuts.',
    medicinalUsesMr: 'दुधी कुड्याची साल व बिया जुलाब, आव व दातदुखीवर पारंपरिकरीत्या वापरतात; ताज्या चिकाचा थेंब लहान कापलेल्या जखमेवरील रक्त थांबवण्यास मदत करतो.',
    preparationMethod: 'Dab fresh milky sap externally on minor clean cuts; mild bark decoction under traditional guidance.',
    preparationMethodMr: 'लहान जखमेवर ताजा चीक बाह्य लावावा; सालीचा काढा वैद्यांच्या सल्ल्याने घ्यावा.',
    ailmentsTreated: ['लहान जखमा व रक्तस्राव (चीक)', 'जुलाब व आव', 'दातदुखी'],
    therapeuticActions: ['रक्तस्तंभक (बाह्य)', 'स्तंभक', 'जंतुनाशक']
  },
  crateva_adansonii: {
    partsUsed: 'Stem bark (Varuna Tvak), leaves, root bark',
    partsUsedMr: 'वायवर्णाची साल (वरुण साल), पाने, मुळाची साल',
    medicinalUses: 'Ayurveda’s #1 tree for kidney stones and urinary tract health ("Varuna" — key ingredient in Varunadi Kashayam) — helps flush small urinary calculi, relieves prostate/bladder discomfort, and eases swollen painful joints.',
    medicinalUsesMr: 'मूत्रखडा (किडनी स्टोन) व मूत्रमार्गाच्या विकारांवरील आयुर्वेदातील सर्वोत्तम "वरुण" (वायवर्णा) वृक्ष — मूत्रखडा विरघळण्यास, लघवी अडखळणे, प्रोस्टेट सूज व सांधेदुखीवर अत्यंत गुणकारी.',
    preparationMethod: 'Boil 5 g crushed Varuna bark in 2 cups water until reduced to half cup; drink warm once or twice daily under Ayurvedic guidance; warm leaf paste applied on painful joints.',
    preparationMethodMr: '५ ग्रॅम वरुण साल २ कप पाण्यात अर्धा कप होईपर्यंत उकळून गाळून वैद्यांच्या सल्ल्याने प्यावे; सांधेदुखीवर कोमट पानांचा लेप बांधावा.',
    ailmentsTreated: ['मूत्रखडा (Kidney Stones)', 'लघवी अडखळणे व मूत्रमार्ग सूज', 'प्रोस्टेट ग्रंथी सूज', 'सांधेदुखी (लेप)'],
    therapeuticActions: ['अश्मरीभेदन (Anti-urolithiatic)', 'मूत्रल (Diuretic)', 'शोथहर']
  },
  lagerstroemia_parviflora: {
    partsUsed: 'Stem bark, edible gum, leaves, roots',
    partsUsedMr: 'लेंडीची (नान/सिधा) साल, स्वच्छ डिंक, पाने, मुळे',
    medicinalUses: 'Tannin-rich Lendia bark decoction is traditionally used across Vidarbha and Satpura forests to control diarrhea, dysentery, and wash fresh wounds; sweet edible bark gum provides cooling nourishment, while leaf paste eases skin itching and minor cuts.',
    medicinalUsesMr: 'विदर्भ व पेंच जंगलातील लेंडी (नान) वृक्षाच्या सालीचा काढा जुलाब, रक्ती आव व जखमा धुण्यासाठी पारंपरिकरीत्या वापरतात; सालीतील गोड डिंक पौष्टिक व शीतल असून पानांचा लेप त्वचेची खाज व लहान जखमांवर उपयोगी पडतो.',
    preparationMethod: 'Boil 4–5 g crushed inner bark in 1 cup water until reduced to half for external wound wash or mild astringent decoction under Ayurvedic guidance; apply fresh crushed leaf paste over minor cuts.',
    preparationMethodMr: '४–५ ग्रॅम आतील साल १ कप पाण्यात निम्मे होईपर्यंत उकळून जखमा धुण्यासाठी वापरावे किंवा वैद्यकीय सल्ल्याने सौम्य काढा घ्यावा; लहान जखमेवर ताज्या पानांचा लेप लावावा.',
    ailmentsTreated: ['जुलाब व आव', 'जखमा स्वच्छ करणे व भरणे', 'त्वचेची खाज व सूज', 'थकवा (डिंक)'],
    therapeuticActions: ['स्तंभक (Astringent)', 'व्रणरोपक (Wound Healing)', 'दाहशामक']
  }
};

/**
 * Enriches any Forest Tree species with its curated Ayurvedic & Vidarbha ethnobotanical
 * medicinal profile without overriding any explicitly provided species fields.
 */
export function enrichTreeWithMedicinalUses(sp: GrassSpecies): GrassSpecies {
  if (sp.plantType !== 'tree') return sp;
  const profile = TREE_MEDICINAL_PROFILES[sp.id];
  if (!profile) return sp;
  return {
    ...sp,
    partsUsed: sp.partsUsed || profile.partsUsed,
    partsUsedMr: sp.partsUsedMr || profile.partsUsedMr,
    medicinalUses: sp.medicinalUses || profile.medicinalUses,
    medicinalUsesMr: sp.medicinalUsesMr || profile.medicinalUsesMr,
    preparationMethod: sp.preparationMethod || profile.preparationMethod,
    preparationMethodMr: sp.preparationMethodMr || profile.preparationMethodMr,
    ailmentsTreated: sp.ailmentsTreated?.length ? sp.ailmentsTreated : profile.ailmentsTreated,
    therapeuticActions: sp.therapeuticActions?.length ? sp.therapeuticActions : profile.therapeuticActions,
    safetyWarning: sp.safetyWarning || profile.safetyWarning,
    safetyWarningMr: sp.safetyWarningMr || profile.safetyWarningMr
  };
}
