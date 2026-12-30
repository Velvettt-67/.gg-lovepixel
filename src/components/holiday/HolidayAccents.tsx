import React from 'react';

interface MiniSnowmanProps {
  className?: string;
  size?: number;
  variant?: 'beanie' | 'tophat';
  scarfColor?: string;
  flip?: boolean;
}

/**
 * Minimalist, editorial vector snowman with soft pearl shading.
 * Razor-sharp at any Retina/HiDPI zoom.
 */
export const MiniSnowman: React.FC<MiniSnowmanProps> = ({
  className = '',
  size = 44,
  variant = 'beanie',
  scarfColor = '#b8566d',
  flip = false,
}) => {
  const gradId = React.useId();
  return (
    <svg
      width={size}
      height={size * 1.18}
      viewBox="0 0 64 76"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none pointer-events-none ${className}`}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${gradId}-snow`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#f8f2f1" />
          <stop offset="100%" stopColor="#e4d6d6" />
        </radialGradient>
        <radialGradient id={`${gradId}-shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#6e515c" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#6e515c" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="32" cy="70" rx="20" ry="4.5" fill={`url(#${gradId}-shadow)`} />

      {/* Twig arms */}
      <path
        d="M17 44 L7 36 M9.5 38 L7 41 M9.5 38 L12 34.5"
        stroke="#6d4c41"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M47 44 L57 35 M54.5 37.5 L57 40.5 M54.5 37.5 L52 34"
        stroke="#6d4c41"
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {/* Lower body */}
      <circle cx="32" cy="53" r="16.5" fill={`url(#${gradId}-snow)`} stroke="rgba(184,132,142,0.22)" strokeWidth="0.8" />
      {/* Tiny coal buttons */}
      <circle cx="32" cy="48.5" r="1.5" fill="#412b33" />
      <circle cx="32" cy="54.5" r="1.5" fill="#412b33" />
      <circle cx="32" cy="60.5" r="1.4" fill="#412b33" opacity="0.85" />

      {/* Head */}
      <circle cx="32" cy="30" r="12" fill={`url(#${gradId}-snow)`} stroke="rgba(184,132,142,0.22)" strokeWidth="0.8" />

      {/* Soft rosy cheeks */}
      <ellipse cx="25.5" cy="32.5" rx="2.3" ry="1.3" fill="#e598a6" opacity="0.55" />
      <ellipse cx="38.5" cy="32.5" rx="2.3" ry="1.3" fill="#e598a6" opacity="0.55" />

      {/* Eyes */}
      <circle cx="28" cy="28" r="1.45" fill="#2d1b22" />
      <circle cx="36" cy="28" r="1.45" fill="#2d1b22" />
      <circle cx="28.45" cy="27.55" r="0.45" fill="#ffffff" />
      <circle cx="36.45" cy="27.55" r="0.45" fill="#ffffff" />

      {/* Carrot nose */}
      <path d="M32 30.2 L38.2 31.8 L32 32.8 Z" fill="#d97b43" />

      {/* Gentle smile dots */}
      <path
        d="M28.3 34.8 Q32 37.3 35.7 34.8"
        stroke="#412b33"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />

      {/* Cozy scarf */}
      <path
        d="M21 38.8 Q32 43.2 43 38.8 L42.5 42.3 Q32 46.8 21.5 42.3 Z"
        fill={scarfColor}
      />
      <path
        d="M36.5 41.8 L39.2 51.5 L34.2 52.3 L33 42.5 Z"
        fill={scarfColor}
      />
      {/* Subtle cream stripe on scarf */}
      <path
        d="M34.2 49.4 L38.5 48.6"
        stroke="#f9ebe6"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Hat */}
      {variant === 'beanie' ? (
        <g>
          {/* Knit dome */}
          <path d="M21 23 C21 13.5 43 13.5 43 23 Z" fill="#2f5d4b" />
          {/* Folded brim */}
          <rect x="19.5" y="21" width="25" height="5" rx="2.5" fill="#faf4f1" stroke="rgba(184,132,142,0.22)" strokeWidth="0.6" />
          {/* Pom-pom */}
          <circle cx="32" cy="11.5" r="3.4" fill="#faf4f1" stroke="rgba(184,132,142,0.2)" strokeWidth="0.6" />
        </g>
      ) : (
        <g>
          {/* Classic minimalist cocoa top hat */}
          <rect x="18" y="20.2" width="28" height="3.2" rx="1.6" fill="#3a2830" />
          <path d="M23 20.6 L24.2 9.5 Q32 8 39.8 9.5 L41 20.6 Z" fill="#3a2830" />
          {/* Champagne ribbon */}
          <rect x="23.4" y="17.2" width="17.2" height="3" rx="0.8" fill="#c9a366" />
          {/* Tiny holly leaf */}
          <circle cx="25.6" cy="18.7" r="1.5" fill="#b8566d" />
        </g>
      )}
    </svg>
  );
};

/**
 * Tiny evergreen holly sprig with warm cranberry berries.
 */
export const HollySprig: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 20,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`select-none pointer-events-none shrink-0 ${className}`}
    aria-hidden="true"
  >
    <path
      d="M14 15 C9 12 4 11 2 6 C7 5 11 7 14 12 Z"
      fill="#386653"
    />
    <path
      d="M14 15 C19 12 24 11 26 6 C21 5 17 7 14 12 Z"
      fill="#2f5747"
    />
    <circle cx="14" cy="15.5" r="2.7" fill="#c2566e" />
    <circle cx="11.2" cy="18.2" r="2.1" fill="#ab445b" />
    <circle cx="16.8" cy="18.2" r="2.1" fill="#b84d65" />
    <circle cx="13.2" cy="14.7" r="0.7" fill="#fff5f7" opacity="0.75" />
  </svg>
);

/**
 * Delicate warm champagne & blush fairy-light strand draped cleanly at header/footer edges.
 */
export const FairyLightStrand: React.FC<{ className?: string }> = ({ className = '' }) => {
  const bulbs = [
    { x: 60, y: 15, color: '#f3d7a4', cls: 'holiday-twinkle-1' },
    { x: 160, y: 20, color: '#f3c1cd', cls: 'holiday-twinkle-2' },
    { x: 270, y: 14, color: '#fff3da', cls: 'holiday-twinkle-3' },
    { x: 380, y: 21, color: '#b7d4c6', cls: 'holiday-twinkle-1' },
    { x: 490, y: 15, color: '#f3d7a4', cls: 'holiday-twinkle-2' },
    { x: 600, y: 20, color: '#f3c1cd', cls: 'holiday-twinkle-3' },
    { x: 710, y: 14, color: '#fff3da', cls: 'holiday-twinkle-1' },
    { x: 820, y: 21, color: '#f3d7a4', cls: 'holiday-twinkle-2' },
    { x: 930, y: 15, color: '#b7d4c6', cls: 'holiday-twinkle-3' },
    { x: 1040, y: 20, color: '#f3c1cd', cls: 'holiday-twinkle-1' },
    { x: 1150, y: 14, color: '#fff3da', cls: 'holiday-twinkle-2' },
    { x: 1260, y: 21, color: '#f3d7a4', cls: 'holiday-twinkle-3' },
    { x: 1370, y: 15, color: '#f3c1cd', cls: 'holiday-twinkle-1' },
  ];

  return (
    <div className={`w-full overflow-hidden pointer-events-none select-none ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 1440 30"
        preserveAspectRatio="none"
        className="w-full h-7 sm:h-8 block"
        fill="none"
      >
        <path
          d="M-20 8 Q 110 26 240 12 T 500 12 T 760 12 T 1020 12 T 1280 12 T 1460 10"
          stroke="rgba(148, 120, 124, 0.28)"
          strokeWidth="1.2"
          fill="none"
        />
        {bulbs.map((b, i) => (
          <g key={i} className={b.cls}>
            <circle cx={b.x} cy={b.y} r="7.5" fill={b.color} opacity="0.22" />
            <circle cx={b.x} cy={b.y} r="3" fill={b.color} />
            <circle cx={b.x} cy={b.y} r="1.2" fill="#ffffff" opacity="0.9" />
          </g>
        ))}
      </svg>
    </div>
  );
};
