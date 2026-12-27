import type { Report } from '../../output/report.ts';
import type { Relief } from '../relief/sculpt-relief.ts';
import { Canvas } from './canvas.ts';
import { paintLand } from './land/paint-land.ts';
import { paintSea } from './sea/paint-sea.ts';

export function paintWorld(relief: Relief, report: Report): Canvas {
  const canvas = new Canvas(relief.land);
  paintLand(canvas, relief);
  report('land');
  paintSea(canvas, relief);
  report('sea');
  return canvas;
}
