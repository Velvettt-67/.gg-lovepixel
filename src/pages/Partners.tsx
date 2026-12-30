import React, { useState } from 'react';
import { Handshake, ShieldCheck, Send, CheckCircle2 } from 'lucide-react';
import { PARTNER_PHILOSOPHY, PARTNER_COMMUNITIES } from '../data/partnerData';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ShiningText } from '../components/ui/ShiningText';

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
        <div className="inline-flex items-center px-4 py-1.5 rounded-full liquid-glass-rose text-xs font-semibold uppercase tracking-widest text-[#9c3f57] mb-4">
          <span>Alliances & Kinship</span>
        </div>

        <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-[#2d1b22] font-normal tracking-normal mb-6">
          <ShiningText variant="rose">{PARTNER_PHILOSOPHY.headline}</ShiningText>
        </h1>

        <p className="font-editorial text-xl sm:text-2xl text-[#5c434d] leading-relaxed">
          {PARTNER_PHILOSOPHY.subheadline}
        </p>
      </section>

      {/* Featured Partner Communities with Spotlight Interaction */}
      <section className="mb-24">
        <SectionHeader
          align="center"
          eyebrow="Cross-Salon Co-Hosts"
          icon={<Handshake className="w-3.5 h-3.5 text-[#9c3f57]" />}
          title="Shared Rooms & Salons"
          subtitle="Creative circles that join our late-night listening rooms and seasonal exhibitions."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PARTNER_COMMUNITIES.map((partner) => (
            <SpotlightCard
              key={partner.id}
              spotlightColor="rgba(184, 86, 109, 0.10)"
              borderColor="rgba(184, 86, 109, 0.30)"
              className="group p-8 rounded-3xl bg-white/85 border border-[#ead4d7] shadow-[0_12px_32px_-14px_rgba(92,54,66,0.12)] hover:border-[#d696a4] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] uppercase font-semibold tracking-wider text-[#9c3f57] bg-[#fae9ed] border border-[#e6c5cc] px-2.5 py-1 rounded-full">
                    {partner.focus}
                  </span>
                  <span className="text-xs text-[#6e515c] font-medium">{partner.members}</span>
                </div>

                <h3 className="font-display text-2xl text-[#2d1b22] mb-3 group-hover:text-[#9c3f57] transition-colors">
                  {partner.name}
                </h3>

                <p className="font-editorial text-base text-[#5c434d] leading-relaxed mb-6">
                  {partner.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#eee0e2] flex items-center justify-between text-xs text-[#6e515c]">
                <span className="italic">{partner.inviteNote}</span>
                <Handshake className="w-4 h-4 text-[#9c3f57]" />
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Partnership Standards */}
      <section className="mb-24">
        <div className="p-8 sm:p-12 rounded-[32px] bg-white/75 border border-[#ead4d7] backdrop-blur-md shadow-[0_14px_38px_-14px_rgba(92,54,66,0.12)] max-w-4xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9c3f57]">
              COLLABORATION ETHOS
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-[#2d1b22] mt-1 mb-2">
              Our Partnership Standards
            </h2>
            <p className="font-editorial text-base text-[#5c434d]">
              We evaluate potential partner servers on atmosphere, temperature, and genuine care.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PARTNER_PHILOSOPHY.standards.map((std, i) => (
              <SpotlightCard
                key={i}
                spotlightColor="rgba(184, 86, 109, 0.08)"
                borderColor="rgba(184, 86, 109, 0.25)"
                className="p-4 rounded-2xl bg-[#fcf6f4] border border-[#ead4d7] flex items-start gap-3"
              >
                <ShieldCheck className="w-5 h-5 text-[#2f5d4b] shrink-0 mt-0.5" />
                <span className="font-editorial text-sm sm:text-base text-[#4a313a] leading-snug">
                  {std}
                </span>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* Collaboration Proposal Form */}
      <section className="max-w-3xl mx-auto">
        <SpotlightCard
          spotlightColor="rgba(184, 86, 109, 0.09)"
          borderColor="rgba(184, 86, 109, 0.28)"
          className="p-8 sm:p-12 rounded-[32px] bg-white/85 border border-[#ead4d7] backdrop-blur-md shadow-[0_14px_38px_-14px_rgba(92,54,66,0.12)]"
        >
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9c3f57]">
              COLLABORATE
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-[#2d1b22] mt-2 mb-3">
              Partner with LovePixels
            </h2>
            <p className="font-editorial text-base sm:text-lg text-[#5c434d] leading-relaxed">
              {PARTNER_PHILOSOPHY.collaborationDetails}
            </p>
          </div>

          {submitted ? (
            <div className="text-center p-6 rounded-2xl bg-[#eaf2ee] border border-[#c3d9ce]">
              <CheckCircle2 className="w-8 h-8 text-[#2f5d4b] mx-auto mb-2" />
              <h4 className="font-display text-xl text-[#2d1b22] mb-1">
                Proposal Received
              </h4>
              <p className="font-editorial text-sm text-[#4a313a]">
                Thank you. Our partnership caretakers will visit <span className="font-semibold text-[#9c3f57]">{partnerServer}</span> and connect with you on Discord to schedule a joint evening salon.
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
                className="flex-1 px-5 py-3 rounded-full bg-[#fcf6f4] border border-[#dfc5ca] text-sm text-[#2d1b22] placeholder-[#947680] focus:outline-none focus:ring-2 focus:ring-[#b8566d]/35"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#9c3f57] via-[#b8566d] to-[#9c3f57] hover:shadow-lg hover:shadow-[#b8566d]/25 transition-all shadow-md hover:scale-105 active:scale-95 shrink-0"
                data-cursor-text="PROPOSE"
              >
                <span>Propose Partnership</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </SpotlightCard>
      </section>
    </div>
  );
};
