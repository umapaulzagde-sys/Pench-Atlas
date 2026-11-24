/**
 * Report Species Image Modal
 * (चुकीचा फोटो नोंदवा व AI बॉटनिकल इन्स्पेक्टरद्वारे दुरुस्ती करा)
 * Allows users to report any suspicious or incorrect grass/legume image,
 * triggering Gemini 3.8 Flash to investigate web herbarium records online
 * and rectify the photograph in real-time.
 */

import React, { useState } from 'react';
import {
  X,
  Flag,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Loader2,
  ExternalLink,
  ShieldCheck,
  Search,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import { reportAndRectifySpeciesImage, ImageReportResult, ImageSlotType } from '../services/imageReportService';
import { CachedImg } from './CachedImg';

interface ReportSpeciesImageModalProps {
  species: GrassSpecies;
  currentImageUrl: string;
  currentLang: Language;
  onClose: () => void;
  onImageRectified: (newPhotoUrl: string, newThumbnailUrl: string, result: ImageReportResult) => void;
  imageType?: ImageSlotType;
}

const COMMON_REASONS = [
  { id: 'wrong_species', labelMr: 'हा फोटो या प्रजातीचा नाही', labelEn: 'Image belongs to another species' },
  { id: 'marvel_confusion', labelMr: 'इतर प्रजातीशी गल्लत झाली आहे', labelEn: 'Confused with another species' },
  { id: 'poor_quality', labelMr: 'अस्पष्ट किंवा गैर-वनस्पतीशास्त्रीय गुणवत्ता', labelEn: 'Blurry or non-botanical quality' },
  { id: 'wrong_inflorescence', labelMr: 'पाने, फुलोरा किंवा भाग चुकीचा दिसत आहे', labelEn: 'Wrong leaves, inflorescence or part morphology' },
  { id: 'other', labelMr: 'इतर कारण', labelEn: 'Other specific reason' }
];

const SEED_REASONS = [
  { id: 'wrong_seed_species', labelMr: 'हा बियाणे / शेंगेचा फोटो या प्रजातीचा नाही', labelEn: 'Seed / pod photo belongs to a different species' },
  { id: 'not_seed_photo', labelMr: 'फोटोमध्ये बियाणे स्पष्ट दिसत नाही (फक्त पान/फुलोरा आहे)', labelEn: 'Does not clearly show seeds, caryopsis, or pods' },
  { id: 'poor_seed_quality', labelMr: 'अस्पष्ट किंवा गैर-वनस्पतीशास्त्रीय बियाणे फोटो', labelEn: 'Blurry or low-quality seed photograph' },
  { id: 'other', labelMr: 'इतर कारण', labelEn: 'Other specific reason' }
];

const TREE_SLOT_LABELS: Record<string, { mr: string; en: string; icon: string }> = {
  tree_monsoon_photo: { mr: 'पावसाळा वृक्ष फोटो', en: 'Monsoon Tree Photo', icon: '🌧️' },
  tree_winter_photo: { mr: 'हिवाळा वृक्ष फोटो', en: 'Winter Tree Photo', icon: '❄️' },
  tree_summer_photo: { mr: 'उन्हाळा वृक्ष फोटो', en: 'Summer Tree Photo', icon: '☀️' },
  tree_trunk_photo: { mr: 'खोड व साल फोटो', en: 'Trunk & Bark Photo', icon: '🪵' },
  tree_leaves_photo: { mr: 'पाने फोटो', en: 'Leaves Photo', icon: '🍃' },
  tree_flowers_photo: { mr: 'फुले फोटो', en: 'Flowers Photo', icon: '🌸' },
  tree_fruit_photo: { mr: 'फळे व बिया फोटो', en: 'Fruit & Seeds Photo', icon: '🫐' }
};

export const ReportSpeciesImageModal: React.FC<ReportSpeciesImageModalProps> = ({
  species,
  currentImageUrl,
  currentLang,
  onClose,
  onImageRectified,
  imageType = 'hero'
}) => {
  const isSeedReport = imageType === 'seed';
  const treeSlotLabel = TREE_SLOT_LABELS[imageType];
  const isTreePartReport = Boolean(treeSlotLabel);
  const reasonOptions = isSeedReport ? SEED_REASONS : COMMON_REASONS;
  const [selectedReasonId, setSelectedReasonId] = useState<string>(isSeedReport ? 'wrong_seed_species' : 'wrong_species');
  const [customComment, setCustomComment] = useState<string>('');
  const [isInvestigating, setIsInvestigating] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [rectificationResult, setRectificationResult] = useState<ImageReportResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const selectedReasonObj = reasonOptions.find(r => r.id === selectedReasonId);
  const finalReasonText = selectedReasonId === 'other'
    ? (customComment || 'वापरकर्त्याने फोटो चुकीचा असल्याचे नोंदवले.')
    : `${selectedReasonObj?.labelMr || 'चुकीचा फोटो'}${customComment ? ' - ' + customComment : ''}`;

  const handleSubmitReport = async () => {
    setIsInvestigating(true);
    setErrorMessage('');
    setCurrentStep(1);

    const stepTimer1 = setTimeout(() => setCurrentStep(2), 700);
    const stepTimer2 = setTimeout(() => setCurrentStep(3), 1600);

    try {
      const result = await reportAndRectifySpeciesImage(
        {
          speciesId: species.id,
          scientificName: species.scientificName,
          marathiName: species.marathiName,
          family: species.family,
          plantType: species.plantType,
          reportedImageUrl: currentImageUrl,
          userReason: finalReasonText,
          imageType
        },
        species
      );

      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      setCurrentStep(4);
      setRectificationResult(result);

      onImageRectified(result.rectifiedImageUrl, result.thumbnailUrl, result);
    } catch (err: any) {
      console.error('Error reporting image:', err);
      setErrorMessage(
        currentLang === 'mr'
          ? 'तपासणी दरम्यान त्रुटी आली. कृपया पुन्हा प्रयत्न करा.'
          : 'Error occurred during AI investigation. Please try again.'
      );
    } finally {
      setIsInvestigating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-red-500/20 space-y-4 animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-red-100 border border-red-300 flex items-center justify-center text-red-700 text-xl shrink-0">
              {isSeedReport ? '🌱' : isTreePartReport ? treeSlotLabel.icon : '🚩'}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base sm:text-lg font-black text-stone-900">
                  {isSeedReport
                    ? (currentLang === 'mr' ? 'चुकीचा बियाणे फोटो नोंदवा' : currentLang === 'hi' ? 'गलत बीज फोटो रिपोर्ट करें' : 'Report Authentic Seed Photo')
                    : isTreePartReport
                    ? (currentLang === 'mr' ? `चुकीचा ${treeSlotLabel.mr} नोंदवा` : `Report ${treeSlotLabel.en}`)
                    : (currentLang === 'mr' ? 'चुकीचा फोटो नोंदवा' : currentLang === 'hi' ? 'गलत फोटो रिपोर्ट करें' : 'Report Incorrect Image')}
                </h3>
                <span className="text-[10px] font-black uppercase tracking-wider bg-red-100 text-red-900 px-2 py-0.5 rounded-full">
                  {currentLang === 'mr' ? 'AI निरीक्षक' : 'AI Inspector'}
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                {currentLang === 'en' ? species.englishName : species.marathiName} ({species.scientificName})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Initial Reporting Form (Before Rectification) */}
        {!rectificationResult ? (
          <div className="space-y-4">
            {/* Current Suspect Image Preview */}
            <div className="bg-stone-50 rounded-2xl p-3 border border-stone-200 flex items-center space-x-3">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-stone-200 shrink-0 border border-stone-300 relative">
                {currentImageUrl ? (
                  <CachedImg
                    src={currentImageUrl}
                    alt={species.marathiName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-stone-500 text-xs font-bold">
                    {treeSlotLabel ? treeSlotLabel.icon : '🔍'}
                  </div>
                )}
                <span className="absolute bottom-0 inset-x-0 bg-red-900/90 text-white text-[9px] font-bold text-center py-0.5">
                  {isSeedReport
                    ? (currentLang === 'mr' ? 'बियाणे फोटो' : 'Seed Photo')
                    : isTreePartReport
                    ? (currentLang === 'mr' ? treeSlotLabel.mr : treeSlotLabel.en)
                    : (currentLang === 'mr' ? 'संशयित' : 'Reported')}
                </span>
              </div>

              <div className="text-xs space-y-1">
                <span className="font-bold text-stone-900 block text-sm">
                  {species.marathiName}
                </span>
                <span className="text-stone-500 italic block font-serif">
                  {species.scientificName}
                </span>
                <span className="inline-block text-[10px] px-2 py-0.5 rounded-md bg-stone-200 text-stone-700 font-mono">
                  {species.family || 'Botanical'}
                </span>
              </div>
            </div>

            {/* Reason Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-800 block">
                {isSeedReport
                  ? (currentLang === 'mr' ? 'या बियाणे फोटोमध्ये कोणती चूक आहे?:' : 'What is wrong with this seed photo?:')
                  : (currentLang === 'mr' ? 'या फोटोमध्ये कोणती चूक आहे?:' : currentLang === 'hi' ? 'इस फोटो में क्या गलती है?:' : 'What is wrong with this image?')}
              </label>

              <div className="space-y-1.5">
                {reasonOptions.map((reason) => (
                  <label
                    key={reason.id}
                    className={`flex items-start space-x-2.5 p-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                      selectedReasonId === reason.id
                        ? 'bg-red-50/70 border-red-300 text-red-950 font-bold'
                        : 'bg-white border-stone-200 hover:bg-stone-50 text-stone-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="report_reason"
                      checked={selectedReasonId === reason.id}
                      onChange={() => setSelectedReasonId(reason.id)}
                      className="mt-0.5 text-red-600 focus:ring-red-500"
                    />
                    <span>{currentLang === 'mr' ? reason.labelMr : reason.labelEn}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Custom Notes */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700 block">
                {currentLang === 'mr' ? 'अतिरिक्त माहिती किंवा शंका (ऐच्छिक):' : 'Additional Notes (Optional):'}
              </label>
              <textarea
                value={customComment}
                onChange={(e) => setCustomComment(e.target.value)}
                placeholder={
                  isSeedReport
                    ? (currentLang === 'mr'
                        ? 'उदा. हे बियाणे गव्हासारखे किंवा इतर गवताचे दिसत आहे, या प्रजातीच्या शेंगा/बी असे नसतात...'
                        : 'e.g. These seeds look like a different species...')
                    : (currentLang === 'mr'
                        ? 'उदा. या गवताचा फुलोरा मारवेलसारखा दिसत नाही, पानांवर केस नाहीत...'
                        : 'e.g. Inflorescence does not match...')
                }
                rows={2}
                className="w-full text-xs p-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>

            {/* AI Inspector Workflow Info Callout */}
            <div className="bg-amber-50 rounded-2xl p-3 border border-amber-200 flex items-start space-x-2.5 text-xs text-amber-950">
              <Sparkles className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {currentLang === 'mr'
                  ? 'तुम्ही नोंदवलेली माहिती थेट AI बॉटनिकल इन्स्पेक्टरकडे जाईल. तो वेबवर BSI, Kew Gardens व वनस्पती अर्काईव्ह शोधून योग्य फोटो ॲपमध्ये आपोआप बदलेल.'
                  : 'Your report will go to the AI Botanical Inspector. Gemini will research web archives (BSI/Kew) and automatically rectify the photograph.'}
              </p>
            </div>

            {/* Live Progress Bar during Investigation */}
            {isInvestigating && (
              <div className="bg-emerald-950 text-white rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center space-x-2 text-amber-300">
                    <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                    <span>{currentLang === 'mr' ? 'AI बॉटनिकल इन्स्पेक्टर तपासणी करत आहे...' : 'AI Botanical Inspector is investigating...'}</span>
                  </span>
                  <span className="font-mono text-emerald-300">
                    {currentStep === 1 ? (currentLang === 'mr' ? '२५%' : '25%') : currentStep === 2 ? (currentLang === 'mr' ? '६०%' : '60%') : currentStep === 3 ? (currentLang === 'mr' ? '८५%' : '85%') : (currentLang === 'mr' ? '१००%' : '100%')}
                  </span>
                </div>

                <div className="space-y-1 text-[11px] text-emerald-200">
                  <p className={currentStep >= 1 ? 'font-bold text-amber-300' : 'opacity-60'}>
                    ✓ {currentLang === 'mr' ? '१. वापरकर्त्याची तक्रार व प्रजाती वैज्ञानिक नाव प्राप्त झाले.' : '1. Received user report and species scientific name.'}
                  </p>
                  <p className={currentStep >= 2 ? 'font-bold text-amber-300' : 'opacity-60'}>
                    {currentStep >= 2 ? '✓' : '•'} {currentLang === 'mr' ? '२. BSI Flora, Kew Gardens व Wikimedia Botanical वर शोध सुरू आहे...' : '2. Searching BSI Flora, Kew Gardens & Wikimedia archives...'}
                  </p>
                  <p className={currentStep >= 3 ? 'font-bold text-amber-300' : 'opacity-60'}>
                    {currentStep >= 3 ? '✓' : '•'} {currentLang === 'mr' ? '३. अस्सल फुलोरा व कुसळ लक्षणे ताडून पाहत आहे...' : '3. Verifying authentic inflorescence & diagnostic traits...'}
                  </p>
                </div>
              </div>
            )}

            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-100 text-red-900 border border-red-300 text-xs font-medium">
                {errorMessage}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center space-x-3 pt-1">
              <button
                onClick={handleSubmitReport}
                disabled={isInvestigating}
                className="flex-1 py-3 px-4 rounded-xl bg-red-800 hover:bg-red-900 text-white font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-md transition-all cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>
                  {isInvestigating
                    ? (currentLang === 'mr' ? 'तपासणी सुरू आहे...' : 'Investigating Online...')
                    : (currentLang === 'mr' ? 'AI इन्स्पेक्टरकडे पाठवा व दुरुस्ती करा' : 'Submit to AI Inspector & Rectify')}
                </span>
              </button>

              <button
                onClick={onClose}
                disabled={isInvestigating}
                className="px-4 py-3 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50 text-xs font-bold transition-colors"
              >
                {currentLang === 'mr' ? 'रद्द करा' : 'Cancel'}
              </button>
            </div>
          </div>
        ) : (
          /* Success / Rectification Result View */
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Header Badge */}
            <div className="bg-emerald-100 text-emerald-950 p-3.5 rounded-2xl border border-emerald-300 flex items-center space-x-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <div>
                <span className="font-black text-xs block">
                  {currentLang === 'mr' ? 'AI इन्स्पेक्टरने फोटोची दुरुस्ती केली!' : 'AI Inspector Rectified the Photo!'}
                </span>
                <span className="text-[11px] text-emerald-800">
                  {currentLang === 'mr'
                    ? 'नवीन प्रमाणित बॉटनिकल छायाचित्र ॲपमध्ये यशस्वीरीत्या लागू करण्यात आले आहे.'
                    : 'Verified botanical photograph has been successfully applied across the app.'}
                </span>
              </div>
            </div>

            {/* Side-by-side Before & After Preview */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Old Reported Image */}
              <div className="bg-red-50 p-2.5 rounded-2xl border border-red-200 space-y-1.5">
                <span className="text-[10px] font-bold text-red-900 uppercase tracking-wider block">
                  {currentLang === 'mr' ? '❌ जुना संशयित फोटो' : '❌ Reported Photo'}
                </span>
                <div className="h-28 rounded-xl overflow-hidden bg-stone-200 border border-red-300">
                  <CachedImg
                    src={currentImageUrl}
                    alt="Old reported"
                    className="w-full h-full object-cover opacity-75 grayscale-25"
                  />
                </div>
                <span className="text-[10px] text-red-700 block truncate italic">
                  {currentLang === 'mr' ? 'तक्रार: ' : 'Issue: '}
                  {currentLang === 'en' ? (selectedReasonObj?.labelEn || customComment || 'Incorrect photo') : finalReasonText}
                </span>
              </div>

              <div className="bg-emerald-50 p-2.5 rounded-2xl border border-emerald-300 space-y-1.5">
                <span className="text-[10px] font-bold text-emerald-950 uppercase tracking-wider block">
                  {rectificationResult.rectifiedImageUrl
                    ? (currentLang === 'mr' ? '✅ AI प्रमाणित अस्सल फोटो' : '✅ Verified Authentic Photo')
                    : (currentLang === 'mr' ? '🚫 चुकीचा फोटो काढला' : '🚫 Wrong Image Removed')}
                </span>
                {rectificationResult.rectifiedImageUrl ? (
                  <>
                    <div className="h-28 rounded-xl overflow-hidden bg-emerald-900/10 border border-emerald-500 shadow-xs">
                      <CachedImg
                        src={rectificationResult.rectifiedImageUrl}
                        alt="Rectified authentic"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-emerald-900 block truncate">
                      {rectificationResult.attribution.caption}
                    </span>
                  </>
                ) : (
                  <div className="h-28 rounded-xl bg-white border border-emerald-200 flex items-center justify-center p-2 text-center text-[11px] font-bold text-emerald-950">
                    {currentLang === 'mr'
                      ? 'अस्सल छायाचित्र न मिळाल्याने चुकीचा फोटो लावला गेला नाही — चुकीचा फोटो कायमचा काढला.'
                      : 'Wrong photo removed cleanly. No unverified fallback was attached.'}
                  </div>
                )}
              </div>
            </div>

            {/* AI Scientific Reasoning Card */}
            <div className="bg-stone-50 rounded-2xl p-3.5 border border-stone-200 space-y-1 text-xs text-stone-800">
              <span className="font-bold block text-[11px] uppercase tracking-wider text-emerald-900 flex items-center space-x-1">
                <span>📚</span>
                <span>{currentLang === 'mr' ? 'AI इन्स्पेक्टर वनस्पतीशास्त्रीय निर्वाळा:' : 'AI Inspector Botanical Verdict:'}</span>
              </span>
              <p className="leading-relaxed">
                {rectificationResult.aiVerdict}
              </p>
              <div className="pt-1.5 border-t border-stone-200 text-[10px] text-stone-500 flex items-center justify-between">
                <span>
                  {currentLang === 'mr' ? 'स्रोत: ' : 'Source: '}
                  {rectificationResult.attribution.source} ({rectificationResult.attribution.license})
                </span>
                <span className="font-bold text-emerald-800">
                  {currentLang === 'mr' ? 'विश्वासार्हता: ' : 'Confidence: '}
                  {rectificationResult.confidence}%
                </span>
              </div>
            </div>

            {/* Close / Done Button */}
            <button
              onClick={onClose}
              className="w-full py-3.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-black text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-lg transition-all cursor-pointer active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>{currentLang === 'mr' ? 'नवीन फोटो ॲपमध्ये पहा ➔' : 'View Updated Image in App ➔'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
