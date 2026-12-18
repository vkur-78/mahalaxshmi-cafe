import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown, ArrowDownRight, CalendarCheck, Sparkles, UtensilsCrossed } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';

interface HeroSectionProps {
  onExploreMenu: () => void;
  onDiscoverStory: () => void;
  onReserveTable: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreMenu,
  onDiscoverStory,
  onReserveTable,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      if (bgRef.current) {
        tl.from(bgRef.current, {
          scale: 1.08,
          duration: 1.35,
          ease: 'power2.out',
        });

        gsap.to(bgRef.current, {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      tl.from(
        section.querySelectorAll('.hero-reveal'),
        {
          y: 26,
          opacity: 0,
          duration: 0.85,
          stagger: 0.11,
        },
        0.16
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-screen items-center overflow-hidden bg-[#19100B] pt-28 pb-20 sm:pt-32 sm:pb-24"
    >
      {/* Background Photograph with subtle parallax */}
      <div
        ref={bgRef}
        className="absolute inset-0 will-change-transform"
        aria-hidden="true"
      >
        <img
          src={assetUrl('/images/hero-feast.png')}
          alt="Authentic South Indian feast on a fresh banana leaf with crispy masala dosa, soft idlis, and brass filter coffee"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#160E09]/92 via-[#160E09]/70 to-[#160E09]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#160E09]/80 via-transparent to-[#160E09]/35" />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="max-w-2xl">
          <div className="hero-reveal inline-flex items-center gap-2.5 border border-gold/40 bg-[#1B120C]/70 px-4 py-1.5 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-gold-light" />
            <span className="text-[11px] font-medium tracking-[0.26em] uppercase text-gold-light">
              MAHALAXSHMI CAFE — South Indian Heritage Kitchen
            </span>
          </div>

          <h1 className="hero-reveal mt-7 font-serif text-4xl sm:text-6xl lg:text-[4.3rem] font-semibold leading-[1.04] tracking-[0.02em] text-cream uppercase">
            THE SOUL OF SOUTH INDIA,
            <span className="mt-1 block text-gold-light italic font-normal">
              SERVED ON A PLATE.
            </span>
          </h1>

          <p className="hero-reveal mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-cream/85 font-light">
            Where traditional flavours meet timeless hospitality. Experience the richness of
            authentic South Indian cuisine.
          </p>

          <div className="hero-reveal mt-9 flex flex-wrap items-center gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={onExploreMenu}
              className="group inline-flex cursor-pointer items-center gap-2.5 bg-turmeric px-6 py-4 text-xs font-semibold tracking-[0.16em] uppercase text-coffee shadow-lg transition-all duration-300 hover:bg-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <UtensilsCrossed className="h-4 w-4" />
              <span>Explore Menu</span>
            </button>

            <button
              type="button"
              onClick={onDiscoverStory}
              className="inline-flex cursor-pointer items-center gap-2 border border-cream/45 bg-cream/5 px-6 py-4 text-xs font-semibold tracking-[0.16em] uppercase text-cream backdrop-blur-sm transition-all duration-300 hover:border-gold-light hover:bg-cream/15 hover:text-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <span>Our Story</span>
              <ArrowDownRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onReserveTable}
              className="inline-flex cursor-pointer items-center gap-2 border border-gold/55 bg-leaf/80 px-6 py-4 text-xs font-semibold tracking-[0.16em] uppercase text-cream backdrop-blur-sm transition-all duration-300 hover:bg-leaf-mid hover:border-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <CalendarCheck className="h-4 w-4 text-gold-light" />
              <span>Reserve a Table</span>
            </button>
          </div>

          <div className="hero-reveal mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-cream/20 pt-6 text-xs tracking-[0.16em] uppercase text-cream/75">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span>Stone-Ground Batters</span>
              <span className="hidden sm:inline text-gold/60">•</span>
              <span>Banana Leaf Meals</span>
              <span className="hidden sm:inline text-gold/60">•</span>
              <span>Brass Filter Coffee</span>
            </div>
            <button
              type="button"
              onClick={onDiscoverStory}
              className="inline-flex cursor-pointer items-center gap-2 text-gold-light transition-colors hover:text-cream"
            >
              <span>Scroll to Experience</span>
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
