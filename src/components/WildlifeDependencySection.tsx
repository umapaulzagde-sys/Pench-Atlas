import React from 'react';
import {
  Binoculars,
  Feather,
  Bug,
  Leaf,
  AlertTriangle,
  PawPrint,
  ShieldAlert
} from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import {
  getSpeciesWildlifeProfile,
  getLocalizedWildlifeLists
} from '../utils/wildlifeDependencyHelper';
import { ReadableBulletList } from './ReadableBulletList';

/** Clean inline SVG Reptile / Lizard glyph matching Lucide 2px stroke language */
const ReptileIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 17c1.5-2.5 4.5-4.5 8-5.5 2.5-.7 4.5-2.5 5.5-5.5" />
    <path d="M18.5 6c.8-.3 1.8 0 2.2.8.4.7 0 1.7-.7 2.1l-1.5.6" />
    <path d="M9.5 13.5 7 11" />
    <path d="M11.5 15.5 13 19" />
    <path d="M14.5 10.5 12 8" />
    <path d="M16 12.5 19 14" />
    <path d="M5 17c-1.2 1.2-2 2.5-2 4" />
  </svg>
);

interface WildlifeDependencySectionProps {
  species: GrassSpecies;
  currentLang: Language;
  compact?: boolean;
}

export const WildlifeDependencySection: React.FC<WildlifeDependencySectionProps> = ({
  species,
  currentLang,
  compact = false
}) => {
  const profile = getSpeciesWildlifeProfile(species);
  const data = getLocalizedWildlifeLists(profile, currentLang);

  return (
    <section
      aria-label="Dependent Wildlife"
      className={`rounded-2xl p-4 sm:p-5 border space-y-4 ${
        data.isCautionNote
          ? 'bg-amber-950/35 border-amber-400/30'
          : 'bg-white/[0.06] border-teal-400/25'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${
              data.isCautionNote
                ? 'bg-amber-400/20 text-amber-300 border-amber-400/35'
                : 'bg-teal-400/20 text-teal-300 border-teal-400/35'
            }`}
          >
            {data.isCautionNote ? (
              <ShieldAlert className="w-5 h-5" />
            ) : (
              <Binoculars className="w-5 h-5" />
            )}
          </span>
          <div className="min-w-0">
            <h4 className="font-bold text-white text-base sm:text-lg leading-snug">
              {currentLang === 'mr'
                ? 'या प्रजातीवर अवलंबून वन्यजीव (प्राणी · पक्षी · सरपटणारे · कीटक)'
                : currentLang === 'hi'
                ? 'इस प्रजाति पर निर्भर वन्यजीव (पशु · पक्षी · सरीसृप · कीट)'
                : 'Dependent Wildlife (Animals · Birds · Reptiles · Insects)'}
            </h4>
            <p className="text-sm text-emerald-100/80 mt-0.5 leading-snug">
              {data.roles.map((r) => r.label).join(' · ')}
            </p>
          </div>
        </div>
      </div>

      {/* 4 Modular Dark Glass Cards: Mammals | Birds | Reptiles & Amphibians | Insects & Pollinators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* 1. Animals / Mammals */}
        <div className="bg-teal-950/45 rounded-xl p-3.5 sm:p-4 border border-teal-400/25 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-teal-200">
            <PawPrint className="w-4 h-4 text-teal-300 shrink-0" />
            <span>
              {currentLang === 'mr'
                ? 'वन्यप्राणी व सस्तन (Animals)'
                : currentLang === 'hi'
                ? 'वन्यजीव व स्तनधारी (Animals)'
                : 'Animals & Mammals'}
            </span>
          </div>
          <ul className="space-y-1.5 text-sm sm:text-[0.95rem] text-emerald-50 leading-relaxed">
            {data.animals.slice(0, compact ? 4 : 6).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-teal-300 shrink-0 mt-2.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 2. Birds */}
        <div className="bg-emerald-950/45 rounded-xl p-3.5 sm:p-4 border border-emerald-400/25 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-200">
            <Feather className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>
              {currentLang === 'mr'
                ? 'पक्षी (Birds)'
                : currentLang === 'hi'
                ? 'पक्षी (Birds)'
                : 'Birds & Avifauna'}
            </span>
          </div>
          <ul className="space-y-1.5 text-sm sm:text-[0.95rem] text-emerald-50 leading-relaxed">
            {data.birds.slice(0, compact ? 4 : 6).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-emerald-300 shrink-0 mt-2.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 3. Reptiles & Amphibians */}
        <div className="bg-lime-950/40 rounded-xl p-3.5 sm:p-4 border border-lime-400/25 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-lime-200">
            <ReptileIcon className="w-4 h-4 text-lime-300 shrink-0" />
            <span>
              {currentLang === 'mr'
                ? 'सरपटणारे व उभयचर (Reptiles & Amphibians)'
                : currentLang === 'hi'
                ? 'सरीसृप व उभयचर (Reptiles & Amphibians)'
                : 'Reptiles & Amphibians'}
            </span>
          </div>
          <ul className="space-y-1.5 text-sm sm:text-[0.95rem] text-emerald-50 leading-relaxed">
            {data.reptiles.slice(0, compact ? 4 : 6).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-lime-300 shrink-0 mt-2.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 4. Insects & Pollinators */}
        <div className="bg-amber-950/35 rounded-xl p-3.5 sm:p-4 border border-amber-400/25 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-200">
            <Bug className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              {currentLang === 'mr'
                ? 'कीटक व फुलपाखरे (Insects & Pollinators)'
                : currentLang === 'hi'
                ? 'कीट व परागणक (Insects & Pollinators)'
                : 'Insects & Pollinators'}
            </span>
          </div>
          <ul className="space-y-1.5 text-sm sm:text-[0.95rem] text-emerald-50 leading-relaxed">
            {data.insects.slice(0, compact ? 4 : 6).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-amber-300 shrink-0 mt-2.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Ecological How-They-Depend Summary */}
      <div
        className={`rounded-xl p-3.5 sm:p-4 border space-y-1.5 ${
          data.isCautionNote
            ? 'bg-rose-950/40 border-rose-400/30'
            : 'bg-emerald-950/65 border-emerald-400/25'
        }`}
      >
        <span
          className={`font-bold text-sm flex items-center gap-2 ${
            data.isCautionNote ? 'text-rose-200' : 'text-amber-300'
          }`}
        >
          {data.isCautionNote ? (
            <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
          ) : (
            <Leaf className="w-4 h-4 text-emerald-300 shrink-0" />
          )}
          <span>
            {currentLang === 'mr'
              ? 'परिसंस्था संबंध व उपयोगिता'
              : currentLang === 'hi'
              ? 'पारिस्थितिक संबंध व उपयोगिता'
              : 'How Wildlife Depend on This Species'}
          </span>
        </span>
        <ReadableBulletList
          text={data.howUseful}
          currentLang={currentLang}
          tone="dark"
          maxVisible={3}
        />
      </div>
    </section>
  );
};
