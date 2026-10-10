import React, { useState, useEffect, useCallback } from 'react';
import { Volume2, Users, MicOff, Headphones, Radio, RefreshCw, ArrowUpRight } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteData';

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

    // Sensible polling interval: every 35 seconds
    const interval = setInterval(() => {
      if (active) {
        fetchLiveState();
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
    <div className="w-full rounded-3xl bg-gradient-to-br from-[#fcf5f7] to-[#f7e6eb] border border-[#e8a8b8]/40 shadow-xl p-6 sm:p-8 lg:p-10 relative overflow-hidden">
      {/* Background radial glow */}
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#f3b4c4]/30 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#e8a8b8]/30">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22c55e] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#16a34a]"></span>
            </span>
            <span className="text-xs font-semibold tracking-widest uppercase text-[#9a3b54]">
              LIVE NOW • REALTIME VOICE SALONS
            </span>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl text-[#2c0e18] font-normal">
            Active Community Presence
          </h3>
        </div>

        {/* Sync Status Badge & Refresh with Liquid Glass */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-full liquid-glass-rose text-xs text-[#5e3845] flex items-center gap-2 shadow-xs">
            <Radio className="w-3.5 h-3.5 text-[#d3738b] animate-pulse" />
            <span>
              {data ? `${data.presence_count.toLocaleString()} Online` : 'Syncing presence'}
            </span>
            {lastUpdated && (
              <span className="text-[#a4687a] hidden sm:inline">• {lastUpdated}</span>
            )}
          </div>

          <button
            onClick={() => fetchLiveState()}
            disabled={isRefreshing}
            className="p-2 rounded-full liquid-glass text-[#6e4d58] hover:text-[#2c0e18] transition-all shadow-xs hover:scale-105 active:scale-95"
            title="Refresh Discord state"
            aria-label="Refresh Discord state"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#d3738b]' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Dynamic Content States */}
      <div className="py-8">
        {syncState === 'loading' && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-10 h-10 rounded-full border-2 border-[#d3738b] border-t-transparent animate-spin mb-4" />
            <p className="font-editorial text-lg text-[#5e3845]">
              Connecting with LovePixels gateway presence...
            </p>
          </div>
        )}

        {syncState === 'live' && activeChannels.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeChannels.map(({ channel, members }) => (
              <div
                key={channel.id}
                className="group rounded-2xl liquid-glass p-6 hover:shadow-xl hover:border-[#d3738b]/40 transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#f8e5eb] to-[#fcd9e2] flex items-center justify-center text-[#9a3b54] shadow-xs">
                      <Volume2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-sans-clean font-semibold text-base text-[#2c0e18]">
                        {channel.name}
                      </h4>
                      <p className="text-xs text-[#8b495d] flex items-center gap-1.5">
                        <Users className="w-3 h-3" />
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
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-medium text-white bg-[#b54a67] hover:bg-[#9a3b54] transition-all shadow-xs"
                    data-cursor-text="CONNECT"
                  >
                    <span>Connect</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>

                {/* Member Avatars and Info */}
                <div className="space-y-2.5 pt-2 border-t border-[#f2d4dc]/40">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-[#faf6f2]/80 hover:bg-[#f8e5eb]/80 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img
                            src={member.avatar_url}
                            alt={member.username}
                            className="w-8 h-8 rounded-full object-cover ring-2 ring-[#e8a8b8]/40"
                            loading="lazy"
                            onError={(e) => {
                              // Fallback default avatar
                              (e.target as HTMLImageElement).src =
                                'https://cdn.discordapp.com/embed/avatars/0.png';
                            }}
                          />
                          <span
                            className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
                              member.status === 'dnd'
                                ? 'bg-rose-500'
                                : member.status === 'idle'
                                ? 'bg-amber-400'
                                : 'bg-emerald-500'
                            }`}
                          />
                        </div>
                        <span className="text-sm font-medium text-[#2c0e18] truncate max-w-[150px] sm:max-w-[200px]">
                          {member.username}
                        </span>
                      </div>

                      {/* Mic / Headphone status */}
                      <div className="flex items-center gap-1.5 text-[#9a3b54]">
                        {(member.mute || member.self_mute) && (
                          <span title="Muted">
                            <MicOff className="w-3.5 h-3.5 text-rose-400" />
                          </span>
                        )}
                        {(member.deaf || member.self_deaf) && (
                          <span title="Deafened">
                            <Headphones className="w-3.5 h-3.5 text-rose-500" />
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {syncState === 'empty' && (
          <div className="text-center py-10 px-4 max-w-lg mx-auto bg-white/60 rounded-2xl border border-[#e8a8b8]/30">
            <div className="w-12 h-12 rounded-full bg-[#f8e5eb] text-[#b54a67] flex items-center justify-center mx-auto mb-4">
              <Volume2 className="w-6 h-6 opacity-80" />
            </div>
            <h4 className="font-display text-xl text-[#2c0e18] mb-2 font-medium">
              The voice lounges are currently quiet
            </h4>
            <p className="font-editorial text-base text-[#6e4d58] leading-relaxed mb-6">
              Our late-night music and salon hours typically bloom in the evenings. Step in first and put on some soft ambient vinyls.
            </p>
            <a
              href={SITE_CONFIG.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#b54a67] to-[#d3738b] hover:shadow-md transition-all"
            >
              <span>Step into Voice Lounge</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {syncState === 'error' && (
          <div className="text-center py-8 px-4 max-w-md mx-auto bg-white/60 rounded-2xl border border-[#e8a8b8]/30">
            <p className="font-editorial text-base text-[#6e4d58] mb-4">
              Live server activity is momentarily resting. The community rooms remain active on Discord.
            </p>
            <a
              href={SITE_CONFIG.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-[#b54a67] hover:bg-[#9a3b54] transition-all"
            >
              <span>Join Voice on Discord</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>

      {/* Footer Banner */}
      <div className="pt-6 border-t border-[#e8a8b8]/30 flex flex-col sm:flex-row items-center justify-between text-xs text-[#7b5160] gap-3">
        <p>
          Rooms are softly moderated. No mic required — listening members are always welcome.
        </p>
        <a
          href={SITE_CONFIG.discordInviteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#b54a67] hover:underline underline-offset-4 flex items-center gap-1"
        >
          <span>Open Full Discord Client</span>
          <ArrowUpRight className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
