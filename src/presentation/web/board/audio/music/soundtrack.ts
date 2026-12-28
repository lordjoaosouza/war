import type { Synthesizer } from '../synthesizer.ts';
import { ConcertHall } from './concert-hall.ts';
import { Orchestra } from './orchestra.ts';
import { Performance } from './performance.ts';
import type { Score } from './score.ts';
import { advance } from './scores/advance.ts';
import { assembly } from './scores/assembly.ts';
import { order } from './scores/order.ts';
import { triumph } from './scores/triumph.ts';

export const SCORES = { assembly, advance, order, triumph } as const satisfies Readonly<Record<string, Score>>;

export type Piece = keyof typeof SCORES;

const FIRST_NOTE_DELAY_SECONDS = 0.08;
const CHANGE_TIME_CONSTANT = 0.12;
const FAREWELL_TIME_CONSTANT = 0.35;
const REVERBERATION_MS = 4000;

interface Playing {
  readonly piece: Piece;
  readonly performance: Performance;
  readonly stage: GainNode;
}

export class Soundtrack {
  private readonly synthesizer: Synthesizer;
  private readonly hall: ConcertHall;
  private playing: Playing | null = null;

  constructor(synthesizer: Synthesizer) {
    this.synthesizer = synthesizer;
    this.hall = new ConcertHall(synthesizer.context, synthesizer.output);
  }

  play(piece: Piece): void {
    if (this.playing?.piece === piece) return;
    const { context } = this.synthesizer;
    const startsAt = this.playing?.performance.nextBeatAt ?? context.currentTime + FIRST_NOTE_DELAY_SECONDS;
    this.fadeOut(startsAt, CHANGE_TIME_CONSTANT);
    const stage = this.hall.openStage();
    const orchestra = new Orchestra(this.synthesizer.routedTo(stage));
    const performance = new Performance(context, orchestra, SCORES[piece]);
    this.playing = { piece, performance, stage };
    performance.begin(startsAt);
  }

  stop(): void {
    this.fadeOut(this.synthesizer.context.currentTime, FAREWELL_TIME_CONSTANT);
  }

  private fadeOut(at: number, timeConstant: number): void {
    if (!this.playing) return;
    const { performance, stage } = this.playing;
    this.playing = null;
    performance.end();
    stage.gain.setTargetAtTime(0, at, timeConstant);
    setTimeout(() => stage.disconnect(), REVERBERATION_MS);
  }
}
