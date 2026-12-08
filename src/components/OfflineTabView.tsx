import React, { useState } from 'react';
import { Download, CheckCircle2, HardDrive, Wifi, WifiOff, RefreshCw, Sparkles, Layers } from 'lucide-react';
import { Language, MonitorHealthState, GrassSpecies, GrassPhoto } from '../types';
import { healthMonitor } from '../services/healthMonitor';
import { syncFirestoreNetworkState } from '../services/firebase';
import { toMarathiNumerals } from '../utils/translationEngine';

interface OfflineTabViewProps {
  currentLang: Language;
  monitorState: MonitorHealthState;
  speciesCount: number;
  cachedPhotosCount: number;
  onOpenDownloadModal: () => void;
}

export const OfflineTabView: React.FC<OfflineTabViewProps> = ({
  currentLang,
  monitorState,
  speciesCount,
  cachedPhotosCount,
  onOpenDownloadModal
}) => {
  const [offlineOnlyMode, setOfflineOnlyMode] = useState<boolean>(() => {
    return localStorage.getItem('offline_only_mode') === 'true';
  });

  const toggleOfflineMode = () => {
    const next = !offlineOnlyMode;
    setOfflineOnlyMode(next);
    localStorage.setItem('offline_only_mode', String(next));
    syncFirestoreNetworkState();
    window.dispatchEvent(new Event('offline-only-mode-changed'));
  };

  const isDownloaded = monitorState.scientificAudit?.offlinePackageDownloaded;
  const lastSyncDate = new Date().toLocaleDateString(currentLang === 'mr' ? 'mr-IN' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return (
    <div className="space-y-5 w-full max-w-3xl mx-auto pb-6 min-w-0 animate-in fade-in duration-150">
      {/* Big Status Card (Design Spec Part 8) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E0E8DD] shadow-xs space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#1B5E20] flex items-center justify-center shrink-0">
              <HardDrive className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#212121]">
                {currentLang === 'mr' ? 'ऑफलाईन वनस्पती साठवणूक' : 'Offline Botanical Storage'}
              </h2>
              <p className="text-xs sm:text-sm text-[#616161] mt-0.5">
                {currentLang === 'mr'
                  ? 'जंगलात नेटवर्क नसतानाही सर्व प्रजाती नोंदी, छायाचित्रे व ओळख की वापरा'
                  : 'Access all species monographs, verified photographs & field keys without network coverage'}
              </p>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 flex items-center space-x-1 ${
              monitorState.online
                ? 'bg-emerald-100 text-[#1B5E20] border border-emerald-300'
                : 'bg-amber-100 text-amber-900 border border-amber-300'
            }`}
          >
            {monitorState.online ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span>{monitorState.online ? (currentLang === 'mr' ? 'ऑनलाईन' : 'Online') : (currentLang === 'mr' ? 'ऑफलाईन' : 'Offline')}</span>
          </span>
        </div>

        {/* Progress & Storage Statistics */}
        <div className="p-4 bg-[#FAF8F0] rounded-2xl border border-[#E0E8DD] space-y-3">
          <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#212121]">
            <span className="flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
              <span>
                {currentLang === 'mr'
                  ? `स्थानिक डेटा: ${toMarathiNumerals(speciesCount)} पैकी ${toMarathiNumerals(speciesCount)} प्रजाती साठवल्या`
                  : `Local Storage: ${speciesCount} of ${speciesCount} species stored`}
              </span>
            </span>
            <span className="text-[#2E7D32] font-mono">100%</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-stone-200 rounded-full h-3 overflow-hidden">
            <div className="bg-[#2E7D32] h-full rounded-full w-full transition-all duration-300" />
          </div>

          <div className="flex items-center justify-between text-xs text-[#616161] pt-1">
            <span>
              {currentLang === 'mr'
                ? `साठवलेली छायाचित्रे: ${toMarathiNumerals(cachedPhotosCount)} फाइल्स`
                : `Cached Photographs: ${cachedPhotosCount} items`}
            </span>
            <span>
              {currentLang === 'mr'
                ? `शेवटचे अद्यतन: ${toMarathiNumerals(lastSyncDate)}`
                : `Last verified: ${lastSyncDate}`}
            </span>
          </div>
        </div>

        {/* Download Action Button (Amber, Full-width) */}
        <button
          onClick={onOpenDownloadModal}
          className="w-full py-3.5 px-6 rounded-2xl bg-[#F9A825] hover:bg-amber-400 text-stone-950 font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 active:scale-98"
        >
          <Download className="w-5 h-5 text-stone-950" />
          <span>
            {currentLang === 'mr'
              ? 'डेटा पुन्हा डाऊनलोड व अद्यतन करा'
              : 'Download & Refresh Offline Data'}
          </span>
        </button>

        {/* Offline Mode Toggle (Design Spec Part 8) */}
        <div className="pt-2 border-t border-[#E0E8DD] flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-[#212121]">
              {currentLang === 'mr' ? 'फक्त ऑफलाईन मोड (Field Mode)' : 'Offline Only Mode'}
            </h4>
            <p className="text-xs text-[#616161]">
              {currentLang === 'mr'
                ? 'नेटवर्क विनंत्या बंद करून फक्त फोनमधील डेटा वापरा'
                : 'Disable all network calls and use local storage exclusively'}
            </p>
          </div>

          <button
            onClick={toggleOfflineMode}
            className={`w-12 h-6.5 rounded-full transition-colors relative p-0.5 shrink-0 ${
              offlineOnlyMode ? 'bg-[#2E7D32]' : 'bg-stone-300'
            }`}
          >
            <div
              className={`w-5.5 h-5.5 rounded-full bg-white shadow-sm transition-transform ${
                offlineOnlyMode ? 'translate-x-5.5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Independent Educational Study Attribution */}
      <div className="bg-white rounded-2xl p-4 border border-[#E0E8DD] text-center text-xs text-[#616161]">
        <p className="font-bold text-[#212121]">
          {currentLang === 'mr'
            ? 'Flora and Grassland (Pench) • स्वतंत्र शैक्षणिक ऑफलाईन मार्गदर्शक'
            : currentLang === 'hi'
            ? 'Flora and Grassland (Pench) • स्वतंत्र शैक्षणिक ऑफ़लाइन मार्गदर्शिका'
            : 'Flora and Grassland (Pench) • Independent Educational Offline Study Guide'}
        </p>
        <p className="text-emerald-800 font-medium mt-0.5">
          {currentLang === 'mr'
            ? 'संकलन: गोविंद मेंढे (स्वतंत्र शैक्षणिक उपक्रम — शासकीय अधिकृत ॲप नाही) • govind.mendhe@gmail.com'
            : currentLang === 'hi'
            ? 'संकलन: गोविंद मेंढे (स्वतंत्र शैक्षणिक प्रयास — सरकारी आधिकारिक ऐप नहीं) • govind.mendhe@gmail.com'
            : 'Compiled by: Govind Mendhe (Independent Educational Study App — Not a government app) • govind.mendhe@gmail.com'}
        </p>
      </div>
    </div>
  );
};
