import React, { useRef } from 'react';
import { ArrowUpRight, Sparkles, Heart, Coffee, Compass } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteData';
import { COMMUNITY_PILLARS, DAILY_RHYTHM } from '../data/communityData';
import { ServerShowcase } from '../components/community/ServerShowcase';
import { DiscordChannelPreview } from '../components/discord/DiscordChannelPreview';
import { LiveVoiceSalons } from '../components/discord/LiveVoiceSalons';
import { useGsapContext } from '../animations/useGsapContext';
import gsap from 'gsap';

export const Community: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useGsapContext(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Animate pillar cards
    gsap.from('.pillar-card', {
      y: 35,
      opacity: 0,
      stagger: 0.1,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.pillars-grid',
        start: 'top 80%',
      },
    });
  }, containerRef);

  return (
    <div ref={containerRef} className="w-full pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* =========================================================================
          SECTION A: COMMUNITY OPENING HERO
          ========================================================================= */}
      <section className="text-center max-w-3xl mx-auto mb-20 sm:mb-28">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f8e5eb] border border-[#e8a8b8]/30 text-xs font-semibold uppercase tracking-widest text-[#9a3b54] mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#d3738b]" />
          <span>The Sanctuary Circle</span>
        </div>

        <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-[#2c0e18] font-normal tracking-tight mb-6">
          The Community
        </h1>

        <p className="font-editorial text-xl sm:text-2xl text-[#6e4d58] leading-relaxed mb-8">
          LovePixels is small on purpose. Everything from the channel list to the welcome note is designed to make arriving feel effortless.
        </p>

        {/* Community Vitality Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 rounded-3xl bg-white/70 backdrop-blur-md border border-[#e8a8b8]/30 shadow-xs max-w-2xl mx-auto">
          <div>
            <div className="font-editorial text-2xl font-bold text-[#b54a67]">
              {SITE_CONFIG.stats.membersCount}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-[#8b495d]">
              Members Blooming
            </div>
          </div>
          <div>
            <div className="font-editorial text-2xl font-bold text-[#b54a67]">
              {SITE_CONFIG.stats.onlineDailyAverage}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-[#8b495d]">
              Daily Active
            </div>
          </div>
          <div>
            <div className="font-editorial text-2xl font-bold text-[#b54a67]">
              {SITE_CONFIG.stats.eventsHosted}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-[#8b495d]">
              Salons Hosted
            </div>
          </div>
          <div>
            <div className="font-editorial text-2xl font-bold text-[#b54a67]">
              {SITE_CONFIG.stats.totalRewardsDistributed}
            </div>
            <div className="text-[11px] uppercase tracking-wider text-[#8b495d]">
              Creator Grants
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION B: THE 6 COMMUNITY PILLARS
          ========================================================================= */}
      <section className="mb-24 sm:mb-32">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#f8e5eb] border border-[#e8a8b8]/30 text-xs font-semibold uppercase tracking-widest text-[#9a3b54] mb-3">
            <Compass className="w-3.5 h-3.5 text-[#d3738b]" />
            <span>Guiding Principles</span>
          </div>
          <h2 className="font-display text-4xl sm:text-5xl text-[#2c0e18] mb-4">
            Our Pillars
          </h2>
          <p className="font-editorial text-lg text-[#6e4d58]">
            These are the standards our staff hold every single day — the reason the atmosphere stays soft even as the room grows.
          </p>
        </div>

        <div className="pillars-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {COMMUNITY_PILLARS.map((pillar) => (
            <div
              key={pillar.id}
              className="pillar-card p-8 rounded-3xl bg-white/70 backdrop-blur-md border border-[#e8a8b8]/30 shadow-xs hover:shadow-md hover:border-[#d3738b]/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-editorial text-2xl font-bold text-[#b54a67]">
                    {pillar.number}
                  </span>
                  <span className="text-[10px] uppercase font-semibold tracking-wider text-[#8b495d] bg-[#f8e5eb] px-2.5 py-1 rounded-full">
                    {pillar.accent}
                  </span>
                </div>
                <h3 className="font-display text-2xl text-[#2c0e18] mb-3">{pillar.title}</h3>
                <p className="font-editorial text-base text-[#6e4d58] leading-relaxed mb-4">
                  {pillar.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#e8a8b8]/20 text-xs text-[#8b495d] italic">
                {pillar.detail}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION C: SERVER SHOWCASE — THE 7 IMMERSIVE VISUALS
          ========================================================================= */}
      <section className="mb-24 sm:mb-32">
        <ServerShowcase />
      </section>

      {/* =========================================================================
          SECTION D: REALTIME DISCORD LIVE VOICE SALONS (CRITICAL FEATURE)
          ========================================================================= */}
      <section className="mb-24 sm:mb-32">
        <LiveVoiceSalons />
      </section>

      {/* =========================================================================
          SECTION E: INTERACTIVE DISCORD CHANNELS PREVIEW
          ========================================================================= */}
      <section className="mb-24 sm:mb-32">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#f8e5eb] border border-[#e8a8b8]/30 text-xs font-semibold uppercase tracking-widest text-[#9a3b54] mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#d3738b]" />
            <span>Curated Spaces</span>
          </div>
          <h2 className="font-display text-4xl sm:text-5xl text-[#2c0e18] mb-4">
            Server Channels
          </h2>
          <p className="font-editorial text-lg text-[#6e4d58]">
            Browse our everyday rooms — softly moderated spaces for discussions, music, creativity, and nocturnal confessions.
          </p>
        </div>

        <DiscordChannelPreview />
      </section>

      {/* =========================================================================
          SECTION F: DAILY RHYTHM — 24 HOURS IN LOVEPIXELS
          ========================================================================= */}
      <section className="mb-24 sm:mb-32">
        <div className="p-8 sm:p-12 lg:p-16 rounded-[32px] bg-white/60 backdrop-blur-md border border-[#e8a8b8]/30 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#f8e5eb] border border-[#e8a8b8]/30 text-xs font-semibold uppercase tracking-widest text-[#9a3b54] mb-3">
              <Coffee className="w-3.5 h-3.5 text-[#d3738b]" />
              <span>Quiet Continuity</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#2c0e18] mb-4">
              A Day Here
            </h2>
            <p className="font-editorial text-lg text-[#6e4d58]">
              Nothing demanding. Just familiar moments you can drop into whenever you like.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {DAILY_RHYTHM.map((item, idx) => (
              <div
                key={item.time}
                className="p-6 rounded-2xl bg-white/80 border border-[#e8a8b8]/30 hover:border-[#d3738b]/40 shadow-xs transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-editorial text-2xl font-bold text-[#b54a67]">
                    {item.time}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8b495d] bg-[#f8e5eb] px-2 py-0.5 rounded-full">
                    Phase 0{idx + 1}
                  </span>
                </div>
                <h3 className="font-display text-lg text-[#2c0e18] mb-1">{item.title}</h3>
                <p className="font-editorial text-sm text-[#6e4d58] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION G: COMMUNITY JOIN CALL TO ACTION
          ========================================================================= */}
      <section className="text-center max-w-3xl mx-auto py-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f8e5eb] border border-[#e8a8b8]/30 text-xs font-semibold uppercase tracking-widest text-[#9a3b54] mb-4">
          <Heart className="w-3.5 h-3.5 text-[#d3738b]" />
          <span>Warm Welcome</span>
        </div>
        <h2 className="font-display text-4xl sm:text-5xl text-[#2c0e18] mb-6">
          Find your quiet seat in the room.
        </h2>
        <p className="font-editorial text-xl text-[#6e4d58] mb-8 leading-relaxed">
          No application fee, no artificial hierarchy. Just arrive softly and let the atmosphere welcome you.
        </p>
        <a
          href={SITE_CONFIG.discordInviteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-9 py-4 rounded-full text-sm font-semibold tracking-wider uppercase text-white bg-gradient-to-r from-[#b54a67] to-[#d3738b] hover:from-[#9a3b54] hover:to-[#b54a67] shadow-lg shadow-[#b54a67]/25 hover:shadow-xl transition-all hover:scale-105 active:scale-95"
          data-cursor-text="JOIN"
        >
          <span>Enter LovePixels Discord</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </section>
    </div>
  );
};
