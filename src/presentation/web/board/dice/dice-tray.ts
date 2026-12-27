import { Animator } from '../../world/animation/animator.ts';
import { linear } from '../../world/animation/easing.ts';
import { createDieGeometry } from '../../world/dice/die-geometry.ts';
import { fadeAway, hopTo, strikeDown, type TrayPlace } from './die-moves.ts';
import type { DieRequest } from './die-request.ts';
import { rehearseThrow } from './rehearse-throw.ts';
import { ThrowReplay } from './throw-replay.ts';
import { TrayDie } from './tray-die.ts';
import { TrayStage } from './tray-stage.ts';

export type { DieRequest };

const FRAMES_BETWEEN_REMINDERS = 20;

export class DiceTray {
  readonly animator = new Animator();
  private readonly stage: TrayStage;
  private readonly geometry = createDieGeometry();
  private dice: readonly TrayDie[] = [];
  private isStale = true;
  private framesWithDice = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.stage = new TrayStage(canvas);
  }

  get usableWidth(): number {
    return this.stage.camera.usableWidth;
  }

  prepare(halfDepth: number): void {
    this.stage.prepare(halfDepth);
  }

  clear(): void {
    for (const die of this.dice) {
      this.stage.dice.remove(die.mesh);
      die.dispose();
    }
    this.dice = [];
    this.isStale = true;
  }

  async roll(dice: readonly DieRequest[], durationMs: number, onHit?: (strength: number) => void): Promise<void> {
    this.stage.fitToCanvas();
    const recording = rehearseThrow(dice, this.stage.camera.walls);
    const thrown = dice.map((die) => new TrayDie(die, this.geometry));
    const meshes = thrown.map(({ mesh }) => mesh);
    this.stage.dice.add(...meshes);
    this.dice = [...this.dice, ...thrown];
    await this.animator.animate(durationMs, new ThrowReplay(recording, meshes, onHit).showAt, linear);
  }

  async arrange(places: readonly TrayPlace[], durationMs: number): Promise<void> {
    const hops = this.dice.map((die, order) => hopTo(die, places[order], order));
    await this.animator.animate(durationMs, (progress) => {
      for (const hop of hops) hop(progress);
    });
  }

  async compare(winner: number, loser: number, durationMs: number): Promise<void> {
    await this.animator.animate(durationMs, strikeDown(this.dice[winner], this.dice[loser]), linear);
  }

  async fade(dice: readonly number[], durationMs: number): Promise<void> {
    await this.animator.animate(durationMs, fadeAway(dice.map((index) => this.dice[index])));
  }

  advance(elapsedMs: number): void {
    const isReminderDue = this.countFramesWithDice();
    if (!this.animator.busy && !this.isStale && !isReminderDue) return;
    this.stage.fitToCanvas();
    this.animator.advance(elapsedMs);
    this.isStale = this.animator.busy;
    this.stage.render();
  }

  dispose(): void {
    this.clear();
    this.geometry.dispose();
    this.stage.dispose();
  }

  private countFramesWithDice(): boolean {
    if (!this.dice.length) return false;
    this.framesWithDice++;
    return this.framesWithDice % FRAMES_BETWEEN_REMINDERS === 0;
  }
}
