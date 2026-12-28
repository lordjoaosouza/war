import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { RoomGateway } from '#infrastructure/websocket/room-gateway.ts';
import { RoomFixture } from '../support/room-fixture.ts';
import { SocketClient } from '../support/socket-client.ts';

test('the address of a visitor is only noted when the visitor is let in', async (context) => {
  const { room, time } = new RoomFixture(0);
  const hosts: (string | undefined)[] = [];
  const gateway = new RoomGateway({ room, clock: time, edition: null, onVisit: (host) => hosts.push(host) });
  const server = createServer();
  gateway.attachTo(server);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  context.after(() => {
    gateway.close();
    gateway.terminate();
    server.close();
  });
  const { port } = server.address() as AddressInfo;
  await new SocketClient(port, { host: '192.168.0.66:4200', origin: 'https://elsewhere.example' }).refused();
  await new SocketClient(port, { host: '192.168.0.10:4200', origin: 'http://192.168.0.10:4200' }).opened();
  assert.deepEqual(hosts, ['192.168.0.10:4200']);
});
