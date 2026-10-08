import React, { useState } from 'react';
import { ArrowUpRight, Sparkles, Calendar, Clock, MapPin, Users } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteData';
import { EVENTS_DATA, PAST_EVENTS_ARCHIVE } from '../data/eventsData';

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
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f8e5eb] border border-[#e8a8b8]/30 text-xs font-semibold uppercase tracking-widest text-[#9a3b54] mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#d3738b]" />
          <span>Calendar & Evenings</span>
        </div>

        <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-[#2c0e18] font-normal tracking-tight mb-6">
          Evenings worth clearing your night for.
        </h1>

        <p className="font-editorial text-xl sm:text-2xl text-[#6e4d58] leading-relaxed">
          LovePixels hosts regular listening rooms, salons, gaming nights, and prize events. Capped participant slots ensure intimate community vibes.
        </p>
      </section>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
              selectedCategory === cat
                ? 'bg-[#b54a67] text-white shadow-sm'
                : 'bg-white/80 text-[#5e3845] hover:bg-[#f8e5eb] border border-[#e8a8b8]/30'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Featured Upcoming Events Roster */}
      <section className="mb-24">
        {filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className="group rounded-3xl overflow-hidden bg-white/70 backdrop-blur-md border border-[#e8a8b8]/30 shadow-sm hover:shadow-xl hover:border-[#d3738b]/40 transition-all duration-300 flex flex-col"
              >
                {/* Event Hero Artwork */}
                <div className="relative aspect-[16/9] overflow-hidden bg-[#1c0b12]">
                  <img
                    src={event.image}
                    alt={event.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  
                  {/* Category Badge */}
                  <div className="absolute top-4 left-4">
                    <span className="px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-black/50 backdrop-blur-md border border-white/20">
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
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#8b495d] font-medium mb-3">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#b54a67]" />
                        <span>{event.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#b54a67]" />
                        <span>{event.time}</span>
                      </div>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl text-[#2c0e18] mb-3">
                      {event.title}
                    </h3>

                    <p className="font-editorial text-base text-[#6e4d58] leading-relaxed mb-6">
                      {event.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#e8a8b8]/20 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-[#5e3845]">
                      <MapPin className="w-3.5 h-3.5 text-[#b54a67]" />
                      <span>{event.location}</span>
                    </div>

                    <a
                      href={SITE_CONFIG.discordInviteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#b54a67] to-[#d3738b] hover:shadow-md transition-all"
                      data-cursor-text="RSVP"
                    >
                      <span>RSVP via Discord</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4 bg-white/60 rounded-3xl border border-[#e8a8b8]/30 max-w-lg mx-auto">
            <Calendar className="w-10 h-10 text-[#d3738b] mx-auto mb-3" />
            <h3 className="font-display text-2xl text-[#2c0e18] mb-2">
              No events scheduled in this category
            </h3>
            <p className="font-editorial text-base text-[#6e4d58]">
              New salons and listening rooms are posted every Sunday evening in #events on Discord.
            </p>
          </div>
        )}
      </section>

      {/* Past Events & Seasonal Galas Archive */}
      <section className="mb-24">
        <div className="p-8 sm:p-12 rounded-[32px] bg-white/70 backdrop-blur-md border border-[#e8a8b8]/30 shadow-sm">
          <div className="max-w-xl mb-8">
            <span className="text-xs uppercase font-semibold tracking-wider text-[#9a3b54]">
              PAST SALONS & ARCHIVES
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-[#2c0e18] mt-1 mb-2">
              Seasonal Retrospective
            </h2>
            <p className="font-editorial text-base text-[#6e4d58]">
              A glance at community galas and prize payouts completed in previous quarters.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PAST_EVENTS_ARCHIVE.map((past, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-[#faf6f2] border border-[#e8a8b8]/30 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#8b495d] mb-2 font-medium">
                    <span>{past.category}</span>
                    <span>{past.date}</span>
                  </div>
                  <h3 className="font-display text-xl text-[#2c0e18] mb-2">{past.title}</h3>
                  <p className="font-editorial text-sm text-[#6e4d58] leading-relaxed">
                    {past.recap}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-[#e8a8b8]/20 flex items-center justify-between text-xs">
                  <span className="text-[#5e3845]">Grants Awarded:</span>
                  <span className="font-bold text-[#b54a67]">{past.payoutDisbursed}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Host a Salon CTA */}
      <section className="text-center max-w-2xl mx-auto">
        <h3 className="font-display text-3xl text-[#2c0e18] mb-3">
          Have an idea for a listening room or salon?
        </h3>
        <p className="font-editorial text-lg text-[#6e4d58] mb-6">
          Members can propose and curate community evenings in ・🍁┆media or by connecting directly with any server caretaker.
        </p>
        <a
          href={SITE_CONFIG.discordInviteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white bg-[#b54a67] hover:bg-[#9a3b54] transition-all"
        >
          <span>Propose an Evening on Discord</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </section>
    </div>
  );
};
