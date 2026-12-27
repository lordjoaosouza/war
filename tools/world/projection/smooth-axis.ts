import { clamp, lerp } from '../../imaging/interpolation.ts';
import type { Degrees } from '../geography/units.ts';

export interface AxisStretch {
  readonly from: Degrees;
  readonly scale: number;
}

export interface AxisDefinition {
  readonly stretches: readonly AxisStretch[];
  readonly end: Degrees;
  readonly blendWidth: Degrees;
}

const STEPS = 4000;

function scaleAt(degrees: Degrees, { stretches, blendWidth }: AxisDefinition): number {
  let scale = stretches[0].scale;
  for (let i = 1; i < stretches.length; i++) {
    const blend = 1 / (1 + Math.exp(-(degrees - stretches[i].from) / blendWidth));
    scale += (stretches[i].scale - stretches[i - 1].scale) * blend;
  }
  return scale;
}

export class SmoothAxis {
  readonly length: number;
  private readonly start: Degrees;
  private readonly step: Degrees;
  private readonly positions = new Float64Array(STEPS + 1);

  constructor(definition: AxisDefinition) {
    this.start = definition.stretches[0].from;
    this.step = (definition.end - this.start) / STEPS;
    for (let i = 1; i <= STEPS; i++) {
      const middle = this.start + (i - 0.5) * this.step;
      this.positions[i] = this.positions[i - 1] + scaleAt(middle, definition) * this.step;
    }
    this.length = this.positions[STEPS];
  }

  positionOf(degrees: Degrees): number {
    const steps = clamp((degrees - this.start) / this.step, 0, STEPS);
    const before = Math.min(STEPS - 1, Math.floor(steps));
    return lerp(this.positions[before], this.positions[before + 1], steps - before);
  }

  degreesAt(position: number): Degrees {
    const before = this.lastStepBefore(position);
    const stepLength = this.positions[before + 1] - this.positions[before];
    return this.start + (before + (position - this.positions[before]) / stepLength) * this.step;
  }

  private lastStepBefore(position: number): number {
    let before = 0;
    let after = STEPS;
    while (after - before > 1) {
      const middle = (before + after) >> 1;
      if (this.positions[middle] <= position) before = middle;
      else after = middle;
    }
    return before;
  }
}
