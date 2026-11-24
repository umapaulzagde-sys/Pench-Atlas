import React, { useState } from 'react';
import penchMeadowBg from '../assets/images/pench_botanical_meadow_bg_1795438204768.jpg';

/**
 * Full-viewport vivid Nagpur Pench Tiger Reserve botanical sunrise meadow & Satpura canopy backdrop.
 * Keeps the real Pench flora photography sharp and vibrant (no cloudy white wash) with a measured
 * deep-emerald atmospheric depth gradient so crisp translucent panels and white text read effortlessly.
 */
export const ForestAmbienceBackdrop: React.FC = () => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none bg-[#071B11]"
    >
      {/* 1. Deep Pench canopy fallback base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(90% 60% at 20% 10%, rgba(28, 92, 58, 0.55) 0%, rgba(7, 27, 17, 0) 65%),' +
            'linear-gradient(172deg, #0A2417 0%, #071A11 52%, #05130C 100%)'
        }}
      />

      {/* 2. Vivid, unclouded Nagpur Pench sunrise savanna meadow & Satpura teak-Palas photography */}
      {!imgFailed && (
        <img
          src={penchMeadowBg}
          alt=""
          loading="eager"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center opacity-95 scale-[1.02] brightness-[0.76] contrast-[1.04] saturate-[1.12] canopy-ambient-drift"
        />
      )}

      {/* 3. Measured translucent forest-depth scrim (no milky white fog; preserves rich Pench foliage glow) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 20, 12, 0.68) 0%, rgba(7, 25, 16, 0.38) 38%, rgba(5, 20, 12, 0.72) 100%)'
        }}
      />
    </div>
  );
};
