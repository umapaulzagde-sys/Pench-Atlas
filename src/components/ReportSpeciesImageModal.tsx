/**
 * Report Wrong Image -> Instant Remove & Replace Modal
 * Allows any user (Web or Standalone Android APK, zero Gemini quota) to:
 * 1. Report a wrong species image and permanently remove it immediately.
 * 2. Automatically replace it with a verified botanical photo from iNaturalist / Wikimedia Commons.
 * 3. Tap any alternative verified photo OR pick a replacement image from their own device instantly.
 */

import React, { useRef, useState } from 'react';
import {
  X,
  Flag,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Upload,
  Trash2,
  Check
} from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import {
  reportAndRectifySpeciesImage,
  applyReplacementPhotoForSpecies,
  ImageReportResult,
  ImageSlotType,
  ReplacementPhotoCandidate
} from '../services/imageReportService';
import { getLocalizedSpeciesName } from '../utils/localization';
import { CachedImg } from './CachedImg';

interface ReportSpeciesImageModalProps {
  species: GrassSpecies;
  currentImageUrl: string;
  currentThumbnailUrl?: string;
  excludeUrls?: string[];
  currentLang: Language;
  onClose: () => void;
  onImageRectified: (newPhotoUrl: string, newThumbnailUrl: string, result: ImageReportResult) => void;
  imageType?: ImageSlotType;
}

const COMMON_REASONS = [
  {
    id: 'wrong_species',
    labelMr: 'हा फोटो दुसऱ्या प्रजातीचा आहे',
    labelHi: 'यह फोटो दूसरी प्रजाति का है',
    labelEn: 'Photo belongs to another species'
  },
  {
    id: 'poor_quality',
    labelMr: 'फोटो अस्पष्ट किंवा चुकीचा आहे',
    labelHi: 'फोटो धुंधला या गलत है',
    labelEn: 'Blurry or wrong image'
  },
  {
    id: 'wrong_part',
    labelMr: 'पाने, फूल किंवा भाग जुळत नाहीत',
    labelHi: 'पत्ती, फूल या भाग मेल नहीं खाते',
    labelEn: 'Leaves, flowers, or plant part do not match'
  }
];

function compressLocalImageToDataUrl(file: File, maxDim = 1080): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export const ReportSpeciesImageModal: React.FC<ReportSpeciesImageModalProps> = ({
  species,
  currentImageUrl,
  currentThumbnailUrl,
  excludeUrls = [],
  currentLang,
  onClose,
  onImageRectified,
  imageType = 'hero'
}) => {
  const [selectedReasonId, setSelectedReasonId] = useState<string>('wrong_species');
  const [isProcessing, setIsProcessing] = useState(false);
  const [rectificationResult, setRectificationResult] = useState<ImageReportResult | null>(null);
  const [selectedReplacementUrl, setSelectedReplacementUrl] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isUploadingLocal, setIsUploadingLocal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayName = getLocalizedSpeciesName(species, currentLang);
  const selectedReasonObj = COMMON_REASONS.find((r) => r.id === selectedReasonId);
  const reasonLabel =
    currentLang === 'mr'
      ? selectedReasonObj?.labelMr || 'चुकीचा फोटो'
      : currentLang === 'hi'
      ? selectedReasonObj?.labelHi || 'गलत फोटो'
      : selectedReasonObj?.labelEn || 'Wrong image';

  const handleInstantRemoveAndReplace = async () => {
    setIsProcessing(true);
    setErrorMessage('');
    try {
      const result = await reportAndRectifySpeciesImage(
        {
          speciesId: species.id,
          scientificName: species.scientificName,
          marathiName: species.marathiName,
          family: species.family,
          plantType: species.plantType,
          reportedImageUrl: currentImageUrl,
          reportedThumbnailUrl: currentThumbnailUrl,
          excludeUrls,
          userReason: reasonLabel,
          imageType
        },
        species
      );
      setRectificationResult(result);
      setSelectedReplacementUrl(result.rectifiedImageUrl || '');
      onImageRectified(result.rectifiedImageUrl, result.thumbnailUrl, result);
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          (currentLang === 'mr'
            ? 'फोटो बदलताना अडचण आली. कृपया पुन्हा प्रयत्न करा.'
            : currentLang === 'hi'
            ? 'फोटो बदलते समय समस्या आई। कृपया पुनः प्रयास करें।'
            : 'Could not replace photo. Please try again.')
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePickAlternative = async (cand: ReplacementPhotoCandidate) => {
    setSelectedReplacementUrl(cand.url);
    await applyReplacementPhotoForSpecies(
      species,
      {
        url: cand.url,
        thumbnailUrl: cand.thumbnailUrl,
        photographer: cand.photographer,
        license: cand.license,
        source: cand.source,
        caption: cand.caption
      },
      currentImageUrl,
      imageType
    );
    const updatedRes: ImageReportResult = {
      ...(rectificationResult || {
        speciesId: species.id,
        imageType,
        isRectified: true,
        aiVerdict: '',
        alternativeCandidates: [cand],
        confidence: 95,
        groundingSources: [cand.source],
        timestamp: Date.now()
      }),
      rectifiedImageUrl: cand.url,
      thumbnailUrl: cand.thumbnailUrl,
      attribution: {
        photographer: cand.photographer,
        license: cand.license,
        source: cand.source,
        caption: cand.caption
      }
    };
    setRectificationResult(updatedRes);
    onImageRectified(cand.url, cand.thumbnailUrl, updatedRes);
  };

  const handleLocalPhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploadingLocal(true);
    setErrorMessage('');
    try {
      const dataUrl = await compressLocalImageToDataUrl(file, 1080);
      await applyReplacementPhotoForSpecies(
        species,
        {
          url: dataUrl,
          thumbnailUrl: dataUrl,
          photographer: 'Field Replacement',
          license: 'Local Device Photo',
          source: 'Replaced Photo',
          caption: `${displayName} (${species.scientificName})`
        },
        currentImageUrl,
        imageType
      );
      const localResult: ImageReportResult = {
        speciesId: species.id,
        imageType,
        isRectified: true,
        aiVerdict:
          currentLang === 'mr'
            ? 'जुना चुकीचा फोटो काढून तुमचा नवीन फोटो तात्काळ लावला आहे!'
            : currentLang === 'hi'
            ? 'पुराना गलत फोटो हटाकर आपका नया फोटो तुरंत लगा दिया गया है!'
            : 'Wrong photo removed and replaced immediately with your selected photo!',
        rectifiedImageUrl: dataUrl,
        thumbnailUrl: dataUrl,
        attribution: {
          photographer: 'Field Replacement',
          license: 'Local Device Photo',
          source: 'Replaced Photo',
          caption: `${displayName} (${species.scientificName})`
        },
        alternativeCandidates: rectificationResult?.alternativeCandidates || [],
        confidence: 100,
        groundingSources: ['Local Device Photo'],
        timestamp: Date.now()
      };
      setRectificationResult(localResult);
      setSelectedReplacementUrl(dataUrl);
      onImageRectified(dataUrl, dataUrl, localResult);
    } catch {
      setErrorMessage(
        currentLang === 'mr'
          ? 'निवडलेला फोटो वाचता आला नाही.'
          : currentLang === 'hi'
          ? 'चुना गया फोटो पढ़ा नहीं जा सका।'
          : 'Could not read the selected photo.'
      );
    } finally {
      setIsUploadingLocal(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isProcessing) onClose();
      }}
    >
      <div className="bg-[#081F15] text-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-white/15 space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-400/35 flex items-center justify-center text-rose-300 shrink-0">
              <Flag className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-white truncate">
                {currentLang === 'mr'
                  ? 'चुकीचा फोटो काढा व तात्काळ बदला'
                  : currentLang === 'hi'
                  ? 'गलत फोटो हटाएँ व तुरंत बदलें'
                  : 'Report, Remove & Replace Photo'}
              </h3>
              <p className="text-xs text-emerald-200/80 truncate">
                {displayName} (<span className="italic">{species.scientificName}</span>)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleLocalPhotoSelected}
          className="hidden"
        />

        {!rectificationResult ? (
          <div className="space-y-4">
            {/* Reported photo preview */}
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.05] border border-white/10">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-black/40 border border-rose-400/40 shrink-0">
                {currentImageUrl && (
                  <CachedImg
                    src={currentImageUrl}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="text-xs space-y-1 min-w-0">
                <p className="font-bold text-white truncate">{displayName}</p>
                <p className="italic text-emerald-300 truncate">{species.scientificName}</p>
                <p className="text-emerald-100/75 leading-snug">
                  {currentLang === 'mr'
                    ? 'हा चुकीचा फोटो कायमचा काढला जाईल व त्याऐवजी प्रमाणित दुसरा फोटो तात्काळ लावला जाईल.'
                    : currentLang === 'hi'
                    ? 'यह गलत फोटो स्थायी रूप से हट जाएगा और उसकी जगह प्रमाणित नया फोटो तुरंत लग जाएगा।'
                    : 'This wrong photo will be permanently removed and instantly replaced with a verified photo.'}
                </p>
              </div>
            </div>

            {/* Reason choices */}
            <div className="space-y-1.5">
              {COMMON_REASONS.map((r) => (
                <label
                  key={r.id}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                    selectedReasonId === r.id
                      ? 'bg-rose-500/20 border-rose-400/50 text-white font-semibold'
                      : 'bg-white/[0.04] border-white/10 text-emerald-100/80 hover:bg-white/[0.08]'
                  }`}
                >
                  <input
                    type="radio"
                    name="wrong_img_reason"
                    checked={selectedReasonId === r.id}
                    onChange={() => setSelectedReasonId(r.id)}
                    className="accent-rose-400"
                  />
                  <span>
                    {currentLang === 'mr' ? r.labelMr : currentLang === 'hi' ? r.labelHi : r.labelEn}
                  </span>
                </label>
              ))}
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-100 text-xs">
                {errorMessage}
              </div>
            )}

            {/* Primary instant actions */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleInstantRemoveAndReplace}
                disabled={isProcessing || isUploadingLocal}
                className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-60"
              >
                {isProcessing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                <span>
                  {isProcessing
                    ? currentLang === 'mr'
                      ? 'चुकीचा फोटो काढून नवीन फोटो शोधत आहे...'
                      : currentLang === 'hi'
                      ? 'गलत फोटो हटाकर नया फोटो खोज रहे हैं...'
                      : 'Removing & finding verified replacement...'
                    : currentLang === 'mr'
                    ? 'हा फोटो काढा व तात्काळ दुसरा फोटो लावा'
                    : currentLang === 'hi'
                    ? 'यह फोटो हटाएँ व तुरंत दूसरा फोटो लगाएँ'
                    : 'Remove Wrong Photo & Replace Instantly'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing || isUploadingLocal}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-100 font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                {isUploadingLocal ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4 text-emerald-300" />
                )}
                <span>
                  {currentLang === 'mr'
                    ? 'किंवा फोनमधील योग्य फोटो निवडा'
                    : currentLang === 'hi'
                    ? 'या अपने फोन से सही फोटो चुनें'
                    : 'Or Choose Replacement Photo from Device'}
                </span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5">
                <p className="font-bold text-emerald-200">
                  {currentLang === 'mr'
                    ? 'चुकीचा फोटो काढला व तात्काळ बदलला!'
                    : currentLang === 'hi'
                    ? 'गलत फोटो हटाकर तुरंत बदल दिया गया!'
                    : 'Wrong Photo Removed & Replaced!'}
                </p>
                <p className="text-emerald-100/85 leading-relaxed">
                  {currentLang === 'en'
                    ? rectificationResult.aiVerdictEnglish || rectificationResult.aiVerdict
                    : rectificationResult.aiVerdict}
                </p>
              </div>
            </div>

            {/* Verified Alternative Photo Picker Grid */}
            {rectificationResult.alternativeCandidates.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-200">
                    {currentLang === 'mr'
                      ? 'दुसरा प्रमाणित फोटो निवडा (एका टॅपमध्ये बदला):'
                      : currentLang === 'hi'
                      ? 'दूसरा प्रमाणित फोटो चुनें (एक टैप में बदलें):'
                      : 'Choose any verified replacement photo:'}
                  </span>
                  <span className="text-[11px] text-emerald-300/75 tabular-nums">
                    {rectificationResult.alternativeCandidates.length}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {rectificationResult.alternativeCandidates.slice(0, 6).map((cand, idx) => {
                    const isPicked = selectedReplacementUrl === cand.url;
                    return (
                      <button
                        key={`${cand.url}_${idx}`}
                        type="button"
                        onClick={() => void handlePickAlternative(cand)}
                        className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-black/40 ${
                          isPicked
                            ? 'border-emerald-400 ring-2 ring-emerald-400/40 scale-[1.02]'
                            : 'border-white/15 hover:border-emerald-300/60'
                        }`}
                      >
                        <CachedImg
                          src={cand.thumbnailUrl || cand.url}
                          alt={displayName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        {isPicked && (
                          <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-emerald-500 text-emerald-950 flex items-center justify-center shadow">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Option to pick local photo from device anytime */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingLocal}
                className="flex-1 py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-emerald-100 font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isUploadingLocal ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5 text-emerald-300" />
                )}
                <span>
                  {currentLang === 'mr'
                    ? 'फोनमधील फोटो लावा'
                    : currentLang === 'hi'
                    ? 'फोन से फोटो लगाएँ'
                    : 'Use Device Photo'}
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041D11] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {currentLang === 'mr' ? 'पूर्ण झाले' : currentLang === 'hi' ? 'हो गया' : 'Done'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
