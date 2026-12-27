import type { Point, Ring } from '../../imaging/ring.ts';

const SHORTEST_CHORD = 1e-9;

const indexOfHighest = (values: readonly number[]): number =>
  values.reduce((highest, value, i) => (value > values[highest] ? i : highest), 0);

function distanceToChord([x, y]: Point, [startX, startY]: Point, [endX, endY]: Point): number {
  const chord = Math.hypot(endX - startX, endY - startY) || SHORTEST_CHORD;
  return Math.abs((endY - startY) * x - (endX - startX) * y + endX * startY - endY * startX) / chord;
}

function simplifyLine(line: readonly Point[], tolerance: number): readonly Point[] {
  if (line.length < 3) return line;
  const start = line[0];
  const end = line[line.length - 1];
  const distances = line.map((point) => distanceToChord(point, start, end));
  const farthest = indexOfHighest(distances);
  if (distances[farthest] <= tolerance) return [start, end];
  return [
    ...simplifyLine(line.slice(0, farthest + 1), tolerance).slice(0, -1),
    ...simplifyLine(line.slice(farthest), tolerance),
  ];
}

export function simplifyRing(ring: Ring, tolerance: number): Ring {
  const start = ring[0];
  const opposite = indexOfHighest(ring.map(([x, y]) => (x - start[0]) ** 2 + (y - start[1]) ** 2));
  const outbound = simplifyLine(ring.slice(0, opposite + 1), tolerance);
  const inbound = simplifyLine([...ring.slice(opposite), start], tolerance);
  return [...outbound.slice(0, -1), ...inbound.slice(0, -1)];
}
