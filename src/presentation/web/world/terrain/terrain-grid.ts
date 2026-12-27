import { BufferAttribute, BufferGeometry } from 'three';
import type { TerritoryId } from '#domain/board/territories.ts';
import { WORLD_FRAME, fullBounds } from '../geometry/world-geometry.ts';
import type { WorldAssets } from '../loading/load-world-assets.ts';
import { toMapX, toMapY, toSceneX, toSceneZ } from '../scene-space.ts';

const TALLEST_PEAK = 1.9;
const INDICES_PER_CELL = 6;
const SAMPLES_PER_CELL_SIDE = 5;
const LAST_CELL_MARGIN = 0.001;

const clampToCells = (value: number, cells: number): number => Math.max(0, Math.min(cells - LAST_CELL_MARGIN, value));

export class TerrainGrid {
  private readonly assets: WorldAssets;
  private readonly columns: number;
  private readonly rows: number;
  private readonly heights: Float32Array;
  private readonly positions: BufferAttribute;
  private readonly textureCoordinates: BufferAttribute;

  constructor(assets: WorldAssets, columns: number) {
    this.assets = assets;
    this.columns = columns;
    this.rows = columns / 2;
    const vertices = (this.columns + 1) * (this.rows + 1);
    this.heights = new Float32Array(vertices);
    this.positions = new BufferAttribute(new Float32Array(vertices * 3), 3);
    this.textureCoordinates = new BufferAttribute(new Float32Array(vertices * 2), 2);
    for (let row = 0; row <= this.rows; row++)
      for (let column = 0; column <= this.columns; column++) this.placeVertex(column, row);
  }

  heightAt(sceneX: number, sceneZ: number): number {
    const x = clampToCells(((toMapX(sceneX) - WORLD_FRAME.x) / WORLD_FRAME.width) * this.columns, this.columns);
    const y = clampToCells(((toMapY(sceneZ) - WORLD_FRAME.y) / WORLD_FRAME.height) * this.rows, this.rows);
    const column = Math.floor(x);
    const row = Math.floor(y);
    const across = x - column;
    const down = y - row;
    const { heights } = this;
    const upper = row * (this.columns + 1) + column;
    const lower = upper + this.columns + 1;
    const upperHeight = heights[upper] * (1 - across) + heights[upper + 1] * across;
    const lowerHeight = heights[lower] * (1 - across) + heights[lower + 1] * across;
    return upperHeight * (1 - down) + lowerHeight * down;
  }

  wholeGeometry(): BufferGeometry {
    const indices = new Uint32Array(this.columns * this.rows * INDICES_PER_CELL);
    for (let row = 0; row < this.rows; row++)
      for (let column = 0; column < this.columns; column++)
        indices.set(this.cellTriangles(column, row), (row * this.columns + column) * INDICES_PER_CELL);
    const geometry = this.sharedVertices();
    geometry.setIndex(new BufferAttribute(indices, 1));
    return geometry;
  }

  territoryGeometry(id: TerritoryId, territoryIndex: number): BufferGeometry {
    const { left, top, right, bottom } = fullBounds([id]);
    const indices: number[] = [];
    for (let row = this.rowAt(top) - 1; row <= this.rowAt(bottom) + 1; row++)
      for (let column = this.columnAt(left) - 1; column <= this.columnAt(right) + 1; column++)
        if (this.cellTouches(column, row, territoryIndex)) indices.push(...this.cellTriangles(column, row));
    const geometry = this.sharedVertices();
    geometry.setIndex(indices);
    return geometry;
  }

  private placeVertex(column: number, row: number): void {
    const vertex = row * (this.columns + 1) + column;
    const mapX = WORLD_FRAME.x + (column / this.columns) * WORLD_FRAME.width;
    const mapY = WORLD_FRAME.y + (row / this.rows) * WORLD_FRAME.height;
    this.heights[vertex] = this.assets.heightAt(mapX, mapY) * TALLEST_PEAK;
    this.positions.setXYZ(vertex, toSceneX(mapX), this.heights[vertex], toSceneZ(mapY));
    this.textureCoordinates.setXY(vertex, column / this.columns, 1 - row / this.rows);
  }

  private sharedVertices(): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', this.positions);
    geometry.setAttribute('uv', this.textureCoordinates);
    return geometry;
  }

  private cellTriangles(column: number, row: number): readonly number[] {
    const upperLeft = row * (this.columns + 1) + column;
    const upperRight = upperLeft + 1;
    const lowerLeft = upperLeft + this.columns + 1;
    const lowerRight = lowerLeft + 1;
    const risesToTheRight = (column + row) % 2 !== 0;
    return risesToTheRight
      ? [upperLeft, lowerLeft, upperRight, upperRight, lowerLeft, lowerRight]
      : [upperLeft, lowerLeft, lowerRight, upperLeft, lowerRight, upperRight];
  }

  private cellTouches(column: number, row: number, territoryIndex: number): boolean {
    const mapUnitsPerCell = WORLD_FRAME.width / this.columns;
    for (let sample = 0; sample < SAMPLES_PER_CELL_SIDE ** 2; sample++) {
      const across = (sample % SAMPLES_PER_CELL_SIDE) / (SAMPLES_PER_CELL_SIDE - 1);
      const down = Math.floor(sample / SAMPLES_PER_CELL_SIDE) / (SAMPLES_PER_CELL_SIDE - 1);
      const mapX = WORLD_FRAME.x + (column + across) * mapUnitsPerCell;
      const mapY = WORLD_FRAME.y + (row + down) * mapUnitsPerCell;
      if (this.assets.territoryIndexAt(mapX, mapY) === territoryIndex) return true;
    }
    return false;
  }

  private columnAt(mapX: number): number {
    return Math.floor(((mapX - WORLD_FRAME.x) / WORLD_FRAME.width) * this.columns);
  }

  private rowAt(mapY: number): number {
    return Math.floor(((mapY - WORLD_FRAME.y) / WORLD_FRAME.height) * this.rows);
  }
}
