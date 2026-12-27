import { MathUtils } from 'three';
import { easeInOut } from '../../world/animation/easing.ts';
import { HALF_VIEW_TANGENT } from '../../world/camera/lens.ts';
import { MEAN_GROUND_HEIGHT } from '../../world/scene-space.ts';

export interface MapView {
  readonly x: number;
  readonly z: number;
  readonly distance: number;
}

export interface GroundPoint {
  readonly x: number;
  readonly z: number;
}

export type ScenePoint = readonly [x: number, y: number, z: number];

export type ScreenPoint = readonly [x: number, y: number];

const CLOSE_TILT = 0.94;
const EXTRA_TILT_FROM_AFAR = 0.2;
const TILTING_STARTS_AT = 45;
const TILTING_RANGE = 100;

export const tiltAt = (distance: number): number =>
  CLOSE_TILT +
  EXTRA_TILT_FROM_AFAR * easeInOut(MathUtils.clamp((distance - TILTING_STARTS_AT) / TILTING_RANGE, 0, 1));

export class GroundProjection {
  readonly width: number;
  readonly height: number;

  constructor(width: number, height: number) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
  }

  pixelsPerUnit(distance: number): number {
    return this.height / (2 * distance * HALF_VIEW_TANGENT);
  }

  groundAt(screenX: number, screenY: number, { x, z, distance }: MapView): GroundPoint {
    const tilt = tiltAt(distance);
    const sine = Math.sin(tilt);
    const cosine = Math.cos(tilt);
    const rayX = ((screenX / this.width) * 2 - 1) * HALF_VIEW_TANGENT * (this.width / this.height);
    const rayY = (1 - (screenY / this.height) * 2) * HALF_VIEW_TANGENT;
    const reach = (distance * sine - MEAN_GROUND_HEIGHT) / (sine - rayY * cosine);
    return { x: x + rayX * reach, z: z + distance * cosine - (cosine + rayY * sine) * reach };
  }

  screenAt([x, y, z]: ScenePoint, view: MapView): ScreenPoint {
    const tilt = tiltAt(view.distance);
    const sine = Math.sin(tilt);
    const cosine = Math.cos(tilt);
    const up = y - view.distance * sine;
    const away = z - view.z - view.distance * cosine;
    const scale = this.height / (2 * HALF_VIEW_TANGENT * -(sine * up + cosine * away));
    return [this.width / 2 + (x - view.x) * scale, this.height / 2 - (cosine * up - sine * away) * scale];
  }
}
