import { Color, DoubleSide, InstancedMesh, MeshStandardMaterial, Object3D, PlaneGeometry } from 'three';
import { DRAW_ORDER } from '../rendering/draw-order.ts';
import type { HeightAt } from '../scene-space.ts';

const PIECES = 520;
const FIELDS_PER_PIECE = 8;
const FIELD = { x: 0, y: 1, z: 2, pitch: 3, yaw: 4, fallSpeedOrRestSeconds: 5, roll: 6, spin: 7 } as const;

const PAPER_WIDTH = 0.95;
const PAPER_HEIGHT = 0.6;
const HEIGHT_ABOVE_GROUND = 0.12;
const DRIFT_SPEED = 2.2;
const YAW_PER_PITCH = 0.7;
const RELAUNCH_THRESHOLD = 16;

const SHOWER = { width: 118, depth: 72, lowestStart: 18, startRange: 74, lowestRelaunch: 60, relaunchRange: 20 };
const ANY_ANGLE = 6;

const randomAngle = (): number => Math.random() * ANY_ANGLE;

const randomFallSpeed = (): number => 5 + Math.random() * 5;

const createRandomPiece = (): readonly number[] => [
  (Math.random() - 0.5) * SHOWER.width,
  SHOWER.lowestStart + Math.random() * SHOWER.startRange,
  (Math.random() - 0.5) * SHOWER.depth,
  randomAngle(),
  randomAngle(),
  randomFallSpeed(),
  randomAngle(),
  1.5 + Math.random() * 3,
];

export class ConfettiShower {
  readonly mesh = new InstancedMesh(
    new PlaneGeometry(PAPER_WIDTH, PAPER_HEIGHT),
    new MeshStandardMaterial({ side: DoubleSide, roughness: 0.6 }),
    PIECES,
  );
  private readonly fields = new Float32Array(PIECES * FIELDS_PER_PIECE);
  private readonly placement = new Object3D();
  private readonly heightAt: HeightAt;

  constructor(colors: readonly string[], heightAt: HeightAt) {
    this.heightAt = heightAt;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = DRAW_ORDER.confetti;
    const color = new Color();
    for (let piece = 0; piece < PIECES; piece++) {
      this.fields.set(createRandomPiece(), piece * FIELDS_PER_PIECE);
      this.mesh.setColorAt(piece, color.set(colors[piece % colors.length]));
    }
  }

  advance(seconds: number): void {
    for (let piece = 0; piece < PIECES; piece++) this.advancePiece(piece, seconds);
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.dispose();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }

  private advancePiece(piece: number, seconds: number): void {
    const { fields } = this;
    const offset = piece * FIELDS_PER_PIECE;
    const ground = this.heightAt(fields[offset + FIELD.x], fields[offset + FIELD.z]) + HEIGHT_ABOVE_GROUND;
    const isOnGround = fields[offset + FIELD.y] <= ground;
    if (isOnGround) this.rest(offset, seconds);
    else this.fall(offset, seconds);
    this.place(piece, offset, ground, isOnGround);
  }

  private fall(offset: number, seconds: number): void {
    const { fields } = this;
    const spin = fields[offset + FIELD.spin];
    fields[offset + FIELD.y] -= fields[offset + FIELD.fallSpeedOrRestSeconds] * seconds;
    fields[offset + FIELD.roll] += spin * seconds;
    fields[offset + FIELD.x] += Math.sin(fields[offset + FIELD.roll]) * DRIFT_SPEED * seconds;
    fields[offset + FIELD.pitch] += spin * seconds;
    fields[offset + FIELD.yaw] += spin * YAW_PER_PITCH * seconds;
  }

  private rest(offset: number, seconds: number): void {
    const { fields } = this;
    fields[offset + FIELD.fallSpeedOrRestSeconds] += seconds;
    if (fields[offset + FIELD.fallSpeedOrRestSeconds] <= RELAUNCH_THRESHOLD) return;
    fields[offset + FIELD.y] = SHOWER.lowestRelaunch + Math.random() * SHOWER.relaunchRange;
    fields[offset + FIELD.fallSpeedOrRestSeconds] = randomFallSpeed();
  }

  private place(piece: number, offset: number, ground: number, isOnGround: boolean): void {
    const { fields, placement } = this;
    const pitch = isOnGround ? -Math.PI / 2 : fields[offset + FIELD.pitch];
    const yaw = isOnGround ? 0 : fields[offset + FIELD.yaw];
    const height = Math.max(ground, fields[offset + FIELD.y]);
    placement.position.set(fields[offset + FIELD.x], height, fields[offset + FIELD.z]);
    placement.rotation.set(pitch, yaw, fields[offset + FIELD.roll]);
    placement.updateMatrix();
    this.mesh.setMatrixAt(piece, placement.matrix);
  }
}
