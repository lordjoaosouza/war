import { Mesh, Quaternion, Vector3, type BufferGeometry, type MeshPhysicalMaterial } from 'three';
import { DIE_SIDE, normalOfValue } from '../../world/dice/die-geometry.ts';
import { dieMaterials } from '../../world/dice/die-materials.ts';
import type { DieRequest } from './die-request.ts';

export const RESTING_HEIGHT = DIE_SIDE / 2;

const UP = new Vector3(0, 1, 0);
const QUARTER_TURNS = [0, 1, 2, 3];
const SHRINKING = 0.2;
const DARKENING = 0.68;

export class TrayDie {
  readonly mesh: Mesh<BufferGeometry, MeshPhysicalMaterial[]>;
  private readonly value: number;
  private ownMaterials: readonly MeshPhysicalMaterial[] = [];

  constructor({ value, color }: DieRequest, geometry: BufferGeometry) {
    this.value = value;
    this.mesh = new Mesh(geometry, dieMaterials(color));
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
  }

  nearestStraightTurn(): Quaternion {
    const valueUp = new Quaternion().setFromUnitVectors(normalOfValue(this.value), UP);
    const turns = QUARTER_TURNS.map((quarter) =>
      new Quaternion().setFromAxisAngle(UP, (quarter * Math.PI) / 2).multiply(valueUp),
    );
    const closeness = (turn: Quaternion): number => Math.abs(turn.dot(this.mesh.quaternion));
    return turns.reduce((nearest, turn) => (closeness(turn) > closeness(nearest) ? turn : nearest));
  }

  prepareToFade(): void {
    if (this.ownMaterials.length) return;
    this.mesh.material = this.mesh.material.map((material) => material.clone());
    this.ownMaterials = this.mesh.material;
  }

  fade(share: number): void {
    const scale = 1 - share * SHRINKING;
    this.mesh.scale.setScalar(scale);
    this.mesh.position.y = RESTING_HEIGHT * scale;
    for (const { color } of this.ownMaterials) color.setScalar(1 - share * DARKENING);
  }

  dispose(): void {
    for (const material of this.ownMaterials) material.dispose();
  }
}
