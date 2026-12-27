import type { ArmyColor } from '#domain/army/army-color.ts';
import type { ContinentId } from '#domain/board/continents.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { CardSymbol } from '#domain/cards/card.ts';

export interface MapLabelMessages {
  territory(id: TerritoryId): readonly string[];
  continent(id: ContinentId): readonly string[];
  routeTo(id: TerritoryId): string;
}

export interface WorldMessages {
  territory(id: TerritoryId): string;
  territoryInSentence(id: TerritoryId): string;
  continent(id: ContinentId): string;
  continentInSentence(id: ContinentId): string;
  color(color: ArmyColor): string;
  symbol(symbol: CardSymbol): string;
  readonly joker: string;
  readonly armiesUnit: string;
  armies(count: number): string;
  territories(count: number): string;
  readonly offMap: string;
  readonly mapLabels: MapLabelMessages;
}
