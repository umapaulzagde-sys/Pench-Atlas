import React, { useState } from 'react';
import { Sparkles, X, ChevronRight, Search } from 'lucide-react';
import { grassParts } from '../data/grassParts';
import { GrassPartInfo, Language } from '../types';
import { t } from '../utils/strings';

interface GrassPartsModuleProps {
  currentLang: Language;
}

export const GrassPartsModule: React.FC<GrassPartsModuleProps> = ({ currentLang }) => {
  const [selectedPart, setSelectedPart] = useState<GrassPartInfo | null>(null);
  const [filterCategory, setFilterCategory] = useState<'All' | 'Priority' | 'Vegetative' | 'Floral' | 'Inflorescence'>('All');

  const filteredParts = grassParts.filter((part) => {
    if (filterCategory === 'Priority') return part.isDiagnosticPriority;
    if (filterCategory !== 'All') return part.category === filterCategory;
    return true;
  });

  return (
    <div className="space-y-4 pb-8">
      {/* Compact Hand-Lens Tip & Dark Glass Category Filter Strip */}
      <div className="glass-crystal-dark rounded-[24px] p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-white">
        <div className="bg-black/25 border border-white/12 p-1 rounded-2xl flex items-center gap-1 overflow-x-auto no-scrollbar text-xs">
          {[
            { id: 'All' as const, mr: 'सर्व ११ अवयव', hi: 'सभी ११ अंग', en: 'All 11 Parts' },
            { id: 'Priority' as const, mr: 'मुख्य ओळख अवयव (३)', hi: 'मुख्य अंग (३)', en: 'Primary (3)' },
            { id: 'Vegetative' as const, mr: 'पाने व खोड', hi: 'पत्ती व तना', en: 'Vegetative' },
            { id: 'Floral' as const, mr: 'फुले व कणिका', hi: 'पुष्प व कणिकाएं', en: 'Floral' },
            { id: 'Inflorescence' as const, mr: 'फुलोरा', hi: 'पुष्पगुच्छ', en: 'Inflorescence' }
          ].map((cat) => {
            const active = filterCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilterCategory(cat.id)}
                className={`min-h-[38px] px-3.5 rounded-xl font-bold transition-all whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? cat.id === 'Priority'
                      ? 'bg-amber-400 text-[#1F1404] shadow-xs'
                      : 'bg-emerald-500 text-[#042114] shadow-xs'
                    : 'text-emerald-100/85 hover:bg-white/10'
                }`}
              >
                {cat.id === 'Priority' && <Sparkles className="w-3.5 h-3.5 shrink-0" />}
                <span>{currentLang === 'mr' ? cat.mr : currentLang === 'hi' ? cat.hi : cat.en}</span>
              </button>
            );
          })}
        </div>

        <div className="bg-amber-400/15 border border-amber-300/30 px-3.5 py-2 rounded-2xl text-xs font-bold text-amber-200 inline-flex items-center gap-1.5 shrink-0 self-start lg:self-auto">
          <Search className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>
            {currentLang === 'mr'
              ? '१०x भिंगाचा (Hand Lens) वापर करा'
              : currentLang === 'hi'
              ? '१०x हैंड लेंस का उपयोग करें'
              : 'Use 10x Field Hand Lens'}
          </span>
        </div>
      </div>

      {/* Grid of Illustrated Dark Glassmorphic Modular Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredParts.map((part) => (
          <div
            key={part.id}
            onClick={() => setSelectedPart(part)}
            className={`glass-crystal-dark glass-crystal-dark-hover rounded-[24px] p-4 cursor-pointer flex flex-col justify-between group text-white ${
              part.isDiagnosticPriority ? 'ring-1 ring-amber-400/55' : ''
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2.5 gap-2">
                <span className="text-xs font-extrabold text-emerald-200/80 uppercase tracking-wide">
                  {part.category}
                </span>
                {part.isDiagnosticPriority && (
                  <span className="text-xs bg-amber-400 text-[#1F1404] px-2.5 py-0.5 rounded-lg font-black inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>{t('highDiagnosticValue', currentLang)}</span>
                  </span>
                )}
              </div>

              <div className="w-full h-36 bg-[#EEF6F1]/92 rounded-2xl border border-emerald-200/25 flex items-center justify-center p-2 mb-3 shadow-inner">
                <BotanicalSvgDiagram type={part.svgType} isPriority={part.isDiagnosticPriority} />
              </div>

              <h3 className="text-base font-extrabold text-white group-hover:text-emerald-300 transition-colors">
                {currentLang === 'hi' ? part.nameHi : currentLang === 'en' ? part.nameEn : part.nameMr}
              </h3>
              <p className="text-xs font-semibold text-emerald-300/90 mb-1.5">
                {part.nameEn}
              </p>

              <p className="text-xs text-emerald-100/75 line-clamp-3 leading-relaxed">
                {currentLang === 'en' ? part.diagnosticDescriptionEn : part.diagnosticDescriptionMr}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/12 flex items-center justify-between text-xs font-extrabold text-emerald-300">
              <span>
                {currentLang === 'mr'
                  ? 'तपशीलवार रचना पहा'
                  : currentLang === 'hi'
                  ? 'विस्तृत संरचना देखें'
                  : 'View Illustrated Details'}
              </span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        ))}
      </div>

      {/* Dark Glassmorphic Part Detail Modal */}
      {selectedPart && (
        <div
          className="fixed inset-0 z-50 bg-[#030F0A]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
          onClick={() => setSelectedPart(null)}
        >
          <div
            className="glass-crystal-dark rounded-[28px] max-w-2xl w-full p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-4 border border-white/20 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-white/12 pb-3.5 gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-extrabold text-white">
                    {currentLang === 'hi' ? selectedPart.nameHi : currentLang === 'en' ? selectedPart.nameEn : selectedPart.nameMr}
                  </h3>
                  {selectedPart.isDiagnosticPriority && (
                    <span className="text-xs bg-amber-400 text-[#1F1404] px-2.5 py-0.5 rounded-lg font-black">
                      {t('highDiagnosticValue', currentLang)}
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold text-emerald-300 mt-0.5">
                  {selectedPart.nameEn} · {selectedPart.category}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPart(null)}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full h-48 bg-[#EEF6F1]/95 rounded-2xl border border-emerald-200/30 flex items-center justify-center p-3 shadow-inner">
              <BotanicalSvgDiagram type={selectedPart.svgType} isPriority={selectedPart.isDiagnosticPriority} large />
            </div>

            <div className="bg-emerald-500/12 p-4 rounded-2xl border border-emerald-400/25 text-xs sm:text-sm text-emerald-50 space-y-1">
              <span className="font-extrabold text-emerald-300 block">
                {currentLang === 'mr' ? 'वनस्पतीशास्त्रीय वर्णन:' : currentLang === 'hi' ? 'वानस्पतिक विवरण:' : 'Botanical Description:'}
              </span>
              <p className="leading-relaxed">
                {currentLang === 'en' ? selectedPart.diagnosticDescriptionEn : selectedPart.diagnosticDescriptionMr}
              </p>
            </div>

            <div className="bg-amber-400/12 p-4 rounded-2xl border border-amber-300/30 text-xs sm:text-sm text-amber-50 space-y-1">
              <span className="font-extrabold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>
                  {currentLang === 'mr' ? 'क्षेत्रात कसे तपासावे? (१०x भिंग टीप):' : currentLang === 'hi' ? 'क्षेत्रीय निरीक्षण सुझाव:' : 'Field Examination Tip (10x Lens):'}
                </span>
              </span>
              <p className="leading-relaxed">
                {currentLang === 'en' ? selectedPart.fieldExaminationTipEn : selectedPart.fieldExaminationTipMr}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-extrabold text-emerald-200 uppercase tracking-wider mb-2">
                {currentLang === 'mr' ? 'विविध प्रजातींमधील प्रकार:' : currentLang === 'hi' ? 'विभिन्न प्रजातियों में प्रकार:' : 'Diagnostic Variations:'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedPart.variations.map((v, i) => (
                  <div key={i} className="bg-white/[0.06] p-3 rounded-2xl border border-white/12 text-xs">
                    <p className="font-extrabold text-white">
                      {currentLang === 'en' ? v.labelEn : v.labelMr}
                    </p>
                    <p className="text-emerald-100/75 mt-0.5 leading-relaxed">
                      {currentLang === 'en' ? v.descEn : v.descMr}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedPart(null)}
                className="min-h-[44px] px-5 bg-emerald-500 hover:bg-emerald-400 text-[#042114] rounded-xl text-xs font-extrabold transition-colors cursor-pointer"
              >
                {currentLang === 'mr' ? 'बंद करा' : currentLang === 'hi' ? 'बंद करें' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function BotanicalSvgDiagram({ type, isPriority, large }: { type: string; isPriority?: boolean; large?: boolean }) {
  const w = large ? 320 : 180;
  const h = large ? 160 : 120;

  switch (type) {
    case 'ligule':
      return (
        <svg width={w} height={h} viewBox="0 0 200 120" className="max-h-full">
          <rect x="75" y="10" width="30" height="100" rx="3" fill="#84cc16" opacity="0.3" stroke="#4d7c0f" strokeWidth="2" />
          <path d="M75,60 L75,110 L105,110 L105,60 Z" fill="#65a30d" opacity="0.5" stroke="#4d7c0f" strokeWidth="1.5" />
          <path d="M105,60 Q150,50 180,20 Q145,70 105,75 Z" fill="#84cc16" stroke="#4d7c0f" strokeWidth="2" />
          <path d="M75,60 Q90,52 105,60 L105,68 Q90,62 75,68 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.5" />
          <line x1="80" y1="56" x2="80" y2="52" stroke="#ca8a04" strokeWidth="2" />
          <line x1="86" y1="55" x2="86" y2="50" stroke="#ca8a04" strokeWidth="2" />
          <line x1="93" y1="55" x2="93" y2="49" stroke="#ca8a04" strokeWidth="2" />
          <line x1="100" y1="56" x2="100" y2="51" stroke="#ca8a04" strokeWidth="2" />
          <text x="35" y="45" fill="#ca8a04" fontSize="11" fontWeight="bold">Ligule</text>
          <line x1="68" y1="46" x2="85" y2="55" stroke="#ca8a04" strokeWidth="1.5" strokeDasharray="2 2" />
        </svg>
      );

    case 'auricle':
      return (
        <svg width={w} height={h} viewBox="0 0 200 120" className="max-h-full">
          <rect x="80" y="10" width="28" height="100" rx="3" fill="#84cc16" opacity="0.3" stroke="#4d7c0f" strokeWidth="2" />
          <path d="M80,60 Q65,65 60,52 Q68,48 80,55 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.5" />
          <path d="M108,60 Q123,65 128,52 Q120,48 108,55 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.5" />
          <path d="M108,60 Q145,52 175,30 Q145,68 108,72 Z" fill="#84cc16" stroke="#4d7c0f" strokeWidth="1.5" />
          <text x="15" y="40" fill="#ca8a04" fontSize="11" fontWeight="bold">Auricle</text>
          <line x1="45" y1="42" x2="65" y2="54" stroke="#ca8a04" strokeWidth="1.5" strokeDasharray="2 2" />
        </svg>
      );

    case 'collar':
      return (
        <svg width={w} height={h} viewBox="0 0 200 120" className="max-h-full">
          <rect x="80" y="10" width="30" height="100" rx="3" fill="#84cc16" opacity="0.3" stroke="#4d7c0f" strokeWidth="2" />
          <path d="M80,60 Q95,55 110,60 L110,68 Q95,63 80,68 Z" fill="#facc15" stroke="#a16207" strokeWidth="2.5" />
          <text x="35" y="45" fill="#a16207" fontSize="11" fontWeight="bold">Collar</text>
          <line x1="68" y1="48" x2="88" y2="62" stroke="#a16207" strokeWidth="1.5" strokeDasharray="2 2" />
        </svg>
      );

    case 'leaf_blade':
      return (
        <svg width={w} height={h} viewBox="0 0 200 120" className="max-h-full">
          <path d="M40,105 Q90,50 170,25 Q115,75 70,110 Z" fill="#65a30d" stroke="#365314" strokeWidth="2" />
          <path d="M55,108 Q95,60 170,25" stroke="#a3e635" strokeWidth="2" fill="none" />
          <text x="60" y="35" fill="#365314" fontSize="11" fontWeight="bold">Leaf Blade</text>
        </svg>
      );

    case 'inflorescence':
      return (
        <svg width={w} height={h} viewBox="0 0 200 120" className="max-h-full">
          <line x1="100" y1="110" x2="100" y2="40" stroke="#4d7c0f" strokeWidth="2.5" />
          <line x1="100" y1="40" x2="70" y2="15" stroke="#4d7c0f" strokeWidth="2" />
          <line x1="100" y1="40" x2="85" y2="10" stroke="#4d7c0f" strokeWidth="2" />
          <line x1="100" y1="40" x2="100" y2="8" stroke="#4d7c0f" strokeWidth="2" />
          <line x1="100" y1="40" x2="115" y2="10" stroke="#4d7c0f" strokeWidth="2" />
          <line x1="100" y1="40" x2="130" y2="15" stroke="#4d7c0f" strokeWidth="2" />
          <text x="30" y="30" fill="#15803d" fontSize="11" fontWeight="bold">Inflorescence</text>
        </svg>
      );

    case 'spikelet':
      return (
        <svg width={w} height={h} viewBox="0 0 200 120" className="max-h-full">
          <path d="M85,100 Q75,70 85,45 Q100,20 115,45 Q125,70 115,100 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
          <line x1="100" y1="20" x2="135" y2="5" stroke="#b45309" strokeWidth="2" />
          <text x="35" y="35" fill="#b45309" fontSize="11" fontWeight="bold">Spikelet</text>
        </svg>
      );

    case 'glume':
      return (
        <svg width={w} height={h} viewBox="0 0 200 120" className="max-h-full">
          <path d="M80,95 Q70,70 82,50 Q90,38 95,55 Q85,75 90,95 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <path d="M120,95 Q130,70 118,50 Q110,38 105,55 Q115,75 110,95 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
          <text x="45" y="30" fill="#475569" fontSize="11" fontWeight="bold">Glumes</text>
        </svg>
      );

    case 'lemma_palea':
      return (
        <svg width={w} height={h} viewBox="0 0 200 120" className="max-h-full">
          <path d="M85,85 Q75,55 90,30 Q105,15 105,30 Q92,60 100,85 Z" fill="#fed7aa" stroke="#c2410c" strokeWidth="2" />
          <path d="M102,85 Q108,60 106,35 L112,40 Q115,65 108,85 Z" fill="#ffedd5" stroke="#c2410c" strokeWidth="1.5" />
          <line x1="90" y1="30" x2="70" y2="10" stroke="#c2410c" strokeWidth="2" />
          <text x="15" y="25" fill="#c2410c" fontSize="11" fontWeight="bold">Lemma & Palea</text>
        </svg>
      );

    case 'node_internode':
      return (
        <svg width={w} height={h} viewBox="0 0 200 120" className="max-h-full">
          <rect x="88" y="10" width="24" height="100" fill="#84cc16" stroke="#4d7c0f" strokeWidth="2" />
          <ellipse cx="100" cy="60" rx="16" ry="6" fill="#facc15" stroke="#a16207" strokeWidth="2.5" />
          <text x="35" y="64" fill="#a16207" fontSize="11" fontWeight="bold">Node</text>
          <line x1="68" y1="60" x2="84" y2="60" stroke="#a16207" strokeWidth="1.5" strokeDasharray="2 2" />
          <text x="125" y="35" fill="#4d7c0f" fontSize="11" fontWeight="bold">Internode</text>
        </svg>
      );

    case 'culm':
      return (
        <svg width={w} height={h} viewBox="0 0 200 120" className="max-h-full">
          <rect x="90" y="5" width="20" height="110" rx="4" fill="#65a30d" stroke="#365314" strokeWidth="2" />
          <line x1="100" y1="5" x2="100" y2="115" stroke="#a3e635" strokeWidth="2" strokeDasharray="6 3" />
          <text x="45" y="45" fill="#365314" fontSize="11" fontWeight="bold">Culm (Stem)</text>
        </svg>
      );

    default:
      return (
        <svg width={w} height={h} viewBox="0 0 200 120" className="max-h-full">
          <circle cx="100" cy="60" r="30" fill="#84cc16" opacity="0.5" stroke="#4d7c0f" strokeWidth="2" />
          <text x="80" y="65" fill="#166534" fontSize="11" fontWeight="bold">{type}</text>
        </svg>
      );
  }
}
