import type { Percussion } from './percussion.ts';
import type { Synthesizer } from './synthesizer.ts';

export type BattleSide = 'attack' | 'defense';

type BellNote = readonly [delaySeconds: number, pitch: 'low' | 'high'];

const LOUDEST_HIT_STRENGTH = 16;

const CONTINENT_WON_TUNE: readonly BellNote[] = [
  [0, 'low'],
  [0.14, 'low'],
  [0.28, 'high'],
  [0.49, 'high'],
  [0.7, 'high'],
];
const CONTINENT_LOST_TUNE: readonly BellNote[] = [
  [0, 'high'],
  [0.2, 'low'],
  [0.4, 'low'],
];

const LOST_PAIR_PITCH = {
  attack: { fromHz: 330, toHz: 170 },
  defense: { fromHz: 520, toHz: 300 },
} as const;

export class GameSounds {
  private readonly synthesizer: Synthesizer;
  private readonly percussion: Percussion;

  constructor(synthesizer: Synthesizer, percussion: Percussion) {
    this.synthesizer = synthesizer;
    this.percussion = percussion;
  }

  dieHit(at: number, strength: number): void {
    const loudness = Math.min(1, strength / LOUDEST_HIT_STRENGTH);
    this.synthesizer.playNoise(at, {
      filter: 'bandpass',
      fromHz: 2300 + Math.random() * 900,
      resonance: 1.1,
      seconds: 0.034,
      volume: 0.34 + loudness * 1.5,
    });
    this.synthesizer.playTone(at, {
      wave: 'sine',
      fromHz: 940 + Math.random() * 240,
      toHz: 680,
      seconds: 0.045,
      volume: 0.16 + loudness * 0.56,
    });
  }

  tokenLanded(at: number): void {
    const hertz = 1050 + Math.random() * 260;
    this.synthesizer.playTone(at, { wave: 'sine', fromHz: hertz, toHz: hertz * 0.86, seconds: 0.07, volume: 0.46 });
    this.synthesizer.playTone(at, {
      wave: 'sine',
      fromHz: hertz * 1.72,
      toHz: hertz * 1.6,
      seconds: 0.04,
      volume: 0.2,
    });
    this.synthesizer.playNoise(at, { filter: 'bandpass', fromHz: 3000, resonance: 1, seconds: 0.02, volume: 0.5 });
  }

  whoosh(at: number, volume = 1): void {
    this.synthesizer.playTone(at, { wave: 'sine', fromHz: 132, toHz: 64, seconds: 0.2, volume: 0.8 * volume });
    this.synthesizer.playNoise(at, {
      filter: 'lowpass',
      fromHz: 2600,
      toHz: 420,
      resonance: 0.5,
      seconds: 0.32,
      volume: 0.62 * volume,
      attackSeconds: 0.03,
    });
  }

  wind(at: number, seconds = 0.5): void {
    this.synthesizer.playNoise(at, {
      filter: 'bandpass',
      fromHz: 380,
      toHz: 1500,
      resonance: 0.8,
      seconds,
      volume: 0.42,
      attackSeconds: seconds * 0.45,
    });
  }

  pairLost(at: number, side: BattleSide): void {
    this.synthesizer.playTone(at, { wave: 'triangle', ...LOST_PAIR_PITCH[side], seconds: 0.12, volume: 0.55 });
    this.synthesizer.playNoise(at, { filter: 'bandpass', fromHz: 1500, resonance: 0.8, seconds: 0.055, volume: 1 });
    this.percussion.bassDrum(at, 0.5, 0.2);
  }

  turnStarted(at: number): void {
    this.percussion.bassDrum(at, 0.7);
    this.percussion.frameDrum(at + 0.15, 0.2);
    this.percussion.frameDrum(at + 0.3, 0.26);
    this.percussion.bassDrum(at + 0.45, 0.5);
  }

  playerJoined(at: number): void {
    this.whoosh(at);
    this.percussion.lowBell(at + 0.06, 0.24);
    this.percussion.highBell(at + 0.2, 0.24);
  }

  territoryConquered(at: number): void {
    [0, 0.09, 0.18, 0.27, 0.36].forEach((delay, i) => this.percussion.frameDrum(at + delay, 0.16 + i * 0.035));
    this.percussion.bassDrum(at + 0.45, 0.85);
    this.percussion.snare(at + 0.45, 0.24);
    this.percussion.highBell(at + 0.45, 0.15);
    this.percussion.highBell(at + 0.6, 0.13);
  }

  defenseHeld(at: number): void {
    this.percussion.highBell(at, 0.2);
    this.percussion.lowBell(at + 0.13, 0.24);
  }

  continentWon(at: number): void {
    this.ringTune(at, CONTINENT_WON_TUNE);
    this.percussion.bassDrum(at, 0.7);
    this.percussion.bassDrum(at + 0.7, 0.85);
    for (let i = 0; i < 6; i++) this.percussion.snare(at + 0.7 + i * 0.07, 0.2 - i * 0.02);
  }

  continentLost(at: number): void {
    this.ringTune(at, CONTINENT_LOST_TUNE);
    this.percussion.bassDrum(at, 0.7);
    this.percussion.bassDrum(at + 0.4, 0.85);
  }

  playerEliminated(at: number): void {
    this.percussion.whistle(at, 0.62);
    this.percussion.whistle(at + 0.72, 0.16);
    for (let i = 0; i < 14; i++) this.percussion.snare(at + 0.9 + i * 0.055, 0.07 + i * 0.013);
    this.percussion.bassDrum(at + 1.7, 1, 0.7);
    this.whoosh(at);
  }

  cardTraded(at: number, index: number): void {
    const volume = 0.2 + index * 0.05;
    this.whoosh(at, 0.7);
    if (index > 0) this.percussion.highBell(at + 0.02, volume);
    else this.percussion.lowBell(at + 0.02, volume);
  }

  private ringTune(at: number, tune: readonly BellNote[]): void {
    for (const [delay, pitch] of tune) {
      if (pitch === 'high') this.percussion.highBell(at + delay, 0.18);
      else this.percussion.lowBell(at + delay, 0.18);
    }
  }
}
