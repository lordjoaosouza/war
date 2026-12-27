import { test } from 'node:test';
import { assertMatchesEnd } from '../support/computer-matches.ts';

test('40 matches of 3 computers end with a winner', (context) => {
  context.diagnostic(assertMatchesEnd(3, 40));
});

test('20 matches of 3 computers with absences and departures stay sound', (context) => {
  context.diagnostic(assertMatchesEnd(3, 20, true));
});
