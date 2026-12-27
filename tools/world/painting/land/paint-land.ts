import type { Relief } from '../../relief/sculpt-relief.ts';
import type { Canvas } from '../canvas.ts';
import { GroundPainter } from './ground-painter.ts';
import { LandSurvey } from './land-survey.ts';
import { landLightAt } from './terrain-light.ts';

export function paintLand(canvas: Canvas, relief: Relief): void {
  const survey = new LandSurvey(relief);
  const painter = new GroundPainter();
  relief.land.cells.forEach((isLand, cell) => {
    if (!isLand) return;
    const ground = survey.groundAt(cell);
    canvas.paint(cell, painter.paint(ground), landLightAt(survey.terrain, cell, ground));
  });
}
