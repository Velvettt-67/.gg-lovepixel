import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X, Sparkles } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteData';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ease-out px-3 sm:px-6 py-3 sm:py-5 flex justify-center ${
          isScrolled ? 'py-2.5 sm:py-3.5' : ''
        }`}
      >
        <nav
          className={`w-full max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 py-2.5 sm:py-3 rounded-full transition-all duration-500 ${
            isScrolled
              ? 'bg-[#faf6f2]/85 dark:bg-[#240f17]/90 backdrop-blur-xl shadow-lg border border-[#e8a8b8]/30 shadow-[#d3738b]/5'
              : 'bg-[#faf6f2]/60 backdrop-blur-md border border-[#e8a8b8]/20 shadow-sm'
          }`}
          aria-label="Main Navigation"
        >
          {/* Logo / Brand */}
          <NavLink
            to="/"
            className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d3738b] rounded-full px-1"
            data-cursor-text="HOME"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#9a3b54] via-[#d3738b] to-[#f7cad5] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-300">
              <span className="font-script text-white text-lg leading-none translate-y-[-1px]">L</span>
            </div>
            <div className="flex flex-col">
              <span className="font-display tracking-[0.2em] text-sm sm:text-base font-semibold text-[#2c0e18] uppercase">
                {SITE_CONFIG.name}
              </span>
              <span className="text-[9px] uppercase tracking-widest text-[#8b495d] -mt-1 font-medium hidden sm:inline-block">
                Sanctuary
              </span>
            </div>
          </NavLink>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2">
            {SITE_CONFIG.navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `relative px-3.5 py-1.5 text-xs tracking-wider uppercase font-medium rounded-full transition-all duration-300 ${
                    isActive
                      ? 'text-[#2c0e18] font-semibold bg-[#f8e5eb]/80 shadow-xs'
                      : 'text-[#5e3845] hover:text-[#2c0e18] hover:bg-[#f8e5eb]/40'
                  }`
                }
                data-cursor-text="OPEN"
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#d3738b]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Right Action / CTA */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Live presence indicator */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-[#f8e5eb]/70 border border-[#e8a8b8]/30 text-[11px] text-[#4a1c2a] font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22c55e] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#16a34a]"></span>
              </span>
              <span>1.5k+ Live</span>
            </div>

            {/* Primary Discord CTA */}
            <a
              href={SITE_CONFIG.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium tracking-wide text-white bg-gradient-to-r from-[#b54a67] via-[#d3738b] to-[#c05974] hover:from-[#9a3b54] hover:to-[#b54a67] shadow-md shadow-[#b54a67]/20 hover:shadow-lg hover:shadow-[#b54a67]/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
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
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#d3738b] flex items-center justify-center text-white font-script text-lg">
                L
              </div>
              <span className="font-display tracking-widest text-lg font-semibold text-[#2c0e18]">
                {SITE_CONFIG.name}
              </span>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 text-[#5e3845] hover:text-[#2c0e18]"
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
                      ? 'bg-[#f8e5eb] text-[#2c0e18] font-semibold'
                      : 'text-[#5e3845] hover:bg-[#f8e5eb]/50 hover:text-[#2c0e18]'
                  }`
                }
              >
                <span>{link.label}</span>
                <Sparkles className="w-3.5 h-3.5 opacity-40 text-[#d3738b]" />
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
              1,560+ Online
            </span>
          </div>

          <a
            href={SITE_CONFIG.discordInviteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium text-white bg-gradient-to-r from-[#b54a67] to-[#d3738b] shadow-md shadow-[#b54a67]/25"
          >
            <span>Enter LovePixels Discord</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </aside>
    </>
  );
};
