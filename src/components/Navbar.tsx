import React from 'react';
import { Info } from 'lucide-react';
import { Language } from '../types';
import { PenchTigerReserveLogo } from './PenchTigerReserveLogo';

interface NavbarProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  onGoHome?: () => void;
  onOpenAbout?: () => void;
}

/**
 * Compact Translucent Dark Forest Top App Bar (Always Dark Mode):
 * Left: App Logo + Title
 * Right: Info (माहिती) button and compact Language Pill (मराठी | हिंदी | Eng)
 */
export const Navbar: React.FC<NavbarProps> = ({
  currentLang,
  onLanguageChange,
  onGoHome,
  onOpenAbout
}) => {
  const handleSelectLanguage = (lang: Language) => {
    onLanguageChange(lang);
    try {
      localStorage.setItem('app_language', lang);
      if (lang === 'mr') {
        localStorage.setItem('offline_marathi_saved', 'true');
        localStorage.setItem('offline_marathi_timestamp', Date.now().toString());
      }
    } catch {}
  };

  return (
    <header className="shrink-0 w-full max-w-full z-40 print:hidden bg-[#061810]/85 backdrop-blur-xl text-white border-b border-white/12 shadow-[0_4px_20px_rgba(0,0,0,0.38)] app-top-navbar">
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2 min-w-0">
        {/* Left: App Logo + Title */}
        <button
          type="button"
          onClick={onGoHome}
          data-no-dom-translate="true"
          className="flex items-center gap-2 min-w-0 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-xl py-1"
        >
          <PenchTigerReserveLogo
            size={30}
            className="shrink-0 group-hover:scale-105 transition-transform"
          />
          <span className="font-display-atlas text-sm sm:text-[15px] font-bold tracking-tight text-white truncate">
            Flora and Grassland (Pench)
          </span>
        </button>

        {/* Right: Info Button + Compact Language Pill */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onOpenAbout && (
            <button
              type="button"
              onClick={onOpenAbout}
              aria-label={currentLang === 'mr' ? 'माहिती' : currentLang === 'hi' ? 'परिचय' : 'About'}
              title={currentLang === 'mr' ? 'अ‍ॅप माहिती' : currentLang === 'hi' ? 'ऐप परिचय' : 'About'}
              className="h-9 px-2.5 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 text-white inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Info className="w-4 h-4 text-emerald-300 shrink-0" />
              <span className="hidden sm:inline">
                {currentLang === 'mr' ? 'माहिती' : currentLang === 'hi' ? 'परिचय' : 'Info'}
              </span>
            </button>
          )}

          <div
            data-no-dom-translate="true"
            role="group"
            aria-label="Language"
            className="flex items-center bg-black/35 rounded-full p-0.5 border border-white/15 text-[11px] sm:text-xs font-semibold shrink-0"
          >
            {(['mr', 'hi', 'en'] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleSelectLanguage(lang)}
                className={`min-h-[30px] px-2 sm:px-2.5 rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  currentLang === lang
                    ? 'bg-emerald-500 text-[#051B10] font-bold shadow-xs'
                    : 'text-emerald-100/80 hover:text-white'
                }`}
              >
                {lang === 'mr' ? 'मराठी' : lang === 'hi' ? 'हिंदी' : 'Eng'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};
