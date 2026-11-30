import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FolderUp,
  Image as ImageIcon,
  Loader2,
  Square,
  Volume2,
  X
} from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import { getAudioPackZipUrl, getPhotoPackZipUrl } from '../config/offlineMediaConfig';
import {
  downloadAndExtractAudioZip,
  downloadAndExtractPhotoZip,
  getInstalledPackStatus,
  importLocalMediaZipFile,
  InstalledMediaStatus,
  NATIVE_MEDIA_UPDATED_EVENT,
  PackDownloadProgress
} from '../services/nativeStorage';
import { aiVoicePlayer } from '../services/aiVoicePlayer';
import { toMarathiNumerals } from '../utils/translationEngine';

interface OfflineMediaPackManagerProps {
  allSpecies: GrassSpecies[];
  currentLang: Language;
  onPhotosUpdated?: () => void;
}

/**
 * Clean, Symbolic Offline Media Pack Manager (Audio ZIP + HD Photos ZIP)
 * - One-tap download automatically extracts files into APK folders
 *   (GrassFieldNotebook/ai_audio & GrassFieldNotebook/species_images)
 *   and binds each file straight to its target species.
 * - Also supports importing a local `.zip` file directly from device storage.
 * - ZERO Admin UI here (Admin tools live exclusively behind the hidden lock in About).
 */
export const OfflineMediaPackManager: React.FC<OfflineMediaPackManagerProps> = ({
  currentLang,
  onPhotosUpdated
}) => {
  const [packStatus, setPackStatus] = useState<InstalledMediaStatus>(() => getInstalledPackStatus());

  const [audioDlProgress, setAudioDlProgress] = useState<PackDownloadProgress | null>(null);
  const [isDownloadingAudio, setIsDownloadingAudio] = useState(false);
  const [audioDlError, setAudioDlError] = useState('');

  const [photoDlProgress, setPhotoDlProgress] = useState<PackDownloadProgress | null>(null);
  const [isDownloadingPhoto, setIsDownloadingPhoto] = useState(false);
  const [photoDlError, setPhotoDlError] = useState('');

  const [isTestingVoice, setIsTestingVoice] = useState(false);
  const [voiceDiagResult, setVoiceDiagResult] = useState('');

  const audioFileInputRef = useRef<HTMLInputElement>(null);
  const photoFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const syncStatus = () => setPackStatus(getInstalledPackStatus());
    syncStatus();
    window.addEventListener(NATIVE_MEDIA_UPDATED_EVENT, syncStatus);
    return () => window.removeEventListener(NATIVE_MEDIA_UPDATED_EVENT, syncStatus);
  }, []);

  const fmtNum = (n: number) => (currentLang === 'en' ? String(n) : toMarathiNumerals(n));
  const fmtMb = (bytes: number) => (bytes > 0 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : '');

  const handleDownloadAudioPack = async () => {
    if (isDownloadingAudio) return;
    setIsDownloadingAudio(true);
    setAudioDlError('');
    try {
      await downloadAndExtractAudioZip(getAudioPackZipUrl(), (prog) => setAudioDlProgress(prog));
      setPackStatus(getInstalledPackStatus());
    } catch (err: any) {
      setAudioDlError(err?.message || 'Download failed');
      setAudioDlProgress(null);
    } finally {
      setIsDownloadingAudio(false);
    }
  };

  const handleDownloadPhotoPack = async () => {
    if (isDownloadingPhoto) return;
    setIsDownloadingPhoto(true);
    setPhotoDlError('');
    try {
      await downloadAndExtractPhotoZip(getPhotoPackZipUrl(), (prog) => setPhotoDlProgress(prog));
      setPackStatus(getInstalledPackStatus());
      onPhotosUpdated?.();
    } catch (err: any) {
      setPhotoDlError(err?.message || 'Download failed');
      setPhotoDlProgress(null);
    } finally {
      setIsDownloadingPhoto(false);
    }
  };

  const handleLocalZipSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'audio' | 'photos'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (kind === 'audio') {
      setIsDownloadingAudio(true);
      setAudioDlError('');
      try {
        await importLocalMediaZipFile(file, 'audio', (prog) => setAudioDlProgress(prog));
        setPackStatus(getInstalledPackStatus());
      } catch (err: any) {
        setAudioDlError(err?.message || 'ZIP import failed');
        setAudioDlProgress(null);
      } finally {
        setIsDownloadingAudio(false);
      }
    } else {
      setIsDownloadingPhoto(true);
      setPhotoDlError('');
      try {
        await importLocalMediaZipFile(file, 'photos', (prog) => setPhotoDlProgress(prog));
        setPackStatus(getInstalledPackStatus());
        onPhotosUpdated?.();
      } catch (err: any) {
        setPhotoDlError(err?.message || 'ZIP import failed');
        setPhotoDlProgress(null);
      } finally {
        setIsDownloadingPhoto(false);
      }
    }
  };

  const handleTestVoice = async () => {
    if (isTestingVoice) {
      aiVoicePlayer.stop();
      setIsTestingVoice(false);
      return;
    }
    setIsTestingVoice(true);
    setVoiceDiagResult('');
    try {
      const res = await aiVoicePlayer.playDiagnosticTestVoice(currentLang);
      setVoiceDiagResult(currentLang === 'en' ? res.labelEn : res.labelMr);
    } catch {
      setVoiceDiagResult(currentLang === 'mr' ? 'आवाज चाचणी अयशस्वी' : 'Voice test failed');
    } finally {
      setIsTestingVoice(false);
    }
  };

  const audioInstalled = packStatus.audioPack.installedCount > 0;
  const photoInstalled = packStatus.photoPack.installedCount > 0;

  return (
    <div className="space-y-3">
      {/* Hidden local ZIP file pickers */}
      <input
        ref={audioFileInputRef}
        type="file"
        accept=".zip,application/zip"
        className="hidden"
        onChange={(e) => void handleLocalZipSelected(e, 'audio')}
      />
      <input
        ref={photoFileInputRef}
        type="file"
        accept=".zip,application/zip"
        className="hidden"
        onChange={(e) => void handleLocalZipSelected(e, 'photos')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Pack 1: Voice Audio ZIP */}
        <div className="glass-crystal-dark rounded-[24px] p-4 text-white flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-amber-400/18 border border-amber-300/30 text-amber-300 flex items-center justify-center shrink-0">
                  <Volume2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white truncate">
                    {currentLang === 'mr'
                      ? 'आवाज पॅक'
                      : currentLang === 'hi'
                      ? 'ऑडियो पैक'
                      : 'Voice Pack'}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-emerald-200/75 tabular-nums">
                    {audioInstalled ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>
                          {fmtNum(packStatus.audioPack.installedCount)}{' '}
                          {fmtMb(packStatus.audioPack.totalBytes)
                            ? `· ${fmtMb(packStatus.audioPack.totalBytes)}`
                            : ''}
                        </span>
                      </>
                    ) : (
                      <span>{currentLang === 'mr' ? 'ZIP ऑफलाईन' : 'ZIP · Offline'}</span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleTestVoice}
                aria-label="Test voice"
                title={currentLang === 'mr' ? 'आवाज चाचणी' : 'Test voice'}
                className="w-10 h-10 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/12 flex items-center justify-center text-emerald-200 cursor-pointer shrink-0"
              >
                {isTestingVoice ? (
                  <Square className="w-4 h-4 fill-current text-rose-300" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
            </div>

            {audioDlProgress && (
              <div className="space-y-1.5 rounded-xl bg-black/30 border border-white/10 p-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 text-emerald-100">
                  <span className="truncate">
                    {currentLang === 'en' ? audioDlProgress.messageEn : audioDlProgress.messageMr}
                  </span>
                  <span className="font-mono tabular-nums text-amber-300 shrink-0">
                    {audioDlProgress.percent}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/12 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(4, Math.min(100, audioDlProgress.percent))}%` }}
                  />
                </div>
              </div>
            )}

            {audioDlError && (
              <p className="text-xs text-rose-200 bg-rose-950/60 border border-rose-400/30 rounded-xl px-3 py-2 truncate">
                {audioDlError}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadAudioPack}
              disabled={isDownloadingAudio}
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-[#1A1202] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98]"
            >
              {isDownloadingAudio ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Download className="w-4 h-4 shrink-0" />
              )}
              <span className="whitespace-nowrap">
                {isDownloadingAudio
                  ? currentLang === 'mr' ? 'प्रक्रिया सुरू...' : 'Extracting...'
                  : audioInstalled
                  ? currentLang === 'mr' ? 'अपडेट' : 'Update'
                  : currentLang === 'mr' ? 'डाऊनलोड' : 'Download'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => audioFileInputRef.current?.click()}
              disabled={isDownloadingAudio}
              aria-label="Import local audio ZIP"
              title={currentLang === 'mr' ? 'लोकल ZIP निवडा' : 'Import local ZIP'}
              className="w-11 h-11 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/12 flex items-center justify-center text-emerald-100 cursor-pointer shrink-0"
            >
              <FolderUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Pack 2: HD Photos ZIP */}
        <div className="glass-crystal-dark rounded-[24px] p-4 text-white flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-emerald-400/18 border border-emerald-300/30 text-emerald-300 flex items-center justify-center shrink-0">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white truncate">
                  {currentLang === 'mr'
                    ? 'HD फोटो पॅक'
                    : currentLang === 'hi'
                    ? 'HD फोटो पैक'
                    : 'HD Photos Pack'}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-emerald-200/75 tabular-nums">
                  {photoInstalled ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>
                        {fmtNum(packStatus.photoPack.installedCount)}{' '}
                        {fmtMb(packStatus.photoPack.totalBytes)
                          ? `· ${fmtMb(packStatus.photoPack.totalBytes)}`
                          : ''}
                      </span>
                    </>
                  ) : (
                    <span>{currentLang === 'mr' ? 'ZIP ऑफलाईन' : 'ZIP · Offline'}</span>
                  )}
                </div>
              </div>
            </div>

            {photoDlProgress && (
              <div className="space-y-1.5 rounded-xl bg-black/30 border border-white/10 p-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 text-emerald-100">
                  <span className="truncate">
                    {currentLang === 'en' ? photoDlProgress.messageEn : photoDlProgress.messageMr}
                  </span>
                  <span className="font-mono tabular-nums text-emerald-300 shrink-0">
                    {photoDlProgress.percent}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/12 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(4, Math.min(100, photoDlProgress.percent))}%` }}
                  />
                </div>
              </div>
            )}

            {photoDlError && (
              <p className="text-xs text-rose-200 bg-rose-950/60 border border-rose-400/30 rounded-xl px-3 py-2 truncate">
                {photoDlError}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPhotoPack}
              disabled={isDownloadingPhoto}
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-[#041E11] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98]"
            >
              {isDownloadingPhoto ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Download className="w-4 h-4 shrink-0" />
              )}
              <span className="whitespace-nowrap">
                {isDownloadingPhoto
                  ? currentLang === 'mr' ? 'प्रक्रिया सुरू...' : 'Extracting...'
                  : photoInstalled
                  ? currentLang === 'mr' ? 'अपडेट' : 'Update'
                  : currentLang === 'mr' ? 'डाऊनलोड' : 'Download'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => photoFileInputRef.current?.click()}
              disabled={isDownloadingPhoto}
              aria-label="Import local photos ZIP"
              title={currentLang === 'mr' ? 'लोकल ZIP निवडा' : 'Import local ZIP'}
              className="w-11 h-11 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/12 flex items-center justify-center text-emerald-100 cursor-pointer shrink-0"
            >
              <FolderUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Compact Voice Diagnostic Result Toast */}
      {voiceDiagResult && (
        <div className="rounded-2xl bg-emerald-950/80 border border-emerald-400/30 px-3.5 py-2.5 text-xs text-emerald-100 flex items-center justify-between gap-2">
          <span className="font-medium truncate">{voiceDiagResult}</span>
          <button
            type="button"
            onClick={() => setVoiceDiagResult('')}
            aria-label="Dismiss"
            className="text-emerald-200/70 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
