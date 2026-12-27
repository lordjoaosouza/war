import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { territoriesOf } from '#domain/board/territories.ts';
import {
  andre,
  andresSecondTurn,
  assertRefused,
  beto,
  eventOf,
  give,
  orderFrom,
  typesOf,
} from '../support/match-scenario.ts';
import { loadedDice, seededRandom } from '../support/seeded-random.ts';

const algeriaToEgypt = { type: 'attack', from: 'algeria', to: 'egypt' } as const;

describe('battle', () => {
  test('compares the dice from the highest down, and the defense wins ties', () => {
    const match = andresSecondTurn({ algeria: [andre, 5], egypt: [beto, 3] });
    const events = orderFrom(match, andre, { ...algeriaToEgypt, dice: 3 }, loadedDice(2, 6, 4, 4, 1, 5));
    const { attack, defense, attackLosses, defenseLosses } = eventOf(events, 'battleFought');
    assert.deepEqual([attack, defense], [[6, 4, 2], [5, 4, 1]]);
    assert.deepEqual([attackLosses, defenseLosses], [1, 2]);
    assert.deepEqual([match.board.algeria.armies, match.board.egypt.armies], [4, 1]);
  });

  test('the defense rolls up to 3 dice, guard included, and only contested armies are lost', () => {
    for (const [garrison, dice] of [[1, 1], [2, 2], [3, 3], [9, 3]]) {
      const match = andresSecondTurn({ algeria: [andre, 9], egypt: [beto, garrison] });
      const events = orderFrom(match, andre, { ...algeriaToEgypt, dice: 1 }, seededRandom(garrison));
      const battle = eventOf(events, 'battleFought');
      assert.equal(battle.defense.length, dice);
      assert.equal(battle.attackLosses + battle.defenseLosses, 1);
    }
  });

  test('one army always stays on guard', () => {
    const match = andresSecondTurn({ algeria: [andre, 1], egypt: [beto, 1] });
    assertRefused(match, andre, { ...algeriaToEgypt, dice: 1 }, { code: 'guardMustStay', territory: 'algeria' });
    match.board.algeria.armies = 3;
    assertRefused(match, andre, { ...algeriaToEgypt, dice: 3 }, 'invalidDice');
  });

  test('only reaches neighbors, by land or sea route, and never own territories', () => {
    const match = andresSecondTurn({ brazil: [andre, 5], peru: [andre, 1] });
    assertRefused(match, andre, { type: 'attack', from: 'brazil', to: 'congo', dice: 1 }, {
      code: 'notNeighbors',
      from: 'brazil',
      to: 'congo',
    });
    assertRefused(match, andre, { type: 'attack', from: 'brazil', to: 'peru', dice: 1 }, 'territoryAlreadyYours');
    orderFrom(match, andre, { type: 'attack', from: 'brazil', to: 'algeria', dice: 3 }, loadedDice(6, 6, 6, 1));
    assert.equal(match.board.algeria.owner, andre);
  });

  test('tells when the attack insists on the same route', () => {
    const match = andresSecondTurn({ algeria: [andre, 9], egypt: [beto, 9] });
    const insists = (): boolean =>
      eventOf(orderFrom(match, andre, { ...algeriaToEgypt, dice: 1 }), 'battleFought').sameRouteAsBefore;
    assert.deepEqual([insists(), insists()], [false, true]);
  });
});

describe('conquest', () => {
  test('lets in from 1 army up to the number of dice of the last attack', () => {
    const match = andresSecondTurn({ algeria: [andre, 8], egypt: [beto, 1] });
    orderFrom(match, andre, { ...algeriaToEgypt, dice: 2 }, loadedDice(6, 5, 1));
    assert.equal(match.phase, 'occupation');
    assert.deepEqual(match.occupation, { from: 'algeria', to: 'egypt', minimum: 1, maximum: 2 });
    assertRefused(match, andre, { type: 'attack', from: 'algeria', to: 'congo', dice: 1 }, 'occupyFirst');
    for (const armies of [0, 3])
      assertRefused(match, andre, { type: 'occupy', armies }, { code: 'occupationRange', minimum: 1, maximum: 2 });
    orderFrom(match, andre, { type: 'occupy', armies: 2 });
    assert.deepEqual([match.board.algeria.armies, match.board.egypt.armies], [6, 2]);
    orderFrom(match, andre, { type: 'attack', from: 'egypt', to: 'middleEast', dice: 1 }, loadedDice(6, 1));
    assert.equal(match.board.middleEast.owner, andre);
  });

  test('with a single die there is no choice: the occupation is immediate', () => {
    const match = andresSecondTurn({ algeria: [andre, 2], egypt: [beto, 1] });
    const events = orderFrom(match, andre, { ...algeriaToEgypt, dice: 1 }, loadedDice(6, 1));
    assert.deepEqual(typesOf(events), ['battleFought', 'territoryOccupied']);
    assert.deepEqual([match.board.algeria.armies, match.board.egypt.armies], [1, 1]);
  });

  test('announces continents that are completed or broken', () => {
    const match = andresSecondTurn({});
    give(match, andre, territoriesOf('oceania').filter((territory) => territory !== 'newGuinea'), 4);
    const australiaToNewGuinea = { type: 'attack', from: 'australia', to: 'newGuinea', dice: 1 } as const;
    const conquest = eventOf(orderFrom(match, andre, australiaToNewGuinea, loadedDice(6, 1)), 'continentConquered');
    assert.deepEqual(conquest, { type: 'continentConquered', player: andre, continent: 'oceania' });
    const borneoToVietnam = { type: 'attack', from: 'borneo', to: 'vietnam', dice: 1 } as const;
    const breaking = orderFrom(match, andre, borneoToVietnam, loadedDice(6, 1));
    assert.deepEqual(eventOf(breaking, 'continentLost'), { type: 'continentLost', player: beto, continent: 'asia' });
  });
});
