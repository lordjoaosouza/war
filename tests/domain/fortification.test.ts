import assert from 'node:assert/strict';
import { test } from 'node:test';
import { armiesFreeToMove, movableArmies } from '#domain/match/turn/fortification.ts';
import { andre, andresSecondTurn, assertRefused, eventOf, orderFrom } from '../support/match-scenario.ts';

const fortifying = { phase: 'fortification' } as const;

test('moves armies between own neighbors and leaves at least one behind', () => {
  const match = andresSecondTurn({ algeria: [andre, 4], egypt: [andre, 1], southAfrica: [andre, 1] }, fortifying);
  assertRefused(match, andre, { type: 'moveArmies', from: 'algeria', to: 'egypt', armies: 4 }, {
    code: 'tooManyToMove',
    maximum: 3,
  });
  assertRefused(
    match,
    andre,
    { type: 'moveArmies', from: 'algeria', to: 'southAfrica', armies: 1 },
    'moveOnlyBetweenNeighbors',
  );
  assertRefused(match, andre, { type: 'moveArmies', from: 'algeria', to: 'sudan', armies: 1 }, {
    code: 'territoryNotYours',
    territory: 'sudan',
  });
  orderFrom(match, andre, { type: 'moveArmies', from: 'algeria', to: 'egypt', armies: 3 });
  assert.deepEqual([match.board.algeria.armies, match.board.egypt.armies], [1, 4]);
});

test('the same army never moves twice in a turn', () => {
  const match = andresSecondTurn({ algeria: [andre, 4], egypt: [andre, 3], middleEast: [andre, 1] }, fortifying);
  orderFrom(match, andre, { type: 'moveArmies', from: 'algeria', to: 'egypt', armies: 3 });
  assert.equal(match.board.egypt.armies, 6);
  assert.equal(armiesFreeToMove(match, 'egypt'), 3);
  assert.deepEqual(movableArmies(match, andre), { egypt: 3 });
  assertRefused(match, andre, { type: 'moveArmies', from: 'egypt', to: 'middleEast', armies: 4 }, 'tooManyToMove');
  orderFrom(match, andre, { type: 'moveArmies', from: 'egypt', to: 'middleEast', armies: 3 });
  assertRefused(match, andre, { type: 'moveArmies', from: 'egypt', to: 'middleEast', armies: 1 }, {
    code: 'noArmyCanLeave',
    territory: 'egypt',
  });
});

test('movements can be undone', () => {
  const match = andresSecondTurn({ algeria: [andre, 4], egypt: [andre, 1] }, fortifying);
  assertRefused(match, andre, { type: 'undoMovement' }, 'nothingToUndo');
  orderFrom(match, andre, { type: 'moveArmies', from: 'algeria', to: 'egypt', armies: 2 });
  const events = orderFrom(match, andre, { type: 'undoMovement' });
  assert.deepEqual(eventOf(events, 'movementUndone'), {
    type: 'movementUndone',
    player: andre,
    from: 'egypt',
    to: 'algeria',
    armies: 2,
  });
  assert.deepEqual([match.board.algeria.armies, match.board.egypt.armies], [4, 1]);
  assert.equal(armiesFreeToMove(match, 'algeria'), 3);
});

test('there are no attacks after the fortification starts', () => {
  const match = andresSecondTurn({ algeria: [andre, 4] });
  orderFrom(match, andre, { type: 'finishAttack' });
  assertRefused(match, andre, { type: 'attack', from: 'algeria', to: 'egypt', dice: 1 }, 'attacksAreOver');
});
