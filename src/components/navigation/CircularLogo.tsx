import React from 'react';

interface CircularLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showGlow?: boolean;
}

export const CircularLogo: React.FC<CircularLogoProps> = ({
  size = 'md',
  className = '',
  showGlow = true,
}) => {
  // Sizing mappings: slightly larger than the old 32px logo for clear text legibility
  const sizeClasses = {
    sm: 'w-9 h-9',
    md: 'w-10 h-10 sm:w-11 sm:h-11',
    lg: 'w-13 h-13 sm:w-14 sm:h-14',
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${sizeClasses[size]} ${className}`}
      aria-label="LovePixel Server Logo"
    >
      {/* 1. Soft Ambient Pink Glow (Complements luxury aesthetic without harsh glare) */}
      {showGlow && (
        <div
          className="absolute -inset-1 rounded-full bg-gradient-to-tr from-[#f472b6]/35 via-[#fb7185]/25 to-[#fca5a5]/30 blur-md pointer-events-none opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500 ease-out"
          aria-hidden="true"
        />
      )}

      {/* 2. Perfectly Circular Container with Subtle Border & Enamel Reflection */}
      <div className="relative w-full h-full rounded-full overflow-hidden aspect-square border border-[#e8a8b8]/45 ring-1 ring-white/60 shadow-[0_2px_10px_rgba(211,115,139,0.22)] group-hover:shadow-[0_4px_18px_rgba(211,115,139,0.38)] group-hover:border-[#d3738b]/60 transition-all duration-300 ease-out bg-[#fce7ee] flex items-center justify-center">
        {/* 3. Authentic Animated LovePixel Server Icon Artwork */}
        <picture className="w-full h-full block">
          {/* Respect prefers-reduced-motion by serving the crisp static high-res frame */}
          <source
            media="(prefers-reduced-motion: reduce)"
            srcSet="/assets/icons/lovepixel-icon-512.png"
            type="image/png"
          />
          {/* Animated original dreamy pink cloud with shadowed white handwritten lettering */}
          <img
            src="/assets/icons/lovepixel-icon.gif"
            alt="LovePixel"
            className="w-full h-full object-cover object-center select-none transition-transform duration-500 ease-out group-hover:scale-105"
            loading="eager"
            decoding="async"
            draggable={false}
          />
        </picture>

        {/* 4. Subtle Specular Highlight / Glass Sheen Overlay */}
        <div
          className="absolute inset-0 rounded-full pointer-events-none bg-gradient-to-b from-white/25 via-transparent to-black/10 transition-opacity duration-300 group-hover:opacity-75"
          aria-hidden="true"
        />
      </div>
    </div>
  );
};
