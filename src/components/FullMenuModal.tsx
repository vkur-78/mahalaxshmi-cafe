import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { MENU_CATEGORIES, MENU_ITEMS, MenuCategory } from '../data/restaurantData';
import { BrandMark } from './BrandMark';

interface FullMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenReserve: () => void;
}

export const FullMenuModal: React.FC<FullMenuModalProps> = ({
  isOpen,
  onClose,
  onOpenReserve,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const visibleCategories =
    selectedCategory === 'All' ? MENU_CATEGORIES : [selectedCategory];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-coffee/75 p-3 sm:p-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="full-menu-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden border border-gold/40 bg-cream text-coffee shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-gold/25 bg-leaf-deep px-6 py-5 text-cream sm:px-9">
              <div className="flex items-center gap-3.5">
                <BrandMark className="h-8 w-8" variant="light" />
                <div>
                  <p className="text-[11px] tracking-[0.24em] uppercase text-gold-light">
                    MAHALAXSHMI CAFE
                  </p>
                  <h2 id="full-menu-title" className="font-serif text-2xl sm:text-3xl font-semibold">
                    Complete Kitchen Menu
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close full menu"
                className="cursor-pointer rounded-sm p-1.5 text-cream/80 transition-colors hover:bg-cream/10 hover:text-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Category filter pills */}
            <div className="flex flex-wrap gap-2 border-b border-gold/20 bg-cream-soft/80 px-6 py-3.5 sm:px-9">
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`cursor-pointer px-3 py-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors ${
                  selectedCategory === 'All'
                    ? 'bg-leaf text-cream'
                    : 'border border-gold/30 bg-cream text-coffee-muted hover:text-coffee'
                }`}
              >
                All Courses
              </button>
              {MENU_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`cursor-pointer px-3 py-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors ${
                    selectedCategory === category
                      ? 'bg-leaf text-cream'
                      : 'border border-gold/30 bg-cream text-coffee-muted hover:text-coffee'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-7 sm:px-9">
              <div className="space-y-10">
                {visibleCategories.map((category) => {
                  const items = MENU_ITEMS.filter((item) => item.category === category);
                  return (
                    <section key={category}>
                      <div className="flex items-baseline justify-between border-b border-gold/30 pb-2">
                        <h3 className="font-serif text-2xl font-semibold text-leaf">
                          {category}
                        </h3>
                        <span className="text-[11px] tracking-[0.16em] uppercase text-coffee-muted">
                          {items.length} Offerings
                        </span>
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-5 md:grid-cols-2">
                        {items.map((item) => (
                          <div key={item.id}>
                            <div className="flex items-baseline gap-2">
                              <h4 className="font-serif text-lg font-semibold text-coffee">
                                {item.name}
                              </h4>
                              <span className="menu-leader" aria-hidden="true" />
                              <span className="shrink-0 text-sm font-semibold text-terracotta">
                                {item.samplePrice}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-coffee-muted">
                              {item.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-col gap-3 border-t border-gold/25 bg-cream-soft px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-9">
              <p className="text-xs text-coffee-muted">
                * All prices shown are sample placeholder prices for illustrative display.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenReserve();
                }}
                className="cursor-pointer bg-leaf px-5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase text-cream transition-colors hover:bg-leaf-mid"
              >
                Reserve a Table
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
