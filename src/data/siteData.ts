export interface SiteStats {
  membersCount: string;
  membersSubtext: string;
  onlineDailyAverage: string;
  eventsHosted: string;
  eventsSubtext: string;
  totalRewardsDistributed: string;
  verifiedWinnersCount: string;
  successfulPayoutRate: string;
  eventsRewardedCount: string;
}

export interface NavLink {
  label: string;
  path: string;
  badge?: string;
}

export const SITE_CONFIG = {
  name: "LovePixels",
  tagline: "Where strangers become memories.",
  subtagline: "A soft, luxurious Discord community. Quiet nights, creative circles, and rewarded presence.",
  discordInviteUrl: "https://discord.gg/lovepixel",
  discordGuildId: "1498650220215664781",
  adminMessage: `"Thank you for bringing your energy, creativity, and presence to LovePixels. Every reward paid and every quiet evening spent together is a token of our appreciation for making this room feel like home."`,
  adminSignoff: "— LovePixels Staff & Caretakers Team",
  establishedYear: "2025",
  currentYear: "2026",
  stats: {
    membersCount: "3.5k+",
    membersSubtext: "and blooming",
    onlineDailyAverage: "700+",
    eventsHosted: "100+",
    eventsSubtext: "since 2025",
    totalRewardsDistributed: "₹84,000+",
    verifiedWinnersCount: "48+",
    successfulPayoutRate: "100%",
    eventsRewardedCount: "34+",
  } as SiteStats,
  navLinks: [
    { label: "Home", path: "/" },
    { label: "Community", path: "/community" },
    { label: "Staff", path: "/staff" },
    { label: "Events", path: "/events" },
    { label: "Partners", path: "/partners" },
    { label: "Payouts", path: "/payouts" },
    { label: "Gallery", path: "/gallery" },
  ] as NavLink[],
  socials: {
    discord: "https://discord.gg/lovepixel",
    instagram: "https://instagram.com/lovepixel.community",
    contactEmail: "care@lovepixels.gg",
  }
};
