// i18n.js — Complete bilingual engine
const I18N = {
  current: localStorage.getItem('lang') || 'mr',

  ui: {
    mr: {
      appTitle: 'गवत क्षेत्रीय नोंदवही',
      appSubtitle: 'वनस्पती प्रजाती ओळख, सर्वेक्षण व कुरण विकास',
      compiledBy: 'संकलन: गोविंद मेंढे, वनरक्षक, नागपूर विभाग',
      contact: 'संपर्क',
      online: 'ऑनलाईन',
      offline: 'ऑफलाईन',
      downloadBtn: 'संपूर्ण ऑफलाईन डेटा डाऊनलोड करा',
      downloadDesc: 'सर्व प्रजाती, वनस्पती चित्रे व कुरण SOP इंटरनेटविना चालवा',
      seedLabel: 'बियांचे स्वरूप व रचना',
      scientificName: 'शास्त्रीय नाव',
      family: 'कुल',
      forageQuality: 'चारा गुणवत्ता',
      season: 'हंगाम',
      leafTexture: 'पाते स्वरूप',
      search: 'शोधा',
      filter: 'गाळणी',
      allSpecies: 'सर्व प्रजाती',
      sopTitle: 'बियाणे संकलन प्रक्रिया (SOP)',
      toughIdTitle: 'कठीण गवत ओळख',
      cameraTitle: 'कॅमेरा ओळख',
      takePhoto: 'फोटो घ्या',
      identify: 'ओळखा',
      tryAgain: 'पुन्हा प्रयत्न करा',
      suggestedId: 'सुचवलेली ओळख',
      confidenceHigh: 'उच्च विश्वास',
      confidenceMedium: 'मध्यम विश्वास',
      confidenceLow: 'कमी विश्वास',
      disclaimer: 'AI ओळख केवळ सूचना आहे. क्षेत्रात पुष्टी करा.',
      languageLabel: 'भाषा',
      marathi: 'मराठी',
      english: 'English',
      noResults: 'कोणताही परिणाम सापडला नाही',
      loading: 'लोड होत आहे...'
    },
    en: {
      appTitle: 'Grass Field Notebook',
      appSubtitle: 'Plant species identification, survey & grassland development',
      compiledBy: 'Compiled by: Govind Mendhe, Forest Guard, Nagpur Division',
      contact: 'Contact',
      online: 'Online',
      offline: 'Offline',
      downloadBtn: 'Download complete offline data',
      downloadDesc: 'All species, plant images & grassland SOP work without internet',
      seedLabel: 'Seed morphology & structure',
      scientificName: 'Scientific name',
      family: 'Family',
      forageQuality: 'Forage quality',
      season: 'Season',
      leafTexture: 'Leaf texture',
      search: 'Search',
      filter: 'Filter',
      allSpecies: 'All species',
      sopTitle: 'Seed Collection Procedure (SOP)',
      toughIdTitle: 'Tough Grass Identification',
      cameraTitle: 'Camera identification',
      takePhoto: 'Take photo',
      identify: 'Identify',
      tryAgain: 'Try again',
      suggestedId: 'Suggested identification',
      confidenceHigh: 'High confidence',
      confidenceMedium: 'Medium confidence',
      confidenceLow: 'Low confidence',
      disclaimer: 'AI identification is only a suggestion. Verify in the field.',
      languageLabel: 'Language',
      marathi: 'मराठी',
      english: 'English',
      noResults: 'No results found',
      loading: 'Loading...'
    }
  },

  t(key) {
    return this.ui[this.current][key] || this.ui.en[key] || key;
  },

  // Resolve a bilingual data field
  resolve(field) {
    if (field === null || field === undefined) return '';
    if (typeof field === 'string') return field; // legacy plain string
    return field[this.current] || field.en || field.mr || '';
  },

  setLanguage(lang) {
    if (lang !== 'mr' && lang !== 'en') return;
    this.current = lang;
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;

    // Update all static UI
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      el.textContent = this.t(key);
    });

    // Update placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.setAttribute('placeholder', this.t(key));
    });

    // Re-render dynamic content
    if (window.renderSpeciesList) window.renderSpeciesList();
    if (window.renderSOP) window.renderSOP();
    if (window.renderToughId) window.renderToughId();
  }
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
  I18N.setLanguage(I18N.current);
});