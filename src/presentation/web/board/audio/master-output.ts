const VOLUME = 0.85;
const MUTING_TIME_CONSTANT = 0.02;
const CEILING = { threshold: -12, ratio: 8, attack: 0.002, release: 0.12 };

export class MasterOutput {
  readonly input: GainNode;
  private readonly context: BaseAudioContext;

  constructor(context: BaseAudioContext, isMuted: boolean) {
    this.context = context;
    this.input = context.createGain();
    this.input.gain.value = isMuted ? 0 : VOLUME;
    const ceiling = context.createDynamicsCompressor();
    ceiling.threshold.value = CEILING.threshold;
    ceiling.ratio.value = CEILING.ratio;
    ceiling.attack.value = CEILING.attack;
    ceiling.release.value = CEILING.release;
    this.input.connect(ceiling).connect(context.destination);
  }

  mute(isMuted: boolean): void {
    this.input.gain.setTargetAtTime(isMuted ? 0 : VOLUME, this.context.currentTime, MUTING_TIME_CONSTANT);
  }
}
