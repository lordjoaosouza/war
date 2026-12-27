import type { ArmyColor } from '#domain/army/army-color.ts';
import type { ContinentId } from '#domain/board/continents.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { CardSymbol } from '#domain/cards/card.ts';
import type { WorldMessages } from '../../messages/world-messages.ts';
import { plural, withArticle, withPreposition, type Article, type Preposition } from './grammar.ts';

const TERRITORIES: Readonly<Record<TerritoryId, readonly [name: string, article: Article]>> = {
  alaska: ['Alasca', 'o'],
  mackenzie: ['Mackenzie', 'o'],
  greenland: ['Groenlândia', 'a'],
  vancouver: ['Vancouver', null],
  ottawa: ['Ottawa', null],
  labrador: ['Labrador', 'o'],
  california: ['Califórnia', 'a'],
  newYork: ['Nova York', null],
  mexico: ['México', 'o'],
  venezuela: ['Venezuela', 'a'],
  peru: ['Peru', 'o'],
  brazil: ['Brasil', 'o'],
  argentina: ['Argentina', 'a'],
  iceland: ['Islândia', 'a'],
  england: ['Inglaterra', 'a'],
  sweden: ['Suécia', 'a'],
  germany: ['Alemanha', 'a'],
  france: ['França', 'a'],
  poland: ['Polônia', 'a'],
  moscow: ['Moscou', null],
  algeria: ['Argélia', 'a'],
  egypt: ['Egito', 'o'],
  sudan: ['Sudão', 'o'],
  congo: ['Congo', 'o'],
  southAfrica: ['África do Sul', 'a'],
  madagascar: ['Madagascar', null],
  middleEast: ['Oriente Médio', 'o'],
  aral: ['Aral', 'o'],
  omsk: ['Omsk', null],
  dudinka: ['Dudinka', null],
  siberia: ['Sibéria', 'a'],
  chita: ['Tchita', null],
  vladivostok: ['Vladivostok', null],
  mongolia: ['Mongólia', 'a'],
  china: ['China', 'a'],
  japan: ['Japão', 'o'],
  india: ['Índia', 'a'],
  vietnam: ['Vietnã', 'o'],
  sumatra: ['Sumatra', null],
  borneo: ['Bornéu', null],
  newGuinea: ['Nova Guiné', 'a'],
  australia: ['Austrália', 'a'],
};

const CONTINENTS: Readonly<Record<ContinentId, string>> = {
  northAmerica: 'América do Norte',
  southAmerica: 'América do Sul',
  europe: 'Europa',
  africa: 'África',
  asia: 'Ásia',
  oceania: 'Oceania',
};

const COLORS: Readonly<Record<ArmyColor, string>> = {
  red: 'Vermelho',
  yellow: 'Amarelo',
  green: 'Verde',
  blue: 'Azul',
  pink: 'Rosa',
  black: 'Preto',
};

const SYMBOLS: Readonly<Record<CardSymbol, string>> = {
  triangle: 'Triângulo',
  circle: 'Círculo',
  square: 'Quadrado',
};

const NAMES_IN_TWO_LINES: ReadonlySet<TerritoryId> = new Set<TerritoryId>(['middleEast']);

const splitAfterFirstWord = (name: string): string[] => {
  const [first, ...others] = name.split(' ');
  return others.length ? [first, others.join(' ')] : [first];
};

export const territory = (id: TerritoryId): string => TERRITORIES[id][0];

export function theTerritory(id: TerritoryId): string {
  const [name, article] = TERRITORIES[id];
  return withArticle(article, name);
}

export function placed(preposition: Preposition, id: TerritoryId): string {
  const [name, article] = TERRITORIES[id];
  return withPreposition(preposition, article, name);
}

export const continent = (id: ContinentId): string => CONTINENTS[id];

export const theContinent = (id: ContinentId): string => withArticle('a', CONTINENTS[id]);

export const inContinent = (id: ContinentId): string => withPreposition('em', 'a', CONTINENTS[id]);

export const colorInSentence = (color: ArmyColor): string => COLORS[color].toLowerCase();

export const armies = (count: number): string => plural(count, 'exército', 'exércitos');

export const territories = (count: number): string => plural(count, 'território', 'territórios');

export const world: WorldMessages = {
  territory,
  territoryInSentence: theTerritory,
  continent,
  continentInSentence: theContinent,
  color: (color) => COLORS[color],
  symbol: (symbol) => SYMBOLS[symbol],
  joker: 'Coringa',
  armiesUnit: 'exércitos',
  armies,
  territories,
  offMap: 'fora do mapa',
  mapLabels: {
    territory: (id) => (NAMES_IN_TWO_LINES.has(id) ? splitAfterFirstWord(territory(id)) : [territory(id)]),
    continent: (id) => splitAfterFirstWord(continent(id)),
    routeTo: (id) => `para ${theTerritory(id)}`,
  },
};
