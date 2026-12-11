export interface NfcDiscSongConfig {
  id: string;
  label: string;
  color: string;
  glow: string;
  baseHex: string;
  isLightBg: boolean;
  bpm: number;
  bassNotes: number[];
  leadNotes: number[];
  chordNotes: number[][];
  leadWave: OscillatorType;
}

export const NFC_DISC_SONGS: NfcDiscSongConfig[] = [
  {
    id: "butter",
    label: "Gold",
    color: "#F2BD2E",
    glow: "#FFE074",
    baseHex: "#E8B938",
    isLightBg: true,
    bpm: 114,
    bassNotes: [130.81, 130.81, 146.83, 164.81, 196.0, 196.0, 174.61, 146.83],
    leadNotes: [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33],
    chordNotes: [
      [261.63, 329.63, 392.0, 493.88],
      [293.66, 349.23, 440.0, 523.25],
    ],
    leadWave: "triangle",
  },
  {
    id: "crimson",
    label: "Crimson",
    color: "#9A1628",
    glow: "#FF7588",
    baseHex: "#6D0D1D",
    isLightBg: false,
    bpm: 84,
    bassNotes: [110.0, 110.0, 98.0, 98.0, 87.31, 87.31, 98.0, 110.0],
    leadNotes: [440.0, 523.25, 659.25, 587.33, 523.25, 493.88, 440.0, 392.0],
    chordNotes: [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
    ],
    leadWave: "sine",
  },
  {
    id: "violet",
    label: "Violet",
    color: "#7D3FD6",
    glow: "#B88CFF",
    baseHex: "#4B228F",
    isLightBg: false,
    bpm: 102,
    bassNotes: [146.83, 146.83, 174.61, 174.61, 130.81, 130.81, 110.0, 130.81],
    leadNotes: [587.33, 698.46, 880.0, 698.46, 783.99, 659.25, 587.33, 523.25],
    chordNotes: [
      [293.66, 349.23, 440.0, 523.25],
      [261.63, 329.63, 392.0, 493.88],
    ],
    leadWave: "sawtooth",
  },
  {
    id: "emerald",
    label: "Emerald",
    color: "#2E9D5B",
    glow: "#6FE8A0",
    baseHex: "#1B633A",
    isLightBg: false,
    bpm: 96,
    bassNotes: [130.81, 164.81, 196.0, 164.81, 146.83, 174.61, 220.0, 196.0],
    leadNotes: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88],
    chordNotes: [
      [261.63, 329.63, 392.0, 440.0],
      [293.66, 349.23, 440.0, 493.88],
    ],
    leadWave: "sine",
  },
  {
    id: "cobalt",
    label: "Cobalt",
    color: "#2664D8",
    glow: "#78A8FF",
    baseHex: "#1A459C",
    isLightBg: false,
    bpm: 118,
    bassNotes: [123.47, 123.47, 146.83, 146.83, 164.81, 164.81, 146.83, 123.47],
    leadNotes: [493.88, 659.25, 739.99, 987.77, 739.99, 659.25, 587.33, 493.88],
    chordNotes: [
      [246.94, 293.66, 369.99, 440.0],
      [293.66, 369.99, 440.0, 587.33],
    ],
    leadWave: "triangle",
  },
  {
    id: "rose",
    label: "Rose",
    color: "#E94793",
    glow: "#FF92C5",
    baseHex: "#A82464",
    isLightBg: false,
    bpm: 108,
    bassNotes: [164.81, 164.81, 146.83, 146.83, 130.81, 130.81, 146.83, 164.81],
    leadNotes: [659.25, 783.99, 987.77, 880.0, 783.99, 659.25, 587.33, 659.25],
    chordNotes: [
      [329.63, 392.0, 493.88, 587.33],
      [261.63, 329.63, 392.0, 493.88],
    ],
    leadWave: "triangle",
  },
  {
    id: "cyan",
    label: "Cyan",
    color: "#18A3DC",
    glow: "#7CE0FF",
    baseHex: "#1275A3",
    isLightBg: false,
    bpm: 78,
    bassNotes: [130.81, 196.0, 146.83, 220.0, 164.81, 246.94, 146.83, 196.0],
    leadNotes: [783.99, 880.0, 1046.5, 987.77, 880.0, 783.99, 659.25, 587.33],
    chordNotes: [
      [261.63, 392.0, 493.88, 659.25],
      [293.66, 440.0, 523.25, 659.25],
    ],
    leadWave: "sine",
  },
  {
    id: "orange",
    label: "Amber",
    color: "#F27229",
    glow: "#FFB07A",
    baseHex: "#B54814",
    isLightBg: false,
    bpm: 90,
    bassNotes: [146.83, 110.0, 130.81, 98.0, 110.0, 130.81, 146.83, 164.81],
    leadNotes: [587.33, 659.25, 783.99, 659.25, 523.25, 587.33, 659.25, 440.0],
    chordNotes: [
      [293.66, 349.23, 440.0, 523.25],
      [220.0, 261.63, 329.63, 392.0],
    ],
    leadWave: "triangle",
  },
  {
    id: "ivory",
    label: "Ivory",
    color: "#EFE6E8",
    glow: "#FFFFFF",
    baseHex: "#FCFBF9",
    isLightBg: true,
    bpm: 92,
    bassNotes: [130.81, 130.81, 98.0, 98.0, 110.0, 110.0, 98.0, 130.81],
    leadNotes: [523.25, 659.25, 783.99, 1046.5, 987.77, 880.0, 783.99, 659.25],
    chordNotes: [
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
    ],
    leadWave: "sine",
  },
];

class NfcSongEngine {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private step = 0;
  private currentSong: NfcDiscSongConfig | null = null;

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

  public playDiscDropAndSong(song: NfcDiscSongConfig) {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.currentSong = song;
    this.step = 0;

    // Subtle magnetic NFC tap click + rising chime
    const now = ctx.currentTime;
    const tapOsc = ctx.createOscillator();
    const tapGain = ctx.createGain();
    tapOsc.type = "sine";
    tapOsc.frequency.setValueAtTime(520, now);
    tapOsc.frequency.exponentialRampToValueAtTime(1040, now + 0.08);
    tapGain.gain.setValueAtTime(0.08, now);
    tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    tapOsc.connect(tapGain);
    tapGain.connect(ctx.destination);
    tapOsc.start(now);
    tapOsc.stop(now + 0.15);

    const eighthMs = (60 / song.bpm / 2) * 1000;
    this.triggerStep();
    this.timerId = window.setInterval(() => this.triggerStep(), eighthMs);
  }

  private triggerStep() {
    if (!this.ctx || !this.currentSong) return;
    const ctx = this.ctx;
    const song = this.currentSong;
    const now = ctx.currentTime;
    const idx = this.step % song.leadNotes.length;

    // 1. Warm Bass Pulse on even steps
    if (this.step % 2 === 0) {
      const bassFreq = song.bassNotes[idx % song.bassNotes.length];
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = "triangle";
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.linearRampToValueAtTime(0.09, now + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      bassOsc.connect(bassGain);
      bassGain.connect(ctx.destination);
      bassOsc.start(now);
      bassOsc.stop(now + 0.36);
    }

    // 2. Soft Warm Pad Chord every 4 steps
    if (this.step % 4 === 0) {
      const chord = song.chordNotes[(this.step / 4) % song.chordNotes.length];
      for (const freq of chord) {
        const padOsc = ctx.createOscillator();
        const padGain = ctx.createGain();
        padOsc.type = "sine";
        padOsc.frequency.setValueAtTime(freq, now);
        padGain.gain.setValueAtTime(0.001, now);
        padGain.gain.linearRampToValueAtTime(0.028, now + 0.08);
        padGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
        padOsc.connect(padGain);
        padGain.connect(ctx.destination);
        padOsc.start(now);
        padOsc.stop(now + 0.95);
      }
    }

    // 3. Lead Melody Voice
    const leadFreq = song.leadNotes[idx];
    const leadOsc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const leadGain = ctx.createGain();

    leadOsc.type = song.leadWave;
    leadOsc.frequency.setValueAtTime(leadFreq, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(song.leadWave === "sawtooth" ? 1600 : 2800, now);

    leadGain.gain.setValueAtTime(0.001, now);
    leadGain.gain.linearRampToValueAtTime(
      song.leadWave === "sawtooth" ? 0.032 : 0.055,
      now + 0.015
    );
    leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    leadOsc.connect(filter);
    filter.connect(leadGain);
    leadGain.connect(ctx.destination);
    leadOsc.start(now);
    leadOsc.stop(now + 0.3);

    // 4. Soft Hi-Hat Vinyl Groove Tick on off-beats
    if (this.step % 2 === 1) {
      const bufferSize = Math.floor(ctx.sampleRate * 0.03);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 6000;
      const nGain = ctx.createGain();
      nGain.gain.value = 0.03;
      noise.connect(hp);
      hp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
    }

    this.step += 1;
  }

  public stop() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.currentSong = null;
  }
}

export const nfcSongEngine = new NfcSongEngine();
