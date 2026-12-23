/**
 * Gentle Web Audio API ambient Indian wedding soundscape
 * (Warm tanpura drone in C# / Raga Yaman-inspired soft santoor/harp plucks + ribbon chime).
 * Zero external MP3 dependencies so audio works instantaneously on Render & Vercel.
 * If `customMusicUrl` is provided in weddingConfig.ts, plays that audio track instead.
 */
class WeddingAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  private droneOscs: OscillatorNode[] = [];
  private melodyTimer: number | null = null;
  private isPlaying = false;
  private noteIndex = 0;
  private readonly targetVolume = 0.52;

  private clearFade(): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  /** Warm up the audio buffer quietly before the guest taps the bow */
  public preload(customUrl?: string): void {
    if (!customUrl || customUrl.trim().length === 0 || typeof window === 'undefined') return;
    if (!this.htmlAudio) {
      const audio = new Audio(customUrl);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      this.htmlAudio = audio;
    }
  }

  private fadeHtmlAudio(toVolume: number, durationMs: number, pauseAfter = false): void {
    const audio = this.htmlAudio;
    if (!audio) return;
    this.clearFade();
    const startVol = audio.volume;
    const steps = 16;
    const stepMs = Math.max(16, Math.round(durationMs / steps));
    let current = 0;
    this.fadeTimer = window.setInterval(() => {
      current += 1;
      const t = Math.min(1, current / steps);
      audio.volume = Math.max(0, Math.min(1, startVol + (toVolume - startVol) * t));
      if (t >= 1) {
        this.clearFade();
        if (pauseAfter && !this.isPlaying) {
          audio.pause();
        }
      }
    }, stepMs);
  }

  // Raga Yaman / serene romantic pentatonic frequencies (Sa Re Ga Pa Dha Sa'...)
  private readonly scale = [
    261.63, // C4
    293.66, // D4
    329.63, // E4
    392.0, // G4
    440.0, // A4
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
  ];

  private readonly pattern = [0, 2, 3, 5, 4, 3, 2, 4, 5, 7, 5, 3, 4, 2, 1, 0];

  public getPlaying(): boolean {
    return this.isPlaying;
  }

  public playRibbonChime(): void {
    try {
      const ctx = this.ensureContext();
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;
      const shimmerNotes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      shimmerNotes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.09);

        gain.gain.setValueAtTime(0.0001, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.065, now + i * 0.09 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 1.8);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 2.0);
      });
    } catch {
      // Gracefully ignore blocked autoplay environments
    }
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  public start(customUrl?: string): boolean {
    if (this.isPlaying) return true;

    if (customUrl && customUrl.trim().length > 0) {
      try {
        if (!this.htmlAudio || this.htmlAudio.getAttribute('src') !== customUrl) {
          this.preload(customUrl);
        }
        const audio = this.htmlAudio!;
        this.clearFade();
        audio.volume = 0.04;
        const playPromise = audio.play();
        this.isPlaying = true;
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              if (this.isPlaying) {
                this.fadeHtmlAudio(this.targetVolume, 1200);
              }
            })
            .catch(() => {
              this.isPlaying = false;
              this.clearFade();
            });
        } else {
          this.fadeHtmlAudio(this.targetVolume, 1200);
        }
        return true;
      } catch {
        this.isPlaying = false;
        return false;
      }
    }

    try {
      const ctx = this.ensureContext();
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.32, ctx.currentTime + 1.6);
      master.connect(ctx.destination);
      this.masterGain = master;

      // Soft warm tanpura pad (C3 & G3)
      const droneFreqs = [130.81, 196.0, 261.63];
      droneFreqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, ctx.currentTime);

        gain.gain.setValueAtTime(idx === 0 ? 0.08 : 0.035, ctx.currentTime);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        osc.start();
        this.droneOscs.push(osc);
      });

      // Gentle harp / santoor-like melodic notes
      const playNextNote = () => {
        if (!this.ctx || !this.masterGain || !this.isPlaying) return;
        const now = this.ctx.currentTime;
        const idx = this.pattern[this.noteIndex % this.pattern.length];
        const freq = this.scale[idx];
        this.noteIndex += 1;

        const osc = this.ctx.createOscillator();
        const harmonic = this.ctx.createOscillator();
        const env = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        harmonic.type = 'triangle';
        harmonic.frequency.setValueAtTime(freq * 2, now);

        const harmGain = this.ctx.createGain();
        harmGain.gain.setValueAtTime(0.06, now);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.11, now + 0.08);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

        osc.connect(env);
        harmonic.connect(harmGain);
        harmGain.connect(env);
        env.connect(this.masterGain);

        osc.start(now);
        harmonic.start(now);
        osc.stop(now + 3.5);
        harmonic.stop(now + 3.5);
      };

      this.isPlaying = true;
      playNextNote();
      this.melodyTimer = window.setInterval(playNextNote, 1850);
      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  public stop(): void {
    this.isPlaying = false;

    if (this.htmlAudio) {
      this.fadeHtmlAudio(0, 360, true);
    }

    if (this.melodyTimer !== null) {
      clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }

    if (this.ctx && this.masterGain) {
      try {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      } catch {
        // Ignore teardown issues
      }
    }

    const oldOscs = this.droneOscs;
    this.droneOscs = [];
    window.setTimeout(() => {
      oldOscs.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Already stopped
        }
      });
    }, 520);
  }

  public toggle(customUrl?: string): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start(customUrl);
  }
}

export const weddingAudio = new WeddingAudioEngine();
