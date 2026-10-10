import { useState, useEffect, useCallback, useRef } from 'react';
import { SITE_CONFIG } from '../data/siteData';

export interface DiscordServerData {
  onlineCount: number | null;
  memberCount: number | null;
  onlineFormatted: string;
  memberFormatted: string;
  onlineFull: string;
  memberFull: string;
  status: 'loading' | 'live' | 'error';
  lastUpdated: Date | null;
  lastUpdatedText: string;
  isApproximate: boolean;
  guildName: string | null;
  error: string | null;
}

// Module-level cache so counts persist across internal route changes without re-fetching or flickering
let cachedData: {
  onlineCount: number;
  memberCount: number | null;
  lastUpdated: Date;
  guildName: string;
} | null = null;

function formatCompact(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return num.toString();
}

export function useDiscordServerData(pollIntervalMs = 45000): DiscordServerData {
  const [data, setData] = useState<DiscordServerData>(() => {
    if (cachedData) {
      return {
        onlineCount: cachedData.onlineCount,
        memberCount: cachedData.memberCount,
        onlineFormatted: formatCompact(cachedData.onlineCount),
        memberFormatted: cachedData.memberCount ? formatCompact(cachedData.memberCount) : '',
        onlineFull: cachedData.onlineCount.toLocaleString(),
        memberFull: cachedData.memberCount ? cachedData.memberCount.toLocaleString() : '',
        status: 'live',
        lastUpdated: cachedData.lastUpdated,
        lastUpdatedText: 'Cached',
        isApproximate: true,
        guildName: cachedData.guildName,
        error: null,
      };
    }
    return {
      onlineCount: null,
      memberCount: null,
      onlineFormatted: '',
      memberFormatted: '',
      onlineFull: '',
      memberFull: '',
      status: 'loading',
      lastUpdated: null,
      lastUpdatedText: '',
      isApproximate: true,
      guildName: null,
      error: null,
    };
  });

  const isMounted = useRef(true);

  const fetchDiscordData = useCallback(async () => {
    const guildId = SITE_CONFIG.discordGuildId; // 1498650220215664781
    let fetchedOnline: number | null = null;
    let fetchedMembers: number | null = null;
    let fetchedName: string | null = null;

    // Source A: Official Discord Invite endpoint with real counts
    try {
      const inviteRes = await fetch(
        'https://discord.com/api/v10/invites/lovepixel?with_counts=true',
        { cache: 'no-store' }
      );

      if (inviteRes.ok) {
        const inviteJson = await inviteRes.json();
        if (inviteJson.guild?.id === guildId) {
          fetchedOnline = inviteJson.approximate_presence_count ?? null;
          fetchedMembers = inviteJson.approximate_member_count ?? null;
          fetchedName = inviteJson.guild?.name ?? 'LovePixels';
        }
      }
    } catch {
      // Invite fetch failed or network error; fall through to Source B
    }

    // Source B: Public Guild Widget endpoint (if invite count failed or returned partial data)
    if (fetchedOnline === null) {
      try {
        const widgetRes = await fetch(
          `https://discord.com/api/guilds/${guildId}/widget.json`,
          { cache: 'no-store' }
        );

        if (widgetRes.ok) {
          const widgetJson = await widgetRes.json();
          if (widgetJson.id === guildId) {
            fetchedOnline = widgetJson.presence_count ?? null;
            fetchedName = widgetJson.name ?? fetchedName;
          }
        }
      } catch {
        // Widget fetch failed
      }
    }

    if (!isMounted.current) return;

    if (fetchedOnline !== null) {
      const now = new Date();
      cachedData = {
        onlineCount: fetchedOnline,
        memberCount: fetchedMembers,
        lastUpdated: now,
        guildName: fetchedName || 'LovePixels',
      };

      setData({
        onlineCount: fetchedOnline,
        memberCount: fetchedMembers,
        onlineFormatted: formatCompact(fetchedOnline),
        memberFormatted: fetchedMembers ? formatCompact(fetchedMembers) : '',
        onlineFull: fetchedOnline.toLocaleString(),
        memberFull: fetchedMembers ? fetchedMembers.toLocaleString() : '',
        status: 'live',
        lastUpdated: now,
        lastUpdatedText: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isApproximate: true,
        guildName: fetchedName || 'LovePixels',
        error: null,
      });
    } else {
      // Both sources failed
      setData((prev) => {
        // If we already have previously fetched data, retain it gracefully with last known time
        if (prev.onlineCount !== null) {
          return {
            ...prev,
            error: 'Failed to refresh (showing last verified data)',
          };
        }
        return {
          ...prev,
          status: 'error',
          error: 'Discord status temporarily unavailable',
        };
      });
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;
    let active = true;

    const runFetch = async () => {
      if (active) {
        await fetchDiscordData();
      }
    };

    runFetch();

    const interval = setInterval(() => {
      if (active) {
        fetchDiscordData();
      }
    }, pollIntervalMs);

    return () => {
      active = false;
      isMounted.current = false;
      clearInterval(interval);
    };
  }, [fetchDiscordData, pollIntervalMs]);

  return data;
}
