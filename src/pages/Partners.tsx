import React, { useState } from 'react';
import { Sparkles, Handshake, ShieldCheck, Send, CheckCircle2 } from 'lucide-react';
import { PARTNER_PHILOSOPHY, PARTNER_COMMUNITIES } from '../data/partnerData';

export const Partners: React.FC = () => {
  const [partnerServer, setPartnerServer] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (partnerServer.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <div className="w-full pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Editorial Header */}
      <section className="text-center max-w-3xl mx-auto mb-20">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f8e5eb] border border-[#e8a8b8]/30 text-xs font-semibold uppercase tracking-widest text-[#9a3b54] mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#d3738b]" />
          <span>Alliances & Kinship</span>
        </div>

        <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-[#2c0e18] font-normal tracking-tight mb-6">
          {PARTNER_PHILOSOPHY.headline}
        </h1>

        <p className="font-editorial text-xl sm:text-2xl text-[#6e4d58] leading-relaxed">
          {PARTNER_PHILOSOPHY.subheadline}
        </p>
      </section>

      {/* Featured Partner Communities */}
      <section className="mb-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#9a3b54]">
            CROSS-SALON CO-HOSTS
          </span>
          <h2 className="font-display text-3xl sm:text-4xl text-[#2c0e18] mt-2 mb-3">
            Shared Rooms & Salons
          </h2>
          <p className="font-editorial text-base text-[#6e4d58]">
            Creative circles that join our late-night listening rooms and seasonal exhibitions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PARTNER_COMMUNITIES.map((partner) => (
            <div
              key={partner.id}
              className="group p-8 rounded-3xl bg-white/70 backdrop-blur-md border border-[#e8a8b8]/30 shadow-xs hover:shadow-lg hover:border-[#d3738b]/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] uppercase font-semibold tracking-wider text-[#8b495d] bg-[#f8e5eb] px-2.5 py-1 rounded-full">
                    {partner.focus}
                  </span>
                  <span className="text-xs text-[#a4687a]">{partner.members}</span>
                </div>

                <h3 className="font-display text-2xl text-[#2c0e18] mb-3 group-hover:text-[#b54a67] transition-colors">
                  {partner.name}
                </h3>

                <p className="font-editorial text-base text-[#6e4d58] leading-relaxed mb-6">
                  {partner.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#e8a8b8]/20 flex items-center justify-between text-xs text-[#8b495d]">
                <span className="italic">{partner.inviteNote}</span>
                <Handshake className="w-4 h-4 text-[#d3738b]" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Partnership Standards */}
      <section className="mb-24">
        <div className="p-8 sm:p-12 rounded-[32px] bg-white/70 backdrop-blur-md border border-[#e8a8b8]/30 shadow-sm max-w-4xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9a3b54]">
              COLLABORATION ETHOS
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-[#2c0e18] mt-1 mb-2">
              Our Partnership Standards
            </h2>
            <p className="font-editorial text-base text-[#6e4d58]">
              We evaluate potential partner servers on atmosphere, temperature, and genuine care.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PARTNER_PHILOSOPHY.standards.map((std, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-[#faf6f2] border border-[#e8a8b8]/20 flex items-start gap-3"
              >
                <ShieldCheck className="w-5 h-5 text-[#b54a67] shrink-0 mt-0.5" />
                <span className="font-editorial text-sm sm:text-base text-[#5e3845] leading-snug">
                  {std}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Collaboration Proposal Form */}
      <section className="max-w-3xl mx-auto">
        <div className="p-8 sm:p-12 rounded-[32px] bg-gradient-to-br from-[#fdf2f4] via-[#faf6f2] to-[#f8e5eb] border border-[#e8a8b8]/40 shadow-xl">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9a3b54]">
              COLLABORATE
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-[#2c0e18] mt-2 mb-3">
              Partner with LovePixels
            </h2>
            <p className="font-editorial text-base sm:text-lg text-[#6e4d58] leading-relaxed">
              {PARTNER_PHILOSOPHY.collaborationDetails}
            </p>
          </div>

          {submitted ? (
            <div className="text-center p-6 rounded-2xl bg-white/90 border border-[#d3738b]/30">
              <CheckCircle2 className="w-8 h-8 text-[#16a34a] mx-auto mb-2" />
              <h4 className="font-display text-xl text-[#2c0e18] mb-1">
                Proposal Received
              </h4>
              <p className="font-editorial text-sm text-[#6e4d58]">
                Thank you. Our partnership caretakers will visit <span className="font-semibold text-[#b54a67]">{partnerServer}</span> and connect with you on Discord to schedule a joint evening salon.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                placeholder="Your Discord Server Invite or Name (e.g. discord.gg/...)"
                value={partnerServer}
                onChange={(e) => setPartnerServer(e.target.value)}
                className="flex-1 px-5 py-3.5 rounded-full bg-white border border-[#e8a8b8]/40 focus:outline-none focus:border-[#b54a67] text-sm text-[#2c0e18] placeholder:text-[#a4687a]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#b54a67] to-[#d3738b] hover:shadow-md transition-all shrink-0"
              >
                <span>Send Proposal</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
