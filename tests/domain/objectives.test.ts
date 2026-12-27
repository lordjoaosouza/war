import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { TERRITORY_IDS, territoriesOf } from '#domain/board/territories.ts';
import type { MatchEvent } from '#domain/match/match-event.ts';
import { territoriesOwnedBy } from '#domain/match/match-queries.ts';
import type { Match } from '#domain/match/match.ts';
import { activeObjective } from '#domain/match/objectives/active-objective.ts';
import { hasAccomplishedObjective, objectiveProgress } from '#domain/match/objectives/objective-status.ts';
import type { ObjectiveId } from '#domain/objectives/objective.ts';
import {
  andre,
  andresSecondTurn,
  assertRefused,
  beto,
  caio,
  eventOf,
  give,
  orderFrom,
  playerOf,
} from '../support/match-scenario.ts';
import { loadedDice } from '../support/seeded-random.ts';

const lastTerritoryOfCaio = (): Match => andresSecondTurn({ algeria: [andre, 9], egypt: [caio, 1] });

function conquerEgypt(match: Match, dice = 1): readonly MatchEvent[] {
  const winningDice = loadedDice(...Array(dice).fill(6), 1);
  return orderFrom(match, andre, { type: 'attack', from: 'algeria', to: 'egypt', dice }, winningDice);
}

const accomplishes = (match: Match): boolean => hasAccomplishedObjective(match, playerOf(match, andre));

describe('accomplishing an objective', () => {
  test('24 territories win at the very conquest, which is occupied at once', () => {
    const match = andresSecondTurn({});
    give(match, andre, TERRITORY_IDS.filter((territory) => territory !== 'egypt').slice(0, 23));
    give(match, andre, ['algeria'], 5);
    assert.equal(territoriesOwnedBy(match, andre).length, 23);
    const events = conquerEgypt(match, 3);
    assert.deepEqual(eventOf(events, 'matchWon'), { type: 'matchWon', player: andre, reason: 'objective' });
    assert.equal(match.phase, 'finished');
    assert.equal(match.board.egypt.armies, 3);
    assertRefused(match, andre, { type: 'endTurn' }, 'matchOver');
  });

  test('18 territories with 2 armies can be completed while placing', () => {
    const match = andresSecondTurn({}, { phase: 'reinforcement', pool: { free: 3, byContinent: {} } });
    const [weakest, ...others] = TERRITORY_IDS.slice(0, 18);
    playerOf(match, andre).objective = 'garrison';
    give(match, andre, others, 2);
    give(match, andre, [weakest], 1);
    assert.deepEqual(objectiveProgress(match, playerOf(match, andre)), [
      { kind: 'garrisons', armiesEach: 2, current: 17, target: 18 },
    ]);
    eventOf(orderFrom(match, andre, { type: 'placeArmies', territory: weakest, armies: 1 }), 'matchWon');
  });

  test('continents must be held entirely', () => {
    const match = andresSecondTurn({});
    playerOf(match, andre).objective = 'northAmerica-oceania';
    give(match, andre, territoriesOf('northAmerica'));
    give(match, andre, territoriesOf('oceania'), 5);
    assert.ok(accomplishes(match));
    give(match, beto, ['newGuinea']);
    assert.ok(!accomplishes(match));
    const attack = { type: 'attack', from: 'australia', to: 'newGuinea', dice: 2 } as const;
    eventOf(orderFrom(match, andre, attack, loadedDice(6, 6, 1)), 'matchWon');
  });

  test('a third continent of choice can be any other, and the progress shows the closest one', () => {
    for (const third of ['northAmerica', 'southAmerica', 'africa', 'asia'] as const) {
      const match = andresSecondTurn({});
      playerOf(match, andre).objective = 'europe-oceania-another';
      give(match, andre, [...territoriesOf('europe'), ...territoriesOf('oceania')]);
      assert.ok(!accomplishes(match));
      const [missing, ...held] = territoriesOf(third);
      give(match, andre, held);
      assert.deepEqual(objectiveProgress(match, playerOf(match, andre)).at(-1), {
        kind: 'continent',
        continent: third,
        ofChoice: true,
        current: held.length,
        target: held.length + 1,
      });
      assert.ok(!accomplishes(match));
      give(match, andre, [missing]);
      assert.ok(accomplishes(match));
      give(match, beto, ['sumatra']);
      assert.ok(!accomplishes(match));
    }
  });

  test('eliminating a color only counts for whoever strikes the final blow', () => {
    const match = lastTerritoryOfCaio();
    playerOf(match, andre).objective = 'eliminate-green';
    playerOf(match, beto).objective = 'eliminate-green';
    assert.equal(eventOf(conquerEgypt(match), 'matchWon').player, andre);
  });

  test('an objective already accomplished wins as soon as the turn arrives', () => {
    const match = lastTerritoryOfCaio();
    playerOf(match, beto).objective = 'eliminate-green';
    conquerEgypt(match);
    assert.equal(match.winner, null);
    assert.equal(eventOf(orderFrom(match, andre, { type: 'endTurn' }), 'matchWon').player, beto);
  });
});

describe('replaced objectives', () => {
  const objectiveOf = (match: Match, player: string, objective: ObjectiveId) => {
    playerOf(match, player).objective = objective;
    return activeObjective(match, playerOf(match, player));
  };

  test('become 24 territories when someone else eliminates the target', () => {
    const match = lastTerritoryOfCaio();
    assert.equal(objectiveOf(match, beto, 'eliminate-green').replacement, null);
    conquerEgypt(match);
    const { active, replacement } = objectiveOf(match, beto, 'eliminate-green');
    assert.equal(active.id, 'empire');
    assert.deepEqual(replacement, { reason: 'eliminatedByAnother', by: andre });
  });

  test('become 24 territories when the target is the own color or is not playing', () => {
    const match = lastTerritoryOfCaio();
    assert.deepEqual(objectiveOf(match, andre, 'eliminate-red').replacement, { reason: 'ownColor' });
    const absent = objectiveOf(match, andre, 'eliminate-black');
    assert.deepEqual([absent.active.id, absent.replacement], ['empire', { reason: 'colorNotPlaying' }]);
  });
});
