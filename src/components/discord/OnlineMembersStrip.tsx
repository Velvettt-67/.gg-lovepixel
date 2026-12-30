import React from 'react';
import { Users, Radio, Mic } from 'lucide-react';
import { useDiscordCommunityStats } from '../../hooks/useDiscordCommunityStats';
import { SITE_CONFIG } from '../../data/siteData';

interface OnlineMembersStripProps {
  maxAvatars?: number;
  showStatsCards?: boolean;
  className?: string;
}

export const OnlineMembersStrip: React.FC<OnlineMembersStripProps> = ({
  maxAvatars = 14,
  showStatsCards = true,
  className = '',
}) => {
  const {
    onlineCount,
    onlineFull,
    totalFull,
    voiceFull,
    members,
    lastUpdatedText,
  } = useDiscordCommunityStats();

  // Take the genuine members returned by Discord widget API
  const displayedMembers = members.slice(0, maxAvatars);
  const remainingOnline = Math.max(0, onlineCount - displayedMembers.length);

  return (
    <div className={`w-full max-w-4xl mx-auto ${className}`}>
      {/* Outer Card with Frosted Porcelain Treatment */}
      <div className="relative rounded-3xl p-5 sm:p-7 liquid-glass overflow-hidden">
        {/* Ambient Top Glow */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-r from-[#e8a8b8]/25 via-[#f3d7a4]/25 to-[#e8a8b8]/25 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        {/* Section Header: Live Community Pulse */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-[#ead4d7]">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3f7c62] opacity-70" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#2f5d4b]" />
            </span>
            <span className="text-xs uppercase font-semibold tracking-widest text-[#2d1b22]">
              Live Discord Sanctuary Pulse
            </span>
            <span className="text-[10px] text-[#9c3f57] font-semibold px-2 py-0.5 rounded-full bg-[#fae9ed] border border-[#e3c3c9]">
              {lastUpdatedText}
            </span>
          </div>

          <div className="text-[11px] text-[#6e515c] flex items-center gap-1.5">
            <span>Verified Discord Guild: {SITE_CONFIG.discordGuildId}</span>
          </div>
        </div>

        {/* Member Avatar Stack & Strip */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
          <div className="flex flex-wrap items-center gap-3">
            {/* Horizontal Overlapping Avatar Stack */}
            <div className="flex items-center -space-x-2.5 sm:-space-x-3 hover:space-x-1 transition-all duration-300 py-1 pl-1">
              {displayedMembers.map((member, idx) => {
                const statusColor =
                  member.status === 'online'
                    ? 'bg-[#2f5d4b]'
                    : member.status === 'idle'
                    ? 'bg-[#c49a5c]'
                    : 'bg-[#b8566d]';

                const statusLabel =
                  member.status === 'online'
                    ? 'Online'
                    : member.status === 'idle'
                    ? 'Away'
                    : 'Do Not Disturb';

                return (
                  <div
                    key={`${member.id}-${idx}`}
                    className="relative group focus-within:z-30"
                  >
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden ring-2 ring-white group-hover:ring-[#b8566d] transition-all duration-200 transform group-hover:scale-115 shadow-sm bg-[#f5e3e6]">
                      <img
                        src={member.avatar_url}
                        alt={member.username}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.onerror = null;
                          target.src = `https://cdn.discordapp.com/embed/avatars/${idx % 5}.png`;
                        }}
                      />
                    </div>

                    {/* Subtle status pip */}
                    <span
                      className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${statusColor}`}
                      title={statusLabel}
                    />

                    {/* Accessible hover tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center pointer-events-none z-50 whitespace-nowrap">
                      <div className="px-2.5 py-1 rounded-lg bg-[#2d1b22] text-[11px] text-[#fdf6f4] font-medium shadow-xl border border-white/15">
                        <span className="font-semibold text-white">{member.username}</span>
                        <span className="text-[#e3c8cf] ml-1.5 text-[10px]">· {statusLabel}</span>
                        {member.channel_id && (
                          <div className="text-[9px] text-[#f3d7a4] flex items-center gap-1 mt-0.5">
                            <Radio className="w-2.5 h-2.5" />
                            <span>In Voice Salon</span>
                          </div>
                        )}
                      </div>
                      <div className="w-2 h-2 bg-[#2d1b22] rotate-45 -mt-1 border-r border-b border-white/15" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Truthful +N Online Indicator */}
            {remainingOnline > 0 && (
              <a
                href={SITE_CONFIG.discordInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#eaf2ee] hover:bg-[#dcebe4] border border-[#c3d9ce] text-xs text-[#2f5d4b] font-semibold transition-all hover:scale-105"
                title={`Join ${onlineFull} online members in LovePixels`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#2f5d4b]" />
                <span>+{remainingOnline.toLocaleString()} online</span>
              </a>
            )}
          </div>

          {/* Quick Discord Enter Action */}
          <div className="shrink-0">
            <a
              href={SITE_CONFIG.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-[#9c3f57] via-[#b8566d] to-[#9c3f57] hover:scale-105 active:scale-95 transition-all shadow-sm shadow-[#b8566d]/20"
            >
              <span>Say Hello in Discord</span>
              <span className="text-white/85">→</span>
            </a>
          </div>
        </div>

        {/* 3 Real Metrics */}
        {showStatsCards && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#ead4d7]">
            {/* Metric 1: Online Now */}
            <div className="p-3.5 rounded-2xl bg-[#f5faf7] border border-[#d6e5dd] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#e3f0e9] border border-[#c3d9ce] flex items-center justify-center text-[#2f5d4b] shrink-0">
                <Radio className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-lg font-bold text-[#2d1b22] font-editorial tracking-tight flex items-center gap-1.5">
                  <span>{onlineFull}</span>
                  <span className="text-[10px] uppercase font-semibold text-[#2f5d4b] tracking-wider bg-[#e3f0e9] px-1.5 py-0.5 rounded">
                    Live
                  </span>
                </div>
                <div className="text-[11px] text-[#5c434d] font-medium truncate">
                  Online Right Now
                </div>
              </div>
            </div>

            {/* Metric 2: Live Voice Channel Participants */}
            <div className="p-3.5 rounded-2xl bg-[#fdf4f5] border border-[#edd5da] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#fae5e9] border border-[#e3c3c9] flex items-center justify-center text-[#9c3f57] shrink-0">
                <Mic className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-lg font-bold text-[#2d1b22] font-editorial tracking-tight flex items-center gap-1.5">
                  <span>{voiceFull}</span>
                  <span className="text-[10px] uppercase font-semibold text-[#9c3f57] tracking-wider bg-[#fae5e9] px-1.5 py-0.5 rounded">
                    VC
                  </span>
                </div>
                <div className="text-[11px] text-[#5c434d] font-medium truncate">
                  In Voice Right Now
                </div>
              </div>
            </div>

            {/* Metric 3: Total Sanctuary Members */}
            <div className="p-3.5 rounded-2xl bg-[#fbf7f0] border border-[#ebdfc9] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#f5ebd8] border border-[#e0cda9] flex items-center justify-center text-[#8d6b38] shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-lg font-bold text-[#2d1b22] font-editorial tracking-tight flex items-center gap-1.5">
                  <span>{totalFull}</span>
                  <span className="text-[10px] uppercase font-semibold text-[#8d6b38] tracking-wider bg-[#f5ebd8] px-1.5 py-0.5 rounded">
                    Total
                  </span>
                </div>
                <div className="text-[11px] text-[#5c434d] font-medium truncate">
                  Total Members
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
