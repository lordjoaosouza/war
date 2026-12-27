import { test } from 'node:test';
import { assertMatchesEnd } from '../support/bot-matches.ts';

test('100 matches of 4 bots end with a winner', (context) => {
  context.diagnostic(assertMatchesEnd(4, 100));
});

test('50 matches of 4 bots with absences and departures stay sound', (context) => {
  context.diagnostic(assertMatchesEnd(4, 50, true));
});
