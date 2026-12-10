import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Download, Printer, Copy, Check, QrCode } from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import { getSureShotIdProfile } from '../utils/sureShotIdHelper';
import { localizeSeason } from '../utils/localization';

interface SpeciesQrTagModalProps {
  species: GrassSpecies;
  currentLang: Language;
  onClose: () => void;
}

export const SpeciesQrTagModal: React.FC<SpeciesQrTagModalProps> = ({
  species,
  currentLang,
  onClose
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const deepLink =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?species=${encodeURIComponent(species.id)}`
      : `https://pench-flora-atlas.app/?species=${encodeURIComponent(species.id)}`;

  const sureShot = getSureShotIdProfile(species);
  const cueText =
    currentLang === 'mr'
      ? sureShot.sureShotMr
      : currentLang === 'hi'
      ? sureShot.sureShotHi
      : sureShot.sureShotEn;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(deepLink, {
      width: 420,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#072416',
        light: '#FFFFFF'
      }
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [deepLink]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(deepLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {}
  };

  const handleDownloadSignboardPng = async () => {
    if (!qrDataUrl || isExporting) return;
    setIsExporting(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1420;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Crisp off-white weatherproof signboard canvas
      ctx.fillStyle = '#F7FAF7';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer botanical frame border
      ctx.strokeStyle = '#0D4A2F';
      ctx.lineWidth = 18;
      ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

      // Deep forest header band
      ctx.fillStyle = '#0A3522';
      ctx.fillRect(33, 33, canvas.width - 66, 148);

      ctx.fillStyle = '#A7F3D0';
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PENCH FLORA & GRASSLAND FIELD ATLAS', canvas.width / 2, 92);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 24px "Noto Sans Devanagari", sans-serif';
      ctx.fillText(
        currentLang === 'mr'
          ? 'निसर्ग भ्रमंती व रोपवाटिका ओळख फलक'
          : currentLang === 'hi'
          ? 'प्रकृति पथ व पौधशाला पहचान पट्टिका'
          : 'Nature Trail & Botanical Nursery Signboard',
        canvas.width / 2,
        142
      );

      // Primary Marathi / Local Name
      ctx.fillStyle = '#072416';
      ctx.font = '800 58px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        (currentLang === 'en' ? species.englishName : species.marathiName).slice(0, 32),
        canvas.width / 2,
        275
      );

      // English Name + Scientific Name
      ctx.fillStyle = '#14532D';
      ctx.font = 'italic 600 36px Georgia, serif';
      ctx.fillText(species.scientificName, canvas.width / 2, 338);

      ctx.fillStyle = '#334155';
      ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `${species.englishName}  ·  Family: ${species.family}`,
        canvas.width / 2,
        388
      );

      // Divider
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(110, 425);
      ctx.lineTo(canvas.width - 110, 425);
      ctx.stroke();

      // QR Code Card
      const qrImg = new Image();
      qrImg.src = qrDataUrl;
      await new Promise<void>((resolve, reject) => {
        qrImg.onload = () => resolve();
        qrImg.onerror = () => reject(new Error('QR load failed'));
      });

      const qrSize = 440;
      const qrX = (canvas.width - qrSize) / 2;
      const qrY = 465;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(qrX - 24, qrY - 24, qrSize + 48, qrSize + 48);
      ctx.strokeStyle = '#0D4A2F';
      ctx.lineWidth = 4;
      ctx.strokeRect(qrX - 24, qrY - 24, qrSize + 48, qrSize + 48);
      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

      // Scan prompt
      ctx.fillStyle = '#0A3522';
      ctx.font = '800 32px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        currentLang === 'mr'
          ? 'माहिती व मराठी आवाज मार्गदर्शकासाठी स्कॅन करा'
          : currentLang === 'hi'
          ? 'पूरी जानकारी व आवाज़ गाइड के लिए स्कैन करें'
          : 'Scan to Open Species Profile & Voice Guide',
        canvas.width / 2,
        985
      );

      // Sure-Shot Field ID wrapped lines
      ctx.fillStyle = '#1E293B';
      ctx.font = '500 27px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
      const words = cueText.split(/\s+/);
      const lines: string[] = [];
      let currentLine = '';
      for (const w of words) {
        const test = currentLine ? `${currentLine} ${w}` : w;
        if (ctx.measureText(test).width > canvas.width - 170) {
          if (currentLine) lines.push(currentLine);
          currentLine = w;
        } else {
          currentLine = test;
        }
      }
      if (currentLine) lines.push(currentLine);

      lines.slice(0, 3).forEach((line, idx) => {
        ctx.fillText(line, canvas.width / 2, 1055 + idx * 42);
      });

      // Flowering season footer strip
      ctx.fillStyle = '#065F46';
      ctx.font = '700 25px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `${currentLang === 'mr' ? 'फुलोरा हंगाम' : currentLang === 'hi' ? 'पुष्पन मौसम' : 'Flowering'}: ${localizeSeason(species.floweringSeason, currentLang)}`,
        canvas.width / 2,
        1225
      );

      // Credit footer
      ctx.fillStyle = '#475569';
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Compiled by Govind Mendhe · govind.mendhe@gmail.com', canvas.width / 2, 1340);

      const pngUrl = canvas.toDataURL('image/png');
      const { saveOrDownloadDataUrl } = await import('../utils/nativeFileExport');
      await saveOrDownloadDataUrl(
        pngUrl,
        `${species.scientificName.replace(/\s+/g, '_')}_QR_Tag.png`,
        {
          tryNativeShare: true,
          shareTitle: `${species.scientificName} QR Tag`
        }
      );
    } catch {
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      data-no-species-swipe="true"
      className="fixed inset-0 z-50 bg-black/82 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-[#071D12] border border-white/15 shadow-2xl overflow-hidden text-white animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 py-3 border-b border-white/12 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <QrCode className="w-4 h-4 text-emerald-300 shrink-0" />
            <h3 className="text-sm font-bold text-white truncate">
              {currentLang === 'mr'
                ? 'झाडाचा QR ओळख फलक (रोपवाटिका / निसर्ग वाट)'
                : currentLang === 'hi'
                ? 'पौधा QR पहचान पट्टिका'
                : 'Plant Signboard QR Tag'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Signboard Preview */}
        <div className="p-4">
          <div className="rounded-2xl bg-[#F7FAF7] text-[#072416] border-2 border-[#0D4A2F] overflow-hidden shadow-lg">
            <div className="bg-[#0A3522] text-white px-4 py-2.5 text-center">
              <p className="text-[10px] font-bold tracking-wider uppercase text-emerald-200">
                Flora and Grassland (Pench)
              </p>
              <p className="text-xs font-semibold text-white/95">
                {currentLang === 'mr'
                  ? 'निसर्ग भ्रमंती व रोपवाटिका ओळख फलक'
                  : currentLang === 'hi'
                  ? 'प्रकृति पथ व पौधशाला पट्टिका'
                  : 'Nature Trail & Nursery Plant Tag'}
              </p>
            </div>

            <div className="p-4 text-center space-y-2.5">
              <div>
                <h4 className="text-xl font-extrabold text-[#072416] leading-tight">
                  {currentLang === 'en' ? species.englishName : species.marathiName}
                </h4>
                <p className="text-sm italic font-semibold text-emerald-900 mt-0.5" data-no-dom-translate="true">
                  {species.scientificName}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {species.englishName} · {species.family}
                </p>
              </div>

              <div className="inline-flex p-2.5 bg-white rounded-xl border border-emerald-900/20 shadow-xs">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR code for ${species.scientificName}`}
                    className="w-44 h-44 object-contain"
                  />
                ) : (
                  <div className="w-44 h-44 bg-slate-100 rounded-lg" />
                )}
              </div>

              <p className="text-xs font-bold text-[#0A3522]">
                {currentLang === 'mr'
                  ? 'माहिती व मराठी आवाजासाठी स्कॅन करा'
                  : currentLang === 'hi'
                  ? 'पूरी जानकारी व आवाज़ के लिए स्कैन करें'
                  : 'Scan to open profile & audio guide'}
              </p>

              <p className="text-[11px] text-slate-700 leading-snug line-clamp-2 px-1">
                {cueText}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-4 pb-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleDownloadSignboardPng}
            disabled={!qrDataUrl || isExporting}
            className="min-h-[42px] px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#051B10] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{currentLang === 'mr' ? 'PNG जतन' : currentLang === 'hi' ? 'PNG सेव' : 'Save PNG'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[42px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span>{currentLang === 'mr' ? 'प्रिंट' : currentLang === 'hi' ? 'प्रिंट' : 'Print'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="min-h-[42px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copiedLink ? (
              <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            )}
            <span>
              {copiedLink
                ? currentLang === 'mr' ? 'कॉपी झाले' : 'Copied'
                : currentLang === 'mr' ? 'लिंक' : 'Link'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
