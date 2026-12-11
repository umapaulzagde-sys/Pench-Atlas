import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FolderUp,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Square,
  Trash2,
  Volume2,
  X
} from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import {
  getAudioPackCandidateUrls,
  getAudioUpdateZipUrl,
  getPhotoPackZipUrl,
  getPhotoUpdateZipUrl
} from '../config/offlineMediaConfig';
import {
  deleteAllInstalledMediaPacks,
  deleteInstalledAudioPack,
  deleteInstalledPhotoPack,
  downloadAndExtractAudioZip,
  downloadAndExtractPhotoZip,
  getInstalledAudioCountByLang,
  getInstalledPackStatus,
  importLocalMediaZipFile,
  InstalledAudioLangCounts,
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
 * - Supports importing a local `.zip` file directly from device storage.
 * - Includes one-tap user storage deletion (per-language Voice Pack, HD Photos Pack, or All Packs).
 * - ZERO Admin UI here (Admin tools live exclusively behind the hidden lock in About).
 */
export const OfflineMediaPackManager: React.FC<OfflineMediaPackManagerProps> = ({
  allSpecies,
  currentLang,
  onPhotosUpdated
}) => {
  const [packStatus, setPackStatus] = useState<InstalledMediaStatus>(() => getInstalledPackStatus());
  const [audioLangCounts, setAudioLangCounts] = useState<InstalledAudioLangCounts>(() =>
    getInstalledAudioCountByLang()
  );
  const [selectedAudioLang, setSelectedAudioLang] = useState<Language>(currentLang);

  const [audioDlProgress, setAudioDlProgress] = useState<PackDownloadProgress | null>(null);
  const [isDownloadingAudio, setIsDownloadingAudio] = useState(false);
  const [audioDlError, setAudioDlError] = useState('');

  const [photoDlProgress, setPhotoDlProgress] = useState<PackDownloadProgress | null>(null);
  const [isDownloadingPhoto, setIsDownloadingPhoto] = useState(false);
  const [photoDlError, setPhotoDlError] = useState('');

  const [isTestingVoice, setIsTestingVoice] = useState(false);
  const [voiceDiagResult, setVoiceDiagResult] = useState('');
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState<
    'audio_lang' | 'audio_all' | 'photos' | 'all' | null
  >(null);
  const [isDeletingPack, setIsDeletingPack] = useState(false);

  const audioFileInputRef = useRef<HTMLInputElement>(null);
  const photoFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSelectedAudioLang(currentLang);
  }, [currentLang]);

  useEffect(() => {
    const syncStatus = () => {
      setPackStatus(getInstalledPackStatus());
      setAudioLangCounts(getInstalledAudioCountByLang());
    };
    syncStatus();
    window.addEventListener(NATIVE_MEDIA_UPDATED_EVENT, syncStatus);
    return () => window.removeEventListener(NATIVE_MEDIA_UPDATED_EVENT, syncStatus);
  }, []);

  const fmtNum = (n: number) => (currentLang === 'en' ? String(n) : toMarathiNumerals(n));
  const fmtMb = (bytes: number) => (bytes > 0 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : '');

  const handleDownloadAudioPack = async (isPartialUpdate = false) => {
    if (isDownloadingAudio || isDeletingPack) return;
    setConfirmDeleteTarget(null);
    setIsDownloadingAudio(true);
    setAudioDlError('');
    try {
      const targetUrls = isPartialUpdate
        ? getAudioUpdateZipUrl()
        : getAudioPackCandidateUrls(selectedAudioLang);
      await downloadAndExtractAudioZip(targetUrls, (prog) => setAudioDlProgress(prog), {
        isPartialUpdate,
        speciesList: allSpecies,
        preferredLang: selectedAudioLang
      });
      setPackStatus(getInstalledPackStatus());
      setAudioLangCounts(getInstalledAudioCountByLang());
    } catch (err: any) {
      setAudioDlError(err?.message || 'Download failed');
      setAudioDlProgress(null);
    } finally {
      setIsDownloadingAudio(false);
    }
  };

  const handleDownloadPhotoPack = async (isPartialUpdate = false) => {
    if (isDownloadingPhoto || isDeletingPack) return;
    setConfirmDeleteTarget(null);
    setIsDownloadingPhoto(true);
    setPhotoDlError('');
    try {
      const targetUrl = isPartialUpdate ? getPhotoUpdateZipUrl() : getPhotoPackZipUrl();
      await downloadAndExtractPhotoZip(targetUrl, (prog) => setPhotoDlProgress(prog), {
        isPartialUpdate,
        speciesList: allSpecies
      });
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
        await importLocalMediaZipFile(file, 'audio', (prog) => setAudioDlProgress(prog), allSpecies);
        setPackStatus(getInstalledPackStatus());
        setAudioLangCounts(getInstalledAudioCountByLang());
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
        await importLocalMediaZipFile(file, 'photos', (prog) => setPhotoDlProgress(prog), allSpecies);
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
      setVoiceDiagResult(
        currentLang === 'en' ? res.labelEn : currentLang === 'hi' ? res.labelHi : res.labelMr
      );
    } catch {
      setVoiceDiagResult(
        currentLang === 'mr'
          ? 'आवाज चाचणी अयशस्वी'
          : currentLang === 'hi'
          ? 'आवाज़ जांच विफल रही'
          : 'Voice test failed'
      );
    } finally {
      setIsTestingVoice(false);
    }
  };

  const handleExecuteDelete = async (target: 'audio_lang' | 'audio_all' | 'photos' | 'all') => {
    if (isDeletingPack) return;
    setIsDeletingPack(true);
    setAudioDlError('');
    setPhotoDlError('');
    try {
      if (target === 'audio_lang') {
        aiVoicePlayer.stop();
        await deleteInstalledAudioPack(selectedAudioLang);
        setAudioDlProgress(null);
        const langName =
          selectedAudioLang === 'mr' ? 'मराठी' : selectedAudioLang === 'hi' ? 'हिन्दी' : 'English';
        setVoiceDiagResult(
          currentLang === 'mr'
            ? `${langName} आवाज पॅक हटवला गेला.`
            : currentLang === 'hi'
            ? `${langName} ऑडियो पैक हटा दिया गया।`
            : `Deleted ${langName} voice pack.`
        );
      } else if (target === 'audio_all') {
        aiVoicePlayer.stop();
        await deleteInstalledAudioPack();
        setAudioDlProgress(null);
        setVoiceDiagResult(
          currentLang === 'mr'
            ? 'सर्व डाउनलोड केलेले आवाज पॅक हटवले गेले.'
            : currentLang === 'hi'
            ? 'सभी डाउनलोड किए गए ऑडियो पैक हटा दिए गए।'
            : 'Deleted all downloaded voice packs.'
        );
      } else if (target === 'photos') {
        await deleteInstalledPhotoPack();
        setPhotoDlProgress(null);
        onPhotosUpdated?.();
        setVoiceDiagResult(
          currentLang === 'mr'
            ? 'HD फोटो पॅक हटवला गेला व स्टोरेज मोकळे झाले.'
            : currentLang === 'hi'
            ? 'HD फ़ोटो पैक हटा दिया गया और स्टोरेज खाली हुआ।'
            : 'Deleted HD Photos pack and freed device storage.'
        );
      } else {
        aiVoicePlayer.stop();
        await deleteAllInstalledMediaPacks();
        setAudioDlProgress(null);
        setPhotoDlProgress(null);
        onPhotosUpdated?.();
        setVoiceDiagResult(
          currentLang === 'mr'
            ? 'सर्व डाउनलोड केलेले ZIP पॅक हटवले गेले.'
            : currentLang === 'hi'
            ? 'सभी डाउनलोड किए गए ZIP पैक हटा दिए गए।'
            : 'Deleted all downloaded ZIP packs.'
        );
      }
      setPackStatus(getInstalledPackStatus());
      setAudioLangCounts(getInstalledAudioCountByLang());
    } finally {
      setIsDeletingPack(false);
      setConfirmDeleteTarget(null);
    }
  };

  const audioInstalled = packStatus.audioPack.installedCount > 0;
  const photoInstalled = packStatus.photoPack.installedCount > 0;
  const selectedLangCount = audioLangCounts[selectedAudioLang] || 0;
  const totalInstalledBytes =
    (packStatus.audioPack.totalBytes || 0) + (packStatus.photoPack.totalBytes || 0);
  const getProgressMessage = (prog: PackDownloadProgress) =>
    currentLang === 'en' ? prog.messageEn : currentLang === 'hi' ? prog.messageHi : prog.messageMr;

  return (
    <div className="space-y-3">
      {/* Hidden local ZIP file pickers (wide MIME accept list for Android file managers) */}
      <input
        ref={audioFileInputRef}
        type="file"
        accept=".zip,application/zip,application/x-zip-compressed,application/octet-stream,*/*"
        className="hidden"
        onChange={(e) => void handleLocalZipSelected(e, 'audio')}
      />
      <input
        ref={photoFileInputRef}
        type="file"
        accept=".zip,application/zip,application/x-zip-compressed,application/octet-stream,*/*"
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
                      <span>
                        {currentLang === 'mr'
                          ? 'ZIP ऑफलाईन'
                          : currentLang === 'hi'
                          ? 'ZIP ऑफलाइन'
                          : 'ZIP · Offline'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleTestVoice}
                aria-label="Test voice"
                title={
                  currentLang === 'mr'
                    ? 'आवाज चाचणी'
                    : currentLang === 'hi'
                    ? 'आवाज़ जांच'
                    : 'Test voice'
                }
                className="w-10 h-10 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/12 flex items-center justify-center text-emerald-200 cursor-pointer shrink-0"
              >
                {isTestingVoice ? (
                  <Square className="w-4 h-4 fill-current text-rose-300" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Per-language pack selector (Marathi / Hindi / English merge cleanly side-by-side) */}
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'mr', label: 'मराठी', count: audioLangCounts.mr },
                  { id: 'hi', label: 'हिन्दी', count: audioLangCounts.hi },
                  { id: 'en', label: 'English', count: audioLangCounts.en }
                ] as const
              ).map((item) => {
                const active = selectedAudioLang === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isDownloadingAudio}
                    onClick={() => setSelectedAudioLang(item.id)}
                    className={`min-h-[32px] px-2 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                      active
                        ? 'bg-amber-400/25 border-amber-300/60 text-amber-100'
                        : 'bg-white/[0.05] border-white/10 text-emerald-100/75 hover:bg-white/[0.1]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.count > 0 && (
                      <span className="font-mono text-[10px] text-emerald-300 tabular-nums">
                        {fmtNum(item.count)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {audioDlProgress && (
              <div className="space-y-1.5 rounded-xl bg-black/30 border border-white/10 p-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 text-emerald-100">
                  <span className="truncate">{getProgressMessage(audioDlProgress)}</span>
                  <span className="font-mono tabular-nums text-amber-300 shrink-0">
                    {audioDlProgress.percent}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/12 rounded-full overflow-hidden">
                  <div
                    className="h-full w-full bg-amber-400 rounded-full origin-left transition-transform duration-200"
                    style={{ transform: `scaleX(${Math.max(0.04, Math.min(1, audioDlProgress.percent / 100))})` }}
                  />
                </div>
              </div>
            )}

            {audioDlError && (
              <p className="text-xs text-rose-200 bg-rose-950/60 border border-rose-400/30 rounded-xl px-3 py-2 break-words">
                {audioDlError}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleDownloadAudioPack(false)}
              disabled={isDownloadingAudio}
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-[#1A1202] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-[0.98]"
            >
              {isDownloadingAudio ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Download className="w-4 h-4 shrink-0" />
              )}
              <span className="whitespace-nowrap">
                {isDownloadingAudio
                  ? currentLang === 'mr'
                    ? 'प्रक्रिया सुरू...'
                    : currentLang === 'hi'
                    ? 'प्रक्रिया जारी...'
                    : 'Extracting...'
                  : audioInstalled
                  ? currentLang === 'mr'
                    ? 'पूर्ण पॅक'
                    : currentLang === 'hi'
                    ? 'पूरा पैक'
                    : 'Full ZIP'
                  : currentLang === 'mr'
                  ? 'डाऊनलोड'
                  : currentLang === 'hi'
                  ? 'डाउनलोड'
                  : 'Download'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadAudioPack(true)}
              disabled={isDownloadingAudio}
              aria-label="Partial voice update ZIP"
              title={
                currentLang === 'mr'
                  ? 'नवीन अपडेट ZIP (Partial)'
                  : currentLang === 'hi'
                  ? 'नया अपडेट ZIP (आंशिक)'
                  : 'Partial Update ZIP'
              }
              className="min-h-[44px] px-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-300/30 text-amber-200 font-semibold text-xs inline-flex items-center justify-center gap-1 cursor-pointer shrink-0 disabled:opacity-50"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">
                {currentLang === 'mr' ? 'अपडेट' : currentLang === 'hi' ? 'अपडेट' : 'Update'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => audioFileInputRef.current?.click()}
              disabled={isDownloadingAudio}
              aria-label="Import local audio ZIP"
              title={
                currentLang === 'mr'
                  ? 'लोकल ZIP निवडा'
                  : currentLang === 'hi'
                  ? 'लोकल ZIP चुनें'
                  : 'Import local ZIP'
              }
              className="w-11 h-11 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/12 flex items-center justify-center text-emerald-100 cursor-pointer shrink-0"
            >
              <FolderUp className="w-4 h-4" />
            </button>

            {audioInstalled && (
              <button
                type="button"
                onClick={() =>
                  setConfirmDeleteTarget(
                    confirmDeleteTarget === 'audio_lang' || confirmDeleteTarget === 'audio_all'
                      ? null
                      : selectedLangCount > 0
                      ? 'audio_lang'
                      : 'audio_all'
                  )
                }
                disabled={isDownloadingAudio || isDeletingPack}
                aria-label="Delete downloaded voice pack"
                title={
                  currentLang === 'mr'
                    ? 'आवाज पॅक हटवा'
                    : currentLang === 'hi'
                    ? 'ऑडियो पैक हटाएं'
                    : 'Delete Voice Pack'
                }
                className="w-11 h-11 rounded-xl bg-rose-500/15 hover:bg-rose-500/28 border border-rose-400/35 flex items-center justify-center text-rose-200 cursor-pointer shrink-0 disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {(confirmDeleteTarget === 'audio_lang' || confirmDeleteTarget === 'audio_all') && audioInstalled && (
            <div className="rounded-xl bg-rose-950/75 border border-rose-400/40 p-2.5 space-y-2 text-xs">
              <p className="text-rose-100 font-medium">
                {currentLang === 'mr'
                  ? 'डाउनलोड केलेला आवाज पॅक हटवायचा का?'
                  : currentLang === 'hi'
                  ? 'डाउनलोड किया गया ऑडियो पैक हटाएं?'
                  : 'Delete downloaded voice pack to free storage?'}
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {selectedLangCount > 0 && (
                  <button
                    type="button"
                    disabled={isDeletingPack}
                    onClick={() => void handleExecuteDelete('audio_lang')}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-bold text-[11px] cursor-pointer disabled:opacity-50"
                  >
                    {currentLang === 'mr'
                      ? `फक्त ${selectedAudioLang.toUpperCase()} हटवा`
                      : currentLang === 'hi'
                      ? `केवल ${selectedAudioLang.toUpperCase()} हटाएं`
                      : `Delete ${selectedAudioLang.toUpperCase()}`}
                  </button>
                )}
                <button
                  type="button"
                  disabled={isDeletingPack}
                  onClick={() => void handleExecuteDelete('audio_all')}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white font-bold text-[11px] cursor-pointer disabled:opacity-50"
                >
                  {currentLang === 'mr'
                    ? 'सर्व आवाज हटवा'
                    : currentLang === 'hi'
                    ? 'सभी ऑडियो हटाएं'
                    : 'Delete All Voice'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteTarget(null)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/85 font-semibold text-[11px] cursor-pointer ml-auto"
                >
                  {currentLang === 'mr' ? 'रद्द करा' : currentLang === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
              </div>
            </div>
          )}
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
                    ? 'HD फ़ोटो पैक'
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
                    <span>
                      {currentLang === 'mr'
                        ? 'ZIP ऑफलाईन'
                        : currentLang === 'hi'
                        ? 'ZIP ऑफलाइन'
                        : 'ZIP · Offline'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {photoDlProgress && (
              <div className="space-y-1.5 rounded-xl bg-black/30 border border-white/10 p-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 text-emerald-100">
                  <span className="truncate">{getProgressMessage(photoDlProgress)}</span>
                  <span className="font-mono tabular-nums text-emerald-300 shrink-0">
                    {photoDlProgress.percent}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/12 rounded-full overflow-hidden">
                  <div
                    className="h-full w-full bg-emerald-400 rounded-full origin-left transition-transform duration-200"
                    style={{ transform: `scaleX(${Math.max(0.04, Math.min(1, photoDlProgress.percent / 100))})` }}
                  />
                </div>
              </div>
            )}

            {photoDlError && (
              <p className="text-xs text-rose-200 bg-rose-950/60 border border-rose-400/30 rounded-xl px-3 py-2 break-words">
                {photoDlError}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleDownloadPhotoPack(false)}
              disabled={isDownloadingPhoto}
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-[#041E11] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-[0.98]"
            >
              {isDownloadingPhoto ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Download className="w-4 h-4 shrink-0" />
              )}
              <span className="whitespace-nowrap">
                {isDownloadingPhoto
                  ? currentLang === 'mr'
                    ? 'प्रक्रिया सुरू...'
                    : currentLang === 'hi'
                    ? 'प्रक्रिया जारी...'
                    : 'Extracting...'
                  : photoInstalled
                  ? currentLang === 'mr'
                    ? 'पूर्ण पॅक'
                    : currentLang === 'hi'
                    ? 'पूरा पैक'
                    : 'Full ZIP'
                  : currentLang === 'mr'
                  ? 'डाऊनलोड'
                  : currentLang === 'hi'
                  ? 'डाउनलोड'
                  : 'Download'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadPhotoPack(true)}
              disabled={isDownloadingPhoto}
              aria-label="Partial photos update ZIP"
              title={
                currentLang === 'mr'
                  ? 'नवीन अपडेट ZIP (Partial)'
                  : currentLang === 'hi'
                  ? 'नया अपडेट ZIP (आंशिक)'
                  : 'Partial Update ZIP'
              }
              className="min-h-[44px] px-2.5 rounded-xl bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-300/30 text-emerald-200 font-semibold text-xs inline-flex items-center justify-center gap-1 cursor-pointer shrink-0 disabled:opacity-50"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">
                {currentLang === 'mr' ? 'अपडेट' : currentLang === 'hi' ? 'अपडेट' : 'Update'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => photoFileInputRef.current?.click()}
              disabled={isDownloadingPhoto}
              aria-label="Import local photos ZIP"
              title={
                currentLang === 'mr'
                  ? 'लोकल ZIP निवडा'
                  : currentLang === 'hi'
                  ? 'लोकल ZIP चुनें'
                  : 'Import local ZIP'
              }
              className="w-11 h-11 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/12 flex items-center justify-center text-emerald-100 cursor-pointer shrink-0"
            >
              <FolderUp className="w-4 h-4" />
            </button>

            {photoInstalled && (
              <button
                type="button"
                onClick={() =>
                  setConfirmDeleteTarget(confirmDeleteTarget === 'photos' ? null : 'photos')
                }
                disabled={isDownloadingPhoto || isDeletingPack}
                aria-label="Delete downloaded HD photos pack"
                title={
                  currentLang === 'mr'
                    ? 'HD फोटो पॅक हटवा'
                    : currentLang === 'hi'
                    ? 'HD फ़ोटो पैक हटाएं'
                    : 'Delete HD Photos Pack'
                }
                className="w-11 h-11 rounded-xl bg-rose-500/15 hover:bg-rose-500/28 border border-rose-400/35 flex items-center justify-center text-rose-200 cursor-pointer shrink-0 disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {confirmDeleteTarget === 'photos' && photoInstalled && (
            <div className="rounded-xl bg-rose-950/75 border border-rose-400/40 p-2.5 space-y-2 text-xs">
              <p className="text-rose-100 font-medium">
                {currentLang === 'mr'
                  ? 'सर्व डाउनलोड केलेले HD फोटो हटवायचे का?'
                  : currentLang === 'hi'
                  ? 'सभी डाउनलोड किए गए HD फ़ोटो हटाएं?'
                  : 'Delete downloaded HD Photos pack to free storage?'}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isDeletingPack}
                  onClick={() => void handleExecuteDelete('photos')}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-bold text-[11px] cursor-pointer disabled:opacity-50"
                >
                  {currentLang === 'mr'
                    ? 'हो, फोटो हटवा'
                    : currentLang === 'hi'
                    ? 'हाँ, फ़ोटो हटाएं'
                    : 'Yes, Delete Photos'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteTarget(null)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/85 font-semibold text-[11px] cursor-pointer ml-auto"
                >
                  {currentLang === 'mr' ? 'रद्द करा' : currentLang === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete All Downloaded ZIP Packs Bar (visible whenever any pack is installed) */}
      {(audioInstalled || photoInstalled) && (
        <div className="rounded-2xl bg-rose-950/35 border border-rose-400/25 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-rose-100/90 font-medium">
            {currentLang === 'mr'
              ? `डाउनलोड केलेले ZIP पॅक स्टोरेज${fmtMb(totalInstalledBytes) ? `: ${fmtMb(totalInstalledBytes)}` : ''}`
              : currentLang === 'hi'
              ? `डाउनलोड किए गए ZIP पैक स्टोरेज${fmtMb(totalInstalledBytes) ? `: ${fmtMb(totalInstalledBytes)}` : ''}`
              : `Downloaded ZIP packs storage${fmtMb(totalInstalledBytes) ? `: ${fmtMb(totalInstalledBytes)}` : ''}`}
          </div>
          {confirmDeleteTarget === 'all' ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={isDeletingPack}
                onClick={() => void handleExecuteDelete('all')}
                className="px-2.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-bold text-[11px] cursor-pointer disabled:opacity-50"
              >
                {currentLang === 'mr'
                  ? 'हो, सर्व हटवा'
                  : currentLang === 'hi'
                  ? 'हाँ, सब हटाएं'
                  : 'Confirm Delete All'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteTarget(null)}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/85 font-semibold text-[11px] cursor-pointer"
              >
                {currentLang === 'mr' ? 'रद्द करा' : currentLang === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isDownloadingAudio || isDownloadingPhoto || isDeletingPack}
              onClick={() => setConfirmDeleteTarget('all')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-100 font-semibold text-[11px] cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>
                {currentLang === 'mr'
                  ? 'सर्व ZIP पॅक हटवा'
                  : currentLang === 'hi'
                  ? 'सभी ZIP पैक हटाएं'
                  : 'Delete All ZIP Packs'}
              </span>
            </button>
          )}
        </div>
      )}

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
