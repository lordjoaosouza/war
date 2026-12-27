import type { Point, Ring } from '../imaging/ring.ts';

export const JET_NOSE_Y = -32;

const RIGHT_HALF_OF_BODY: Ring = [
  [0, JET_NOSE_Y],
  [5, -12],
  [11, 16],
  [15, 52],
  [24, 74],
  [71, 176],
  [71, 200],
  [58, 200],
  [33, 148],
  [22, 148],
  [22, 161],
  [41, 185],
  [41, 196],
  [15, 189],
  [11, 197],
  [0, 197],
];

const RIGHT_HALF_OF_COCKPIT: Ring = [
  [0, 12],
  [6, 32],
  [6, 50],
  [0, 68],
];

const mirrored = (rightHalf: Ring): Ring => [
  ...rightHalf,
  ...rightHalf
    .filter(([x]) => x > 0)
    .toReversed()
    .map(([x, y]): Point => [-x, y]),
];

export const JET_BODY = mirrored(RIGHT_HALF_OF_BODY);
export const JET_COCKPIT = mirrored(RIGHT_HALF_OF_COCKPIT);
