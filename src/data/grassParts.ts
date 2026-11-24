/**
 * Anatomical Parts of Grass Reference Data
 * Priority diagnostic features: Ligule, Auricle, Collar
 */

import { GrassPartInfo } from '../types';

export const grassParts: GrassPartInfo[] = [
  {
    id: 'ligule',
    nameEn: 'Ligule',
    nameMr: 'लॅग्युल (पात्याच्या बेचक्यातील पडदा किंवा लव)',
    nameHi: 'लिग्यूल (पत्ती के जोड़ की झिल्ली या रोम)',
    isDiagnosticPriority: true,
    category: 'Vegetative',
    svgType: 'ligule',
    diagnosticDescriptionEn: 'The small flap of tissue or row of hairs on the inner side of the leaf junction where the blade joins the sheath. One of the single most reliable vegetative diagnostic features when grass is not in flower.',
    diagnosticDescriptionMr: 'पात्याचा तळ जेथे पानाचे आवरण (शीथ) खोडाला मिळते, तेथील आतल्या बाजूची पातळ पडदा किंवा केसाळ पट्टी. फुले येण्यापूर्वी गवत ओळखण्यासाठी सर्वात खात्रीशीर खूण.',
    fieldExaminationTipEn: 'Gently pull the leaf blade back from the stem. Use a 10x hand lens. Note whether it is membranous (papery), a fringe of ciliate hairs, or completely absent.',
    fieldExaminationTipMr: 'पानाचे पाते खोडापासून हळूच मागे ओढा. १०x लेन्सने तपासा: पातळ कागदासारखा पापुद्रा आहे, केसाळ लव आहे, की पूर्णपणे अनुपस्थित आहे ते पहा.',
    variations: [
      {
        labelEn: 'Membranous',
        labelMr: 'कागदी पापुद्रा',
        descEn: 'Translucent paper-like collar flap (e.g., Cynodon, Paspalum)',
        descMr: 'पारदर्शक कागदासारखी पापुद्रा रचना'
      },
      {
        labelEn: 'Ciliate Fringe / Hairs',
        labelMr: 'केसांची लव / ब्रश',
        descEn: 'Row of fine stiff or soft hairs (e.g., Dichanthium, Cenchrus)',
        descMr: 'लहान बारीक केसांची रांग'
      },
      {
        labelEn: 'Absent',
        labelMr: 'अनुपस्थित',
        descEn: 'No tissue or hair present at the junction (e.g., Echinochloa colona)',
        descMr: 'सांध्यावर कोणताही पडदा किंवा केस नसतो'
      }
    ]
  },
  {
    id: 'auricle',
    nameEn: 'Auricle',
    nameMr: 'ऑरिकल (पानाच्या बुडाशी खोडाला पकडणारे कान)',
    nameHi: 'ऑरिकल (पत्ती के आधार पर तने को पकड़ने वाले कान)',
    isDiagnosticPriority: true,
    category: 'Vegetative',
    svgType: 'auricle',
    diagnosticDescriptionEn: 'Small claw-like or ear-like projections at the base of the leaf blade clasping around the stem. Highly diagnostic for species confirmation.',
    diagnosticDescriptionMr: 'पात्याच्या तळाशी खोडाभोवती पकड घेणारे लहान कानासारखे किंवा नखीसारखे अंकुर. प्रजातींच्या वर्गीकरणात अत्यंत महत्त्वाचे.',
    fieldExaminationTipEn: 'Examine both sides of the leaf collar under magnification. Check if auricles are clasping, blunt, or fringed with bristles.',
    fieldExaminationTipMr: 'खोडाच्या दोन्ही बाजूला बारकाईने पहा. कान खोडाला पकडून ठेवतात का, बोथट आहेत की टोकदार आहेत ते नोंदवा.',
    variations: [
      {
        labelEn: 'Claw-like Clasping',
        labelMr: 'नखीसारखे विळखा घालणारे',
        descEn: 'Long slender lobes wrapping around the culm',
        descMr: 'खोडाला गोल पकडणारे लांब टोक'
      },
      {
        labelEn: 'Blunt / Rounded',
        labelMr: 'गोलाकार बोथट',
        descEn: 'Small rounded shoulders at blade base',
        descMr: 'पानाच्या खांद्यासारखा लहान फुगवटा'
      },
      {
        labelEn: 'Absent',
        labelMr: 'अनुपस्थित',
        descEn: 'Blade slopes directly into the sheath without appendages',
        descMr: 'कोणतेही टोकदार कान नसतात'
      }
    ]
  },
  {
    id: 'collar',
    nameEn: 'Collar',
    nameMr: 'कॉलर (पाते व खोड जोडणारा बाहेरचा पट्टा)',
    nameHi: 'कॉलर (पत्ती व तने को जोड़ने वाली बाहरी पट्टी)',
    isDiagnosticPriority: true,
    category: 'Vegetative',
    svgType: 'collar',
    diagnosticDescriptionEn: 'The outer band at the junction of the leaf blade and sheath, usually lighter in color (pale green, yellowish, or purplish).',
    diagnosticDescriptionMr: 'पात्याच्या बाहेरच्या बाजूचा पांढरट किंवा फिकट पिवळसर पट्टा जेथे पाते संपून शीथ सुरू होते.',
    fieldExaminationTipEn: 'Turn the leaf over and inspect the back of the junction. Look for hairs (pubescent) or smooth waxy surface, and whether it is continuous or split.',
    fieldExaminationTipMr: 'पानाच्या पाठीमागील बाजू तपासा. कॉलरवर लांब केस आहेत का, मेणासारखा गुळगुळीत आहे का, आणि रंग बदल कसा आहे ते पहा.',
    variations: [
      {
        labelEn: 'Broad & Pubescent',
        labelMr: 'रुंद व केसाळ',
        descEn: 'Broad band covered with distinct long hairs',
        descMr: 'रुंद पट्टा ज्यावर स्पष्ट लव किंवा केस असतात'
      },
      {
        labelEn: 'Narrow & Glabrous',
        labelMr: 'अरुंद व गुळगुळीत',
        descEn: 'Hairless smooth narrow band',
        descMr: 'केसरहित स्वच्छ अरुंद पट्टा'
      },
      {
        labelEn: 'Divided by Midvein',
        labelMr: 'मध्यशिरेने दुभंगलेला',
        descEn: 'Separated into two distinct triangular patches',
        descMr: 'मध्यशिरेमुळे दोन वेगवेगळ्या भागात विभागलेला'
      }
    ]
  },
  {
    id: 'leaf_blade',
    nameEn: 'Leaf Blade (Lamina)',
    nameMr: 'पानाचे पाते (ब्लेड)',
    nameHi: 'पत्ती का फलक',
    isDiagnosticPriority: false,
    category: 'Vegetative',
    svgType: 'leaf_blade',
    diagnosticDescriptionEn: 'The expanded, usually flattened upper portion of the leaf. Diagnostic features include width, tip shape, margins (scabrid/sandpapery), and hairiness.',
    diagnosticDescriptionMr: 'पानाचा वरचा पसरट भाग. पात्याची रुंदी, कडा (करवतीसारख्या खडबडीत किंवा मऊ), शिरांची रचना आणि पानाचा स्पर्श.',
    fieldExaminationTipEn: 'Run your finger gently from tip to base along the margin to feel cutting scabrid teeth. Note whether flat, folded, or rolled in drought.',
    fieldExaminationTipMr: 'पात्याच्या कडेवरून टोकाकडून मागे बोट फिरवा. करवतीसारखा खरखरीत स्पर्श जाणवतो का ते तपासा.',
    variations: [
      {
        labelEn: 'Flat & Linear',
        labelMr: 'सपाट व लांबट',
        descEn: 'Broadly flat grass blade',
        descMr: 'सामान्य रुंद सपाट गवत पाते'
      },
      {
        labelEn: 'Convolute / Rolled',
        labelMr: 'गुंडाळलेले / नळीसारखे',
        descEn: 'Involute margins rolled inwards to conserve water',
        descMr: 'पाण्याचे बाष्पीभवन रोखण्यासाठी आत दुमडलेले'
      }
    ]
  },
  {
    id: 'leaf_sheath',
    nameEn: 'Leaf Sheath',
    nameMr: 'पानाचे आवरण (शीथ)',
    nameHi: 'पर्ण आच्छद (शीथ)',
    isDiagnosticPriority: false,
    category: 'Vegetative',
    svgType: 'leaf_sheath',
    diagnosticDescriptionEn: 'The tubular basal part of the leaf that surrounds and protects the stem (culm). Can be split with overlapping margins or fused into a solid tube.',
    diagnosticDescriptionMr: 'पानाचा खालचा भाग जो नळीसारखा खोडाभोवती (Culm) घट्ट गुंडाळलेला असतो आणि नाजूक वाढबिंदूचे रक्षण करतो.',
    fieldExaminationTipEn: 'Check if the margins of the sheath overlap freely like a coat, or are sealed like a sweater cylinder.',
    fieldExaminationTipMr: 'शीथ खोडाभोवती सुटे एकमेकांवर आलेले आहे की पूर्ण शिवल्यासारखे बंद आहे ते पहा.',
    variations: [
      {
        labelEn: 'Open / Overlapping',
        labelMr: 'खुले / आच्छादित',
        descEn: 'Margins free and overlapping around the culm',
        descMr: 'कडा मोकळ्या आणि खोडावर एकावर एक आलेल्या'
      },
      {
        labelEn: 'Closed / Tubular',
        labelMr: 'बंद / नळीसारखे',
        descEn: 'Fused into an unbroken tube for most of length',
        descMr: 'अखंड नळीसारखे जोडलेले'
      }
    ]
  },
  {
    id: 'inflorescence',
    nameEn: 'Inflorescence',
    nameMr: 'फुलोरा (इन्फ्लोरेसन्स)',
    nameHi: 'पुष्पक्रम (इन्फ्लोरेसेंस)',
    isDiagnosticPriority: false,
    category: 'Inflorescence',
    svgType: 'inflorescence',
    diagnosticDescriptionEn: 'The flowering head comprising all spikelets arranged on branches. Types: panicle (open branched), raceme (spikelets on short stalks), spike (stalkless), or digitate (finger-like cluster).',
    diagnosticDescriptionMr: 'गवताचा संपूर्ण फुलोरा. यामध्ये अनेक लहान तुऱ्या किंवा कणसे असतात. उदा. बोटांसारखी रचना (हरळी), पिसासारखी (कास), किंवा फांद्या फुटलेला (मारवेल).',
    fieldExaminationTipEn: 'Observe the overall branch architecture. Count primary branches at the lowest node.',
    fieldExaminationTipMr: 'फुलोऱ्याचा मुख्य आकार पहा: मोकळा, दाट लोंबीसारखा किंवा बोटांसारखा पसरलेला आहे ते पहा.',
    variations: [
      {
        labelEn: 'Digitate Spikes',
        labelMr: 'बोटासारख्या फांद्या (दिजितेत)',
        descEn: 'Radiating from one central point (Cynodon, Chloris)',
        descMr: 'एकाच बिंदूवरून बोटांसारख्या निघणाऱ्या लोंब्या'
      },
      {
        labelEn: 'Open Panicle',
        labelMr: 'पॅनिकल (फांद्यांचा पसरलेला तुरा)',
        descEn: 'Loose spreading branches (Panicum, Eragrostis)',
        descMr: 'झाडाच्या फांद्यांसारखा मोकळा पसरलेला तुरा'
      },
      {
        labelEn: 'Single Terminal Spike',
        labelMr: 'स्पाइक (एकुलती सरळ लोंबी)',
        descEn: 'Single unbranched compact head (Heteropogon, Cenchrus)',
        descMr: 'एकच सरळ दाट लोंबी'
      }
    ]
  },
  {
    id: 'spikelet',
    nameEn: 'Spikelet',
    nameMr: 'स्पाइकलेट (फुलाची छोटी लोंबी / कणीस)',
    nameHi: 'स्पाइकलेट (फूल की छोटी बाली)',
    isDiagnosticPriority: false,
    category: 'Floral',
    svgType: 'spikelet',
    diagnosticDescriptionEn: 'The fundamental reproductive unit of the grass family. Consists of a central axis (rachilla), two outer bracts (glumes), and one or more florets.',
    diagnosticDescriptionMr: 'गवताच्या फुलोऱ्याचे मूळ घटक फूल. यात तळाशी दोन टरफले (ग्लूम्स) आणि वर एक किंवा अधिक लहान फुले (फ्लोरेट्स) असतात.',
    fieldExaminationTipEn: 'Dissect under lens. Note if spikelets are paired (one sessile, one pedicelled as in Andropogoneae tribes like Marvel and Spear grass).',
    fieldExaminationTipMr: 'लेन्सखाली पहा: फुलाच्या छोट्या लोंब्या (स्पाइकलेट्स) जोडीने आहेत का (एक देठ नसलेली व एक देठ असलेली - उदा. मारवेल व कुसळी).',
    variations: [
      {
        labelEn: 'Paired (Sessile + Pedicelled)',
        labelMr: 'जोडगोळी (देठ असलेले + बिनदेठाचे)',
        descEn: 'Typical of tribe Andropogoneae (Marvel, Kusal)',
        descMr: 'मारवेल व कुसळी कुळातील खास वैशिष्ट्य'
      },
      {
        labelEn: 'Solitary Floreted',
        labelMr: 'एक फुलाची छोटी लोंबी',
        descEn: 'Single fertile floret per spikelet (Aristida, Sporobolus)',
        descMr: 'प्रत्येक स्पाइकलेटमध्ये एकच फूल'
      }
    ]
  },
  {
    id: 'glume',
    nameEn: 'Glumes (Lower & Upper)',
    nameMr: 'ग्ल्यूम (बियाण्याचे बाहेरील खालचे व वरचे टरफल)',
    nameHi: 'ग्लूम्ज़ (बाह्य तुष)',
    isDiagnosticPriority: false,
    category: 'Floral',
    svgType: 'glume',
    diagnosticDescriptionEn: 'The pair of empty bracts at the very base of each spikelet enclosing the flowers before opening. Lower glume (I) and Upper glume (II).',
    diagnosticDescriptionMr: 'स्पाइकलेटच्या तळाशी असणारी दोन रिकामी टरफले जी आतील फुलांचे आणि बियांचे रक्षण करतात.',
    fieldExaminationTipEn: 'Check for pits, ridges, or bristles on the lower glume (e.g., pit on glume of Bothriochloa pertusa).',
    fieldExaminationTipMr: 'खालच्या ग्लूमवर खळगा (Pit) किंवा दात आहेत का ते पहा (उदा. पळवाण गवतावर खळगा असतो).',
    variations: [
      {
        labelEn: 'Pitted Glume',
        labelMr: 'खळगे असलेले ग्लूम',
        descEn: 'Distinct circular pit in Bothriochloa pertusa',
        descMr: 'ग्लूमच्या पाठीवर बारीक छिद्र किंवा खळगा'
      },
      {
        labelEn: 'Awned Glume',
        labelMr: 'कुसळ असलेले टरफल',
        descEn: 'Glume tip extending into a sharp needle',
        descMr: 'टरफलाचे टोक लांब सुईसारखे झालेले'
      }
    ]
  },
  {
    id: 'lemma_palea',
    nameEn: 'Lemma & Palea',
    nameMr: 'लेमा आणि पेलिया (आतील आवरण)',
    nameHi: 'लेमा एवं पेलिया',
    isDiagnosticPriority: false,
    category: 'Floral',
    svgType: 'lemma_palea',
    diagnosticDescriptionEn: 'The two bracts that directly enclose the flower organs and developing seed. The Lemma often bears the diagnostic long twisted awn (kusal).',
    diagnosticDescriptionMr: 'गवताच्या स्त्री-पुंकेसर आणि बियाला थेट झाकणारी दोन पाने. लेमाच्या टोकावरूनच लांब पीळ पडलेले कुसळ (Awn) निघते.',
    fieldExaminationTipEn: 'Observe where the awn arises: from the apex (tip), or from the back/sinus (dorsal/geniculate).',
    fieldExaminationTipMr: 'कुसळ कुठून निघते ते पहा: थेट टोकावरून की मधल्या पाठीवरून आणि त्याला पीळ आहे का.',
    variations: [
      {
        labelEn: 'Geniculate Twisted Awn',
        labelMr: 'पीळ असलेले वाकलेले कुसळ',
        descEn: 'Long brown hygroscopic twisted awn (Heteropogon)',
        descMr: 'हवेतील ओलाव्याने पीळ उलगडणारे कुसळ'
      },
      {
        labelEn: 'Awnless / Muticous',
        labelMr: 'बिनकुसळी (Awnless)',
        descEn: 'Smooth bract without needle extensions',
        descMr: 'कोणतेही टोकदार कुसळ नसलेले'
      }
    ]
  },
  {
    id: 'node_internode',
    nameEn: 'Node & Internode',
    nameMr: 'पेर आणि कांडे (Node & Internode)',
    nameHi: 'गांठ एवं पोर (नोड व इंटरनोड)',
    isDiagnosticPriority: false,
    category: 'Vegetative',
    svgType: 'node_internode',
    diagnosticDescriptionEn: 'Nodes are the solid joint rings along the stem where leaves arise. Internodes are the sections between two successive nodes, usually hollow or pithy.',
    diagnosticDescriptionMr: 'पेर (Node) म्हणजे खोडावरील फुगीर सांधा जिथून पाने फुटतात. कांडे (Internode) म्हणजे दोन पेरांमधील पोकळ किंवा भरलेला दांडा.',
    fieldExaminationTipEn: 'Inspect the node ring with a lens. Look for a dense ring of backward-pointing white or golden hairs (bearded nodes e.g., Dichanthium).',
    fieldExaminationTipMr: 'पेरावर पांढऱ्या किंवा पिवळसर केसांची दाट दाढी (Bearded node) आहे का ते पहा. मारवेल गवतात पेरावर दाट केस असतात.',
    variations: [
      {
        labelEn: 'Bearded Nodes',
        labelMr: 'केसाळ / दाढी असलेले पेर',
        descEn: 'Ring of dense glistening hairs at each node',
        descMr: 'पेराभोवती चकचकीत केसांचे वलय'
      },
      {
        labelEn: 'Glabrous / Smooth',
        labelMr: 'गुळगुळीत पेर',
        descEn: 'Completely smooth joint without hairs',
        descMr: 'केसरहित स्वच्छ सांधा'
      }
    ]
  },
  {
    id: 'culm',
    nameEn: 'Culm (Stem)',
    nameMr: 'कल्म (गवताचे मुख्य खोड / काडी)',
    nameHi: 'कल्म (घास का मुख्य तना / डंठल)',
    isDiagnosticPriority: false,
    category: 'Vegetative',
    svgType: 'culm',
    diagnosticDescriptionEn: 'The aerial stem of the grass. Usually cylindrical, jointed, and hollow in internodes (except sorghum/maize which have solid pith).',
    diagnosticDescriptionMr: 'गवताचे मुख्य खोड किंवा काडी (कल्म). सहसा गोलाकार, पेरांमध्ये सांधलेले आणि आतून पोकळ किंवा पांढऱ्या स्पंजसारख्या मऊ गाभ्याने भरलेले असते.',
    fieldExaminationTipEn: 'Cut a cross section. Note if culm is solid or hollow, compressed/flattened (as in Eleusine), or creeping stoloniferous rooting at nodes.',
    fieldExaminationTipMr: 'खोडाचा आडवा छेद घेऊन पहा: आतून पोकळ आहे की भरलेले, जमिनीवर सरपटत पसरणारे (Stolon) आहे की सरळ उभे.',
    variations: [
      {
        labelEn: 'Erect & Tussocky',
        labelMr: 'सरळ उभे झुबकेदार',
        descEn: 'Forms dense upright clumps (Themeda, Cymbopogon)',
        descMr: 'दाट उभे जुडगे तयार करणारे'
      },
      {
        labelEn: 'Stoloniferous / Creeping',
        labelMr: 'जमिनीवर पसरणारे (धावते खोड)',
        descEn: 'Runs horizontally along ground rooting at nodes (Cynodon)',
        descMr: 'जमिनीवर आडवे पसरून प्रत्येक पेरावर मुळे फुटणारे'
      }
    ]
  }
];
