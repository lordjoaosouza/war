import { MathUtils, Vector3 } from 'three';
import type { TerritoryId } from '#domain/board/territories.ts';
import { easeOut } from '../../world/animation/easing.ts';
import type { Framing } from '../../world/camera/framing.ts';
import { HALF_VIEW_TANGENT } from '../../world/camera/lens.ts';
import { stackPosition } from '../../world/geometry/world-geometry.ts';
import { MEAN_GROUND_HEIGHT, toSceneX } from '../../world/scene-space.ts';
import { GroundProjection, tiltAt, type MapView, type ScenePoint } from './ground-projection.ts';
import { MotionLoop } from './motion-loop.ts';
import { pointsToShow, type NameLengthOf } from './territory-extent.ts';
import { fitView, wholeMapDistance, type ScreenMargins } from './view-fitting.ts';
import { MAP_HALF_HEIGHT, keepOverMap, limitDistance } from './view-limits.ts';

export type ViewListener = (framing: Framing, pixelsPerUnit: number) => void;

const FLIGHT_MS = 460;

const GLIDE_FRICTION_MS = 190;
const LONGEST_GLIDE_STEP_MS = 40;
const SLOWEST_GLIDE = 0.02;

const CLEAR_PIXELS_PER_UNIT = 10.5;
const FEWEST_UNITS_IN_VIEW = 24;
const TERRITORY_MARGINS: ScreenMargins = { sides: 26, top: 34, bottom: 30 };

const HOME_MARGINS: ScreenMargins = { sides: 0, top: 6, bottom: 8 };
const DEFAULT_HOME: readonly TerritoryId[] = ['algeria'];

export class PlayerCamera {
  lastTouchedAt = 0;
  private current: MapView = { x: 0, z: 0, distance: 120 };
  private farthest = 240;
  private projection = new GroundProjection(1, 1);
  private readonly motion = new MotionLoop();
  private readonly nameLengthOf: NameLengthOf;
  private readonly onChange: ViewListener;

  constructor(nameLengthOf: NameLengthOf, onChange: ViewListener) {
    this.nameLengthOf = nameLengthOf;
    this.onChange = onChange;
  }

  get view(): MapView {
    return this.current;
  }

  measure(width: number, height: number): void {
    this.projection = new GroundProjection(width, height);
    this.farthest = wholeMapDistance(this.projection);
  }

  stop(): void {
    this.motion.stop();
  }

  moveTo(view: MapView): void {
    this.current = keepOverMap(this.projection, view, this.farthest);
    const { x, z, distance } = this.current;
    this.onChange(
      { target: new Vector3(x, 0, z), distance, elevation: tiltAt(distance), heading: 0 },
      this.projection.pixelsPerUnit(distance),
    );
  }

  flyTo(destination: MapView, durationMs = FLIGHT_MS): void {
    const from = this.current;
    const to = keepOverMap(this.projection, destination, this.farthest);
    const startedAt = performance.now();
    this.motion.start((now) => {
      const progress = MathUtils.clamp((now - startedAt) / durationMs, 0, 1);
      const share = easeOut(progress);
      this.moveTo({
        x: from.x + (to.x - from.x) * share,
        z: from.z + (to.z - from.z) * share,
        distance: from.distance * (to.distance / from.distance) ** share,
      });
      return progress < 1;
    });
  }

  drag(fromX: number, fromY: number, toX: number, toY: number): void {
    const { projection, current } = this;
    const from = projection.groundAt(fromX, fromY, current);
    const to = projection.groundAt(toX, toY, current);
    this.moveTo({ ...current, x: current.x + from.x - to.x, z: current.z + from.z - to.z });
  }

  glide(pixelsPerMsX: number, pixelsPerMsY: number): void {
    const speed = { x: pixelsPerMsX, y: pixelsPerMsY };
    let previous = performance.now();
    this.motion.start((now) => {
      const elapsedMs = MathUtils.clamp(now - previous, 0, LONGEST_GLIDE_STEP_MS);
      previous = now;
      const friction = Math.exp(-elapsedMs / GLIDE_FRICTION_MS);
      speed.x *= friction;
      speed.y *= friction;
      const [centerX, centerY] = [this.projection.width / 2, this.projection.height / 2];
      this.drag(centerX, centerY, centerX + speed.x * elapsedMs, centerY + speed.y * elapsedMs);
      return Math.hypot(speed.x, speed.y) > SLOWEST_GLIDE;
    });
  }

  zoom(factor: number, screenX = this.projection.width / 2, screenY = this.projection.height / 2): MapView {
    const { projection, current } = this;
    const zoomed = { ...current, distance: limitDistance(current.distance / factor, this.farthest) };
    const before = projection.groundAt(screenX, screenY, current);
    const after = projection.groundAt(screenX, screenY, zoomed);
    return { ...zoomed, x: zoomed.x + before.x - after.x, z: zoomed.z + before.z - after.z };
  }

  frame(territories: readonly TerritoryId[]): MapView {
    const nearest = this.projection.height / (2 * HALF_VIEW_TANGENT * FEWEST_UNITS_IN_VIEW);
    return fitView(this.projection, this.pointsOf(territories), TERRITORY_MARGINS, nearest);
  }

  home(territories: readonly TerritoryId[]): MapView {
    const xs = (territories.length ? territories : DEFAULT_HOME).map((id) => toSceneX(stackPosition(id)[0]));
    const x = xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)];
    const column: readonly ScenePoint[] = [
      [x, MEAN_GROUND_HEIGHT + 1, -MAP_HALF_HEIGHT],
      [x, 0, MAP_HALF_HEIGHT],
    ];
    return fitView(this.projection, column, HOME_MARGINS);
  }

  shows(territories: readonly TerritoryId[]): boolean {
    const { projection, current } = this;
    if (projection.pixelsPerUnit(current.distance) < CLEAR_PIXELS_PER_UNIT) return false;
    return this.pointsOf(territories).every((point) => {
      const [x, y] = projection.screenAt(point, current);
      return x > 0 && x < projection.width && y > 0 && y < projection.height;
    });
  }

  private pointsOf(territories: readonly TerritoryId[]): readonly ScenePoint[] {
    return territories.flatMap((territory) => pointsToShow(territory, this.nameLengthOf));
  }
}
