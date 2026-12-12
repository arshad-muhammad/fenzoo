export type SongGenre = "hindi-love" | "english-phonk";

export interface NfcDiscSongConfig {
  id: string;
  label: string;
  trackTitle: string;
  genre: SongGenre;
  genreLabel: string;
  color: string;
  glow: string;
  baseHex: string;
  modelShellHex: string;
  modelBodyHex: string;
  isLightBg: boolean;
  bpm: number;
  bassNotes: number[];
  leadNotes: number[];
  chordNotes: number[][];
  audioUrl?: string;
}

export const NFC_DISC_SONGS: NfcDiscSongConfig[] = [
  {
    id: "butter",
    label: "Gold",
    trackTitle: "Tera Ban Jaunga · Acoustic Mix",
    genre: "hindi-love",
    genreLabel: "Hindi Love",
    color: "#F2BD2E",
    glow: "#FFE17D",
    baseHex: "#E8BA3C",
    modelShellHex: "#FFF2C2",
    modelBodyHex: "#FAF2D8",
    isLightBg: true,
    bpm: 88,
    bassNotes: [146.83, 146.83, 110.0, 110.0, 123.47, 123.47, 98.0, 110.0],
    leadNotes: [587.33, 659.25, 739.99, 659.25, 587.33, 493.88, 587.33, 440.0],
    chordNotes: [
      [293.66, 369.99, 440.0],
      [220.0, 277.18, 329.63],
    ],
  },
  {
    id: "crimson",
    label: "Crimson",
    trackTitle: "Tum Hi Ho · Midnight Strings",
    genre: "hindi-love",
    genreLabel: "Hindi Love",
    color: "#9A1628",
    glow: "#FF7B8E",
    baseHex: "#6D0D1D",
    modelShellHex: "#F4BCC6",
    modelBodyHex: "#FCE8EC",
    isLightBg: false,
    bpm: 76,
    bassNotes: [130.81, 130.81, 116.54, 116.54, 103.83, 103.83, 98.0, 116.54],
    leadNotes: [523.25, 622.25, 587.33, 523.25, 466.16, 415.3, 466.16, 392.0],
    chordNotes: [
      [261.63, 311.13, 392.0],
      [207.65, 261.63, 311.13],
    ],
  },
  {
    id: "violet",
    label: "Violet",
    trackTitle: "Tokyo Drift · Shadow Phonk",
    genre: "english-phonk",
    genreLabel: "English Phonk",
    color: "#7D3FD6",
    glow: "#C094FF",
    baseHex: "#3C1878",
    modelShellHex: "#D1B5FF",
    modelBodyHex: "#1D162B",
    isLightBg: false,
    bpm: 132,
    bassNotes: [73.42, 73.42, 73.42, 87.31, 65.41, 65.41, 82.41, 73.42],
    leadNotes: [587.33, 0, 698.46, 587.33, 523.25, 0, 659.25, 587.33],
    chordNotes: [
      [146.83, 220.0, 261.63],
      [130.81, 196.0, 246.94],
    ],
  },
  {
    id: "rose",
    label: "Rose",
    trackTitle: "Kesariya · Velvet Sunset",
    genre: "hindi-love",
    genreLabel: "Hindi Love",
    color: "#E94793",
    glow: "#FF98C9",
    baseHex: "#9E1F5B",
    modelShellHex: "#FFC4E1",
    modelBodyHex: "#FDF0F6",
    isLightBg: false,
    bpm: 94,
    bassNotes: [130.81, 164.81, 196.0, 146.83, 130.81, 146.83, 164.81, 130.81],
    leadNotes: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25],
    chordNotes: [
      [261.63, 329.63, 392.0, 493.88],
      [293.66, 349.23, 440.0, 523.25],
    ],
  },
  {
    id: "cobalt",
    label: "Cobalt",
    trackTitle: "Midnight Racer · Cowbell Phonk",
    genre: "english-phonk",
    genreLabel: "English Phonk",
    color: "#2664D8",
    glow: "#82B2FF",
    baseHex: "#143882",
    modelShellHex: "#A8C8FF",
    modelBodyHex: "#121C33",
    isLightBg: false,
    bpm: 128,
    bassNotes: [65.41, 65.41, 77.78, 65.41, 58.27, 58.27, 73.42, 65.41],
    leadNotes: [523.25, 622.25, 0, 523.25, 466.16, 587.33, 0, 523.25],
    chordNotes: [
      [130.81, 155.56, 196.0],
      [116.54, 146.83, 174.61],
    ],
  },
  {
    id: "emerald",
    label: "Emerald",
    trackTitle: "Neon Drift · Deep Phonk",
    genre: "english-phonk",
    genreLabel: "English Phonk",
    color: "#2E9D5B",
    glow: "#78F0A8",
    baseHex: "#155431",
    modelShellHex: "#A9F2C7",
    modelBodyHex: "#12261C",
    isLightBg: false,
    bpm: 124,
    bassNotes: [82.41, 82.41, 98.0, 82.41, 73.42, 73.42, 92.5, 82.41],
    leadNotes: [659.25, 0, 783.99, 739.99, 659.25, 0, 587.33, 659.25],
    chordNotes: [
      [164.81, 196.0, 246.94],
      [146.83, 185.0, 220.0],
    ],
  },
  {
    id: "amber",
    label: "Amber",
    trackTitle: "Channa Mereya · Soulful Reprise",
    genre: "hindi-love",
    genreLabel: "Hindi Love",
    color: "#F27229",
    glow: "#FFB480",
    baseHex: "#A84212",
    modelShellHex: "#FFD2B3",
    modelBodyHex: "#FDF3EC",
    isLightBg: false,
    bpm: 82,
    bassNotes: [146.83, 130.81, 116.54, 110.0, 98.0, 110.0, 130.81, 146.83],
    leadNotes: [587.33, 659.25, 587.33, 523.25, 466.16, 440.0, 466.16, 523.25],
    chordNotes: [
      [293.66, 349.23, 440.0],
      [233.08, 293.66, 349.23],
    ],
  },
  {
    id: "cyan",
    label: "Cyan",
    trackTitle: "Frostbite · House Phonk",
    genre: "english-phonk",
    genreLabel: "English Phonk",
    color: "#18A3DC",
    glow: "#85E5FF",
    baseHex: "#0E628A",
    modelShellHex: "#B5ECFF",
    modelBodyHex: "#102533",
    isLightBg: false,
    bpm: 134,
    bassNotes: [69.3, 69.3, 82.41, 69.3, 61.74, 61.74, 73.42, 69.3],
    leadNotes: [554.37, 659.25, 0, 739.99, 659.25, 554.37, 493.88, 0],
    chordNotes: [
      [138.59, 164.81, 207.65],
      [123.47, 146.83, 185.0],
    ],
  },
  {
    id: "ivory",
    label: "Ivory",
    trackTitle: "Raabta · Moonlight Piano",
    genre: "hindi-love",
    genreLabel: "Hindi Love",
    color: "#EFE6E8",
    glow: "#FFFFFF",
    baseHex: "#FCFBF9",
    modelShellHex: "#FFFFFF",
    modelBodyHex: "#FBF9F8",
    isLightBg: true,
    bpm: 80,
    bassNotes: [130.81, 130.81, 98.0, 98.0, 110.0, 110.0, 98.0, 130.81],
    leadNotes: [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33],
    chordNotes: [
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ],
  },
];

class NfcSongEngine {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private step = 0;
  private currentSong: NfcDiscSongConfig | null = null;
  private audioEl: HTMLAudioElement | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public playDiscDropAndSong(song: NfcDiscSongConfig) {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.currentSong = song;
    this.step = 0;

    // NFC magnetic click chime
    const now = ctx.currentTime;
    const tapOsc = ctx.createOscillator();
    const tapGain = ctx.createGain();
    tapOsc.type = "sine";
    tapOsc.frequency.setValueAtTime(540, now);
    tapOsc.frequency.exponentialRampToValueAtTime(1080, now + 0.08);
    tapGain.gain.setValueAtTime(0.08, now);
    tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    tapOsc.connect(tapGain);
    tapGain.connect(ctx.destination);
    tapOsc.start(now);
    tapOsc.stop(now + 0.15);

    if (song.audioUrl) {
      const audio = new Audio(song.audioUrl);
      audio.loop = true;
      audio.volume = 0.75;
      this.audioEl = audio;
      void audio.play().catch(() => {
        if (this.audioEl === audio) {
          this.audioEl = null;
          const fallbackMs = (60 / song.bpm / 2) * 1000;
          this.triggerStep();
          this.timerId = window.setInterval(() => this.triggerStep(), fallbackMs);
        }
      });
      return;
    }

    const sixteenthMs = (60 / song.bpm / 2) * 1000;
    this.triggerStep();
    this.timerId = window.setInterval(() => this.triggerStep(), sixteenthMs);
  }

  private triggerStep() {
    if (!this.ctx || !this.currentSong) return;
    const ctx = this.ctx;
    const song = this.currentSong;
    const now = ctx.currentTime;

    if (song.genre === "english-phonk") {
      this.playPhonkStep(ctx, song, now);
    } else {
      this.playHindiLoveStep(ctx, song, now);
    }
    this.step += 1;
  }

  private playPhonkStep(ctx: AudioContext, song: NfcDiscSongConfig, now: number) {
    const idx = this.step % song.leadNotes.length;

    // 1. Punchy 808 Kick + Sub Bass on downbeats
    if (this.step % 2 === 0) {
      const subFreq = song.bassNotes[idx % song.bassNotes.length];
      const kickOsc = ctx.createOscillator();
      const kickGain = ctx.createGain();
      kickOsc.type = "sine";
      kickOsc.frequency.setValueAtTime(145, now);
      kickOsc.frequency.exponentialRampToValueAtTime(subFreq, now + 0.075);

      kickGain.gain.setValueAtTime(0.22, now);
      kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      kickOsc.connect(kickGain);
      kickGain.connect(ctx.destination);
      kickOsc.start(now);
      kickOsc.stop(now + 0.38);
    }

    // 2. Signature 808 Cowbell Melody (Dual square oscillators @ 1 : 1.485 + Bandpass)
    const cowbellFreq = song.leadNotes[idx];
    if (cowbellFreq > 0) {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const bp = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = "square";
      osc2.type = "square";
      osc1.frequency.setValueAtTime(cowbellFreq, now);
      osc2.frequency.setValueAtTime(cowbellFreq * 1.485, now);

      bp.type = "bandpass";
      bp.frequency.setValueAtTime(cowbellFreq * 1.6, now);
      bp.Q.value = 2.4;

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc1.connect(bp);
      osc2.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.24);
      osc2.stop(now + 0.24);
    }

    // 3. Phonk Snare / Clap on beat 3 & 7
    if (this.step % 4 === 2) {
      this.playNoiseBurst(ctx, now, 0.11, 1400, "bandpass", 0.085);
    }

    // 4. Crispy Phonk Hi-Hat
    this.playNoiseBurst(ctx, now, 0.035, 7200, "highpass", this.step % 2 === 1 ? 0.04 : 0.02);

    // 5. Dark Atmospheric Pad every 8 steps
    if (this.step % 8 === 0) {
      const chord = song.chordNotes[(this.step / 8) % song.chordNotes.length];
      for (const freq of chord) {
        const pad = ctx.createOscillator();
        const padGain = ctx.createGain();
        pad.type = "sawtooth";
        pad.frequency.setValueAtTime(freq, now);
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 650;
        padGain.gain.setValueAtTime(0.001, now);
        padGain.gain.linearRampToValueAtTime(0.018, now + 0.12);
        padGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        pad.connect(lp);
        lp.connect(padGain);
        padGain.connect(ctx.destination);
        pad.start(now);
        pad.stop(now + 1.25);
      }
    }
  }

  private playHindiLoveStep(ctx: AudioContext, song: NfcDiscSongConfig, now: number) {
    const idx = this.step % song.leadNotes.length;

    // 1. Soft Tabla / Acoustic Bass Thump
    if (this.step % 2 === 0) {
      const bassFreq = song.bassNotes[idx % song.bassNotes.length];
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = "sine";
      bassOsc.frequency.setValueAtTime(bassFreq * 1.25, now);
      bassOsc.frequency.exponentialRampToValueAtTime(bassFreq, now + 0.06);
      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.linearRampToValueAtTime(0.11, now + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      bassOsc.connect(bassGain);
      bassGain.connect(ctx.destination);
      bassOsc.start(now);
      bassOsc.stop(now + 0.45);
    }

    // 2. Romantic Acoustic Chord Arpeggio Swell
    if (this.step % 4 === 0) {
      const chord = song.chordNotes[(this.step / 4) % song.chordNotes.length];
      chord.forEach((freq, i) => {
        const strumStart = now + i * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, strumStart);
        gain.gain.setValueAtTime(0.001, strumStart);
        gain.gain.linearRampToValueAtTime(0.035, strumStart + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, strumStart + 0.95);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(strumStart);
        osc.stop(strumStart + 1.0);
      });
    }

    // 3. Bansuri / Expressive Hindi Melody Lead with gentle vibrato
    const leadFreq = song.leadNotes[idx];
    if (leadFreq > 0) {
      const leadOsc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const leadGain = ctx.createGain();

      leadOsc.type = "sine";
      leadOsc.frequency.setValueAtTime(leadFreq * 0.96, now);
      leadOsc.frequency.exponentialRampToValueAtTime(leadFreq, now + 0.05);

      lfo.frequency.setValueAtTime(5.2, now);
      lfoGain.gain.setValueAtTime(4.5, now);
      lfo.connect(lfoGain);
      lfoGain.connect(leadOsc.frequency);

      leadGain.gain.setValueAtTime(0.001, now);
      leadGain.gain.linearRampToValueAtTime(0.068, now + 0.05);
      leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

      leadOsc.connect(leadGain);
      leadGain.connect(ctx.destination);
      lfo.start(now);
      leadOsc.start(now);
      lfo.stop(now + 0.44);
      leadOsc.stop(now + 0.44);
    }

    // 4. Gentle Shaker / Ghungroo Groove
    if (this.step % 2 === 1) {
      this.playNoiseBurst(ctx, now, 0.04, 5800, "highpass", 0.018);
    }
  }

  private playNoiseBurst(
    ctx: AudioContext,
    now: number,
    duration: number,
    filterFreq: number,
    filterType: BiquadFilterType,
    volume: number
  ) {
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public stop() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl = null;
    }
    this.currentSong = null;
  }
}

export const nfcSongEngine = new NfcSongEngine();
