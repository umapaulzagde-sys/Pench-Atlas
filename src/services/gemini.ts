/**
 * Offline Botanical Field Advisor Service
 *
 * Strictly uses ZERO Gemini API keys and makes ZERO external calls to
 * generativelanguage.googleapis.com so the standalone Android APK and web bundle
 * never leak API keys or consume AI Studio quota.
 */

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export async function askGeminiGrassAssistant(
  userQuery: string,
  _apiKey?: string,
  _history: ChatMessage[] = []
): Promise<string> {
  return generateOfflineBotanicalAnswer(userQuery);
}

/**
 * 100% offline field advisor for Pench & Maharashtra forest flora queries.
 */
export function generateOfflineBotanicalAnswer(query: string): string {
  const q = (query || '').toLowerCase();

  if (q.includes('marvel') || q.includes('मारवेल') || q.includes('dichanthium')) {
    return `मारवेल (Dichanthium annulatum):
१. मुख्य खूण: खोडाच्या पेरावर (Node) पांढऱ्या चकचकीत केसांची दाढी (Bearded nodes) असते.
२. फुलोरा: २ ते ५ बोटासारख्या जांभळट लोंब्या (Digitate racemes).
३. चारा गुणवत्ता: अत्यंत उत्तम (High palatability), वन्यजीव व दुधाळ जनावरांसाठी पौष्टिक.
४. बी: लंबगोलाकार, लालसर-तपकिरी, बारीक पीळ पडलेले कुसळ.`;
  }

  if (q.includes('heteropogon') || q.includes('कुसळी') || q.includes('kusal') || q.includes('spear')) {
    return `कुसळी गवत (Heteropogon contortus):
१. मुख्य खूण: शेंड्यावर एकच लोंबी, ज्यावर लांब काळे-तपकिरी एकमेकांत गुंतलेले पीळ पडलेले कुसळ (5-10 सेमी) असतात.
२. बी: सुईसारखे टोकदार, अंगावर किंवा जनावरांच्या केसांत सहज रुतणारे.
३. चारा: कोवळे असताना मध्यम खाद्य; वाळल्यानंतर तोंडाला इजा करते.`;
  }

  if (q.includes('themeda') || q.includes('भारंगी') || q.includes('gonda') || q.includes('बोंगडा')) {
    return `बोंगडा / गोंडवेल (Themeda triandra):
१. मुख्य खूण: तांबूस-तपकिरी पंख्यासारखे स्पॅथचे गुच्छ आणि जाड पीळ पडलेले कुसळ.
२. अधिवास: पेंच कुरणे, सह्याद्री पठारे व डोंगरउतारे.
३. चारा: अत्यंत उत्तम, गवे, सांबर व चिताळ आवडीने खातात.`;
  }

  if (q.includes('हरळी') || q.includes('cynodon') || q.includes('durva')) {
    return `हरळी / दूर्वा (Cynodon dactylon):
१. मुख्य खूण: जमिनीवर धावणारे स्टोलॉन जे प्रत्येक पेरावर मुळे धरतात; ३-६ बोटासारख्या पातळ लोंब्या.
२. लॅग्युल: पांढऱ्या केसांची बारीक लव.
३. भूमिका: सर्वोत्तम माती संधारक (Soil binder) व अतिशय पौष्टिक चारा.`;
  }

  if (q.includes('भुईनिंब') || q.includes('कालमेघ') || q.includes('bhuineem') || q.includes('andrographis')) {
    return `भुईनिंब / कालमेघ (Andrographis paniculata):
१. मुख्य खूण: चौकोनी हिरवे खोड, भाल्यासारखी समोरासमोर गडद हिरवी पाने व पांढऱ्या-जांभळ्या ठिपक्यांची लहान फुले.
२. चव व उपयोग: तीव्र कडू चव; आयुर्वेदात यकृत विकार, ताप व रोगप्रतिकारशक्तीसाठी प्रसिद्ध औषधी रोपटे.`;
  }

  return `पेंच वनस्पती क्षेत्रीय मार्गदर्शक (ऑफलाईन मोड):
प्रजाती ओळखताना प्रथम लॅग्युल (Ligule), कॉलर (Collar), आणि पेरावरील केस (Node hairs) तपासा.
तसेच फुलोऱ्याचा प्रकार (लोंबी, बोटासारखा, किंवा मोकळा तुरा) आणि बियाचे रूप (कुसळ आहे का) नोंदवा.`;
}
