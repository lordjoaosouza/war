import type { Camera, Scene, WebGLRenderer } from 'three';
import type { ArmyColor } from '#domain/army/army-color.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { Animator } from './animation/animator.ts';
import type { Framing } from './camera/framing.ts';
import type { CoveredInsets } from './camera/viewport.ts';
import type { WorldAssets } from './loading/load-world-assets.ts';
import type { MapLabels } from './map-labels.ts';
import type { PaintOptions } from './territories/territory-painter.ts';
import { WorldCycle } from './world-cycle.ts';
import { assembleWorld, type WorldParts } from './world-parts.ts';

export type { CoveredInsets, Framing, MapLabels, PaintOptions };

export interface WorldSceneOptions {
  readonly labels: MapLabels;
  readonly lightweight?: boolean;
}

export class WorldScene {
  onFrame: ((elapsedMs: number) => void) | null = null;
  private readonly parts: WorldParts;
  private readonly cycle: WorldCycle;
  private readonly resizeObserver: ResizeObserver;

  constructor(canvas: HTMLCanvasElement, assets: WorldAssets, { labels, lightweight = false }: WorldSceneOptions) {
    this.parts = assembleWorld({ canvas, assets, labels, lightweight });
    this.cycle = new WorldCycle(this.parts, (elapsedMs) => this.onFrame?.(elapsedMs));
    this.resizeObserver = new ResizeObserver(() => this.cycle.refit());
    this.resizeObserver.observe(canvas);
    this.cycle.refit();
    this.parts.loop.start(this.cycle);
  }

  get animator(): Animator {
    return this.parts.animator;
  }

  get renderer(): WebGLRenderer {
    return this.parts.stage.renderer;
  }

  ownerOf(id: TerritoryId): ArmyColor | null {
    return this.parts.pieces.of(id).owner;
  }

  armiesOn(id: TerritoryId): number {
    return this.parts.pieces.of(id).stack.armies;
  }

  paint(id: TerritoryId, owner: ArmyColor | null, options?: PaintOptions): Promise<void> {
    return this.parts.painter.paint(id, owner, options);
  }

  setArmies(id: TerritoryId, count: number): void {
    this.parts.pieces.of(id).stack.setArmies(count);
  }

  land(id: TerritoryId, count: number, durationMs?: number): Promise<void> {
    return this.parts.pieces.of(id).stack.land(count, durationMs);
  }

  scaleStacks(stacks: number, labels: number): void {
    this.parts.pieces.scaleTo(stacks, labels);
  }

  relabel(labels: MapLabels): void {
    this.parts.seaSigns.relabel(labels);
    this.parts.pieces.relabel(labels);
  }

  reinforce(id: TerritoryId, count: number, durationMs: number, onLand?: () => void): Promise<void> {
    return this.parts.movements.reinforce(id, count, durationMs, onLand);
  }

  withdraw(id: TerritoryId, count: number, durationMs: number): Promise<void> {
    return this.parts.movements.withdraw(id, count, durationMs);
  }

  march(from: TerritoryId, to: TerritoryId, count: number, durationMs: number, onLand?: () => void): Promise<void> {
    return this.parts.movements.march(from, to, count, durationMs, onLand);
  }

  lose(id: TerritoryId, count: number, enemy: TerritoryId): void {
    this.parts.casualties.lose(id, count, enemy);
  }

  raise(ids: readonly TerritoryId[], height: number, durationMs: number): Promise<void> {
    return this.parts.lifts.raise(ids, height, durationMs);
  }

  wave(ids: readonly TerritoryId[], durationMs: number, height?: number): Promise<void> {
    return this.parts.lifts.wave(ids, durationMs, height);
  }

  pose(id: TerritoryId, height: number, dimming: number): void {
    this.parts.poses.rest(id, height, dimming);
  }

  showArrow(from: TerritoryId, to: TerritoryId, color: ArmyColor, durationMs: number): () => void {
    return this.parts.arrows.show(from, to, color, durationMs);
  }

  clearArrows(): void {
    this.parts.arrows.clear();
  }

  territoryAt(x: number, y: number, slackPx?: number): TerritoryId | null {
    return this.parts.picker.territoryAt(x, y, slackPx);
  }

  cover(insets: CoveredInsets): void {
    if (this.parts.stage.viewport.cover(insets)) this.cycle.refit();
  }

  frameWorld(): Framing {
    return this.parts.planner.world();
  }

  frameTerritories(ids: readonly TerritoryId[], coveredFraction?: number): Framing {
    return this.parts.planner.territories(ids, coveredFraction);
  }

  frameLobby(): Framing {
    return this.parts.planner.lobby();
  }

  frameEntry(): Framing {
    return this.parts.planner.entry();
  }

  frameCeremony(center: TerritoryId): Framing {
    return this.parts.planner.ceremony(center);
  }

  flyTo(framing: Framing, durationMs: number): Promise<void> {
    return this.parts.rig.flyTo(framing, durationMs);
  }

  jumpTo(framing: Framing): void {
    this.parts.rig.jumpTo(framing);
    this.parts.loop.wake();
  }

  shake(strength: number): void {
    this.parts.rig.shake(strength);
  }

  startConfetti(colors: readonly string[]): void {
    this.parts.confetti.start(colors);
  }

  stopConfetti(): void {
    this.parts.confetti.stop();
  }

  portrait(scene: Scene, camera: Camera, width: number, height: number): HTMLCanvasElement {
    const image = this.parts.stage.portrait(scene, camera, width, height);
    this.cycle.refit();
    return image;
  }

  dispose(): void {
    this.parts.loop.stop();
    this.resizeObserver.disconnect();
    this.parts.stage.renderer.dispose();
  }
}
