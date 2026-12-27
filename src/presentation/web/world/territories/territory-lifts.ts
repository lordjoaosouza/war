import { MathUtils } from 'three';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { Animator } from '../animation/animator.ts';
import { linear } from '../animation/easing.ts';
import type { TerritoryPiece } from './territory-piece.ts';
import type { TerritoryPieces } from './territory-pieces.ts';

const WAVE_HEIGHT = 2;
const WAVE_SPREAD_SHARE = 0.55;
const WAVE_JUMP_SHARE = 0.45;

export class TerritoryLifts {
  private readonly animator: Animator;
  private readonly pieces: TerritoryPieces;

  constructor(animator: Animator, pieces: TerritoryPieces) {
    this.animator = animator;
    this.pieces = pieces;
  }

  raise(ids: readonly TerritoryId[], height: number, durationMs: number): Promise<void> {
    const pieces = ids.map((id) => this.pieces.of(id));
    const origins = pieces.map(({ elevation }) => elevation);
    return this.animator.animate(durationMs, (progress) => {
      pieces.forEach((piece, index) => piece.elevateTo(MathUtils.lerp(origins[index], height, progress)));
    });
  }

  async wave(ids: readonly TerritoryId[], durationMs: number, height = WAVE_HEIGHT): Promise<void> {
    const delayMs = (durationMs * WAVE_SPREAD_SHARE) / Math.max(1, ids.length);
    const jumpMs = durationMs * WAVE_JUMP_SHARE;
    const jumps = ids.map(async (id, order) => {
      await this.animator.wait(order * delayMs);
      await this.jump(this.pieces.of(id), jumpMs, height);
    });
    await Promise.all(jumps);
  }

  private async jump(piece: TerritoryPiece, durationMs: number, height: number): Promise<void> {
    await this.animator.animate(
      durationMs,
      (progress) => piece.elevateTo(Math.sin(progress * Math.PI) * height),
      linear,
    );
    piece.elevateTo(0);
  }
}
