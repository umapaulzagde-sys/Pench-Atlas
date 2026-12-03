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
 * Clean Minimal Title Bar:
 * Contains ONLY App Name (with icon), About button, and Language switcher.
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
    <header className="sticky top-0 z-40 print:hidden bg-[#061810]/88 backdrop-blur-xl text-white border-b border-white/10 shadow-[0_6px_22px_rgba(0,0,0,0.28)] app-top-navbar">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 h-13 sm:h-14 flex items-center justify-between gap-2.5">
        {/* Zone 1: App Name */}
        <button
          type="button"
          onClick={onGoHome}
          data-no-dom-translate="true"
          className="flex items-center gap-2 min-w-0 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-xl py-1"
        >
          <PenchTigerReserveLogo
            size={28}
            className="shrink-0 group-hover:scale-105 transition-transform"
          />
          <span className="font-display-atlas text-sm sm:text-[15px] font-semibold tracking-tight text-white truncate">
            Flora and Grassland (Pench)
          </span>
        </button>

        {/* Zone 2 & 3: About Button + Language Switcher ONLY */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenAbout && (
            <button
              type="button"
              onClick={onOpenAbout}
              aria-label={currentLang === 'mr' ? 'माहिती' : currentLang === 'hi' ? 'परिचय' : 'About'}
              title={currentLang === 'mr' ? 'अ‍ॅप माहिती' : currentLang === 'hi' ? 'ऐप परिचय' : 'About'}
              className="min-h-[34px] px-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/12 text-emerald-100 hover:text-white inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Info className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span className="hidden xs:inline sm:inline">
                {currentLang === 'mr' ? 'माहिती' : currentLang === 'hi' ? 'परिचय' : 'About'}
              </span>
            </button>
          )}

          <div
            data-no-dom-translate="true"
            role="group"
            aria-label="Language"
            className="flex items-center bg-white/[0.08] rounded-xl p-0.5 border border-white/12 text-xs font-semibold shrink-0"
          >
            {(['mr', 'hi', 'en'] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleSelectLanguage(lang)}
                className={`min-h-[30px] px-2 sm:px-2.5 rounded-[9px] transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  currentLang === lang
                    ? 'bg-[#10B981] text-white font-semibold shadow-[0_2px_10px_rgba(16,185,129,0.4)]'
                    : 'text-emerald-100/80 hover:text-white hover:bg-white/[0.08]'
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
