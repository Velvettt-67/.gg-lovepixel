import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowUpRight, Heart, HelpCircle } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteData';
import { CircularLogo } from '../navigation/CircularLogo';
import { useSupportModal } from '../../hooks/useSupportModal';
import { FairyLightStrand, MiniSnowman } from '../holiday/HolidayAccents';
import { isHolidaySeason } from '../holiday/holidayUtils';

export const Footer: React.FC = () => {
  const { openSupport } = useSupportModal();
  const holidayActive = isHolidaySeason();

  return (
    <footer className="relative bg-gradient-to-b from-[#33222b] via-[#271b22] to-[#1e141a] text-[#f9f2f0] pt-20 pb-12 overflow-hidden">
      {/* Soft snow-drift top horizon curve blending smoothly from cream canvas */}
      <div className="absolute top-0 inset-x-0 pointer-events-none select-none overflow-hidden leading-none" aria-hidden="true">
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="w-full h-9 sm:h-12 block">
          <path d="M0 0 L1440 0 L1440 24 Q1200 56 960 30 T480 28 T0 22 Z" fill="#fcf6f4" />
          <path d="M0 20 Q240 48 480 28 T960 30 Q1200 54 1440 22 L1440 29 Q1200 60 960 36 T480 34 T0 27 Z" fill="rgba(255,250,248,0.18)" />
        </svg>
      </div>

      {/* Tiny snowman duo resting peacefully on the winter horizon */}
      {holidayActive && (
        <>
          <div className="hidden sm:flex items-end gap-1 absolute top-4 left-8 lg:left-16 z-10 pointer-events-none" aria-hidden="true">
            <MiniSnowman size={42} variant="beanie" scarfColor="#b8566d" />
            <MiniSnowman size={32} variant="tophat" scarfColor="#c49a5c" flip />
          </div>
          <div className="hidden md:block absolute top-5 right-10 lg:right-20 z-10 pointer-events-none" aria-hidden="true">
            <MiniSnowman size={38} variant="tophat" scarfColor="#2f5d4b" flip />
          </div>
        </>
      )}

      {/* Ambient warm champagne & muted blush candlelit glow */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[820px] h-[380px] bg-gradient-to-t from-[#c49a5c]/14 via-[#b8566d]/10 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Editorial Closing Hero Scene */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-[#f3d7a4]/30 text-xs text-[#f7e7ca] uppercase tracking-widest mb-6 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#e6c486]" />
            <span>{holidayActive ? 'Warm Wishes · The Door Is Open' : 'The Door Is Open, Quietly'}</span>
          </div>

          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#fffaf8] font-normal tracking-normal mb-6">
            Where strangers become memories.
          </h2>

          <p className="font-editorial text-lg sm:text-xl text-[#e4d2d6] leading-relaxed max-w-xl mx-auto mb-10">
            A softly moderated community for people who like their internet warm, kind, and beautifully made.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={SITE_CONFIG.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-full text-base font-semibold text-[#2d1b22] bg-gradient-to-r from-[#fffaf6] via-[#f8ede5] to-[#f2dfd3] hover:from-white hover:to-[#f8ede5] shadow-xl transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
              data-cursor-text="JOIN"
            >
              <span>Enter LovePixels</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <NavLink
              to="/community"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full text-base font-medium text-[#fff5f2] bg-white/10 border border-white/20 hover:bg-white/18 transition-all hover:scale-[1.03] active:scale-[0.98]"
              data-cursor-text="EXPLORE"
            >
              <span>Explore Community</span>
            </NavLink>
          </div>
        </div>

        {/* Subtle holiday fairy lights separator */}
        {holidayActive ? (
          <FairyLightStrand className="my-10 opacity-90" />
        ) : (
          <div className="w-full h-px bg-gradient-to-r from-transparent via-[#f3d7a4]/25 to-transparent my-14" />
        )}

        {/* Footer Navigation & Columns */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-14">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3.5">
              <CircularLogo size="md" />
              <span className="font-display font-semibold uppercase tracking-[0.26em] text-[17px] text-[#fffaf8]">
                {SITE_CONFIG.name}
              </span>
            </div>
            <p className="text-sm text-[#d9c4c9] max-w-sm leading-relaxed">
              Quiet nights, creative circles and rewarded presence. Built like a cozy lounge, not a lobby.
            </p>
            <div className="text-xs text-[#bfa5ac] pt-2">
              <span>Permanent Sanctuary Invite: </span>
              <a
                href={SITE_CONFIG.discordInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#f3d7a4] hover:text-[#f8c4d0] hover:underline underline-offset-4 transition-colors"
              >
                discord.gg/lovepixel
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div>
            <h3 className="text-xs font-semibold tracking-widest uppercase text-[#f3d7a4] mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#e0cdd2]">
              {SITE_CONFIG.navLinks.map((link) => (
                <li key={link.path}>
                  <NavLink
                    to={link.path}
                    className="hover:text-white transition-colors duration-200"
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Elsewhere Column */}
          <div>
            <h3 className="text-xs font-semibold tracking-widest uppercase text-[#f3d7a4] mb-4">
              Elsewhere
            </h3>
            <ul className="space-y-2.5 text-sm text-[#e0cdd2]">
              <li>
                <a
                  href={SITE_CONFIG.discordInviteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors duration-200 inline-flex items-center gap-1.5"
                >
                  <span>Discord Sanctuary</span>
                  <ArrowUpRight className="w-3 h-3 opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors duration-200 inline-flex items-center gap-1.5"
                >
                  <span>Instagram</span>
                  <ArrowUpRight className="w-3 h-3 opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.socials.contactEmail}`}
                  className="hover:text-white transition-colors duration-200 inline-flex items-center gap-1.5"
                >
                  <span>Contact Caretakers</span>
                  <ArrowUpRight className="w-3 h-3 opacity-60" />
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openSupport}
                  className="hover:text-white transition-colors duration-200 inline-flex items-center gap-1.5 text-left"
                >
                  <span>Private Questions & Help</span>
                  <HelpCircle className="w-3 h-3 text-[#e8a8b8]" />
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Credits & Legal */}
        <div className="pt-8 border-t border-white/12 flex flex-col sm:flex-row items-center justify-between text-xs text-[#c7afb5] gap-4">
          <div className="flex items-center gap-2">
            <span>© {SITE_CONFIG.currentYear} LovePixels. Made softly.</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              With care for quiet minds <Heart className="w-3 h-3 text-[#e38c9f] fill-current" />
            </span>
          </div>
          <div className="flex items-center gap-6">
            <span className="hover:text-white cursor-pointer transition-colors">Privacy</span>
            <span>·</span>
            <span className="hover:text-white cursor-pointer transition-colors">Guidelines</span>
            <span>·</span>
            <span className="hover:text-white cursor-pointer transition-colors">Terms</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
