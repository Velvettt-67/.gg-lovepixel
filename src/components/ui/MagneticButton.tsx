import React, { useRef, useCallback, useEffect } from 'react';

export type MagneticButtonProps<T extends React.ElementType = 'button'> = {
  as?: T;
  children: React.ReactNode;
  className?: string;
  strength?: number; // Clamped strength (default ~0.22)
  cursorText?: string;
} & Omit<React.ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className'>;

export const MagneticButton = <T extends React.ElementType = 'button'>({
  as,
  children,
  className = '',
  strength = 0.22,
  cursorText,
  style,
  ...props
}: MagneticButtonProps<T>) => {
  const Component = as || 'button';
  const elementRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);
  const prefersReduced = useRef(false);

  useEffect(() => {
    prefersReduced.current =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(pointer: coarse)').matches;
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const el = elementRef.current;
      if (prefersReduced.current || !el) return;
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const maxDist = 8;
      const clampedX = Math.max(-maxDist, Math.min(maxDist, (e.clientX - centerX) * strength));
      const clampedY = Math.max(-maxDist, Math.min(maxDist, (e.clientY - centerY) * strength));

      el.style.transform = `translate3d(${clampedX.toFixed(2)}px, ${clampedY.toFixed(2)}px, 0)`;
      if (innerRef.current) {
        innerRef.current.style.transform = `translate3d(${(clampedX * 0.4).toFixed(2)}px, ${(clampedY * 0.4).toFixed(2)}px, 0)`;
      }
    },
    [strength]
  );

  const handleMouseEnter = useCallback(() => {
    if (prefersReduced.current || !elementRef.current) return;
    elementRef.current.style.transition = 'transform 0.15s cubic-bezier(0.25, 1, 0.5, 1)';
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (!elementRef.current) return;
    elementRef.current.style.transition = 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)';
    elementRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    if (innerRef.current) {
      innerRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
  }, []);

  return (
    // @ts-expect-error dynamic component polymorphic ref and props
    <Component
      ref={elementRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={style as React.CSSProperties}
      className={`relative inline-flex items-center justify-center ${className}`}
      data-cursor-text={cursorText}
      {...props}
    >
      <span
        ref={innerRef}
        className="inline-flex items-center justify-center w-full h-full pointer-events-none transition-transform duration-200 ease-out"
      >
        {children}
      </span>
    </Component>
  );
};

