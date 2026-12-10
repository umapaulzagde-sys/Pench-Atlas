import React, { useState } from 'react';
import {
  X,
  ArrowLeftRight,
  Languages,
  Copy,
  Check,
  Loader2,
  Sparkles,
  Volume2,
  Wifi,
  WifiOff,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { Language } from '../types';
import {
  translateTextBidirectional,
  TranslateLangCode,
  TranslationOutput
} from '../services/translatorService';
import { clearDomTranslationCacheAndRetranslate } from '../utils/domTranslator';
import { universalAudioPlayer } from '../services/universalAudioPlayer';

interface TranslatorModalProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  onClose: () => void;
}

const QUICK_PHRASES_EN = [
  'tufted perennial grass',
  'bearded nodes',
  'palatable fodder',
  'caryopsis',
  'seed collection month',
  'drought tolerant',
  'nitrogen fixation',
  'erosion control'
];

const QUICK_PHRASES_MR = [
  'मारवेल',
  'बियाणे संकलन',
  'द्विदल शिंबी',
  'अतिउत्कृष्ट चारा',
  'कुसळी गवत',
  'जाळरेषा'
];

export const TranslatorModal: React.FC<TranslatorModalProps> = ({
  currentLang,
  onLanguageChange,
  onClose
}) => {
  const [sourceLang, setSourceLang] = useState<TranslateLangCode>('en');
  const [targetLang, setTargetLang] = useState<TranslateLangCode>('mr');
  const [inputText, setInputText] = useState<string>('');
  const [output, setOutput] = useState<TranslationOutput | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isRefreshingApp, setIsRefreshingApp] = useState(false);
  const [refreshSuccess, setRefreshSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSwapLanguages = () => {
    const prevSource = sourceLang;
    const prevTarget = targetLang;
    setSourceLang(prevTarget);
    setTargetLang(prevSource);
    if (output?.translatedText) {
      setInputText(output.translatedText);
      setOutput(null);
    }
  };

  const handleTranslate = async (textOverride?: string, srcOverride?: TranslateLangCode, tgtOverride?: TranslateLangCode) => {
    const textToUse = (textOverride ?? inputText).trim();
    if (!textToUse) return;

    // Only auto-flip when input is strictly single-script and opposite of selected sourceLang
    let effSource = srcOverride ?? sourceLang;
    let effTarget = tgtOverride ?? targetLang;
    if (!srcOverride && !tgtOverride && effSource !== 'hi' && effTarget !== 'hi') {
      const hasDev = /[\u0900-\u097F]/.test(textToUse);
      const hasLat = /[A-Za-z]/.test(textToUse);
      if (hasDev && !hasLat && effSource === 'en') {
        effSource = 'mr';
        effTarget = 'en';
        setSourceLang('mr');
        setTargetLang('en');
      } else if (hasLat && !hasDev && effSource === 'mr') {
        effSource = 'en';
        effTarget = 'mr';
        setSourceLang('en');
        setTargetLang('mr');
      }
    }

    setIsTranslating(true);
    try {
      const res = await translateTextBidirectional(textToUse, effSource, effTarget);
      setOutput(res);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleRefreshFullPageTranslation = async () => {
    setIsRefreshingApp(true);
    setRefreshSuccess(false);
    try {
      const target: Language = currentLang === 'en' ? 'mr' : currentLang;
      if (currentLang !== target) {
        onLanguageChange(target);
      }
      await clearDomTranslationCacheAndRetranslate(target);
      setRefreshSuccess(true);
      setTimeout(() => setRefreshSuccess(false), 3000);
    } finally {
      setIsRefreshingApp(false);
    }
  };

  const handleCopy = async () => {
    if (!output?.translatedText) return;
    try {
      await navigator.clipboard.writeText(output.translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleSpeak = (text: string, lang: TranslateLangCode) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    universalAudioPlayer.unlockAudio();
    const mappedLang: Language = lang === 'mr' ? 'mr' : lang === 'hi' ? 'hi' : 'en';
    void universalAudioPlayer.speakSnippet({
      snippetId: `translator_${mappedLang}_${clean.slice(0, 24)}`,
      text: clean,
      lang: mappedLang
    });
  };

  const langTitle = (code: TranslateLangCode) =>
    code === 'mr' ? 'मराठी (Marathi)' : code === 'hi' ? 'हिन्दी (Hindi)' : 'English';

  return (
    <div
      data-no-dom-translate="true"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
    >
      <div className="bg-[#FAF8F0] rounded-3xl max-w-lg w-full shadow-2xl border border-[#DCE5DA] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#14452F] text-white flex items-center justify-between border-b border-[#0c2b1d] shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-stone-950 flex items-center justify-center shrink-0 shadow-xs">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-tight">
                {currentLang === 'mr' ? 'समर्पित अनुवादक (English ⇄ मराठी)' : 'Dedicated Translator (English ⇄ Marathi)'}
              </h3>
              <p className="text-xs text-emerald-100/90">
                {currentLang === 'mr'
                  ? 'Google Translate (संपूर्ण वाक्य) + ऑफलाईन शब्दकोश — सर्व इंग्रजी शब्दांचे अचूक मराठी भाषांतर'
                  : 'Google Translate (Whole-Sentence) + Offline Lexicon — Accurate English ↔ Marathi translation'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
          {/* Full App Language Switcher */}
          <div className="bg-white rounded-2xl p-3 border border-[#DCE5DA] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-stone-600 block">
                {currentLang === 'mr' ? 'संपूर्ण ॲपची भाषा बदला (Full App Language):' : 'Switch Full App Language:'}
              </span>
              <button
                type="button"
                onClick={handleRefreshFullPageTranslation}
                disabled={isRefreshingApp}
                className="text-xs font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 rounded-lg flex items-center space-x-1 cursor-pointer disabled:opacity-50"
                title="सर्व जुनी कॅश साफ करून संपूर्ण ॲपचे ताजे भाषांतर करा"
              >
                <RefreshCw className={`w-3 h-3 ${isRefreshingApp ? 'animate-spin' : ''}`} />
                <span>{refreshSuccess ? '✓ अद्ययावत झाले' : currentLang === 'mr' ? 'ताजे भाषांतर करा' : 'Refresh Marathi'}</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {([
                { code: 'mr', label: 'मराठी (Marathi)' },
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिन्दी (Hindi)' }
              ] as const).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    onLanguageChange(item.code);
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    currentLang === item.code
                      ? 'bg-[#14452F] text-white border-[#14452F] shadow-xs'
                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-emerald-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Direction Selector (Source <-> Target) */}
          <div className="flex items-center justify-between gap-2 bg-white p-2 rounded-2xl border border-[#DCE5DA] shadow-2xs">
            <select
              value={sourceLang}
              onChange={(e) => {
                const v = e.target.value as TranslateLangCode;
                setSourceLang(v);
                if (v === targetLang) {
                  setTargetLang(v === 'en' ? 'mr' : 'en');
                }
              }}
              className="flex-1 text-xs sm:text-sm font-bold px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#14452F]"
            >
              <option value="en">English</option>
              <option value="mr">मराठी (Marathi)</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>

            <button
              type="button"
              onClick={handleSwapLanguages}
              className="p-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black transition-transform active:scale-95 cursor-pointer shrink-0"
              title="Swap Languages (भाषा अदलाबदल करा)"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            <select
              value={targetLang}
              onChange={(e) => {
                const v = e.target.value as TranslateLangCode;
                setTargetLang(v);
                if (v === sourceLang) {
                  setSourceLang(v === 'mr' ? 'en' : 'mr');
                }
              }}
              className="flex-1 text-xs sm:text-sm font-bold px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 focus:outline-none focus:ring-2 focus:ring-[#14452F]"
            >
              <option value="mr">मराठी (Marathi)</option>
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>

          {/* Input Text Area */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-stone-700">
              <span>{langTitle(sourceLang)}:</span>
              {inputText && (
                <button
                  type="button"
                  onClick={() => {
                    setInputText('');
                    setOutput(null);
                  }}
                  className="text-xs text-stone-500 hover:text-red-700 flex items-center space-x-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>
            <textarea
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleTranslate();
                }
              }}
              placeholder={
                sourceLang === 'en'
                  ? 'Type English word or sentence (e.g. palatable fodder, caryopsis, seed harvest)...'
                  : 'मराठी शब्द किंवा वाक्य लिहा (उदा. मारवेल, बियाणे संकलन, द्विदल शिंबी)...'
              }
              className="w-full p-3.5 rounded-2xl bg-white border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#14452F]"
            />

            {/* Quick Word Chips */}
            <div className="space-y-1 pt-0.5">
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">
                {sourceLang === 'mr' ? 'झटपट मराठी शब्द (Marathi → English):' : 'Quick Words (English → Marathi):'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(sourceLang === 'mr' ? QUICK_PHRASES_MR : QUICK_PHRASES_EN).map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => {
                      setInputText(phrase);
                      handleTranslate(phrase, sourceLang, targetLang);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 border border-stone-200 hover:border-emerald-400 text-xs font-semibold text-stone-700 cursor-pointer transition-colors"
                  >
                    {phrase}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Translate Action Button */}
          <button
            type="button"
            onClick={() => handleTranslate()}
            disabled={isTranslating || !inputText.trim()}
            className="w-full py-3 px-4 rounded-2xl bg-[#14452F] hover:bg-[#0F3725] text-white font-black text-sm shadow-md flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer transition-all active:scale-98"
          >
            {isTranslating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                <span>{currentLang === 'mr' ? 'भाषांतर करत आहे...' : 'Translating...'}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>
                  {sourceLang === 'en' && targetLang === 'mr'
                    ? 'मराठीत भाषांतर करा (English → Marathi)'
                    : sourceLang === 'mr' && targetLang === 'en'
                    ? 'Translate to English (मराठी → English)'
                    : `Translate (${langTitle(sourceLang)} → ${langTitle(targetLang)})`}
                </span>
              </>
            )}
          </button>

          {/* Translation Output Card */}
          {output && (
            <div className="bg-white rounded-2xl p-4 border-2 border-emerald-500/40 shadow-sm space-y-2.5 animate-in fade-in duration-150">
              <div className="flex items-center justify-between text-xs text-stone-500 border-b border-stone-100 pb-2">
                <span className="font-bold text-emerald-900 flex items-center space-x-1.5">
                  {output.isOnline ? (
                    <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <WifiOff className="w-3.5 h-3.5 text-amber-600" />
                  )}
                  <span>{output.engine}</span>
                </span>

                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={() => handleSpeak(output.translatedText, targetLang)}
                    className="p-1.5 rounded-lg bg-stone-100 hover:bg-emerald-50 text-stone-700 cursor-pointer"
                    title="Listen"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold flex items-center space-x-1 cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <p className="text-base sm:text-lg font-bold text-stone-900 leading-relaxed select-all">
                {output.translatedText}
              </p>

              {output.pronunciation && (
                <p className="text-xs text-stone-500 italic">
                  🗣️ {output.pronunciation}
                </p>
              )}

              {output.botanicalNote && (
                <p className="text-xs bg-amber-50 text-amber-950 p-2.5 rounded-xl border border-amber-200">
                  🌿 {output.botanicalNote}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
