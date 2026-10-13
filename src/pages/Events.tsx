import React, { useState } from 'react';
import { ArrowUpRight, Calendar, Clock, MapPin, Users } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteData';
import { EVENTS_DATA, PAST_EVENTS_ARCHIVE } from '../data/eventsData';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { ShiningText } from '../components/ui/ShiningText';

export const Events: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Listening Room', 'Creative Salon', 'Film Club', 'Gaming Night'];

  const filteredEvents =
    selectedCategory === 'All'
      ? EVENTS_DATA
      : EVENTS_DATA.filter((e) => e.category === selectedCategory);

  return (
    <div className="w-full pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Editorial Header */}
      <section className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
        <div className="inline-flex items-center px-4 py-1.5 rounded-full liquid-glass-rose text-xs font-semibold uppercase tracking-widest text-[#f472b6] mb-4">
          <span>Calendar & Evenings</span>
        </div>

        <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-[#fdf2f4] font-normal tracking-tight mb-6">
          <ShiningText variant="rose">Evenings worth clearing your night for.</ShiningText>
        </h1>

        <p className="font-editorial text-xl sm:text-2xl text-[#d8afbf] leading-relaxed">
          LovePixels hosts regular listening rooms, salons, gaming nights, and prize events. Capped participant slots ensure intimate community vibes.
        </p>
      </section>

      {/* Category Filter Pills with Liquid Glass */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
              selectedCategory === cat
                ? cat === 'Listening Room'
                  ? 'bg-gradient-to-r from-sky-600 via-[#b54a67] to-[#d3738b] text-white shadow-md'
                  : 'bg-gradient-to-r from-[#b54a67] to-[#d3738b] text-white shadow-md'
                : 'bg-[#1a0a19]/80 border border-[#e8a8b8]/20 text-[#d8afbf] hover:text-[#fdf2f4] hover:border-[#f472b6]/40'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Featured Upcoming Events Roster with Spotlight Cards */}
      <section className="mb-24">
        {filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredEvents.map((event) => (
              <SpotlightCard
                key={event.id}
                spotlightColor="rgba(244, 114, 182, 0.16)"
                borderColor="rgba(232, 168, 184, 0.45)"
                className="group rounded-3xl overflow-hidden bg-[#180817]/90 border border-[#e8a8b8]/25 shadow-xl hover:border-[#f472b6]/45 hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                {/* Event Hero Artwork */}
                <div className="relative aspect-[16/9] overflow-hidden bg-[#1c0b12]">
                  <img
                    src={event.image}
                    alt={event.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  
                  {/* Category Badge with Liquid Glass */}
                  <div className="absolute top-4 left-4">
                    <span className="px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-white liquid-glass-dark">
                      {event.category}
                    </span>
                  </div>

                  {/* Attendees */}
                  <div className="absolute bottom-4 left-4 text-xs font-medium text-white flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#f7cad5]" />
                    <span>{event.attendees}</span>
                  </div>
                </div>

                {/* Event Details Content */}
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#f472b6] font-semibold mb-3">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#f472b6]" />
                        <span>{event.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#f472b6]" />
                        <span>{event.time}</span>
                      </div>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl text-[#fdf2f4] mb-3">
                      {event.title}
                    </h3>

                    <p className="font-editorial text-base text-[#d8afbf] leading-relaxed mb-6">
                      {event.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#e8a8b8]/20 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-[#d8afbf] font-medium">
                      <MapPin className="w-3.5 h-3.5 text-[#f472b6]" />
                      <span>{event.location}</span>
                    </div>

                    <a
                      href={SITE_CONFIG.discordInviteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#b54a67] via-[#d3738b] to-[#b54a67] shadow-md hover:shadow-lg hover:shadow-[#b54a67]/30 transition-all hover:scale-105 active:scale-95"
                      data-cursor-text="RSVP"
                    >
                      <span>RSVP via Discord</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4 bg-[#180817]/80 rounded-3xl border border-[#e8a8b8]/20 max-w-lg mx-auto shadow-lg">
            <Calendar className="w-10 h-10 text-[#d3738b] mx-auto mb-3" />
            <h3 className="font-display text-2xl text-[#fdf2f4] mb-2">
              No events scheduled in this category
            </h3>
            <p className="font-editorial text-base text-[#d8afbf]">
              New salons and listening rooms are posted every Sunday evening in #events on Discord.
            </p>
          </div>
        )}
      </section>

      {/* Past Events & Seasonal Galas Archive with Liquid Glass */}
      <section className="mb-24">
        <div className="p-8 sm:p-12 rounded-[32px] bg-[#160718]/80 border border-[#e8a8b8]/20 backdrop-blur-md shadow-xl">
          <div className="max-w-xl mb-8">
            <span className="text-xs uppercase font-semibold tracking-wider text-[#f472b6]">
              PAST SALONS & ARCHIVES
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-[#fdf2f4] mt-1 mb-2">
              Seasonal Retrospective
            </h2>
            <p className="font-editorial text-base text-[#d8afbf]">
              A glimpse back into our recent intimate listening sessions and salon winners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PAST_EVENTS_ARCHIVE.map((past, i) => (
              <SpotlightCard
                key={i}
                spotlightColor="rgba(244, 114, 182, 0.12)"
                borderColor="rgba(232, 168, 184, 0.4)"
                className="p-6 rounded-2xl bg-[#220d20]/80 border border-[#e8a8b8]/20 hover:border-[#f472b6]/40 shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] uppercase font-semibold tracking-wider text-[#f472b6] bg-[#2f122c] border border-[#e8a8b8]/20 px-2.5 py-1 rounded-full">
                      {past.date} • {past.category}
                    </span>
                    <span className="text-xs font-bold text-[#f472b6]">
                      {past.payoutDisbursed} Disbursed
                    </span>
                  </div>
                  <h3 className="font-display text-xl text-[#fdf2f4] mb-2">{past.title}</h3>
                  <p className="font-editorial text-sm text-[#d8afbf] leading-relaxed">
                    {past.recap}
                  </p>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
