import type { Orchestra, RehearsedPassage } from './orchestra.ts';
import type { Score } from './score.ts';

const SECONDS_PER_MINUTE = 60;
const LOOKAHEAD_SECONDS = 1.8;
const SCHEDULING_INTERVAL_MS = 300;
const LATEST_ENTRANCE_SECONDS = 0.06;

export type Clock = Pick<BaseAudioContext, 'currentTime'>;

export type Rehearsal = Pick<Orchestra, 'rehearse'>;

export class Performance {
  private readonly context: Clock;
  private readonly passages: readonly RehearsedPassage[];
  private readonly repeatsFrom: number | undefined;
  private readonly secondsPerBeat: number;
  private position = 0;
  private nextCue = 0;
  private passageStartsAt = 0;
  private scheduler: ReturnType<typeof setInterval> | undefined;

  constructor(context: Clock, orchestra: Rehearsal, score: Score) {
    this.context = context;
    this.secondsPerBeat = SECONDS_PER_MINUTE / score.beatsPerMinute;
    this.passages = score.passages.map((passage) => orchestra.rehearse(passage, this.secondsPerBeat));
    this.repeatsFrom = score.repeatsFrom;
  }

  get nextBeatAt(): number {
    const elapsedBeats = (this.context.currentTime - this.passageStartsAt) / this.secondsPerBeat;
    return this.passageStartsAt + Math.ceil(elapsedBeats) * this.secondsPerBeat;
  }

  begin(at: number): void {
    this.passageStartsAt = at;
    this.scheduler = setInterval(() => this.playAhead(), SCHEDULING_INTERVAL_MS);
    this.playAhead();
  }

  end(): void {
    clearInterval(this.scheduler);
  }

  private playAhead(): void {
    const horizon = this.context.currentTime + LOOKAHEAD_SECONDS;
    for (let passage = this.passages[this.position]; passage; passage = this.passages[this.position]) {
      this.playPassage(passage, horizon);
      const endsAt = this.passageStartsAt + passage.beats * this.secondsPerBeat;
      if (this.nextCue < passage.cues.length || endsAt > horizon) return;
      this.turnThePage(endsAt);
    }
    this.end();
  }

  private playPassage({ cues }: RehearsedPassage, horizon: number): void {
    const earliest = this.context.currentTime - LATEST_ENTRANCE_SECONDS;
    for (; this.nextCue < cues.length; this.nextCue++) {
      const cue = cues[this.nextCue];
      const at = this.passageStartsAt + cue.beat * this.secondsPerBeat;
      if (at > horizon) return;
      if (at >= earliest) cue.play(Math.max(at, this.context.currentTime));
    }
  }

  private turnThePage(startsAt: number): void {
    this.position += 1;
    if (this.position === this.passages.length && this.repeatsFrom !== undefined) this.position = this.repeatsFrom;
    this.nextCue = 0;
    this.passageStartsAt = startsAt;
  }
}
