import type { TerritoryId } from '#domain/board/territories.ts';
import relief from '../../world/assets/shading-small.jpg';
import { WORLD_FRAME } from '../../world/geometry/world-geometry.ts';
import { outlineOf } from './territory-outline.ts';

const THICKNESS_OF_SIDE = 0.045;

export interface TerritoryReliefProps {
  readonly territory: TerritoryId;
}

export function TerritoryRelief({ territory }: TerritoryReliefProps) {
  const { path, viewBox, side } = outlineOf(territory);
  const clipId = `land-${territory}`;
  return (
    <svg class="cutout" viewBox={viewBox} aria-hidden="true">
      <clipPath id={clipId}>
        <path d={path} clip-rule="evenodd" />
      </clipPath>
      <path d={path} fill="var(--night)" fill-rule="evenodd" transform={`translate(0 ${side * THICKNESS_OF_SIDE})`} />
      <g clip-path={`url(#${clipId})`}>
        <rect {...WORLD_FRAME} fill="var(--paint)" />
        <image {...WORLD_FRAME} href={relief} style={{ mixBlendMode: 'hard-light' }} />
      </g>
    </svg>
  );
}
