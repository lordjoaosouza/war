import { test } from 'node:test';
import { COMPUTER_LEVELS } from '#application/computer/computer-level.ts';
import { currentPlayer } from '#domain/match/match-queries.ts';
import { executeOrder } from '#domain/match/orders/execute-order.ts';
import { createMatch } from '#domain/match/setup/create-match.ts';
import { assertIntegrity, ComputerTable } from '../support/computer-matches.ts';
import { seatPlayers } from '../support/match-scenario.ts';
import { seededRandom } from '../support/seeded-random.ts';

test('a match survives being saved and read back at every order', () => {
  const random = seededRandom(77);
  let { match } = createMatch(seatPlayers(4), random);
  const table = new ComputerTable(match, COMPUTER_LEVELS, random);
  for (let orders = 0; orders < 3000 && !match.winner; orders++) {
    match = JSON.parse(JSON.stringify(match));
    executeOrder(match, currentPlayer(match).id, table.orderFor(match), random);
    assertIntegrity(match, `order ${orders}`);
  }
});
