import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import { askGeminiGrassAssistant, ChatMessage } from '../services/gemini';
import { Language, AppSettings } from '../types';
import { t } from '../utils/strings';
import { isStandaloneApkMode } from '../config/offlineMediaConfig';

interface GeminiChatbotProps {
  currentLang: Language;
  settings: AppSettings;
}

export const GeminiChatbot: React.FC<GeminiChatbotProps> = ({ currentLang, settings }) => {
  const standaloneApk = isStandaloneApkMode();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: currentLang === 'mr'
        ? 'नमस्कार! मी Flora and Grassland (Pench) चा शैक्षणिक गवत ओळख अभ्यास सहाय्यक आहे. आपण कोणत्याही गवताची लक्षणे, शास्त्रीय नाव, चारा गुणवत्ता किंवा फरक विचारू शकता.'
        : currentLang === 'hi'
        ? 'नमस्कार! मैं Flora and Grassland (Pench) का शैक्षणिक घास पहचान अध्ययन सहायक हूँ। आप किसी भी घास के लक्षण, वैज्ञानिक नाम, चारा गुणवत्ता या अंतर के बारे में पूछ सकते हैं।'
        : 'Welcome! I am your Flora and Grassland (Pench) study assistant. Ask any question about species diagnosis, Poaceae anatomy, or fodder value.',
      timestamp: Date.now()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (standaloneApk) {
    return null;
  }

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const reply = await askGeminiGrassAssistant(text, settings.geminiApiKey, messages);
      const botMsg: ChatMessage = {
        id: `bot_${Date.now()}`,
        sender: 'assistant',
        text: reply,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          id: `bot_err_${Date.now()}`,
          sender: 'assistant',
          text: `क्षमस्व, संपर्क करताना त्रुटी आली: ${err.message}`,
          timestamp: Date.now()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    { mr: 'Dichanthium व Heteropogon मधील फरक काय आहे?', en: 'Difference between Dichanthium and Heteropogon' },
    { mr: 'दुष्काळात तग धरणारे सर्वोत्तम चारा गवत कोणते?', en: 'Best drought hardy pasture grass in Maharashtra?' },
    { mr: 'लॅग्युल (Ligule) वरून गवत कसे ओळखावे?', en: 'How to diagnose grass species using the Ligule?' },
    { mr: 'कास पठारावरील दुर्मिळ गवत कोणते आहे?', en: 'Rare endemic grasses of Kas Plateau?' }
  ];

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[78vh] bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
      {/* Header */}
      <div className="p-3.5 bg-emerald-900 text-white flex items-center justify-between border-b border-emerald-950 shrink-0">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-700/80 flex items-center justify-center text-amber-300">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold flex items-center space-x-1.5">
              <span>{t('tabChat', currentLang)}</span>
              <span className="text-xs bg-emerald-800 text-emerald-200 px-1.5 py-0.2 rounded border border-emerald-700">
                Gemini 2.0 Flash
              </span>
            </h3>
            <p className="text-xs text-emerald-200">
              क्षेत्रीय वन अधिकारी मार्गदर्शन (मराठी व इंग्रजी)
            </p>
          </div>
        </div>

        {!settings.geminiApiKey && (
          <span className="text-xs bg-amber-800 text-amber-100 px-2 py-0.5 rounded border border-amber-600">
            ऑफलाईन सल्लागार मोड
          </span>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50/50">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start space-x-2 max-w-[88%] ${
              m.sender === 'user' ? 'ml-auto flex-row-reverse space-x-reverse' : ''
            }`}
          >
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                m.sender === 'user' ? 'bg-stone-900 text-white' : 'bg-emerald-800 text-amber-300 shadow-sm'
              }`}
            >
              {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`p-3 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                m.sender === 'user'
                  ? 'bg-emerald-800 text-white rounded-tr-none shadow-sm'
                  : 'bg-white text-stone-800 border border-stone-200 rounded-tl-none shadow-sm'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-2 text-stone-500 text-xs">
            <div className="w-7 h-7 rounded-lg bg-emerald-800 text-amber-300 flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-stone-200 flex items-center space-x-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-700" />
              <span>Gemini विश्लेषण करत आहे...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="p-2 bg-stone-100 border-t border-stone-200 flex items-center space-x-1.5 overflow-x-auto no-scrollbar shrink-0 text-xs">
        <span className="text-xs font-bold text-stone-400 uppercase tracking-wide shrink-0">सुझाव:</span>
        {quickPrompts.map((qp, i) => (
          <button
            key={i}
            onClick={() => handleSend(currentLang === 'mr' ? qp.mr : qp.en)}
            className="px-2.5 py-1 rounded-lg bg-white border border-stone-300 text-stone-700 hover:bg-emerald-50 hover:text-emerald-900 text-xs whitespace-nowrap transition-colors shrink-0 shadow-2xs"
          >
            {currentLang === 'mr' ? qp.mr : qp.en}
          </button>
        ))}
      </div>

      {/* Chat Input Field */}
      <div className="p-3 bg-white border-t border-stone-200 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="गवताविषयी काहीही विचारा (उदा. Heteropogon ओळख, चारा मूल्य)..."
            className="flex-1 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-stone-50/50"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="p-2.5 rounded-xl bg-emerald-800 text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
