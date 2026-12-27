import type { ArmyColor } from '#domain/army/army-color.ts';
import type { ContinentId } from '#domain/board/continents.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { CardSymbol } from '#domain/cards/card.ts';
import type { WorldMessages } from '../../messages/world-messages.ts';
import { plural } from './grammar.ts';

const TERRITORIES: Readonly<Record<TerritoryId, string>> = {
  alaska: 'Alaska',
  mackenzie: 'Mackenzie',
  greenland: 'Greenland',
  vancouver: 'Vancouver',
  ottawa: 'Ottawa',
  labrador: 'Labrador',
  california: 'California',
  newYork: 'New York',
  mexico: 'Mexico',
  venezuela: 'Venezuela',
  peru: 'Peru',
  brazil: 'Brazil',
  argentina: 'Argentina',
  iceland: 'Iceland',
  england: 'England',
  sweden: 'Sweden',
  germany: 'Germany',
  france: 'France',
  poland: 'Poland',
  moscow: 'Moscow',
  algeria: 'Algeria',
  egypt: 'Egypt',
  sudan: 'Sudan',
  congo: 'Congo',
  southAfrica: 'South Africa',
  madagascar: 'Madagascar',
  middleEast: 'Middle East',
  aral: 'Aral',
  omsk: 'Omsk',
  dudinka: 'Dudinka',
  siberia: 'Siberia',
  chita: 'Chita',
  vladivostok: 'Vladivostok',
  mongolia: 'Mongolia',
  china: 'China',
  japan: 'Japan',
  india: 'India',
  vietnam: 'Vietnam',
  sumatra: 'Sumatra',
  borneo: 'Borneo',
  newGuinea: 'New Guinea',
  australia: 'Australia',
};

const CONTINENTS: Readonly<Record<ContinentId, string>> = {
  northAmerica: 'North America',
  southAmerica: 'South America',
  europe: 'Europe',
  africa: 'Africa',
  asia: 'Asia',
  oceania: 'Oceania',
};

const COLORS: Readonly<Record<ArmyColor, string>> = {
  red: 'Red',
  yellow: 'Yellow',
  green: 'Green',
  blue: 'Blue',
  pink: 'Pink',
  black: 'Black',
};

const SYMBOLS: Readonly<Record<CardSymbol, string>> = {
  triangle: 'Triangle',
  circle: 'Circle',
  square: 'Square',
};

const NAMES_WITH_ARTICLE: ReadonlySet<TerritoryId> = new Set<TerritoryId>(['middleEast']);
const NAMES_IN_TWO_LINES: ReadonlySet<TerritoryId> = new Set<TerritoryId>(['middleEast']);

const territory = (id: TerritoryId): string => TERRITORIES[id];

export const theTerritory = (id: TerritoryId): string =>
  NAMES_WITH_ARTICLE.has(id) ? `the ${TERRITORIES[id]}` : TERRITORIES[id];

export const continent = (id: ContinentId): string => CONTINENTS[id];

export const colorInSentence = (color: ArmyColor): string => COLORS[color].toLowerCase();

export const armies = (count: number): string => plural(count, 'army', 'armies');

export const territories = (count: number): string => plural(count, 'territory', 'territories');

export const world: WorldMessages = {
  territory,
  territoryInSentence: theTerritory,
  continent,
  continentInSentence: continent,
  color: (color) => COLORS[color],
  symbol: (symbol) => SYMBOLS[symbol],
  joker: 'Joker',
  armiesUnit: 'armies',
  armies,
  territories,
  offMap: 'off the map',
  mapLabels: {
    territory: (id) => (NAMES_IN_TWO_LINES.has(id) ? territory(id).split(' ') : [territory(id)]),
    continent: (id) => continent(id).split(' '),
    routeTo: (id) => `to ${theTerritory(id)}`,
  },
};
