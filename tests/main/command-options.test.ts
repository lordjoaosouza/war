import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COMMAND_OPTIONS, readOptions } from '#main/command-options.ts';
import { readSettings } from '#main/settings.ts';
import { cliMessagesFor } from '#presentation/i18n/cli-messages-for.ts';
import { LOCALES } from '#presentation/i18n/locale.ts';

const chosenIn = (commandLine: readonly string[], environment: NodeJS.ProcessEnv = {}): string[] => [
  ...readOptions(environment, commandLine).chosen,
];

const settingsWith = (commandLine: readonly string[], environment: NodeJS.ProcessEnv = {}) =>
  readSettings(environment, readOptions(environment, commandLine).chosen);

test('an option is understood after the command, and also when npm keeps it to itself', () => {
  assert.deepEqual(chosenIn([]), []);
  assert.deepEqual(chosenIn(['--tailscale', '--new']), ['tailscale', 'new']);
  assert.deepEqual(chosenIn([], { npm_config_tailscale: 'true' }), ['tailscale']);
  assert.deepEqual(chosenIn([], { npm_config_tailscale: 'false' }), []);
});

test('an option that does not exist is pointed out', () => {
  assert.deepEqual(readOptions({}, ['--tailscal', '--local', 'now']).unknown, ['--tailscal', 'now']);
});

test('the game is open to the network, unless a public link takes care of the door', () => {
  assert.deepEqual([settingsWith([]).access, settingsWith([]).host], ['local', '0.0.0.0']);
  assert.deepEqual(settingsWith(['--local']), settingsWith([]));
  const published = settingsWith(['--tailscale']);
  assert.deepEqual([published.access, published.host], ['tailscale', '127.0.0.1']);
  assert.equal(settingsWith(['--tailscale'], { WAR_HOST: '0.0.0.0' }).host, '0.0.0.0');
});

for (const locale of LOCALES)
  test(`${locale}: the help explains every option`, () => {
    const { usage } = cliMessagesFor(locale);
    for (const option of COMMAND_OPTIONS) assert.match(usage, new RegExp(`--${option}\\s+\\S`));
  });
