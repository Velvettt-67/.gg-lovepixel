import React, { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../../data/siteData';

interface AnimatedWordmarkProps {
  variant?: 'default' | 'light';
  subtitle?: string;
  className?: string;
  showSubtitle?: boolean;
}

// Module-level guard to prevent replaying entrance animation on internal route transitions
let hasWordmarkMounted = false;

export const AnimatedWordmark: React.FC<AnimatedWordmarkProps> = ({
  variant = 'default',
  subtitle = 'Sanctuary',
  className = '',
  showSubtitle = true,
}) => {
  const isLight = variant === 'light';

  // Check if entrance animation should play (only on initial website load)
  const [shouldAnimateEntrance, setShouldAnimateEntrance] = useState(() => {
    if (typeof window === 'undefined') return false;
    // Don't animate if already played in this session or on route change
    if (hasWordmarkMounted) return false;
    try {
      const alreadySeen = sessionStorage.getItem('lovepixel_wordmark_entrance_seen');
      return !alreadySeen;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    hasWordmarkMounted = true;
    try {
      sessionStorage.setItem('lovepixel_wordmark_entrance_seen', 'true');
    } catch {
      // sessionStorage unavailable
    }
    // Clean up entrance state after animation completes
    if (shouldAnimateEntrance) {
      const timer = setTimeout(() => {
        setShouldAnimateEntrance(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [shouldAnimateEntrance]);

  return (
    <div
      className={`relative flex flex-col justify-center select-none ${
        shouldAnimateEntrance ? 'animate-wordmark-entrance' : ''
      } ${className}`}
    >
      {/* Brand Title: Deeply legible with subtle hover light sweep */}
      <div className="relative inline-flex items-center">
        <span
          className={`font-display font-semibold uppercase tracking-[0.24em] sm:tracking-[0.28em] text-[15px] sm:text-[17px] leading-tight transition-all duration-300 ease-out group-hover:tracking-[0.3em] ${
            isLight
              ? 'text-white drop-shadow-[0_2px_10px_rgba(247,202,213,0.3)] group-hover:text-[#fff0f4]'
              : 'text-[#2c0e18] group-hover:text-[#4a1626]'
          }`}
        >
          {SITE_CONFIG.name}
        </span>

        {/* Delicate Celestial Accent */}
        <span
          className={`ml-1 text-[9px] pointer-events-none transition-transform duration-500 group-hover:scale-125 group-hover:rotate-45 ${
            isLight ? 'text-[#fce4ec]/80' : 'text-[#d3738b]'
          }`}
          aria-hidden="true"
        >
          ✧
        </span>
      </div>

      {/* Supporting Editorial Subtitle */}
      {showSubtitle && (
        <div
          className={`flex items-center gap-1.5 text-[8.5px] sm:text-[9px] uppercase tracking-[0.34em] font-medium transition-colors duration-300 ${
            isLight
              ? 'text-[#f5ced7]/90 group-hover:text-white'
              : 'text-[#8b495d] group-hover:text-[#6e2b3f]'
          }`}
        >
          <span
            className={`w-1 h-1 rounded-full animate-pulse transition-all duration-300 ${
              isLight ? 'bg-[#fbcfe8]' : 'bg-[#d3738b]'
            }`}
          />
          <span className="tracking-[0.32em]">{subtitle}</span>
        </div>
      )}
    </div>
  );
};
