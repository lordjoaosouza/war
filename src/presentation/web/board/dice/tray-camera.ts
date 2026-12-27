import { PerspectiveCamera } from 'three';
import { DIE_SIDE } from '../../world/dice/die-geometry.ts';

export interface TrayWalls {
  readonly side: number;
  readonly back: number;
  readonly front: number;
}

const HALF_VIEW_ANGLE = 0.21;
const WIDEST_HALF_VIEW_ANGLE = 0.34;
const TILT = 0.2;
const DEPTH_MARGIN = 1.02;
const WALL_CLEARANCE = 0.95;

export class TrayCamera {
  readonly lens = new PerspectiveCamera(24, 1, 0.5, 120);
  private halfViewTangent = Math.tan(HALF_VIEW_ANGLE);
  private halfWidth = 6;
  private distance = 10;

  frame(halfDepth: number, aspect: number): void {
    const { lens } = this;
    this.halfWidth = halfDepth * aspect;
    this.halfViewTangent = Math.min(Math.tan(HALF_VIEW_ANGLE), Math.tan(WIDEST_HALF_VIEW_ANGLE) / aspect);
    this.distance = (halfDepth * DEPTH_MARGIN) / this.halfViewTangent;
    lens.aspect = aspect;
    lens.fov = (Math.atan(this.halfViewTangent) * 360) / Math.PI;
    lens.position.set(0, Math.cos(TILT) * this.distance, Math.sin(TILT) * this.distance);
    lens.lookAt(0, 0, 0);
    lens.updateProjectionMatrix();
  }

  get usableWidth(): number {
    return this.halfWidth * 2 * (1 - DIE_SIDE / 2 / this.distance);
  }

  get walls(): TrayWalls {
    const view = this.halfViewTangent * WALL_CLEARANCE;
    const tiltSine = Math.sin(TILT);
    const tiltCosine = Math.cos(TILT);
    const distanceToDieTop = this.distance - DIE_SIDE * tiltCosine;
    const front = (view * distanceToDieTop + DIE_SIDE * tiltSine) / (tiltCosine + view * tiltSine);
    return {
      side: view * this.lens.aspect * (distanceToDieTop - front * tiltSine),
      back: (view * distanceToDieTop - DIE_SIDE * tiltSine) / (tiltCosine - view * tiltSine),
      front,
    };
  }
}
