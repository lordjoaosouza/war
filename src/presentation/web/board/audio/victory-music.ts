import { Percussion } from './percussion.ts';
import { BAR_SECONDS, playSambaBar } from './samba-bar.ts';
import type { Synthesizer } from './synthesizer.ts';

const PARTY_VOLUME = 0.8;
const CONVERSATION_VOLUME = 0.28;
const PARTY_BARS = 14;
const QUIETING_SECONDS = 6;

const FIRST_BAR_DELAY_SECONDS = 0.1;
const LOOKAHEAD_SECONDS = 2.8;
const SCHEDULING_INTERVAL_MS = 700;

const FADE_OUT_TIME_CONSTANT = 0.25;
const FADE_OUT_MS = 2500;

export class VictoryMusic {
  private readonly synthesizer: Synthesizer;
  private band: GainNode | null = null;
  private scheduler: ReturnType<typeof setInterval> | undefined;

  constructor(synthesizer: Synthesizer) {
    this.synthesizer = synthesizer;
  }

  start(): void {
    this.stop();
    const { context, output } = this.synthesizer;
    const band = context.createGain();
    band.gain.value = PARTY_VOLUME;
    band.connect(output);
    this.band = band;
    const percussion = new Percussion(this.synthesizer.routedTo(band));
    let nextBarAt = context.currentTime + FIRST_BAR_DELAY_SECONDS;
    let bars = 0;
    const scheduleBars = (): void => {
      while (nextBarAt < context.currentTime + LOOKAHEAD_SECONDS) {
        playSambaBar(percussion, nextBarAt, bars);
        nextBarAt += BAR_SECONDS;
        bars++;
      }
      if (bars !== PARTY_BARS) return;
      band.gain.linearRampToValueAtTime(CONVERSATION_VOLUME, context.currentTime + QUIETING_SECONDS);
    };
    scheduleBars();
    this.scheduler = setInterval(scheduleBars, SCHEDULING_INTERVAL_MS);
  }

  stop(): void {
    clearInterval(this.scheduler);
    const { band } = this;
    this.band = null;
    if (!band) return;
    const { currentTime } = this.synthesizer.context;
    band.gain.cancelScheduledValues(currentTime);
    band.gain.setTargetAtTime(0, currentTime, FADE_OUT_TIME_CONSTANT);
    setTimeout(() => band.disconnect(), FADE_OUT_MS);
  }
}
