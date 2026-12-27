import type { TerritoryPiece } from './territory-piece.ts';

const STIFFNESS = 340;
const DAMPING = 27;
const SUBSTEP_MS = 8;
const LONGEST_STEP_MS = 120;
const DIMMING_TIME_MS = 80;
const CLOSE_ENOUGH = 0.006;
const VELOCITY_WEIGHT = 0.05;

export class SpringPose {
  readonly piece: TerritoryPiece;
  restElevation = 0;
  restDimming = 0;
  private velocity = 0;

  constructor(piece: TerritoryPiece) {
    this.piece = piece;
  }

  approachRest(elapsedMs: number): boolean {
    const elevation = this.springTowardsRest(elapsedMs);
    const fade = 1 - Math.exp(-elapsedMs / DIMMING_TIME_MS);
    const dimming = this.piece.dimming + (this.restDimming - this.piece.dimming) * fade;
    if (this.distanceToRest(elevation, dimming) > CLOSE_ENOUGH) {
      this.piece.pose(elevation, dimming);
      return false;
    }
    this.velocity = 0;
    this.piece.pose(this.restElevation, this.restDimming);
    return true;
  }

  private springTowardsRest(elapsedMs: number): number {
    let { elevation } = this.piece;
    for (let remaining = Math.min(elapsedMs, LONGEST_STEP_MS); remaining > 0; remaining -= SUBSTEP_MS) {
      const seconds = Math.min(SUBSTEP_MS, remaining) / 1000;
      this.velocity += ((this.restElevation - elevation) * STIFFNESS - this.velocity * DAMPING) * seconds;
      elevation += this.velocity * seconds;
    }
    return elevation;
  }

  private distanceToRest(elevation: number, dimming: number): number {
    return (
      Math.abs(this.restElevation - elevation) +
      Math.abs(this.velocity) * VELOCITY_WEIGHT +
      Math.abs(this.restDimming - dimming)
    );
  }
}
