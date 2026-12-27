import { TERRITORY_IDS, type TerritoryId } from '#domain/board/territories.ts';
import { createGrid, type Grid } from '../../imaging/grid.ts';
import { SEA, type TerritoryMap } from '../territories/territory-map.ts';

export interface Silhouette {
  readonly territory: TerritoryId;
  readonly mask: Grid;
  readonly left: number;
  readonly top: number;
}

interface CellBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export const SILHOUETTE_MARGIN = 8;

function boundsByOwner({ width, height, owners }: TerritoryMap): CellBounds[] {
  const allBounds = TERRITORY_IDS.map((): CellBounds => ({ left: width, top: height, right: 0, bottom: 0 }));
  owners.forEach((owner, cell) => {
    if (owner === SEA) return;
    const x = cell % width;
    const y = Math.floor(cell / width);
    const bounds = allBounds[owner];
    bounds.left = Math.min(bounds.left, x);
    bounds.top = Math.min(bounds.top, y);
    bounds.right = Math.max(bounds.right, x);
    bounds.bottom = Math.max(bounds.bottom, y);
  });
  return allBounds;
}

function maskOf({ width, owners }: TerritoryMap, owner: number, { left, top, right, bottom }: CellBounds): Grid {
  const mask = createGrid({
    width: right - left + 1 + SILHOUETTE_MARGIN * 2,
    height: bottom - top + 1 + SILHOUETTE_MARGIN * 2,
  });
  for (let y = top; y <= bottom; y++) {
    const maskRow = (y - top + SILHOUETTE_MARGIN) * mask.width;
    for (let x = left; x <= right; x++) {
      if (owners[y * width + x] === owner) mask.values[maskRow + x - left + SILHOUETTE_MARGIN] = 1;
    }
  }
  return mask;
}

export function cutSilhouettes(map: TerritoryMap): Silhouette[] {
  const allBounds = boundsByOwner(map);
  return TERRITORY_IDS.map((territory, owner) => {
    const bounds = allBounds[owner];
    if (bounds.right <= bounds.left) throw new Error(`${territory} was left without land`);
    return { territory, mask: maskOf(map, owner, bounds), left: bounds.left, top: bounds.top };
  });
}
