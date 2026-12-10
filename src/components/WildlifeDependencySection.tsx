import React, { useEffect, useState } from 'react';
import {
  Binoculars,
  Feather,
  Bug,
  Leaf,
  AlertTriangle,
  PawPrint,
  ShieldAlert,
  Volume2,
  Square,
  Loader2
} from 'lucide-react';
import { GrassSpecies, Language } from '../types';
import {
  getSpeciesWildlifeProfile,
  getLocalizedWildlifeLists
} from '../utils/wildlifeDependencyHelper';
import { ReadableBulletList } from './ReadableBulletList';
import { SpeakSectionButton } from './SpeakSectionButton';
import { aiVoicePlayer, AiVoiceSnapshot } from '../services/aiVoicePlayer';
import { buildSnippetId } from '../utils/botanicalSpeechHelper';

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
  const [voiceSnap, setVoiceSnap] = useState<AiVoiceSnapshot>(() => aiVoicePlayer.getSnapshot());

  useEffect(() => {
    return aiVoicePlayer.subscribe(setVoiceSnap);
  }, []);

  const profile = getSpeciesWildlifeProfile(species);
  const data = getLocalizedWildlifeLists(profile, currentLang);

  const animalsLabel =
    currentLang === 'mr'
      ? 'वन्यप्राणी व सस्तन'
      : currentLang === 'hi'
      ? 'वन्यजीव व स्तनधारी'
      : 'Animals & Mammals';
  const birdsLabel =
    currentLang === 'mr'
      ? 'पक्षी'
      : currentLang === 'hi'
      ? 'पक्षी'
      : 'Birds & Avifauna';
  const reptilesLabel =
    currentLang === 'mr'
      ? 'सरपटणारे व उभयचर'
      : currentLang === 'hi'
      ? 'सरीसृप व उभयचर'
      : 'Reptiles & Amphibians';
  const insectsLabel =
    currentLang === 'mr'
      ? 'कीटक व फुलपाखरे'
      : currentLang === 'hi'
      ? 'कीट व परागणक'
      : 'Insects & Pollinators';

  const joinList = (items: string[]) => {
    const clean = items.map((s) => s.trim()).filter(Boolean);
    if (clean.length <= 1) return clean[0] || '';
    const conj = currentLang === 'mr' ? ' आणि ' : currentLang === 'hi' ? ' और ' : ' and ';
    if (clean.length === 2) return `${clean[0]}${conj}${clean[1]}`;
    return `${clean.slice(0, -1).join(', ')}${conj}${clean[clean.length - 1]}`;
  };

  const buildGroupSentence = (
    group: 'animals' | 'birds' | 'reptiles' | 'insects',
    items: string[]
  ): string => {
    const list = joinList(items.slice(0, 6));
    if (!list) return '';
    if (currentLang === 'mr') {
      if (group === 'animals') return `वन्यप्राण्यांमध्ये ${list} या वनस्पतीवर अवलंबून असतात.`;
      if (group === 'birds') return `पक्ष्यांमध्ये ${list} अन्न किंवा आश्रयासाठी येथे येतात.`;
      if (group === 'reptiles') return `सरपटणाऱ्या आणि उभयचर प्राण्यांमध्ये ${list} या परिसरात आढळतात.`;
      return `कीटक आणि परागीभवन करणाऱ्यांमध्ये ${list} यांचा सहभाग महत्त्वाचा असतो.`;
    }
    if (currentLang === 'hi') {
      if (group === 'animals') return `वन्यजीवों और स्तनधारियों में ${list} इस वनस्पति पर निर्भर रहते हैं।`;
      if (group === 'birds') return `पक्षियों में ${list} भोजन या आश्रय के लिए यहाँ आते हैं।`;
      if (group === 'reptiles') return `सरीसृप और उभयचर जीवों में ${list} इस आवास में पाए जाते हैं।`;
      return `कीट और परागणकों में ${list} इस प्रजाति से जुड़े रहते हैं।`;
    }
    if (group === 'animals') return `Among mammals and forest wildlife, ${list} interact closely with this species.`;
    if (group === 'birds') return `Birds such as ${list} visit this plant for food, nectar, or shelter.`;
    if (group === 'reptiles') return `Reptiles and amphibians including ${list} use the shelter around this species.`;
    return `Insects and pollinators such as ${list} are closely associated with this plant.`;
  };

  const animalsSpeech = buildGroupSentence('animals', data.animals);
  const birdsSpeech = buildGroupSentence('birds', data.birds);
  const reptilesSpeech = buildGroupSentence('reptiles', data.reptiles);
  const insectsSpeech = buildGroupSentence('insects', data.insects);

  const fullWildlifeSpeech = [
    data.howUseful,
    animalsSpeech,
    birdsSpeech,
    reptilesSpeech,
    insectsSpeech
  ]
    .filter(Boolean)
    .join(' ');

  const renderSpeakableList = (items: string[], scopeKey: string, dotColor: string) => (
    <ul className="space-y-1 text-sm sm:text-[0.95rem] text-emerald-50 leading-relaxed">
      {items.slice(0, compact ? 4 : 6).map((item, idx) => {
        const snippetId = buildSnippetId(`${species.id}_wl_${scopeKey}_${idx}`, item);
        const isThisActive = voiceSnap.activeSnippetId === snippetId;
        const isPlaying = isThisActive && voiceSnap.status === 'playing';
        const isConnecting = isThisActive && voiceSnap.status === 'connecting';
        return (
          <li key={idx}>
            <button
              type="button"
              onClick={() => {
                aiVoicePlayer.unlockAudio();
                void aiVoicePlayer.speakSnippet({
                  snippetId,
                  text: item,
                  lang: currentLang
                });
              }}
              aria-pressed={isPlaying}
              className={`group/wl w-full text-left flex items-start gap-2 rounded-lg px-1.5 py-1 -mx-1.5 transition-colors cursor-pointer ${
                isPlaying || isConnecting
                  ? 'bg-emerald-400/20 ring-1 ring-emerald-300/45'
                  : 'hover:bg-white/[0.08]'
              }`}
            >
              <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full shrink-0 mt-2.5 ${dotColor}`} />
              <span className="flex-1">{item}</span>
              <span
                aria-hidden="true"
                className={`shrink-0 mt-1 transition-colors ${
                  isPlaying || isConnecting
                    ? 'text-amber-300'
                    : 'text-emerald-200/35 group-hover/wl:text-emerald-200'
                }`}
              >
                {isConnecting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isPlaying ? (
                  <Square className="w-3 h-3 fill-current" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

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
      <div className="flex items-start justify-between gap-3">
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

        <SpeakSectionButton
          snippetId={`${species.id}::wildlife_all`}
          text={fullWildlifeSpeech}
          currentLang={currentLang}
          tone={data.isCautionNote ? 'amber' : 'teal'}
        />
      </div>

      {/* 4 Modular Dark Glass Cards: Mammals | Birds | Reptiles & Amphibians | Insects & Pollinators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* 1. Animals / Mammals */}
        <div className="bg-teal-950/45 rounded-xl p-3.5 sm:p-4 border border-teal-400/25 space-y-2">
          <div className="flex items-center justify-between gap-2">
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
            <SpeakSectionButton
              snippetId={`${species.id}::wl_animals`}
              text={animalsSpeech || `${animalsLabel}. ${data.animals.slice(0, 6).join(', ')}`}
              currentLang={currentLang}
              tone="teal"
            />
          </div>
          {renderSpeakableList(data.animals, 'animals', 'bg-teal-300')}
        </div>

        {/* 2. Birds */}
        <div className="bg-emerald-950/45 rounded-xl p-3.5 sm:p-4 border border-emerald-400/25 space-y-2">
          <div className="flex items-center justify-between gap-2">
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
            <SpeakSectionButton
              snippetId={`${species.id}::wl_birds`}
              text={birdsSpeech || `${birdsLabel}. ${data.birds.slice(0, 6).join(', ')}`}
              currentLang={currentLang}
              tone="emerald"
            />
          </div>
          {renderSpeakableList(data.birds, 'birds', 'bg-emerald-300')}
        </div>

        {/* 3. Reptiles & Amphibians */}
        <div className="bg-lime-950/40 rounded-xl p-3.5 sm:p-4 border border-lime-400/25 space-y-2">
          <div className="flex items-center justify-between gap-2">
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
            <SpeakSectionButton
              snippetId={`${species.id}::wl_reptiles`}
              text={reptilesSpeech || `${reptilesLabel}. ${data.reptiles.slice(0, 6).join(', ')}`}
              currentLang={currentLang}
              tone="emerald"
            />
          </div>
          {renderSpeakableList(data.reptiles, 'reptiles', 'bg-lime-300')}
        </div>

        {/* 4. Insects & Pollinators */}
        <div className="bg-amber-950/35 rounded-xl p-3.5 sm:p-4 border border-amber-400/25 space-y-2">
          <div className="flex items-center justify-between gap-2">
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
            <SpeakSectionButton
              snippetId={`${species.id}::wl_insects`}
              text={insectsSpeech || `${insectsLabel}. ${data.insects.slice(0, 6).join(', ')}`}
              currentLang={currentLang}
              tone="amber"
            />
          </div>
          {renderSpeakableList(data.insects, 'insects', 'bg-amber-300')}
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
        <div className="flex items-center justify-between gap-2">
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
          <SpeakSectionButton
            snippetId={`${species.id}::wl_how`}
            text={data.howUseful}
            currentLang={currentLang}
            tone={data.isCautionNote ? 'rose' : 'amber'}
          />
        </div>
        <ReadableBulletList
          text={data.howUseful}
          currentLang={currentLang}
          tone="dark"
          maxVisible={3}
          speakScope={`${species.id}_wl_how`}
        />
      </div>
    </section>
  );
};
