import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MalformedMessageError } from '#application/contracts/message-fields.ts';
import { parseClientMessage } from '#application/contracts/parse-client-message.ts';

const parse = (message: unknown) => parseClientMessage(JSON.stringify(message));

test('reads every kind of message', () => {
  assert.deepEqual(parse({ type: 'hello', role: 'board' }), { type: 'hello', role: 'board', token: null });
  assert.deepEqual(parse({ type: 'join', name: 'André' }), { type: 'join', name: 'André', color: null });
  assert.deepEqual(parse({ type: 'changeColor', color: 'pink' }), { type: 'changeColor', color: 'pink' });
  assert.deepEqual(parse({ type: 'reclaimSeat', player: 'abc' }), { type: 'reclaimSeat', player: 'abc' });
  assert.deepEqual(parse({ type: 'ping', sentAt: 5 }), { type: 'ping', sentAt: 5 });
  assert.deepEqual(parse({ type: 'changeLevel', level: 'hard' }), { type: 'changeLevel', level: 'hard' });
  for (const type of ['leave', 'start', 'addComputer', 'removeComputer'])
    assert.deepEqual(parse({ type }), { type });
});

test('keeps only the known fields of an order', () => {
  const order = { type: 'attack', from: 'brazil', to: 'algeria', dice: 3, cheat: true };
  assert.deepEqual(parse({ type: 'order', number: 7, order }), {
    type: 'order',
    number: 7,
    order: { type: 'attack', from: 'brazil', to: 'algeria', dice: 3 },
  });
});

test('refuses anything malformed', () => {
  const malformed = [
    null,
    5,
    [],
    {},
    { type: 'unknown' },
    { type: 'constructor' },
    { type: 'hello', role: 'admin' },
    { type: 'join', name: 42 },
    { type: 'changeColor', color: 'purple' },
    { type: 'changeLevel', level: 'impossible' },
    { type: 'changeLevel' },
    { type: 'order', number: 1 },
    { type: 'order', number: 1, order: { type: 'placeArmies' } },
    { type: 'order', number: 1, order: { type: 'placeArmies', territory: '__proto__', armies: 1 } },
    { type: 'order', number: 1, order: { type: 'placeArmies', territory: 'brazil', armies: '1' } },
    { type: 'order', number: 1, order: { type: 'tradeCards', cards: ['brazil', 'atlantis'] } },
  ];
  for (const message of malformed) assert.throws(() => parse(message), MalformedMessageError, JSON.stringify(message));
  assert.throws(() => parseClientMessage('{'), MalformedMessageError);
});
