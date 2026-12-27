import { connectedRegions, type Region } from '../../imaging/connected-regions.ts';
import { SEA, type TerritoryMap } from './territory-map.ts';

const MERGE_ROUNDS = 3;
const LARGEST_FRAGMENT_AREA = 110;
const SMALLEST_ISLET_AREA = 0.9;

function contactsByOwner({ owners, width }: TerritoryMap, { value, cells }: Region): Map<number, number> {
  const contacts = new Map<number, number>();
  for (const cell of cells) {
    for (const neighbor of [cell - 1, cell + 1, cell - width, cell + width]) {
      const owner = owners[neighbor];
      if (owner >= 0 && owner !== value) contacts.set(owner, (contacts.get(owner) ?? 0) + 1);
    }
  }
  return contacts;
}

export function mergeFragments(map: TerritoryMap): void {
  const largestFragment = LARGEST_FRAGMENT_AREA * map.cellsPerUnit * map.cellsPerUnit;
  for (let round = 0; round < MERGE_ROUNDS; round++) {
    for (const region of connectedRegions(map, map.owners)) {
      if (region.value === SEA || region.cells.length > largestFragment) continue;
      const contacts = contactsByOwner(map, region);
      if (contacts.size === 0) continue;
      const [[closestNeighbor]] = [...contacts].sort(([, a], [, b]) => b - a);
      for (const cell of region.cells) map.owners[cell] = closestNeighbor;
    }
  }
}

export function sinkIslets(map: TerritoryMap): void {
  const smallestIslet = SMALLEST_ISLET_AREA * map.cellsPerUnit * map.cellsPerUnit;
  for (const { value, cells } of connectedRegions(map, map.owners)) {
    if (value === SEA || cells.length >= smallestIslet) continue;
    for (const cell of cells) map.owners[cell] = SEA;
  }
}
