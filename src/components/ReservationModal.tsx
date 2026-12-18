import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckCircle2, Clock, Users, X } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReservationModal: React.FC<ReservationModalProps> = ({ isOpen, onClose }) => {
  const [guestName, setGuestName] = useState('');
  const [guests, setGuests] = useState('4 Guests');
  const [date, setDate] = useState('2026-12-20');
  const [timeSlot, setTimeSlot] = useState('08:30 AM — Morning Tiffin');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-coffee/70 px-4 py-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reservation-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg overflow-hidden border border-gold/35 bg-cream p-6 sm:p-9 text-coffee shadow-2xl"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close reservation dialog"
              className="absolute right-5 top-5 cursor-pointer rounded-sm p-1.5 text-coffee-muted transition-colors hover:bg-cream-soft hover:text-coffee focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <X className="h-5 w-5" />
            </button>

            {!submitted ? (
              <div>
                <div className="flex items-center gap-3">
                  <BrandMark className="h-7 w-7" variant="dark" />
                  <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-gold">
                    Table Reservation Preview
                  </span>
                </div>

                <h2
                  id="reservation-modal-title"
                  className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-coffee"
                >
                  Reserve Your Table
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-coffee-muted">
                  Join us for morning tiffin, banana leaf midday meals, or warm evening filter coffee.
                  This preview form demonstrates table reservation requests.
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div>
                    <label htmlFor="res-name" className="block text-xs font-medium tracking-[0.14em] uppercase text-coffee">
                      Guest Name
                    </label>
                    <input
                      id="res-name"
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Enter your name"
                      className="mt-1.5 w-full border border-gold/40 bg-white/70 px-3.5 py-2.5 text-sm text-coffee placeholder:text-coffee-muted/60 focus:border-leaf focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="res-guests" className="flex items-center gap-1.5 text-xs font-medium tracking-[0.14em] uppercase text-coffee">
                        <Users className="h-3.5 w-3.5 text-gold" /> Party Size
                      </label>
                      <select
                        id="res-guests"
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        className="mt-1.5 w-full border border-gold/40 bg-white/70 px-3.5 py-2.5 text-sm text-coffee focus:border-leaf focus:outline-none"
                      >
                        <option>2 Guests</option>
                        <option>4 Guests</option>
                        <option>6 Guests</option>
                        <option>8+ Family Table</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="res-date" className="flex items-center gap-1.5 text-xs font-medium tracking-[0.14em] uppercase text-coffee">
                        <Calendar className="h-3.5 w-3.5 text-gold" /> Preferred Date
                      </label>
                      <input
                        id="res-date"
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="mt-1.5 w-full border border-gold/40 bg-white/70 px-3.5 py-2.5 text-sm text-coffee focus:border-leaf focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="res-slot" className="flex items-center gap-1.5 text-xs font-medium tracking-[0.14em] uppercase text-coffee">
                      <Clock className="h-3.5 w-3.5 text-gold" /> Dining Session
                    </label>
                    <select
                      id="res-slot"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="mt-1.5 w-full border border-gold/40 bg-white/70 px-3.5 py-2.5 text-sm text-coffee focus:border-leaf focus:outline-none"
                    >
                      <option>08:30 AM — Morning Tiffin</option>
                      <option>12:45 PM — Banana Leaf Lunch</option>
                      <option>04:30 PM — Evening Coffee &amp; Vada</option>
                      <option>07:45 PM — Family Dinner</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="res-notes" className="block text-xs font-medium tracking-[0.14em] uppercase text-coffee">
                      Special Requests (Optional)
                    </label>
                    <textarea
                      id="res-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="High chair, banana leaf seating, dietary preferences..."
                      className="mt-1.5 w-full border border-gold/40 bg-white/70 px-3.5 py-2 text-sm text-coffee placeholder:text-coffee-muted/60 focus:border-leaf focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="mt-2 w-full cursor-pointer bg-leaf px-6 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-cream transition-colors hover:bg-leaf-mid"
                  >
                    Confirm Sample Request
                  </button>
                </form>
              </div>
            ) : (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-leaf" />
                <h3 className="mt-4 font-serif text-3xl font-semibold text-coffee">
                  Vanakkam, {guestName || 'Valued Guest'}!
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-coffee-muted">
                  Your sample reservation preview for <strong className="text-coffee">{guests}</strong> on{' '}
                  <strong className="text-coffee">{date}</strong> ({timeSlot}) has been noted.
                </p>
                <p className="mt-3 border border-gold/30 bg-cream-soft px-4 py-2.5 text-xs text-coffee-muted">
                  Placeholder confirmation: Live booking confirmations will connect once real restaurant contact details are configured.
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-6 cursor-pointer bg-leaf px-8 py-3 text-xs font-semibold tracking-[0.18em] uppercase text-cream transition-colors hover:bg-leaf-mid"
                >
                  Return to Website
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
