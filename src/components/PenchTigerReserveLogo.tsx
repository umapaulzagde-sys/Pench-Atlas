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
      {/* Official Uploaded Pench Tiger Reserve Logo */}
      {!imgError ? (
        <img
          src="/pench-logo.svg"
          alt="Pench Tiger Reserve Maharashtra Official Logo"
          width={typeof size === 'number' ? size : undefined}
          height={typeof size === 'number' ? (size * 1.25) : undefined}
          onError={() => setImgError(true)}
          className="shrink-0 object-contain rounded-md shadow-sm border border-amber-300/40 bg-white"
          style={{ width: size, height: typeof size === 'number' ? size * 1.25 : 'auto' }}
        />
      ) : (
        <div
          style={{ width: size, height: typeof size === 'number' ? size * 1.25 : 'auto' }}
          className="rounded-md overflow-hidden flex flex-col bg-[#F8BC1C] border border-amber-400 shrink-0 shadow-sm"
        >
          {/* Top Yellow Block with Tiger Eye Calligraphy */}
          <div className="flex-1 bg-[#F8BC1C] flex items-center justify-center relative p-1">
            <span className="font-serif font-black text-stone-900 tracking-tighter text-sm">
              pench
            </span>
          </div>
          {/* Bottom White Label */}
          <div className="bg-white py-0.5 px-1 text-center border-t border-amber-200">
            <span className="text-[7px] font-bold text-stone-900 block leading-tight">
              Tiger Reserve
            </span>
          </div>
          <div className="bg-[#F8BC1C] py-0.5 px-1 text-center">
            <span className="text-[5.5px] font-black text-stone-900 block tracking-wider">
              MAHARASHTRA
            </span>
          </div>
        </div>
      )}

      {/* Optional Descriptive Label */}
      {showText && (
        <div className="flex flex-col">
          <span className="text-xs sm:text-sm font-extrabold text-amber-300 tracking-tight leading-tight">
            पेंच व्याघ्र प्रकल्प
          </span>
          <span className="text-[10px] text-emerald-200 uppercase font-bold tracking-wider">
            Pench Tiger Reserve, Maharashtra
          </span>
        </div>
      )}
    </div>
  );
};
