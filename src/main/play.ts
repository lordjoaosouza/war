import { areScreensStale, buildScreens } from '#infrastructure/build/build-screens.ts';
import { systemLocale } from '#presentation/cli/system-locale.ts';
import { cliMessagesFor } from '#presentation/i18n/cli-messages-for.ts';
import { settingsFromCommandLine } from './command-line.ts';
import { hostGame } from './host-game.ts';
import { PROJECT_ROOT } from './settings.ts';

const messages = cliMessagesFor(systemLocale(process.env));
const settings = settingsFromCommandLine(messages);

if (areScreensStale(PROJECT_ROOT, settings.screensDirectory)) {
  console.log(messages.buildingScreens);
  await buildScreens(PROJECT_ROOT);
}
await hostGame(settings, messages);
