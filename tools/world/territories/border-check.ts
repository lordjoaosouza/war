import { LAND_BORDERS } from '#domain/board/connections.ts';
import { TERRITORY_IDS, type TerritoryId } from '#domain/board/territories.ts';
import type { TerritoryMap } from './territory-map.ts';

const SHORTEST_BORDER = 5;

const pairOf = (first: TerritoryId, second: TerritoryId): string => [first, second].sort().join(' and ');

function borderLengths({ width, height, cellsPerUnit, owners }: TerritoryMap): Map<string, number> {
  const contacts = new Map<string, number>();
  for (let cell = 0; cell < width * (height - 1); cell++) {
    const owner = owners[cell];
    for (const neighbor of [owners[cell + 1], owners[cell + width]]) {
      if (owner < 0 || neighbor < 0 || neighbor === owner) continue;
      const pair = pairOf(TERRITORY_IDS[owner], TERRITORY_IDS[neighbor]);
      contacts.set(pair, (contacts.get(pair) ?? 0) + 1);
    }
  }
  return new Map([...contacts].map(([pair, count]) => [pair, count / cellsPerUnit]));
}

function findMismatches(map: TerritoryMap): string[] {
  const lengths = borderLengths(map);
  const lengthOf = (pair: string): number => lengths.get(pair) ?? 0;
  const expected = new Set(LAND_BORDERS.map(([first, second]) => pairOf(first, second)));
  const tooShort = [...expected].filter((pair) => lengthOf(pair) < SHORTEST_BORDER);
  const unexpected = [...lengths.keys()].filter((pair) => !expected.has(pair));
  return [
    ...tooShort.map((pair) => `${pair} should share a longer border (${lengthOf(pair).toFixed(1)})`),
    ...unexpected.map((pair) => `${pair} should not touch (${lengthOf(pair).toFixed(1)})`),
  ];
}

export function assertBordersMatchBoard(map: TerritoryMap): void {
  const mismatches = findMismatches(map);
  if (mismatches.length > 0) throw new Error(`The drawing does not match the board:\n  ${mismatches.join('\n  ')}`);
}
