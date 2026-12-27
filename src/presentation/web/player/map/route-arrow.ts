import type { ArmyColor } from '#domain/army/army-color.ts';
import type { Route } from '#domain/match/match.ts';
import type { WorldScene } from '../../world/world-scene.ts';

export interface ColoredRoute extends Readonly<Route> {
  readonly color: ArmyColor;
}

interface DrawnArrow {
  readonly route: ColoredRoute;
  readonly fromArmies: number;
  readonly toArmies: number;
  readonly remove: () => void;
}

const DRAWING_MS = 420;
const REDRAWING_MS = 1;

const isSameRoute = (a: ColoredRoute, b: ColoredRoute): boolean =>
  a.from === b.from && a.to === b.to && a.color === b.color;

export class RouteArrow {
  private readonly scene: WorldScene;
  private drawn: DrawnArrow | null = null;

  constructor(scene: WorldScene) {
    this.scene = scene;
  }

  point(route: ColoredRoute | null): void {
    if (route) this.draw(route);
    else this.erase();
  }

  private draw(route: ColoredRoute): void {
    const { scene, drawn } = this;
    const { from, to, color } = route;
    const fromArmies = scene.armiesOn(from);
    const toArmies = scene.armiesOn(to);
    const isRedrawing = drawn !== null && isSameRoute(drawn.route, route);
    if (isRedrawing && drawn.fromArmies === fromArmies && drawn.toArmies === toArmies) return;
    this.erase();
    const remove = scene.showArrow(from, to, color, isRedrawing ? REDRAWING_MS : DRAWING_MS);
    this.drawn = { route, fromArmies, toArmies, remove };
  }

  private erase(): void {
    this.drawn?.remove();
    this.drawn = null;
  }
}
