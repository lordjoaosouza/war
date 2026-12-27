import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GamePublisher } from '#application/hosting/game-publisher.ts';
import { InviteWatch } from '#application/hosting/invite-watch.ts';
import type { PublishingReporter } from '#application/hosting/publishing-reporter.ts';
import type { Tunnel, TunnelObserver, TunnelObstacle } from '#application/ports/tunnel.ts';
import { ManualTime } from '../support/manual-time.ts';

const ADDRESS = 'https://pc.example.ts.net';

class FakeTunnel implements Tunnel {
  readonly observers: TunnelObserver[] = [];
  isRunning = false;
  private readonly obstacle: TunnelObstacle | null;

  constructor(obstacle: TunnelObstacle | null = null) {
    this.obstacle = obstacle;
  }

  async findObstacle(): Promise<TunnelObstacle | null> {
    return this.obstacle;
  }

  open(observer: TunnelObserver) {
    this.observers.push(observer);
    this.isRunning = true;
    return { isRunning: true, close: () => void (this.isRunning = false) };
  }

  drop(): void {
    this.observers.at(-1)?.onClosed({ kind: 'unknown', output: 'dropped' });
  }
}

function publishingWith(tunnel: FakeTunnel, addresses: (string | null)[]) {
  const time = new ManualTime();
  const reports: string[] = [];
  const reporter: PublishingReporter = {
    published: (address) => reports.push(`published ${address}`),
    blocked: (obstacle) => reports.push(`blocked ${obstacle}`),
    authorizationNeeded: (link) => reports.push(`authorize ${link}`),
    failed: ({ output }) => reports.push(`failed ${output}`),
    reopening: () => reports.push('reopening'),
    gaveUp: () => reports.push('gave up'),
  };
  const invites = new InviteWatch({ locate: async () => addresses.shift() ?? null }, { updateInvite: () => undefined });
  const publisher = new GamePublisher({ tunnel, invites, scheduler: time, reporter });
  return { publisher, reports, time };
}

test('an address that is already public is reused', async () => {
  const tunnel = new FakeTunnel();
  const { publisher, reports } = publishingWith(tunnel, [ADDRESS]);
  await publisher.publish();
  assert.deepEqual(reports, [`published ${ADDRESS}`]);
  assert.equal(tunnel.observers.length, 0);
});

test('an obstacle is reported and nothing is opened', async () => {
  const tunnel = new FakeTunnel('disconnected');
  const { publisher, reports } = publishingWith(tunnel, []);
  await publisher.publish();
  assert.deepEqual(reports, ['blocked disconnected']);
  assert.equal(tunnel.observers.length, 0);
});

test('the tunnel is announced when ready, and reopened with growing delays when it drops', async () => {
  const tunnel = new FakeTunnel();
  const { publisher, reports, time } = publishingWith(tunnel, [null, ADDRESS]);
  await publisher.publish();
  tunnel.drop();
  assert.deepEqual(reports, [`published ${ADDRESS}`, 'reopening']);
  assert.equal(tunnel.observers.length, 1);
  time.advance(2000);
  assert.equal(tunnel.observers.length, 2);
  for (let delayMs = 4000; delayMs <= 12_000; delayMs += 2000) {
    tunnel.drop();
    time.advance(delayMs);
  }
  assert.equal(tunnel.observers.length, 7);
  tunnel.drop();
  assert.equal(reports.at(-1), 'gave up');
});

test('stopping closes the tunnel without reopening it', async () => {
  const tunnel = new FakeTunnel();
  const { publisher, reports, time } = publishingWith(tunnel, [null, ADDRESS]);
  await publisher.publish();
  publisher.stop();
  tunnel.drop();
  time.advance(60_000);
  assert.equal(tunnel.isRunning, false);
  assert.deepEqual(reports, [`published ${ADDRESS}`]);
});
