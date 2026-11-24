/**
 * Offline Botanical Glossary for Maharashtra Grassland Botany
 * Contains 65+ terms with English, Marathi, Category, and bilingual definitions.
 */

import { BotanicalTerm } from '../types';

export const botanicalGlossary: BotanicalTerm[] = [
  {
    id: 'ligule',
    termEn: 'Ligule',
    termMr: 'लॅग्युल (पात्याच्या बेचक्यातील पडदा किंवा लव)',
    category: 'Leaf',
    definitionEn: 'A membranous outgrowth or fringe of hairs on the upper surface of a grass leaf at the junction of the sheath and blade.',
    definitionMr: 'गवताच्या पात्याचा तळ आणि शीथ यांच्या सांध्यावर आतील बाजूस असणारा पातळ कागदी पापुद्रा किंवा केसाळ लव.',
    exampleSpecies: 'Dichanthium annulatum, Cynodon dactylon'
  },
  {
    id: 'auricle',
    termEn: 'Auricle',
    termMr: 'ऑरिकल (पानाच्या बुडाशी खोडाला पकडणारे कान)',
    category: 'Leaf',
    definitionEn: 'Small ear-like or claw-like lobes at the base of the leaf blade clasping the stem.',
    definitionMr: 'पानाच्या पात्याच्या तळाशी खोडाभोवती पकड घेणारे लहान नखीसारखे किंवा कानासारखे अंकुर.',
    exampleSpecies: 'Hordeum vulgare, Themeda triandra'
  },
  {
    id: 'collar',
    termEn: 'Collar',
    termMr: 'कॉलर (पाते व खोड जोडणारा बाहेरचा पट्टा)',
    category: 'Leaf',
    definitionEn: 'The outer area at the junction of the leaf blade and sheath, usually differing in color and texture from the blade.',
    definitionMr: 'पात्याच्या बाहेरील बाजूचा फिकट पिवळसर किंवा पांढरा पट्टा जेथे पाते शीथला जोडलेले असते.',
    exampleSpecies: 'Cenchrus ciliaris'
  },
  {
    id: 'culm',
    termEn: 'Culm',
    termMr: 'कल्म (गवताचे मुख्य खोड / काडी)',
    category: 'Stem',
    definitionEn: 'The stem of a grass, usually jointed, round, and hollow in the internodes except at the solid nodes.',
    definitionMr: 'गवताचे मुख्य दांडारूपी खोड किंवा काडी; सहसा पेरांच्या मध्ये पोकळ आणि पेरावर भरीव असते.',
    exampleSpecies: 'Bambusa bambos, Heteropogon contortus'
  },
  {
    id: 'node',
    termEn: 'Node',
    termMr: 'पेर / गाठ (खोडाचा भरीव सांधा)',
    category: 'Stem',
    definitionEn: 'A solid joint or swelling on a stem from which leaves, branches, or adventitious roots arise.',
    definitionMr: 'खोडावरील भरीव गाठ किंवा सांधा जिथून पाने, फांद्या किंवा आगंतुक मुळे फुटतात.',
    exampleSpecies: 'Dichanthium caricosum (bearded nodes)'
  },
  {
    id: 'internode',
    termEn: 'Internode',
    termMr: 'कांडे (दोन गाठींमधील पोकळ दांडी)',
    category: 'Stem',
    definitionEn: 'The segment of a stem between two consecutive nodes.',
    definitionMr: 'गवताच्या खोडावरील दोन लगतच्या पेरांमधील पोकळ किंवा भरलेला लांबट भाग.',
    exampleSpecies: 'Phragmites karka'
  },
  {
    id: 'sheath',
    termEn: 'Leaf Sheath',
    termMr: 'शीथ (खोडाला गुंडाळलेला पानाचा तळभाग)',
    category: 'Leaf',
    definitionEn: 'The lower tubular portion of a grass leaf that wraps closely around the stem above a node.',
    definitionMr: 'पानाचा खालचा नळीसारखा भाग जो खोडाभोवती सुरक्षित आवरण तयार करतो.',
    exampleSpecies: 'Sorghum halepense'
  },
  {
    id: 'blade',
    termEn: 'Leaf Blade (Lamina)',
    termMr: 'पानाचे पाते (लांब हिरवे पान)',
    category: 'Leaf',
    definitionEn: 'The upper flattened and photosynthetic part of a grass leaf.',
    definitionMr: 'पानाचा वरचा पसरट, हिरवा भाग ज्याद्वारे प्रकाशसंश्लेषण होते.',
    exampleSpecies: 'Panicum maximum'
  },
  {
    id: 'inflorescence',
    termEn: 'Inflorescence',
    termMr: 'फुलोरा / तुरा (सर्व फुलांचा गुच्छ)',
    category: 'Inflorescence',
    definitionEn: 'The complete flowering structure of a plant, consisting of an arrangement of spikelets on an axis.',
    definitionMr: 'गवताच्या सर्व फुलांचा आणि छोट्या लोंब्यांचा (स्पाइकलेट्सचा) एकत्रित तुरा किंवा कणीस.',
    exampleSpecies: 'Chrysopogon fulvus'
  },
  {
    id: 'spikelet',
    termEn: 'Spikelet',
    termMr: 'स्पाइकलेट (फुलाची छोटी लोंबी)',
    category: 'Inflorescence',
    definitionEn: 'The basic floral unit in grasses, comprising glumes and one or more florets on a miniature axis.',
    definitionMr: 'गवताच्या फुलोऱ्याचे मूळ घटक फूल, ज्यामध्ये टरफले आणि एक किंवा अनेक लहान फुले असतात.',
    exampleSpecies: 'Aristida adscensionis'
  },
  {
    id: 'floret',
    termEn: 'Floret',
    termMr: 'फ्लोरेट (कणसातील बारीक फूल)',
    category: 'Inflorescence',
    definitionEn: 'An individual small flower within a grass spikelet, consisting of a lemma, palea, stamens, and pistil.',
    definitionMr: 'छोट्या लोंबीमधील (स्पाइकलेटमधील) वैयक्तिक लहान फूल, ज्यात बाहेरील/आतील टरफल आणि प्रजनन अवयव असतात.',
    exampleSpecies: 'Eragrostis unioloides'
  },
  {
    id: 'glume',
    termEn: 'Glume',
    termMr: 'ग्ल्यूम (बियाण्याचे बाहेरील टरफल)',
    category: 'Inflorescence',
    definitionEn: 'One of the pair of sterile, empty chaffy bracts at the base of a grass spikelet.',
    definitionMr: 'फुलाच्या अगदी तळाशी असणारी दोन रिकामी संरक्षणात्मक पाने किंवा बाहेरील टरफले.',
    exampleSpecies: 'Bothriochloa pertusa'
  },
  {
    id: 'lemma',
    termEn: 'Lemma',
    termMr: 'लेम्मा (बियाण्याचे मुख्य आतील आवरण)',
    category: 'Inflorescence',
    definitionEn: 'The lower and larger of the two bracts enclosing an individual grass flower, often bearing an awn.',
    definitionMr: 'फुलाला व दाण्याला झाकणारे मोठे आवरण, ज्याच्या टोकावर बऱ्याचदा कुसळ (टोकदार काटा) असते.',
    exampleSpecies: 'Heteropogon contortus'
  },
  {
    id: 'palea',
    termEn: 'Palea',
    termMr: 'पेलिया (आतील नाजूक पापुद्रा)',
    category: 'Inflorescence',
    definitionEn: 'The upper, inner, smaller membranous bract enclosing the grass flower opposite the lemma.',
    definitionMr: 'लेमाच्या समोरील बाजूस दाण्याला आतून झाकणारे लहान पातळ पारदर्शक पापुद्रा-आवरण.',
    exampleSpecies: 'Sehima nervosum'
  },
  {
    id: 'awn',
    termEn: 'Awn (Arista)',
    termMr: 'कुसळ / शूक (बियावरील टोकदार काटा)',
    category: 'Inflorescence',
    definitionEn: 'A slender, bristle-like or needle-like projection arising from a glume or lemma, often twisted and hygroscopic.',
    definitionMr: 'टरफलावरून निघणारा लांब, टोकदार, पीळ असलेला सुईसारखा काटा जो बियांचा प्रसार करण्यास मदत करतो.',
    exampleSpecies: 'Heteropogon contortus (कुसळी)'
  },
  {
    id: 'geniculate',
    termEn: 'Geniculate',
    termMr: 'गुडघ्यासारखे वाकलेले (जेनिक्युलेट)',
    category: 'Stem',
    definitionEn: 'Bent abruptly like a knee joint; commonly used for bent stems or bent awns.',
    definitionMr: 'खोडावर किंवा कुसळावर गुडघ्यासारखा अचानक आलेला कोनीय बाक.',
    exampleSpecies: 'Aristida funiculata'
  },
  {
    id: 'rachis',
    termEn: 'Rachis',
    termMr: 'रॅकिस (फुलोऱ्याची मुख्य मधली काडी)',
    category: 'Inflorescence',
    definitionEn: 'The main central axis or stem of an inflorescence supporting the spikelets.',
    definitionMr: 'फुलोऱ्याचा मधला मुख्य देठ किंवा दांडा ज्यावर छोट्या लोंब्या रचलेल्या असतात.',
    exampleSpecies: 'Setaria verticillata'
  },
  {
    id: 'rachilla',
    termEn: 'Rachilla',
    termMr: 'रॅकिला (छोट्या लोंबीचा आतील अक्ष)',
    category: 'Inflorescence',
    definitionEn: 'The miniature central axis of a spikelet above the glumes bearing the florets.',
    definitionMr: 'स्पाइकलेटच्या आतील लहान अक्ष ज्यावर एकामागोमाग एक फुले जोडलेली असतात.',
    exampleSpecies: 'Eragrostis tenella'
  },
  {
    id: 'panicle',
    termEn: 'Panicle',
    termMr: 'पॅनिकल (फांद्यांचा पसरलेला मोकळा तुरा)',
    category: 'Inflorescence',
    definitionEn: 'A branched inflorescence with spikelets on pedicels attached to secondary or tertiary branches.',
    definitionMr: 'अनेक उपफांद्या असलेला मोकळा, डोलणारा झाडासारखा फुलोरा.',
    exampleSpecies: 'Panicum maximum, Arundinella'
  },
  {
    id: 'raceme',
    termEn: 'Raceme',
    termMr: 'रेसिम (साखळीसारखा तुरा / सोंडेसारखी लोंबी)',
    category: 'Inflorescence',
    definitionEn: 'An unbranched inflorescence in which individual spikelets are borne on distinct short stalks (pedicels).',
    definitionMr: 'न फाटलेल्या मुख्य दांड्यावर लहान देठांवर साखळीप्रमाणे एकामागोमाग लागलेल्या फुलांच्या लोंब्या.',
    exampleSpecies: 'Brachiaria ramosa'
  },
  {
    id: 'spike',
    termEn: 'Spike',
    termMr: 'स्पाइक (बिनदेठाची सरळ लोंबी / कणीस)',
    category: 'Inflorescence',
    definitionEn: 'An unbranched, elongated inflorescence where spikelets are attached directly without stalks.',
    definitionMr: 'देठ नसलेले दाणे थेट मुख्य दांड्याला चिकटलेली सरळ लोंबी.',
    exampleSpecies: 'Dinebra retroflexa'
  },
  {
    id: 'digitate',
    termEn: 'Digitate',
    termMr: 'दिजितेत (हाताच्या बोटांसारख्या पसरलेल्या लोंब्या)',
    category: 'Inflorescence',
    definitionEn: 'Having two or more branches radiating outward from a single point like the fingers of a hand.',
    definitionMr: 'हाताच्या बोटांसारख्या एकाच टोकावरून चहूबाजूंना पसरणाऱ्या लोंब्या.',
    exampleSpecies: 'Cynodon dactylon (हरळी), Chloris barbata'
  },
  {
    id: 'spathe',
    termEn: 'Spathe / Spatheole',
    termMr: 'स्पॅथ (तुरा झाकणारे संरक्षक पान)',
    category: 'Inflorescence',
    definitionEn: 'A modified leaf or large bract enclosing or sheathing an inflorescence or flower cluster.',
    definitionMr: 'फुलोऱ्याच्या किंवा फुलांच्या गुच्छाच्या तळाशी असणारे रंगीत किंवा संरक्षणात्मक आवरण पान.',
    exampleSpecies: 'Themeda triandra, Iseilema laxum'
  },
  {
    id: 'annual',
    termEn: 'Annual Grass',
    termMr: 'एकवार्षिक गवत (एका पावसाळ्यापुरते)',
    category: 'Habit',
    definitionEn: 'A grass completing its entire life cycle from seed germination to seed production within a single season or year.',
    definitionMr: 'एकाच पावसाळ्यात किंवा एका वर्षात उगवून, बी धरून सुकणारे अल्पायुषी गवत.',
    exampleSpecies: 'Apluda mutica, Eragrostis minor'
  },
  {
    id: 'perennial',
    termEn: 'Perennial Grass',
    termMr: 'बहुवार्षिक गवत (अनेक वर्षे टिकणारे)',
    category: 'Habit',
    definitionEn: 'A grass that lives for three or more years, regenerating annually from persistent roots, crowns, or rhizomes.',
    definitionMr: 'अनेक वर्षे टिकणारे गवत; दरवर्षी मुळांमधून किंवा जमिनीखालील गाठींमधून पुन्हा हिरवेगार फुटणारे.',
    exampleSpecies: 'Sehima nervosum, Dichanthium annulatum'
  },
  {
    id: 'tussock',
    termEn: 'Tussock / Bunchgrass',
    termMr: 'झुबकेदार गवत (दाट ठोंब)',
    category: 'Habit',
    definitionEn: 'A grass that grows in discrete compact tufts or clumps rather than forming a continuous turf.',
    definitionMr: 'जमिनीवर सलग पसरण्याऐवजी दाट स्वतंत्र झुबके किंवा बुंधे तयार करून वाढणारे गवत.',
    exampleSpecies: 'Chrysopogon fulvus, Themeda quadrivalvis'
  },
  {
    id: 'stolon',
    termEn: 'Stolon (Runner)',
    termMr: 'स्टोलॉन (जमिनीवरून आडवी पसरणारी फांदी)',
    category: 'Stem',
    definitionEn: 'An above-ground horizontal creeping stem that roots and produces new plantlets at the nodes.',
    definitionMr: 'जमिनीच्या पृष्ठभागावरून आडवे धावणारे खोड, ज्याच्या प्रत्येक पेरावर नवी मुळे व रोपे फुटतात.',
    exampleSpecies: 'Cynodon dactylon (हरळी)'
  },
  {
    id: 'rhizome',
    termEn: 'Rhizome',
    termMr: 'रायझोम (जमिनीखालील आडवे कंदयुक्त खोड)',
    category: 'Stem',
    definitionEn: 'A subterranean horizontal stem producing roots below and leafy shoots above, aiding drought survival.',
    definitionMr: 'जमिनीखाली आडवे वाढणारे अन्नसाठायुक्त खोड, जे उन्हाळ्यात सुप्तावस्थेत राहून पावसाळ्यात अंकुरते.',
    exampleSpecies: 'Phragmites karka, Sorghum halepense'
  },
  {
    id: 'sessile',
    termEn: 'Sessile',
    termMr: 'बिनदेठाचे (सेसिल)',
    category: 'Inflorescence',
    definitionEn: 'Attached directly by the base without an intervening stalk or pedicel.',
    definitionMr: 'कोणताही देठ न धरता थेट खोडाला किंवा अक्षाला चिकटलेले फूल वा स्पाइकलेट.',
    exampleSpecies: 'Dichanthium (sessile spikelet is fertile)'
  },
  {
    id: 'pedicel',
    termEn: 'Pedicel',
    termMr: 'पेडीसेल (फुलाचा देठ)',
    category: 'Inflorescence',
    definitionEn: 'The small individual stalk supporting a single spikelet in an inflorescence.',
    definitionMr: 'एका स्पाइकलेटला मुख्य अक्षाशी जोडणारा स्वतंत्र बारीक देठ.',
    exampleSpecies: 'Bothriochloa'
  },
  {
    id: 'scabrid',
    termEn: 'Scabrid',
    termMr: 'खरखरीत / सॅब्रिड (काचेसारखे दातेरी)',
    category: 'Leaf',
    definitionEn: 'Rough to the touch due to minute rigid points or microscopic silicified teeth along margins or veins.',
    definitionMr: 'सूक्ष्म सिलिकाच्या दातांमुळे किंवा तीक्ष्ण कडांमुळे हाताला सँडपेपरसारखा किंवा कापेसारखा लागणारा स्पर्श.',
    exampleSpecies: 'Saccharum spontaneum, Heteropogon'
  },
  {
    id: 'glabrous',
    termEn: 'Glabrous',
    termMr: 'गुळगुळीत / केसरहित (ग्लॅब्रस)',
    category: 'General',
    definitionEn: 'Smooth and completely devoid of hairs, bristles, or scales.',
    definitionMr: 'केसरहित, पूर्णपणे गुळगुळीत आणि स्वच्छ पृष्ठभाग.',
    exampleSpecies: 'Echinochloa colona'
  },
  {
    id: 'pubescent',
    termEn: 'Pubescent',
    termMr: 'केसाळ / लव असलेला (प्युबिसेंट)',
    category: 'General',
    definitionEn: 'Covered with short, fine, soft hairs.',
    definitionMr: 'बारीक, मऊ आणि नाजूक केसांच्या लवेने आच्छादलेला पृष्ठभाग.',
    exampleSpecies: 'Cenchrus ciliaris'
  },
  {
    id: 'ciliate',
    termEn: 'Ciliate',
    termMr: 'सिलिएट (केसांची कडा)',
    category: 'Leaf',
    definitionEn: 'Fringed with fine eyelash-like hairs along margins.',
    definitionMr: 'पापणीसारख्या बारीक केसांची रांग कडेवर असणे.',
    exampleSpecies: 'Alloteropsis cimicina'
  },
  {
    id: 'caryopsis',
    termEn: 'Caryopsis (Grain)',
    termMr: 'गवताचा छोटा दाणा / बी (कॅरिओप्सिस)',
    category: 'General',
    definitionEn: 'A dry, single-seeded indehiscent fruit typical of grasses, in which the seed coat is fused with the fruit wall.',
    definitionMr: 'गवताचे एक दाण्याचे कोरडे बी; ज्यामध्ये बियाची साल आणि वरचे आवरण एकत्र घट्ट चिकटलेले असते.',
    exampleSpecies: 'Poaceae family characteristic'
  },
  {
    id: 'awned',
    termEn: 'Awned',
    termMr: 'कुसळयुक्त (ऑन्ड)',
    category: 'Inflorescence',
    definitionEn: 'Bearing one or more stiff terminal or dorsal awns.',
    definitionMr: 'टोकावर किंवा पाठीवर टोकदार काटा किंवा कूस असणारे.',
    exampleSpecies: 'Heteropogon, Aristida'
  },
  {
    id: 'muticous',
    termEn: 'Muticous / Awnless',
    termMr: 'बिनकुसळी (म्युटिकस)',
    category: 'Inflorescence',
    definitionEn: 'Blunt, lacking awns or sharp points at the tip.',
    definitionMr: 'कोणतेही टोकदार कुसळ नसलेले, बोथट टोकाचे.',
    exampleSpecies: 'Paspalum scrobiculatum'
  },
  {
    id: 'palatability',
    termEn: 'Palatability',
    termMr: 'खाद्य गुणवत्ता / चवदारपणा (पॅलेटेबिलिटी)',
    category: 'General',
    definitionEn: 'The degree of relish or acceptance with which grass is consumed by grazing wild and domestic animals.',
    definitionMr: 'वन्यजीव आणि जनावरे आवडीने खाण्याचे प्रमाण; पचनास हलके आणि चवदार असणे.',
    exampleSpecies: 'Dichanthium (High), Aristida (Low/Non-palatable)'
  },
  {
    id: 'nutritive_value',
    termEn: 'Nutritive Value (Crude Protein)',
    termMr: 'पोषण मूल्य (ताकद देणारे प्रोटीन व ऊर्जा)',
    category: 'General',
    definitionEn: 'The percentage of crude protein, dry matter, and digestible energy contained in forage.',
    definitionMr: 'गवतातील शरीराला ताकद व वाढ देणारे घटक (प्रोटीन), नैसर्गिक क्षार आणि पचायला सोपी ऊर्जा यांचे प्रमाण.',
    exampleSpecies: 'Cenchrus ciliaris (10-14% CP young)'
  },
  {
    id: 'soil_binder',
    termEn: 'Soil Binder',
    termMr: 'माती घट्ट धरून ठेवणारे गवत (धूप थांबवणारे)',
    category: 'General',
    definitionEn: 'A grass with dense fibrous roots or creeping stolons that hold soil particles together, stopping erosion.',
    definitionMr: 'पावसात माती वाहून जाणे थांबवणारे; दाट धाग्यांसारख्या मुळांनी आणि पसरणाऱ्या फांद्यांनी माती घट्ट पकडून ठेवणारे गवत.',
    exampleSpecies: 'Cynodon dactylon, Chrysopogon zizanioides (वाळा)'
  },
  {
    id: 'involucre',
    termEn: 'Involucre of Bristles',
    termMr: 'काटेरी कडे (बियाभोवतीचे काटे)',
    category: 'Inflorescence',
    definitionEn: 'A whorl or cluster of bristles or spines surrounding the spikelet base, forming a bur.',
    definitionMr: 'फुलाच्या छोट्या लोंबीच्या तळाशी असणारे काट्यांचे किंवा ताठ केसांचे संरक्षक कडे.',
    exampleSpecies: 'Cenchrus ciliaris, Setaria pumila'
  },
  {
    id: 'floccose',
    termEn: 'Floccose / Woolly',
    termMr: 'लोकरीसारखे मऊ केस (फ्लोकोज)',
    category: 'General',
    definitionEn: 'Covered with tufts of soft wool-like tangled hairs.',
    definitionMr: 'मेंढीच्या लोकरीसारख्या मऊ पांढऱ्या केसांचा दाट थर.',
    exampleSpecies: 'Saccharum spontaneum'
  },
  {
    id: 'hygroscopic',
    termEn: 'Hygroscopic Movement',
    termMr: 'ओलाव्याने फिरणारे कुसळ (हायग्रोस्कोपिक)',
    category: 'General',
    definitionEn: 'The physical bending or twisting of awns in response to humidity changes, actively drilling seed into soil.',
    definitionMr: 'हवेतील ओलाव्यानुसार कुसळ आपोआप पीळ घेऊन बी जमिनीत खोल पेरणारी नैसर्गिक क्रिया.',
    exampleSpecies: 'Heteropogon contortus'
  },
  {
    id: 'flaccid',
    termEn: 'Flaccid',
    termMr: 'लवचिक / लोबणारे (फ्लॅसिड)',
    category: 'Leaf',
    definitionEn: 'Limp, drooping, not stiff or rigid.',
    definitionMr: 'मऊ, ताठ नसलेले आणि खाली वाकणारे पाते.',
    exampleSpecies: 'Panicum maximum'
  },
  {
    id: 'coriaceous',
    termEn: 'Coriaceous',
    termMr: 'कातड्यासारखे जाड (कोरिएशस)',
    category: 'Leaf',
    definitionEn: 'Leathery in texture, tough and thick.',
    definitionMr: 'कातड्यासारखा जाड, टनक आणि बळकट पोत असलेले.',
    exampleSpecies: 'Bambusa bambos'
  },
  {
    id: 'plumose',
    termEn: 'Plumose',
    termMr: 'पिसासारखे लव असलेले (प्ल्युमोज)',
    category: 'Inflorescence',
    definitionEn: 'Feathery; bearing fine hairs on both sides of a central shaft like a bird feather.',
    definitionMr: 'पक्षाच्या पिसासारख्या दोन्ही बाजूंना बारीक केसांची सुंदर रचना असलेले.',
    exampleSpecies: 'Bothriochloa, Saccharum'
  },
  {
    id: 'apiculate',
    termEn: 'Apiculate',
    termMr: 'बारीक टोक असलेले (अपिक्युलेट)',
    category: 'Leaf',
    definitionEn: 'Ending abruptly in a short, sharp point.',
    definitionMr: 'अचानक लहान टोकदार सुईमध्ये संपणारे पाते किंवा टरफल.',
    exampleSpecies: 'Eragrostis'
  },
  {
    id: 'imbricate',
    termEn: 'Imbricate',
    termMr: 'कौलारू रचनेसारखे झाकलेले (इम्ब्रिकेट)',
    category: 'Inflorescence',
    definitionEn: 'Overlapping closely like roof tiles or fish scales.',
    definitionMr: 'छतावरील कौलांप्रमाणे किंवा माशाच्या खवल्यांप्रमाणे एकावर एक घट्ट रचलेले.',
    exampleSpecies: 'Dactyloctenium aegyptium'
  },
  {
    id: 'fascicle',
    termEn: 'Fascicle',
    termMr: 'फासिकल (लहान जुडगा)',
    category: 'Inflorescence',
    definitionEn: 'A tight condensed bundle or cluster of flowers, leaves, or spikelets arising from nearly the same point.',
    definitionMr: 'एकाच बिंदूवरून निघणाऱ्या स्पाइकलेट्सचा किंवा पानांचा दाट गुच्छ.',
    exampleSpecies: 'Microstegium fasciculatum'
  },
  {
    id: 'caespitose',
    termEn: 'Caespitose',
    termMr: 'सेस्पिटोज (झुडुपासारखा वाढणारा जुडगा)',
    category: 'Habit',
    definitionEn: 'Growing in dense tufts, cushions, or clumps without running stolons.',
    definitionMr: 'जमिनीवरून न पळता एकाच ठिकाणी दाट कुशन किंवा गड्डा तयार करून वाढणारे.',
    exampleSpecies: 'Tripogon bromoides'
  },
  {
    id: 'decumbent',
    termEn: 'Decumbent',
    termMr: 'जमिनीवर पहुडलेले पण टोक वर (डिकम्बंट)',
    category: 'Stem',
    definitionEn: 'Reclining on the ground at base but with ascending tips.',
    definitionMr: 'तळाशी जमिनीवर आडवे पसरलेले पण टोकाकडे वर ताठ वाढणारे खोड.',
    exampleSpecies: 'Brachiaria ramosa'
  },
  {
    id: 'prostrate',
    termEn: 'Prostrate',
    termMr: 'जमिनीला खेटून वाढणारे (प्रोस्ट्रेट)',
    category: 'Habit',
    definitionEn: 'Trailing or lying flat on the surface of the ground.',
    definitionMr: 'जमिनीला पूर्णपणे चिकटून सपाट वाढणारे.',
    exampleSpecies: 'Urochloa panicoides'
  },
  {
    id: 'membranous',
    termEn: 'Membranous',
    termMr: 'कागदासारखे पातळ पापुद्रा (मेम्ब्रेनस)',
    category: 'General',
    definitionEn: 'Thin, pliable, translucent like membrane or parchment.',
    definitionMr: 'पारदर्शक, लवचिक आणि पातळ कागदासारखा पापुद्रा.',
    exampleSpecies: 'Ligule of Digitaria'
  },
  {
    id: 'herbarium_specimen',
    termEn: 'Herbarium Specimen',
    termMr: 'हर्बेरियम नमुना (सुकवलेली नोंद)',
    category: 'General',
    definitionEn: 'A dried, pressed plant mounted on an archival sheet with label data for scientific verification.',
    definitionMr: 'शास्त्रीय अभ्यासासाठी कागदावर सुकवून व दाबून ठेवलेला वनस्पतीचा अधिकृत नमुना.',
    exampleSpecies: 'Forestry voucher specimen'
  },
  {
    id: 'andropogoneae',
    termEn: 'Tribe Andropogoneae',
    termMr: 'अँड्रोपोगोनी गट (मारवेल-कुसळी गट)',
    category: 'General',
    definitionEn: 'A major grass tribe characterized by spikelets arranged in pairs (one sessile fertile, one pedicelled sterile).',
    definitionMr: 'गवताचा एक मुख्य गट ज्यामध्ये फुलांच्या छोट्या लोंब्या जोडीने असतात (एक थेट लागलेली व दुसरी बारीक देठावर).',
    exampleSpecies: 'Dichanthium, Heteropogon, Themeda, Sehima'
  },
  {
    id: 'paniceae',
    termEn: 'Tribe Paniceae',
    termMr: 'पॅनिसी गट (बाजरी-गिनी गवत गट)',
    category: 'General',
    definitionEn: 'A grass tribe with two-flowered spikelets falling entire at maturity, the lower floret male or barren, upper bisexual.',
    definitionMr: 'दोन फुले असणाऱ्या लोंब्या ज्या बिया पिकल्यावर संपूर्णपणे खाली गळून पडतात.',
    exampleSpecies: 'Panicum, Pennisetum, Setaria, Cenchrus'
  },
  {
    id: 'eragrostideae',
    termEn: 'Tribe Eragrostideae',
    termMr: 'इरॅग्रॉस्टिडी गट (भुईगवत गट)',
    category: 'General',
    definitionEn: 'A grass tribe with laterally compressed spikelets bearing multiple florets breaking up from above downwards.',
    definitionMr: 'चपटी लोंबी ज्यामध्ये अनेक छोटी फुले असतात आणि दाणे वरून खाली सुटे होऊन गळतात.',
    exampleSpecies: 'Eragrostis, Eleusine, Dactyloctenium'
  },
  {
    id: 'siliceous',
    termEn: 'Siliceous Phytoliths',
    termMr: 'पात्यातील कठीण काचेसारखे कण (सिलिका)',
    category: 'General',
    definitionEn: 'Microscopic silica bodies deposited in grass epidermis cells giving rigidity and herbivore deterrence.',
    definitionMr: 'गवताच्या पानांमध्ये असलेले अतिशय बारीक काचेसारखे कठीण कण जे पात्याला धारदार व कडक बनवतात.',
    exampleSpecies: 'Imperata cylindrica'
  },
  {
    id: 'canopy_cover',
    termEn: 'Canopy Cover (%)',
    termMr: 'कॅनॉपी आच्छादन प्रमाण (%)',
    category: 'General',
    definitionEn: 'The percentage of ground area covered by the vertical projection of grass foliage in a sample quadrat.',
    definitionMr: 'नमुना चौकोनात जमिनीचा किती टक्के भाग गवताच्या पात्यांनी व्यापला आहे त्याचे प्रमाण.',
    exampleSpecies: 'Forest survey metric'
  },
  {
    id: 'climax_grass',
    termEn: 'Climax Grassland Species',
    termMr: 'क्लायमॅक्स गवताळ प्रजाती (अंतिम टप्पा)',
    category: 'General',
    definitionEn: 'High-succession perennial species that dominate undisturbed, healthy natural grasslands.',
    definitionMr: 'अखंडित व निरोगी गवताळ प्रदेशात टिकून राहणाऱ्या अत्यंत दर्जेदार बहुवर्षायू प्रजाती.',
    exampleSpecies: 'Sehima nervosum, Chrysopogon fulvus'
  },
  {
    id: 'pioneer_grass',
    termEn: 'Pioneer Grass Species',
    termMr: 'पायोनियर गवत (पहिला उगवणारा)',
    category: 'General',
    definitionEn: 'Hardy annual or opportunistic grasses that colonize newly disturbed or degraded gravelly soils first.',
    definitionMr: 'नापीक, खडकाळ किंवा चराईमुळे खराब झालेल्या जमिनीवर प्रथम उगवणारे तग धरणारे गवत.',
    exampleSpecies: 'Aristida adscensionis, Melanocenchris'
  },
  {
    id: 'drought_hardy',
    termEn: 'Drought Hardy',
    termMr: 'दुष्काळ प्रतिकारक (झिरोफायटिक)',
    category: 'General',
    definitionEn: 'Adapted to survive extended dry periods through deep roots, C4 metabolism, or rolling leaf blades.',
    definitionMr: 'कमी पाण्यात, कडक उन्हाळ्यात टिकून राहण्याची नैसर्गिक क्षमता असणारे गवत.',
    exampleSpecies: 'Cenchrus ciliaris, Cynodon dactylon'
  },
  {
    id: 'fodder_reserve',
    termEn: 'Fodder Reserve (कूरण)',
    termMr: 'कुरण / चारण राखीव क्षेत्र',
    category: 'General',
    definitionEn: 'Designated forest grassland preserved for seasonal grass cutting and rotational wildlife/livestock grazing.',
    definitionMr: 'वन विभागाचे राखीव गवताळ क्षेत्र जे वन्यजीव व पशुधनासाठी चारा कापणीसाठी संरक्षित केले जाते.',
    exampleSpecies: 'Vidarbha and Marathwada kurans'
  },
  {
    id: 'legume_pod',
    termEn: 'Legume / Pod (शिंबी)',
    termMr: 'शिंबी / शेंग (द्विदल फळ)',
    category: 'Legume',
    definitionEn: 'A dry dehiscent fruit developing from a simple carpel and usually dehiscing along two sutures; typical of Fabaceae family.',
    definitionMr: 'द्विदल वनस्पतींचे कोरडे फळ जे दोन शिरांमधून फुटते किंवा सांध्यांनी वेगळे होते (उदा. शेंग).',
    exampleSpecies: 'Stylosanthes hamata, Clitoria ternatea'
  },
  {
    id: 'papilionaceous_flower',
    termEn: 'Papilionaceous Flower',
    termMr: 'फुलपाखरूसदृश फूल (पतंगरूप पुष्प)',
    category: 'Legume',
    definitionEn: 'Butterfly-shaped zygomorphic flower characteristic of Faboideae, having standard (vexillum), two wings (alae), and two fused keels (carina).',
    definitionMr: 'फुलपाखरासारखे दिसणारे वैशिष्ट्यपूर्ण फूल, ज्यामध्ये एक ध्वज (वरची पाकळी), दोन बाजूचे पंख आणि खालील नौकाकार द्रोण असतो.',
    exampleSpecies: 'Clitoria ternatea, Alysicarpus monilifer'
  },
  {
    id: 'standard_petal',
    termEn: 'Standard Petal (Vexillum)',
    termMr: 'ध्वज पाकळी (व्हेक्सिलम)',
    category: 'Legume',
    definitionEn: 'The large, erect upper petal of a papilionaceous flower, often vividly colored to attract pollinators like bees.',
    definitionMr: 'शिंबीवर्गीय फुलातील सर्वात वरची मोठी पसरट पाकळी, जी परागकणांसाठी कीटकांना आकर्षित करते.',
    exampleSpecies: 'Clitoria ternatea, Rhynchosia minima'
  },
  {
    id: 'keel_petals',
    termEn: 'Keel Petals (Carina)',
    termMr: 'द्रोण / नौका पाकळ्या (कारिना)',
    category: 'Legume',
    definitionEn: 'The two lowest, often united petals in a papilionaceous flower that enclose and protect the stamens and pistil.',
    definitionMr: 'शिंबीवर्गीय फुलातील खालील दोन जुळलेल्या होडीसारख्या पाकळ्या ज्यामध्ये पुंकेसर आणि स्त्रीकेसर सुरक्षित राहतात.',
    exampleSpecies: 'Crotalaria medicaginea, Desmodium triflorum'
  },
  {
    id: 'root_nodule',
    termEn: 'Root Nodule (मूळ गाठ)',
    termMr: 'मुळावरील गाठ (नैसर्गिक खत तयार करणारी)',
    category: 'Legume',
    definitionEn: 'Specialized swollen growths on legume roots colonized by symbiotic Rhizobium bacteria that fix atmospheric nitrogen gas (N2) into plant-available ammonium.',
    definitionMr: 'द्विदल वनस्पतींच्या मुळांवर असणाऱ्या छोट्या गाठी, ज्यामध्ये असलेले चांगले जिवाणू हवेतील नत्र (नैसर्गिक खत) जमिनीत साठवतात.',
    exampleSpecies: 'Stylosanthes, Alysicarpus, Desmodium'
  },
  {
    id: 'rhizobium_symbiosis',
    termEn: 'Rhizobium Symbiosis',
    termMr: 'मुळातील जिवाणू व रोपाची मैत्री (रायझोबियम)',
    category: 'Legume',
    definitionEn: 'A mutualistic relationship between nitrogen-fixing bacteria and legume root hair tissues, adding 50-120 kg N/ha annually to forest soils.',
    definitionMr: 'चांगले जिवाणू आणि झाड यांच्यातील एकमेकांना मदत करणारी मैत्री, ज्यामुळे जमिनीत विनामूल्य नैसर्गिक युरिया/नत्र खत तयार होते.',
    exampleSpecies: 'All wild forest legumes'
  },
  {
    id: 'lomentum',
    termEn: 'Lomentum (खंडीभवन शेंग)',
    termMr: 'सांधेयुक्त शेंग (तुकड्यांत तुटणारी शेंग)',
    category: 'Legume',
    definitionEn: 'A specialized legume pod constricted between seeds that breaks transversely at maturity into one-seeded segments.',
    definitionMr: 'बियांच्या मध्ये अरुंद खाचा असलेली शेंग जी पिकल्यावर प्रत्येक बी-सह छोट्या तुकड्यांत वेगळी होते.',
    exampleSpecies: 'Alysicarpus vaginalis, Desmodium gangeticum'
  },
  {
    id: 'pulvinus',
    termEn: 'Pulvinus (पर्णवृंत गाठ)',
    termMr: 'पानाच्या देठाचा फुगीर सांधा',
    category: 'Legume',
    definitionEn: 'A joint-like thickening at the base of a leaf petiole or petiolule that facilitates nyctinastic (sleep) leaf movements through turgor changes.',
    definitionMr: 'पानाच्या देठाच्या तळाशी असणारा फुगीर सांधा, ज्यामुळे संध्याकाळी पाने मिटतात व सकाळी पुन्हा उघडतात.',
    exampleSpecies: 'Desmodium gangeticum, Mucuna pruriens'
  },
  {
    id: 'stipule',
    termEn: 'Stipule (उपपर्ण)',
    termMr: 'पानाच्या तळाची छोटी जोडी पाने',
    category: 'Leaf',
    definitionEn: 'Small leaf-like appendages borne in pairs at the base of the petiole in many dicots and legumes, protecting young buds.',
    definitionMr: 'पानाच्या देठाच्या तळाशी असणारी छोटी जोड-पाने जी कोवळ्या कळ्यांचे संरक्षण करतात.',
    exampleSpecies: 'Stylosanthes scabra, Zornia gibbosa'
  },
  {
    id: 'crude_protein',
    termEn: 'Crude Protein (CP %)',
    termMr: 'ताकद देणाऱ्या प्रोटीनचे प्रमाण (%)',
    category: 'Restoration',
    definitionEn: 'A measure of nitrogen content multiplied by 6.25 indicating the nutritional value of forage for wild ungulates and livestock.',
    definitionMr: 'चाऱ्यामध्ये जनावरांचे वजन व ताकद वाढवणाऱ्या प्रोटीनचे प्रमाण (साध्या गवतात ६-११% तर द्विदल वनस्पतींमध्ये १४-२२% असते).',
    exampleSpecies: 'Stylosanthes hamata (16% CP), Dichanthium (9% CP)'
  },
  {
    id: 'grass_legume_ratio',
    termEn: '70:30 Grass-to-Legume Ratio',
    termMr: '७०:३० गवत व द्विदल प्रमाण',
    category: 'Restoration',
    definitionEn: 'Maharashtra Forest Department scientific standard for meadow restoration: 70% perennial grasses for bulk carbohydrate energy and 30% legumes for protein enrichment.',
    definitionMr: 'कुरण विकासाचे प्रमाण: ७०% बारमाही गवत (पोट भरण्यासाठी व रोजची ताकद देण्यासाठी) आणि ३०% द्विदल वनस्पती (शरीर वाढवणारे प्रोटीन व मातीत नैसर्गिक खत देण्यासाठी).',
    exampleSpecies: 'Marvel + Stylo mix in Pench Tiger Reserve'
  },
  {
    id: 'cpt_trench',
    termEn: 'Cattle Proof Trench (CPT)',
    termMr: 'खंदक / चर (CPT)',
    category: 'Restoration',
    definitionEn: 'A boundary trench (typically 1.5m top width, 1.0m bottom width, 1.0m depth) excavated along grassland borders to prevent illegal cattle grazing and protect wildlife meadows.',
    definitionMr: 'कुरणाच्या सीमेवर वन्य प्राण्यांच्या गवताळ अधिवासाला पाळीव जनावरांच्या चराईपासून वाचवण्यासाठी खणलेला संरक्षक खंदक.',
    exampleSpecies: 'Perimeter protection of forest kurans'
  },
  {
    id: 'cct_contour',
    termEn: 'Continuous Contour Trench (CCT)',
    termMr: 'सलग समपातळी चर (CCT)',
    category: 'Restoration',
    definitionEn: 'Excavated horizontal trenches along hill contours to intercept runoff, conserve topsoil, and provide subsoil moisture for seeded fodder species.',
    definitionMr: 'डोंगर उतारावर पावसाचे पाणी अडवून जिरवण्यासाठी आणि गवताच्या मुळांना ओलावा देण्यासाठी खणलेले सलग चर.',
    exampleSpecies: 'Ridge to valley watershed restoration'
  },
  {
    id: 'stubble_height',
    termEn: 'Stubble Height (खुंट उंची)',
    termMr: 'खुंट उंची (१० ते १५ सेंमी कापणी नियम)',
    category: 'Restoration',
    definitionEn: 'The mandatory height (10-15 cm above ground) left unharvested during grass cutting to preserve basal crown buds for robust monsoon regeneration.',
    definitionMr: 'चारा कापणी करताना जमिनीपासून १०-१५ सेंमी उंचीवर कापणी करण्याचा नियम, ज्यामुळे पुढील हंगामात गवत जोमाने फुटते.',
    exampleSpecies: 'All perennial pasture grasses'
  },
  {
    id: 'live_fence',
    termEn: 'Bio-Fencing / Live Hedge',
    termMr: 'जैविक कुंपण (बायो-फेन्सिंग)',
    category: 'Restoration',
    definitionEn: 'A dense boundary barrier of thorn and non-palatable species (Agave, Euphorbia, Shikakai) planted on trench berms to prevent biotic interference.',
    definitionMr: 'खंदकाच्या मातीवर घायपात, निवडुंग, करवंद यांसारख्या काटेरी वनस्पतींची केलेली सजीव हिरवी भिंत.',
    exampleSpecies: 'Agave americana, Euphorbia nivulia'
  },
  {
    id: 'carrying_capacity',
    termEn: 'Carrying Capacity (कुरण क्षमता)',
    termMr: 'कुरण भारवहन क्षमता (कॅरींग कॅपॅसिटी)',
    category: 'Restoration',
    definitionEn: 'The maximum density of herbivores that a grassland ecosystem can sustainably support without vegetative degradation or soil erosion.',
    definitionMr: 'एका हेक्टर कुरणात गवताळ पर्यावरणाचा ऱ्हास न होता निरोगीपणे जगू शकणाऱ्या वन्य प्राण्यांची किंवा जनावरांची कमाल संख्या.',
    exampleSpecies: 'Adult Cattle Unit (ACU) per hectare'
  }
];
