import React, { useState } from 'react';
import plusTreeBg from '../assets/images/plus_tree_bg_1795828997585.jpg';

/**
 * Full-viewport heritage Indian Giant Teak Plus Tree (Tectona grandis — Kannimara / Allapalli Mahavriksha)
 * backdrop with a measured deep-emerald atmospheric scrim so translucent glass tiles and text stay crisp.
 */
export const ForestAmbienceBackdrop: React.FC = () => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none bg-[#071B11]"
    >
      {/* 1. Deep forest canopy fallback base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(90% 60% at 50% 25%, rgba(34, 102, 62, 0.55) 0%, rgba(7, 27, 17, 0) 68%),' +
            'linear-gradient(172deg, #0A2417 0%, #071A11 52%, #05130C 100%)'
        }}
      />

      {/* 2. Heritage Indian Giant Teak Plus Tree (Kannimara / Allapalli Mahavriksha) */}
      {!imgFailed && (
        <img
          src={plusTreeBg}
          alt=""
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center opacity-95 scale-[1.02] brightness-[0.80] contrast-[1.05] saturate-[1.10] canopy-ambient-drift"
        />
      )}

      {/* 3. Measured translucent forest-depth scrim for WCAG AA text legibility over golden sunrise highlights */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 20, 12, 0.66) 0%, rgba(7, 25, 16, 0.42) 42%, rgba(5, 20, 12, 0.74) 100%)'
        }}
      />
    </div>
  );
};
