import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [cursorText, setCursorText] = useState<string>('');
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isTouch, setIsTouch] = useState<boolean>(true);

  useEffect(() => {
    // Only enable on desktop pointer devices
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || !window.matchMedia('(hover: hover)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isTouchDevice || prefersReducedMotion) {
      setIsTouch(true);
      return;
    }

    setIsTouch(false);

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const setDotX = gsap.quickSetter(dot, 'x', 'px');
    const setDotY = gsap.quickSetter(dot, 'y', 'px');
    const setRingX = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power2.out' });
    const setRingY = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power2.out' });

    const handleMouseMove = (e: MouseEvent) => {
      setIsVisible(true);
      setDotX(e.clientX);
      setDotY(e.clientY);
      setRingX(e.clientX);
      setRingY(e.clientY);

      // Check if hovering an interactive element with custom cursor label
      const target = (e.target as HTMLElement).closest('[data-cursor-text], a, button, [role="button"]') as HTMLElement | null;

      if (target) {
        setIsHovered(true);
        const text = target.getAttribute('data-cursor-text');
        if (text) {
          setCursorText(text);
        } else if (target.tagName.toLowerCase() === 'a' && target.getAttribute('href')?.includes('discord')) {
          setCursorText('JOIN');
        } else {
          setCursorText('');
        }
      } else {
        setIsHovered(false);
        setCursorText('');
      }
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  if (isTouch) return null;

  return (
    <>
      {/* Central Precision Dot */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#d3738b] pointer-events-none z-50 transition-opacity duration-200 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        } ${cursorText ? 'opacity-0' : 'opacity-100'}`}
      />

      {/* Trailing Ring & Text Label */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-50 flex items-center justify-center rounded-full transition-all duration-300 ease-out ${
          isVisible ? 'opacity-100' : 'opacity-0'
        } ${
          cursorText
            ? 'w-16 h-16 bg-[#2c0e18]/85 text-[#fdf2f4] text-[10px] font-semibold tracking-widest backdrop-blur-md border border-[#e8a8b8]/30 shadow-lg scale-110'
            : isHovered
            ? 'w-10 h-10 border border-[#d3738b] bg-[#f8e5eb]/30 backdrop-blur-sm'
            : 'w-7 h-7 border border-[#d3738b]/40 bg-transparent'
        }`}
      >
        {cursorText && <span className="uppercase select-none">{cursorText}</span>}
      </div>
    </>
  );
};
