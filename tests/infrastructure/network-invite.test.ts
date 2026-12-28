import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseAddress, type NetworkCard } from '#infrastructure/network/choose-address.ts';
import { FixedInviteLocator } from '#infrastructure/network/fixed-invite-locator.ts';
import { NetworkInviteLocator } from '#infrastructure/network/network-invite-locator.ts';
import { VisitedAddress } from '#infrastructure/network/visited-address.ts';

const GAME_PORT = 4200;

const card = (name: string, address: string): NetworkCard => ({ name, address });

function visits() {
  const seen: (string | null)[] = [];
  const visited: VisitedAddress = new VisitedAddress(() => seen.push(visited.latest));
  return { visited, seen };
}

const locatorAt = (address: string | null, visited: VisitedAddress): NetworkInviteLocator =>
  new NetworkInviteLocator({ port: GAME_PORT, visited, findAddress: async () => address });

test('the invite uses the card that leads outside, whatever the range of the network', () => {
  const cards = [card('wlan0', '192.168.0.10'), card('eth0', '11.20.30.40')];
  assert.equal(chooseAddress(cards, '11.20.30.40'), '11.20.30.40');
  assert.equal(chooseAddress(cards, null), '192.168.0.10');
});

test('cards that phones cannot reach are left out, even when the traffic goes through them', () => {
  const unreachable = [
    card('docker0', '172.17.0.1'),
    card('br-0123456789ab', '172.18.0.1'),
    card('vEthernet (WSL)', '172.20.0.1'),
    card('tailscale0', '100.64.0.7'),
    card('tun0', '10.8.0.2'),
    card('eth1', '169.254.3.4'),
  ];
  assert.equal(chooseAddress([...unreachable, card('Wi-Fi', '10.0.0.5')], '10.8.0.2'), '10.0.0.5');
  assert.equal(chooseAddress(unreachable, '100.64.0.7'), null);
});

test('the address that a phone used is learned, and announced once', () => {
  const { visited, seen } = visits();
  for (const host of ['192.168.0.10:4200', '192.168.0.10:4200', 'my-computer.local:8080']) visited.note(host);
  assert.deepEqual(seen, ['192.168.0.10:4200', 'my-computer.local:8080']);
});

test('an address that only works on this computer, or that is not one, is never learned', () => {
  const { visited, seen } = visits();
  const onlyHere = [undefined, '', 'localhost:4200', '127.0.0.1:4200', '100.64.0.7:4200'];
  for (const host of [...onlyHere, 'elsewhere.example', 'a b.local']) visited.note(host);
  assert.deepEqual(seen, []);
});

test('the invite prefers the address of the computer and falls back to what was learned', async () => {
  const { visited } = visits();
  const inviteWhen = (address: string | null) => locatorAt(address, visited).locate();
  assert.deepEqual(await inviteWhen(null), { reach: 'network', address: null });
  visited.note('192.168.0.10:8080');
  assert.deepEqual(await inviteWhen(null), { reach: 'network', address: 'http://192.168.0.10:8080' });
  assert.deepEqual(await inviteWhen('10.0.0.5'), { reach: 'network', address: 'http://10.0.0.5:4200' });
});

test('an address of your own says by itself how far it reaches', async () => {
  const inviteOf = (address: string) => new FixedInviteLocator(address).locate();
  assert.deepEqual(await inviteOf('https://war.example/'), { reach: 'internet', address: 'https://war.example' });
  assert.deepEqual(await inviteOf('http://10.0.0.5:4200'), { reach: 'network', address: 'http://10.0.0.5:4200' });
});
