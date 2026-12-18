import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { CinematicAudioEngine } from '../audio/CinematicAudioEngine';
import { assetUrl } from '../utils/assetUrl';

interface TitleBeat {
  id: string;
  eyebrow?: string;
  headline: string;
  subline?: string;
  brandSignature?: string;
  start: number;
  end: number;
  align: 'left' | 'center' | 'right';
  vAlign: 'top' | 'center' | 'bottom';
  holdFinal?: boolean;
}

interface ChapterNav {
  index: string;
  label: string;
  at: number;
  headline: string;
  description: string;
}

interface VideoManifest {
  ready: boolean;
  duration?: number;
  src: string;
  poster: string;
}

interface CinemaShot {
  plate: number;
  start: number;
  end: number;
  startZoom: number;
  endZoom: number;
  startX: number;
  endX: number;
  startY: number;
  endY: number;
}

const TOTAL_PLATES = 19;
const FILM_DURATION_SECONDS = 42;

const SHOTS: CinemaShot[] = [
  { plate: 1, start: 0.000, end: 0.125, startZoom: 1.00, endZoom: 1.88, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.56 },
  { plate: 2, start: 0.095, end: 0.195, startZoom: 1.00, endZoom: 1.18, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.49 },
  { plate: 3, start: 0.170, end: 0.275, startZoom: 1.00, endZoom: 1.78, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.43 },
  { plate: 4, start: 0.250, end: 0.320, startZoom: 1.00, endZoom: 1.09, startX: 0.48, endX: 0.52, startY: 0.50, endY: 0.50 },
  { plate: 5, start: 0.300, end: 0.370, startZoom: 1.00, endZoom: 1.10, startX: 0.50, endX: 0.50, startY: 0.49, endY: 0.51 },
  { plate: 6, start: 0.350, end: 0.420, startZoom: 1.00, endZoom: 1.10, startX: 0.50, endX: 0.50, startY: 0.48, endY: 0.55 },
  { plate: 7, start: 0.400, end: 0.470, startZoom: 1.00, endZoom: 1.08, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.50 },
  { plate: 8, start: 0.450, end: 0.530, startZoom: 1.00, endZoom: 1.09, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.50 },
  { plate: 9, start: 0.510, end: 0.600, startZoom: 1.00, endZoom: 1.11, startX: 0.49, endX: 0.51, startY: 0.50, endY: 0.52 },
  { plate: 10, start: 0.580, end: 0.630, startZoom: 1.06, endZoom: 1.05, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.50 },
  { plate: 11, start: 0.612, end: 0.664, startZoom: 1.05, endZoom: 1.04, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.50 },
  { plate: 12, start: 0.646, end: 0.698, startZoom: 1.04, endZoom: 1.03, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.50 },
  { plate: 13, start: 0.680, end: 0.732, startZoom: 1.03, endZoom: 1.02, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.50 },
  { plate: 14, start: 0.714, end: 0.778, startZoom: 1.02, endZoom: 1.00, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.50 },
  { plate: 15, start: 0.758, end: 0.842, startZoom: 1.00, endZoom: 1.15, startX: 0.50, endX: 0.52, startY: 0.48, endY: 0.56 },
  { plate: 16, start: 0.822, end: 0.878, startZoom: 1.00, endZoom: 1.07, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.50 },
  { plate: 17, start: 0.860, end: 0.918, startZoom: 1.02, endZoom: 1.08, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.50 },
  { plate: 18, start: 0.900, end: 0.958, startZoom: 1.04, endZoom: 1.09, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.50 },
  { plate: 19, start: 0.940, end: 1.000, startZoom: 1.12, endZoom: 1.00, startX: 0.50, endX: 0.50, startY: 0.50, endY: 0.50 },
];

const TITLE_BEATS: TitleBeat[] = [
  {
    id: 'beat-1',
    eyebrow: '01 • Mumbai Morning',
    headline: 'Every city has its own rhythm.',
    subline: 'In Mumbai, some flavours feel like home.',
    start: 0.012,
    end: 0.185,
    align: 'left',
    vAlign: 'bottom',
  },
  {
    id: 'beat-2',
    eyebrow: '02 • Welcome Inside',
    headline: 'Step inside a familiar tradition.',
    subline: 'Warm chatter, brass glow, and morning light.',
    start: 0.215,
    end: 0.345,
    align: 'right',
    vAlign: 'bottom',
  },
  {
    id: 'beat-3',
    eyebrow: '03 • Inside The Kitchen',
    headline: 'Freshly prepared with quiet care.',
    subline: 'Simplicity that makes every bite special.',
    start: 0.375,
    end: 0.525,
    align: 'left',
    vAlign: 'top',
  },
  {
    id: 'beat-4',
    eyebrow: '04 • Cast-Iron Tawa',
    headline: 'From the first sizzle on the tawa',
    subline: 'to the last bite on your plate.',
    start: 0.555,
    end: 0.685,
    align: 'left',
    vAlign: 'bottom',
  },
  {
    id: 'beat-5',
    eyebrow: '05 • Filter Coffee Counter',
    headline: 'A cup of filter coffee',
    subline: 'to make the moment complete.',
    start: 0.715,
    end: 0.830,
    align: 'right',
    vAlign: 'bottom',
  },
  {
    id: 'beat-6',
    eyebrow: '06 • Welcome Home',
    headline: 'MAHALAXSHMI CAFE',
    subline: 'A taste of tradition, a feeling of home.',
    brandSignature: 'Mumbai • Authentic South Indian Udupi Kitchen',
    start: 0.860,
    end: 1.000,
    align: 'center',
    vAlign: 'center',
    holdFinal: true,
  },
];

const CHAPTER_NAVS: ChapterNav[] = [
  { index: '01', label: 'Mumbai Street', at: 0.00, headline: 'Every city has its own rhythm.', description: 'Morning sunlight outside MAHALAXSHMI CAFE.' },
  { index: '02', label: 'Step Inside', at: 0.21, headline: 'Step inside a familiar tradition.', description: 'Inside the sunlit Mumbai Udupi dining room.' },
  { index: '03', label: 'Kitchen', at: 0.37, headline: 'Freshly prepared with quiet care.', description: 'Traditional vessels, spices, and batter preparation.' },
  { index: '04', label: 'Hot Tawa', at: 0.55, headline: 'From the first sizzle on the tawa', description: 'Crisp masala dosa brought straight to your table.' },
  { index: '05', label: 'Filter Coffee', at: 0.71, headline: 'A cup of filter coffee', description: 'Frothy South Indian filter coffee poured steaming hot.' },
  { index: '06', label: 'Finale', at: 0.85, headline: 'MAHALAXSHMI CAFE', description: 'A taste of tradition, a feeling of home.' },
];

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (t: number): number => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

const formatPlateUrl = (plateNum: number): string =>
  assetUrl(`/cinema/plate_${String(plateNum).padStart(2, '0')}.webp`);

const drawVideoCover = (
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  canvasW: number,
  canvasH: number
) => {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) return;
  const scale = Math.max(canvasW / vw, canvasH / vh);
  const drawW = vw * scale;
  const drawH = vh * scale;
  ctx.drawImage(video, (canvasW - drawW) * 0.5, (canvasH - drawH) * 0.5, drawW, drawH);
};

const drawCameraPlate = (
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  canvasW: number,
  canvasH: number,
  zoom: number,
  cxNorm: number,
  cyNorm: number,
  alpha = 1
) => {
  if (!srcW || !srcH || alpha <= 0.002) return;
  const baseScale = Math.max(canvasW / srcW, canvasH / srcH);
  const drawW = srcW * baseScale * zoom;
  const drawH = srcH * baseScale * zoom;
  const maxOffsetX = Math.max(0, (drawW - canvasW) * 0.5);
  const maxOffsetY = Math.max(0, (drawH - canvasH) * 0.5);
  const dx = (canvasW - drawW) * 0.5 + (0.5 - cxNorm) * 2 * maxOffsetX;
  const dy = (canvasH - drawH) * 0.5 + (0.5 - cyNorm) * 2 * maxOffsetY;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.drawImage(source, dx, dy, drawW, drawH);
  ctx.restore();
};

export const CinematicStoryFilm: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const pctLabelRef = useRef<HTMLSpanElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const masterTlRef = useRef<gsap.core.Timeline | null>(null);
  const audioEngineRef = useRef<CinematicAudioEngine | null>(null);

  const platesRef = useRef<(HTMLImageElement | null)[]>(new Array(TOTAL_PLATES).fill(null));
  const loadedPlatesRef = useRef<Set<number>>(new Set());

  const targetProgressRef = useRef<number>(0);
  const smoothProgressRef = useRef<number>(0);
  const activeChapterRef = useRef<number>(0);
  const isInFilmViewRef = useRef<boolean>(false);
  const autoPlayRafRef = useRef<number>(0);
  const dimsRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 1280,
    height: 720,
    dpr: 1,
  });

  const [manifest, setManifest] = useState<VideoManifest>({
    ready: false,
    duration: FILM_DURATION_SECONDS,
    src: assetUrl('/video/mahalaxshmi-mumbai-scrub.mp4'),
    poster: assetUrl('/cinema/plate_01.webp'),
  });
  const [activeChapter, setActiveChapter] = useState<number>(0);
  const [bufferPct, setBufferPct] = useState<number>(0);
  const [videoReady, setVideoReady] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [manualChapter, setManualChapter] = useState<number>(0);
  const [scrollDurationVh, setScrollDurationVh] = useState<number>(760);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);

  // Initialize Web Audio storytelling engine once
  useEffect(() => {
    const engine = new CinematicAudioEngine({
      onSpeakingChange: (speaking) => setIsSpeaking(speaking),
      onEnabledChange: (enabled) => setSoundEnabled(enabled),
    });
    audioEngineRef.current = engine;
    return () => {
      engine.dispose();
      audioEngineRef.current = null;
    };
  }, []);

  // Load /video/manifest.json cleanly
  useEffect(() => {
    let active = true;
    fetch(assetUrl('/video/manifest.json'), { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: VideoManifest | null) => {
        if (active && data && typeof data.ready === 'boolean') {
          setManifest({
            ready: data.ready,
            duration: data.duration || FILM_DURATION_SECONDS,
            src: assetUrl(data.src || '/video/mahalaxshmi-mumbai-scrub.mp4'),
            poster: assetUrl(data.ready && data.poster ? data.poster : '/cinema/plate_01.webp'),
          });
        }
      })
      .catch(() => {
        // Keep cinema plate fallback
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqMobile = window.matchMedia('(max-width: 767px)');
    const syncPrefs = () => {
      setReducedMotion(mqMotion.matches);
      setScrollDurationVh(mqMobile.matches ? 500 : 760);
    };
    syncPrefs();
    mqMotion.addEventListener('change', syncPrefs);
    mqMobile.addEventListener('change', syncPrefs);
    return () => {
      mqMotion.removeEventListener('change', syncPrefs);
      mqMobile.removeEventListener('change', syncPrefs);
    };
  }, []);

  // Cancel Guided Auto-Play immediately if visitor takes manual scroll control
  useEffect(() => {
    if (!isAutoPlaying) return;

    const stopGuided = () => {
      window.cancelAnimationFrame(autoPlayRafRef.current);
      setIsAutoPlaying(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'Home', 'End', ' '].includes(e.key)) {
        stopGuided();
      }
    };

    window.addEventListener('wheel', stopGuided, { passive: true });
    window.addEventListener('touchstart', stopGuided, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', stopGuided);
      window.removeEventListener('touchstart', stopGuided);
      window.removeEventListener('keydown', onKeyDown);
      window.cancelAnimationFrame(autoPlayRafRef.current);
    };
  }, [isAutoPlaying]);

  // Preload fallback plates whenever manifest.ready is false
  useEffect(() => {
    if (reducedMotion || manifest.ready) return;
    let cancelled = false;
    platesRef.current = new Array(TOTAL_PLATES).fill(null);
    loadedPlatesRef.current = new Set();

    const loadPlate = (idx: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (cancelled) return;
          platesRef.current[idx] = img;
          loadedPlatesRef.current.add(idx);
          const pct = Math.round((loadedPlatesRef.current.size / TOTAL_PLATES) * 100);
          setBufferPct(pct);
          if (idx === 0 || loadedPlatesRef.current.size >= 4) setVideoReady(true);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = formatPlateUrl(idx + 1);
      });

    (async () => {
      await Promise.all([0, 1, 2, 3].map((i) => loadPlate(i)));
      if (cancelled) return;
      const queue = Array.from({ length: TOTAL_PLATES - 4 }, (_, i) => i + 4);
      let cursor = 0;
      const worker = async () => {
        while (!cancelled && cursor < queue.length) {
          await loadPlate(queue[cursor++]);
        }
      };
      await Promise.all(Array.from({ length: 6 }, () => worker()));
    })();

    return () => {
      cancelled = true;
      platesRef.current = [];
      loadedPlatesRef.current.clear();
    };
  }, [reducedMotion, manifest.ready]);

  // Responsive HiDPI Canvas sizing
  useEffect(() => {
    if (reducedMotion) return;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const updateSize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      dimsRef.current = { width, height, dpr };

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (manifest.ready && videoRef.current && videoRef.current.readyState >= 2) {
          drawVideoCover(ctx, videoRef.current, width, height);
        }
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [reducedMotion, manifest.ready]);

  // Video readiness listeners when manifest.ready is true
  useEffect(() => {
    if (reducedMotion || !manifest.ready) return;
    const video = videoRef.current;
    if (!video) return;

    const paintCurrent = () => {
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx && video.readyState >= 2) {
        const { width, height } = dimsRef.current;
        drawVideoCover(ctx, video, width, height);
      }
    };

    const onLoadedData = () => {
      setVideoReady(true);
      paintCurrent();
    };
    const onCanPlay = () => {
      setVideoReady(true);
      paintCurrent();
    };
    const onSeeked = () => paintCurrent();
    const onProgress = () => {
      if (!video.duration || !video.buffered.length) return;
      const end = video.buffered.end(video.buffered.length - 1);
      setBufferPct(Math.min(100, Math.round((end / video.duration) * 100)));
    };

    video.addEventListener('loadeddata', onLoadedData);
    video.addEventListener('canplaythrough', onCanPlay);
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('progress', onProgress);
    video.load();

    return () => {
      video.removeEventListener('loadeddata', onLoadedData);
      video.removeEventListener('canplaythrough', onCanPlay);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('progress', onProgress);
    };
  }, [reducedMotion, manifest.ready]);

  // Master GSAP Timeline + ScrollTrigger Pin + Dual-Mode Canvas + Audio Sync Loop
  useEffect(() => {
    if (reducedMotion) return;
    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    if (!wrapper || !stage) return;

    let rafId = 0;
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ paused: true });
      tl.set({}, {}, 1.0);

      TITLE_BEATS.forEach((beat) => {
        const el = stage.querySelector<HTMLElement>(`[data-beat-id="${beat.id}"]`);
        if (!el) return;

        const words = el.querySelectorAll<HTMLElement>('[data-word]');
        const subWords = el.querySelectorAll<HTMLElement>('[data-subword]');
        const eyebrow = el.querySelector<HTMLElement>('[data-eyebrow]');
        const rule = el.querySelector<HTMLElement>('[data-rule]');
        const sig = el.querySelector<HTMLElement>('[data-sig]');

        const span = beat.end - beat.start;
        const enterDur = span * 0.24;
        const exitStart = beat.holdFinal ? beat.end : beat.start + span * 0.77;
        const exitDur = beat.holdFinal ? 0 : span * 0.23;

        tl.set(el, { autoAlpha: 1 }, beat.start);
        if (eyebrow) {
          tl.fromTo(
            eyebrow,
            { yPercent: 108, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: enterDur * 0.85, ease: 'power3.out' },
            beat.start
          );
        }
        tl.fromTo(
          words,
          { yPercent: 108, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: enterDur, stagger: enterDur * 0.06, ease: 'power3.out' },
          beat.start
        );
        if (subWords.length > 0) {
          tl.fromTo(
            subWords,
            { yPercent: 108, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: enterDur * 0.9, stagger: enterDur * 0.05, ease: 'power3.out' },
            beat.start + enterDur * 0.24
          );
        }
        if (rule) {
          tl.fromTo(
            rule,
            { scaleX: 0, opacity: 0 },
            { scaleX: 1, opacity: 1, duration: enterDur * 0.9, ease: 'power2.out' },
            beat.start + enterDur * 0.22
          );
        }
        if (sig) {
          tl.fromTo(
            sig,
            { yPercent: 100, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: enterDur, ease: 'power3.out' },
            beat.start + enterDur * 0.36
          );
        }

        // Gentle unhurried float while scene plays
        tl.fromTo(el, { y: 10 }, { y: -10, duration: span, ease: 'none' }, beat.start);

        if (!beat.holdFinal) {
          tl.to(
            words,
            { yPercent: -108, opacity: 0, duration: exitDur, stagger: exitDur * 0.05, ease: 'power2.inOut' },
            exitStart
          );
          if (subWords.length > 0) {
            tl.to(
              subWords,
              { yPercent: -105, opacity: 0, duration: exitDur * 0.9, stagger: exitDur * 0.04, ease: 'power2.inOut' },
              exitStart
            );
          }
          const extras = [eyebrow, rule].filter(Boolean) as HTMLElement[];
          if (extras.length > 0) {
            tl.to(extras, { opacity: 0, yPercent: -55, duration: exitDur * 0.85, ease: 'power2.inOut' }, exitStart);
          }
          tl.set(el, { autoAlpha: 0 }, beat.end);
        }
      });

      masterTlRef.current = tl;

      scrollTriggerRef.current = ScrollTrigger.create({
        trigger: wrapper,
        pin: stage,
        start: 'top top',
        end: () => `+=${Math.round((scrollDurationVh / 100) * window.innerHeight)}`,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onToggle: (self) => {
          isInFilmViewRef.current = self.isActive;
          audioEngineRef.current?.update(targetProgressRef.current, self.isActive);
        },
        onUpdate: (self) => {
          targetProgressRef.current = self.progress;
          isInFilmViewRef.current = self.isActive;
          audioEngineRef.current?.update(self.progress, self.isActive);
        },
      });
    });

    const getBestPlate = (idx: number): HTMLImageElement | null => {
      if (platesRef.current[idx]?.complete && platesRef.current[idx]?.naturalWidth) {
        return platesRef.current[idx];
      }
      for (let d = 1; d < TOTAL_PLATES; d++) {
        if (idx - d >= 0 && platesRef.current[idx - d]?.complete) return platesRef.current[idx - d];
        if (idx + d < TOTAL_PLATES && platesRef.current[idx + d]?.complete) return platesRef.current[idx + d];
      }
      return null;
    };

    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const target = targetProgressRef.current;
      const current = smoothProgressRef.current;
      const lerp = 1 - Math.exp(-dt * 10);
      const p = Math.abs(target - current) < 0.0002 ? target : current + (target - current) * lerp;
      smoothProgressRef.current = p;

      if (masterTlRef.current) masterTlRef.current.progress(p);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.01, p).toFixed(4)})`;
      }
      if (pctLabelRef.current) {
        pctLabelRef.current.textContent = `${Math.round(p * 100)}%`;
      }

      let chIdx = 0;
      for (let i = 0; i < CHAPTER_NAVS.length; i++) {
        if (p >= CHAPTER_NAVS[i].at) chIdx = i;
      }
      if (chIdx !== activeChapterRef.current) {
        activeChapterRef.current = chIdx;
        setActiveChapter(chIdx);
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        const { width, height } = dimsRef.current;
        if (manifest.ready) {
          const video = videoRef.current;
          if (video && video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0) {
            const desiredTime = Math.min(video.duration - 0.04, Math.max(0, p * (video.duration - 0.04)));
            if (!video.seeking && Math.abs(video.currentTime - desiredTime) > 0.014) {
              video.currentTime = desiredTime;
            }
            if (video.readyState >= 2 && !video.seeking) {
              drawVideoCover(ctx, video, width, height);
            }
          }
        } else {
          let shotAIdx = SHOTS.length - 1;
          for (let i = 0; i < SHOTS.length; i++) {
            if (p >= SHOTS[i].start && p <= SHOTS[i].end) {
              shotAIdx = i;
              break;
            }
          }
          const shotA = SHOTS[shotAIdx];
          const shotB = shotAIdx + 1 < SHOTS.length ? SHOTS[shotAIdx + 1] : null;
          const imgA = getBestPlate(shotA.plate - 1);
          if (imgA) {
            ctx.fillStyle = '#120C08';
            ctx.fillRect(0, 0, width, height);
            const tA = clamp01((p - shotA.start) / Math.max(0.001, shotA.end - shotA.start));
            drawCameraPlate(
              ctx,
              imgA,
              imgA.naturalWidth,
              imgA.naturalHeight,
              width,
              height,
              shotA.startZoom + (shotA.endZoom - shotA.startZoom) * tA,
              shotA.startX + (shotA.endX - shotA.startX) * tA,
              shotA.startY + (shotA.endY - shotA.startY) * tA,
              1
            );
            if (shotB && p >= shotB.start) {
              const imgB = getBestPlate(shotB.plate - 1);
              if (imgB) {
                const blend = smoothstep((p - shotB.start) / Math.max(0.001, shotA.end - shotB.start));
                const tB = clamp01((p - shotB.start) / Math.max(0.001, shotB.end - shotB.start));
                drawCameraPlate(
                  ctx,
                  imgB,
                  imgB.naturalWidth,
                  imgB.naturalHeight,
                  width,
                  height,
                  shotB.startZoom + (shotB.endZoom - shotB.startZoom) * tB,
                  shotB.startX + (shotB.endX - shotB.startX) * tB,
                  shotB.startY + (shotB.endY - shotB.startY) * tB,
                  blend
                );
              }
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      scrollTriggerRef.current = null;
      masterTlRef.current?.kill();
      masterTlRef.current = null;
      mm.revert();
    };
  }, [reducedMotion, scrollDurationVh, manifest.ready]);

  const jumpToChapter = (idx: number, at: number) => {
    window.cancelAnimationFrame(autoPlayRafRef.current);
    setIsAutoPlaying(false);
    const st = scrollTriggerRef.current;
    if (!st) return;
    const pTarget = Math.min(0.99, at + 0.015);
    const targetY = st.start + (st.end - st.start) * pTarget;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
    if (audioEngineRef.current?.isEnabled()) {
      audioEngineRef.current.resetChaptersFrom(idx);
      audioEngineRef.current.update(pTarget, true, true);
    }
  };

  const handleToggleSound = async () => {
    const engine = audioEngineRef.current;
    if (!engine) return;
    await engine.toggle(smoothProgressRef.current);
  };

  const handleToggleGuidedPlay = async () => {
    if (isAutoPlaying) {
      window.cancelAnimationFrame(autoPlayRafRef.current);
      setIsAutoPlaying(false);
      return;
    }

    const st = scrollTriggerRef.current;
    if (!st) return;

    const totalSec = manifest.duration || FILM_DURATION_SECONDS;
    let startP = smoothProgressRef.current;
    if (startP >= 0.96 || !isInFilmViewRef.current) {
      startP = 0;
      window.scrollTo({ top: st.start, behavior: 'auto' });
      audioEngineRef.current?.resetChaptersFrom(0);
    }

    await audioEngineRef.current?.enable(startP);
    setIsAutoPlaying(true);

    const startTime = performance.now();
    const totalScrollDist = st.end - st.start;

    const stepAutoScroll = (now: number) => {
      const elapsedSec = (now - startTime) / 1000;
      const nextP = clamp01(startP + elapsedSec / totalSec);
      window.scrollTo(0, st.start + totalScrollDist * nextP);
      if (nextP < 0.998) {
        autoPlayRafRef.current = window.requestAnimationFrame(stepAutoScroll);
      } else {
        setIsAutoPlaying(false);
      }
    };

    autoPlayRafRef.current = window.requestAnimationFrame(stepAutoScroll);
  };

  const scrollToSignatures = () => {
    window.cancelAnimationFrame(autoPlayRafRef.current);
    setIsAutoPlaying(false);
    const el = document.getElementById('signatures');
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 76;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  if (reducedMotion) {
    const ch = CHAPTER_NAVS[manualChapter] ?? CHAPTER_NAVS[0];
    const plateNum = Math.min(TOTAL_PLATES, Math.max(1, Math.round(ch.at * (TOTAL_PLATES - 1)) + 1));
    return (
      <section
        id="cinematic-film"
        aria-label="MAHALAXSHMI CAFE Journey"
        className="relative bg-[#140E0A] py-20 text-cream"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs font-semibold tracking-[0.26em] uppercase text-gold-light">
              A Morning Inside MAHALAXSHMI CAFE
            </p>
            <button
              type="button"
              onClick={handleToggleSound}
              className="inline-flex cursor-pointer items-center gap-2 border border-gold/40 bg-[#1B130E] px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase text-gold-light transition-colors hover:border-gold"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{soundEnabled ? 'Mute Narration' : 'Listen With Narration'}</span>
            </button>
          </div>
          <div className="mt-5 overflow-hidden border border-gold/30 bg-black">
            {manifest.ready ? (
              <video
                src={manifest.src}
                poster={manifest.poster}
                controls
                muted
                playsInline
                className="aspect-video w-full object-cover"
              />
            ) : (
              <img
                src={formatPlateUrl(plateNum)}
                alt={ch.headline}
                className="aspect-video w-full object-cover"
              />
            )}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {CHAPTER_NAVS.map((item, idx) => (
              <button
                key={item.index}
                type="button"
                onClick={() => {
                  setManualChapter(idx);
                  if (audioEngineRef.current?.isEnabled()) {
                    audioEngineRef.current.resetChaptersFrom(idx);
                    audioEngineRef.current.update(item.at + 0.02, true, true);
                  }
                }}
                className={`cursor-pointer border px-3 py-1.5 text-xs uppercase tracking-wider ${
                  idx === manualChapter ? 'border-gold bg-gold text-coffee font-semibold' : 'border-cream/25 text-cream/80'
                }`}
              >
                {item.index} {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="cinematic-film"
      ref={wrapperRef}
      aria-label="MAHALAXSHMI CAFE Continuous Mumbai Restaurant Film"
      className="relative bg-[#120C08]"
    >
      <div
        ref={stageRef}
        className="relative h-screen w-full overflow-hidden bg-[#120C08] text-cream"
      >
        <img
          src={manifest.poster}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {manifest.ready && (
          <video
            ref={videoRef}
            src={manifest.src}
            poster={manifest.poster}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            className="pointer-events-none absolute h-px w-px opacity-0"
          />
        )}

        <canvas
          ref={canvasRef}
          aria-label="Continuous camera journey into MAHALAXSHMI CAFE"
          className="absolute inset-0 h-full w-full"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0906]/82 via-transparent to-[#0E0906]/55"
        />

        {/* Top Cinema HUD Bar */}
        <div className="pointer-events-none absolute inset-x-0 top-20 sm:top-24 z-20 mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-5 sm:px-8 lg:px-12">
          <div className="inline-flex items-center gap-3 border border-gold/35 bg-[#150E09]/70 px-4 py-1.5 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-turmeric" />
            <span className="text-[11px] font-semibold tracking-[0.24em] uppercase text-gold-light">
              Scene {CHAPTER_NAVS[activeChapter]?.index} — {CHAPTER_NAVS[activeChapter]?.label}
            </span>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            {!videoReady && (
              <div className="border border-cream/20 bg-[#150E09]/75 px-3 py-1.5 text-[11px] tracking-[0.16em] uppercase text-cream/85 backdrop-blur-sm">
                Loading <span className="ml-1 font-semibold text-gold-light">{bufferPct}%</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={soundEnabled}
              className={`inline-flex cursor-pointer items-center gap-2 border px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase backdrop-blur-sm transition-all ${
                soundEnabled
                  ? 'border-gold/70 bg-[#1B120C]/85 text-gold-light'
                  : 'border-gold/45 bg-[#150E09]/75 text-cream/90 hover:border-gold hover:text-gold-light'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-turmeric" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-gold-light/85" />
              )}
              <span>
                {soundEnabled ? (isSpeaking ? 'Narrating' : 'Sound On') : 'Enable Sound & Narration'}
              </span>
              {soundEnabled && isSpeaking && (
                <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
                  <span className="w-[2px] h-1.5 bg-turmeric animate-pulse" />
                  <span className="w-[2px] h-3 bg-gold-light animate-pulse" />
                  <span className="w-[2px] h-2 bg-turmeric animate-pulse" />
                </span>
              )}
              {!soundEnabled && (
                <span className="h-1.5 w-1.5 rounded-full bg-turmeric animate-pulse" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleGuidedPlay}
              aria-pressed={isAutoPlaying}
              className={`inline-flex cursor-pointer items-center gap-1.5 border px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase backdrop-blur-sm transition-all ${
                isAutoPlaying
                  ? 'border-turmeric bg-turmeric/90 text-coffee'
                  : 'border-cream/30 bg-[#150E09]/75 text-cream/90 hover:border-gold hover:text-gold-light'
              }`}
            >
              {isAutoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isAutoPlaying ? 'Pause Film' : 'Guided Play'}</span>
            </button>
          </div>
        </div>

        {/* Composition-Aware Narrative Title Layer */}
        <div className="pointer-events-none relative z-10 mx-auto h-full max-w-7xl px-5 sm:px-8 lg:px-12">
          {TITLE_BEATS.map((beat) => {
            const alignClass =
              beat.align === 'right'
                ? 'ml-auto items-end text-right'
                : beat.align === 'center'
                ? 'mx-auto items-center text-center'
                : 'mr-auto items-start text-left';

            const vPosClass =
              beat.vAlign === 'top'
                ? 'top-36 sm:top-40'
                : beat.vAlign === 'bottom'
                ? 'bottom-32 sm:bottom-36'
                : 'top-1/2 -translate-y-1/2';

            const ruleOrigin =
              beat.align === 'right'
                ? 'origin-right'
                : beat.align === 'center'
                ? 'origin-center'
                : 'origin-left';

            return (
              <div
                key={beat.id}
                data-beat-id={beat.id}
                style={{ opacity: 0, visibility: 'hidden' }}
                className={`pointer-events-none absolute inset-x-5 sm:inset-x-8 lg:inset-x-12 flex max-w-3xl flex-col will-change-transform ${vPosClass} ${alignClass}`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-12 -inset-y-8 -z-10 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(12,8,5,0.72)_0%,rgba(12,8,5,0.34)_52%,transparent_78%)] blur-md"
                />

                {beat.eyebrow && (
                  <div className="mb-2.5 overflow-hidden">
                    <span
                      data-eyebrow
                      className="inline-block text-[11px] font-semibold tracking-[0.28em] uppercase text-gold-light drop-shadow"
                    >
                      {beat.eyebrow}
                    </span>
                  </div>
                )}

                <h2 className="font-serif text-3xl sm:text-5xl lg:text-[3.55rem] font-semibold leading-[1.08] tracking-[0.02em] text-cream drop-shadow-[0_4px_24px_rgba(0,0,0,0.75)]">
                  {beat.headline.split(' ').map((word, idx) => (
                    <span
                      key={`${word}-${idx}`}
                      className="mr-[0.25em] inline-block overflow-hidden align-bottom pb-[0.06em]"
                    >
                      <span data-word className="inline-block will-change-transform">
                        {word}
                      </span>
                    </span>
                  ))}
                </h2>

                {beat.subline && (
                  <p className="mt-2.5 font-serif text-xl sm:text-3xl lg:text-[2.15rem] italic font-normal leading-snug text-gold-light drop-shadow-[0_4px_20px_rgba(0,0,0,0.7)]">
                    {beat.subline.split(' ').map((word, idx) => (
                      <span
                        key={`${word}-${idx}`}
                        className="mr-[0.24em] inline-block overflow-hidden align-bottom pb-[0.05em]"
                      >
                        <span data-subword className="inline-block will-change-transform">
                          {word}
                        </span>
                      </span>
                    ))}
                  </p>
                )}

                <div
                  data-rule
                  aria-hidden="true"
                  className={`mt-4 h-[1px] w-24 sm:w-32 bg-gradient-to-r from-gold-light via-turmeric to-transparent ${ruleOrigin}`}
                />

                {beat.brandSignature && (
                  <div className="pointer-events-auto mt-5 flex flex-col items-center gap-4 overflow-hidden">
                    <p
                      data-sig
                      className="text-xs sm:text-sm font-semibold tracking-[0.30em] uppercase text-cream/95"
                    >
                      {beat.brandSignature}
                    </p>
                    <button
                      type="button"
                      onClick={scrollToSignatures}
                      className="inline-flex cursor-pointer items-center gap-2 border border-gold/60 bg-leaf/85 px-5 py-2.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-cream backdrop-blur-sm transition-colors hover:bg-leaf-mid"
                    >
                      <span>Explore Signature Dishes</span>
                      <ArrowDownRight className="h-3.5 w-3.5 text-gold-light" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Interactive Chapter Scrubber */}
        <div className="absolute inset-x-0 bottom-5 sm:bottom-7 z-20 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="border border-cream/15 bg-[#120C08]/78 px-4 py-3 backdrop-blur-md sm:px-6">
            <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar text-[10px] sm:text-[11px] tracking-[0.14em] uppercase">
              <div className="flex items-center gap-2 sm:gap-5">
                {CHAPTER_NAVS.map((chapter, idx) => {
                  const isActive = idx === activeChapter;
                  return (
                    <button
                      key={chapter.index}
                      type="button"
                      onClick={() => jumpToChapter(idx, chapter.at)}
                      className={`cursor-pointer whitespace-nowrap px-1.5 py-0.5 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-gold ${
                        isActive
                          ? 'font-semibold text-gold-light'
                          : idx < activeChapter
                          ? 'text-cream/75 hover:text-cream'
                          : 'text-cream/45 hover:text-cream/80'
                      }`}
                    >
                      <span className="mr-1 opacity-60">{chapter.index}</span>
                      {chapter.label}
                    </button>
                  );
                })}
              </div>

              <span ref={pctLabelRef} className="shrink-0 font-mono text-[11px] text-gold-light">
                0%
              </span>
            </div>

            <div className="mt-2 h-[2px] w-full overflow-hidden bg-cream/15">
              <div
                ref={progressBarRef}
                style={{ transform: 'scaleX(0.01)' }}
                className="h-full w-full origin-left bg-gradient-to-r from-turmeric via-gold-light to-terracotta will-change-transform"
              />
            </div>

            <div className="mt-1.5 flex items-center justify-between text-[10px] tracking-[0.16em] uppercase text-cream/60">
              <span>Scroll down to move through the hotel • Scroll up to rewind</span>
              {bufferPct < 100 && videoReady && <span>Buffered {bufferPct}%</span>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
