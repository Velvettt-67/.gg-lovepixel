import React from 'react';
import { ShieldCheck, Radio, Users, RefreshCw } from 'lucide-react';
import { ShiningText } from '../ui/ShiningText';

interface ManagementHeroProps {
  totalLeaders: number;
  activeLeadersCount: number;
  lastUpdated?: number;
  isRefreshing?: boolean;
  onRefresh?: () => void;
}

export const ManagementHero: React.FC<ManagementHeroProps> = ({
  totalLeaders,
  activeLeadersCount,
  lastUpdated,
  isRefreshing = false,
  onRefresh,
}) => {
  const updatedText = lastUpdated
    ? new Date(lastUpdated).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '';
  return (
    <section className="relative text-center max-w-4xl mx-auto mb-16 sm:mb-24 pt-8">
      {/* Soft Blush & Warm Champagne Atmospheric Halos */}
      <div
        className="absolute -top-16 left-1/3 -translate-x-1/2 w-96 h-96 bg-[#f2d0d8]/35 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -top-16 right-1/3 translate-x-1/2 w-96 h-96 bg-[#f2dfc0]/35 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10">
        {/* Eyebrow Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#fae9ed] border border-[#e6c5cc] text-xs font-semibold uppercase tracking-widest text-[#9c3f57] mb-6 shadow-2xs">
          <ShieldCheck className="w-3.5 h-3.5 text-[#9c3f57]" />
          <span>Verified Discord Leadership</span>
        </div>

        {/* Section Heading */}
        <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl text-[#2d1b22] font-normal tracking-normal mb-5 leading-[1.08]">
          <ShiningText variant="rose">Meet the People Behind LovePixels</ShiningText>
        </h1>

        {/* Welcoming Description */}
        <p className="font-editorial text-lg sm:text-2xl text-[#5c434d] leading-relaxed max-w-2xl mx-auto mb-8">
          The creators, caretakers, and coordinators who shape our sanctuary. Connected directly to live Discord identities and genuine presence.
        </p>

        {/* Live Presence Summary Pill */}
        <div className="inline-flex flex-wrap items-center justify-center gap-3 px-5 py-2 rounded-full bg-white/85 border border-[#e3c3c9] backdrop-blur-md shadow-xs text-xs text-[#5c434d]">
          <div className="flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-[#2f5d4b]" />
            <span className="font-semibold text-[#2d1b22]">
              {activeLeadersCount} of {totalLeaders}
            </span>
            <span>Leaders Active Now</span>
          </div>
          <span className="text-[#d6bec3] hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5 text-[#8d6b38]">
            <Users className="w-3.5 h-3.5 text-[#c49a5c]" />
            <span>Official Discord Hierarchy</span>
          </div>
          {updatedText && (
            <>
              <span className="text-[#d6bec3] hidden sm:inline">•</span>
              <span className="text-[#6e515c] tabular-nums">{updatedText}</span>
            </>
          )}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-1 rounded-full hover:bg-[#fae9ed] text-[#9c3f57] transition-colors"
              title="Refresh live profiles"
              aria-label="Refresh live profiles"
            >
              <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
