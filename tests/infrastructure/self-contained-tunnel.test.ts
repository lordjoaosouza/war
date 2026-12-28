import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { FunnelTunnel } from '#infrastructure/tailscale/funnel-tunnel.ts';
import { OwnTailscale } from '#infrastructure/tailscale/own-tailscale.ts';
import { SelfContainedTunnel } from '#infrastructure/tailscale/self-contained-tunnel.ts';
import { installFakeTailscale, LOGIN_LINK } from '../support/fake-tailscale.ts';
import { temporaryDirectory } from '../support/temporary-directory.ts';

const GAME_PORT = 4200;

function selfContainedTunnel(context: TestContext) {
  const tailscale = new OwnTailscale(temporaryDirectory(context));
  context.after(() => tailscale.stop());
  const links: string[] = [];
  const tunnel = new SelfContainedTunnel({
    tailscale,
    tunnel: new FunnelTunnel(GAME_PORT),
    onLoginNeeded: (link) => links.push(link),
  });
  return { tunnel, links };
}

test('a game that brings its own Tailscale starts it, says where to log in and goes on', async (context) => {
  installFakeTailscale(context, 'accepts');
  const { tunnel, links } = selfContainedTunnel(context);
  assert.equal(await tunnel.findObstacle(), null);
  assert.deepEqual(links, [LOGIN_LINK]);
});

test('a login that is refused stands in the way', async (context) => {
  installFakeTailscale(context, 'refuses');
  const { tunnel } = selfContainedTunnel(context);
  assert.equal(await tunnel.findObstacle(), 'loginFailed');
});
