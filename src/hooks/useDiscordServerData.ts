import { useState, useEffect, useCallback, useRef } from 'react';
import { SITE_CONFIG } from '../data/siteData';
import { discordEventStream } from '../services/discordEventStream';

export interface DiscordServerData {
  onlineCount: number | null;
  memberCount: number | null;
  onlineFormatted: string;
  memberFormatted: string;
  onlineFull: string;
  memberFull: string;
  status: 'loading' | 'live' | 'cached' | 'error';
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

export function useDiscordServerData(pollIntervalMs = 15000): DiscordServerData {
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
      onlineFormatted: '—',
      memberFormatted: '—',
      onlineFull: '—',
      memberFull: '—',
      status: 'loading',
      lastUpdated: null,
      lastUpdatedText: 'Syncing...',
      isApproximate: true,
      guildName: 'LovePixels',
      error: null,
    };
  });

  const isMounted = useRef(true);

  const fetchDiscordData = useCallback(async () => {
    let fetchedOnline: number | null = null;
    let fetchedMembers: number | null = null;
    let fetchedName: string | null = null;

    // Source 1: Backend Community Stats API (primary source with caching & SQLite 24h sync)
    try {
      const apiRes = await fetch('/api/discord/community-stats');
      if (apiRes.ok) {
        const stats = await apiRes.json();
        if (typeof stats.onlineCount === 'number') {
          fetchedOnline = stats.onlineCount;
          fetchedMembers = stats.totalMembers;
          fetchedName = stats.guildName;
        }
      }
    } catch {
      // Backend request failed; fall through to direct Discord APIs
    }

    // Source 2: Direct Discord Guild Widget endpoint (fallback when backend unreachable)
    if (fetchedOnline === null) {
      try {
        const widgetRes = await fetch(
          `https://discord.com/api/guilds/${SITE_CONFIG.discordGuildId}/widget.json`,
          { cache: 'no-store' }
        );

        if (widgetRes.ok) {
          const widgetJson = await widgetRes.json();
          fetchedOnline = widgetJson.presence_count ?? null;
          fetchedName = widgetJson.name ?? fetchedName;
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
        lastUpdatedText: 'Live',
        isApproximate: true,
        guildName: fetchedName || 'LovePixels',
        error: null,
      });
    } else {
      setData((prev) => ({
        ...prev,
        status: prev.onlineCount ? 'cached' : 'error',
        lastUpdatedText: prev.onlineCount ? 'Cached' : 'Offline',
        error: prev.onlineCount ? null : 'Failed to reach Discord servers',
      }));
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;

    // Defer initial fetch to avoid synchronous cascading renders
    const initialTimer = setTimeout(() => {
      if (!cachedData) {
        void fetchDiscordData();
      }
    }, 0);

    const unsubscribe = discordEventStream.subscribe((parsed) => {
      if (parsed.type === 'community:stats' && parsed.data && typeof parsed.data.onlineCount === 'number') {
        if (!isMounted.current) return;
        const stats = parsed.data;
        const now = new Date();
        cachedData = {
          onlineCount: stats.onlineCount,
          memberCount: stats.totalMembers ?? null,
          lastUpdated: now,
          guildName: stats.guildName || 'LovePixels',
        };
        setData({
          onlineCount: stats.onlineCount,
          memberCount: stats.totalMembers ?? null,
          onlineFormatted: formatCompact(stats.onlineCount),
          memberFormatted: stats.totalMembers ? formatCompact(stats.totalMembers) : '',
          onlineFull: stats.onlineCount.toLocaleString(),
          memberFull: stats.totalMembers ? stats.totalMembers.toLocaleString() : '',
          status: stats.source === 'live' ? 'live' : 'cached',
          lastUpdated: now,
          lastUpdatedText: stats.source === 'live' ? 'Live' : 'Cached',
          isApproximate: true,
          guildName: stats.guildName || 'LovePixels',
          error: null,
        });
      }
    });

    const interval = setInterval(() => {
      if (!document.hidden) {
        void fetchDiscordData();
      }
    }, pollIntervalMs);

    return () => {
      isMounted.current = false;
      clearTimeout(initialTimer);
      clearInterval(interval);
      unsubscribe();
    };
  }, [fetchDiscordData, pollIntervalMs]);

  return data;
}
