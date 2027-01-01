import React, { useState, useMemo } from 'react';
import { Crown, Shield, ArrowUpRight, MessageSquare, Code2 } from 'lucide-react';
import { useManagementTeam } from '../hooks/useManagementTeam';
import { ManagementHero } from '../components/management/ManagementHero';
import { ProfileCard } from '../components/management/ProfileCard';
import { ExpandedProfileModal } from '../components/management/ExpandedProfileModal';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SITE_CONFIG } from '../data/siteData';

export const Management: React.FC = () => {
  const {
    team,
    owners,
    holdsPower,
    management,
    leadDevelopers,
    activeLeadersCount,
    lastUpdated,
    loading,
    refresh,
  } = useManagementTeam();
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  // Live selected member guarantees real-time updates inside open modal
  const selectedMember = useMemo(() => {
    if (!selectedMemberId) return null;
    return team.find((m) => m.id === selectedMemberId) || null;
  }, [team, selectedMemberId]);

  return (
    <div className="w-full pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Management Hero Scene */}
      <ManagementHero
        totalLeaders={team.length}
        activeLeadersCount={activeLeadersCount}
        lastUpdated={lastUpdated}
        isRefreshing={loading}
        onRefresh={() => void refresh()}
      />

      {/* =========================================================================
          TIER 1: OWNERS SHOWCASE
          ========================================================================= */}
      <section className="mb-24 sm:mb-32">
        <SectionHeader
          align="left"
          eyebrow="Tier 01 · Server Founders"
          icon={<Crown className="w-3.5 h-3.5 text-[#c49a5c]" />}
          title="The Owners"
          subtitle="Founders carrying legacies, vision, and the sovereign leadership of LovePixels."
        />

        <div
          className={`grid grid-cols-1 gap-6 lg:gap-8 ${
            owners.length === 4 ? 'md:grid-cols-2 xl:grid-cols-4' : 'md:grid-cols-3'
          }`}
        >
          {owners.map((owner) => (
            <ProfileCard
              key={owner.id}
              member={owner}
              onSelect={(m) => setSelectedMemberId(m.id)}
              featured={true}
            />
          ))}
        </div>
      </section>

      {/* =========================================================================
          TIER 2: HOLDS POWER SHOWCASE
          ========================================================================= */}
      <section className="mb-24 sm:mb-32">
        <SectionHeader
          align="left"
          eyebrow="Tier 02 · Executive Council"
          icon={<Shield className="w-3.5 h-3.5 text-[#b8566d]" />}
          title="Founder"
          subtitle="Key guardians holding administrative authority, stewardship, and room architecture."
        />

        <div
          className={`grid grid-cols-1 gap-6 lg:gap-8 ${
            holdsPower.length === 1 ? 'max-w-md' : 'md:grid-cols-2 max-w-5xl'
          }`}
        >
          {holdsPower.map((member) => (
            <ProfileCard
              key={member.id}
              member={member}
              onSelect={(m) => setSelectedMemberId(m.id)}
              featured={false}
            />
          ))}
        </div>
      </section>

      {/* =========================================================================
          TIER 3: MANAGEMENT SHOWCASE
          ========================================================================= */}
      <section className="mb-24 sm:mb-32">
        <SectionHeader
          align="left"
          eyebrow="Tier 03 · Operational Leadership"
          icon={<Shield className="w-3.5 h-3.5 text-[#2f5d4b]" />}
          title="Management Team"
          subtitle="Active coordinators overseeing daily community rhythms, listening salons, and room warmth."
        />

        <div
          className={`grid grid-cols-1 gap-6 ${
            management.length === 1
              ? 'max-w-md'
              : management.length === 2
              ? 'sm:grid-cols-2 max-w-3xl'
              : management.length === 3
              ? 'sm:grid-cols-2 lg:grid-cols-3'
              : 'sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {management.map((member) => (
            <ProfileCard
              key={member.id}
              member={member}
              onSelect={(m) => setSelectedMemberId(m.id)}
              featured={false}
            />
          ))}
        </div>
      </section>

      {/* =========================================================================
          TIER 4: LEAD DEVELOPERS SHOWCASE
          ========================================================================= */}
      <section className="mb-24 sm:mb-32">
        <SectionHeader
          align="left"
          eyebrow="Tier 04 · Engineering & Architecture"
          icon={<Code2 className="w-3.5 h-3.5 text-[#9c3f57]" />}
          title="Lead Developers"
          subtitle="Builders crafting the web sanctuary, Discord integrations, and real-time infrastructure."
        />

        <div
          className={`grid grid-cols-1 gap-6 ${
            leadDevelopers.length === 3
              ? 'sm:grid-cols-2 lg:grid-cols-3'
              : 'sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {leadDevelopers.map((member) => (
            <ProfileCard
              key={member.id}
              member={member}
              onSelect={(m) => setSelectedMemberId(m.id)}
              featured={false}
            />
          ))}
        </div>
      </section>

      {/* =========================================================================
          DISCORD COMMUNITY BANNER CTA
          ========================================================================= */}
      <section className="relative rounded-[36px] overflow-hidden bg-gradient-to-br from-[#3b252e] via-[#2e1e27] to-[#261a22] p-8 sm:p-14 border border-[#e3c3c9]/30 shadow-[0_24px_60px_-20px_rgba(68,40,50,0.28)] text-center">
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#e6c486]/16 rounded-full blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-[#f3d7a4]/30 text-xs font-semibold uppercase tracking-wider text-[#f3d7a4] mb-4">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Direct Community Access</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white font-normal mb-4">
            Our doors and DMs are always open.
          </h2>

          <p className="font-editorial text-base sm:text-lg text-[#edd9df] leading-relaxed mb-8">
            Whether you want to curate a listening room, apply for caretaker intake, or just say hello, our leadership team hangs out daily in our Discord voice salons and #general chat.
          </p>

          <a
            href={SITE_CONFIG.discordInviteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#9c3f57] via-[#b8566d] to-[#9c3f57] shadow-lg hover:shadow-[#b8566d]/30 transition-all hover:scale-105 active:scale-95"
            data-cursor-text="JOIN"
          >
            <span>Say Hello on Discord</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* Expanded Rich Discord Profile Modal */}
      <ExpandedProfileModal
        member={selectedMember}
        onClose={() => setSelectedMemberId(null)}
      />
    </div>
  );
};
