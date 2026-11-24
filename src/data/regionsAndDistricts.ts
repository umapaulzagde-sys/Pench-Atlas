/**
 * States and Districts of India with focus on Maharashtra Forest Circles & Districts
 */

export interface StateDistrictOption {
  state: string;
  stateMr: string;
  districts: { id: string; nameMr: string; nameEn: string; region: string }[];
}

export const STATES_AND_DISTRICTS: StateDistrictOption[] = [
  {
    state: 'Maharashtra',
    stateMr: 'महाराष्ट्र',
    districts: [
      // Vidarbha (Pench & Central India)
      { id: 'nagpur', nameMr: 'नागपूर (पेंच व्याघ्र प्रकल्प)', nameEn: 'Nagpur (Pench Tiger Reserve)', region: 'विदर्भ' },
      { id: 'chandrapur', nameMr: 'चंद्रपूर (ताडोबा अंधारी)', nameEn: 'Chandrapur (Tadoba Andhari)', region: 'विदर्भ' },
      { id: 'amravati', nameMr: 'अमरावती (मेळघाट व्याघ्र प्रकल्प)', nameEn: 'Amravati (Melghat Tiger Reserve)', region: 'विदर्भ' },
      { id: 'gadchiroli', nameMr: 'गडचिरोली (वडम वनमंडळ)', nameEn: 'Gadchiroli', region: 'विदर्भ' },
      { id: 'gondia', nameMr: 'गोंदिया (नवेगाव-नागझिरा)', nameEn: 'Gondia (Navegaon-Nagzira)', region: 'विदर्भ' },
      { id: 'bhandara', nameMr: 'भंडारा', nameEn: 'Bhandara', region: 'विदर्भ' },
      { id: 'wardha', nameMr: 'वर्धा (बोर व्याघ्र प्रकल्प)', nameEn: 'Wardha (Bor Tiger Reserve)', region: 'विदर्भ' },
      { id: 'yavatmal', nameMr: 'यवतमाळ (टिपेश्वर अभयारण्य)', nameEn: 'Yavatmal (Tipeshwar)', region: 'विदर्भ' },
      { id: 'akola', nameMr: 'अकोला (नरनाळा अभयारण्य)', nameEn: 'Akola', region: 'विदर्भ' },
      { id: 'washim', nameMr: 'वाशीम', nameEn: 'Washim', region: 'विदर्भ' },
      { id: 'buldhana', nameMr: 'बुलढाणा (ज्ञानगंगा / लोणार)', nameEn: 'Buldhana (Dnyanganga / Lonar)', region: 'विदर्भ' },

      // Western Maharashtra (Desh)
      { id: 'pune', nameMr: 'पुणे (जुन्नर / भीमाशंकर)', nameEn: 'Pune (Junnar / Bhimashankar)', region: 'पश्चिम महाराष्ट्र' },
      { id: 'satara', nameMr: 'सातारा (सह्याद्री व्याघ्र प्रकल्प / कोयना)', nameEn: 'Satara (Sahyadri Tiger Reserve / Koyna)', region: 'पश्चिम महाराष्ट्र' },
      { id: 'kolhapur', nameMr: 'कोल्हापूर (राधानगरी अभयारण्य)', nameEn: 'Kolhapur (Radhanagari)', region: 'पश्चिम महाराष्ट्र' },
      { id: 'solapur', nameMr: 'सोलापूर (माळढोक पक्षी अभयारण्य)', nameEn: 'Solapur (GIB Sanctuary)', region: 'पश्चिम महाराष्ट्र' },
      { id: 'sangli', nameMr: 'सांगली (चांदोली राष्ट्रीय उद्यान)', nameEn: 'Sangli (Chandoli)', region: 'पश्चिम महाराष्ट्र' },
      { id: 'ahmednagar', nameMr: 'अहमदनगर (काळवीट अभयारण्य रेहेकुरी)', nameEn: 'Ahmednagar (Rehekuri)', region: 'पश्चिम महाराष्ट्र' },

      // Marathwada
      { id: 'chhatrapati_sambhajinagar', nameMr: 'छत्रपती संभाजीनगर (गौताळा औटमघाट)', nameEn: 'Chhatrapati Sambhajinagar (Gautala)', region: 'मराठवाडा' },
      { id: 'jalna', nameMr: 'जालना', nameEn: 'Jalna', region: 'मराठवाडा' },
      { id: 'beed', nameMr: 'बीड (नायगाव मयूर अभयारण्य)', nameEn: 'Beed (Naigaon Peacock)', region: 'मराठवाडा' },
      { id: 'latur', nameMr: 'लातूर', nameEn: 'Latur', region: 'मराठवाडा' },
      { id: 'dharashiv', nameMr: 'धाराशिव (येडशी रामलिंगघाट)', nameEn: 'Dharashiv (Yedshi Ramling)', region: 'मराठवाडा' },
      { id: 'nanded', nameMr: 'नांदेड (किनवट / माहूर)', nameEn: 'Nanded (Kinwat)', region: 'मराठवाडा' },
      { id: 'parbhani', nameMr: 'परभणी', nameEn: 'Parbhani', region: 'मराठवाडा' },
      { id: 'hingoli', nameMr: 'हिंगोली', nameEn: 'Hingoli', region: 'मराठवाडा' },

      // Khandesh & North Maharashtra
      { id: 'nashik', nameMr: 'नाशिक (कळसूबाई हरिश्चंद्रगड)', nameEn: 'Nashik (Kalsubai Harishchandragad)', region: 'उत्तर महाराष्ट्र' },
      { id: 'dhule', nameMr: 'धुळे (अनेर धरण अभयारण्य)', nameEn: 'Dhule (Aner Dam)', region: 'उत्तर महाराष्ट्र' },
      { id: 'jalgaon', nameMr: 'जळगाव (यावल अभयारण्य / सातपुडा)', nameEn: 'Jalgaon (Yawal / Satpuda)', region: 'उत्तर महाराष्ट्र' },
      { id: 'nandurbar', nameMr: 'नंदुरबार (तोरणमाळ)', nameEn: 'Nandurbar (Toranmal)', region: 'उत्तर महाराष्ट्र' },

      // Konkan
      { id: 'thane', nameMr: 'ठाणे (तानसा अभयारण्य)', nameEn: 'Thane (Tansa)', region: 'कोकण' },
      { id: 'palghar', nameMr: 'पालघर (डहाणू / जव्हार)', nameEn: 'Palghar (Jawahar)', region: 'कोकण' },
      { id: 'raigad', nameMr: 'रायगड (कर्नाळा / फणसाड)', nameEn: 'Raigad (Karnala / Phansad)', region: 'कोकण' },
      { id: 'ratnagiri', nameMr: 'रत्नागिरी', nameEn: 'Ratnagiri', region: 'कोकण' },
      { id: 'sindhudurg', nameMr: 'सिंधुदुर्ग (तिलारी संवर्धन राखीव)', nameEn: 'Sindhudurg (Tillari)', region: 'कोकण' },
      { id: 'mumbai_suburban', nameMr: 'मुंबई उपनगर (संजय गांधी राष्ट्रीय उद्यान)', nameEn: 'Mumbai (SGNP)', region: 'कोकण' }
    ]
  },
  {
    state: 'Madhya Pradesh',
    stateMr: 'मध्य प्रदेश',
    districts: [
      { id: 'seoni', nameMr: 'सिवनी (पेंच मध्य प्रदेश)', nameEn: 'Seoni (Pench MP)', region: 'मध्य भारत' },
      { id: 'chhindwara', nameMr: 'छिंदवाडा (पेंच MP)', nameEn: 'Chhindwara (Pench MP)', region: 'मध्य भारत' },
      { id: 'balaghat', nameMr: 'बालाघाट (कान्हा व्याघ्र प्रकल्प)', nameEn: 'Balaghat (Kanha)', region: 'मध्य भारत' },
      { id: 'hoshangabad', nameMr: 'नर्मदापुरम (सातपुडा व्याघ्र प्रकल्प)', nameEn: 'Narmadapuram (Satpura)', region: 'मध्य भारत' },
      { id: 'jabalpur', nameMr: 'जबलपूर', nameEn: 'Jabalpur', region: 'मध्य भारत' }
    ]
  },
  {
    state: 'Chhattisgarh',
    stateMr: 'छत्तीसगड',
    districts: [
      { id: 'raipur', nameMr: 'रायपूर', nameEn: 'Raipur', region: 'मध्य भारत' },
      { id: 'rajnandgaon', nameMr: 'राजनंदगाव', nameEn: 'Rajnandgaon', region: 'मध्य भारत' },
      { id: 'bilaspur', nameMr: 'बिलासपूर (अचानकमार)', nameEn: 'Bilaspur (Achanakmar)', region: 'मध्य भारत' },
      { id: 'bastar', nameMr: 'बस्तर (इंद्रावती व्याघ्र प्रकल्प)', nameEn: 'Bastar (Indravati)', region: 'मध्य भारत' }
    ]
  },
  {
    state: 'Gujarat',
    stateMr: 'गुजरात',
    districts: [
      { id: 'dang', nameMr: 'डांग (पूर्णा अभयारण्य)', nameEn: 'Dang (Purna)', region: 'पश्चिम भारत' },
      { id: 'navsari', nameMr: 'नवसारी (वांसदा राष्ट्रीय उद्यान)', nameEn: 'Navsari (Vansda)', region: 'पश्चिम भारत' },
      { id: 'surat', nameMr: 'सुरत', nameEn: 'Surat', region: 'पश्चिम भारत' }
    ]
  },
  {
    state: 'Goa',
    stateMr: 'गोवा',
    districts: [
      { id: 'north_goa', nameMr: 'उत्तर गोवा (म्हादई / भगवान महावीर)', nameEn: 'North Goa (Mhadei)', region: 'पश्चिम घाट' },
      { id: 'south_goa', nameMr: 'दक्षिण गोवा (कोटिगाव अभयारण्य)', nameEn: 'South Goa (Cotigao)', region: 'पश्चिम घाट' }
    ]
  },
  {
    state: 'Karnataka',
    stateMr: 'कर्नाटक',
    districts: [
      { id: 'belagavi', nameMr: 'बेळगाव (भीमगड अभयारण्य)', nameEn: 'Belagavi (Bhimashankar link)', region: 'पश्चिम घाट' },
      { id: 'uttara_kannada', nameMr: 'उत्तर कन्नड (दांडेली-अंशी)', nameEn: 'Uttara Kannada (Kali TR)', region: 'पश्चिम घाट' },
      { id: 'vijayapura', nameMr: 'विजापूर', nameEn: 'Vijayapura', region: 'दख्खन' }
    ]
  }
];
