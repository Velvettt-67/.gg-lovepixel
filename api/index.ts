/**
 * Lightweight Vercel Serverless Function (Node.js on Fluid Compute) for LovePixels.
 *
 * Serves read-only live Discord stats, management profiles, public channel previews,
 * and health endpoints directly at https://gg-lovepixel.vercel.app/api/* with CDN
 * edge caching (s-maxage + stale-while-revalidate) and strict security headers.
 *
 * No secrets are hardcoded — set DISCORD_BOT_TOKEN & DISCORD_GUILD_ID in Vercel
 * Project Settings -> Environment Variables for full REST messages & member counts.
 */

const GUILD_ID = process.env.DISCORD_GUILD_ID?.trim() || '1498650220215664781';
const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN?.trim() || '';
const INVITE_URL = 'https://discord.gg/lovepixel';

const CHANNELS = {
  general: {
    id: '1498652475517960293',
    name: 'general',
    invite: INVITE_URL,
    publicRead: true,
    memberOnlyWebsiteWrite: true,
    type: 'text' as const,
  },
  media: {
    id: '1498652364633280562',
    name: 'media',
    invite: INVITE_URL,
    publicRead: true,
    memberOnlyWebsiteWrite: false,
    type: 'text' as const,
  },
  eventsPromotions: {
    id: '1532311063515893770',
    name: 'events-promotions',
    invite: INVITE_URL,
    publicRead: true,
    memberOnlyWebsiteWrite: false,
    type: 'announcements' as const,
  },
  gamingChat: {
    id: '1499056713377120279',
    name: 'gaming-chat',
    invite: INVITE_URL,
    publicRead: true,
    memberOnlyWebsiteWrite: false,
    type: 'text' as const,
  },
} as const;

const CHANNEL_IDS = new Set<string>(Object.values(CHANNELS).map((c) => c.id));

const BASELINE_TEAM = [
  { id: '855386052726620170', displayName: '! A r c h', username: 'w.arch', tier: 'owner', roleTitle: 'Server Owner', badge: 'Founding Owner', badgeSymbol: '', themeMode: 'light', suppliedStatusText: 'I Carry Legacies!', suppliedBio: 'LovePixels Founder & Sovereign Leader.', bannerColor: '#ffffff', accentColor: '#111214', clanTag: 'LP', memberSince: 'Dec 14, 2021', matchingTokens: ['arch', 'w.arch'], order: 1 },
  { id: '1507719749981831168', displayName: '.  Eli ☨', username: 'w.elii', tier: 'owner', roleTitle: 'Server Owner', badge: 'Founding Owner', badgeSymbol: '', bannerColor: '#220d2d', accentColor: '#e879f9', clanTag: 'LP', matchingTokens: ['jennarch', 'archxkarman', 'w.elii'], order: 2 },
  { id: '950258100743581716', displayName: 'Krz', username: 'w.krzzz', tier: 'owner', roleTitle: 'Server Owner', badge: 'Founding Owner', badgeSymbol: '', suppliedStatusText: 'Ownz', suppliedBio: 'gg/lovepixel', externalLinks: [{ label: 'gg/lovepixel', url: INVITE_URL, type: 'discord' }], bannerColor: '#111113', accentColor: '#38bdf8', clanTag: 'LP', matchingTokens: ['krz', 'w.krzzz'], order: 3 },
  { id: '1154017832254836849', displayName: 'KARMAN👑', username: 'og.brar', tier: 'owner', roleTitle: 'Server Owner', badge: 'Founding Owner', badgeSymbol: '', bannerColor: '#1f1024', accentColor: '#c49a5c', clanTag: 'LP', matchingTokens: ['karman', 'og.brar', 'og brar', 'brar'], order: 4 },
  { id: '1521366563222196366', displayName: '! F r a n k i e', username: 'daksh.1304', tier: 'holds_power', roleTitle: 'Founder', badge: 'Community Operations', badgeSymbol: '', suppliedBio: '𝙑𝙞𝙫𝙞𝙚𝙣𝙙𝙤 𝙖 𝙢𝙞 𝙢𝙖𝙣𝙚𝙧𝙖, 𝙨𝙞𝙣 𝙚𝙭𝙥𝙡𝙞𝙘𝙖𝙘𝙞𝙤𝙣𝙚𝙨.', bannerColor: '#260e22', accentColor: '#f472b6', clanTag: 'LP', matchingTokens: ['frankie', 'daksh.1304'], order: 5 },
  { id: '1395764127837847623', displayName: '. DJ Don . ?', username: 'itzdj.exe', tier: 'management', roleTitle: 'Management', badge: 'Community Operations', badgeSymbol: '', bannerColor: '#260e22', accentColor: '#f472b6', clanTag: 'LP', matchingTokens: ['dj don', 'itzdj', 'itzdj.exe'], order: 6 },
  { id: '1415695449670815928', displayName: 'V e l v e t', username: 'nyx_velvet', tier: 'lead_developers', roleTitle: 'Lead Developer', badge: 'Engineering & Architecture', badgeSymbol: '', bannerColor: '#260e22', accentColor: '#f472b6', clanTag: 'LP', matchingTokens: ['velvet', 'nyx_velvet'], order: 7 },
  { id: '1434050490282410079', displayName: 'Not star ↯', username: 'nyx_str', tier: 'lead_developers', roleTitle: 'Lead Developer', badge: 'Engineering & Architecture', badgeSymbol: '', bannerColor: '#260e22', accentColor: '#f472b6', clanTag: 'LP', matchingTokens: ['not star', 'nyx_str'], order: 8 },
  { id: '1266314806273638460', displayName: '𝑪𝒀𝑷𝑹𝑼𝑺', username: 'cyprus_18_', tier: 'lead_developers', roleTitle: 'Lead Developer', badge: 'Engineering & Architecture', badgeSymbol: '', bannerColor: '#260e22', accentColor: '#f472b6', clanTag: 'LP', matchingTokens: ['cyprus', 'cyprus_18_'], order: 9 },
];

function json(data: unknown, status = 200, cacheSeconds = 0): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Cache-Control':
      cacheSeconds > 0
        ? `public, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds * 3}`
        : 'no-store',
  };
  return new Response(JSON.stringify(data), { status, headers });
}

function getAvatarUrl(userId: string, hash?: string | null, size = 128): string {
  if (hash) {
    const ext = hash.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${userId}/${hash}.${ext}?size=${size}`;
  }
  try {
    return `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(userId) >> 22n) % 6n)}.png`;
  } catch {
    return 'https://cdn.discordapp.com/embed/avatars/0.png';
  }
}

function normalizeText(str: string): string {
  return (str || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
}

const VIEW_CHANNEL_BIT = 1n << 10n;
const CONNECT_BIT = 1n << 20n;

function getVoiceVisibility(
  ch: any,
  byId: Map<string, any>,
  guildId: string
): 'open' | 'locked' | 'hidden' {
  const chOw = (ch.permission_overwrites || []).find((o: any) => o.id === guildId);
  const parent = ch.parent_id ? byId.get(ch.parent_id) : undefined;
  const pOw = (parent?.permission_overwrites || []).find((o: any) => o.id === guildId);

  const chDeny = chOw ? BigInt(chOw.deny || '0') : 0n;
  const chAllow = chOw ? BigInt(chOw.allow || '0') : 0n;
  const pDeny = pOw ? BigInt(pOw.deny || '0') : 0n;

  const isHidden =
    (chDeny & VIEW_CHANNEL_BIT) !== 0n ||
    ((chAllow & VIEW_CHANNEL_BIT) === 0n && (pDeny & VIEW_CHANNEL_BIT) !== 0n);
  if (isHidden) return 'hidden';

  const isLocked =
    (chDeny & CONNECT_BIT) !== 0n ||
    ((chAllow & CONNECT_BIT) === 0n && (pDeny & CONNECT_BIT) !== 0n);
  return isLocked ? 'locked' : 'open';
}

async function fetchVoiceSalons() {
  const widgetPromise = fetch(`https://discord.com/api/guilds/${GUILD_ID}/widget.json`, {
    headers: { 'User-Agent': 'LovePixelsWebsite/1.0' },
    signal: AbortSignal.timeout(4500),
  })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);

  const channelsPromise = BOT_TOKEN
    ? fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}/channels`, {
        headers: { Authorization: `Bot ${BOT_TOKEN}`, 'User-Agent': 'LovePixelsWebsite/1.0' },
        signal: AbortSignal.timeout(4500),
      })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
    : Promise.resolve(null);

  const [widget, channels] = (await Promise.all([widgetPromise, channelsPromise])) as [any, any];
  const widgetMembers: any[] = Array.isArray(widget?.members) ? widget.members : [];
  const onlineCount = typeof widget?.presence_count === 'number' ? widget.presence_count : 0;

  // Build channel lookup with exact @everyone permission filtering (when bot token available)
  const hasFullChannels = Array.isArray(channels);
  const byId = new Map<string, any>();
  if (hasFullChannels) {
    for (const c of channels) {
      if (c?.id) byId.set(String(c.id), c);
    }
  }
  const widgetChannelMap = new Map<string, any>();
  if (Array.isArray(widget?.channels)) {
    for (const wc of widget.channels) {
      if (wc?.id) widgetChannelMap.set(String(wc.id), wc);
    }
  }

  const grouped = new Map<string, any>();
  for (const m of widgetMembers) {
    if (!m?.channel_id) continue;
    const chId = String(m.channel_id);
    const fullCh = byId.get(chId);
    const widgetCh = widgetChannelMap.get(chId);

    let visibility: 'open' | 'locked' = 'open';
    if (hasFullChannels && fullCh) {
      const vis = getVoiceVisibility(fullCh, byId, GUILD_ID);
      if (vis === 'hidden') continue; // Strictly exclude hidden VCs
      visibility = vis;
    }

    let salon = grouped.get(chId);
    if (!salon) {
      salon = {
        id: chId,
        name: fullCh?.name || widgetCh?.name || 'Voice Lounge',
        position: fullCh?.position ?? widgetCh?.position ?? 0,
        userLimit: typeof fullCh?.user_limit === 'number' ? fullCh.user_limit : 0,
        visibility,
        isLocked: visibility === 'locked',
        members: [],
      };
      grouped.set(chId, salon);
    }

    salon.members.push({
      id: String(m.id || salon.members.length),
      username: String(m.username || 'Member'),
      avatar_url: m.avatar_url || 'https://cdn.discordapp.com/embed/avatars/0.png',
      status: m.status || 'online',
      mute: Boolean(m.mute),
      deaf: Boolean(m.deaf),
      self_mute: Boolean(m.self_mute),
      self_deaf: Boolean(m.self_deaf),
    });
  }

  const salons = Array.from(grouped.values()).sort(
    (a, b) => b.members.length - a.members.length || a.position - b.position
  );
  const voiceCount = salons.reduce((sum, s) => sum + s.members.length, 0);

  return {
    onlineCount,
    totalMembers: 0,
    voiceCount,
    salons,
    source: widget ? 'live' : 'fallback',
    lastUpdated: Date.now(),
  };
}

async function fetchCommunityStats() {
  const widgetPromise = fetch(`https://discord.com/api/guilds/${GUILD_ID}/widget.json`, {
    headers: { 'User-Agent': 'LovePixelsWebsite/1.0' },
    signal: AbortSignal.timeout(5000),
  })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);

  const guildPromise = BOT_TOKEN
    ? fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}?with_counts=true`, {
        headers: { Authorization: `Bot ${BOT_TOKEN}`, 'User-Agent': 'LovePixelsWebsite/1.0' },
        signal: AbortSignal.timeout(5000),
      })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
    : fetch(`https://discord.com/api/v10/invites/lovepixel?with_counts=true`, {
        headers: { 'User-Agent': 'LovePixelsWebsite/1.0' },
        signal: AbortSignal.timeout(5000),
      })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);

  const channelsPromise = BOT_TOKEN
    ? fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}/channels`, {
        headers: { Authorization: `Bot ${BOT_TOKEN}`, 'User-Agent': 'LovePixelsWebsite/1.0' },
        signal: AbortSignal.timeout(4500),
      })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
    : Promise.resolve(null);

  const [widget, guildOrInvite, channels] = (await Promise.all([
    widgetPromise,
    guildPromise,
    channelsPromise,
  ])) as [any, any, any];
  const byId = new Map<string, any>();
  if (Array.isArray(channels)) {
    for (const c of channels) {
      if (c?.id) byId.set(String(c.id), c);
    }
  }
  const members = Array.isArray(widget?.members)
    ? widget.members.map((m: any, idx: number) => ({
        id: m.id || `member-${idx}`,
        username: m.username || 'Member',
        discriminator: m.discriminator || '0000',
        avatar_url: m.avatar_url || `https://cdn.discordapp.com/embed/avatars/${idx % 5}.png`,
        status: m.status || 'online',
        channel_id: m.channel_id || null,
        game: m.game || null,
      }))
    : [];

  const onlineCount =
    guildOrInvite?.approximate_presence_count ?? widget?.presence_count ?? 0;
  const totalMembers = guildOrInvite?.approximate_member_count ?? 0;
  // Exclude members in hidden VCs from public voiceCount (open + locked only)
  const voiceCount = members.filter((m: any) => {
    if (!m.channel_id) return false;
    const ch = byId.get(String(m.channel_id));
    if (!ch) return byId.size === 0;
    return getVoiceVisibility(ch, byId, GUILD_ID) !== 'hidden';
  }).length;
  const guildIconHash = guildOrInvite?.icon || guildOrInvite?.guild?.icon;
  const guildIcon = guildIconHash
    ? `https://cdn.discordapp.com/icons/${GUILD_ID}/${guildIconHash}.${String(guildIconHash).startsWith('a_') ? 'gif' : 'png'}?size=128`
    : null;

  return {
    onlineCount,
    totalMembers,
    voiceCount,
    active24hCount: onlineCount,
    members,
    guildName: guildOrInvite?.name || guildOrInvite?.guild?.name || widget?.name || 'LovePixels',
    guildIcon,
    isApproximate: true,
    source: onlineCount > 0 || totalMembers > 0 ? 'live' : 'fallback',
    lastUpdated: Date.now(),
  };
}

async function fetchManagementTeam() {
  const now = Date.now();
  const widget = await fetch(`https://discord.com/api/guilds/${GUILD_ID}/widget.json`, {
    headers: { 'User-Agent': 'LovePixelsWebsite/1.0' },
    signal: AbortSignal.timeout(4000),
  })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null) as any;

  const widgetMembers: any[] = Array.isArray(widget?.members) ? widget.members : [];

  const team = await Promise.all(
    BASELINE_TEAM.map(async (base) => {
      let displayName = base.displayName;
      let username = base.username;
      let avatarUrl = getAvatarUrl(base.id, null, 512);
      let bannerUrl: string | null = null;
      let bannerColor = base.bannerColor;
      let accentColor = base.accentColor;
      let avatarDecorationUrl: string | null = null;
      let livePresence: 'online' | 'idle' | 'dnd' | 'offline' = 'offline';
      let nickname: string | null = null;
      let source: 'live_discord' | 'baseline' = 'baseline';

      if (BOT_TOKEN) {
        const gm = (await fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}/members/${base.id}`, {
          headers: { Authorization: `Bot ${BOT_TOKEN}`, 'User-Agent': 'LovePixelsManagement/1.0' },
          signal: AbortSignal.timeout(5000),
        })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)) as any;

        const gmUser = gm?.user;
        if (gm?.nick) nickname = gm.nick;
        if (gm?.avatar) {
          avatarUrl = `https://cdn.discordapp.com/guilds/${GUILD_ID}/users/${base.id}/avatars/${gm.avatar}.${gm.avatar.startsWith('a_') ? 'gif' : 'png'}?size=512`;
        } else if (gmUser?.avatar) {
          avatarUrl = getAvatarUrl(base.id, gmUser.avatar, 512);
        }
        if (gm?.banner) {
          bannerUrl = `https://cdn.discordapp.com/guilds/${GUILD_ID}/users/${base.id}/banners/${gm.banner}.${gm.banner.startsWith('a_') ? 'gif' : 'png'}?size=1024`;
        }
        const decAsset = gm?.avatar_decoration_data?.asset || gmUser?.avatar_decoration_data?.asset;
        if (decAsset) {
          avatarDecorationUrl = `https://cdn.discordapp.com/avatar-decoration-presets/${decAsset}.png?size=240&passthrough=true`;
        }
        if (gmUser?.username) {
          username = gmUser.username;
          displayName = nickname || gmUser.global_name || gmUser.username;
          source = 'live_discord';
        }
        // Only fetch global /users/{id} if we still need a banner or member lookup missed
        if (!bannerUrl || !gmUser) {
          const user = (await fetch(`https://discord.com/api/v10/users/${base.id}`, {
            headers: { Authorization: `Bot ${BOT_TOKEN}`, 'User-Agent': 'LovePixelsManagement/1.0' },
            signal: AbortSignal.timeout(4000),
          })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null)) as any;
          if (user?.avatar && !gm?.avatar && !gmUser?.avatar) {
            avatarUrl = getAvatarUrl(base.id, user.avatar, 512);
          }
          if (user?.banner && !bannerUrl) {
            bannerUrl = `https://cdn.discordapp.com/banners/${base.id}/${user.banner}.${user.banner.startsWith('a_') ? 'gif' : 'png'}?size=1024`;
          }
          if (!avatarDecorationUrl && user?.avatar_decoration_data?.asset) {
            avatarDecorationUrl = `https://cdn.discordapp.com/avatar-decoration-presets/${user.avatar_decoration_data.asset}.png?size=240&passthrough=true`;
          }
          if (user?.username && !gmUser?.username) {
            username = user.username;
            displayName = nickname || user.global_name || user.username;
            source = 'live_discord';
          }
          if (user?.banner_color) bannerColor = user.banner_color;
          if (user?.accent_color) {
            accentColor = `#${user.accent_color.toString(16).padStart(6, '0')}`;
          }
        }
      }

      const candidateTokens = [
        ...base.matchingTokens,
        username,
        displayName,
        nickname || '',
      ].filter(Boolean);
      const matched = widgetMembers.find((wm) => {
        const raw = wm.username || '';
        const clean = normalizeText(raw);
        if (!clean) return false;
        const words = raw
          .toLowerCase()
          .normalize('NFKD')
          .split(/[^a-z0-9]+/)
          .filter(Boolean);
        return candidateTokens.some((tok) => {
          const ct = normalizeText(tok);
          if (ct.length < 3) return false;
          if (clean === ct) return true;
          return words.includes(ct);
        });
      });
      const liveActivities: any[] = [];
      if (matched) {
        livePresence = matched.status || 'online';
        source = 'live_discord';
        if (!BOT_TOKEN && matched.avatar_url) avatarUrl = matched.avatar_url;
        if (matched.game?.name) {
          liveActivities.push({
            id: `widget-${base.id}`,
            name: String(matched.game.name),
            type: 'PLAYING',
            typeNumber: 0,
            isSpotify: String(matched.game.name).toLowerCase() === 'spotify',
            details: null,
            state: null,
          });
        }
      }

      return {
        ...base,
        displayName,
        username,
        nickname,
        avatarUrl,
        bannerUrl,
        bannerColor,
        accentColor,
        avatarDecorationUrl,
        profileEffectUrl: null,
        profileFrameUrl: null,
        livePresence,
        liveActivities,
        primaryActivity: liveActivities[0] || null,
        source,
        lastUpdated: now,
        diagnostics: {
          avatarState: 'available',
          bannerState: bannerUrl ? 'available' : 'not_provided',
          decorationState: avatarDecorationUrl ? 'available' : 'not_provided',
          effectState: 'not_supported',
          frameState: 'not_provided',
          presenceState: matched ? 'live' : 'offline_default',
          source: matched ? 'live_widget' : BOT_TOKEN ? 'rest_api' : 'baseline',
          lastCacheUpdate: now,
        },
      };
    })
  );

  return { team, source: BOT_TOKEN || widgetMembers.length ? 'live' : 'fallback', lastUpdated: now };
}

async function fetchChannelMessages(channelId: string, limit = 50) {
  if (!CHANNEL_IDS.has(channelId)) {
    return { status: 404, body: { error: 'Channel not found.', messages: [] } };
  }
  if (!BOT_TOKEN) {
    return {
      status: 200,
      body: {
        channelId,
        messages: [],
        source: 'unconfigured',
        error: 'Set DISCORD_BOT_TOKEN in Vercel Environment Variables to display live messages.',
      },
    };
  }

  const res = await fetch(
    `https://discord.com/api/v10/channels/${channelId}/messages?limit=${Math.min(Math.max(limit, 1), 100)}`,
    {
      headers: {
        Authorization: `Bot ${BOT_TOKEN}`,
        'User-Agent': 'LovePixelsWebsite/1.0 (https://discord.gg/lovepixel)',
      },
      signal: AbortSignal.timeout(8000),
    }
  );

  if (!res.ok) {
    console.error(`[Vercel API] Discord channel ${channelId} returned ${res.status}`);
    return {
      status: 200,
      body: {
        channelId,
        messages: [],
        source: 'api',
        error: `Unable to load channel messages right now (HTTP ${res.status}).`,
      },
    };
  }

  const rawList = (await res.json()) as any[];
  const messages = rawList.reverse().map((raw) => {
    const d = new Date(raw.timestamp || Date.now());
    const hh = d.getHours().toString().padStart(2, '0');
    const mm = d.getMinutes().toString().padStart(2, '0');
    const content = raw.content || '';
    const isBridge =
      content.includes('LovePixels Website Bridge') || content.includes('[Website Bridge]');
    return {
      id: raw.id,
      channelId: raw.channel_id,
      author: {
        id: raw.author?.id || '0',
        username: raw.author?.username || 'Member',
        globalName: raw.author?.global_name || null,
        avatar: getAvatarUrl(raw.author?.id || '0', raw.author?.avatar, 128),
        bot: Boolean(raw.author?.bot),
        roleColor: raw.author?.bot ? '#f472b6' : '#d3738b',
      },
      content,
      timestamp: raw.timestamp || new Date().toISOString(),
      timeFormatted: `${hh}:${mm}`,
      editedTimestamp: raw.edited_timestamp || null,
      attachments: (raw.attachments || []).map((a: any) => ({
        id: a.id,
        url: a.url,
        proxyUrl: a.proxy_url || a.url,
        filename: a.filename,
        contentType: a.content_type || null,
        size: a.size || 0,
        width: a.width || null,
        height: a.height || null,
      })),
      embeds: (raw.embeds || []).map((e: any) => ({
        title: e.title || null,
        description: e.description || null,
        url: e.url || null,
        color: e.color || null,
        image: e.image ? { url: e.image.url, proxyUrl: e.image.proxy_url } : null,
        thumbnail: e.thumbnail ? { url: e.thumbnail.url } : null,
        timestamp: e.timestamp || null,
        footer: e.footer ? { text: e.footer.text } : null,
      })),
      isWebsiteBridge: isBridge,
      bridgeMember: null,
    };
  });

  return { status: 200, body: { channelId, messages, source: 'api', error: null } };
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/api';

  try {
    if (path === '/api' || path === '/api/health') {
      return json({ status: 'healthy', timestamp: new Date().toISOString() }, 200, 10);
    }

    if (path === '/api/discord/status') {
      return json(
        {
          status: BOT_TOKEN ? 'connected' : 'unconfigured',
          mode: BOT_TOKEN ? 'rest' : 'widget',
        },
        200,
        20
      );
    }

    if (path === '/api/discord/channels') {
      return json(
        { channels: Object.entries(CHANNELS).map(([key, val]) => ({ key, ...val })) },
        200,
        60
      );
    }

    if (path === '/api/discord/community-stats' || path === '/api/discord/stats') {
      const stats = await fetchCommunityStats();
      return json(stats, 200, 10);
    }

    if (path === '/api/discord/voice-salons') {
      const data = await fetchVoiceSalons();
      return json(data, 200, 6);
    }

    if (path === '/api/discord/management') {
      const data = await fetchManagementTeam();
      return json(data, 200, 10);
    }

    if (path === '/api/discord/presence') {
      const data = await fetchManagementTeam();
      const presence: Record<string, unknown> = {};
      for (const m of data.team) {
        presence[m.id] = {
          presence: m.livePresence,
          activities: m.liveActivities,
          primaryActivity: m.primaryActivity,
          lastUpdated: m.lastUpdated,
        };
      }
      return json({ presence, lastUpdated: data.lastUpdated }, 200, 20);
    }

    const chMatch = path.match(/^\/api\/discord\/channels\/([^/]+)\/messages$/);
    if (chMatch) {
      const rawParam = chMatch[1];
      const byKey = (CHANNELS as Record<string, { id: string }>)[rawParam];
      const channelId = CHANNEL_IDS.has(rawParam) ? rawParam : byKey?.id || '';
      const limit = parseInt(url.searchParams.get('limit') || '50', 10) || 50;
      const result = await fetchChannelMessages(channelId, limit);
      return json(result.body, result.status, result.status === 200 ? 4 : 0);
    }

    if (path === '/api/discord/events') {
      const [stats, mgmt, voice] = await Promise.all([
        fetchCommunityStats(),
        fetchManagementTeam(),
        fetchVoiceSalons(),
      ]);
      const frames = [
        'retry: 12000',
        `data: ${JSON.stringify({
          type: 'status',
          data: {
            state: BOT_TOKEN ? 'connected' : 'unconfigured',
            error: BOT_TOKEN ? null : 'DISCORD_BOT_TOKEN is not configured in Vercel.',
          },
        })}`,
        '',
        `data: ${JSON.stringify({ type: 'community:stats', data: stats })}`,
        '',
        `data: ${JSON.stringify({ type: 'management:team', data: mgmt.team })}`,
        '',
        `data: ${JSON.stringify({ type: 'voice:salons', data: voice })}`,
        '',
        '',
      ].join('\n');
      return new Response(frames, {
        status: 200,
        headers: {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    if (path === '/api/auth/config-status') {
      return json({ configured: false }, 200, 60);
    }

    if (path === '/api/auth/me') {
      return json({ authenticated: false, user: null }, 200, 0);
    }

    if (path === '/api/discord/diagnostics') {
      return json({ error: 'Administrator access required.' }, 403, 0);
    }

    return json({ error: 'Endpoint not found.' }, 404, 0);
  } catch (err) {
    console.error('[Vercel API] Request failed:', err instanceof Error ? err.message : err);
    return json({ error: 'Service temporarily unavailable.' }, 500, 0);
  }
}

export async function POST(): Promise<Response> {
  return json(
    { error: 'Interactive write endpoints require the full Node/SQLite backend server.' },
    503,
    0
  );
}
