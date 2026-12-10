import React, { useEffect, useState } from 'react';
import { VolumeX, X } from 'lucide-react';
import { universalAudioPlayer } from '../services/universalAudioPlayer';

/**
 * Lightweight, non-blocking Audio Feedback Toast:
 * Surfaces actionable localized guidance whenever all 3 playback tiers fail
 * (e.g. muted media volume or missing offline TTS pack on older Android tablets),
 * and auto-dismisses cleanly so audio never fails silently.
 */
export const AudioStatusToast: React.FC = () => {
  const [errorMessage, setErrorMessage] = useState<string | null>(
    () => universalAudioPlayer.getSnapshot().errorMessage
  );

  useEffect(() => {
    return universalAudioPlayer.subscribe((snap) => {
      setErrorMessage(snap.errorMessage);
    });
  }, []);

  useEffect(() => {
    if (!errorMessage) return;
    const timer = window.setTimeout(() => {
      universalAudioPlayer.clearError();
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [errorMessage]);

  if (!errorMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-no-dom-translate="true"
      className="fixed bottom-[calc(var(--app-nav-height)+var(--banner-height)+var(--sab)+0.75rem)] left-[max(0.75rem,var(--sal))] right-[max(0.75rem,var(--sar))] sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:max-w-md z-50 flex items-start gap-2.5 rounded-2xl bg-[#1F1406]/96 border border-amber-400/55 px-3.5 py-2.5 text-xs font-semibold text-amber-100 shadow-xl"
    >
      <VolumeX className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
      <span className="flex-1 leading-relaxed">{errorMessage}</span>
      <button
        type="button"
        onClick={() => universalAudioPlayer.clearError()}
        aria-label="Dismiss audio notice"
        className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-amber-100 shrink-0 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
