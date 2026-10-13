import React, { useState } from 'react';
import { ArrowUpRight, Shield, CheckCircle2, UserCheck, Send } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteData';
import { STAFF_PHILOSOPHY } from '../data/staffData';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { ShiningText } from '../components/ui/ShiningText';

export const Staff: React.FC = () => {
  const [handle, setHandle] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (handle.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <div className="w-full pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header Section */}
      <section className="text-center max-w-3xl mx-auto mb-20">
        <div className="inline-flex items-center px-4 py-1.5 rounded-full liquid-glass-rose text-xs font-semibold uppercase tracking-widest text-[#f472b6] mb-4">
          <span>The Caretakers Collective</span>
        </div>

        <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-[#fdf2f4] font-normal tracking-tight mb-6">
          <ShiningText variant="rose">{STAFF_PHILOSOPHY.headline}</ShiningText>
        </h1>

        <p className="font-editorial text-xl sm:text-2xl text-[#d8afbf] leading-relaxed mb-6">
          {STAFF_PHILOSOPHY.subheadline}
        </p>

        <p className="font-script text-2xl text-[#f472b6]">
          {STAFF_PHILOSOPHY.quote}
        </p>
      </section>

      {/* Staff Roster Presentation / Authentic State */}
      <section className="mb-24">
        <div className="p-8 sm:p-12 lg:p-16 rounded-[32px] bg-[#160718]/80 border border-[#e8a8b8]/20 backdrop-blur-md shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-8 mb-10 border-b border-[#e8a8b8]/20 gap-4">
            <div>
              <span className="text-xs uppercase font-semibold tracking-wider text-[#f472b6]">
                AUTHENTIC ROSTER SYNC
              </span>
              <h2 className="font-display text-3xl sm:text-4xl text-[#fdf2f4] mt-1">
                Active Server Caretakers
              </h2>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2a1024]/80 text-xs text-[#f472b6] font-semibold border border-[#e8a8b8]/20">
              <span className="w-2 h-2 rounded-full bg-[#f472b6] animate-pulse"></span>
              <span>Discord Role Synchronized</span>
            </div>
          </div>

          {/* Contextual Editorial State as per original site */}
          <div className="text-center py-12 px-6 max-w-xl mx-auto bg-[#1c0a1a]/90 rounded-2xl border border-[#e8a8b8]/20 shadow-lg">
            <div className="w-12 h-12 rounded-full bg-[#2f122c] text-[#f472b6] flex items-center justify-center mx-auto mb-4 border border-[#e8a8b8]/20">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="font-display text-2xl text-[#fdf2f4] mb-2">
              Season 02 Role Synchronization
            </h3>
            <p className="font-editorial text-base text-[#d8afbf] leading-relaxed mb-6">
              Our active server leadership and room caretakers are managed directly through Discord server role permissions to maintain maximum privacy and fluid responsibilities.
            </p>
            <a
              href={SITE_CONFIG.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#b54a67] via-[#d3738b] to-[#b54a67] hover:shadow-lg hover:shadow-[#b54a67]/30 transition-all hover:scale-105 active:scale-95 shadow-md"
            >
              <span>Connect with Staff on Discord</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Philosophy Pillars with Spotlight Interaction */}
      <section className="mb-24">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#2a1024]/80 border border-[#e8a8b8]/20 text-xs font-semibold uppercase tracking-widest text-[#f472b6] mb-3">
            <Shield className="w-3.5 h-3.5 text-[#f472b6]" />
            <span>The Hosting Standards</span>
          </div>
          <h2 className="font-display text-4xl sm:text-5xl text-[#fdf2f4] mb-4">
            How We Protect the Room
          </h2>
          <p className="font-editorial text-lg text-[#d8afbf]">
            We do not believe in cold ban-hammers or bureaucratic ticketing. We believe in presence and tone.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STAFF_PHILOSOPHY.caretakerPillars.map((pillar) => (
            <SpotlightCard
              key={pillar.title}
              spotlightColor="rgba(244, 114, 182, 0.16)"
              borderColor="rgba(232, 168, 184, 0.45)"
              className="p-8 rounded-3xl bg-[#180817]/90 border border-[#e8a8b8]/25 shadow-lg hover:border-[#f472b6]/45 hover:-translate-y-1 transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] uppercase font-semibold tracking-wider text-[#f472b6] bg-[#2f122c] border border-[#e8a8b8]/20 px-2.5 py-1 rounded-full inline-block mb-4">
                  {pillar.character}
                </span>
                <h3 className="font-display text-2xl text-[#fdf2f4] mb-3">{pillar.title}</h3>
                <p className="font-editorial text-base text-[#d8afbf] leading-relaxed">
                  {pillar.duty}
                </p>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Season 02 Recruitment Application Form with Liquid Glass */}
      <section className="max-w-3xl mx-auto">
        <SpotlightCard
          spotlightColor="rgba(244, 114, 182, 0.12)"
          borderColor="rgba(232, 168, 184, 0.4)"
          className="p-8 sm:p-12 rounded-[32px] bg-[#160718]/80 border border-[#e8a8b8]/20 backdrop-blur-md shadow-xl"
        >
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#f472b6]">
              {STAFF_PHILOSOPHY.seasonApplication.season}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-[#fdf2f4] mt-2 mb-3">
              Applications Open Each Season
            </h2>
            <p className="font-editorial text-base sm:text-lg text-[#d8afbf] leading-relaxed">
              We look for patience before experience. If that sounds like you, leave your Discord handle and we will reach out when the next round opens.
            </p>
          </div>

          <div className="mb-8 p-6 rounded-2xl bg-[#220d20]/80 border border-[#e8a8b8]/20">
            <h4 className="text-xs uppercase font-semibold tracking-wider text-[#fdf2f4] mb-3">
              What we look for in applicants:
            </h4>
            <ul className="space-y-2 text-sm text-[#d8afbf]">
              {STAFF_PHILOSOPHY.seasonApplication.requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#f472b6] shrink-0 mt-0.5" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          {submitted ? (
            <div className="text-center p-6 rounded-2xl bg-[#1c0a1a]/90 border border-[#d3738b]/30">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <h4 className="font-display text-xl text-[#fdf2f4] mb-1">
                Handle Received softly
              </h4>
              <p className="font-editorial text-sm text-[#d8afbf]">
                We have registered <span className="font-semibold text-[#f472b6]">{handle}</span>. When caretaker applications open, our leadership will send a gentle Discord DM.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                placeholder="Your Discord Username (e.g. username#0000 or @username)"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="flex-1 px-5 py-3 rounded-full bg-[#120412]/90 border border-[#e8a8b8]/30 text-sm text-[#fdf2f4] placeholder-[#9a7884] focus:outline-none focus:ring-2 focus:ring-[#f472b6]/50 shadow-inner"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#b54a67] via-[#d3738b] to-[#b54a67] hover:shadow-lg hover:shadow-[#b54a67]/30 transition-all shadow-md hover:scale-105 active:scale-95"
                data-cursor-text="SUBMIT"
              >
                <span>Express Interest</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </SpotlightCard>
      </section>
    </div>
  );
};
