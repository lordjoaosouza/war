import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findFreeFunnelPort, findPublicAddress, type ServeConfig } from '#infrastructure/tailscale/serve-config.ts';

const GAME_PORT = 4200;

const funnelTo = (host: string, target: string, isPublic = true): ServeConfig => ({
  Web: { [host]: { Handlers: { '/': { Proxy: target } } } },
  AllowFunnel: { [host]: isPublic },
});

test('finds the Funnel that points to the port of the game', () => {
  const funnel = funnelTo('pc.example.ts.net:443', 'http://127.0.0.1:4200');
  assert.equal(findPublicAddress(funnel, GAME_PORT), 'https://pc.example.ts.net');
  assert.equal(findPublicAddress({ Foreground: { session: funnel } }, GAME_PORT), 'https://pc.example.ts.net');
  const otherPort = funnelTo('pc.example.ts.net:8443', 'http://localhost:4200');
  assert.equal(findPublicAddress(otherPort, GAME_PORT), 'https://pc.example.ts.net:8443');
});

test('ignores what is private to the tailnet and the ports of other programs', () => {
  const privateService = funnelTo('pc.example.ts.net:443', 'http://127.0.0.1:4200', false);
  const otherService = funnelTo('pc.example.ts.net:443', 'http://127.0.0.1:42001');
  for (const config of [privateService, otherService, {}]) assert.equal(findPublicAddress(config, GAME_PORT), null);
});

test('never takes a public port that another service already uses', () => {
  assert.equal(findFreeFunnelPort({}), 443);
  assert.equal(findFreeFunnelPort(funnelTo('pc.example.ts.net:443', 'http://127.0.0.1:9000')), 8443);
  assert.equal(findFreeFunnelPort({ TCP: { 443: {}, 8443: {} } }), 10000);
  assert.equal(findFreeFunnelPort({ TCP: { 443: {} }, Foreground: { other: { TCP: { 8443: {}, 10000: {} } } } }), null);
});
