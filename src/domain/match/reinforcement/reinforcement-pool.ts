import type { ContinentId } from '../../board/continents.ts';
import type { Placement, ReinforcementPool } from '../match.ts';

export const emptyPool = (): ReinforcementPool => ({ free: 0, byContinent: {} });

export const totalArmies = ({ free, byContinent }: ReinforcementPool): number =>
  Object.values(byContinent).reduce((sum, armies) => sum + armies, free);

export const armiesReservedFor = (pool: ReinforcementPool, continent: ContinentId): number =>
  pool.byContinent[continent] ?? 0;

function setReserved(pool: ReinforcementPool, continent: ContinentId, armies: number): void {
  if (armies > 0) pool.byContinent[continent] = armies;
  else delete pool.byContinent[continent];
}

export function drawFromPool(pool: ReinforcementPool, continent: ContinentId, armies: number): Placement {
  const reserved = armiesReservedFor(pool, continent);
  const fromContinent = Math.min(armies, reserved);
  const fromFree = armies - fromContinent;
  setReserved(pool, continent, reserved - fromContinent);
  pool.free -= fromFree;
  return { fromFree, fromContinent };
}

export function returnToPool(pool: ReinforcementPool, continent: ContinentId, placement: Placement): void {
  setReserved(pool, continent, armiesReservedFor(pool, continent) + placement.fromContinent);
  pool.free += placement.fromFree;
}
