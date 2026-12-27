import { BufferAttribute, BufferGeometry } from 'three';
import type { MapPoint, Ring } from '../geometry/world-geometry.ts';
import { toSceneX, toSceneZ, type HeightAt } from '../scene-space.ts';

const FOOT = 0;
const TOP = 1;
const VERTICES_PER_WALL = 4;
const WALL_TRIANGLES = [0, 1, 2, 2, 1, 3];

class CliffBuilder {
  private readonly heightAt: HeightAt;
  private readonly positions: number[] = [];
  private readonly tops: number[] = [];
  private readonly facings: number[] = [];
  private readonly outlineDistances: number[] = [];
  private readonly indices: number[] = [];

  constructor(heightAt: HeightAt) {
    this.heightAt = heightAt;
  }

  addRing(ring: Ring): void {
    let walked = 0;
    ring.forEach((corner, index) => {
      walked = this.addWall(corner, ring[(index + 1) % ring.length], walked);
    });
  }

  build(): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(this.positions), 3));
    geometry.setAttribute('isTop', new BufferAttribute(new Float32Array(this.tops), 1));
    geometry.setAttribute('facing', new BufferAttribute(new Float32Array(this.facings), 2));
    geometry.setAttribute('outlineDistance', new BufferAttribute(new Float32Array(this.outlineDistances), 1));
    geometry.setIndex(this.indices);
    return geometry;
  }

  private addWall([fromX, fromY]: MapPoint, [toX, toY]: MapPoint, walked: number): number {
    const startX = toSceneX(fromX);
    const startZ = toSceneZ(fromY);
    const endX = toSceneX(toX);
    const endZ = toSceneZ(toY);
    const length = Math.hypot(endX - startX, endZ - startZ) || 1;
    const facingX = (endZ - startZ) / length;
    const facingZ = -(endX - startX) / length;
    const firstVertex = this.tops.length;
    this.addEdge(startX, startZ, walked);
    this.addEdge(endX, endZ, walked + length);
    for (let vertex = 0; vertex < VERTICES_PER_WALL; vertex++) this.facings.push(facingX, facingZ);
    this.indices.push(...WALL_TRIANGLES.map((vertex) => firstVertex + vertex));
    return walked + length;
  }

  private addEdge(x: number, z: number, outlineDistance: number): void {
    for (const level of [FOOT, TOP]) {
      this.positions.push(x, this.heightAt(x, z), z);
      this.tops.push(level);
      this.outlineDistances.push(outlineDistance);
    }
  }
}

export function createCliffGeometry(rings: readonly Ring[], heightAt: HeightAt): BufferGeometry {
  const builder = new CliffBuilder(heightAt);
  for (const ring of rings) builder.addRing(ring);
  return builder.build();
}
