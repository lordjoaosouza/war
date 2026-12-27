import { GamePublisher } from '#application/hosting/game-publisher.ts';
import { areScreensStale, buildScreens } from '#infrastructure/build/build-screens.ts';
import { systemScheduler } from '#infrastructure/system/system-scheduler.ts';
import { FunnelTunnel } from '#infrastructure/tailscale/funnel-tunnel.ts';
import { addressesAt, consoleReporter } from '#presentation/cli/console-reporter.ts';
import { systemLocale } from '#presentation/cli/system-locale.ts';
import { cliMessagesFor } from '#presentation/i18n/cli-messages-for.ts';
import { startGameServer, type GameServer } from './game-server.ts';
import { onShutdown } from './on-shutdown.ts';
import { PROJECT_ROOT, readServerSettings } from './settings.ts';

const messages = cliMessagesFor(systemLocale(process.env));
const settings = readServerSettings(process.env, process.argv);
const isLocalOnly = process.argv.includes('--local');

async function buildIfNeeded(): Promise<void> {
  if (!areScreensStale(PROJECT_ROOT, settings.screensDirectory)) return;
  console.log(messages.buildingScreens);
  await buildScreens(PROJECT_ROOT);
}

async function startOrExplain(): Promise<GameServer> {
  try {
    return await startGameServer(settings);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EADDRINUSE') throw error;
    console.log(messages.portInUse(settings.port, settings.port + 1));
    process.exit(1);
  }
}

await buildIfNeeded();
const server = await startOrExplain();
const publisher = new GamePublisher({
  tunnel: new FunnelTunnel(server.port),
  invites: server.invites,
  scheduler: systemScheduler,
  reporter: consoleReporter(messages, server.address),
});

onShutdown(async () => {
  console.log(messages.shuttingDown);
  publisher.stop();
  await server.close();
});

console.log(messages.serverReady(server.address));
const resumedMatch = server.room.snapshot().match;
if (resumedMatch) console.log(messages.matchResumed(resumedMatch.round));
if (isLocalOnly) console.log(messages.localAddresses(addressesAt(server.address, '/play')));
else await publisher.publish();
