import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { Language } from '../types';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const OfflineIndicator: React.FC<{ currentLang: Language }> = ({ currentLang }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      data-no-dom-translate="true"
      className="fixed bottom-[calc(4.25rem+var(--app-bottom-chrome-offset,0px))] left-3 right-3 sm:left-auto sm:right-4 sm:bottom-[calc(5rem+var(--app-bottom-chrome-offset,0px))] z-40 flex items-center justify-center sm:justify-start gap-2 rounded-xl bg-[#0A2B1C]/95 border border-amber-400/50 px-3 py-1.5 text-xs font-semibold text-amber-200 shadow-lg backdrop-blur-md"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
      <span>
        {currentLang === 'mr'
          ? 'ऑफलाईन मोड — जतन केलेली माहिती व फोटो वापरले जात आहेत'
          : currentLang === 'hi'
          ? 'ऑफ़लाइन मोड — सहेजा गया डेटा और फ़ोटो उपयोग में हैं'
          : 'Offline Mode — Using locally saved field atlas & photos'}
      </span>
    </div>
  );
};
