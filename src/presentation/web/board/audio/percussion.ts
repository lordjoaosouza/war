import type { Synthesizer } from './synthesizer.ts';

const HIGH_BELL_HZ = 1174;
const LOW_BELL_HZ = 783;
const BELL_OVERTONE = 2.76;

const WHISTLE_START_HZ = 2050;
const WHISTLE_HZ = 2380;
const WHISTLE_PEA_HZ = 34;
const WHISTLE_PEA_DEPTH = 0.45;
const WHISTLE_ATTACK_SECONDS = 0.012;
const WHISTLE_RELEASE_SECONDS = 0.03;

export class Percussion {
  private readonly synthesizer: Synthesizer;

  constructor(synthesizer: Synthesizer) {
    this.synthesizer = synthesizer;
  }

  bassDrum(at: number, volume = 0.8, seconds = 0.42): void {
    this.synthesizer.playTone(at, { wave: 'sine', fromHz: 92, toHz: 54, seconds, volume });
    this.synthesizer.playNoise(at, {
      filter: 'lowpass',
      fromHz: 420,
      resonance: 0.5,
      seconds: 0.05,
      volume: volume * 0.5,
    });
  }

  frameDrum(at: number, volume: number): void {
    this.synthesizer.playTone(at, { wave: 'triangle', fromHz: 980, toHz: 760, seconds: 0.07, volume });
    this.synthesizer.playNoise(at, {
      filter: 'bandpass',
      fromHz: 3400,
      resonance: 0.9,
      seconds: 0.035,
      volume: volume * 0.9,
    });
  }

  snare(at: number, volume: number): void {
    this.synthesizer.playNoise(at, { filter: 'highpass', fromHz: 1900, resonance: 0.6, seconds: 0.085, volume });
    this.synthesizer.playTone(at, { wave: 'triangle', fromHz: 230, toHz: 170, seconds: 0.06, volume: volume * 0.7 });
  }

  shaker(at: number, volume: number): void {
    this.synthesizer.playNoise(at, {
      filter: 'highpass',
      fromHz: 6200,
      resonance: 0.7,
      seconds: 0.05,
      volume,
      attackSeconds: 0.008,
    });
  }

  highBell(at: number, volume: number): void {
    this.bell(at, HIGH_BELL_HZ, volume);
  }

  lowBell(at: number, volume: number): void {
    this.bell(at, LOW_BELL_HZ, volume);
  }

  whistle(at: number, seconds: number, volume = 0.11): void {
    const { context, output } = this.synthesizer;
    const breath = context.createOscillator();
    breath.type = 'triangle';
    breath.frequency.setValueAtTime(WHISTLE_START_HZ, at);
    breath.frequency.linearRampToValueAtTime(WHISTLE_HZ, at + 0.03);
    const pea = context.createOscillator();
    pea.frequency.value = WHISTLE_PEA_HZ;
    const peaDepth = context.createGain();
    peaDepth.gain.value = volume * WHISTLE_PEA_DEPTH;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(volume, at + WHISTLE_ATTACK_SECONDS);
    envelope.gain.setValueAtTime(volume, at + Math.max(0.02, seconds - WHISTLE_RELEASE_SECONDS));
    envelope.gain.linearRampToValueAtTime(0, at + seconds);
    const flutter = context.createGain();
    flutter.gain.value = 1;
    pea.connect(peaDepth).connect(flutter.gain);
    breath.connect(flutter).connect(envelope).connect(output);
    for (const oscillator of [breath, pea]) {
      oscillator.start(at);
      oscillator.stop(at + seconds + 0.02);
    }
  }

  private bell(at: number, hertz: number, volume: number): void {
    const overtone = hertz * BELL_OVERTONE;
    this.synthesizer.playTone(at, { wave: 'triangle', fromHz: hertz, toHz: hertz, seconds: 0.26, volume });
    this.synthesizer.playTone(at, {
      wave: 'sine',
      fromHz: overtone,
      toHz: overtone,
      seconds: 0.12,
      volume: volume * 0.45,
    });
  }
}
