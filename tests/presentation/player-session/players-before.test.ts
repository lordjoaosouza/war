import assert from 'node:assert/strict';
import { test } from 'node:test';
import { matchView } from '#application/views/match-view.ts';
import type { Match } from '#domain/match/match.ts';
import { playersBefore } from '#presentation/web/player/match/panel/players-before.ts';
import { everyoneIsHere } from '../../support/attendance.ts';
import { andre, andresSecondTurn, beto, davi, playerOf } from '../../support/match-scenario.ts';

const viewOf = (match: Match) => matchView(match, everyoneIsHere);

test('lists who still plays before me, going around the table', () => {
  const match = andresSecondTurn({}, { currentPlayerIndex: 2 }, 5);
  assert.deepEqual(playersBefore(viewOf(match), beto), ['Davi', 'Edu', 'André']);
  assert.deepEqual(playersBefore(viewOf(match), davi), []);
});

test('skips those who are off the map or left the match', () => {
  const match = andresSecondTurn({}, { currentPlayerIndex: 1 }, 5);
  playerOf(match, 'caio').eliminated = true;
  playerOf(match, 'edu').deserted = true;
  assert.deepEqual(playersBefore(viewOf(match), andre), ['Davi']);
});

test('nobody plays before the one who is playing', () => {
  assert.deepEqual(playersBefore(viewOf(andresSecondTurn({})), andre), []);
});
