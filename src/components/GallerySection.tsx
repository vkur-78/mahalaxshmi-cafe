import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Expand } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/restaurantData';

interface GallerySectionProps {
  onSelectImage: (index: number) => void;
}

export const GallerySection: React.FC<GallerySectionProps> = ({ onSelectImage }) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(section.querySelectorAll('.gal-heading'), {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 88%',
          once: true,
        },
      });

      gsap.from(section.querySelectorAll('.gallery-tile'), {
        y: 34,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section.querySelector('.gallery-grid'),
          start: 'top 88%',
          once: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative bg-cream-soft/80 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-gold/30 pb-10 md:flex-row md:items-end">
          <div>
            <div className="gal-heading flex items-center gap-3">
              <span className="h-[1px] w-10 bg-gold" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-[0.26em] uppercase text-terracotta">
                Restaurant Experience
              </span>
            </div>
            <h2 className="gal-heading mt-4 font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold leading-[1.08] text-coffee">
              Good Food. Great Company.
              <span className="mt-1 block text-leaf italic font-normal">
                Beautiful Memories.
              </span>
            </h2>
          </div>

          <p className="gal-heading max-w-md text-sm leading-relaxed text-coffee-muted">
            A glimpse inside our sunlit dining hall, family morning gatherings, sizzling tawa
            stations, and the quiet comfort of brass filter coffee.
          </p>
        </div>

        {/* Asymmetrical Editorial Photo Layout */}
        <div className="gallery-grid mt-12 grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-7">
          {GALLERY_ITEMS.map((item, idx) => (
            <figure
              key={item.id}
              className={`gallery-tile group relative overflow-hidden bg-coffee ${item.layoutClass}`}
            >
              <button
                type="button"
                onClick={() => onSelectImage(idx)}
                aria-label={`Inspect ${item.theme}: ${item.caption}`}
                className={`relative block w-full cursor-pointer overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${item.aspectClass} md:h-full md:min-h-[280px]`}
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Persistent subtle bottom gradient for clear typography */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#160E09]/85 via-[#160E09]/20 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-95" />

                <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-cream/35 bg-coffee/50 text-cream opacity-0 backdrop-blur-xs transition-all duration-300 group-hover:opacity-100">
                  <Expand className="h-4 w-4" />
                </span>

                <figcaption className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-cream">
                  <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-gold-light">
                    {item.theme}
                  </span>
                  <p className="mt-1 font-serif text-lg sm:text-xl leading-snug text-cream">
                    {item.caption}
                  </p>
                </figcaption>
              </button>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};
