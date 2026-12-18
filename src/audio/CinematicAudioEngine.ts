import { assetUrl } from '../utils/assetUrl';

export interface AudioChapterMeta {
  id: string;
  narration: string;
  duration: number;
  start: number;
  end: number;
}

export interface AudioManifest {
  ready: boolean;
  duration: number;
  music: string;
  beds: {
    street: string;
    hall: string;
    kitchen: string;
    coffee: string;
  };
  chapters: AudioChapterMeta[];
}

type BedKey = keyof AudioManifest['beds'];

const BED_KEYS: BedKey[] = ['street', 'hall', 'kitchen', 'coffee'];

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Smooth trapezoid gain curve in [0..1] for environmental crossfades. */
const envelope = (p: number, fadeInStart: number, peakStart: number, peakEnd: number, fadeOutEnd: number): number => {
  if (p <= fadeInStart || p >= fadeOutEnd) return 0;
  if (p < peakStart) {
    const t = clamp01((p - fadeInStart) / Math.max(0.001, peakStart - fadeInStart));
    return t * t * (3 - 2 * t);
  }
  if (p > peakEnd) {
    const t = clamp01(1 - (p - peakEnd) / Math.max(0.001, fadeOutEnd - peakEnd));
    return t * t * (3 - 2 * t);
  }
  return 1;
};

export class CinematicAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bedMasterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private narrationGain: GainNode | null = null;
  private bedGains: Partial<Record<BedKey, GainNode>> = {};

  private buffers = new Map<string, AudioBuffer>();
  private loadingBuffers = new Map<string, Promise<AudioBuffer | null>>();
  private loopsStarted = false;
  private loopSources: AudioBufferSourceNode[] = [];

  private manifest: AudioManifest | null = null;
  private enabled = false;
  private isDisposed = false;
  private inView = false;
  private lastProgress = 0;

  private activeNarrationSource: AudioBufferSourceNode | null = null;
  private activeNarrationGain: GainNode | null = null;
  private currentChapterIdx = -1;
  private playedChapters = new Set<number>();
  private debounceTimer: number | null = null;
  private speakingCount = 0;

  private onSpeakingChange?: (speaking: boolean) => void;
  private onEnabledChange?: (enabled: boolean) => void;

  constructor(callbacks?: {
    onSpeakingChange?: (speaking: boolean) => void;
    onEnabledChange?: (enabled: boolean) => void;
  }) {
    this.onSpeakingChange = callbacks?.onSpeakingChange;
    this.onEnabledChange = callbacks?.onEnabledChange;
    void this.loadManifest();
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public async loadManifest(): Promise<AudioManifest | null> {
    if (this.manifest) return this.manifest;
    try {
      const res = await fetch(assetUrl('/audio/manifest.json'), { cache: 'no-store' });
      if (!res.ok) return null;
      const data = (await res.json()) as AudioManifest;
      if (data && data.ready && Array.isArray(data.chapters)) {
        this.manifest = data;
        return data;
      }
    } catch {
      // Graceful silence if audio assets are absent
    }
    return null;
  }

  private ensureContext(): AudioContext | null {
    if (this.isDisposed) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = this.enabled ? 0.92 : 0;
      master.connect(ctx.destination);
      this.masterGain = master;

      const bedMaster = ctx.createGain();
      bedMaster.gain.value = 1;
      bedMaster.connect(master);
      this.bedMasterGain = bedMaster;

      const music = ctx.createGain();
      music.gain.value = 0;
      music.connect(master);
      this.musicGain = music;

      const narr = ctx.createGain();
      narr.gain.value = 0.96;
      narr.connect(master);
      this.narrationGain = narr;

      for (const key of BED_KEYS) {
        const g = ctx.createGain();
        g.gain.value = 0;
        g.connect(bedMaster);
        this.bedGains[key] = g;
      }
    }
    return this.ctx;
  }

  private fetchBuffer(url: string): Promise<AudioBuffer | null> {
    if (this.buffers.has(url)) {
      return Promise.resolve(this.buffers.get(url)!);
    }
    const pending = this.loadingBuffers.get(url);
    if (pending) return pending;

    const promise = (async () => {
      try {
        const ctx = this.ensureContext();
        if (!ctx) return null;
        const res = await fetch(assetUrl(url));
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        this.buffers.set(url, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.loadingBuffers.delete(url);
      }
    })();

    this.loadingBuffers.set(url, promise);
    return promise;
  }

  private async ensureLoopsStarted(): Promise<void> {
    if (this.loopsStarted || this.isDisposed) return;
    const manifest = await this.loadManifest();
    const ctx = this.ensureContext();
    if (!manifest || !ctx || this.loopsStarted) return;

    this.loopsStarted = true;
    const startLoop = async (url: string, targetNode: GainNode | undefined) => {
      if (!targetNode || this.isDisposed) return;
      const buf = await this.fetchBuffer(url);
      if (!buf || this.isDisposed || !this.ctx) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(targetNode);
      src.start(0);
      this.loopSources.push(src);
    };

    void startLoop(manifest.music, this.musicGain ?? undefined);
    for (const key of BED_KEYS) {
      void startLoop(manifest.beds[key], this.bedGains[key]);
    }
    // Pre-warm chapter narrations gently in background
    manifest.chapters.forEach((ch) => {
      void this.fetchBuffer(ch.narration);
    });
  }

  public async enable(initialProgress?: number): Promise<void> {
    if (this.isDisposed) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore if browser rejects outside gesture
      }
    }

    this.enabled = true;
    this.onEnabledChange?.(true);

    if (this.masterGain) {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.92, now, 0.14);
    }

    await this.ensureLoopsStarted();
    const p = initialProgress ?? this.lastProgress;
    this.update(p, true, true);
  }

  public mute(): void {
    this.enabled = false;
    this.onEnabledChange?.(false);
    if (this.debounceTimer !== null) {
      window.clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    this.stopCurrentNarration();
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0, now, 0.10);
    }
  }

  public async toggle(currentProgress?: number): Promise<boolean> {
    if (this.enabled) {
      this.mute();
      return false;
    }
    await this.enable(currentProgress);
    return true;
  }

  public resetChaptersFrom(chapterIdx: number): void {
    for (const played of Array.from(this.playedChapters)) {
      if (played >= chapterIdx) {
        this.playedChapters.delete(played);
      }
    }
  }

  public update(progress: number, activeInView: boolean, immediate = false): void {
    if (this.isDisposed) return;
    const p = clamp01(progress);
    this.lastProgress = p;
    this.inView = activeInView;

    if (!this.enabled || !this.ctx || !this.manifest) return;

    const now = this.ctx.currentTime;
    const isSpeaking = this.speakingCount > 0;
    const duckBeds = isSpeaking ? 0.42 : 1.0;
    const duckMusic = isSpeaking ? 0.45 : 1.0;

    // Crossfade the 4 Mumbai Udupi environmental beds continuously across 42s chapters
    const weights: Record<BedKey, number> = activeInView
      ? {
          street: envelope(p, -0.05, 0.01, 0.16, 0.25) * 0.22,
          hall:
            (envelope(p, 0.16, 0.22, 0.36, 0.43) * 0.24) +
            (envelope(p, 0.60, 0.64, 0.70, 0.75) * 0.16),
          kitchen: envelope(p, 0.34, 0.40, 0.60, 0.67) * 0.22,
          coffee: envelope(p, 0.68, 0.74, 0.92, 1.03) * 0.23,
        }
      : { street: 0, hall: 0, kitchen: 0, coffee: 0 };

    for (const key of BED_KEYS) {
      const g = this.bedGains[key];
      if (g) {
        g.gain.setTargetAtTime(weights[key], now, 0.18);
      }
    }

    if (this.bedMasterGain) {
      this.bedMasterGain.gain.setTargetAtTime(duckBeds, now, isSpeaking ? 0.14 : 0.45);
    }

    if (this.musicGain) {
      const baseMusic = activeInView ? 0.16 * duckMusic : 0;
      this.musicGain.gain.setTargetAtTime(baseMusic, now, isSpeaking ? 0.16 : 0.45);
    }

    if (!activeInView) {
      if (this.debounceTimer !== null) {
        window.clearTimeout(this.debounceTimer);
        this.debounceTimer = null;
      }
      return;
    }

    const chIdx = this.findChapterIndex(p);
    if (chIdx !== this.currentChapterIdx) {
      // Allow downstream chapters to replay cleanly on reverse-then-forward scrolling
      if (chIdx < this.currentChapterIdx) {
        this.resetChaptersFrom(chIdx + 1);
      }
      this.currentChapterIdx = chIdx;
    }

    if (!this.playedChapters.has(chIdx)) {
      if (immediate) {
        if (this.debounceTimer !== null) {
          window.clearTimeout(this.debounceTimer);
          this.debounceTimer = null;
        }
        void this.playChapterNarration(chIdx);
      } else {
        if (this.debounceTimer !== null) {
          window.clearTimeout(this.debounceTimer);
        }
        const targetIdx = chIdx;
        this.debounceTimer = window.setTimeout(() => {
          this.debounceTimer = null;
          if (this.enabled && this.inView && this.currentChapterIdx === targetIdx) {
            void this.playChapterNarration(targetIdx);
          }
        }, 200);
      }
    }
  }

  private findChapterIndex(p: number): number {
    const chapters = this.manifest?.chapters ?? [];
    for (let i = 0; i < chapters.length; i++) {
      if (p >= chapters[i].start && p <= chapters[i].end) {
        return i;
      }
    }
    return Math.max(0, chapters.length - 1);
  }

  private stopCurrentNarration(): void {
    const prevSrc = this.activeNarrationSource;
    const prevGain = this.activeNarrationGain;
    this.activeNarrationSource = null;
    this.activeNarrationGain = null;

    if (prevSrc && prevGain && this.ctx) {
      const now = this.ctx.currentTime;
      prevGain.gain.cancelScheduledValues(now);
      prevGain.gain.setTargetAtTime(0, now, 0.05);
      window.setTimeout(() => {
        try {
          prevSrc.stop();
          prevSrc.disconnect();
          prevGain.disconnect();
        } catch {
          // Already stopped
        }
      }, 140);
    }

    if (this.speakingCount > 0) {
      this.speakingCount = 0;
      this.onSpeakingChange?.(false);
    }
  }

  public async playChapterNarration(chapterIdx: number): Promise<void> {
    if (this.isDisposed || !this.enabled || !this.manifest) return;
    const ch = this.manifest.chapters[chapterIdx];
    if (!ch) return;

    this.playedChapters.add(chapterIdx);
    const buf = await this.fetchBuffer(ch.narration);
    if (!buf || this.isDisposed || !this.enabled || !this.ctx || !this.narrationGain) return;

    // Ensure no older clip overlaps if two async fetches raced
    this.stopCurrentNarration();

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const voiceGain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    voiceGain.gain.setValueAtTime(0.001, now);
    voiceGain.gain.linearRampToValueAtTime(1.0, now + 0.06);

    src.connect(voiceGain);
    voiceGain.connect(this.narrationGain);

    this.activeNarrationSource = src;
    this.activeNarrationGain = voiceGain;
    this.speakingCount = 1;
    this.onSpeakingChange?.(true);
    this.update(this.lastProgress, this.inView, false);

    src.onended = () => {
      if (this.activeNarrationSource === src) {
        this.activeNarrationSource = null;
        this.activeNarrationGain = null;
        this.speakingCount = 0;
        this.onSpeakingChange?.(false);
        this.update(this.lastProgress, this.inView, false);
      }
      try {
        src.disconnect();
        voiceGain.disconnect();
      } catch {
        // Already torn down
      }
    };

    src.start(0);
  }

  public dispose(): void {
    this.isDisposed = true;
    if (this.debounceTimer !== null) {
      window.clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    this.stopCurrentNarration();
    for (const src of this.loopSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Already stopped
      }
    }
    this.loopSources = [];
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}
