import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../data/restaurantData';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  onOpenReserve: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenReserve }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('hero');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 48);

      const scrollPos = window.scrollY + 140;
      let current = 'hero';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el) {
          const docTop = el.getBoundingClientRect().top + window.scrollY;
          if (docTop <= scrollPos) {
            current = link.id;
          }
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    const isSequence = id === 'cinematic-film' || id === 'hero';
    const headerOffset = isSequence ? 0 : 76;
    const targetTop = el.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    });
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
          scrolled
            ? 'bg-cream/95 backdrop-blur-md border-b border-gold/25 shadow-[0_4px_24px_rgba(38,24,18,0.06)] py-3.5 text-coffee'
            : 'bg-gradient-to-b from-[#170F0A]/80 via-[#170F0A]/40 to-transparent py-5 text-cream'
        }`}
      >
        <nav
          aria-label="Primary Navigation"
          className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12"
        >
          {/* Logo / Restaurant Name */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('hero');
            }}
            className="group flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-sm"
          >
            <BrandMark
              className="h-8 w-8 transition-transform duration-300 group-hover:scale-105"
              variant={scrolled ? 'dark' : 'light'}
            />
            <div className="flex flex-col leading-none">
              <span className="font-serif text-lg sm:text-xl font-semibold tracking-[0.12em] uppercase">
                MAHALAXSHMI CAFE
              </span>
              <span
                className={`mt-0.5 text-[10px] tracking-[0.26em] uppercase ${
                  scrolled ? 'text-coffee-muted' : 'text-gold-light'
                }`}
              >
                South Indian Heritage Kitchen
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden xl:flex items-center gap-7">
            <ul className="flex items-center gap-5">
              {NAV_LINKS.map((link) => {
                const isActive = activeId === link.id;
                return (
                  <li key={link.id}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(link.id);
                      }}
                      className={`relative py-1.5 text-[11px] font-medium tracking-[0.15em] uppercase transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-sm ${
                        scrolled
                          ? isActive
                            ? 'text-leaf font-semibold'
                            : 'text-coffee/80 hover:text-coffee'
                          : isActive
                          ? 'text-gold-light font-semibold'
                          : 'text-cream/85 hover:text-cream'
                      }`}
                    >
                      {link.label}
                      <span
                        className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-gold transition-transform duration-300 origin-left ${
                          isActive ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </a>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={onOpenReserve}
              className={`cursor-pointer rounded-sm px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                scrolled
                  ? 'bg-leaf text-cream hover:bg-leaf-mid shadow-sm'
                  : 'bg-turmeric text-coffee hover:bg-gold-light shadow-md'
              }`}
            >
              Reserve a Table
            </button>
          </div>

          {/* Mobile / Tablet Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className={`xl:hidden cursor-pointer rounded-sm p-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
              scrolled ? 'text-coffee hover:bg-cream-soft' : 'text-cream hover:bg-cream/10'
            }`}
          >
            <Menu className="h-6 w-6" />
          </button>
        </nav>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 xl:hidden bg-coffee/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              aria-label="Mobile Navigation"
              className="ml-auto flex h-full w-full max-w-xs flex-col justify-between bg-leaf-deep px-7 py-8 text-cream shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-gold/25 pb-5">
                  <div className="flex items-center gap-2.5">
                    <BrandMark className="h-7 w-7" variant="light" />
                    <span className="font-serif text-base font-semibold tracking-[0.12em] uppercase">
                      MAHALAXSHMI CAFE
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="cursor-pointer rounded-sm p-1.5 text-cream/80 hover:text-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <ul className="mt-8 space-y-4">
                  {NAV_LINKS.map((link) => (
                    <li key={link.id}>
                      <a
                        href={link.href}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection(link.id);
                        }}
                        className={`block font-serif text-2xl tracking-wide transition-colors ${
                          activeId === link.id ? 'text-gold-light' : 'text-cream/90 hover:text-gold-light'
                        }`}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-gold/25 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenReserve();
                  }}
                  className="w-full cursor-pointer rounded-sm bg-turmeric px-5 py-3.5 text-center text-xs font-semibold tracking-[0.16em] uppercase text-coffee transition-colors hover:bg-gold-light"
                >
                  Reserve a Table
                </button>
                <p className="mt-4 text-center text-[11px] tracking-wider text-cream/70">
                  THE TASTE OF TRADITION. THE LOVE OF HOME.
                </p>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
