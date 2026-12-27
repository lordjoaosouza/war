import type { Vector3 } from 'three';
import { RibbonShape, type RibbonRoute } from './ribbon-shape.ts';

export interface RibbonStep {
  readonly center: Vector3;
  readonly across: Vector3;
  readonly halfWidth: number;
  readonly traveled: number;
}

export interface RibbonPath {
  readonly steps: readonly RibbonStep[];
  readonly length: number;
}

const SEGMENTS = 56;
const TWIST_SMOOTHING = 0.12;

function stepsWithSharpNeck(neck: number): readonly number[] {
  const steps = Array.from({ length: SEGMENTS + 1 }, (_, i) => i / SEGMENTS);
  steps[steps.findIndex((step) => step > neck) - 1] = neck;
  return steps;
}

export function planRibbonPath(route: RibbonRoute): RibbonPath {
  const shape = new RibbonShape(route);
  let previousAcross = shape.sideways;
  const steps = stepsWithSharpNeck(shape.neck).map((progress): RibbonStep => {
    const across = shape.directionAt(progress).cross(route.lookDirection);
    if (across.dot(previousAcross) < 0) across.negate();
    previousAcross = across.addScaledVector(previousAcross, TWIST_SMOOTHING).normalize();
    return {
      center: shape.centerAt(progress),
      across,
      halfWidth: shape.halfWidthAt(progress),
      traveled: progress * shape.length,
    };
  });
  return { steps, length: shape.length };
}
