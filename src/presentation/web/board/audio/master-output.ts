const VOLUME = 0.85;
const MUTING_TIME_CONSTANT = 0.02;
const COMPRESSION = { threshold: -12, ratio: 8, attack: 0.002, release: 0.12 };

const CEILING_REACH = 4;
const CEILING_SAMPLES = 4097;

function createCeiling(context: BaseAudioContext): readonly [entrance: GainNode, exit: WaveShaperNode] {
  const entrance = context.createGain();
  entrance.gain.value = 1 / CEILING_REACH;
  const exit = context.createWaveShaper();
  exit.curve = Float32Array.from({ length: CEILING_SAMPLES }, (_, index) =>
    Math.tanh(((index / (CEILING_SAMPLES - 1)) * 2 - 1) * CEILING_REACH),
  );
  entrance.connect(exit);
  return [entrance, exit];
}

export class MasterOutput {
  readonly input: GainNode;
  private readonly context: BaseAudioContext;

  constructor(context: BaseAudioContext) {
    this.context = context;
    this.input = context.createGain();
    this.input.gain.value = VOLUME;
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = COMPRESSION.threshold;
    compressor.ratio.value = COMPRESSION.ratio;
    compressor.attack.value = COMPRESSION.attack;
    compressor.release.value = COMPRESSION.release;
    const [ceilingEntrance, ceilingExit] = createCeiling(context);
    this.input.connect(compressor).connect(ceilingEntrance);
    ceilingExit.connect(context.destination);
  }

  mute(isMuted: boolean): void {
    this.input.gain.setTargetAtTime(isMuted ? 0 : VOLUME, this.context.currentTime, MUTING_TIME_CONSTANT);
  }
}
