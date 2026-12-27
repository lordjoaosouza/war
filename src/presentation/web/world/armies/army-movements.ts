import { MathUtils, type Vector3 } from 'three';
import type { TerritoryId } from '#domain/board/territories.ts';
import { easeIn } from '../animation/easing.ts';
import type { ArmyActionParts } from './army-action-parts.ts';
import { isAroundTheWorld } from './around-the-world.ts';
import type { FlyingToken } from './flying-tokens.ts';
import { tokenMaterial } from './token-material.ts';

type LandingListener = () => void;

const MOST_FLYING_TOKENS = 6;

const DROP_HEIGHT = 9;
const DROP_TILT = 0.5;

const WITHDRAWAL_HEIGHT = 8;
const WITHDRAWAL_SHRINK = 0.7;
const SMALLEST_SCALE = 0.01;

const JUMP_SHARE = 0.62;
const LOWEST_JUMP = 3;
const JUMP_HEIGHT_PER_DISTANCE = 0.26;
const BEYOND_THE_MAP_X = 62;
const AROUND_THE_WORLD_ARC = 16;

function placeAroundTheWorld(position: Vector3, from: Vector3, to: Vector3, progress: number): void {
  const edge = BEYOND_THE_MAP_X * Math.sign(from.x - to.x);
  const isLeaving = progress < 0.5;
  if (isLeaving) position.set(MathUtils.lerp(from.x, edge, progress * 2), 0, from.z);
  else position.set(MathUtils.lerp(-edge, to.x, progress * 2 - 1), 0, to.z);
}

export class ArmyMovements {
  private readonly parts: ArmyActionParts;

  constructor(parts: ArmyActionParts) {
    this.parts = parts;
  }

  async reinforce(id: TerritoryId, count: number, durationMs: number, onLand?: LandingListener): Promise<void> {
    const { animator, pieces } = this.parts;
    const { stack } = pieces.of(id);
    const flying = Math.min(count, MOST_FLYING_TOKENS);
    const beatMs = durationMs / (flying + 2);
    const armiesIn = (tokens: number): number => Math.round((tokens / flying) * count);
    const drops = Array.from({ length: flying }, async (_, order) => {
      await animator.wait(order * beatMs);
      await this.dropToken(id, order % 2 ? DROP_TILT : -DROP_TILT, beatMs * 2);
      stack.setArmies(stack.armies + armiesIn(order + 1) - armiesIn(order));
      onLand?.();
    });
    await Promise.all(drops);
  }

  async withdraw(id: TerritoryId, count: number, durationMs: number): Promise<void> {
    const { animator, pieces, poses, flyingTokens } = this.parts;
    const { stack } = pieces.of(id);
    const from = poses.stackTop(id);
    stack.setArmies(stack.armies - count);
    const token = this.launchFrom(id, from);
    const rise = (progress: number): void => {
      token.position.y = from.y + progress * WITHDRAWAL_HEIGHT;
      token.scale.setScalar(pieces.stackScale * Math.max(SMALLEST_SCALE, 1 - progress * WITHDRAWAL_SHRINK));
    };
    await animator.animate(durationMs, rise, easeIn);
    flyingTokens.remove(token);
  }

  async march(
    from: TerritoryId,
    to: TerritoryId,
    count: number,
    durationMs: number,
    onLand?: LandingListener,
  ): Promise<void> {
    const { animator, pieces, poses, flyingTokens } = this.parts;
    const { owner, stack: origin } = pieces.of(from);
    const { stack: destination } = pieces.of(to);
    const armiesAtOrigin = origin.armies;
    const armiesAtDestination = destination.armies;
    const flying = Math.min(count, MOST_FLYING_TOKENS);
    const jumpMs = durationMs * JUMP_SHARE;
    const intervalMs = (durationMs - jumpMs) / Math.max(1, flying);
    const jumps = Array.from({ length: flying }, async (_, order) => {
      await animator.wait(order * intervalMs);
      const moved = Math.round(((order + 1) / flying) * count);
      const start = poses.stackTop(from);
      origin.setArmies(armiesAtOrigin - moved);
      const token = flyingTokens.launch(start, tokenMaterial(owner), pieces.stackScale);
      await this.jump(token, start, poses.stackTop(to), jumpMs, isAroundTheWorld(from, to));
      destination.setArmies(armiesAtDestination + moved);
      onLand?.();
    });
    await Promise.all(jumps);
  }

  private launchFrom(id: TerritoryId, position: Vector3): FlyingToken {
    const { pieces, flyingTokens } = this.parts;
    return flyingTokens.launch(position, tokenMaterial(pieces.of(id).owner), pieces.stackScale);
  }

  private async dropToken(id: TerritoryId, tilt: number, durationMs: number): Promise<void> {
    const { animator, poses, flyingTokens } = this.parts;
    const ground = poses.stackTop(id);
    const token = this.launchFrom(id, ground.clone().setY(ground.y + DROP_HEIGHT));
    const fall = (progress: number): void => {
      token.position.y = ground.y + DROP_HEIGHT * (1 - progress);
      token.rotation.z = tilt * (1 - progress);
    };
    await animator.animate(durationMs, fall, easeIn);
    flyingTokens.remove(token);
  }

  private async jump(token: FlyingToken, from: Vector3, to: Vector3, ms: number, isFar: boolean): Promise<void> {
    const { animator, flyingTokens } = this.parts;
    const arc = isFar ? AROUND_THE_WORLD_ARC : LOWEST_JUMP + from.distanceTo(to) * JUMP_HEIGHT_PER_DISTANCE;
    await animator.animate(ms, (progress) => {
      if (isFar) placeAroundTheWorld(token.position, from, to, progress);
      else token.position.lerpVectors(from, to, progress);
      token.position.y = MathUtils.lerp(from.y, to.y, progress) + Math.sin(progress * Math.PI) * arc;
      token.rotation.x = progress * Math.PI * 2;
    });
    flyingTokens.remove(token);
  }
}
