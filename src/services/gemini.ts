/**
 * Gemini AI Chatbot Service for Maharashtra Forest Officers
 * REST Endpoint: POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=<API_KEY>
 * Request Body: { "contents": [{ "parts": [{ "text": "<system instruction + user message>" }] }] }
 * System Instruction: "You are a grass identification assistant for a Maharashtra Forest Officer. Answer in the user's language (English or मराठी). Keep answers short and field-usable."
 */

const SYSTEM_INSTRUCTION = `You are a grass identification assistant for a Maharashtra Forest Officer. Answer in the user's language (English or मराठी). Keep answers short and field-usable. Focus on Poaceae family characteristics, diagnostic differences between similar species (like Dichanthium vs Bothriochloa vs Heteropogon), palatability, ecological role, and seed structure.`;

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export async function askGeminiGrassAssistant(
  userQuery: string,
  apiKey?: string,
  history: ChatMessage[] = []
): Promise<string> {
  // Check offline state
  if (!navigator.onLine) {
    return generateOfflineBotanicalAnswer(userQuery);
  }

  // Key validation
  const effectiveKey = apiKey || (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) || '';

  if (!effectiveKey || effectiveKey === 'MY_GEMINI_API_KEY') {
    // If no key configured, provide high-quality localized botanical fallback with a helpful note
    return generateLocalFieldAdvisorAnswer(userQuery);
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(effectiveKey)}`;

  // Construct conversation context
  const fullPrompt = `${SYSTEM_INSTRUCTION}\n\nUser Question: ${userQuery}`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: fullPrompt
              }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      const errorMsg = errorData?.error?.message || response.statusText;
      console.warn('Gemini REST API error:', errorMsg);
      return `[API सूचना] ${errorMsg}\n\n(पर्यायी उत्तर): ${generateOfflineBotanicalAnswer(userQuery)}`;
    }

    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!reply) {
      throw new Error('No response text returned from Gemini API.');
    }

    return reply.trim();
  } catch (error: any) {
    console.error('Error invoking Gemini 2.0 Flash endpoint:', error);
    return `तांत्रिक अडचण: ${error.message || 'Error connecting to Gemini'}.\n\n(ऑफलाईन सल्ला): ${generateOfflineBotanicalAnswer(userQuery)}`;
  }
}

/**
 * High-quality field advisor fallback for Maharashtra forest grass queries
 */
function generateOfflineBotanicalAnswer(query: string): string {
  const q = query.toLowerCase();

  if (q.includes('marvel') || q.includes('मारवेल') || q.includes('dichanthium')) {
    return `मारवेल (Dichanthium annulatum):
१. मुख्य खूण: खोडाच्या पेरावर (Node) पांढऱ्या चकचकीत केसांची दाढी (Bearded nodes) असते.
२. फुलोरा: २ ते ५ बोटासारख्या जांभळट लोंब्या (Digitate racemes).
३. चारा गुणवत्ता: अत्यंत उत्तम (High palatability), दुधाळ जनावरांसाठी व वन्यजीवांसाठी पौष्टिक.
४. बी: लंबगोलाकार, लालसर-तपकिरी, बारीक पीळ पडलेले कुसळ.`;
  }

  if (q.includes('heteropogon') || q.includes('कुसळी') || q.includes('kusal') || q.includes('spear')) {
    return `कुसळी गवत (Heteropogon contortus):
१. मुख्य खूण: शेंड्यावर एकच लोंबी, ज्यावर लांब काळे-तपकिरी एकमेकांत गुंतलेले पीळ पडलेले कुसळ (5-10 सेमी) असतात.
२. बी: सुईसारखे टोकदार, अंगावर किंवा जनावरांच्या केसांत सहज रुतणारे.
३. चारा: कोवळे असताना मध्यम खाद्य; वाळल्यानंतर तोंडाला इजा करते.`;
  }

  if (q.includes('themeda') || q.includes('भारंगी') || q.includes('gonda')) {
    return `भारंगी / गोंडवेल (Themeda triandra):
१. मुख्य खूण: तांबूस-तपकिरी पंख्यासारखे स्पॅथचे गुच्छ आणि जाड पीळ पडलेले कुसळ.
२. अधिवास: सह्याद्रीची पठारे (उदा. कास, महाबळेश्वर) व डोंगरउतारे.
३. चारा: अत्यंत उत्तम, गवे व हरणे आवडीने खातात.`;
  }

  if (q.includes('हरळी') || q.includes('cynodon') || q.includes('durva')) {
    return `हरळी / दूर्वा (Cynodon dactylon):
१. मुख्य खूण: जमिनीवर धावणारे स्टोलॉन जे प्रत्येक पेरावर मुळे धरतात; ३-६ बोटासारख्या पातळ लोंब्या.
२. लॅग्युल: पांढऱ्या केसांची बारीक लव.
३. भूमिका: सर्वोत्तम माती संधारक (Soil binder) व अतिशय पौष्टिक चारा.`;
  }

  return `महाराष्ट्र वन विभाग गवत मार्गदर्शक:
प्रजाती ओळखताना प्रथम लॅग्युल (Ligule), कॉलर (Collar), आणि पेरावरील केस (Node hairs) १०x भिंगाने तपासा.
तसेच फुलोऱ्याचा प्रकार (लोंबी, बोटासारखा, किंवा मोकळा तुरा) आणि बियाचे रूप (कुसळ आहे का) नोंदवा.
(टीप: अधिक तपशीलवार AI विश्लेषणासाठी सेटिंग्जमध्ये Gemini API Key जोडा).`;
}

function generateLocalFieldAdvisorAnswer(query: string): string {
  return `${generateOfflineBotanicalAnswer(query)}\n\n💡 टीप: थेट Google Gemini 2.0 Flash चा वापर करण्यासाठी व नवीन प्रजाती ओळखण्यासाठी 'सेटिंग्ज' मध्ये आपली Gemini API Key नोंदवू शकता.`;
}
