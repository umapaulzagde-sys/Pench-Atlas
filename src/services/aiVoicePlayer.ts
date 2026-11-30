/**
 * Offline-First AI Voice Player (Locked strictly to user's favourite Kore voice!)
 *
 * Playback Priority Order:
 *  1. Extracted audio file in `GrassFieldNotebook/ai_audio/<species_id>.wav` (via nativeStorage)
 *     + IndexedDB Offline AI Voice Vault (strictly Kore persona)
 *  2. Bundled static audio in `./bundled-media/audio/<species_id>.wav` or `.pcm`
 *     (with 44-byte WAV RIFF header helper & AudioContext gesture unlock)
 *  3. Desktop / AI Studio Web Preview ONLY (!isStandaloneApkMode()):
 *     Live `/api/encyclopedia/speak-stream` strictly using Kore voice (auto-cached offline).
 *     In standalone APK mode, NEVER calls `/api/...` or Gemini cloud APIs (zero API keys / zero tokens).
 *  4. Native Android offline TTS fallback via `@capacitor-community/text-to-speech`
 *     (`mr-IN` at rate 0.95 for Marathi, `en-IN` for English) or Web SpeechSynthesis fallback.
 */

import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Language } from '../types';
import {
  getOfflineVoiceClip,
  saveOfflineVoiceClip,
  hasOfflineVoiceClip
} from './offlineVoiceVault';
import { readNativeAudioFileBytes } from './nativeStorage';
import { isStandaloneApkMode } from '../config/offlineMediaConfig';
import { AI_VOICE_PCM_SAMPLE_RATE, wavOrPcmToRawPcm } from '../utils/wavAudioHelper';

export type AiVoicePersona = 'Kore' | 'Puck' | 'Charon';
export type AiVoiceStatus = 'idle' | 'connecting' | 'playing' | 'awaiting_gesture';
export type AiVoiceEngine = 'ai_stream' | 'offline_ai_vault' | 'offline_speech' | null;

export interface AiVoiceSnapshot {
  status: AiVoiceStatus;
  activeSpeciesId: string | null;
  engine: AiVoiceEngine;
  voicePersona: AiVoicePersona;
  autoPlayEnabled: boolean;
  isCurrentSavedOffline: boolean;
  quotaLimited: boolean;
  errorMessage: string | null;
}

type Listener = (snapshot: AiVoiceSnapshot) => void;

const AUTO_PLAY_KEY = 'pench_auto_voice_guide_v1';
const VOICE_PERSONA_KEY = 'pench_ai_voice_persona_v1';
const PCM_SAMPLE_RATE = AI_VOICE_PCM_SAMPLE_RATE;
const FAVOURITE_VOICE: AiVoicePersona = 'Kore';

class AiVoicePlayerService {
  private audioCtx: AudioContext | null = null;
  private activeSources: Set<AudioBufferSourceNode> = new Set();
  private abortController: AbortController | null = null;
  private offlinePauseTimer: ReturnType<typeof setTimeout> | null = null;
  private playbackToken = 0;
  private nextStartTime = 0;
  private streamFinished = false;
  private pcmMemoryCache = new Map<string, Uint8Array>();
  private bundledAudioMissCache = new Set<string>();
  private listeners = new Set<Listener>();
  private pendingReplayArgs: {
    speciesId: string;
    text: string;
    lang: Language;
    voiceName?: AiVoicePersona;
  } | null = null;
  private gestureHookAttached = false;
  private cloudTtsCooldownUntil = 0;

  private state: AiVoiceSnapshot = {
    status: 'idle',
    activeSpeciesId: null,
    engine: null,
    voicePersona: this.readSavedPersona(),
    autoPlayEnabled: this.readSavedAutoPlay(),
    isCurrentSavedOffline: false,
    quotaLimited: false,
    errorMessage: null
  };

  private readSavedAutoPlay(): boolean {
    try {
      const raw = localStorage.getItem(AUTO_PLAY_KEY);
      if (raw === null) return true;
      return raw === 'true';
    } catch {
      return true;
    }
  }

  private readSavedPersona(): AiVoicePersona {
    // Strictly lock to user's favourite Kore sound (Madhuca original voice)
    try {
      localStorage.setItem(VOICE_PERSONA_KEY, FAVOURITE_VOICE);
    } catch {}
    return FAVOURITE_VOICE;
  }

  private emit() {
    const snap = { ...this.state };
    this.listeners.forEach((fn) => {
      try {
        fn(snap);
      } catch {}
    });
  }

  private setState(partial: Partial<AiVoiceSnapshot>) {
    this.state = { ...this.state, ...partial };
    this.emit();
  }

  public getSnapshot(): AiVoiceSnapshot {
    return { ...this.state };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener({ ...this.state });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public setAutoPlayEnabled(enabled: boolean) {
    try {
      localStorage.setItem(AUTO_PLAY_KEY, String(enabled));
    } catch {}
    this.setState({ autoPlayEnabled: enabled });
    if (!enabled) {
      this.stop();
    }
  }

  public setVoicePersona(_persona: AiVoicePersona) {
    // Preserve user's favourite Kore AI voice strictly
    try {
      localStorage.setItem(VOICE_PERSONA_KEY, FAVOURITE_VOICE);
    } catch {}
    this.setState({ voicePersona: FAVOURITE_VOICE });
  }

  public async checkOfflineSaved(speciesId: string, lang: Language): Promise<boolean> {
    const nativeBytes = await readNativeAudioFileBytes(speciesId, lang).catch(() => null);
    if (nativeBytes && nativeBytes.byteLength > 200) return true;
    return hasOfflineVoiceClip(speciesId, lang);
  }

  /**
   * Pre-fetches a species' favourite Kore HD AI voice clip into IndexedDB offline vault.
   * Completely skipped in standalone APK mode (zero live API calls).
   */
  public async prefetchToOfflineVault(
    speciesId: string,
    text: string,
    lang: Language,
    _voiceName?: AiVoicePersona
  ): Promise<boolean> {
    if (isStandaloneApkMode()) return false;
    const cleanText = String(text || '').trim();
    if (!cleanText) return false;
    const voice = FAVOURITE_VOICE;

    const already = await getOfflineVoiceClip(speciesId, lang, voice);
    if (already && already.byteLength > 200) return true;

    const isOfflineOnly =
      typeof localStorage !== 'undefined' && localStorage.getItem('offline_only_mode') === 'true';
    if (
      (typeof navigator !== 'undefined' && (!navigator.onLine || isOfflineOnly)) ||
      Date.now() < this.cloudTtsCooldownUntil
    ) {
      return false;
    }

    try {
      const resp = await fetch('/api/encyclopedia/speak-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanText,
          lang,
          voiceName: voice,
          cacheId: speciesId
        })
      });
      if (resp.status === 204 || resp.headers.get('X-Voice-Fallback') === 'device') {
        const retrySec = Number(resp.headers.get('X-Retry-After-Sec') || 30);
        this.cloudTtsCooldownUntil = Date.now() + Math.min(Math.max(retrySec, 15), 30) * 1000;
        return false;
      }
      if (!resp.ok) return false;
      const arrBuf = await resp.arrayBuffer();
      if (!arrBuf || arrBuf.byteLength < 200) return false;
      const bytes = new Uint8Array(arrBuf);
      const saved = await saveOfflineVoiceClip(speciesId, lang, voice, bytes);
      if (saved && this.state.activeSpeciesId === speciesId) {
        this.setState({ isCurrentSavedOffline: true });
      }
      return saved;
    } catch {
      return false;
    }
  }

  /**
   * Unlocks shared AudioContext inside user pointer/click gestures for instant playback.
   */
  public unlockAudio(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.audioCtx) {
      this.audioCtx = new AudioCtx({ sampleRate: PCM_SAMPLE_RATE });
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  public stop() {
    this.playbackToken += 1;
    this.pendingReplayArgs = null;

    if (this.offlinePauseTimer) {
      clearTimeout(this.offlinePauseTimer);
      this.offlinePauseTimer = null;
    }

    if (this.abortController) {
      try {
        this.abortController.abort();
      } catch {}
      this.abortController = null;
    }

    this.activeSources.forEach((src) => {
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {}
    });
    this.activeSources.clear();
    this.nextStartTime = 0;
    this.streamFinished = true;

    try {
      if (Capacitor.isNativePlatform()) {
        void TextToSpeech.stop().catch(() => {});
      }
    } catch {}

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }

    this.setState({
      status: 'idle',
      activeSpeciesId: null,
      engine: null,
      errorMessage: null
    });
  }

  private schedulePcmChunk(
    pcmBytes: Uint8Array,
    ctx: AudioContext,
    token: number,
    sampleRate: number = PCM_SAMPLE_RATE
  ) {
    if (token !== this.playbackToken) return;
    const sampleCount = Math.floor(pcmBytes.byteLength / 2);
    if (sampleCount <= 0) return;

    const audioBuffer = ctx.createBuffer(1, sampleCount, sampleRate);
    const channelData = audioBuffer.getChannelData(0);
    const view = new DataView(pcmBytes.buffer, pcmBytes.byteOffset, sampleCount * 2);

    for (let i = 0; i < sampleCount; i++) {
      channelData[i] = view.getInt16(i * 2, true) / 32768;
    }

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startAt = Math.max(now + 0.02, this.nextStartTime);
    this.nextStartTime = startAt + audioBuffer.duration;

    this.activeSources.add(source);
    source.onended = () => {
      this.activeSources.delete(source);
      if (token !== this.playbackToken) return;
      if (this.streamFinished && this.activeSources.size === 0) {
        this.setState({
          status: 'idle',
          activeSpeciesId: null,
          engine: null
        });
      }
    };

    source.start(startAt);
  }

  private playCachedPcm(
    speciesId: string,
    pcmOrWav: Uint8Array,
    ctx: AudioContext,
    token: number,
    engine: 'ai_stream' | 'offline_ai_vault'
  ) {
    const { pcm, sampleRate } = wavOrPcmToRawPcm(pcmOrWav);
    this.streamFinished = true;
    this.nextStartTime = ctx.currentTime + 0.03;
    this.setState({
      status: 'playing',
      activeSpeciesId: speciesId,
      engine,
      isCurrentSavedOffline: true,
      quotaLimited: false,
      errorMessage: null
    });

    const SLICE_BYTES = sampleRate * 2 * 4;
    for (let offset = 0; offset < pcm.byteLength; offset += SLICE_BYTES) {
      const end = Math.min(offset + SLICE_BYTES, pcm.byteLength);
      const evenEnd = offset + ((end - offset) - ((end - offset) % 2));
      if (evenEnd > offset) {
        this.schedulePcmChunk(pcm.subarray(offset, evenEnd), ctx, token, sampleRate);
      }
    }
  }

  /**
   * Priority 2: Attempts to load bundled static audio from `public/bundled-media/audio/`
   * (supports both standard `.wav` and raw `.pcm` files cleanly).
   */
  private async tryReadBundledStaticAudio(
    speciesId: string,
    lang: Language
  ): Promise<Uint8Array | null> {
    const safeId = speciesId.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    const cacheKey = `${safeId}::${lang}`;
    if (this.bundledAudioMissCache.has(cacheKey)) return null;

    const candidates: string[] = [];
    if (lang !== 'mr') {
      candidates.push(`./bundled-media/audio/${safeId}_${lang}.wav`);
      candidates.push(`./bundled-media/audio/${safeId}_${lang}.pcm`);
    }
    candidates.push(`./bundled-media/audio/${safeId}.wav`);
    candidates.push(`./bundled-media/audio/${safeId}.pcm`);

    for (const url of candidates) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        // Reject HTML SPA fallback responses
        if (ct.includes('text/html')) continue;
        const buf = await res.arrayBuffer();
        if (buf.byteLength > 200) {
          return new Uint8Array(buf);
        }
      } catch {}
    }

    this.bundledAudioMissCache.add(cacheKey);
    return null;
  }

  private attachOneTimeGestureResume() {
    if (this.gestureHookAttached || typeof window === 'undefined') return;
    this.gestureHookAttached = true;

    const resumeHandler = () => {
      this.gestureHookAttached = false;
      window.removeEventListener('pointerdown', resumeHandler, true);
      window.removeEventListener('keydown', resumeHandler, true);
      const pending = this.pendingReplayArgs;
      this.pendingReplayArgs = null;
      this.unlockAudio();
      if (pending && this.state.status === 'awaiting_gesture') {
        void this.speak(pending);
      }
    };

    window.addEventListener('pointerdown', resumeHandler, { capture: true, once: true });
    window.addEventListener('keydown', resumeHandler, { capture: true, once: true });
  }

  private pickBestWarmVoice(lang: Language): SpeechSynthesisVoice | null {
    const voices = window.speechSynthesis.getVoices?.() || [];
    if (voices.length === 0) return null;

    const targetLocale = lang === 'mr' ? 'mr-in' : lang === 'hi' ? 'hi-in' : 'en-in';
    let best: SpeechSynthesisVoice | null = null;
    let bestScore = -999;

    for (const v of voices) {
      const vLang = (v.lang || '').toLowerCase().replace('_', '-');
      const vName = (v.name || '').toLowerCase();
      let score = 0;

      if (vLang === targetLocale) score += 120;
      else if (vLang.startsWith(`${lang}-`) || vLang === lang) score += 95;
      else if (lang === 'mr' && (vLang === 'hi-in' || vLang.startsWith('hi'))) score += 78;
      else if (lang === 'en' && vLang.startsWith('en')) score += 65;
      else if (vLang.includes('-in')) score += 35;
      else continue;

      if (/natural|neural|online|wavenet|studio/.test(vName)) score += 65;
      if (/google/.test(vName)) score += 55;
      if (/aarohi|swara|neerja|lekha|aditi|heera|kalpana|raveena|ananya|kavya|female|samantha|enhanced|premium/.test(vName)) {
        score += 40;
      }
      if (v.localService) score += 12;

      if (/espeak|festival|eloquence|compact|mbrola|speech\s*dispatcher|pico/.test(vName)) {
        score -= 100;
      }

      if (score > bestScore) {
        bestScore = score;
        best = v;
      }
    }

    return best;
  }

  /**
   * Priority 3 (Offline Native Android TTS via @capacitor-community/text-to-speech,
   * with Web SpeechSynthesis fallback when running in desktop/mobile browsers).
   */
  private async speakNativeOrDeviceOffline(
    speciesId: string,
    text: string,
    lang: Language,
    token: number
  ): Promise<void> {
    const smoothText = text
      .replace(/([^\s,;:.!?।/]+)\s*\/\s*([^\s,;:.!?।/]+)/g, '$1')
      .replace(/\s*\/\s*/g, ', ')
      .replace(/\s*[;—·|]\s*/g, ', ')
      .replace(/,\s*,+/g, ', ')
      .trim();

    if (!smoothText) {
      this.setState({ status: 'idle', activeSpeciesId: null, engine: null });
      return;
    }

    // Native Android / iOS Capacitor TTS Plugin
    let isNative = false;
    try {
      isNative = Capacitor.isNativePlatform();
    } catch {}

    if (isNative) {
      const nativeLocale = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
      this.setState({
        status: 'playing',
        activeSpeciesId: speciesId,
        engine: 'offline_speech',
        isCurrentSavedOffline: false,
        errorMessage: null
      });
      try {
        await TextToSpeech.speak({
          text: smoothText,
          lang: nativeLocale,
          rate: 0.95,
          pitch: 1.0,
          volume: 1.0,
          category: 'ambient'
        });
      } catch {
        // If native TTS fails, fall back cleanly to WebView speechSynthesis below
        if (token === this.playbackToken) {
          this.speakWebSpeechChunked(speciesId, smoothText, lang, token);
        }
        return;
      }
      if (token === this.playbackToken) {
        this.setState({ status: 'idle', activeSpeciesId: null, engine: null });
      }
      return;
    }

    this.speakWebSpeechChunked(speciesId, smoothText, lang, token);
  }

  private speakWebSpeechChunked(
    speciesId: string,
    smoothText: string,
    lang: Language,
    token: number
  ) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.setState({ status: 'idle', activeSpeciesId: null, engine: null });
      return;
    }

    const startSpeaking = () => {
      if (token !== this.playbackToken) return;
      try {
        window.speechSynthesis.cancel();
        const sentences = smoothText
          .split(/(?<=[.!?।])\s+/)
          .map((s) => s.trim())
          .filter((s) => s.length > 0);

        if (sentences.length === 0) {
          this.setState({ status: 'idle', activeSpeciesId: null, engine: null });
          return;
        }

        const targetLocale = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
        const bestVoice = this.pickBestWarmVoice(lang);

        let idx = 0;
        const speakNext = () => {
          if (token !== this.playbackToken) return;
          if (idx >= sentences.length) {
            this.setState({ status: 'idle', activeSpeciesId: null, engine: null });
            return;
          }
          const utter = new SpeechSynthesisUtterance(sentences[idx]);
          utter.lang = bestVoice?.lang || targetLocale;
          utter.rate = 0.89;
          utter.pitch = 0.96;
          utter.volume = 0.96;
          if (bestVoice) utter.voice = bestVoice;
          utter.onend = () => {
            if (token !== this.playbackToken) return;
            idx += 1;
            if (idx >= sentences.length) {
              this.setState({ status: 'idle', activeSpeciesId: null, engine: null });
              return;
            }
            this.offlinePauseTimer = setTimeout(() => {
              this.offlinePauseTimer = null;
              speakNext();
            }, 140);
          };
          utter.onerror = () => {
            if (token === this.playbackToken) {
              this.setState({ status: 'idle', activeSpeciesId: null, engine: null });
            }
          };
          window.speechSynthesis.speak(utter);
        };

        this.setState({
          status: 'playing',
          activeSpeciesId: speciesId,
          engine: 'offline_speech',
          isCurrentSavedOffline: false,
          errorMessage: null
        });
        speakNext();
      } catch {
        if (token === this.playbackToken) {
          this.setState({ status: 'idle', activeSpeciesId: null, engine: null });
        }
      }
    };

    const existingVoices = window.speechSynthesis.getVoices?.() || [];
    if (existingVoices.length > 0) {
      startSpeaking();
    } else {
      let fired = false;
      const go = () => {
        if (fired) return;
        fired = true;
        window.speechSynthesis.removeEventListener?.('voiceschanged', go);
        startSpeaking();
      };
      window.speechSynthesis.addEventListener?.('voiceschanged', go);
      this.offlinePauseTimer = setTimeout(() => {
        this.offlinePauseTimer = null;
        go();
      }, 180);
    }
  }

  /**
   * Diagnostic Test Voice action for Settings: verifies extracted Kore pack, bundled audio,
   * or native offline TTS and reports the exact active source.
   */
  public async playDiagnosticTestVoice(lang: Language): Promise<{
    source: 'extracted_pack' | 'bundled_audio' | 'ai_preview' | 'offline_tts';
    labelMr: string;
    labelEn: string;
  }> {
    this.unlockAudio();
    const sampleSpeciesId = 'madhuca_longifolia';
    const sampleText =
      lang === 'en'
        ? 'Mahua, Madhuca longifolia. A keystone native forest tree of Pench Tiger Reserve.'
        : 'मोह, माधुका लाँगिफोलिया. पेंच व्याघ्र प्रकल्पातील प्रमुख स्थानिक वनवृक्ष.';

    const nativeBytes = await readNativeAudioFileBytes(sampleSpeciesId, lang).catch(() => null);
    const vaultPcm = await getOfflineVoiceClip(sampleSpeciesId, lang, FAVOURITE_VOICE).catch(() => null);
    if (nativeBytes || vaultPcm) {
      await this.speak({ speciesId: sampleSpeciesId, text: sampleText, lang, voiceName: FAVOURITE_VOICE });
      return {
        source: 'extracted_pack',
        labelMr: 'ऑफलाईन Kore AI आवाज पॅक सुरू आहे (100% ऑफलाईन)',
        labelEn: 'Playing from Offline Kore AI Voice Pack (100% Offline)'
      };
    }

    const bundled = await this.tryReadBundledStaticAudio(sampleSpeciesId, lang);
    if (bundled) {
      await this.speak({ speciesId: sampleSpeciesId, text: sampleText, lang, voiceName: FAVOURITE_VOICE });
      return {
        source: 'bundled_audio',
        labelMr: 'अ‍ॅपमधील संग्रहित Kore आवाज सुरू आहे',
        labelEn: 'Playing from Bundled Static Kore Audio'
      };
    }

    await this.speak({ speciesId: sampleSpeciesId, text: sampleText, lang, voiceName: FAVOURITE_VOICE });
    if (!isStandaloneApkMode() && this.state.engine === 'ai_stream') {
      return {
        source: 'ai_preview',
        labelMr: 'AI स्टुडिओ प्रिव्ह्यू Kore आवाज सुरू आहे',
        labelEn: 'Playing Kore AI Voice (Preview Server)'
      };
    }
    return {
      source: 'offline_tts',
      labelMr: 'डिव्हाइस ऑफलाईन TTS आवाज सुरू आहे (AI पॅक डाउनलोड केल्यास Kore आवाज मिळेल)',
      labelEn: 'Playing Native Offline TTS (Download AI Voice Pack ZIP for Kore Voice)'
    };
  }

  public async speak(params: {
    speciesId: string;
    text: string;
    lang: Language;
    voiceName?: AiVoicePersona;
    isAutoStart?: boolean;
  }): Promise<void> {
    const cleanText = String(params.text || '').trim();
    if (!cleanText) return;

    this.stop();
    const token = this.playbackToken;
    const voice: AiVoicePersona = FAVOURITE_VOICE;
    const standaloneApk = isStandaloneApkMode();

    const isOfflineOnly =
      typeof localStorage !== 'undefined' && localStorage.getItem('offline_only_mode') === 'true';
    const isOnline =
      !standaloneApk &&
      (typeof navigator !== 'undefined' ? navigator.onLine && !isOfflineOnly : false);

    const ctx = this.unlockAudio();

    if (ctx && ctx.state === 'suspended') {
      try {
        await Promise.race([
          ctx.resume(),
          new Promise((resolve) => setTimeout(resolve, 180))
        ]);
      } catch {}
    }
    if (token !== this.playbackToken) return;

    const memKey = `${params.speciesId}_${params.lang}_${voice}`;
    const memPcm = this.pcmMemoryCache.get(memKey);
    if (ctx && memPcm && memPcm.byteLength > 200) {
      if (ctx.state === 'suspended' && params.isAutoStart) {
        this.pendingReplayArgs = { speciesId: params.speciesId, text: cleanText, lang: params.lang, voiceName: voice };
        this.setState({ status: 'awaiting_gesture', activeSpeciesId: params.speciesId, engine: 'offline_ai_vault', isCurrentSavedOffline: true });
        this.attachOneTimeGestureResume();
        return;
      }
      this.playCachedPcm(params.speciesId, memPcm, ctx, token, 'offline_ai_vault');
      return;
    }

    // PRIORITY 1A: Extracted Native Android Audio File (`GrassFieldNotebook/ai_audio/<species_id>.wav`)
    const nativeAudioBytes = await readNativeAudioFileBytes(params.speciesId, params.lang).catch(() => null);
    if (token !== this.playbackToken) return;
    if (ctx && nativeAudioBytes && nativeAudioBytes.byteLength > 200) {
      this.pcmMemoryCache.set(memKey, nativeAudioBytes);
      if (ctx.state === 'suspended' && params.isAutoStart) {
        this.pendingReplayArgs = { speciesId: params.speciesId, text: cleanText, lang: params.lang, voiceName: voice };
        this.setState({ status: 'awaiting_gesture', activeSpeciesId: params.speciesId, engine: 'offline_ai_vault', isCurrentSavedOffline: true });
        this.attachOneTimeGestureResume();
        return;
      }
      this.playCachedPcm(params.speciesId, nativeAudioBytes, ctx, token, 'offline_ai_vault');
      return;
    }

    // PRIORITY 1B: IndexedDB Offline AI Voice Vault (strictly Kore persona)
    const vaultPcm = await getOfflineVoiceClip(params.speciesId, params.lang, voice);
    if (token !== this.playbackToken) return;
    if (ctx && vaultPcm && vaultPcm.byteLength > 200) {
      this.pcmMemoryCache.set(memKey, vaultPcm);
      if (ctx.state === 'suspended' && params.isAutoStart) {
        this.pendingReplayArgs = { speciesId: params.speciesId, text: cleanText, lang: params.lang, voiceName: voice };
        this.setState({ status: 'awaiting_gesture', activeSpeciesId: params.speciesId, engine: 'offline_ai_vault', isCurrentSavedOffline: true });
        this.attachOneTimeGestureResume();
        return;
      }
      this.playCachedPcm(params.speciesId, vaultPcm, ctx, token, 'offline_ai_vault');
      return;
    }

    // PRIORITY 2: Bundled Static Audio in `public/bundled-media/audio/<species_id>.wav` (or `.pcm`)
    const bundledAudioBytes = await this.tryReadBundledStaticAudio(params.speciesId, params.lang);
    if (token !== this.playbackToken) return;
    if (ctx && bundledAudioBytes && bundledAudioBytes.byteLength > 200) {
      this.pcmMemoryCache.set(memKey, bundledAudioBytes);
      if (ctx.state === 'suspended' && params.isAutoStart) {
        this.pendingReplayArgs = { speciesId: params.speciesId, text: cleanText, lang: params.lang, voiceName: voice };
        this.setState({ status: 'awaiting_gesture', activeSpeciesId: params.speciesId, engine: 'offline_ai_vault', isCurrentSavedOffline: true });
        this.attachOneTimeGestureResume();
        return;
      }
      this.playCachedPcm(params.speciesId, bundledAudioBytes, ctx, token, 'offline_ai_vault');
      return;
    }

    // PRIORITY 3 (Standalone APK / Offline / Quota Cooldown): Native Android Offline TTS via Capacitor plugin
    if (standaloneApk || !isOnline || !ctx || Date.now() < this.cloudTtsCooldownUntil) {
      if (!standaloneApk && isOnline && Date.now() < this.cloudTtsCooldownUntil) {
        this.setState({ quotaLimited: true });
      }
      void this.speakNativeOrDeviceOffline(params.speciesId, cleanText, params.lang, token);
      return;
    }

    if (ctx.state === 'suspended' && params.isAutoStart) {
      this.pendingReplayArgs = {
        speciesId: params.speciesId,
        text: cleanText,
        lang: params.lang,
        voiceName: voice
      };
      this.setState({
        status: 'awaiting_gesture',
        activeSpeciesId: params.speciesId,
        engine: 'ai_stream',
        isCurrentSavedOffline: false,
        errorMessage: null
      });
      this.attachOneTimeGestureResume();
      return;
    }

    // DESKTOP / AI STUDIO WEB PREVIEW ONLY: Stream Kore HD Voice & persist to Offline Vault
    this.streamFinished = false;
    this.nextStartTime = ctx.currentTime + 0.04;
    this.setState({
      status: 'connecting',
      activeSpeciesId: params.speciesId,
      engine: 'ai_stream',
      isCurrentSavedOffline: false,
      errorMessage: null
    });

    const controller = new AbortController();
    this.abortController = controller;

    try {
      const response = await fetch('/api/encyclopedia/speak-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanText,
          lang: params.lang,
          voiceName: voice,
          cacheId: params.speciesId
        }),
        signal: controller.signal
      });

      if (token !== this.playbackToken) return;

      if (
        response.status === 204 ||
        response.status === 429 ||
        response.headers.get('X-Voice-Fallback') === 'device'
      ) {
        const retrySec = Number(response.headers.get('X-Retry-After-Sec') || 30);
        this.cloudTtsCooldownUntil = Date.now() + Math.min(Math.max(retrySec, 15), 30) * 1000;
        this.setState({ quotaLimited: true });
        void this.speakNativeOrDeviceOffline(params.speciesId, cleanText, params.lang, token);
        return;
      }

      if (!response.ok || !response.body) {
        void this.speakNativeOrDeviceOffline(params.speciesId, cleanText, params.lang, token);
        return;
      }

      const reader = response.body.getReader();
      const collectedChunks: Uint8Array[] = [];
      let carryByte: number | null = null;
      let startedPlayback = false;
      let pendingBuffer: Uint8Array = new Uint8Array(0);
      const MIN_PLAY_BYTES = 9600;

      const appendBytes = (a: Uint8Array, b: Uint8Array): Uint8Array => {
        const out = new Uint8Array(a.byteLength + b.byteLength);
        out.set(a, 0);
        out.set(b, a.byteLength);
        return out;
      };

      const flushPlayable = (force: boolean) => {
        if (pendingBuffer.byteLength < 2) return;
        if (!force && pendingBuffer.byteLength < MIN_PLAY_BYTES) return;
        const evenLen = pendingBuffer.byteLength - (pendingBuffer.byteLength % 2);
        const toPlay = pendingBuffer.slice(0, evenLen);
        pendingBuffer = pendingBuffer.slice(evenLen);

        if (!startedPlayback) {
          startedPlayback = true;
          this.nextStartTime = Math.max(ctx.currentTime + 0.03, this.nextStartTime);
          this.setState({
            status: 'playing',
            activeSpeciesId: params.speciesId,
            engine: 'ai_stream',
            quotaLimited: false,
            errorMessage: null
          });
        }
        this.schedulePcmChunk(toPlay, ctx, token);
      };

      while (true) {
        const { done, value } = await reader.read();
        if (token !== this.playbackToken) {
          try {
            reader.cancel();
          } catch {}
          return;
        }
        if (done) break;
        if (value && value.byteLength > 0) {
          let chunk: Uint8Array = value;
          if (carryByte !== null) {
            const merged = new Uint8Array(chunk.byteLength + 1);
            merged[0] = carryByte;
            merged.set(chunk, 1);
            chunk = merged;
            carryByte = null;
          }
          if (chunk.byteLength % 2 === 1) {
            carryByte = chunk[chunk.byteLength - 1];
            chunk = chunk.slice(0, chunk.byteLength - 1);
          }
          if (chunk.byteLength > 0) {
            collectedChunks.push(chunk);
            pendingBuffer = appendBytes(pendingBuffer, chunk);
            flushPlayable(false);
          }
        }
      }

      if (token !== this.playbackToken) return;
      flushPlayable(true);
      this.streamFinished = true;

      if (!startedPlayback) {
        void this.speakNativeOrDeviceOffline(params.speciesId, cleanText, params.lang, token);
        return;
      }

      const totalBytes = collectedChunks.reduce((sum, c) => sum + c.byteLength, 0);
      if (totalBytes > 200 && totalBytes < 12 * 1024 * 1024) {
        const full = new Uint8Array(totalBytes);
        let offset = 0;
        for (const c of collectedChunks) {
          full.set(c, offset);
          offset += c.byteLength;
        }
        if (this.pcmMemoryCache.size >= 20) {
          const firstKey = this.pcmMemoryCache.keys().next().value;
          if (firstKey) this.pcmMemoryCache.delete(firstKey);
        }
        this.pcmMemoryCache.set(memKey, full);

        void saveOfflineVoiceClip(params.speciesId, params.lang, voice, full).then((saved) => {
          if (saved && token === this.playbackToken) {
            this.setState({ isCurrentSavedOffline: true });
          }
        });
      }

      if (this.activeSources.size === 0) {
        this.setState({ status: 'idle', activeSpeciesId: null, engine: null });
      }
    } catch (err: any) {
      if (token !== this.playbackToken) return;
      if (err?.name === 'AbortError') return;
      void this.speakNativeOrDeviceOffline(params.speciesId, cleanText, params.lang, token);
    }
  }
}

export const aiVoicePlayer = new AiVoicePlayerService();
