import type { FrameLoopClient } from './rendering/frame-loop.ts';
import { SCENE_UNITS_PER_MAP_UNIT } from './scene-space.ts';
import type { WorldParts } from './world-parts.ts';

export class WorldCycle implements FrameLoopClient {
  private readonly parts: WorldParts;
  private readonly onFrame: (elapsedMs: number) => void;

  constructor(parts: WorldParts, onFrame: (elapsedMs: number) => void) {
    this.parts = parts;
    this.onFrame = onFrame;
  }

  isMoving(): boolean {
    const { animator, poses, rig, confetti, arrows } = this.parts;
    return animator.busy || poses.areSettling || rig.isMoving || confetti.isFalling || arrows.areVisible;
  }

  advance(elapsedMs: number): void {
    const { animator, poses, confetti } = this.parts;
    animator.advance(elapsedMs);
    poses.advance(elapsedMs);
    this.onFrame(elapsedMs);
    confetti.advance(elapsedMs);
  }

  draw(elapsedMs: number, stillFrames: number): void {
    const { rig, stage } = this.parts;
    rig.calm(elapsedMs);
    stage.quality.adapt(elapsedMs, stillFrames);
    this.redraw();
  }

  refit(): void {
    const { stage, rig, loop } = this.parts;
    if (!stage.fitToCanvas()) return;
    rig.refit();
    loop.wake();
    this.redraw();
  }

  private redraw(): void {
    const { loop, stage, rig, terrain, signVisibility, arrows, flyingTokens } = this.parts;
    const { viewport, renderer } = stage;
    const { seconds } = loop;
    const unitsPerPixel = rig.visibleHeight / (viewport.freeHeight * renderer.getPixelRatio());
    rig.aim(seconds);
    terrain.update(seconds, unitsPerPixel / SCENE_UNITS_PER_MAP_UNIT, rig.distance);
    signVisibility.value = rig.signVisibility;
    arrows.flow(seconds);
    flyingTokens.castShadows();
    stage.render();
  }
}
