import { useState, useEffect, useCallback, useRef } from 'react';
import { SITE_CONFIG } from '../data/siteData';
import { discordEventStream } from '../services/discordEventStream';

export interface DiscordCommunityMember {
  id: string;
  username: string;
  discriminator?: string;
  avatar_url: string;
  status: 'online' | 'idle' | 'dnd' | 'offline';
  channel_id?: string | null;
  game?: { name: string } | null;
}

export interface DiscordCommunityStatsResponse {
  onlineCount: number;
  totalMembers: number;
  voiceCount: number;
  active24hCount: number;
  members: DiscordCommunityMember[];
  guildName: string;
  guildIcon: string | null;
  isApproximate: boolean;
  source: 'live' | 'cached' | 'fallback';
  lastUpdated: number;
  error?: string | null;
}

export interface DiscordCommunityState {
  onlineCount: number;
  totalMembers: number;
  voiceCount: number;
  active24hCount: number;
  onlineFormatted: string;
  totalFormatted: string;
  voiceFormatted: string;
  active24hFormatted: string;
  onlineFull: string;
  totalFull: string;
  voiceFull: string;
  active24hFull: string;
  isLoaded: boolean;
  members: DiscordCommunityMember[];
  guildName: string;
  guildIcon: string | null;
  status: 'loading' | 'live' | 'cached' | 'error';
  lastUpdated: Date | null;
  lastUpdatedText: string;
  isApproximate: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

function formatCompact(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return num.toString();
}

// Module-level cache so route switches within the app don't flash or reload
let moduleStatsCache: DiscordCommunityStatsResponse | null = null;

export function useDiscordCommunityStats(pollIntervalMs = 45000): DiscordCommunityState {
  const [data, setData] = useState<DiscordCommunityStatsResponse | null>(moduleStatsCache);
  const [status, setStatus] = useState<'loading' | 'live' | 'cached' | 'error'>(
    moduleStatsCache ? (moduleStatsCache.source === 'live' ? 'live' : 'cached') : 'loading'
  );
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(true);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/discord/community-stats', {
        headers: { Accept: 'application/json' },
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json: DiscordCommunityStatsResponse = await res.json();
      if (!isMounted.current) return;

      moduleStatsCache = json;
      setData(json);
      setStatus(json.source === 'live' ? 'live' : 'cached');
      setError(null);
    } catch (err: any) {
      if (!isMounted.current) return;
      // If we already have cached data, keep showing cached
      if (moduleStatsCache) {
        setStatus('cached');
      } else {
        setStatus('error');
        setError(err.message || 'Failed to fetch community statistics');
      }
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;

    const initialTimer = setTimeout(() => {
      if (!moduleStatsCache) {
        void fetchStats();
      }
    }, 0);

    // Subscribe to shared multiplexed SSE stream
    const unsubscribe = discordEventStream.subscribe((parsed) => {
      if (parsed.type === 'community:stats' && parsed.data) {
        if (!isMounted.current) return;
        moduleStatsCache = parsed.data;
        setData(parsed.data);
        setStatus(parsed.data.source === 'live' ? 'live' : 'cached');
      }
    });

    // Polling interval fallback (paused when tab is hidden)
    const interval = setInterval(() => {
      if (!document.hidden) {
        void fetchStats();
      }
    }, pollIntervalMs);

    return () => {
      isMounted.current = false;
      clearTimeout(initialTimer);
      clearInterval(interval);
      unsubscribe();
    };
  }, [fetchStats, pollIntervalMs]);

  // Live values only — never fabricate stale hardcoded counts
  const isLoaded = Boolean(data && (data.totalMembers > 0 || data.onlineCount > 0));
  const onlineCount = data?.onlineCount ?? 0;
  const totalMembers = data?.totalMembers ?? 0;
  const voiceCount = data?.voiceCount ?? 0;
  const active24hCount = data?.active24hCount ?? onlineCount;

  return {
    onlineCount,
    totalMembers,
    voiceCount,
    active24hCount,
    onlineFormatted: onlineCount > 0 ? formatCompact(onlineCount) : '—',
    totalFormatted: totalMembers > 0 ? formatCompact(totalMembers) : '—',
    voiceFormatted: isLoaded ? voiceCount.toLocaleString() : '—',
    active24hFormatted: active24hCount > 0 ? formatCompact(active24hCount) : '—',
    onlineFull: onlineCount > 0 ? onlineCount.toLocaleString() : '—',
    totalFull: totalMembers > 0 ? totalMembers.toLocaleString() : '—',
    voiceFull: isLoaded ? voiceCount.toLocaleString() : '—',
    active24hFull: active24hCount > 0 ? active24hCount.toLocaleString() : '—',
    isLoaded,
    members: data?.members ?? [],
    guildName: data?.guildName ?? SITE_CONFIG.name,
    guildIcon: data?.guildIcon ?? null,
    status,
    lastUpdated: data?.lastUpdated ? new Date(data.lastUpdated) : null,
    lastUpdatedText: data?.source === 'live' ? 'Live' : data ? 'Cached' : 'Syncing',
    isApproximate: data?.isApproximate ?? true,
    error,
    refresh: fetchStats,
  };
}
