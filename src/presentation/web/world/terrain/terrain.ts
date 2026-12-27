import { Group, MathUtils, Mesh, PlaneGeometry, type BufferGeometry } from 'three';
import { TERRITORY_IDS, type TerritoryId } from '#domain/board/territories.ts';
import { OUTLINES, WORLD_FRAME } from '../geometry/world-geometry.ts';
import type { WorldAssets } from '../loading/load-world-assets.ts';
import { DRAW_ORDER } from '../rendering/draw-order.ts';
import { toMapX, toMapY } from '../scene-space.ts';
import { createCliffGeometry } from './cliff-geometry.ts';
import { WHOLE_GROUND, createGroundMaterial, createTerrainUniforms, type TerrainUniforms } from './ground-material.ts';
import { LandPatch } from './land-patch.ts';
import { TerrainGrid } from './terrain-grid.ts';
import { TerritoryBlock } from './territory-block.ts';
import { TerritoryStateTexture } from './territory-state-texture.ts';

const FULL_COLUMNS = 600;
const LIGHTWEIGHT_COLUMNS = 320;

const FAR_OCEAN_WIDTH = 900;
const FAR_OCEAN_DEPTH = 700;

const CLOSE_VIEW = { distance: 40, corePaint: 0.4 };
const FAR_VIEW = { distance: 120, corePaint: 0.5 };

function createFarOceanGeometry(): BufferGeometry {
  const geometry = new PlaneGeometry(FAR_OCEAN_WIDTH, FAR_OCEAN_DEPTH, 1, 1).rotateX(-Math.PI / 2);
  const position = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let vertex = 0; vertex < position.count; vertex++) {
    const u = (toMapX(position.getX(vertex)) - WORLD_FRAME.x) / WORLD_FRAME.width;
    const v = 1 - (toMapY(position.getZ(vertex)) - WORLD_FRAME.y) / WORLD_FRAME.height;
    uv.setXY(vertex, u, v);
  }
  return geometry;
}

export class Terrain {
  readonly group = new Group();
  private readonly assets: WorldAssets;
  private readonly lightweight: boolean;
  private readonly grid: TerrainGrid;
  private readonly state = new TerritoryStateTexture();
  private readonly uniforms: TerrainUniforms;

  constructor(assets: WorldAssets, lightweight: boolean) {
    this.assets = assets;
    this.lightweight = lightweight;
    this.grid = new TerrainGrid(assets, lightweight ? LIGHTWEIGHT_COLUMNS : FULL_COLUMNS);
    this.uniforms = createTerrainUniforms(assets, this.state, lightweight);
    this.group.add(this.createGround(), this.createFarOcean());
  }

  heightAt(sceneX: number, sceneZ: number): number {
    return this.grid.heightAt(sceneX, sceneZ);
  }

  territoryAt(sceneX: number, sceneZ: number): TerritoryId | null {
    return TERRITORY_IDS[this.assets.territoryIndexAt(toMapX(sceneX), toMapY(sceneZ))] ?? null;
  }

  createPatch(id: TerritoryId): LandPatch {
    const index = TERRITORY_IDS.indexOf(id);
    return new LandPatch(index + 1, this.state, () => this.carveBlock(id, index));
  }

  update(seconds: number, mapUnitsPerPixel: number, viewDistance: number): void {
    const farness = MathUtils.smoothstep(viewDistance, CLOSE_VIEW.distance, FAR_VIEW.distance);
    this.uniforms.uTime.value = seconds;
    this.uniforms.uMapUnitsPerPixel.value = mapUnitsPerPixel;
    this.uniforms.uCorePaint.value = MathUtils.lerp(CLOSE_VIEW.corePaint, FAR_VIEW.corePaint, farness);
  }

  private createGround(): Mesh {
    const material = createGroundMaterial(this.uniforms, WHOLE_GROUND, this.lightweight);
    const ground = new Mesh(this.grid.wholeGeometry(), material);
    ground.frustumCulled = false;
    return ground;
  }

  private createFarOcean(): Mesh {
    const material = createGroundMaterial(this.uniforms, WHOLE_GROUND, this.lightweight);
    material.depthWrite = false;
    const ocean = new Mesh(createFarOceanGeometry(), material);
    ocean.renderOrder = DRAW_ORDER.farOcean;
    return ocean;
  }

  private carveBlock(id: TerritoryId, index: number): TerritoryBlock {
    const block = new TerritoryBlock({
      slot: index + 1,
      top: this.grid.territoryGeometry(id, index),
      cliff: createCliffGeometry(OUTLINES[id].flat(), (x, z) => this.grid.heightAt(x, z)),
      uniforms: this.uniforms,
      lightweight: this.lightweight,
    });
    this.group.add(block.group);
    return block;
  }
}
