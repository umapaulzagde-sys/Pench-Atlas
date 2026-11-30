import React, { useMemo } from 'react';
import { Ruler } from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import { toMarathiNumerals } from '../utils/translationEngine';
import { formatBotanicalHeight } from '../utils/botanicalFormatter';

interface RealScaleComparisonCardProps {
  species: GrassSpecies;
  currentLang: Language;
}

interface ScaleItem {
  id: 'seed' | 'leaf' | 'height';
  titleMr: string;
  titleHi: string;
  titleEn: string;
  measuredLabel: string;
  referenceMr: string;
  referenceHi: string;
  referenceEn: string;
  ratioPct: number; // 12–100% bar width for visual comparison
  refPct: number; // Reference marker position
}

function parseNumericMidpoint(text: string, unitPattern: RegExp): { min: number; max: number; unit: string } | null {
  if (!text) return null;
  const normalized = text.replace(/[–—]/g, '-');
  const m = normalized.match(unitPattern);
  if (!m) return null;
  const first = parseFloat(m[1]);
  const second = m[2] ? parseFloat(m[2]) : first;
  if (!Number.isFinite(first)) return null;
  return {
    min: first,
    max: Number.isFinite(second) ? second : first,
    unit: (m[3] || '').toLowerCase()
  };
}

function parseHeightMeters(heightRange?: string): number | null {
  if (!heightRange) return null;
  const norm = heightRange.replace(/[–—]/g, '-').toLowerCase();
  const cmMatch = parseNumericMidpoint(norm, /(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*(cm|सेमी)/i);
  if (cmMatch) {
    return ((cmMatch.min + cmMatch.max) / 2) / 100;
  }
  const mMatch = parseNumericMidpoint(norm, /(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*(m\b|meter|मीटर|मी\b)/i);
  if (mMatch) {
    return (mMatch.min + mMatch.max) / 2;
  }
  return null;
}

function parseSeedMm(seedText?: string): { midMm: number; label: string } | null {
  if (!seedText) return null;
  const mmMatch = parseNumericMidpoint(seedText, /(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*(mm|मिमी|मिलीमीटर)/i);
  if (mmMatch) {
    const mid = (mmMatch.min + mmMatch.max) / 2;
    const label = mmMatch.min === mmMatch.max ? `${mmMatch.min} mm` : `${mmMatch.min}–${mmMatch.max} mm`;
    return { midMm: mid, label };
  }
  const cmMatch = parseNumericMidpoint(seedText, /(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*(cm|सेमी|सेंटीमीटर)/i);
  if (cmMatch) {
    const mid = ((cmMatch.min + cmMatch.max) / 2) * 10;
    const label = cmMatch.min === cmMatch.max ? `${cmMatch.min} cm` : `${cmMatch.min}–${cmMatch.max} cm`;
    return { midMm: mid, label };
  }
  return null;
}

function parseLeafCm(leafText?: string): { midCm: number; label: string } | null {
  if (!leafText) return null;
  const cmMatch = parseNumericMidpoint(leafText, /(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*(cm|सेमी|सेंटीमीटर)/i);
  if (cmMatch) {
    const mid = (cmMatch.min + cmMatch.max) / 2;
    const label = cmMatch.min === cmMatch.max ? `${cmMatch.min} cm` : `${cmMatch.min}–${cmMatch.max} cm`;
    return { midCm: mid, label };
  }
  return null;
}

export const RealScaleComparisonCard: React.FC<RealScaleComparisonCardProps> = ({
  species,
  currentLang
}) => {
  const items = useMemo<ScaleItem[]>(() => {
    const list: ScaleItem[] = [];
    const localizeUnit = (raw: string) => {
      if (currentLang === 'en') return raw;
      const converted = toMarathiNumerals(raw);
      return converted
        .replace(/mm/gi, 'मिमी')
        .replace(/cm/gi, 'सेमी');
    };

    // 1. Seed / Fruit Visual Scale
    const seedParsed = parseSeedMm(`${species.seedAppearance || ''} ${species.seedCharacteristics || ''}`);
    if (seedParsed) {
      const mm = seedParsed.midMm;
      let refMr = 'मोहरीच्या दाण्याइतके (~२ मिमी)';
      let refHi = 'सरसों के दाने जितना (~२ मिमी)';
      let refEn = 'About a mustard seed (~2 mm)';
      let refMm = 2;

      if (mm <= 2.6) {
        refMr = 'मोहरीच्या दाण्याइतके (~२ मिमी)';
        refHi = 'सरसों के दाने जितना (~२ मिमी)';
        refEn = 'About a mustard seed (~2 mm)';
        refMm = 2;
      } else if (mm <= 6.5) {
        refMr = 'तांदळाच्या दाण्याइतके (~६ मिमी)';
        refHi = 'चावल के दाने जितना (~६ मिमी)';
        refEn = 'About a grain of rice (~6 mm)';
        refMm = 6;
      } else if (mm <= 13) {
        refMr = 'हरभऱ्याच्या दाण्याइतके (~९ मिमी)';
        refHi = 'चने के दाने जितना (~९ मिमी)';
        refEn = 'About a chickpea (~9 mm)';
        refMm = 9;
      } else if (mm <= 26) {
        refMr = 'काचेच्या गोटीइतके (~१८ मिमी)';
        refHi = 'कंचे के आकार का (~१८ मिमी)';
        refEn = 'About a small marble (~18 mm)';
        refMm = 18;
      } else {
        refMr = 'लिंबाच्या आकाराचे (~४५ मिमी)';
        refHi = 'नींबू के आकार का (~४५ मिमी)';
        refEn = 'About the size of a lime (~45 mm)';
        refMm = 45;
      }

      const maxScale = Math.max(mm, refMm) * 1.25;
      list.push({
        id: 'seed',
        titleMr: 'बियांचा / फळाचा आकार',
        titleHi: 'बीज / फल का आकार',
        titleEn: 'Seed / Fruit Scale',
        measuredLabel: localizeUnit(seedParsed.label),
        referenceMr: refMr,
        referenceHi: refHi,
        referenceEn: refEn,
        ratioPct: Math.min(96, Math.max(18, Math.round((mm / maxScale) * 100))),
        refPct: Math.min(96, Math.max(18, Math.round((refMm / maxScale) * 100)))
      });
    }

    // 2. Leaf Size Comparison
    const leafSource = [
      species.treeIdentification?.leavesPatternEn || '',
      species.treeIdentification?.leavesPatternMr || '',
      species.keyDiagnosticFeatures || ''
    ].join(' ');
    const leafParsed = parseLeafCm(leafSource);
    if (leafParsed) {
      const cm = leafParsed.midCm;
      let refMr = 'हाताच्या बोटाइतके (~८ सेमी)';
      let refHi = 'हाथ की उँगली जितना (~८ सेमी)';
      let refEn = 'About a finger length (~8 cm)';
      let refCm = 8;

      if (cm <= 3) {
        refMr = 'अंगठ्याच्या नखाइतके (~२ सेमी)';
        refHi = 'अंगूठे के नाखून जितना (~२ सेमी)';
        refEn = 'About a thumbnail (~2 cm)';
        refCm = 2;
      } else if (cm <= 11) {
        refMr = 'हाताच्या बोटाइतके (~८ सेमी)';
        refHi = 'उँगली की लंबाई जितना (~८ सेमी)';
        refEn = 'About a finger length (~8 cm)';
        refCm = 8;
      } else if (cm <= 24) {
        refMr = 'हाताच्या पंज्याइतके (~१७ सेमी)';
        refHi = 'हथेली के आकार का (~१७ सेमी)';
        refEn = 'About a human palm (~17 cm)';
        refCm = 17;
      } else {
        refMr = 'हाताच्या कोपराइतके (~३५ सेमी)';
        refHi = 'कोहनी से हथेली तक (~३५ सेमी)';
        refEn = 'About forearm length (~35 cm)';
        refCm = 35;
      }

      const maxScale = Math.max(cm, refCm) * 1.2;
      list.push({
        id: 'leaf',
        titleMr: 'पानाचा प्रत्यक्ष आकार',
        titleHi: 'पत्ते का वास्तविक आकार',
        titleEn: 'Leaf Scale',
        measuredLabel: localizeUnit(leafParsed.label),
        referenceMr: refMr,
        referenceHi: refHi,
        referenceEn: refEn,
        ratioPct: Math.min(96, Math.max(20, Math.round((cm / maxScale) * 100))),
        refPct: Math.min(96, Math.max(20, Math.round((refCm / maxScale) * 100)))
      });
    }

    // 3. Plant / Tree Height Comparison
    const heightM = parseHeightMeters(species.heightRange);
    if (heightM && heightM > 0) {
      let refMr = 'गुडघ्यापर्यंत उंच (~०.५ मी)';
      let refHi = 'घुटने तक ऊँचा (~०.५ मी)';
      let refEn = 'Knee height (~0.5 m)';
      let refM = 0.5;

      if (heightM <= 0.35) {
        refMr = 'घोट्यापर्यंत उंच (~०.२५ मी)';
        refHi = 'टखने तक ऊँचा (~०.२५ मी)';
        refEn = 'Ankle height (~0.25 m)';
        refM = 0.25;
      } else if (heightM <= 0.85) {
        refMr = 'गुडघ्यापर्यंत उंच (~०.५५ मी)';
        refHi = 'घुटने तक ऊँचा (~०.५५ मी)';
        refEn = 'Knee height (~0.55 m)';
        refM = 0.55;
      } else if (heightM <= 1.35) {
        refMr = 'कमरेपर्यंत उंच (~१.० मी)';
        refHi = 'कमर तक ऊँचा (~१.० मी)';
        refEn = 'Waist height (~1.0 m)';
        refM = 1.0;
      } else if (heightM <= 2.6) {
        refMr = 'माणसाच्या उंचीइतके (~१.७ मी)';
        refHi = 'व्यक्ति की ऊँचाई जितना (~१.७ मी)';
        refEn = 'Human height (~1.7 m)';
        refM = 1.7;
      } else if (heightM <= 7.5) {
        refMr = 'एकमजली घराइतके (~४.५ मी)';
        refHi = 'एकमंजिला घर जितना (~४.५ मी)';
        refEn = 'Single-storey house (~4.5 m)';
        refM = 4.5;
      } else {
        refMr = 'मोठा वनवृक्ष (~१५ मी छत्र)';
        refHi = 'ऊँचा वन वृक्ष (~१५ मी छत्र)';
        refEn = 'Tall forest canopy (~15 m)';
        refM = 15;
      }

      const maxScale = Math.max(heightM, refM) * 1.18;
      list.push({
        id: 'height',
        titleMr: 'वनस्पतीची प्रत्यक्ष उंची',
        titleHi: 'पौधे की वास्तविक ऊँचाई',
        titleEn: 'Field Height Scale',
        measuredLabel: formatBotanicalHeight(species.heightRange || '', currentLang),
        referenceMr: refMr,
        referenceHi: refHi,
        referenceEn: refEn,
        ratioPct: Math.min(96, Math.max(18, Math.round((heightM / maxScale) * 100))),
        refPct: Math.min(96, Math.max(18, Math.round((refM / maxScale) * 100)))
      });
    }

    return list;
  }, [species, currentLang]);

  if (items.length === 0) return null;

  return (
    <div className="glass-crystal-dark rounded-2xl p-4 sm:p-5 text-white space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Ruler className="w-4 h-4 text-emerald-300 shrink-0" />
          <h3 className="text-sm sm:text-base font-bold text-white truncate">
            {currentLang === 'mr'
              ? 'प्रत्यक्ष आकार तुलना (रूलर मार्गदर्शक)'
              : currentLang === 'hi'
              ? 'वास्तविक आकार तुलना (फील्ड स्केल)'
              : 'Real-Scale Field Size Guide'}
          </h3>
        </div>
        <span className="text-xs text-emerald-200/80 whitespace-nowrap">
          {currentLang === 'mr' ? 'दैनंदिन वस्तूंशी तुलना' : currentLang === 'hi' ? 'परिचित वस्तु से तुलना' : 'Everyday reference'}
        </span>
      </div>

      <div className={`grid grid-cols-1 ${items.length >= 2 ? 'sm:grid-cols-2' : ''} ${items.length >= 3 ? 'lg:grid-cols-3' : ''} gap-3`}>
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-xl bg-white/[0.06] border border-white/12 p-3 space-y-2.5"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-emerald-200/90">
                {currentLang === 'mr' ? item.titleMr : currentLang === 'hi' ? item.titleHi : item.titleEn}
              </span>
              <span className="text-xs font-extrabold text-white tabular-nums whitespace-nowrap">
                {item.measuredLabel}
              </span>
            </div>

            {/* Proportional Dual Visual Bar (Species vs Everyday Reference) */}
            <div className="space-y-1.5">
              <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300"
                  style={{ width: `${item.ratioPct}%` }}
                />
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-300/80"
                  style={{ width: `${item.refPct}%` }}
                />
              </div>
            </div>

            <p className="text-xs text-amber-200/95 leading-snug">
              {currentLang === 'mr' ? 'तुलना: ' : currentLang === 'hi' ? 'तुलना: ' : 'Ref: '}
              <span className="font-semibold text-white/95">
                {currentLang === 'mr' ? item.referenceMr : currentLang === 'hi' ? item.referenceHi : item.referenceEn}
              </span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
