import { SEA, type TerritoryMap } from './territory-map.ts';

const ROUNDS = 3;
const NEEDED_VOTES = 5;

function electedOwner(owners: Int16Array, cell: number, neighborOffsets: readonly number[]): number {
  const current = owners[cell];
  let votesToStay = 0;
  let votesToChange = 0;
  let challenger = SEA;
  for (const offset of neighborOffsets) {
    const neighbor = owners[cell + offset];
    if (neighbor === SEA) continue;
    if (neighbor === current) {
      votesToStay++;
      continue;
    }
    votesToChange++;
    challenger = neighbor;
  }
  return votesToChange > votesToStay && votesToChange >= NEEDED_VOTES ? challenger : current;
}

export function smoothBorders({ width, height, owners }: TerritoryMap): void {
  const neighborOffsets = [-1, 1, -width, width, -width - 1, -width + 1, width - 1, width + 1];
  for (let round = 0; round < ROUNDS; round++) {
    const previous = owners.slice();
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const cell = y * width + x;
        if (previous[cell] !== SEA) owners[cell] = electedOwner(previous, cell, neighborOffsets);
      }
    }
  }
}
