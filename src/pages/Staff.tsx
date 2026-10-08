import React, { useState } from 'react';
import { ArrowUpRight, Sparkles, Shield, CheckCircle2, UserCheck, Send } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteData';
import { STAFF_PHILOSOPHY } from '../data/staffData';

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
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f8e5eb] border border-[#e8a8b8]/30 text-xs font-semibold uppercase tracking-widest text-[#9a3b54] mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#d3738b]" />
          <span>The Caretakers Collective</span>
        </div>

        <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-[#2c0e18] font-normal tracking-tight mb-6">
          {STAFF_PHILOSOPHY.headline}
        </h1>

        <p className="font-editorial text-xl sm:text-2xl text-[#6e4d58] leading-relaxed mb-6">
          {STAFF_PHILOSOPHY.subheadline}
        </p>

        <p className="font-script text-2xl text-[#b54a67]">
          {STAFF_PHILOSOPHY.quote}
        </p>
      </section>

      {/* Staff Roster Presentation / Authentic State */}
      <section className="mb-24">
        <div className="p-8 sm:p-12 lg:p-16 rounded-[32px] bg-white/70 backdrop-blur-md border border-[#e8a8b8]/30 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-8 mb-10 border-b border-[#e8a8b8]/20 gap-4">
            <div>
              <span className="text-xs uppercase font-semibold tracking-wider text-[#9a3b54]">
                AUTHENTIC ROSTER SYNC
              </span>
              <h2 className="font-display text-3xl sm:text-4xl text-[#2c0e18] mt-1">
                Active Server Caretakers
              </h2>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f8e5eb] text-xs text-[#5e3845] font-medium border border-[#e8a8b8]/30">
              <span className="w-2 h-2 rounded-full bg-[#d3738b]"></span>
              <span>Discord Role Synchronized</span>
            </div>
          </div>

          {/* Contextual Editorial State as per original site */}
          <div className="text-center py-12 px-6 max-w-xl mx-auto bg-gradient-to-b from-[#faf6f2] to-[#f8e5eb]/50 rounded-2xl border border-[#e8a8b8]/30">
            <div className="w-12 h-12 rounded-full bg-[#f8e5eb] text-[#b54a67] flex items-center justify-center mx-auto mb-4">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="font-display text-2xl text-[#2c0e18] mb-2">
              Season 02 Role Synchronization
            </h3>
            <p className="font-editorial text-base text-[#6e4d58] leading-relaxed mb-6">
              Our active server leadership and room caretakers are managed directly through Discord server role permissions to maintain maximum privacy and fluid responsibilities.
            </p>
            <a
              href={SITE_CONFIG.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-[#b54a67] hover:bg-[#9a3b54] transition-all"
            >
              <span>Connect with Staff on Discord</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Philosophy Pillars */}
      <section className="mb-24">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#f8e5eb] border border-[#e8a8b8]/30 text-xs font-semibold uppercase tracking-widest text-[#9a3b54] mb-3">
            <Shield className="w-3.5 h-3.5 text-[#d3738b]" />
            <span>The Hosting Standards</span>
          </div>
          <h2 className="font-display text-4xl sm:text-5xl text-[#2c0e18] mb-4">
            How We Protect the Room
          </h2>
          <p className="font-editorial text-lg text-[#6e4d58]">
            We do not believe in cold ban-hammers or bureaucratic ticketing. We believe in presence and tone.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STAFF_PHILOSOPHY.caretakerPillars.map((pillar) => (
            <div
              key={pillar.title}
              className="p-8 rounded-3xl bg-white/70 backdrop-blur-md border border-[#e8a8b8]/30 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] uppercase font-semibold tracking-wider text-[#8b495d] bg-[#f8e5eb] px-2.5 py-1 rounded-full inline-block mb-4">
                  {pillar.character}
                </span>
                <h3 className="font-display text-2xl text-[#2c0e18] mb-3">{pillar.title}</h3>
                <p className="font-editorial text-base text-[#6e4d58] leading-relaxed">
                  {pillar.duty}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Season 02 Recruitment Application Form */}
      <section className="max-w-3xl mx-auto">
        <div className="p-8 sm:p-12 rounded-[32px] bg-gradient-to-br from-[#fdf2f4] via-[#faf6f2] to-[#f8e5eb] border border-[#e8a8b8]/40 shadow-xl">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9a3b54]">
              {STAFF_PHILOSOPHY.seasonApplication.season}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-[#2c0e18] mt-2 mb-3">
              Applications Open Each Season
            </h2>
            <p className="font-editorial text-base sm:text-lg text-[#6e4d58] leading-relaxed">
              We look for patience before experience. If that sounds like you, leave your Discord handle and we will reach out when the next round opens.
            </p>
          </div>

          <div className="mb-8 p-6 rounded-2xl bg-white/80 border border-[#e8a8b8]/20">
            <h4 className="text-xs uppercase font-semibold tracking-wider text-[#2c0e18] mb-3">
              What we look for in applicants:
            </h4>
            <ul className="space-y-2 text-sm text-[#5e3845]">
              {STAFF_PHILOSOPHY.seasonApplication.requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#b54a67] shrink-0 mt-0.5" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          {submitted ? (
            <div className="text-center p-6 rounded-2xl bg-white/90 border border-[#d3738b]/30">
              <CheckCircle2 className="w-8 h-8 text-[#16a34a] mx-auto mb-2" />
              <h4 className="font-display text-xl text-[#2c0e18] mb-1">
                Handle Received softly
              </h4>
              <p className="font-editorial text-sm text-[#6e4d58]">
                Thank you, <span className="font-semibold text-[#b54a67]">@{handle}</span>. Our lead caretaker will send a quiet private invitation before Season 02 reviews commence.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                placeholder="Your Discord handle (e.g. sol.quiet)"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="flex-1 px-5 py-3.5 rounded-full bg-white border border-[#e8a8b8]/40 focus:outline-none focus:border-[#b54a67] text-sm text-[#2c0e18] placeholder:text-[#a4687a]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#b54a67] to-[#d3738b] hover:shadow-md transition-all shrink-0"
              >
                <span>Submit Handle</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
