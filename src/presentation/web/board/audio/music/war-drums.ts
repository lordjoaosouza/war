import type { Synthesizer } from '../synthesizer.ts';

interface Overtone {
  readonly ratio: number;
  readonly share: number;
  readonly seconds: number;
}

const FLAM_SECONDS = 0.022;
const ACCENT_FORCE = 0.9;
const ROLL_STROKE_SECONDS = 0.044;
const ROLL_FIRST_FORCE = 0.3;
const TIMPANI_STRIKE = 1.06;
const TIMPANI_OVERTONES: readonly Overtone[] = [
  { ratio: 1, share: 1, seconds: 1.3 },
  { ratio: 1.5, share: 0.6, seconds: 0.8 },
  { ratio: 2, share: 0.42, seconds: 0.55 },
  { ratio: 2.44, share: 0.24, seconds: 0.35 },
];

export class WarDrums {
  private readonly synthesizer: Synthesizer;

  constructor(synthesizer: Synthesizer) {
    this.synthesizer = synthesizer;
  }

  snare(at: number, force: number, volume: number): void {
    if (force >= ACCENT_FORCE) this.snareStroke(at - FLAM_SECONDS, volume * 0.3);
    this.snareStroke(at, volume * force);
  }

  snareRoll(at: number, seconds: number, force: number, volume: number): void {
    const strokes = Math.round(seconds / ROLL_STROKE_SECONDS);
    for (let stroke = 0; stroke < strokes; stroke++) {
      const growth = ROLL_FIRST_FORCE + (1 - ROLL_FIRST_FORCE) * (stroke / strokes);
      this.snareStroke(at + (stroke * seconds) / strokes, volume * force * growth);
    }
  }

  bassDrum(at: number, force: number, volume: number): void {
    this.synthesizer.playTone(at, { wave: 'sine', fromHz: 96, toHz: 48, seconds: 0.5, volume: volume * force });
    this.synthesizer.playNoise(at, {
      filter: 'lowpass',
      fromHz: 480,
      resonance: 0.6,
      seconds: 0.1,
      volume: volume * force,
    });
  }

  timpani(at: number, hertz: number, volume: number): void {
    for (const { ratio, share, seconds } of TIMPANI_OVERTONES) {
      const toHz = hertz * ratio;
      const fromHz = toHz * TIMPANI_STRIKE;
      this.synthesizer.playTone(at, { wave: 'sine', fromHz, toHz, seconds, volume: volume * share });
    }
    this.synthesizer.playNoise(at, { filter: 'lowpass', fromHz: 700, resonance: 0.5, seconds: 0.06, volume });
  }

  cymbals(at: number, force: number, volume: number): void {
    this.synthesizer.playNoise(at, {
      filter: 'highpass',
      fromHz: 5200,
      resonance: 0.4,
      seconds: 2.4,
      volume: volume * force,
      attackSeconds: 0.004,
    });
    this.synthesizer.playNoise(at, {
      filter: 'bandpass',
      fromHz: 3100,
      resonance: 0.6,
      seconds: 0.7,
      volume: volume * force * 0.7,
    });
  }

  private snareStroke(at: number, volume: number): void {
    this.synthesizer.playNoise(at, { filter: 'highpass', fromHz: 1700, resonance: 0.6, seconds: 0.12, volume });
    this.synthesizer.playNoise(at, {
      filter: 'bandpass',
      fromHz: 900,
      resonance: 0.9,
      seconds: 0.05,
      volume: volume * 0.8,
    });
    this.synthesizer.playTone(at, { wave: 'triangle', fromHz: 240, toHz: 180, seconds: 0.07, volume: volume * 0.6 });
  }
}
