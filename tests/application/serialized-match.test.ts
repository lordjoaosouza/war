import { test } from 'node:test';
import { currentPlayer } from '#domain/match/match-queries.ts';
import { executeOrder } from '#domain/match/orders/execute-order.ts';
import { createMatch } from '#domain/match/setup/create-match.ts';
import { assertIntegrity, botOrder } from '../support/bot-matches.ts';
import { seatPlayers } from '../support/match-scenario.ts';
import { seededRandom } from '../support/seeded-random.ts';

test('a match survives being saved and read back at every order', () => {
  const random = seededRandom(77);
  let { match } = createMatch(seatPlayers(4), random);
  for (let orders = 0; orders < 3000 && !match.winner; orders++) {
    match = JSON.parse(JSON.stringify(match));
    executeOrder(match, currentPlayer(match).id, botOrder(match, random), random);
    assertIntegrity(match, `order ${orders}`);
  }
});
