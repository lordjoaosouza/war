import { DoubleSide, Group, Mesh, ShaderMaterial, type BufferGeometry } from 'three';
import { DRAW_ORDER } from '../rendering/draw-order.ts';
import { createGroundMaterial, type TerrainUniforms } from './ground-material.ts';
import { CLIFF_FRAGMENT, CLIFF_VERTEX } from './shaders/cliff.glsl.ts';

const createCliffMaterial = (uniforms: TerrainUniforms, slot: number): ShaderMaterial =>
  new ShaderMaterial({
    uniforms: { ...uniforms, uTarget: { value: slot }, uRaise: { value: 0 } },
    vertexShader: CLIFF_VERTEX,
    fragmentShader: CLIFF_FRAGMENT,
    side: DoubleSide,
    toneMapped: false,
  });

function createBlockPart(geometry: BufferGeometry, material: ShaderMaterial): Mesh<BufferGeometry, ShaderMaterial> {
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = DRAW_ORDER.raisedBlocks;
  return mesh;
}

export interface TerritoryBlockParts {
  readonly slot: number;
  readonly top: BufferGeometry;
  readonly cliff: BufferGeometry;
  readonly uniforms: TerrainUniforms;
  readonly lightweight: boolean;
}

export class TerritoryBlock {
  readonly group = new Group();
  private readonly materials: readonly ShaderMaterial[];

  constructor({ slot, top, cliff, uniforms, lightweight }: TerritoryBlockParts) {
    const topMesh = createBlockPart(top, createGroundMaterial(uniforms, slot, lightweight));
    const cliffMesh = createBlockPart(cliff, createCliffMaterial(uniforms, slot));
    this.materials = [topMesh.material, cliffMesh.material];
    this.group.add(cliffMesh, topMesh);
  }

  raiseTo(height: number): void {
    this.group.visible = true;
    for (const { uniforms } of this.materials) uniforms.uRaise.value = height;
  }

  hide(): void {
    this.group.visible = false;
  }
}
