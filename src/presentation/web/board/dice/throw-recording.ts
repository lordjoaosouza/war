import type { Body } from 'cannon-es';
import { Quaternion, type Object3D } from 'three';

export interface TableHit {
  readonly frame: number;
  readonly strength: number;
}

export interface ThrowRecording {
  readonly tracks: readonly DieTrack[];
  readonly corrections: readonly Quaternion[];
  readonly hits: readonly TableHit[];
  readonly frames: number;
}

const FIELDS_PER_FRAME = 7;
const QUATERNION_FIELD = 3;

const mix = (from: number, to: number, share: number): number => from + (to - from) * share;

export class DieTrack {
  private readonly fields: Float32Array;
  private readonly from = new Quaternion();
  private readonly to = new Quaternion();

  constructor(frames: number) {
    this.fields = new Float32Array(frames * FIELDS_PER_FRAME);
  }

  record(frame: number, { position, quaternion }: Body): void {
    this.fields.set([...position.toArray(), ...quaternion.toArray()], frame * FIELDS_PER_FRAME);
  }

  show(die: Object3D, frame: number, share: number, correction: Quaternion): void {
    const { fields, from, to } = this;
    const now = frame * FIELDS_PER_FRAME;
    const next = now + FIELDS_PER_FRAME;
    die.position.set(
      mix(fields[now], fields[next], share),
      mix(fields[now + 1], fields[next + 1], share),
      mix(fields[now + 2], fields[next + 2], share),
    );
    from.fromArray(fields, now + QUATERNION_FIELD);
    to.fromArray(fields, next + QUATERNION_FIELD);
    die.quaternion.copy(from.slerp(to, share)).multiply(correction);
  }
}
