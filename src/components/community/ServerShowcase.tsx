import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { SHOWCASE_ITEMS, type ShowcaseItem } from '../../data/communityData';
import gsap from 'gsap';

export const ServerShowcase: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const stageImageRef = useRef<HTMLImageElement | null>(null);
  const textContainerRef = useRef<HTMLDivElement | null>(null);

  const activeItem: ShowcaseItem = SHOWCASE_ITEMS[currentIndex];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % SHOWCASE_ITEMS.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length);
  };

  // Animate image transition when slide changes
  useEffect(() => {
    if (!stageImageRef.current || !textContainerRef.current) return;

    gsap.fromTo(
      stageImageRef.current,
      { opacity: 0.3, scale: 1.05, filter: 'blur(8px)' },
      { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.8, ease: 'power2.out' }
    );

    gsap.fromTo(
      textContainerRef.current,
      { y: 15, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out', delay: 0.1 }
    );
  }, [currentIndex]);

  return (
    <div className="w-full">
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#f8e5eb] border border-[#e8a8b8]/30 text-xs font-semibold uppercase tracking-widest text-[#9a3b54] mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#d3738b]" />
            <span>The 7 Visual Pillars</span>
          </div>
          <h3 className="font-display text-3xl sm:text-4xl text-[#2c0e18]">
            Server Showcase
          </h3>
          <p className="font-editorial text-lg text-[#6e4d58] mt-1 max-w-xl">
            A seven-image visual journey through the soul, atmosphere, and rituals of LovePixels.
          </p>
        </div>

        {/* Carousel Navigation Buttons */}
        <div className="flex items-center gap-3">
          <span className="font-editorial text-xl text-[#8b495d] mr-2">
            <span className="font-bold text-[#2c0e18]">0{currentIndex + 1}</span> / 0{SHOWCASE_ITEMS.length}
          </span>
          <button
            onClick={handlePrev}
            className="w-11 h-11 rounded-full border border-[#e8a8b8]/40 bg-white/70 hover:bg-white text-[#2c0e18] flex items-center justify-center transition-all shadow-xs hover:scale-105 active:scale-95"
            aria-label="Previous showcase image"
            data-cursor-text="PREV"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNext}
            className="w-11 h-11 rounded-full border border-[#e8a8b8]/40 bg-white/70 hover:bg-white text-[#2c0e18] flex items-center justify-center transition-all shadow-xs hover:scale-105 active:scale-95"
            aria-label="Next showcase image"
            data-cursor-text="NEXT"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Immersive Showcase Viewport */}
      <div className="relative rounded-[28px] overflow-hidden bg-[#1c0b12] border border-[#e8a8b8]/30 shadow-2xl min-h-[460px] sm:min-h-[580px] lg:min-h-[640px] flex flex-col justify-end">
        {/* Main Artwork Stage */}
        <div className="absolute inset-0 z-0">
          <img
            ref={stageImageRef}
            src={activeItem.image}
            alt={activeItem.title}
            className="w-full h-full object-cover object-center transition-transform duration-1000"
          />
          {/* Subtle gradient vignette to guarantee text legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1a0810]/95 via-[#1a0810]/40 to-transparent" />
        </div>

        {/* Top-Right Badge */}
        <div className="absolute top-6 right-6 z-10 hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-xs text-[#fceef2]">
          <span>{activeItem.accentNote}</span>
        </div>

        {/* Bottom Editorial Content Overlay */}
        <div
          ref={textContainerRef}
          className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-3xl text-white"
        >
          <div className="text-xs uppercase tracking-[0.25em] text-[#f7cad5] font-semibold mb-2">
            {activeItem.category}
          </div>
          <h4 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-white mb-3">
            {activeItem.title}
          </h4>
          <p className="font-editorial text-lg sm:text-xl text-[#fcd9e2] leading-relaxed max-w-2xl">
            {activeItem.description}
          </p>
        </div>
      </div>

      {/* 7-Thumbnail Interactive Ribbon */}
      <div className="grid grid-cols-7 gap-2 sm:gap-4 mt-4 sm:mt-6">
        {SHOWCASE_ITEMS.map((item, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentIndex(idx)}
              className={`group relative rounded-xl sm:rounded-2xl overflow-hidden aspect-[4/3] border-2 transition-all duration-300 ${
                isActive
                  ? 'border-[#b54a67] ring-2 ring-[#e8a8b8]/60 scale-102 shadow-md'
                  : 'border-transparent opacity-60 hover:opacity-100 hover:scale-101'
              }`}
              data-cursor-text={`0${idx + 1}`}
              aria-label={`View showcase image ${idx + 1}: ${item.title}`}
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div
                className={`absolute inset-0 transition-opacity ${
                  isActive ? 'bg-[#b54a67]/15' : 'bg-black/25 group-hover:bg-transparent'
                }`}
              />
              <span className="absolute bottom-1 right-1.5 text-[9px] sm:text-[11px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded backdrop-blur-xs">
                0{item.id}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
