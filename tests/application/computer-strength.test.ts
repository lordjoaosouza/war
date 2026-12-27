import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ComputerLevel } from '#application/computer/computer-level.ts';
import { currentPlayer } from '#domain/match/match-queries.ts';
import { executeOrder } from '#domain/match/orders/execute-order.ts';
import { createMatch } from '#domain/match/setup/create-match.ts';
import { ComputerTable } from '../support/computer-matches.ts';
import { seatPlayers } from '../support/match-scenario.ts';
import { seededRandom } from '../support/seeded-random.ts';

const MATCHES = 40;
const LONGEST_MATCH_IN_ROUNDS = 60;

function winnerLevel(levels: readonly ComputerLevel[], seed: number): ComputerLevel | null {
  const random = seededRandom(seed);
  const { match } = createMatch(seatPlayers(levels.length), random);
  const table = new ComputerTable(match, levels, random);
  while (!match.winner && match.round <= LONGEST_MATCH_IN_ROUNDS)
    executeOrder(match, currentPlayer(match).id, table.orderFor(match), random);
  const winner = match.players.findIndex(({ id }) => id === match.winner?.player);
  return winner === -1 ? null : levels[winner];
}

function victoriesOf(stronger: ComputerLevel, weaker: ComputerLevel): number {
  const winners = Array.from({ length: MATCHES }, (_, seed) => winnerLevel([stronger, weaker, weaker], seed));
  return winners.filter((level) => level === stronger).length;
}

test('one hard computer wins more often than two medium ones together', (context) => {
  const victories = victoriesOf('hard', 'medium');
  context.diagnostic(`${victories} of ${MATCHES}`);
  assert.ok(victories > MATCHES / 2);
});

test('one medium computer wins more often than two easy ones together', (context) => {
  const victories = victoriesOf('medium', 'easy');
  context.diagnostic(`${victories} of ${MATCHES}`);
  assert.ok(victories > MATCHES / 2);
});
