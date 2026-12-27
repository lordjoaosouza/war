import { LAND_BORDERS, SEA_ROUTES } from './connections.ts';
import { TERRITORY_IDS, type TerritoryId } from './territories.ts';

const neighborsByTerritory = new Map<TerritoryId, Set<TerritoryId>>(TERRITORY_IDS.map((id) => [id, new Set()]));

function connect(a: TerritoryId, b: TerritoryId): void {
  neighborsByTerritory.get(a)!.add(b);
  neighborsByTerritory.get(b)!.add(a);
}

for (const [a, b] of LAND_BORDERS) connect(a, b);
for (const { from, to } of SEA_ROUTES) connect(from, to);

export const neighborsOf = (territory: TerritoryId): readonly TerritoryId[] => [
  ...neighborsByTerritory.get(territory)!,
];

export const areNeighbors = (a: TerritoryId, b: TerritoryId): boolean => neighborsByTerritory.get(a)!.has(b);
