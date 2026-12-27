export interface Tone {
  readonly wave: OscillatorType;
  readonly fromHz: number;
  readonly toHz: number;
  readonly seconds: number;
  readonly volume: number;
}

export interface NoiseBurst {
  readonly filter: BiquadFilterType;
  readonly fromHz: number;
  readonly toHz?: number;
  readonly resonance: number;
  readonly seconds: number;
  readonly volume: number;
  readonly attackSeconds?: number;
}

const SILENCE = 0.0008;
const TONE_ATTACK_SECONDS = 0.002;
const NOISE_ATTACK_SECONDS = 0.001;
const RELEASE_MARGIN_SECONDS = 0.02;
const LOWEST_AUDIBLE_HZ = 20;
const PITCH_SLIDE_SHARE = 0.7;
const NOISE_SECONDS = 1;
const LATEST_NOISE_START = 0.9;

function createNoise(context: BaseAudioContext): AudioBuffer {
  const { sampleRate } = context;
  const buffer = context.createBuffer(1, sampleRate * NOISE_SECONDS, sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return buffer;
}

export class Synthesizer {
  readonly context: BaseAudioContext;
  readonly output: AudioNode;
  private readonly noise: AudioBuffer;

  constructor(context: BaseAudioContext, output: AudioNode, noise = createNoise(context)) {
    this.context = context;
    this.output = output;
    this.noise = noise;
  }

  routedTo(output: AudioNode): Synthesizer {
    return new Synthesizer(this.context, output, this.noise);
  }

  playTone(at: number, { wave, fromHz, toHz, seconds, volume }: Tone): void {
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(fromHz, at);
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(LOWEST_AUDIBLE_HZ, toHz),
      at + seconds * PITCH_SLIDE_SHARE,
    );
    this.shape(envelope.gain, at, TONE_ATTACK_SECONDS, seconds, volume);
    oscillator.connect(envelope).connect(this.output);
    oscillator.start(at);
    oscillator.stop(at + seconds + RELEASE_MARGIN_SECONDS);
  }

  playNoise(at: number, burst: NoiseBurst): void {
    const { fromHz, toHz = fromHz, seconds, attackSeconds = NOISE_ATTACK_SECONDS } = burst;
    const source = this.context.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    const filter = this.context.createBiquadFilter();
    filter.type = burst.filter;
    filter.frequency.setValueAtTime(fromHz, at);
    if (toHz !== fromHz) filter.frequency.exponentialRampToValueAtTime(toHz, at + seconds);
    filter.Q.value = burst.resonance;
    const envelope = this.context.createGain();
    this.shape(envelope.gain, at, attackSeconds, seconds, burst.volume);
    source.connect(filter).connect(envelope).connect(this.output);
    source.start(at, Math.random() * LATEST_NOISE_START);
    source.stop(at + seconds + RELEASE_MARGIN_SECONDS);
  }

  private shape(gain: AudioParam, at: number, attackSeconds: number, seconds: number, volume: number): void {
    gain.setValueAtTime(0, at);
    gain.linearRampToValueAtTime(volume, at + attackSeconds);
    gain.exponentialRampToValueAtTime(SILENCE, at + seconds);
  }
}
