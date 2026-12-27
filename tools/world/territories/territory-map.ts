import { TERRITORY_IDS, type TerritoryId } from '#domain/board/territories.ts';
import type { GridSize } from '../../imaging/grid.ts';
import type { LandMask } from '../land-mask.ts';

export const SEA = -1;

export interface TerritoryMap extends GridSize {
  readonly cellsPerUnit: number;
  readonly owners: Int16Array;
}

export const ownerIndex = (territory: TerritoryId): number => TERRITORY_IDS.indexOf(territory);

export const landOf = ({ width, height, owners }: TerritoryMap): LandMask => ({
  width,
  height,
  cells: new Uint8Array(owners.map((owner) => (owner === SEA ? 0 : 1))),
});
