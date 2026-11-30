import React, { useState, useMemo } from 'react';
import { BookOpen, Search, ArrowLeft } from 'lucide-react';
import { botanicalGlossary } from '../data/glossary';
import { Language } from '../types';
import { toMarathiNumerals } from '../utils/translationEngine';

interface GlossaryViewProps {
  currentLang: Language;
  onBack?: () => void;
}

export const GlossaryView: React.FC<GlossaryViewProps> = ({ currentLang, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filteredTerms = useMemo(() => {
    return botanicalGlossary.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      return (
        item.termEn.toLowerCase().includes(term) ||
        item.termMr.toLowerCase().includes(term) ||
        item.definitionEn.toLowerCase().includes(term) ||
        item.definitionMr.toLowerCase().includes(term) ||
        (item.exampleSpecies && item.exampleSpecies.toLowerCase().includes(term))
      );
    });
  }, [searchTerm, selectedCategory]);

  const categories = [
    { id: 'All', labelMr: 'सर्व संज्ञा', labelEn: 'All' },
    { id: 'Leaf', labelMr: 'पाने (Leaf)', labelEn: 'Leaf' },
    { id: 'Inflorescence', labelMr: 'पुष्पगुच्छ (Floral)', labelEn: 'Inflorescence' },
    { id: 'Stem', labelMr: 'खोड (Stem)', labelEn: 'Stem' },
    { id: 'Habit', labelMr: 'स्वरूप (Habit)', labelEn: 'Habit' },
    { id: 'Legume', labelMr: 'द्विदल शिंबी (Legume)', labelEn: 'Legume' },
    { id: 'Restoration', labelMr: 'कुरण पुनर्वसन', labelEn: 'Restoration' },
    { id: 'General', labelMr: 'सामान्य (General)', labelEn: 'General' }
  ];

  const formatNum = (n: number) => (currentLang === 'en' ? String(n) : toMarathiNumerals(n));

  return (
    <div className="space-y-4 pb-12">
      {/* Standalone Header Bar ONLY when opened directly outside IdentifyView (with onBack) */}
      {onBack && (
        <div className="glass-crystal-dark rounded-[26px] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-400/20 border border-sky-300/30 text-sky-300 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">
                {currentLang === 'mr' ? 'वनस्पतीशास्त्र शब्दकोश' : 'Botanical Glossary'}
              </h2>
              <p className="text-xs text-emerald-100/75">
                {currentLang === 'mr'
                  ? `${formatNum(botanicalGlossary.length)}+ गवत व द्विदल वनस्पतीशास्त्रीय संज्ञा · १००% ऑफलाईन`
                  : `${botanicalGlossary.length}+ Grass & Legume Terms · 100% Offline`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="min-h-[42px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#042114] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{currentLang === 'mr' ? 'मागे जा' : 'Back'}</span>
          </button>
        </div>
      )}

      {/* Dark Glass Search & Category Filter Module */}
      <div className="glass-crystal-dark rounded-[26px] p-4 space-y-3 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-300/90 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                currentLang === 'mr'
                  ? 'संज्ञा शोधा (उदा. Ligule, Glume, Awn, Climax, Legume, Rhizobium, CPT)...'
                  : 'Search botanical term (e.g. Ligule, Glume, Awn, Climax, Legume, CPT)...'
              }
              className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl glass-canopy-input text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-400/50 text-white placeholder:text-emerald-100/50"
            />
          </div>
          <span className="text-xs font-extrabold text-emerald-200 bg-emerald-500/18 border border-emerald-400/30 px-3 py-2 rounded-xl tabular-nums shrink-0 self-start sm:self-auto">
            {formatNum(filteredTerms.length)} / {formatNum(botanicalGlossary.length)}
          </span>
        </div>

        <div className="bg-black/25 border border-white/12 p-1 rounded-2xl flex items-center gap-1 overflow-x-auto text-xs no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`min-h-[38px] px-3.5 rounded-xl font-bold transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-emerald-500 text-[#042114] shadow-xs'
                  : 'text-emerald-100/85 hover:bg-white/10'
              }`}
            >
              {currentLang === 'mr' ? cat.labelMr : cat.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Modular Dark Glass Terms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filteredTerms.map((term) => (
          <div
            key={term.id}
            className="glass-crystal-dark glass-crystal-dark-hover rounded-[24px] p-4 flex flex-col justify-between space-y-2.5 text-white"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {term.termMr}
                  </h3>
                  <p className="text-xs font-semibold text-emerald-300/90 italic">
                    {term.termEn}
                  </p>
                </div>

                <span className="text-xs font-extrabold bg-emerald-500/18 text-emerald-200 border border-emerald-400/25 px-2.5 py-0.5 rounded-lg uppercase tracking-wider shrink-0">
                  {term.category}
                </span>
              </div>

              {currentLang !== 'en' ? (
                <div className="text-xs text-emerald-50/90 mt-2.5 leading-relaxed bg-white/[0.06] p-3 rounded-2xl border border-white/12">
                  <span className="font-extrabold text-emerald-300 block text-xs mb-0.5">मराठी व्याख्या:</span>
                  {term.definitionMr}
                </div>
              ) : (
                <div className="text-xs text-emerald-50/90 mt-2.5 leading-relaxed bg-white/[0.06] p-3 rounded-2xl border border-white/12">
                  <span className="font-extrabold text-emerald-300 block text-xs mb-0.5">Definition:</span>
                  {term.definitionEn}
                </div>
              )}
            </div>

            {term.exampleSpecies && (
              <div className="pt-2 border-t border-white/10 text-xs text-emerald-100/75">
                <span className="font-bold text-white">
                  {currentLang === 'mr' ? 'उदा. प्रजाती: ' : 'Example Species: '}
                </span>
                <span className="italic">{term.exampleSpecies}</span>
              </div>
            )}
          </div>
        ))}

        {filteredTerms.length === 0 && (
          <div className="col-span-full glass-crystal-dark rounded-[24px] p-8 text-center text-sm font-semibold text-emerald-100/80">
            {currentLang === 'mr'
              ? 'कोणतीही संज्ञा सापडली नाही. कृपया वेगळा शब्द शोधा.'
              : 'No glossary terms matched your search.'}
          </div>
        )}
      </div>
    </div>
  );
};
