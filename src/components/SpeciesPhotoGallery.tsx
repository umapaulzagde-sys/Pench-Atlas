import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Play,
  Pause,
  Info,
  Loader2,
  Camera,
  User,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { CachedImg } from './CachedImg';
import { Language } from '../types';
import { triggerHaptic } from '../services/mobileAppCapabilities';

export interface GalleryPhotoItem {
  id: string;
  url: string;
  thumbnailUrl?: string;
  title?: string;
  caption?: string;
  photographer?: string;
  license?: string;
  source?: string;
  isManualUpload?: boolean;
}

interface SpeciesPhotoGalleryProps {
  isOpen: boolean;
  photos: GalleryPhotoItem[];
  activeIndex: number;
  speciesPrimaryName: string;
  speciesScientificName: string;
  currentLang: Language;
  isSlideshowPlaying?: boolean;
  onToggleSlideshow?: () => void;
  onIndexChange: (nextIndex: number) => void;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 5;

/**
 * Safely upgrades known botanical archive URLs to higher resolution when online,
 * while falling back cleanly to the exact cached/offline URL on error or offline mode.
 */
function toHighResBotanicalUrl(url: string): string {
  if (!url || !url.startsWith('http')) return url;
  const isOffline =
    typeof navigator !== 'undefined' &&
    (!navigator.onLine || (typeof localStorage !== 'undefined' && localStorage.getItem('offline_only_mode') === 'true'));
  if (isOffline) return url;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();

    // iNaturalist S3 / static: upgrade /small. or /medium. -> /large.
    if (host.includes('inaturalist')) {
      const upgraded = url.replace(/\/(square|small|medium)\.(jpe?g|png|webp)(\?.*)?$/i, '/large.$2$3');
      if (upgraded !== url) return upgraded;
    }

    // Wikimedia Commons thumb: upgrade smaller widths (<= 1000px) -> 1600px
    if (host.includes('wikimedia.org') && parsed.pathname.includes('/thumb/')) {
      const upgraded = url.replace(/\/(\d+)px-([^/]+)$/, (match, pxStr, rest) => {
        const px = Number(pxStr);
        if (!Number.isFinite(px) || px >= 1400) return match;
        return `/1600px-${rest}`;
      });
      if (upgraded !== url) return upgraded;
    }
  } catch {}

  return url;
}

function getTouchDistance(t1: React.Touch, t2: React.Touch): number {
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.hypot(dx, dy);
}

function getTouchMidpoint(t1: React.Touch, t2: React.Touch): { x: number; y: number } {
  return {
    x: (t1.clientX + t2.clientX) / 2,
    y: (t1.clientY + t2.clientY) / 2
  };
}

export const SpeciesPhotoGallery: React.FC<SpeciesPhotoGalleryProps> = ({
  isOpen,
  photos,
  activeIndex,
  speciesPrimaryName,
  speciesScientificName,
  currentLang,
  isSlideshowPlaying = false,
  onToggleSlideshow,
  onIndexChange,
  onClose
}) => {
  const safeIndex = photos.length > 0 ? Math.max(0, Math.min(activeIndex, photos.length - 1)) : 0;
  const currentPhoto = photos[safeIndex] || null;

  // Transform state (scale + pan offset in px)
  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isInteracting, setIsInteracting] = useState(false);

  // Swipe-to-navigate / swipe-down-to-close transient offsets (when scale === 1)
  const [swipeOffset, setSwipeOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Immersive HUD & caption states
  const [showOverlay, setShowOverlay] = useState(true);
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const [useFallbackSrc, setUseFallbackSrc] = useState(false);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [showGestureHint, setShowGestureHint] = useState(true);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const thumbStripRef = useRef<HTMLDivElement | null>(null);
  const activeThumbRef = useRef<HTMLButtonElement | null>(null);

  // Pointer/Touch gesture tracking refs
  const dragStartRef = useRef<{
    x: number;
    y: number;
    startTx: number;
    startTy: number;
    moved: boolean;
    axis: 'none' | 'x' | 'y';
  } | null>(null);

  const pinchStartRef = useRef<{
    distance: number;
    startScale: number;
    startTx: number;
    startTy: number;
    midX: number;
    midY: number;
  } | null>(null);

  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null);
  const singleTapTimerRef = useRef<number | null>(null);

  // Compute clamped pan bounds based on viewport size & current scale
  const clampTranslate = useCallback(
    (nx: number, ny: number, targetScale: number) => {
      if (targetScale <= 1) return { x: 0, y: 0 };
      const vp = viewportRef.current;
      if (!vp) return { x: nx, y: ny };

      const vpW = vp.clientWidth || window.innerWidth;
      const vpH = vp.clientHeight || window.innerHeight;

      // Estimate rendered fitted dimensions at scale=1
      let baseW = vpW;
      let baseH = vpH;
      if (naturalSize && naturalSize.w > 0 && naturalSize.h > 0) {
        const imgAspect = naturalSize.w / naturalSize.h;
        const vpAspect = vpW / vpH;
        if (imgAspect > vpAspect) {
          baseW = vpW;
          baseH = vpW / imgAspect;
        } else {
          baseH = vpH;
          baseW = vpH * imgAspect;
        }
      }

      const maxX = Math.max(0, (baseW * targetScale - vpW) / 2 + 24);
      const maxY = Math.max(0, (baseH * targetScale - vpH) / 2 + 24);

      return {
        x: Math.max(-maxX, Math.min(maxX, nx)),
        y: Math.max(-maxY, Math.min(maxY, ny))
      };
    },
    [naturalSize]
  );

  const resetTransform = useCallback(() => {
    setScale(1);
    setTranslate({ x: 0, y: 0 });
    setSwipeOffset({ x: 0, y: 0 });
    setIsInteracting(false);
  }, []);

  // Reset transform and image states whenever active photo changes or modal opens
  useEffect(() => {
    if (!isOpen) return;
    resetTransform();
    setUseFallbackSrc(false);
    setIsImageLoaded(false);
    setImageError(false);
    setNaturalSize(null);
    setCaptionExpanded(false);
  }, [isOpen, safeIndex, currentPhoto?.url, resetTransform]);

  // Brief gesture hint auto-fade on first open
  useEffect(() => {
    if (!isOpen) return;
    setShowOverlay(true);
    setShowGestureHint(true);
    const timer = window.setTimeout(() => setShowGestureHint(false), 3200);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Lock body scroll while fullscreen gallery is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Auto-scroll active thumbnail into view in filmstrip
  useEffect(() => {
    if (!isOpen || !activeThumbRef.current) return;
    try {
      activeThumbRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest'
      });
    } catch {}
  }, [isOpen, safeIndex]);

  const goPrev = useCallback(() => {
    if (photos.length <= 1) return;
    triggerHaptic(8);
    onIndexChange((safeIndex - 1 + photos.length) % photos.length);
  }, [photos.length, safeIndex, onIndexChange]);

  const goNext = useCallback(() => {
    if (photos.length <= 1) return;
    triggerHaptic(8);
    onIndexChange((safeIndex + 1) % photos.length);
  }, [photos.length, safeIndex, onIndexChange]);

  const zoomToPoint = useCallback(
    (nextScaleRaw: number, clientX?: number, clientY?: number) => {
      const nextScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(nextScaleRaw.toFixed(2))));
      if (nextScale <= 1.02) {
        setScale(1);
        setTranslate({ x: 0, y: 0 });
        return;
      }

      if (clientX !== undefined && clientY !== undefined && viewportRef.current) {
        const rect = viewportRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = clientX - cx;
        const dy = clientY - cy;
        const ratio = nextScale / scale;
        const nx = dx - (dx - translate.x) * ratio;
        const ny = dy - (dy - translate.y) * ratio;
        setScale(nextScale);
        setTranslate(clampTranslate(nx, ny, nextScale));
      } else {
        setScale(nextScale);
        setTranslate((prev) => clampTranslate(prev.x * (nextScale / scale), prev.y * (nextScale / scale), nextScale));
      }
    },
    [scale, translate, clampTranslate]
  );

  const handleZoomIn = useCallback(() => {
    triggerHaptic(6);
    zoomToPoint(scale < 1.5 ? 2 : scale < 2.5 ? 3 : scale + 1);
  }, [scale, zoomToPoint]);

  const handleZoomOut = useCallback(() => {
    triggerHaptic(6);
    zoomToPoint(scale <= 1.5 ? 1 : scale - 0.85);
  }, [scale, zoomToPoint]);

  const handleResetZoom = useCallback(() => {
    triggerHaptic(8);
    resetTransform();
  }, [resetTransform]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleZoomIn();
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        handleZoomOut();
      } else if (e.key === '0') {
        e.preventDefault();
        handleResetZoom();
      } else if (e.key === 'i' || e.key === 'I') {
        setShowOverlay((prev) => !prev);
      } else if (e.key === ' ' && onToggleSlideshow && photos.length > 1) {
        e.preventDefault();
        resetTransform();
        onToggleSlideshow();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, goNext, goPrev, handleZoomIn, handleZoomOut, handleResetZoom, onToggleSlideshow, photos.length, resetTransform]);

  // Desktop mouse wheel zoom centered on cursor
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.18 : 0.85;
    zoomToPoint(scale * factor, e.clientX, e.clientY);
  };

  // Mouse pan & double-click handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    setIsInteracting(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startTx: translate.x,
      startTy: translate.y,
      moved: false,
      axis: 'none'
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const drag = dragStartRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 4) {
      drag.moved = true;
    }
    if (scale > 1) {
      setTranslate(clampTranslate(drag.startTx + dx, drag.startTy + dy, scale));
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
    const drag = dragStartRef.current;
    dragStartRef.current = null;
    setIsInteracting(false);
    if (!drag || drag.moved) return;

    // Detect double-click vs single-click (toggle immersive HUD)
    const now = Date.now();
    const lastTap = lastTapRef.current;
    if (lastTap && now - lastTap.time < 290 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 36) {
      if (singleTapTimerRef.current) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      lastTapRef.current = null;
      triggerHaptic(10);
      if (scale > 1.1) {
        resetTransform();
      } else {
        zoomToPoint(2.5, e.clientX, e.clientY);
      }
    } else {
      lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
      singleTapTimerRef.current = window.setTimeout(() => {
        setShowOverlay((prev) => !prev);
        singleTapTimerRef.current = null;
      }, 240);
    }
  };

  // Touch handlers: Pinch-to-Zoom + Pan + Swipe Left/Right + Swipe Down to Close + Double Tap
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setShowGestureHint(false);
    if (e.touches.length === 2) {
      dragStartRef.current = null;
      setSwipeOffset({ x: 0, y: 0 });
      setIsInteracting(true);
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      const mid = getTouchMidpoint(e.touches[0], e.touches[1]);
      pinchStartRef.current = {
        distance: Math.max(dist, 1),
        startScale: scale,
        startTx: translate.x,
        startTy: translate.y,
        midX: mid.x,
        midY: mid.y
      };
      return;
    }

    if (e.touches.length === 1) {
      pinchStartRef.current = null;
      setIsInteracting(true);
      const touch = e.touches[0];
      dragStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        startTx: translate.x,
        startTy: translate.y,
        moved: false,
        axis: 'none'
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const p = pinchStartRef.current;
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      const mid = getTouchMidpoint(e.touches[0], e.touches[1]);
      const nextScale = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, p.startScale * (dist / p.distance)));

      if (viewportRef.current) {
        const rect = viewportRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const ratio = nextScale / p.startScale;
        const startDx = p.midX - cx;
        const startDy = p.midY - cy;
        const moveDx = mid.x - p.midX;
        const moveDy = mid.y - p.midY;
        const nx = startDx - (startDx - p.startTx) * ratio + moveDx;
        const ny = startDy - (startDy - p.startTy) * ratio + moveDy;
        setScale(nextScale);
        setTranslate(clampTranslate(nx, ny, nextScale));
      } else {
        setScale(nextScale);
      }
      return;
    }

    if (e.touches.length === 1 && dragStartRef.current) {
      const drag = dragStartRef.current;
      const touch = e.touches[0];
      const dx = touch.clientX - drag.x;
      const dy = touch.clientY - drag.y;

      if (Math.hypot(dx, dy) > 6) {
        drag.moved = true;
      }

      if (scale > 1.02) {
        setTranslate(clampTranslate(drag.startTx + dx, drag.startTy + dy, scale));
      } else {
        // Lock axis cleanly for horizontal swipe navigation vs vertical swipe-down dismissal
        if (drag.axis === 'none' && Math.hypot(dx, dy) > 10) {
          drag.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
        }
        if (drag.axis === 'x' && photos.length > 1) {
          setSwipeOffset({ x: dx, y: 0 });
        } else if (drag.axis === 'y' && dy > 0) {
          setSwipeOffset({ x: 0, y: dy });
        }
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (pinchStartRef.current && e.touches.length < 2) {
      pinchStartRef.current = null;
      setIsInteracting(false);
      if (scale < 1.08) {
        resetTransform();
      }
      return;
    }

    const drag = dragStartRef.current;
    dragStartRef.current = null;
    setIsInteracting(false);

    if (!drag) return;

    // Handle swipe-to-switch or swipe-down-to-dismiss when unzoomed
    if (scale <= 1.02 && drag.moved) {
      if (drag.axis === 'x' && photos.length > 1) {
        const threshold = 58;
        if (swipeOffset.x < -threshold) {
          setSwipeOffset({ x: 0, y: 0 });
          goNext();
          return;
        }
        if (swipeOffset.x > threshold) {
          setSwipeOffset({ x: 0, y: 0 });
          goPrev();
          return;
        }
      } else if (drag.axis === 'y' && swipeOffset.y > 110) {
        setSwipeOffset({ x: 0, y: 0 });
        triggerHaptic(10);
        onClose();
        return;
      }
      setSwipeOffset({ x: 0, y: 0 });
      return;
    }

    // Handle tap & double-tap on touchscreens
    if (!drag.moved && e.changedTouches.length > 0) {
      const touch = e.changedTouches[0];
      const now = Date.now();
      const lastTap = lastTapRef.current;
      if (lastTap && now - lastTap.time < 300 && Math.hypot(touch.clientX - lastTap.x, touch.clientY - lastTap.y) < 42) {
        if (singleTapTimerRef.current) {
          window.clearTimeout(singleTapTimerRef.current);
          singleTapTimerRef.current = null;
        }
        lastTapRef.current = null;
        triggerHaptic(10);
        if (scale > 1.1) {
          resetTransform();
        } else {
          zoomToPoint(2.6, touch.clientX, touch.clientY);
        }
      } else {
        lastTapRef.current = { time: now, x: touch.clientX, y: touch.clientY };
        singleTapTimerRef.current = window.setTimeout(() => {
          setShowOverlay((prev) => !prev);
          singleTapTimerRef.current = null;
        }, 240);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (singleTapTimerRef.current) {
        window.clearTimeout(singleTapTimerRef.current);
      }
    };
  }, []);

  const highResSrc = useMemo(() => {
    if (!currentPhoto) return '';
    if (useFallbackSrc) return currentPhoto.url || currentPhoto.thumbnailUrl || '';
    return toHighResBotanicalUrl(currentPhoto.url || currentPhoto.thumbnailUrl || '');
  }, [currentPhoto, useFallbackSrc]);

  if (!isOpen || !currentPhoto) return null;

  const dismissOpacity = swipeOffset.y > 0 ? Math.max(0.45, 1 - swipeOffset.y / 380) : 1;
  const displayTitle = currentPhoto.title
    ? `${speciesPrimaryName} — ${currentPhoto.title}`
    : speciesPrimaryName;
  const captionText = (currentPhoto.caption || '').trim();
  const isLongCaption = captionText.length > 115;
  const photographerText = currentPhoto.photographer || 'Botanical Archive';
  const licenseText = currentPhoto.license || 'CC BY-SA';
  const sourceText = currentPhoto.source || 'Botanical Record';

  const zoomPercent = Math.round(scale * 100);
  const isZoomed = scale > 1.04;

  const labels = {
    close: currentLang === 'mr' ? 'बंद करा' : currentLang === 'hi' ? 'बंद करें' : 'Close',
    zoomIn: currentLang === 'mr' ? 'झूम करा' : currentLang === 'hi' ? 'ज़ूम इन' : 'Zoom in',
    zoomOut: currentLang === 'mr' ? 'कमी करा' : currentLang === 'hi' ? 'ज़ूम आउट' : 'Zoom out',
    reset: currentLang === 'mr' ? 'मूळ आकार' : currentLang === 'hi' ? 'रीसेट' : 'Reset zoom',
    captionToggle: currentLang === 'mr' ? 'माहिती' : currentLang === 'hi' ? 'विवरण' : 'Toggle details',
    hint:
      currentLang === 'mr'
        ? 'झूम करण्यासाठी डबल-टॅप किंवा पिंच करा · स्वाइप करून पुढचा फोटो पहा'
        : currentLang === 'hi'
        ? 'ज़ूम के लिए डबल-टैप या पिंच करें · अगला फोटो देखने के लिए स्वाइप करें'
        : 'Double-tap or pinch to zoom · Drag to pan · Swipe to browse',
    more: currentLang === 'mr' ? 'अधिक वाचा' : currentLang === 'hi' ? 'और पढ़ें' : 'Read more',
    less: currentLang === 'mr' ? 'कमी करा' : currentLang === 'hi' ? 'कम दिखाएं' : 'Show less',
    photoFailed:
      currentLang === 'mr'
        ? 'उच्च-गुणवत्ता छायाचित्र लोड होऊ शकले नाही.'
        : currentLang === 'hi'
        ? 'उच्च-रिज़ॉल्यूशन फोटो लोड नहीं हो सका।'
        : 'High-resolution photograph unavailable offline.'
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${displayTitle} fullscreen photo gallery`}
      className="fixed inset-0 z-[90] flex flex-col bg-[#050505] text-white select-none overflow-hidden animate-in fade-in duration-150"
      style={{ backgroundColor: `rgba(5, 5, 5, ${dismissOpacity})` }}
    >
      {/* Top Bar Scrim Overlay (Title, Frame Counter, Zoom Controls, Close) */}
      <header
        className={`absolute top-0 inset-x-0 z-30 pt-[max(0.75rem,env(safe-area-inset-top))] pb-8 px-3 sm:px-6 bg-gradient-to-b from-black/90 via-black/55 to-transparent transition-all duration-200 ease-out ${
          showOverlay ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-3 pointer-events-none'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-start sm:items-center justify-between gap-3">
          {/* Left: Species Title & Unboxed Tabular Metadata */}
          <div className="min-w-0 flex-1 pr-2">
            <h2 className="font-display-atlas text-base sm:text-lg font-semibold text-white tracking-tight truncate leading-snug">
              {displayTitle}
            </h2>
            <div className="mt-0.5 flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-stone-300">
              <span className="italic text-emerald-300/95 truncate max-w-[200px] sm:max-w-xs" data-no-dom-translate="true">
                {speciesScientificName}
              </span>
              {photos.length > 1 && (
                <>
                  <span aria-hidden="true" className="text-stone-500">·</span>
                  <span className="font-mono tabular-nums text-stone-200">
                    {safeIndex + 1} / {photos.length}
                  </span>
                </>
              )}
              {isZoomed && (
                <>
                  <span aria-hidden="true" className="text-stone-500">·</span>
                  <span className="font-mono tabular-nums text-amber-300 font-semibold">
                    {scale.toFixed(1)}×
                  </span>
                </>
              )}
              {naturalSize && (
                <>
                  <span aria-hidden="true" className="hidden md:inline text-stone-500">·</span>
                  <span className="hidden md:inline font-mono tabular-nums text-stone-400">
                    {naturalSize.w}×{naturalSize.h}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right: Touch-Friendly Controls (min 44x44px hit targets) */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {onToggleSlideshow && photos.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  resetTransform();
                  onToggleSlideshow();
                }}
                className={`min-w-[44px] min-h-[44px] px-2.5 sm:px-3 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isSlideshowPlaying
                    ? 'bg-emerald-500 text-stone-950'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
                aria-label={isSlideshowPlaying ? 'Pause slideshow' : 'Play slideshow'}
                title={isSlideshowPlaying ? 'Pause slideshow' : 'Play slideshow'}
              >
                {isSlideshowPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span className="hidden sm:inline">
                  {isSlideshowPlaying
                    ? currentLang === 'mr'
                      ? 'थांबवा'
                      : 'Pause'
                    : currentLang === 'mr'
                    ? 'स्लाईडशो'
                    : 'Play'}
                </span>
              </button>
            )}

            {/* Desktop & Mobile Zoom Group */}
            <div className="hidden sm:flex items-center bg-white/10 rounded-xl p-0.5 border border-white/10">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={scale <= MIN_ZOOM}
                className="min-w-[40px] min-h-[40px] rounded-lg inline-flex items-center justify-center text-white hover:bg-white/15 disabled:opacity-35 transition-colors cursor-pointer"
                aria-label={labels.zoomOut}
                title={labels.zoomOut}
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                disabled={!isZoomed}
                className="min-h-[40px] px-2 rounded-lg text-xs font-mono tabular-nums text-stone-100 hover:bg-white/15 disabled:opacity-60 transition-colors cursor-pointer"
                aria-label={labels.reset}
                title={labels.reset}
              >
                {zoomPercent}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={scale >= MAX_ZOOM}
                className="min-w-[40px] min-h-[40px] rounded-lg inline-flex items-center justify-center text-white hover:bg-white/15 disabled:opacity-35 transition-colors cursor-pointer"
                aria-label={labels.zoomIn}
                title={labels.zoomIn}
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={() => {
                triggerHaptic(8);
                onClose();
              }}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-white/14 hover:bg-white/25 border border-white/15 inline-flex items-center justify-center text-white transition-colors cursor-pointer ml-0.5"
              aria-label={labels.close}
              title={`${labels.close} (Esc)`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Interactive Zoom & Pan Canvas */}
      <div
        ref={viewportRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          dragStartRef.current = null;
          setIsInteracting(false);
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`relative flex-1 w-full h-full flex items-center justify-center overflow-hidden touch-none ${
          isZoomed ? (isInteracting ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
        }`}
      >
        {/* High-Res Loading Spinner */}
        {!isImageLoaded && !imageError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 pointer-events-none z-10">
            <Loader2 className="w-7 h-7 animate-spin text-emerald-400" />
            <span className="text-xs text-stone-400">
              {currentLang === 'mr' ? 'उच्च-गुणवत्ता छायाचित्र लोड होत आहे...' : 'Loading high-resolution photo...'}
            </span>
          </div>
        )}

        {/* Resilient Fallback if Photo Unavailable */}
        {imageError ? (
          <div className="flex flex-col items-center justify-center text-center px-6 max-w-sm space-y-2.5">
            <div className="w-14 h-14 rounded-2xl bg-stone-900 border border-stone-800 flex items-center justify-center">
              <Camera className="w-6 h-6 text-emerald-400" />
            </div>
            <p className="text-sm font-semibold text-white">{displayTitle}</p>
            <p className="text-xs text-stone-400">{labels.photoFailed}</p>
          </div>
        ) : (
          <div
            style={{
              transform: `translate3d(${translate.x + swipeOffset.x}px, ${translate.y + swipeOffset.y}px, 0) scale(${scale})`,
              transition: isInteracting ? 'none' : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)'
            }}
            className="will-change-transform flex items-center justify-center w-full h-full p-1 sm:p-4"
          >
            <CachedImg
              ref={imgRef as any}
              key={`${currentPhoto.id}_${highResSrc}`}
              src={highResSrc}
              alt={captionText || displayTitle}
              referrerPolicy="no-referrer"
              draggable={false}
              onLoad={(e) => {
                const target = e.currentTarget;
                setIsImageLoaded(true);
                setImageError(false);
                if (target.naturalWidth && target.naturalHeight) {
                  setNaturalSize({ w: target.naturalWidth, h: target.naturalHeight });
                }
              }}
              onError={() => {
                if (!useFallbackSrc && highResSrc !== currentPhoto.url) {
                  setUseFallbackSrc(true);
                } else {
                  setIsImageLoaded(true);
                  setImageError(true);
                }
              }}
              className={`max-h-[92vh] max-w-[98vw] sm:max-h-[88vh] sm:max-w-[92vw] object-contain pointer-events-none transition-opacity duration-200 ${
                isImageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        )}

        {/* Desktop & Mobile Prev / Next Navigation Arrows (hidden while zoomed in or HUD hidden) */}
        {photos.length > 1 && showOverlay && !isZoomed && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className="absolute left-2.5 sm:left-5 top-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] sm:w-12 sm:h-12 rounded-full bg-black/55 hover:bg-black/85 border border-white/15 text-white inline-flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className="absolute right-2.5 sm:right-5 top-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] sm:w-12 sm:h-12 rounded-full bg-black/55 hover:bg-black/85 border border-white/15 text-white inline-flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
              aria-label="Next photo"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        {/* Transient Gesture Hint (fades out cleanly after 3s or first interaction) */}
        {showGestureHint && showOverlay && !isZoomed && (
          <div className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-xl bg-black/70 backdrop-blur-md border border-white/10 text-xs text-stone-200 whitespace-nowrap max-w-[90vw] truncate animate-in fade-in duration-200">
            {labels.hint}
          </div>
        )}
      </div>

      {/* Subtle Floating Restore HUD Button when in 100% unobstructed view */}
      {!showOverlay && (
        <button
          type="button"
          onClick={() => setShowOverlay(true)}
          className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom)+var(--android-ad-offset,0px))] right-4 z-30 min-w-[44px] min-h-[44px] px-3 rounded-xl bg-black/65 hover:bg-black/85 border border-white/15 text-stone-100 text-xs font-medium inline-flex items-center gap-1.5 backdrop-blur-md cursor-pointer"
          aria-label={labels.captionToggle}
        >
          <Info className="w-4 h-4 text-emerald-400" />
          <span>{labels.captionToggle}</span>
        </button>
      )}

      {/* Bottom Scrim: Mobile Zoom Toolbar + Rich Botanical Caption Overlay + Filmstrip */}
      <footer
        className={`absolute bottom-[var(--android-ad-offset,0px)] inset-x-0 z-30 pt-10 pb-[max(0.85rem,env(safe-area-inset-bottom))] px-3 sm:px-6 bg-gradient-to-t from-black/95 via-black/78 to-transparent transition-all duration-200 ease-out ${
          showOverlay ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <div className="max-w-5xl mx-auto space-y-3">
          {/* Mobile Ergonomic Thumb-Zone Zoom Controls */}
          <div className="flex sm:hidden items-center justify-between gap-2">
            <div className="flex items-center gap-1 bg-white/10 backdrop-blur-md rounded-xl p-1 border border-white/12">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={scale <= MIN_ZOOM}
                className="min-w-[40px] min-h-[40px] rounded-lg inline-flex items-center justify-center text-white disabled:opacity-35 active:bg-white/15 cursor-pointer"
                aria-label={labels.zoomOut}
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                className="min-h-[40px] px-2.5 rounded-lg text-xs font-mono tabular-nums text-stone-100 active:bg-white/15 cursor-pointer"
                aria-label={labels.reset}
              >
                {zoomPercent}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={scale >= MAX_ZOOM}
                className="min-w-[40px] min-h-[40px] rounded-lg inline-flex items-center justify-center text-white disabled:opacity-35 active:bg-white/15 cursor-pointer"
                aria-label={labels.zoomIn}
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {isZoomed && (
                <button
                  type="button"
                  onClick={handleResetZoom}
                  className="min-h-[40px] px-3 rounded-xl bg-white/12 border border-white/15 text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{labels.reset}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowOverlay(false)}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 border border-white/12 text-stone-200 inline-flex items-center justify-center cursor-pointer"
                aria-label="Hide caption overlay"
                title="Hide overlay"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Caption & Attribution Block (Clean Unboxed Typography) */}
          <div className="space-y-1.5">
            {captionText && (
              <div className="text-xs sm:text-sm text-stone-100 leading-relaxed max-w-3xl">
                <p className={captionExpanded ? '' : 'line-clamp-2'}>{captionText}</p>
                {isLongCaption && (
                  <button
                    type="button"
                    onClick={() => setCaptionExpanded((prev) => !prev)}
                    className="mt-0.5 text-xs font-semibold text-emerald-300 hover:text-emerald-200 underline underline-offset-2 cursor-pointer"
                  >
                    {captionExpanded ? labels.less : labels.more}
                  </button>
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 flex-wrap text-xs sm:text-xs text-stone-300">
              <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 min-w-0">
                {currentPhoto.isManualUpload ? (
                  <User className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                ) : (
                  <Camera className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                )}
                <span className="font-semibold text-white truncate max-w-[200px] sm:max-w-xs">
                  {photographerText}
                </span>
                <span aria-hidden="true" className="text-stone-500">·</span>
                <span>{licenseText}</span>
                <span aria-hidden="true" className="text-stone-500">·</span>
                <span className="text-stone-400 truncate max-w-[180px] sm:max-w-xs">{sourceText}</span>
              </div>

              <button
                type="button"
                onClick={() => setShowOverlay(false)}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs text-stone-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                title="Hide interface (I)"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>{currentLang === 'mr' ? 'स्वच्छ दृश्य' : 'Hide overlay'}</span>
              </button>
            </div>
          </div>

          {/* Interactive Thumbnail Filmstrip (shown when multiple photos exist) */}
          {photos.length > 1 && (
            <div
              ref={thumbStripRef}
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 pb-0.5"
            >
              {photos.map((photo, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={photo.id || idx}
                    ref={isActive ? activeThumbRef : null}
                    type="button"
                    onClick={() => {
                      triggerHaptic(6);
                      onIndexChange(idx);
                    }}
                    className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden shrink-0 transition-all duration-150 cursor-pointer border-2 ${
                      isActive
                        ? 'border-emerald-400 opacity-100 scale-105 shadow-[0_0_12px_rgba(52,211,153,0.45)]'
                        : 'border-white/15 opacity-55 hover:opacity-90'
                    }`}
                    aria-label={`View photo ${idx + 1}`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <CachedImg
                      src={photo.thumbnailUrl || photo.url}
                      alt={photo.caption || `${speciesPrimaryName} ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </footer>
    </div>
  );
};
