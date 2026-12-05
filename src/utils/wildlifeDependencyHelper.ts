/**
 * Comprehensive Species Wildlife & Ecological Dependency Engine
 * Covers Mammals/Animals, Birds (Avifauna), Reptiles & Amphibians (Herpetofauna),
 * and Insects & Pollinators for all 5 Pench Flora categories (Grasses, Forest Trees,
 * Medicinal Plants, Forest Legumes, and Weeds) in Marathi, Hindi, and English.
 */

import { GrassSpecies, Language } from '../types';

export interface SpeciesWildlifeProfile {
  animalsEn: string[];
  animalsMr: string[];
  animalsHi: string[];
  birdsEn: string[];
  birdsMr: string[];
  birdsHi: string[];
  reptilesEn: string[];
  reptilesMr: string[];
  reptilesHi: string[];
  insectsEn: string[];
  insectsMr: string[];
  insectsHi: string[];
  howUsefulEn: string;
  howUsefulMr: string;
  howUsefulHi: string;
  dependencyRoles: Array<{
    key: string;
    labelEn: string;
    labelMr: string;
    labelHi: string;
  }>;
  isCautionNote?: boolean;
}

const ROLE_LABELS = {
  forage: { key: 'forage', labelEn: 'Grazing & Browse', labelMr: 'चारा व खाद्य', labelHi: 'चारा व भोजन' },
  seed_fruit: { key: 'seed_fruit', labelEn: 'Seeds & Fruits', labelMr: 'बीज व फळ आहार', labelHi: 'बीज व फल आहार' },
  nectar: { key: 'nectar', labelEn: 'Nectar & Pollen', labelMr: 'मकरंद व पराग', labelHi: 'मकरंद व पराग' },
  cover: { key: 'cover', labelEn: 'Shelter & Nesting', labelMr: 'निवारा व घरटी', labelHi: 'आश्रय व घोंसले' },
  herp_habitat: { key: 'herp_habitat', labelEn: 'Reptile Microhabitat', labelMr: 'सरपटणारे अधिवास', labelHi: 'सरीसृप आवास' },
  host_plant: { key: 'host_plant', labelEn: 'Butterfly Larval Host', labelMr: 'फुलपाखरू यजमान', labelHi: 'तितली मेजबान' },
  toxic_caution: { key: 'toxic_caution', labelEn: 'Herbivore Caution', labelMr: 'तृणभक्षी सावधगिरी', labelHi: 'शाकाहारी सावधानी' }
};

function getTreeReptiles(sp: GrassSpecies): { en: string[]; mr: string[]; hi: string[] } {
  const sci = sp.scientificName.toLowerCase();
  const hab = `${sp.habitat} ${sp.ecologicalRole}`.toLowerCase();
  const isRiparian =
    sci.includes('arjuna') ||
    sci.includes('syzygium') ||
    sci.includes('ficus racemosa') ||
    sci.includes('mitragyna') ||
    sci.includes('pongamia') ||
    sci.includes('barringtonia') ||
    sci.includes('strychnos potatorum') ||
    hab.includes('stream') ||
    hab.includes('river') ||
    hab.includes('नदी') ||
    hab.includes('नाल्या');

  if (isRiparian) {
    return {
      en: ['Bengal Monitor Lizard (forages along riverbanks)', 'Checkered Keelback', 'Common Indian Tree Frog', 'Indian Chameleon'],
      mr: ['घोरपड (नदीकाठ व खोडाच्या ढोलीत)', 'दिवड साप (पाणथळ काठ)', 'भारतीय वृक्ष बेडूक', 'सरडा / गिरगिट'],
      hi: ['गोह / बंगाल मॉनिटर (नदी तट)', 'धोरा साँप (जल किनारा)', 'भारतीय वृक्ष मेंढक', 'गिरगिट']
    };
  }

  if (sp.treeCategory === 'ficus_keystone' || sci.startsWith('ficus ')) {
    return {
      en: ['Indian Chameleon', 'Bengal Monitor (tree hollows & bark foraging)', 'Oriental Garden Lizard', 'Common Bronzeback Tree Snake', 'Bark Gecko'],
      mr: ['भारतीय गिरगिट (Chameleon)', 'घोरपड (ढोलीत निवारा)', 'सरडा (Calotes)', 'रुखई / वृक्ष साप', 'साल पाली (Bark Gecko)'],
      hi: ['भारतीय गिरगिट', 'बंगाल मॉनिटर (वृक्ष कोटर)', 'बगीचा गिरगिट', 'वृक्ष साँप (ब्रॉन्ज़बैक)', 'छाल छिपकली']
    };
  }

  if (sp.treeCategory === 'flowering_nectar' || sci.includes('butea') || sci.includes('bombax') || sci.includes('cassia') || sci.includes('madhuca')) {
    return {
      en: ['Oriental Garden Lizard (hunts flower insects)', 'Indian Chameleon', 'Common Vine Snake', 'Bark Gecko', 'Common Indian Tree Frog'],
      mr: ['सरडा (फुलांवरील कीटक भक्षण)', 'भारतीय गिरगिट', 'हरणटोळ / वेल साप', 'साल पाली', 'वृक्ष बेडूक'],
      hi: ['गिरगिट (फूलों के कीट भक्षक)', 'भारतीय गिरगिट', 'हरा बेल साँप', 'छाल छिपकली', 'वृक्ष मेंढक']
    };
  }

  if (sp.treeCategory === 'fruiting' || sci.includes('ziziphus') || sci.includes('diospyros') || sci.includes('emblica') || sci.includes('buchanania') || sci.includes('aegle') || sci.includes('grewia')) {
    return {
      en: ['Indian Rat Snake (hunts rodents near fallen fruits)', 'Oriental Garden Lizard', 'Common Grass Skink (in fallen leaf litter)', 'Bengal Monitor Lizard'],
      mr: ['धामण साप (पडलेल्या फळांजवळील उंदीर भक्षण)', 'सरडा', 'सापसुरळी / स्किंक (पालापाचोळ्यात)', 'घोरपड'],
      hi: ['धामन साँप (गिरे फलों के पास चूहा भक्षक)', 'गिरगिट', 'स्किंक / बामनी (पत्तों में)', 'गोह (बंगाल मॉनिटर)']
    };
  }

  if (sp.palatability === 'Toxic' || sci.includes('cleistanthus') || sci.includes('strychnos nux')) {
    return {
      en: ['Oriental Garden Lizard (undisturbed shade shelter)', 'Common Bronzeback Tree Snake', 'Common Wolf Snake', 'Bark Gecko'],
      mr: ['सरडा (दाट सावलीत आश्रय)', 'रुखई वृक्ष साप', 'कवड्या साप (Wolf Snake)', 'साल पाली'],
      hi: ['गिरगिट (घनी छाया में आश्रय)', 'वृक्ष साँप', 'कौड़ियाला / वुल्फ स्नेक', 'छाल छिपकली']
    };
  }

  return {
    en: ['Bark Gecko (under fissured bark)', 'Indian Chameleon', 'Common Bronzeback Tree Snake', 'Bengal Monitor Lizard', 'Forest Calotes'],
    mr: ['साल पाली (खोडाच्या भेगांत)', 'भारतीय गिरगिट', 'रुखई वृक्ष साप', 'घोरपड (ढोलीत आश्रय)', 'वन सरडा'],
    hi: ['छाल छिपकली (छाल की दरारों में)', 'भारतीय गिरगिट', 'वृक्ष साँप', 'बंगाल मॉनिटर', 'वन गिरगिट']
  };
}

function isWetlandOrAquaticSpecies(sp: GrassSpecies): boolean {
  const blob = `${sp.scientificName} ${sp.habitat} ${sp.habit} ${sp.ecologicalRole} ${sp.weedCategory || ''}`.toLowerCase();
  return (
    sp.weedCategory === 'aquatic' ||
    blob.includes('hydrilla') ||
    blob.includes('eichhornia') ||
    blob.includes('pistia') ||
    blob.includes('typha') ||
    blob.includes('aquatic') ||
    blob.includes('submerged') ||
    blob.includes('floating') ||
    blob.includes('wetland') ||
    blob.includes('marsh') ||
    blob.includes('pond') ||
    blob.includes('waterlogged') ||
    blob.includes('riparian') ||
    blob.includes('nallah') ||
    blob.includes('stream') ||
    blob.includes('जलाशय') ||
    blob.includes('पाणथळ') ||
    blob.includes('दलदल') ||
    blob.includes('पाणतण')
  );
}

function isTallGrass(sp: GrassSpecies): boolean {
  const h = (sp.heightRange || '').toLowerCase();
  const sci = sp.scientificName.toLowerCase();
  if (
    sci.includes('saccharum') ||
    sci.includes('phragmites') ||
    sci.includes('vetiver') ||
    sci.includes('zizanioides') ||
    sci.includes('sorghum') ||
    sci.includes('themeda') ||
    sci.includes('cymbopogon') ||
    sci.includes('pennisetum') ||
    sci.includes('coix') ||
    sci.includes('thysanolaena') ||
    sci.includes('bambusa') ||
    sci.includes('dendrocalamus')
  ) {
    return true;
  }
  const nums = h.match(/\d+/g)?.map(Number) || [];
  const maxNum = nums.length ? Math.max(...nums) : 0;
  if (h.includes('m') && !h.includes('cm') && maxNum >= 2) return true;
  return maxNum >= 140;
}

export function getSpeciesWildlifeProfile(sp: GrassSpecies): SpeciesWildlifeProfile {
  const pt = sp.plantType || ((sp.family || '').toLowerCase().includes('fab') ? 'legume' : 'grass');
  const sci = sp.scientificName.toLowerCase();

  // 1. FOREST TREES (Preserve species-specific treeWildlife + enrich with Reptiles & Amphibians)
  if (pt === 'tree') {
    const tw = sp.treeWildlife;
    const reptiles = getTreeReptiles(sp);
    const isToxicTree = sp.palatability === 'Toxic' || sci.includes('cleistanthus') || sci.includes('strychnos nux');

    const animalsEn = tw?.animalsEn?.length
      ? tw.animalsEn
      : isToxicTree
      ? ['Tiger & Leopard (dense shade & resting cover — foliage avoided by herbivores)', 'Langurs']
      : ['Sambar', 'Chital', 'Indian Gaur', 'Sloth Bear', 'Hanuman Langur', 'Indian Giant Squirrel'];
    const animalsMr = tw?.animalsMr?.length
      ? tw.animalsMr
      : isToxicTree
      ? ['वाघ व बिबट्या (दाट सावली व निवारा — पाने विषारी असल्याने हरणे टाळतात)', 'वानर']
      : ['सांबर', 'चितळ', 'गवा', 'अस्वल', 'हनुमान लंगूर', 'शेकरू'];
    const animalsHi = animalsMr;

    const birdsEn = tw?.birdsEn?.length
      ? tw.birdsEn
      : ['Indian Grey Hornbill', 'Yellow-footed Green Pigeon', 'Plum-headed Parakeet', 'Red-vented Bulbul', 'Coppersmith Barbet'];
    const birdsMr = tw?.birdsMr?.length
      ? tw.birdsMr
      : ['राखी धनेश', 'हरियाल कबुतर', 'लालडोक्या पोपट', 'बुलबुल', 'तांबट पक्षी'];
    const birdsHi = birdsMr;

    const insectsEn = tw?.insectsPollinatorsEn
      ? tw.insectsPollinatorsEn.split(/[;,·]/).map((x) => x.trim()).filter(Boolean)
      : ['Rock Honeybee (Apis dorsata)', 'Indian Honeybee', 'Woodland Butterflies', 'Beetles'];
    const insectsMr = tw?.insectsPollinatorsMr
      ? tw.insectsPollinatorsMr.split(/[;,·]/).map((x) => x.trim()).filter(Boolean)
      : ['आग्या मधमाशी', 'सातेरी मधमाशी', 'वन फुलपाखरे', 'भुंगेरे'];
    const insectsHi = insectsMr;

    const roles = [
      ...(isToxicTree ? [ROLE_LABELS.toxic_caution, ROLE_LABELS.cover] : [ROLE_LABELS.seed_fruit, ROLE_LABELS.cover]),
      ...(sp.treeCategory === 'flowering_nectar' ? [ROLE_LABELS.nectar] : []),
      ROLE_LABELS.herp_habitat
    ];

    return {
      animalsEn,
      animalsMr,
      animalsHi,
      birdsEn,
      birdsMr,
      birdsHi,
      reptilesEn: reptiles.en,
      reptilesMr: reptiles.mr,
      reptilesHi: reptiles.hi,
      insectsEn,
      insectsMr,
      insectsHi,
      howUsefulEn: tw?.howUsefulToAnimalsEn || sp.ecologicalRole || 'Provides canopy shade, nesting branches, bark microhabitats for reptiles, and seasonal fruits/flowers for Pench wildlife.',
      howUsefulMr: tw?.howUsefulToAnimalsMr || sp.ecologicalRole || 'पेंचमधील वन्यप्राणी, पक्षी व सरपटणाऱ्या प्राण्यांसाठी सावली, घरटी, फळे-फुले व अधिवास पुरवणारा वृक्ष.',
      howUsefulHi: tw?.howUsefulToAnimalsMr || sp.ecologicalRole || 'पेंच के वन्यजीवों, पक्षियों व सरीसृपों के लिए आश्रय, घोंसले और मौसमी भोजन प्रदान करने वाला वृक्ष।',
      dependencyRoles: roles,
      isCautionNote: isToxicTree
    };
  }

  // 2. WEEDS & AQUATIC MACROPHYTES
  if (pt === 'weed') {
    if (sci.includes('hydrilla')) {
      return {
        animalsEn: ['Sambar & Chital (wading in shallow tanks)', 'Wild Boar (shoreline foraging)', 'Freshwater Fish'],
        animalsMr: ['सांबर व चितळ (तळ्याकाठी उथळ पाण्यात)', 'रानडुक्कर', 'गोड्या पाण्यातील मासे'],
        animalsHi: ['सांभर व चीतल (उथले जलाशय किनारे)', 'जंगली सूअर', 'मीठे पानी की मछलियाँ'],
        birdsEn: ['Indian Spot-billed Duck', 'Eurasian Coot', 'Common Moorhen', 'Purple Swamphen', 'Cotton Pygmy-Goose'],
        birdsMr: ['हळदी-कुंकू बदक (Spot-billed Duck)', 'पाणकोंबडी (Coot & Moorhen)', 'जांभळी पाणकोंबडी', 'कापशी बदक'],
        birdsHi: ['भारतीय स्पॉट-बिल्ड बत्तख', 'जलमुर्गी (कूट व मूरहेन)', 'बैंगनी जलमुर्गी', 'कपास बत्तख'],
        reptilesEn: ['Indian Roofed Turtle & Flap-shell Turtle (eat Hydrilla shoots!)', 'Checkered Keelback', 'Indian Bullfrog', 'Skipper Frog'],
        reptilesMr: ['भारतीय पाणकासव (हायड्रिला कोवळे कोंब खातात)', 'दिवड साप (Checkered Keelback)', 'भारतीय बेडूक', 'पाणबेडूक'],
        reptilesHi: ['भारतीय जलीय कछुए (हाइड्रिला खाते हैं)', 'धोरा जल साँप', 'भारतीय बुलफ्रॉग', 'तालाब मेंढक'],
        insectsEn: ['Dragonfly & Damselfly nymphs', 'Water Boatmen', 'Aquatic Diving Beetles'],
        insectsMr: ['चतुर (Dragonfly) अळ्या', 'पाणकीटक व जलभुंगेरे'],
        insectsHi: ['ड्रैगनफ्लाई के लार्वा', 'जलीय कीट व भृंग'],
        howUsefulEn: 'Submerged Hydrilla oxygenates Pench waterholes (Totladoh) and feeds waterfowl, turtles, and young fish — though unchecked overgrowth can choke shallow ponds.',
        howUsefulMr: 'तोतलाडोह व जंगलातील पाणवठ्यांत हायड्रिला पाण्यात प्राणवायू वाढवते आणि पाणकासव, बदके व माशांना अन्न पुरवते; मात्र अतिवाढ झाल्यास तळे बुजण्याचा धोका असतो.',
        howUsefulHi: 'जलाशयों में हाइड्रिला ऑक्सीजन बढ़ाती है और कछुओं, जलपक्षियों व मछलियों का भोजन बनती है, किंतु अत्यधिक फैलाव तालाब को अवरुद्ध कर सकता है।',
        dependencyRoles: [ROLE_LABELS.forage, ROLE_LABELS.herp_habitat, ROLE_LABELS.cover]
      };
    }

    if (isWetlandOrAquaticSpecies(sp)) {
      return {
        animalsEn: ['Wild Boar (wetland edges — dense mats restrict deer drinking access)'],
        animalsMr: ['रानडुक्कर (दलदल काठावर — दाट पाणतण हरणांना पाणी पिण्यास अडथळा करते)'],
        animalsHi: ['जंगली सूअर (दलदल किनारे — घनी चटाई हिरणों को पानी पीने में बाधा डालती है)'],
        birdsEn: ['Bronze-winged Jacana (walks on floating mats)', 'Purple Swamphen', 'White-breasted Waterhen', 'Indian Pond Heron'],
        birdsMr: ['कमळपक्षी / जॅकाना (तरंगत्या पानांवर चालतात)', 'जांभळी पाणकोंबडी', 'पांढऱ्या छातीची पाणकोंबडी', 'वंचक बगळा'],
        birdsHi: ['जलपिपी / जैकाना', 'बैंगनी जलमुर्गी', 'सफेद छाती जलमुर्गी', 'अंधा बगुला'],
        reptilesEn: ['Checkered Keelback (hunts frogs among roots)', 'Indian Flap-shell Turtle (low oxygen risk)', 'Indian Pond Frog & Bullfrog'],
        reptilesMr: ['दिवड साप (मुळांमध्ये बेडूक शिकार)', 'पाणकासव (ऑक्सिजन कमतरतेचा धोका)', 'पाणबेडूक व मोठा बेडूक'],
        reptilesHi: ['धोरा जल साँप', 'भारतीय कछुआ (ऑक्सीजन कमी का खतरा)', 'तालाब मेंढक व बुलफ्रॉग'],
        insectsEn: ['Dragonflies & Damselflies', 'Mosquito larvae (trapped stagnant water)', 'Water Striders'],
        insectsMr: ['चतुर (Dragonfly)', 'पाणकोळी व स्थिरावलेल्या पाण्यातील कीटक'],
        insectsHi: ['ड्रैगनफ्लाई', 'जल कीट व मच्छर लार्वा'],
        howUsefulEn: 'While jacanas, frogs, and keelback snakes use floating mats briefly, dense invasive aquatic weeds block sunlight, deplete dissolved oxygen, and harm native turtles, fish, and waterhole wildlife.',
        howUsefulMr: 'कमळपक्षी, बेडूक व दिवड साप तरंगत्या पाणतणांचा तात्पुरता वापर करतात; परंतु दाट आक्रमक पाणतण सूर्यप्रकाश व प्राणवायू रोखून मासे, कासवे व वन्यप्राण्यांच्या पाणवठ्याला हानी पोहोचवते.',
        howUsefulHi: 'हालांकि जैकाना, मेंढक व जल साँप तैरती चटाई का सीमित उपयोग करते हैं, घना जलीय खरपतवार सूर्यप्रकाश व ऑक्सीजन रोककर मछलियों, कछुओं और जलाशय वन्यजीवों को नुकसान पहुँचाता है।',
        dependencyRoles: [ROLE_LABELS.toxic_caution, ROLE_LABELS.herp_habitat],
        isCautionNote: true
      };
    }

    if (sci.includes('lantana')) {
      return {
        animalsEn: ['Herbivores AVOID (Chital, Sambar & Gaur cannot eat toxic foliage — displaces grass!)', 'Indian Hare, Porcupine & Leopard (use dense thickets only as hiding cover)'],
        animalsMr: ['तृणभक्षी टाळतात (चितळ, सांबर, गवा विषारी पाने खात नाहीत — कुरण नष्ट होते!)', 'ससा, साळिंदर व बिबट्या (केवळ दाट झाडीत लपण्यासाठी)'],
        animalsHi: ['शाकाहारी बचते हैं (चीतल, सांभर, गौर विषाक्त पत्तियाँ नहीं खाते)', 'खरगोश, साही व तेंदुआ (केवल छिपने की आड़ हेतु)'],
        birdsEn: ['Red-vented & Red-whiskered Bulbuls (eat black berries & spread seeds!)', 'Common Tailorbird', 'Jungle Babbler', 'Purple Sunbird (nectar)'],
        birdsMr: ['बुलबुल (काळी फळे खाऊन बिया जंगलात पसरवतात!)', 'शिंपी पक्षी', 'सातभाई', 'सूर्यपक्षी (मकरंद)'],
        birdsHi: ['बुलबुल (काले फल खाकर बीज फैलाती हैं!)', 'दर्जी चिड़िया', 'सातभाई', 'शकरखोरा (मकरंद)'],
        reptilesEn: ['Common Grass Skink (in shaded leaf litter)', 'Oriental Garden Lizard', 'Indian Rat Snake (hunts rodents inside thickets)'],
        reptilesMr: ['सापसुरळी / स्किंक (सावलीतील पालापाचोळ्यात)', 'सरडा', 'धामण साप (झाडीत उंदीर शिकार)'],
        reptilesHi: ['स्किंक / बामनी', 'बगीचा गिरगिट', 'धामन साँप (झाड़ियों में चूहे का शिकार)'],
        insectsEn: ['Common Mormon & Lime Swallowtail Butterflies (heavy nectar visitors)', 'Honeybees', 'Hawk Moths'],
        insectsMr: ['स्वॅलोटेल व इतर फुलपाखरे (मकरंदासाठी आकर्षित)', 'मधमाश्या', 'पतंग'],
        insectsHi: ['स्वैलोटेल तितलियाँ (मकरंद हेतु)', 'मधुमक्खियाँ', 'पतंगे'],
        howUsefulEn: 'Ecological Caution: Toxic Lantana foliage starves Chital, Sambar & Gaur by smothering native grasses; although bulbuls eat its berries and butterflies sip nectar, removing Lantana is vital for healthy meadows.',
        howUsefulMr: 'पर्यावरणीय सावधगिरी: घाणेरी (Lantana) विषारी असल्याने चितळ, सांबर व गव्याचे चारा गवत नष्ट करते; बुलबुल फळे खाऊन तिचा प्रसार करतात व फुलपाखरे मकरंद घेतात — कुरण संवर्धनासाठी तिचे नियंत्रण आवश्यक आहे.',
        howUsefulHi: 'पारिस्थितिक सावधानी: लैंटाना की विषाक्त झाड़ियाँ मूल घास को दबाकर चीतल, सांभर व गौर का चारा कम करती हैं; बुलबुल इसके फल खाकर बीज फैलाती हैं।',
        dependencyRoles: [ROLE_LABELS.toxic_caution, ROLE_LABELS.nectar, ROLE_LABELS.herp_habitat],
        isCautionNote: true
      };
    }

    // Other terrestrial invasive / crop / toxic weeds
    return {
      animalsEn: ['Avoided by Chital, Sambar, Gaur & livestock (unpalatable or toxic)', 'Field rodents & Indian Hare (occasional edge cover only)'],
      animalsMr: ['चितळ, सांबर, गवा व गुरेढोरे खाणे टाळतात (अखाद्य / विषारी)', 'रानससा व उंदीर (केवळ कडेला आडोसा)'],
      animalsHi: ['चीतल, सांभर, गौर व मवेशी इसे खाने से बचते हैं (अखाद्य/विषाक्त)', 'जंगली खरगोश व चूहे (केवल किनारों की आड़)'],
      birdsEn: ['Sparrows, Munias & Buntings (limited seed/insect gleaning on non-toxic weeds)', 'Black Drongo & Indian Robin (hunt insects above weed patches)'],
      birdsMr: ['कोतवाल (Drongo) व दयाळ (कीटक शिकार)', 'बुलबुल व चिमण्या (मर्यादित वापर — मूळ कुरण पक्ष्यांचा अधिवास कमी होतो)'],
      birdsHi: ['भुजंगा (ड्रोंगो) व भारतीय रॉबिन (कीट भक्षण)', 'बुलबुल व गौरैया (सीमित उपयोग)'],
      reptilesEn: ['Oriental Garden Lizard', 'Common Grass Skink', 'Indian Rat Snake (hunts field mice)', 'Common Toad (insect foraging in monsoon)'],
      reptilesMr: ['सरडा', 'सापसुरळी / स्किंक', 'धामण साप (शेतातील उंदीर भक्षण)', 'सामान्य बेडूक (पावसाळ्यात कीटक शिकार)'],
      reptilesHi: ['बगीचा गिरगिट', 'स्किंक', 'धामन साँप', 'सामान्य टोड (कीट भक्षक)'],
      insectsEn: ['Generalist flies, wasps & beetles', 'Crab spiders & Lynx spiders (ambush on flower heads)'],
      insectsMr: ['सामान्य माश्या, भुंगेरे व गांधीलमाश्या', 'कोळी (फुलांवर कीटक शिकार)'],
      insectsHi: ['सामान्य मक्खियाँ, ततैया व भृंग', 'मकड़ियाँ (फूलों पर कीट शिकार)'],
      howUsefulEn: 'Ecological Caution: Invasive/toxic weeds outcompete nutritious native grasses and reduce Chital & Gaur carrying capacity; only opportunistic insects, spiders, and small lizards use the dry stalks.',
      howUsefulMr: 'पर्यावरणीय सावधगिरी: हे तण पोषक मूळ गवताची जागा बळकावते व वन्यप्राण्यांचा चारा कमी करते; केवळ काही कीटक, कोळी व सरडे त्यांच्या खोडांचा आडोसा घेतात.',
      howUsefulHi: 'पारिस्थितिक सावधानी: यह आक्रामक खरपतवार पोषक मूल घास को दबाकर वन्यजीव चारा घटाता है; केवल कुछ कीट, मकड़ियाँ व छिपकलियाँ इसके डंठलों में आश्रय लेती हैं।',
      dependencyRoles: [ROLE_LABELS.toxic_caution, ROLE_LABELS.herp_habitat],
      isCautionNote: true
    };
  }

  // 3. FOREST LEGUMES (Fabaceae — High-Protein Forage + Butterfly Hosts)
  if (pt === 'legume') {
    const isToxicLegume = sp.palatability === 'Toxic' || sci.includes('abrus');
    if (isToxicLegume) {
      return {
        animalsEn: ['Grazers AVOID toxic red-black seeds (abrin toxin); occasional light foliage nibble by goats/deer only'],
        animalsMr: ['लाल-काळ्या बिया अत्यंत विषारी (Abrin) असल्याने वन्यप्राणी टाळतात'],
        animalsHi: ['लाल-काले बीज अत्यंत विषाक्त (एब्रिन) होने से वन्यजीव बचते हैं'],
        birdsEn: ['Tailorbird & Warblers (nest/forage in climbing vine tangles)', 'Sunbirds (visit pink flowers)'],
        birdsMr: ['शिंपी पक्षी व वटवट्या (वेलींच्या दाटीत कीटक शोध)', 'सूर्यपक्षी (फुलांचा मकरंद)'],
        birdsHi: ['दर्जी चिड़िया व वार्बलर (लताओं में कीट खोज)', 'शकरखोरा (फूलों का मकरंद)'],
        reptilesEn: ['Common Vine Snake (camouflaged in green climber vines)', 'Oriental Garden Lizard', 'Common Grass Skink'],
        reptilesMr: ['हरणटोळ / वेल साप (हिरव्या वेलींत छद्मावरण)', 'सरडा', 'सापसुरळी / स्किंक'],
        reptilesHi: ['हरा बेल साँप (हरी लताओं में छलावरण)', 'बगीचा गिरगिट', 'स्किंक'],
        insectsEn: ['Pea Blue & Gram Blue Butterflies (larval host vine)', 'Carpenter Bees', 'Native Honeybees'],
        insectsMr: ['निळे फुलपाखरू (Pea Blue अळी यजमान)', 'भुंगेरे (Carpenter Bees)', 'मधमाश्या'],
        insectsHi: ['पी ब्लू तितली (लार्वा मेजबान)', 'भौंरे', 'मधुमक्खियाँ'],
        howUsefulEn: 'Dense vine tangles shelter vine snakes, lizards, and small warblers while supporting native bees and Lycaenid butterflies; seeds are strictly toxic if chewed.',
        howUsefulMr: 'गुंजेच्या दाट वेली हरणटोळ साप, सरडे व लहान पक्ष्यांना आडोसा देतात तसेच मधमाश्या व फुलपाखरांना मकरंद पुरवतात; मात्र बिया अत्यंत विषारी असतात.',
        howUsefulHi: 'गुंजा की घनी लताएँ बेल साँप, गिरगिट व छोटे पक्षियों को आश्रय देती हैं और तितलियों-मधुमक्खियों को सहारा देती हैं; बीज अत्यंत विषाक्त होते हैं।',
        dependencyRoles: [ROLE_LABELS.toxic_caution, ROLE_LABELS.host_plant, ROLE_LABELS.herp_habitat],
        isCautionNote: true
      };
    }

    return {
      animalsEn: ['Chital (Spotted Deer)', 'Sambar', 'Barking Deer (Muntjac)', 'Four-horned Antelope (Chousingha)', 'Indian Gaur', 'Indian Hare'],
      animalsMr: ['चितळ (अतिशय आवडते प्रथिनयुक्त खाद्य)', 'सांबर', 'भेकर (Barking Deer)', 'चौसिंगा', 'गवा', 'रानससा'],
      animalsHi: ['चीतल (अत्यंत प्रिय प्रोटीनयुक्त चारा)', 'सांभर', 'काकड़ (बार्किंग डियर)', 'चौसिंगा', 'गौर', 'जंगली खरगोश'],
      birdsEn: ['Indian Peafowl (eats pods & seeds)', 'Painted Spurfowl', 'Spotted & Laughing Doves (fallen seeds)', 'Purple Sunbird (nectar)', 'Common Tailorbird'],
      birdsMr: ['मोर (शेंगा व बिया खातात)', 'कवडे व होला (पडलेल्या बिया)', 'रानकोंबडा', 'सूर्यपक्षी (फुलांचा मकरंद)', 'शिंपी पक्षी'],
      birdsHi: ['मोर (फलियाँ व बीज)', 'फाख्ता व पंडुक (गिरे बीज)', 'जंगली मुर्गा', 'शकरखोरा (मकरंद)', 'दर्जी चिड़िया'],
      reptilesEn: ['Common Grass Skink (hunts insects in legume mats)', 'Fan-throated Lizard', 'Oriental Garden Lizard (ambushes pollinators)', 'Buff-striped Keelback'],
      reptilesMr: ['सापसुरळी / स्किंक (शिंबीच्या दाट जाळीत कीटक शिकार)', 'पंख-गळ्याचा सरडा (Fan-throated Lizard)', 'सरडा', 'नानेटी साप (Buff-striped Keelback)'],
      reptilesHi: ['स्किंक / बामनी (दलहनी झुरमुट में कीट शिकार)', 'फैन-थ्रोटेड छिपकली', 'बगीचा गिरगिट', 'नानेटी / बफ-स्ट्राइप्ड कीलबैक'],
      insectsEn: ['Common Grass Yellow Butterfly (larval host)', 'Pea Blue & Gram Blue Butterflies', 'Rock & Indian Honeybees', 'Carpenter Bees (Xylocopa)'],
      insectsMr: ['पिवळे गवत फुलपाखरू (Grass Yellow अळी यजमान)', 'निळी फुलपाखरे (Pea Blue)', 'आग्या व सातेरी मधमाश्या', 'भुंगेरे (Carpenter Bees)'],
      insectsHi: ['कॉमन ग्रास येलो तितली (लार्वा मेजबान)', 'पी ब्लू तितली', 'मधुमक्खियाँ', 'भौंरे (कार्पेंटर बी)'],
      howUsefulEn: 'Supplies vital 14–22% protein browse for deer, antelope & hares alongside native grasses (the 70:30 grass-legume balance), feeds seed-eating peafowl/doves, hosts butterfly caterpillars, and creates insect-rich microhabitats for skinks and lizards.',
      howUsefulMr: 'गवतासोबत १४–२२% प्रथिने देणारा अत्यंत महत्त्वाचा ७०:३० कुरण घटक! चितळ, सांबर व भेकरांना पोषक चारा, मोरांना शेंगा-बिया, फुलपाखरांना अळी-आधार आणि सरडे-सापसुरळींना कीटकसमृद्ध अधिवास पुरवतो.',
      howUsefulHi: 'घास के साथ १४–२२% प्रोटीन देने वाला ७०:३० चरागाह का प्रमुख घटक — चीतल, सांभर व खरगोशों के लिए पौष्टिक चारा, मोर व फाख्ता के लिए बीज, और तितलियों-छिपकलियों का समृद्ध आवास।',
      dependencyRoles: [ROLE_LABELS.forage, ROLE_LABELS.seed_fruit, ROLE_LABELS.host_plant, ROLE_LABELS.herp_habitat]
    };
  }

  // 4. MEDICINAL PLANTS
  if (pt === 'medicinal') {
    const isClimber = `${sp.habit} ${sp.keyDiagnosticFeatures}`.toLowerCase().match(/climb|vine|twiner|वेल|लता/);
    const isToxicMed =
      sp.palatability === 'Toxic' ||
      sci.includes('calotropis') ||
      sci.includes('datura') ||
      sci.includes('gloriosa') ||
      sci.includes('ricinus') ||
      sci.includes('abrus');

    if (sci.includes('calotropis')) {
      return {
        animalsEn: ['Herbivores AVOID toxic milky latex (except occasional dry fallen leaf nibbling by desert/dry-season goats)'],
        animalsMr: ['विषारी पांढऱ्या चिकामुळे चितळ, सांबर व गवा खाणे टाळतात'],
        animalsHi: ['विषाक्त दूधिया लेटेक्स के कारण चीतल, सांभर व गौर इसे नहीं खाते'],
        birdsEn: ['Purple Sunbird (sips flower nectar)', 'Indian Robin & Bushchat (perch on woody stems to hunt insects)'],
        birdsMr: ['सूर्यपक्षी (फुलांचा मकरंद)', 'दयाळ व बुशचॅट (फांदीवर बसून कीटक शिकार)'],
        birdsHi: ['शकरखोरा (फूलों का मकरंद)', 'भारतीय रॉबिन व बुशचैट (डंठलों से कीट शिकार)'],
        reptilesEn: ['Oriental Garden Lizard (hunts bees/bugs around blossoms)', 'Common Grass Skink', 'Saw-scaled Viper (dry rocky base shelter)'],
        reptilesMr: ['सरडा (फुलांजवळ कीटक शिकार)', 'सापसुरळी / स्किंक', 'फुरसे साप (खडकाळ कोरड्या बुंध्याशी आश्रय)'],
        reptilesHi: ['बगीचा गिरगिट', 'स्किंक', 'सॉ-स्केल्ड वाइपर (सूखे पथरीले आधार में आश्रय)'],
        insectsEn: ['Plain Tiger Butterfly (Danaus chrysippus — OBLIGATE larval host!)', 'Painted Grasshopper (Poekilocerus pictus)', 'Carpenter Bees'],
        insectsMr: ['प्लेन टायगर फुलपाखरू (अळ्यांचे मुख्य यजमान झाड!)', 'रंगीबेरंगी नाकतोडा (अक्का नाकतोडा)', 'भुंगेरे (Carpenter Bees)'],
        insectsHi: ['प्लेन टाइगर तितली (लार्वा का प्रमुख मेजबान पौधा!)', 'रंगीन टिड्डा (आक टिड्डा)', 'भौंरे'],
        howUsefulEn: 'Essential larval host plant for the iconic Plain Tiger butterfly and Painted Grasshopper; provides nectar for carpenter bees and sunbirds while its toxic latex protects it from overgrazing.',
        howUsefulMr: 'रुई ही प्लेन टायगर फुलपाखरू व रंगीबेरंगी नाकतोड्यांची प्रमुख यजमान वनस्पती आहे; भुंगेरे व सूर्यपक्ष्यांना मकरंद देते आणि विषारी चिकामुळे अति-चराईतही टिकून राहते.',
        howUsefulHi: 'आक (मदार) प्लेन टाइगर तितली व रंगीन टिड्डे का प्रमुख मेजबान पौधा है; भौंरों व शकरखोरा को मकरंद देता है।',
        dependencyRoles: [ROLE_LABELS.host_plant, ROLE_LABELS.nectar, ROLE_LABELS.herp_habitat, ROLE_LABELS.toxic_caution],
        isCautionNote: true
      };
    }

    if (sci.includes('tinospora')) {
      return {
        animalsEn: ['Hanuman Langur & Rhesus Macaque (eat red berries & tender stems)', 'Palm Civet', 'Sambar (occasional browse)'],
        animalsMr: ['हनुमान लंगूर व माकडे (लाल रसाळ फळे व कोवळी काडी खातात)', 'उदमांजर (Palm Civet)', 'सांबर'],
        animalsHi: ['हनुमान लंगूर व बंदर (लाल फल व कोमल तने)', 'ताड़ बिलाव', 'सांभर'],
        birdsEn: ['Asian Koel', 'Red-vented Bulbul', 'Coppersmith Barbet', 'Oriental White-eye (eagerly eat bright red drupes!)'],
        birdsMr: ['कोकीळ', 'बुलबुल', 'तांबट पक्षी', 'चष्मेवाला पक्षी (चमकदार लाल फळे आवडीने खातात!)'],
        birdsHi: ['कोयल', 'बुलबुल', 'बसंता / बार्बेट', 'व्हाइट-आई पक्षी (चमकीले लाल फल खाते हैं!)'],
        reptilesEn: ['Common Vine Snake (hides in hanging green stems)', 'Indian Chameleon', 'Common Indian Tree Frog', 'Oriental Garden Lizard'],
        reptilesMr: ['हरणटोळ / वेल साप (लटकणाऱ्या हिरव्या वेलीत छद्मावरण)', 'भारतीय गिरगिट', 'वृक्ष बेडूक', 'सरडा'],
        reptilesHi: ['हरा बेल साँप (लटकती लताओं में)', 'भारतीय गिरगिट', 'वृक्ष मेंढक', 'बगीचा गिरगिट'],
        insectsEn: ['Fruit-piercing Moths (Eudocima — larval host!)', 'Native Honeybees', 'Stingless Bees'],
        insectsMr: ['फळ-भक्षक पतंग (अळी यजमान वेल)', 'मधमाश्या', 'लहान मधमाश्या'],
        insectsHi: ['फल-छेदक पतंगे (लार्वा मेजबान)', 'मधुमक्खियाँ', 'छोटी मधुमक्खियाँ'],
        howUsefulEn: 'Bright scarlet winter berries feed koels, bulbuls, barbets, and civets; hanging curtain-like vines create shaded arboreal corridors for vine snakes, chameleons, and tree frogs.',
        howUsefulMr: 'गुळवेलीची हिवाळ्यातील लालबुंद फळे कोकीळ, बुलबुल, तांबट व उदमांजराचे आवडते अन्न आहे; झाडांवरून लटकणाऱ्या वेली हरणटोळ साप, गिरगिट व वृक्ष बेडकांना सुरक्षित मार्ग देतात.',
        howUsefulHi: 'गिलोय के चमकीले लाल फल कोयल, बुलबुल, बार्बेट व ताड़ बिलाव का प्रिय भोजन हैं; लटकती लताएँ बेल साँप, गिरगिट व वृक्ष मेंढकों को सुरक्षित गलियारा देती हैं।',
        dependencyRoles: [ROLE_LABELS.seed_fruit, ROLE_LABELS.cover, ROLE_LABELS.herp_habitat]
      };
    }

    return {
      animalsEn: isToxicMed
        ? ['Herbivores largely avoid toxic foliage/alkaloids', 'Small mammals & Indian Hare use bush cover']
        : ['Chital & Barking Deer (seasonal selective nibbling)', 'Indian Hare', 'Wild Boar (digs medicinal tubers/roots)', 'Langurs (fruits/flowers)'],
      animalsMr: isToxicMed
        ? ['विषारी घटकांमुळे हरणे व गुरे खाणे टाळतात', 'रानससा व छोटे सस्तन प्राणी झाडोऱ्याचा आडोसा घेतात']
        : ['चितळ व भेकर (मर्यादित नैसर्गिक सेवन)', 'रानससा', 'रानडुक्कर (कंदमुळे खोदून खातात)', 'लंगूर'],
      animalsHi: isToxicMed
        ? ['विषाक्त तत्वों से हिरण व मवेशी बचते हैं', 'खरगोश व छोटे स्तनधारी आश्रय लेते हैं']
        : ['चीतल व काकड़ (मौसमी सीमित सेवन)', 'जंगली खरगोश', 'जंगली सूअर (कंद-मूल)', 'लंगूर'],
      birdsEn: isClimber
        ? ['Red-vented Bulbul', 'Purple Sunbird (nectar)', 'Common Tailorbird', 'Oriental White-eye']
        : ['Purple Sunbird (nectar)', 'Red-vented Bulbul (berries/seeds)', 'Indian Robin', 'Spotted Dove (seeds)'],
      birdsMr: isClimber
        ? ['बुलबुल', 'सूर्यपक्षी (मकरंद)', 'शिंपी पक्षी', 'चष्मेवाला पक्षी']
        : ['सूर्यपक्षी (फुलांचा मकरंद)', 'बुलबुल (फळे/बिया)', 'दयाळ (Indian Robin)', 'कवडे (बिया)'],
      birdsHi: isClimber
        ? ['बुलबुल', 'शकरखोरा (मकरंद)', 'दर्जी चिड़िया', 'व्हाइट-आई']
        : ['शकरखोरा (मकरंद)', 'बुलबुल', 'भारतीय रॉबिन', 'फाख्ता (बीज)'],
      reptilesEn: isClimber
        ? ['Common Vine Snake', 'Oriental Garden Lizard', 'Common Indian Tree Frog', 'Common Grass Skink']
        : ['Common Grass Skink', 'Fan-throated Lizard', 'Oriental Garden Lizard', 'Buff-striped Keelback', 'Common Indian Toad'],
      reptilesMr: isClimber
        ? ['हरणटोळ / वेल साप', 'सरडा', 'भारतीय वृक्ष बेडूक', 'सापसुरळी / स्किंक']
        : ['सापसुरळी / स्किंक', 'पंख-गळ्याचा सरडा', 'सरडा', 'नानेटी साप', 'सामान्य बेडूक'],
      reptilesHi: isClimber
        ? ['हरा बेल साँप', 'बगीचा गिरगिट', 'वृक्ष मेंढक', 'स्किंक']
        : ['स्किंक / बामनी', 'फैन-थ्रोटेड छिपकली', 'बगीचा गिरगिट', 'नानेटी साँप', 'सामान्य टोड'],
      insectsEn: ['Indian & Rock Honeybees', 'Stingless Bees (Tetragonula)', 'Woodland Butterflies & Hawkmoths', 'Hoverflies & Potter Wasps'],
      insectsMr: ['सातेरी व आग्या मधमाश्या', 'बिनडंखाच्या मधमाश्या', 'वन फुलपाखरे व पतंग', 'सिरफिड माश्या'],
      insectsHi: ['भारतीय व बड़ी मधुमक्खियाँ', 'डंकहीन मधुमक्खियाँ', 'वन तितलियाँ व पतंगे', 'हॉवरफ्लाई'],
      howUsefulEn: isToxicMed
        ? 'Supports specialized pollinators (moths, carpenter bees, sunbirds) and provides untouched microhabitat shelter for lizards, skinks, and small birds since herbivores leave the plant intact.'
        : 'Provides vital floral nectar for native bees and sunbirds, seasonal berries/seeds for bulbuls and doves, natural self-medication browse/tubers for wild boar and deer, and shaded hunting microhabitats for skinks and lizards.',
      howUsefulMr: isToxicMed
        ? 'विशिष्ट परागीभवन कीटक, पतंग व सूर्यपक्ष्यांना मकरंद देते; तृणभक्षी प्राणी खात नसल्याने सरडे, सापसुरळी व लहान पक्ष्यांना सुरक्षित आडोसा मिळतो.'
        : 'मधमाश्या व सूर्यपक्ष्यांसाठी मकरंद, बुलबुल व कवड्यांसाठी फळे-बिया, रानडुक्कर-हरणांसाठी नैसर्गिक कंद-पाला आणि सरडे-सापसुरळींसाठी कीटकसमृद्ध अधिवास निर्माण करते.',
      howUsefulHi: isToxicMed
        ? 'विशिष्ट परागणकों (पतंगे, भौंरे, शकरखोरा) को मकरंद देती है और छिपकलियों व छोटे पक्षियों को सुरक्षित आश्रय प्रदान करती है।'
        : 'मधुमक्खियों व शकरखोरा को मकरंद, बुलबुल व फाख्ता को बीज-फल, और छिपकलियों व स्किंक को कीट-समृद्ध सूक्ष्म आवास देती है।',
      dependencyRoles: isToxicMed
        ? [ROLE_LABELS.nectar, ROLE_LABELS.herp_habitat, ROLE_LABELS.toxic_caution]
        : [ROLE_LABELS.nectar, ROLE_LABELS.seed_fruit, ROLE_LABELS.herp_habitat],
      isCautionNote: isToxicMed
    };
  }

  // 4b. EPIPHYTES, PARASITES & WOODY FOREST CLIMBERS / LIANAS
  if (pt === 'climber_parasite') {
    const isOrchid = (sp.family || '').toLowerCase().includes('orchid') || /vanda|aerides/i.test(sci);
    const isParasite = /dendrophthoe|viscum|scurrula|cassytha|striga|cuscuta|orobanche/i.test(sci);

    if (isOrchid) {
      return {
        animalsEn: ['Indian Giant Squirrel & Palm Squirrel (share canopy branches — foliage not grazed)', 'Tree-dwelling Bats (roost nearby)'],
        animalsMr: ['शेकरू व खार (झाडांच्या फांद्यांवर सहवास — पाने चरत नाहीत)', 'वटवाघुळ (वृक्ष छत्र)'],
        animalsHi: ['भारतीय विशाल गिलहरी व गिलहरी (वृक्ष शाखा सहवास)', 'चमगादड़ (कैनोपी)'],
        birdsEn: ['Purple & Purple-rumped Sunbirds (nectar visitors)', 'Oriental White-eye', 'Common Iora (gleans insects around orchid roots)'],
        birdsMr: ['सूर्यपक्षी (मकरंद)', 'चष्मेवाला पक्षी', 'सुभग / Iora (ऑर्किडच्या मुळांवरील कीटक टिपतात)'],
        birdsHi: ['शकरखोरा (मकरंद)', 'व्हाइट-आई पक्षी', 'आयोरा (ऑर्किड जड़ों पर कीट शिकार)'],
        reptilesEn: ['Common Indian Tree Frog (hides in moist orchid leaf axils)', 'Indian Chameleon', 'Bark Gecko', 'Common Bronzeback Tree Snake'],
        reptilesMr: ['वृक्ष बेडूक (ऑर्किडच्या ओलसर पानांत निवारा)', 'भारतीय गिरगिट', 'साल पाली', 'रुखई वृक्ष साप'],
        reptilesHi: ['वृक्ष मेंढक (ऑर्किड पत्तियों में आश्रय)', 'भारतीय गिरगिट', 'छाल छिपकली', 'वृक्ष साँप'],
        insectsEn: ['Carpenter Bees (Xylocopa — key orchid pollinators)', 'Orchid-visiting Native Bees & Hawkmoths', 'Canopy Ants & Tree Spiders'],
        insectsMr: ['भुंगेरे (Carpenter Bees — प्रमुख परागीभवन)', 'जंगली मधमाश्या व पतंग', 'वृक्ष मुंग्या व कोळी'],
        insectsHi: ['भौंरे (कार्पेंटर बी — मुख्य परागणक)', 'जंगली मधुमक्खियाँ व पतंगे', 'वृक्ष चींटियाँ व मकड़ियाँ'],
        howUsefulEn: 'Non-parasitic canopy epiphyte that enriches Pench treetop biodiversity — its fragrant blossoms feed carpenter bees and sunbirds while moisture-holding leaf bases shelter tree frogs, geckos, and canopy insects without harming host trees.',
        howUsefulMr: 'यजमान वृक्षाला इजा न करता फांद्यांवर वाढणारे हे ऑर्किड भुंगेरे व सूर्यपक्ष्यांना मकरंद पुरवते आणि ओलसर पानांमध्ये वृक्ष बेडूक, पाली व कीटकांना सुरक्षित अधिवास देते.',
        howUsefulHi: 'मेजबान पेड़ को नुकसान पहुँचाए बिना शाखाओं पर उगने वाला यह ऑर्किड भौंरों व शकरखोरा को मकरंद तथा वृक्ष मेंढकों व छिपकलियों को सूक्ष्म आवास देता है।',
        dependencyRoles: [ROLE_LABELS.nectar, ROLE_LABELS.cover, ROLE_LABELS.herp_habitat]
      };
    }

    if (isParasite) {
      return {
        animalsEn: ['Hanuman Langur & Giant Squirrel (occasionally eat ripe mistletoe berries)', 'Avoided by ground herbivores'],
        animalsMr: ['लंगूर व शेकरू (बांडगुळाची पिकलेली फळे क्वचित खातात)', 'जमिनीवरील तृणभक्षी टाळतात'],
        animalsHi: ['लंगूर व गिलहरी (बांदा के पके फल कभी-कभी खाते हैं)', 'जमीनी शाकाहारी नहीं खाते'],
        birdsEn: ['Tickell’s & Thick-billed Flowerpeckers (primary seed dispersers!)', 'Purple Sunbird (nectar)', 'Oriental White-eye', 'Red-vented Bulbul'],
        birdsMr: ['फुलटोचा / Flowerpecker (बियांचा प्रमुख प्रसारक!)', 'सूर्यपक्षी (फुलांचा मकरंद)', 'चष्मेवाला पक्षी', 'बुलबुल'],
        birdsHi: ['फूलचुही / फ्लावरपेकर (मुख्य बीज प्रसारक!)', 'शकरखोरा (मकरंद)', 'व्हाइट-आई', 'बुलबुल'],
        reptilesEn: ['Indian Chameleon (hunts nectar insects in dense mistletoe clumps)', 'Common Bronzeback Tree Snake', 'Bark Gecko'],
        reptilesMr: ['भारतीय गिरगिट (दाट बांडगुळात कीटक शिकार)', 'रुखई वृक्ष साप', 'साल पाली'],
        reptilesHi: ['भारतीय गिरगिट (घने झुरमुट में कीट शिकार)', 'वृक्ष साँप', 'छाल छिपकली'],
        insectsEn: ['Common Jezebel & Painted Jezebel Butterflies (OBLIGATE mistletoe larval hosts!)', 'Sunbird-pollinated flowers & Native Bees'],
        insectsMr: ['जेझेबेल फुलपाखरे (Common & Painted Jezebel — प्रमुख अळी यजमान!)', 'मधमाश्या व परागीभवन कीटक'],
        insectsHi: ['कॉमन व पेंटेड जेज़ेबेल तितलियाँ (प्रमुख लार्वा मेजबान!)', 'मधुमक्खियाँ व परागणक'],
        howUsefulEn: 'While heavy infestation can weaken individual host branches, forest mistletoes are ecological keystone resources for Flowerpeckers, Sunbirds, and Jezebel butterflies (whose caterpillars depend almost exclusively on mistletoe leaves).',
        howUsefulMr: 'अतिवाढ झाल्यास यजमान फांदी कमजोर होते; तरीही बांडगूळ हे फुलटोचा पक्षी, सूर्यपक्षी आणि जेझेबेल फुलपाखरांच्या अळ्यांसाठी जंगलातील अत्यंत महत्त्वाचे अन्नस्रोत आहे.',
        howUsefulHi: 'अधिक फैलाव से मेजबान शाखा कमजोर हो सकती है, फिर भी बांदा फ्लावरपेकर पक्षियों, शकरखोरा और जेज़ेबेल तितलियों के लार्वा का मुख्य आधार है।',
        dependencyRoles: [ROLE_LABELS.nectar, ROLE_LABELS.seed_fruit, ROLE_LABELS.host_plant]
      };
    }

    // Woody forest lianas & climbers (Phanera vahlii, Ziziphus oenopolia, Combretum albidum, Cocculus, Smilax, etc.)
    return {
      animalsEn: ['Hanuman Langur & Giant Squirrel (use lianas as aerial canopy bridges)', 'Sambar & Chital (browse tender leaves/pods)', 'Sloth Bear & Jackal (eat ripe berries of Ziziphus oenopolia)'],
      animalsMr: ['हनुमान लंगूर व शेकरू (झाडांवरून जाण्यासाठी नैसर्गिक वेलींचे पूल)', 'सांबर व चितळ (कोवळी पाने व शेंगा)', 'अस्वल व कोल्हा (बुरगुंडी/चुरणा फळे)'],
      animalsHi: ['हनुमान लंगूर व गिलहरी (वृक्षों के बीच प्राकृतिक पुल)', 'सांभर व चीतल (कोमल पत्तियाँ)', 'भालू व सियार (पके फल)'],
      birdsEn: ['Red-vented Bulbul', 'Asian Koel', 'Common Tailorbird & Warblers (nest in dense climber curtains)', 'Purple Sunbird'],
      birdsMr: ['बुलबुल', 'कोकीळ', 'शिंपी पक्षी व वटवट्या (दाट वेलींत घरटी)', 'सूर्यपक्षी'],
      birdsHi: ['बुलबुल', 'कोयल', 'दर्जी चिड़िया व वार्बलर (लताओं में घोंसले)', 'शकरखोरा'],
      reptilesEn: ['Common Vine Snake (Ahaetulla — camouflaged in climbing vines)', 'Indian Chameleon', 'Common Bronzeback Tree Snake', 'Common Indian Tree Frog'],
      reptilesMr: ['हरणटोळ / वेल साप (हिरव्या वेलींत छद्मावरण)', 'भारतीय गिरगिट', 'रुखई वृक्ष साप', 'वृक्ष बेडूक'],
      reptilesHi: ['हरा बेल साँप', 'भारतीय गिरगिट', 'वृक्ष साँप', 'वृक्ष मेंढक'],
      insectsEn: ['Rock & Indian Honeybees', 'Carpenter Bees', 'Forest Butterflies & Skippers (larval host vines)', 'Praying Mantis'],
      insectsMr: ['आग्या व सातेरी मधमाश्या', 'भुंगेरे', 'वन फुलपाखरे (अळी यजमान वेली)', 'प्रार्थना कीटक'],
      insectsHi: ['मधुमक्खियाँ', 'भौंरे', 'वन तितलियाँ (लार्वा मेजबान)', 'प्रेइंग मैंटिस'],
      howUsefulEn: 'Woody forest lianas knit Pench tree canopies together into arboreal highways for langurs and squirrels, provide shade curtains for nesting birds and vine snakes, and supply seasonal fruits, seeds, and tender browse.',
      howUsefulMr: 'मोठ्या वनवेली जंगलातील झाडांचे छत्र एकत्र जोडतात — लंगूर व शेकरूंना झाडांवरून जाण्याचा मार्ग, पक्षी व हरणटोळ सापांना निवारा आणि अस्वल-हरणांना हंगामी फळे व पाला पुरवतात.',
      howUsefulHi: 'बड़ी वन लताएँ वृक्ष छत्र को जोड़कर लंगूरों व गिलहरियों को सुरक्षित मार्ग, पक्षियों व बेल साँपों को आश्रय तथा भालू-हिरणों को मौसमी फल व पत्तियाँ देती हैं।',
      dependencyRoles: [ROLE_LABELS.cover, ROLE_LABELS.seed_fruit, ROLE_LABELS.herp_habitat, ROLE_LABELS.host_plant]
    };
  }

  // 4c. FUNGI, ALGAE & LICHENS (Decomposers, Bio-Indicators & Aquatic Primary Producers)
  if (pt === 'fungi_algae_lichen') {
    const isAlga = /spirogyra|nostoc|trentepohlia|chara|oscillatoria/i.test(sci) || /algae|cyanobacter/i.test(`${sp.englishName} ${sp.habit}`);
    const isLichen = /parmotrema|usnea|pyxine|graphis|heterodermia/i.test(sci) || /lichen/i.test(`${sp.englishName} ${sp.habit}`);

    if (isAlga) {
      return {
        animalsEn: ['Freshwater Fish & Tadpoles (graze algal filaments)', 'Aquatic Snails & Freshwater Prawns'],
        animalsMr: ['गोड्या पाण्यातील मासे व बेडकाच्या अळ्या (बेंबट्या)', 'पाणगोगलगायी व कोळंबी'],
        animalsHi: ['मीठे पानी की मछलियाँ व टैडपोल', 'जलीय घोंघे व झींगे'],
        birdsEn: ['Indian Spot-billed Duck', 'Cotton Pygmy-Goose', 'Common Moorhen (forage in Chara & algal beds)'],
        birdsMr: ['हळदी-कुंकू बदक', 'कापशी बदक', 'पाणकोंबडी (शेवाळातील अन्न व कीटक शोधतात)'],
        birdsHi: ['स्पॉट-बिल्ड बत्तख', 'कपास बत्तख', 'जलमुर्गी'],
        reptilesEn: ['Indian Roofed & Flap-shell Turtles', 'Indian Bullfrog & Pond Frog tadpoles (feed heavily on algae)', 'Checkered Keelback'],
        reptilesMr: ['पाणकासव', 'बेडकाच्या अळ्या (शेवाळ हे मुख्य अन्न!)', 'दिवड साप'],
        reptilesHi: ['भारतीय जलीय कछुए', 'मेंढक के टैडपोल (मुख्य भोजन)', 'धोरा जल साँप'],
        insectsEn: ['Mayfly, Caddisfly & Dragonfly nymphs', 'Water Beetles & Aquatic Midges'],
        insectsMr: ['चतुर (Dragonfly) व पाणकीटकांच्या अळ्या', 'जलभुंगेरे'],
        insectsHi: ['ड्रैगनफ्लाई व मेफ्लाई लार्वा', 'जलीय भृंग'],
        howUsefulEn: 'Forms the microscopic oxygenating base of Pench stream and wetland food webs — feeding tadpoles, juvenile fish, snails, and waterfowl while cyanobacteria like Nostoc naturally fix nitrogen in wet forest soils.',
        howUsefulMr: 'पेंचमधील ओढे व तळ्यांतील अन्नसाखळीचा पाया! शेवाळ पाण्यात प्राणवायू तयार करते आणि बेडकाच्या अळ्या, छोटे मासे व जलपक्ष्यांना अन्न पुरवते; नॉटॉकसारखे शेवाळ जमिनीत नत्र स्थिरीकरण करते.',
        howUsefulHi: 'पेंच की जलधाराओं व तालाबों की खाद्य श्रृंखला का आधार — यह पानी में ऑक्सीजन बढ़ाता है और टैडपोल, मछलियों व जलपक्षियों का भोजन बनता है।',
        dependencyRoles: [ROLE_LABELS.forage, ROLE_LABELS.herp_habitat]
      };
    }

    if (isLichen) {
      return {
        animalsEn: ['Bark-foraging Squirrels & Langurs (share clean-air canopy)', 'Not grazed by large herbivores (slow-growing bio-indicator)'],
        animalsMr: ['स्वच्छ हवेतील वृक्ष छत्रातील खारी व वन्यजीव (मोठे प्राणी खात नाहीत — शुद्ध हवेचे निदर्शक)'],
        animalsHi: ['शुद्ध वायु वन के जीव (बड़े शाकाहारी नहीं खाते — स्वच्छ हवा के जैव-सूचक)'],
        birdsEn: ['Purple Sunbird, Paradise Flycatcher, Common Iora & Fantail (collect lichen flakes to camouflage nests!)', 'Woodpeckers & Nuthatches'],
        birdsMr: ['सूर्यपक्षी, नंदनवन स्वर्गीय नर्तक (Paradise Flycatcher) व सुभग (घरटी लपवण्यासाठी दगडफुलाचे तुकडे वापरतात!)', 'सुतारपक्षी'],
        birdsHi: ['शकरखोरा, दूधराज (पैराडाइज़ फ्लाईकैचर) व आयोरा (घोंसलों के छलावरण हेतु लाइकेन उपयोग करते हैं!)', 'कठफोड़वा'],
        reptilesEn: ['Bark Gecko (Hemidactylus — camouflaged directly on lichen-crusted bark!)', 'Indian Chameleon', 'Common Indian Tree Frog'],
        reptilesMr: ['साल पाली (दगडफुल असलेल्या सालीवर अचूक छद्मावरण!)', 'भारतीय गिरगिट', 'वृक्ष बेडूक'],
        reptilesHi: ['छाल छिपकली (लाइकेन वाली छाल पर अद्भुत छलावरण!)', 'भारतीय गिरगिट', 'वृक्ष मेंढक'],
        insectsEn: ['Footman Moths (Lithosiini — caterpillars feed strictly on lichens!)', 'Bark-lice, Springtails & Lichen-mimic Spiders'],
        insectsMr: ['लायकेन-भक्षक पतंग (अळ्या दगडफुलावर वाढतात)', 'सालीवरील सूक्ष्म कीटक व छद्मावरणी कोळी'],
        insectsHi: ['लाइकेन-भक्षक पतंगे (लार्वा मेजबान)', 'छाल के सूक्ष्म कीट व छलावरणी मकड़ियाँ'],
        howUsefulEn: 'Living air-purity bio-indicator of undisturbed Pench forest: songbirds weave lichen patches onto nest exteriors for camouflage, bark geckos blend seamlessly into lichen crusts, and specialized moth larvae feed on the thallus.',
        howUsefulMr: 'प्रदूषणमुक्त शुद्ध जंगलाचे जिवंत निदर्शक! स्वर्गीय नर्तक व सुभग पक्षी घरटी लपवण्यासाठी दगडफूल वापरतात, साल पाली त्यात सहज मिसळून जातात आणि काही पतंगांच्या अळ्या यावर पोसल्या जातात.',
        howUsefulHi: 'शुद्ध प्रदूषण-मुक्त जंगल का जीवित सूचक: दूधराज व आयोरा पक्षी घोंसलों को छिपाने के लिए लाइकेन लगाते हैं और छाल छिपकलियाँ इसमें सहज छिप जाती हैं।',
        dependencyRoles: [ROLE_LABELS.cover, ROLE_LABELS.herp_habitat, ROLE_LABELS.host_plant]
      };
    }

    // Forest Mushrooms & Wood-decaying Fungi (Termitomyces, Ganoderma, Pycnoporus, Astraeus, Auricularia, etc.)
    return {
      animalsEn: ['Wild Boar, Indian Giant Squirrel, Sambar & Porcupine (forage select seasonal mushrooms like Termitomyces)', 'Termites (Odontotermes — symbiotic fungal farmers!)'],
      animalsMr: ['रानडुक्कर, शेकरू, सांबर व साळिंदर (अळंबी/टेकूडसारख्या निवडक बुरशी खातात)', 'वाळवी (Termitomyces सोबत सहजीवन!)'],
      animalsHi: ['जंगली सूअर, गिलहरी, सांभर व साही (टर्मिटोमाइसीज़ जैसी चुनिंदा मशरूम खाते हैं)', 'दीमक (सहजीवी कवक कृषि!)'],
      birdsEn: ['Indian Pitta, Jungle Babbler & Woodpeckers (hunt beetles & fly larvae breeding on decaying fungal brackets)'],
      birdsMr: ['नवरंग पक्षी (Indian Pitta), सातभाई व सुतारपक्षी (बुरशीवरील भुंगेरे व कीटक टिपतात)'],
      birdsHi: ['नवरंग (इंडियन पिट्टा), सातभाई व कठफोड़वा (कवक पर पनपने वाले कीट खाते हैं)'],
      reptilesEn: ['Common Grass Skink & Forest Toads (forage on fungus gnats and springtails around damp logs)', 'Checkered Keelback (monsoon leaf litter)'],
      reptilesMr: ['सापसुरळी / स्किंक व वन बेडूक (ओलसर लाकडावरील बुरशीच्या कीटकांची शिकार)'],
      reptilesHi: ['स्किंक व वन टोड (गीली लकड़ी के कवक कीटों का शिकार)'],
      insectsEn: ['Fungus-growing Termites (Odontotermes)', 'Pleasing Fungus Beetles (Erotylidae)', 'Fungus Gnats, Springtails & Forest Snails'],
      insectsMr: ['वाळवी (Odontotermes)', 'बुरशी-भक्षक भुंगेरे (Fungus Beetles)', 'सूक्ष्म माश्या व गोगलगायी'],
      insectsHi: ['कवक-पालक दीमक', 'फंगस बीटल (भृंग)', 'मक्खियाँ व वन घोंघे'],
      howUsefulEn: 'Master recyclers of Pench forest ecosystems: wood-decaying brackets and soil fungi break down dead timber into rich humus, sustain symbiotic termite colonies (Termitomyces), and fuel insect food webs for pittas, babblers, and skinks.',
      howUsefulMr: 'पेंच जंगलाचे नैसर्गिक विघटक! वाळलेले लाकूड व पालापाचोळा कुजवून सुपीक माती तयार करतात, वाळवीसोबत सहजीवन टिकवतात आणि भुंगेरे-कीटकांद्वारे नवरंग पक्षी व सापसुरळींना अन्न पुरवतात.',
      howUsefulHi: 'पेंच वन के प्रमुख अपघटक: ये मृत लकड़ी को उपजाऊ ह्यूमस में बदलते हैं, दीमकों के साथ सहजीवन निभाते हैं और कीटों के माध्यम से पक्षियों व छिपकलियों का पोषण करते हैं।',
      dependencyRoles: [ROLE_LABELS.forage, ROLE_LABELS.herp_habitat]
    };
  }

  // 5. GRASSES (Poaceae — Wetland/Riparian vs Tall Meadow vs Short/Medium Forage vs Aromatic/Hardy)
  if (isWetlandOrAquaticSpecies(sp)) {
    return {
      animalsEn: ['Sambar (loves lush water-edge grazing)', 'Indian Gaur', 'Wild Boar (roots & cool bedding)', 'Tiger & Leopard (cool daytime cover near nallahs)'],
      animalsMr: ['सांबर (पाणथळ काठाचे हिरवे गवत अतिप्रिय)', 'गवा', 'रानडुक्कर (मुळे व गारवा)', 'वाघ व बिबट्या (नाल्याकाठी दिवसा थंड निवारा)'],
      animalsHi: ['सांभर (जल-तट की हरी घास अत्यंत प्रिय)', 'गौर', 'जंगली सूअर', 'बाघ व तेंदुआ (नालों के पास ठंडी आड़)'],
      birdsEn: ['Baya Weaver & Black-breasted Weaver (weave nests from grass strips)', 'Red Avadavat', 'Scaly-breasted Munia', 'White-breasted Waterhen', 'Purple Swamphen'],
      birdsMr: ['सुगरण पक्षी (गवताच्या पात्यांनी घरटी विणतात)', 'लाल मुनिया', 'ठिपकेदार मुनिया', 'पाणकोंबडी', 'जांभळी पाणकोंबडी'],
      birdsHi: ['बया पक्षी (घास की पत्तियों से घोंसले बुनते हैं)', 'लाल मुनिया', 'चित्तीदार मुनिया', 'सफेद छाती जलमुर्गी', 'बैंगनी जलमुर्गी'],
      reptilesEn: ['Checkered Keelback (Fowlea piscator)', 'Indian Rock Python (nallah bank resting cover)', 'Spectacled Cobra', 'Indian Bullfrog & Common Tree Frog'],
      reptilesMr: ['दिवड साप (पाणथळ काठावरील शिकारी)', 'अजगर (नाल्याकाठच्या दाट गवतात निवारा)', 'नाग (Spectacled Cobra)', 'भारतीय मोठा बेडूक व वृक्ष बेडूक'],
      reptilesHi: ['धोरा जल साँप', 'भारतीय अजगर (नाले के घने घास में आश्रय)', 'कोबरा / नाग', 'भारतीय बुलफ्रॉग व वृक्ष मेंढक'],
      insectsEn: ['Dragonflies & Damselflies (perch & emerge on tall culms)', 'Grass Skipper Butterflies', 'Long-horned Grasshoppers', 'Marsh Beetles'],
      insectsMr: ['चतुर (Dragonflies & Damselflies)', 'स्किपर फुलपाखरे', 'लांब मिशांचे नाकतोडे', 'पाणभुंगेरे'],
      insectsHi: ['ड्रैगनफ्लाई व डैमसेलफ्लाई', 'स्किपर तितलियाँ', 'लंबे सींग वाले टिड्डे', 'जलीय भृंग'],
      howUsefulEn: 'Forms cool riparian sanctuaries around Pench streams and Totladoh shores — feeding Sambar and Gaur, supplying nest-weaving strips for Baya Weavers, sheltering tigers/pythons, and supporting frogs and keelback snakes.',
      howUsefulMr: 'पेंचमधील ओढे-नाले व तोतलाडोह काठी थंड अधिवास तयार करते — सांबर-गव्याला हिरवा चारा, सुगरण पक्ष्याला घरट्यासाठी पाती, अजगर-वाघाला निवारा आणि बेडूक-दिवड सापांना अन्नसाखळी पुरवते.',
      howUsefulHi: 'पेंच के नालों व जलाशय तटों पर शीतल आवास बनाती है — सांभर-गौर का चारा, बया पक्षी के घोंसले की सामग्री, तथा मेंढकों, जल साँपों व अजगर का सुरक्षित आश्रय।',
      dependencyRoles: [ROLE_LABELS.forage, ROLE_LABELS.cover, ROLE_LABELS.herp_habitat, ROLE_LABELS.host_plant]
    };
  }

  if (isTallGrass(sp)) {
    const highPal = sp.palatability === 'High';
    return {
      animalsEn: highPal
        ? ['Indian Gaur (major bulk forage)', 'Sambar', 'Chital (tender shoots & fawn hiding cover)', 'Nilgai', 'Tiger & Leopard (stalking & resting cover)']
        : ['Chital & Sambar (tender monsoon flush only)', 'Indian Gaur', 'Tiger, Leopard & Jungle Cat (dense ambush & resting cover)', 'Indian Hare'],
      animalsMr: highPal
        ? ['गवा (प्रमुख पोषक चारा)', 'सांबर', 'चितळ (कोवळा चारा व पाडसांना लपण्याची जागा)', 'नीलगाय', 'वाघ व बिबट्या (दाट गवतात निवारा व शिकार आडोसा)']
        : ['चितळ व सांबर (पावसाळ्यातील कोवळे कोंब)', 'गवा', 'वाघ, बिबट्या व रानमांजर (दाट गवतात लपण्याचा निवारा)', 'रानससा'],
      animalsHi: highPal
        ? ['गौर (प्रमुख पौष्टिक चारा)', 'सांभर', 'चीतल (कोमल चारा व शावकों की आड़)', 'नीलगाय', 'बाघ व तेंदुआ (विश्राम व घात आड़)']
        : ['चीतल व सांभर (मानसून के कोमल अंकुर)', 'गौर', 'बाघ, तेंदुआ व जंगली बिल्ली (घनी आड़)', 'जंगली खरगोश'],
      birdsEn: ['Indian Peafowl (ground nesting cover)', 'Painted Spurfowl', 'Jungle Bush-Quail', 'Scaly-breasted & Black-headed Munias', 'Plain Prinia', 'Baya Weaver'],
      birdsMr: ['मोर (जमिनीवर घरटी व निवारा)', 'रानकोंबडा / तितर', 'लावा पक्षी (Bush-Quail)', 'मुनिया पक्षी (बिया खाणारे)', 'वटवट्या (Prinia)', 'सुगरण'],
      birdsHi: ['मोर (जमीन पर घोंसले व आड़)', 'चित्रित स्परफाउल', 'बटेर (बुश-क्वेल)', 'मुनिया पक्षी (बीज भक्षक)', 'प्रिनिया', 'बया पक्षी'],
      reptilesEn: ['Russell\'s Viper (camouflaged meadow ambush predator)', 'Indian Rat Snake', 'Bengal Monitor Lizard', 'Oriental Garden Lizard', 'Common Grass Skink'],
      reptilesMr: ['घोणस (Russell\'s Viper — वाळलेल्या गवतात छद्मावरण)', 'धामण साप (उंदीर नियंत्रण)', 'घोरपड', 'सरडा', 'सापसुरळी / स्किंक'],
      reptilesHi: ['रसेल वाइपर (सूखी घास में छलावरण)', 'धामन साँप (चूहा भक्षक)', 'बंगाल मॉनिटर', 'गिरगिट', 'स्किंक / बामनी'],
      insectsEn: ['Common Evening Brown & Bushbrown Butterflies (larval host)', 'Rice & Grass Skippers', 'Praying Mantis', 'Grasshoppers & Crickets', 'Orb-weaver Spiders'],
      insectsMr: ['इव्हनिंग ब्राऊन व बुशब्राऊन फुलपाखरे (अळी यजमान)', 'स्किपर फुलपाखरे', 'प्रार्थना कीटक (Praying Mantis)', 'नाकतोडे व रातकिडे'],
      insectsHi: ['इवनिंग ब्राउन व बुशब्राउन तितलियाँ (लार्वा मेजबान)', 'स्किपर तितलियाँ', 'प्रेइंग मैंटिस', 'टिड्डे व झींगुर'],
      howUsefulEn: 'Tall Pench grassland clumps feed Gaur and Sambar, hide newborn Chital fawns and ground-nesting peafowl/quails, offer crucial daytime ambush cover for tigers and leopards, and sustain grass-dwelling skinks, rat snakes, Russell\'s vipers, and Satyrine butterflies.',
      howUsefulMr: 'उंच गवताचे झुबके गवा व सांबराला चारा देतात, चितळाच्या पाडसांना व मोर-लावाला सुरक्षित निवारा पुरवतात, वाघ-बिबट्यांना दिवसा आडोसा देतात तसेच सापसुरळी, धामण, घोणस व फुलपाखरांची अन्नसाखळी टिकवतात.',
      howUsefulHi: 'ऊँची घास के झुरमुट गौर व सांभर को चारा देते हैं, चीतल के बच्चों व मोर-बटेर को सुरक्षित आड़ देते हैं, बाघ-तेंदुए को विश्राम आश्रय और स्किंक, धामन व तितलियों का आवास बनाते हैं।',
      dependencyRoles: [ROLE_LABELS.forage, ROLE_LABELS.cover, ROLE_LABELS.herp_habitat, ROLE_LABELS.host_plant]
    };
  }

  // Short-to-Medium Meadow Forage / Pioneer Grasses
  const isHighForage = sp.palatability === 'High';
  const isLowOrHardy = sp.palatability === 'Low' || sp.palatability === 'Non-palatable';

  return {
    animalsEn: isHighForage
      ? ['Chital (Spotted Deer — prime grazing grass!)', 'Sambar', 'Indian Gaur', 'Nilgai', 'Four-horned Antelope (Chousingha)', 'Indian Hare']
      : isLowOrHardy
      ? ['Chital & Sambar (light grazing on tender monsoon shoots only)', 'Indian Hare (meadow cover)', 'Indian Fox & Jungle Cat (hunt meadow rodents)']
      : ['Chital (Spotted Deer)', 'Sambar', 'Nilgai', 'Blackbuck & Chousingha', 'Indian Hare'],
    animalsMr: isHighForage
      ? ['चितळ (सर्वोत्तम आवडते चारा गवत!)', 'सांबर', 'गवा', 'नीलगाय', 'चौसिंगा', 'रानससा']
      : isLowOrHardy
      ? ['चितळ व सांबर (केवळ पावसाळ्यात कोवळे असताना)', 'रानससा', 'खोकड व रानमांजर (गवतातील उंदीर शिकार)']
      : ['चितळ', 'सांबर', 'नीलगाय', 'चौसिंगा', 'रानससा'],
    animalsHi: isHighForage
      ? ['चीतल (सर्वोत्तम प्रिय चारा घास!)', 'सांभर', 'गौर', 'नीलगाय', 'चौसिंगा', 'जंगली खरगोश']
      : isLowOrHardy
      ? ['चीतल व सांभर (केवल मानसून के कोमल अंकुर)', 'जंगली खरगोश', 'लोमड़ी व जंगली बिल्ली (चूहा शिकार)']
      : ['चीतल', 'सांभर', 'नीलगाय', 'चौसिंगा', 'जंगली खरगोश'],
    birdsEn: ['Scaly-breasted Munia & Red Avadavat (seed feeders)', 'Jungle Bush-Quail', 'Grey Francolin', 'Indian Peafowl', 'Zitting Cisticola', 'Paddyfield Pipit'],
    birdsMr: ['ठिपकेदार व लाल मुनिया (बिया खातात)', 'लावा पक्षी (Bush-Quail)', 'तितर (Grey Francolin)', 'मोर', 'टिकटिकी / सिस्टिकोला', 'चिमणचावा / पिपिट'],
    birdsHi: ['चित्तीदार व लाल मुनिया (बीज भक्षक)', 'बटेर (बुश-क्वेल)', 'तीतर', 'मोर', 'सिस्टिकोला', 'पिपिट पक्षी'],
    reptilesEn: isLowOrHardy
      ? ['Fan-throated Lizard (Sitana ponticeriana — open dry grass)', 'Saw-scaled Viper (rocky dry tufts)', 'Common Grass Skink', 'Blanford\'s Rock Agama']
      : ['Fan-throated Lizard (Sitana ponticeriana)', 'Common Grass Skink (Eutropis carinata)', 'Indian Garden Lizard', 'Russell\'s Viper & Indian Rat Snake', 'Common Indian Toad (monsoon)'],
    reptilesMr: isLowOrHardy
      ? ['पंख-गळ्याचा सरडा (Fan-throated Lizard)', 'फुरसे साप (खडकाळ कोरड्या गवतात)', 'सापसुरळी / स्किंक', 'खडकाळ सरडा (Rock Agama)']
      : ['पंख-गळ्याचा सरडा (Fan-throated Lizard)', 'सापसुरळी / गवत स्किंक', 'सरडा', 'घोणस व धामण साप', 'सामान्य बेडूक (पावसाळा)'],
    reptilesHi: isLowOrHardy
      ? ['फैन-थ्रोटेड छिपकली (खुली सूखी घास)', 'सॉ-स्केल्ड वाइपर (पथरीले घास)', 'स्किंक / बामनी', 'रॉक अगामा']
      : ['फैन-थ्रोटेड छिपकली', 'ग्रास स्किंक / बामनी', 'बगीचा गिरगिट', 'रसेल वाइपर व धामन साँप', 'सामान्य टोड'],
    insectsEn: ['Common Evening Brown & Bushbrown Butterflies (larval host)', 'Grass Skippers', 'Short-horned Grasshoppers', 'Praying Mantis', 'Seed-harvesting Ants'],
    insectsMr: ['बुशब्राऊन व इव्हनिंग ब्राऊन फुलपाखरे (अळी यजमान)', 'स्किपर फुलपाखरे', 'नाकतोडे (Grasshoppers)', 'प्रार्थना कीटक (Mantis)', 'बिया गोळा करणाऱ्या मुंग्या'],
    insectsHi: ['बुशब्राउन व इवनिंग ब्राउन तितलियाँ (लार्वा मेजबान)', 'स्किपर तितलियाँ', 'टिड्डे', 'प्रेइंग मैंटिस', 'बीज संग्राहक चींटियाँ'],
    howUsefulEn: isHighForage
      ? 'Core energy base of the Pench predator-prey food web: tender nutrient-rich blades sustain Chital, Sambar, Gaur, and hares; mature grains feed munias, quails, and peafowl; grass tussocks harbor fan-throated lizards, skinks, snakes, and butterfly larvae.'
      : isLowOrHardy
      ? 'Stabilizes thin rocky slopes where climax grasses cannot grow, supplying early monsoon shoots for deer, grass seeds for quails and francolins, and warm basking/foraging microhabitats for fan-throated lizards, skinks, and rock agamas.'
      : 'Provides balanced seasonal grazing for deer and hares, ripened seeds for munias, quails, and francolins, and ground-level cover for skinks, fan-throated lizards, praying mantises, and meadow snakes.',
    howUsefulMr: isHighForage
      ? 'पेंचच्या संपूर्ण वन्यजीव अन्नसाखळीचा कणा! पौष्टिक पाती चितळ, सांबर, गवा व सशाला ऊर्जा देतात; पिकलेल्या बिया मुनिया, लावा व मोर खातात; तर गवताच्या झुबक्यात सरडे, सापसुरळी, धामण-घोणस व फुलपाखरांच्या अळ्या राहतात.'
      : isLowOrHardy
      ? 'खडकाळ व उथळ जमिनीची धूप थांबवते; पावसाळ्यात कोवळे असताना हरणे खातात, बियांवर तितर-लावा अवलंबून असतात आणि सरडे, सापसुरळी व खडकाळ सरड्यांना उबदार अधिवास मिळतो.'
      : 'हरण व सशांसाठी हंगामी चारा, मुनिया-लावा-तितरांसाठी बियाणे आणि सापसुरळी, सरडे, नाकतोडे व मेदानी सापांसाठी नैसर्गिक जमिनीवरचा निवारा पुरवते.',
    howUsefulHi: isHighForage
      ? 'पेंच की वन्यजीव खाद्य श्रृंखला की रीढ़: पौष्टिक पत्तियाँ चीतल, सांभर, गौर व खरगोशों को ऊर्जा देती हैं; बीज मुनिया, बटेर व मोर खाते हैं; और झुरमुट स्किंक, छिपकलियों, साँपों व तितलियों के लार्वा को आश्रय देते हैं।'
      : 'पथरीली ढलानों पर मिट्टी बचाती है, मानसून में कोमल चारा, बटेर-तीतर को बीज और छिपकलियों-स्किंक को सूक्ष्म आवास देती है।',
    dependencyRoles: isHighForage
      ? [ROLE_LABELS.forage, ROLE_LABELS.seed_fruit, ROLE_LABELS.herp_habitat, ROLE_LABELS.host_plant]
      : [ROLE_LABELS.seed_fruit, ROLE_LABELS.cover, ROLE_LABELS.herp_habitat]
  };
}

export function getLocalizedWildlifeLists(profile: SpeciesWildlifeProfile, lang: Language) {
  return {
    animals: lang === 'en' ? profile.animalsEn : lang === 'hi' ? profile.animalsHi : profile.animalsMr,
    birds: lang === 'en' ? profile.birdsEn : lang === 'hi' ? profile.birdsHi : profile.birdsMr,
    reptiles: lang === 'en' ? profile.reptilesEn : lang === 'hi' ? profile.reptilesHi : profile.reptilesMr,
    insects: lang === 'en' ? profile.insectsEn : lang === 'hi' ? profile.insectsHi : profile.insectsMr,
    howUseful: lang === 'en' ? profile.howUsefulEn : lang === 'hi' ? profile.howUsefulHi : profile.howUsefulMr,
    roles: profile.dependencyRoles.map((r) => ({
      key: r.key,
      label: lang === 'en' ? r.labelEn : lang === 'hi' ? r.labelHi : r.labelMr
    })),
    isCautionNote: Boolean(profile.isCautionNote)
  };
}
