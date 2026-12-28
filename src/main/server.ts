import { systemLocale } from '#presentation/cli/system-locale.ts';
import { cliMessagesFor } from '#presentation/i18n/cli-messages-for.ts';
import { settingsFromCommandLine } from './command-line.ts';
import { hostGame } from './host-game.ts';

const messages = cliMessagesFor(systemLocale(process.env));

await hostGame(settingsFromCommandLine(messages), messages);
