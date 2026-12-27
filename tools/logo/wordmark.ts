import type { Point, Ring } from '../imaging/ring.ts';
import { JET_BODY, JET_COCKPIT, JET_NOSE_Y } from './jet.ts';
import { LETTER_HEIGHT, LETTER_W, letterR, rightEdgeOfR, SLANT, STEM_WIDTH } from './letters.ts';
import { svgNumber, svgPath } from './svg-path.ts';

export interface Wordmark {
  readonly viewBox: string;
  readonly lettersPath: string;
  readonly jetPath: string;
}

const CORRIDOR = 13;
const LETTER_SLOPE = SLANT / LETTER_HEIGHT;

const JET_BESIDE_LETTERS = JET_BODY.filter(([, y]) => y >= 0);

const rightEdgeOfWAt = (y: number): number => 3 * SLANT + STEM_WIDTH + CORRIDOR + LETTER_SLOPE * (LETTER_HEIGHT - y);

const JET_CENTER = Math.max(...JET_BESIDE_LETTERS.map(([x, y]) => rightEdgeOfWAt(y) - x));

const LEFT_OF_R = Math.max(...JET_BESIDE_LETTERS.map(([x, y]) => JET_CENTER + x + CORRIDOR - LETTER_SLOPE * y));

const besideW = (ring: Ring): Ring => ring.map(([x, y]): Point => [x + JET_CENTER, y]);

export const WORDMARK: Wordmark = {
  viewBox: `0 ${JET_NOSE_Y} ${svgNumber(rightEdgeOfR(LEFT_OF_R))} ${LETTER_HEIGHT - JET_NOSE_Y}`,
  lettersPath: svgPath([...LETTER_W, ...letterR(LEFT_OF_R)]),
  jetPath: svgPath([JET_BODY, JET_COCKPIT].map(besideW)),
};
