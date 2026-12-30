import React, { useRef, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowUpRight, Palette, Heart, Users, Calendar, Compass, Music, Flame } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteData';
import { DAILY_RHYTHM } from '../data/communityData';
import { GALLERY_ITEMS } from '../data/galleryData';
import { EVENTS_DATA } from '../data/eventsData';
import { ServerShowcase } from '../components/community/ServerShowcase';
import { DiscordChannelPreview } from '../components/discord/DiscordChannelPreview';
import { BlueCloudCinematicScene } from '../components/cinematic/BlueCloudCinematicScene';
import { OnlineMembersStrip } from '../components/discord/OnlineMembersStrip';
import { MultiImageCarousel } from '../components/ui/MultiImageCarousel';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { MagneticButton } from '../components/ui/MagneticButton';
import { SoftShaderAtmosphere } from '../components/cinematic/SoftShaderAtmosphere';
import { NumberTicker } from '../components/ui/NumberTicker';
import { HollySprig, MiniSnowman } from '../components/holiday/HolidayAccents';
import { isHolidaySeason } from '../components/holiday/holidayUtils';
import { useDiscordCommunityStats } from '../hooks/useDiscordCommunityStats';
import { useGsapContext } from '../animations/useGsapContext';
import gsap from 'gsap';

export const Home: React.FC = () => {
  const holidayActive = isHolidaySeason();
  const communityStats = useDiscordCommunityStats();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroCardRef = useRef<HTMLDivElement | null>(null);
  const heroGlareRef = useRef<HTMLDivElement | null>(null);
  const heroImageRef = useRef<HTMLImageElement | null>(null);
  const heroTextRef = useRef<HTMLDivElement | null>(null);
  const philosophyRef = useRef<HTMLDivElement | null>(null);

  // Subtle restrained pointer-based parallax / 3D tilt on desktop
  // Zero React re-renders & rAF automatically sleeps when settled or off-screen
  useEffect(() => {
    const isTouch =
      window.matchMedia('(pointer: coarse)').matches ||
      !window.matchMedia('(hover: hover)').matches;
    const prefersReducedMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isTouch || prefersReducedMotion) return;

    const card = heroCardRef.current;
    const section = heroSectionRef.current;
    const glare = heroGlareRef.current;
    if (!card || !section) return;

    const target = { rx: 0, ry: 0, tx: 0, ty: 0 };
    const current = { rx: 0, ry: 0, tx: 0, ty: 0 };
    let rafId: number | null = null;
    let isVisible = true;

    const lerp = (a: number, b: number, factor: number) => a + (b - a) * factor;

    const tick = () => {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }

      current.rx = lerp(current.rx, target.rx, 0.08);
      current.ry = lerp(current.ry, target.ry, 0.08);
      current.tx = lerp(current.tx, target.tx, 0.08);
      current.ty = lerp(current.ty, target.ty, 0.08);

      card.style.transform = `perspective(1200px) rotateX(${current.rx.toFixed(3)}deg) rotateY(${current.ry.toFixed(3)}deg) translate3d(${current.tx.toFixed(2)}px, ${current.ty.toFixed(2)}px, 0)`;

      const settled =
        Math.abs(target.rx - current.rx) < 0.004 &&
        Math.abs(target.ry - current.ry) < 0.004 &&
        Math.abs(target.tx - current.tx) < 0.01 &&
        Math.abs(target.ty - current.ty) < 0.01;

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
      target.tx = nx * 5;
      target.ty = ny * 3.5;

      if (glare) {
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        glare.style.opacity = '1';
        glare.style.background = `radial-gradient(700px circle at ${px}px ${py}px, rgba(255, 255, 255, 0.08), transparent 70%)`;
      }

      startLoop();
    };

    const onPointerLeave = () => {
      target.rx = 0;
      target.ry = 0;
      target.tx = 0;
      target.ty = 0;
      if (glare) {
        glare.style.opacity = '0';
      }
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

  useGsapContext(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Cinematic hero zoom and soft parallax on scroll
    if (heroImageRef.current && heroTextRef.current) {
      gsap.to(heroImageRef.current, {
        scale: 1.15,
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: heroImageRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to(heroTextRef.current, {
        yPercent: -20,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: {
          trigger: heroTextRef.current,
          start: 'top 25%',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    // Container Scroll: Subtle scale and perspective adjustment as hero scrolls out
    if (heroCardRef.current) {
      gsap.to(heroCardRef.current, {
        scale: 0.98,
        opacity: 0.92,
        ease: 'power1.out',
        scrollTrigger: {
          trigger: heroCardRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    // Philosophy reveal animation
    if (philosophyRef.current) {
      gsap.from(philosophyRef.current.children, {
        y: 40,
        opacity: 0,
        stagger: 0.15,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: philosophyRef.current,
          start: 'top 80%',
        },
      });
    }
  }, containerRef);

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      {/* =========================================================================
          SCENE 01 & 02: CINEMATIC OPENING HERO VIEWPORT (CONTAINER SCROLL REVEAL)
          ========================================================================= */}
      <section
        ref={heroSectionRef}
        className="relative min-h-[90vh] sm:min-h-[92vh] pt-4 sm:pt-6 pb-16 flex items-center justify-center px-4 sm:px-6 lg:px-8"
      >
        <div
          ref={heroCardRef}
          className="relative w-full max-w-7xl mx-auto rounded-[32px] sm:rounded-[40px] overflow-hidden bg-[#f8e6ea] shadow-[0_24px_60px_-20px_rgba(128,74,90,0.22)] border border-white/80 min-h-[78vh] sm:min-h-[85vh] flex flex-col justify-between p-6 sm:p-12 lg:p-16 will-change-transform"
        >
          {/* Subtle cursor-tracking specular light reflection across hero card */}
          <div
            ref={heroGlareRef}
            className="pointer-events-none absolute -inset-px z-20 transition-opacity duration-500 ease-out"
            style={{ opacity: 0 }}
            aria-hidden="true"
          />

          {/* Layered Background Imagery with Depth */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <img
              ref={heroImageRef}
              src="/assets/hero/pink-clouds.jpg"
              alt="LovePixels ethereal twilight background"
              className="w-full h-full object-cover object-center"
              fetchPriority="high"
            />
          </div>

          {/* WebGL Soft Atmospheric Fluid Shader (Dual Rose & Celestial Sky Bridge) */}
          <SoftShaderAtmosphere
            variant="dual"
            opacity={0.28}
            className="z-[2] pointer-events-none"
          />

          {/* Top Editorial Badges */}
          <div className="relative z-10 flex items-center justify-between gap-2 text-xs tracking-widest uppercase">
            {holidayActive ? (
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/82 backdrop-blur-md border border-[#e3c3c9]/80 text-[#2d1b22] font-semibold tracking-[0.14em] text-[10px] sm:text-[11px] shadow-xs">
                <HollySprig size={15} />
                <span>Holiday Season · Dec 24–31</span>
              </div>
            ) : <div />}

            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-glass-dark text-[#fdf6f4] font-medium tracking-[0.2em] text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e6c486]" />
              <span>DISCORD.GG/LOVEPIXEL</span>
            </div>
          </div>

          {/* Cute little snowman peeking gently in bottom-right corner of the hero card */}
          {holidayActive && (
            <div className="hidden sm:block absolute bottom-4 right-5 z-10 pointer-events-none opacity-95" aria-hidden="true">
              <MiniSnowman size={46} variant="beanie" scarfColor="#b8566d" />
            </div>
          )}

          {/* Center Stage Editorial Inscription */}
          <div ref={heroTextRef} className="relative z-10 my-auto text-center max-w-4xl mx-auto py-8">
            <div className="inline-flex items-center px-4 py-1.5 rounded-full liquid-glass-dark text-xs text-[#fdf2f4] uppercase tracking-[0.25em] mb-6 shadow-sm">
              <span>Your Little Corner to Chill</span>
            </div>

            <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl tracking-normal text-[#240e18] font-normal leading-[0.95] mb-6">
              LOVEPIXELS
            </h1>

            <p className="font-script text-3xl sm:text-4xl lg:text-5xl text-[#4a182d] mb-6 font-normal">
              Where strangers become memories.
            </p>

            <p className="font-editorial text-lg sm:text-2xl text-[#3d1426] max-w-2xl mx-auto leading-relaxed mb-8">
              A chill, welcoming Discord community where strangers become memories. Drop in, hang out, share moments, and find your people.
            </p>

            {/* CTAs with 21st.dev Magnetic Physics & Refractive Sheen */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <MagneticButton
                as="a"
                href={SITE_CONFIG.discordInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                strength={0.22}
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-sm font-bold tracking-wider uppercase text-white bg-gradient-to-r from-[#b54a67] via-[#d3738b] to-[#b54a67] shadow-xl hover:shadow-2xl hover:shadow-[#b54a67]/40 transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
                cursorText="JOIN"
              >
                <span>Join Discord Sanctuary</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </MagneticButton>

              <MagneticButton
                as={NavLink}
                to="/community"
                strength={0.22}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full text-sm font-semibold tracking-wider uppercase text-white liquid-glass-dark hover:scale-[1.03] active:scale-[0.98] transition-all"
                cursorText="EXPLORE"
              >
                <span>Explore Community</span>
              </MagneticButton>
            </div>
          </div>

          {/* Bottom Metagrid Inside Viewport — Exact Real-Time Discord Counts */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-[#2d1b22]/30 text-[#2d1b22] text-center">
            <div>
              <div className="text-xl sm:text-2xl font-bold font-editorial text-[#2d1b22]">
                {communityStats.totalFull}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-[#4a2634]">
                Total Members
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold font-editorial text-[#2d1b22] inline-flex items-center justify-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#2f5d4b] inline-block" aria-hidden="true" />
                <span>{communityStats.onlineFull}</span>
              </div>
              <div className="text-[11px] uppercase tracking-wider text-[#4a2634]">
                Online Right Now
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold font-editorial text-[#2d1b22]">
                {communityStats.voiceFull}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-[#4a2634]">
                In Voice Right Now
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold font-editorial text-[#2d1b22]">
                <NumberTicker
                  value={SITE_CONFIG.stats.totalRewardsNumeric}
                  prefix="₹"
                  suffix="+"
                  formatIndian={true}
                  className="font-editorial text-[#2d1b22]"
                />
              </div>
              <div className="text-[11px] uppercase tracking-wider text-[#4a2634]">
                Verified Payouts
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SCENE 02: LIVE COMMUNITY PULSE & VERIFIED ONLINE MEMBERS STRIP
          ========================================================================= */}
      <section className="relative z-20 px-4 sm:px-6 lg:px-8 py-8 -mt-6 sm:-mt-10 mb-8 max-w-7xl mx-auto">
        <OnlineMembersStrip />
      </section>

      {/* =========================================================================
          SCENE 02.5: BLUE CLOUD CINEMATIC SCENE & ATMOSPHERIC BRIDGE
          ========================================================================= */}
      <BlueCloudCinematicScene />

      {/* =========================================================================
          SCENE 03: BRAND PHILOSOPHY (WITH 21ST.DEV SPOTLIGHT CARDS)
          ========================================================================= */}
      <section className="py-20 sm:py-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div ref={philosophyRef} className="space-y-16">
          <SectionHeader
            align="center"
            eyebrow="Why People Stay"
            icon={<Compass className="w-3.5 h-3.5 text-[#b8566d]" />}
            title="Built like a lounge, not a lobby."
            subtitle="Every room is designed, moderated and cared for. No noise, no clout, no chaos — just a beautiful place to spend an evening."
          />

          {/* 3 Core Philosophical Pillars — Airy Frosted Porcelain Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <SpotlightCard
              spotlightColor="rgba(184, 86, 109, 0.10)"
              borderColor="rgba(184, 86, 109, 0.30)"
              className="p-8 rounded-3xl bg-white/82 border border-[#ead4d7] backdrop-blur-md shadow-[0_12px_32px_-14px_rgba(92,54,66,0.14)] hover:shadow-[0_18px_40px_-14px_rgba(92,54,66,0.18)] hover:border-[#d696a4] hover:-translate-y-1 transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#fae9ed] text-[#9c3f57] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl text-[#2d1b22] mb-3">Soft by design</h3>
              <p className="font-editorial text-base text-[#5c434d] leading-relaxed">
                A calm, moderated space with warm rules and zero tolerance for noise. Come as you are, stay as long as you like.
              </p>
            </SpotlightCard>

            <SpotlightCard
              spotlightColor="rgba(196, 154, 92, 0.12)"
              borderColor="rgba(196, 154, 92, 0.34)"
              className="p-8 rounded-3xl bg-white/82 border border-[#ece1d0] backdrop-blur-md shadow-[0_12px_32px_-14px_rgba(120,92,54,0.12)] hover:shadow-[0_18px_40px_-14px_rgba(120,92,54,0.16)] hover:border-[#d4b686] hover:-translate-y-1 transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#faf2e3] text-[#946f38] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Palette className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl text-[#2d1b22] mb-3">Creative circles</h3>
              <p className="font-editorial text-base text-[#5c434d] leading-relaxed">
                Weekly salons for artists, photographers and writers — critique that feels like a compliment with directions.
              </p>
            </SpotlightCard>

            <SpotlightCard
              spotlightColor="rgba(47, 93, 75, 0.10)"
              borderColor="rgba(47, 93, 75, 0.28)"
              className="p-8 rounded-3xl bg-white/82 border border-[#d6e3dc] backdrop-blur-md shadow-[0_12px_32px_-14px_rgba(47,93,75,0.11)] hover:shadow-[0_18px_40px_-14px_rgba(47,93,75,0.15)] hover:border-[#9ebcb0] hover:-translate-y-1 transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#ebf3ef] text-[#2f5d4b] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Music className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl text-[#2d1b22] mb-3">Slow nights</h3>
              <p className="font-editorial text-base text-[#5c434d] leading-relaxed">
                Listening rooms, film clubs and 2 AM conversations. The kind of company that makes a quiet evening feel curated.
              </p>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SCENE 04: THE 7-IMAGE SERVER SHOWCASE
          ========================================================================= */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <ServerShowcase />
      </section>

      {/* =========================================================================
          SCENE 05: INTERACTIVE DISCORD CLIENT PREVIEW
          ========================================================================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <SectionHeader
          align="center"
          eyebrow="Interactive Room Tour"
          icon={<Users className="w-3.5 h-3.5 text-[#b8566d]" />}
          title="Server Preview"
          subtitle="Pick a channel on the left and watch the room change on the right — a live-feeling look at how LovePixels actually reads day to day."
        />

        <DiscordChannelPreview />
      </section>

      {/* =========================================================================
          SCENE 06: DAILY RHYTHM — A DAY HERE (SPOTLIGHT CARDS)
          ========================================================================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-12">
          <div className="lg:max-w-md">
            <div className="mb-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#faebed] border border-[#e3c3c9] text-xs font-semibold uppercase tracking-widest text-[#9c3f57] shadow-2xs select-none">
                <Calendar className="w-3.5 h-3.5 text-[#9c3f57]" />
                <span>Routine & Rituals</span>
              </div>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#2d1b22] mb-4 leading-[1.2] tracking-normal font-normal">
              A day here.
            </h2>
            <p className="font-editorial text-base sm:text-lg text-[#5c434d] leading-relaxed">
              Nothing demanding. Just familiar moments you can drop into whenever you like — from dawn intentions to 2 AM murmurs.
            </p>
            <div className="mt-8">
              <NavLink
                to="/community"
                className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#9c3f57] hover:text-[#2d1b22] transition-colors"
              >
                <span>Read more about our community</span>
                <ArrowUpRight className="w-4 h-4" />
              </NavLink>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {DAILY_RHYTHM.map((rhythm) => (
              <SpotlightCard
                key={rhythm.time}
                spotlightColor="rgba(184, 86, 109, 0.09)"
                borderColor="rgba(184, 86, 109, 0.28)"
                className="p-6 rounded-2xl bg-white/82 border border-[#ead4d7] backdrop-blur-md shadow-[0_10px_28px_-12px_rgba(92,54,66,0.12)] hover:border-[#d696a4] transition-all hover:-translate-y-1"
              >
                <div className="flex items-baseline justify-between mb-2">
                  <span className="font-editorial text-2xl font-bold text-[#9c3f57]">
                    {rhythm.time}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-[#6e515c] bg-[#f7eceb] px-2.5 py-0.5 rounded-full border border-[#ead4d7]">
                    {rhythm.period}
                  </span>
                </div>
                <h3 className="font-display text-xl text-[#2d1b22] mb-1">{rhythm.title}</h3>
                <p className="font-editorial text-sm text-[#5c434d] leading-relaxed">
                  {rhythm.description}
                </p>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SCENE 07: GALLERY PREVIEW — EDITORIAL FLOATING CARDS
          ========================================================================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <SectionHeader
          eyebrow="Seasonal Gallery"
          icon={<Palette className="w-3.5 h-3.5 text-[#b8566d]" />}
          title="Members make it beautiful."
          subtitle="Each season closes with a curated exhibition of member work — photography, illustration, writing and film stills."
          action={{
            label: "View Full Gallery",
            href: "/gallery",
            cursorText: "GALLERY",
          }}
        />

        {/* Auto-Rotating Gallery Preview Collection (1,000 ms Interval) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            [GALLERY_ITEMS[0], GALLERY_ITEMS[3], GALLERY_ITEMS[6]].filter(Boolean),
            [GALLERY_ITEMS[1], GALLERY_ITEMS[4], GALLERY_ITEMS[7]].filter(Boolean),
            [GALLERY_ITEMS[2], GALLERY_ITEMS[5], GALLERY_ITEMS[8]].filter(Boolean),
          ].map((group, groupIdx) => (
            <NavLink
              to="/gallery"
              key={groupIdx}
              className="group block rounded-3xl overflow-hidden bg-white border border-[#ead4d7] shadow-[0_12px_32px_-14px_rgba(92,54,66,0.16)] hover:border-[#d696a4] hover:-translate-y-1.5 transition-all duration-500"
              data-cursor-text="VIEW"
            >
              <MultiImageCarousel
                images={group.map((item) => ({
                  src: item.image,
                  alt: item.title,
                  title: item.title,
                  artist: item.artist,
                  category: item.category,
                }))}
                intervalMs={1000}
                aspectRatio="aspect-[4/5]"
              />
            </NavLink>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SCENE 08: UPCOMING GATHERINGS & SALONS PREVIEW (PASTEL PINK & PEARL WHITE)
          ========================================================================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-[36px] bg-gradient-to-b from-[#fdf6f7] via-[#faeaef] to-[#fcecee] p-6 sm:p-10 lg:p-14 border border-[#f5dbe3] shadow-[0_20px_50px_rgba(224,124,154,0.08)] overflow-hidden">
          {/* Subtle soft ambient rose/pearl orbs inside the section container */}
          <div
            className="absolute -top-24 -left-24 w-96 h-96 bg-[#ffd8e4]/40 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#ffeef2]/60 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10">
            {holidayActive && (
              <div className="hidden md:block absolute -top-2 right-0 pointer-events-none" aria-hidden="true">
                <MiniSnowman size={40} variant="tophat" scarfColor="#2f5d4b" />
              </div>
            )}
            <SectionHeader
              tone="light"
              eyebrow="Evenings to Clear"
              icon={<Flame className="w-3.5 h-3.5 text-[#b54a67]" />}
              title="Upcoming Salons & Gatherings"
              subtitle="Intimate listening rooms, film screenings and creative salons with reserved seats."
              action={{
                label: "Browse Full Calendar",
                href: "/events",
                cursorText: "CALENDAR",
              }}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {EVENTS_DATA.map((event) => (
                <div
                  key={event.id}
                  className="group rounded-3xl bg-white border border-[#f5dbe3] shadow-[0_8px_30px_rgba(224,124,154,0.06)] hover:shadow-[0_16px_40px_rgba(224,124,154,0.14)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col sm:flex-row"
                >
                  {/* Artwork Container — soft pastel background, centered icon with pixel-art rendering */}
                  <div className="sm:w-2/5 aspect-[16/10] sm:aspect-auto min-h-[190px] bg-gradient-to-tr from-[#faeaef] via-[#fff5f8] to-[#f5e6ed] p-6 flex items-center justify-center relative shrink-0 overflow-hidden">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="max-h-[130px] w-auto max-w-[85%] object-contain pixel-art transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider text-[#b54a67] bg-white/95 border border-[#f5dbe3] shadow-xs select-none">
                      {event.category}
                    </span>
                  </div>

                  {/* Card Content — Dark plum headings, deep rose dates, high-contrast readable copy */}
                  <div className="p-6 sm:w-3/5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#b54a67] font-semibold mb-2">
                        <span>{event.date}</span>
                        <span className="text-[#d8afbf]">•</span>
                        <span className="text-[#2f5d4b] font-medium">{event.time}</span>
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl text-[#240f17] mb-2 leading-snug group-hover:text-[#b54a67] transition-colors font-normal">
                        {event.title}
                      </h3>
                      <p className="font-editorial text-sm text-[#6b5860] line-clamp-2 leading-relaxed">
                        {event.description}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-[#f5dbe3] flex items-center justify-between">
                      <span className="text-xs text-[#8a727c] flex items-center gap-1.5 font-medium">
                        <Users className="w-3.5 h-3.5 text-[#b54a67]" />
                        {event.attendees}
                      </span>
                      <a
                        href={SITE_CONFIG.discordInviteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#b54a67] to-[#d3738b] hover:from-[#a03e58] hover:to-[#be5c75] shadow-xs hover:shadow-md transition-all hover:scale-105 active:scale-95"
                        data-cursor-text="RSVP"
                      >
                        <span>RSVP</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SCENE 09: FINAL CINEMATIC CALL TO ACTION
          ========================================================================= */}
      <section className="py-24 sm:py-36 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-[36px] overflow-hidden bg-gradient-to-br from-[#3b252e] via-[#2e1e27] to-[#261a22] p-8 sm:p-16 lg:p-20 text-center text-white border border-[#e3c3c9]/30 shadow-[0_28px_70px_-20px_rgba(68,40,50,0.3)]">
          {/* Warm Champagne & Soft Rose Candlelit Halos */}
          <div
            className="absolute -top-32 left-1/4 -translate-x-1/2 w-[500px] h-[300px] bg-[#d68295]/22 blur-3xl rounded-full pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -top-32 right-1/4 translate-x-1/2 w-[500px] h-[300px] bg-[#e6c486]/18 blur-3xl rounded-full pointer-events-none"
            aria-hidden="true"
          />
          {holidayActive && (
            <div className="hidden sm:block absolute bottom-5 left-8 pointer-events-none" aria-hidden="true">
              <MiniSnowman size={46} variant="tophat" scarfColor="#c49a5c" />
            </div>
          )}

          <div className="relative z-10 max-w-2xl mx-auto">
            <span className="font-script text-3xl sm:text-4xl text-[#f5dec1] inline-block mb-3">
              {holidayActive ? 'Warm holidays & quiet company' : 'The door is open, quietly'}
            </span>

            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-white font-normal mb-6">
              Join LovePixels
            </h2>

            <p className="font-editorial text-lg sm:text-xl text-[#f0dde2] leading-relaxed mb-10">
              Invitations are reviewed by hand so the room stays the way it feels today. Step into quiet conversations and creative salons.
            </p>

            <MagneticButton
              as="a"
              href={SITE_CONFIG.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              strength={0.24}
              className="inline-flex items-center justify-center gap-2.5 px-10 sm:px-12 py-4.5 sm:py-5 rounded-full text-base sm:text-lg font-bold tracking-wider uppercase text-white bg-gradient-to-r from-[#9c3f57] via-[#b8566d] to-[#9c3f57] bg-[length:200%_auto] hover:bg-right shadow-xl shadow-[#9c3f57]/35 transition-all duration-300 hover:scale-105 active:scale-95 border border-white/25"
              cursorText="JOIN"
            >
              <span>Join LovePixels</span>
              <ArrowUpRight className="w-5 h-5" />
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
};
