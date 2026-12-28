import type { CliMessages } from '#presentation/i18n/messages/cli-messages.ts';
import { readOptions } from './command-options.ts';
import { readSettings, type GameSettings } from './settings.ts';

const HELP = '--help';

export function settingsFromCommandLine(messages: CliMessages): GameSettings {
  const { chosen, unknown } = readOptions(process.env, process.argv.slice(2));
  if (unknown.length === 0) return readSettings(process.env, chosen);
  const mistakes = unknown.filter((argument) => argument !== HELP);
  if (mistakes.length) console.log(messages.unknownOptions(mistakes));
  console.log(messages.usage);
  process.exit(mistakes.length ? 1 : 0);
}
