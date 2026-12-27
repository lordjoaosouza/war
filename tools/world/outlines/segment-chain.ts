import type { Point } from '../../imaging/ring.ts';

const STEPS_PER_CELL = 512;

const keyOf = ([x, y]: Point): string => `${Math.round(x * STEPS_PER_CELL)},${Math.round(y * STEPS_PER_CELL)}`;

function pointOf(key: string): Point {
  const [x, y] = key.split(',').map(Number);
  return [x / STEPS_PER_CELL, y / STEPS_PER_CELL];
}

export class SegmentChain {
  private readonly endsByStart = new Map<string, Point[]>();

  add(start: Point, end: Point): void {
    const key = keyOf(start);
    const ends = this.endsByStart.get(key);
    if (ends) ends.push(end);
    else this.endsByStart.set(key, [end]);
  }

  takeRings(): Point[][] {
    const rings: Point[][] = [];
    while (this.endsByStart.size > 0) rings.push(this.takeRing());
    return rings;
  }

  private takeRing(): Point[] {
    const [startKey] = this.endsByStart.keys();
    const ring = [pointOf(startKey)];
    let next = this.takeEnd(startKey);
    while (next && keyOf(next) !== startKey) {
      ring.push(next);
      next = this.takeEnd(keyOf(next));
    }
    return ring;
  }

  private takeEnd(startKey: string): Point | undefined {
    const ends = this.endsByStart.get(startKey);
    const end = ends?.pop();
    if (ends?.length === 0) this.endsByStart.delete(startKey);
    return end;
  }
}
