import React from 'react';
import plusTreeBg from '../assets/images/plus_tree_bg_1795828997585.jpg';

/**
 * Pench Teak Plus Tree Forest Backdrop (Always Dark Mode)
 * Displays the authentic Teak Plus Tree woodland photo beneath translucent frosted glass tiles,
 * paired with a gentle dark emerald scrim so white & emerald Devanagari typography stays crisp.
 */
export const ForestAmbienceBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none bg-[#061810]"
    >
      <img
        src={plusTreeBg}
        alt=""
        className="w-full h-full object-cover object-center scale-[1.02]"
      />
      {/* Balanced dark forest veil so Teak Plus Tree shines through transparent glass tiles */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(4, 18, 12, 0.42) 0%, rgba(5, 22, 14, 0.34) 45%, rgba(4, 16, 10, 0.54) 100%)'
        }}
      />
    </div>
  );
};
