import { test } from 'node:test';
import { assertMatchesEnd } from '../support/computer-matches.ts';

test('40 matches of 5 computers end with a winner', (context) => {
  context.diagnostic(assertMatchesEnd(5, 40));
});

test('20 matches of 5 computers with absences and departures stay sound', (context) => {
  context.diagnostic(assertMatchesEnd(5, 20, true));
});
