import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, Clock, MapPin, Navigation, Phone } from 'lucide-react';
import { CONTACT_INFO } from '../data/restaurantData';

interface ContactSectionProps {
  onOpenReserve: () => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ onOpenReserve }) => {
  const [directionsNote, setDirectionsNote] = useState(false);

  return (
    <section
      id="contact"
      className="relative bg-cream py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Contact Details & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-10 bg-gold" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-[0.26em] uppercase text-terracotta">
                Visit MAHALAXSHMI CAFE
              </span>
            </div>

            <h2 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold leading-[1.08] text-coffee">
              We&apos;d Love to Serve You.
            </h2>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-coffee-muted">
              Whether it is a quiet morning filter coffee before work or a celebratory Sunday family
              meal on banana leaves, our table is always ready for you.
            </p>

            {/* Contact Placeholders */}
            <div className="mt-10 space-y-6 border-t border-gold/30 pt-8">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold/40 bg-cream-soft text-leaf">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-coffee">
                    Address (Placeholder)
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-coffee-muted">
                    {CONTACT_INFO.addressLine1}
                    <br />
                    {CONTACT_INFO.addressLine2}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold/40 bg-cream-soft text-leaf">
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-coffee">
                    Contact Number (Placeholder)
                  </h3>
                  <p className="mt-1 text-sm text-coffee-muted">{CONTACT_INFO.phone}</p>
                  <p className="mt-0.5 text-xs text-coffee-muted/80">{CONTACT_INFO.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold/40 bg-cream-soft text-leaf">
                  <Clock className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-xs font-semibold tracking-[0.18em] uppercase text-coffee">
                    Opening Hours (Placeholder)
                  </h3>
                  <p className="mt-1 text-sm text-coffee-muted">{CONTACT_INFO.hoursWeekday}</p>
                  <p className="mt-0.5 text-sm text-coffee-muted">{CONTACT_INFO.hoursWeekend}</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenReserve}
                className="inline-flex cursor-pointer items-center gap-2.5 bg-leaf px-7 py-4 text-xs font-semibold tracking-[0.18em] uppercase text-cream shadow-md transition-colors hover:bg-leaf-mid focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <CalendarCheck className="h-4 w-4 text-gold-light" />
                <span>Reserve a Table</span>
              </button>

              <button
                type="button"
                onClick={() => setDirectionsNote((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-2.5 border border-leaf/40 bg-transparent px-7 py-4 text-xs font-semibold tracking-[0.18em] uppercase text-leaf transition-colors hover:bg-leaf hover:text-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <Navigation className="h-4 w-4" />
                <span>Get Directions</span>
              </button>
            </div>

            {directionsNote && (
              <p
                role="status"
                className="mt-4 border-l-2 border-terracotta bg-cream-soft px-4 py-3 text-xs leading-relaxed text-coffee-muted"
              >
                Directions placeholder: Live Google Maps routing will open once the verified
                MAHALAXSHMI CAFE location coordinates are added.
              </p>
            )}
          </motion.div>

          {/* Right Column: Google Maps Embed Placeholder */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden border border-gold/40 bg-cream-soft shadow-lg">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE3D3]">
                <svg
                  viewBox="0 0 600 450"
                  className="h-full w-full"
                  aria-label="Google Maps embed placeholder for MAHALAXSHMI CAFE"
                >
                  <rect width="600" height="450" fill="#EFE7D8" />
                  <path d="M0 120 H600 M0 270 H600 M0 370 H600" stroke="#DDD1BA" strokeWidth="10" />
                  <path d="M130 0 V450 M310 0 V450 M470 0 V450" stroke="#DDD1BA" strokeWidth="10" />
                  <path d="M0 210 Q300 180 600 240" stroke="#CBB792" strokeWidth="16" fill="none" />
                  <path d="M230 0 Q260 220 215 450" stroke="#CBB792" strokeWidth="12" fill="none" />
                  <rect x="335" y="135" width="115" height="90" rx="6" fill="#DCE5D7" stroke="#A7BA9F" strokeWidth="1.5" />
                  <circle cx="300" cy="215" r="42" fill="#1A3324" fillOpacity="0.12" />
                  <circle cx="300" cy="215" r="24" fill="#1A3324" fillOpacity="0.2" />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-gold-light bg-leaf text-gold-light shadow-xl">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div className="mt-3 border border-gold/40 bg-cream/95 px-5 py-3 shadow-md backdrop-blur-xs">
                    <p className="font-serif text-lg font-semibold tracking-[0.12em] uppercase text-coffee">
                      MAHALAXSHMI CAFE
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-terracotta">
                      Google Maps Integration Placeholder
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-coffee-muted">
                      {CONTACT_INFO.mapNote}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
