import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Match } from '#domain/match/match.ts';
import { withComputers } from '../../support/attendance.ts';
import { andre, andresSecondTurn, beto, caio, playerOf } from '../../support/match-scenario.ts';
import { PhoneFixture } from '../../support/phone-fixture.ts';

const peopleIn = (match: Match): string[] =>
  new PhoneFixture(match, withComputers(caio)).table.peopleInPlay.map(({ id }) => id);

test('the phone tells people from computers', () => {
  assert.deepEqual(peopleIn(andresSecondTurn({})), [andre, beto]);
});

test('those who are off the map or left the match no longer count', () => {
  const match = andresSecondTurn({});
  playerOf(match, beto).deserted = true;
  assert.deepEqual(peopleIn(match), [andre]);
  playerOf(match, andre).eliminated = true;
  assert.deepEqual(peopleIn(match), []);
});
