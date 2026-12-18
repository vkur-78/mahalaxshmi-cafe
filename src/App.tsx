import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GALLERY_ITEMS } from './data/restaurantData';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CinematicStoryFilm } from './components/CinematicStoryFilm';
import { SignatureFoodSection } from './components/SignatureFoodSection';
import { GallerySection } from './components/GallerySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ReservationModal } from './components/ReservationModal';
import { FullMenuModal } from './components/FullMenuModal';
import { LightboxModal } from './components/LightboxModal';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [reserveOpen, setReserveOpen] = useState(false);
  const [fullMenuOpen, setFullMenuOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refresh);
    }
    window.addEventListener('load', refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const isSequence = id === 'cinematic-film' || id === 'hero';
    const offset = isSequence ? 0 : 76;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-cream text-coffee">
      <Navbar onOpenReserve={() => setReserveOpen(true)} />

      <main>
        <HeroSection
          onExploreMenu={() => setFullMenuOpen(true)}
          onDiscoverStory={() => scrollToSection('cinematic-film')}
          onReserveTable={() => setReserveOpen(true)}
        />
        <CinematicStoryFilm />
        <SignatureFoodSection onOpenFullMenu={() => setFullMenuOpen(true)} />
        <GallerySection onSelectImage={(idx) => setLightboxIndex(idx)} />
        <ContactSection onOpenReserve={() => setReserveOpen(true)} />
      </main>

      <Footer />

      <ReservationModal
        isOpen={reserveOpen}
        onClose={() => setReserveOpen(false)}
      />

      <FullMenuModal
        isOpen={fullMenuOpen}
        onClose={() => setFullMenuOpen(false)}
        onOpenReserve={() => setReserveOpen(true)}
      />

      <LightboxModal
        items={GALLERY_ITEMS}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(idx) => setLightboxIndex(idx)}
      />
    </div>
  );
}

export default App;
