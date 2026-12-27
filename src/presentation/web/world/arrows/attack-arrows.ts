import { Vector3, type Scene } from 'three';
import type { ArmyColor } from '#domain/army/army-color.ts';
import { SEA_ROUTES } from '#domain/board/connections.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import { ARMY_PALETTE } from '../../shared/theme/army-palette.ts';
import type { Animator } from '../animation/animator.ts';
import { easeOut } from '../animation/easing.ts';
import type { CameraRig } from '../camera/camera-rig.ts';
import type { HeightAt } from '../scene-space.ts';
import type { TerritoryPieces } from '../territories/territory-pieces.ts';
import type { TerritoryPoses } from '../territories/territory-poses.ts';
import { Ribbon, type RibbonColors } from './ribbon.ts';

const HEIGHT_ABOVE_STACK = new Vector3(0, 0.3, 0);
const MAP_EDGE = { x: 56, height: 1.6 };
const FADE_MS = 260;

const SNOW = '#F3F7F6';
const NIGHT = '#0A2236';
const FRIENDLY_COLORS: RibbonColors = { paint: SNOW, edge: NIGHT };

export interface AttackArrowsParts {
  readonly scene: Scene;
  readonly animator: Animator;
  readonly rig: CameraRig;
  readonly pieces: TerritoryPieces;
  readonly poses: TerritoryPoses;
  readonly heightAt: HeightAt;
  readonly onChange: () => void;
}

interface ArrowLeg {
  readonly start: Vector3;
  readonly end: Vector3;
  readonly delayMs: number;
  readonly durationMs: number;
}

interface FlyingArrow {
  readonly ribbon: Ribbon;
  readonly endpoints: readonly TerritoryId[];
}

const crossesTheMapEdge = (from: TerritoryId, to: TerritoryId): boolean =>
  SEA_ROUTES.some(
    (route) =>
      route.wrapsAroundTheMap &&
      ((route.from === from && route.to === to) || (route.from === to && route.to === from)),
  );

function splitAtTheMapEdge(start: Vector3, end: Vector3, durationMs: number): readonly ArrowLeg[] {
  const edgeX = MAP_EDGE.x * Math.sign(start.x - end.x);
  const halfMs = durationMs * 0.5;
  return [
    { start, end: new Vector3(edgeX, MAP_EDGE.height, start.z), delayMs: 0, durationMs: halfMs },
    { start: new Vector3(-edgeX, MAP_EDGE.height, end.z), end, delayMs: halfMs, durationMs: halfMs },
  ];
}

export class AttackArrows {
  private readonly parts: AttackArrowsParts;
  private readonly arrows = new Set<FlyingArrow>();

  constructor(parts: AttackArrowsParts) {
    this.parts = parts;
  }

  get areVisible(): boolean {
    return this.arrows.size > 0;
  }

  show(from: TerritoryId, to: TerritoryId, color: ArmyColor, durationMs: number): () => void {
    const { pieces, poses } = this.parts;
    const start = poses.stackTop(from).add(HEIGHT_ABOVE_STACK);
    const end = poses.stackTop(to).add(HEIGHT_ABOVE_STACK);
    const isBetweenFriends = pieces.of(from).owner === pieces.of(to).owner;
    const colors = isBetweenFriends ? FRIENDLY_COLORS : { paint: ARMY_PALETTE[color].paint, edge: SNOW };
    const legs = crossesTheMapEdge(from, to)
      ? splitAtTheMapEdge(start, end, durationMs)
      : [{ start, end, delayMs: 0, durationMs }];
    const arrows = legs.map((leg) => ({ ribbon: this.fly(leg, colors), endpoints: [from, to] }));
    for (const arrow of arrows) this.arrows.add(arrow);
    this.bringNumbersInPlayForward();
    return this.createRemoval(arrows);
  }

  clear(): void {
    for (const { ribbon } of this.arrows) this.discard(ribbon);
    this.arrows.clear();
    this.bringNumbersInPlayForward();
    this.parts.onChange();
  }

  flow(seconds: number): void {
    for (const { ribbon } of this.arrows) ribbon.flow(seconds);
  }

  private fly({ start, end, delayMs, durationMs }: ArrowLeg, colors: RibbonColors): Ribbon {
    const { scene, animator, rig, pieces, heightAt } = this.parts;
    const route = { start, end, stackScale: pieces.stackScale, lookDirection: rig.destinationLookDirection };
    const ribbon = new Ribbon(route, colors, heightAt);
    const reveal = (share: number): void => ribbon.reveal(share);
    reveal(0);
    scene.add(ribbon.group);
    void animator.wait(delayMs).then(() => animator.animate(durationMs, reveal, easeOut));
    return ribbon;
  }

  private createRemoval(arrows: readonly FlyingArrow[]): () => void {
    let wasRemoved = false;
    return () => {
      if (wasRemoved) return;
      wasRemoved = true;
      for (const arrow of arrows) void this.fadeAway(arrow);
    };
  }

  private async fadeAway(arrow: FlyingArrow): Promise<void> {
    await this.parts.animator.animate(FADE_MS, (progress) => arrow.ribbon.fadeTo(1 - progress));
    this.arrows.delete(arrow);
    this.discard(arrow.ribbon);
    this.bringNumbersInPlayForward();
  }

  private discard(ribbon: Ribbon): void {
    this.parts.scene.remove(ribbon.group);
    ribbon.dispose();
  }

  private bringNumbersInPlayForward(): void {
    const inPlay = new Set([...this.arrows].flatMap(({ endpoints }) => endpoints));
    for (const { id, stack } of this.parts.pieces.all) stack.bringNumberForward(inPlay.has(id));
  }
}
