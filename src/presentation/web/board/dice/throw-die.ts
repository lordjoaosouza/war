import { Body, Box, Vec3, type Material } from 'cannon-es';
import { DIE_SIDE } from '../../world/dice/die-geometry.ts';
import type { DieRequest } from './die-request.ts';
import type { TrayWalls } from './tray-camera.ts';

const ROWS = 3;
const ROW_SPACING = 1.7;
const WALL_DISTANCE = 1.1;

const HALF_DIE = new Vec3(DIE_SIDE / 2, DIE_SIDE / 2, DIE_SIDE / 2);
const DIE_BODY = {
  mass: 1,
  allowSleep: true,
  sleepSpeedLimit: 0.6,
  sleepTimeLimit: 0.08,
  angularDamping: 0.16,
  linearDamping: 0.08,
};

const upTo = (limit: number): number => Math.random() * limit;

const around = (range: number): number => (Math.random() - 0.5) * range;

export function throwDie({ side }: DieRequest, orderOnItsSide: number, walls: TrayWalls, material: Material): Body {
  const body = new Body({ ...DIE_BODY, material, shape: new Box(HALF_DIE) });
  const x = side * (walls.side - 1 - upTo(0.6));
  const y = 2.6 + (orderOnItsSide % ROWS) * ROW_SPACING + upTo(1);
  const z = (orderOnItsSide - 1) * ROW_SPACING + around(0.6);
  body.position.set(x, y, Math.max(-walls.back + WALL_DISTANCE, Math.min(walls.front - WALL_DISTANCE, z)));
  body.velocity.set(-side * (10 + upTo(7)), -3 - upTo(5), around(9));
  body.angularVelocity.set(around(34), around(24), side * (12 + upTo(16)));
  body.quaternion.setFromEuler(upTo(6), upTo(6), upTo(6));
  return body;
}
