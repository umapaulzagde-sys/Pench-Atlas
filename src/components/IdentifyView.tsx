import React, { useState, useEffect } from 'react';
import { Compass, Layers, MapPin, BookOpen } from 'lucide-react';
import { GrassSpecies, GrassPhoto, Language } from '../types';
import { VisualIdentificationKey } from './VisualIdentificationKey';
import { GrassPartsModule } from './GrassPartsModule';
import { RegionalSpeciesView } from './RegionalSpeciesView';
import { GlossaryView } from './GlossaryView';
import { botanicalGlossary } from '../data/glossary';
import { grassParts } from '../data/grassParts';
import { toMarathiNumerals } from '../utils/translationEngine';

interface IdentifyViewProps {
  species: GrassSpecies[];
  cachedPhotos: GrassPhoto[];
  currentLang: Language;
  onSelectSpecies: (species: GrassSpecies) => void;
  initialSubTab?: 'toughKey' | 'regional' | 'parts' | 'glossary';
}

type IdentifySubTab = 'toughKey' | 'regional' | 'parts' | 'glossary';

export const IdentifyView: React.FC<IdentifyViewProps> = ({
  species,
  cachedPhotos,
  currentLang,
  onSelectSpecies,
  initialSubTab = 'toughKey'
}) => {
  const [subTab, setSubTab] = useState<IdentifySubTab>(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const formatNum = (n: number) => (currentLang === 'en' ? String(n) : toMarathiNumerals(n));

  const tools: Array<{
    id: IdentifySubTab;
    icon: React.FC<{ className?: string }>;
    titleMr: string;
    titleHi: string;
    titleEn: string;
    descMr: string;
    descHi: string;
    descEn: string;
    statLabel: string;
    iconTone: string;
  }> = [
    {
      id: 'toughKey',
      icon: Compass,
      titleMr: 'कठीण ओळख की',
      titleHi: 'पहचान कुंजी',
      titleEn: 'Visual ID Key',
      descMr: 'फुलोरा, स्पर्श, कुसळे व वाढीच्या स्वरूपावरून अचूक ओळख',
      descHi: 'पुष्पगुच्छ, स्पर्श और वृद्धि के आधार पर पहचान',
      descEn: 'Identify by inflorescence, feel, awns & growth habit',
      statLabel: currentLang === 'mr' ? '४ तपासणी निकष' : currentLang === 'hi' ? '४ जांच मानदंड' : '4 Field Criteria',
      iconTone: 'bg-emerald-100/90 text-[#14452F]'
    },
    {
      id: 'regional',
      icon: MapPin,
      titleMr: 'प्रदेशानुसार प्रजाती',
      titleHi: 'क्षेत्रानुसार प्रजातियां',
      titleEn: 'Regional Flora',
      descMr: 'विदर्भ, मराठवाडा, पश्चिम महाराष्ट्र, कोकण व खान्देश',
      descHi: 'विदर्भ, मराठवाड़ा, पश्चिम महाराष्ट्र, कोंकण व खानदेश',
      descEn: '5 Maharashtra ecological zones & tiger reserves',
      statLabel: currentLang === 'mr' ? `५ प्रदेश · ${formatNum(species.length)}` : currentLang === 'hi' ? `५ क्षेत्र · ${formatNum(species.length)}` : `5 Zones · ${species.length}`,
      iconTone: 'bg-amber-100/90 text-amber-900'
    },
    {
      id: 'parts',
      icon: Layers,
      titleMr: 'वनस्पती अवयव',
      titleHi: 'वनस्पति अंग',
      titleEn: 'Plant Anatomy',
      descMr: 'लॅग्युल, ऑरिकल, कॉलर व कणिकांची सचित्र ओळख',
      descHi: 'लिग्यूल, ऑरिकल, कॉलर व कणिकाओं की सचित्र पहचान',
      descEn: 'Illustrated Ligule, Auricle, Collar & spikelets',
      statLabel: currentLang === 'mr' ? `${formatNum(grassParts.length)} सचित्र अवयव` : currentLang === 'hi' ? `${formatNum(grassParts.length)} सचित्र अंग` : `${grassParts.length} Diagrams`,
      iconTone: 'bg-teal-100/90 text-teal-900'
    },
    {
      id: 'glossary',
      icon: BookOpen,
      titleMr: 'वनस्पती शब्दकोश',
      titleHi: 'वानस्पतिक शब्दकोश',
      titleEn: 'Botanical Glossary',
      descMr: 'मराठी व इंग्रजी व्याख्यांसह संपूर्ण ऑफलाईन संदर्भ',
      descHi: 'विस्तृत व्याख्या सहित पूर्ण ऑफ़लाइन संदर्भ',
      descEn: 'Offline definitions with regional species examples',
      statLabel: currentLang === 'mr' ? `${formatNum(botanicalGlossary.length)}+ संज्ञा` : currentLang === 'hi' ? `${formatNum(botanicalGlossary.length)}+ शब्द` : `${botanicalGlossary.length}+ Terms`,
      iconTone: 'bg-sky-100/90 text-sky-900'
    }
  ];

  const activeTool = tools.find((item) => item.id === subTab) || tools[0];

  return (
    <div className="space-y-4 max-w-6xl mx-auto pb-24 animate-in fade-in duration-150">
      {/* Streamlined Emerald-Crystal Forest Header + Modular Glassmorphic Sub-Tab Chips */}
      <div className="glass-canopy-tile rounded-[26px] p-4 sm:p-5 space-y-3.5 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-52 h-52 rounded-full bg-amber-300/12 blur-3xl"
        />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <p className="text-[11px] font-semibold text-amber-300/95 tracking-wide">
              {currentLang === 'mr'
                ? 'पेंच व्याघ्र प्रकल्प · क्षेत्रीय ओळख व संदर्भ प्रणाली'
                : currentLang === 'hi'
                ? 'पेंच टाइगर रिज़र्व · क्षेत्रीय पहचान प्रणाली'
                : 'Pench Tiger Reserve · Field Identification Studio'}
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-tight">
              {currentLang === 'mr'
                ? activeTool.titleMr
                : currentLang === 'hi'
                ? activeTool.titleHi
                : activeTool.titleEn}
            </h2>
            <p className="text-xs sm:text-[13px] text-emerald-100/85 max-w-2xl leading-snug">
              {currentLang === 'mr'
                ? activeTool.descMr
                : currentLang === 'hi'
                ? activeTool.descHi
                : activeTool.descEn}
            </p>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-white/14 border border-white/25 text-xs font-extrabold text-amber-200 tabular-nums self-start sm:self-center shrink-0 backdrop-blur-md">
            {activeTool.statLabel}
          </div>
        </div>

        {/* Clean Modular Glassmorphic Selection Chips */}
        <div
          role="tablist"
          aria-label={currentLang === 'mr' ? 'ओळख साधने निवडा' : 'Identification tools'}
          className="relative flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 pb-0.5 sm:grid sm:grid-cols-2 lg:grid-cols-4"
        >
          {tools.map((tool) => {
            const Icon = tool.icon;
            const isActive = subTab === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSubTab(tool.id)}
                className={`shrink-0 sm:shrink min-h-[44px] px-2.5 py-2 rounded-xl text-left transition-all duration-200 cursor-pointer flex items-center gap-2 active:scale-[0.98] group ${
                  isActive
                    ? 'bg-[#10B981] text-white border border-emerald-300/60 shadow-[0_6px_18px_-4px_rgba(16,185,129,0.5)]'
                    : 'glass-light-tile glass-light-tile-hover text-white'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-white/10 border border-white/15 text-emerald-300 group-hover:bg-emerald-500/20'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>

                <div className="min-w-0 flex-1">
                  <span
                    className={`block text-[11.5px] sm:text-xs font-semibold leading-tight truncate ${
                      isActive ? 'text-white' : 'text-emerald-50'
                    }`}
                  >
                    {currentLang === 'mr' ? tool.titleMr : currentLang === 'hi' ? tool.titleHi : tool.titleEn}
                  </span>
                  <span
                    className={`block text-[10px] font-medium leading-tight mt-0.5 truncate tabular-nums ${
                      isActive ? 'text-emerald-50/90' : 'text-emerald-200/75'
                    }`}
                  >
                    {tool.statLabel}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-view Content */}
      {subTab === 'toughKey' && (
        <VisualIdentificationKey
          species={species}
          cachedPhotos={cachedPhotos}
          currentLang={currentLang}
          onSelectSpecies={onSelectSpecies}
          onRecordObservation={(sp) => onSelectSpecies(sp)}
        />
      )}

      {subTab === 'regional' && (
        <RegionalSpeciesView
          species={species}
          cachedPhotos={cachedPhotos}
          currentLang={currentLang}
          onSelectSpecies={onSelectSpecies}
        />
      )}

      {subTab === 'parts' && <GrassPartsModule currentLang={currentLang} />}

      {subTab === 'glossary' && <GlossaryView currentLang={currentLang} />}
    </div>
  );
};
