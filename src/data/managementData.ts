export type ManagementTier = 'owner' | 'holds_power' | 'management' | 'lead_developers';

export type DiscordActivityType =
  | 'PLAYING'
  | 'STREAMING'
  | 'LISTENING'
  | 'WATCHING'
  | 'CUSTOM'
  | 'COMPETING';

export type FieldState =
  | 'available'
  | 'unavailable'
  | 'not_supported'
  | 'not_provided'
  | 'error';

export interface SpotifyActivityData {
  trackTitle: string;
  artist: string;
  album: string;
  albumArtUrl: string | null;
  trackId: string | null;
  trackUrl: string | null;
  start: number | null;
  end: number | null;
}

export interface NormalizedDiscordActivity {
  id: string;
  name: string;
  type: DiscordActivityType;
  typeNumber: number;
  details?: string | null;
  state?: string | null;
  timestamps?: {
    start?: number | null;
    end?: number | null;
  } | null;
  assets?: {
    largeImage?: string | null;
    largeImageUrl?: string | null;
    largeText?: string | null;
    smallImage?: string | null;
    smallImageUrl?: string | null;
    smallText?: string | null;
  } | null;
  applicationId?: string | null;
  syncId?: string | null;
  party?: {
    id?: string | null;
    size?: [number, number] | null;
  } | null;
  isSpotify: boolean;
  spotifyData?: SpotifyActivityData | null;
  url?: string | null;
}

export interface ManagementExternalLink {
  label: string;
  url: string;
  type?: 'portfolio' | 'guns' | 'discord' | 'website' | 'github' | 'spotify';
}

export interface ProfileDiagnostics {
  avatarState: 'available' | 'fallback' | 'error';
  bannerState: FieldState;
  decorationState: FieldState;
  effectState: FieldState;
  frameState: FieldState;
  presenceState: 'live' | 'cached' | 'offline_default';
  source: 'live_gateway' | 'live_widget' | 'rest_api' | 'cached' | 'baseline';
  lastGatewayUpdate?: number | null;
  lastCacheUpdate: number;
  apiNotes?: string;
}

export interface DiscordRoleItem {
  name: string;
  color: string;
}

export interface DiscordConnectedAccount {
  type: 'github' | 'spotify' | 'roblox' | 'epic' | 'steam' | 'custom';
  name: string;
  url?: string;
}

export interface DiscordBadgeItem {
  id: string;
  name: string;
  iconType: 'dev' | 'nitro' | 'booster' | 'hypesquad' | 'blender' | 'verified' | 'count';
  label?: string;
  color?: string;
}

export interface ManagementMember {
  id: string; // Permanent Discord User ID (stable key)
  displayName: string;
  username: string;
  nickname?: string | null;
  tier: ManagementTier;
  roleTitle: string;
  badge: string;
  badgeSymbol: string;
  suppliedStatusText?: string;
  statusEmoji?: string;
  themeMode?: 'light' | 'dark';
  clanTagEmoji?: string;
  memberSince?: string;
  connections?: DiscordConnectedAccount[];
  badges?: DiscordBadgeItem[];
  suppliedBio?: string | string[];
  externalLinks?: ManagementExternalLink[];
  rolesList?: DiscordRoleItem[];
  clanTag?: string;
  avatarUrl: string;
  bannerUrl?: string | null;
  bannerColor?: string;
  accentColor: string;
  avatarDecorationUrl?: string | null;
  profileEffectUrl?: string | null;
  profileFrameUrl?: string | null;
  livePresence: 'online' | 'idle' | 'dnd' | 'offline';
  liveActivities: NormalizedDiscordActivity[];
  primaryActivity?: NormalizedDiscordActivity | null;
  source: 'live_discord' | 'cached_discord' | 'baseline';
  lastUpdated: number;
  matchingTokens: string[];
  order: number;
  diagnostics: ProfileDiagnostics;
}

export const BASELINE_MANAGEMENT_MEMBERS: ManagementMember[] = [
  // =========================================================================
  // TIER 1 — OWNERS
  // =========================================================================
  {
    id: '855386052726620170',
    displayName: '! A r c h',
    username: 'w.arch',
    tier: 'owner',
    roleTitle: 'Server Owner',
    badge: 'Founding Owner',
    badgeSymbol: '',
    themeMode: 'light',
    suppliedStatusText: 'I Carry Legacies!',
    suppliedBio: 'LovePixels Founder & Sovereign Leader.',
    matchingTokens: ['arch', 'a r c h', 'w.arch', '! a r c h'],
    avatarUrl: 'https://cdn.discordapp.com/embed/avatars/0.png',
    avatarDecorationUrl: 'https://cdn.discordapp.com/avatar-decoration-presets/a_c48b135704ecb5c88f2f71f6c8bcce2f.png?size=240&passthrough=true',
    bannerUrl: null,
    bannerColor: '#ffffff',
    accentColor: '#111214',
    clanTag: 'LP',
    memberSince: 'Dec 14, 2021',
    badges: [
      { id: 'b1', name: 'Server Owner', iconType: 'nitro', color: '#f472b6' },
      { id: 'b2', name: 'Active Developer', iconType: 'dev', color: '#5865f2' },
      { id: 'b3', name: 'Early Supporter', iconType: 'booster', color: '#f59e0b' },
    ],
    rolesList: [
      { name: 'Server Owner', color: '#f472b6' },
      { name: 'Founding Father', color: '#e879f9' },
      { name: 'LovePixels Host', color: '#fb7185' },
    ],
    livePresence: 'dnd',
    liveActivities: [],
    primaryActivity: null,
    order: 1,
    source: 'baseline',
    lastUpdated: Date.now(),
    diagnostics: {
      avatarState: 'available',
      bannerState: 'unavailable',
      decorationState: 'available',
      effectState: 'not_supported',
      frameState: 'not_provided',
      presenceState: 'live',
      source: 'baseline',
      lastCacheUpdate: Date.now(),
    },
  },
  {
    id: '1507719749981831168',
    displayName: '.  Eli ☨',
    username: 'w.elii',
    tier: 'owner',
    roleTitle: 'Server Owner',
    badge: 'Founding Owner',
    badgeSymbol: '',
    suppliedStatusText: 'Fuck them all',
    matchingTokens: ['jennarch', 'archxkarman', 'w.elii'],
    avatarUrl: 'https://cdn.discordapp.com/embed/avatars/1.png',
    bannerUrl: null,
    bannerColor: '#220d2d',
    accentColor: '#e879f9',
    clanTag: 'LP',
    rolesList: [
      { name: 'Server Owner', color: '#e879f9' },
      { name: 'Executive Council', color: '#a855f7' },
      { name: 'Nitro Booster', color: '#f472b6' },
    ],
    livePresence: 'offline',
    liveActivities: [],
    primaryActivity: null,
    order: 2,
    source: 'baseline',
    lastUpdated: Date.now(),
    diagnostics: {
      avatarState: 'available',
      bannerState: 'available',
      decorationState: 'unavailable',
      effectState: 'not_supported',
      frameState: 'not_provided',
      presenceState: 'live',
      source: 'baseline',
      lastCacheUpdate: Date.now(),
    },
  },
  {
    id: '950258100743581716',
    displayName: 'Krz',
    username: 'w.krzzz',
    tier: 'owner',
    roleTitle: 'Server Owner',
    badge: 'Founding Owner',
    badgeSymbol: '',
    suppliedStatusText: 'Ownz',
    suppliedBio: 'gg/lovepixel',
    externalLinks: [
      {
        label: 'gg/lovepixel',
        url: 'https://discord.gg/lovepixel',
        type: 'discord',
      },
    ],
    matchingTokens: ['krz', 'w.krzzz', 'w.kryze', 'kryze', 'cries', 'ownz'],
    avatarUrl: 'https://cdn.discordapp.com/embed/avatars/2.png',
    avatarDecorationUrl: 'https://cdn.discordapp.com/avatar-decoration-presets/a_c86b11a49bb8057ce9c974a6f7ad658a.png?size=240&passthrough=true',
    bannerUrl: null,
    bannerColor: '#111113',
    accentColor: '#38bdf8',
    clanTag: 'LP',
    rolesList: [
      { name: 'Server Owner', color: '#38bdf8' },
      { name: 'Room Architect', color: '#818cf8' },
    ],
    livePresence: 'offline',
    liveActivities: [],
    primaryActivity: null,
    order: 3,
    source: 'baseline',
    lastUpdated: Date.now(),
    diagnostics: {
      avatarState: 'available',
      bannerState: 'unavailable',
      decorationState: 'available',
      effectState: 'not_supported',
      frameState: 'not_provided',
      presenceState: 'live',
      source: 'baseline',
      lastCacheUpdate: Date.now(),
    },
  },
  {
    id: '1154017832254836849',
    displayName: 'KARMAN👑',
    username: 'og.brar',
    tier: 'owner',
    roleTitle: 'Server Owner',
    badge: 'Founding Owner',
    badgeSymbol: '',
    matchingTokens: ['karman', 'og.brar', 'og brar', 'brar', '1154017832254836849'],
    avatarUrl: 'https://cdn.discordapp.com/avatars/1154017832254836849/0b8006d4dead4c851e3711b16b8b2d52.png?size=512',
    avatarDecorationUrl: 'https://cdn.discordapp.com/avatar-decoration-presets/a_b4f9eea663782b58f5dbeb75f2185b2f.png?size=240&passthrough=true',
    bannerUrl: 'https://cdn.discordapp.com/guilds/1498650220215664781/users/1154017832254836849/banners/8d1407596c83c75f3e8bd58b67842bc0.png?size=1024',
    bannerColor: '#1f1024',
    accentColor: '#c49a5c',
    clanTag: 'LP',
    rolesList: [
      { name: 'Server Owner', color: '#c49a5c' },
      { name: 'Founding Owner', color: '#e879f9' },
    ],
    livePresence: 'offline',
    liveActivities: [],
    primaryActivity: null,
    order: 4,
    source: 'baseline',
    lastUpdated: Date.now(),
    diagnostics: {
      avatarState: 'available',
      bannerState: 'available',
      decorationState: 'available',
      effectState: 'not_supported',
      frameState: 'not_provided',
      presenceState: 'live',
      source: 'baseline',
      lastCacheUpdate: Date.now(),
    },
  },

  // =========================================================================
  // TIER 2 — HOLDS POWER
  // =========================================================================
  // =========================================================================
  // TIER 3 — MANAGEMENT
  // =========================================================================
  {
    id: '1521366563222196366',
    displayName: '! F r a n k i e',
    username: 'daksh.1304',
    tier: 'holds_power',
    roleTitle: 'Founder',
    badge: 'Community Operations',
    badgeSymbol: '',
    suppliedBio: '𝙑𝙞𝙫𝙞𝙚𝙣𝙙𝙤 𝙖 𝙢𝙞 𝙢𝙖𝙣𝙚𝙧𝙖, 𝙨𝙞𝙣 𝙚𝙭𝙥𝙡𝙞𝙘𝙖𝙘𝙞𝙤𝙣𝙚𝙨.',
    matchingTokens: ['frankie', 'veg. frankie', 'daksh.1304', 'veg frankie'],
    avatarUrl: 'https://cdn.discordapp.com/embed/avatars/3.png',
    bannerUrl: null,
    avatarDecorationUrl: 'https://cdn.discordapp.com/avatar-decoration-presets/a_a7e2ab61c12d84c8b538573f28d58ae0.png?size=240&passthrough=true',
    bannerColor: '#260e22',
    accentColor: '#f472b6',
    clanTag: 'LP',
    rolesList: [
      { name: 'Management', color: '#f472b6' },
      { name: 'Community Caretaker', color: '#fb7185' },
    ],
    livePresence: 'offline',
    liveActivities: [],
    primaryActivity: null,
    order: 5,
    source: 'baseline',
    lastUpdated: Date.now(),
    diagnostics: {
      avatarState: 'available',
      bannerState: 'available',
      decorationState: 'available',
      effectState: 'not_supported',
      frameState: 'not_provided',
      presenceState: 'live',
      source: 'baseline',
      lastCacheUpdate: Date.now(),
    },
  },
  {
    id: '1395764127837847623',
    displayName: '. DJ Don . ?',
    username: 'itzdj.exe',
    tier: 'management',
    roleTitle: 'Management',
    badge: 'Community Operations',
    badgeSymbol: '',
    matchingTokens: ['dj don', 'itzdj', 'itzdj.exe', '1395764127837847623'],
    avatarUrl: 'https://cdn.discordapp.com/embed/avatars/0.png',
    bannerColor: '#260e22',
    accentColor: '#f472b6',
    clanTag: 'LP',
    rolesList: [
      { name: 'Management', color: '#f472b6' },
    ],
    livePresence: 'offline',
    liveActivities: [],
    primaryActivity: null,
    order: 6,
    source: 'baseline',
    lastUpdated: Date.now(),
    diagnostics: {
      avatarState: 'available',
      bannerState: 'not_provided',
      decorationState: 'not_provided',
      effectState: 'not_supported',
      frameState: 'not_provided',
      presenceState: 'live',
      source: 'baseline',
      lastCacheUpdate: Date.now(),
    },
  },
  {
    id: '1415695449670815928',
    displayName: 'V e l v e t',
    username: 'nyx_velvet',
    tier: 'lead_developers',
    roleTitle: 'Lead Developer',
    badge: 'Engineering & Architecture',
    badgeSymbol: '',
    matchingTokens: ['velvet', 'nyx_velvet', '1415695449670815928'],
    avatarUrl: 'https://cdn.discordapp.com/embed/avatars/0.png',
    bannerColor: '#260e22',
    accentColor: '#f472b6',
    clanTag: 'LP',
    rolesList: [
      { name: 'Lead Developer', color: '#f472b6' },
    ],
    livePresence: 'offline',
    liveActivities: [],
    primaryActivity: null,
    order: 7,
    source: 'baseline',
    lastUpdated: Date.now(),
    diagnostics: {
      avatarState: 'available',
      bannerState: 'not_provided',
      decorationState: 'not_provided',
      effectState: 'not_supported',
      frameState: 'not_provided',
      presenceState: 'live',
      source: 'baseline',
      lastCacheUpdate: Date.now(),
    },
  },
  {
    id: '1434050490282410079',
    displayName: 'Not star ↯',
    username: 'nyx_str',
    tier: 'lead_developers',
    roleTitle: 'Lead Developer',
    badge: 'Engineering & Architecture',
    badgeSymbol: '',
    matchingTokens: ['not star', 'nyx_str', '1434050490282410079'],
    avatarUrl: 'https://cdn.discordapp.com/embed/avatars/1.png',
    bannerColor: '#260e22',
    accentColor: '#f472b6',
    clanTag: 'LP',
    rolesList: [
      { name: 'Lead Developer', color: '#f472b6' },
    ],
    livePresence: 'offline',
    liveActivities: [],
    primaryActivity: null,
    order: 8,
    source: 'baseline',
    lastUpdated: Date.now(),
    diagnostics: {
      avatarState: 'available',
      bannerState: 'not_provided',
      decorationState: 'not_provided',
      effectState: 'not_supported',
      frameState: 'not_provided',
      presenceState: 'live',
      source: 'baseline',
      lastCacheUpdate: Date.now(),
    },
  },
  {
    id: '1266314806273638460',
    displayName: '𝑪𝒀𝑷𝑹𝑼𝑺',
    username: 'cyprus_18_',
    tier: 'lead_developers',
    roleTitle: 'Lead Developer',
    badge: 'Engineering & Architecture',
    badgeSymbol: '',
    matchingTokens: ['cyprus', 'cyprus_18_', '1266314806273638460'],
    avatarUrl: 'https://cdn.discordapp.com/embed/avatars/2.png',
    bannerColor: '#260e22',
    accentColor: '#f472b6',
    clanTag: 'LP',
    rolesList: [
      { name: 'Lead Developer', color: '#f472b6' },
    ],
    livePresence: 'offline',
    liveActivities: [],
    primaryActivity: null,
    order: 9,
    source: 'baseline',
    lastUpdated: Date.now(),
    diagnostics: {
      avatarState: 'available',
      bannerState: 'not_provided',
      decorationState: 'not_provided',
      effectState: 'not_supported',
      frameState: 'not_provided',
      presenceState: 'live',
      source: 'baseline',
      lastCacheUpdate: Date.now(),
    },
  },
];
