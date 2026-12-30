import React, { useRef, useCallback, useEffect } from 'react';

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  borderColor?: string;
  size?: number;
  enableTilt?: boolean;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(244, 114, 182, 0.14)',
  borderColor = 'rgba(232, 168, 184, 0.35)',
  size = 400,
  enableTilt = true,
  ...props
}) => {
  const divRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const borderRef = useRef<HTMLDivElement>(null);
  const isReducedMotionRef = useRef(false);

  useEffect(() => {
    isReducedMotionRef.current =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(pointer: coarse)').matches;
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const card = divRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (glowRef.current) {
        glowRef.current.style.background = `radial-gradient(${size}px circle at ${x}px ${y}px, ${spotlightColor}, transparent 70%)`;
      }
      if (borderRef.current) {
        borderRef.current.style.background = `radial-gradient(${size * 0.75}px circle at ${x}px ${y}px, ${borderColor}, transparent 65%)`;
      }

      if (enableTilt && !isReducedMotionRef.current) {
        const nx = x / rect.width - 0.5;
        const ny = y / rect.height - 0.5;
        const rx = (-ny * 3.5).toFixed(2);
        const ry = (nx * 3.5).toFixed(2);
        card.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(0, -3px, 0)`;
      }
    },
    [enableTilt, size, spotlightColor, borderColor]
  );

  const handleMouseEnter = useCallback(() => {
    if (glowRef.current) glowRef.current.style.opacity = '1';
    if (borderRef.current) borderRef.current.style.opacity = '1';
    if (divRef.current && enableTilt && !isReducedMotionRef.current) {
      divRef.current.style.transition = 'transform 0.12s ease-out, box-shadow 0.3s ease-out';
    }
  }, [enableTilt]);

  const handleMouseLeave = useCallback(() => {
    if (glowRef.current) glowRef.current.style.opacity = '0';
    if (borderRef.current) borderRef.current.style.opacity = '0';
    if (divRef.current && enableTilt && !isReducedMotionRef.current) {
      divRef.current.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease-out';
      divRef.current.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
    }
  }, [enableTilt]);

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden rounded-3xl ${className}`}
      {...props}
    >
      {/* 1. Dynamic Cursor-Tracking Radial Spotlight Glow */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute -inset-px transition-opacity duration-500 ease-out z-10"
        style={{ opacity: 0 }}
        aria-hidden="true"
      />

      {/* 2. Cursor-Tracking Border Glint Highlight */}
      <div
        ref={borderRef}
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-500 ease-out z-10"
        style={{
          opacity: 0,
          padding: '1px',
          mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          maskComposite: 'exclude',
          WebkitMaskComposite: 'xor',
        }}
        aria-hidden="true"
      />

      {/* 3. Card Inner Content */}
      <div className="relative z-0 h-full">{children}</div>
    </div>
  );
};
