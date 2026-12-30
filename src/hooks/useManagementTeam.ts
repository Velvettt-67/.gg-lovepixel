import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  type ManagementMember,
  BASELINE_MANAGEMENT_MEMBERS,
} from '../data/managementData';
import { discordEventStream } from '../services/discordEventStream';

// Module-level cache so returning to /management renders instantaneously without stale baseline flash
let moduleTeamCache: {
  team: ManagementMember[];
  source: 'live' | 'cached' | 'fallback';
  lastUpdated: number;
} | null = null;

export function useManagementTeam() {
  const [team, setTeam] = useState<ManagementMember[]>(() =>
    moduleTeamCache ? moduleTeamCache.team : [...BASELINE_MANAGEMENT_MEMBERS]
  );
  const [loading, setLoading] = useState(!moduleTeamCache);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number>(moduleTeamCache?.lastUpdated || 0);
  const [source, setSource] = useState<'live' | 'cached' | 'fallback'>(
    moduleTeamCache?.source || 'cached'
  );

  const fetchTeam = useCallback(async () => {
    try {
      const res = await fetch('/api/discord/management');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.team) && data.team.length > 0) {
          const nextSource = data.source || 'live';
          const nextUpdated = data.lastUpdated || Date.now();
          moduleTeamCache = { team: data.team, source: nextSource, lastUpdated: nextUpdated };
          setTeam(data.team);
          setSource(nextSource);
          setLastUpdated(nextUpdated);
          setError(null);
        }
      } else {
        setSource('fallback');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch management team');
      setSource('fallback');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch and 30s fallback polling (SSE pushes live gateway updates instantly)
  useEffect(() => {
    const initialTimer = setTimeout(() => {
      void fetchTeam();
    }, 0);
    const interval = setInterval(() => {
      if (!document.hidden) {
        void fetchTeam();
      }
    }, 30000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [fetchTeam]);

  // Subscribe to shared multiplexed SSE stream for instant push updates
  useEffect(() => {
    return discordEventStream.subscribe((parsed) => {
      if (parsed.type === 'management:team' && Array.isArray(parsed.data)) {
        const now = Date.now();
        moduleTeamCache = { team: parsed.data, source: 'live', lastUpdated: now };
        setTeam(parsed.data);
        setLastUpdated(now);
        setSource('live');
        setLoading(false);
      } else if (parsed.type === 'management:update' && parsed.member) {
        setTeam((prev) => {
          const next = prev.map((m) => (m.id === parsed.member.id ? parsed.member : m));
          moduleTeamCache = { team: next, source: 'live', lastUpdated: Date.now() };
          return next;
        });
        setLastUpdated(Date.now());
        setSource('live');
      }
    });
  }, []);

  // Strict tier separation preserving owner-defined ordering
  const owners = useMemo(() => team.filter((m) => m.tier === 'owner'), [team]);
  const holdsPower = useMemo(() => team.filter((m) => m.tier === 'holds_power'), [team]);
  const management = useMemo(() => team.filter((m) => m.tier === 'management'), [team]);
  const leadDevelopers = useMemo(() => team.filter((m) => m.tier === 'lead_developers'), [team]);

  const activeLeadersCount = useMemo(() => {
    return team.filter((m) => m.livePresence !== 'offline').length;
  }, [team]);

  return {
    team,
    owners,
    holdsPower,
    management,
    leadDevelopers,
    loading,
    error,
    lastUpdated,
    source,
    activeLeadersCount,
    refresh: fetchTeam,
  };
}
