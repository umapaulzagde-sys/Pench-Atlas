import React, { useState } from 'react';

interface PenchLogoProps {
  size?: number | string;
  className?: string;
  showText?: boolean;
}

export const PenchTigerReserveLogo: React.FC<PenchLogoProps> = ({
  size = 46,
  className = '',
  showText = false
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={`inline-flex items-center space-x-2.5 select-none ${className}`}>
      {/* Custom Independent Educational Field Atlas Emblem */}
      {!imgError ? (
        <div
          className="shrink-0 overflow-hidden rounded-[22%] shadow-sm ring-1 ring-emerald-200/40 bg-[#2B5934]"
          style={{ width: size, height: size }}
        >
          <img
            src="./assets/aistudio/Flora-and-Grassland-Pench-Logo_4f76919b.png"
            alt="Pench Flora Field Atlas Logo"
            width={typeof size === 'number' ? size : undefined}
            height={typeof size === 'number' ? size : undefined}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover scale-[1.06] block"
          />
        </div>
      ) : (
        <div
          style={{ width: size, height: size }}
          className="rounded-[22%] overflow-hidden flex items-center justify-center bg-[#2B5934] border border-emerald-300/40 shrink-0 shadow-sm text-amber-100 font-serif font-bold text-xs"
        >
          PF
        </div>
      )}

      {/* Optional Descriptive Label */}
      {showText && (
        <div className="flex flex-col">
          <span className="text-xs sm:text-sm font-extrabold text-emerald-200 tracking-tight leading-tight">
            पेंच वनस्पती अभ्यास ॲटलस
          </span>
          <span className="text-xs text-emerald-100/80 uppercase font-bold tracking-wider">
            Independent Educational Field Guide
          </span>
        </div>
      )}
    </div>
  );
};
