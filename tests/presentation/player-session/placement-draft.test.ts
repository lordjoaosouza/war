import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import type { Order } from '#domain/match/orders/order.ts';
import { PlacementDraft } from '#presentation/web/player/session/placement-draft.ts';

const GROUPING_MS = 420;

const settlePromises = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

beforeEach(() => {
  mock.timers.reset();
  mock.timers.enable({ apis: ['setTimeout'] });
});

function draftAnswering(isAccepted: boolean) {
  const orders: Order[] = [];
  const draft = new PlacementDraft(async (order) => {
    orders.push(order);
    return isAccepted;
  });
  return { draft, orders };
}

test('quick taps show at once and travel as a single order', () => {
  const { draft, orders } = draftAnswering(true);
  for (let tap = 0; tap < 3; tap++) draft.add('brazil', 1);
  assert.equal(draft.armiesOn('brazil'), 3);
  assert.deepEqual(orders, []);
  mock.timers.tick(GROUPING_MS);
  assert.deepEqual(orders, [{ type: 'placeArmies', territory: 'brazil', armies: 3 }]);
});

test('taking back what was just placed sends nothing', () => {
  const { draft, orders } = draftAnswering(true);
  draft.add('brazil', 2);
  draft.add('brazil', -2);
  mock.timers.tick(GROUPING_MS);
  assert.equal(draft.armiesOn('brazil'), 0);
  assert.deepEqual(orders, []);
});

test('an accepted placement stays on screen until the new state includes it', async () => {
  const { draft } = draftAnswering(true);
  draft.add('peru', 2);
  draft.send();
  await settlePromises();
  assert.equal(draft.armiesOn('peru'), 2);
  draft.settle();
  assert.equal(draft.armiesOn('peru'), 0);
});

test('a refused placement leaves the screen', async () => {
  const { draft } = draftAnswering(false);
  draft.add('peru', 2);
  draft.send();
  await settlePromises();
  assert.equal(draft.armiesOn('peru'), 0);
});

test('withdrawing travels as a withdrawal', () => {
  const { draft, orders } = draftAnswering(true);
  draft.add('chita', -1);
  draft.send();
  assert.deepEqual(orders, [{ type: 'withdrawArmies', territory: 'chita', armies: 1 }]);
});
