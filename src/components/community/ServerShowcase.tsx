import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowLeft, ArrowRight, Eye } from 'lucide-react';
import { SHOWCASE_ITEMS } from '../../data/communityData';

export const ServerShowcase: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const counterProgressRef = useRef<HTMLSpanElement | null>(null);
  const thumbProgressRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const progressStartTimeRef = useRef<number>(0);

  // Touch swipe support
  const touchStartXRef = useRef<number | null>(null);

  const AUTOPLAY_DURATION = 1000; // 1,000 ms (1 second) interval

  const setProgressWidth = useCallback((pct: number) => {
    const val = `${pct.toFixed(1)}%`;
    if (counterProgressRef.current) counterProgressRef.current.style.width = val;
    if (thumbProgressRef.current) thumbProgressRef.current.style.width = val;
  }, []);

  // Preload all 7 showcase images into browser cache
  useEffect(() => {
    SHOWCASE_ITEMS.forEach((item) => {
      const img = new Image();
      img.src = item.image;
    });
  }, []);

  // Pause autoplay when scrolled off-screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % SHOWCASE_ITEMS.length);
    progressStartTimeRef.current = performance.now();
    setProgressWidth(0);
  }, [setProgressWidth]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length);
    progressStartTimeRef.current = performance.now();
    setProgressWidth(0);
  }, [setProgressWidth]);

  const handleSelect = useCallback((idx: number) => {
    setCurrentIndex(idx);
    progressStartTimeRef.current = performance.now();
    setProgressWidth(0);
  }, [setProgressWidth]);

  // Continuous rotation & zero-rerender DOM progress bar (pauses on hover, hidden tab, or off-screen)
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || isHovered || !isInView || document.hidden) {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    progressStartTimeRef.current = performance.now();
    setProgressWidth(0);

    const updateBar = (now: number) => {
      const elapsed = now - progressStartTimeRef.current;
      const pct = Math.min(100, (elapsed / AUTOPLAY_DURATION) * 100);
      setProgressWidth(pct);
      if (pct < 100) {
        rafRef.current = requestAnimationFrame(updateBar);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(updateBar);

    timerRef.current = setTimeout(() => {
      handleNext();
    }, AUTOPLAY_DURATION);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentIndex, isHovered, isInView, handleNext, setProgressWidth]);

  // Touch swipe handling
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (deltaX > 45) {
      handlePrev();
    } else if (deltaX < -45) {
      handleNext();
    }
  };

  // Keyboard navigation support
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      handleNext();
    }
  };

  return (
    <div
      ref={containerRef}
      className="w-full select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label="Server Showcase 3D Coverflow Carousel"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="inline-flex items-center px-3.5 py-1 rounded-full liquid-glass-rose text-xs font-semibold uppercase tracking-widest text-[#9c3f57] mb-3">
            <span>Visual Atmosphere</span>
          </div>
          <h3 className="font-display text-3xl sm:text-4xl text-[#2d1b22]">
            Server Showcase
          </h3>
          <p className="font-editorial text-lg text-[#5c434d] mt-1 max-w-xl">
            A seven-scene visual journey through the soul, atmosphere, and rituals of LovePixels.
          </p>
        </div>

        {/* Carousel Navigation Buttons & Synchronized Counter */}
        <div className="flex items-center gap-3">
          <div className="relative px-4 py-2 rounded-full bg-white/90 border border-[#e3c3c9] text-xs font-editorial text-[#5c434d] tracking-wide overflow-hidden shadow-xs">
            <span className="font-bold text-[#2d1b22]">0{currentIndex + 1}</span> / 0{SHOWCASE_ITEMS.length}
            <span
              ref={counterProgressRef}
              className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#b8566d] to-[#c49a5c] pointer-events-none"
              style={{ width: '0%' }}
              aria-hidden="true"
            />
          </div>
          <button
            onClick={handlePrev}
            className="w-11 h-11 rounded-full bg-white/90 border border-[#e3c3c9] text-[#2d1b22] flex items-center justify-center transition-all shadow-xs hover:scale-105 active:scale-95 hover:border-[#b8566d]"
            aria-label="Previous showcase image"
            data-cursor-text="PREV"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNext}
            className="w-11 h-11 rounded-full bg-white/90 border border-[#e3c3c9] text-[#2d1b22] flex items-center justify-center transition-all shadow-xs hover:scale-105 active:scale-95 hover:border-[#b8566d]"
            aria-label="Next showcase image"
            data-cursor-text="NEXT"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* =========================================================================
          21ST.DEV 3D COVERFLOW STAGE
          Deep spatial perspective with interactive side cards
          ========================================================================= */}
      <div className="relative w-full overflow-hidden py-4 sm:py-8">
        <div
          className="relative w-full h-[460px] sm:h-[540px] lg:h-[600px] flex items-center justify-center"
          style={{ perspective: '1200px' }}
        >
          {SHOWCASE_ITEMS.map((item, idx) => {
            const total = SHOWCASE_ITEMS.length;
            const diff = (idx - currentIndex + total) % total;
            const offset = diff > total / 2 ? diff - total : diff;

            const isCurrent = offset === 0;
            const isVisible = Math.abs(offset) <= 2;

            if (!isVisible) {
              return null;
            }

            // 3D Coverflow positioning physics
            let translateX = 0;
            let translateZ = 0;
            let rotateY = 0;
            let scale = 1;
            let opacity = 1;
            let zIndex = 30;

            if (isCurrent) {
              translateX = 0;
              translateZ = 0;
              rotateY = 0;
              scale = 1;
              opacity = 1;
              zIndex = 30;
            } else if (offset === -1) {
              translateX = -38;
              translateZ = -120;
              rotateY = 26;
              scale = 0.86;
              opacity = 0.72;
              zIndex = 20;
            } else if (offset === 1) {
              translateX = 38;
              translateZ = -120;
              rotateY = -26;
              scale = 0.86;
              opacity = 0.72;
              zIndex = 20;
            } else if (offset === -2) {
              translateX = -68;
              translateZ = -240;
              rotateY = 40;
              scale = 0.72;
              opacity = 0.35;
              zIndex = 10;
            } else if (offset === 2) {
              translateX = 68;
              translateZ = -240;
              rotateY = -40;
              scale = 0.72;
              opacity = 0.35;
              zIndex = 10;
            }

            const isSkyItem = item.id === 4;

            return (
              <div
                key={item.id}
                onClick={() => handleSelect(idx)}
                style={{
                  transform: `translate3d(${translateX}%, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  zIndex,
                  opacity,
                  transition: 'transform 0.5s cubic-bezier(0.2, 0.9, 0.3, 1), opacity 0.5s ease, z-index 0.5s ease',
                }}
                className={`absolute w-[86%] sm:w-[72%] lg:w-[62%] h-full rounded-[28px] overflow-hidden cursor-pointer shadow-2xl border border-white/20 will-change-transform ${
                  isCurrent ? 'ring-2 ring-[#e8a8b8]/50 shadow-[0_25px_60px_-15px_rgba(44,14,24,0.6)]' : 'hover:opacity-90'
                }`}
                data-cursor-text={isCurrent ? 'LOOK' : `0${idx + 1}`}
              >
                {/* Image Stage */}
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover object-center filter contrast-[1.02]"
                  loading={isCurrent ? 'eager' : 'lazy'}
                />

                {/* Ambient Depth Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a0810]/95 via-[#1a0810]/35 to-transparent" />

                {/* Top Badge on active card */}
                {isCurrent && (
                  <div
                    className={`absolute top-6 right-6 z-10 hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-full liquid-glass-dark text-xs ${
                      isSkyItem ? 'text-[#f9ebd4] border-[#f3d7a4]/30' : 'text-[#fcf4f2]'
                    }`}
                  >
                    {isSkyItem && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#e6c486]" />
                    )}
                    <span>{item.accentNote}</span>
                  </div>
                )}

                {/* Editorial Metadata Overlay */}
                <div
                  className={`absolute bottom-0 inset-x-0 p-6 sm:p-10 transition-opacity duration-300 ${
                    isCurrent ? 'opacity-100' : 'opacity-0 sm:opacity-40'
                  }`}
                >
                  <div
                    className={`text-[11px] sm:text-xs uppercase tracking-[0.25em] font-semibold mb-2 ${
                      isSkyItem ? 'text-[#f3d7a4]' : 'text-[#f7cad5]'
                    }`}
                  >
                    {item.category}
                  </div>
                  <h4 className="font-display text-2xl sm:text-4xl lg:text-5xl font-normal tracking-normal text-white mb-2 leading-tight">
                    {item.title}
                  </h4>
                  {isCurrent && (
                    <p className="font-editorial text-sm sm:text-lg text-[#fcd9e2] leading-relaxed max-w-2xl line-clamp-2 sm:line-clamp-none">
                      {item.description}
                    </p>
                  )}
                </div>

                {/* Side Card Overlay Hint */}
                {!isCurrent && (
                  <div className="absolute inset-0 bg-black/35 hover:bg-black/15 transition-colors flex items-center justify-center">
                    <span className="p-3 rounded-full liquid-glass-dark text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <Eye className="w-5 h-5" />
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 7-Thumbnail Interactive Ribbon with Synchronized Progress Highlighting */}
      <div className="grid grid-cols-7 gap-2 sm:gap-4 mt-4 sm:mt-6">
        {SHOWCASE_ITEMS.map((item, idx) => {
          const isActive = idx === currentIndex;
          const isSkyItem = item.id === 4;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(idx)}
              className={`group relative rounded-xl sm:rounded-2xl overflow-hidden aspect-[4/3] border-2 transition-all duration-300 ${
                isActive
                  ? isSkyItem
                    ? 'border-[#c49a5c] ring-2 ring-[#c49a5c]/40 scale-102 shadow-md'
                    : 'border-[#b8566d] ring-2 ring-[#e8a8b8]/60 scale-102 shadow-md'
                  : 'border-white/70 opacity-65 hover:opacity-100 hover:scale-101'
              }`}
              data-cursor-text={`0${idx + 1}`}
              aria-label={`View showcase scene 0${idx + 1}: ${item.title}`}
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div
                className={`absolute inset-0 transition-opacity ${
                  isActive
                    ? isSkyItem
                      ? 'bg-[#c49a5c]/15'
                      : 'bg-[#b8566d]/15'
                    : 'bg-black/20 group-hover:bg-transparent'
                }`}
              />

              {/* Active thumbnail progress bar */}
              {isActive && (
                <div className="absolute top-0 inset-x-0 h-[2.5px] bg-black/30 overflow-hidden">
                  <div
                    ref={thumbProgressRef}
                    className={`h-full ${
                      isSkyItem ? 'bg-[#e6c486]' : 'bg-[#e8a8b8]'
                    }`}
                    style={{ width: '0%' }}
                  />
                </div>
              )}

              <span className="absolute bottom-1 right-1.5 text-[9px] sm:text-[11px] font-bold text-white liquid-glass-dark px-1.5 py-0.5 rounded-md">
                0{item.id}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
