import React, { useEffect, useState } from 'react';
import {
  X,
  Copy,
  Check,
  ExternalLink,
  Shield,
  Crown,
  Sparkles,
  ArrowUpRight,
  Disc,
} from 'lucide-react';
import { type ManagementMember } from '../../data/managementData';
import { DiscordAvatar } from '../discord/DiscordAvatar';
import { DiscordActivityCard } from '../discord/DiscordActivityCard';
import { SITE_CONFIG } from '../../data/siteData';

interface ExpandedProfileModalProps {
  member: ManagementMember | null;
  onClose: () => void;
}

export const ExpandedProfileModal: React.FC<ExpandedProfileModalProps> = ({ member, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [failedBannerUrl, setFailedBannerUrl] = useState<string | null>(null);

  const bannerError = failedBannerUrl === member?.bannerUrl;

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Lock body scroll while modal is active
  useEffect(() => {
    if (member) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [member]);

  if (!member) return null;

  const copyUserId = () => {
    navigator.clipboard.writeText(member.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getPresenceDetails = (presence: ManagementMember['livePresence']) => {
    switch (presence) {
      case 'online':
        return {
          label: 'Online',
          bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
          dot: 'bg-emerald-400',
        };
      case 'idle':
        return {
          label: 'Idle / Away',
          bg: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
          dot: 'bg-amber-400',
        };
      case 'dnd':
        return {
          label: 'Do Not Disturb',
          bg: 'bg-rose-500/15 border-rose-500/30 text-rose-300',
          dot: 'bg-rose-400',
        };
      case 'offline':
      default:
        return {
          label: 'Offline',
          bg: 'bg-zinc-500/15 border-zinc-500/30 text-zinc-400',
          dot: 'bg-zinc-400',
        };
    }
  };

  const presenceInfo = getPresenceDetails(member.livePresence);

  // Determine Banner background
  const hasBannerImage = Boolean(member.bannerUrl && !bannerError);
  const fallbackBg = member.bannerColor || member.accentColor || '#1f0923';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-name"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[540px] rounded-[32px] bg-[#120515] border border-[#f472b6]/30 shadow-[0_25px_70px_rgba(0,0,0,0.95)] overflow-hidden text-left max-h-[92vh] flex flex-col transition-all duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* =========================================================================
            LAYER 1: REAL DISCORD BANNER
            ========================================================================= */}
        <div
          className="relative h-44 sm:h-52 w-full overflow-hidden shrink-0 select-none"
          style={{
            backgroundColor: fallbackBg,
          }}
        >
          {hasBannerImage ? (
            <img
              src={member.bannerUrl!}
              alt={`${member.displayName} Discord Banner`}
              onError={() => setFailedBannerUrl(member.bannerUrl || '')}
              className="w-full h-full object-cover"
              loading="eager"
            />
          ) : (
            // Tailored aesthetic gradient fallback when user has no custom Discord banner
            <div
              className="w-full h-full relative"
              style={{
                background: `radial-gradient(ellipse 120% 80% at 50% 20%, ${member.accentColor}33 0%, ${fallbackBg} 60%, #0d030f 100%)`,
              }}
            >
              {/* Subtle mesh pattern */}
              <div
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)',
                  backgroundSize: '16px 16px',
                }}
              />
            </div>
          )}

          {/* Vignette gradients for seamless integration into dark modal body */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#120515] via-[#120515]/30 to-black/30 pointer-events-none" />

          {/* Dedicated Profile Effect Layer (When officially available) */}
          {member.profileEffectUrl && (
            <div
              className="absolute inset-0 pointer-events-none z-15 bg-cover bg-center"
              style={{ backgroundImage: `url(${member.profileEffectUrl})` }}
            />
          )}

          {/* Close Action Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 text-white/80 hover:text-white flex items-center justify-center border border-white/20 transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-[#f472b6]"
            aria-label="Close profile modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Top Left: Server Role Pill Overlay */}
          <div className="absolute top-4 left-4 z-20">
            <span
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider text-white shadow-lg backdrop-blur-md border"
              style={{
                backgroundColor: 'rgba(18, 5, 21, 0.85)',
                borderColor: `${member.accentColor}77`,
              }}
            >
              {member.tier === 'owner' ? (
                <Crown className="w-3.5 h-3.5 text-amber-300" />
              ) : member.tier === 'holds_power' ? (
                <Sparkles className="w-3.5 h-3.5 text-rose-300" />
              ) : (
                <Shield className="w-3.5 h-3.5 text-sky-300" />
              )}
              <span>{member.roleTitle}</span>
            </span>
          </div>
        </div>

        {/* =========================================================================
            SCROLLABLE MODAL BODY (Profile details & Discord Activity)
            ========================================================================= */}
        <div className="relative px-6 sm:px-8 pb-8 pt-0 overflow-y-auto overflow-x-hidden flex-1 space-y-6">
          {/* Avatar and Action Strip: Overlaps the banner line by 50% */}
          <div className="flex items-end justify-between -mt-16 sm:-mt-20">
            <DiscordAvatar
              avatarUrl={member.avatarUrl}
              displayName={member.displayName}
              presence={member.livePresence}
              avatarDecorationUrl={member.avatarDecorationUrl}
              profileFrameUrl={member.profileFrameUrl}
              size="xl"
              accentColor={member.accentColor}
              notchColor="#120515"
              className="shadow-2xl"
            />

            {/* Quick Actions (Copy ID & Connect) */}
            <div className="flex items-center gap-2 pb-2">
              <button
                onClick={copyUserId}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#1e0821] hover:bg-[#2e0c32] text-[#fcecee] border border-[#f472b6]/30 transition-all shadow-xs"
                title="Copy Discord User ID"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#f472b6]" />
                    <span>Copy ID</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Identity Header: Name, Username, Clan Tag & Presence Pill */}
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2
                id="profile-modal-name"
                className="font-display text-2xl sm:text-3xl font-normal text-white tracking-tight"
              >
                {member.displayName}
              </h2>
              {member.clanTag && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-white/10 text-white/90 border border-white/15">
                  {member.clanTag}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-[#d8afbf] flex-wrap">
              <span className="font-mono text-[#f472b6] font-medium">@{member.username}</span>
              {member.nickname && member.nickname !== member.displayName && (
                <>
                  <span className="text-white/30">•</span>
                  <span className="font-mono text-white/70">{member.nickname}</span>
                </>
              )}
              <span className="text-white/30">•</span>
              <span className="font-mono text-white/50">{member.id}</span>
            </div>

            {/* Live Presence Status Pill */}
            <div className="inline-flex items-center gap-2 pt-1">
              <span
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${presenceInfo.bg}`}
              >
                <span className={`w-2 h-2 rounded-full ${presenceInfo.dot}`} />
                <span>{presenceInfo.label}</span>
              </span>
            </div>
          </div>

          {/* Custom Status / Supplied Status Bubble */}
          {member.suppliedStatusText && (
            <div className="p-3.5 rounded-2xl bg-[#1b081e] border border-[#f472b6]/25 shadow-inner">
              <div className="text-[10px] uppercase font-bold tracking-widest text-[#f472b6]/80 mb-1">
                Custom Status
              </div>
              <div className="text-sm text-white font-editorial italic leading-relaxed">
                "{member.suppliedStatusText}"
              </div>
            </div>
          )}

          {/* =========================================================================
              MULTIPLE SIMULTANEOUS DISCORD ACTIVITIES
              Rendered cleanly when active, omitted when none (NO "No Activity Share")
              ========================================================================= */}
          {member.liveActivities && member.liveActivities.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider font-semibold text-[#f472b6]">
                <div className="flex items-center gap-1.5">
                  <Disc className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
                  <span>Current Activities ({member.liveActivities.length})</span>
                </div>
              </div>

              {/* Renders each simultaneous activity without overwriting */}
              <div className="space-y-2.5">
                {member.liveActivities.map((act) => (
                  <DiscordActivityCard key={act.id} activity={act} compact={false} />
                ))}
              </div>
            </div>
          )}

          {/* About Me Section */}
          {member.suppliedBio && (
            <div className="space-y-2">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-[#f472b6]">
                About Me
              </div>
              <div className="p-4 rounded-2xl bg-[#19061c] border border-white/10 text-xs sm:text-sm text-[#e0cfd6] font-editorial leading-relaxed">
                {Array.isArray(member.suppliedBio) ? (
                  <ul className="space-y-1.5 list-disc list-inside">
                    {member.suppliedBio.map((item, idx) => (
                      <li key={idx} className="break-words">
                        {item.startsWith('http') ? (
                          <a
                            href={item}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#f472b6] hover:underline"
                          >
                            {item}
                          </a>
                        ) : (
                          item
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="whitespace-pre-wrap">{member.suppliedBio}</p>
                )}
              </div>
            </div>
          )}

          {/* Discord Server Roles List */}
          {member.rolesList && member.rolesList.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-[#f472b6]">
                LovePixels Roles
              </div>
              <div className="flex flex-wrap gap-2">
                {member.rolesList.map((role, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#1e0821] border border-white/10 shadow-xs"
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: role.color }}
                    />
                    <span className="text-white/90">{role.name}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Connected Profiles / External Links */}
          {member.externalLinks && member.externalLinks.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-[#f472b6]">
                Connected Profiles
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {member.externalLinks.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl bg-[#1e0720] hover:bg-[#2a0b2d] border border-[#f472b6]/20 text-xs text-[#fcecee] transition-all group"
                  >
                    <span className="font-medium truncate">{link.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#f472b6] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Modal Footer / Community Connection */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="text-[#a08592]">{member.badge}</span>
            <a
              href={SITE_CONFIG.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#f472b6] hover:text-white font-medium transition-colors"
            >
              <span>Join LovePixels Discord</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
