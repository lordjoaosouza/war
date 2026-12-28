import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { startGameServer, type GameServer } from '#main/game-server.ts';
import { SocketClient } from '../support/socket-client.ts';
import { temporaryDirectory } from '../support/temporary-directory.ts';

const PUBLIC_ADDRESS = 'https://pc.example.ts.net';
const ENTRY_SCRIPT = '/assets/index-abc123.js';
const PAGE = `<!doctype html><script type="module" src="${ENTRY_SCRIPT}"></script>`;

function buildFakeScreens(directory: string): string {
  mkdirSync(join(directory, 'dist/assets'), { recursive: true });
  writeFileSync(join(directory, 'dist/index.html'), PAGE);
  writeFileSync(join(directory, 'dist', ENTRY_SCRIPT), 'export {};'.repeat(200));
  return join(directory, 'dist');
}

async function serve(
  context: TestContext,
  directory = temporaryDirectory(context),
  hasScreens = true,
): Promise<GameServer> {
  const server = await startGameServer({
    access: 'local',
    host: '127.0.0.1',
    port: 0,
    screensDirectory: hasScreens ? buildFakeScreens(directory) : join(directory, 'missing'),
    roomFile: join(directory, 'data/room.json'),
    publicAddress: PUBLIC_ADDRESS,
    startsFresh: false,
  });
  context.after(() => server.close());
  return server;
}

test('serves the same page to every screen, protected and compressed', async (context) => {
  const { address } = await serve(context);
  for (const path of ['/', '/board', '/play', '/board?lang=en']) {
    const response = await fetch(`${address}${path}`);
    assert.equal(await response.text(), PAGE);
    assert.equal(response.headers.get('cache-control'), 'no-cache');
    assert.match(response.headers.get('content-security-policy') ?? '', /default-src 'self'/);
  }
  const script = await fetch(`${address}${ENTRY_SCRIPT}`, { headers: { 'accept-encoding': 'br' } });
  assert.equal(script.headers.get('content-encoding'), 'br');
  assert.match(script.headers.get('cache-control') ?? '', /immutable/);
});

test('draws the invite code and refuses anything unknown', async (context) => {
  const { address } = await serve(context);
  const invite = await fetch(`${address}/invite.svg`);
  assert.equal(invite.headers.get('content-type'), 'image/svg+xml');
  assert.match(await invite.text(), /^<svg/);
  assert.equal((await fetch(`${address}/../package.json`)).status, 404);
  assert.equal((await fetch(address, { method: 'POST' })).status, 405);
});

test('explains what is missing when the screens were not built', async (context) => {
  const { address } = await serve(context, temporaryDirectory(context), false);
  const response = await fetch(address);
  assert.equal(response.status, 503);
  assert.match(await response.text(), /npm run build/);
});

test('a phone joins by the socket and returns to its seat after a restart', async (context) => {
  const directory = temporaryDirectory(context);
  const server = await serve(context, directory);
  const phone = await new SocketClient(server.port).opened();
  assert.equal((await phone.next('edition')).edition, ENTRY_SCRIPT);
  phone.send({ type: 'hello', role: 'player' });
  phone.send({ type: 'join', name: 'André' });
  const { token } = await phone.next('token');
  const joined = await phone.next('state', ({ self }) => self !== null);
  assert.deepEqual(joined.invite, { reach: 'internet', address: PUBLIC_ADDRESS });
  phone.close();
  await server.close();

  const restarted = await serve(context, directory);
  const returned = await new SocketClient(restarted.port).opened();
  returned.send({ type: 'hello', role: 'player', token });
  const { self } = await returned.next('state');
  assert.equal(self?.player, joined.self?.player);
  returned.close();
});

test('sockets from other sites are refused, and unreadable messages close them', async (context) => {
  const { port } = await serve(context);
  assert.match(await new SocketClient(port, { origin: 'https://elsewhere.example' }).refused(), /hang up/);
  const intruder = await new SocketClient(port, { origin: PUBLIC_ADDRESS }).opened();
  intruder.send('{"type":"unknown"}');
  assert.equal(await intruder.closed(), 1007);
});
