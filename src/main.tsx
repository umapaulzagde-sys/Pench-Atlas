import React from 'react';
import {createRoot} from 'react-dom/client';
import {Capacitor} from '@capacitor/core';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import {offlineCacheService} from './services/offlineCacheService';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends React.Component<
  {children: React.ReactNode},
  ErrorBoundaryState
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false, errorMessage: ''};
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const msg = error instanceof Error ? error.message : String(error || 'Unexpected error');
    return {hasError: true, errorMessage: msg};
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error('App runtime boundary caught error:', error, info);
    const msg = error instanceof Error ? error.message : String(error || '');
    const isStaleBundleError =
      /Invalid hook call|useState|useEffect|useMemo|useRef|Failed to fetch dynamically imported module|Importing a module script failed/i.test(
        msg
      );
    if (isStaleBundleError && typeof window !== 'undefined') {
      try {
        const key = 'pench_atlas_auto_recover_ts';
        const last = Number(sessionStorage.getItem(key) || '0');
        if (!last || Date.now() - last > 15000) {
          sessionStorage.setItem(key, String(Date.now()));
          void this.handleRecover();
        }
      } catch {}
    }
  }

  handleRecover = async () => {
    try {
      if ('caches' in window) {
        const names = await caches.keys();
        await Promise.all(
          names
            .filter((n) => n.startsWith('app-shell-runtime-'))
            .map((n) => caches.delete(n))
        );
      }
      if ('serviceWorker' in navigator && import.meta.env.DEV) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister().catch(() => {})));
      }
    } catch {}
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#EEF4EE] text-[#143322]">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 shadow-lg border border-emerald-900/10 space-y-4">
            <h2 className="text-lg font-extrabold text-[#14452F]">
              पृष्ठ लोड करताना तात्पुरती अडचण आली / Temporary Display Error
            </h2>
            <p className="text-xs text-[#355140] leading-relaxed">
              कॅशे अद्ययावत करताना तात्पुरती त्रुटी आली आहे. खालील बटणावर क्लिक करून अ‍ॅप पुन्हा सुरू करा.
            </p>
            {this.state.errorMessage && (
              <pre className="text-[11px] bg-stone-100 text-stone-700 p-2.5 rounded-xl overflow-x-auto whitespace-pre-wrap break-words">
                {this.state.errorMessage}
              </pre>
            )}
            <button
              type="button"
              onClick={this.handleRecover}
              className="w-full py-2.5 px-4 rounded-xl bg-[#14452F] hover:bg-[#0D3221] text-white text-sm font-bold cursor-pointer transition-colors"
            >
              पुन्हा लोड करा / Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// In development, unregister stale dev service workers and purge old app-shell-runtime-v1
// caches so Vite dev modules & pre-bundled deps never clash with cached older versions.
// In production, register the full offline PWA service worker.
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  if (import.meta.env.DEV || Capacitor.isNativePlatform()) {
    navigator.serviceWorker
      .getRegistrations()
      .then(async (regs) => {
        for (const reg of regs) {
          await reg.unregister().catch(() => {});
        }
        if ('caches' in window && import.meta.env.DEV) {
          const names = await caches.keys().catch(() => []);
          await Promise.all(
            names
              .filter((n) => n === 'app-shell-runtime-v1')
              .map((n) => caches.delete(n).catch(() => false))
          );
        }
      })
      .catch(() => {});
  } else {
    registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (registration) {
          registration.update().catch(() => {});
        }
      },
      onRegisterError(err) {
        console.warn('PWA service worker registration error:', err);
      },
    });

    navigator.serviceWorker.ready
      .then(() => {
        if (navigator.onLine) {
          setTimeout(() => {
            offlineCacheService.ensureAppShellCached().catch(() => {});
          }, 250);
        }
      })
      .catch(() => {});
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);


