import React, { useState, useEffect, useCallback } from 'react';
import { Volume2, Users, MicOff, Headphones, Radio, RefreshCw, ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteData';
import { SpotlightCard } from '../ui/SpotlightCard';

interface DiscordMember {
  id: string;
  username: string;
  discriminator: string;
  avatar: string | null;
  status: string;
  avatar_url: string;
  channel_id?: string;
  mute?: boolean;
  deaf?: boolean;
  self_mute?: boolean;
  self_deaf?: boolean;
}

interface DiscordChannel {
  id: string;
  name: string;
  position: number;
}

interface DiscordWidgetData {
  id: string;
  name: string;
  instant_invite: string | null;
  channels: DiscordChannel[];
  members: DiscordMember[];
  presence_count: number;
}

type SyncState = 'loading' | 'live' | 'empty' | 'error' | 'offline';

export const LiveVoiceSalons: React.FC = () => {
  const [syncState, setSyncState] = useState<SyncState>('loading');
  const [data, setData] = useState<DiscordWidgetData | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const fetchLiveState = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch(
        `https://discord.com/api/guilds/${SITE_CONFIG.discordGuildId}/widget.json`,
        { cache: 'no-store' }
      );

      if (!response.ok) {
        throw new Error(`Status ${response.status}`);
      }

      const json: DiscordWidgetData = await response.json();
      setData(json);

      // Check if any members are currently in voice channels
      const membersInVoice = json.members.filter((m) => !!m.channel_id);
      if (membersInVoice.length > 0) {
        setSyncState('live');
      } else {
        setSyncState('empty');
      }

      const now = new Date();
      setLastUpdated(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    } catch {
      setSyncState('error');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (active) {
        await fetchLiveState();
      }
    };
    run();

    // Sensible polling interval: every 35 seconds (paused when tab is hidden)
    const interval = setInterval(() => {
      if (active && !document.hidden) {
        void fetchLiveState();
      }
    }, 35000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [fetchLiveState]);

  // Group members by channel
  const activeChannelsMap = new Map<
    string,
    { channel: DiscordChannel; members: DiscordMember[] }
  >();

  if (data) {
    const channelLookup = new Map<string, DiscordChannel>();
    data.channels.forEach((c) => channelLookup.set(c.id, c));

    data.members.forEach((member) => {
      if (member.channel_id) {
        const chan = channelLookup.get(member.channel_id) || {
          id: member.channel_id,
          name: 'Voice Lounge',
          position: 0,
        };

        if (!activeChannelsMap.has(member.channel_id)) {
          activeChannelsMap.set(member.channel_id, {
            channel: chan,
            members: [],
          });
        }
        activeChannelsMap.get(member.channel_id)!.members.push(member);
      }
    });
  }

  const activeChannels = Array.from(activeChannelsMap.values());

  return (
    <div className="w-full rounded-3xl bg-white/82 border border-[#ead4d7] backdrop-blur-md shadow-[0_14px_40px_-14px_rgba(92,54,66,0.14)] p-6 sm:p-8 lg:p-10 relative overflow-hidden">
      {/* Background radial glow */}
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#f5dce1]/50 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#ead4d7]">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3f7c62] opacity-70"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#2f5d4b]"></span>
            </span>
            <span className="text-xs font-semibold tracking-widest uppercase text-[#9c3f57]">
              LIVE NOW • REALTIME VOICE SALONS
            </span>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl text-[#2d1b22] font-normal">
            Active Community Presence
          </h3>
        </div>

        {/* Sync Status Badge & Refresh */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-full bg-[#eaf2ee] border border-[#c3d9ce] text-xs text-[#2f5d4b] flex items-center gap-2 shadow-2xs">
            <Radio className="w-3.5 h-3.5 text-[#2f5d4b]" />
            <span>
              {data ? `${data.presence_count.toLocaleString()} Online` : 'Syncing presence'}
            </span>
            {lastUpdated && (
              <span className="text-[#5c434d] hidden sm:inline">• {lastUpdated}</span>
            )}
          </div>

          <button
            onClick={() => fetchLiveState()}
            disabled={isRefreshing}
            className="p-2 rounded-full bg-[#fcf6f4] border border-[#e3c3c9] text-[#2d1b22] hover:bg-[#fae9ed] transition-colors shadow-2xs hover:scale-105 active:scale-95"
            title="Refresh Discord state"
            aria-label="Refresh Discord state"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#9c3f57]' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Dynamic Content States */}
      <div className="py-8">
        {syncState === 'loading' && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-10 h-10 rounded-full border-2 border-[#b8566d] border-t-transparent animate-spin mb-4" />
            <p className="font-editorial text-lg text-[#5c434d]">
              Connecting with LovePixels gateway presence...
            </p>
          </div>
        )}

        {syncState === 'live' && activeChannels.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeChannels.map(({ channel, members }) => (
              <SpotlightCard
                key={channel.id}
                spotlightColor="rgba(184, 86, 109, 0.09)"
                borderColor="rgba(184, 86, 109, 0.28)"
                className="group rounded-2xl bg-[#fcf6f4] border border-[#ead4d7] p-6 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#9c3f57] to-[#d68295] flex items-center justify-center text-white shadow-xs">
                      <Volume2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-sans-clean font-semibold text-base text-[#2d1b22]">
                        {channel.name}
                      </h4>
                      <p className="text-xs text-[#6e515c] flex items-center gap-1.5">
                        <Users className="w-3 h-3 text-[#9c3f57]" />
                        <span>
                          {members.length} {members.length === 1 ? 'member' : 'members'} inside
                        </span>
                      </p>
                    </div>
                  </div>

                  <a
                    href={SITE_CONFIG.discordInviteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-medium text-white bg-gradient-to-r from-[#9c3f57] to-[#b8566d] hover:shadow-md transition-all shadow-xs"
                    data-cursor-text="CONNECT"
                  >
                    <span>Connect</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>

                {/* Member Avatars and Info */}
                <div className="space-y-2.5 pt-2 border-t border-[#ead4d7]">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-white hover:bg-[#fae9ed]/50 border border-[#eee0e2] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img
                            src={member.avatar_url}
                            alt={member.username}
                            className="relative w-8 h-8 rounded-full object-cover ring-2 ring-[#e3c3c9]"
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src =
                                'https://cdn.discordapp.com/embed/avatars/0.png';
                            }}
                          />
                          <span
                            className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
                              member.status === 'dnd'
                                ? 'bg-[#b8566d]'
                                : member.status === 'idle'
                                ? 'bg-[#c49a5c]'
                                : 'bg-[#2f5d4b]'
                            }`}
                          />
                        </div>
                        <span className="text-sm font-medium text-[#2d1b22] truncate max-w-[150px] sm:max-w-[200px]">
                          {member.username}
                        </span>
                      </div>

                      {/* Mic / Headphone status */}
                      <div className="flex items-center gap-1.5 text-[#9c3f57]">
                        {(member.mute || member.self_mute) && (
                          <span title="Muted">
                            <MicOff className="w-3.5 h-3.5 text-[#9c3f57]" />
                          </span>
                        )}
                        {(member.deaf || member.self_deaf) && (
                          <span title="Deafened">
                            <Headphones className="w-3.5 h-3.5 text-[#9c3f57]" />
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}

        {syncState === 'empty' && (
          <div className="text-center py-10 px-4 max-w-xl mx-auto bg-[#fcf6f4] rounded-2xl border border-[#ead4d7] shadow-xs">
            <div className="w-12 h-12 rounded-full bg-[#fae9ed] text-[#9c3f57] flex items-center justify-center mx-auto mb-4 border border-[#e6c5cc]">
              <Volume2 className="w-6 h-6 opacity-85" />
            </div>
            <h4 className="font-display text-xl text-[#2d1b22] mb-2 font-medium">
              The voice lounges are currently quiet
            </h4>
            <p className="font-editorial text-base text-[#5c434d] leading-relaxed mb-4">
              {data?.presence_count
                ? `${data.presence_count.toLocaleString()} members are currently active in our text sanctuaries and salons.`
                : 'Our late-night music and salon hours typically bloom in the evenings.'}{' '}
              Step in first and put on some soft ambient vinyls.
            </p>
            {data?.members && data.members.length > 0 && (
              <div className="flex items-center justify-center -space-x-2 mb-6">
                {data.members.slice(0, 8).map((m, idx) => (
                  <img
                    key={idx}
                    src={m.avatar_url}
                    alt={m.username}
                    title={m.username}
                    className="w-8 h-8 rounded-full ring-2 ring-white object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = `https://cdn.discordapp.com/embed/avatars/${idx % 5}.png`;
                    }}
                  />
                ))}
                {data.presence_count > 8 && (
                  <span className="inline-flex items-center justify-center h-8 px-2.5 rounded-full bg-[#eaf2ee] text-[10px] font-bold text-[#2f5d4b] border border-[#c3d9ce]">
                    +{data.presence_count - 8}
                  </span>
                )}
              </div>
            )}
            <a
              href={SITE_CONFIG.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#9c3f57] to-[#b8566d] hover:shadow-md transition-all"
            >
              <span>Step into Voice Lounge</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {syncState === 'error' && (
          <div className="text-center py-8 px-4 max-w-md mx-auto bg-[#fcf6f4] rounded-2xl border border-[#ead4d7] shadow-xs">
            <p className="font-editorial text-base text-[#5c434d] mb-4">
              Live server activity is momentarily resting. The community rooms remain active on Discord.
            </p>
            <a
              href={SITE_CONFIG.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#9c3f57] to-[#b8566d] hover:shadow-md transition-all"
            >
              <span>Join Voice on Discord</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>

      {/* Footer Banner */}
      <div className="pt-6 border-t border-[#ead4d7] flex flex-col sm:flex-row items-center justify-between text-xs text-[#6e515c] gap-3">
        <p>
          Rooms are softly moderated. No mic required — listening members are always welcome.
        </p>
        <a
          href={SITE_CONFIG.discordInviteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#9c3f57] hover:underline underline-offset-4 flex items-center gap-1"
        >
          <span>Open Full Discord Client</span>
          <ArrowUpRight className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
