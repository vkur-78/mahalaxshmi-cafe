import React from 'react';
import { Facebook, Instagram, Share2 } from 'lucide-react';
import { CONTACT_INFO, NAV_LINKS } from '../data/restaurantData';
import { BrandMark } from './BrandMark';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-leaf-deep text-cream">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <BrandMark className="h-8 w-8" variant="light" />
              <div>
                <p className="font-serif text-xl font-semibold tracking-[0.12em] uppercase text-cream">
                  MAHALAXSHMI CAFE
                </p>
                <p className="text-[10px] tracking-[0.24em] uppercase text-gold-light">
                  South Indian Heritage Kitchen
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/80">
              A warm family dining space celebrating stone-ground dosas, heirloom recipes, fresh
              banana leaf meals, and brass-brewed South Indian filter coffee.
            </p>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-gold-light">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/80">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className="transition-colors hover:text-gold-light"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Opening Hours Column */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-gold-light">
              Contact &amp; Hours (Placeholders)
            </h3>
            <div className="mt-4 space-y-3 text-sm text-cream/80">
              <p>
                {CONTACT_INFO.addressLine1}
                <br />
                {CONTACT_INFO.addressLine2}
              </p>
              <p>{CONTACT_INFO.phone}</p>
              <div className="pt-1 text-xs leading-relaxed text-cream/75">
                <p>{CONTACT_INFO.hoursWeekday}</p>
                <p>{CONTACT_INFO.hoursWeekend}</p>
              </div>
            </div>
          </div>

          {/* Social Media Placeholders */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-gold-light">
              Follow Us
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-cream/75">
              Social profile placeholders
            </p>
            <div className="mt-4 flex items-center gap-3">
              <a
                href="#contact"
                aria-label="Instagram placeholder for MAHALAXSHMI CAFE"
                className="flex h-10 w-10 items-center justify-center border border-cream/25 text-cream/85 transition-colors hover:border-gold-light hover:text-gold-light"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                aria-label="Facebook placeholder for MAHALAXSHMI CAFE"
                className="flex h-10 w-10 items-center justify-center border border-cream/25 text-cream/85 transition-colors hover:border-gold-light hover:text-gold-light"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                aria-label="Share restaurant placeholder"
                className="flex h-10 w-10 items-center justify-center border border-cream/25 text-cream/85 transition-colors hover:border-gold-light hover:text-gold-light"
              >
                <Share2 className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Closing Tagline */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-gold/25 pt-8 text-center sm:flex-row sm:text-left">
          <p className="text-xs tracking-wide text-cream/70">
            &copy; {new Date().getFullYear()} MAHALAXSHMI CAFE. All rights reserved.
          </p>
          <p className="font-serif text-base sm:text-lg font-medium tracking-[0.12em] uppercase text-gold-light">
            THE TASTE OF TRADITION. THE LOVE OF HOME.
          </p>
        </div>
      </div>
    </footer>
  );
};
