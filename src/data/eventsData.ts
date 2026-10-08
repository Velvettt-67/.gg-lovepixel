export interface CommunityEvent {
  id: string;
  title: string;
  category: "Listening Room" | "Creative Salon" | "Film Club" | "Gaming Night" | "Seasonal Gala";
  date: string;
  time: string;
  location: string;
  description: string;
  image: string;
  status: "Upcoming" | "Active" | "Archived";
  attendees: string;
}

export const EVENTS_DATA: CommunityEvent[] = [
  {
    id: "event-01",
    title: "Midsummer Night Ambient Salon",
    category: "Listening Room",
    date: "Saturday, Oct 17",
    time: "21:00 IST / 15:30 UTC",
    location: "🎵 Music VC & Salons",
    description: "An intimate listening circle of slow tape loops, Japanese ambient vinyls, and late-night reflection.",
    image: "/assets/events/creative-salon.jpg",
    status: "Upcoming",
    attendees: "42 RSVP'd"
  },
  {
    id: "event-02",
    title: "Quarterly 35mm & Floral Photo Salon",
    category: "Creative Salon",
    date: "Wednesday, Oct 21",
    time: "20:30 IST / 15:00 UTC",
    location: "🌸 voice-salon-1 & ・🍁┆media",
    description: "Community showcase of seasonal film scans, botanical macros, and delicate color grading critique.",
    image: "/assets/flowers/peony-macro.jpg",
    status: "Upcoming",
    attendees: "35 RSVP'd"
  },
  {
    id: "event-03",
    title: "Ghibli Film Club: Whisper of the Heart",
    category: "Film Club",
    date: "Sunday, Oct 25",
    time: "22:00 IST / 16:30 UTC",
    location: "☕ chill-lounge Screen 01",
    description: "Synchronized film stream followed by quiet discussion on craftsmanship, writing, and dreams.",
    image: "/assets/events/film-night.jpg",
    status: "Upcoming",
    attendees: "68 RSVP'd"
  },
  {
    id: "event-04",
    title: "Cherry Grove Cozy Minecraft Build Salon",
    category: "Gaming Night",
    date: "Friday, Nov 02",
    time: "21:30 IST / 16:00 UTC",
    location: "🎮 gaming-vc-hub",
    description: "Collaborative community realm expansion creating an ethereal botanical garden and teahouse sanctuary.",
    image: "/assets/events/game-salon.jpg",
    status: "Upcoming",
    attendees: "29 RSVP'd"
  }
];

export const PAST_EVENTS_ARCHIVE = [
  {
    title: "Spring Equinox Creative Awards",
    category: "Seasonal Gala",
    date: "Spring 2026",
    payoutDisbursed: "₹25,000",
    recap: "Celebrated 18 community artists across photography, short poetry, and soundtrack curation."
  },
  {
    title: "Lofi Beats & Silent Study Marathon",
    category: "Listening Room",
    date: "Winter 2025",
    payoutDisbursed: "₹15,000",
    recap: "Over 72 hours of uninterrupted ambient focus rooms with rotating community DJs."
  }
];
