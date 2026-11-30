import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Mail,
  ShieldCheck,
  Lock,
  Unlock,
  Volume2,
  Image as ImageIcon,
  Link2,
  Activity,
  Download,
  Pause,
  Play,
  RotateCcw,
  Save,
  Trash2,
  Loader2,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowLeft,
  Award
} from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import { PenchTigerReserveLogo } from './PenchTigerReserveLogo';
import { APP_VERSION } from '../services/mobileAppCapabilities';
import {
  DEFAULT_AUDIO_PACK_ZIP_URL,
  DEFAULT_PHOTO_PACK_ZIP_URL,
  getAudioPackZipUrl,
  getPhotoPackZipUrl,
  isAdminWebPreviewMode,
  resetPackZipUrls,
  setAudioPackZipUrl,
  setPhotoPackZipUrl
} from '../config/offlineMediaConfig';
import {
  AdminAudioExportController,
  AdminAudioExportProgress,
  startAdminAudioZipExport
} from '../services/adminAudioExporter';
import {
  AdminPhotoExportController,
  AdminPhotoExportProgress,
  startAdminPhotoZipExport
} from '../services/adminPhotoExporter';
import { offlineCacheService } from '../services/offlineCacheService';

interface AboutDialogModalProps {
  allSpecies: GrassSpecies[];
  currentLang: Language;
  onClose: () => void;
  onOpenMonitor?: () => void;
  onPhotosUpdated?: () => void;
}

const ADMIN_SHA256 = '2cd427dcaeb6924b0a31a907da73234d610acf9d1cf99fac1f3b8869558b5f92';
const ADMIN_FNV_HEX = '6084d9a9';
const ADMIN_DJB_HEX = '1e4a4317';

async function verifyPasscode(input: string): Promise<boolean> {
  const value = input.trim();
  if (!value) return false;
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const encoded = new TextEncoder().encode(value);
      const digest = await crypto.subtle.digest('SHA-256', encoded);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return hex === ADMIN_SHA256;
    }
  } catch {}
  let h1 = 2166136261 >>> 0;
  let h2 = 5381 >>> 0;
  for (let i = 0; i < value.length; i++) {
    const c = value.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = (((h2 << 5) + h2) + c) >>> 0;
  }
  return h1.toString(16) === ADMIN_FNV_HEX && h2.toString(16) === ADMIN_DJB_HEX;
}

type ModalStage = 'about' | 'privacy' | 'passcode' | 'admin';
type AdminTab = 'audio' | 'photos' | 'urls' | 'system';

export const AboutDialogModal: React.FC<AboutDialogModalProps> = ({
  allSpecies,
  currentLang,
  onClose,
  onOpenMonitor,
  onPhotosUpdated
}) => {
  const [stage, setStage] = useState<ModalStage>('about');
  const [passInput, setPassInput] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [passError, setPassError] = useState(false);
  const [adminTab, setAdminTab] = useState<AdminTab>('audio');

  // Admin: ZIP Exporters
  const audioExportCtrlRef = useRef<AdminAudioExportController | null>(null);
  const [audioExportProgress, setAudioExportProgress] = useState<AdminAudioExportProgress | null>(null);
  const photoExportCtrlRef = useRef<AdminPhotoExportController | null>(null);
  const [photoExportProgress, setPhotoExportProgress] = useState<AdminPhotoExportProgress | null>(null);

  // Admin: Pack URLs
  const [audioUrlInput, setAudioUrlInput] = useState<string>(() => getAudioPackZipUrl());
  const [photoUrlInput, setPhotoUrlInput] = useState<string>(() => getPhotoPackZipUrl());
  const [urlSavedMsg, setUrlSavedMsg] = useState('');

  // Admin: System Cache Reset
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [cacheMsg, setCacheMsg] = useState('');

  const canExportPacks = isAdminWebPreviewMode();

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
      audioExportCtrlRef.current?.cancel();
      photoExportCtrlRef.current?.cancel();
    };
  }, [onClose]);

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await verifyPasscode(passInput);
    if (ok) {
      setPassInput('');
      setPassError(false);
      setStage('admin');
    } else {
      setPassError(true);
    }
  };

  const handleStartAudioExport = () => {
    audioExportCtrlRef.current?.cancel();
    audioExportCtrlRef.current = startAdminAudioZipExport({
      speciesList: allSpecies,
      languages: ['mr', 'en'],
      onProgress: (prog) => setAudioExportProgress(prog)
    });
  };

  const handleStartPhotoExport = () => {
    photoExportCtrlRef.current?.cancel();
    photoExportCtrlRef.current = startAdminPhotoZipExport({
      speciesList: allSpecies,
      onProgress: (prog) => setPhotoExportProgress(prog)
    });
  };

  const handleSaveUrls = () => {
    setAudioUrlInput(setAudioPackZipUrl(audioUrlInput));
    setPhotoUrlInput(setPhotoPackZipUrl(photoUrlInput));
    setUrlSavedMsg('Saved');
    setTimeout(() => setUrlSavedMsg(''), 2200);
  };

  const handleResetUrls = () => {
    resetPackZipUrls();
    setAudioUrlInput(DEFAULT_AUDIO_PACK_ZIP_URL);
    setPhotoUrlInput(DEFAULT_PHOTO_PACK_ZIP_URL);
    setUrlSavedMsg('Restored defaults');
    setTimeout(() => setUrlSavedMsg(''), 2200);
  };

  const handleClearCaches = async () => {
    setIsClearingCache(true);
    setCacheMsg('');
    try {
      await offlineCacheService.clearOfflineCache();
      onPhotosUpdated?.();
      setCacheMsg('Cleared');
    } catch {
      setCacheMsg('Error');
    } finally {
      setIsClearingCache(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="About"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-[28px] bg-[#081F15] border border-white/14 shadow-[0_24px_64px_rgba(0,0,0,0.65)] text-white overflow-hidden">
        {/* Compact Dialog Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            {stage !== 'about' && (
              <button
                type="button"
                onClick={() => {
                  setStage('about');
                  setPassError(false);
                  setPassInput('');
                }}
                aria-label="Back"
                className="w-8 h-8 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] flex items-center justify-center text-emerald-100 cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display-atlas text-base font-semibold tracking-tight text-white truncate">
              {stage === 'about'
                ? currentLang === 'mr'
                  ? 'अ‍ॅप माहिती'
                  : currentLang === 'hi'
                  ? 'ऐप परिचय'
                  : 'About'
                : stage === 'privacy'
                ? currentLang === 'mr'
                  ? 'गोपनीयता'
                  : currentLang === 'hi'
                  ? 'गोपनीयता'
                  : 'Privacy'
                : stage === 'passcode'
                ? 'Unlock'
                : 'Control Panel'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] flex items-center justify-center text-emerald-100 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* STAGE 1: Clean About View */}
        {stage === 'about' && (
          <div className="p-5 space-y-5">
            <div className="flex flex-col items-center text-center space-y-2.5 pt-1">
              <div className="p-2 rounded-full bg-white/[0.04] border border-emerald-400/20">
                <PenchTigerReserveLogo size={64} />
              </div>
              <div data-no-dom-translate="true">
                <h3 className="font-display-atlas text-base font-bold text-white">
                  Pench Flora &amp; Grassland Field Atlas
                </h3>
                <p className="text-xs text-emerald-200/65 mt-0.5 tabular-nums">
                  v{APP_VERSION} · {allSpecies.length} Species
                </p>
              </div>
            </div>

            {/* Concise Attribution Block */}
            <div
              data-no-dom-translate="true"
              className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-2.5 text-center"
            >
              <div className="inline-flex items-center justify-center gap-1.5 text-emerald-300">
                <Award className="w-4 h-4 shrink-0" />
                <span className="text-xs font-semibold text-emerald-100">
                  Compiled and designed by Govind Mendhe
                </span>
              </div>
              <p className="text-xs text-emerald-200/75">
                Forest Guard, Pench Tiger Reserve
              </p>
              <a
                href="mailto:govind.mendhe@gmail.com"
                className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-300 hover:text-emerald-200 transition-colors pt-1"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>govind.mendhe@gmail.com</span>
              </a>
            </div>

            {/* Minimal Bottom Actions Row (Privacy + Discreet Unlabelled Lock Icon) */}
            <div className="flex items-center justify-between pt-1 border-t border-white/10">
              <button
                type="button"
                onClick={() => setStage('privacy')}
                className="min-h-[38px] px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-emerald-100 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                <span>
                  {currentLang === 'mr'
                    ? 'गोपनीयता'
                    : currentLang === 'hi'
                    ? 'गोपनीयता'
                    : 'Privacy'}
                </span>
              </button>

              {/* Subtle unlabelled lock trigger — zero text hint for regular users */}
              <button
                type="button"
                onClick={() => {
                  setPassInput('');
                  setPassError(false);
                  setStage('passcode');
                }}
                aria-label="Restricted access"
                className="w-9 h-9 rounded-xl text-emerald-100/25 hover:text-emerald-200/70 hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2: Concise Privacy View */}
        {stage === 'privacy' && (
          <div className="p-5 space-y-4 text-xs text-emerald-100/85 leading-relaxed">
            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p>
                  {currentLang === 'mr'
                    ? 'कोणतेही लॉगिन, वैयक्तिक माहिती किंवा जाहिराती नाहीत.'
                    : currentLang === 'hi'
                    ? 'कोई लॉगिन, व्यक्तिगत डेटा या विज्ञापन नहीं।'
                    : 'Zero login required, zero ads, and no personal data collection.'}
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p>
                  {currentLang === 'mr'
                    ? 'ऑफलाईन फोटो व आवाज फाईल्स केवळ तुमच्या फोन स्टोरेजमध्ये (GrassFieldNotebook/) साठवल्या जातात.'
                    : currentLang === 'hi'
                    ? 'ऑफ़लाइन फोटो और ऑडियो केवल आपके फ़ोन स्टोरेज में सहेजे जाते हैं।'
                    : 'Offline photo and audio packs are stored locally inside app storage (GrassFieldNotebook/).'}
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p>
                  {currentLang === 'mr'
                    ? 'शैक्षणिक व वनक्षेत्रीय अभ्यासासाठी स्वतंत्र अ‍ॅप.'
                    : currentLang === 'hi'
                    ? 'शैक्षणिक व वन क्षेत्र अध्ययन के लिए स्वतंत्र ऐप।'
                    : 'Independent educational botanical field atlas for forestry and biodiversity study.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 3: Hidden Passcode Entry Dialog (Zero Hints) */}
        {stage === 'passcode' && (
          <form onSubmit={handleUnlockSubmit} className="p-5 space-y-4" data-no-dom-translate="true">
            <div className="flex flex-col items-center text-center gap-2 py-1">
              <div className="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/12 flex items-center justify-center text-emerald-300">
                <Lock className="w-5 h-5" />
              </div>
            </div>

            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={passInput}
                onChange={(e) => {
                  setPassInput(e.target.value);
                  setPassError(false);
                }}
                autoFocus
                autoComplete="off"
                placeholder="••••••••"
                className={`w-full min-h-[44px] pl-4 pr-11 rounded-2xl bg-white/[0.07] border text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:ring-2 transition-colors ${
                  passError
                    ? 'border-rose-400/70 focus:ring-rose-400'
                    : 'border-white/15 focus:ring-emerald-400'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-emerald-200/70 hover:text-white cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {passError && (
              <p className="text-xs text-rose-300 text-center font-medium">
                Incorrect password
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#041E11] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Unlock className="w-4 h-4" />
              <span>Unlock</span>
            </button>
          </form>
        )}

        {/* STAGE 4: Unlocked Admin Control Panel (Hidden until passcode verified) */}
        {stage === 'admin' && (
          <div className="p-4 sm:p-5 space-y-4 max-h-[75vh] overflow-y-auto" data-no-dom-translate="true">
            {/* Symbolic 4-Tab Bar */}
            <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-white/[0.06] border border-white/10">
              {(
                [
                  { id: 'audio', label: 'Audio', icon: Volume2 },
                  { id: 'photos', label: 'Photos', icon: ImageIcon },
                  { id: 'urls', label: 'URLs', icon: Link2 },
                  { id: 'system', label: 'System', icon: Activity }
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = adminTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAdminTab(tab.id)}
                    className={`min-h-[40px] rounded-xl text-xs font-semibold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-500 text-[#041E11]'
                        : 'text-emerald-100/75 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Audio ZIP Exporter */}
            {adminTab === 'audio' && (
              <div className="space-y-3">
                <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">AI Audio ZIP (Kore WAV)</span>
                    <span className="text-xs font-mono text-emerald-300 tabular-nums">
                      {allSpecies.length} species
                    </span>
                  </div>

                  {!canExportPacks ? (
                    <p className="text-xs text-amber-200/85">
                      Run exporter in desktop web preview to build grass-ai-audio-pack.zip.
                    </p>
                  ) : (
                    <>
                      {audioExportProgress && (
                        <div className="space-y-1.5 rounded-xl bg-black/35 border border-white/10 p-3 text-xs">
                          <div className="flex items-center justify-between font-semibold">
                            <span className="tabular-nums">
                              {audioExportProgress.completed} / {audioExportProgress.total}
                            </span>
                            <span className="font-mono text-amber-300 tabular-nums">
                              {audioExportProgress.percent}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-white/12 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-amber-400 rounded-full transition-all"
                              style={{ width: `${Math.max(3, Math.min(100, audioExportProgress.percent))}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-emerald-100/75 truncate">
                            {audioExportProgress.message}
                          </p>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        {!audioExportProgress ||
                        ['idle', 'done', 'cancelled', 'error'].includes(audioExportProgress.status) ? (
                          <button
                            type="button"
                            onClick={handleStartAudioExport}
                            className="flex-1 min-h-[42px] px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1A1202] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                            <span>Export Audio ZIP</span>
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                audioExportProgress.status === 'paused'
                                  ? audioExportCtrlRef.current?.resume()
                                  : audioExportCtrlRef.current?.pause()
                              }
                              className="flex-1 min-h-[40px] px-3 rounded-xl bg-white/12 hover:bg-white/20 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              {audioExportProgress.status === 'paused' ? (
                                <Play className="w-3.5 h-3.5" />
                              ) : (
                                <Pause className="w-3.5 h-3.5" />
                              )}
                              <span>{audioExportProgress.status === 'paused' ? 'Resume' : 'Pause'}</span>
                            </button>
                            {audioExportProgress.succeeded > 0 && (
                              <button
                                type="button"
                                onClick={() => void audioExportCtrlRef.current?.downloadCurrentZip()}
                                className="min-h-[40px] px-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Partial</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => audioExportCtrlRef.current?.cancel()}
                              className="min-h-[40px] px-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Tab 2: HD Photos ZIP Exporter */}
            {adminTab === 'photos' && (
              <div className="space-y-3">
                <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">HD Photos ZIP (1200px JPEG)</span>
                    <span className="text-xs font-mono text-emerald-300 tabular-nums">
                      {allSpecies.length} species
                    </span>
                  </div>

                  {!canExportPacks ? (
                    <p className="text-xs text-amber-200/85">
                      Run exporter in desktop web preview to build grass-hd-photos-pack.zip.
                    </p>
                  ) : (
                    <>
                      {photoExportProgress && (
                        <div className="space-y-1.5 rounded-xl bg-black/35 border border-white/10 p-3 text-xs">
                          <div className="flex items-center justify-between font-semibold">
                            <span className="tabular-nums">
                              {photoExportProgress.packed} / {photoExportProgress.total}
                            </span>
                            <span className="font-mono text-emerald-300 tabular-nums">
                              {photoExportProgress.percent}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-white/12 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-400 rounded-full transition-all"
                              style={{ width: `${Math.max(3, Math.min(100, photoExportProgress.percent))}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-emerald-100/75 truncate">
                            {photoExportProgress.message}
                          </p>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        {!photoExportProgress ||
                        ['idle', 'done', 'cancelled', 'error'].includes(photoExportProgress.status) ? (
                          <button
                            type="button"
                            onClick={handleStartPhotoExport}
                            className="flex-1 min-h-[42px] px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041E11] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                            <span>Export Photos ZIP</span>
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                photoExportProgress.status === 'paused'
                                  ? photoExportCtrlRef.current?.resume()
                                  : photoExportCtrlRef.current?.pause()
                              }
                              className="flex-1 min-h-[40px] px-3 rounded-xl bg-white/12 hover:bg-white/20 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              {photoExportProgress.status === 'paused' ? (
                                <Play className="w-3.5 h-3.5" />
                              ) : (
                                <Pause className="w-3.5 h-3.5" />
                              )}
                              <span>{photoExportProgress.status === 'paused' ? 'Resume' : 'Pause'}</span>
                            </button>
                            {photoExportProgress.succeeded > 0 && (
                              <button
                                type="button"
                                onClick={() => void photoExportCtrlRef.current?.downloadCurrentZip()}
                                className="min-h-[40px] px-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Partial</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => photoExportCtrlRef.current?.cancel()}
                              className="min-h-[40px] px-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Tab 3: Cloud ZIP Pack URLs */}
            {adminTab === 'urls' && (
              <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-4 space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="block font-semibold text-emerald-200">Audio ZIP URL</label>
                  <input
                    type="url"
                    value={audioUrlInput}
                    onChange={(e) => setAudioUrlInput(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-black/30 border border-white/15 text-white font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-emerald-200">Photos ZIP URL</label>
                  <input
                    type="url"
                    value={photoUrlInput}
                    onChange={(e) => setPhotoUrlInput(e.target.value)}
                    className="w-full min-h-[40px] px-3 rounded-xl bg-black/30 border border-white/15 text-white font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleResetUrls}
                    className="min-h-[38px] px-3 rounded-xl bg-white/10 hover:bg-white/18 text-emerald-100 font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                  <div className="flex items-center gap-2">
                    {urlSavedMsg && <span className="text-emerald-300 font-semibold">{urlSavedMsg}</span>}
                    <button
                      type="button"
                      onClick={handleSaveUrls}
                      className="min-h-[38px] px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041E11] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: System Controls */}
            {adminTab === 'system' && (
              <div className="space-y-2.5">
                {onOpenMonitor && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenMonitor();
                    }}
                    className="w-full min-h-[46px] px-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 flex items-center justify-between text-xs font-semibold text-white cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Activity className="w-4 h-4 text-emerald-300" />
                      <span>Health Monitor</span>
                    </span>
                    <span className="text-emerald-300">Open</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleClearCaches}
                  disabled={isClearingCache}
                  className="w-full min-h-[46px] px-4 rounded-2xl bg-rose-500/12 hover:bg-rose-500/20 border border-rose-400/25 flex items-center justify-between text-xs font-semibold text-rose-200 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5">
                    {isClearingCache ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                    <span>Clear Media Cache</span>
                  </span>
                  {cacheMsg && <span className="text-emerald-300">{cacheMsg}</span>}
                </button>
              </div>
            )}

            {/* Lock Admin Session */}
            <div className="pt-2 border-t border-white/10 flex justify-end">
              <button
                type="button"
                onClick={() => setStage('about')}
                className="min-h-[36px] px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-semibold text-emerald-100 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Lock</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
