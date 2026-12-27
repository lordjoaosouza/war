import { test } from 'node:test';
import { assertMatchesEnd } from '../support/bot-matches.ts';

test('100 matches of 5 bots end with a winner', (context) => {
  context.diagnostic(assertMatchesEnd(5, 100));
});

test('50 matches of 5 bots with absences and departures stay sound', (context) => {
  context.diagnostic(assertMatchesEnd(5, 50, true));
});
