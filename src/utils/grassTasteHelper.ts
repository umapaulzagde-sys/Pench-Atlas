/**
 * Grass Species Taste & Chewing Profile Helper (क्षेत्रीय चव चाचणी)
 * Provides authentic botanical & field chewing taste diagnostics for leaves and seeds
 * as practiced by forest guards, herbivores, and grassland botanists.
 */

import { GrassSpecies, Language } from '../types';

export interface GrassTasteProfile {
  leafTaste: {
    mr: string;
    en: string;
  };
  seedTaste: {
    mr: string;
    en: string;
  };
  diagnosticTip: {
    mr: string;
    en: string;
  };
  dominantNote: 'sweet' | 'aromatic' | 'starchy' | 'astringent' | 'succulent' | 'protein_rich';
}

export function getSpeciesTasteProfile(species: GrassSpecies): GrassTasteProfile {
  const id = species.id.toLowerCase();
  const sci = species.scientificName.toLowerCase();

  // 1. मारवेल (Dichanthium annulatum & Dichanthium caricosum)
  if (id.includes('dichanthium') || sci.includes('dichanthium')) {
    return {
      leafTaste: {
        mr: 'कोवळी पाने चघळताना गोडसर, रसाळ व मऊ लागतात; यात नैसर्गिक गोड रस (ऊर्जा देणारे घटक) भरपूर असल्याने जिभेवर गोडवा व ताजेपणा जाणवतो.',
        en: 'Tender leaves taste sweetish, succulent, and tender when chewed; high soluble carbohydrate content gives a refreshing natural sweetness.'
      },
      seedTaste: {
        mr: 'बियाणे चघळताना हलके गोडसर, दाणेदार-पिठाळ (तांदळाच्या दाण्यासारखे) व तुषामुळे किंचित कुरकुरीत लागते; कोणताही कडवटपणा नसतो.',
        en: 'Seeds taste mildly sweet and starchy with a slight pleasant crunch from dry papery glumes; free of bitterness.'
      },
      diagnosticTip: {
        mr: 'हरिण, सांबर व नीलगाय मारवेलचे गवत सर्वात आधी आवडीने खातात कारण चघळताना येणारा गोडसर रसाळपणा प्राण्यांना सर्वाधिक ऊर्जा देतो.',
        en: 'Spotted deer, Sambar, and Nilgai selectively graze Marvel first because the sweet juice provides quick digestible energy.'
      },
      dominantNote: 'sweet'
    };
  }

  // 2. मोठी डोंगरी / लहान डोंगरी (Iseilema laxum / Iseilema anthephoroides)
  if (id.includes('iseilema') || sci.includes('iseilema')) {
    return {
      leafTaste: {
        mr: 'पाने चघळताना रसरशीत, सौम्य गोड व अत्यंत मऊ लागतात; पानांमध्ये पाण्याचे प्रमाण उत्तम असल्याने चघळताना लगेच रस सुटतो.',
        en: 'Leaves taste pleasantly succulent, mild sweet, and soft; high moisture content releases refreshing juice immediately on chewing.'
      },
      seedTaste: {
        mr: 'बियाणे आकाराने लहान असून चघळताना मऊ व पिठाळ-दाणेदार लागते, वरच्या पातळ सालीसह चघळल्यास हलका गवताळ गोडसर स्वाद येतो.',
        en: 'Seeds taste soft and starchy with a pleasant mild herbal-sweet aftertaste when chewed together with glumes.'
      },
      diagnosticTip: {
        mr: 'उन्हाळ्यातही डोंगरी गवताची मुळे व खोडाचा तळ गोडसर राहतो, त्यामुळे जंगली ससे व काळवीट ते जमिनीलगत आवडीने चरतात.',
        en: 'Even in dry season, the base of Iseilema retains sweetness, attracting Blackbuck and hares.'
      },
      dominantNote: 'succulent'
    };
  }

  // 3. रोषा / मोतिया / सिट्रोनेला / लेमनग्रास (Cymbopogon martinii, Cymbopogon citratus)
  if (id.includes('cymbopogon') || sci.includes('cymbopogon')) {
    const isLemon = id.includes('citratus') || sci.includes('citratus');
    return {
      leafTaste: {
        mr: isLemon
          ? 'पाने चघळताच तीव्र लिंबासारखी (Citrusy) ताजी, सुगंधी व किंचित तिखटसर-थंडगार चव लागते; जिभेवर दीर्घकाळ लिंबाचा सुगंध राहतो.'
          : 'पाने चघळताना आले-गुलाबासारखी (Geraniol) तीव्र सुगंधी, तिखटसर व उष्ण चव लागते; सुगंधामुळे लाळ लगेच सुटते.',
        en: isLemon
          ? 'Leaves explode with intense lemon-citrus freshness, slightly pungent and cooling; leaves a long-lasting aromatic finish.'
          : 'Leaves taste pungent, warm, and highly aromatic with distinctive ginger-rose (Geraniol) essential oil notes.'
      },
      seedTaste: {
        mr: 'बियाणे चघळताना सुगंधी, तेलकट व किंचित मसालेदार तिखटसर चव लागते; बियाण्यातील इसेंशियल ऑइलमुळे जिभ किंचित झिणझिणते.',
        en: 'Seeds taste aromatic, slightly oily and warm-spicy; essential oils cause a mild pleasant tingling on the tongue.'
      },
      diagnosticTip: {
        mr: 'शाकाहारी वन्यप्राणी रोषा गवत सामान्यतः खात नाहीत; परंतु वाघ व बिबटे पोटातील केस/हाडे साफ करण्यासाठी हे गवत थोडे चघळतात.',
        en: 'Herbivores avoid eating Rosha; however, Tigers and Leopards occasionally chew small amounts of aromatic blades for digestive purging.'
      },
      dominantNote: 'aromatic'
    };
  }

  // 4. कुसळी (Heteropogon contortus)
  if (id.includes('heteropogon') || sci.includes('heteropogon')) {
    return {
      leafTaste: {
        mr: 'पावसाळ्यातील कोवळी पाने चघळताना किंचित गोडसर व रसाळ लागतात; परंतु फुलोरा आल्यानंतर पाने काचेसारख्या कठीण कणांमुळे खरखरीत, कोरडी व तुरट लागतात.',
        en: 'Tender monsoon shoots taste mildly sweet and juicy; once flowering begins, mature leaves turn rough, fibrous, and astringent with silica.'
      },
      seedTaste: {
        mr: 'बियाणे कडक असून टोकदार काटेरी तळामुळे जिभेला टोचते; चघळल्यास कोरडी तुरट चव येते. कुसळे तोंडात अडकू शकतात.',
        en: 'Seed callus is needle-sharp and prickles the tongue; tastes dry, fibrous, and astringent. Mature awns cause irritation in mouth.'
      },
      diagnosticTip: {
        mr: 'वनरक्षक कुसळी गवत केवळ ऑगस्ट-सप्टेंबरमध्ये कोवळे असतानाच चरण्यासाठी शिफारस करतात; बियाणे आल्यावर कुसळे जनावरांच्या हिरड्यांना इजा करतात.',
        en: 'Forest guards recommend grazing Speargrass strictly before September; mature awns cause painful mechanical lesions in herbivore mouths.'
      },
      dominantNote: 'astringent'
    };
  }

  // 5. कासई / रानमका (Coix lacryma-jobi / Coix aquatica)
  if (id.includes('coix') || sci.includes('coix')) {
    return {
      leafTaste: {
        mr: 'पाने चघळताना मक्याच्या पानांप्रमाणे रसरशीत, जाड व गोडसर लागतात; पाण्याचे प्रमाण भरपूर असल्याने चघळताना तहान भागवल्यासारखे वाटते.',
        en: 'Leaves chew just like young maize blades—succulent, thick, and sweetish; juicy pulp relieves field thirst.'
      },
      seedTaste: {
        mr: 'बियांचे टरफल कठीण असले तरी आतील पांढरा दाणा चघळताना जव किंवा बदामासारखा गोडसर, तेलकट व अत्यंत पौष्टिक लागतो.',
        en: 'White kernel inside the polished hard involucre tastes nutty, sweet, and starchy like pearl barley or almond.'
      },
      diagnosticTip: {
        mr: 'रानडुक्कर, मोर आणि सांबर कासईच्या बियाण्यांचा शोध घेऊन ते फोडून खातात, कारण त्यात भरपूर नैसर्गिक तेल आणि ताकद देणारे दाणेदार सत्व असते.',
        en: 'Wild boar, Peafowl, and Sambar crush and relish Job’s tears for their high-density starch and oil content.'
      },
      dominantNote: 'starchy'
    };
  }

  // 6. दुर्वा (Cynodon dactylon)
  if (id.includes('cynodon') || sci.includes('cynodon') || id.includes('durva')) {
    return {
      leafTaste: {
        mr: 'पाने व धावती खोडे चघळताना अत्यंत थंडगार, रसाळ व सौम्य गोड लागतात; तोंडात सुखद गारवा निर्माण होतो.',
        en: 'Leaves and runners taste remarkably cooling, sweetish, and refreshing; creates a soothing herbal sensation.'
      },
      seedTaste: {
        mr: 'बियाणे अत्यंत सूक्ष्म असून चघळताना मऊ व पिठाळ (पीठासारखे) लागते, कोणतीही दुर्गंधी किंवा तिखटपणा नसतो.',
        en: 'Tiny seeds taste mildly starchy and neutral-sweet; completely harmless and digestible.'
      },
      diagnosticTip: {
        mr: 'हरणांचे पाडस व आजारी प्राणी दुर्वा आवडीने खातात, कारण ती पचनास अत्यंत हलकी व थंडावा देणारी असते.',
        en: 'Fawns and convalescent herbivores selectively graze Bermuda grass for its cooling digestability.'
      },
      dominantNote: 'sweet'
    };
  }

  // 7. अंजन / धामण (Cenchrus ciliaris / Cenchrus setigerus)
  if (id.includes('cenchrus') || sci.includes('cenchrus')) {
    return {
      leafTaste: {
        mr: 'पाने चघळताना मऊ, पौष्टिक व किंचित खारट-गोडसर लागतात; यामध्ये कॅल्शियम व खनिजांचे प्रमाण असल्याने चव घट्ट वाटते.',
        en: 'Leaves taste dense, nutritious, and pleasantly sweetish-salty; mineral-rich sap gives a satisfying savory chew.'
      },
      seedTaste: {
        mr: 'बियाणे चघळताना कडक केसांच्या बुरमुळे तोंडात गुदगुल्या होतात, आतील दाणा पिठाळ-दाणेदार व गोडसर असतो.',
        en: 'Soft-bristled burs feel fuzzy in the mouth; inner seed kernel is rich and starchy sweet.'
      },
      diagnosticTip: {
        mr: 'दुभती जनावरे व वन्य शाकाहारी प्राणी अंजन गवतामुळे धष्टपुष्ट होतात कारण चघळताना मिळणारे नैसर्गिक क्षार हाडांना बळकटी देतात.',
        en: 'Buffel grass minerals give grazing ungulates strong bone density and sustained vigor.'
      },
      dominantNote: 'protein_rich'
    };
  }

  // 8. रानमूग, रानउडीद, रानतूर (Legumes - Vigna radiata, Vigna mungo, Cajanus cajanoides)
  if (
    id.includes('vigna') ||
    id.includes('cajanus') ||
    sci.includes('vigna') ||
    sci.includes('cajanus') ||
    species.family?.toLowerCase().includes('fabaceae')
  ) {
    return {
      leafTaste: {
        mr: 'पाने चघळताना कडधान्याच्या पालासारखी ताकद देणारी (प्रोटीनयुक्त) चव लागते; किंचित कडवट-गोडसर व घट्ट पोत जाणवतो.',
        en: 'Leaves taste rich and proteinaceous like bean greens; pleasant mild nutty bitterness with a dense chew.'
      },
      seedTaste: {
        mr: 'कोवळ्या शेंगा व बियाणे चघळताना गोडसर, चवदार व ताज्या मटार किंवा मुगासारखे लागतात; वाळलेले बी कठीण व डाळीच्या दाण्यासारखे लागते.',
        en: 'Tender pods and seeds taste sweet, savory, and nutritious like green peas; dried seeds are firm and nutty.'
      },
      diagnosticTip: {
        mr: 'द्विदल वनस्पतींमध्ये शरीराला व दुधाला ताकद देणारे घटक (प्रोटीन २०-२४%) भरपूर असल्याने प्राण्यांचे वजन वेगाने वाढते; हरिण व सांबर या वनस्पती शोधून खातात.',
        en: 'High natural crude protein (20-24%) builds herbivore muscle mass, directly sustaining the predator prey-base.'
      },
      dominantNote: 'protein_rich'
    };
  }

  // 9. खस / वाळा (Chrysopogon zizanioides / Vetiveria zizanioides)
  if (id.includes('zizanioides') || sci.includes('zizanioides') || id.includes('vetiver')) {
    return {
      leafTaste: {
        mr: 'पाने खरखरीत व किंचित तुरट लागतात; परंतु मुळे चघळल्यास अप्रतिम थंडगार, चंदन-मातीसारखी सुगंधी व गोडसर चव लागते.',
        en: 'Leaves are coarse and mildly astringent; roots when chewed taste intensely earthy-sweet, cooling, and sandalwood-scented.'
      },
      seedTaste: {
        mr: 'बियाणे सुगंधी, किंचित कडक व तुरट लागते.',
        en: 'Seeds taste mildly aromatic and astringent.'
      },
      diagnosticTip: {
        mr: 'वाळ्याची मुळे चघळल्याने शरीरातील उष्णता कमी होते व तहान शमते; उन्हाळ्यात वनरक्षक मुळांचा तुकडा तोंडात ठेवतात.',
        en: 'Chewing vetiver roots quenches thirst and cools core body temperature during intense summer forest patrols.'
      },
      dominantNote: 'aromatic'
    };
  }

  // Default Fallback according to Palatability
  if (species.palatability === 'High') {
    return {
      leafTaste: {
        mr: 'कोवळी पाने चघळताना रसाळ, मऊ व गोडसर लागतात; पाण्याचे व नैसर्गिक गोडव्याचे प्रमाण उत्तम असल्याने चघळताना सुखद चव येते.',
        en: 'Tender leaves taste succulent, soft, and sweetish; high sugar-to-fiber ratio provides pleasant chewing.'
      },
      seedTaste: {
        mr: 'बियाणे चघळताना गोडसर, पिठाळ-दाणेदार (भाकरी-तांदळासारखे) व पचनास हलके लागते; कोणतेही विषारी किंवा कडू घटक नसतात.',
        en: 'Seeds taste sweetish-starchy and digest easily; completely non-toxic and edible.'
      },
      diagnosticTip: {
        mr: 'अत्यंत चवदार व उत्तम दर्जाचे गवत असल्याने सर्व गवत खाणारे वन्यप्राणी हे गवत आवडीने चरतात.',
        en: 'High palatability climax grass, eagerly grazed by deer, antelope, and cattle.'
      },
      dominantNote: 'sweet'
    };
  }

  return {
    leafTaste: {
      mr: 'पाने चघळताना दोऱ्यासारखी चोथायुक्त, किंचित तुरट व कोरडी लागतात; कोवळ्या अवस्थेत चव बऱ्यापैकी असते, वाढल्यावर चघळण्यास कडक लागते.',
      en: 'Leaves taste fibrous and mildly astringent; acceptable when tender, but tough and dry when mature.'
    },
    seedTaste: {
      mr: 'बियाणे चघळताना वरच्या टरफलामुळे किंचित कडक व तुरट लागते.',
      en: 'Seeds taste slightly hard and dry with fibrous glumes.'
    },
    diagnosticTip: {
      mr: 'मध्यम दर्जाचा चारा; इतर उत्तम गवत उपलब्ध नसताना वन्यप्राणी हे गवत खातात.',
      en: 'Medium fodder utility; grazed primarily during lean seasons.'
    },
    dominantNote: 'astringent'
  };
}
