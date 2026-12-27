import { Vector3, type PerspectiveCamera } from 'three';
import type { TerritoryId } from '#domain/board/territories.ts';
import { TOKEN_RADIUS } from '../armies/token-geometry.ts';
import type { CameraRig } from '../camera/camera-rig.ts';
import type { Viewport } from '../camera/viewport.ts';
import { MEAN_GROUND_HEIGHT } from '../scene-space.ts';
import type { Terrain } from '../terrain/terrain.ts';
import type { TerritoryPieces } from './territory-pieces.ts';
import type { TerritoryPoses } from './territory-poses.ts';

const RELIEF_ITERATIONS = 4;
const COAST_SLACK_PX = 26;
const STACK_REACH_OVER_LAND = 0.9;

export interface TerritoryPickerParts {
  readonly camera: PerspectiveCamera;
  readonly viewport: Viewport;
  readonly rig: CameraRig;
  readonly terrain: Terrain;
  readonly pieces: TerritoryPieces;
  readonly poses: TerritoryPoses;
}

export class TerritoryPicker {
  private readonly parts: TerritoryPickerParts;

  constructor(parts: TerritoryPickerParts) {
    this.parts = parts;
  }

  territoryAt(x: number, y: number, slackPx = COAST_SLACK_PX): TerritoryId | null {
    const land = this.landAt(x, y);
    return this.nearestStack(x, y, slackPx, land !== null) ?? land;
  }

  private landAt(x: number, y: number): TerritoryId | null {
    const { camera, viewport, terrain, pieces } = this.parts;
    const { position } = camera;
    const ray = new Vector3((x / viewport.width) * 2 - 1, 1 - (y / viewport.height) * 2, 0.5)
      .unproject(camera)
      .sub(position)
      .normalize();
    const pointAt = (height: number): Vector3 => position.clone().addScaledVector(ray, (height - position.y) / ray.y);
    let point = pointAt(MEAN_GROUND_HEIGHT);
    for (let iteration = 0; iteration < RELIEF_ITERATIONS; iteration++) {
      const territory = terrain.territoryAt(point.x, point.z);
      const elevation = territory ? pieces.of(territory).elevation : 0;
      point = pointAt(terrain.heightAt(point.x, point.z) + elevation);
    }
    return terrain.territoryAt(point.x, point.z);
  }

  private nearestStack(x: number, y: number, slackPx: number, isOverLand: boolean): TerritoryId | null {
    const { camera, viewport, rig, pieces, poses } = this.parts;
    const radiusPx = (TOKEN_RADIUS * pieces.stackScale * viewport.freeHeight) / rig.visibleHeight;
    const reachPx = isOverLand ? radiusPx * STACK_REACH_OVER_LAND : Math.max(slackPx, radiusPx);
    let nearest: TerritoryId | null = null;
    let shortestPx = reachPx;
    for (const { id } of pieces.all) {
      const top = poses.stackTop(id).project(camera);
      const screenX = ((top.x + 1) / 2) * viewport.width;
      const screenY = ((1 - top.y) / 2) * viewport.height;
      const distancePx = Math.hypot(screenX - x, screenY - y);
      if (distancePx >= shortestPx) continue;
      shortestPx = distancePx;
      nearest = id;
    }
    return nearest;
  }
}
