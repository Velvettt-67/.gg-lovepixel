import React, { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  alpha: number;
  tint: string;
}

interface WinterSnowCanvasProps {
  paused?: boolean;
}

/**
 * Calm, airy HiDPI snowfall overlay for the Christmas & New Year season.
 * Automatically respects prefers-reduced-motion and pauses when tab is hidden.
 */
export const WinterSnowCanvas: React.FC<WinterSnowCanvasProps> = ({ paused = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || paused) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let animId: number | null = null;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = width < 768;
    const count = isMobile ? 28 : 48;
    const tints = ['#ffffff', '#fdf7f6', '#f4e8e6', '#faefd9'];

    const flakes: Snowflake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.4 + 1.1,
      speedY: Math.random() * 0.65 + 0.32,
      driftX: (Math.random() - 0.5) * 0.25,
      swayAmp: Math.random() * 0.55 + 0.18,
      swaySpeed: Math.random() * 0.014 + 0.006,
      phase: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.45 + 0.38,
      tint: tints[Math.floor(Math.random() * tints.length)],
    }));

    let tick = 0;

    const render = () => {
      if (document.hidden) {
        animId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      tick += 1;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += f.driftX + Math.sin(tick * f.swaySpeed + f.phase) * f.swayAmp;

        if (f.y > height + 12) {
          f.y = -12;
          f.x = Math.random() * width;
        }
        if (f.x > width + 12) f.x = -12;
        if (f.x < -12) f.x = width + 12;

        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = f.tint;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();

        // Delicate crisp outline ring on larger foreground flakes so they stay visible over cream backgrounds
        if (f.radius > 2.2) {
          ctx.globalAlpha = f.alpha * 0.32;
          ctx.strokeStyle = '#c9a6ad';
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (animId !== null) {
          cancelAnimationFrame(animId);
          animId = null;
        }
      } else if (animId === null) {
        animId = requestAnimationFrame(render);
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibilityChange);
    animId = requestAnimationFrame(render);

    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [paused]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-30 opacity-95"
      aria-hidden="true"
    />
  );
};
