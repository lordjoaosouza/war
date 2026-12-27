import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setTimeout as pause } from 'node:timers/promises';
import { OrderLock } from '#presentation/web/player/session/order-lock.ts';

const SCENE_MS = 60;
const MARGIN_MS = 30;

test('consecutive scenes add up and then the lock opens by itself', async () => {
  const lock = new OrderLock();
  lock.holdFor(SCENE_MS);
  lock.holdFor(SCENE_MS);
  await pause(SCENE_MS + MARGIN_MS);
  assert.equal(lock.isClosed.value, true);
  await pause(SCENE_MS + MARGIN_MS);
  assert.equal(lock.isClosed.value, false);
});

test('events without a scene do not lock anything', () => {
  const lock = new OrderLock();
  lock.holdFor(0);
  assert.equal(lock.isClosed.value, false);
});

test('a refused attack reopens the lock unless a scene is still running', () => {
  const lock = new OrderLock();
  lock.close();
  lock.reopenUnlessHeld();
  assert.equal(lock.isClosed.value, false);
  lock.holdFor(SCENE_MS);
  lock.reopenUnlessHeld();
  assert.equal(lock.isClosed.value, true);
  lock.release();
  assert.equal(lock.isClosed.value, false);
});
