import React, { useRef } from 'react';
import { ArrowUpRight, Heart, Coffee, Compass } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteData';
import { COMMUNITY_PILLARS, DAILY_RHYTHM } from '../data/communityData';
import { ServerShowcase } from '../components/community/ServerShowcase';
import { LiveVoiceSalons } from '../components/discord/LiveVoiceSalons';
import { VoiceChannelShowcase } from '../components/discord/VoiceChannelShowcase';
import { OnlineMembersStrip } from '../components/discord/OnlineMembersStrip';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ShiningText } from '../components/ui/ShiningText';
import { MagneticButton } from '../components/ui/MagneticButton';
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
      <section className="text-center max-w-4xl mx-auto mb-20 sm:mb-28">
        <div className="inline-flex items-center px-4 py-1.5 rounded-full liquid-glass-rose text-xs font-semibold uppercase tracking-widest text-[#9c3f57] mb-4">
          <span>The Sanctuary Circle</span>
        </div>

        <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-[#2d1b22] font-normal tracking-normal mb-6">
          <ShiningText variant="rose">The Community</ShiningText>
        </h1>

        <p className="font-editorial text-xl sm:text-2xl text-[#5c434d] leading-relaxed mb-10">
          LovePixels is small on purpose. Everything from the channel list to the welcome note is designed to make arriving feel effortless.
        </p>

        {/* Live Community Vitality Strip with Real Discord Avatars & Live Metrics */}
        <OnlineMembersStrip />
      </section>

      {/* =========================================================================
          SECTION B: THE 6 COMMUNITY PILLARS (WITH 21ST.DEV SPOTLIGHT INTERACTION)
          ========================================================================= */}
      <section className="mb-24 sm:mb-32">
        <SectionHeader
          align="center"
          eyebrow="Guiding Principles"
          icon={<Compass className="w-3.5 h-3.5 text-[#b8566d]" />}
          title="Our Pillars"
          subtitle="These are the standards our staff hold every single day — the reason the atmosphere stays soft even as the room grows."
        />

        <div className="pillars-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {COMMUNITY_PILLARS.map((pillar, idx) => {
            const isChampagne = idx === 1 || idx === 4;
            return (
              <SpotlightCard
                key={pillar.id}
                spotlightColor={isChampagne ? 'rgba(196, 154, 92, 0.12)' : 'rgba(184, 86, 109, 0.10)'}
                borderColor={isChampagne ? 'rgba(196, 154, 92, 0.34)' : 'rgba(184, 86, 109, 0.30)'}
                className={`pillar-card p-8 rounded-3xl bg-white/85 border shadow-[0_12px_32px_-14px_rgba(92,54,66,0.12)] hover:shadow-[0_18px_40px_-14px_rgba(92,54,66,0.18)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between ${
                  isChampagne ? 'border-[#ebe0cf] hover:border-[#d4b686]' : 'border-[#ead4d7] hover:border-[#d696a4]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className={`font-editorial text-2xl font-bold ${isChampagne ? 'text-[#946f38]' : 'text-[#9c3f57]'}`}>
                      {pillar.number}
                    </span>
                    <span
                      className={`text-[10px] uppercase font-semibold tracking-wider px-2.5 py-1 rounded-full ${
                        isChampagne
                          ? 'text-[#8d6b38] bg-[#f5ebd8] border border-[#e3cfa8]'
                          : 'text-[#9c3f57] bg-[#fae9ed] border border-[#e6c5cc]'
                      }`}
                    >
                      {pillar.accent}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl text-[#2d1b22] mb-3">{pillar.title}</h3>
                  <p className="font-editorial text-base text-[#5c434d] leading-relaxed mb-4">
                    {pillar.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#eee0e2] text-xs text-[#7c5f6a] italic">
                  {pillar.detail}
                </div>
              </SpotlightCard>
            );
          })}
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
          SECTION D.5: VOICE CHANNELS & SALONS (MULTI-IMAGE AUTO-ROTATING SHOWCASE)
          ========================================================================= */}
      <section className="mb-24 sm:mb-32">
        <VoiceChannelShowcase />
      </section>

      {/* =========================================================================
          SECTION E: DAILY RHYTHM — 24 HOURS IN LOVEPIXELS (WITH SPOTLIGHT TREATMENT)
          ========================================================================= */}
      <section className="mb-24 sm:mb-32">
        <div className="p-8 sm:p-12 lg:p-16 rounded-[32px] bg-white/75 border border-[#ead4d7] backdrop-blur-md shadow-[0_14px_40px_-14px_rgba(92,54,66,0.12)]">
          <SectionHeader
            align="center"
            eyebrow="Quiet Continuity"
            icon={<Coffee className="w-3.5 h-3.5 text-[#9c3f57]" />}
            title="A Day Here"
            subtitle="Nothing demanding. Just familiar moments you can drop into whenever you like."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {DAILY_RHYTHM.map((item, idx) => (
              <SpotlightCard
                key={item.time}
                spotlightColor="rgba(184, 86, 109, 0.08)"
                borderColor="rgba(184, 86, 109, 0.25)"
                className="p-6 rounded-2xl bg-[#fcf6f4] border border-[#ead4d7] hover:border-[#d696a4] shadow-xs transition-all hover:-translate-y-1"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-editorial text-2xl font-bold text-[#9c3f57]">
                    {item.time}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9c3f57] bg-[#fae9ed] px-2 py-0.5 rounded-full border border-[#e6c5cc]">
                    Phase 0{idx + 1}
                  </span>
                </div>
                <h3 className="font-display text-lg text-[#2d1b22] mb-1">{item.title}</h3>
                <p className="font-editorial text-sm text-[#5c434d] leading-relaxed">
                  {item.description}
                </p>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION G: COMMUNITY JOIN CALL TO ACTION
          ========================================================================= */}
      <section className="text-center max-w-3xl mx-auto py-12">
        <SectionHeader
          align="center"
          eyebrow="Warm Welcome"
          icon={<Heart className="w-3.5 h-3.5 text-[#9c3f57]" />}
          title="Find your quiet seat in the room."
          subtitle="No application fee, no artificial hierarchy. Just arrive softly and let the atmosphere welcome you."
        />
        <MagneticButton
          as="a"
          href={SITE_CONFIG.discordInviteUrl}
          target="_blank"
          rel="noopener noreferrer"
          strength={0.22}
          className="inline-flex items-center gap-2 px-9 py-4 rounded-full text-sm font-semibold tracking-wider uppercase text-white bg-gradient-to-r from-[#9c3f57] via-[#b8566d] to-[#9c3f57] shadow-lg shadow-[#b8566d]/20 hover:shadow-xl hover:shadow-[#b8566d]/30 transition-all hover:scale-105 active:scale-95"
          cursorText="JOIN"
        >
          <span>Enter LovePixels Discord</span>
          <ArrowUpRight className="w-4 h-4" />
        </MagneticButton>
      </section>
    </div>
  );
};
