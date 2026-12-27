import assert from 'node:assert/strict';
import type { IncomingMessage } from 'node:http';
import { test } from 'node:test';
import { isSameSite } from '#infrastructure/websocket/is-same-site.ts';
import { MessageBudget } from '#infrastructure/websocket/message-budget.ts';
import { ManualTime } from '../support/manual-time.ts';

const PUBLIC_ADDRESS = 'https://pc.example.ts.net';

const requestWith = (headers: Record<string, string>): IncomingMessage => ({ headers }) as unknown as IncomingMessage;

test('sockets are only accepted from the pages of the game', () => {
  const accepts = (origin: string): boolean =>
    isSameSite(requestWith({ host: 'localhost:4200', origin }), PUBLIC_ADDRESS);
  assert.ok(accepts('http://localhost:4200'));
  assert.ok(accepts(PUBLIC_ADDRESS));
  assert.ok(!accepts('https://elsewhere.example'));
  assert.ok(!accepts('not an address'));
  assert.ok(isSameSite(requestWith({ host: 'localhost:4200' }), null));
});

test('a burst of messages is tolerated, a flood is not', () => {
  const time = new ManualTime();
  const budget = new MessageBudget(time);
  const spendAll = (count: number): boolean[] => Array.from({ length: count }, () => budget.spend());
  assert.ok(spendAll(40).every(Boolean));
  assert.equal(budget.spend(), false);
  time.advance(1000);
  assert.ok(budget.spend());
});
