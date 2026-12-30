import React, { useRef, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowUpRight, Compass, Moon, Waves } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteData';
import { CelestialAuroraSkyCanvas } from './CelestialAuroraSkyCanvas';
import { SoftShaderAtmosphere } from './SoftShaderAtmosphere';
import { MagneticButton } from '../ui/MagneticButton';

export const BlueCloudCinematicScene: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  // Restrained 3D Pointer Parallax & Tilt (Desktop Only, Butter-Smooth Lerp Physics)
  useEffect(() => {
    const isTouch =
      window.matchMedia('(pointer: coarse)').matches ||
      !window.matchMedia('(hover: hover)').matches;
    const prefersReducedMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isTouch || prefersReducedMotion) return;

    const card = cardRef.current;
    const section = sectionRef.current;
    const image = imageRef.current;
    if (!card || !section) return;

    const target = { rx: 0, ry: 0, tx: 0, ty: 0, bgX: 0, bgY: 0 };
    const current = { rx: 0, ry: 0, tx: 0, ty: 0, bgX: 0, bgY: 0 };
    let rafId: number | null = null;
    let isVisible = false;

    const lerp = (a: number, b: number, factor: number) => a + (b - a) * factor;

    const tick = () => {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }

      current.rx = lerp(current.rx, target.rx, 0.07);
      current.ry = lerp(current.ry, target.ry, 0.07);
      current.tx = lerp(current.tx, target.tx, 0.07);
      current.ty = lerp(current.ty, target.ty, 0.07);
      current.bgX = lerp(current.bgX, target.bgX, 0.07);
      current.bgY = lerp(current.bgY, target.bgY, 0.07);

      card.style.transform = `perspective(1400px) rotateX(${current.rx.toFixed(3)}deg) rotateY(${current.ry.toFixed(3)}deg) translate3d(${current.tx.toFixed(2)}px, ${current.ty.toFixed(2)}px, 0)`;

      if (image) {
        image.style.transform = `scale(1.06) translate3d(${current.bgX.toFixed(2)}px, ${current.bgY.toFixed(2)}px, 0)`;
      }

      const settled =
        Math.abs(target.rx - current.rx) < 0.004 &&
        Math.abs(target.ry - current.ry) < 0.004 &&
        Math.abs(target.tx - current.tx) < 0.01 &&
        Math.abs(target.ty - current.ty) < 0.01 &&
        Math.abs(target.bgX - current.bgX) < 0.01 &&
        Math.abs(target.bgY - current.bgY) < 0.01;

      if (settled) {
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === null && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (!isVisible && rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(section);

    const onPointerMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
      const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));

      target.rx = -ny * 1.3;
      target.ry = nx * 1.5;
      target.tx = nx * 4;
      target.ty = ny * 3;
      target.bgX = nx * -9;
      target.bgY = ny * -7;
      startLoop();
    };

    const onPointerLeave = () => {
      target.rx = 0;
      target.ry = 0;
      target.tx = 0;
      target.ty = 0;
      target.bgX = 0;
      target.bgY = 0;
      startLoop();
    };

    section.addEventListener('pointermove', onPointerMove, { passive: true });
    section.addEventListener('pointerleave', onPointerLeave);

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div className="relative w-full overflow-hidden">
      {/* =========================================================================
          SERENE WINTER TWILIGHT & CANDLELIT DUSK SECTION
          Warm mauve-plum & champagne starlight replacing jarring cyan blue
          ========================================================================= */}
      <section
        ref={sectionRef}
        className="relative py-8 sm:py-14 px-4 sm:px-6 lg:px-8 flex items-center justify-center"
      >
        <div
          ref={cardRef}
          className="relative w-full max-w-7xl mx-auto rounded-[32px] sm:rounded-[44px] overflow-hidden bg-[#2b2230] border border-[#e3c3c9]/45 min-h-[78vh] sm:min-h-[82vh] flex flex-col justify-between p-6 sm:p-12 lg:p-16 will-change-transform shadow-[0_28px_70px_-18px_rgba(72,46,58,0.28)]"
        >
          {/* Warm Winter Twilight Backdrop */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-b from-[#2b202e] via-[#3d2b3b] to-[#2e202c]" />

            <img
              ref={imageRef}
              src="/assets/hero/pink-twilight.jpg"
              alt="LovePixels warm winter twilight clouds and dusk sky"
              className="w-full h-full object-cover object-center opacity-55 filter brightness-75 saturate-75 will-change-transform"
              loading="lazy"
            />

            {/* Soft editorial warm dusk vignettes */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#241a24]/88 via-[#2d202b]/45 to-[#241a24]/70" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#241a24]/55 via-transparent to-[#241a24]/55" />

            {/* Subtle champagne hearth warmth glow */}
            <div
              className="absolute inset-0 opacity-45 mix-blend-screen pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 68%, rgba(245, 214, 168, 0.35) 0%, rgba(226, 168, 184, 0.16) 45%, transparent 75%)',
              }}
            />
          </div>

          {/* WebGL Soft Atmospheric Fluid Shader (Warm Twilight + Champagne Variant) */}
          <SoftShaderAtmosphere
            variant="celestial"
            opacity={0.32}
            className="z-[8] pointer-events-none"
          />

          {/* Twinkling Warm Champagne Stars & Shooting Stars */}
          <CelestialAuroraSkyCanvas className="z-10" />

          {/* Top Editorial Badges */}
          <div className="relative z-20 flex items-center justify-between text-xs tracking-widest uppercase">
            <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/12 border border-[#f3d7a4]/30 text-[#f9ebd4] font-medium tracking-[0.18em] text-[11px] backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-[#e6c486]" />
              <span>THE WINTER TWILIGHT • 02:00 AM</span>
            </div>

            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/20 text-[#f8e6ea] font-medium tracking-[0.18em] text-[11px] backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-[#d68295]" />
              <span>DISCORD.GG/KWHCDGG2F</span>
            </div>
          </div>

          {/* Center Stage Inscription */}
          <div className="relative z-20 my-auto text-center max-w-4xl mx-auto py-10 sm:py-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/12 border border-[#f3d7a4]/30 text-xs text-[#f9ebd4] uppercase tracking-[0.24em] mb-6 backdrop-blur-md">
              <Moon className="w-3.5 h-3.5 text-[#f3d7a4]" />
              <span>A Cozy Evening Sanctuary By Candlelight</span>
            </div>

            <h2 className="font-display text-5xl sm:text-7xl lg:text-8xl tracking-normal text-[#fffaf8] font-normal leading-[0.96] mb-6 drop-shadow-[0_4px_20px_rgba(24,14,22,0.45)]">
              Where strangers
              <span className="font-script text-5xl sm:text-7xl lg:text-8xl text-[#f5dec1] block sm:inline sm:ml-4 font-normal">
                become memories.
              </span>
            </h2>

            <p className="font-editorial text-lg sm:text-2xl text-[#eedee2] max-w-2xl mx-auto leading-relaxed mb-10">
              Quiet nights, creative circles and rewarded presence under a warm winter sky. Built like a lounge, not a lobby.
            </p>

            {/* Warm Ivory & Frosted Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <MagneticButton
                as="a"
                href={SITE_CONFIG.discordInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                strength={0.22}
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-9 py-4 rounded-full text-xs sm:text-sm font-semibold tracking-wider uppercase text-[#2d1b22] bg-gradient-to-r from-[#fffaf6] via-[#f8ede5] to-[#f2dfd3] hover:from-white hover:to-[#f8ede5] shadow-xl transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
                cursorText="ENTER"
              >
                <span>Enter Evening Lounge</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </MagneticButton>

              <MagneticButton
                as={NavLink}
                to="/community"
                strength={0.22}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-xs sm:text-sm font-semibold tracking-wider uppercase text-[#fffaf8] bg-white/14 border border-white/25 hover:bg-white/22 backdrop-blur-md hover:scale-[1.03] active:scale-[0.98] transition-all"
                cursorText="EXPLORE"
              >
                <span>Explore Community</span>
              </MagneticButton>
            </div>
          </div>

          {/* Bottom Atmosphere Features */}
          <div className="relative z-20 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/15 text-[#f6e9ec]">
            <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md text-center sm:text-left flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#f3d7a4]/20 border border-[#f3d7a4]/30 text-[#f3d7a4] flex items-center justify-center shrink-0">
                <Moon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-editorial text-lg font-bold text-white leading-tight">
                  Nocturne Salons
                </div>
                <div className="text-[11px] uppercase tracking-wider text-[#ebd5b3]">
                  2 AM listening rooms & film clubs
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md text-center sm:text-left flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#e8a8b8]/20 border border-[#e8a8b8]/30 text-[#f5c8d2] flex items-center justify-center shrink-0">
                <Waves className="w-5 h-5" />
              </div>
              <div>
                <div className="font-editorial text-lg font-bold text-white leading-tight">
                  Calm Waves
                </div>
                <div className="text-[11px] uppercase tracking-wider text-[#ebd0d7]">
                  Zero clout, warm moderation
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md text-center sm:text-left flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#8cb5a2]/20 border border-[#8cb5a2]/30 text-[#b7d6c8] flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <div className="font-editorial text-lg font-bold text-white leading-tight">
                  Creator Horizons
                </div>
                <div className="text-[11px] uppercase tracking-wider text-[#c5ded2]">
                  Grants & member exhibitions
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
