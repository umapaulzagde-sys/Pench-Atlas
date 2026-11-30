import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Bot, User, Loader2, RotateCcw, HelpCircle, Check, Copy } from 'lucide-react';
import { Language } from '../types';
import { isStandaloneApkMode } from '../config/offlineMediaConfig';
import { generateOfflineBotanicalAnswer } from '../services/gemini';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
  model?: string;
  isOnline?: boolean;
}

interface GeminiBotanicalChatbotProps {
  currentLang: Language;
}

const SUGGESTED_QUERIES = [
  'मारवेल व स्टायलोचे ७०:३० प्रमाण कसे राखावे?',
  'पेंच व्याघ्र प्रकल्पातील वन्यप्राण्यांसाठी सर्वोत्तम चारा कोणता?',
  'गवत बियाणे उगवण चाचणी कशी करावी?',
  'गवत व शिंबी वनस्पतींची चव चाचणी (Taste) कशी ओळखतात?',
  'कुरण विकासाच्या ८ टप्प्यांमधील CPT व CCT चे महत्त्व काय?'
];

export const GeminiBotanicalChatbot: React.FC<GeminiBotanicalChatbotProps> = ({ currentLang }) => {
  const standaloneApk = isStandaloneApkMode();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome_1',
      sender: 'assistant',
      text: currentLang === 'mr'
        ? 'नमस्कार! मी **Pench Flora & Grassland Field Atlas शैक्षणिक वनस्पतिशास्त्र अभ्यास सहाय्यक** आहे.\n\nआपण मला गवत प्रजाती (Poaceae), रानटी द्विदल शिंबी (Fabaceae), वनवृक्ष व वनौषधींबद्दल कोणताही प्रश्न विचारू शकता.'
        : 'Welcome! I am the **Pench Flora & Grassland Field Atlas Botanical Study Assistant**.\n\nAsk me anything regarding regional grasses, forest trees, medicinal herbs, or field diagnostics.',
      timestamp: Date.now(),
      model: standaloneApk ? 'offline-atlas' : 'local-guide',
      isOnline: !standaloneApk
    }
  ]);

  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (standaloneApk) {
    return null;
  }

  const handleSend = async (queryText?: string) => {
    const textToSend = (queryText || input).trim();
    if (!textToSend || isSending) return;

    const userMsg: Message = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: Date.now()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    try {
      if (isStandaloneApkMode() || !navigator.onLine) {
        setMessages((prev) => [
          ...prev,
          {
            id: `assistant_${Date.now()}`,
            sender: 'assistant',
            text: generateOfflineBotanicalAnswer(textToSend),
            timestamp: Date.now(),
            model: 'offline-atlas',
            isOnline: false
          }
        ]);
        return;
      }

      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(-6).map((m) => ({
            role: m.sender === 'user' ? 'user' : 'model',
            text: m.text
          }))
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      const assistantMsg: Message = {
        id: `assistant_${Date.now()}`,
        sender: 'assistant',
        text: data.reply || generateOfflineBotanicalAnswer(textToSend),
        timestamp: Date.now(),
        model: data.model || 'offline-atlas',
        isOnline: data.isOnline ?? true
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      const errorMsg: Message = {
        id: `err_${Date.now()}`,
        sender: 'assistant',
        text: generateOfflineBotanicalAnswer(textToSend),
        timestamp: Date.now(),
        model: 'offline-atlas',
        isOnline: false
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClear = () => {
    setMessages([
      {
        id: `welcome_${Date.now()}`,
        sender: 'assistant',
        text: 'संभाषण साफ केले आहे. नवा प्रश्न विचारा.',
        timestamp: Date.now(),
        model: 'gemini-4-hydrogen',
        isOnline: true
      }
    ]);
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm flex flex-col h-[650px] overflow-hidden">
      {/* Chat Header */}
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-green-950 text-white p-4 flex items-center justify-between border-b border-emerald-900">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-emerald-400 p-0.5 flex items-center justify-center shadow-sm">
            <div className="w-full h-full bg-emerald-950 rounded-[14px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-sm sm:text-base">
                Google Gemini वनस्पती व बियाणे चॅटबॉक्स
              </h3>
              <span className="text-xs bg-emerald-800 text-emerald-200 font-bold px-2 py-0.5 rounded-full border border-emerald-700">
                gemini-4-hydrogen
              </span>
            </div>
            <p className="text-xs text-emerald-300 flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block"></span>
              <span>पेंच व्याघ्र प्रकल्प • महाराष्ट्र वन विभाग वैज्ञानिक सल्लागार</span>
            </p>
          </div>
        </div>

        <button
          onClick={handleClear}
          className="p-2 text-emerald-300 hover:text-white hover:bg-emerald-800 rounded-xl text-xs transition-colors"
          title="Clear Conversation"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Suggested Questions Quick Bar */}
      <div className="bg-stone-50 border-b border-stone-200 p-2.5 overflow-x-auto no-scrollbar flex items-center space-x-2">
        <span className="text-xs font-bold text-stone-500 whitespace-nowrap pl-1">
          💡 सुचवलेले प्रश्न:
        </span>
        {SUGGESTED_QUERIES.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            disabled={isSending}
            className="text-xs bg-white text-emerald-900 hover:bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-xl whitespace-nowrap font-medium transition-colors shadow-2xs active:scale-95 disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages Scroll Viewport */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50/50">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <div
              key={m.id}
              className={`flex items-start space-x-2.5 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white text-xs font-bold shadow-xs ${
                  isUser
                    ? 'bg-amber-600'
                    : 'bg-emerald-900 border border-emerald-700'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-emerald-200" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed shadow-xs relative group ${
                  isUser
                    ? 'bg-emerald-800 text-white rounded-tr-xs'
                    : 'bg-white text-stone-900 border border-stone-200/90 rounded-tl-xs'
                }`}
              >
                <div className="whitespace-pre-wrap">{m.text}</div>

                {/* Footer details on bot messages */}
                {!isUser && (
                  <div className="mt-2.5 pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-400">
                    <span className="font-mono">
                      {m.model || 'gemini-4-hydrogen'} • {m.isOnline ? '🟢 Live Gemini' : '🟡 Botanical Core'}
                    </span>
                    <button
                      onClick={() => handleCopy(m.id, m.text)}
                      className="hover:text-stone-700 p-1 transition-colors flex items-center space-x-1"
                      title="Copy response"
                    >
                      {copiedId === m.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-start space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-900 flex items-center justify-center shrink-0 text-emerald-200">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white rounded-2xl p-3.5 border border-stone-200 shadow-xs flex items-center space-x-2 text-xs text-stone-600">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
              <span>जेमिनी वनस्पतिशास्त्रज्ञ विचार करत आहे...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form at Bottom */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 bg-white border-t border-stone-200 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            currentLang === 'mr'
              ? 'गवत, द्विदल शिंबी, बियाणे किंवा SOP बद्दल जेमिनीला विचारा...'
              : 'Ask Gemini about grasses, legumes, seeds, or meadow SOP...'
          }
          disabled={isSending}
          className="flex-1 px-4 py-2.5 rounded-xl border border-stone-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 bg-stone-50 disabled:bg-stone-100"
        />

        <button
          type="submit"
          disabled={isSending || !input.trim()}
          className="px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-sm transition-all disabled:opacity-50 active:scale-95"
        >
          {isSending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">विचारा</span>
        </button>
      </form>
    </div>
  );
};
