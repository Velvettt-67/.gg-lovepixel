import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteData';
import { CircularLogo } from './CircularLogo';
import { AnimatedWordmark } from './AnimatedWordmark';
import { useDiscordServerData } from '../../hooks/useDiscordServerData';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const discord = useDiscordServerData(45000);

  // Close mobile drawer on route change
  const [prevPath, setPrevPath] = useState(location.pathname);
  if (prevPath !== location.pathname) {
    setPrevPath(location.pathname);
    setMobileMenuOpen(false);
  }

  return (
    <>
      {/* Global Navigation — In normal document flow so it scrolls away naturally without permanently floating */}
      <header className="relative w-full z-40 px-4 sm:px-6 md:px-8 xl:px-12 pt-4 sm:pt-6 pb-2 flex justify-center">
        <nav
          className="w-full max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 md:px-7 lg:px-8 xl:px-10 py-2 sm:py-2.5 rounded-full liquid-glass"
          aria-label="Main Navigation"
        >
          {/* 1. Left Brand: Circular LovePixel Server Icon & Clean LOVEPIXELS Wordmark */}
          <NavLink
            to="/"
            className="flex items-center gap-3 sm:gap-3.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d3738b] rounded-full py-0.5 pr-2 xl:pr-4 shrink-0"
            data-cursor-text="HOME"
          >
            <CircularLogo size="md" />
            <AnimatedWordmark />
          </NavLink>

          {/* 2. Desktop Navigation Links — Generously Spaced & Wider Proportions */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-2.5 2xl:gap-3.5">
            {SITE_CONFIG.navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `relative px-3.5 xl:px-4.5 py-2 text-[12px] xl:text-[12.5px] tracking-[0.14em] uppercase font-medium rounded-full transition-all duration-300 ${
                    isActive
                      ? 'text-[#2c0e18] font-semibold bg-[#f8e5eb]/90 shadow-2xs border border-[#e8a8b8]/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7)]'
                      : 'text-[#5e3845] hover:text-[#2c0e18] hover:bg-[#f8e5eb]/50'
                  }`
                }
                data-cursor-text="OPEN"
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#d3738b] shadow-xs shadow-[#d3738b]/60" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* 3. Right Action Cluster: Real Discord Data Pill, Join CTA & Mobile Toggle */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 xl:gap-4 shrink-0">
            {/* Real verified Discord server presence indicator with Liquid Glass styling */}
            <div
              className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-glass-rose text-[11px] xl:text-[11.5px] text-[#4a1c2a] font-medium tracking-wide shadow-2xs select-none"
              title={
                discord.status === 'live'
                  ? `LovePixels Discord (${SITE_CONFIG.discordGuildId}): ${discord.onlineFull} online · ${discord.memberFull} members · Verified Discord API`
                  : 'Syncing live Discord presence...'
              }
            >
              <span className="relative flex h-2 w-2 shrink-0">
                {discord.status === 'live' ? (
                  <>
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22c55e] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#16a34a]"></span>
                  </>
                ) : discord.status === 'loading' ? (
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#d3738b] animate-pulse"></span>
                ) : (
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#e8a8b8]"></span>
                )}
              </span>

              {discord.status === 'live' ? (
                <span>
                  <strong className="font-semibold text-[#2c0e18]">{discord.onlineFormatted}</strong> online
                  {discord.memberFormatted && (
                    <span className="hidden xl:inline text-[#7a4857]">
                      {' '}· <strong className="font-semibold text-[#2c0e18]">{discord.memberFormatted}</strong> members
                    </span>
                  )}
                </span>
              ) : discord.status === 'loading' ? (
                <span className="text-[#7a4857]">Connecting Discord...</span>
              ) : (
                <span className="text-[#8b495d]">Discord unavailable</span>
              )}
            </div>

            {/* Primary Discord CTA */}
            <a
              href={SITE_CONFIG.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center gap-1.5 px-4.5 sm:px-5.5 py-2 sm:py-2.5 rounded-full text-xs sm:text-[13px] font-semibold tracking-wider text-white bg-gradient-to-r from-[#b54a67] via-[#d3738b] to-[#b54a67] bg-[length:200%_auto] hover:bg-right shadow-md shadow-[#b54a67]/25 hover:shadow-lg hover:shadow-[#b54a67]/35 transition-all duration-500 hover:scale-[1.02] active:scale-[0.98]"
              data-cursor-text="DISCORD"
            >
              <span>Join Discord</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-full text-[#4a1c2a] hover:bg-[#f8e5eb]/60 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Drawer Overlay */}
      <div
        className={`fixed inset-0 z-30 bg-[#2c0e18]/40 backdrop-blur-md transition-opacity duration-300 lg:hidden ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile Drawer Content */}
      <aside
        className={`fixed top-0 right-0 bottom-0 z-40 w-4/5 max-w-sm bg-[#faf6f2] shadow-2xl p-6 flex flex-col justify-between transition-transform duration-500 ease-out lg:hidden border-l border-[#e8a8b8]/30 ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Mobile Navigation Menu"
      >
        <div>
          <div className="flex items-center justify-between pb-6 border-b border-[#e8a8b8]/20">
            <div className="flex items-center gap-3">
              <CircularLogo size="sm" />
              <AnimatedWordmark />
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 text-[#5e3845] hover:text-[#2c0e18] rounded-full hover:bg-[#f8e5eb]/50 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-col gap-2 py-6">
            {SITE_CONFIG.navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-4 py-3 rounded-2xl text-base font-medium transition-all ${
                    isActive
                      ? 'bg-[#f8e5eb] text-[#2c0e18] font-semibold border border-[#e8a8b8]/30 shadow-xs'
                      : 'text-[#5e3845] hover:bg-[#f8e5eb]/50 hover:text-[#2c0e18]'
                  }`
                }
              >
                <span>{link.label}</span>
              </NavLink>
            ))}
          </div>
        </div>

        {/* Drawer Bottom Actions */}
        <div className="pt-6 border-t border-[#e8a8b8]/20 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#6e4d58] px-2">
            <span>Community Presence</span>
            <span className="text-[#16a34a] font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#22c55e] inline-block"></span>
              {discord.onlineFull ? `${discord.onlineFull} Online` : 'Syncing Discord...'}
            </span>
          </div>

          <a
            href={SITE_CONFIG.discordInviteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#b54a67] via-[#d3738b] to-[#b54a67] shadow-md shadow-[#b54a67]/25 hover:shadow-lg transition-all"
          >
            <span>Enter LovePixels Discord</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </aside>
    </>
  );
};
