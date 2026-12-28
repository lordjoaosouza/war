import assert from 'node:assert/strict';
import type { IncomingMessage } from 'node:http';
import { test } from 'node:test';
import { requestOrigin } from '#infrastructure/http/request-origin.ts';

const originFrom = (headers: Record<string, string>): string | null =>
  requestOrigin({ headers } as unknown as IncomingMessage);

test('a request comes from the address in the browser, whatever the way to the game', () => {
  assert.equal(originFrom({ host: 'localhost:4200' }), 'http://localhost:4200');
  assert.equal(originFrom({ host: '192.168.0.10:4200' }), 'http://192.168.0.10:4200');
  const throughFunnel = { 'x-forwarded-host': 'pc.example.ts.net:8443', 'x-forwarded-proto': 'https' };
  assert.equal(originFrom({ host: '127.0.0.1:4200', ...throughFunnel }), 'https://pc.example.ts.net:8443');
  const throughTwo = { 'x-forwarded-host': 'war.example.com, inner.example', 'x-forwarded-proto': 'https, http' };
  assert.equal(originFrom({ host: 'inner.example', ...throughTwo }), 'https://war.example.com');
});

test('a request without a readable address has no origin', () => {
  for (const host of ['', 'two words', 'pc.example:99999']) assert.equal(originFrom({ host }), null);
  assert.equal(originFrom({}), null);
});
