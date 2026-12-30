import React, { useState, useRef, useCallback, useEffect, memo } from 'react';
import {
  Crown,
  Shield,
  Copy,
  Check,
  ExternalLink,
  Maximize2,
} from 'lucide-react';
import { type ManagementMember } from '../../data/managementData';
import { DiscordAvatar } from '../discord/DiscordAvatar';
import { DiscordActivityCard } from '../discord/DiscordActivityCard';

interface ProfileCardProps {
  member: ManagementMember;
  onSelect: (member: ManagementMember) => void;
  featured?: boolean;
}

export const ProfileCard: React.FC<ProfileCardProps> = memo(({
  member,
  onSelect,
  featured = false,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [failedBannerUrl, setFailedBannerUrl] = useState<string | null>(null);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerError = failedBannerUrl === member.bannerUrl;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = (((y - centerY) / centerY) * -6).toFixed(2);
    const rotateY = (((x - centerX) / centerX) * 6).toFixed(2);

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    if (glowRef.current) {
      glowRef.current.style.background = `radial-gradient(400px circle at ${x}px ${y}px, rgba(244, 114, 182, 0.14), transparent 70%)`;
    }
  }, []);

  const handleMouseEnter = useCallback(() => {
    if (cardRef.current) {
      cardRef.current.style.transition = 'transform 0.1s ease-out, border-color 0.3s ease, box-shadow 0.3s ease';
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = '1';
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (cardRef.current) {
      cardRef.current.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease, box-shadow 0.3s ease';
      cardRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = '0';
    }
  }, []);

  const copyId = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(member.id).then(() => {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(member)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(member);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View full profile for ${member.displayName}`}
      className={`group relative rounded-[28px] overflow-hidden bg-white/88 border border-[#ead4d7] backdrop-blur-md shadow-[0_12px_32px_-14px_rgba(92,54,66,0.14)] hover:border-[#d696a4] hover:shadow-[0_20px_44px_-14px_rgba(92,54,66,0.2)] flex flex-col cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-[#b8566d] ${
        featured ? 'ring-1 ring-[#e3c3c9]' : ''
      }`}
    >
      {/* Pointer Spotlight Illumination */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300"
        aria-hidden="true"
      />

      {/* Profile Banner with Stable Aspect Ratio */}
      <div
        className={`relative w-full overflow-hidden shrink-0 ${
          member.tier === 'owner' ? 'h-32 sm:h-36' : 'h-24 sm:h-28'
        }`}
        style={{
          background: member.bannerColor || 'linear-gradient(135deg, #f3e0e3 0%, #e7d9db 100%)',
        }}
      >
        {member.bannerUrl && !bannerError && (
          <img
            src={member.bannerUrl}
            alt={`${member.displayName} banner`}
            onError={() => setFailedBannerUrl(member.bannerUrl || '')}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
        )}

        {/* Top Badges: Role and Expanded View Hint */}
        <div className="absolute top-3 inset-x-3.5 flex items-center justify-between z-10">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider text-white shadow-md border"
            style={{
              backgroundColor: 'rgba(20, 8, 22, 0.88)',
              borderColor: `${member.accentColor}66`,
            }}
          >
            {member.tier === 'owner' ? (
              <Crown className="w-3 h-3 text-[#f3d7a4]" />
            ) : member.tier === 'holds_power' ? (
              <Shield className="w-3 h-3 text-[#f5b8c7]" />
            ) : (
              <Shield className="w-3 h-3 text-[#f3d7a4]" />
            )}
            <span>{member.roleTitle}</span>
          </span>

          <span className="w-7 h-7 rounded-full bg-black/60 text-white/70 group-hover:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity border border-white/15">
            <Maximize2 className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>

      {/* Card Body with Overlapping Reusable DiscordAvatar */}
      <div className="relative z-10 p-5 sm:p-6 flex-1 flex flex-col justify-between pt-0">
        <div>
          {/* Avatar and Presence Header */}
          <div className="flex items-end justify-between -mt-10 sm:-mt-11 mb-3.5">
            <DiscordAvatar
              avatarUrl={member.avatarUrl}
              displayName={member.displayName}
              presence={member.livePresence}
              avatarDecorationUrl={member.avatarDecorationUrl}
              profileFrameUrl={member.profileFrameUrl}
              size={member.tier === 'owner' ? 'lg' : 'md'}
              accentColor={member.accentColor}
              notchColor="#ffffff"
            />

            {/* Quick Copy Discord User ID Button */}
            <button
              onClick={copyId}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#fae9ed] hover:bg-[#f4dce1] text-[#6e515c] border border-[#e6c5cc] transition-colors shadow-2xs"
              title="Copy Discord ID"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-[#2f5d4b]" />
                  <span className="text-[#2f5d4b]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-[#9c3f57]" />
                  <span>ID</span>
                </>
              )}
            </button>
          </div>

          {/* User Names & Identifiers */}
          <div className="mb-3">
            <h3 className="font-display text-xl sm:text-2xl text-[#2d1b22] group-hover:text-[#9c3f57] transition-colors font-normal leading-snug">
              {member.displayName}
            </h3>
            <div className="flex items-center gap-1.5 text-xs text-[#6e515c] mt-0.5">
              <span className="font-mono text-[#9c3f57]">@{member.username}</span>
              {member.nickname && member.nickname !== member.displayName && (
                <span className="text-[11px] text-[#846672]">({member.nickname})</span>
              )}
            </div>
          </div>

          {/* Real Live Presence & Activity State (Rendered ONLY when active) */}
          {member.primaryActivity && (
            <div className="mb-3">
              <DiscordActivityCard
                activity={member.primaryActivity}
                compact={true}
              />
            </div>
          )}

          {/* Owner Provided Status Note or Bio snippet */}
          {member.suppliedStatusText && (
            <div className="mb-3 p-2.5 rounded-xl bg-[#fcf6f4] border border-[#ead4d7] text-xs text-[#4a313a] font-editorial leading-relaxed italic line-clamp-2">
              "{member.suppliedStatusText}"
            </div>
          )}

          {member.suppliedBio && !member.suppliedStatusText && (
            <div className="mb-3 text-xs text-[#5c434d] font-editorial leading-relaxed line-clamp-2">
              {Array.isArray(member.suppliedBio)
                ? member.suppliedBio.join(' · ')
                : member.suppliedBio}
            </div>
          )}
        </div>

        {/* External Links Strip / Footer Action */}
        <div className="pt-3 border-t border-[#eee0e2] flex items-center justify-between">
          <div className="flex items-center gap-2">
            {member.externalLinks && member.externalLinks.length > 0 ? (
              member.externalLinks.slice(0, 2).map((link, i) => (
                <a
                  key={i}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-[11px] text-[#9c3f57] hover:text-[#2d1b22] transition-colors"
                >
                  <span className="truncate max-w-[120px]">{link.label}</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              ))
            ) : (
              <span className="text-[11px] text-[#846672] uppercase tracking-wider font-semibold">
                {member.badge}
              </span>
            )}
          </div>

          <span className="text-[11px] text-[#9c3f57] font-semibold uppercase tracking-wider group-hover:translate-x-0.5 transition-transform">
            Profile →
          </span>
        </div>
      </div>
    </div>
  );
});

ProfileCard.displayName = 'ProfileCard';
