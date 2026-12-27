import { toRadians } from '../imaging/angles.ts';
import type { Point, Ring } from '../imaging/ring.ts';

export const LETTER_HEIGHT = 200;
export const STEM_WIDTH = 52;
export const SLANT = 62;

const BOWL_HEIGHT = 122;
const BOWL_THICKNESS = 42;
const BOWL_STRAIGHT_LENGTH = 21;
const LEG_TOP = 101;
const LEG_REACH = 86;
const OVERLAP = 1;
const ARC_STEPS = 40;

const slantedStem = (left: number, slant: number): Ring => [
  [left, 0],
  [left + STEM_WIDTH, 0],
  [left + STEM_WIDTH + slant, LETTER_HEIGHT],
  [left + slant, LETTER_HEIGHT],
];

const arc = ([centerX, centerY]: Point, radius: number, fromDegrees: number, toDegrees: number): Ring =>
  Array.from({ length: ARC_STEPS + 1 }, (_, i): Point => {
    const angle = toRadians(fromDegrees + ((toDegrees - fromDegrees) * i) / ARC_STEPS);
    return [centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius];
  });

function bowlOutsideThenInside(stemRight: number): Ring {
  const left = stemRight - OVERLAP;
  const radius = BOWL_HEIGHT / 2;
  const center: Point = [stemRight + BOWL_STRAIGHT_LENGTH, radius];
  return [
    [left, 0],
    ...arc(center, radius, -90, 90),
    [left, BOWL_HEIGHT],
    [left, BOWL_HEIGHT - BOWL_THICKNESS],
    ...arc(center, radius - BOWL_THICKNESS, 90, -90),
    [left, BOWL_THICKNESS],
  ];
}

export const LETTER_W: readonly Ring[] = [
  slantedStem(0, SLANT),
  slantedStem(2 * SLANT, -SLANT),
  slantedStem(2 * SLANT, SLANT),
  slantedStem(4 * SLANT, -SLANT),
];

const stemRightOfR = (left: number): number => left + SLANT + STEM_WIDTH;

export const rightEdgeOfR = (left: number): number => stemRightOfR(left) + LEG_REACH;

export function letterR(left: number): readonly Ring[] {
  const stemRight = stemRightOfR(left);
  const wedge: Ring = [
    [left, 0],
    [stemRight, 0],
    [stemRight, LETTER_HEIGHT],
    [left + SLANT, LETTER_HEIGHT],
  ];
  const leg: Ring = [
    [stemRight + 3.3, LEG_TOP],
    [stemRight + 55.3, LEG_TOP],
    [stemRight + LEG_REACH, LETTER_HEIGHT],
    [stemRight + 34, LETTER_HEIGHT],
  ];
  return [wedge, bowlOutsideThenInside(stemRight), leg];
}
