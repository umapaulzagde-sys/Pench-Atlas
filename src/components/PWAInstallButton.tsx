import React, { useState } from 'react';
import { Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types';

interface PWAInstallButtonProps {
  currentLang: Language;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  currentLang,
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        onClick={install}
        data-no-dom-translate="true"
        className={
          compact
            ? 'flex items-center space-x-1 px-2.5 min-h-[38px] rounded-xl text-[11px] font-extrabold bg-emerald-700 hover:bg-emerald-600 text-amber-200 border border-emerald-400/40 shadow-xs transition-all cursor-pointer whitespace-nowrap'
            : 'w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-sm transition-all cursor-pointer'
        }
        title={
          currentLang === 'mr'
            ? 'फोनच्या होम स्क्रीनवर ॲप म्हणून इन्स्टॉल करा (ऑफलाईनसाठी सर्वोत्तम)'
            : 'Install App on Home Screen for reliable offline launch'
        }
      >
        <Smartphone className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        <span>
          {currentLang === 'mr'
            ? compact
              ? 'ॲप इन्स्टॉल'
              : 'होम स्क्रीनवर ॲप इन्स्टॉल करा (ऑफलाईनसाठी सर्वोत्तम)'
            : currentLang === 'hi'
            ? compact
              ? 'ऐप इंस्टॉल'
              : 'होम स्क्रीन पर ऐप इंस्टॉल करें'
            : compact
            ? 'Install App'
            : 'Install App on Home Screen'}
        </span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          data-no-dom-translate="true"
          className={
            compact
              ? 'flex items-center space-x-1 px-2.5 min-h-[38px] rounded-xl text-[11px] font-extrabold bg-emerald-700 hover:bg-emerald-600 text-amber-200 border border-emerald-400/40 shadow-xs transition-all cursor-pointer whitespace-nowrap'
              : 'w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-sm transition-all cursor-pointer'
          }
        >
          <Smartphone className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>{currentLang === 'mr' ? 'iPhone वर इन्स्टॉल' : 'Install on iOS'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl text-stone-900 space-y-3">
              <h3 className="text-base font-bold">
                {currentLang === 'mr' ? 'iPhone / iPad वर इन्स्टॉल करा' : 'Install on iPhone / iPad'}
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                {currentLang === 'mr' ? (
                  <>
                    1. Safari मधील <strong>Share</strong> बटणावर टॅप करा.<br />
                    2. खाली स्क्रोल करून <strong>Add to Home Screen</strong> निवडा.
                  </>
                ) : (
                  <>
                    1. Tap the <strong>Share</strong> button in Safari toolbar.<br />
                    2. Scroll down and tap <strong>Add to Home Screen</strong>.
                  </>
                )}
              </p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-emerald-800 py-2 text-xs font-bold text-white cursor-pointer"
              >
                {currentLang === 'mr' ? 'बंद करा' : 'Close'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
