import { clamp } from '../../imaging/interpolation.ts';
import type { LandMask } from '../land-mask.ts';
import { cellSizeOf } from '../projection/board-scale.ts';
import { LevelQueue, NO_CELL } from './level-queue.ts';

const SEA = 0;
const WAITING = 1;
const QUEUED = 2;
const RESOLVED = 3;

const LEVELS = 65536;
const HIGHEST_GROUND = 1.6;
const LEVELS_PER_HEIGHT = LEVELS / HIGHEST_GROUND;
const STRAIGHT_NEIGHBORS = 4;
const DIAGONAL = 1.41421;

export const DRAINS_TO_SEA = -1;

const levelOf = (height: number): number => clamp(Math.floor(height * LEVELS_PER_HEIGHT), 0, LEVELS - 1);

function chance(cell: number, neighbor: number, round: number): number {
  const bits = Math.imul(cell ^ Math.imul(neighbor, 40503), 2654435761 + round * 97);
  return ((bits ^ (bits >>> 15)) >>> 8) / 16777216;
}

export class DrainageNetwork {
  readonly cellsFromCoastInward: Int32Array;
  readonly receivers: Int32Array;
  readonly water: Float32Array;
  readonly cellSize: number;
  private readonly land: LandMask;
  private readonly neighborOffsets: readonly number[];
  private readonly coastCells: Int32Array;
  private readonly states: Uint8Array;
  private readonly queue: LevelQueue;

  constructor(land: LandMask) {
    const { width, cells } = land;
    this.land = land;
    this.cellSize = cellSizeOf(land);
    this.neighborOffsets = [-1, 1, -width, width, -width - 1, -width + 1, width - 1, width + 1];
    this.coastCells = this.findCoast();
    this.cellsFromCoastInward = new Int32Array(cells.reduce((count, isLand) => count + isLand, 0));
    this.receivers = new Int32Array(cells.length);
    this.water = new Float32Array(cells.length);
    this.states = new Uint8Array(cells.length);
    this.queue = new LevelQueue(LEVELS, cells.length);
  }

  route(heights: Float32Array, round: number): void {
    this.states.set(this.land.cells);
    for (const cell of this.coastCells) this.enqueue(cell, heights[cell]);
    let resolved = 0;
    for (let cell = this.queue.takeLowest(); cell !== NO_CELL; cell = this.queue.takeLowest()) {
      this.states[cell] = RESOLVED;
      this.cellsFromCoastInward[resolved] = cell;
      this.receivers[cell] = this.steepestDescent(heights, cell, round);
      this.enqueueWaitingNeighbors(heights, cell);
      resolved++;
    }
    this.collectRain();
  }

  distanceToReceiver(cell: number): number {
    const receiver = this.receivers[cell];
    const offset = Math.abs(cell - receiver);
    const isStraight = receiver === DRAINS_TO_SEA || offset === 1 || offset === this.land.width;
    return isStraight ? this.cellSize : this.cellSize * DIAGONAL;
  }

  private findCoast(): Int32Array {
    const { cells } = this.land;
    const straightOffsets = this.neighborOffsets.slice(0, STRAIGHT_NEIGHBORS);
    const coast: number[] = [];
    cells.forEach((isLand, cell) => {
      if (isLand && straightOffsets.some((offset) => !cells[cell + offset])) coast.push(cell);
    });
    return Int32Array.from(coast);
  }

  private enqueue(cell: number, height: number): void {
    this.queue.addAtOrAboveCurrent(cell, levelOf(height));
    this.states[cell] = QUEUED;
  }

  private enqueueWaitingNeighbors(heights: Float32Array, cell: number): void {
    for (const offset of this.neighborOffsets) {
      const neighbor = cell + offset;
      if (this.states[neighbor] === WAITING) this.enqueue(neighbor, heights[neighbor]);
    }
  }

  private steepestDescent(heights: Float32Array, cell: number, round: number): number {
    let steepest = -Infinity;
    let receiver = DRAINS_TO_SEA;
    for (let i = 0; i < this.neighborOffsets.length; i++) {
      const neighbor = cell + this.neighborOffsets[i];
      const state = this.states[neighbor];
      if (state !== SEA && state !== RESOLVED) continue;
      const slope = (heights[cell] - heights[neighbor]) / (i < STRAIGHT_NEIGHBORS ? 1 : DIAGONAL);
      const drop = slope * (0.75 + 0.5 * chance(cell, neighbor, round));
      if (drop > steepest) {
        steepest = drop;
        receiver = state === SEA ? DRAINS_TO_SEA : neighbor;
      }
    }
    return receiver;
  }

  private collectRain(): void {
    this.water.fill(this.cellSize * this.cellSize);
    for (let i = this.cellsFromCoastInward.length - 1; i >= 0; i--) {
      const cell = this.cellsFromCoastInward[i];
      const receiver = this.receivers[cell];
      if (receiver !== DRAINS_TO_SEA) this.water[receiver] += this.water[cell];
    }
  }
}
