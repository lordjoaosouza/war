import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OrderLedger } from '#presentation/web/shared/network/order-ledger.ts';

test('each order learns its own outcome, in whatever sequence the answers arrive', async () => {
  const ledger = new OrderLedger();
  const [first, second] = [ledger.open(), ledger.open()];
  assert.notEqual(first.number, second.number);
  ledger.settle(second.number, false);
  ledger.settle(first.number, true);
  assert.deepEqual(await Promise.all([first.outcome, second.outcome]), [true, false]);
});

test('orders left open when the connection drops count as refused', async () => {
  const ledger = new OrderLedger();
  const { outcome } = ledger.open();
  ledger.abandonAll();
  assert.equal(await outcome, false);
});

test('an answer to an unknown order changes nothing', async () => {
  const ledger = new OrderLedger();
  const { number, outcome } = ledger.open();
  ledger.settle(number + 1, true);
  ledger.settle(number, false);
  assert.equal(await outcome, false);
});
