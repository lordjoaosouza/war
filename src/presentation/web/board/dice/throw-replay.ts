import type { Object3D } from 'three';
import type { TableHit, ThrowRecording } from './throw-recording.ts';

type HitListener = (strength: number) => void;

export class ThrowReplay {
  private readonly recording: ThrowRecording;
  private readonly dice: readonly Object3D[];
  private readonly hits: readonly TableHit[];
  private readonly onHit: HitListener | undefined;
  private hitsHeard = 0;

  constructor(recording: ThrowRecording, dice: readonly Object3D[], onHit?: HitListener) {
    this.recording = recording;
    this.dice = dice;
    this.hits = [...recording.hits].sort((a, b) => a.frame - b.frame);
    this.onHit = onHit;
  }

  readonly showAt = (progress: number): void => {
    const { tracks, corrections, frames } = this.recording;
    const moment = progress * frames;
    const frame = Math.min(frames - 1, Math.floor(moment));
    this.dice.forEach((die, i) => tracks[i].show(die, frame, moment - frame, corrections[i]));
    while (this.hitsHeard < this.hits.length && this.hits[this.hitsHeard].frame <= moment) {
      this.onHit?.(this.hits[this.hitsHeard].strength);
      this.hitsHeard++;
    }
  };
}
