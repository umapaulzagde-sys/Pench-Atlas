import React, { useEffect, useState } from 'react';
import { PenchTigerReserveLogo } from './PenchTigerReserveLogo';

interface AppSplashScreenProps {
  onFinished: () => void;
  durationMs?: number;
}

/**
 * Minimal Native-Style Startup Splash Screen
 * Displays ONLY the App Icon centered and "Go.Men" at the bottom.
 */
export const AppSplashScreen: React.FC<AppSplashScreenProps> = ({
  onFinished,
  durationMs = 1250
}) => {
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const holdTime = prefersReduced ? 400 : durationMs;

    const fadeTimer = setTimeout(() => setFadingOut(true), holdTime);
    const doneTimer = setTimeout(() => onFinished(), holdTime + 320);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [durationMs, onFinished]);

  const handleSkip = () => {
    setFadingOut(true);
    setTimeout(onFinished, 180);
  };

  return (
    <div
      role="presentation"
      onClick={handleSkip}
      data-no-dom-translate="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#05160E] select-none transition-opacity duration-300 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Top spacer to vertically balance centered app icon */}
      <div className="h-12 shrink-0" />

      {/* Center: App Icon ONLY */}
      <div className="relative flex items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute w-44 h-44 rounded-full bg-emerald-500/12 blur-3xl pointer-events-none"
        />
        <div className="relative rounded-full p-3 bg-white/[0.03] border border-emerald-400/20 shadow-[0_18px_50px_rgba(0,0,0,0.55)] animate-in zoom-in-95 fade-in duration-300">
          <PenchTigerReserveLogo size={112} />
        </div>
      </div>

      {/* Bottom: Go.Men ONLY */}
      <div className="pb-[calc(1.75rem+env(safe-area-inset-bottom))] text-center">
        <span className="text-xs font-medium tracking-[0.24em] text-emerald-100/65">
          Go.Men
        </span>
      </div>
    </div>
  );
};
