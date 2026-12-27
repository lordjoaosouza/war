import { Body, ContactMaterial, Material, Plane, Vec3, World } from 'cannon-es';
import type { TrayWalls } from './tray-camera.ts';

const GRAVITY = -62;
const TABLE_CONTACT = { friction: 0.22, restitution: 0.36 };
const DICE_CONTACT = { friction: 0.05, restitution: 0.42 };

const ACROSS = new Vec3(1, 0, 0);
const UP = new Vec3(0, 1, 0);
const QUARTER_TURN = Math.PI / 2;

interface Barrier {
  readonly position: Vec3;
  readonly axis: Vec3;
  readonly angle: number;
}

const barriersOf = ({ side, back, front }: TrayWalls): readonly Barrier[] => [
  { position: new Vec3(0, 0, 0), axis: ACROSS, angle: -QUARTER_TURN },
  { position: new Vec3(-side, 0, 0), axis: UP, angle: QUARTER_TURN },
  { position: new Vec3(side, 0, 0), axis: UP, angle: -QUARTER_TURN },
  { position: new Vec3(0, 0, -back), axis: UP, angle: 0 },
  { position: new Vec3(0, 0, front), axis: UP, angle: Math.PI },
];

export class PhysicsTable {
  readonly world = new World({ gravity: new Vec3(0, GRAVITY, 0), allowSleep: true });
  readonly dieMaterial = new Material('die');
  private readonly surface = new Material('table');

  constructor(walls: TrayWalls) {
    const { world, surface, dieMaterial } = this;
    world.addContactMaterial(new ContactMaterial(surface, dieMaterial, TABLE_CONTACT));
    world.addContactMaterial(new ContactMaterial(dieMaterial, dieMaterial, DICE_CONTACT));
    for (const barrier of barriersOf(walls)) world.addBody(this.createBarrier(barrier));
  }

  private createBarrier({ position, axis, angle }: Barrier): Body {
    const body = new Body({ type: Body.STATIC, shape: new Plane(), material: this.surface });
    body.quaternion.setFromAxisAngle(axis, angle);
    body.position.copy(position);
    return body;
  }
}
