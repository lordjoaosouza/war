import type { Synthesizer } from '../synthesizer.ts';

interface Timbre {
  readonly wave: OscillatorType;
  readonly detuneCents: readonly number[];
  readonly attackSeconds: number;
  readonly fadeSeconds: number;
  readonly held: number;
  readonly releaseSeconds: number;
  readonly brightness: number;
  readonly heldBrightness: number;
  readonly vibratoCents: number;
  readonly position: number;
}

const TIMBRES = {
  trumpets: {
    wave: 'sawtooth',
    detuneCents: [-5, 4],
    attackSeconds: 0.028,
    fadeSeconds: 0.12,
    held: 0.72,
    releaseSeconds: 0.06,
    brightness: 7,
    heldBrightness: 4.2,
    vibratoCents: 7,
    position: 0.25,
  },
  horns: {
    wave: 'sawtooth',
    detuneCents: [-7, 6],
    attackSeconds: 0.055,
    fadeSeconds: 0.2,
    held: 0.8,
    releaseSeconds: 0.09,
    brightness: 4.6,
    heldBrightness: 3,
    vibratoCents: 5,
    position: -0.3,
  },
  trombones: {
    wave: 'sawtooth',
    detuneCents: [-6, 7],
    attackSeconds: 0.04,
    fadeSeconds: 0.16,
    held: 0.7,
    releaseSeconds: 0.07,
    brightness: 8,
    heldBrightness: 4.5,
    vibratoCents: 0,
    position: 0.12,
  },
  strings: {
    wave: 'sawtooth',
    detuneCents: [-9, 0, 9],
    attackSeconds: 0.35,
    fadeSeconds: 0.6,
    held: 0.9,
    releaseSeconds: 0.4,
    brightness: 4,
    heldBrightness: 3.4,
    vibratoCents: 8,
    position: -0.1,
  },
  cellos: {
    wave: 'sawtooth',
    detuneCents: [-8, 8],
    attackSeconds: 0.01,
    fadeSeconds: 0.07,
    held: 0.18,
    releaseSeconds: 0.05,
    brightness: 9,
    heldBrightness: 3,
    vibratoCents: 0,
    position: -0.18,
  },
} as const satisfies Readonly<Record<string, Timbre>>;

export type Section = keyof typeof TIMBRES;

const FILTER_RESONANCE = 0.7;
const FIRST_BRIGHTNESS_SHARE = 0.35;
const RELEASE_TAIL = 6;

const VIBRATO_HZ = 5.3;
const VIBRATO_DELAY_SECONDS = 0.32;
const VIBRATO_GROWTH_SECONDS = 0.2;

export class Ensemble {
  private readonly synthesizer: Synthesizer;

  constructor(synthesizer: Synthesizer) {
    this.synthesizer = synthesizer;
  }

  play(section: Section, at: number, hertz: number, seconds: number, volume: number): void {
    const timbre: Timbre = TIMBRES[section];
    const { context, output } = this.synthesizer;
    const attackEnd = at + timbre.attackSeconds;
    const releaseAt = Math.max(attackEnd, at + seconds - timbre.releaseSeconds);
    const endsAt = releaseAt + timbre.releaseSeconds * RELEASE_TAIL;

    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = FILTER_RESONANCE;
    filter.frequency.setValueAtTime(hertz * timbre.brightness * FIRST_BRIGHTNESS_SHARE, at);
    filter.frequency.linearRampToValueAtTime(hertz * timbre.brightness, attackEnd);
    filter.frequency.setTargetAtTime(hertz * timbre.heldBrightness, attackEnd, timbre.fadeSeconds);

    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(volume, attackEnd);
    envelope.gain.setTargetAtTime(volume * timbre.held, attackEnd, timbre.fadeSeconds);
    envelope.gain.setTargetAtTime(0, releaseAt, timbre.releaseSeconds);

    const place = context.createStereoPanner();
    place.pan.value = timbre.position;
    filter.connect(envelope).connect(place).connect(output);

    const vibrates = timbre.vibratoCents > 0 && seconds > VIBRATO_DELAY_SECONDS;
    const vibrato = vibrates ? this.vibrato(at + VIBRATO_DELAY_SECONDS, endsAt, timbre.vibratoCents) : null;
    for (const cents of timbre.detuneCents) {
      const oscillator = context.createOscillator();
      oscillator.type = timbre.wave;
      oscillator.frequency.value = hertz;
      oscillator.detune.value = cents;
      vibrato?.connect(oscillator.detune);
      oscillator.connect(filter);
      oscillator.start(at);
      oscillator.stop(endsAt);
    }
  }

  private vibrato(startsAt: number, endsAt: number, cents: number): GainNode {
    const { context } = this.synthesizer;
    const wave = context.createOscillator();
    wave.frequency.value = VIBRATO_HZ;
    const depth = context.createGain();
    depth.gain.value = 0;
    depth.gain.setTargetAtTime(cents, startsAt, VIBRATO_GROWTH_SECONDS);
    wave.connect(depth);
    wave.start(startsAt);
    wave.stop(endsAt);
    return depth;
  }
}
