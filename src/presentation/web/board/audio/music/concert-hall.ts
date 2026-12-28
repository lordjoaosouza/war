const REVERBERATION_SECONDS = 2.1;
const DECAY_POWER = 2.6;
const DAMPING_AT_START = 0.35;
const DAMPING_AT_END = 0.9;
const CHANNELS = 2;
const REVERBERATION_VOLUME = 0.32;
const AIR_ABSORPTION = { fromHz: 4200, decibels: -8 };

function impulseOf(context: BaseAudioContext): AudioBuffer {
  const length = Math.round(context.sampleRate * REVERBERATION_SECONDS);
  const impulse = context.createBuffer(CHANNELS, length, context.sampleRate);
  for (let channel = 0; channel < CHANNELS; channel++) {
    const samples = impulse.getChannelData(channel);
    let damped = 0;
    for (let i = 0; i < length; i++) {
      const elapsed = i / length;
      const damping = DAMPING_AT_START + (DAMPING_AT_END - DAMPING_AT_START) * elapsed;
      damped = damped * damping + (Math.random() * 2 - 1) * (1 - damping);
      samples[i] = damped * (1 - elapsed) ** DECAY_POWER;
    }
  }
  return impulse;
}

export class ConcertHall {
  private readonly context: BaseAudioContext;
  private readonly entrance: GainNode;

  constructor(context: BaseAudioContext, output: AudioNode) {
    this.context = context;
    this.entrance = context.createGain();
    const air = context.createBiquadFilter();
    air.type = 'highshelf';
    air.frequency.value = AIR_ABSORPTION.fromHz;
    air.gain.value = AIR_ABSORPTION.decibels;
    const reverberation = context.createConvolver();
    reverberation.buffer = impulseOf(context);
    const volume = context.createGain();
    volume.gain.value = REVERBERATION_VOLUME;
    this.entrance.connect(air).connect(output);
    air.connect(reverberation).connect(volume).connect(output);
  }

  openStage(): GainNode {
    const stage = this.context.createGain();
    stage.connect(this.entrance);
    return stage;
  }
}
