import assert from 'node:assert/strict';
import { test } from 'node:test';
import { areNeighbors, neighborsOf } from '#domain/board/adjacency.ts';
import { LAND_BORDERS, SEA_ROUTES } from '#domain/board/connections.ts';
import { CONTINENT_BONUS, CONTINENT_IDS } from '#domain/board/continents.ts';
import { TERRITORY_IDS, continentOf, territoriesOf, type TerritoryId } from '#domain/board/territories.ts';

function reachableFrom(start: TerritoryId, isAllowed: (territory: TerritoryId) => boolean): Set<TerritoryId> {
  const reached = new Set([start]);
  for (const territory of reached)
    for (const neighbor of neighborsOf(territory)) if (isAllowed(neighbor)) reached.add(neighbor);
  return reached;
}

const connections = [...LAND_BORDERS, ...SEA_ROUTES.map(({ from, to }) => [from, to] as const)];

test('has 42 distinct territories, each in one continent', () => {
  assert.equal(new Set(TERRITORY_IDS).size, 42);
  assert.equal(CONTINENT_IDS.flatMap(territoriesOf).length, 42);
  for (const continent of CONTINENT_IDS)
    for (const territory of territoriesOf(continent)) assert.equal(continentOf(territory), continent);
});

test('follows the division of War: size and bonus of each continent, and 79 connections', () => {
  const summary = Object.fromEntries(
    CONTINENT_IDS.map((continent) => [continent, [territoriesOf(continent).length, CONTINENT_BONUS[continent]]]),
  );
  assert.deepEqual(summary, {
    northAmerica: [9, 5],
    southAmerica: [4, 2],
    europe: [7, 5],
    africa: [6, 3],
    asia: [12, 7],
    oceania: [4, 2],
  });
  assert.equal(connections.length, 79);
});

test('connections are mutual, never repeated and never link a territory to itself', () => {
  assert.equal(new Set(connections.map((pair) => pair.toSorted().join('|'))).size, connections.length);
  for (const [a, b] of connections) {
    assert.notEqual(a, b);
    assert.ok(areNeighbors(a, b) && areNeighbors(b, a));
  }
});

test('every territory can be reached from any other', () => {
  assert.equal(reachableFrom('alaska', () => true).size, 42);
});

test('each continent is a single block with at least two entrances', () => {
  for (const continent of CONTINENT_IDS) {
    const territories = territoriesOf(continent);
    const isInside = (territory: TerritoryId): boolean => continentOf(territory) === continent;
    assert.equal(reachableFrom(territories[0], isInside).size, territories.length, continent);
    const entrances = territories.filter((territory) => neighborsOf(territory).some((other) => !isInside(other)));
    assert.ok(entrances.length >= 2, continent);
  }
});
