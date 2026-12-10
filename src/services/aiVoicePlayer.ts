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
  hasOfflineVoiceClip,
  hydrateOfflineVoiceKeyIndex,
  isOfflineVoiceKeyIndexHydrated,
  hasOfflineVoiceClipSync,
  clearOfflineVoiceKeyIndex
} from './offlineVoiceVault';
import {
  NATIVE_MEDIA_UPDATED_EVENT,
  readNativeAudioFileBytes,
  hasNativeAudioFileSync
} from './nativeStorage';
import {
  fetchCommunitySpeciesAudio,
  isDynamicOrCommunitySpeciesId,
  publishCommunitySpeciesAudio
} from './communitySpeciesAudio';
import { isStandaloneApkMode } from '../config/offlineMediaConfig';
import { AI_VOICE_PCM_SAMPLE_RATE, wavOrPcmToRawPcm } from '../utils/wavAudioHelper';
import {
  formatExpressiveSpeechText,
  splitIntoFluentParagraphChunks
} from '../utils/botanicalSpeechHelper';
import { forestSoundscape } from './forestSoundscape';

export type AiVoicePersona = 'Kore' | 'Puck' | 'Charon';
export type AiVoiceStatus = 'idle' | 'connecting' | 'playing' | 'awaiting_gesture';
export type AiVoiceEngine = 'ai_stream' | 'offline_ai_vault' | 'offline_speech' | null;
export type AiSpeechSpeed = 0.85 | 1 | 1.15;
export type AiBriefingMode = 'full' | 'quick';

export interface AiVoiceSnapshot {
  status: AiVoiceStatus;
  activeSpeciesId: string | null;
  activeSnippetId: string | null;
  activeParagraphIndex: number;
  engine: AiVoiceEngine;
  voicePersona: AiVoicePersona;
  autoPlayEnabled: boolean;
  speechRateMultiplier: AiSpeechSpeed;
  briefingMode: AiBriefingMode;
  isCurrentSavedOffline: boolean;
  quotaLimited: boolean;
  errorMessage: string | null;
}

type Listener = (snapshot: AiVoiceSnapshot) => void;

const AUTO_PLAY_KEY = 'pench_auto_voice_guide_v1';
const VOICE_PERSONA_KEY = 'pench_ai_voice_persona_v1';
const SPEECH_SPEED_KEY = 'pench_voice_speed_mult_v1';
const BRIEFING_MODE_KEY = 'pench_voice_briefing_mode_v1';
const PCM_SAMPLE_RATE = AI_VOICE_PCM_SAMPLE_RATE;
const FAVOURITE_VOICE: AiVoicePersona = 'Kore';

class AiVoicePlayerService {
  private audioCtx: AudioContext | null = null;
  private activeSources: Set<AudioBufferSourceNode> = new Set();
  private activeHtmlAudio: HTMLAudioElement | null = null;
  private activeHtmlAudioUrl: string | null = null;
  private abortController: AbortController | null = null;
  private offlinePauseTimer: ReturnType<typeof setTimeout> | null = null;
  private speechKeepAliveTimer: ReturnType<typeof setInterval> | null = null;
  private nativeVoicesCache: Array<{ voiceURI?: string; name?: string; lang?: string; localService?: boolean }> | null = null;
  private playbackToken = 0;
  private nextStartTime = 0;
  private streamFinished = false;
  private pcmMemoryCache = new Map<string, Uint8Array>();
  private bundledAudioMissCache = new Set<string>();
  private bundledAudioAvailability: 'unknown' | 'available' | 'absent' = 'unknown';
  private listeners = new Set<Listener>();
  private pendingReplayArgs: {
    speciesId: string;
    text: string;
    lang: Language;
    voiceName?: AiVoicePersona;
  } | null = null;
  private gestureHookAttached = false;
  private cloudTtsCooldownUntil = 0;
  private activeLang: Language | null = null;
  private isNativeTtsSpeaking = false;
  private nativeStopPromise: Promise<void> | null = null;

  private state: AiVoiceSnapshot = {
    status: 'idle',
    activeSpeciesId: null,
    activeSnippetId: null,
    activeParagraphIndex: -1,
    engine: null,
    voicePersona: this.readSavedPersona(),
    autoPlayEnabled: this.readSavedAutoPlay(),
    speechRateMultiplier: this.readSavedSpeechSpeed(),
    briefingMode: this.readSavedBriefingMode(),
    isCurrentSavedOffline: false,
    quotaLimited: false,
    errorMessage: null
  };

  constructor() {
    if (typeof window !== 'undefined') {
      // Pre-warm IndexedDB Kore key index + device TTS voices so first tile click plays at 0ms
      void hydrateOfflineVoiceKeyIndex();
      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.getVoices?.();
        } catch {}
      }
      try {
        if (Capacitor.isNativePlatform()) {
          void TextToSpeech.getSupportedVoices()
            .then((res) => {
              if (Array.isArray(res?.voices)) {
                this.nativeVoicesCache = res.voices;
              }
            })
            .catch(() => {});
        }
      } catch {}

      // Pre-probe whether bundled Kore AI clips exist in ./bundled-media/audio/ (APK/AAB) so tile taps never wait on 404s
      void this.probeBundledAudioAvailability();

      window.addEventListener(NATIVE_MEDIA_UPDATED_EVENT, (ev: Event) => {
        const detail = (ev as CustomEvent<{ kind?: string }>).detail;
        if (!detail?.kind || detail.kind === 'audio') {
          this.pcmMemoryCache.clear();
          this.bundledAudioMissCache.clear();
          this.bundledAudioAvailability = 'unknown';
          clearOfflineVoiceKeyIndex();
          void hydrateOfflineVoiceKeyIndex();
          void this.probeBundledAudioAvailability();
        }
      });

      // Smart Auto-Pause: cleanly stop narration if app is minimized, screen locks, or phone call arrives
      const handleAppBackground = () => {
        if (this.state.status === 'playing' || this.state.status === 'connecting') {
          this.stop();
        }
      };
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          handleAppBackground();
        }
      });
      window.addEventListener('pagehide', handleAppBackground);
    }
  }

  private readSavedAutoPlay(): boolean {
    try {
      const raw = localStorage.getItem(AUTO_PLAY_KEY);
      if (raw === null) return true;
      return raw === 'true';
    } catch {
      return true;
    }
  }

  private readSavedSpeechSpeed(): AiSpeechSpeed {
    try {
      const raw = Number(localStorage.getItem(SPEECH_SPEED_KEY));
      if (raw === 0.85 || raw === 1 || raw === 1.15) return raw;
    } catch {}
    return 1;
  }

  private readSavedBriefingMode(): AiBriefingMode {
    try {
      const raw = localStorage.getItem(BRIEFING_MODE_KEY);
      if (raw === 'quick' || raw === 'full') return raw;
    } catch {}
    return 'full';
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
    const prevPlaying = this.state.status === 'playing';
    this.state = { ...this.state, ...partial };
    const nowPlaying = this.state.status === 'playing';
    if (prevPlaying !== nowPlaying) {
      forestSoundscape.setDucked(nowPlaying);
    }
    this.emit();
  }

  public getSnapshot(): AiVoiceSnapshot {
    return { ...this.state };
  }

  public setSpeechRateMultiplier(mult: AiSpeechSpeed) {
    const safe: AiSpeechSpeed = mult === 0.85 || mult === 1.15 ? mult : 1;
    try {
      localStorage.setItem(SPEECH_SPEED_KEY, String(safe));
    } catch {}
    // Live-update any active HTMLAudio / WebAudio BufferSource immediately
    if (this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.playbackRate = safe;
      } catch {}
    }
    this.activeSources.forEach((src) => {
      try {
        src.playbackRate.value = safe;
      } catch {}
    });
    this.setState({ speechRateMultiplier: safe });
  }

  public setBriefingMode(mode: AiBriefingMode) {
    const safe: AiBriefingMode = mode === 'quick' ? 'quick' : 'full';
    try {
      localStorage.setItem(BRIEFING_MODE_KEY, safe);
    } catch {}
    this.setState({ briefingMode: safe });
  }

  public isActiveFor(speciesId: string, lang: Language): boolean {
    return (
      this.state.activeSpeciesId === speciesId &&
      this.activeLang === lang &&
      (this.state.status === 'playing' || this.state.status === 'connecting')
    );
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
   * Zero-Quota Guard: Regular users NEVER call live Gemini TTS APIs.
   * Only checks whether an offline/bundled Kore clip is already saved locally.
   */
  public async prefetchToOfflineVault(
    speciesId: string,
    _text: string,
    lang: Language,
    _voiceName?: AiVoicePersona
  ): Promise<boolean> {
    const already = await getOfflineVoiceClip(speciesId, lang, FAVOURITE_VOICE);
    if (already && already.byteLength > 200) return true;
    const bundled = await this.tryReadBundledStaticAudio(speciesId, lang);
    if (bundled && bundled.byteLength > 200) {
      if (this.state.activeSpeciesId === speciesId) {
        this.setState({ isCurrentSavedOffline: true });
      }
      return true;
    }
    return false;
  }

  /**
   * Unlocks shared AudioContext inside user pointer/click gestures for instant playback.
   */
  public unlockAudio(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    // Eagerly warm device TTS voice list inside user gesture so fallback TTS has 0ms voice-lookup delay
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices?.();
      } catch {}
    }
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
    this.activeLang = null;

    if (this.offlinePauseTimer) {
      clearTimeout(this.offlinePauseTimer);
      this.offlinePauseTimer = null;
    }

    if (this.speechKeepAliveTimer) {
      clearInterval(this.speechKeepAliveTimer);
      this.speechKeepAliveTimer = null;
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
    if (this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.onended = null;
        this.activeHtmlAudio.onerror = null;
        this.activeHtmlAudio.pause();
        this.activeHtmlAudio.src = '';
      } catch {}
      this.activeHtmlAudio = null;
    }
    if (this.activeHtmlAudioUrl) {
      try {
        URL.revokeObjectURL(this.activeHtmlAudioUrl);
      } catch {}
      this.activeHtmlAudioUrl = null;
    }
    this.nextStartTime = 0;
    this.streamFinished = true;

    try {
      if (Capacitor.isNativePlatform() && this.isNativeTtsSpeaking) {
        this.isNativeTtsSpeaking = false;
        const stopTask = TextToSpeech.stop()
          .catch(() => {})
          .finally(() => {
            if (this.nativeStopPromise === stopTask) {
              this.nativeStopPromise = null;
            }
          });
        this.nativeStopPromise = stopTask;
      }
    } catch {}

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {}
    }

    this.setState({
      status: 'idle',
      activeSpeciesId: null,
      activeSnippetId: null,
      activeParagraphIndex: -1,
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
    const rateMult = this.state.speechRateMultiplier || 1;
    source.playbackRate.value = rateMult;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startAt = Math.max(now + 0.02, this.nextStartTime);
    this.nextStartTime = startAt + audioBuffer.duration / rateMult;

    this.activeSources.add(source);
    source.onended = () => {
      this.activeSources.delete(source);
      if (token !== this.playbackToken) return;
      if (this.streamFinished && this.activeSources.size === 0) {
        this.setState({
          status: 'idle',
          activeSpeciesId: null,
          activeSnippetId: null,
          activeParagraphIndex: -1,
          engine: null
        });
      }
    };

    source.start(startAt);
  }

  private detectEncodedAudioMime(bytes: Uint8Array): string | null {
    if (!bytes || bytes.byteLength < 16) return null;
    // MP3: ID3 tag or MPEG frame sync (0xFF 0xE0..0xFF)
    if (
      (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) ||
      (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
    ) {
      return 'audio/mpeg';
    }
    // OGG / Opus: "OggS"
    if (bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) {
      return 'audio/ogg';
    }
    // MP4 / M4A: "ftyp" at offset 4
    if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
      return 'audio/mp4';
    }
    // WebM: EBML header 0x1A 0x45 0xDF 0xA3
    if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
      return 'audio/webm';
    }
    return null;
  }

  private playCachedPcm(
    speciesId: string | null,
    audioBytes: Uint8Array,
    ctx: AudioContext,
    token: number,
    engine: 'ai_stream' | 'offline_ai_vault',
    snippetId: string | null = null
  ) {
    const encodedMime = this.detectEncodedAudioMime(audioBytes);
    if (encodedMime) {
      void this.playCompressedAudioBytes(speciesId, audioBytes, encodedMime, ctx, token, engine, snippetId);
      return;
    }

    const { pcm, sampleRate } = wavOrPcmToRawPcm(audioBytes);
    this.streamFinished = true;
    this.nextStartTime = ctx.currentTime + 0.03;
    this.setState({
      status: 'playing',
      activeSpeciesId: speciesId,
      activeSnippetId: snippetId,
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

  private async playCompressedAudioBytes(
    speciesId: string | null,
    audioBytes: Uint8Array,
    mimeType: string,
    ctx: AudioContext,
    token: number,
    engine: 'ai_stream' | 'offline_ai_vault',
    snippetId: string | null = null
  ): Promise<void> {
    this.streamFinished = true;
    this.setState({
      status: 'playing',
      activeSpeciesId: speciesId,
      activeSnippetId: snippetId,
      engine,
      isCurrentSavedOffline: true,
      quotaLimited: false,
      errorMessage: null
    });

    // Fast path: Web Audio decodeAudioData (works seamlessly across Android WebView & browsers)
    const rateMult = this.state.speechRateMultiplier || 1;
    try {
      const standaloneBuf = audioBytes.slice().buffer;
      const decoded = await ctx.decodeAudioData(standaloneBuf);
      if (token !== this.playbackToken) return;
      const source = ctx.createBufferSource();
      source.buffer = decoded;
      source.playbackRate.value = rateMult;
      source.connect(ctx.destination);
      this.activeSources.add(source);
      source.onended = () => {
        this.activeSources.delete(source);
        if (token !== this.playbackToken) return;
        if (this.activeSources.size === 0) {
          this.setState({
            status: 'idle',
            activeSpeciesId: null,
            activeSnippetId: null,
            activeParagraphIndex: -1,
            engine: null
          });
        }
      };
      source.start(Math.max(ctx.currentTime + 0.02, 0));
      return;
    } catch {
      // Fallback to native HTMLAudioElement Blob URL if decodeAudioData rejects
    }

    if (token !== this.playbackToken) return;
    try {
      const blob = new Blob([audioBytes.slice().buffer], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.playbackRate = rateMult;
      this.activeHtmlAudio = audio;
      this.activeHtmlAudioUrl = url;
      const cleanup = () => {
        if (this.activeHtmlAudio === audio) this.activeHtmlAudio = null;
        if (this.activeHtmlAudioUrl === url) {
          URL.revokeObjectURL(url);
          this.activeHtmlAudioUrl = null;
        }
        if (token === this.playbackToken) {
          this.setState({
            status: 'idle',
            activeSpeciesId: null,
            activeSnippetId: null,
            activeParagraphIndex: -1,
            engine: null
          });
        }
      };
      audio.onended = cleanup;
      audio.onerror = cleanup;
      await audio.play();
    } catch {
      if (token === this.playbackToken) {
        this.setState({
          status: 'idle',
          activeSpeciesId: null,
          activeSnippetId: null,
          activeParagraphIndex: -1,
          engine: null
        });
      }
    }
  }

  /**
   * Startup fast probe: checks once whether `./bundled-media/audio/` Kore AI clips are bundled
   * inside the APK/AAB (takes ~3ms locally). When present, first-tap playback plays genuine Kore AI
   * sound immediately; when absent (dev web preview), skips 404 probes for 0ms instant speech.
   */
  private async probeBundledAudioAvailability(): Promise<void> {
    const sampleUrls = [
      './bundled-media/audio/dichanthium_annulatum.mp3',
      './bundled-media/audio/madhuca_longifolia.mp3',
      './bundled-media/audio/tectona_grandis.mp3',
      './bundled-media/audio/dichanthium_annulatum.wav'
    ];
    try {
      const checks = await Promise.all(
        sampleUrls.map(async (url) => {
          try {
            const res = await fetch(url, {
              method: 'HEAD',
              signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(300) : undefined
            });
            if (!res.ok) return false;
            const ct = (res.headers.get('content-type') || '').toLowerCase();
            return !ct.includes('text/html');
          } catch {
            return false;
          }
        })
      );
      this.bundledAudioAvailability = checks.some(Boolean) ? 'available' : 'absent';
    } catch {
      this.bundledAudioAvailability = 'absent';
    }
  }

  /**
   * Priority 2: Loads bundled static Kore AI audio from `public/bundled-media/audio/`
   * (supports ultra-compact `.mp3`, `.ogg`, `.m4a` as well as legacy `.wav` / `.pcm`).
   */
  private async tryReadBundledStaticAudio(
    speciesId: string,
    lang: Language
  ): Promise<Uint8Array | null> {
    if (this.bundledAudioAvailability === 'absent') return null;

    const safeId = speciesId.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    const cacheKey = `${safeId}::${lang}`;
    if (this.bundledAudioMissCache.has(cacheKey)) return null;

    const candidates: string[] = [];
    if (lang === 'mr') {
      candidates.push(`./bundled-media/audio/${safeId}.mp3`);
      candidates.push(`./bundled-media/audio/${safeId}_mr.mp3`);
      candidates.push(`./bundled-media/audio/${safeId}.wav`);
      candidates.push(`./bundled-media/audio/${safeId}_mr.wav`);
    } else {
      // Strict language isolation: Hindi and English NEVER fall back to Marathi audio
      candidates.push(`./bundled-media/audio/${safeId}_${lang}.mp3`);
      candidates.push(`./bundled-media/audio/${safeId}_${lang}.wav`);
    }

    const results = await Promise.all(
      candidates.map(async (url) => {
        try {
          const res = await fetch(url, {
            signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(320) : undefined
          });
          if (!res.ok) return null;
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (ct.includes('text/html')) return null;
          const buf = await res.arrayBuffer();
          return buf.byteLength > 200 ? new Uint8Array(buf) : null;
        } catch {
          return null;
        }
      })
    );

    const hit = results.find((r) => r !== null) ?? null;
    if (hit) {
      this.bundledAudioAvailability = 'available';
      return hit;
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

  private pickBestWarmVoice(lang: Language, isBotanicalName = false): SpeechSynthesisVoice | null {
    const voices = window.speechSynthesis.getVoices?.() || [];
    if (voices.length === 0) return null;

    const effectiveLang: Language = isBotanicalName ? 'en' : lang;
    const targetLocale =
      effectiveLang === 'mr' ? 'mr-in' : effectiveLang === 'hi' ? 'hi-in' : 'en-in';
    let best: SpeechSynthesisVoice | null = null;
    let bestScore = -999;

    for (const v of voices) {
      const vLang = (v.lang || '').toLowerCase().replace('_', '-');
      const vName = (v.name || '').toLowerCase();
      let score = 0;

      if (isBotanicalName) {
        if (vLang === 'en-in') score += 125;
        else if (vLang === 'en-gb') score += 118;
        else if (vLang === 'en-us') score += 110;
        else if (vLang.startsWith('en')) score += 90;
        else continue;
      } else {
        if (vLang === targetLocale) score += 125;
        else if (vLang.startsWith(`${effectiveLang}-`) || vLang === effectiveLang) score += 98;
        else if (effectiveLang === 'mr' && (vLang === 'hi-in' || vLang.startsWith('hi'))) score += 80;
        else if (effectiveLang === 'en' && vLang.startsWith('en')) score += 68;
        else if (vLang.includes('-in')) score += 35;
        else continue;
      }

      if (/natural|neural|online|wavenet|studio|aria|jenny|sonia/.test(vName)) score += 72;
      if (/google/.test(vName)) score += 60;
      if (
        /aarohi|swara|neerja|lekha|aditi|veena|heera|kalpana|raveena|ananya|kavya|female|samantha|serena|moira|karen|enhanced|premium/.test(
          vName
        )
      ) {
        score += 45;
      }
      if (v.localService) score += 12;

      if (/espeak|festival|eloquence|compact|mbrola|speech\s*dispatcher|pico|robot/.test(vName)) {
        score -= 120;
      }

      if (score > bestScore) {
        bestScore = score;
        best = v;
      }
    }

    return best;
  }

  /**
   * Queries installed native Android/iOS TTS voices once and picks the cleanest
   * offline-capable local voice for Marathi, Hindi, or English (with automatic
   * `mr-IN` -> `hi-IN` fallback if the device lacks a Marathi offline pack).
   */
  private async pickBestNativeVoice(
    lang: Language,
    isBotanicalName = false
  ): Promise<{ locale: string; voiceIndex?: number }> {
    const effectiveLang: Language = isBotanicalName ? 'en' : lang;
    const defaultLocale =
      effectiveLang === 'mr' ? 'mr-IN' : effectiveLang === 'hi' ? 'hi-IN' : 'en-IN';

    try {
      if (!this.nativeVoicesCache) {
        const res = await TextToSpeech.getSupportedVoices();
        this.nativeVoicesCache = Array.isArray(res?.voices) ? res.voices : [];
      }
      const voices = this.nativeVoicesCache;
      if (!voices || voices.length === 0) {
        return { locale: defaultLocale };
      }

      const targetLocale = defaultLocale.toLowerCase();
      let bestIndex: number | undefined;
      let bestLocale = defaultLocale;
      let bestScore = -999;

      const isOfflineNow = typeof navigator !== 'undefined' && !navigator.onLine;

      for (let i = 0; i < voices.length; i++) {
        const v = voices[i];
        const vLang = String(v.lang || '').toLowerCase().replace('_', '-');
        const vName = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
        let score = 0;

        if (isBotanicalName) {
          if (vLang === 'en-in') score += 130;
          else if (vLang === 'en-gb') score += 120;
          else if (vLang === 'en-us') score += 110;
          else if (vLang.startsWith('en')) score += 90;
          else continue;
        } else if (effectiveLang === 'mr') {
          if (vLang === 'mr-in' || vLang === 'mr') score += 140;
          else if (vLang.startsWith('mr-')) score += 125;
          // Reliable Devanagari fallback if device does not have mr-IN voice pack installed
          else if (vLang === 'hi-in' || vLang === 'hi') score += 85;
          else continue;
        } else if (effectiveLang === 'hi') {
          if (vLang === 'hi-in' || vLang === 'hi') score += 140;
          else if (vLang.startsWith('hi-')) score += 125;
          else continue;
        } else {
          if (vLang === targetLocale) score += 140;
          else if (vLang === 'en-gb') score += 118;
          else if (vLang === 'en-us') score += 112;
          else if (vLang.startsWith('en')) score += 90;
          else continue;
        }

        // Strongly prefer offline-ready local voices so playback never stalls without internet
        const isNetworkOnly = /network/.test(vName) && !/local/.test(vName);
        if (v.localService || /local/.test(vName)) {
          score += isOfflineNow ? 90 : 35;
        } else if (isNetworkOnly && isOfflineNow) {
          score -= 110;
        }

        // Prefer clear, warm Google / female documentary voices on Android
        if (/google|neural|natural|wavenet|studio/.test(vName)) score += 40;
        if (/(?:mrf|hia|hid|ena|ene|female|aarohi|swara|neerja|aditi|lekha|veena)/.test(vName)) {
          score += 28;
        }
        if (/espeak|pico|robot|compact/.test(vName)) score -= 120;

        if (score > bestScore) {
          bestScore = score;
          bestIndex = i;
          bestLocale = v.lang ? String(v.lang).replace('_', '-') : defaultLocale;
        }
      }

      if (bestIndex !== undefined) {
        return { locale: bestLocale, voiceIndex: bestIndex };
      }
    } catch {}

    return { locale: defaultLocale };
  }

  /**
   * Priority 3 (Offline Native Android TTS via @capacitor-community/text-to-speech,
   * with Web SpeechSynthesis fallback when running in desktop/mobile browsers).
   * Speaks cohesive FULL PARAGRAPHS fluently with zero choppy mid-sentence cuts,
   * working 100% offline even when no audio ZIP pack is installed.
   */
  private async speakNativeOrDeviceOffline(
    speciesId: string | null,
    text: string,
    lang: Language,
    token: number,
    options?: {
      snippetId?: string | null;
      isBotanicalName?: boolean;
      isAutoStart?: boolean;
      deferAfterCancel?: boolean;
    }
  ): Promise<void> {
    const isBotanicalName = Boolean(options?.isBotanicalName);
    const snippetId = options?.snippetId ?? null;
    const smoothText = formatExpressiveSpeechText(text, lang, isBotanicalName);

    if (!smoothText) {
      this.setState({ status: 'idle', activeSpeciesId: null, activeSnippetId: null, engine: null });
      return;
    }

    // Native Android / iOS Capacitor TTS Plugin
    let isNative = false;
    try {
      isNative = Capacitor.isNativePlatform();
    } catch {}

    if (isNative) {
      const paragraphChunks = splitIntoFluentParagraphChunks(
        smoothText,
        'native_paragraph',
        isBotanicalName
      );
      if (paragraphChunks.length === 0) {
        this.setState({ status: 'idle', activeSpeciesId: null, activeSnippetId: null, engine: null });
        return;
      }

      if (this.nativeStopPromise) {
        await Promise.race([
          this.nativeStopPromise,
          new Promise<void>((resolve) => setTimeout(resolve, 100))
        ]);
        if (token !== this.playbackToken) return;
      }

      const pickedVoice = await this.pickBestNativeVoice(lang, isBotanicalName);
      if (token !== this.playbackToken) return;

      this.setState({
        status: 'playing',
        activeSpeciesId: speciesId,
        activeSnippetId: snippetId,
        activeParagraphIndex: paragraphChunks[0]?.paragraphIndex ?? 0,
        engine: 'offline_speech',
        isCurrentSavedOffline: false,
        errorMessage: null
      });

      this.isNativeTtsSpeaking = true;
      try {
        for (let i = 0; i < paragraphChunks.length; i++) {
          if (token !== this.playbackToken) return;
          const chunk = paragraphChunks[i];

          // Subtle pre-pause right before toxic/safety warnings so the caution stands out clearly
          if (chunk.prePauseMs && chunk.prePauseMs > 0) {
            await new Promise<void>((resolve) => {
              this.offlinePauseTimer = setTimeout(() => {
                this.offlinePauseTimer = null;
                resolve();
              }, chunk.prePauseMs);
            });
            if (token !== this.playbackToken) return;
          }

          if (this.state.activeParagraphIndex !== chunk.paragraphIndex) {
            this.setState({ activeParagraphIndex: chunk.paragraphIndex });
          }

          const speedMult = this.state.speechRateMultiplier || 1;
          const baseRate = isBotanicalName ? 0.85 : 0.95;
          const alertFactor = !isBotanicalName && chunk.isSafetyAlert ? 0.94 : 1;
          const effectiveRate = Math.max(0.65, Math.min(1.4, Number((baseRate * speedMult * alertFactor).toFixed(2))));

          const speakPayload: {
            text: string;
            lang: string;
            rate: number;
            pitch: number;
            volume: number;
            category: string;
            voice?: number;
          } = {
            text: chunk.text,
            lang: pickedVoice.locale,
            rate: effectiveRate,
            pitch: 1.0,
            volume: 1.0,
            category: 'ambient'
          };
          if (typeof pickedVoice.voiceIndex === 'number') {
            speakPayload.voice = pickedVoice.voiceIndex;
          }

          try {
            await TextToSpeech.speak(speakPayload);
          } catch {
            // Retry without explicit voice index (or fallback mr-IN -> hi-IN) before giving up
            const fallbackLocale =
              !isBotanicalName && lang === 'mr' && pickedVoice.locale.toLowerCase().startsWith('mr')
                ? 'hi-IN'
                : pickedVoice.locale;
            await TextToSpeech.speak({
              text: chunk.text,
              lang: fallbackLocale,
              rate: effectiveRate,
              pitch: 1.0,
              volume: 1.0,
              category: 'ambient'
            });
          }

          if (token !== this.playbackToken) return;
          if (i < paragraphChunks.length - 1 && chunk.pauseAfterMs > 0) {
            await new Promise<void>((resolve) => {
              this.offlinePauseTimer = setTimeout(() => {
                this.offlinePauseTimer = null;
                resolve();
              }, chunk.pauseAfterMs);
            });
          }
        }
      } catch {
        // If native TTS fails completely, fall back cleanly to WebView speechSynthesis
        if (token === this.playbackToken) {
          this.isNativeTtsSpeaking = false;
          this.speakWebSpeechChunked(speciesId, smoothText, lang, token, {
            snippetId,
            isBotanicalName,
            isAutoStart: options?.isAutoStart,
            deferAfterCancel: options?.deferAfterCancel
          });
        }
        return;
      } finally {
        if (token === this.playbackToken) {
          this.isNativeTtsSpeaking = false;
        }
      }
      if (token === this.playbackToken) {
        this.setState({
          status: 'idle',
          activeSpeciesId: null,
          activeSnippetId: null,
          activeParagraphIndex: -1,
          engine: null
        });
      }
      return;
    }

    this.speakWebSpeechChunked(speciesId, smoothText, lang, token, {
      snippetId,
      isBotanicalName,
      isAutoStart: options?.isAutoStart,
      deferAfterCancel: options?.deferAfterCancel
    });
  }

  private speakWebSpeechChunked(
    speciesId: string | null,
    smoothText: string,
    lang: Language,
    token: number,
    options?: {
      snippetId?: string | null;
      isBotanicalName?: boolean;
      isAutoStart?: boolean;
      deferAfterCancel?: boolean;
    }
  ) {
    const isBotanicalName = Boolean(options?.isBotanicalName);
    const snippetId = options?.snippetId ?? null;

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.setState({ status: 'idle', activeSpeciesId: null, activeSnippetId: null, engine: null });
      return;
    }

    const clearKeepAlive = () => {
      if (this.speechKeepAliveTimer) {
        clearInterval(this.speechKeepAliveTimer);
        this.speechKeepAliveTimer = null;
      }
    };

    const startSpeaking = () => {
      if (token !== this.playbackToken) return;
      try {
        const stillBusy =
          window.speechSynthesis.speaking || window.speechSynthesis.pending;
        if (stillBusy) {
          window.speechSynthesis.cancel();
        }
        if (window.speechSynthesis.paused) {
          try {
            window.speechSynthesis.resume();
          } catch {}
        }
        const phrases = splitIntoFluentParagraphChunks(smoothText, 'web_sentence', isBotanicalName);

        if (phrases.length === 0) {
          this.setState({ status: 'idle', activeSpeciesId: null, activeSnippetId: null, engine: null });
          return;
        }

        const targetLocale = isBotanicalName
          ? 'en-IN'
          : lang === 'mr'
          ? 'mr-IN'
          : lang === 'hi'
          ? 'hi-IN'
          : 'en-IN';
        const bestVoice = this.pickBestWarmVoice(lang, isBotanicalName);

        // Chrome/Android WebView anti-freeze heartbeat keeps long multi-paragraph speech alive
        clearKeepAlive();
        this.speechKeepAliveTimer = setInterval(() => {
          if (token !== this.playbackToken) {
            clearKeepAlive();
            return;
          }
          try {
            if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
              window.speechSynthesis.resume();
            }
          } catch {}
        }, 7000);

        let idx = 0;
        const speakNext = () => {
          if (token !== this.playbackToken) {
            clearKeepAlive();
            return;
          }
          if (idx >= phrases.length) {
            clearKeepAlive();
            this.setState({
              status: 'idle',
              activeSpeciesId: null,
              activeSnippetId: null,
              activeParagraphIndex: -1,
              engine: null
            });
            return;
          }
          const currentPhrase = phrases[idx];
          const launchUtterance = () => {
            if (token !== this.playbackToken) {
              clearKeepAlive();
              return;
            }
            if (this.state.activeParagraphIndex !== currentPhrase.paragraphIndex) {
              this.setState({ activeParagraphIndex: currentPhrase.paragraphIndex });
            }
            const speedMult = this.state.speechRateMultiplier || 1;
            const baseRate = isBotanicalName ? 0.86 : 0.95;
            const alertFactor = !isBotanicalName && currentPhrase.isSafetyAlert ? 0.94 : 1;
            const effectiveRate = Math.max(0.65, Math.min(1.4, Number((baseRate * speedMult * alertFactor).toFixed(2))));

            const utter = new SpeechSynthesisUtterance(currentPhrase.text);
            utter.lang = bestVoice?.lang || targetLocale;
            utter.rate = effectiveRate;
            utter.pitch = 1.0;
            utter.volume = 1.0;
            if (bestVoice) utter.voice = bestVoice;

            utter.onend = () => {
              if (token !== this.playbackToken) return;
              idx += 1;
              if (idx >= phrases.length) {
                clearKeepAlive();
                this.setState({
                  status: 'idle',
                  activeSpeciesId: null,
                  activeSnippetId: null,
                  activeParagraphIndex: -1,
                  engine: null
                });
                return;
              }
              const pauseMs = currentPhrase.pauseAfterMs || 95;
              this.offlinePauseTimer = setTimeout(() => {
                this.offlinePauseTimer = null;
                speakNext();
              }, pauseMs);
            };

            utter.onerror = (ev) => {
              if (token !== this.playbackToken) return;
              const errCode = String((ev as SpeechSynthesisErrorEvent)?.error || '').toLowerCase();
              if (errCode === 'not-allowed' && options?.isAutoStart && speciesId) {
                clearKeepAlive();
                this.pendingReplayArgs = {
                  speciesId,
                  text: smoothText,
                  lang,
                  voiceName: FAVOURITE_VOICE
                };
                this.setState({
                  status: 'awaiting_gesture',
                  activeSpeciesId: speciesId,
                  activeSnippetId: snippetId,
                  activeParagraphIndex: -1,
                  engine: 'offline_speech'
                });
                this.attachOneTimeGestureResume();
                return;
              }
              if (errCode === 'interrupted' || errCode === 'canceled') {
                clearKeepAlive();
                return;
              }
              // Skip a single failed chunk cleanly rather than crashing the whole narration
              idx += 1;
              if (idx < phrases.length) {
                this.offlinePauseTimer = setTimeout(() => {
                  this.offlinePauseTimer = null;
                  speakNext();
                }, 80);
              } else {
                clearKeepAlive();
                this.setState({
                  status: 'idle',
                  activeSpeciesId: null,
                  activeSnippetId: null,
                  activeParagraphIndex: -1,
                  engine: null
                });
              }
            };

            window.speechSynthesis.speak(utter);
          };

          if (currentPhrase.prePauseMs && currentPhrase.prePauseMs > 0) {
            this.offlinePauseTimer = setTimeout(() => {
              this.offlinePauseTimer = null;
              launchUtterance();
            }, currentPhrase.prePauseMs);
          } else {
            launchUtterance();
          }
        };

        this.setState({
          status: 'playing',
          activeSpeciesId: speciesId,
          activeSnippetId: snippetId,
          activeParagraphIndex: phrases[0]?.paragraphIndex ?? 0,
          engine: 'offline_speech',
          isCurrentSavedOffline: false,
          errorMessage: null
        });
        // Avoid Chrome/WebView bug where cancel() + speak() on the same tick silently drops the new utterance
        if (options?.deferAfterCancel || stillBusy) {
          this.offlinePauseTimer = setTimeout(() => {
            this.offlinePauseTimer = null;
            speakNext();
          }, 35);
        } else {
          speakNext();
        }
      } catch {
        clearKeepAlive();
        if (token === this.playbackToken) {
          this.setState({
            status: 'idle',
            activeSpeciesId: null,
            activeSnippetId: null,
            activeParagraphIndex: -1,
            engine: null
          });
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
      }, 60);
    }
  }

  /**
   * Tap-to-Speak for any specific species content snippet (botanical name, section,
   * bullet point, quick fact, etc.).
   * - Tapping the currently active snippet toggles playback off cleanly.
   * - Online Web Preview uses the strictly locked favourite Kore AI voice & caches
   *   permanently in IndexedDB so repeat taps play in 0ms offline.
   * - Standalone APK / Offline mode uses warm, melodic documentary TTS prosody.
   */
  public async speakSnippet(params: {
    snippetId: string;
    text: string;
    lang: Language;
    isBotanicalName?: boolean;
  }): Promise<void> {
    const rawText = String(params.text || '').trim();
    if (!rawText) return;

    // Tap again on the same active snippet -> stop cleanly
    if (
      this.state.activeSnippetId === params.snippetId &&
      (this.state.status === 'playing' || this.state.status === 'connecting')
    ) {
      this.stop();
      return;
    }

    const wasWebSpeechActive =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      (window.speechSynthesis.speaking || window.speechSynthesis.pending);

    this.stop();
    const token = this.playbackToken;
    const voice: AiVoicePersona = FAVOURITE_VOICE;
    const isBotanicalName = Boolean(params.isBotanicalName);
    const speechLang: Language = isBotanicalName ? 'en' : params.lang;
    const expressiveText = formatExpressiveSpeechText(rawText, params.lang, isBotanicalName);
    if (!expressiveText) return;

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
          new Promise((resolve) => setTimeout(resolve, 160))
        ]);
      } catch {}
    }
    if (token !== this.playbackToken) return;

    const memKey = `snip_${params.snippetId}_${speechLang}_${voice}`;
    const memPcm = this.pcmMemoryCache.get(memKey);
    if (ctx && memPcm && memPcm.byteLength > 200) {
      this.playCachedPcm(null, memPcm, ctx, token, 'offline_ai_vault', params.snippetId);
      return;
    }

    // Check IndexedDB offline Kore vault for previously spoken snippets
    const vaultPcm = await getOfflineVoiceClip(params.snippetId, speechLang, voice).catch(() => null);
    if (token !== this.playbackToken) return;
    if (ctx && vaultPcm && vaultPcm.byteLength > 200) {
      this.pcmMemoryCache.set(memKey, vaultPcm);
      this.playCachedPcm(null, vaultPcm, ctx, token, 'offline_ai_vault', params.snippetId);
      return;
    }

    // ZERO-QUOTA PROTECTION: Never hit live Gemini TTS for snippets — use instant 100% offline warm voice!
    void this.speakNativeOrDeviceOffline(null, rawText, params.lang, token, {
      snippetId: params.snippetId,
      isBotanicalName,
      deferAfterCancel: wasWebSpeechActive
    });
  }

  /**
   * Diagnostic Test Voice action for Settings: verifies extracted Kore pack, bundled audio,
   * or native offline TTS and reports the exact active source.
   */
  public async playDiagnosticTestVoice(lang: Language): Promise<{
    source: 'extracted_pack' | 'bundled_audio' | 'ai_preview' | 'offline_tts';
    labelMr: string;
    labelHi: string;
    labelEn: string;
  }> {
    this.unlockAudio();
    const sampleSpeciesId = 'madhuca_longifolia';
    const sampleText =
      lang === 'en'
        ? 'Mahua, Madhuca longifolia. A keystone native forest tree of Pench Tiger Reserve.'
        : lang === 'hi'
        ? 'महुआ, वैज्ञानिक नाम Madhuca longifolia। पेंच टाइगर रिजर्व का प्रमुख स्थानीय वन वृक्ष है।'
        : 'मोह, शास्त्रीय नाव Madhuca longifolia. पेंच व्याघ्र प्रकल्पातील प्रमुख स्थानिक वनवृक्ष.';

    const nativeBytes = await readNativeAudioFileBytes(sampleSpeciesId, lang).catch(() => null);
    const vaultPcm = await getOfflineVoiceClip(sampleSpeciesId, lang, FAVOURITE_VOICE).catch(() => null);
    if (nativeBytes || vaultPcm) {
      await this.speak({ speciesId: sampleSpeciesId, text: sampleText, lang, voiceName: FAVOURITE_VOICE });
      return {
        source: 'extracted_pack',
        labelMr: 'ऑफलाईन Kore AI आवाज पॅक सुरू आहे (100% ऑफलाईन)',
        labelHi: 'ऑफलाइन Kore AI ऑडियो पैक चालू है (100% ऑफलाइन)',
        labelEn: 'Playing from Offline Kore AI Voice Pack (100% Offline)'
      };
    }

    const bundled = await this.tryReadBundledStaticAudio(sampleSpeciesId, lang);
    if (bundled) {
      await this.speak({ speciesId: sampleSpeciesId, text: sampleText, lang, voiceName: FAVOURITE_VOICE });
      return {
        source: 'bundled_audio',
        labelMr: 'अ‍ॅपमधील संग्रहित Kore आवाज सुरू आहे',
        labelHi: 'ऐप में संग्रहित Kore ऑडियो चालू है',
        labelEn: 'Playing from Bundled Static Kore Audio'
      };
    }

    await this.speak({ speciesId: sampleSpeciesId, text: sampleText, lang, voiceName: FAVOURITE_VOICE });
    if (!isStandaloneApkMode() && this.state.engine === 'ai_stream') {
      return {
        source: 'ai_preview',
        labelMr: 'AI स्टुडिओ प्रिव्ह्यू Kore आवाज सुरू आहे',
        labelHi: 'AI प्रीव्यू सर्वर से Kore आवाज़ चालू है',
        labelEn: 'Playing Kore AI Voice (Preview Server)'
      };
    }
    return {
      source: 'offline_tts',
      labelMr: 'डिव्हाइस ऑफलाईन TTS आवाज सुरू आहे (AI पॅक डाउनलोड केल्यास Kore आवाज मिळेल)',
      labelHi: 'डिवाइस ऑफलाइन TTS आवाज़ चालू है (AI पैक डाउनलोड करने पर Kore आवाज़ मिलेगी)',
      labelEn: 'Playing Native Offline TTS (Download AI Voice Pack ZIP for Kore Voice)'
    };
  }

  public async speak(params: {
    speciesId: string;
    text: string;
    lang: Language;
    voiceName?: AiVoicePersona;
    isAutoStart?: boolean;
    isQuickMode?: boolean;
  }): Promise<void> {
    const cleanText = String(params.text || '').trim();
    if (!cleanText) return;

    const wasWebSpeechActive =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      (window.speechSynthesis.speaking || window.speechSynthesis.pending);

    this.stop();
    const token = this.playbackToken;
    this.activeLang = params.lang;
    const voice: AiVoicePersona = FAVOURITE_VOICE;
    const isQuick = Boolean(params.isQuickMode);

    const isOfflineOnly =
      typeof localStorage !== 'undefined' && localStorage.getItem('offline_only_mode') === 'true';
    const hasNetwork = typeof navigator !== 'undefined' ? navigator.onLine && !isOfflineOnly : false;

    const ctx = this.unlockAudio();
    const memKey = `${params.speciesId}_${params.lang}_${voice}`;

    // Quick ID mode speaks the concise 15-second summary directly offline (never plays full 60s cached clip)
    if (isQuick) {
      this.setState({
        status: 'playing',
        activeSpeciesId: params.speciesId,
        activeSnippetId: null,
        activeParagraphIndex: 0,
        engine: 'offline_speech',
        isCurrentSavedOffline: false,
        errorMessage: null
      });
      void this.speakNativeOrDeviceOffline(params.speciesId, cleanText, params.lang, token, {
        isAutoStart: params.isAutoStart,
        deferAfterCancel: wasWebSpeechActive
      });
      return;
    }

    // FAST PATH 0 (0ms Synchronous): Already decoded/cached in memory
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

    // FAST PATH 1 (0ms Synchronous): Only skip straight to device TTS when we KNOW
    // there is no extracted native Kore file, no IndexedDB Kore clip, AND no bundled Kore audio pack
    const hasNativeSync = hasNativeAudioFileSync(params.speciesId, params.lang);
    const vaultHydrated = isOfflineVoiceKeyIndexHydrated();
    const hasVaultSync = vaultHydrated
      ? hasOfflineVoiceClipSync(params.speciesId, params.lang, voice)
      : false;
    const mightHaveBundled =
      this.bundledAudioAvailability !== 'absent' &&
      !this.bundledAudioMissCache.has(
        `${params.speciesId.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase()}::${params.lang}`
      );

    if (!hasNativeSync && vaultHydrated && !hasVaultSync && !mightHaveBundled) {
      // Mark active immediately so SpeciesDetail handoff knows playback has already started
      this.setState({
        status: 'playing',
        activeSpeciesId: params.speciesId,
        activeSnippetId: null,
        activeParagraphIndex: 0,
        engine: 'offline_speech',
        isCurrentSavedOffline: false,
        errorMessage: null
      });
      void this.speakNativeOrDeviceOffline(params.speciesId, cleanText, params.lang, token, {
        isAutoStart: params.isAutoStart,
        deferAfterCancel: wasWebSpeechActive
      });

      // Non-blocking background check: cache any cloud community Kore clip for next tap
      if (hasNetwork) {
        void fetchCommunitySpeciesAudio(params.speciesId, params.lang)
          .then((cloudKoreWav) => {
            if (cloudKoreWav && cloudKoreWav.byteLength > 200) {
              this.pcmMemoryCache.set(memKey, cloudKoreWav);
            }
          })
          .catch(() => {});
      }
      return;
    }

    // Mark connecting immediately while local Kore AI bytes load (~3-12ms from APK/IndexedDB/Native)
    this.setState({
      status: 'connecting',
      activeSpeciesId: params.speciesId,
      activeSnippetId: null,
      engine: 'offline_ai_vault',
      errorMessage: null
    });

    if (ctx && ctx.state === 'suspended') {
      try {
        await Promise.race([
          ctx.resume(),
          new Promise((resolve) => setTimeout(resolve, 90))
        ]);
      } catch {}
    }
    if (token !== this.playbackToken) return;

    // PRIORITY 1A: Extracted Native Android Audio File (`GrassFieldNotebook/ai_audio/<species_id>.wav`)
    if (hasNativeSync) {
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
    }

    // PRIORITY 1B: IndexedDB Offline AI Voice Vault (strictly Kore persona)
    if (!vaultHydrated || hasVaultSync) {
      const vaultPcm = await getOfflineVoiceClip(params.speciesId, params.lang, voice).catch(() => null);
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
    }

    // PRIORITY 1C: Bundled Static Kore AI Audio inside the APK/AAB (`./bundled-media/audio/<species_id>.mp3`)
    if (mightHaveBundled) {
      const bundledBytes = await this.tryReadBundledStaticAudio(params.speciesId, params.lang).catch(() => null);
      if (token !== this.playbackToken) return;
      if (ctx && bundledBytes && bundledBytes.byteLength > 200) {
        this.pcmMemoryCache.set(memKey, bundledBytes);
        void saveOfflineVoiceClip(params.speciesId, params.lang, voice, bundledBytes).catch(() => {});
        if (ctx.state === 'suspended' && params.isAutoStart) {
          this.pendingReplayArgs = { speciesId: params.speciesId, text: cleanText, lang: params.lang, voiceName: voice };
          this.setState({ status: 'awaiting_gesture', activeSpeciesId: params.speciesId, engine: 'offline_ai_vault', isCurrentSavedOffline: true });
          this.attachOneTimeGestureResume();
          return;
        }
        this.playCachedPcm(params.speciesId, bundledBytes, ctx, token, 'offline_ai_vault');
        return;
      }
    }

    // PRIORITY 2: Instant Offline Native Android TTS / Browser SpeechSynthesis (never block on Firestore!)
    void this.speakNativeOrDeviceOffline(params.speciesId, cleanText, params.lang, token, {
      isAutoStart: params.isAutoStart,
      deferAfterCancel: wasWebSpeechActive
    });

    // Background prefetch for next tap
    if (hasNetwork) {
      void fetchCommunitySpeciesAudio(params.speciesId, params.lang)
        .then((cloudKoreWav) => {
          if (cloudKoreWav && cloudKoreWav.byteLength > 200) {
            this.pcmMemoryCache.set(memKey, cloudKoreWav);
          }
        })
        .catch(() => {});
    }
  }
}

export const aiVoicePlayer = new AiVoicePlayerService();
