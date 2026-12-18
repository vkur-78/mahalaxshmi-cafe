import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { SIGNATURE_DISHES, SignatureDish } from '../data/restaurantData';

interface SignatureFoodSectionProps {
  onOpenFullMenu: () => void;
}

const DishFigure: React.FC<{
  dish: SignatureDish;
  aspectClass: string;
  className?: string;
}> = ({ dish, aspectClass, className = '' }) => (
  <motion.article
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    className={`group ${className}`}
  >
    <div className={`relative w-full overflow-hidden bg-cream ${aspectClass}`}>
      <img
        src={dish.image}
        alt={dish.alt}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-0 border border-coffee/10 transition-colors duration-300 group-hover:border-gold/40" />
      <span className="absolute left-4 top-4 bg-cream/92 px-2.5 py-1 text-[11px] font-semibold tracking-[0.2em] text-coffee backdrop-blur-xs">
        {dish.index}
      </span>
    </div>

    <div className="mt-5">
      <div className="flex items-baseline justify-between gap-4 border-b border-gold/25 pb-2.5">
        <div>
          <h3 className="font-serif text-2xl sm:text-[1.75rem] font-semibold text-coffee transition-colors group-hover:text-leaf">
            {dish.name}
          </h3>
          <p className="mt-0.5 text-xs tracking-[0.14em] uppercase text-terracotta">
            {dish.subtitle}
          </p>
        </div>
        <span className="shrink-0 font-serif text-xl font-semibold text-leaf">
          {dish.samplePrice}
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-coffee-muted">
        {dish.description}
      </p>
    </div>
  </motion.article>
);

export const SignatureFoodSection: React.FC<SignatureFoodSectionProps> = ({
  onOpenFullMenu,
}) => {
  const [dosa, coffee, idliVada, meals, pongal, meduVada] = SIGNATURE_DISHES;

  return (
    <section
      id="signatures"
      className="relative bg-cream py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-gold/30 pb-10 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-10 bg-gold" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-[0.26em] uppercase text-terracotta">
                Our Signature Dishes
              </span>
            </div>
            <h2 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold leading-[1.08] text-coffee">
              Made With Tradition.
              <span className="mt-1 block text-leaf italic font-normal">
                Loved With Every Bite.
              </span>
            </h2>
          </div>

          <div className="max-w-md">
            <p className="text-sm leading-relaxed text-coffee-muted">
              Six cherished South Indian classics prepared fresh throughout the day using heirloom
              recipes, granite-ground batters, and pure farm ghee.
              <span className="mt-1.5 block text-xs italic text-coffee-muted/85">
                * Prices displayed are sample placeholder prices.
              </span>
            </p>
          </div>
        </div>

        {/* Asymmetric Editorial Grid */}
        <div className="mt-14 space-y-16">
          {/* Tier 1: Wide feature (Masala Dosa) + Tall portrait (Filter Coffee) */}
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <DishFigure
              dish={dosa}
              aspectClass="aspect-[16/10]"
              className="lg:col-span-7"
            />
            <DishFigure
              dish={coffee}
              aspectClass="aspect-[3/4]"
              className="lg:col-span-5 lg:mt-12"
            />
          </div>

          {/* Tier 2: Staggered Editorial Trio (Idli and Vada, South Indian Meals, Pongal) */}
          <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-12 lg:gap-10">
            <DishFigure
              dish={idliVada}
              aspectClass="aspect-[3/4]"
              className="md:col-span-4"
            />
            <DishFigure
              dish={meals}
              aspectClass="aspect-[4/3]"
              className="md:col-span-4 md:mt-10"
            />
            <DishFigure
              dish={pongal}
              aspectClass="aspect-[3/4]"
              className="md:col-span-4"
            />
          </div>

          {/* Tier 3: Split Editorial Feature for Medu Vada */}
          <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="group grid grid-cols-1 items-center gap-8 border-t border-gold/30 pt-12 lg:grid-cols-12 lg:gap-12"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-cream-soft lg:col-span-7">
              <img
                src={meduVada.image}
                alt={meduVada.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 bg-cream/92 px-2.5 py-1 text-[11px] font-semibold tracking-[0.2em] text-coffee">
                {meduVada.index}
              </span>
            </div>

            <div className="lg:col-span-5">
              <span className="text-xs font-semibold tracking-[0.2em] uppercase text-terracotta">
                {meduVada.subtitle}
              </span>
              <div className="mt-2 flex items-baseline justify-between gap-4 border-b border-gold/25 pb-3">
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-coffee transition-colors group-hover:text-leaf">
                  {meduVada.name}
                </h3>
                <span className="shrink-0 font-serif text-2xl font-semibold text-leaf">
                  {meduVada.samplePrice}
                </span>
              </div>
              <p className="mt-4 text-base leading-relaxed text-coffee-muted">
                {meduVada.description}
              </p>
              <div className="mt-7">
                <button
                  type="button"
                  onClick={onOpenFullMenu}
                  className="inline-flex cursor-pointer items-center gap-3 bg-leaf px-7 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-cream shadow-md transition-colors hover:bg-leaf-mid focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <BookOpen className="h-4 w-4 text-gold-light" />
                  <span>Explore Complete Menu</span>
                </button>
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
};
