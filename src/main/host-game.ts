import { consoleReporter } from '#presentation/cli/console-reporter.ts';
import type { CliMessages } from '#presentation/i18n/messages/cli-messages.ts';
import { doorFor } from './doors.ts';
import { startGameServer, type GameServer } from './game-server.ts';
import { onShutdown } from './on-shutdown.ts';
import type { GameSettings } from './settings.ts';

async function startOrExplain(settings: GameSettings, messages: CliMessages): Promise<GameServer> {
  try {
    return await startGameServer(settings);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EADDRINUSE') throw error;
    console.log(messages.portInUse(settings.port, settings.port + 1));
    process.exit(1);
  }
}

export async function hostGame(settings: GameSettings, messages: CliMessages): Promise<void> {
  const server = await startOrExplain(settings, messages);
  const door = doorFor({ settings, server, reporter: consoleReporter(messages, server) });
  onShutdown(async () => {
    console.log(messages.shuttingDown);
    door.close();
    await server.close();
  });
  console.log(messages.serverReady(server.address));
  const resumedMatch = server.room.snapshot().match;
  if (resumedMatch) console.log(messages.matchResumed(resumedMatch.round));
  await door.open();
}
