import type { ContinentId } from '#domain/board/continents.ts';
import type { TerritoryId } from '#domain/board/territories.ts';

export interface MapLabels {
  territory(id: TerritoryId): readonly string[];
  continent(id: ContinentId): readonly string[];
  routeTo(id: TerritoryId): string;
}
