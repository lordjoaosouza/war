import { DEFAULT_COMPUTER_LEVEL, isComputerLevel } from '#application/computer/computer-level.ts';
import { MAXIMUM_PLAYERS, MINIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import { BotClient, FAST_TEMPO, HUMAN_TEMPO } from '#infrastructure/bots/bot-client.ts';
import { systemLocale } from '#presentation/cli/system-locale.ts';
import { cliMessagesFor } from '#presentation/i18n/cli-messages-for.ts';
import { DEFAULT_PORT } from './settings.ts';

const BOT_NAMES = ['André', 'Beto', 'Caio', 'Davi', 'Edu', 'Fábio'];
const DEFAULT_BOTS = 4;
const ARRIVAL_INTERVAL_MS = 900;
const FAST_ARRIVAL_INTERVAL_MS = 30;

const messages = cliMessagesFor(systemLocale(process.env));
const commandLine = process.argv.slice(2);
const requestedBots = Number(commandLine.find((argument) => /^\d+$/.test(argument))) || DEFAULT_BOTS;
const botCount = Math.min(MAXIMUM_PLAYERS, requestedBots);
const level = commandLine.find(isComputerLevel) ?? DEFAULT_COMPUTER_LEVEL;
const isFast = commandLine.includes('--fast');
const urlOption = commandLine.indexOf('--url');
const address = urlOption === -1 ? `ws://127.0.0.1:${process.env.PORT ?? DEFAULT_PORT}/ws` : commandLine[urlOption + 1];

function addBot(name: string): void {
  new BotClient({
    address,
    name,
    level,
    tempo: isFast ? FAST_TEMPO : HUMAN_TEMPO,
    playersToStart: Math.max(MINIMUM_PLAYERS, botCount),
    onDisconnected() {
      console.log(messages.botDisconnected(name));
      process.exit(0);
    },
    onUnreachable(reason) {
      console.error(messages.serverUnreachable(address, reason));
      process.exit(1);
    },
  });
}

BOT_NAMES.slice(0, botCount).forEach((name, position) => {
  setTimeout(() => addBot(name), position * (isFast ? FAST_ARRIVAL_INTERVAL_MS : ARRIVAL_INTERVAL_MS));
});
