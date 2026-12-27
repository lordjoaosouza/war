import { MathUtils, Vector3 } from 'three';
import type { TerritoryId } from '#domain/board/territories.ts';
import { MAP_HEIGHT, MAP_WIDTH } from '../geometry/world-geometry.ts';
import { SCENE_UNITS_PER_MAP_UNIT, stackGroundPoint } from '../scene-space.ts';
import type { Framing } from './framing.ts';
import { HALF_VIEW_TANGENT } from './lens.ts';
import type { Viewport } from './viewport.ts';

const WORLD_SIDE_MARGIN = 1.4;
const WORLD_DEPTH_MARGIN = 4.6;
const WORLD_EXTRA_DISTANCE = 5;

const SUBJECT_SIDE_MARGIN = 7;
const SUBJECT_DEPTH_MARGIN = 5;
const SUBJECT_WIDEST_SPAN = 70;
const SUBJECT_ELEVATION = 0.88;
const SUBJECT_WIDTH_FILL = 0.86;
const SUBJECT_DEPTH_FILL = 0.84;
const SUBJECT_NEAREST_DISTANCE = 52;
const SUBJECT_FARTHEST_TARGET_X = 40;
const BATTLE_PANEL_FRACTION = 0.31;

const ENTRY_SIDE_BY_SIDE_ASPECT = 1.2;
const CEREMONY_LEAN_TOWARDS_CENTER = 0.45;

interface GroundSpan {
  readonly left: number;
  readonly right: number;
  readonly far: number;
  readonly near: number;
}

function spanAround(territories: readonly TerritoryId[]): GroundSpan {
  const points = territories.map(stackGroundPoint);
  const xs = points.map(({ x }) => x);
  const zs = points.map(({ z }) => z);
  return {
    left: Math.min(...xs) - SUBJECT_SIDE_MARGIN,
    right: Math.max(...xs) + SUBJECT_SIDE_MARGIN,
    far: Math.min(...zs) - SUBJECT_DEPTH_MARGIN,
    near: Math.max(...zs) + SUBJECT_DEPTH_MARGIN,
  };
}

export class FramingPlanner {
  private readonly viewport: Viewport;

  constructor(viewport: Viewport) {
    this.viewport = viewport;
  }

  world(): Framing {
    const halfWidth = MAP_WIDTH * SCENE_UNITS_PER_MAP_UNIT * 0.5 + WORLD_SIDE_MARGIN;
    const halfDepth = MAP_HEIGHT * SCENE_UNITS_PER_MAP_UNIT * 0.5 + WORLD_DEPTH_MARGIN;
    const distanceForWidth = halfWidth / (HALF_VIEW_TANGENT * this.viewport.aspect);
    const distanceForDepth = halfDepth / HALF_VIEW_TANGENT;
    return {
      target: new Vector3(0, 0, 1.5),
      distance: Math.max(distanceForWidth, distanceForDepth) + WORLD_EXTRA_DISTANCE,
      elevation: 1.16,
      heading: 0,
      refit: () => this.world(),
    };
  }

  territories(ids: readonly TerritoryId[], coveredFraction = BATTLE_PANEL_FRACTION): Framing {
    const { left, right, far, near } = spanAround(ids);
    if (right - left > SUBJECT_WIDEST_SPAN) return this.world();
    const elevation = SUBJECT_ELEVATION;
    const distance = Math.max(
      (right - left) / 2 / (HALF_VIEW_TANGENT * this.viewport.aspect * SUBJECT_WIDTH_FILL),
      (((near - far) / 2) * Math.sin(elevation)) / (HALF_VIEW_TANGENT * (1 - coveredFraction) * SUBJECT_DEPTH_FILL),
      SUBJECT_NEAREST_DISTANCE,
    );
    const shiftAboveThePanel = (distance * HALF_VIEW_TANGENT * coveredFraction) / Math.sin(elevation);
    const targetX = MathUtils.clamp((left + right) / 2, -SUBJECT_FARTHEST_TARGET_X, SUBJECT_FARTHEST_TARGET_X);
    return {
      target: new Vector3(targetX, 0, (far + near) / 2 + shiftAboveThePanel),
      distance,
      elevation,
      heading: 0,
      refit: () => this.territories(ids, coveredFraction),
    };
  }

  lobby(): Framing {
    return {
      target: new Vector3(13, 0, -2),
      distance: 184,
      elevation: 0.74,
      heading: -0.16,
      sway: 0.1,
      signVisibility: 0,
    };
  }

  entry(): Framing {
    const mapBesideText = {
      target: new Vector3(-35, 0, 2),
      distance: 96,
      elevation: 0.62,
      heading: 0.3,
    };
    const mapAboveText = {
      target: new Vector3(-20, 0, 22),
      distance: 128,
      elevation: 0.8,
      heading: 0.1,
    };
    const view = this.viewport.aspect > ENTRY_SIDE_BY_SIDE_ASPECT ? mapBesideText : mapAboveText;
    return { ...view, sway: 0.12, signVisibility: 0, refit: () => this.entry() };
  }

  ceremony(center: TerritoryId): Framing {
    const { x } = stackGroundPoint(center);
    return {
      target: new Vector3(x * CEREMONY_LEAN_TOWARDS_CENTER, 0, 4),
      distance: 104,
      elevation: 0.6,
      heading: 0.2,
      sway: 0.2,
    };
  }
}
