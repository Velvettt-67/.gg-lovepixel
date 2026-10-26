import React, { useEffect, useState } from 'react';
import {
  X,
  Copy,
  Check,
  ExternalLink,
  Shield,
  Crown,
  Sparkles,
  MessageSquare,
  MoreHorizontal,
  Gamepad2,
  Disc,
  Flame,
  ChevronDown,
} from 'lucide-react';
import { type ManagementMember } from '../../data/managementData';
import { DiscordAvatar } from '../discord/DiscordAvatar';
import { SITE_CONFIG } from '../../data/siteData';

interface ExpandedProfileModalProps {
  member: ManagementMember | null;
  onClose: () => void;
}

export const ExpandedProfileModal: React.FC<ExpandedProfileModalProps> = ({ member, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [failedBannerUrl, setFailedBannerUrl] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'board' | 'activity' | 'wishlist'>('activity');
  const [elapsedSeconds, setElapsedSeconds] = useState(5239); // 1:27:19 base

  const bannerError = failedBannerUrl === member?.bannerUrl;

  // Live timer tick for game & Spotify activity
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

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

  const isLight = member.themeMode === 'light';

  const copyUserId = () => {
    navigator.clipboard.writeText(member.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Format seconds to H:MM:SS or MM:SS
  const formatDuration = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Find Spotify and Game activities
  const spotifyActivity = member.liveActivities?.find((a) => a.isSpotify);
  const gameActivity = member.liveActivities?.find((a) => !a.isSpotify && (a.type === 'PLAYING' || a.name.toLowerCase().includes('code')));

  const hasBannerImage = Boolean(member.bannerUrl && !bannerError);
  // User explicitly requested: If Arch/Nitro member has no banner, show crisp white in light mode!
  const defaultBannerBg = isLight ? '#ffffff' : (member.bannerColor || member.accentColor || '#18071e');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-name"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-[820px] rounded-[28px] overflow-hidden text-left max-h-[94vh] flex flex-col shadow-2xl transition-all duration-200 border ${
          isLight
            ? 'bg-[#f2f3f5] text-[#111214] border-[#e3e5e8]'
            : 'bg-[#18191c] text-[#f2f3f5] border-[#2b2d31]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* =========================================================================
            HEADER LAYER: BANNER + FLOATING CONTROLS
            ========================================================================= */}
        <div
          className="relative h-44 sm:h-52 w-full overflow-hidden shrink-0 select-none border-b"
          style={{
            backgroundColor: defaultBannerBg,
            borderColor: isLight ? '#e3e5e8' : '#2b2d31',
          }}
        >
          {hasBannerImage ? (
            <img
              src={member.bannerUrl!}
              alt={`${member.displayName} Banner`}
              onError={() => setFailedBannerUrl(member.bannerUrl || '')}
              className="w-full h-full object-cover"
              loading="eager"
            />
          ) : isLight ? (
            // Crisp, pure clean white background for Arch and light mode users without banner
            <div className="w-full h-full bg-white relative">
              <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                  backgroundImage: 'radial-gradient(circle at 1px 1px, #000 1px, transparent 0)',
                  backgroundSize: '16px 16px',
                }}
              />
            </div>
          ) : (
            // Deep subtle gradient for dark users
            <div
              className="w-full h-full relative"
              style={{
                background: `radial-gradient(ellipse 120% 80% at 50% 20%, ${member.accentColor}33 0%, ${defaultBannerBg} 70%, #0d030f 100%)`,
              }}
            />
          )}

          {/* Close Action Button */}
          <button
            onClick={onClose}
            className={`absolute top-4 right-4 z-30 w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-md focus:outline-none ${
              isLight
                ? 'bg-white/90 hover:bg-white text-[#313338] border border-black/10'
                : 'bg-black/60 hover:bg-black/90 text-white border border-white/20'
            }`}
            aria-label="Close profile modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Top Left: Server Role Pill Badge */}
          <div className="absolute top-4 left-4 z-20">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider shadow-md backdrop-blur-md border ${
                isLight
                  ? 'bg-white/95 text-[#313338] border-black/10'
                  : 'bg-black/80 text-white border-white/15'
              }`}
            >
              {member.tier === 'owner' ? (
                <Crown className="w-3.5 h-3.5 text-amber-500" />
              ) : member.tier === 'holds_power' ? (
                <Sparkles className="w-3.5 h-3.5 text-rose-500" />
              ) : (
                <Shield className="w-3.5 h-3.5 text-sky-500" />
              )}
              <span>{member.roleTitle}</span>
            </span>
          </div>
        </div>

        {/* =========================================================================
            DISCORD DESKTOP PROFILE BODY (Two Columns on Desktop)
            ========================================================================= */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col md:flex-row">
          {/* -----------------------------------------------------------------------
              LEFT COLUMN: USER PROFILE CARD (Bio, Connections, Badges)
              ----------------------------------------------------------------------- */}
          <div
            className={`w-full md:w-[360px] p-5 sm:p-6 shrink-0 md:border-r space-y-5 ${
              isLight
                ? 'bg-white border-[#e3e5e8]'
                : 'bg-[#1e1f22] border-[#2b2d31]'
            }`}
          >
            {/* Avatar & Floating Speech Bubble Status */}
            <div className="relative flex items-center gap-3 -mt-16 sm:-mt-20">
              <DiscordAvatar
                avatarUrl={member.avatarUrl}
                displayName={member.displayName}
                presence={member.livePresence}
                avatarDecorationUrl={member.avatarDecorationUrl}
                profileFrameUrl={member.profileFrameUrl}
                size="xl"
                accentColor={isLight ? '#e3e5e8' : member.accentColor}
                notchColor={isLight ? '#ffffff' : '#1e1f22'}
                className="shadow-xl"
              />

              {/* Discord Floating Speech Bubble (Custom Status) */}
              {member.suppliedStatusText && (
                <div
                  className={`relative px-3.5 py-2 rounded-2xl max-w-[210px] shadow-md border text-xs leading-snug flex items-center gap-1.5 animate-fade-in ${
                    isLight
                      ? 'bg-white text-[#313338] border-[#e3e5e8]'
                      : 'bg-[#2b2d31] text-[#f2f3f5] border-[#383a40]'
                  }`}
                  style={{ wordBreak: 'break-word' }}
                >
                  {/* Speech bubble tail pointing towards avatar */}
                  <span
                    className={`absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rotate-45 border-l border-b ${
                      isLight
                        ? 'bg-white border-[#e3e5e8]'
                        : 'bg-[#2b2d31] border-[#383a40]'
                    }`}
                  />
                  {member.statusEmoji && (
                    <span className="text-sm shrink-0">{member.statusEmoji}</span>
                  )}
                  <span className="font-medium relative z-10">{member.suppliedStatusText}</span>
                </div>
              )}
            </div>

            {/* Display Name, Username, Badges */}
            <div className="space-y-1 pt-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="profile-modal-name"
                  className={`font-display text-xl sm:text-2xl font-bold tracking-tight ${
                    isLight ? 'text-[#111214]' : 'text-white'
                  }`}
                >
                  {member.displayName}
                </h2>
              </div>

              {/* Username + Potato/Emoji + Clan Badge */}
              <div className="flex items-center gap-2 text-xs flex-wrap">
                <span className={`font-mono ${isLight ? 'text-[#4e5058]' : 'text-[#b5bac1]'}`}>
                  {member.username}
                </span>
                <span className="text-xs">🥔</span>
                {member.clanTag && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                      isLight
                        ? 'bg-[#ebedef] text-[#313338] border-[#dbdee1]'
                        : 'bg-[#2b2d31] text-white border-[#383a40]'
                    }`}
                  >
                    <span>{member.clanTagEmoji || '💜'}</span>
                    <span>{member.clanTag}</span>
                    <ChevronDown className="w-3 h-3 opacity-60" />
                  </span>
                )}
              </div>

              {/* Discord Authentic Badges Row */}
              <div className="flex items-center gap-1.5 pt-2 flex-wrap">
                {member.badges?.map((b) => (
                  <span
                    key={b.id}
                    className={`inline-flex items-center justify-center h-6 px-1.5 rounded-md text-[11px] font-semibold border shadow-2xs ${
                      isLight
                        ? 'bg-[#f2f3f5] text-[#313338] border-[#e3e5e8]'
                        : 'bg-[#2b2d31] text-[#f2f3f5] border-[#383a40]'
                    }`}
                    title={b.name}
                  >
                    {b.iconType === 'dev' && <span className="text-sm">💻</span>}
                    {b.iconType === 'blender' && <span className="text-sm">🎨</span>}
                    {b.iconType === 'hypesquad' && <span className="text-sm">🔺</span>}
                    {b.iconType === 'booster' && <Flame className="w-3.5 h-3.5 text-pink-500 fill-pink-500" />}
                    {b.iconType === 'nitro' && <Sparkles className="w-3.5 h-3.5 text-indigo-500" />}
                    {b.iconType === 'count' && <span className="text-[10px] font-bold px-0.5">{b.label}</span>}
                  </span>
                ))}
              </div>
            </div>

            {/* Quick Actions (Message, Mutual Servers, Copy ID) */}
            <div className="flex items-center gap-2 pt-1">
              <a
                href={SITE_CONFIG.discordInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all ${
                  isLight
                    ? 'bg-[#e3e5e8] hover:bg-[#dbdee1] text-[#2e3338] border-[#d7d9dc]'
                    : 'bg-[#2b2d31] hover:bg-[#35373c] text-white border-[#383a40]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Message</span>
              </a>

              <button
                onClick={copyUserId}
                className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all ${
                  isLight
                    ? 'bg-[#e3e5e8] hover:bg-[#dbdee1] text-[#2e3338] border-[#d7d9dc]'
                    : 'bg-[#2b2d31] hover:bg-[#35373c] text-white border-[#383a40]'
                }`}
                title="Copy Discord User ID"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 opacity-70" />
                    <span>Copy ID</span>
                  </>
                )}
              </button>

              <button
                className={`p-1.5 rounded-lg border transition-all ${
                  isLight
                    ? 'bg-[#e3e5e8] hover:bg-[#dbdee1] text-[#2e3338] border-[#d7d9dc]'
                    : 'bg-[#2b2d31] hover:bg-[#35373c] text-white border-[#383a40]'
                }`}
                title="More Options"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            <div className={`h-[1px] w-full ${isLight ? 'bg-[#e3e5e8]' : 'bg-[#2b2d31]'}`} />

            {/* Bio Section */}
            {member.suppliedBio && (
              <div className="space-y-1.5">
                <div
                  className={`text-[11px] uppercase font-bold tracking-wider ${
                    isLight ? 'text-[#4e5058]' : 'text-[#b5bac1]'
                  }`}
                >
                  Bio
                </div>
                <div
                  className={`text-xs leading-relaxed font-sans whitespace-pre-wrap ${
                    isLight ? 'text-[#313338]' : 'text-[#dbdee1]'
                  }`}
                >
                  {typeof member.suppliedBio === 'string' ? (
                    member.suppliedBio.split('\n').map((line, i) => (
                      <div key={i}>
                        {line.startsWith('http') ? (
                          <a
                            href={line}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sky-600 hover:underline break-all font-medium"
                          >
                            {line}
                          </a>
                        ) : (
                          line
                        )}
                      </div>
                    ))
                  ) : (
                    member.suppliedBio.map((item, i) => (
                      <div key={i}>
                        {item.startsWith('http') ? (
                          <a
                            href={item}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sky-600 hover:underline break-all font-medium"
                          >
                            {item}
                          </a>
                        ) : (
                          item
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Member Since Section */}
            {member.memberSince && (
              <div className="space-y-1">
                <div
                  className={`text-[11px] uppercase font-bold tracking-wider ${
                    isLight ? 'text-[#4e5058]' : 'text-[#b5bac1]'
                  }`}
                >
                  Member Since
                </div>
                <div className={`text-xs ${isLight ? 'text-[#313338]' : 'text-[#dbdee1]'}`}>
                  {member.memberSince}
                </div>
              </div>
            )}

            {/* Connected Accounts Section */}
            {member.connections && member.connections.length > 0 && (
              <div className="space-y-2">
                <div
                  className={`text-[11px] uppercase font-bold tracking-wider ${
                    isLight ? 'text-[#4e5058]' : 'text-[#b5bac1]'
                  }`}
                >
                  Connections
                </div>
                <div className="space-y-1.5">
                  {member.connections.map((conn, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center justify-between p-2 rounded-lg text-xs font-medium border ${
                        isLight
                          ? 'bg-[#f8f9fa] border-[#e3e5e8] text-[#313338]'
                          : 'bg-[#2b2d31] border-[#383a40] text-[#f2f3f5]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {conn.type === 'epic' && <span className="text-sm">🎮</span>}
                        {conn.type === 'github' && <span className="text-sm">🐙</span>}
                        {conn.type === 'roblox' && <span className="text-sm">🟥</span>}
                        {conn.type === 'spotify' && <span className="text-sm">🟢</span>}
                        <span className="font-semibold">{conn.name}</span>
                      </div>
                      {conn.url && (
                        <a
                          href={conn.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sky-500 hover:text-sky-600"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Roles Section */}
            {member.rolesList && member.rolesList.length > 0 && (
              <div className="space-y-2">
                <div
                  className={`text-[11px] uppercase font-bold tracking-wider ${
                    isLight ? 'text-[#4e5058]' : 'text-[#b5bac1]'
                  }`}
                >
                  LovePixels Roles
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {member.rolesList.map((role, idx) => (
                    <span
                      key={idx}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                        isLight
                          ? 'bg-[#f2f3f5] text-[#313338] border-[#e3e5e8]'
                          : 'bg-[#2b2d31] text-[#f2f3f5] border-[#383a40]'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: role.color }}
                      />
                      <span>{role.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* -----------------------------------------------------------------------
              RIGHT COLUMN: DISCORD TABS (Board | Activity | Wishlist)
              ----------------------------------------------------------------------- */}
          <div
            className={`flex-1 p-5 sm:p-6 flex flex-col space-y-5 ${
              isLight ? 'bg-[#f2f3f5]' : 'bg-[#18191c]'
            }`}
          >
            {/* Discord Tabs Header: Board | Activity | Wishlist */}
            <div
              className={`flex items-center gap-6 border-b text-sm font-semibold select-none ${
                isLight ? 'border-[#e3e5e8] text-[#4e5058]' : 'border-[#2b2d31] text-[#949ba4]'
              }`}
            >
              <button
                onClick={() => setActiveTab('board')}
                className={`pb-2.5 transition-colors relative ${
                  activeTab === 'board'
                    ? isLight
                      ? 'text-[#111214] font-bold'
                      : 'text-white font-bold'
                    : 'hover:text-[#111214]'
                }`}
              >
                Board
                {activeTab === 'board' && (
                  <span
                    className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full ${
                      isLight ? 'bg-[#111214]' : 'bg-white'
                    }`}
                  />
                )}
              </button>

              <button
                onClick={() => setActiveTab('activity')}
                className={`pb-2.5 transition-colors relative ${
                  activeTab === 'activity'
                    ? isLight
                      ? 'text-[#111214] font-bold'
                      : 'text-white font-bold'
                    : 'hover:text-[#111214]'
                }`}
              >
                Activity
                {activeTab === 'activity' && (
                  <span
                    className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full ${
                      isLight ? 'bg-[#111214]' : 'bg-white'
                    }`}
                  />
                )}
              </button>

              <button
                onClick={() => setActiveTab('wishlist')}
                className={`pb-2.5 transition-colors relative ${
                  activeTab === 'wishlist'
                    ? isLight
                      ? 'text-[#111214] font-bold'
                      : 'text-white font-bold'
                    : 'hover:text-[#111214]'
                }`}
              >
                Wishlist
                {activeTab === 'wishlist' && (
                  <span
                    className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full ${
                      isLight ? 'bg-[#111214]' : 'bg-white'
                    }`}
                  />
                )}
              </button>
            </div>

            {/* TAB CONTENT: Current activity */}
            {activeTab === 'activity' && (
              <div className="space-y-4 flex-1">
                <div
                  className={`text-xs font-bold uppercase tracking-wider ${
                    isLight ? 'text-[#4e5058]' : 'text-[#b5bac1]'
                  }`}
                >
                  Current activity
                </div>

                {/* 1. PLAYING / VS CODE ACTIVITY CARD (Exactly like Screenshot #3) */}
                {gameActivity && (
                  <div
                    className={`p-4 rounded-2xl border shadow-sm transition-all space-y-3 ${
                      isLight
                        ? 'bg-white border-[#e3e5e8]'
                        : 'bg-[#2b2d31] border-[#383a40]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className={isLight ? 'text-[#4e5058]' : 'text-[#b5bac1]'}>
                        Playing
                      </span>
                      <button className="opacity-60 hover:opacity-100">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3.5">
                      {/* Keyboard icon tile with mini pinned VS Code logo on bottom right */}
                      <div className="relative w-16 h-16 rounded-xl bg-[#1e293b] flex items-center justify-center shrink-0 border border-white/10 shadow-xs">
                        <svg
                          className="w-9 h-9 text-cyan-400"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="2" y="4" width="20" height="16" rx="2" />
                          <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M7 16h10" />
                        </svg>

                        {/* Pinned VS Code badge */}
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#1e1f22] p-0.5 border border-white/20 shadow-xs">
                          <img
                            src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg"
                            alt="VS Code"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      </div>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div
                          className={`font-bold text-sm sm:text-base leading-tight truncate ${
                            isLight ? 'text-[#111214]' : 'text-white'
                          }`}
                        >
                          {gameActivity.name}
                        </div>
                        <div
                          className={`text-xs truncate ${
                            isLight ? 'text-[#4e5058]' : 'text-[#dbdee1]'
                          }`}
                        >
                          {gameActivity.state || 'Idling'}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold pt-0.5">
                          <Gamepad2 className="w-3.5 h-3.5" />
                          <span>{formatDuration(elapsedSeconds)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. LISTENING TO SPOTIFY CARD (Exactly like Screenshot #3) */}
                {spotifyActivity && (
                  <div
                    className={`p-4 rounded-2xl border shadow-sm transition-all space-y-3 ${
                      isLight
                        ? 'bg-white border-[#e3e5e8]'
                        : 'bg-[#2b2d31] border-[#383a40]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex items-center gap-1.5 text-emerald-600">
                        <span>Listening to Spotify</span>
                        <Disc className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
                      </div>
                      <button className="opacity-60 hover:opacity-100">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3.5">
                      {/* Album Art with Spotify icon badge */}
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 shadow-sm border border-black/10">
                        <img
                          src={
                            spotifyActivity.spotifyData?.albumArtUrl ||
                            'https://i.scdn.co/image/ab67616d0000b273295c25c345381fcc8f110c73'
                          }
                          alt="Album Art"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="space-y-0.5">
                          <div
                            className={`font-bold text-sm sm:text-base leading-tight truncate ${
                              isLight ? 'text-[#111214]' : 'text-white'
                            }`}
                          >
                            {spotifyActivity.spotifyData?.trackTitle || spotifyActivity.details}
                          </div>
                          <div
                            className={`text-xs truncate ${
                              isLight ? 'text-[#4e5058]' : 'text-[#dbdee1]'
                            }`}
                          >
                            {spotifyActivity.spotifyData?.artist || spotifyActivity.state}
                          </div>
                        </div>

                        {/* Spotify Time Scrubber Bar */}
                        <div className="space-y-1">
                          <div
                            className={`relative w-full h-1.5 rounded-full overflow-hidden ${
                              isLight ? 'bg-[#e3e5e8]' : 'bg-[#1e1f22]'
                            }`}
                          >
                            <div
                              className="absolute top-0 bottom-0 left-0 bg-[#23a55a] rounded-full transition-all duration-1000"
                              style={{ width: '60%' }}
                            />
                          </div>
                          <div
                            className={`flex justify-between text-[10px] font-mono ${
                              isLight ? 'text-[#5c5e66]' : 'text-[#949ba4]'
                            }`}
                          >
                            <span>01:58</span>
                            <span>03:16</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Empty State when no activity is configured */}
                {!gameActivity && !spotifyActivity && (
                  <div
                    className={`p-6 rounded-2xl border text-center text-xs space-y-1 ${
                      isLight
                        ? 'bg-white border-[#e3e5e8] text-[#5c5e66]'
                        : 'bg-[#2b2d31] border-[#383a40] text-[#949ba4]'
                    }`}
                  >
                    <p className="font-medium">No active streams or games currently broadcasting.</p>
                    <p className="text-[11px] opacity-75">Connect on Discord to view live status updates.</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: Board */}
            {activeTab === 'board' && (
              <div
                className={`p-6 rounded-2xl border text-center text-xs space-y-2 flex-1 flex flex-col items-center justify-center ${
                  isLight
                    ? 'bg-white border-[#e3e5e8] text-[#5c5e66]'
                    : 'bg-[#2b2d31] border-[#383a40] text-[#949ba4]'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-pink-500/10 flex items-center justify-center text-pink-500">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className={`font-bold text-sm ${isLight ? 'text-[#111214]' : 'text-white'}`}>
                  LovePixels Community Member
                </div>
                <p className="max-w-xs leading-relaxed">
                  Verified executive member of LovePixels Discord Server.
                </p>
              </div>
            )}

            {/* TAB CONTENT: Wishlist */}
            {activeTab === 'wishlist' && (
              <div
                className={`p-6 rounded-2xl border text-center text-xs space-y-2 flex-1 flex flex-col items-center justify-center ${
                  isLight
                    ? 'bg-white border-[#e3e5e8] text-[#5c5e66]'
                    : 'bg-[#2b2d31] border-[#383a40] text-[#949ba4]'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                  <Disc className="w-5 h-5" />
                </div>
                <div className={`font-bold text-sm ${isLight ? 'text-[#111214]' : 'text-white'}`}>
                  Discord Nitro Wishlist
                </div>
                <p className="max-w-xs leading-relaxed">
                  No active server gifts requested.
                </p>
              </div>
            )}

            {/* Modal Footer / Community Connection */}
            <div
              className={`pt-4 border-t flex items-center justify-between text-xs ${
                isLight ? 'border-[#e3e5e8] text-[#5c5e66]' : 'border-[#2b2d31] text-[#949ba4]'
              }`}
            >
              <span>{member.badge}</span>
              <a
                href={SITE_CONFIG.discordInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-pink-600 hover:text-pink-700 font-semibold transition-colors"
              >
                <span>Join LovePixels Discord</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
