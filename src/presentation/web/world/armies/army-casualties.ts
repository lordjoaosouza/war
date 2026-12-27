import { Vector3 } from 'three';
import type { TerritoryId } from '#domain/board/territories.ts';
import { easeIn, linear } from '../animation/easing.ts';
import { stackGroundPoint } from '../scene-space.ts';
import type { ArmyActionParts } from './army-action-parts.ts';
import { isAroundTheWorld } from './around-the-world.ts';
import { tokenMaterial } from './token-material.ts';

const FLASH_MS = 420;
const FLASH_STRENGTH = 0.8;
const FLIGHT_MS = 900;
const LAUNCH_SPEED = 5.5;
const GRAVITY = 9;
const SCATTER_ANGLE = 1.3;

const UP = new Vector3(0, 1, 0);
const TOWARDS_THE_VIEWER = new Vector3(0, 0, 1);

function directionAwayFrom(enemy: TerritoryId, id: TerritoryId): Vector3 {
  if (enemy === id || isAroundTheWorld(enemy, id)) return TOWARDS_THE_VIEWER;
  return stackGroundPoint(id).sub(stackGroundPoint(enemy)).normalize();
}

function scatter(direction: Vector3): Vector3 {
  const heading = (Math.random() - 0.5) * SCATTER_ANGLE;
  const speed = 6 + Math.random() * 3;
  return direction.clone().applyAxisAngle(UP, heading).multiplyScalar(speed);
}

export class ArmyCasualties {
  private readonly parts: ArmyActionParts;

  constructor(parts: ArmyActionParts) {
    this.parts = parts;
  }

  lose(id: TerritoryId, count: number, enemy: TerritoryId): void {
    const direction = directionAwayFrom(enemy, id);
    void this.flash(id);
    for (let token = 0; token < count; token++) void this.throwToken(id, direction);
  }

  private flash(id: TerritoryId): Promise<void> {
    const piece = this.parts.pieces.of(id);
    return this.parts.animator.animate(
      FLASH_MS,
      (progress) => piece.flashWith((1 - progress) * FLASH_STRENGTH),
      linear,
    );
  }

  private async throwToken(id: TerritoryId, direction: Vector3): Promise<void> {
    const { animator, pieces, poses, flyingTokens } = this.parts;
    const { stack, owner } = pieces.of(id);
    const from = poses.stackTop(id);
    stack.setArmies(stack.armies - 1);
    const velocity = scatter(direction);
    const spinX = 7 + Math.random() * 6;
    const spinZ = 5 - Math.random() * 10;
    const material = tokenMaterial(owner).clone();
    const token = flyingTokens.launch(from, material, pieces.stackScale);
    const fly = (progress: number): void => {
      const height = LAUNCH_SPEED * progress - GRAVITY * progress * progress;
      token.position.set(from.x + velocity.x * progress, from.y + height, from.z + velocity.z * progress);
      token.rotation.set(spinX * progress, 0, spinZ * progress);
      material.opacity = 1 - easeIn(progress);
    };
    await animator.animate(FLIGHT_MS, fly, linear);
    flyingTokens.remove(token);
    material.dispose();
  }
}
