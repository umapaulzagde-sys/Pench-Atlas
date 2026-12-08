import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { Language } from '../types';

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal?: boolean;
      0: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

interface VoiceSearchButtonProps {
  currentLang: Language;
  onTranscript: (text: string) => void;
  compact?: boolean;
  className?: string;
}

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export const VoiceSearchButton: React.FC<VoiceSearchButtonProps> = ({
  currentLang,
  onTranscript,
  compact = false,
  className = ''
}) => {
  const [isListening, setIsListening] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const isSupported = Boolean(getSpeechRecognitionCtor());

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore cleanup errors
      }
    };
  }, []);

  const showTempMessage = (msg: string) => {
    setStatusMessage(msg);
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setStatusMessage(''), 2800);
  };

  const handleToggleVoice = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      showTempMessage(
        currentLang === 'mr'
          ? 'या ब्राउझरमध्ये आवाज शोध उपलब्ध नाही'
          : currentLang === 'hi'
          ? 'इस ब्राउज़र में वॉइस सर्च उपलब्ध नहीं है'
          : 'Voice search is not supported in this browser'
      );
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang =
        currentLang === 'mr' ? 'mr-IN' : currentLang === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsListening(true);
        setStatusMessage('');
      };

      recognition.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          const piece = event.results[i]?.[0]?.transcript || '';
          if (piece) combined += (combined ? ' ' : '') + piece;
        }
        const cleaned = combined.trim().replace(/[।.!?]+$/, '');
        if (cleaned) {
          onTranscript(cleaned);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event?.error === 'not-allowed' || event?.error === 'service-not-allowed') {
          showTempMessage(
            currentLang === 'mr'
              ? 'मायक्रोफोन परवानगी द्या'
              : currentLang === 'hi'
              ? 'माइक्रोफ़ोन अनुमति दें'
              : 'Allow microphone access'
          );
        } else if (event?.error === 'no-speech') {
          showTempMessage(
            currentLang === 'mr'
              ? 'आवाज ऐकू आला नाही — पुन्हा बोला'
              : currentLang === 'hi'
              ? 'आवाज़ नहीं मिली — फिर से बोलें'
              : 'No speech detected — try again'
          );
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      showTempMessage(
        currentLang === 'mr'
          ? 'आवाज शोध सुरू करता आला नाही'
          : currentLang === 'hi'
          ? 'वॉइस सर्च शुरू नहीं हो सका'
          : 'Unable to start voice search'
      );
    }
  };

  const titleLabel = isListening
    ? currentLang === 'mr'
      ? 'ऐकत आहे... थांबवण्यासाठी क्लिक करा'
      : currentLang === 'hi'
      ? 'सुन रहा है... रोकने के लिए क्लिक करें'
      : 'Listening... tap to stop'
    : currentLang === 'mr'
    ? 'बोलून प्रजाती शोधा (Voice Search)'
    : currentLang === 'hi'
    ? 'बोलकर प्रजाति खोजें (Voice Search)'
    : 'Voice Search';

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <button
        type="button"
        onClick={handleToggleVoice}
        title={titleLabel}
        aria-label={titleLabel}
        aria-pressed={isListening}
        className={`${
          compact ? 'min-w-[36px] min-h-[36px]' : 'min-w-[40px] min-h-[40px]'
        } rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
          isListening
            ? 'bg-rose-600 text-white shadow-md ring-2 ring-rose-400/50'
            : isSupported
            ? 'text-[var(--brand-primary)] bg-[var(--brand-primary-soft)] hover:bg-[var(--brand-primary)] hover:text-white'
            : 'text-[var(--text-secondary)]/55 hover:bg-[var(--bg-surface-muted)]'
        }`}
      >
        {isListening ? (
          <Mic className="w-4 h-4 animate-pulse" />
        ) : isSupported ? (
          <Mic className="w-4 h-4" />
        ) : (
          <MicOff className="w-4 h-4" />
        )}
      </button>

      {/* Live listening / error popover pill positioned cleanly below the mic button */}
      {(isListening || statusMessage) && (
        <div
          role="status"
          aria-live="polite"
          className={`absolute right-0 top-full mt-1.5 z-40 whitespace-nowrap px-3 py-1.5 rounded-xl text-[11px] font-bold shadow-lg border pointer-events-none ${
            isListening
              ? 'bg-rose-600 border-rose-500 text-white'
              : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)]'
          }`}
        >
          {isListening
            ? currentLang === 'mr'
              ? 'बोलत राहा — प्रजातीचे नाव सांगा...'
              : currentLang === 'hi'
              ? 'बोलें — प्रजाति का नाम बताएं...'
              : 'Listening — speak plant name...'
            : statusMessage}
        </div>
      )}
    </div>
  );
};
