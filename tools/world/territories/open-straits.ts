import { SEA_ROUTES } from '#domain/board/connections.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import { ownerIndex, SEA, type TerritoryMap } from './territory-map.ts';

type TerritoryPair = readonly [TerritoryId, TerritoryId];

const STRAIT_WIDTH = 1.9;

const CLOSE_BUT_UNCONNECTED: readonly TerritoryPair[] = [
  ['mackenzie', 'labrador'],
  ['sweden', 'germany'],
  ['sudan', 'middleEast'],
  ['vietnam', 'sumatra'],
  ['sumatra', 'borneo'],
];

const SEPARATED_PAIRS: readonly TerritoryPair[] = [
  ...SEA_ROUTES.map(({ from, to }): TerritoryPair => [from, to]),
  ...CLOSE_BUT_UNCONNECTED,
];

function discOffsets(radius: number, stride: number): number[] {
  const reach = Math.ceil(radius);
  const offsets: number[] = [];
  for (let y = -reach; y <= reach; y++) {
    for (let x = -reach; x <= reach; x++) {
      if (x * x + y * y <= radius * radius) offsets.push(y * stride + x);
    }
  }
  return offsets;
}

function isNearOwner(owners: Int16Array, cell: number, owner: number, offsets: readonly number[]): boolean {
  for (const offset of offsets) {
    if (owners[cell + offset] === owner) return true;
  }
  return false;
}

function separate({ width, height, owners }: TerritoryMap, first: number, second: number, radius: number): void {
  const offsets = discOffsets(radius, width);
  const margin = Math.ceil(radius);
  const flooded: number[] = [];
  for (let y = margin; y < height - margin; y++) {
    for (let x = margin; x < width - margin; x++) {
      const cell = y * width + x;
      const owner = owners[cell];
      if (owner !== first && owner !== second) continue;
      if (isNearOwner(owners, cell, owner === first ? second : first, offsets)) flooded.push(cell);
    }
  }
  for (const cell of flooded) owners[cell] = SEA;
}

export function openStraits(map: TerritoryMap): void {
  const radius = STRAIT_WIDTH * map.cellsPerUnit;
  for (const [first, second] of SEPARATED_PAIRS) separate(map, ownerIndex(first), ownerIndex(second), radius);
}
