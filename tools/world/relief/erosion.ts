import { createGrid, type Grid } from '../../imaging/grid.ts';
import { fractalNoise } from '../../imaging/noise/fractal-noise.ts';
import { resize } from '../../imaging/resize.ts';
import type { Report } from '../../output/report.ts';
import { shrinkLand, type LandMask } from '../land-mask.ts';
import { DRAINS_TO_SEA, DrainageNetwork } from './drainage-network.ts';
import type { Uplift } from './uplift.ts';

interface Forces {
  readonly rise: Float32Array;
  readonly erodibility: Float32Array;
}

const DRAINAGE_EXPONENT = 0.45;
const STEEPEST_SLOPE = 0.2;
const SMALLEST_DROP = 1e-6;
const SETTLING = 0.22;
const FAST_STEP = 1.2;
const SLOW_STEP = 0.5;
const FAST_SHARE_OF_ROUNDS = 0.7;

function roundsAt(width: number): number {
  if (width <= 512) return 90;
  if (width <= 1024) return 45;
  return width <= 2048 ? 20 : 11;
}

const roughnessSizeAt = (width: number, upliftWidth: number): number =>
  0.035 * Math.min(1, (upliftWidth / width) * 0.7);

const roughnessAt = ({ width, height }: LandMask, x: number, y: number): number =>
  1 + fractalNoise((x / width) * 420, (y / height) * 210, 31 + width, 3);

function sowRoughness(land: LandMask, heights: Float32Array, rise: Float32Array, size: number): void {
  for (let y = 0; y < land.height; y++) {
    for (let x = 0; x < land.width; x++) {
      const cell = y * land.width + x;
      if (land.cells[cell]) heights[cell] += rise[cell] * size * roughnessAt(land, x, y);
      else heights[cell] = 0;
    }
  }
}

function riseAndCarve(network: DrainageNetwork, heights: Float32Array, forces: Forces, timeStep: number): void {
  for (const cell of network.cellsFromCoastInward) {
    const receiver = network.receivers[cell];
    const distance = network.distanceToReceiver(cell);
    const base = receiver === DRAINS_TO_SEA ? 0 : heights[receiver];
    const carving =
      (forces.erodibility[cell] * timeStep * Math.pow(network.water[cell], DRAINAGE_EXPONENT)) / distance;
    const height = (heights[cell] + timeStep * forces.rise[cell] + carving * base) / (1 + carving);
    heights[cell] = Math.max(base + SMALLEST_DROP, Math.min(base + STEEPEST_SLOPE * distance, height));
  }
}

function settleSlopes({ width, cells }: LandMask, heights: Float32Array): void {
  const adjustments = new Float32Array(heights.length);
  for (let cell = 0; cell < heights.length; cell++) {
    if (!cells[cell]) continue;
    const left = cell - 1;
    const right = cell + 1;
    const up = cell - width;
    const down = cell + width;
    const landNeighbors = cells[left] + cells[right] + cells[up] + cells[down];
    const sum = heights[left] + heights[right] + heights[up] + heights[down];
    adjustments[cell] = landNeighbors > 0 ? sum / landNeighbors - heights[cell] : 0;
  }
  for (let cell = 0; cell < heights.length; cell++) heights[cell] += adjustments[cell] * SETTLING;
}

function erodeAtScale(land: LandMask, heights: Float32Array, forces: Forces): void {
  const network = new DrainageNetwork(land);
  const rounds = roundsAt(land.width);
  for (let round = 0; round < rounds; round++) {
    network.route(heights, round);
    riseAndCarve(network, heights, forces, round < rounds * FAST_SHARE_OF_ROUNDS ? FAST_STEP : SLOW_STEP);
    settleSlopes(land, heights);
  }
}

export function erode(land: LandMask, { rise, erodibility }: Uplift, report: Report): Grid {
  let ground = createGrid({ width: rise.width / 2, height: rise.height / 2 });
  for (let width = rise.width / 2; width <= land.width; width *= 2) {
    const scaledLand = shrinkLand(land, width, 'land');
    const forces = { rise: resize(rise, scaledLand).values, erodibility: resize(erodibility, scaledLand).values };
    ground = resize(ground, scaledLand);
    sowRoughness(scaledLand, ground.values, forces.rise, roughnessSizeAt(width, rise.width));
    erodeAtScale(scaledLand, ground.values, forces);
    report(`rivers at ${scaledLand.width} x ${scaledLand.height}`);
  }
  return ground;
}
