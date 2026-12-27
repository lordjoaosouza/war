import { cliMessagesFor } from '#presentation/i18n/cli-messages-for.ts';
import { systemLocale } from '#presentation/cli/system-locale.ts';
import { startGameServer } from './game-server.ts';
import { onShutdown } from './on-shutdown.ts';
import { readServerSettings } from './settings.ts';

const messages = cliMessagesFor(systemLocale(process.env));
const server = await startGameServer(readServerSettings(process.env, process.argv));

console.log(messages.serverReady(server.address));
console.log(server.room.invite ? messages.publicLink(server.room.invite) : messages.noPublicLink('npm run play'));
onShutdown(() => server.close());
