import type { ArmyColor } from '#domain/army/army-color.ts';
import { TERRITORY_IDS, type TerritoryId } from '#domain/board/territories.ts';
import type { WorldScene } from '../../world/world-scene.ts';
import type { BoardView } from '../view/board-view.ts';
import type { BackgroundTasks } from './background-tasks.ts';
import type { CameraOperator } from './camera-operator.ts';

const RAISED_HEIGHT = 0.9;
const RAISE_MS = 320;
const LOWER_MS = 260;
const ARROW_MS = 620;

export interface BattlefieldOptions {
  readonly view: BoardView;
  readonly world: WorldScene;
  readonly camera: CameraOperator;
  readonly movements: BackgroundTasks;
}

export class Battlefield {
  private readonly view: BoardView;
  private readonly world: WorldScene;
  private readonly camera: CameraOperator;
  private readonly movements: BackgroundTasks;
  private raised: readonly TerritoryId[] = [];
  private removeArrow: (() => void) | null = null;

  constructor({ view, world, camera, movements }: BattlefieldOptions) {
    this.view = view;
    this.world = world;
    this.camera = camera;
    this.movements = movements;
  }

  enter(from: TerritoryId, to: TerritoryId, color: ArmyColor, isSameRoute: boolean): void {
    if (!isSameRoute) this.eraseArrow();
    this.camera.showBattle(from, to);
    if (this.removeArrow) return;
    this.raiseOnly([from, to]);
    this.removeArrow = this.world.showArrow(from, to, color, ARROW_MS);
  }

  close(): void {
    this.view.duel.value = null;
    this.eraseArrow();
    this.lower(this.raised);
    this.raised = [];
  }

  leave(durationMs?: number): void {
    this.close();
    this.camera.showWorld(durationMs);
  }

  reset(): void {
    this.view.duel.value = null;
    this.removeArrow = null;
    this.raised = [];
    this.world.clearArrows();
    void this.world.raise(TERRITORY_IDS, 0, 1);
  }

  private raiseOnly(territories: readonly TerritoryId[]): void {
    this.lower(this.raised.filter((territory) => !territories.includes(territory)));
    this.raised = territories;
    this.movements.track(this.world.raise(territories, RAISED_HEIGHT, RAISE_MS));
  }

  private lower(territories: readonly TerritoryId[]): void {
    if (territories.length) this.movements.track(this.world.raise(territories, 0, LOWER_MS));
  }

  private eraseArrow(): void {
    this.removeArrow?.();
    this.removeArrow = null;
  }
}
