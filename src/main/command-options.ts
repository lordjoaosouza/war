export const COMMAND_OPTIONS = ['local', 'tailscale', 'new'] as const;

export type CommandOption = (typeof COMMAND_OPTIONS)[number];

export interface CommandOptions {
  readonly chosen: ReadonlySet<CommandOption>;
  readonly unknown: readonly string[];
}

export function readOptions(environment: NodeJS.ProcessEnv, commandLine: readonly string[]): CommandOptions {
  const isChosen = (option: CommandOption): boolean =>
    commandLine.includes(`--${option}`) || environment[`npm_config_${option}`] === 'true';
  const known = COMMAND_OPTIONS.map((option) => `--${option}`);
  return {
    chosen: new Set(COMMAND_OPTIONS.filter(isChosen)),
    unknown: commandLine.filter((argument) => !known.includes(argument)),
  };
}
