import type { TerritoryId } from '#domain/board/territories.ts';
import { fullBounds, OUTLINES, type Ring } from '../../world/geometry/world-geometry.ts';

const MARGIN_OF_SIDE = 0.1;

export interface TerritoryOutline {
  readonly path: string;
  readonly viewBox: string;
  readonly side: number;
}

const outlines = new Map<TerritoryId, TerritoryOutline>();

const ringPath = (ring: Ring): string => `M${ring.map((point) => point.join(' ')).join('L')}Z`;

function drawOutline(territory: TerritoryId): TerritoryOutline {
  const { left, top, right, bottom } = fullBounds([territory]);
  const width = right - left;
  const height = bottom - top;
  const side = Math.max(width, height);
  const margin = side * MARGIN_OF_SIDE;
  return {
    path: OUTLINES[territory].flat().map(ringPath).join(''),
    viewBox: `${left - margin} ${top - margin} ${width + margin * 2} ${height + margin * 2}`,
    side,
  };
}

export function outlineOf(territory: TerritoryId): TerritoryOutline {
  const known = outlines.get(territory);
  if (known) return known;
  const outline = drawOutline(territory);
  outlines.set(territory, outline);
  return outline;
}
